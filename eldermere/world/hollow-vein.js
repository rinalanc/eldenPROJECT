import * as THREE from 'three';
import {TAU,random,smooth,mix} from './land.js';
import {glaze} from './carve.js';
import {shoulder} from './brushwood.js';

const {sin,cos}=Math;

// A long, broken prism with a slanting termination. Each side has
// its own grain, and narrow splinters sit on the actual facet planes.
function prism(gems,rim,r,a,b,width,light) {
  const axis=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize();
  const front=new THREE.Vector3(-.17,.09,1).projectOnPlane(axis).normalize();
  const side=new THREE.Vector3().crossVectors(axis,front);
  const roll=r(-.37,.37),tip=r(.037,.24),tall=r(.62,.81);
  const corner=[],mint=glaze(0x629e80,0x88d6be,r()),blue=glaze(0x163e39,0x38776b,r());
  for(let i=0;i<6;i++) {
    const angle=roll+TAU*i/6;
    const sx=sin(angle),sy=.748*cos(angle);
    const p=(t,w)=>a.map((x,j)=>mix(x,b[j],t)+width*w*(sx*side.getComponent(j)+sy*front.getComponent(j)));
    corner.push([p(-.051,.712),p(.167,1.01),p(Math.min(.861,tall+tip*sx+r(-.039,.021)),.924),p(.971+.027*sy,.069)]);
  }
  for(let i=0;i<6;i++){
    const lo=corner[i],hi=corner[(i+1)%6];
    const ice=r(.17,.89),strength=light*r(.457,1.014);
    const face=glaze(blue,mint,ice),crown=glaze(mint,0xe2dbac,r(.084,.511));
    const start=r(.03,.52),end=start+r(.113,.308);
    // Adjacent faces cut into different depths of the mica plate.
    // Give the prism one dark plane even when lit broadside.
    const clear=[.31,.69,.41,.59,.27,.88][i];
    const p=(edge,j,u,cut)=>[...edge[j],cut*strength,u,[.012,.119,.827,.946][j]*clear];
    for(let j=0;j<3;j++){
      const floor=[.19,.434,.963][j],top=[.598,1.27,1.47][j];
      const low=p(lo,j,start,floor),high=p(hi,j,end,floor);
      const east=p(hi,j+1,end,top),west=p(lo,j+1,start,top);
      if(j===1&&width>.088) {
        const split=(p,q,t)=>p.map((v,k)=>mix(v,q[k],t));
        const left=split(low,west,.443+.192*sin(i*1.23+light));
        const right=split(high,east,.571+.191*sin((i+1)*1.23+light));
        gems.quad(low,high,right,left,glaze(face,blue,.517));
        left[5]+=.138*clear;right[5]+=.138*clear;
        gems.quad(left,right,east,west,face);
      } else {
        if(j===2){low[5]=.412;high[5]=.671;east[5]=west[5]=.976}
        gems.quad(low,high,east,west,j===2?crown:face);
      }
    }
    if(width<.083)continue;
    // Mineral needles beneath the polished faces follow the parent vein.
    const facet=(u,t)=>lo[1].map((x,j)=>mix(mix(x,hi[1][j],u),mix(lo[2][j],hi[2][j],u),t));
    for(let j=0;j<3;j++){
      const u=r(.074,.84),v=r(.03,.34),h=r(.46,.91),w=r(.005,.028)*width;
      gems.rod(facet(u,v),facet(u+.029,h),w,j===1?0x203d36:0xb2cfaa,3,.0008,r(.31,.87));
    }
    if((i+1)%3===0||i===0) {
      const w=width*r(.017,.031);
      rim.tube([[...lo[1],w*.157],[...lo[2],w],[...lo[3],w*.231]],0x9ad3b5,3,.845*strength);
      if(i===0)rim.rod(facet(.04,.645),facet(.88,.873),.57*w,0xceca9a,3,w*.127,.714*strength);
    }
  }
  gems.face(corner.map(e=>e[3]),0xf4e7c2,light);
}

