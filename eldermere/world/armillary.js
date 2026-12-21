import * as THREE from 'three';
import {Carving} from './carve.js';
import {PI,TAU,mix,smooth} from './land.js';
import {engraveValley} from './atlas.js';

const origin=new THREE.Vector3(-25,3.06,-143);
const tilt=-.716,scale=1/75;
const target=new THREE.Vector3(-15,142,-118).multiplyScalar(scale).applyAxisAngle(new THREE.Vector3(0,1,0),tilt).add(origin);


const theta=-.848,ux=Math.sin(theta),uz=Math.cos(theta);
const pull=age=>TAU*smooth(.32,2.33,age);
function grip(age) {
  const a=pull(age);
  return new THREE.Vector3(-25+3.087*ux+.172*uz*Math.sin(a),
    2.397+.172*Math.cos(a),-143+3.087*uz-.172*ux*Math.sin(a));
}
function makeCrank(studio) {
  const gold=0xe6b05a,bronze=0xa76431,oak=0x6f402a;
  const base=new Carving(),bar=new Carving();
  const p=(a,r,z)=>[r*Math.sin(a),r*Math.cos(a),z];
  const band=(shape,r,z,w,c)=>shape.tube(Array.from({length:29},(_,i)=>[...p(i*TAU/28,r,z),w]),c,6);
  for(const [r,d,h,c] of [[.252,-.22,.063,bronze],[.213,-.161,.052,0x345047],[.119,-.12,.061,bronze],[.061,-.069,.082,gold]]){
    base.rod([0,0,d],[0,0,d+h],r,c,24);
    band(base,r,d+h,.012,gold);
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    base.rod(p(a,.153,-.106),p(a,.193,-.106),i%3?.007:.014,gold,5);
  }
  for(const s of [-1,1]){
    let prev;
    for(let i=0;i<=13;i++){
      const a=(i/13-.5)*2.22,u=s*(.134+.101*Math.cos(a)),v=.292*Math.sin(a);
      const at=[u,v,-.19];
      if(prev)base.rod(prev,at,.019,gold,5);
      prev=at;
    }
    base.rod([.122*s,.215,-.231],[.183*s,-.218,-.217],.041,bronze,7,.036);
    base.rod([.237*s,0,-.22],[.221*s,0,-.139],.047,gold,8,.028);
  }
  bar.box(0,.079,0,.064,.259,.057,bronze,1,.019);
  bar.rod([0,0,.037],[0,.172,.037],.016,gold,5,.009);
  for(const h of [0,.172])bar.rod([0,h,-.018],[0,h,.051],.056,gold,12,.044);
  bar.rod([0,.172,.051],[0,.172,.317],.046,oak,12,.038);
  for(const z of [.055,.071,.249,.276,.302])bar.rod([0,.172,z],[0,.172,z+.014],.048,gold,12);
  const place=(shape,name)=>{
    const x=-25+ux*2.891,y=2.397,z=-143+uz*2.891;
    const world=new Carving();world.append(shape,x,y,z);
    const mesh=studio.mount(world,'gold',name,47,false);
    mesh.geometry.translate(-x,-y,-z);
    mesh.position.set(x,y,z);mesh.rotation.y=theta;mesh.updateMatrix();
    return mesh;
  };
  place(base,'Escapement of the western dial');
  return place(bar,'The ivory crank');
}

