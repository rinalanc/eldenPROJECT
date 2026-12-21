import {stainedGlass} from '../ink/lancets.js';
import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {PI,TAU,mix,smooth,random,hash} from './land.js';
import {arch,archPoint,taper,finial,pendant} from './masonry.js';
import {trail,blade} from './grove.js';
import {rock} from './undergrowth.js';

const chalk=0xd5bc93, limestone=0xb09575, ash=0x937e6b, bronze=0xab6935, brass=0xe9aa57;
const leaf=0xffcf70,lead=0x3f4148,oak=0x613e2b,iron=0x443d37, verdigris=0x517763;
const signs=[-1,1];
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const radial=(u,y,d,r,a)=>[u+r*Math.sin(a),y,d+r*Math.cos(a)];
const face=(u,y,d,r,a)=>[u+r*Math.sin(a),y+r*Math.cos(a),d];
function hoop(out,u,y,d,r,w,color,n=32) {
  out.tube(series(n,t=>[...face(u,y,d,r,t*TAU),w]),color,5);
}
function ring(out,u,y,d,r,w,color,n=48) {
  out.tube(series(n,t=>[...radial(u,y,d,r,t*TAU),w]),color,5);
}
function stud(out,u,y,d,r,color,facets=6) {
  out.surface(color,facets,2,(t,v,i,j)=>[...face(u,y,d+r*.45*j,r*[1,.798,.042][j],t*TAU),[.43,.87,1.52][j]]);
}
function halo(out,u,y,d,w,h,c,b) {
  out.surface(c,17,4,(a,f,i,j)=>[u+Math.sin(TAU*a)*w*f,y+h*Math.cos(TAU*a)*f,d,b*[1,.54,.228,.062,0][j]]);
}
function rosette(stone,gold,inlay,x,y,z,r) {
  const rnd=random(2504),p=(a,w,h=0)=>radial(x,y+h,z,w*r,a);
  stone.prism(x,y-.21,z,r,r,.188,0x665442,60,.94);
  for(const [i0,i1,n] of [[.098,.512,20],[.516,.819,30],[.824,.922,40],[.927,.993,48]]){
    for(let k=0;k<n;k++){
      const a=TAU*(k+.014)/n,b=TAU*(k+.986)/n,m=(a+b)*.5;
      const edge=h=>[p(a,i0,h),p(a,i1,h),p(m,i1,h),p(b,i1,h),p(b,i0,h)];
      const tone=i0>.92?0xb3a078:k%2===0?0x867762:0x988669;
      stone.wall(edge(-.094),edge(rnd(-.012,.006)),tone,rnd(.758,1.014));
      if(i0>.82&&i0<.9){
        const top=p(m,.916,.012),bot=p(m,.829,.012);
        inlay.triangle(top,p(a,.871,.012),bot,0x51311d);
        inlay.triangle(top,bot,p(b,.871,.012),0xcf8645);
      }
    }
  }
  for(const q of [.101,.512,.82,.921]){
    ring(gold,x,y+.014,z,r*q,.018,q>.6?brass:bronze,48);
  }
  for(let j=0;j<20;j++) {
    const a=j*TAU/20;
    const ray=(v,h)=>p(a+v,h,.013);
    const tip=j%2?.721:.799;
    inlay.triangle(ray(0,tip),ray(-.121,.6),ray(0,.527),0x3c3832);
    inlay.triangle(ray(0,tip),ray(0,.527),ray(.121,.6),0xdba250);
    gold.rod(ray(-.115,.591),ray(0,tip),.014,brass,4);
    gold.rod(ray(.115,.591),ray(0,tip),.014,brass,4);
  }
  // Four leaded wings laid into the stone mark both places of rest.
  for(const s of signs) {
    const pt=(du,dv,h=.023)=>[x+du*s*r,y+h,z+dv*r];
    const wings=[[[0,-.126],[.184,-.298],[.376,-.284],[.456,-.172],[.371,-.027],[.271,.008],[.056,.04]],
      [[.04,.034],[.218,.022],[.36,.149],[.255,.233],[.239,.377],[.112,.266],[.03,.154]]];
    for(const [j,path] of wings.entries()) {
      const heart=j?[.154,.138]:[.213,-.138];
      for(let k=0;k<path.length;k++){
        const a=path[k],b=path[(k+1)%path.length];
        inlay.triangle(pt(...a),pt(...b),pt(...heart),k%3===0?0xa54a29:j?verdigris:0x826530);
        gold.rod(pt(...a),pt(...b),.021,brass,4);
        gold.rod(pt(...a),pt(...heart),.011,bronze,3);
      }
      ring(gold,x+heart[0]*s*r,y+.032,z+heart[1]*r,r*(j?.039:.081),.023,leaf,16);
    }
    gold.tube([[...pt(0,-.17),.022],[...pt(.079,-.302),.018],[...pt(.126,-.362),.009]],brass,5);
  }
  gold.rod([x,y+.015,z-.17*r],[x,y+.018,z+.32*r],.108,brass,7,.027);
}