// Take a rubbing of the ground at each point of a low chip. This lets
// a few splits reach into the path without bridging a change of grade.
function flake(layer,land,r,x,z,a,w,depth,h,hue,light) {
  const shape=[];
  for(let j=0;j<6;j++){
    const t=j*TAU/6+r(-.15,.15),u=w*cos(t)*r(.771,1.14),v=depth*sin(t)*r(.79,1.18);
    const px=x+u*cos(a)-v*sin(a),pz=z+u*sin(a)+v*cos(a);
    shape.push([px,land.surface(px,pz),pz]);
  }
  const bottom=shape.map(([x,y,z])=>[x,y-.021,z,.43]);
  const top=shape.map(([x,y,z])=>[x,y+h*r(.769,1.21),z,r(.691,1.11)]);
  layer.wall(bottom,top,hue,light,false);
  layer.face(top,hue,light,true);
}

function spill(floorLight,land,x,z,w,d,tilt,weight) {
  floorLight.surface(0x5ed8ae,17,13,(u,v)=>{
    const a=2*u-1,b=2*v-1;
    const px=x+w*a*cos(tilt)-d*b*sin(tilt),pz=z+w*a*sin(tilt)+d*b*cos(tilt);
    const gain=1-smooth(.05,.982,Math.hypot(a,b));
    const fleck=.739+.134*sin(35.91*pz+4.41*px)+.122*sin(14.78*px+17.36*pz);
    return [px,land.surface(px,pz)+.025,pz,weight*gain*gain*fleck];
  });
}

