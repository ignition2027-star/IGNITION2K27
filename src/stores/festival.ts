import { create } from "zustand";
import { createClient, type User } from "@supabase/supabase-js";
import { initial, type Entry, type Model, type Staff } from "../data/demo";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db =
  process.env.NEXT_PUBLIC_GUEST_REGISTRATION === "enabled" && url && key
    ? createClient(url, key)
    : null;
const empty: Model = {
  ...initial,
  staff: [],
  entries: [],
  profile: {
    name: "",
    email: "",
    mobile: "",
    branch: "",
    college: "",
    year: "",
  },
};
type State = {
  adminLoadFailed: boolean;
  // Survives the session reset that remounts the login form.
  authNote: string;
  ready: boolean;
  error: string;
  m: Model;
  update: (patch: Pick<Model, "cart">) => void;
};
export const useFest = create<State>((set, get) => ({
  adminLoadFailed: false,
  authNote: "",
  ready: false,
  error: "",
  m: empty,
  update(patch) {
    set({ m: { ...get().m, cart: patch.cart } });
    sessionStorage.setItem("ignite-cart", JSON.stringify(patch.cart));
  },
}));
/** True once the real event list is loaded, so a status can be trusted. */
export const useLive = () => useFest((s) => s.ready && (!s.error || !db));
let current: User | null = null;
let version = 0;
let saving = false;
let saves = 0;
function message(e: unknown) {
  if (e && typeof e === "object" && "code" in e) {
    if (e.code === "PGRST205")
      return "Festival database setup is pending. Registration is unavailable.";
    if (e.code === "PGRST202")
      return "The dashboard needs its database update. Run the latest migration and retry.";
    if (e.code === "P0001" && "message" in e && typeof e.message === "string")
      return e.message;
    if (e.code === "23505")
      return "A registration or assignment already exists.";
  }
  return "Could not sync festival data. Please refresh and retry.";
}
let connected = false;
// Every navigation remounts the page. The first one opens the session; later
// ones keep what is loaded on screen and reread it in the background.
export function connect() {
  if (connected) {
    const { ready, error } = useFest.getState();
    if (!db || !ready) return;
    if (error) void load(current, ++version);
    else if (!saving) void reread();
    return;
  }
  connected = true;
  try {
    const cart = JSON.parse(sessionStorage.getItem("ignite-cart") || "[]");
    if (Array.isArray(cart)) useFest.setState({ m: { ...empty, cart } });
  } catch {}
  if (!db) {
    useFest.setState({
      ready: true,
      error:
        "Local preview · Registration submissions and admin access are disabled.",
    });
    return;
  }
  db.auth.onAuthStateChange((event, session) => {
    if (
      event === "INITIAL_SESSION" ||
      current?.id !== session?.user.id ||
      event === "SIGNED_OUT" ||
      event === "USER_UPDATED" ||
      event === "TOKEN_REFRESHED"
    ) {
      const user = session?.user ?? null;
      const seq = ++version;
      const changed = current?.id !== user?.id;
      if (changed && current) sessionStorage.removeItem("ignite-cart");
      const cart = changed && current ? [] : useFest.getState().m.cart;
      current = user;
      if (changed)
        useFest.setState({
          ready: false,
          adminLoadFailed: false,
          error: "",
          m: { ...empty, cart },
        });
      setTimeout(() => {
        if (seq === version) void load(user, seq);
      }, 0);
    }
  });
}
export function retryDashboard() {
  if (!db || !current || !useFest.getState().adminLoadFailed) return;
  const seq = ++version;
  useFest.setState({ ready: false, error: "" });
  void load(current, seq);
}
// One background read at a time, however fast someone moves between pages.
let reading: Promise<void> | null = null;
const reread = () =>
  (reading ??= load(current, version, true).finally(() => {
    reading = null;
  }));
