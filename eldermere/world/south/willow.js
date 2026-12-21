import {growWillow} from './willow-wood.js';
import {hangLights} from './willow-lights.js';
import {candleCourt} from './willow-court.js';
import {willowGarden} from './willow-garden.js';
import {sites} from './chart.js';

export function makePlace(state) {
  const {studio,nav}=state,{x:X,y:Y,z:Z}=sites.willow;
  const title=name=>'The Lantern Tree · '+name;
  const place={X,Y,Z,title,studio,
    block(x,z,r,h,y=0,cameraOnly=false) {
      nav.trunk(X+x,Z+z,r,h,Y+y,cameraOnly);
    },
    put(shape,mat,name,range,shadow=false) {
      for(let i=0;i<shape.p.length;i+=3) {
        shape.p[i]+=X;shape.p[i+1]+=Y;shape.p[i+2]+=Z;
      }
      return studio.mount(shape,mat,title(name),range,shadow);
    },
    scatter(shape,rows,mat,name,range,shadow=false) {
      const points=rows.map(([x,y,z,...scale])=>[x+X,y+Y,z+Z,...scale]);
      studio.scatter(shape,points,mat,title(name),range,512,shadow);
    }
  };
  const tree=growWillow(place);
  const lights=hangLights(state,place,tree);
  const beds=candleCourt(place);
  beds.ivy.push(...tree.ivy);
  willowGarden(place,beds);
  return lights;
}
