// Checks club admin access on ephemeral PGlite. No remote endpoint or credentials.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
const run = (s) => pg.exec(s);
const rows = async (s, v) => (await pg.query(s, v)).rows;
const uid = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const as = (email, n, role) =>
  run(
    `reset role;select set_config('request.claims','${JSON.stringify({ sub: uid(n), email, app_metadata: role ? { ignite_role: role } : {} })}',false);set role authenticated;`,
  );
const main = () => as("main@example.org", 1, "admin");
const iic = () => as("IIC@example.org", 2);
const call = async (f, ...v) =>
  (
    await rows(
      `select public.${f}(${v.map((x, i) => `$${i + 1}${typeof x === "object" ? "::jsonb" : ""}`)}) as v`,
      v.map((x) => (typeof x === "object" ? JSON.stringify(x) : x)),
    )
  )[0].v;
const deny = /Only the main admin/;
try {
  await run(`create role anon;create role authenticated;create schema auth;grant usage on schema auth to anon,authenticated;
create schema storage;grant usage on schema storage to anon,authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;
grant all on storage.objects to anon,authenticated;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create function auth.jwt() returns jsonb language sql as $$ select nullif(current_setting('request.claims',true),'')::jsonb $$;
create function auth.uid() returns uuid language sql as $$select (auth.jwt()->>'sub')::uuid$$;
-- Supabase opens new tables and functions to every visitor, so the migration must close them.
alter default privileges in schema public grant all on tables to anon,authenticated;
alter default privileges in schema public grant execute on functions to anon,authenticated;`);
  for (const name of fs.readdirSync("supabase/migrations").sort())
    await run(fs.readFileSync("supabase/migrations/" + name, "utf8"));
  await run(`insert into auth.users values('${uid(1)}','main@example.org',now(),now()),('${uid(2)}','iic@example.org',now(),null),
('${uid(3)}','robo@example.org',now(),null),('${uid(4)}','late@example.org',null,null),('${uid(5)}','other@example.org',now(),null);
insert into public.ignite_entries(id,data) select 'IGN-'||e||n,jsonb_build_object('id','IGN-'||e||n,'event',e,'name','Student '||n,'email',n||'@x.org','mobile','9',
'amount',case when e='bizquest' then 100 else 0 end,'status',case when e='bizquest' or e='cad-workshop' then 'Pending' else 'Confirmed' end,'paid',e not in('bizquest','cad-workshop'),
'members','[]'::jsonb,'utr',case when e='bizquest' then lpad(n::text,12,'1') end) from unnest(array['unscripted','bizquest','robo-race','cad-workshop']) e,generate_series(1,2) n;`);

  // Visitors reach none of it.
  await run("set role anon");
  for (const q of [
    "select * from ignite_club_admins",
    "select * from ignite_activity",
    "select ignite_dashboard()",
    "select ignite_club()",
    "select ignite_my_events()",
    "select ignite_log('a','b','c')",
    "select ignite_update_entry('IGN-unscripted1','{}')",
    "select ignite_save_item('events','{}')",
    "select ignite_set_rule_book('robo-race',null)",
    "select ignite_set_club_admin('a@b.co','a','b',true)",
    "select ignite_remove_club_admin('a@b.co')",
  ])
    await assert.rejects(rows(q), /permission denied/, q);

  // Main admin hands out access.
  await main();
  const IIC = "club-institute-innovation-council",
    ROBO = "club-cyborg-eyantra";
  await call("ignite_set_club_admin", " IIC@Example.org ", "Iic", IIC, true);
  await call("ignite_set_club_admin", "robo@example.org", "Robo", ROBO, true);
  await call("ignite_set_club_admin", "late@example.org", "Late", ROBO, true);
  const board = await call("ignite_set_club_admin", "new@example.org", "New", ROBO, true); // prettier-ignore
  assert.equal(board.role, "admin");
  assert.deepEqual(
    board.access.map((a) => [a.email, a.login]),
    [["iic@example.org", true], ["late@example.org", false], ["new@example.org", false], ["robo@example.org", true]], // prettier-ignore
  );
  await assert.rejects(call("ignite_set_club_admin", "a@b.co", "A", "nope", true), /Choose a club/); // prettier-ignore
  assert.equal((await rows("select * from ignite_entries")).length, 8);

  // A club admin sees and changes only that club.
  await iic();
  const mine = await call("ignite_dashboard");
  assert.deepEqual([mine.role, mine.club, mine.access], ["club", IIC, []]);
  assert(mine.activity.every((a) => a.club === IIC));
  const seen = await rows("select data->>'event' e from ignite_entries");
  assert.deepEqual(new Set(seen.map((x) => x.e)), new Set(["unscripted", "bizquest"])); // prettier-ignore
  await assert.rejects(call("ignite_update_entry", "IGN-robo-race1", { attendance: true }), /not found/); // prettier-ignore
  await assert.rejects(call("ignite_set_club_admin", "iic@example.org", "Me", ROBO, true), deny); // prettier-ignore
  await assert.rejects(call("ignite_remove_club_admin", "robo@example.org"), deny); // prettier-ignore
  await assert.rejects(rows("select * from ignite_club_admins"), /permission denied/); // prettier-ignore
  await assert.rejects(rows("select * from ignite_activity"), /permission denied/); // prettier-ignore
  await assert.rejects(rows("select ignite_log('a','b','c')"), /permission denied/); // prettier-ignore
  assert.equal((await rows("select * from ignite_staff")).length, 0);
  // Direct table writes change nothing.
  assert.equal((await rows("update ignite_entries set data=data||'{\"paid\":true}' returning id")).length, 0); // prettier-ignore
  assert.equal((await rows("update ignite_catalog set data='{}' returning id")).length, 0); // prettier-ignore

  // Registrations: check in once, confirm a payment, no other field.
  const checked = await call("ignite_update_entry", "IGN-unscripted1", { attendance: true }); // prettier-ignore
  assert.match(checked.attendance, /^\d\d \w{3} \d{4}, \d\d:\d\d [AP]M$/);
  await assert.rejects(call("ignite_update_entry", "IGN-unscripted1", { attendance: true }), /Already checked in/); // prettier-ignore
  await assert.rejects(call("ignite_update_entry", "IGN-bizquest1", { attendance: true }), /Confirm the registration first/); // prettier-ignore
  const paid = await call("ignite_update_entry", "IGN-bizquest1", { status: "Confirmed" }); // prettier-ignore
  assert.deepEqual([paid.paid, paid.amount], [true, 100]);
  for (const patch of [{ name: "x" }, { paid: true }, { event: "robo-race" }, { utr: "1" }, { order: "x" }, {}]) // prettier-ignore
    await assert.rejects(call("ignite_update_entry", "IGN-bizquest2", patch), /Restricted/); // prettier-ignore
  await assert.rejects(call("ignite_update_entry", "IGN-bizquest2", { status: "Confirmed", amount: 1 }), /amount cannot/); // prettier-ignore
  await assert.rejects(call("ignite_update_entry", "IGN-bizquest2", { status: "Free" }), /Invalid status/); // prettier-ignore
  await assert.rejects(call("ignite_update_entry", "IGN-unscripted1", { certificate: "Winner" }), /not available/); // prettier-ignore
  await call("ignite_update_entry", "IGN-unscripted1", { score: 9.5, round: "Final", winner: true }); // prettier-ignore
  const won = await call("ignite_update_entry", "IGN-unscripted1", { certificate: "Winner" }); // prettier-ignore
  assert.deepEqual([won.score, won.winner, won.certificate, won.attendance], [9.5, true, "Winner", checked.attendance]); // prettier-ignore
  const undone = await call("ignite_update_entry", "IGN-unscripted1", { attendance: null }); // prettier-ignore
  assert(!("attendance" in undone) && !("certificate" in undone));

  // Events: own details and opening only. Money and visibility stay with the main admin.
  const find = (c, id) => c.events.find((e) => e.id === id);
  const before = (await rows("select data from ignite_catalog"))[0].data;
  const after = await call("ignite_save_item", "events", { id: "unscripted", venue: "Hall 2", limit: 250 }); // prettier-ignore
  assert.deepEqual(find(after, "unscripted"), { ...find(before, "unscripted"), venue: "Hall 2", limit: 250 }); // prettier-ignore
  assert.deepEqual(after.events.map((e) => e.id), before.events.map((e) => e.id)); // prettier-ignore
  for (const patch of [{ hidden: true }, { closed: false, hidden: false }, { category: ROBO }, { extra: 1 }]) // prettier-ignore
    await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", ...patch }), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", venue: "x" }), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", closed: false }), deny); // prettier-ignore
  for (const closed of [true, false]) {
    const next = await call("ignite_save_item", "events", { id: "unscripted", closed }); // prettier-ignore
    assert.deepEqual(find(next, "unscripted"), { ...find(after, "unscripted"), closed }); // prettier-ignore
    const [{ action, detail }] = (await call("ignite_dashboard")).activity;
    assert.deepEqual([action, detail], [closed ? "Event closed" : "Event opened", find(after, "unscripted").name]); // prettier-ignore
  }
  for (const closed of ["soon", "true", 1, null])
    await assert.rejects(call("ignite_save_item", "events", { id: "unscripted", closed }), /Check the event/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "new-one", venue: "x" }), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "bizquest" }, true), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", deadline: "soon" }), /deadline/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", deadline: "2027-13-45T10:00" }), /out of range/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "the-barter-race", limit: 1 }), /capacity/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "categories", { id: IIC, name: "x" }), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "settings", { closed: true }), deny); // prettier-ignore

  // Posters: only files uploaded to the club's own event folder.
  const file = "11111111-1111-4111-8111-111111111111";
  const link = (event, width, host = "https://abc.supabase.co") =>
    `${host}/storage/v1/object/public/ignite-posters/${event}/${file}-${width}.jpg`;
  const upload = (name, bucket = "ignite-posters") =>
    rows("insert into storage.objects values($1,$2)", [bucket, name]);
  const book = async (id, version) =>
    (await rows("select ignite_set_rule_book($1,$2) as v", [id, version]))[0].v;
  const bucket = "ignite-rule-books";
  const pdf = `robo-race/${file}.pdf`;
  for (const name of [pdf, `bizquest/${file}.pdf`])
    await assert.rejects(upload(name, bucket), /row-level security/);
  await assert.rejects(book("robo-race", file), /No rule book access/);
  await assert.rejects(book("bizquest", null), /No rule book access/);
  await upload(`bizquest/${file}-1920.jpg`);
  for (const [name, bucket] of [
    [`robo-race/${file}-1920.jpg`],
    [`bizquest/${file}-1920.svg`],
    [`bizquest/x/${file}-1920.jpg`],
    [`bizquest/${file}-1920.jpg`, "ignite-event-thumbnails"],
  ])
    // prettier-ignore
    await assert.rejects(upload(name, bucket), /row-level security/, name);
  const art = { image: link("bizquest", 1920), thumbnail: link("bizquest", 768) }; // prettier-ignore
  const shown = await call("ignite_save_item", "events", { id: "bizquest", ...art }); // prettier-ignore
  assert.deepEqual(find(shown, "bizquest"), { ...find(before, "bizquest"), ...art }); // prettier-ignore
  for (const image of ["x", "", null, link("robo-race", 1920), link("bizquest", 768), link("bizquest", 1920, "https://evil.example"), "https://evil.example/?" + link("bizquest", 1920)]) // prettier-ignore
    await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", image }), /poster|event details/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", image: link("robo-race", 1920) }), deny); // prettier-ignore

  // Payment QR: an uploaded image, for the club's own events only.
  const qr = "data:image/png;base64,iVBORw0KGgo=";
  const priced = await call("ignite_save_item", "events", { id: "bizquest", paymentQr: qr }); // prettier-ignore
  assert.deepEqual(find(priced, "bizquest"), { ...find(shown, "bizquest"), paymentQr: qr }); // prettier-ignore
  assert.match((await call("ignite_dashboard")).activity[0].detail, /paymentQr/); // prettier-ignore
  const largest = "data:image/jpeg;base64," + "A".repeat(200000);
  await call("ignite_save_item", "events", { id: "bizquest", paymentQr: largest }); // prettier-ignore
  for (const paymentQr of ["x", null, 1, "https://evil.example/qr.png", "data:image/svg+xml;base64,AAAA", qr + '"><script>', largest + "A".repeat(200)]) // prettier-ignore
    await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", paymentQr }), /payment QR/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", paymentQr: qr }), deny); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", paymentQr: qr, hidden: true }), deny); // prettier-ignore
  const removed = await call("ignite_save_item", "events", { id: "bizquest", paymentQr: "" }); // prettier-ignore
  assert.equal(find(removed, "bizquest").paymentQr, "");

  // Name, fee and team size: the club's own events, whole numbers, a minimum that fits.
  const terms = { name: "BIZQUEST 2", fee: 45, feeLabel: "₹45 per team", min: 2, size: 3 }; // prettier-ignore
  const renamed = await call("ignite_save_item", "events", { id: "bizquest", ...terms }); // prettier-ignore
  assert.deepEqual(find(renamed, "bizquest"), { ...find(removed, "bizquest"), ...terms }); // prettier-ignore
  assert.match((await call("ignite_dashboard")).activity[0].detail, /fee, feeLabel, min, name, size/); // prettier-ignore
  // A registration made earlier keeps its amount.
  assert.deepEqual((await rows("select data->>'amount' a from ignite_entries where data->>'event'='bizquest'")).map((x) => x.a), ["100", "100"]); // prettier-ignore
  for (const patch of [{ fee: -1 }, { fee: "45" }, { fee: 4.5 }, { fee: null }, { fee: 100000 }, { size: "3" }, { min: null }, { min: 0 }, { min: 4 }, { size: 1 }, { name: " " }, { name: "x".repeat(151) }, { name: 1 }, { feeLabel: "" }]) // prettier-ignore
    await assert.rejects(call("ignite_save_item", "events", { id: "bizquest", ...patch }), /^error: (Check the|Minimum team size)/, JSON.stringify(patch)); // prettier-ignore
  await call("ignite_save_item", "events", { id: "bizquest", size: 0 }); // prettier-ignore
  for (const patch of [{ name: "x" }, { fee: 0 }, { size: 3 }])
    await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", ...patch }), deny); // prettier-ignore

  // Announcements: only for the club's own events.
  const note = { id: "n1", name: "Seats", description: "Come early", event: "unscripted" }; // prettier-ignore
  await call("ignite_save_item", "notices", note);
  await assert.rejects(call("ignite_save_item", "notices", { ...note, id: "n2", event: "" }), /your club events/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "notices", { ...note, id: "n2", event: "robo-race" }), /your club events/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "notices", { id: "1", event: "unscripted" }), /your club events/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "notices", { id: "1" }, true), /your club events/); // prettier-ignore

  // The other club, an unconfirmed login and a stranger.
  await as("robo@example.org", 3);
  // Rule books must reference an actual upload for the specific event.
  for (const name of [`bizquest/${file}.pdf`, pdf + ".html", "robo-race/test.pdf", "x/" + pdf])
    await assert.rejects(upload(name, bucket), /row-level security/);
  await assert.rejects(book("bizquest", file), /Choose a Cyborg/);
  await assert.rejects(book("robo-race", file), /Upload the rule book/);
  await assert.rejects(call("ignite_save_item", "events", { id: "robo-race", ruleBook: file }), deny);
  await upload(pdf, bucket);
  await assert.rejects(book("line-follower", file), /Upload the rule book/);
  const published = await book("robo-race", file);
  assert.deepEqual(find(published, "robo-race"), { ...find(before, "robo-race"), ruleBook: file });
  assert.equal((await call("ignite_dashboard")).activity[0].action, "Rule book published");
  await run("set role anon");
  assert.equal(find((await rows("select data from ignite_catalog"))[0].data, "robo-race").ruleBook, file);
  await assert.rejects(upload(pdf, bucket), /row-level security/);
  await as("robo@example.org", 3);
  const replacement = crypto.randomUUID();
  await upload(`robo-race/${replacement}.pdf`, bucket);
  assert.equal(find(await book("robo-race", replacement), "robo-race").ruleBook, replacement);
  assert.deepEqual(find(await book("robo-race", null), "robo-race"), find(before, "robo-race"));
  await assert.rejects(call("ignite_save_item", "notices", { id: "n1" }, true), /your club events/); // prettier-ignore
  assert.equal((await rows("select * from ignite_entries")).length, 4);
  assert(!JSON.stringify(await call("ignite_dashboard")).includes("iic@"));
  await assert.rejects(call("ignite_update_entry", "IGN-cad-workshop1", { status: "Pending", amount: 50 }), /amount cannot/); // prettier-ignore
  assert.equal((await call("ignite_update_entry", "IGN-cad-workshop1", { status: "Confirmed", amount: 150 })).amount, 150); // prettier-ignore
  for (const [email, n] of [
    ["late@example.org", 4],
    ["other@example.org", 5],
    ["iic@example.org", 5],
  ]) {
    // prettier-ignore
    await as(email, n);
    await assert.rejects(upload(`unscripted/${file}-768.jpg`), /row-level security/); // prettier-ignore
    assert.equal((await call("ignite_dashboard")).role, null);
    assert.equal((await rows("select * from ignite_entries")).length, 0);
    await assert.rejects(call("ignite_save_item", "events", { id: "unscripted", venue: "x" }), /No dashboard access/); // prettier-ignore
  }

  // Main admin edits keep club edits. Pausing or removing access works at once.
  await main();
  await upload(`robo-race/${file}-768.jpg`);
  await upload(`line-follower/${file}.pdf`, bucket);
  assert.equal(find(await book("line-follower", file), "line-follower").ruleBook, file);
  const both = await call("ignite_save_item", "events", { id: "unscripted", closed: true }); // prettier-ignore
  assert.deepEqual([find(both, "unscripted").venue, find(both, "unscripted").closed], ["Hall 2", true]); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "events", { id: "unscripted" }, true), /In use/); // prettier-ignore
  await assert.rejects(call("ignite_save_item", "categories", { id: IIC }, true), /In use/); // prettier-ignore
  await call("ignite_save_item", "events", { id: "extra", name: "Extra", category: IIC, limit: 5, size: 1, deadline: "" }); // prettier-ignore
  const cleared = await call("ignite_save_item", "events", { id: "extra" }, true); // prettier-ignore
  assert.equal(cleared.events.length, 27);
  assert.equal((await call("ignite_save_item", "settings", { alerts: false })).settings.alerts, false); // prettier-ignore
  const { activity } = await call("ignite_dashboard");
  assert(activity.some((a) => a.actor === "IIC@example.org" && a.action === "Checked in")); // prettier-ignore
  await call("ignite_set_club_admin", "iic@example.org", "Iic", IIC, false);
  await iic();
  assert.equal((await call("ignite_dashboard")).role, null);
  assert.equal((await rows("select * from ignite_entries")).length, 0);
  await main();
  await call("ignite_remove_club_admin", "robo@example.org");
  await as("robo@example.org", 3);
  await assert.rejects(upload(pdf, bucket), /row-level security/);
  await assert.rejects(book("robo-race", file), /No rule book access/);
  await assert.rejects(call("ignite_update_entry", "IGN-robo-race1", { attendance: true }), /not found/); // prettier-ignore
  console.log("PASS: club isolation, main admin control, payments, check-in, events, announcements, revoked access"); // prettier-ignore
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await pg.close();
}
