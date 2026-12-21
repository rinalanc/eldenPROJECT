# Eldermere licence notes

The [project licence](LICENSE) covers the maker’s original work on [Patch](https://patch.gg/terms). Third-party material keeps its own terms. Use the [credits](Credits.md) with this inventory. The [restoration guide](MISSING_ASSETS.md) describes the ten files supplied only to the build.

## Private inputs

Keep these inputs out of Git, Git LFS and source archives. Deliver their runtime data only with the finished game. A browser receives the data needed to play. Bundling cannot guarantee confidentiality or confer permission to reuse an asset.

| Material | Origin and handling |
| --- | --- |
| `eldermere/people/stride.js` | A fitted movement sampler based on [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) walks, running and Start Walking, together with CMU studies. The [Mixamo guidance](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400) distinguishes game use from redistributing animation files. Keep the combined curves private. The project’s live foot placement, terrain response, saddle choreography and clothing remain in source. |
| `eldermere/assets/rowan-tread.mp3` and `eldermere/assets/eldermere-hearth.mp3` | Edited cue sheets incorporating [Sonniss GameAudioGDC](https://sonniss.com/gameaudiogdc/) takes. Follow the [bundle licence](https://sonniss.com/gdc-bundle-license/). Keep the sounds integrated in the game. Do not share the banks as sound effects or use these recordings for AI development or training without the required permission. |
| `eldermere/assets/raven.glb` and `eldermere/assets/vesper.glb` | The Raven Gate and Vesper Pilgrim began as studies using supplied reference frames with Nano Banana 3 via [fal](https://fal.ai/terms). [Meshy 7.5](https://fal.ai/models/meshy/v7.5/image-to-3d) produced the initial meshes. Blender and glTF Transform prepared the fitted, textured sculptures. Neither contains animation. |
| `eldermere/assets/hart-glass.jpg`, `lancets.jpg`, `skyglass.jpg`, `hearths.webp` and `eldermere/world/bindings.webp` | Stained glass, cottage crests and book spines prepared from Nano Banana 3 studies using supplied frames. These atlases have been fitted to the game’s architecture and lighting. |

The frame-based studies draw on [Thaddeus Viel’s visual work](https://www.instagram.com/p/DXXPg8kFHxQ/). The source posts, images, audio and prompts stay outside both the game and its source repository. Permission to publish the resulting two sculptures and five textures as reusable source assets has not been established. Keep them private unless cleared or replaced. See [Meshy’s guidance on reference rights](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially). Confirm rights separately for any planned public distribution.

### Motion acknowledgement

[Carnegie Mellon University Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/), sequences 35_02 and 09_01, via [Bruce Hahne’s BVH conversion](https://github.com/Shriinivas/cmubvh). The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. See the [database FAQ](https://mocap.cs.cmu.edu/faqs.php). The original motion downloads and working rigs remain outside the project.

### Sonniss recording details

The following GameAudioGDC editions identify the recording libraries used for the two private mixes. The [credits](Credits.md) also list the CC0 layers by creator and recording.

| Edition and part | Library and material |
| --- | --- |
| 2017, part 4 | G4F SFX, *Horses*. Galloping outside in sand, walking on stone 03, snort 03 and distant whinny 01 |
| 2017, part 5 | Joshua Reinhardt, *Ultimate Cloth and Prop Collection*. Leather backpack jog |
| 2017, part 8 | Tovusound, *Edward Extended Footsteps*. 015 asphalt boot, 169 grass sneaker and 289 landing on rocks |
| 2018, part 2 | Discover Oregon, *Ravens and Robins*. Medlock raven close recording and Ravens 3 |
| 2018, part 2 | Charlie Atanasyan, Faunethic Chile sound library. Village market with voices and footsteps |
| 2018, part 5 | Soundrangers, *Foley Elements Foliage*. Leaf pile pickup 04 |
| 2018, part 6 | The Sound Pack Tree, *Footstep Loops*. 1879 wooden stairs down at 80 footsteps per minute |
| 2018, part 6 | TheWorkRoom Audio Post, *Cloths & Sponges Foley*. Cloth 29 and Cloth 61 |
| 2019, part 3 | PMSFX, *STEPS Dirt & Gravel*. Stereo walk loop 1 |

## Artwork and data in the source checkout

The following files are part of the source edition. Git LFS stores the binary media. Original production materials remain subject to the [project licence](LICENSE).

| Files | Origin |
| --- | --- |
| `eldermere/assets/listener.glb` | The Listener, a procedural sculpture made for the capital. Its stone and horn geometry carry vertex colours. |
| `eldermere/assets/votive.glb` and `eldermere/people/rowan-bay.bin` | The traveller and Rowan were developed from two original concept images generated for this game. Meshy 7.5 supplied initial surfaces. The traveller uses a custom fitted skin with no animation clips. Rowan’s packed torso combines fitted geometry and joint weights with the game’s live limbs, crest, tail, hooves and tack. |
| `eldermere/assets/compass.jpg` | A celestial dial study generated with Nano Banana 3 via fal, cropped and resized for the Armillary. |
| `eldermere/assets/dawn.jpg`, `eldermere/ink/{openings,map-plates,panel,slip}/` and `eldermere/shell/front/watching-sky.webp` | In-game views prepared for loading, navigation, the chapter pages and the opening screen. |
| `eldermere/world/south/moon-basin.webp` and `eldermere/library/maple.json` | Procedural lunar relief and branching data for the library’s tree. |
| `eldermere/shell/seal.svg` | A drawn eye emblem for the interface. |

## Recording credits for the source edition

The production records identify these recordings as [CC0](https://creativecommons.org/publicdomain/zero/1.0/). They were edited, filtered, looped or layered with original sound. All seven MP3s are under `eldermere/assets/`.

| Files | Sources |
| --- | --- |
| `wind.mp3` and `river.mp3` | [Thimras, Park Ambiences](https://opengameart.org/content/park-ambiences). The private horse mix also incorporates a filtered wind excerpt. |
| `sluice.mp3` and `mill.mp3` | [phonoflora, Woodbridge tide mill](https://freesound.org/s/535013/). The turning mechanism adds [tombinambur, wooden gears](https://freesound.org/s/347628/). |
| `paddles.mp3` | Water from [hz37](https://freesound.org/s/401911/) and [Filmscore](https://freesound.org/s/825408/). |
| `firelight.mp3` | Fire from [JWS24](https://freesound.org/s/790754/) and [oldbean3](https://freesound.org/s/658872/). |
| `southern-road.mp3` | Original sound design with [Kodack](https://freesound.org/s/256862/), [unfa](https://freesound.org/s/613669/), [JWS24](https://freesound.org/s/790754/), [magnuswaker](https://freesound.org/s/592388/), Craig Smith’s [metal](https://freesound.org/s/675460/), [chains](https://freesound.org/s/481925/) and [bell](https://freesound.org/s/479985/), [Vrymaa](https://freesound.org/s/734622/), [BogumilaMerc](https://freesound.org/s/835833/) and [AGC66](https://freesound.org/s/394657/). |

## Engine and type

- [Three.js](https://github.com/mrdoob/three) 0.187.0 uses the MIT licence, © 2010–2026 three.js authors.
- [Cinzel](https://github.com/NDISCOVER/Cinzel) and [IM Fell English](https://fontsource.org/fonts/im-fell-english) come from Fontsource under the SIL Open Font License 1.1. The packages identify © 2020 The Cinzel Project Authors and Google Inc. respectively.
- [Vite](https://github.com/vitejs/vite) 7.3.8 is the MIT-licensed build tool.

Keep the engine and font copyright and licence texts collected by [build.mjs](build.mjs) with the playable build. Retain the upstream terms and credits if changing dependencies or replacing media.
