import {PI,random,mix} from './land.js';
import {pigment as C,yard,place,block} from './city-fabric.js';
import {archway,lancet,slit} from './city-mason.js';
import {bracketCourse} from './city-towers.js';
import {trail} from './grove.js';
import {Carving} from './carve.js';
import {at,spans} from './western-path.js';

// Each stone is laid across the mitres. A square joint between separate
// meshes leaves a surprisingly visible gap on the inside of the corners.
function stone(out,s,a,b,lo,hi,y,Y,h,c,tone) {
  const pts=[at(s,a,lo),at(s,b,lo),at(s,b,hi),at(s,a,hi)];
  const xyz=(p,v)=>[p[0],v,p[2]];
  const A=pts.map((p,i)=>xyz(p,i===0||i===3?y:Y));
  const B=pts.map((p,i)=>xyz(p,typeof h==='number'?A[i][1]-h:h[i]));
  out.wall(B,A,c,tone);
}

function arches(q,s) {
  const group=block(),width=s.length/3;
  for(let i=0;i<3;i++) {
    const x=(i-1)*width;
    archway(group,{x,y:-5.21,z:1.605,width,r:2.083,spring:3.204+.235*i,rise:2.038,top:5.975+.319*i,
      depth:3.21,thick:.32,detail:1,n:12,color:0x877258,edge:0xaa9677});
    for(const side of [-1,1]) {
      const dx=x+width*.5,dz=1.538*side,h=3.237+.234*i;
      if(i===2)continue;
      group.wall.prism(dx,-4.793,dz,.765,.567,h,C.cliff,7,.893,.217);
      group.trim.prism(dx,-4.795+h,dz,.616,.61,.125,C.chalk,7,.728,.217);
      group.trim.prism(dx,-4.684+h,dz,.616,.07,.398,C.ash,7,.943,.217);
      group.trim.box(dx,.703+.318*i,dz,1.21,.282,.351,C.ash,.853,.046);
    }
    stone(q.wall,s,i*width,(i+1)*width,-1.611,1.611,.87+i/3,.87+(i+1)/3,
      [.751+.319*i,.751+.319*i,.751+.319*i,.751+.319*i],C.ash,.893);
  }
  place(q,group,(s.x+s.X)*.5,0,(s.z+s.Z)*.5,Math.atan2(-s.v,s.u));
}

// One continuous exposed stringer. Adjacent steps share the riser at
// their station, and there is no second wall behind the mortar front.
function stairBed(q,s,a,b,y,top,from,bridge) {
  const w=1.718
  const p=(u,v,h)=>{const [x,,z]=at(s,u,v);return [x,h,z]}
  const A=[p(a,-w,y),p(b,-w,top),p(b,w,top),p(a,w,y)]
  const low=bridge ? y-.296 : -4.41,high=bridge?top-.296:-4.41
  const B=[p(a,-w,low),p(b,-w,high),p(b,w,high),p(a,w,low)]
  q.wall.quad(B[0],B[1],A[1],A[0],C.ash,.86)
  q.wall.quad(B[2],B[3],A[3],A[2],C.ash,.86)
  q.trim.face(A,C.mortar,.68)
  if(bridge)q.wall.face(B,C.ash,.66,true)
  if(from===null) q.wall.quad(B[3],B[0],A[0],A[3],C.ash,.897)
  else if(y-from>.0001) q.trim.quad(p(a,w,from),p(a,-w,from),A[0],A[3],C.mortar,.768)
  if(s.i===1&&a===0)q.wall.quad(B[3],B[0],p(a,-w,from-.296),p(a,w,from-.296),C.ash,.81)
  if(s.i===spans.length-1&&b===s.length)q.wall.quad(B[1],B[2],A[2],A[1],C.ash,.82)
}