// A little cedar door in the chart maker's west wall faces the roost.
// Its sundial echoes the central boss of the astronomical gates.
function chartHouse(flags,gilding,green,wax,rnd) {
  const frame=new Carving(),gold=new Carving(),ivy=new Carving(),glimmer=new Carving();
  const r=.861,spring=2.013,rise=1.089,circle=(r*r+rise*rise)/(2*r);
  const lintel=u=>spring+Math.sqrt(Math.max(0,circle**2-(circle-r+Math.abs(u))**2));
  for(let j=0;j<12;j++) {
    const x=mix(-r,r,j/12)+.003,y=mix(-r,r,(j+1)/12)-.003;
    const slab=d=>[[x,0,d],[y,0,d],[y,lintel(y),d],[x,lintel(x),d]];
    frame.wall(slab(-.114),slab(.079),glaze(0x66251d,0x85442f,rnd()),rnd(.6,1));
    for(const h of [.38,1.791])stud(gold,(x+y)/2,h,.125,.029,brass);
  }
  for(const h of [.38,1.791]){
    frame.box(0,h,.094,1.72,.094,.039,iron,.96,.014);
    gold.rod([-.807,h,.122],[.814,h,.122],.009,brass,4);
  }
  arch(frame,{r,spring,rise,b:.242,depth:.413,color:ash,sections:9});
  pointed(gold,0,spring,.237,r+.062,rise+.069,.019,brass);
  pointed(frame,0,spring,.233,r+.236,rise+.272,.04,chalk);
  frame.box(0,.023,.121,2.217,.083,.43,limestone,1,.022);
  frame.box(0,3.246,.207,5.02,.18,.379,oak,1,.051);
  for(const side of signs){
    const x=1.267*side;
    frame.box(x,2.677,.264,.098,5.236,.187,oak,.89,.026);
    frame.rod([x,4.763,.302],[x*1.92,5.47,.318],.091,oak,5);
    frame.rod([x,3.258,.326],[x*1.86,4.457,.306],.065,oak,5);
    for(let j=0;j<3;j++)gold.rod([side*(.91+j*.078),.078,.203],
      [side*(.91+j*.078),1.946,.212],.014,j%2?bronze:brass,4);
    const h=2.569;
    frame.rod([x,h+.347,.242],[x,h+.307,.679],.037,iron,5);
    gold.rod([x,h+.307,.67],[x,h+.196,.67],.012,brass);
    gold.turn(x,.667,[[h-.379,.013],[h-.29,.104],[h-.225,.152],[h-.196,.09],
      [h+.078,.109],[h+.106,.164],[h+.192,.052],[h+.238,.016]],bronze,6);
    glimmer.turn(x,.667,[[h-.213,.124,.731],[h-.062,.121,1.23],[h+.115,.141,1]],0xffbe62,6);
    for(let k=0;k<6;k++) {
      const a=k*TAU/6;
      gold.rod(radial(x,h-.206,.667,.139,a),radial(x,h+.116,.667,.147,a),.013,iron,4);
    }
    for(let j=0;j<8;j++){
      const u=side*rnd(1.314,2.29);
      trail(ivy,u,rnd(4.719,5.736),.43,rnd(1.16,3.316),rnd,0x778742,.847);
      trail(ivy,u,rnd(3.093,3.505),.298,rnd(.518,1.67),rnd,0x828349,.92);
    }
    for(let i=0;i<8;i++){
      const u=rnd(1.31,2.269)*side;
      for(let j=0;j<7;j++)blade(ivy,[u,.014,.208],i+j,rnd(.32,.794),rnd(.347,.71),.073,0x85914d,rnd(.692,1.291));
    }
  }
  hoop(gold,0,1.011,.212,.133,.027,brass);
  stud(gold,0,1.163,.101,.117,bronze,8);
  stud(glimmer,0,1.174,.196,.041,leaf,7);
  const y=4.297;
  const point=(a,w,d)=>face(0,y,d,w,a);
  frame.face(series(32,t=>point(t*TAU,.804,.379)),0x253937);
  for(const w of [.109,.431,.692,.779]){
    hoop(gold,0,y,.399,w,.021,brass);
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    const tip=point(a,i%3?.29:.631,.438);
    const center=point(a,.06,.462);
    gold.triangle(tip,point(a-.23,.148,.418),center,brass);
    gold.triangle(tip,center,point(a+.23,.148,.418),bronze);
    stud(gold,...point(a,.563,.42),.019,brass);
    if(i%3===0)stud(glimmer,...point(a,.734,.408),.034,leaf);
  }
  for(let j=0;j<22;j++){
    const u=rnd(-5.131,2.031),h=rnd(5.46,5.86);
    if(Math.abs(u)>.671)trail(ivy,u,h,.343,rnd(.948,1.911),rnd,0x84954e,.791);
  }
  const locate=(out,q)=>out.append(q,42.682,10.427,-250.987,-PI*.5);
  locate(flags,frame);locate(gilding,gold);locate(green,ivy);locate(wax,glimmer);
}

export function makeRoost({studio,land,nav}) {
  const {x,y,z}=land.sites.roost;
  const flags=new Carving(),gilding=new Carving(),green=new Carving(),wax=new Carving();
  rosette(flags,gilding,gilding,x,y,z,3.896);
  const rnd=random(3717);
  const road=[[23.35,-244.21],[24.104,-248.42],[26.03,-250.751],[27.341,-252.18],
    [27.517,-254.806],[29.726,-255.86],[33.202,-255.628]];
  for(let j=1;j<road.length;j++) {
    const [a,b]=road[j-1],[c,d]=road[j];
    const count=Math.ceil(Math.hypot(a-c,b-d)/.61);
    const theta=Math.atan2(c-a,d-b);
    for(let i=0;i<count;i++){
      const f=(i+.51)/count;
      for(let k=-1;k<=1;k++) {
        const w=.54*k;
        if(k&&rnd()<.17)continue;
        const px=mix(a,c,f)+Math.cos(theta)*w,pz=mix(b,d,f)-Math.sin(theta)*w;
        flags.box(px,10.412,pz,.51,rnd(.082,.119),rnd(.451,.575),0xaa967c,rnd(.65,1.09),.073,theta+rnd(-.08,.08));
        if(!k&&i%3===0)gilding.prism(px,10.462,pz,.061,.039,.017,brass,6);
      }
    }
  }
  for(let i=0;i<96;i++){
    const a=rnd(0,TAU),r=rnd(3.97,5.04);
    if(Math.sin(a)<-.825||Math.sin(a)<-.011&&Math.cos(a)>.65)continue;
    const [px,h,pz]=radial(x,10.426,z,r,a);
    for(let j=0;j<7;j++)blade(green,[px,h,pz],a+j*2.42,rnd(.14,.39),rnd(.147,.423),.052,j%2?0x687755:0x758446,rnd(.68,1.38));
    if(i%3===0) wax.turn(px,pz,[[h+.135,.005],[h+.284,.055],[h+.339,.023]],i%2?0xf4b143:0xac352a,6);
  }
  chartHouse(flags,gilding,green,wax,rnd);
  nav.block(42.588,-250.987,.526,3.231,6.88,10.22);
  studio.mount(flags,'stonework','Way to the moth court',52,true);
  studio.mount(gilding,'gold','The glasswing on the flags',49,false);
  studio.mount(green,'leaf','Orchids of the aery',38,false);
  studio.mount(wax,'lantern','Candleflowers',38,false);
}

