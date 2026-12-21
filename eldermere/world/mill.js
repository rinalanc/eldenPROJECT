import {makeHarvest} from './harvest.js';
import {timber,oak,peat} from './joinery.js';
import {bentStock,halo} from './mill-stock.js';
import {crossingDeck,balustrade,keeper} from './mill-bridge.js';
import {moths} from './mill-silk.js';
import {trail} from './grove.js';
import {makeOrchard} from './orchard.js';
import {makeHouses} from './cottage.js';
import {makeMillwright} from './millwright.js';
import * as THREE from 'three';
import {PI,smooth,mix,random} from './land.js';
import {Carving,glaze} from './carve.js';
import {center,width,waterLevel,course,wheelSite,landings,bridgeY} from './stream.js';

const v=(x,y,z)=>new THREE.Vector3(x,y,z);
const pull=age=>PI*smooth(.56,1.74,age);
function grip(age) {
  const a=pull(age);
  return v(-58.744+.162*Math.cos(a),2.461+.162*Math.sin(a),-115.58);
}
function river(c) {
  const {studio,water,land}=c;
  const plane=new Carving();
  plane.surface(0x27594d,12,96,(u,f)=>{
    const t=mix(94.01,151.41,f),x=center(t)+(u*2-1)*(width(t)+.92);
    const a=Math.sin(t*1.47+x*.63)+Math.cos(x*.77-t*2.82);
    const sheen=.61+.27*Math.sin(u*PI)+.076*a;
    return [x,waterLevel,-t,sheen,x/5.7,-t/6.3,glaze(0x244843,0x5b8b68,.326+.16*a)];
  });
  const rill=studio.material('millwater',{kind:'water',side:THREE.DoubleSide,mill:true,map:studio.material('water').map,hatch:.64});
  const sheet=studio.mount(plane,rill,'Millwater',137,false);
  sheet.userData.noShadow=true;
  water.fall(center(94),waterLevel,-94.06,-8.81,5.63,0,2.23,.88);
  const base=land.surface(-52.8,-155.78);
  water.fall(-51.6,Math.max(1.8,base+.47),-152.1,.48,2.47,.04,1.37,.74);
}

function paths(c) {
  const {studio,nav}=c;
  const dock=new Carving(),parapet=new Carving(),fill=new Carving();
  for(const side of [-1,1]){
    const X=d=>-50+side*d;
    for(let i=0;i<78;i++){
      const t=125+.254*i;
      const mark=Math.min(...landings.map(h=>Math.abs(t-h)));
      let lo=4.5;
      if(mark<1.002){
        for(const [offset,r,y] of [[4.5,.98,.538],[5.48,.44,.687],[5.92,.53,.873]]){
          fill.box(X(offset+r*.5),y-.188,-t,r-.01,.376,.25,0x795b40,1,.017);
        }
        lo=6.45;
      }
      const w=7.48-lo;
      dock.box(X(lo+w*.5),.923,-t,w,.234,.249,i%3?0xa1764a:0x7a5439,.89+.12*Math.cos(3.231*i),.016);
      if(!(i%7)&&mark>1.128){
        dock.prism(X(4.656),-.166,-t,.1,.098,1.184,0x523b2b,7);
      }
    }
    dock.box(X(6.517),.389,-134.86,.183,1.08,19.81,0x674529);
    dock.box(X(7.315),.406,-134.86,.36,.97,19.8,0x4c3629);
    for(const [a,b] of [[125,128.6],[130.41,133.51],[135.51,138.47],[140.46,144.9]]){
      dock.box(X(4.727),.341,-(a+b)*.5,.369,1.16,b-a,0x4c3629);
    }
    for(const t of landings)for(const step of [-1.15,1.15]){
      dock.prism(X(4.597),-.191,-t+step,.135,.119,1.448,0x502f20,8);
      dock.prism(X(4.597),1.248,-t+step,.149,.135,.074,0xb18e56,8);
    }
    nav.block(-50,-120+1.768*side,15.66,.196,1.43,1.07);
    balustrade(parapet,c.bridgeLights,side);
    keeper(parapet,side);
  }
  crossingDeck(dock);
  for(const side of [-1,1]){
    for(const q of [-1,1])fill.box(-50+5.996*side,.57,-120+1.375*q,2.76,1.03,1.29,0x7b6d57,1,.122);
  }
  studio.mount(fill,'millwork','Steps of the paper lanterns',75,true);
  studio.mount(dock,'milltimber','Oak boards by the millstream',89,true);
  studio.mount(parapet,'milltimber','The applewood bridge',92,true);
}


