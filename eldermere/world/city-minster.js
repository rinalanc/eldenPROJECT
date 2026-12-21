import {PI,TAU,mix,random} from './land.js';
import {Carving} from './carve.js';
import {archPoint} from './masonry.js';
import {yard,block,place,pigment as C} from './city-fabric.js';
import {archFill,archway,archivolt,lancet,slit,band,needle,gable} from './city-mason.js';
import {bracketCourse} from './city-towers.js';
import {bellLight,ridgeLantern} from './city-beacon.js';
import {keystone} from './city-gate.js';
import {foliatePortal,roseSeat} from './city-sculpt.js';
import {trail} from './grove.js';

const freestone=0x947358;
const ash=0xa58765,vein=0xb19067;
const crevice=0x443122;
const base=10.4,porch=-236.2,back=-261.6;

// A pier with shafts rising unbroken from the base through the service
// galleries. Each change in section has a dark throat and a worn lip.
function upright(q,x,y,z,r,h,detail=1,col=freestone) {
  const foot=Math.min(1.37,1.924*r),n=detail>1?8:6;
  const a=PI/n;
  // A shaft and both sets of mouldings share their boundary rings.
  // There are no opposing horizontal faces inside any of the joints.
  const bottom=y+foot,head=y+h-foot;
  q.trim.turn(x,z,[[y,r*1.178,.881],[y+foot*.638,r*1.134,.826],
    [y+foot*.661,r*1.192,1.141],[y+foot*.841,r*1.112,1.02],[bottom,r*.839,.803]],ash,n,a);
  q.wall.turn(x,z,[[bottom,.839*r,.889],[head,.764*r,.959]],col,n,a);
  if(detail>1)for(let i=0;i<4;i++){
    const t=PI*.5*i;
    q.trim.turn(x+.696*r*Math.sin(t),z+.696*r*Math.cos(t),
      [[bottom-.139*foot,.233*r,.749],[head+.362*foot,.194*r,.927]],ash,5);
  }
  q.trim.turn(x,z,[[head,.764*r,.723],[head+.028*foot,.871*r,1.016],
    [head+.151*foot,.89*r,1.093],[head+.178*foot,.822*r,.579],
    [head+.668*foot,1.107*r,.806],[head+.698*foot,1.189*r,.947],
    [head+.856*foot,1.227*r,1.132],[y+h,1.122*r,.999]],ash,n,a);
}

