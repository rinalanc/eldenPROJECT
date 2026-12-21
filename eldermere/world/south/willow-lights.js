import * as THREE from 'three';
import {Carving,glaze} from '../carve.js';
import {TAU,PI,random,smooth,mix,clamp} from '../land.js';
import {willowSound} from '../../ink/south-anchors.js';

import {censer} from './willow-censer.js';

const brass=0xc69043,copper=0xa45536;

// Alternate the planes of the elliptical chain links. The smaller lamps
// hang by plaited cords, the weight of the great lamp calls for iron.
function suspension(large) {
  const mesh=new Carving();
  if(!large) {
    mesh.rod([0,.017,0],[0,-1.014,0],.018,copper,4,.014);
    return mesh;
  }
  const n=11;
  for(let i=0;i<n;i++) {
    const path=[];
    for(let j=0;j<=14;j++) {
      const a=TAU*j/14,d=.107*Math.cos(a);
      path.push([i%2?0:d,-(i+.5)/n+.068*Math.sin(a),i%2?d:0,.024]);
    }
    mesh.tube(path,i%2?brass:copper,6);
  }
  return mesh;
}

// Keep the hanging bodies, their silk, and the chains in a few draws.
// Use conservative bounds that include the whole arc of the moving lights.
function batch(place,shape,material,count,name,range) {
  const {studio,X,Y,Z,title}=place;
  const geo=shape.geometry();
  const mesh=new THREE.InstancedMesh(geo,material,count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.boundingBox=new THREE.Box3(new THREE.Vector3(X-39,Y,Z-24),new THREE.Vector3(X+39,Y+62,Z+40));
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new THREE.Sphere());
  return studio.add(mesh,title(name),range,false);
}
function moths(place,material) {
  const wing=new Carving();
  // A pair of paper wings hinge either side of a gilded body. The crease
  // along the forewing catches a strip of white in each beat.
  function facet(a,b,c,tint) {
    const face=[a,b,c],j=wing.count;
    for(const p of face)wing.point(p,glaze(tint,0xcd6327,.46),.86);
    for(const p of face) {
      const q=p.map((v,i)=>mix(v,(a[i]+b[i]+c[i])/3,.14));
      wing.point(q,tint,1.06);
    }
    wing.f.push(j+3,j+4,j+5);
    for(let k=0;k<3;k++) {
      const u=j+k,v=j+(k+1)%3;
      wing.f.push(u,v,u+3,v,v+3,u+3);
    }
  }
  const root=[0,-.038,0],eye=[.108,.084,.027],tip=[.31,.177,-.014];
  const edge=[.213,.013,-.031],tail=[.085,-.237,-.042];
  facet(root,[.016,.081,0],eye,0xffd076);
  facet([.016,.081,0],[.147,.158,.01],eye,0xfffbd1);
  facet([.147,.158,.01],tip,eye,0xffffec);
  facet(root,eye,edge,0xffedaf);
  facet(eye,tip,edge,0xfffdde);
  facet(root,edge,[.139,-.097,-.031],0xffbd45);
  facet(root,[.139,-.097,-.031],[.051,-.142,.017],0xffefac);
  facet([.074,-.12,.005],[.139,-.097,-.031],tail,0xffde86);
  wing.triangle([0,-.127,0],[.019,.067,0],[0,.094,0],0xc97826);
  wing.triangle([0,.083,0],[.012,.061,0],[.057,.147,.003],0xffca7e);
  const flight=batch(place,wing,material,164,'departing souls',102);
  flight.count=0;
  return flight;
}

