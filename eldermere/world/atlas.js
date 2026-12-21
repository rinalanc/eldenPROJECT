import {littleMill} from './little-mill.js';
import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {PI,TAU,smooth,mix,clamp,random,roadX,pathMargin,noise,lakeRadius,hartRadius} from './land.js';
import {buildEscapement} from './escapement.js';
import {buildTown} from './pocket.js';

const R=157;
const distance=(x,t)=>Math.hypot(x,t-134);
const yellow=0xe2ad52,ash=0x6e4428;
const river=x=>86+smooth(6,55,Math.abs(x))*(9.5*Math.sin(x*.068)+4.1*Math.sin(x*.117)+x*.039);
const bank=x=>(14.33+1.37*Math.cos(x*.185)+2.73*Math.sin(x*.137)+1.2*Math.sin(x*.36))*(1-smooth(85,115,Math.abs(x))*.65);

function littleHills(land,x,t) {
  const d=distance(x,t),h=land.surface(x,-t);
  // Keep relief registration along every walkable route. Compress the
  // mountains at the edge into the thickness of the gilt bronze plate.
  const shelf=Math.abs(x),l=clamp(Math.max(smooth(59,114,shelf),smooth(262,289,t),smooth(1,-15,t)));
  let y=mix(h,Math.min(x<0?28:24,(x<0?.77:.62)*h)+8*(noise(.064*x,.064*t,807)-.5),l);
  const crags=smooth(-43,-92,x)*smooth(103,145,t);
  if(crags>0){
    const r=noise(.023*x,.026*t,17);
    const rib=Math.abs(noise(x*.056,t*.029,927)-.5)*2;
    const spine=1-Math.abs(noise(x*.069-t*.031,t*.066,1321)-.5)*2;
    y+=crags*(9.1*noise(.083*x,.092*t)+29.1*r*r+8.8*spine-6.87*rib);
  }
  if(t>49&&t<120) {
    const channel=river(x),span=bank(x),edge=Math.abs(t-channel)/span;
    const p=noise(x*.11,t*.047,303),k=noise(x*.31,t*.29,71);
    const rough=edge+(p*.197-.061)+(k-.39)*.136;
    const bed=1-smooth(94,116,shelf);
    const base=mix(land.surface(x,-53),land.surface(x,-116),smooth(50,118,t));
    y=mix(y,base+(p-.5)*5,smooth(6.8,21,shelf)*smooth(55,72,t)*smooth(116,96,t)*bed);
    const beach=smooth(1.72,.65,rough);
    const valley=mix(y,-9.566-k*.79,beach);
    y=mix(y,valley,bed);
    // Deeper shadow and a wider opening just under the aqueduct.
    y=mix(y,-10.22-.53*k,smooth(23,13.51,Math.abs(t-86))*smooth(30,13,shelf));
  }
  const millstream=smooth(-76,-65,x)*smooth(-24,-31,x)*smooth(90,96,t)*smooth(162,151,t);
  return mix(mix(y,h,millstream),-2.83,smooth(139,157,d));
}

function* relief(c) {
  const {state,mini,add}=c;
  const meadow=new Carving(),rows=188,cols=164;
  const h=c.elevation=(x,t)=>littleHills(state.land,x,t);
  const rim=[];
  for(let j=0;j<=rows;j++){
    const t=mix(134-R,134+R,j/rows),half=Math.sqrt(Math.max(0,R*R-(t-134)**2));
    rim.push([half,-t]);
    for(let i=0;i<=cols;i++){
      const x=(i*2/cols-1)*half,y=h(x,t),r=distance(x,t);
      const grain=noise(x*.14,t*.14)+.15*noise(x*.39,t*.39,190);
      const variegation=noise(x*.029,t*.029,17);
      const green=glaze(0x4f773b,0xb6b04e,smooth(.066,1.22,.51*variegation+grain*.64));
      const tint=glaze(0x42594c,0xa2a470,.28+grain*.39);
      const rock=glaze(0x6a5a44,0xa98554,variegation*grain);
      const granite=Math.max(smooth(.3,-6,y),smooth(13,28,y));
      const dye=glaze(green,glaze(rock,tint,smooth(2,23,y)),granite);
      const shade=(.71+.32*grain+.16*variegation)*(.7+.3*smooth(-9,0,y))*mix(1,.56,smooth(151,157,r));
      meadow.vertex(x,y,-t,dye,shade,i/cols,j/rows);
    }
    if(j%12===0)yield;
  }
  meadow.skin(0,cols,rows);
  const contour=[...rim,...rim.slice(1,-1).reverse().map(([x,z])=>[-x,z])];
  for(let i=0;i<contour.length;i++){
    const [x,z]=contour[i],[a,b]=contour[(i+1)%contour.length];
    meadow.quad([x,-15.63,z,.32],[a,-15.63,b,.32],[a,-2.83,b,.89],[x,-2.83,z,.89],0x7b4b2f,.91+.085*Math.cos(i*7));
  }
  yield;
  add(mini,meadow,'leaf','Relief of the twelve hills',1);
  yield;
}