// A narrow polished edge above a darker riser catches the evening
// light. The bevel is a shared cut, not a strip laid on a flat face.
function tread(out,s,a,b,l,r,y,tone){
  const bevel=Math.min(.029,.138*(b-a))
  const cross=(station,h,v)=>{const [x,,z]=at(s,station,v);return [x,h,z]}
  const edge=[[a,y-.235],[a,y-bevel],[a+bevel,y],[b,y],[b,y-.235]]
  const side=v=>edge.map(([u,h])=>cross(u,h,v))
  const left=side(l),right=side(r)
  for(let k=0;k<edge.length;k++){
    const j=(k+1)%edge.length
    out.quad(left[k],left[j],right[j],right[k],k===1?C.chalk:C.ash,tone*[.79,1.15,1.,.66,.6][k])
  }
  out.face(left,C.ash,tone*.77);out.face(right,C.ash,tone*.77,true)
}
function pathCourse(state,q,s,rnd,previous) {
  const bridge=s.i===0;
  // Steep flights rise in real risers, the gentle river arch carries
  // a single cambered cobbled path. Hold 1.92 m flat at every turn.
  const land=s.i>=5;
  const rise=s.Y-s.y,L=s.length;
  const n=Math.ceil(bridge?L/.642:land?Math.max(1,rise/.178):Math.max(rise/.16,L/.45));
  const stops=[0];
  if(land)stops.push(.72,1.29,1.92);
  for(let i=1;i<=n;i++)stops.push(land?1.92+(L-3.84)*i/n:L*i/n);
  if(land)stops.push(L-1.29,L-.72,L);
  if(bridge)arches(q,s);
  let last=-1;
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],h=at(s,a)[1],H=at(s,b)[1];
    const y=bridge?h:(h+H)*.5,top=bridge?H:y;
    const thick=.235;
    const gap=Math.min(.006,(b-a)*.102);
    stairBed(q,s,a,b,y-.061,top-.061,previous.y,bridge);
    previous.y=top-.061;
    const split=land||bridge?rnd(-.872,.852):rnd(-.823,1.09);
    for(const [left,right] of [[-1.737,split-gap],[split+gap,1.737]]) {
      const wear=rnd(-.017,.007);
      const tone=rnd(.81,1.078);
      if(bridge)stone(q.trim,s,a+gap,b-gap,left,right,y+wear,top+wear,thick,C.ash,tone);
      else tread(q.trim,s,a+gap,b-gap,left,right,y+wear,tone);
    }
    if(i%2&&i!==stops.length-1)continue;
    const from=stops[last<0?0:last],low=at(s,from)[1];
    for(const side of [-1,1]){
      const v=side*1.579;
      const cap=bridge?.616:s.i>=8?.786:.718;
      const tilt=rnd(-.029,.027);
      stone(q.wall,s,from,b,v-.164,v+.164,low+cap+tilt,H+cap+tilt,cap+.152,C.ash,.762);
      stone(q.trim,s,from+.009,b-.009,v-.198,v+.198,low+cap+.093+tilt,H+cap+.093+tilt,.108,C.chalk,rnd(.72,.93));
      const p=at(s,b,v);
      if(i===stops.length-1||bridge&&(i===8||i===16)){
        q.wall.box(p[0],p[1]+.416,p[2],.409,.925,.409,C.ash,.89,.038);
        q.trim.box(p[0],p[1]+.928,p[2],.483,.098,.483,C.chalk,.8,.034);
        q.trim.prism(p[0],p[1]+.964,p[2],.291,.106,.16,C.ash,4,.912,.785);
      }
    }
    last=i;
  }
  const count=Math.ceil(L/.274);
  for(let i=0;i<=count;i++)for(const side of [-1,1]){
    const [x,y,z]=at(s,L*i/count,1.578*side);
    state.nav.trunk(x,z,.191,.879,y-.08);
  }
}

