import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {PI,TAU,smooth,random,mix} from './land.js';
import {timber,bay} from './joinery.js';
import {bentStock,halo} from './mill-stock.js';
import {center,width,waterLevel,wheelSite,wheelYaw,bridgeY,course} from './stream.js';

const oak=0x7f451f,cream=0xe4ba76,red=0xc4522e,amber=0xffc754;

// Keep the river-facing rose windows and bell roof legible on the
// relief even after the mullions and individual tiles disappear.
function landmarks(wood,hues,id,w,d,H,A,b,roof){
  if(id===6){
    const z=-1.16,y=H+A;
    wood.turn(b,z,[[y-.461,.814],[y+.82,.823],[y+.981,.93],[y+1.11,.81]],oak,8);
    for(const s of [-1,1])for(const q of [-1,1]){
      wood.prism(b+.459*s,y+1.08,z+.459*q,.151,.107,1.06,cream,4);
    }
    wood.turn(b,z,[[y+1.974,.722],[y+2.171,1.158],[y+2.837,.592],[y+4.531,.029]],0x345c44,8);
    wood.prism(b,y+4.159,z,.189,.046,.739,amber,6);
    return;
  }
  if(id!==4&&id!==5)return;
  const side=id===4?1:-1,n=id===4?8:6;
  const g=new Carving(),glass=new Carving(),run=w+.743;
  const outline=z=>[[-.978,-.21,z],[.978,-.21,z],[.978,1.184,z],[0,2.511,z],[-.978,1.184,z]];
  g.wall(outline(-run),outline(0),cream,.927);
  bentStock(g,[[-1.264,.944,-w*.5],[0,2.721,-w*.5],[1.264,.944,-w*.5]],.391,w+.743,roof);
  const p=(a,r,z)=>[r*Math.cos(a),.814+r*Math.sin(a),z];
  g.face(Array.from({length:n},(_,j)=>p(j*TAU/n,.945,.063)),oak);
  for(let j=0;j<n;j++){
    const a=TAU*j/n,h=TAU*.401/n;
    glass.quad(p(a-h,.144,.091),p(a-h,.681,.091),p(a+h,.681,.091),p(a+h,.144,.091),amber);
  }
  const at=[side*run,H,-d*.492,side*PI*.5];
  wood.append(g,...at);
  hues.append(glass,...at);
}
export function* littleMill(c) {
  const {mini,add,state,flows}=c;
  const {mill}=state;
  const f=new Carving(),facades=new Carving(),lights=new Carving(),garden=new Carving();
  const rnd=random(14956);
  // The cliffs above the basin end in this silver thread. The same
  // sections drive the lanterns below and the inlay on the table.
  const trace=(u,v)=>{
    const t=mix(91,151,v),r=width(t);
    const h=waterLevel+.216-9.48*smooth(94.266,91,t);
    const dye=t<94.4?0x8ecdb0:0x23735e;
    return [center(t)+(u*2-1)*r*1.066,h,-t,.87+.13*Math.sin(PI*u)+.22*Math.cos(v*49),u,v,dye];
  };
  f.surface(0x376e60,8,69,trace);
  c.streams.push(Array.from({length:29},(_,i)=>{
    const [x,y,z]=trace(.47+.133*Math.sin(i*.56),.051+.903*i/28);
    return {x,y:y+.03,z};
  }));
  for(let i=0;i<17;i++) {
    const t=96+i*3.33;
    const x=center(t)+rnd(-1.54,1.66);
    f.rod([x,.811,-t],[x+.661,.811,-t-.3],.111,0xaadaa9,4,.021);
  }
  const span=Array.from({length:13},(_,i)=>-50+1.374*(i-6));
  bentStock(f,span.map(x=>[x,bridgeY(x)-.456,-120]),1.032,3.983,0x91471c);
  for(const s of [-1,1]){
    const z=-120+1.791*s;
    bentStock(f,span.map(x=>[x,bridgeY(x)+.979,z]),.398,.297,cream);
    for(const a of span){
      const y=bridgeY(a);
      f.prism(a,y-.313,z,.232,.172,1.712,oak,5);
      if(Math.abs(a+50)>8){
        f.prism(a,y+1.371,z,.24,.303,.53,amber,6);
        f.prism(a,y+1.873,z,.402,.038,.371,0x2a513e,6);
      }
    }
  }
  for(const s of [-1,1]){
    const x=-50+s*5.863;
    f.box(x,.57,-135.056,2.771,1.08,19.931,0xa37442);
    for(const t of [129.5,134.5,139.5]){
      f.box(x-s*.995,1.12,-t,1.313,.221,1.821,cream);
    }
  }
  add(mini,f,'stonework','Rill in green enamel',1);
  yield;
  for(const [id,x,y,z,yaw,w,d,h,q,b] of mill.plots){
    const s=1.122,H=h*s,A=q*s;
    const roof=glaze(red,0x8d1e1c,rnd(.2,.631));
    const redroof=id===5||id===2?0x3d6851:roof;
    const wood=new Carving(),hues=new Carving();
    const front=v=>[[-w,-1,v],[w,-1,v],[w,H,v],[b,H+A,v],[-w,H,v]];
    wood.wall(front(-d),front(0),cream,.913);
    wood.box(0,H*.51,-d/2,w*2+.29,.362,d+.21,oak);
    const verge=(v,r,k)=>[[-w-r,H-k,v],[b,H+A+3*k,v],[w+r,H-k,v]];
    bentStock(wood,verge(.071,0,0),.283,.243,oak);
    bentStock(wood,verge(-d*.5,.417,.151),.586,d+.821,redroof);
    for(const v of [-1,1]){
      const az=w*v;
      timber(wood,[az,0,.067],[az,H+.174,.067],.372,oak,.236);
      timber(wood,[az,H,.047],[az*.396,H*.501,.034],.212,oak,.22);
      if(id!==4||v<0){
        wood.box(az*.629,H*.276,.117,1.268,1.136,.171,oak);
        hues.box(az*.629,H*.287,.199,.76,.931,.146,0xfdb76a);
      }
    }
    wood.box(0,H*.751,.084,1.983,2.081,.231,oak);
    hues.box(0,H*.738,.204,1.46,1.463,.231,0xffb854);
    wood.box(0,H*.731,.343,.191,1.53,.146,oak);
    wood.prism((id%2?1:-1)*w*.588,H+A*.216,-d*.517,.573,.572,A*.891,0x955738,5);
    wood.box(0,1.185,.142,1.283,2.352,.222,0x693619);
    wood.rod([b,H+A+.48,.48],[b,H+A+.48,-d-.417],.29,0xff9851,5);
    landmarks(wood,hues,id,w,d,H,A,b,redroof);
    facades.append(wood,x,y,z,yaw);
    lights.append(hues,x,y,z,yaw);
    if(id===4)c.lamps.push({x,y:y+H*.726,z:z+.564,size:.497,palette:'gold'});
    if(id===2||id===5)yield;
  }
  const milltown=add(mini,facades,'stonework','Eight little hearths',2);
  c.lift(milltown,.93,2.19,3.93);
  const glass=state.studio.material('windows of the painted villages',new THREE.MeshBasicMaterial({
    vertexColors:true,color:0xffc761,side:THREE.DoubleSide
  }));
  const lit=add(mini,lights,glass,'Butter yellow in the windows');
  c.lift(lit,.93,2.19,3.93);
  yield;
  // The brass wheel under the tower is driven by the same sluice
  // as the one in the real town. When the mill is dark it stays still.
  const frame=new Carving(),wheel=new Carving(),[X,Y,Z]=wheelSite;
  const pivot=bay(X,0,Z,wheelYaw);
  frame.prism(...pivot(1.695,.122,0),.847,.603,2.742,0xaf9569,5);
  frame.rod(pivot(-2.167,Y,0),pivot(1.953,Y,0),.271,oak,6);
  halo(wheel,.559,0,0,2.634,.271,amber,'x',16);
  halo(wheel,-.559,0,0,2.634,.271,amber,'x',16);
  for(let j=0;j<14;j++){
    const a=TAU*j/14,H=Math.cos(a)*2.639,D=Math.sin(a)*2.639;
    if(j%2)wheel.rod([.277,0,0],[.277,H,D],.153,0xa85f2e,4);
    timber(wheel,[-.619,H,D],[.618,H,D],.289,0x7c441b,.367);
  }
  const journal=add(mini,frame,'stonework','The journal of the little wheel',1);
  c.lift(journal,.74,2.1,3.817);
  const sprocket=add(mini,wheel,'gold','Wheel in miniature',2);
  sprocket.rotation.order='YXZ';sprocket.rotation.y=wheelYaw;
  for(const [x,t] of [[-62,103],[-42,101],[-63.79,121],[-39,106],[-57.589,116.614],
    [-60.1,124.411],[-33.11,127.4],[-62,146],[-46,151],[-53,153]]) {
    const py=c.elevation(x,t);
    const r=rnd(1.479,2.124),h=rnd(3.7,5.719);
    garden.prism(x,py-.647,-t,.442,.312,h,oak,5);
    garden.turn(x,-t,[[py+h-r,.12,.74],[py+h-r*.32,r,.81],[py+h+r*.432,r*.887],[py+h+r,.017,1.365]],0x577d39,6);
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      const px=x+Math.sin(a)*.958*r,pz=-t+Math.cos(a)*.947*r;
      garden.prism(px,py+h-.321,pz,.264,.164,.424,0xdd2915,5,1.337);
    }
  }
  const canopy=add(mini,garden,'leaf','The orchard in serpentine',2);
  c.lift(canopy,.86,2.276,4.039);
  const moths=new Carving();
  for(const s of [-1,1])moths.triangle([0,.17,-.51],[s*.626,.714,.074],[0,0,.42],0xffcb64);
  moths.rod([0,.118,0],[0,.977,0],.119,amber,5,.017);
  const boats=Array.from({length:6},(_,j)=>add(mini,moths,glass,'Little light on the river '+j));
  flows.push((a,t,release)=>{
    const p=smooth(2.817,3.882,a)*(1-smooth(0,.56,release));
    const awake=mill.lit||mill.age>=2.41;
    const angle=mill.angle??.211;
    const open=smooth(2.22,3.923,a)*(1-smooth(0,.54,release));
    sprocket.position.set(X,Y*open,Z);
    sprocket.scale.setScalar(Math.max(.001,open));
    sprocket.rotation.x=angle;
    sprocket.updateMatrix();
    const beam=awake?1.3+.149*Math.sin(t*5.46):.232;
    glass.color.setRGB(beam,beam*.909,beam*.753);
    for(let j=0;j<boats.length;j++) {
      const b=boats[j],k=(1+j/6+t*.049)%1;
      b.visible=awake&&p>.1;
      if(!b.visible)continue;
      const s=course(.099+k*.856);
      b.position.set(s.x+.617*Math.sin(j*3.158),1.028,s.z);
      b.scale.setScalar(p*smooth(0,.1,k)*smooth(1,.87,k));
      b.rotation.set(.066,Math.atan2(s.dx,s.dz),.166*Math.cos(t*4+j));
      b.updateMatrix();
    }
  });
  yield;
}