// The travelling stage carries a 1:75 relief. Descendants of mini use
// exactly the same coordinates as the roads, buildings and inhabitants.
export function makeArmillary(state,loops,star,supports) {
  const {studio,land}=state;
  const sun=new THREE.Group(),carrier=new THREE.Group(),mini=new THREE.Group(),mechanism=new THREE.Group();
  sun.name='The sun in the hands of the astronomer';
  carrier.name='A moving table';mini.name='A little Eldermere';mechanism.name='The astronomical engine';
  studio.group.add(sun,carrier,mechanism);
  carrier.add(mini);
  mini.position.z=134;
  for(const m of star){sun.add(m);m.position.set(0,0,0);m.updateMatrix();}
  sun.position.set(-25,4.81,-143);
  carrier.position.copy(origin);carrier.rotation.y=tilt;carrier.scale.setScalar(scale);
  carrier.visible=mechanism.visible=false;
  mechanism.position.copy(origin);mechanism.rotation.y=tilt;
  const streams=[],lamps=[],flows=[],casters=[];
  const crank=makeCrank(studio);
  let age=-1,turn=0,release=0,ready=false,builder=null,start=0,last=0;
  const dial=new THREE.Euler(),facing=new THREE.Quaternion();
  const up=new THREE.Vector3(0,1,0),spring=new THREE.Quaternion();
  const phases=[.36,.221,.094,0];
  const colors={
    leaf:['modelLeaf','leaf',.61,1.31],
    stonework:['modelStonework','stone',.59,1.18],
    gold:['modelGold','gold',.76,1.23]
  };
  function add(parent,f,brush,name,lighting=false) {
    if(typeof brush==='string'&&colors[brush]) {
      const [key,kind,hatch,scale]=colors[brush];
      brush=studio.material(key,{kind,hatch,scale,side:THREE.DoubleSide});
    }
    const m=studio.mount(f,brush,name,Infinity,false);
    if(!m)return null;
    m.userData.model=true;
    m.userData.noShadow=!lighting;
    m.receiveShadow=!!lighting;
    if(lighting===2)casters.push(m);
    parent.add(m);
    return m;
  }
  const context={state,mini,mechanism,add,streams,lamps,flows,engaged:false};
  function prepare(budget) {
    if(ready)return;
    builder??=engraveValley(context);
    const stop=performance.now()+budget;
    do {ready=builder.next().done;}while(!ready&&performance.now()<stop);
    if(ready)builder=null;
  }
  function pose(seconds,yaw=0,closing=0) {
    if(seconds<0&&age<0)return;
    if(age<0&&seconds>=0)start=last;
    age=seconds;turn=yaw;release=closing;
    crank.rotation.set(0,theta,-pull(age),'YXZ');crank.updateMatrix();
    if(seconds<0) {
      carrier.visible=mechanism.visible=false;
      sun.position.set(-25,4.81,-143);sun.scale.setScalar(1);
      sun.rotation.set(0,0,0);
      return;
    }
    if(age>=1.51)prepare(Infinity);
    const open=smooth(1.34,3.96,age)*(1-smooth(.012,.736,release));
    const pop=.022*Math.sin(PI*smooth(2.94,4.13,age))*(1-release);
    const size=scale*Math.max(.0001,open+pop);
    const stretch=smooth(2.08,4.13,age)*(1-smooth(.012,.7,release));
    carrier.position.y=origin.y-.583*(1-open);
    carrier.rotation.y=tilt+turn-.316*(1-open);
    carrier.scale.set(size,scale*Math.max(.0001,stretch),size);
    carrier.visible=ready&&open>.004;
    carrier.updateMatrixWorld(true);
    mechanism.visible=context.engaged&&age>.43;
    const travel=smooth(1.92,4.31,age)*(1-smooth(.02,.784,release));
    const lift=smooth(.55,2.51,age)*(1-smooth(.29,.994,release));
    sun.position.set(mix(-25,target.x,travel),mix(4.81+1.68*lift,target.y,travel),mix(-143,target.z,travel));
    const pearl=1-smooth(2.972,4.31,age)*(1-smooth(.04,.61,release));
    sun.scale.setScalar(Math.max(.001,pearl*(1-.47*lift)));
    sun.rotation.y=lift*(.312+.416*travel);
    sun.updateMatrixWorld(true);
  }
  studio.flows.push((dt,t)=>{
    last=t;
    if(age>=0&&!ready)prepare(Math.max(2.11,Math.min(15.68,dt*232)));
    for(let i=0;i<loops.length;i++) {
      const ring=loops[i];
      if(!ring.visible)continue;
      const a=age-phases[i];
      const lock=smooth(.47,2.913,a)*(1-smooth(.36,1,release));
      const spin=smooth(.081,2.864,a)*(1-smooth(.184,.95,release));
      const stamp=mix(t,start,lock);
      ring.rotation.set(i*.83+Math.sin(stamp*.16)*.06*i,.719+stamp*i*.082,i*.56+stamp*(.051+i*.021));
      if(age>=0){
        facing.setFromEuler(dial.set(PI*.5,0,.29*i));
        ring.quaternion.slerp(facing,lock);
        const angle=(i%2?-1:1)*(TAU*spin+Math.max(0,age-3.2)*.0147*lock);
        spring.setFromAxisAngle(up,angle);
        ring.quaternion.premultiply(spring);
      }
      ring.position.y=4.81-lock*(2.033+i*.161);
      ring.updateMatrix();
    }
    const drop=smooth(.51,2.526,age)*(1-smooth(.32,1,release));
    for(const m of supports){m.scale.y=1-.678*drop;m.updateMatrix();}
    if(age<0||!context.engaged)return;
    if(ready)for(const m of casters)m.castShadow=true;
    for(const fn of flows)fn(age,t,release,turn);
  });
  return {mini,sun,grip,lamps,streams,pose,center:origin.clone(),radius:157*scale,scale,
    height:land.heightAt,get ready(){return ready;},get age(){return age;}};
}
