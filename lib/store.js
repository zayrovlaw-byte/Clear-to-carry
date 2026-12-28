import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/* Where client records and uploaded documents live.
   - On Netlify: Netlify Blobs, private storage built into the site (no server, no disk).
   - Anywhere else (local development, or a server with a disk): files under DATA_DIR.
   Records are written with a version check (etag), so two simultaneous updates
   can never silently overwrite each other; the loser re-reads and retries. */

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(DATA_DIR, "uploads");

let mode; // undefined = not checked yet, "blobs" or "disk"
let probeError = null;
const ON_NETLIFY = () =>
  Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.SITE_ID || process.env.AWS_LAMBDA_FUNCTION_NAME);

/* On Netlify the storage connection is tied to the request that opened it, so a
   connection kept from an earlier request can stall. Open fresh stores on every
   call (cheap) and only remember which mode we are in. */
async function stores() {
  if (mode === "disk" || process.env.STORAGE === "disk") return null;
  const { getStore } = await import("@netlify/blobs").catch(() => ({}));
  const open = () => ({
    data: getStore({ name: "c2c-data", consistency: "strong" }),
    files: getStore({ name: "c2c-uploads", consistency: "strong" }),
  });
  if (mode === "blobs") return open();
  try {
    if (!getStore) throw new Error("@netlify/blobs not available");
    const s = open();
    await s.data.getMetadata("probe"); // throws off Netlify
    mode = "blobs";
    return s;
  } catch (e) {
    probeError = e?.message || String(e);
    // On Netlify the disk is read-only and wiped between requests: never fall back
    // to it silently, or records would vanish. Fail loudly so the error shows up.
    if (ON_NETLIFY()) {
      console.error("Netlify Blobs unavailable:", probeError);
      throw new Error("Storage unavailable: " + probeError);
    }
    mode = "disk";
    return null;
  }
}

export async function storageInfo() {
  try {
    const s = await stores();
    return { mode: s ? "netlify-blobs" : "disk", onNetlify: ON_NETLIFY(), probeError };
  } catch (e) {
    return { mode: "unavailable", onNetlify: ON_NETLIFY(), probeError: e.message };
  }
}

/* -> { data, etag } ; data is `fallback` when the record does not exist yet */
export async function readDoc(name, fallback) {
  const s = await stores();
  if (s) {
    // Reading a record that does not exist yet can hang on Netlify; a metadata
    // lookup answers instantly, so check first.
    if (!(await s.data.getMetadata(name))) return { data: fallback, etag: null };
    const r = await s.data.getWithMetadata(name, { type: "json" });
    return r ? { data: r.data, etag: r.etag } : { data: fallback, etag: null };
  }
  try {
    return { data: JSON.parse(await fs.readFile(path.join(DATA_DIR, name), "utf8")), etag: null };
  } catch (e) {
    if (e.code === "ENOENT") return { data: fallback, etag: null };
    throw e; // never treat a corrupt file as empty, or the next write wipes it
  }
}

/* Write only if nobody changed the record since `etag` was read. -> true if written */
export async function writeDoc(name, data, etag) {
  const s = await stores();
  if (s) {
    const r = await s.data.setJSON(name, data, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    return r?.modified !== false;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = path.join(DATA_DIR, name);
  const tmp = target + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, target);
  return true;
}

export async function putFile(key, buffer) {
  const s = await stores();
  if (s) return s.files.set(key, buffer);
  const file = path.join(UPLOAD_DIR, ...key.split("/").map((p) => path.basename(p)));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, buffer);
}

export async function getFile(key) {
  const s = await stores();
  if (s) {
    if (!(await s.files.getMetadata(key))) return null;
    const ab = await s.files.get(key, { type: "arrayBuffer" });
    return ab ? Buffer.from(ab) : null;
  }
  return fs.readFile(path.join(UPLOAD_DIR, ...key.split("/").map((p) => path.basename(p)))).catch(() => null);
}
