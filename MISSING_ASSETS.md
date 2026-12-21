# Restoring Eldermere’s private inputs

The playable release includes the data it needs. A fresh source checkout needs **ten additional files** to build the complete game. These files are excluded from Git and Git LFS. [The manifest](tools/required-assets.json) records their paths relative to the repository root and the SHA-256 of each original file. [The licence notes](LICENCE-NOTES.md) explain why they are separate.

| Group | Count | Where the player encounters it |
| --- | ---: | --- |
| Mixamo | 1 | The traveller’s walk, run and first step |
| Sculpture | 2 | The Raven Gate and the pilgrim in the abbey |
| Texture | 5 | Three stained-glass designs, mill windows and library shelves |
| Sonniss | 2 | Movement, horse sounds and the acoustic character of each place |

## Restore an existing edition

1. Run `node tools/check-assets.mjs` from the checkout root. This works before installing npm dependencies. It reports missing files together.
2. Restore only the ten finished files from an authorised production copy, preserving each path, letter case and byte. Keep recordings, reference frames, animation downloads, concept images and editing sessions outside the checkout. `git lfs pull` retrieves the public media only.
3. Run `node tools/check-assets.mjs --exact`. If a hash differs, check the production revision and the file’s line endings. The original `stride.js` has CRLF line endings. Its secondary LF hash helps the checker detect a normalised copy in Git. Only its original bytes pass the exact check.
4. Run `git lfs pull`, `npm ci`, `npm test` and `npm run build`. Check the scenes below in the built game. Keep `dist/` and source maps out of the repository.

## Make a new edition

Use work you have permission to distribute in the intended game. Keep the same file paths. The regular `node tools/check-assets.mjs` accepts compatible alternatives and lists changed hashes. Leave the original manifest intact when testing. The check examines file structure and the Git index. It cannot verify artistic fit, animation continuity, audio synchronization or rights.

The working sessions and raw takes are private. Downloading the named libraries alone will not reproduce the finished files or their hashes. If restoration is unavailable, build replacements to the following interfaces.

### Traveller movement

`eldermere/people/stride.js` is an ES module imported by [footing.js](eldermere/people/footing.js). It is required at startup. The original fits walk and run cycles, the start of a walk, and the recovery of the free boot. A replacement can use original animation curves. It must provide both named exports.

| Export | Contract |
| --- | --- |
| `performanceCurve()` | Returns a sampler called as `sample(phase, run, weight, start, support)`. One cycle starts at left contact. The run blend and weight vary from 0 to 1. Mirror the opening step using the support side. Return a finite pose on every call. |
| `recovery(foot, v, run)` | For swing progress `v` from 0 to 1, set `foot.fold` in radians and `foot.gap` in metres. Return forward interpolation from 0 at toe-off to 1 at heel strike. |

The pose needs `sway` and `lift` in metres, plus `yaw`, `roll`, `lean`, `pelvis`, `left`, `leftBend`, `leftOut`, `leftTurn`, `right`, `rightBend`, `rightOut` and `rightTurn` in radians. The live skeleton and cloth read these values. Keep displacement in the game’s movement controller. Check starts on either foot, turns on steps, the walk-to-run transition and mounting from both sides.

### Sculptures

Use self-contained glTF 2.0 binaries with embedded base colour, positions, normals and UVs (`TEXCOORD_0`). The originals use a single triangle mesh and a JPEG texture, with no animation tracks. Use metres and Y up. The dimensions below are before the world transforms.

| Path | Fit and verification |
| --- | --- |
| `eldermere/assets/raven.glb` | Approximately 18.04 m wide, 15.89 m high and 11.34 m deep. Centre the arch at X = 0 with its footing near Y = 0. [raven.js](eldermere/world/raven.js) scales by 1.17, rotates by −0.156 radians about Y and translates to the top stair. Keep the road through the arch clear. |
| `eldermere/assets/vesper.glb` | Approximately 1.24 m wide, 3.75 m high and 1.21 m deep. The base rests at Y = 0. [sanctuary.js](eldermere/world/sanctuary.js) places the figure on the plinth and reuses its colour map for the glow. Check its alignment with the orb during the eclipse. |

### Textures

Use square sRGB images and preserve the atlas layout. Check both the image itself and the coloured light it casts.

| Path | Original size | Layout |
| --- | ---: | --- |
| `eldermere/assets/hart-glass.jpg` | 1024 × 1024 | Five vertical panes. The miniature cathedral also cuts rose-window petals from the middle of each pane in [antler.js](eldermere/world/antler.js). |
| `eldermere/assets/lancets.jpg` | 2048 × 2048 | Five vertical panes, read left to right across the abbey windows and reflected on the floor in [sanctuary.js](eldermere/world/sanctuary.js). |
| `eldermere/assets/skyglass.jpg` | 2048 × 2048 | Four vertical panes for the high shrine and the light on its stonework in [choir.js](eldermere/world/choir.js). |
| `eldermere/assets/hearths.webp` | 1536 × 1536 | Four square crests in two rows of two. [cottage.js](eldermere/world/cottage.js) reads the top row first and trims a narrow border. |
| `eldermere/world/bindings.webp` | 2048 × 2048 | Thirty-two upright book spines in two rows of sixteen. Keep symbols inside each cell. [library-stacks.js](eldermere/world/library-stacks.js) bends the covers at close range. |

### Sound

The two original banks are mono MP3s at 32 kHz with gapless duration tags. Each cell holds one finished cue. Preserve the offset and duration of each cell, including its release. Use original recordings or cleared sources. The credits and [licence notes](LICENCE-NOTES.md) identify the libraries.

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

`eldermere/assets/eldermere-hearth.mp3` runs for 49.98 seconds. [earshot.js](eldermere/ink/earshot.js) uses 25 cues. Make the final two loops seamless.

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
