---
kind: game
engine: Three.js
---

# Eldermere

A bell hangs from the traveller’s pack. Across two valleys, beneath a watchful eye, something answers.

![The valley and the watching sky](eldermere/shell/front/watching-sky.webp)

Choose **Begin journey**. Walk under the red mushrooms or call Rowan and ride the old road north to the magus. Follow the little bells into town. Take the path behind you for the six wonders of the Southern Road.

## The answering bells

Your journal has eighteen blank pages. Turn the mill wheel, bow to the white hart, wake the wyrm and listen for a whale above the meadows. A visit marks a place on your map. What you do there earns the page. When the other seventeen are filled, climb to the cathedral and ring its bells.

You can also leave the book closed and wander. The atlas shows 28 destinations. Choose a place for fast travel, take a guided ride, or fly above the valleys on a glasswing.

## Controls

| Action | Keyboard and mouse | Standard controller |
| --- | --- | --- |
| Move and look | WASD, click the view and move the mouse | Left and right sticks |
| Run or gallop | Hold Shift | Right trigger |
| Interact | E | Bottom face button |
| Call or dismount Rowan | F | Top face button |
| Guided ride | R | Left face button |
| Glasswing | G | D-pad right |
| Map | M | View or Select |
| Journal | J | D-pad left |
| Pause, back | Escape | Start to pause, right face button to go back |

On a touchscreen drag on the left to move, farther to run, and on the right to look around. The **Controls** menu explains the riding, flying and map controls for each device.

The journal, a safe return point and preferences save locally in this browser when storage is available. **Continue** returns you to a nearby landmark. Movements in progress and the exact pose of the horse are temporary. **New journey** asks before clearing your pages and keeps your settings.

## Running the game

Enable hardware acceleration and WebGL 2. Try **Auto** first. On slower hardware select **Light** and a 30 FPS limit in Settings. Music and effects have separate controls.

The playable edition on Patch includes all runtime data. **Building from a clone requires three private files.** They are the traveller’s movement sampler and the two edited sound banks. Git LFS includes the finished sculptures and textures. Read [MISSING_ASSETS.md](MISSING_ASSETS.md) and [LICENCE-NOTES.md](LICENCE-NOTES.md). Use Node 22.12 or newer.

From the checkout root, supply the path to an authorised production folder containing `eldermere/`. Skip the restore command if all three files are already present.

```sh
git lfs pull
node tools/restore-assets.mjs "/path/to/authorised-production-root"
node tools/check-assets.mjs --exact
npm ci
npm test
npm run build
npm run preview
```

Use `npm run dev` to work locally. The release serves only `dist/`. Run `pch validate` and `pch check` on the built edition. The project uses the [Patch licence](LICENSE). See [Credits](Credits.md) for the artwork, motion studies, field recordings, engine and type.
