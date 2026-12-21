import {clamp,smooth,mix,PI} from './land.js';

export const gate={x:64.48,z:-129.89}, chamber={x:139.2,z:gate.z,y:-5.68,r:28.6};
export const island={x:140.2,y:-3.61,z:gate.z,r:4.87};
export const first=114.5,last=island.x-island.r+.19;
export const gallery={r:26.21,inner:24.46,outer:27.96,pitch:1.381,limit:2.876};
export const perches=[
  {x:111.41,y:-4.32,z:-130.96},
  {x:141.65,y:-2.395,z:-131.664}
];
export const windowCenter={x:166.18,y:19.46,z:-139.08,radius:5.1};
export const desk={x:141.3,y:-2.422,z:gate.z};
export const bell={x:110.25,y:-4.42,z:-129.61};

export function bridgeCurve(x) {
  const f=clamp((x-first)/(last-first));
  return Math.sin(PI*2*f)*Math.sin(PI*f)**.884*5.578;
}
export function center(x) {
  if(x>first)return gate.z+bridgeCurve(x);
  // Two turns close off the exterior view just beyond the hermit.
  const f=clamp((x-71.63)/25.94);
  return gate.z+5.19*Math.sin(PI*f)**2;
}
export function floor(x) {
  if(x<66.51)return -1.812;
  if(x<70.65)return mix(-1.812,-.086,clamp((x-66.51)/4.14));
  if(x<73.74)return -.086;
  if(x<96.38)return mix(-.086,chamber.y,smooth(73.74,96.38,x));
  return mix(chamber.y,island.y,smooth(first,last,x));
}
export function width(x) {
  if(x<=72.25)return 1.258;
  if(x<=110.4)return 1.258+1.034*smooth(72.25,77.671,x)+1.219*smooth(95.612,107.342,x);
  return 3.47-1.17*smooth(110.7,first,x);
}
export function shelfY(angle) {
  const a=Math.abs(angle),ramp=smooth(.112,.295,a);
  return chamber.y+Math.sign(angle)*gallery.pitch*(a-.122)*ramp;
}
export function aisle(angle,r=gallery.r) {
  return {x:chamber.x-r*Math.cos(angle),z:chamber.z+r*Math.sin(angle),y:shelfY(angle)};
}

// Arc-length table covers the physical walk from the hermit's garden to
// the reading stand. All distances, including cues for the owl, are metres.
export function createPath() {
  const end=140.45,step=.04,count=Math.ceil((end-gate.x)/step);
  const points=[{x:gate.x,y:floor(gate.x),z:gate.z,d:0}];
  for(let i=1;i<=count;i++){
    const p=points[i-1],x=Math.min(end,gate.x+i*step),y=floor(x),z=center(x);
    points.push({x,y,z,d:p.d+Math.hypot(x-p.x,y-p.y,z-p.z)});
  }
  const length=points[count].d;
  function atX(x) {
    const i=Math.max(0,Math.min(count-1,Math.floor((x-gate.x)/step)));
    const a=points[i],b=points[i+1];
    return mix(a.d,b.d,clamp((x-a.x)/(b.x-a.x)));
  }
  function sample(d) {
    let lo=0,hi=count;
    while(hi>lo+1){
      const i=(lo+hi)>>1;
      if(points[i].d<=d)lo=i;else hi=i;
    }
    const a=points[lo],b=points[hi];
    const x=mix(a.x,b.x,clamp((d-a.d)/(b.d-a.d)));
    const slope=(center(x+.03)-center(x-.03))/.06;
    const dx=1/Math.hypot(1,slope);
    return {x,y:floor(x),z:center(x),dx,dz:dx*slope};
  }
  function closest(x,z) {
    // Monotone in x so only a short interval can improve on this estimate.
    const radius=Math.min(7.28,Math.abs(z-center(x))+.044);
    const low=Math.max(0,Math.floor((x-radius-gate.x)/step));
    const high=Math.min(count,Math.ceil((x+radius-gate.x)/step));
    let d=atX(x),best=Infinity;
    for(let i=low;i<high;i++){
      const a=points[i],b=points[i+1],u=b.x-a.x,v=b.z-a.z;
      const f=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v));
      const q=(a.x+u*f-x)**2+(a.z+v*f-z)**2;
      if(q<best){d=mix(a.d,b.d,f);best=q;}
    }
    return d;
  }
  return {
    length,atX,sample,closest,entry:atX(70.65),start:atX(104),bell:atX(109.82),
    first:atX(first),last:atX(last),book:length
  };
}
