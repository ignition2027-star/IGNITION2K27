import { create } from "zustand";
import { createClient, type User } from "@supabase/supabase-js";
import { initial, type Model } from "../data/demo";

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
  update: (patch: Partial<Model>) => void;
};
export const useFest = create<State>((set, get) => ({
  adminLoadFailed: false,
  authNote: "",
  ready: false,
  error: "",
  m: empty,
  update(patch) {
    if (patch.cart) {
      set({ m: { ...get().m, cart: patch.cart } });
      sessionStorage.setItem("ignite-cart", JSON.stringify(patch.cart));
      return;
    }
    void save(patch);
  },
}));
let current: User | null = null;
let version = 0;
let saving = false;
function message(e: unknown) {
  if (e && typeof e === "object" && "code" in e) {
    if (e.code === "PGRST205")
      return "Festival database setup is pending. Registration is unavailable.";
    if (e.code === "P0001" && "message" in e && typeof e.message === "string")
      return e.message;
    if (e.code === "23505")
      return "A registration or assignment already exists.";
  }
  return "Could not sync festival data. Please refresh and retry.";
}
export function connect() {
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
  const { data } = db.auth.onAuthStateChange((event, session) => {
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
  return () => {
    version++;
    data.subscription.unsubscribe();
  };
}
export function retryDashboard() {
  if (!db || !current || !useFest.getState().adminLoadFailed) return;
  const seq = ++version;
  useFest.setState({ ready: false, error: "" });
  void load(current, seq);
}
async function load(user: User | null, seq: number) {
  if (!db) return;
  const m: Model = { ...empty };
  let error = "";
  try {
    const { data: catalog } = await db
      .from("ignite_catalog")
      .select("data")
      .eq("id", 1)
      .single()
      .throwOnError();
    const { categories, events, notices, settings } = catalog.data;
    Object.assign(m, { categories, events, notices, settings });
    if (user?.app_metadata.ignite_role === "admin") {
      const verified = await db.auth.getUser();
      if (verified.error) throw verified.error;
      m.admin =
        verified.data.user?.id === user.id &&
        verified.data.user.app_metadata.ignite_role === "admin";
    }
    m.occupied = (await db.rpc("ignite_counts").throwOnError()).data;
    if (m.admin) {
      const team = await db.from("ignite_staff").select("data").throwOnError();
      m.staff = team.data.map((x) => x.data);
      m.entries = [];
      for (let start = 0; ;) {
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
    m.admin = false;
    m.staff = [];
    m.entries = [];
    error = message(e);
  }
  if (seq === version)
    useFest.setState({
      ready: true,
      adminLoadFailed: !!error && user?.app_metadata.ignite_role === "admin",
      error,
      m: { ...m, cart: useFest.getState().m.cart },
    });
}

export async function save(patch: Partial<Model>) {
  const before = useFest.getState().m;
  if (!db || !current || !before.admin) return false;
  if (saving) {
    useFest.setState({ error: "A save is in progress. Please retry." });
    return false;
  }
  const seq = version;
  saving = true;
  const m = { ...before, ...patch };
  try {
    if (patch.entries) {
      for (const data of m.entries) {
        if (before.entries.find((x) => x.id === data.id) === data) continue;
        await db
          .from("ignite_entries")
          .update({ data })
          .eq("id", data.id)
          .select("id")
          .single()
          .throwOnError();
      }
    } else if (patch.staff) {
      const changed = patch.staff.filter((x) => !before.staff.includes(x));
      if (changed.length)
        await db
          .from("ignite_staff")
          .upsert(changed.map((data) => ({ id: data.id, data })))
          .throwOnError();
      for (const x of before.staff)
        if (!m.staff.some((y) => y.id === x.id))
          await db
            .from("ignite_staff")
            .delete()
            .eq("id", x.id)
            .select()
            .single()
            .throwOnError();
    } else {
      const { events, categories, notices, settings } = m;
      await db
        .from("ignite_catalog")
        .update({ data: { events, categories, notices, settings } })
        .eq("id", 1)
        .select("id")
        .single()
        .throwOnError();
    }
    if (patch.entries) {
      const { data } = await db.rpc("ignite_counts");
      if (data) patch.occupied = data;
    }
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
