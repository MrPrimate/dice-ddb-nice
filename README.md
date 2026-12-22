# Dice DDB Nice!

A standalone Foundry VTT module that rolls the D&D Beyond dice sets you have already downloaded with [DDB Importer](https://github.com/MrPrimate/ddb-importer) in Dice So Nice or Polyhedron, with their own models, materials, animations, and sounds, in any game system.

## Important Notes

- **Packaging repository only:** All development, source code (`vendor/dice-ddb-nice/`), tests (`tests/dice/`), and issue tracking live in the [MrPrimate/ddb-importer](https://github.com/MrPrimate/ddb-importer) repository. Please open bug reports, feature requests, and pull requests there rather than in this repository.
- **No downloads:** This module does not connect to D&D Beyond and does not download dice. Use [DDB Importer](https://github.com/MrPrimate/ddb-importer) in a dnd5e world to download your D&D Beyond dice sets into your Foundry Data folder (`ddb-dice/`).
- **Coexists with DDB Importer:** When DDB Importer is active in a world, this module does nothing, as DDB Importer runs the same dice library itself.

## Recommended Modules

- **Dice So Nice!** (`dice-so-nice`) to roll D&D Beyond dice sets in Dice So Nice.
- **Polyhedron 3D Dice** (`polyhedron-3d-dice`) to roll D&D Beyond dice sets in Polyhedron.
- **libWrapper** (`lib-wrapper`) for the Dice So Nice integration features.

## Releasing (Maintainers)

1. From the sibling `ddb-importer` checkout, run `npm run sync:dice -- --version X.Y.Z` to copy the latest library files, update `module-template.json`, and bump `package.json`.
2. Commit and push the changes to `main`. The GitHub Actions workflow triggers on `package.json` changes on `main` and publishes the versioned release and `latest` manifest.
3. Configure per-repository secrets in GitHub Actions: `FOUNDRY_KEY` (the package release token for `dice-ddb-nice` on foundryvtt.com) and `DISCORD_HOOK`.

## Source & Support

- Source repository & issue tracker: https://github.com/MrPrimate/ddb-importer
- Documentation: https://docs.ddb.mrprimate.co.uk
- Discord: https://discord.gg/WzPuRuDJVP
