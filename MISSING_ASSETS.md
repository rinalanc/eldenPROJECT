# Restoring Eldermere’s three private files

The playable Patch edition includes all runtime data. A fresh source checkout needs exactly **three local files**. Git and Git LFS omit them. Development and production builds stop when any is missing. The [private manifest](tools/required-assets.json) records the release SHA-256 hashes. See [licence notes](LICENCE-NOTES.md) for sources.

| Exact path from the checkout root | Original bytes | Contents |
| --- | ---: | --- |
| `eldermere/people/stride.js` | 5,566 | Mixamo and CMU motion fitted to the traveller’s walk, run, first step and boot recovery |
| `eldermere/assets/rowan-tread.mp3` | 413,649 | Edited Sonniss and other layers for 116 movement, horse and clothing cues |
| `eldermere/assets/eldermere-hearth.mp3` | 402,345 | Edited Sonniss and other layers for 25 wildlife, water, bell and location cues |

Git LFS already carries the Raven Gate and Vesper Pilgrim models, three stained-glass textures, the cottage crests and the library book spines. Their [separate manifest](tools/edition-art.json) records the original hashes.

## First run for an agent

Run these commands from the repository root with Git LFS and Node 22.12 or newer. The checker runs before npm dependencies are installed.

```sh
git lfs pull
node tools/check-assets.mjs --exact
```

If the check passes, skip to verification. If it reports missing artwork, check Git LFS access and retry the pull. If it lists private files, locate an **authorised local production copy** of this edition. Use the folder immediately above `eldermere/` as the source. It can contain just the three paths above.

```sh
node tools/restore-assets.mjs "/path/to/authorised-production-root"
```

The command reads the three named files only. It compares the original hashes, checks the checkout’s Git exclusions and copies missing files without overwriting existing ones. If it reports a conflict, leave the current files intact and check which revision the owner intended. Preserve the CRLF line endings of `stride.js`. The checker also recognises its LF hash for detecting copies in Git.

If no authorised copy is available, report exactly which paths are missing and ask the owner for those finished files or the location of their production copy. Keep the build blocked. Do not invent substitutes, extract files from the hosted game, change the hashes or disable preflight. The original downloads alone lack the fitting, timing and mix edits needed to reproduce these files. Source-only work and `npm test` can continue.

## Verification

```sh
node tools/check-assets.mjs --exact
npm ci
npm test
npm run build
git status --short
```

The check should report three private inputs and seven art files. The restored files must stay ignored and unstaged. Keep raw takes, reference frames, animation downloads, credentials, build outputs and source maps outside source archives. Run `npm run preview` to check the game. The following notes explain what to verify.

### Traveller movement

`eldermere/people/stride.js` is an ES module imported by [footing.js](eldermere/people/footing.js). It is required at startup. The original fits walk and run cycles, the start of a walk, and the recovery of the free boot. Verify both named exports.

| Export | Contract |
| --- | --- |
| `performanceCurve()` | Returns a sampler called as `sample(phase, run, weight, start, support)`. One cycle starts at left contact. The run blend and weight vary from 0 to 1. Mirror the opening step using the support side. Return a finite pose on every call. |
| `recovery(foot, v, run)` | For swing progress `v` from 0 to 1, set `foot.fold` in radians and `foot.gap` in metres. Return forward interpolation from 0 at toe-off to 1 at heel strike. |

The pose needs `sway` and `lift` in metres, plus `yaw`, `roll`, `lean`, `pelvis`, `left`, `leftBend`, `leftOut`, `leftTurn`, `right`, `rightBend`, `rightOut` and `rightTurn` in radians. The live skeleton and cloth read these values. Keep displacement in the game’s movement controller. Check starts on either foot, turns on steps, the walk-to-run transition and mounting from both sides.

### Sound

The two original banks are mono MP3s at 32 kHz with gapless duration tags. Each cell holds one finished cue. Verify the offsets, lengths and releases against the tables below. The credits and [licence notes](LICENCE-NOTES.md) identify the libraries.

`eldermere/assets/rowan-tread.mp3` runs for 50.60 seconds. [footfalls.js](eldermere/ink/footfalls.js) schedules 116 cues with individual shoe timing corrections.

| Start in seconds | Contents | Cells × seconds |
| ---: | --- | --- |
| 0.00 | Boots on gravel, moss, stone, wood and water, eight takes each | 40 × 0.36 |
| 14.40 | Hooves on the same five surfaces in the same order | 40 × 0.36 |
| 28.80 | Saddle | 8 × 0.36 |
| 31.68 | Wool | 8 × 0.36 |
| 34.56 | Bridle | 8 × 0.36 |
| 37.44 | Breath | 5 × 0.76 |
| 41.24 | Exhale | 4 × 0.96 |
| 45.08 | Reply | 3 × 1.84 |

`eldermere/assets/eldermere-hearth.mp3` runs for 49.98 seconds. [earshot.js](eldermere/ink/earshot.js) uses 25 cues. The last two entries loop with a 20 ms margin at each end.

| Start in seconds | Contents | Cells × seconds |
| ---: | --- | --- |
| 0.00 | Raven | 3 × 1.32 |
| 3.96 | Thrush | 4 × 1.42 |
| 9.64 | Rustle | 3 × 0.96 |
| 12.52 | Groan | 3 × 1.32 |
| 16.48 | Drop | 3 × 0.56 |
| 18.16 | Lap | 3 × 1.42 |
| 22.42 | Ember | 3 × 1.20 |
| 26.02 | Bronze | 1 × 4.08 |
| 30.10 | Market square | 1 × 13.36 |
| 43.46 | Fountain | 1 × 6.52 |

Listen to the first step, gallop, stop, leather under load, the mare’s reply, the raven, market, fountain and cathedral bells. Test pause and resume across a loop boundary.
