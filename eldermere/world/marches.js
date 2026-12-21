import {Carving,glaze} from './carve.js';
import {clearRill} from './stream.js';
import {TAU,random,noise,gorge,outerShelf,pathMargin} from './land.js';
import {rock} from './undergrowth.js';
import {blade,trail} from './grove.js';

// The path is lined with low grass, but the old woods beyond it are damp.
// Foxgloves show in the leaf litter where a little of the red light enters.
function foxglove(rnd) {
  const herb=new Carving();
  for(let i=0;i<11;i++) {
    const a=i*2.393;
    blade(herb,[0,0.013,0],a,rnd(0.242,0.523),rnd(0.111,0.284),rnd(0.048,0.112),
      glaze(0x37513e,0x81955a,rnd()),rnd(0.56,1.154),0.47);
  }
  const axis=t=>[0.118*t*t,t,-0.061*Math.sin(t*4)];
  herb.tube([0,0.35,0.65,0.921,1.02].map(t=>[...axis(t),0.022-0.018*t]),0x809661,4);
  for(let i=0;i<11;i++){
    const t=0.51+0.046*i,[x,y,z]=axis(t),a=i*2.39,l=0.101-0.063*i/11;
    const dx=l*Math.sin(a),dz=l*Math.cos(a);
    const bloom=glaze(0xc64450,0xf3ad75,i/11);
    herb.tube([[x,y,z,0.018],[x+dx,y+0.02,z+dz,0.403*l],[x+dx*1.27,y-0.53*l,z+dz*1.27,0.34*l]],bloom,5,1.173);
  }
  return herb;
}
function moor(seed) {
  const rnd=random(seed),h=new Carving();
  for(let i=0;i<13;i++){
    const x=rnd(-0.29,0.29),z=rnd(-0.24,0.24),a=rnd(0,TAU);
    const u=Math.sin(a),v=Math.cos(a),w=rnd(0.043,0.101),f=rnd(0.111,0.392);
    h.triangle([x-w*v,-0.091,z+w*u,0.261],[x+w*v,-0.091,z-w*u,0.314],
      [x+u*f,rnd(0.163,0.371),z+v*f,1.172],glaze(0x47614a,0xacac63,rnd()));
  }
  return h;
}

// A pair of tilted, moss-capped schist beds. They run into the higher
// terrain so the foot of the mountain breaks into broad overlapping steps.
function slateBank(rnd) {
  const shelf=new Carving();
  rock(shelf,rnd,0,-0.51,0,1.121,1.64,0.92,0x675d53,8,true,0.303);
  rock(shelf,rnd,-0.72,-0.23,0.227,0.74,0.931,0.484,0x736857,7,true,-0.184);
  for(let k=0;k<6;k++){
    const a=rnd(0,TAU),r=rnd(0.167,0.49);
    rock(shelf,rnd,Math.sin(a),-0.149,0.79*Math.cos(a),r,1.374*r,r*0.812,0x7e7756,6,true);
  }
  for(let j=0;j<3;j++)trail(shelf,rnd(-0.38,0.37),0.873,rnd(0.49,0.824),rnd(0.41,1.074),rnd,0x7e8846,0.644);
  return shelf;
}

export function makeMarches({studio,land,nav}) {
  const rnd=random(821761),flowers=[],reed=[],slate=[];
  const add=(set,x,t,r,h,light)=>set.push([x,land.surface(x,-t)-0.023,-t,rnd(0,TAU),r,h,r,light]);
  for(let i=0;i<6358;i++){
    const x=rnd(-76,81),t=rnd(-13,265);
    if(Math.abs(x)<32||x>0&&t>75||x<0&&t>149&&x> -46||t>192&&x> -57)continue;
    if(outerShelf(x,t)>0.085||gorge(x,t)>0.123)continue;
    const moisture=noise(x*0.13,t*0.162,6832);
    if(moisture<0.18)continue;
    for(let j=0;j<5+moisture*7;j++){
      const px=x+rnd(-1.627,1.627),q=t+rnd(-1.689,1.689);
      const r=rnd(0.494,1.646),h=r*rnd(0.41,1.31)*(.72+0.47*moisture);
      add(reed,px,q,r,h,rnd(0.487,1.376));
      if(moisture>0.61&&rnd()<0.143)add(flowers,px,q,r*0.77,h*0.836,rnd(0.891,1.462));
    }
  }
  // The ledges reach to the true edge of the gorge on either side.
  function crag(x,t,r,h){
    if(!nav.clear(x,-t,r*0.64))return;
    // Leave the southern bridleway open. Keep the random stream for the
    // two flanking banks identical when a blocking boulder is omitted.
    if(t< -9&&Math.abs(x)<3.66+1.26*r){rnd();rnd();return;}
    add(slate,x,t,r,h,rnd(0.561,1.117));
    if(h>0.57)nav.trunk(x,-t,r*1.152,h*1.67,land.surface(x,-t)-0.61*h);
  }
  for(let i=0;i<673;i++) {
    const west=i<339;
    const t=west?rnd(-13,264):rnd(-13,72);
    const x=west?-rnd(73.4,76.42):rnd(78.58,81.49);
    const r=rnd(0.323,2.19);
    crag(x,t,r,r*rnd(1.21,2.36));
  }
  for(const s of [-1,1]){
    for(let i=0;i<145;i++){
      const x=(i%2?1:-1)*rnd(32.31,74.31);
      if(x>0&&s>0)continue;
      let t=86+8.5*s;
      while(gorge(x,t)>0.072)t+=s*0.22;
      const r=rnd(0.323,1.14);
      crag(x,t+s*rnd(-0.71,1.91),r,r*rnd(0.451,1.41));
    }
  }
  const fox=foxglove(rnd),shelf=slateBank(rnd);
  // Grass catches in the windward pockets on the far side of the gorge,
  // behind the pilgrim's first footsteps and above the reed bed.
  for(const [x0,x1,t0,t1,n] of [[-18,18,-15,-9.75,387],[32,77,97,108,841],[20,32,158,167,237]]){
    for(let j=0;j<n;j++){
      const x=rnd(x0,x1),t=rnd(t0,t1);
      if(gorge(x,t)>0.125||t>0&&pathMargin(x,t)<0.96)continue;
      const s=rnd(0.48,1.73);
      add(reed,x,t,s,s*rnd(0.41,1.123),rnd(0.681,1.281));
      if(rnd()<0.054)add(flowers,x,t,s*0.683,s*0.671,rnd(0.842,1.29));
    }
  }
  for(let j=0;j<45;j++){
    const x=rnd(-14.18,14.18),t=rnd(-14.62,-12.31),r=rnd(0.482,1.751);
    crag(x,t,r,r*rnd(1.122,2.44));
  }
  const low=[];
  for(let j=0;j<81;j++){
    const x=rnd(31.13,73.71),t=rnd(96.24,103.45);
    if(gorge(x,t)>.118)continue;
    add(low,x,t,rnd(0.279,0.696),rnd(0.24,0.481),rnd(0.551,1.138));
  }
  const wild=p=>!clearRill(p[0],-p[2])&&(p[2]<8.1||Math.abs(p[0])>2.38+.36*Math.sin(p[2]*1.31));
  studio.scatter(moor(81296),reed.filter(wild),'grass','Bent grass in the marches',21,21,false);
  studio.scatter(fox,flowers.filter(wild),'grass','Foxgloves on the upper slopes',23,24,false);
  studio.scatter(shelf,slate.filter(wild),'stonework','Old schist ledges',37,24,true);
  studio.scatter(shelf,low,'stonework','Low outcrops at the gorge',21,24,false);
}