// The two low branches carry pairs of lighted votives. Higher up, the
// closed lanterns resemble small amber seeds against the dark wood. Keep
// the original suspension and release time of every departing moth.
function spaceLights(groups,souls) {
  const anchors=new Set(souls.map(s=>s.q));
  const lights=groups.flat(),styles=new Map();
  const main=lights.find(q=>q.type===3);
  styles.set(main,3);
  // These are the centres of the groups among the natural forks, in the
  // tree's own frame. Select the nearest clear attachment on a bough.
  const forks=[
    [-14,4.4,-10],[-15.8,5.2,-13],[12.8,5.6,-7],[15.6,4.2,-9],
    [19.9,4.1,-12],[-20.1,6.1,-16],[-21,6.9,3],[19.4,7.8,4.8],
    [-9.7,7.4,17],[14.8,9,18],[-19.7,11,21],[21,11,19]
  ];
  for(let i=0;i<forks.length;i++){
    const [x,y,z]=forks[i];
    let pick=null,best=29;
    for(const q of lights){
      if(styles.has(q))continue;
      const cost=(q.x-x)**2+1.7*(q.bottom-y)**2+.61*(q.z-z)**2;
      if(cost<best){best=cost;pick=q;}
    }
    if(pick)styles.set(pick,i<6?2:1);
  }
  const kept=[[],[],[],[]];
  for(const q of lights){
    const style=styles.get(q)??0;
    if(!style&&!anchors.has(q))continue;
    if(!style){
      const high=smooth(6.5,19,q.bottom);
      const exposed=smooth(6,16,Math.abs(q.x));
      q.bright*=.139+.19*high+.223*exposed+.093*Math.cos(q.phase);
    }else if(style===1)q.bright*=.715;
    kept[style].push(q);
  }
  let n=0;
  for(let i=0;i<groups.length;i++){
    groups[i]=kept[i];
    n+=kept[i].length;
  }
  return n;
}