function* waterways(c) {
  const {mini,add,streams,flows}=c;
  const f=new Carving(),rays=new Carving(),rand=random(1439);
  function pond(x,t,y,rx,rz,radius) {
    f.surface(0x276953,82,6,(u,v)=>{
      const a=u*TAU;
      let r=1;
      if(radius)r=1.03/radius(x+rx*Math.sin(a),t-rz*Math.cos(a));
      return [x+rx*v*r*Math.sin(a),y,-t+rz*v*r*Math.cos(a),.53+.4*v+.17*Math.cos(7*a)];
    },true);
    for(let j=0;j<4;j++) {
      const d=rand(.18,.74),ang=rand(-PI,PI);
      const p=Array.from({length:13},(_,i)=>[x+rx*d*Math.sin(ang+i*.13),y+.04,-t+rz*d*Math.cos(ang+i*.13),.085]);
      rays.tube(p,0xb2ca89,4);
    }
    streams.push(Array.from({length:27},(_,i)=>({x:x+rx*.81*Math.sin(i*TAU/26),y:y+.26,z:-t+rz*.8*Math.cos(i*TAU/26)})));
  }
  pond(52,132,-2,12,10,lakeRadius);
  pond(23.3,139,-2,7.43,7.77,hartRadius);
  pond(0,177.1,-9.021,15.25,19.6);
  yield;
  const line=(v,j=0)=>{
    const x=v*218-109;
    return [x,-8.993,-river(x)-j*bank(x)*1.04];
  };
  f.surface(0x327561,148,12,(u,v)=>[...line(u,2*v-1),.58+.15*Math.sin(u*39)+.3*v]);
  yield;
  streams.push(Array.from({length:55},(_,i)=>{const [x,y,z]=line(.11+i*.014,-.24);return{x,y:y+.22,z};}));
  for(let i=0;i<56;i++){
    const a=rand(.04,.95),b=rand(-.57,.7);
    const h=rand(.014,.052);
    rays.tube(Array.from({length:7},(_,j)=>{const [x,y,z]=line(a+j*h/6,b);return[x,y+.064,z,.084*Math.sin(j*PI/6)+.012];}),i%6?0x8ebb8b:0xedd17d,4);
  }
  add(mini,f,'stonework','Enamel rivers and the looking glass');
  const flash=add(mini,rays,'gold','Filings in the brook');
  flows.push((age,t)=>{flash.position.x=Math.sin(1.47*t)*.23;flash.updateMatrix();});
  yield;
}

function* pilgrimWays(c) {
  const {mini,add,state}=c;
  const f=new Carving(),land=state.land;
  function route(points,w,dye){
    const path=points.map(({x,y,z},i)=>[x,y+.303,z,w*(.95+.088*Math.sin(z*.271)),.99,.216]);
    // Ribbons with a narrow raised centre, as on a cloisonné map.
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[2]-a[2],r=Math.hypot(dx,dz);
      if(r<.02)continue;
      const point=(p,k)=>[p[0]-k*p[3]*dz/r,p[1]-.16*Math.abs(k),p[2]+k*p[3]*dx/r,k?.78:1.36];
      f.quad(point(a,-1),point(b,-1),point(b,0),point(a,0),dye);
      f.quad(point(a,0),point(b,0),point(b,1),point(a,1),dye);
    }
  }
  const main=Array.from({length:263},(_,i)=>land.sampleRoute(land.routeLength*i/262));
  route(main,1.37,0xb88241);
  yield;
  route(land.branch,.856,0xb28342);
  yield;
  for(const path of Object.values(land.sideRoads))route(path,.71,0xc29353);
  const seal=(x,z,r)=>{
    const y=land.heightAt(x,z);
    f.turn(x,z,[[y+.11,r],[y+.36,r*.89],[y+.39,.03]],yellow,16);
    f.prism(x,y+.38,z,r*.53,r*.46,.19,0x994727,10);
  };
  for(const [,p] of Object.entries(land.sites).filter(([key])=>['spawn','lookout','cathedral','garden','hermit'].includes(key)))seal(p.x,p.z,2.17);
  yield;
  add(mini,f,'gold','Paths of the pilgrims',1);
  yield;
}