// The lanterns are true open belfries: narrow paired lancets on each
// face, a split parapet and a bell visible in the cutout against the sky.
function lantern(q,x,y,z,r,h,crown,s,tint) {
  const p=block(),width=r*2;
  const rn=random(s>0?3981:8029),stone=s>0?0x956747:0x87644c;
  const lift=h-(s>0?5.031:4.688);
  const gap=h-lift;
  band(p.wall,0,1.664,0,r,lift-1.664,stone,.981,4,r+.071);
  band(p.wall,0,0,0,r+.136,1.292,stone,.84,4,r+.209);
  band(p.trim,0,1.23,0,r+.174,.249,ash,1.121,4,r+.236);
  band(p.trim,0,1.476,0,r+.059,.352,freestone,.91,4,r+.174);
  band(p.trim,0,lift-.397,0,r+.179,.268,stone,.938,4,r+.017);
  band(p.trim,0,lift-.155,0,r+.257,.187,ash,1.047,4,r+.179);
  const side=block();
  const height=lift-(s>0?7.376:6.328);
  // A narrow gallery seen behind a line of four damaged trefoils.
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.678;
    lancet(side,u,lift-1.572,r+.031,.461,.864,false,1,freestone);
  }
  side.trim.box(0,lift-1.634,r+.077,r*1.361,.133,.253,C.ash,.858);
  // The two lancets have one central mullion. At the corners their
  // reveals meet on a mitre, with a single solid shaft at the turn.
  const gapR=width*.1315,depth=.373,outer=r*.5+gapR;
  const bottom=lift+.02,head=h+.06,spring=gap-gapR*1.353-.828;
  const joint=lift+.043+spring,inner=r*.5-gapR;
  for(const [lo,hi] of [[bottom,joint],[joint,head]]){
    for(const d of [r,r-depth])side.wall.quad([-inner,lo,d],[inner,lo,d],
      [inner,hi,d],[-inner,hi,d],stone,.957);
  }
  for(const sign of [-1,1]){
    const u=sign*width*.189;
    const w=width*.5;
    for(const [lo,hi] of [[bottom,joint],[joint,head]]){
      const edge=(x,z)=>[sign*x,lo,z],cap=(x,z)=>[sign*x,hi,z];
      side.wall.quad(edge(outer,r),edge(r,r),cap(r,r),cap(outer,r),stone,.966);
      side.wall.quad(edge(outer,r-depth),edge(r-depth,r-depth),cap(r-depth,r-depth),
        cap(outer,r-depth),stone,.718);
      if(lo===bottom)for(const x of [inner,outer])
        side.wall.quad(edge(x,r),edge(x,r-depth),cap(x,r-depth),cap(x,r),stone,.584);
    }
    archway(side,{x:sign*width*.25,y:lift+.043,z:r,width:w,r:gapR,
      spring,rise:gapR*1.407,top:gap+.017,
      side:false,thick:.151,depth,n:7,color:stone,edge:ash});
    // These slim detached ribs are visible from acute angles.
    const rib=sign*(r-.694);
    side.trim.prism(rib,1.797,r+.032,.18,.123,lift-2.146,freestone,5,.876);
    side.trim.prism(rib,lift-2.287,r+.054,.201,.221,.166,C.ash,6,.867);
    if(height>6.083) {
      slit(side,u,3.870,r+.091,.371,1.539);
      side.trim.box(u,3.748,r+.077,.722,.079,.217,ash,.968);
    }
  }
  bracketCourse(side,0,h-.183,r+.018,width-.457,.629,7,stone,false);
  for(let i=0;i<4;i++){
    place(p,side,0,0,0,PI*i/2,1,1,1,.927+.104*Math.sin(s*1.488+i*1.714));
    const blind=block();
    bellLight(blind,height,r,s,i);
    place(p,blind,0,0,0,PI*i/2);
  }
  // Bell and headstock, visible across the topmost aisle of each face.
  const brass=0x97603b;
  const lip=lift+.942;
  p.oak.box(0,h-.761,0,width-.041,.246,.423,C.cliff,.571);
  p.gilt.turn(0,0,[[lip,.78,.468],[lip+.061,.833,.94],[lip+.149,.824,1.161],
    [lip+.238,.693,.771],[lip+.432,.591,.823],[lip+1.187,.421,.563],
    [lip+1.389,.317,.742],[lip+1.463,.137,.68],[h-.671,.113,.69]],brass,12);
  p.iron.prism(0,lip-.249,0,.083,.079,.389,C.ebony,6,.83);
  p.gilt.prism(0,lip-.311,0,.086,.147,.172,C.copper,6,.925);
  // The little corner needles are deliberately narrow enough to keep
  // a fringe of red sky between their tips and the main slate roof.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const dx=sx*(r-.122),dz=sz*(r-.122);
    upright(p,dx,.116,dz,.389,lift+.281,2,stone);
    p.wall.prism(dx,lift-.063,dz,.359,.381,gap+.615,stone,6,.911);
    p.trim.prism(dx,h+.441,dz,.483,.423,.194,ash,6,.92);
    const outer=sx===s;
    const bar=rn(.634,1.153)+(outer?.916:0);
    band(p.wall,dx,h+.62,dz,.273,bar,stone,.822,6);
    band(p.trim,dx,h+.614+bar,dz,.369,.118,ash,.847,6,.336);
    needle(p,dx,h+.717+bar,dz,outer?.392:.339,rn(2.432,3.419)+(outer?1.148:0),6,tint,1,.036);
  }
  band(p.wall,0,h-.031,0,r+.323,.602,stone,.847,4);
  band(p.trim,0,h+.428,0,r+.426,.197,ash,1.042,4,r+.326);
  needle(p,0,h+.517,0,r+.19,crown,8,tint,2,s*.145);
  const knee=lift*.63;
  for(const sculpt of Object.values(p))for(let k=0;k<sculpt.p.length;k+=3){
    const m=Math.max(0,sculpt.p[k+1]-knee)/h;
    // Keep the masonry lean linear through the openings. The drift
    // accelerates only in the timber roof above the last shared joint.
    sculpt.p[k]+=s*(.138*m+.32*Math.max(0,m-.574)**2);
  }
  place(q,p,x,y,z);
}