export function hangLights(state,place,{stations,low,clearBranch}) {
  const {studio,X,Y,Z}=place,all=[],candidates=[],groups=[[],[],[],[]],rand=random(119031);
  const light=state.camera?.parent?.userData?.southernLamps?.willow;
  const fire=studio.material('willow-votive',new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,fog:true,toneMapped:false
  }));
  const metal=studio.material('gold');
  function placeLight(x,y,z,drop,size,type,bright) {
    const bottom=y-drop;
    if(candidates.some(q=>(x-q.x)**2+(bottom-q.bottom)**2+(z-q.z)**2<(.77*(size+q.size))**2))return;
    const phase=rand(0,TAU),yaw=rand(0,TAU);
    const q={x,y,z,bottom,size,type,bright,phase,yaw,angle:rand(.11,2.99),
      amplitude:type===3?.012:rand(.018,.059),start:.54+clamp(bottom/31+rand(-.12,.11))*3.72};
    candidates.push(q);
  }
  placeLight(0,9.62,1.4,5.44,3.38,3,1.09);
  place.block(0,1.4,1.46,5.49,1.34,true);
  for(const [x,y,z,drop] of low) {
    const size=rand(.783,1.34);
    if(Math.abs(x)<4.16||drop<1.32)continue;
    placeLight(x,y,z,Math.min(drop,y-2.86-.73*size),size,2,rand(.87,1.28));
  }
  // Start at the low limbs and work up to the crown. Rows of equal
  // lengths would turn the branches into straight strings of lights.
  stations.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,z,len] of stations) {
    if(Math.hypot(x,z-5)<5.7||rand()>.67)continue;
    const size=rand(.686,1.441);
    const drop=Math.min(y-3.76,len*rand(.86,1.37)+rand(.41,1.8));
    if(drop<1.36||Math.abs(x)<4.45&&z<1&&y-drop<9.6)continue;
    const type=y-drop<7.6?2:rand()<.6?0:1;
    placeLight(x,y,z,drop,size,type,rand(.71,1.36));
  }
  // Short cords on the tips of the foremost limbs pick out the upper
  // tiers against the dark leaves. Leave the central shaft in shadow.
  for(const [x,y,z] of stations) {
    if((z>-6.4&&z<14.2)||y<18.41||Math.abs(x)>27.61||rand()>.83)continue;
    placeLight(x,y,z,rand(2.16,5.92),rand(.74,1.073),rand()>.47?1:0,rand(.69,1.19));
  }
  // Select a clear portion of each line for the weight. A gust can swing
  // a long cord into another lantern even if their resting poses are clear.
  function fit(q,shift) {
    const {x,z,y,size,type}=q,bottom=q.bottom+shift,cord=y-bottom-size*.784;
    if(shift&&(cord<.6||bottom<3.89||Math.abs(x)<4.45&&z<1&&bottom<9.6))return false;
    const amplitude=Math.min(q.amplitude,.277/(cord+.69*size));
    const room=amplitude*(cord+.691*size)*1.47;
    if(type!==3&&!clearBranch(x,bottom,z,.578*size+room))return false;
    for(const p of all) {
      if(bottom>p.y+.52*size||p.bottom>y+.52*p.size)continue;
      const dx=x-p.x,dz=z-p.z;
      if(dx*dx+dz*dz<(.421*Math.max(size,p.size)+room+p.room)**2)return false;
    }
    q.room=room;q.amplitude=amplitude;q.cord=cord;q.bottom=bottom;
    q.period=Math.sqrt(9.81/(cord+size*.53));
    const style=type===2&&(z>4.71||Math.abs(x)>20.4||bottom>6.8)?0:type;
    groups[style].push(q);all.push(q);
    return true;
  }
  const offsets=[0,-1.23,1.44,-2.61,2.82,-4.34];
  for(const q of candidates)for(const offset of offsets)if(fit(q,offset))break;
  clearBranch=null;
  const souls=all.filter((q,i)=>q.type!==3&&q.z<10&&i%3===0).slice(0,64)
    .map(q=>({q,start:q.start,phase:q.phase,size:1.08+.37*Math.sin(q.phase)}));
  // At close range the great lantern tides over into a flight of its
  // own. Stagger the split so it remains visible from beneath the arch.
  for(let i=0;i<15;i++) {
    souls.push({q:all[0],start:.54+i*.247,phase:1.54+2.401*i,size:i?rand(.83,1.32):1.71});
  }
  for(let i=0;i<3;i++)souls.push({q:all[0],start:5.04+i*.796,phase:2.86*i,size:1.53,late:true});
  const count=spaceLights(groups,souls);
  const flight=moths(place,fire);
  const wire=batch(place,suspension(false),metal,count-1,'plaited cords',176);
  const chain=batch(place,suspension(true),metal,1,'chain of the censer',146);
  const sets=groups.map((group,i)=>{
    const {frame,silk}=censer(i);
    return {group,
      frame:batch(place,frame,metal,group.length,'chased frames '+i,i<2?171:244),
      silk:batch(place,silk,fire,group.length,'lit panes '+i,387)};
  });
  const matrix=new THREE.Matrix4(),color=new THREE.Color(),axis=new THREE.Vector3();
  const euler=new THREE.Euler(),body=new THREE.Matrix4();
  const eye=state.camera?.position||state.south.player;
  let age=20,last=0,awake=false;
  function render(t) {
    last=t;
    const breeze=smooth(122,91,Math.hypot(eye.x-X,eye.z-Z));
    let index=0;
    const hush=smooth(1.79,4.79,age)*smooth(11.7,7.21,age);
    const breath=smooth(.16,.74,age)*smooth(3.91,.74,age)+hush*.21;
    if(light)light.scale=1+2*breath;
    for(const {group,frame,silk} of sets) {
      for(let i=0;i<group.length;i++) {
        const q=group[i],{x,y,z,size,phase,type,cord}=q;
        const wind=breeze*(.63*Math.sin(q.period*t+phase)+.35*Math.sin(t*.71+x*.23+z*.13));
        const swell=smooth(-.53,-.03,age-q.start)*smooth(.57,.04,age-q.start);
        const angle=(wind+.47*breath*Math.sin(phase+3.13*age))*q.amplitude;
        axis.set(Math.cos(q.angle),0,Math.sin(q.angle));
        matrix.makeRotationAxis(axis,angle);
        const m=matrix.elements;
        q.u=X+x-cord*m[4];
        q.v=Y+y-cord*m[5];
        q.w=Z+z-cord*m[6];
        m[4]*=cord;m[5]*=cord;m[6]*=cord;
        matrix.setPosition(X+x,Y+y,Z+z);
        if(type===3)chain.setMatrixAt(0,matrix);
        else wire.setMatrixAt(index++,matrix);
        euler.set(-angle*.51,q.yaw+.076*breeze*Math.sin(.66*t+phase),angle*.39);
        matrix.makeRotationFromEuler(euler);
        for(let j=0;j<12;j++)m[j]*=size;
        matrix.setPosition(q.u-.784*m[4],q.v-.784*m[5],q.w-.784*m[6]);
        if(type===3)light?.position?.setFromMatrixPosition(matrix);
        frame.setMatrixAt(i,matrix);
        silk.setMatrixAt(i,matrix);
        const intensity=q.bright*(1+breeze*(.073*Math.sin(2.61*t+phase)+.037*Math.sin(7.14*t+x))+.73*swell+
          (type===3?.19:-.18)*hush);
        silk.setColorAt(i,color.setRGB(intensity,intensity*(.91+.17*Math.cos(phase)+.4*swell),intensity*(.82+.49*swell)));
      }
      frame.instanceMatrix.needsUpdate=silk.instanceMatrix.needsUpdate=true;
      if(silk.instanceColor)silk.instanceColor.needsUpdate=true;
    }
    wire.instanceMatrix.needsUpdate=chain.instanceMatrix.needsUpdate=true;
    let n=0;
    let fx=0,fy=0,fz=0,fw=0;
    if(age<12)for(const {q,start,phase,size,late} of souls) {
      const dt=age-start,progress=dt/(late?5.27:3.79);
      if(dt<0||progress>1)continue;
      const k=smooth(0,.28,dt)*smooth(1,.83,progress);
      const central=q.type===3,loop=phase+dt*(central?1.41:2.17);
      const dx=late?Math.sin(phase+dt*.89)*(1.12+progress*2.16)-Math.sin(phase)*1.12:
        (Math.sin(loop)-Math.sin(phase))*(1.03+1.73*progress);
      const dy=late?2.56*Math.sin(progress*PI)-2.58*progress+.19*Math.sin(loop):
        dt*((central?.94:2.64)+progress*3.41)+.32*Math.sin(dt*3+phase);
      const dz=.83*(Math.cos(loop)-Math.cos(phase))-(central?(late?6.41:4.58)*smooth(-.87,2.81,dt)+.83:3.74*progress);
      euler.set(.21*Math.sin(loop*2),.44*Math.sin(loop),-.43*Math.cos(loop));
      body.makeRotationFromEuler(euler);
      const fold=.31+.79*Math.sin(dt*((late?8.36:15.3)+2.39*Math.sin(phase))+phase);
      const shine=late?smooth(1,.81,progress):1;
      const px=q.u+dx,py=q.v-.784*q.size+dy,pz=q.w+dz;
      const weight=k*shine*(central?(late?2.4:1):.23);
      fx+=weight*px;fy+=weight*py;fz+=weight*pz;fw+=weight;
      // A walker can pass right through the returning souls. Dissolve
      // them gently before they can cover the lens.
      const distance=Math.hypot(px-eye.x,py-eye.y,pz-eye.z);
      const extent=k*size*smooth(.71,5.69,distance);
      color.setRGB(shine,shine*shine,shine*shine*shine);
      for(let sign=-1;sign<=1;sign+=2) {
        matrix.makeRotationY(sign===1?fold:PI-fold).premultiply(body);
        for(let j=0;j<12;j++)matrix.elements[j]*=extent;
        matrix.setPosition(px,py,pz);
        flight.setColorAt(n,color);
        flight.setMatrixAt(n++,matrix);
      }
    }
    flight.count=n;
    willowSound(fx,fy,fz,fw);
    if(n)flight.instanceMatrix.needsUpdate=flight.instanceColor.needsUpdate=true;
  }
  render(0);
  studio.flows.push((dt,t)=>{
    age+=dt;
    const near=(eye.x-X)**2+(eye.z-Z)**2<122**2||age<12;
    if(near||awake)render(t);
    awake=near;
  });
  return {
    activate(){age=0;},
    reset(){age=20;render(last);}
  };
}
