import {Carving,glaze} from './carve.js';
import {PI,TAU,smooth,mix,random} from './land.js';
import {wheelSite,wheelYaw,waterLevel} from './stream.js';
import {timber,mountJoint,oak,peat,tawny,edge,lead,lightIron,brass} from './joinery.js';
import {halo} from './mill-stock.js';
import {grist} from './mill-grist.js';
import {lampPost,raceTools} from './mill-tackle.js';

const [X,Y,Z]=wheelSite;
const stone=0x8b795c, pale=0xc09b68;
const wheelPoint=(a,r,x)=>[x,Math.cos(a)*r,Math.sin(a)*r];

// Two cheeks, built from staggered oak felloes. The narrow rims and all
// buckets share one axle so the reflections turn with the real wheel.
function felloe(f,a,b,r,R,x,w,dye,lum=1,band=false) {
  const strip=(t,v)=>[
    [...wheelPoint(a,r,t),v*.66],[...wheelPoint(a,R,t),v],[...wheelPoint(b,R,t),v*.97],[...wheelPoint(b,r,t),v*.72]
  ];
  const back=strip(x-w/2,lum*.82),front=strip(x+w/2,lum);
  if(!band){
    f.wall(back,front,dye);
    return;
  }
  // The continuous bands have no exposed end grain between segments.
  f.face(back,dye,.83,true);
  f.face(front,dye);
  f.quad(back[1],back[2],front[2],front[1],dye);
  f.quad(back[3],back[0],front[0],front[3],dye);
}
function wheel(c) {
  const wood=new Carving(),iron=new Carving(),shade=random(1596);
  const n=32;
  for(const side of [-1,1]){
    for(let j=0;j<n;j++){
      const a=TAU*j/n,b=a+TAU/n-.004;
      const light=shade(.863,1.232);
      felloe(wood,a,b,2.333,2.794,.525*side,.133,j%2?oak:tawny,light);
      felloe(wood,a,b+.004,2.241,2.39,.519*side,.176,0xcc9454,light,true);
      felloe(iron,a,b+.004,2.652,2.719,.59*side,.036,lead,light,true);
      felloe(iron,a,b+.004,2.325,2.381,.619*side,.029,lead,light,true);
      felloe(wood,a,b+.004,2.775,2.84,.52*side,.175,0xd2a16c,light,true);
      if(side>0){
        // Raised bronze bead at the outer lip. Its bevel catches the
        // sky at a grazing angle above the dark wrought binding.
        const p=(u,r,d,q)=>[...wheelPoint(u,r,d),q];
        iron.quad(p(a,2.722,.586,.63),p(a,2.739,.62,1.247),
          p(b,2.739,.62,1.183),p(b,2.722,.586,.677),0xdb9d54);
        iron.quad(p(a,2.739,.62,1.284),p(a,2.769,.596,.817),
          p(b,2.769,.596,.868),p(b,2.739,.62,1.401),0xe2a862);
      }
      for(const r of [2.344,2.687]){
        const v=(a+b)/2;
        iron.rod(wheelPoint(v,r,.59*side),wheelPoint(v,r,.651*side),.041,lightIron,6,.034);
        const end=wheelPoint(v,r,.664*side);
        iron.rod(wheelPoint(v,r,.651*side),end,.034,brass,6,.023);
        iron.face(Array.from({length:6},(_,k)=>[end[0],end[1]+.023*Math.cos(TAU*k/6),end[2]+.023*Math.sin(TAU*k/6)]),
          0xe6b16d,1.437,side<0);
      }
    }
    for(let j=0;j<10;j++) {
      const a=TAU*j/10,x=.45*side;
      const p=(v,r,off=0)=>wheelPoint(a+v,r,x+off*side);
      timber(wood,p(0,.492),p(0,2.513),.212,0xa57143,.191);
      if(side>0){
        // A diamond is let into each spoke. Short incised rays differ
        // in length so a full revolution reads against the plaster.
        const root=1.041,tip=j%2?1.86:2.015;
        const center=p(0,1.274,.146);
        for(const s of [-1,1]){
          const point=p(.049*s,1.292,.116);
          wood.triangle(p(0,root,.096),point,center,s<0?peat:edge);
          wood.triangle(center,point,p(0,tip,.089),s<0?oak:0xd59956);
        }
      }
      for(const s of [-1,1]){
        timber(wood,p(.045*s,1.427),p(s*.264,2.371),.105,oak,.119);
        const steel=[...p(.046*s,1.841,.105)];
        iron.rod(p(.046*s,1.841,.069),steel,.038,lead,6,.026);
      }
      timber(iron,p(0,.622,.113),p(0,.949,.113),.19,lead,.03);
      const v=p(0,.771,.146);
      iron.rod(p(0,.771,.097),v,.048,brass,6,.027);
    }
    halo(wood,side*.636,0,0,.637,.076,tawny,'x',24);
    halo(iron,side*.649,0,0,.531,.051,lead,'x',22);
    halo(iron,side*.697,0,0,.351,.035,brass,'x',16);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      iron.rod(wheelPoint(a,.529,.656*side),wheelPoint(a,.529,.727*side),.046,lightIron,6,.034);
    }
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    const tone=shade(.713,1.153);
    const base=a+.011,tip=a-.061;
    const plank=(v)=>[wheelPoint(base,2.243,v),wheelPoint(base+.039,2.243,v),
      wheelPoint(tip+.022,2.853,v),wheelPoint(tip,2.853,v)];
    wood.wall(plank(-.5),plank(.5),oak,tone);
    felloe(wood,a,a+TAU/n,2.206,2.271,0,.992,peat,.87,true);
    timber(iron,wheelPoint(tip,2.847,-.505),wheelPoint(tip,2.847,.505),.039,lightIron,.066);
  }
  const axle=(a,b,r,R,color)=>{
    const disk=(x,d)=>Array.from({length:16},(_,i)=>wheelPoint(TAU*i/16,d,x));
    wood.wall(disk(a,r),disk(b,R),color);
  };
  axle(-2.086,2.03,.28,.231,tawny);
  axle(-.697,.693,.636,.636,oak);
  axle(.676,.758,.423,.383,tawny);
  axle(.776,.859,.364,.349,lead);
  axle(1.848,2.055,.308,.272,lead);
  axle(1.839,1.89,.322,.341,brass);
  axle(1.881,1.951,.332,.323,0x5c3b29);
  axle(2.051,2.102,.21,.193,lead);
  axle(2.1,2.121,.107,.086,0xeab359);
  halo(iron,2.047,0,0,.252,.036,brass,'x',18);
  const spokes=mountJoint(c,wood,'milltimber','The great wheel of the owl',X,Y,Z,108,true);
  const studs=mountJoint(c,iron,'millwork','Iron strakes and rivets',X,Y,Z,81,false);
  // A millstone pedestal holds the outer journal just above the race.
  const f=new Carving(),fx=X+1.358;
  const rnd=random(38036);
  for(let level=0;level<10;level++) {
    const h=-.271+level*.293,t=level/9;
    const w=mix(1.228,.791,t),d=mix(1.825,.943,t);
    for(const s of [-1,1]) {
      const dx=level%2?s*w/4:0,dz=level%2?0:s*d/4;
      f.box(fx+dx,h+.146,Z+dz,level%2?w*.486:w,.288,level%2?d:d*.486,stone,rnd(.753,1.18),.043,rnd(-.008,.008));
    }
  }
  f.box(fx,Y-.469,Z,1.058,.325,1.13,pale,.935,.081);
  f.box(fx,Y-.599,Z,1.12,.087,1.184,0x956e44,.876,.105);
  f.box(fx,Y-.281,Z,.877,.157,.86,peat,.88,.022);
  for(const s of [-1,1]){
    f.box(fx,Y-.023,Z+s*.346,.746,.481,.189,lead,1,.034);
    for(const u of [-1,1]){
      const x=fx+u*.249;
      f.box(x,Y+.023,Z+s*.443,.079,.489,.048,0xb07739,.972,.016);
      f.prism(x,Y+.287,Z+s*.346,.063,.054,.066,brass,6);
    }
  }
  f.box(fx,Y+.238,Z,.819,.112,.858,lightIron,1,.042);
  const journal=c.studio.mount(f,'millwork','Journal in river stone',95,true);
  journal.geometry.translate(-X,0,-Z);
  journal.position.set(X,0,Z);journal.rotation.y=wheelYaw;
  journal.updateMatrix();
  for(const mesh of [spokes,studs]) {
    mesh.rotation.order='YXZ';mesh.rotation.y=wheelYaw;
  }
  c.nav.block(X,Z,2.68,5.844,5.83,.183);
  let angle=.211;
  c.flows.push((dt,t,age,lit)=>{
    const speed=lit?1:smooth(2.41,4.684,age);
    angle-=dt*(.552+.037*Math.sin(3.39*t))*speed;
    c.mill.angle=angle;
    spokes.rotation.x=angle;
    studs.rotation.x=angle;
    spokes.updateMatrix();studs.updateMatrix();
  });
  // A lifted bucket trails a thin comb of water. Each strand sheds
  // from the real lip and follows a short ballistic curve downstream.
  const trails=new Carving(),sprays=[];
  for(let j=0;j<29;j++) {
    const edge=rnd(-.48,.48),height=rnd(.926,2.458);
    const to=Math.sqrt(8.04-(Y-height)**2);
    const drift=rnd(.162,.426),lean=rnd(-.137,.127),width=rnd(.007,.026);
    const dye=glaze(0x538674,0xcbdfc2,rnd(.197,.93));
    const mark=trails.count;
    trails.surface(dye,1,7,(u,v)=>{
      const spread=(u-.5)*width*2*(1-.66*v);
      const x=edge+lean*v+spread*.711,z=to+drift*v+spread*.912;
      return [x,(height-waterLevel)*(1-v*v)-.024,z,
        .89+.29*Math.cos(j+18*v),j*.03,.21-v*.821];
    });
    sprays.push({mark,phase:rnd(0,TAU)});
  }
  const drips=mountJoint(c,trails,'falls','A comb of water under the paddles',X,waterLevel,Z,62,false);
  drips.rotation.y=wheelYaw;
  const pos=drips.geometry.attributes.position,source=pos.array.slice();
  c.flows.push((dt,t,age,lit)=>{
    const power=lit?1:smooth(3.12,5.31,age);
    if(!power)drips.visible=false;
    if(!drips.visible)return;
    for(const d of sprays) {
      const stamp=angle*n+d.phase;
      const size=power*(.844+.188*Math.cos(stamp*.471));
      for(let j=0;j<16;j++){
        const k=(d.mark+j)*3;
        pos.array[k+1]=source[k+1]*size;
        pos.array[k+2]=source[k+2]+.052*Math.sin(stamp+.71*(j>>1));
      }
    }
    pos.needsUpdate=true;drips.updateMatrix();
  });

}
function capstan(c,frame) {
  const brasswork=new Carving(),paddle=new Carving(),lever=new Carving(),gate=new Carving();
  const s=c.mill.sluice;
  // The spindle remains fixed to the frame while an offset walnut grip
  // follows the traveller's right hand through half a turn.
  const cx=s.x,cy=s.y,cz=s.z;
  frame.box(cx+.585,1.892,cz-.249,.228,1.683,.238,oak,.94,.053);
  frame.box(cx+.585,2.819,cz-.249,.324,.194,.329,tawny,1,.032);
  frame.prism(cx+.585,2.911,cz-.249,.181,.021,.283,tawny,6);
  brasswork.box(cx+.286,cy,cz-.302,.668,.318,.166,lead,.96,.036);
  brasswork.rod([cx,cy,cz-.171],[cx,cy,cz-.43],.094,lead,10);
  brasswork.rod([cx,cy,cz-.306],[cx+.585,cy,cz-.306],.089,lead,10);
  brasswork.rod([cx+.585,cy,cz-.326],[cx+.585,cy,cz+1.895],.068,lead,10);
  for(const [z,r,w,color] of [[.242,.256,.026,tawny],[.224,.237,.019,brass],[.19,.192,.028,lead],[.166,.086,.05,brass]]){
    halo(brasswork,cx,cy,cz-z,r,w,color,'z',24);
  }
  for(let j=0;j<18;j++){
    const a=TAU*j/18;
    brasswork.rod([cx+.207*Math.sin(a),cy+.207*Math.cos(a),cz-.231],[cx+.246*Math.sin(a),cy+.246*Math.cos(a),cz-.228],.011,brass,4);
  }
  lever.rod([0,0,-.176],[0,0,-.096],.068,brass,10);
  timber(lever,[0,0,-.113],[.162,0,-.113],.052,brass,.046);
  lever.rod([.162,0,-.137],[.162,0,.141],.033,peat,10,.04);
  for(const z of [-.139,-.096,.066,.101])lever.rod([.162,0,z],[.162,0,z+.017],.044,brass,10,.04);
  // Polished end of the pin, capped to keep the dark axial bore out
  // of sight when the traveller reaches forward in the lantern light.
  const round=(x,z,r)=>Array.from({length:10},(_,j)=>[x+r*Math.sin(j*TAU/10),r*Math.cos(j*TAU/10),z]);
  const edge=round(.162,.141,.04),inlay=round(.162,.148,.028),pin=round(.162,.152,.012);
  lever.wall(edge,inlay,brass,.96,false);
  lever.wall(inlay,pin,0x842b17,.87,false);
  lever.face(pin,0xf2be51,1,true);
  const hub=round(0,-.088,.039);
  lever.wall(round(0,-.096,.068),hub,brass,1,false);
  lever.face(hub,0x4a352a,.94,true);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    paddle.box(.24*Math.sin(a),0,.24*Math.cos(a),.062,.067,.078,brass,1,.012,a);
  }
  // Hook for the miller's lamp.
  frame.prism(-58.159,1.014,-116.35,.105,.112,2.12,oak,7);
  timber(frame,[-58.159,3.01,-116.35],[-58.752,3.01,-116.35],.094,oak,.118);
  timber(frame,[-58.159,2.696,-116.35],[-58.521,3.011,-116.35],.068,tawny,.055);
  brasswork.tube([[-58.66,2.971,-116.35,.014],[-58.66,2.801,-116.35,.015],
    [-58.653,2.74,-116.346,.017],[-58.703,2.741,-116.342,.015],[-58.712,2.8,-116.35,.005]],brass,6);
  frame.prism(-58.159,3.111,-116.35,.147,.016,.271,tawny,7);
  c.nav.trunk(-58.159,-116.35,.131,2.62,1.05);
  c.nav.trunk(cx+.585,cz-.249,.125,2.13,1.07);
  c.nav.block(cx+.585,-114.823,.25,2.47,1.08,cy-.54);
  const gear=mountJoint(c,paddle,'gold','Rack of the sluice',cx,cy,cz-.147,52,false);
  gear.rotation.x=PI/2;gear.updateMatrix();
  const grip=mountJoint(c,lever,'gold','A handle of box and brass',cx,cy,cz,63,true);
  const winch=-58.474,race=-113.777;
  for(let i=0;i<7;i++)gate.box(0,i*.136-.32,0,.153,.132,1.083,i%2?tawny:oak,.96,.027);
  for(const q of [-1,1]){
    gate.box(.085,.035,q*.413,.062,.927,.088,lead,.93,.012);
    gate.box(.114,.39,q*.413,.019,.026,.033,brass);
    brasswork.box(winch,3.481,race+q*.599,.304,1.883,.226,tawny,.91,.024);
    brasswork.box(winch,4.367,race+q*.599,.314,.091,.252,brass,.9,.021);
  }
  brasswork.box(winch,4.56,race,.371,.184,1.717,peat,.95,.033);
  brasswork.rod([winch,3.188,race],[winch,4.869,race],.067,lead,7);
  brasswork.prism(winch,4.861,race,.112,.025,.194,brass,8);
  timber(frame,[cx+.585,cy-.197,cz-.274],[winch+.268,2.43,race],.131,oak,.158);
  for(const q of [.424,.528,.679,.728,1.417,1.508])halo(brasswork,cx+.585,cy,cz+q,.078,.023,brass,'z',9);
  const shutter=mountJoint(c,gate,'milltimber','Shutter of the headrace',winch,3.044,race,84,true);
  lampPost(frame,brasswork,c.mill.sluice);
  c.studio.mount(brasswork,'millwork','Miller’s brass and the lamp hook',68,true);
  c.flows.push((dt,t,age,lit)=>{
    const k=age<0&&lit?1:smooth(.56,1.74,age);
    grip.rotation.z=PI*k;grip.updateMatrix();
    gear.rotation.y=PI*k;gear.updateMatrix();
    shutter.position.y=3.044+.873*smooth(.37,1,k);
    shutter.updateMatrix();
  });
}

