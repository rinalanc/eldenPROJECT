import * as THREE from 'three';
import {Carving} from './carve.js';
import {TAU,smooth,mix} from './land.js';

const copper=0x914829, brass=0xb57a3b,gold=0xe9b762,oak=0x573121,jade=0x346354;
const ring=(f,r,y,v,c,n=192)=>f.turn(0,0,[
  [y-v,r,.51],[y-.22*v,r+v,.79],[y+.58*v,r+.79*v],[y+v,r,1.16],[y+.51*v,r-v]
],c,n);
const point=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)];

function wheel(n) {
  const f=new Carving();
  // Wheel size is measured at the ends of the teeth. Leave a little
  // clearance under each root when its mate passes through dead centre.
  const root=1-4.36/(n+2),inside=root*.68;
  f.turn(0,0,[[-.21,inside],[-.21,root],[-.056,root],[0,root*.97,1.24],[0,inside*1.05,1.2],[-.09,inside,.83],[-.21,inside,.52]],brass,n);
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    const left=point(a-1.64/n,root*.947,-.014),right=point(a+1.64/n,root*.947,-.014);
    const upper=point(a+.935/n,1,-.014),lower=point(a-.935/n,1,-.014);
    const down=p=>[p[0],-.215,p[2]];
    f.quad(left,right,upper,lower,i%3?brass:gold,.97);
    f.quad(down(lower),down(upper),upper,lower,copper,.73);
    f.quad(down(lower),lower,left,down(left),copper,.84);
    f.quad(down(upper),upper,right,down(right),brass,.93);
  }
  for(let i=0;i<6;i++){
    const a=TAU*i/6;
    f.box(...point(a,inside*.66,-.115),.114,.159,inside*.891,copper,.92,0,a);
  }
  f.turn(0,0,[[-.21,.292],[-.032,.292],[.048,.21,1.11],[.048,.01]],brass,10);
  f.prism(0,.042,0,.144,.115,.083,0x8a4526,8);
  f.rod([.137,.082,0],[.227,.062,0],.041,gold,5,.036);
  return f.geometry();
}

