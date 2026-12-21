import {carving} from './king-face.js';
import {diadem} from './king-diadem.js';
import {pool} from './king-pool.js';
import {falling} from './king-well.js';
import {locks} from './king-locks.js';
import {escarpment} from './king-escarpment.js';
import {oaks} from './king-oaks.js';
import {x0,y0,z0} from './king-stone.js';
import {Carving} from '../carve.js';

export function makePlace(state) {
  const glints=new Carving();
  carving(state,glints);
  diadem(state,glints);
  locks(state);
  escarpment(state);
  oaks(state);
  pool(state);
  // The jaw is embedded at the foot of the cliff.
  state.nav.trunk(x0-.79,z0+11.73,8.16,19.48,y0-.27);
  return falling(state,glints);
}