function hangingRock(pieces) {
  const {crag,stone,green,moss}=pieces;
  const rnd=random(31146);
  const main=[[.031,-21.216,-1.6],[.174,-18.941,-1.42],[.316,-16.951,-.98],
    [.416,-13.765,-.92],[.523,-12.87,-.86],[.716,-8.88,-.31],[.855,-7.177,-.2],
    [.936,-4.518,0],[1,-1.274,0],[1.02,-.731,0],[.842,-.221,0],[.501,-.143,0],[0,-.155,0]];
  // On the windward face the stone splits along stepped basalt columns.
  // A smaller shoulder holds the landing, above the last gap in the rock.
  function crags(x,d,rx,rz,H,level,seed){
    const n=88;
    crag.surface(0x554e47,n,main.length-1,(t,v,k,row)=>{
      const [r,h,deform]=main[row],a=t*TAU;
      const seam=hash(k%n,seed),chip=hash(k%n,row,seed),chip2=hash(k%n,row+1,seed);
      const rag=1+.061*Math.sin(3*a+.11*row)+.042*Math.cos(11*a)+.068*(seam-.42)+.052*(chip-.52);
      const value=(.285+.578*seam+.36*chip2)*(.59+.446*v);
      const color=row>=9?glaze(0x42553d,0x8f7c50,chip2):glaze(0x3b3d40,0x8a7360,v*(.51+.34*seam));
      const pz=d+rz*Math.cos(a)*r*rag;
      const py=Math.min(level+H*(h+(chip-.5)*(row<8?1.126:.217)),-.119-.487*smooth(5.91,9.526,pz));
      return [x+rx*Math.sin(a)*r*rag+deform,py,pz,
        value,t*32,v*9,color];
    });
    for(let j=0;j<42;j++){
      const a=TAU*j/42+.062,ux=Math.sin(a),uz=Math.cos(a);
      const px=x+rx*.914*ux,pz=d+rz*.899*uz,w=rnd(.466,1.674),depth=rnd(5.01,16.81)*H;
      const dx=-ux*rx*.363*rnd(.5,1.39),dz=-uz*rz*.387*rnd(.5,1.32);
      const top=level-rnd(.54,1.024);
      crag.turn(px,pz,[[top-depth,.052,.39,dx,dz],[top-.798*depth,.525*w,.78,dx*.702,dz*.702],
        [top-.476*depth,w,.613,dx*.52,dz*.52],[top-.2*depth,1.23*w,.847],
        [top-.0771*depth,w,.951],[top,.677*w,1.08],[top+.154,0,1.22]],
        glaze(0x414445,0x856c51,rnd()),6,rnd(0,TAU));
      if(j%3===0) {
        const tines=rnd(3.5,9.123)*H;
        const root=series(11,t=>[px+1.18*w*ux+.217*Math.sin(12*t+j)+t*.63,
          top-t*tines,pz+1.18*w*uz+.192*Math.cos(9*t+j),(.142-.123*t)*w]);
        crag.tube(root,0x51432e,5);
        for(const p of [0,2,3])trail(green,...root[p].slice(0,3),rnd(.431,2.12),rnd,0x828f43,.81);
      }
    }
    for(let j=0;j<54;j++){
      const a=j*2.39,ux=Math.sin(a),uz=Math.cos(a),r=rnd(.874,1.009);
      const px=x+rx*ux*r,pz=d+rz*uz*r;
      if(Math.abs(px)<6.62&&pz>3.84)continue;
      const h=rnd(.156,.527);
      rock(moss,rnd,px,level-.526,pz,rnd(.411,1.29),h,rnd(.517,1.01),0x717345,7,true);
    }
  }
  crags(0,-2.47,12.621,14.299,1,0,449);
  crags(.064,12.743,7.549,8.358,.557,-.44,127);
  stone.prism(0,-1.174,13.625,7.54,7.136,.544,ash,38);
  stone.prism(0,-.726,13.625,7.236,7.239,.134,chalk,38);
}

function forecourt(pieces) {
  const {stone,wall,metal,outline,green,light}=pieces,rnd=random(3288);
  rosette(stone,metal,outline,0,-.412,13.625,7.016);
  for(let j=0;j<3;j++) {
    const w=17.686-.376*j,d=20.26-j*.334;
    wall.box(0,-.695+.198*j,-3.61,w,.212,d,limestone,.86+j*.064,.121);
  }
  // Broad flagstones cross the projecting stair, dropping less than a
  // hand's breadth per step. Every piece meets the walking surface.
  for(let j=0;j<13;j++){
    const d=6.137+j*.396,y=-.41*smooth(6.33,9.64,d),w=6.953-j*.048;
    stone.box(0,y-.163,d,w,.281,.439,j%2?limestone:chalk,.761,.062);
    for(let k=-3;k<=3;k++) {
      stone.box(k*w/7,y-.028,d,w/7-.019,.065,.373,ash,rnd(.797,1.256),.023);
      if(k!==0&&Math.abs(k)!==3)continue;
      outline.rod([k*w/7,y+.008,d-.183],[k*w/7,y+.008,d+.183],.014,brass,4);
    }
  }
  for(let j=0;j<23;j++){
    const d=-12.73+j*.819;
    const n=d>1.25?17:9;
    for(let i=0;i<n;i++){
      const u=(i-n/2+.5)*.932;
      stone.box(u,-.102,d,.914,.212,.808,i%2===j%2?0x96856c:0xb79f7c,
        rnd(.631,.961),.066,rnd(-.012,.012));
    }
    for(const s of signs) {
      for(const u of [2.18,2.36])metal.rod([s*u,.018,d-.4],[s*u,.018,d+.4],.024,bronze,5);
      const a=series(9,t=>[s*(1.147+.714*Math.sin(PI*t)),.019,d-.386+.772*t,.021]);
      outline.tube(a,brass,4);
    }
  }
  for(const s of signs) {
    // Slender shade plants and pools of wax on the broken side parapets.
    for(let j=0;j<15;j++) {
      const u=s*(8.091+rnd(-.123,.487)),d=-12.641+j*1.28;
      const h=rnd(.62,1.368);
      stone.box(u,h*.5-.072,d,.789,h,1.248,ash,rnd(.785,1.054),.033);
      stone.box(u,h-.093,d,.882,.17,1.267,limestone,.958,.047);
      if(j%3===0) {
        stone.prism(u,h-.057,d,.294,.224,.576,limestone,7);
        finial(metal,u,h+.514,d,.753,brass);
      }
      for(let k=0;k<2;k++) {
        const tx=u+rnd(-.28,.26),tz=d+rnd(-.472,.472);
        trail(green,tx+.38*s,h-.012,tz,rnd(.729,2.682),rnd,0x879044,.852);
        if(j%2===0){
          const y=h+.036,v=rnd(.113,.369);
          stone.prism(tx,y,tz,.041,.038,v,0xfbd696,7);
          light.turn(tx,tz,[[y+v,.018],[y+v+.051,.032],[y+v+.159,.003,1,.011]],0xffdd7a,5);
        }
      }
    }
  }
}