function* talus(c) {
  const {mini,add,elevation:h}=c;
  const f=new Carving(),rnd=random(4003),shale=new Carving();
  // Splintered peaks taper into the back edge of the compass. Each has
  // one ridge running down to a lower, blunter shoulder.
  for(const [x,t,r,l] of [[-84,183,17,18],[-107,164,23,32],[-119,191,15,22],[-89,201,19,20],[-72,214,14,19],
      [-128,132,15,14],[-79,152,21,19],[-57,231,12,17],[-74,176,11,11],[76,206,18,12]]){
    const base=h(x,t),az=rnd(-3,3),tip=rnd(-.31,.41)*r;
    const n=9,tone=glaze(0x586355,0x919c71,rnd(.03,.927));
    const point=(a,i,v,q)=>[x+q*r*Math.sin(a)+tip*v,Math.max(-11.5,base+l*v),-t+q*r*Math.cos(a)+r*.18*v];
    const edge=[],mid=[];
    for(let i=0;i<n;i++){
      const a=TAU*i/n+az;
      edge.push(point(a,i,-rnd(.83,1.81),rnd(1.11,1.6)));
      mid.push(point(a,i,rnd(-.191,.61),rnd(.317,.821)));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,peak=[x+tip,base+l,-t+r*.18];
      const value=rnd(.76,1.09);
      f.quad(edge[i],edge[j],mid[j],mid[i],tone,value*.79);
      const a=mid[i],b=mid[j],m=[(a[0]+b[0]+peak[0]*1.64)/3.64,
        (a[1]+b[1]+peak[1]*1.64)/3.64+.97*Math.sin(i*5.73)+.57,(a[2]+b[2]+peak[2]*1.64)/3.64];
      const bright=glaze(tone,0xb3b789,.41);
      f.triangle(a,b,m,tone,value);
      f.triangle(m,b,peak,bright,value*.91);
      f.triangle(a,m,peak,bright,value*1.07);
      f.triangle(peak,a,[a[0]+.39,a[1]+.61,a[2]-.14],0xb5af80,.97);
    }
  }
  add(mini,f,'stonework','The high fells of the west',2);
  yield;
  // Angular basalt under the long bridge and riprap beyond the shallows.
  for(let j=0;j<157;j++){
    const x=rnd(-92,93);
    if(Math.abs(x)<6)continue;
    const sign=rnd()<.46?1:-1;
    const t=river(x)+bank(x)*rnd(.66,1.297)*sign;
    const r=rnd(.791,3.54),y=h(x,t);
    if(t>114||y>15)continue;
    // Keep each outcrop attached to the bank even on a sheer face.
    const lip=Math.min(y,h(x-r*.9,t),h(x+r*.9,t),h(x,t-sign*r*.85));
    if(y-lip>5.7)continue;
    const tone=glaze(0x524d3c,0x928260,rnd(.03,.86));
    shale.turn(x,-t,[[Math.max(-11.67,lip-r*1.3),r*1.16,.57],[y-.87,r,.81],
      [y+r*.59,r*.79,.93,r*.29,-r*sign*.207],[y+r*.681,.011,1.16,r*.32,-r*sign*.18]],tone,5,rnd(0,4));
  }
  add(mini,shale,'stonework','Wedges of basalt under the long bridge',2);
  yield;
}