// Rereads the dashboard without closing what is open on screen.
export async function refreshDesk() {
  // A read already on its way may miss the change the caller is looking for.
  if (reading) await reading;
  if (!db || !current || saving || !useFest.getState().ready) return;
  await reread();
}
async function load(user: User | null, seq: number, quiet = false) {
  if (!db) return;
  const m: Model = { ...empty };
  const started = saves;
  let error = "";
  try {
    const { data: catalog } = await db
      .from("ignite_catalog")
      .select("data")
      .eq("id", 1)
      .single()
      .throwOnError();
    Object.assign(m, catalogOf(catalog.data));
    if (user) {
      const { data: desk } = await db.rpc("ignite_dashboard").throwOnError();
      if (!desk?.role) {
        if (seq !== version) return;
        // Also reached when access is paused or removed during a session.
        useFest.setState({
          authNote: "This account does not have dashboard access.",
        });
        await db.auth.signOut({ scope: "local" });
        return;
      }
      m.admin = desk.role === "admin";
      m.club = desk.club;
      m.access = desk.access;
      m.activity = desk.activity;
    }
    m.occupied = (await db.rpc("ignite_counts").throwOnError()).data;
    if (m.admin) {
      const team = await db.from("ignite_staff").select("data").throwOnError();
      m.staff = team.data.map((x) => x.data);
    }
    if (user) {
      m.entries = [];
      for (let start = 0; ;) {
        // The database returns only the signed-in club's registrations.
        const rows = await db
          .from("ignite_entries")
          .select("data")
          .order("id")
          .range(start, start + 499)
          .throwOnError();
        if (!rows.data.length) break;
        m.entries.push(...rows.data.map((x) => x.data));
        start += rows.data.length;
      }
    }
  } catch (e) {
    if (quiet) return;
    m.admin = false;
    m.club = "";
    m.access = [];
    m.activity = [];
    m.staff = [];
    m.entries = [];
    error = message(e);
  }
  // A save that ran meanwhile is newer than what was read here.
  if (seq !== version || (quiet && (saving || started !== saves))) return;
  if (quiet) {
    useFest.setState({ m: { ...m, cart: useFest.getState().m.cart } });
    return;
  }
  useFest.setState({
    ready: true,
    adminLoadFailed: !!error && !!user,
    error,
    m: { ...m, cart: useFest.getState().m.cart },
  });
}
const catalogOf = ({ categories, events, notices, settings }: Model) => ({
  categories,
  events,
  notices,
  settings,
});

// Runs one dashboard change at a time and keeps the screen on the saved result.
async function change(work: () => Promise<Partial<Model>>) {
  const { m, ready } = useFest.getState();
  if (!db || !current || !ready || !(m.admin || m.club)) return false;
  if (saving) {
    useFest.setState({ error: "A save is in progress. Please retry." });
    return false;
  }
  const seq = version;
  saving = true;
  saves++;
  try {
    const patch = await work();
    if (seq !== version) return false;
    useFest.setState({ m: { ...useFest.getState().m, ...patch }, error: "" });
    return true;
  } catch (e) {
    if (seq === version) useFest.setState({ error: message(e) });
    return false;
  } finally {
    saving = false;
  }
}
// Sends only the changed fields, so admins working together keep each other's edits.
export const saveEntry = (id: string, patch: object) =>
  change(async () => {
    const { data } = await db!
      .rpc("ignite_update_entry", { entry: id, patch })
      .throwOnError();
    const counts = await db!.rpc("ignite_counts");
    return {
      entries: useFest
        .getState()
        .m.entries.map((x) => (x.id === id ? (data as Entry) : x)),
      ...(counts.data ? { occupied: counts.data } : {}),
    };
  });
export const saveItem = (
  collection: "events" | "categories" | "notices" | "settings",
  item: object,
  removing = false,
) =>
  change(async () => {
    const { data } = await db!
      .rpc("ignite_save_item", { collection, item, removing })
      .throwOnError();
    return catalogOf(data);
  });
export const saveRuleBook = (eventId: string, fileId: string | null) =>
  change(async () => {
    const { data } = await db!
      .rpc("ignite_set_rule_book", { event_id: eventId, file_id: fileId })
      .throwOnError();
    return catalogOf(data);
  });
export const call = (
  name: "ignite_set_club_admin" | "ignite_remove_club_admin",
  values: object,
) =>
  change(async () => {
    const { data } = await db!.rpc(name, values).throwOnError();
    return { access: data.access, activity: data.activity };
  });
export const saveStaff = (person: Staff, removing = false) =>
  change(async () => {
    const table = db!.from("ignite_staff");
    if (removing)
      await table.delete().eq("id", person.id).select().single().throwOnError();
    else await table.upsert([{ id: person.id, data: person }]).throwOnError();
    const { staff } = useFest.getState().m;
    return {
      staff: removing
        ? staff.filter((x) => x.id !== person.id)
        : staff.some((x) => x.id === person.id)
          ? staff.map((x) => (x.id === person.id ? person : x))
          : [person, ...staff],
    };
  });