function pointed(out,u,y,d,r,rise,w,color,n=12) {
  for(const s of signs)out.tube(series(n,t=>{
    const [x,q]=archPoint(r,rise,t);
    return [u+s*x,y+q,d,w];
  }),color,6);
}
function towerlet(p,u,d,h,w,s=1) {
  const {wall,stone,metal,roof}=p;
  wall.box(u,h*.494,d,w,h*1.012,w*1.111,limestone,.924,.062);
  for(const f of [.061,.284,.758,.924]){
    stone.box(u,h*f,d,w*1.17,.119,w*1.261,chalk,1.093,.054);
  }
  for(const sign of signs) {
    stone.prism(u+w*.39*sign,-.21,d+w*.411,w*.108,w*.088,h+.346,chalk,7);
    finial(stone,u+w*.391*sign,h+.092,d+w*.411,w*.928);
  }
  stone.box(u,h,d,w*1.23,.236,w*1.273,ash,1,.079);
  stone.prism(u,h+.11,d,w*.541,w*.498,w*.582,chalk,8);
  taper(roof,u,h+.62*w,d,w*.626,w*2.831*s,lead,8);
  finial(metal,u,h+w*(.57+2.73*s),d,w*.819,brass);
}
function gable(p,u,y,d,w,h,depth,slate=false) {
  const {wall,stone,roof,metal}=p;
  const triangle=z=>[[u-w*.5,y,z],[u+w*.5,y,z],[u,y+h,z]];
  (slate?roof:wall).wall(triangle(d-depth),triangle(d),slate?lead:limestone);
  for(const s of signs){
    const base=[u+s*w*.531,y-.046,d+.095],tip=[u,y+h*1.056,d+.095];
    stone.rod(base,tip,.163,chalk,6,.148);
    metal.rod([base[0],y-.229,d+.097],[u,y+h-.223,d+.097],.039,brass,5);
    for(let j=1;j<8;j++) {
      const t=j/8;
      const x=mix(base[0],tip[0],t),py=mix(base[1],tip[1],t);
      stone.rod([x,py,d+.074],[x+s*.147,py+.307,d+.082],.098,limestone,5,.043);
    }
  }
}
function doorRose(p) {
  const {stone,metal,outline,glass,light,glow}=p;
  const center=12.801,d=.895;
  const v=(a,r,z)=>face(0,center,d+z,r,a);
  stone.face(series(48,t=>v(t*TAU,1.659,-.112)),0x241e1d);
  for(const [r,w,c,m] of [[1.69,.138,limestone,stone],[1.473,.05,brass,metal],[1.345,.091,ash,stone],
    [1.25,.027,leaf,outline],[.379,.036,brass,metal],[.301,.011,leaf,outline]])hoop(m,0,center,d,r,w,c,48);
  const count=12;
  for(let j=0;j<count;j++) {
    const a=j*TAU/count;
    const q=t=>.223*Math.pow(Math.sin(PI*t),.69);
    glass.surface(0xffffff,5,10,(f,t)=>{
      const r=.37+.871*t,w=(2*f-1)*q(t);
      return [...v(a+w,r,-.051),1.32,((j%4)+.181+.622*f)*.25,.23+.533*t];
    });
    for(const s of signs){
      stone.tube(series(10,t=>[...v(a+q(t)*s,.374+.873*t,.014),.032]),chalk,5);
    }
    const [x,y,z]=v(a,1.545,.094);
    stud(metal,x,y,z,.086,leaf);
  }
  light.face(series(19,t=>v(t*TAU,.286,-.033)),0xffbb5d);
  stud(metal,0,center,d,.139,brass);
  halo(glow,0,center,d+.075,2.371,2.37,0xfc6133,.106);
}

// A full-height illuminated pane on either side of the reveal. Its UVs
// follow the original rectangular light, clipped at the pointed arch.
function windowBay(p,u,y,d,w,h,panel) {
  const {stone,metal,glass,spill,light}=p;
  const side=Math.sign(u),r=w*.5,b=w*1.011,offset=(b*b+r*r)/(2*r)-r;
  const top=t=>h-b+Math.sqrt(Math.max(0,(offset+r)**2-(offset+Math.abs(t-.5)*w)**2));
  for(const sign of signs) {
    const sx=u+side*sign*.393;
    const pane=(t,q,f=0)=>[sx+side*sign*f,y+q,d+(t-.5)*w*side*sign];
    glass.surface(0xffffff,20,1,(t,v)=>{
      const hh=v*top(t);
      return [...pane(t,hh,.021),sign>0?1.76:1.27,(panel+.015+t*.97)*.25,.009+.982*hh/h];
    });
    for(const m of signs) {
      const outline=[[...pane(.5+.5*m,0,.07),.087]];
      for(let j=0;j<=11;j++){
        const [x,q]=archPoint(r,b,j/11);
        outline.push([...pane(.5+m*x/w,h-b+q,.07),.087]);
      }
      stone.tube(outline,chalk,7,.991);
    }
    for(let i=1;i<=5;i++) {
      const q=(h-b+.513)*i/5;
      metal.rod(pane(.03,q,.051),pane(.97,q,.051),.021,iron,4);
    }
    stone.box(sx,y-.062,d,.331,.17,w+.462,limestone,1,.058);
    const cy=y+h-b+.537;
    for(let i=0;i<3;i++){
      const a=TAU*i/3,q=series(12,t=>{
        const k=t*TAU;
        return [sx+side*sign*.087,cy+.205*(Math.cos(a)+Math.cos(k)),d+.205*(Math.sin(a)+Math.sin(k)),.025];
      });
      metal.tube(q,brass,5);
    }
  }
  // Reflected colour is attenuated near the edge to keep the texture
  // clipped to a pool of light, even from an oblique approach.
  spill.surface(0xffffff,12,19,(t,v)=>{
    const h=v*top(t);
    const fade=smooth(.014,.13,t)*smooth(.982,.86,t)*smooth(.021,.13,v)*smooth(.97,.824,v);
    return [side*(4.25-.678*h),.059,d+.148*h+w*(t-.5),fade*.58,(panel+.024+t*.952)*.25,.019+.96*h/7.67];
  });
}