function* littleWoods(c) {
  const {mini,add,lamps,elevation:h}=c;
  const f=new Carving(),mushrooms=new Carving(),rand=random(2117);
  const onRill=(x,t,r=0)=>x-r< -33.2&&x+r> -65.3&&t+r>94&&t-r<151.5;
  function cypress(x,t,y,l) {
    const a=rand(.57,1.19),hue=rand()>.68?0x537632:0x345331;
    if(onRill(x,t,.83)){rand();return;}
    f.prism(x,y-1,-t,.64*a,.43*a,l*.39,ash,5);
    f.turn(x,-t,[[y+l*.146,.51*a,.7],[y+l*.255,1.34*a,.79],[y+l*.431,1.73*a,.92],
      [y+l*.779,.86*a,1.23,.15],[y+l,.016,1.54,.4]],hue,6,rand());
  }
  for(let i=0;i<715;i++){
    if(i%172===171)yield;
    const x=rand(-136,136),t=rand(-12,273);
    if(distance(x,t)>149||pathMargin(x,t)<7.9||Math.abs(t-river(x))<1.38*bank(x))continue;
    if(t>=110&&t<=193&&x>-42&&x<73||t>187&&Math.abs(x)<55)continue;
    if(noise(x*.033,t*.038,521)<.51&&rand()>.16)continue;
    const y=h(x,t);
    if(y>24||y<-.65)continue;
    cypress(x,t,y,rand(4.9,15.3));
    if(rand()<.42){
      const a=x+rand(1.7,3.93);
      cypress(a,t+1.5,h(a,t+1.5)-.41,rand(3.1,9));
    }
  }
  yield;
  for(const [x,t,l] of [[-19,8,16],[-27,4,19.1],[6,12,13.9],[57,44,17.1],[44,33,22.6],[51,29,19.3],
    [-27,104,19],[-32,112,24.3],[19,101,18.2],[62,196,22.51],[67,205,17.6],[-35,154,19.5],
    [-51,148,26.8],[-57,148,20.2],[-69,135,18.7],[73,97,17.3],[55,18,21.9],[49,11,17.5]]){
    if(distance(x,t)<154)cypress(x,t,h(x,t)-.49,l);
  }
  const centers=[];
  const nests=[[-17,17,7],[22,14,10],[-36,36,11],[45,44,15],[-18,51,6],
    [-71,94,14],[71,116,12],[-87,118,9],[-66,43,12],[-62,155,10],[101,152,7]];
  for(const [cx,ct,n] of nests){
    let pick=0;
    for(let l=0;l<n*7&&pick<n;l++){
      const x=cx+rand(-18,17),t=ct+rand(-12,13),r=rand(2.31,4.97);
      if(distance(x,t)>151-r||pathMargin(x,t)<r+.71||Math.abs(t-river(x))<1.07*bank(x)||centers.some(([a,b,k])=>(a-x)**2+(b-t)**2<(.84*(r+k))**2))continue;
      const y=h(x,t);
      if(y>29||y<-.44)continue;
      centers.push([x,t,r]);pick++;
      const j=r*rand(1.04,1.83),a=rand(0,TAU),e=y+j;
      const reserved=onRill(x,t,r);
      const cap=reserved?new Carving():mushrooms;
      cap.turn(x,-t,[[y-r,.39*r,.63],[y+.39*j,.248*r,.87],[e-.16*r,.28*r],[e,.58*r,.61]],
        0xe9c994,6,a);
      cap.turn(x,-t,[[e-.17*r,.16*r,.63],[e,.963*r,.86],[e+.065*r,r,1.17]],0xe4b77e,10,a);
      const dye=rand()>.43?0xce3823:0xa71f1d;
      cap.turn(x,-t,[[e,r,.73],[e+r*.18,r*.946,.96],[e+r*.525,r*.711,1.24],[e+r*.78,r*.35,1.18],[e+r*.81,.016,1.28]],dye,10,a);
      for(let k=0;k<6;k++){
        const u=k*TAU/6+a,dx=Math.sin(u)*r*.68,dz=Math.cos(u)*r*.68;
        cap.rod([x+dx,e+.489*r,-t+dz],[x+dx*1.114,e+.67*r,-t+dz*1.114],r*rand(.062,.141),0xffdf9b,4,.016);
      }
      cap.prism(x,e+r*.78,-t,.13*r,.06*r,.097*r,0xffe6b5,6);
      if(!reserved&&(pick===1||pick===11))lamps.push({x,y:e-.46,z:-t+.35,size:.5,palette:'scarlet'});
    }
    yield;
  }
  const trees=add(mini,f,'leaf','Cypresses carved of green jasper',2);
  const caps=add(mini,mushrooms,'stonework','Amanita cottages with ivory flecks',2);
  c.lift(trees,0,2.05,3.82);
  c.lift(caps,0,2.33,4.36);
  yield;
}

export function* engraveValley(c) {
  c.lift=(m,y,from,to)=>c.flows.push((age,t,release)=>{
    const growth=smooth(from,to,age)*(1-smooth(0,.537,release));
    const spring=.034*Math.sin(PI*smooth(to-.58,to+.27,age))*(1-release);
    m.scale.y=Math.max(.0001,growth+spring);
    m.position.y=(1-m.scale.y)*y;
    m.updateMatrix();
  });
  yield* buildEscapement(c);
  yield* relief(c);
  yield* waterways(c);
  yield* talus(c);
  yield* pilgrimWays(c);
  yield* littleWoods(c);
  yield* buildTown(c);
  yield* littleMill(c);
}
