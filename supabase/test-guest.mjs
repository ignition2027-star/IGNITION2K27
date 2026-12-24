// Run only on ephemeral PGlite. No remote endpoint or credentials.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
const run = (s) => pg.exec(s);
const rows = async (s) => (await pg.query(s)).rows;
try {
  await run(`create role anon;create role authenticated;create schema auth;grant usage on schema auth to anon,authenticated;
create table auth.users(id uuid primary key);
create function auth.jwt() returns jsonb language sql as $$ select current_setting('request.claims',true)::jsonb $$;
create function auth.uid() returns uuid language sql as $$select (auth.jwt()->>'sub')::uuid$$;`);
  for (const name of fs.readdirSync("supabase/migrations").sort())
    await run(fs.readFileSync("supabase/migrations/" + name, "utf8"));
  await run("set role anon");
  const submit = (...items) =>
    pg.query("select ignite_register($1::jsonb,$2::jsonb) as receipt", [
      JSON.stringify({
        name: "Test",
        mobile: "0000000000",
        email: "example@example.org",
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
          amount: 0,
          ...i,
        })),
      ),
    ]);
  const catalog = (await rows("select data from ignite_catalog"))[0].data;
  assert.equal(catalog.events.length, 27);
  assert.deepEqual(
    catalog.events,
    JSON.parse(fs.readFileSync("src/data/catalog.json")).events,
  );
  await assert.rejects(submit({ event: "the-barter-race" }), /Invalid team/);
  await assert.rejects(
    submit({ event: "line-follower" }, { event: "invalid" }),
    /Event unavailable/,
  );
  await assert.rejects(
    submit({ event: "line-follower" }, { event: "line-follower" }),
    /Invalid registration/,
  );
  const receipt = await submit(
    { event: "line-follower" },
    { event: "idea-hackathon", audience: "External" },
  );
  assert.deepEqual(Object.keys(receipt.rows[0]), ["receipt"]);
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
    "select data from ignite_entries order by data->>'event'",
  );
  assert.deepEqual(
    records.map((x) => x.data.amount),
    [100, 300],
  );
  assert(records.every((x) => !x.data.paid && x.data.status === "Pending"));
  assert.equal(
    (await rows("select data from ignite_catalog"))[0].data.events.length,
    27,
  );
  await run("update ignite_entries set data=data||'{\"paid\":true}'");
  assert(
    (await rows("select data from ignite_entries")).every((x) => x.data.paid),
  );
  console.log(
    "PASS: migration, catalog, guest checkout, rollback, privacy, admin access",
  );
} catch (e) {
  console.error(e.message, e.position);
  process.exitCode = 1;
} finally {
  await pg.close();
}