function* nave(p) {
  const {wall,stone,metal,outline,roof,cloth,green,light}=p,rnd=random(221);
  for(const [d,sign] of [[0,1],[-11.927,-1]]) {
    arch(wall,{z:d,y:-.11,r:3.473,spring:6.172,rise:4.651,b:.867,depth:1.421,
      sections:17,layers:3,capTop:11.938,capWidth:11.512,color:limestone});
    gable(p,0,11.817,d+.712,11.56,5.016,1.433);
    for(const [r,b,w,c] of [[3.551,4.747,.097,chalk],[3.716,4.913,.054,brass],
      [3.869,5.058,.079,limestone],[4.134,5.33,.112,chalk],[4.327,5.559,.058,brass]]){
      pointed(c===brass?metal:stone,0,6.059,d+sign*.753,r,b,w,c,19);
      for(const s of signs)(c===brass?metal:stone).rod([r*s,0,d+sign*.75],[r*s,6.067,d+sign*.75],w,c,7);
    }
    for(const s of signs) {
      const u=4.773*s;
      towerlet(p,u,d+sign*.693,13.348,.827,1.146);
      stone.box(s*4.118,.392,d+sign*.527,1.416,.745,1.163,ash,1,.082);
      stone.box(s*4.118,.813,d+sign*.591,1.562,.145,1.18,chalk,1,.069);
      for(let j=0;j<15;j++){
        const [x,h]=archPoint(4.001,5.224,(j+.5)/15);
        stud(metal,x*s,h+6.059,d+.819,.105,j%2===0?leaf:bronze,6);
      }
      for(let j=0;j<7;j++) {
        const t=.631+j*.591;
        trail(green,rnd(3.746,4.92)*s,rnd(9.617,13.978),d+.939,t,rnd,0x767e43,rnd(.7,1.193));
      }
    }
  }
  yield;
  for(const s of signs){
    const u=s*5.24;
    wall.box(u,5.162,-5.96,.769,10.58,12.084,limestone,.786);
    for(const [y,w,h] of [[.421,1.221,.842],[1.116,1.13,.271],[9.475,1.135,.183],[9.904,1.461,.417]]){
      stone.box(u,y,-5.96,w,h,12.043,ash,.96,.041);
    }
    for(let j=0;j<4;j++) {
      const d=-1.65-j*2.856;
      windowBay(p,u,1.623,d,1.81,7.431,(s===1?3-j:j));
    }
    yield;
    for(let j=0;j<=4;j++) {
      const d=-.121-j*2.95;
      towerlet(p,s*5.92,d,9.43,.693,j%2?1.045:1.237);
      for(let k=-1;k<=1;k++) {
        const pu=s*(4.654-.116*(k===0)),pz=d+k*.209;
        stone.turn(pu,pz,[[-.01,.242,.57],[.35,.254],[.487,.218],[.53,.143],
          [6.42,.128],[6.513,.226],[6.663,.291],[6.88,.247]],chalk,8);
        const inward=series(12,t=>{
          const a=t*PI*.5;
          return [pu*Math.cos(a),6.738+5.604*Math.sin(a),pz+1.104*k*(1-Math.cos(a)),.116];
        });
        stone.tube(inward,ash,6,1.112);
        if(!k)metal.tube(inward.map(([u,h,q])=>[u*.981,h-.105,q,.034]),brass,4);
      }
      if(j>0&&j<4) {
        const px=4.058*s;
        metal.rod([px,6.72,d],[px,3.521,d],.019,bronze,5);
        metal.turn(px,d,[[3.409,.097],[3.59,.241],[3.671,.291],[3.747,.133]],brass,7);
        light.turn(px,d,[[3.704,.217,.68],[3.983,.147,1.14],[4.399,.024,.661]],0xffb037,7);
      }
    }
    yield;
    for(let j=0;j<18;j++) {
      const x=6.127*s,y=10.327,d=-.018-j*.659;
      stone.box(x,y,d,.584,.261,.264,chalk,.969,.069);
    }
    // Broken slate courses overlap at the ridge, with a rolled edge
    // on every third course to catch the light from the windows.
    const at=(t,d,raise=0)=>[s*(6.286-.146*t)*t,16.818-6.403*t+raise,d];
    for(let j=0;j<13;j++) {
      const t=j/13,k=(j+1)/13;
      roof.quad(at(t,1.104),at(t,-13.047),at(k,-13.047),at(k,1.104),
        glaze(0x31383a,0x5e4946,rnd()),rnd(.713,1.32));
      if(j%3===0)metal.rod(at(k,1.104,.021),at(k,-13.047,.021),.043,0x85704f,5);
      for(let i=0;i<13;i++){
        const d=.976-(i+.45*(j%2))*1.075;
        roof.rod(at(t,d,.012),at(k,d,.021),.017,0x252b2a,4);
      }
    }
    for(const d of [-.08,-3.026,-5.98,-8.91,-11.878]) {
      metal.rod(at(0,d,.058),at(1,d,.063),.066,0x9d7949,5);
      stone.rod(at(0,d,-.36),at(1,d,-.36),.157,ash,6);
    }
  }
  stone.rod([0,16.992,1.116],[0,16.992,-13.18],.202,limestone,7);
  metal.rod([0,17.174,1.116],[0,17.174,-13.18],.058,brass,6);
  for(let j=0;j<8;j++)finial(metal,0,17.209,-.5-j*1.672,.655,brass);
  doorRose(p);
  for(const s of signs) {
    pendant(cloth,s*3.189,11.947,.886,1.103,1.818,s>0?0x974235:0x476658);
    for(let j=0;j<8;j++)trail(green,s*rnd(3.66,5.41),rnd(12.677,14.733),1.078,rnd(.43,2.215),rnd,0x849151,.902);
  }
}


