// From repo root: node --env-file=.env.local supabase/upload-thumbnails.mjs [--apply]
import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";

const ref = "asvixpzmsddretcetjsi";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(url, "https://" + ref + ".supabase.co");
const apply = process.argv.includes("--apply");
const bucket = "ignite-event-thumbnails";
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const publicDb = createClient(
  url,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  options,
);
const local = JSON.parse(readFileSync("src/data/catalog.json")).events;
const read = async () =>
  (
    await publicDb
      .from("ignite_catalog")
      .select("data")
      .eq("id", 1)
      .single()
      .throwOnError()
  ).data.data;
const original = await read();
const next = structuredClone(original);
const assets = [];
for (const event of local) {
  const row = next.events.find((x) => x.id === event.id);
  assert(row, "Missing event: " + event.id);
  const files = [];
  const hash = createHash("sha256");
  for (const width of [768, 1920]) {
    const name = event.id + "-" + width + ".webp";
    const bytes = readFileSync("public/event-thumbnails/" + name);
    const meta = await sharp(bytes).metadata();
    assert(
      meta.format === "webp" &&
        meta.width === width &&
        meta.height === (width * 9) / 16,
    );
    hash.update(bytes);
    files.push({ name, bytes });
  }
  const folder = hash.digest("hex").slice(0, 16);
  const storage = publicDb.storage.from(bucket);
  const prefix = storage.getPublicUrl("").data.publicUrl;
  if (row.image !== event.image && !row.image.startsWith(prefix)) {
    console.log("Preserving custom artwork:", row.id);
    continue;
  }
  for (const file of files) {
    const path = folder + "/" + file.name;
    const link = storage.getPublicUrl(path).data.publicUrl;
    assets.push({ ...file, path, link });
    if (file.name.endsWith("-1920.webp")) row.image = link;
    else row.thumbnail = link;
  }
}
console.log(
  "Validated",
  assets.length,
  "files for",
  assets.length / 2,
  "events.",
);
if (!apply) process.exit(0);
function projectKey() {
  const keys = JSON.parse(
    execFileSync(
      "supabase",
      ["projects", "api-keys", "--project-ref", ref, "--output", "json"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ),
  );
  return keys.find((k) => k.name === "service_role")?.api_key;
}
let key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) {
  try {
    key = projectKey();
  } catch {
    throw new Error(
      "Run supabase login with an account that can manage ignition2027.",
    );
  }
}
assert(key, "No storage management key available");
const db = createClient(url, key, options);
const { data: buckets, error } = await db.storage.listBuckets();
if (error) throw error;
const existing = buckets.find((b) => b.name === bucket);
if (existing) assert(existing.public, "Refusing to expose a private bucket");
else {
  const created = await db.storage.createBucket(bucket, {
    public: true,
    allowedMimeTypes: ["image/webp"],
    fileSizeLimit: 2097152,
  });
  if (created.error) throw created.error;
}
async function publish({ bytes, path, link }) {
  const result = await db.storage.from(bucket).upload(path, bytes, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (result.error && !/already exists|duplicate/i.test(result.error.message))
    throw result.error;
  const res = await fetch(link);
  assert(
    res.ok && Buffer.from(await res.arrayBuffer()).equals(bytes),
    "Failed verification: " + path,
  );
}
for (let i = 0; i < assets.length; i += 4)
  await Promise.all(assets.slice(i, i + 4).map(publish));
assert.deepEqual(
  await read(),
  original,
  "Catalog changed during upload. Rerun to preserve edits.",
);
await db
  .from("ignite_catalog")
  .update({ data: next })
  .eq("id", 1)
  .select("id")
  .single()
  .throwOnError();
assert.deepEqual(await read(), next, "Check published catalog");
console.log("Verified public Storage assets and catalog URLs.");
