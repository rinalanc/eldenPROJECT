import * as THREE from 'three';
import {southernBounds,southernRelief} from './south/skyline.js';
import {southernTour} from './south/skytour.js';
import {elevations} from './relief.js';
import {clamp,mix,smooth} from './land.js';
import {makeChoir,makeRoost} from './choir.js';
import {makeHighlands} from './highlands.js';

// The abbey faces down the valley. Local u runs across the west door,
// d runs outward along the landing causeway, and heights are world y.
export const axis={x:42.73,z:-260.4,c:.950574,s:.310498,deck:72.56};
const {x:cx,z:cz,c,s}=axis;
export const plaza=(u,d)=>({x:cx+c*u-s*d,z:cz+s*u+c*d});
export const local=(x,z)=>({u:(x-cx)*c+(z-cz)*s,d:(z-cz)*c-(x-cx)*s});
const bounds=Object.freeze({minX:-71,maxX:77,minZ:-267,maxZ:570,roof:110});
const outbound=[
  [36.55,36,-255.63],[33.19,39.112,-245.44],[32.694,41.567,-226],[26,46,-206],[7,54,-185],
  [-18,59,-177],[-39,43,-151],[-33,39,-119],[-11,42,-94],[-14,41,-64],
  [-25,40,-34],[-19,39,-14],[1,37,-5],[24,37,-16],[24,40,-42],
  [25,43,-70],[38,46,-96],[41,49,-117],[36,52,-144],[22,55,-170],
  [14,62,-192],[16,72,-211],[29,81,-229],[35,86.5,-236],[38.5,89.5,-247.45]
];
const homeward=[
  [38.5,89.5,-247.45],[35,87,-236],[19,81,-221],[-4,77,-211],[-29,65,-216],
  [-52,54,-207],[-59,45,-182],[-51,38,-154],[-21,33,-137],[12,32,-131],
  [43,33,-121],[61,37,-134],[57,38,-162],[37,41,-187],[23,42,-211],
  [29.1,44.46,-231],[33.19,39.112,-245.44],[36.55,36,-255.63]
];

// Equal metres along the curve keep the moth's speed independent of the
// spacing of control points. Store positions and a unit tangent per post.
function course(keys) {
  const path=new THREE.CatmullRomCurve3(keys.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  path.arcLengthDivisions=1300;
  const length=path.getLength(),count=Math.ceil(length*2.5);
  const source=path.getSpacedPoints(count),posts=[];
  // Ease through bends over several wingbeats. Mirror the end tangents
  // so neither landing nor takeoff moves off the centre of its rosette.
  const weights=Array.from({length:95},(_,i)=>Math.exp(-.5*((i-47)/15)**2));
  const sum=weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<=count;i++) {
    const v=new THREE.Vector3();
    for(let j=0;j<weights.length;j++) {
      const k=i+j-47,w=weights[j];
      if(k<0)v.addScaledVector(source[0],2*w).addScaledVector(source[-k],-w);
      else if(k>count)v.addScaledVector(source[count],2*w).addScaledVector(source[2*count-k],-w);
      else v.addScaledVector(source[k],w);
    }
    posts.push(v.multiplyScalar(1/sum));
  }
  function sample(distance){
    const index=clamp(distance/length)*count,i=Math.min(count-1,index|0),t=index-i;
    const p=posts[i],q=posts[i+1],a=posts[Math.max(0,i-1)],b=posts[Math.min(count,i+2)];
    const dx=mix(q.x-a.x,b.x-p.x,t),dy=mix(q.y-a.y,b.y-p.y,t),dz=mix(q.z-a.z,b.z-p.z,t);
    const w=1/Math.hypot(dx,dy,dz);
    return {x:mix(p.x,q.x,t),y:mix(p.y,q.y,t),z:mix(p.z,q.z,t),dx:dx*w,dy:dy*w,dz:dz*w};
  }
  return {sample,length};
}

