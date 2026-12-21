import {burnLevel,springAt} from './land.js';
import {center,width,waterLevel} from './stream.js';

// The chase arm can sweep over water even though only the banks are
// walkable. Include the lens, the wave crests and a margin for the near
// plane. The actor still stands on the bed of a shallow ford.
export function belowWater(x,y,z) {
  const t=-z;
  if(y>.63||t<76||t>195)return false;
  // The last bend of the millstream lies over the lower gorge. A
  // lens outside the channel may still be below the wider river.
  if(x< -38&&x> -63&&t>93.92&&t<151.51&&y<waterLevel+.144&&
    Math.abs(x-center(t))<width(t)+1.083)return true;
  if(y< -1.85){
    if(Math.abs(x-51.53)<12.98&&Math.abs(t-132)<11.39)return true;
    if(Math.abs(x-23.3)<8.41&&Math.abs(t-139)<8.85)return true;
    if(y<burnLevel+.145&&x> -28.33&&x< -15.07&&t>152.36&&t<167.21)return true;
    if(y< -8.66&&Math.abs(t-86)<9.59&&Math.abs(x)<123.09)return true;
    if(y< -9.06&&Math.abs(t-176.88)<18.09&&Math.abs(x)<18.59)return true;
  }
  if(x>18&&x<32&&t>145.91&&t<161.23&&y<.21){
    const [cx,w,h]=springAt(t);
    return y<h+.147&&Math.abs(x-cx)<1.14*w+.116;
  }
  return false;
}
