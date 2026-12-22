// Packages a release into package/: package/module.json and package/dice-ddb-nice.zip.
// Synced library files live under src/ in this repo and are placed at the root of the release zip.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildModuleJson } from "./build-module-json.mjs";

const root = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const EXPECTED_MODULE_ID = "dice-ddb-nice";
const SRC_DIR = path.join(root, "src");
const PACKAGE_DIR = path.join(root, "package");
const SYNC_MANIFEST = path.join(root, ".dice-ddb-nice-files.json");
const REPO_DOCS = ["README.md", "LICENSE.md"];

const within = (parent, child) => child === parent || child.startsWith(`${parent}${path.sep}`);

function validateRelativeFile(baseDir, rel, label) {
  if (typeof rel !== "string" || !rel.length || rel.includes("\0") || rel.includes("\\") || rel.startsWith("/")) {
    throw new Error(`${label}: invalid relative path ${JSON.stringify(rel)}`);
  }
  const segments = rel.split("/");
  if (segments.some((s) => !s || s === "." || s === "..")) {
    throw new Error(`${label}: path traversal or non-canonical path ${JSON.stringify(rel)}`);
  }
  const resolved = path.resolve(baseDir, rel);
  if (!within(baseDir, resolved) || resolved === baseDir) {
    throw new Error(`${label}: path escapes base directory (${rel})`);
  }
  let current = baseDir;
  for (const seg of segments) {
    current = path.join(current, seg);
    const stat = fs.lstatSync(current);
    if (stat.isSymbolicLink()) {
      throw new Error(`${label}: symlinks are not allowed (${rel})`);
    }
  }
  if (!fs.lstatSync(resolved).isFile()) {
    throw new Error(`${label}: expected a regular file (${rel})`);
  }
  return resolved;
}

const mod = buildModuleJson();
if (mod.id !== EXPECTED_MODULE_ID) {
  throw new Error(`Unexpected module id ${JSON.stringify(mod.id)}; expected ${EXPECTED_MODULE_ID}`);
}

if (!fs.existsSync(SRC_DIR) || fs.lstatSync(SRC_DIR).isSymbolicLink() || !fs.lstatSync(SRC_DIR).isDirectory()) {
  throw new Error("Missing src/ directory; sync files from ddb-importer first (npm run sync:dice)");
}

if (!fs.existsSync(SYNC_MANIFEST) || fs.lstatSync(SYNC_MANIFEST).isSymbolicLink()) {
  throw new Error("Missing .dice-ddb-nice-files.json; sync files from ddb-importer first (npm run sync:dice)");
}

const syncedFiles = JSON.parse(fs.readFileSync(SYNC_MANIFEST, "utf8"));
if (!Array.isArray(syncedFiles) || syncedFiles.length === 0) {
  throw new Error(".dice-ddb-nice-files.json must be a non-empty array of relative file paths");
}

// Preflight all inputs before clearing package/.
const toCopy = [
  ...syncedFiles.map((rel) => ({ rel, src: validateRelativeFile(SRC_DIR, rel, "package(src)") })),
  ...REPO_DOCS.map((rel) => ({ rel, src: validateRelativeFile(root, rel, "package(doc)") })),
];

const targetDir = path.join(PACKAGE_DIR, mod.id);
fs.rmSync(PACKAGE_DIR, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });

for (const { rel, src } of toCopy) {
  const dest = path.join(targetDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

const manifestText = `${JSON.stringify(mod, null, 2)}\n`;
fs.writeFileSync(path.join(targetDir, "module.json"), manifestText);
fs.writeFileSync(path.join(PACKAGE_DIR, "module.json"), manifestText);

const zipPath = path.join(PACKAGE_DIR, `${mod.id}.zip`);
execFileSync("zip", ["-r", "-q", zipPath, "."], { cwd: targetDir });

process.stdout.write(`Packaged ${mod.id} ${mod.version} in ${path.relative(root, PACKAGE_DIR)}/\n`);