// Distances to the measured roofline are smoothed once on demand.
// The small survey is shared by all visits to the shrine.
function flightRelief() {
  const x0=-94,z0=-290,W=98,H=160,N=W*H,step=2,field=elevations;
  function pad(radius) {
    const map=Float32Array.from(field),n=Math.ceil(radius/step);
    for(let i=0;i<N;i++){
      const h=field[i];
      if(h<=0)continue;
      const x=i%W,z=Math.floor(i/W);
      for(let j=Math.max(0,z-n);j<=Math.min(H-1,z+n);j++)for(let k=Math.max(0,x-n);k<=Math.min(W-1,x+n);k++) {
        if((k-x)**2+(j-z)**2>n*n+n)continue;
        const p=k+j*W;
        if(map[p]<h)map[p]=h;
      }
    }
    // Give rising ground a gradual shoulder on both sides. Both sweeps
    // are conservative and keep free-flight altitude changes continuous.
    const direct=radius>2?map.slice():null;
    const rise=2.43;
    for(let i=W+1;i<N;i++) {
      map[i]=Math.max(map[i],map[i-W]-rise,map[i-1]-rise,
        map[i-W-1]-rise*1.394,map[i-W+1]-rise*1.394);
    }
    for(let i=N-W-2;i>=0;i--) {
      map[i]=Math.max(map[i],map[i+W]-rise,map[i+1]-rise,
        map[i+W+1]-rise*1.394,map[i+W-1]-rise*1.394);
    }
    // A tall ridge outside the northern limit lies directly behind
    // the hanging rock. Under the island retain the measured obstacle
    // field but shorten the lead-in to that unreachable summit.
    if(direct)for(let i=0;i<N;i++) {
      const x=x0+i%W*step,z=z0+Math.floor(i/W)*step;
      const gap=Math.hypot(x-42.11,z+262.77);
      const limit=39.46+.83*Math.max(0,gap-7.74);
      map[i]=Math.max(direct[i],Math.min(map[i],limit));
    }
    return map;
  }
  const near=pad(1),broad=pad(6.7);
  return function ground(x,z,r) {
    const gx=clamp((x-x0)*.5,0,W-1.001),gz=clamp((z-z0)*.5,0,H-1.001);
    const i=Math.floor(gx),j=Math.floor(gz),a=gx-i,b=gz-j,k=i+j*W;
    const h=r<2?near:broad;
    return mix(mix(h[k],h[k+1],a),mix(h[k+W],h[k+W+1],a),b)+.72+.43*r+Math.max(0,r-7);
  };
}

function deckHeight(d) {
  return 72.15+.41*smooth(9.64,6.33,d);
}
// The free camera uses the same local transect as the altar and gates.
// The door obstruction swings away in step with the two cedar leaves.
function chapelDistance(a,b,answer) {
  const first=local(a.x,a.z),last=local(b.x,b.z);
  const len=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const count=Math.ceil(len/.114);
  const angle=smooth(1.2,4.3,answer)*1.576,ca=Math.cos(angle),sa=Math.sin(angle);
  for(let j=1;j<=count;j++) {
    const t=j/count,d=mix(first.d,last.d,t),u=Math.abs(mix(first.u,last.u,t));
    const h=mix(a.y,b.y,t)-axis.deck;
    const cap=Math.max(.16,t*len-.217);
    if(h<deckHeight(d)-axis.deck+.238)return cap;
    if(d>6.918)continue;
    if(Math.abs(u-3.786)<.397&&Math.abs(d-6.417)<.392&&h<1.894)return cap;
    if(u>7.396&&u<9.163&&d> -13.172&&h<1.934)return cap;
    if(d>1.786)continue;
    if(d> -1.542&&u>4.396&&u<9.053)return cap;
    if(Math.abs(d)<1.046||Math.abs(d+11.927)<1.049){
      if((u>3.131&&u<6.422)||h>9.599)return cap;
    }
    if(d<.372&&d> -12.65&&u>4.116&&u<6.453)return cap;
    if(d<.924&&d> -4.432){
      const distance=(3.427-u)*ca-(d+.097)*sa;
      const side=(3.427-u)*sa+(d+.097)*ca;
      if(distance>-.12&&distance<3.593&&side>-.326&&side<.512)return cap;
    }
  }
  return Infinity;
}
function onDeck(x,z,oldX,oldZ,r,age) {
  const {u,d}=local(x,z);
  const open=age>=3.31;
  const targets=[];
  const box=(w,a,b)=>targets.push({u:clamp(u,-w+r,w-r),d:clamp(d,a+r,b-r)});
  const h=Math.hypot(u,d-13.625),k=Math.min(1,(6.822-r)/Math.max(.001,h));
  targets.push({u:u*k,d:13.625+(d-13.625)*k});
  box(3.243,3.16,14.18);
  box(7.141,1.736,5.981);
  box(2.877,open?-13.118:.32,4.54);
  if(open)box(3.818,-10.648,-4.164);
  const delta=a=>(a.u-u)**2+(a.d-d)**2;
  const q=targets.reduce((a,b)=>delta(a)<delta(b)?a:b);
  if(open&&age<4.3&&q.d<.261&&q.d> -3.989) {
    const half=3.427*(1-Math.cos(smooth(1.2,4.3,age)*1.576))-.207-r;
    q.u=clamp(q.u,-half,half);
  }
  return {...plaza(q.u,q.d),y:deckHeight(q.d)};
}