function belfries(p) {
  const {wall,stone,metal,outline,roof,light,cloth}=p;
  // Openings in the side chapels reveal two answering bells. A larger
  // third bell hangs above the ridge, open to the wind on both sides.
  for(const s of signs) {
    const u=s*6.825,d=.071;
    arch(wall,{x:u,y:-.137,z:d,r:1.58,b:.486,spring:5.987,rise:2.81,depth:2.33,
      color:ash,layers:2,sections:12});
    pointed(stone,u,5.85,d+1.272,1.779,3.016,.08,chalk);
    pointed(metal,u,5.843,d+1.319,1.641,2.873,.046,brass);
    for(const sign of signs) {
      const x=u+1.823*sign;
      towerlet(p,x,.887,7.837,.517,1.099);
      stone.box(x,6.021,.227,.788,.168,2.753,chalk,1,.064);
      stone.rod([x,5.8,d-.965],[u+sign*.317,9.843,d-.965],.087,chalk,6);
      roof.rod([x,6.132,d+1.242],[u,9.983,d+1.242],.17,lead,6);
      stone.rod([x,6.169,d+1.393],[u,9.985,d+1.393],.059,chalk);
      roof.quad([x,6.142,d+1.486],[u,9.992,d+1.486],[u,9.992,d-1.262],[x,6.142,d-1.262],lead);
    }
    metal.box(u,7.136,.024,.213,1.578,.227,bronze);
    stone.box(u,6.931,0,3.652,.294,.491,0x634a3b,1,.043);
    for(const z of [.223,-.223])metal.rod([u-1.86,7.073,z],[u+1.86,7.073,z],.038,brass,5);
    finial(metal,u,9.966,d+1.242,1.947,brass);
    pillarLantern(p,s*4.093,3.128,1.12,1);
    pillarLantern(p,s*3.786,1.23,6.417,.757);
  }
  const base=15.399,d=-1.923;
  for(const sign of signs) {
    const z=d+sign*1.51;
    arch(wall,{x:0,y:base,z,r:2.54,b:.431,spring:5.361,rise:3.326,depth:.693,
      layers:3,sections:12,color:limestone});
    pointed(stone,0,base+5.361,z+sign*.387,2.575,3.376,.077,chalk);
    if(sign===1)pointed(metal,0,base+5.361,z+.437,2.752,3.557,.046,brass);
    for(const s of signs){
      const u=2.769*s;
      const low=base-1.882;
      wall.prism(u,low,z,.37,.292,7.415,chalk,8);
      stone.box(u,base+5.547,z,.796,.248,.839,chalk,1.12,.073);
      stone.box(u,base+5.992,z,.561,.753,.626,limestone);
      taper(roof,u,base+6.369,z,.409,2.519,lead);
      finial(metal,u,base+8.816,z,.815,leaf);
      const q=[u*1.067,base+5.413,z+sign*.411],tip=[0,base+9.603,z+sign*.411];
      stone.rod(q,tip,.187,chalk,6);
      metal.rod([q[0],q[1]-.18,q[2]+sign*.137],[0,tip[1]-.252,tip[2]+sign*.137],.037,brass);
      const a=[u*1.149,base+5.468,d+1.994],b=[0,base+9.732,d+1.994];
      if(sign===1)roof.quad(a,b,[0,b[1],d-1.994],[a[0],a[1],d-1.994],lead);
      if(sign===1)for(let j=0;j<6;j++){
        const x=mix(a[0],0,j/6),y=mix(a[1],b[1],j/6);
        metal.rod([x,y+.041,d-1.992],[x,y+.041,d+1.992],.045,0x967d54,4);
      }
    }
  }
  for(const s of signs) {
    stone.box(s*2.757,20.857,d,.82,.232,3.912,ash);
    stone.box(s*2.757,16.683,d,.89,.452,3.911,chalk);
    wall.box(s*2.767,14.181,d,.787,4.357,3.97,limestone);
    for(let j=0;j<3;j++)metal.rod([s*2.758,17.063,d-1.33+j*1.33],
      [s*2.48,20.515,d-1.33+j*1.33],.052,bronze,6);
  }
  stone.box(0,21.391,d,5.591,.254,.374,oak,1,.097);
  metal.box(0,21.523,d,5.641,.047,.416,bronze,1,.027);
  metal.rod([0,24.694,d],[0,21.473,d],.085,brass,6);
  metal.rod([0,24.825,d+.815],[0,26.373,d+.815],.084,brass,7,.04);
  metal.rod([-.651,25.595,d+.815],[.651,25.595,d+.815],.061,brass,7);
  hoop(outline,0,25.598,d+.832,.401,.024,leaf,25);
  for(let j=0;j<4;j++){
    const a=TAU*j/4;
    const [x,y,z]=face(0,25.6,d+.815,.643,a);
    stud(light,x,y,z,.091,0xffbd5b);
  }
  // The old shrine's pennant survives on the lee parapet.
  const staff=-8.474;
  metal.rod([staff,.492,-5.439],[staff,15.032,-5.439],.049,brass,6,.028);
  finial(metal,staff,14.923,-5.439,.803,brass);
  cloth.surface(0xb53438,31,8,(u,v,i,j)=>{
    const len=5.17-1.56*Math.sin(v*PI)-.239*Math.cos(j*2.71);
    return [staff-len*u,14.769-1.817*v-u*.862-.413*Math.sin(u*5.78),
      -5.439+.341*u*Math.sin(u*11.8+v),.85+.231*Math.cos(u*15.37)];
  });
}

function pillarLantern(p,u,h,d,s) {
  const {metal,stone,light,glow}=p;
  const x=u,z=d,y=h;
  const q=(j,w,l)=>[x+w*s*Math.sin(j*TAU/6),y+l*s,z+w*s*Math.cos(j*TAU/6)];
  const sections=a=>a.map(([t,r,k])=>[y+s*t,s*r,k]);
  if(h<2) {
    stone.turn(x,z,[[-.56,.28],[.21,.241],[.358,.172],[h-.271,.113],[h-.197,.214]],ash,8);
  }else{
    metal.rod([x,y+.51*s,z-.876*s],[x,y+.51*s,z],.073*s,bronze);
    metal.rod([x,y+.51*s,z],[x,y+.234*s,z],.026*s,brass);
  }
  metal.turn(x,z,sections([[-.642,.044],[-.469,.165],[-.418,.274],[-.355,.241]]),brass,6);
  metal.turn(x,z,sections([[.288,.274],[.343,.332],[.51,.112],[.623,.026]]),brass,6);
  for(let j=0;j<6;j++) {
    metal.rod(q(j,.241,-.376),q(j,.268,.311),.023*s,iron);
    metal.rod(q(j,.241,-.376),q(j+1,.268,.311),.012*s,bronze,4);
    metal.rod(q(j+1,.241,-.376),q(j,.268,.311),.012*s,bronze,4);
  }
  light.turn(x,z,sections([[-.39,.22,.617],[-.096,.246,1.21],[.051,.248,1.453],[.331,.258,.611]]),0xffbb57,6);
  halo(glow,u,h,d+.354*s,1.331*s,1.472*s,0xff872d,.218);
}

