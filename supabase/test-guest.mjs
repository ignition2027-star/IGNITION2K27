// Run only on ephemeral PGlite. No remote endpoint or credentials.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
const run = (s) => pg.exec(s);
const rows = async (s) => (await pg.query(s)).rows;
try {
  await run(`create role anon;create role authenticated;create schema auth;grant usage on schema auth to anon,authenticated;
create schema storage;grant usage on schema storage to anon,authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;
grant all on storage.objects to anon,authenticated;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create function auth.jwt() returns jsonb language sql as $$ select current_setting('request.claims',true)::jsonb $$;
create function auth.uid() returns uuid language sql as $$select (auth.jwt()->>'sub')::uuid$$;`);
  // SKIP_SINGLE=1 checks that the pass migration also works without 000400.
  for (const name of fs.readdirSync("supabase/migrations").sort())
    if (!(process.env.SKIP_SINGLE && name.includes("000400")))
      await run(fs.readFileSync("supabase/migrations/" + name, "utf8"));
  await run("set role anon");
  let person = 0;
  const submit = (...items) => send({ n: ++person }, ...items);
  const send = ({ n, receipt = crypto.randomUUID() }, ...items) =>
    pg.query("select ignite_register_pass($1::jsonb,$2::jsonb,$3) as receipt", [
      JSON.stringify({
        name: "Test",
        mobile: String(n).padStart(10, "0"),
        email: `Example${n}@example.org`,
        college: "Test",
        branch: "Test",
        year: "1",
        paid: true,
      }),
      JSON.stringify(
        items.map((i) => ({
          members: [],
          paid: true,
          status: "Confirmed",
          amount: 300,
          utr: "100000000001",
          ...i,
        })),
      ),
      receipt,
    ]);
  const pass = async (id) =>
    (await pg.query("select ignite_pass($1) as p", [id])).rows[0].p;
  const catalog = (await rows("select data from ignite_catalog"))[0].data;
  assert.equal(catalog.events.length, 27);
  // Administrators edit event details later, so only the event list must match.
  const ids = (list) => list.map((e) => e.id);
  assert.deepEqual(
    ids(catalog.events),
    ids(JSON.parse(fs.readFileSync("src/data/catalog.json")).events),
  );
  await assert.rejects(submit({ event: "the-barter-race" }), /Invalid team/);
  await assert.rejects(submit({ event: "invalid" }), /Event unavailable/);
  // One event per registration.
  await assert.rejects(
    submit({ event: "line-follower" }, { event: "robo-race" }),
    /Invalid registration/,
  );
  // Paid events stay blocked until an administrator adds the payment QR.
  await assert.rejects(
    submit({ event: "line-follower" }),
    /Check payment details/,
  );
  await run(`reset role;
update ignite_catalog set data=jsonb_set(data,'{events}',(
 select jsonb_agg(case when e->>'id' in ('line-follower','idea-hackathon','the-barter-race')
  then e||'{"paymentQr":"data:image/png;base64,AAAA"}' else e end)
 from jsonb_array_elements(data->'events') e));
set role anon;`);
  await assert.rejects(
    submit({ event: "line-follower" }, { event: "line-follower" }),
    /Invalid registration/,
  );
  await assert.rejects(
    submit({ event: "line-follower", utr: "123" }),
    /Check payment details/,
  );
  await assert.rejects(
    submit({ event: "line-follower", amount: 1 }),
    /Fee changed/,
  );
  const receipt = await submit({ event: "line-follower" });
  await assert.rejects(
    submit({ event: "line-follower" }),
    /ignite_unique_payment_ref/,
  );
  await submit({
    event: "idea-hackathon",
    audience: "External",
    amount: 100,
    utr: "100000000002",
  });
  await submit({
    event: "idea-hackathon",
    audience: "Internal",
    amount: 0,
    utr: null,
  });
  assert.deepEqual(Object.keys(receipt.rows[0]), ["receipt"]);

  // Free events confirm at once. Paid and self-declared entries wait for an administrator.
  const mine = crypto.randomUUID();
  const free = { event: "mock-parliament", amount: 0, utr: null };
  await send({ n: 900, receipt: mine }, free);
  await send({ n: 900, receipt: mine }, free);
  const [card, ...extra] = await pass(mine);
  assert.equal(extra.length, 0, "a retry must not register twice");
  assert.match(card.id, /^IGN-[0-9A-F]{8}$/);
  assert.equal(card.status, "Confirmed");
  assert.equal(card.paid, true);
  assert.equal((await pass(receipt.rows[0].receipt))[0].status, "Pending");
  for (const secret of ["email", "mobile", "utr", "order"])
    assert(!(secret in card), secret + " must stay private");
  assert.deepEqual(await pass(crypto.randomUUID()), []);
  await assert.rejects(send({ n: 900 }, free), /Already registered/);
  await assert.rejects(
    send({ n: 901, receipt: null }, free),
    /Invalid registration/,
  );
  // ANITS students must use their college address. Other colleges may use any.
  const from = (college, email) =>
    pg.query("select ignite_register_pass($1::jsonb,$2::jsonb,$3)", [
      JSON.stringify({
        name: "Test",
        mobile: String(++person + 5000).padStart(10, "0"),
        email,
        college,
        branch: "Test",
        year: "1",
      }),
      JSON.stringify([{ members: [], ...free, event: "unscripted" }]),
      crypto.randomUUID(),
    ]);
  await assert.rejects(from("ANITS", "a@gmail.com"), /ANITS college email/);
  await from("ANITS", "a@anits.edu.in");
  await from("Other College", "b@gmail.com");
  const duo = await submit({
    event: "the-barter-race",
    team: "Duo",
    members: ["Ravi Kumar ravi@example.org"],
    amount: 60,
    utr: "100000000003",
  });
  assert.deepEqual((await pass(duo.rows[0].receipt))[0].members, [
    "Ravi Kumar",
  ]);
  // "min" sets the smallest team: 1 lets one person enter alone, 4 needs a full squad.
  await run(`reset role;
update ignite_catalog set data=jsonb_set(data,'{events}',(
 select jsonb_agg(e||case e->>'id' when 'mock-parliament' then '{"min":1,"size":3,"fee":0}'
  when 'mind-clash' then '{"min":4,"size":4,"fee":0}' else '{}' end::jsonb)
 from jsonb_array_elements(data->'events') e));
set role anon;`);
  const group = (event, n, team) =>
    submit({
      ...free,
      event,
      team,
      members: Array.from(
        { length: n - 1 },
        (_, i) => `Member ${i} m${i}@x.org`,
      ),
    });
  await group("mock-parliament", 1, "");
  await group("mock-parliament", 3, "Trio");
  await assert.rejects(group("mock-parliament", 2, ""), /Invalid team/);
  await assert.rejects(group("mock-parliament", 4, "Four"), /Invalid team/);
  await assert.rejects(group("mind-clash", 3, "Three"), /Invalid team/);
  await group("mind-clash", 4, "Squad");
  // Older copies of the site keep working under the same rules.
  await assert.rejects(
    pg.query("select ignite_register_paid($1::jsonb,'[]'::jsonb)", ["{}"]),
    /Invalid registration/,
  );
  for (const t of ["ignite_entries", "ignite_staff", "ignite_profiles"])
    await assert.rejects(rows("select * from " + t), /permission denied/);
  await run(
    `set role authenticated;set request.claims='{"user_metadata":{"ignite_role":"admin"}}';`,
  );
  assert.equal((await rows("select * from ignite_entries")).length, 0);
  await assert.rejects(
    run("insert into ignite_entries values('fake',null,'{}')"),
    /permission denied/,
  );
  await run(
    "update ignite_entries set data=data||'{\"paid\":true}';update ignite_catalog set data='{}'",
  );
  await run(`set request.claims='{"app_metadata":{"ignite_role":"admin"}}'`);
  let records = await rows(
    "select data from ignite_entries order by (data->>'amount')::int",
  );
  assert.deepEqual(
    records.map((x) => x.data.amount),
    [0, 0, 0, 0, 0, 0, 0, 60, 100, 300],
  );
  assert(
    records.every(
      ({ data: x }) =>
        x.paid ===
          ["mock-parliament", "mind-clash", "unscripted"].includes(x.event) &&
        x.status === (x.paid ? "Confirmed" : "Pending"),
    ),
  );
  assert.equal(
    (await rows("select data from ignite_catalog"))[0].data.events.length,
    27,
  );
  await run("update ignite_entries set data=data||'{\"paid\":true}'");
  assert(
    (await rows("select data from ignite_entries")).every((x) => x.data.paid),
  );
  // Cancelling frees the UPI reference. Active registrations still cannot share one.
  const paidEntry = async () =>
    (
      await rows(
        "select id,data from ignite_entries where data->>'utr'='100000000001' and data->>'status'<>'Cancelled'",
      )
    )[0];
  const setStatus = (id, status) =>
    pg.query("select ignite_update_entry($1,$2::jsonb)", [
      id,
      JSON.stringify({ status }),
    ]);
  const cancelled = await paidEntry();
  await setStatus(cancelled.id, "Cancelled");
  const again = { n: Number(cancelled.data.mobile) };
  await run("set role anon");
  await send(again, { event: "line-follower" });
  await assert.rejects(
    submit({ event: "line-follower" }),
    /ignite_unique_payment_ref/,
  );
  await run("set role authenticated");
  await assert.rejects(
    setStatus(cancelled.id, "Confirmed"),
    /ignite_unique_payment_ref/,
  );
  const renewed = await paidEntry();
  assert.notEqual(renewed.id, cancelled.id);
  assert.equal(renewed.data.status, "Pending");
  assert.equal(renewed.data.paid, false);
  console.log(
    "PASS: migration, catalog, guest checkout, digital pass, retry, duplicates, reused UTR, privacy, admin access",
  );
} catch (e) {
  console.error(e.message, e.position);
  process.exitCode = 1;
} finally {
  await pg.close();
}