export function hollowVein({land,stone,gems,rim,floorLight,ceiling}) {
  const r=random(596141);
  // The large fan is set into the west wall. The short return to the
  // east and a cooler pocket at the bend repeat the same tilted seams.
  for(const [x,y,z,w,h,d] of [
    [53.14,-1.693,-152.65,.572,.786,1.236],
    [53.43,-1.684,-152.37,.409,.436,.978],
    [53.58,-1.78,-153.15,.481,.391,.617],
    [53.15,-.787,-152.73,.327,.896,.511],
    [53.23,.127,-152.906,.361,.516,.467],
    [62.74,-1.729,-153.301,.494,.556,.893],
    [51.199,-1.89,-167.812,.518,.504,.747]
  ])shoulder(stone,r,x,y,z,w,h,d,0x4b5244,0x82a184,.861,.827);

  for(const [a,b,w,light] of [
    [[53.431,-1.368,-152.507],[53.924,1.276,-152.819],.223,.917],
    [[53.417,-1.32,-152.616],[53.562,.527,-151.835],.157,.746],
    [[53.57,-1.595,-152.792],[53.822,.995,-153.794],.172,.918],
    [[53.606,-1.636,-152.384],[53.899,-.025,-151.501],.131,.907],
    [[53.715,-1.599,-152.681],[53.958,-.226,-152.194],.123,.76],
    [[53.581,-1.711,-152.941],[53.991,-.481,-154.044],.159,.817],
    [[62.277,-1.768,-153.25],[61.975,-.137,-153.507],.161,.643],
    [[62.361,-1.826,-153.121],[62.114,-.638,-152.64],.124,.66],
    [[51.141,-1.726,-167.835],[51.367,.391,-167.93],.181,.563],
    [[51.095,-1.812,-167.561],[51.166,-.242,-166.931],.119,.514]
  ])prism(gems,rim,r,a,b,w,light);

  // The broken mineral seam turns up the wall, then disappears in
  // the folds above the horse. Its brightest cuts stay low in the rock.
  const fault=(u,q=0)=>{
    const a=.944-.246*u+.0127*sin(u*14.13)+.0047*sin(37.3*u);
    const [x,y,z]=ceiling(a,152.74+1.129*u+.317*sin(6.141*u)+.127*cos(13.771*u));
    const lift=.108+.087*sin(8.138*u)+q;
    return [x+lift,y-.68*lift,z];
  };
  const wall=[];
  for(let i=0;i<=52;i++){
    const u=i/52;
    wall.push([...fault(u),.191+.064*cos(24.73*u)+.021*sin(59.38*u),r(.516,.896)]);
  }
  stone.tube(wall,0x718a73,8);
  for(let j=0;j<7;j++){
    const path=[];
    for(let i=0;i<=9;i++){
      const u=(j+.83*i/9)/7,t=sin(Math.PI*i/9);
      path.push([...fault(u,.153+.048*cos(24.73*u)),.023*t+.0011,.84-.533*u]);
    }
    gems.tube(path,0x609178,4,.622);
  }
  for(const [x,z,scale] of [[53.705,-152.73,.95],[61.614,-153.514,.67],[51.28,-167.943,.79]]) {
    const sign=x>58?-1:1;
    spill(floorLight,land,x+sign*.69,z,2.37*scale,1.81*scale,-sign*.28,.917*scale);
    for(let i=0;i<19;i++){
      const a=r(0,TAU),d=r(.114,.813)*scale,px=x+d*sin(a),pz=z+1.367*d*cos(a);
      const py=land.surface(px,pz);
      prism(gems,rim,r,[px,py-.008,pz],[px+sin(a)*.143,py+r(.059,.319)*scale,pz+cos(a)*.138],
        r(.022,.078),r(.32,.84));
    }
    for(let i=0;i<44;i++){
      const a=r(0,TAU),d=r(.271,1.647)*scale;
      const px=x+sign*(d*.547+.616*d*sin(a)),pz=z+1.313*d*cos(a);
      const size=r(.058,.229)*scale;
      flake(stone,land,r,px,pz,r(-.414,.416),size,size*r(.421,.781),r(.015,.076),
        glaze(0x394640,0x839477,r()),r(.491,.977));
    }
  }
  // Flashes in the wet slate are interrupted at the travelled centre.
  for(const [x,z,angle,len] of [[53.81,-152.32,.376,2.66],[54.331,-153.21,.181,1.83],
      [61.45,-153.346,2.889,1.651],[51.509,-167.683,.637,1.293]]){
    for(let j=0;j<26;j++){
      const u=r(.0,1),v=r(-.348,.348),d=len*u;
      const px=x+cos(angle)*d,pz=z+sin(angle)*d+v+.117*sin(5.291*u);
      const w=r(.018,.178)*(1-.418*u);
      flake(j%4?stone:gems,land,r,px,pz,angle*.033+r(-.146,.146),w,w*r(.048,.17),r(.011,.024),
        glaze(0x425e54,0x8ac2a4,r()),r(.249,.875)*(1-.613*u));
    }
  }
  // An incomplete arc of slate outside the paved court. Shallow cuts
  // through its rim repeat the rays of the lock, fading into the earth.
  for(let i=-8;i<=8;i++){
    if(i===-6||i===5)continue;
    const a=i*.178,b=.083-r(.002,.009),d=r(1.86,2.03),h=r(.014,.039);
    const point=(t,radius,y=0)=>{
      const x=61.447-radius*cos(a+t),z=-163+radius*sin(a+t);
      return [x,land.surface(x,z)+h+y,z];
    };
    const corners=[[-b,1.467],[-b,d-.067],[-b*.62,d],[b,d-.037],[b,1.461],[b*.617,1.412]];
    const top=corners.map(([t,radius])=>point(t,radius));
    stone.wall(top.map(([x,y,z])=>[x,y-.077,z]),top,glaze(0x665444,0xa88963,r()),r(.57,.88));
    if(i%2===0){
      stone.rod(point(0,1.555,.003),point(0,d-.083,.003),.014,0xc8945e,4,.0045);
      for(const s of [-1,1])stone.rod(point(0,1.579,.001),point(s*.042,1.714,.002),.012,0xc8945e,4,.005);
    }
    if(r()<.48)continue;
    const [x,,z]=point(r(-.071,.097),d+r(.082,.276));
    flake(stone,land,r,x,z,-a,r(.087,.198),.078,.026,0x8c7454,.721);
  }
}