function bellBody(p,u,y,d,scale,phase) {
  const bell=new Carving(),tongue=new Carving(),gilt=new Carving();
  const bronzeCast=0xde9c4c;
  const waist=[[-2.492,1.264,.77],[-2.418,1.301,1.01],[-2.288,1.287,1.206],
    [-2.263,1.176,.621],[-2.169,1.121,.82],[-1.927,.959,1.113],[-1.746,.863,.86],
    [-1.366,.746,.78],[-.841,.711,.89],[-.68,.671,.61],[-.53,.659,.91],
    [-.37,.508,.729],[-.268,.317,.681],[-.231,.124,.719],[-.031,.068,.822]];
  bell.turn(0,0,waist,bronzeCast,32,0,(p,a)=>{p[3]*=.917+.086*Math.cos(14*a);return p;});
  bell.turn(0,0,[[-2.492,1.264,.71],[-2.49,1.146,.37],[-2.267,1.009,.22],[-.513,.046,.13]],0x824324,26);
  for(const [h,r] of [[-2.371,1.321],[-2.201,1.172],[-1.819,.934],[-1.696,.893],
    [-1.024,.729],[-.831,.741],[-.58,.696],[-.483,.644]]){
    bell.turn(0,0,[[h-.034,r-.024,.5],[h,r+.034,1.29],[h+.038,r,.811]],brass,32);
    gilt.turn(0,0,[[h-.008,r+.021,.77],[h+.017,r+.027,1.03]],0xfbc35d,32);
  }
  for(let i=0;i<27;i++){
    const a=TAU*i/27;
    const q=(r,h,f)=>radial(0,h,0,r,a+f);
    const top=q(.989,-1.911,0),base=q(1.127,-2.145,0);
    const m=q(1.077,-2.041,-.092),n=q(1.077,-2.041,.092);
    gilt.triangle(top,m,n,0xffbb55,.852);
    gilt.triangle(base,m,n,0xe69545,.717);
    bell.rod(q(.751,-1.048,0),q(.861,-1.621,0),.031,bronze,4,.047);
  }
  const faceplate=[[.28,.608,.57],[.325,.77,.79],[.328,.879,.91],[.298,.913,1.21],[.28,.911,.66],[0,.91,.71]];
  bell.surface(0xa9652c,22,faceplate.length-1,(t,v,i,j)=>{
    const [r,z,l]=faceplate[j];return [...face(0,-1.339,z,r,t*TAU),l];
  });
  hoop(gilt,0,-1.339,.921,.298,.014,0xffc259);
  for(let j=0;j<3;j++){
    const a=TAU*j/3;
    hoop(gilt,.131*Math.sin(a),-1.339+.131*Math.cos(a),.928,.128,.014,0xffcf72,19);
  }
  tongue.prism(0,-2.672,0,.077,.06,2.391,0x643320,8);
  tongue.turn(0,0,[[-2.93,.046],[-2.819,.184],[-2.67,.226],[-2.52,.133],[-2.424,.05]],0xc8873e,12);
  const anchor=[u,y,d];
  const hang=(out,brush,title,shadow)=>{
    const f=new Carving();
    f.append(out,...anchor,0,scale);
    return p.hinge(f,brush,title,anchor,shadow);
  };
  const shell=hang(bell,'gold','The answering bronze',true);
  const clapper=hang(tongue,'gold','The tongue of the abbey',false);
  const wire=hang(gilt,p.hot,'Gilt in the evening light',false);
  p.flows.push((t,age)=>{
    const a=Math.max(0,age-phase);
    const strength=Math.exp(-a*.21);
    const bell=.377*Math.sin(a*4.521)*strength+.018*Math.sin(t*.824+phase);
    const stop=.304*Math.tanh(-2.287*Math.sin(a*4.774)*strength);
    shell.rotation.x=wire.rotation.x=bell;
    shell.rotation.z=wire.rotation.z=.21*bell;
    clapper.rotation.x=bell+stop;
    clapper.rotation.z=.21*bell;
    shell.updateMatrix();wire.updateMatrix();clapper.updateMatrix();
  });
}


function* doors(p) {
  const r=3.427,rise=4.651,spring=6.057;
  const radius=(r*r+rise*rise)/(2*r);
  const crown=u=>spring+Math.sqrt(Math.max(0,radius**2-(radius-r+Math.abs(u))**2));
  const rnd=random(5416);
  const eye=4.144;
  for(const side of signs) {
    const wood=new Carving(),bands=new Carving(),fire=new Carving();
    for(let i=0;i<13;i++) {
      const a=.006+i*r/13,b=(i+1)*r/13-.006;
      const plank=d=>[[a*side,.031,d],[b*side,.031,d],[b*side,crown(b),d],[a*side,crown(a),d]];
      wood.wall(plank(-.264),plank(.037),glaze(0x451c18,0x93472c,rnd()),rnd(.56,.98));
      for(let j=0;j<4;j++) {
        const x=(a+.059+j*.047)*side,h=rnd(.071,1.118),span=crown(x)-1.274;
        wood.tube(series(7,t=>[x+.011*Math.sin(t*11+i),h+t*span,.042,.008]),0x362324,3,.641);
      }
      if(i%3===1) {
        bands.rod([a*side,.18,.052],[a*side,crown(a)-.13,.052],.015,bronze,4);
      }
    }
    const edge=series(21,t=>{
      const [x,y]=archPoint(r-.079,rise-.114,t);
      return [x*side,y+spring,.081,.063];
    });
    bands.tube(edge,brass,6);
    bands.rod([.056*side,.029,.091],[.056*side,10.55,.091],.047,brass,7);
    bands.rod([r*side,.09,.044],[r*side,spring,.044],.091,bronze,7);
    for(const y of [.728,2.273,6.054,7.823]) {
      const w=y>7?2.946:3.326;
      const q=(u,dy,z=.081)=>[u*side,y+dy,z];
      bands.box(...q(w*.535,0),w*.932,.163,.107,iron,.954,.027);
      bands.rod(q(.207,0,.146),q(w-.044,0,.146),.026,brass,5);
      for(let k=0;k<8;k++)stud(bands,...q(.264+k*w*.124,0,.162),.063,brass);
      for(const s of signs) {
        const path=series(21,t=>{
          const a=TAU*t*.962;
          return [...q(w-1.117+.482*Math.cos(a)*(1-.68*t)+.172*(1-t),
            s*(.362+.422*Math.sin(a)*(1-.671*t)),.11),.055-.026*t];
        });
        const x=.647*w;
        bands.rod(q(w-.127,0),path[0],.073,bronze,6,.053);
        bands.tube(path,brass,6);
        bands.rod(q(x,0),q(x-.237,.389*s),.042,bronze,5,.027);
        stud(bands,...q(x-.237,.389*s,.122),.082,brass);
      }
    }
    // Each door carries half of the sun. The rim is gilt brass, with
    // one dark green iris flanked by two rows of ruby-set rays.

    const half=(a,w,z)=>[side*(.009+w*Math.sin(a)),eye+w*Math.cos(a),z];
    for(const [w,c,z] of [[1.25,0x74442a,.134],[.96,0xae6734,.151],[.819,0x332e29,.178],
      [.632,0x6f9b62,.204],[.347,0x183e34,.22],[.238,0x221e23,.231]]) {
      const path=series(32,t=>half(t*PI,w,z));
      bands.face(path,c,1.18);
      bands.tube(path.map(pt=>[...pt,.031]),brass,6);
    }
    for(let j=0;j<18;j++) {
      const a=PI*(j+.5)/18,b=PI/36-.011,h=j%3===0?1.731:j%2?1.564:1.389;
      const tip=half(a,h,.119),m=half(a,1.306,.227);
      bands.triangle(tip,m,half(a-b,1.223,.125),brass,.712);
      bands.triangle(tip,m,half(a+b,1.223,.125),leaf,1.16);
      stud(bands,...half(a,1.095,.169),.079,0xce472b);
      const x=half(a,.311,.244),y=half(a+.041,.607,.238);
      fire.rod(x,y,.016,j%2?0x62c29b:0xbad575,4,.008);
    }
    for(const [w,z] of [[1.273,.172],[.865,.244],[.241,.259]]) {
      fire.tube(series(31,t=>[...half(.011+t*(PI-.022),w,z),.017]),0xffc163,5);
    }
    for(const [x,y,w] of [[.919,9.432,.329],[1.624,8.39,.201],[.467,8.511,.177],
      [.731,7.076,.281],[1.236,1.438,.277],[2.904,4.106,.39]]) {
      const pt=(j,a,z)=>face(x*side,y,z,a,j*PI*.25);
      for(let j=0;j<8;j+=2){
        fire.triangle(pt(j,w,.168),pt(j+1,w*.281,.208),pt(j-1,w*.281,.208),leaf,.808);
      }
      stud(bands,x*side,y,.172,.083,brass);
    }
    for(const x of [1.883,2.394]) {
      hoop(bands,x*side,eye,.201,.163,.043,bronze,21);
      stud(bands,x*side,eye+.192,.119,.116,brass,8);
    }
    const hinge=[r*side,0,-.097];
    yield;
    const leaves=[
      p.hinge(wood,'stonework','Doors of red cedar',hinge,true),
      p.hinge(bands,'gold','The divided sun',hinge,true),
      p.hinge(fire,p.hot,'Evening stars',hinge,false)
    ];
    p.flows.push((t,age,gateAge)=>{
      const opening=smooth(1.2,4.3,gateAge);
      for(const leaf of leaves){
        leaf.rotation.y=p.yaw-side*opening*1.576;
        leaf.updateMatrix();
      }
    });
    yield;
  }
}