function ring(q,y,z,r,profiles,col,n=64) {
  let a=0;
  const sample=t=>profiles.map(([b,d,v])=>[(r+b)*Math.sin(t),y+(r+b)*Math.cos(t),z+d,v,4+b/.66,r*t]);
  let last=sample(0);
  for(let i=1;i<=n;i++){
    const arc=TAU*i/n,next=sample(arc);
    for(let j=1;j<last.length;j++)
      q.quad(last[j-1],last[j],next[j],next[j-1],col,.941+.114*Math.cos(a*8.417));
    a=arc;last=next;
  }
}

function gateway(q,state,gilt) {
  const y=base,z=porch+.949,depth=1.889;
  // The broad lower entrance is open into the nave. Each torus and
  // hollow follows its own radius around the arch and into the sill.
  archway(q,{x:0,y,z,width:14.906,r:2.754,spring:3.217,rise:4.365,
    top:9.182,depth,thick:0,n:18,color:freestone,edge:ash});
  const inner=block();
  archivolt(inner.trim,0,0,0,2.745,3.191,4.399,[[0,.012,.611],[.208,.264,.973],[.416,.311,1.121],[.517,.141,.742],[.752,.263,.922],[.893,.055,.732]],freestone,15);
  place(q,inner,0,y,z-depth,PI);
  const arch=block();
  archivolt(arch.trim,0,0,0,2.733,3.191,4.408,[
    [.004,.092,.641],[.052,.188,.843],[.18,.248,.882],[.194,.436,1.073],
    [.264,.467,.931],[.323,.214,.651],[.353,.106,.513],[.387,.106,.638],
    [.429,.446,1.039],[.483,.513,1.089],[.582,.379,.717],[.693,.293,.673],
    [.758,.462,1.064],[.811,.553,.973],[.86,.58,.986],[.967,.337,.811],
    [1.071,.403,.955],[1.114,.308,.885],[1.213,.174,.817]],0xac916a,18);
  for(const s of [-1,1]) {
    const x=s*3.233;
    arch.trim.box(x,3.115,.261,1.262,.321,1.106,C.clay,.818,.059);
    arch.trim.box(x,3.306,.312,1.384,.188,1.126,ash,1.174,.067);
    for(let i=0;i<3;i++)upright(arch,x+(i-1)*s*.342,0,.507,.181,2.979,0,ash);
    arch.trim.box(x,.359,.289,1.298,.793,1.019,C.cliff,.896,.086);
    arch.trim.box(x,.826,.322,1.281,.169,1.116,ash,.812,.053);
    state.nav.block(x,z+.406,1.109,.736,4.117,y);
  }
  keystone(arch,0,7.444,.632,.828,1.622,C.ash);
  foliatePortal(arch);
  place(q,arch,0,y,z);
  const cy=y+12.99;
  // A square annulus around the existing glass makes the depth of the
  // reveal real on both sides, even at walking distance along the wall.
  const r=3.37,d=3.808;
  const pt=(a,outer,face)=>{
    const u=Math.sin(a),v=Math.cos(a),s=outer?d/Math.max(Math.abs(u),Math.abs(v)):r;
    return [s*u,cy+s*v,z-depth*face];
  };
  for(let j=0;j<64;j++){
    const a=TAU*j/64,b=TAU*(j+1)/64;
    for(const s of [0,1])q.wall.quad(pt(a,0,s),pt(b,0,s),pt(b,1,s),pt(a,1,s),freestone,.859);
    q.trim.quad(pt(a,0,0),pt(b,0,0),pt(b,0,1),pt(a,0,1),freestone,.51);
  }
  const end=7.451;
  for(const face of [z,z-depth]){
    for(const side of [-1,1]){
      const a=side*d,b=side*end;
      q.wall.quad([a,cy-d,face],[b,cy-d,face],[b,cy+d,face],[a,cy+d,face],freestone,.826);
    }
    const h=cy+d;
    q.wall.quad([-end,h,face],[end,h,face],[end,h+.838,face],[-end,h+.838,face],freestone,.849);
  }
  ring(q.trim,cy,z,r,[[.009,.117,.731],[.107,.379,1.106],[.149,.39,.849],[.171,.139,.59],
    [.27,.318,.956],[.33,.349,1.099],[.398,.164,.899],[.506,.124,.84],[.548,.228,1.036],
    [.672,.174,.87],[.707,.033,.733]],C.ash);
  roseSeat(q,cy,z,r,gilt);
  // Tracery at the corners of the rose. Avoid hiding the side lights.
  for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*3.028,Y=cy+(i<2?-1:1)*3.014;
    for(let j=0;j<3;j++){
      const points=[];
      const u=x+.187*Math.sin(TAU*j/3),v=Y+.187*Math.cos(TAU*j/3);
      for(let k=0;k<11;k++)points.push([u+.161*Math.sin(TAU*k/10),v+.161*Math.cos(TAU*k/10),z+.17,.038]);
      q.trim.tube(points,ash,4);
    }
  }
}

