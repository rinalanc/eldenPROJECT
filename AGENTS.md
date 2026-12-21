# Working on Eldermere

This is a single-player browser game for [Patch](https://patch.gg). `pch` is Patch’s command-line tool. Start with the person’s current request. If a `BRIEF.md` or `brief/` is present, read it for creative context. Preserve the brief unless the person asks to revise it.

## First run from a clone

1. Read [MISSING_ASSETS.md](MISSING_ASSETS.md) and [LICENCE-NOTES.md](LICENCE-NOTES.md). Git LFS supplies the finished art. The three private inputs are the traveller’s movement sampler and two sound banks.
2. Run `git lfs pull` and `node tools/check-assets.mjs --exact`. The checker works before installing npm packages. For an authorised local production copy, run `node tools/restore-assets.mjs "/path/to/authorised-production-root"` using the directory containing `eldermere/`. Verify with the exact check again.
3. If the inputs are unavailable, list the missing paths and ask the owner for the authorised production folder. Leave the build blocked. Do not generate substitutes, extract the playable edition, modify the hashes or bypass checks. Continue independent work such as `npm ci` and `npm test`.
4. When restored, run `npm ci`, `npm test` and `npm run build`. Use `npm run dev` while editing and `npm run preview` to inspect the built game. Patch serves only the release directory from the game’s own origin. Keep fonts, media and runtime code local.

## Project map

- `eldermere/start.js` opens the menus and loads `eldermere/main.js`. `eldermere/shell/` contains the player-facing interface.
- `eldermere/people.js` and `eldermere/people/` handle characters, movement, riding, interactions and the camera.
- `eldermere/world.js` and `eldermere/world/` build the landscape, settlements and southern courts. `eldermere/library/` contains the underground library. `eldermere/ink/` contains rendering, sound and chapter imagery.
- [Credits.md](Credits.md) records attribution. Keep new assets and their permissions documented. The build collects engine and font notices with [build.mjs](build.mjs).

## Test and share

Use `pch validate` to check [patch.json](patch.json) and the release files. `pch check --serve` offers Patch’s hosting conditions locally. `pch check` provides a headless browser report and screenshots. Inspect the report and play the affected parts yourself. For a release pass, start on foot, call Rowan, mount, ride, dismount and walk. Check the mill, library, hart, Raven Gate, abbey and a southern court. Confirm the images load and audio begins after input. Check pause, resume and the console.

Keep `dist/`, source maps, working captures, reference material and private source files out of Git, LFS and source archives. Run `node tools/check-assets.mjs` again after staging to catch restricted paths, recognised copies and LFS pointers. Review the staged file list too. The checker cannot recognise every edited copy. Never force-add private inputs.

Use Patch’s tools for Patch tasks. `pch guide` documents the workflow. `pch assets search` and `pch search` can help find replacement resources when requested. [patch.json](patch.json) selects `dist/` and a private channel. Publication and source upload are separate actions. Use `pch publish` for an authorised release and `pch push` for an authorised source upload. Preserve the requested visibility.
