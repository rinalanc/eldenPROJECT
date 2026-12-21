import {newWards} from './city-ward.js';
import {makeStreets} from './streets.js';

export function makeTown(state) {
  newWards(state,makeStreets);
}