// A rib rises from the outer pier, turns high over a walking aisle,
// and engages the wall just below the clerestory glazing. Slender
// outward-facing cusps make the stone silhouettes read against the sky.
function strut(q,x,z,s,lower,rise,w,span,tall) {
  const n=14;
  const cut=(t,offset,w,top=false)=>{
    const angle=t*PI*.5;
    const u=1-Math.cos(angle);
    let y=lower+rise*Math.sin(angle);
    const l=top?1.027:.932;
    if(top)y+=1.38+2.831*(1-Math.sin(angle))-.641*u;
    return [x-s*span*u,y+offset,z+w,l];
  };
  const a=(i,d=0,top=false)=>cut(i/n,0,d,top);
  for(let i=0;i<n;i++) {
    for(const side of [-1,1]){
      const e=side*w;
      q.wall.quad(a(i,e),a(i+1,e),a(i+1,e,true),a(i,e,true),freestone,.896);
      const p=(j,v,d)=>cut(j/n,v,e+side*d);
      const col=i%3===0?0x937152:0xa37e59;
      q.trim.quad(p(i,0,0),p(i+1,0,0),p(i+1,.109,.078),p(i,.109,.078),crevice,.661);
      q.trim.quad(p(i,.109,.078),p(i+1,.109,.078),p(i+1,.208,.047),p(i,.208,.047),col,.947);
    }
    q.trim.quad(a(i,-w),a(i,w),a(i+1,w),a(i+1,-w),C.cliff,.577);
    q.trim.quad(a(i,-w,true),a(i,w,true),a(i+1,w,true),a(i+1,-w,true),C.ash,.99);
  }
  const bead=[];
  for(let j=0;j<=n;j++)bead.push(cut(j/n,.026,0,true).slice(0,3).concat(w*.782));
  q.trim.tube(bead,ash,5,.919);
  if(tall)for(const j of [5,9]){
    const [ux,y]=cut(j/n,.013,0,true);
    q.trim.prism(ux,y,z,.173,.106,.419,ash,5,.842);
    q.trim.prism(ux,y+.301,z,.219,.017,.397,freestone,5,.872);
  }
}