// A lookout carved into the return hides the tall stair foundation.
// Its windows turn east over the river and south down the lower flight.
// The topmost course sits below the cap so the roofline stays open.
function watch(state,q,end) {
  const z=end.Z+1.607,x=end.X,cap=end.Y-.731;
  const R=block(),S=block();
  bracketCourse(R,0,cap,0,3.237,.768,5,C.clay);
  for (const s of [-1,1]) {
    lancet(R,.515*s,19.053,.038,.722,2.836,false,2,C.ash);
    R.trim.box(.513*s,18.952,.104,.953,.162,.361,C.clay,.839,.028);
  }
  R.trim.box(0,18.553,.043,3.437,.123,.257,C.ash,.847);
  R.trim.box(0,18.351,.057,3.401,.217,.186,C.clay,.897);
  slit(R,-.349,14.931,.038,.386,1.593);
  place(q,R,x+.012,0,end.Z,PI*.5);

  bracketCourse(S,0,21.236,0,4.748,.847,6,C.ash);
  S.trim.box(0,17.092,.059,4.895,.261,.23,C.clay,.83);
  S.trim.box(0,17.283,.047,4.872,.128,.339,C.ash,.972);
  for(const u of [-1.468,.193]) {
    lancet(S,u,17.819,.043,.814,2.131,false,1,C.ash);
    S.trim.box(u,17.729,.042,1.127,.113,.314,C.ash,.876);
  }
  slit(S,1.517,18.437,.053,.297,.895);
  place(q,S,x-2.364,0,z+.009);
  const western=block();
  for(const [u,y] of [[-3.995,17.736],[-1.023,16.557],[2.488,15.221],[4.785,15.018]]) {
    slit(western,u,y,.038,.313,1.843);
    western.trim.box(u,y-.083,.112,.714,.126,.322,C.ash,.875);
  }
  western.trim.box(0,14.266,.041,10.967,.249,.212,C.clay,.88);
  western.trim.box(0,14.456,.069,11.037,.123,.412,C.ash,.914);
  place(q,western,end.x-1.617,0,-192.33,-PI*.5);
  const green=new Carving(),rnd=random(6014);
  for(let i=0;i<10;i++)
    trail(green,x+rnd(-1.225,.076),21.543+rnd(-.497,.031),z+.398,rnd(.731,3.051),rnd,
      i%3?0x6c693e:0x3e5b34,.844);
  state.studio.mount(green,'leaf','Ivy on the western steps',63,false);
}

export function makeViaduct(state) {
  const q=yard(state,'Steps over the burn',127,3.67),rand=random(8764);
  const road=[],previous={y:null};
  for(const s of spans) {
    pathCourse(state,q,s,rand,previous);
    const k=Math.ceil(s.length/.348);
    for(let i=0;i<k;i++) {
      const [x,y,z]=at(s,i*s.length/k);
      road.push({x,y,z});
    }
  }
  const end=spans.at(-1);
  q.wall.box(end.X,end.Y+.344,end.Z,.317,.733,3.164,C.ash,.931);
  q.trim.box(end.X,end.Y+.749,end.Z,.389,.11,3.164,C.chalk,.769,.026);
  state.nav.block(end.X,end.Z,.338,3.163,1.06,end.Y-.06);
  watch(state,q,end);
  q.finish();
  road.reverse();
  // The farthest standing spot remains three quarters of a metre short
  // of the parapet, so a returning party can mount there too.
  road.splice(0,3);
  const {land}=state;
  let link=0;
  for(let j=0;j<land.sideRoads.armillary.length;j++){
    if(land.sideRoads.armillary[j].z< -149.13){link=j;break;}
  }
  for(const [X,Z] of [[-23.713,-150.73],[-23.428,-149.284],[-22.83,-148.217],[-21.22,-147.659],[-19.781,-148.528]]){
    const p=road.at(-1),n=Math.ceil(Math.hypot(p.x-X,p.z-Z)/.35);
    for(let i=1;i<=n;i++) {
      const x=mix(p.x,X,i/n),z=mix(p.z,Z,i/n);road.push({x,z,y:land.heightAt(x,z)});
    }
  }
  land.sideRoads.western=road.concat(land.sideRoads.armillary.slice(link));
  land.sites.western={x:-27.91,y:18.44,z:-188.37};
  land.sites.parapet={x:-24.941,y:23.47,z:-196.223};
}
