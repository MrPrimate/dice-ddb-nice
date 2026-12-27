// Dice So Nice's API classes (DiceSystem, DiceSFX), imported when the library starts rather than
// at module load: a host that bundles this library (ddb-importer) must still load when Dice So
// Nice is not installed, and a static import of a missing file fails the whole bundle.
// It must stay a native browser import of the runtime URL: @vite-ignore tells the host's bundler
// not to try to resolve it.

import { versionAtLeast } from "./config.mjs";

export const DSN = { DiceSystem: null, DiceSFX: null };

/**
 * Whether Dice So Nice is at least this version. Only for what it does not let us look for (the
 * files it ships); otherwise test for the method or property itself.
 */
export const dsnAtLeast = (version) => versionAtLeast(game.modules.get("dice-so-nice")?.version, version);

let loading = null;
/** Imports Dice So Nice's api.js once; resolves to DSN. */
export function loadDsnApi() {
  loading ??= import(/* @vite-ignore */ foundry.utils.getRoute("modules/dice-so-nice/api.js")).then((api) =>
    Object.assign(DSN, api),
  );
  return loading;
}