// A falling headrace feeds the upstream side of the wheel. The run
// between the sliding gate and the paddles fills progressively.
function headrace(c,f) {
  const race=-113.777;
  const y=x=>3.14-.049*(x+66);
  const lip=-112.766,A=X-2.691*Math.sin(wheelYaw);
  for(const s of [-1,1]){
    const z=race+.567*s;
    timber(f,[-67,y(-67)+.157,z],[A-s*.65,y(-56)+.157,z],.144,oak,.493);
    timber(f,[-67,y(-67)+.413,z],[A-s*.65,y(-56)+.413,z],.075,tawny,.123);
    const x=A+.56*s;
    timber(f,[x,y(A)+.17,race-s*.618],[x,2.639,lip],.107,oak,.516);
    timber(f,[x,y(A)+.408,race-s*.618],[x,2.91,lip],.103,tawny,.131);
  }
  for(let j=0;j<5;j++){
    const z=race+(j-2)*.212;
    timber(f,[-67,y(-67)-.058,z],[A-.467,y(A-.467)-.058,z],.123,tawny,.208);
    const x=A+(j-2)*.211;
    timber(f,[x,y(A)-.066,race-.611],[x,2.468,lip],.203,tawny,.143);
  }
  const stones=new Carving();
  for(const x of [-65.06,-62.45,-60.48,-58.43,A]) {
    const h=y(x)-.217;
    timber(f,[x,h,race-.859],[x,h,race+.872],.165,oak,.241);
    for(const s of [-1,1]){
      const z=race+.504*s;
      stones.box(x,.536,z,.53,1.643,.497,stone,.97,.088);
      timber(f,[x,.34,z],[x,h+.054,z],.164,peat,.164);
      timber(f,[x,h-.78,z],[x+s*.826,h+.064,z],.125,oak,.125);
      f.prism(x,h-.421,z,.129,.129,.097,lead,7);
    }
  }
  for(let i=0;i<6;i++)stones.box(-66.414+.144*i,1.175+i*.408,race,3.875-.756*i,.791,4.241-.452*i,stone,.91,.24,.061*i);
  c.nav.block(-61.643,-113.703,10.588,.659,3.15,.416);
  for(let i=0;i<6;i++) {
    const u=.73+.271*i;
    for(let j=0;j<9;j++) {
      const x=-62.014+.737*j;
      stones.box(x,u,-112.891,.728,.256,.829,i%2?0x766350:0x958057,.93,.038);
    }
  }
  c.nav.block(-59.408,-112.879,6.138,1.126,1.98,.517);
  grist(f,stones);
  raceTools(f,stones,race,y,A);
  c.studio.mount(stones,'millwork','Piers of the headrace',89,true);
  const source=new Carving(),through=new Carving();
  const tint=0x7da393;
  source.surface(tint,5,16,(u,v)=>{
    const x=mix(-66.54,-58.474,v);
    return [x,y(x)+.32+.019*Math.sin(u*12+11*v),race+u-.5,.76+.2* Math.sin(u*PI),u,-v*3.6];
  });
  c.studio.mount(source,'falls','Above the sluice',67,false);
  const slots=11,steps=54;
  const rnd=random(604381);
  through.surface(tint,slots,steps,(u,v,i,j)=>{
    const s=u-.5,jitter=.015*Math.sin(i*4.8+j*.42);
    const lum=rnd(.76,1.48);
    let p;
    if(v<=.39){
      const x=mix(-58.474,A,v/.39);
      p=[x,y(x)+.294+jitter,race+s];
    }else if(v<.79){
      const q=(v-.39)/.4;
      p=[A-s,2.96-.268*q+jitter,mix(race+s,lip,q)];
    }else{
      const q=(v-.79)/.21;
      p=[A-s*(1.025+.179*q)+.036*Math.sin(21*q+i),2.694-q*q*2.372+jitter,lip+1.619*q+.092*Math.sin(i+q*.93)];
    }
    return [...p,lum,u,-v*3.31,glaze(0x517f76,0xc9d3a7,rnd(.29,.72))];
  });
  const run=c.studio.mount(through,'falls','The water finds the wheel',81,false);
  const mist=new Carving(),drops=[];
  for(let j=0;j<127;j++) {
    const up=j<52;
    const x=(up?A:X-.473)+rnd(-.611,.611),z=Z+(up?-2.54:rnd(.955,1.42));
    const py=up?1.726:waterLevel;
    const d=rnd(.008,.043),i=mist.count;
    mist.triangle([x-d,py,z],[x+d,py,z],[x,py+d*4,z+.039],0xbfd7b5,rnd(.59,1.81));
    drops.push({x,py,z,d,i:i*3,p:rnd(),a:rnd(-.459,.471),b:up?rnd(-.56,.341):rnd(-.15,.92),
      h:up?rnd(.148,.92):rnd(.044,.578),speed:rnd(1.078,2.17)});
  }
  const spray=c.studio.mount(mist,'foam','Thrown spray',55,false);
  spray.frustumCulled=false;
  const position=spray.geometry.attributes.position;
  const base=position.array.slice();
  const froth=new Carving();
  for(let i=0;i<37;i++) {
    const x=X+rnd(-.77,.688),z=Z+rnd(1.192,2.82);
    const w=rnd(.087,.72);
    const edge=(j,k)=>[x+j*w/7,waterLevel+.012+i*.0004,z+(.197+.028*k)*Math.sin(PI*j/7),.49+.71*Math.sin(PI*j/7)];
    froth.triangle(edge(0,0),edge(1,0),edge(1,1),0xb8c696);
    for(let j=1;j<6;j++)froth.quad(edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),0xb8c696);
    froth.triangle(edge(6,0),edge(7,0),edge(6,1),0xb8c696);
  }
  const wake=c.studio.mount(froth,'foam','White crests below the buckets',63,false);
  c.flows.push((dt,t,age,lit)=>{
    const fill=lit?1:Math.max(0,Math.min(1,(age-1.13)/1.28));
    const height=lit?1:smooth(2.41,3.84,age);
    run.geometry.setDrawRange(0,Math.round(fill*steps)*slots*6);
    wake.visible=wake.visible&&height>0;
    spray.visible=spray.visible&&height>0;
    if(!spray.visible)return;
    wake.position.z=.171*Math.sin(t*4.158);
    wake.updateMatrix();
    for(const d of drops) {
      const u=(t*d.speed+d.p)%1;
      const h=d.h*u*(1-u)*4*height;
      for(let k=d.i;k<d.i+9;k+=3){
        position.array[k]=base[k]+u*d.a;
        position.array[k+1]=base[k+1]+h;
        position.array[k+2]=base[k+2]+u*d.b;
      }
    }
    position.needsUpdate=true;
  });
}
export function makeMillwright(c) {
  const frame=new Carving();
  capstan(c,frame);
  headrace(c,frame);
  wheel(c);
  c.studio.mount(frame,'milltimber','Oak sluice on staddle stones',97,true);
}
