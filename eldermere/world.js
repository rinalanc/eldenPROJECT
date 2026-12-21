import {makeSouth} from './world/south/march.js';
import {townDepth} from './world/city-depth.js';
import {makeBurn} from './world/burn.js';
import {makeListener} from './world/listener.js';
import {makeLand} from './world/land.js';
import {makeNavigation} from './world/navigation.js';
import {makeStudio} from './world/carve.js';
import {makeTerrain, makePeaks} from './world/valley.js';
import {makeFungi} from './world/fungi.js';
import {makeGrove} from './world/grove.js';
import {makeUndergrowth} from './world/undergrowth.js';
import {makeAshlar} from './world/masonry.js';
import {makeRuins} from './world/ruins.js';
import {makeWater} from './world/water.js';
import {makeAbbey} from './world/abbey.js';
import {makeRaven} from './world/raven.js';
import {makeTown} from './world/town.js';
import {makeHollow} from './world/hollow.js';
import {makeByways} from './world/byways.js';
import {makeHartPool} from './world/pool.js';
import {makeMarches} from './world/marches.js';
import {makeHomeward} from './world/homeward.js';
import {makeSkyway} from './world/skyway.js';
import {makeTor} from './world/tor.js';
import {makeBanks} from './world/brushwood.js';
import {makeMill} from './world/mill.js';

export async function createWorld(options,paint) {
  options.ui.stage('Raising the valley…')
  const land = makeLand(options.survey);
  const nav = makeNavigation(land);
  const studio = makeStudio(options);
  const state = {studio,land,nav,camera:options.camera,dress:makeAshlar(studio),
    cityLamps:[]};
  state.water = makeWater(state);
  await paint()
  makeTerrain(state);
  await paint()
  makePeaks(state);
  await paint()
  makeFungi(state);
  await paint()
  makeGrove(state);
  await paint()
  makeRuins(state);
  await paint()
  const raven = makeRaven({...state,onMesh:options.onMesh});
  await paint()
  const sanctuary = makeAbbey(state);
  options.ui.stage('Carving the old city…')
  await paint()
  makeTown(state);
  await paint()
  const shrine = makeHollow(state);
  await paint()
  const armillary=makeByways(state);
  makeUndergrowth(state);
  await paint()
  makeHartPool(state);
  nav.settle();
  makeMarches(state);
  await paint()
  nav.excavate();
  const mill=state.mill=makeMill(state);
  await paint()
  makeBanks(state);
  await paint()
  makeTor(state);
  await paint()
  makeBurn(state);
  townDepth(state);
  const flight=makeSkyway(state);
  const listener=makeListener(state);
  options.ui.stage('Tracing the Southern Road…')
  await paint()
  await makeSouth(state,paint);
  await paint()
  const ready=Promise.all([raven,sanctuary.ready,listener]);
  studio.update(0, 0);
  return {
    ...land, ready, group:studio.group, resolveMove:nav.resolveMove, cameraDistance:nav.cameraDistance,
    escapeRoute:makeHomeward(land,nav),
    cityLamps:state.cityLamps, update:studio.update, dispose:studio.dispose, evocation:sanctuary.evocation, armillary, mill, ...shrine, ...flight
  };
}