export function* makeChoir(state,axis) {
  const {studio}=state;
  const yaw=-Math.atan2(axis.s,axis.c);
  const live=[],flows=[];
  const effects={vertexColors:true,side:THREE.DoubleSide};
  const additive={...effects,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
  const hot=studio.material('choir fire',new THREE.MeshBasicMaterial(effects));
  const glow=studio.material('choir light',new THREE.MeshBasicMaterial(additive));
  const plated=studio.material('choir brass',{kind:'gold',emissive:0xc97622,emissiveIntensity:.14,side:THREE.DoubleSide});
  const map=typeof document==='undefined'?null:stainedGlass('roost').map;
  const glass=studio.material('the four lights',new THREE.MeshBasicMaterial({...effects,map}));
  const spill=studio.material('glass on stone',new THREE.MeshBasicMaterial({...additive,map}));
  function place(shape,brush,name,shadow=false,range=Infinity) {
    const world=new Carving();
    world.append(shape,axis.x,axis.deck,axis.z,yaw);
    const m=brush==='ashlar'?state.dress(world,name,range,shadow,.204):studio.mount(world,brush,name,range,shadow);
    m.userData.sky=true;
    m.visible=false;
    if(brush.isMeshBasicMaterial){m.receiveShadow=false;m.userData.noShadow=true;}
    live.push(m);
    return m;
  }
  function hinge(shape,brush,name,anchor,shadow) {
    // Keep the tile in world space for culling. The mesh itself turns
    // about the local pin rather than orbiting the centre of the island.
    const mesh=place(shape,brush,name,shadow);
    const [u,y,d]=anchor;
    const x=axis.x+u*axis.c-d*axis.s,z=axis.z+u*axis.s+d*axis.c;
    mesh.geometry.translate(-x,-(y+axis.deck),-z).rotateY(-yaw);
    mesh.position.set(x,y+axis.deck,z);
    mesh.rotation.set(0,yaw,0,'YXZ');
    mesh.updateMatrix();
    return mesh;
  }
  const p={hot,hinge,yaw,flows};
  for(const key of ['wall','stone','crag','green','moss','metal','outline','roof','cloth','light','glow','glass','spill']){
    p[key]=new Carving();
  }
  hangingRock(p);yield;
  forecourt(p);yield;
  yield* nave(p);
  belfries(p);yield;
  yield* doors(p);
  bellBody(p,-6.825,6.91,.04,.971,.176);
  yield;
  bellBody(p, 6.825,6.91,.04,.971,.86);
  yield;
  bellBody(p,0,21.391,-1.923,1.181,1.985);
  yield;
  place(p.wall,'ashlar','Abbey of the vanished sky',true);
  yield;
  place(p.stone,'stonework','Mullions and limestone',true);
  yield;
  place(p.crag,'stonework','The root of the mountain',true);
  place(p.green,'leaf','A hanging herbarium',false,118);
  place(p.moss,'leaf','Lichen in the upper air',false,135);
  yield;
  place(p.metal,'gold','The chased brass of the steeple',false);
  place(p.outline,plated,'The inlaid stars',false);
  place(p.roof,'stonework','The slate roof of the sanctuary',true);
  yield;
  place(p.cloth,'cloth','The pennant of the first choir');
  place(p.light,hot,'Flames in the wind');
  place(p.glow,glow,'A haze of amber',false,103);
  place(p.glass,glass,'The four stories');
  place(p.spill,spill,'Stained reflections',false,70);
  for(const key of Object.keys(p))if(p[key] instanceof Carving)p[key]=null;
  function update(dt,t,engaged,age,gateAge) {
    for(const mesh of live)mesh.visible&&=engaged;
    if(!engaged)return;
    const pulse=Math.max(0,age-.32);
    const gleam=age<0?.88:.96+.57*Math.exp(-pulse*.216)*Math.abs(Math.sin(pulse*4.521));
    hot.color.setRGB(gleam,.93*gleam,.874*gleam);
    glow.opacity=.912+.063*Math.sin(t*4.51)+.031*Math.sin(t*12.36);
    spill.opacity=.572+.388*smooth(.48,4.13,gateAge);
    glass.color.setScalar(.93+.39*smooth(1.177,4.3,gateAge));
    for(const f of flows)f(t,age,gateAge);
  }
  return {update};
}