// The two bent ribs are built up in paired courses, staggered so there
// is no continuous joint across a span. They land on four stone shoes.
function bridgeRibs(c) {
  const timberwork=new Carving(),stone=new Carving(),bands=new Carving(),ivy=new Carving();
  const rnd=random(739115);
  const bend=x=>.719+2.202*Math.sqrt(Math.max(0,1-(x/5.128)**2));
  for(const s of [-1,1]) {
    const z=-120+1.692*s;
    const p=(x,l,d=0)=>[-50+x,bend(x)+l,z+s*d];
    const rib=fn=>Array.from({length:23},(_,i)=>fn(-4.937+9.874*i/22));
    const tones=Array.from({length:22},()=>rnd(.811,1.163));
    bentStock(timberwork,rib(x=>p(x,-.053)),.231,.304,0x70402c,i=>tones[i]);
    bentStock(timberwork,rib(x=>p(x,.063,.131)),.103,.117,0xaf7545);
    bentStock(timberwork,rib(x=>p(x,-.201,.124)),.086,.142,0x533427);
    bentStock(timberwork,rib(x=>[-50+x,bridgeY(-50+x)-.351,z]),.161,.313,0x754126);
    for(let i=0;i<22;i++) {
      const a=-4.937+9.874*i/22,b=-4.937+9.874*(i+1)/22;
      if(i%2) {
        const x=(a+b)*.5;
        const P=p(x,-.007,.2);
        timber(bands,p(x,-.227,.192),p(x,.187,.192),.103,0x493a2b,.056);
        bands.rod(P,[P[0],P[1],P[2]+s*.067],.048,0xca8441,6,.038);
      }
    }
    for(const d of [-1,1]) {
      for(let i=1;i<=5;i++){
        const x=d*i*.753,y=bridgeY(-50+x)-.361;
        timber(timberwork,p(x,.026),[-50+x,y,z],.14,0x744226,.181);
        timber(timberwork,p(x,.087),[-50+x-.721*d,bridgeY(-50+x-.721*d)-.309,z],.108,0x684433,.106,.831);
      }
      const X=-50+5.083*d;
      for(let layer=0;layer<4;layer++) {
        const y=.047+layer*.312,w=1.709-layer*.136;
        for(let q=0;q<2;q++) {
          const x=X+(q-.5)*w*.501;
          stone.box(x,y,z,w*.489,.304,rnd(.878,1.049),layer%2?0x786049:0x8b7352,rnd(.76,1.196),.071,rnd(-.012,.012));
        }
      }
      stone.box(X,1.207,z,1.391,.198,1.072,0xaa8a64,.841,.11);
      for(let k=0;k<5;k++)trail(ivy,X+rnd(-.47,.527),1.274,z+s*.537,rnd(.237,.73),rnd,0x70833b,.497);
    }
  }
  for(let j=-5;j<=5;j++){
    const x=-50+j*.835;
    timber(timberwork,[x,bridgeY(x)-.455,-121.841],[x,bridgeY(x)-.455,-118.159],.231,oak,.196);
    if(!(j%2)){
      timber(timberwork,[x,bend(x+50)-.047,-121.758],[x,bend(x+50)-.047,-118.243],.189,peat,.208);
    }
  }
  for(const side of [-1,1])for(const t of landings) {
    for(const q of [-1,1]){
      const x=-50+side*4.597;
      const z=-t+1.15*q;
      for(let n=0;n<3;n++){
        halo(bands,x,1.139+n*.033,z,.127,.023,0xba8742,'y',9);
      }
      const mooring=[[x,1.172,z,.019],[x-.056*side,1.1,z+q*.151,.018],
        [x-.093*side,1.107,z+q*.367,.021],[x+.049*side,1.117,z+q*.528,.022]];
      bands.tube(mooring,0x8f6539,5);
      const where=-50+side*4.524;
      for(let k=0;k<4;k++){
        const Z=z+q*rnd(.21,.93);
        trail(ivy,where-side*.04,1.048,Z,rnd(.152,.554),rnd,0x758544,.501);
      }
    }
  }
  c.studio.mount(timberwork,'milltimber','Ribs of the applewood bridge',83,true);
  c.studio.mount(stone,'millwork','Four footing stones',81,false);
  c.studio.mount(bands,'milltimber','Lashings on the landing',58,false);
  c.studio.mount(ivy,'leaf','Pennywort on the abutments',54,false);
}

export function makeMill(state) {
  const {studio,land,camera}=state;
  const {DoubleSide:side}=THREE;
  for(const [name,kind,hatch,scale] of [['millwork','stone',.93,1.16],['milltimber','wood',.96,1.13],
      ['milltiles','stone',.91,.8],['millwall','stone',.86,1.1]]){
    studio.material(name,{kind,side,hatch,scale,mill:true});
  }
  let age=-1,lit=false;
  const doors=[],launches=[],windows=[],chimneys=[],hearths=[v(-40.13,1.141,-106.6)];
  for(const s of [-1,1]){
    for(const t of [141,131]){
      const i=doors.length;
      doors.push(Object.assign(v(-50+s*11.9,1.04,-t),{delay:5.8+i*.833,house:i,yaw:-s*PI*.5}));
    }
    for(const t of landings)launches.push(v(-50+s*4.91,.538,-t));
  }
  const sluice=v(-58.744,2.461,-115.58),wheel=v(...wheelSite);
  const flows=[];
  const mill={sluice,wheel,hearths,windows,chimneys,doors,launches,grip,course,
    pose(t,on){age=t;lit=!!on;},get age(){return age;},get lit(){return lit;}};
  const c={...state,mill,flows,bridgeLights:new Carving()};
  river(c);
  paths(c);
  bridgeRibs(c);
  makeMillwright(c);
  makeHouses(c);
  makeOrchard(c);
  makeHarvest(c);
  moths(c);
  studio.flows.push((dt,time)=>{
    if(Math.abs(camera.position.x+50)>132||Math.abs(camera.position.z+122)>135)return;
    for(const fn of flows)fn(dt,time,age,lit);
  });
  return mill;
}