function clockwork(c,housing,count,n,h) {
  const small=n===11,lower=n===15;
  const pitch=2.216,spacing=TAU/64;
  const teeth=n/2+1;
  const size=lower?.245:pitch*Math.sin(TAU/192)*teeth/5.5;
  const mesh=new THREE.InstancedMesh(wheel(n),c.state.studio.material('modelGold'),count);
  mesh.name=lower?'The covered train':small?'Twin pinions':'Wheels of the wandering year';
  mesh.userData.model=true;mesh.userData.noShadow=true;
  const m=new THREE.Matrix4();
  // A 22-tooth wheel drives two adjacent 11-tooth pinions. Offsetting
  // alternate cells by half a tooth keeps the train in phase at the seam.
  const poles=Array.from({length:count},(_,i)=>{
    const bay=small?Math.floor(i/2):i,odd=bay%2===1;
    const phase=small?(i%2?TAU/24-spacing:spacing):0;
    const a=TAU*bay/24+phase,r=lower?1.719:pitch;
    let start=odd?Math.PI:0;
    if(small){
      const first=Math.PI+(Math.PI+spacing)*5.5-start;
      start=i%2?Math.PI-first:first;
    }
    const speed=(odd?-1:1)*(small?(i%2?2:-2):lower?1.52:1);
    return [a+start/n,r*Math.sin(a),r*Math.cos(a),speed];
  });
  function turn(angle) {
    for(let i=0;i<count;i++){
      const [a,x,z,speed]=poles[i];
      const q=a+angle*speed;
      const b=Math.cos(q)*size,d=Math.sin(q)*size;
      m.set(b,0,d,x,0,size,0,h,-d,0,b,z,0,0,0,1);
      mesh.setMatrixAt(i,m);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  turn(0);
  mesh.computeBoundingSphere();mesh.computeBoundingBox();
  c.state.studio.add(mesh,mesh.name,Infinity,false);
  mesh.receiveShadow=false;
  housing.add(mesh);
  turn.mesh=mesh;
  return turn;
}
export function* buildEscapement(c) {
  const {mechanism,add,state,flows}=c;
  const cradle=new THREE.Group(),dial=new THREE.Group(),rotor=new THREE.Group();
  mechanism.add(cradle);cradle.add(dial,rotor);
  const f=new Carving(),rim=new Carving(),faces=new Carving(),gems=new Carving(),floor=new Carving();
  // Machine-turned steps, a sunken race for the wheels and polished inner lip.
  f.turn(0,0,[[-.82,.03,.42],[-.82,1.44,.62],[-.68,1.75,.94],[-.58,2.31,.53],[-.51,2.43,.7],
    [-.436,2.45],[-.392,2.59],[-.35,2.66],[-.124,2.66,.8],[-.093,2.631],[-.093,2.01,.5]],oak,128);
  yield;
  for(const [r,y,w] of [[1.74,-.69,.035],[2.37,-.53,.042],[2.438,-.461,.014],[2.622,-.371,.021],[2.651,-.316,.016],[2.657,-.141,.017]])ring(f,r,y,w,brass,132);
  yield;
  f.turn(0,0,[[-.315,2.661],[-.146,2.661]],jade,192);
  for(let i=0;i<96;i++){
    if(i%32===31)yield;
    const a=i*TAU/96;
    const p=(v,h)=>point(v,2.662,h);
    f.rod(p(a-.033,-.305),p(a,-.156),.007,brass,4);
    f.rod(p(a,-.156),p(a+.033,-.305),.007,brass,4);
    f.rod(p(a,-.262),point(a,2.687,-.262),.026,copper,6,.021);
  }
  yield;
  f.turn(0,0,[[-.194,2.084,.59],[-.011,2.084],[-.004,2.112],[-.028,2.128],[-.108,2.128],[-.112,2.345,.31],[-.075,2.345]],copper,192);
  ring(f,2.096,-.003,.013,gold,144);
  yield;
  f.turn(0,0,[[-.182,2.669],[-.123,2.713],[-.08,2.721],[-.046,2.688,1.11],[-.037,2.336],[-.079,2.319,.58],[-.135,2.319,.46]],brass,192);
  add(cradle,f,'gold','The rosewood drum',1);
  yield;
  for(const r of [2.329,2.343,2.649,2.669,2.689])ring(rim,r,-.027,.009,r>2.63?brass:gold,156);
  for(let i=0;i<288;i++){
    const a=i*TAU/288,w=i%6?.002:.004;
    rim.quad(point(a-w,2.659,-.014),point(a+w,2.659,-.014),
      point(a+w,2.693,-.014),point(a-w,2.693,-.014),i%6?copper:gold);
  }
  yield;
  for(let i=0;i<24;i++){
    if(i===12)yield;
    const a=(i+.5)*TAU/24;
    const r=i%2?.052:.077;
    const [x,,z]=point(a,2.496,0);
    rim.box(...point(a,2.376,-.007),.043,.034,.581,brass,1,.01,a);
    rim.rod(point(a,2.106,.009),point(a,2.363,.009),.016,gold,5,.01);
    rim.turn(x,z,[[-.031,1.46*r,.42],[.008,1.34*r,.54],[.019,1.24*r,.98],[.024,1.106*r,.55],[.016,.794*r,.39]],0xad6a2a,14);
    rim.turn(x,z,[[.026,1.16*r,.71],[.03,1.13*r],[.036,1.107*r,1.17],[.035,r,.71]],gold,14);
    gems.turn(x,z,[[.014,r,.47],[.04,r*.94,.92],[.06,r*.67,1.24],[.069,.003,.93]],i%2?0xce6220:0xa31018,12,0,
      (p,q,j,k)=>{p[3]*=k%2?.92:1.217;return p;});
    gems.prism(x+.31*r,.06,z-.22*r,.129*r,.03*r,.012,0xffdc97,6);
    const [px,,pz]=point(a,2.129,.01);
    rim.prism(px,.006,pz,.044,.037,.021,gold,10);
    gems.prism(px,.026,pz,.025,.012,.017,0xc31c20,7);
    rim.prism(px,-.121,pz,.031,.03,.126,copper,8);
  }
  add(dial,rim,'gold','The four seasons picked out in brass',1);
  add(dial,gems,'stonework','Rubies and amber of the calendar');
  yield;
  function printedRing(out,r,R,v,V,h){
    out.surface(0xffffff,240,1,(u,b)=>{
      const a=u*TAU,d=.5*mix(v,V,b);
      const k=r>2?a+TAU/48:a;
      return [...point(a,mix(r,R,b),h),1,.5+d*Math.sin(k),.5-d*Math.cos(k)];
    },true);
  }
  printedRing(faces,2.335,2.652,.635,.872,-.019);
  printedRing(floor,.001,2.095,0,.66,-.211);
  let map=null;
  if(typeof document!=='undefined'){
    map=new THREE.TextureLoader().load(new URL('../assets/compass.jpg',import.meta.url).href);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  }
  // Verdigris in the recesses, yellow latten where the zodiac is raised.
  // Treat the plate as a height engraving. The central compass and its
  // unmodified atlas remain in the aperture while the valley is rising.
  const enamel=state.studio.material('zodiac',new THREE.MeshLambertMaterial({
    side:THREE.DoubleSide,map,color:0xdfd1b5,emissive:0x101c14
  }));
  enamel.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float height = dot(diffuseColor.rgb, vec3(.61,.35,.04));
      vec3 ground = mix(vec3(.021,.073,.063), vec3(.069,.183,.134),smoothstep(.009,.106,height));
      diffuseColor.rgb = mix(ground, vec3(.32,.158,.047) + diffuseColor.rgb*.69,smoothstep(.076,.216,height));
    `);
  };
  add(dial,faces,enamel,'The twenty-four emblems of the realm',1);
  add(rotor,floor,enamel,'Sun under the hills',1);
  const big=clockwork(c,rotor,24,22,-.052);
  const small=clockwork(c,rotor,48,11,-.052);
  const inner=clockwork(c,rotor,24,15,-.137);
  const lip=new Carving();
  lip.turn(0,0,[[-.134,2.694,.61],[-.111,2.724,1.19],[-.095,2.727,1.1]],0xe4bb75,168);
  lip.turn(0,0,[[-.051,2.696,.77],[-.044,2.684,1.26],[-.041,2.673,1.11]],0xeed384,168);
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    lip.tube([[...point(a-.014,2.727,-.102),.006],[...point(a,2.733,-.071),.011],
      [...point(a+.014,2.727,-.102),.006]],0xf2d085,5);
    lip.rod(point(a,2.711,-.097),point(a,2.744,-.097),.018,0xffedab,6,.01);
  }
  add(dial,lip,'gold','The vellum compass edge');
  c.engaged=true;
  flows.push((age,t,release,turn)=>{
    const open=smooth(.59,2.86,age)*(1-smooth(.43,.96,release));
    const drive=(1-smooth(.29,.96,release))*TAU*smooth(.312,2.84,age);
    const tick=(age*.095+.02*Math.sin(age*12))*open;
    const rise=smooth(.584,2.73,age)*(1-smooth(.41,.991,release));
    cradle.visible=rise>.001;
    cradle.position.y=-.432*(1-rise);
    cradle.scale.set(.31+.69*rise,.079+.921*open,.31+.69*rise);
    dial.rotation.y=turn+.06-.97*(1-open);
    rotor.rotation.y=turn+.06+1.16*(1-open);
    big(drive*2+tick);small(drive*2+tick);
    inner.mesh.visible=age<3.83||release>.24;
    if(inner.mesh.visible)inner(drive*2+tick);
  });
  yield;
}