export function makeSkyway(state) {
  const {land,studio}=state;
  const away=course(outbound),home=course(homeward);
  let southern;
  const southernFloor=southernRelief(state);
  land.sites.roost={x:36.55,y:10.49,z:-255.63,yaw:2.686};
  land.sites.shrine={x:38.5,y:72.15,z:-247.45,yaw:-.296};
  land.sites.choir={x:41.88,y:72.56,z:-258.02};
  makeRoost(state);
  let map,choir,highlands,engaged=false,answer=-1,opened=false;
  const gateAge=()=>opened?4.3:answer;
  const ensure=()=>map||(map=flightRelief());
  // Assemble the upper valley during the existing boarding animation.
  // Direct chapter entry, which may be at altitude, completes it at once.
  let construction,firstTile,prepared=false,loadTime=0;
  function* build() {
    ensure();yield;
    // Survey after the land and the actors exist. No work for a rider
    // who has yet to call the Glasswing.
    if(southernFloor.prepare)yield* southernFloor.prepare();
    else {southernFloor(0,32);yield;}
    choir=yield* makeChoir(state,axis);
    highlands=yield* makeHighlands(state,flightFloor);
  }
  function prepare(budget) {
    if(prepared)return;
    if(!construction){
      firstTile=studio.group.children.length;
      construction=build();
    }
    const stop=performance.now()+budget;
    do {
      prepared=construction.next().done;
    }while(!prepared&&performance.now()<stop);
    if(prepared)construction=null;
  }
  const island=(x,z)=>Math.hypot(x-cx,(z-cz)*.753);
  function flightFloor(x,z,r=6.4,y=Infinity) {
    // The two canopy surveys overlap above the wooded pass. Take the
    // upper envelope at the join, tapering out each margin on its side.
    if(z>=28)return southernFloor(x,z,r);
    const ground=ensure()(x,z,r),d=island(x,z);
    if(z>-6) {
      const below=southernFloor(x,z,r),ridge=Math.max(ground,below);
      return z<12?mix(ground,ridge,smooth(-6,12,z)):mix(ridge,below,smooth(16,28,z));
    }
    if(y<55||d>75)return ground;
    const {u,d:t}=local(x,z);
    const pad=Math.max(0,Math.hypot(u,t-13.625)-8.431-r);
    const tower=Math.max(0,Math.hypot(u,t+1.82)-2.6-r);
    const nave=Math.hypot(Math.max(0,Math.abs(u)-6.4),Math.max(0,Math.abs(t+5.9)-7.4));
    const rock=Math.max(0,Math.hypot(u,(t+2.47)*.881)-15.884-r);
    const flag=Math.max(0,Math.hypot(Math.max(0,Math.abs(u+10.896)-3.35),t+5.439)-.615-r);
    return Math.max(ground,73.85+.76*r-pad*1.36,99.481+.81*r-tower*2.52,
      91.389+.72*r-2.08*Math.max(0,nave-r),74.231+.716*r-rock*1.78,88.931+.738*r-flag*2.37);
  }
  function ceiling(x,z,r=6.4,y=Infinity) {
    const d=island(x,z)-r;
    if(y>=55||d>35)return Infinity;
    return Math.max(ensure()(x,z,r)+.35,43+Math.max(0,d-3)*.54+26*smooth(19,35,d));
  }
  const skyway={
    ...away,home,bounds,ceiling,span:southernBounds,
    get long(){return southern??=course(southernTour);},
    get crossing(){
      // Remain on the rising side of the wooded pass.
      const path=this.long;
      let a=0,b=Math.min(500,path.length);
      for(let i=0;i<16;i++){
        const middle=(a+b)/2;
        if(path.sample(middle).z<0)a=middle;else b=middle;
      }
      return a-5.9;
    },
    get engaged(){return engaged;},
    get answer(){return answer;},
    active(flag,boarding=false) {
      if(flag&&!boarding)prepare(Infinity);
      engaged=!!flag;
      if(!engaged){answer=-1;opened=false;}
    },
    walk(x,z,oldX,oldZ,r=.34){return onDeck(x,z,oldX,oldZ,r,gateAge());},
    cameraDistance(a,b){return chapelDistance(a,b,gateAge());},
    height(x,z){return deckHeight(local(x,z).d);}
  };
  // On a second peal the doors remain open for the whole visit.
  const chime=()=>{if(engaged&&(answer<0||answer>=15))answer=0;};
  studio.flows.push((dt,t)=>{
    if(engaged&&answer>=0)answer+=dt;
    if(answer>=4.3)opened=true;
    if(engaged&&!prepared) {
      loadTime+=dt;
      prepare(loadTime<2.21?Math.min(12,Math.max(5.2,dt*382)):Infinity);
    }
    if(!prepared){
      if(construction)for(let i=firstTile;i<studio.group.children.length;i++){
        const m=studio.group.children[i];
        if(m.userData.sky)m.visible=false;
      }
      return;
    }
    choir?.update(dt,t,engaged,answer,gateAge());
    highlands?.(engaged);
  });
  return {skyway,flightFloor,chime};
}