export function flyingArch(q,s,z,k) {
  const x=15.35*s;
  const cap=base+11.378;
  const taper=k===0||k===3;
  q.wall.box(x,base+5.421,z,1.474,11.416,1.738,freestone,.873,.095);
  q.trim.box(x,base+.537,z,1.659,1.179,1.926,C.cliff,.977,.117);
  q.trim.box(x,base+1.21,z,1.77,.213,1.977,ash,.966,.057);
  for(const side of [-1,1]) {
    const p=block();
    slit(p,0,base+5.389,0,.426,2.381);
    upright(p,-.594,base+1.221,-.016,.203,9.291,1,ash);
    upright(p,.594,base+1.221,-.016,.203,9.291,1,ash);
    place(q,p,x,0,z+side*.879,side>0?0:PI);
  }
  if(k===0||k===1){
    // Small blind lancets on either side of the garden walk, inside
    // the broad faces of the two buttresses flanking its threshold.
    const f=block();
    for(const u of [-.331,.331]){
      lancet(f,u,base+1.689,.011,.384,1.871,false,1,0x70543c);
      f.trim.box(u,base+1.642,.064,.559,.098,.146,ash,.846,.011);
    }
    f.trim.box(0,base+3.851,.033,1.516,.117,.132,C.cliff,.748,.014);
    f.trim.box(0,base+3.949,.035,1.613,.089,.184,C.ash,.963,.014);
    for(const face of [-1,1])slit(f,face*.157,base+7.319,.021,.094,1.076);
    for(const face of [-1,1])place(q,f,x+face*.741,0,z,face*PI*.5);
  }
  for(const y of [base+4.284,cap-.944,cap-.502]) {
    q.trim.box(x,y,z,1.609,.258,1.921,ash,.859,.028);
  }
  q.trim.box(x,cap-.224,z,1.837,.227,2.087,vein,.978,.06);
  band(q.wall,x,cap-.13,z,.631,1.43,freestone,.874,4,.751);
  band(q.trim,x,cap+1.269,z,.743,.086,C.ash,.91,4,.837);
  needle(q,x,cap+1.331,z,.69,taper?4.191:3.09,4,0x53332b,1,s*.074);
  strut(q,x,z,s,base+4.881,5.643,.347,8.218,false);
  strut(q,x,z,s,base+9.762,5.93,.311,8.16,taper);
}

function eaves(q,s) {
  const x=s*7.411;
  const trim=q.trim;
  for(const [a,b] of (s>0?[[236.54,242.602],[245.721,261.52]]:[[236.54,261.52]])) {
    q.wall.quad([x,base,-a,.673],[x,base,-b,.678],[x,base+17.129,-b],[x,base+17.129,-a],freestone,.942);
    trim.box(x,base+.696,-(a+b)*.5,.237,1.479,b-a-.133,C.cliff,.76);
    trim.box(x,base+1.443,-(a+b)*.5,.326,.212,b-a,ash,.852,.047);
  }
  for(const dy of [4.719,14.039,15.902,16.734]) {
    trim.box(x,base+dy,-248.965,.484,.207,25.781,ash,.88,.053);
  }
  // The clerestory is a solid band punctuated by narrow pairs.
  const bay=block();
  for(const u of [-.553,.553]){
    lancet(bay,u,0,0,.517,1.071,false,1,ash);
    bay.trim.box(u,-.053,.064,.763,.074,.193,C.ash,.878,.01);
  }
  for(let j=0;j<5;j++) {
    const z=-238.796-j*5.432;
    place(q,bay,x+.021*s,base+14.387,z,PI*.5*s);
    if(j===4)continue;
    for(const u of [-1,1]) {
      upright(q,x+.046*s,base+1.596,z-2.718+u*.714,.182,14.118,1,ash);
      trim.prism(x,base+16.681,z-2.718+u*.714,.231,.177,.264,ash,6);
    }
  }
  for(let j=0;j<18;j++){
    const z=-236.958-1.369*j;
    trim.box(x+.113*s,base+16.503,z,.613,.626,.248,freestone,.763,.043);
  }
  // The ridge is built in folds of lead; ribs carry over the nave ribs.
  const X=s*7.746,Y=base+17.533,high=base+23.619;
  for(let j=0;j<5;j++){
    const a=porch+1.346-j*5.607,b=porch+1.346-(j+1)*5.607;
    q.roof.quad([X,Y,a,.893],[X,Y,b,.939],[0,high,b],[0,high,a],C.slate,j%2?.819:.917);
    trim.rod([X,Y,a],[0,high,a],j===0?.237:.087,j===0?ash:0x665049,5);
    if(j!==0) {
      const u=s*5.179,h=Y+2.029;
      const dormer=block();
      dormer.wall.box(0,.293,-.431,1.279,1.542,1.142,C.cliff,.979);
      gable(dormer,0,1.013,-.421,1.277,1.289,1.093,C.copper,ash);
      lancet(dormer,0,.078,.157,.567,.901,false,1,C.clay);
      place(q,dormer,u,h,a-2.769,s*PI*.5);
    }
  }
  if(s>0){
    const entry=block();
    archivolt(entry.trim,0,0,0,1.439,2.194,1.988,[[0,.041,.784],[.071,.18,.915],
      [.132,.304,1.108],[.266,.119,.592],[.392,.296,1.026],[.491,.029,.797]],0xa57d56,13);
    for(const side of [-1,1]){
      const u=side*1.642;
      entry.trim.box(u,.363,.068,.497,.728,.469,freestone,.852,.049);
      entry.trim.box(u,.751,.129,.587,.17,.54,C.ash,.932,.037);
      entry.trim.box(u,2.176,.137,.592,.167,.516,ash,1.019,.042);
      entry.trim.box(u,2.049,.131,.524,.094,.436,C.cliff,.701,.018);
    }
    entry.trim.box(0,4.379,.137,.64,.537,.372,C.cliff,.766,.076);
    keystone(entry,0,4.064,.341,.537,.681,C.clay);
    place(q,entry,x,base,-244.17,PI*.5);
  }
}

