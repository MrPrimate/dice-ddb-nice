// Builds the release module.json from module-template.json, package.json, and GITHUB_REPOSITORY.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function buildModuleJson({
  repository = process.env.GITHUB_REPOSITORY || "MrPrimate/dice-ddb-nice",
} = {}) {
  const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const mod = JSON.parse(fs.readFileSync(path.join(root, "module-template.json"), "utf8"));
  const fill = (value) => value.replaceAll("VERSION", version).replaceAll("REPOSITORY", repository);

  mod.version = version;
  for (const key of ["download", "manifest", "readme", "changelog"]) {
    if (typeof mod[key] === "string") mod[key] = fill(mod[key]);
  }
  return mod;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.stdout.write(`${JSON.stringify(buildModuleJson(), null, 2)}\n`);
}