export function greatChurch(state) {
  const q=yard(state,'The high church of the broken sun',192,4.206);
  const ornament=yard(state,'Stone around the rose',124,3.67);
  gateway(ornament,state,q.gilt);
  const y=base,z=porch;
  // The western lantern is lower. In the view above the river this
  // leaves a gap of sky beneath the pupil; the east needle rises clear.
  for(const side of [-1,1]) {
    const x=9.46*side;
    lantern(q,x,y-.291,z-1.85,side<0?2.379:2.347,side<0?18.392:21.769,
      side<0?10.947:15.638,side,side<0?0x3f322e:0x4e3630);
    eaves(q,side);
    // The gatehouse and the service band turn back onto this thin pier.
    const u=side*6.673;
    upright(q,u,y+.032,z+1.053,.519,17.251,2,ash);
    band(q.wall,u,y+17.22,z+1.053,.412,1.602,freestone,.893,6,.51);
    needle(q,u,y+18.788,z+1.053,.491,3.951,6,C.slate,1,side*.047);
  }
  ridgeLantern(q);
  // Tall, quiet tracery in the gable. The outer bead returns into the
  // slope rather than ending in a row of repeated balls along the edge.
  for(let j=-3;j<=3;j++){
    const u=j*1.156;
    const h=4.12-Math.abs(j)*.833;
    lancet(ornament,u,y+17.924,z+1.019,.761,h,false,j===0?2:1,C.ash);
  }
  bracketCourse(ornament,0,y+17.481,z+1.052,13.561,.719,17,C.ash,true);
  ornament.trim.box(0,y+17.801,z+1.147,13.997,.147,.583,ash,1.034);
  // All three portals have a cool, unlit frame up to the last inner
  // moulding; the warm pools lie beside the actual lanterns.
  for(const s of [-1,1]){
    const u=s*3.579;
    state.cityLamps.push({x:u,y:y+1.99,z:z+2.267,radius:3.334,color:0xffb456,power:.63});
    const foot=s*4.577;
    ornament.trim.box(foot,y+.367,z+1.179,1.733,.791,.436,C.cliff,.836,.048);
    ornament.trim.box(foot,y+.913,z+1.198,1.989,.207,.538,C.ash,.836,.047);
  }
  ornament.finish();
  return q;
}
