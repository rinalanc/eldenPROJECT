import {Carving} from './carve.js';
import {PI, random} from './land.js';
import {blade, trail} from './grove.js';
import {shoulder} from './brushwood.js';
import {block, yard, place, pigment as C} from './city-fabric.js';
import {archway, archivolt, archFill, lancet, slit} from './city-mason.js';
import {watchtower, parapet, bracketCourse, highWindow} from './city-towers.js';
import {keystone} from './city-gate.js';
import {brokenSeal} from './city-sculpt.js';

// The high northern curtain carries the slate backs of the chapels.
// Those roofs are only intermittently visible from the lane at its foot.
function leanTo(q,x,y,z,width,h) {
  const half=width*.5;
  const roof=q.roof,wood=q.oak;
  for(const s of [-1,1]){
    const c=x+half*s;
    const corner=[c,y+.164,z+1.09];
    roof.triangle([c,y+h,z-.146],[c,y-.287,z-.146],corner,C.slate,.756);
    wood.rod([c,y+.063,z+1.017],[c,y-1.244,z],.098,C.cliff,5);
    wood.rod([c,y+.119,z+1.122],[c,y+.113,z-.272],.126,C.cliff,4);
  }
  roof.quad([x-half,y+.184,z+1.138],[x+half,y+.184,z+1.138],
    [x+half,y+h,z-.113],[x-half,y+h,z-.113],0x4a3634);
  wood.box(x,y+.094,z+1.021,width+.222,.191,.232,0x654131,.74);
}

function alcove(q,x,y,z,w,h,col=C.cliff) {
  const r=w*.5,leg=h-.868*r;
  archFill(q.trim,x,y,z+.021,r,leg,.87*r,0x272220,.528,9);
  archivolt(q.trim,x,y,z,r,leg,.87*r,[[0,.041,.491],[.077,.236,.808],[.184,.273,1.079],
    [.259,.139,.641],[.323,.316,.956],[.419,.187,.861],[.441,.011,.731]],col,9);
  const d=w*.127;
  for(const side of [-1,1]) {
    q.trim.box(x+side*(r+d*.47),y+.391,z+.068,d*1.18,.841,d*1.293,col,.689,.064);
    q.trim.box(x+side*(r+d*.46),y+leg,z+.093,d*1.117,.149,d*1.235,col,1.018,.031);
  }
  q.trim.box(x,y-.149,z+.041,w+.863,.413,.573,col,.718);
}


// The wall along the old choir is unusually thick. Small, blind chapels
// cut into its southern face, dark behind a second moulding, break the
// sunlight at the ends of the two narrow aisles.
const chantries=[
  [-41.48,4.96,1.64,1.91,1.933],
  [-27.54,5.34,1.74,2.34,1.91],
  [-11.274,6.466,1.919,2.987,1.942],
  [11.023,6.743,2.163,3.422,2.492],
  [32.105,6.109,1.992,2.599,2.726],
  [48.242,3.818,1.032,2.117,1.326]
];

function blindChapels(q,center,y,span,depth,top,col){
  const b=depth*.5;
  // Join the strips edge to edge. A chapel shares its two end planes
  // with the adjoining wall, so neither strip needs interior end caps.
  q.wall.quad([-span*.5,y,-b],[span*.5,y,-b],[span*.5,y,b],[-span*.5,y,b],col,.611);
  const slab=(a,c)=>{
    if(c-a<.01)return;
    const u=center-c,v=center-a;
    for(const d of [-b,b])q.wall.quad([u,y,d,.87],[v,y,d,.87],[v,top,d],[u,top,d],col,.971);
    q.wall.quad([u,top,-b],[v,top,-b],[v,top,b],[u,top,b],col,.971);
  };
  let last=center-span*.5;
  for(const [x,width,r,spring,rise] of chantries){
    const a=x-width*.5,c=x+width*.5;
    if(a<last||c>center+span*.5)continue;
    slab(last,a);
    last=c;
    const rich=Math.abs(x)<13;
    const small=x>40;
    const section=block(),{trim,wall,glass}=section;
    const stone=rich?0x836145:0x83674b;
    const edge=rich?0xad946b:0x957956;
    const h=x<0||x>27?10.976:10.603;
    const d=rich?1.263:.891;
    const back=b-d,half=width*.5,n=rich?13:8;
    // Only the opening reaches the back of this recess. The two jambs
    // run up to the same springing points as the carved arch above.
    wall.quad([-half,y,-b,.87],[half,y,-b,.87],[half,top,-b],[-half,top,-b],0x5a4539,.862);
    wall.quad([-half,top,-b],[half,top,-b],[half,top,back],[-half,top,back],0x5a4539,.862);
    wall.quad([-half,y,b,.87],[half,y,b,.87],[half,h,b],[-half,h,b],col,.891);
    wall.quad([-r,h,b],[r,h,b],[r,h,back],[-r,h,back],col,.891);
    for(const s of [-1,1]){
      const l=s*r,u=s*half,sy=h+spring;
      wall.quad([l,h,b],[l,sy,b],[l,sy,back],[l,h,back],stone,.639);
      wall.quad([l,top,b],[u,top,b],[u,top,back],[l,top,back],stone,.963);
      for(const [lo,hi] of [[h,sy],[sy,top]])wall.quad([l,lo,b],[u,lo,b],[u,hi,b],[l,hi,b],stone,.963);
    }
    archway(section,{y:h,z:b,width,r,spring,rise,top:top-h,depth:d,
      thick:rich?.341:.226,far:false,side:false,n,color:stone,edge});
    const e=small?.126:rich?.469:.407;
    const m=rich?1.812:1.271;
    const v=back+.033;
    archFill(trim,0,h,back,r,spring,rise,C.ebony,.484,n);
    const gutter=[[0,-.015,.406],[.096,.104,.917],[.173,.131,1.114],[.234,-.042,.558],
      [.313,-.043,.478],[.369,.125,.971],[.417,.16,1.128],[.481,.012,.736]];
    if(!small){
      archivolt(trim,0,h,b,r,spring,rise,gutter.map(([u,z,l])=>[u+.116,z+.037,l]),edge,11);
      archivolt(trim,0,h,v,r-.322,spring,rise-.34,
        [[0,.02,.5],[.093,.216,.867],[.166,.223,1.126],[.268,.074,.613],[.476,.025,.587]],stone,8,.72);
      keystone(section,0,h+spring+rise-.082,b+.123,.582,.791,0x916743);
    }
    const long=x>0&&x<13,shutter=x<0&&x> -14;
    for(const side of [-1,1]){
      const px=(r+.216)*side;
      const sy=h+spring;
      trim.box(px,sy,b+.031,e*1.553,.222,.317,edge,.862,.028);
      trim.box(px,sy-.179,b+.013,e*1.342,.147,.302,stone,.741,.019);
      trim.box(px,h+.344,b+.036,e*1.581,.751,.245,stone,.892,.041);
      trim.box(px,h+.682,b+.033,e*1.667,.126,.312,edge,1.04,.032);
      if(!small){
        const u=(r-.236)*side;
        trim.prism(u,h-.047,back+.177,.122,.147,spring+.047,stone,7,.681);
        const n=(r-.582)*.321;
        const slot=side*(r-.592)*.455;
        const hat=h+(long?2.1:1.16);
        if(!shutter){
          lancet(section,slot,hat,v+.011,n*1.543,m,false,rich?2:1,0x74523e);
          trim.box(slot,hat-.023,v+.035,n*2.341,.12,.273,0x816a45,.623,.017);
        }
      }
    }
    if(shutter){
      // The western arch has a shuttered oak door and paired hinges.
      const z=v+.194;
      const lintel=h+2.873,frame=C.cliff;
      trim.box(0,lintel,z-.041,2.731,.311,.268,stone,.595,.019);
      const radius=1.119;
      for(let i=-6;i<6;i++) {
        const a=i*radius/6,u=a+radius/12;
        const H=2.061+.743*Math.sqrt(1-(u/radius)**2);
        trim.box(u,h+(H-.067)*.5,z,radius/6-.011,H+.067,.129,0x5c3824,.496+.106*Math.sin(i*2.765),.012);
      }
      archivolt(trim,0,h,z+.142,1.134,2.067,.769,[[0,.017,.821],[.083,.051,1.146],
        [.116,.014,.572],[.203,.082,.851],[.271,.031,.592]],frame,8);
      for(const side of [-1,1]) {
        for(const off of [.737,1.824]){
          trim.box(.739*side,h+off,z+.085,.812,.083,.057,C.ebony,.913);
          for(let j=0;j<4;j++)
            trim.prism((1.034-j*.182)*side,h+off-.026,z+.118,.027,.021,.053,C.brass,5,.446);
        }
        const loop=Array.from({length:11},(_,j)=>[
          .153*side+.073*Math.cos(PI*.2*j),h+1.201+.086*Math.sin(PI*.2*j),z+.121,.016]);
        trim.tube(loop,C.brass,5,.727);
      }
    }
    if(long){
      // A tiny roundel in the keystone echoes the rose over the nave.
      const Y=h+4.485;
      const ring=(a,r,d)=>[r*Math.cos(a),Y+r*Math.sin(a),v+.171,d];
      for(let i=0;i<6;i++)trim.rod(ring(i*PI/3,.104),ring(i*PI/3,.526),.04,0x886547,5);
      for(const [r,tint] of [[.518,0x967453],[.451,0x664736],[.154,0xb18248]])
        trim.tube(Array.from({length:19},(_,j)=>ring(j*PI/9,r,.043)),tint,5,.763);
      trim.prism(0,h+.234,back+.481,.278,.221,.107,C.clay,8,.816);
    }
    trim.box(0,h-.096,b-d*.5-.006,2*r+.119,.218,d+.245,C.cliff,.774,.017);
    trim.box(0,h-.064,b+.033,2*r+.074,.104,.173,C.ash,.957,.029);
    if(!small)trim.box(0,h+.104,v+.264,r*1.853,.232,.669,C.cliff,.623,.037);
    if((x>0&&!small)||(x< -20&&x> -36)){
      // A votive behind the grille, close enough to light the two reveals.
      const z=back+.481,Y=h+.392;
      trim.prism(0,h+.197,z,.247,.153,.217,C.cliff,8,.754);
      trim.prism(0,Y,z,.076,.075,.656,0xcdaf77,7,.881);
      glass.turn(0,z,[[Y+.63,.023],[Y+.697,.062,1.124],[Y+.813,.007,1.326,.021]],0xffc16a,6);
      trim.box(0,h+.387,b-.401,r*1.928,.073,.097,0x402d2a,.717);
      const count=Math.ceil(r/.221);
      for(let j=-count+1;j<count;j++) {
        const u=j*r/count;
        trim.rod([u,h,b-.398],[u,h+.585,b-.398],.024,0x37241f,5);
        trim.prism(u,h+.579,b-.398,.051,.009,.133,0x655039,5,.934);
      }
    }
    place(q,section,center-x,0,0,PI);
  }
  slab(last,center+span*.5);
}

function curtain(q,x,y,z,span,depth,top,yaw,seed,mode,exclude=0,neighbours=[]) {
  const side=block(),rnd=random(seed),col=mode===2?0x735544:0x88654e;
  const b=depth*.5;
  // One exposed return per change of elevation, flush with the wall
  // on the other side of the tower. The two open ends descend to grade.
  if(mode===2)blindChapels(side,x,y,span,depth,top,col);
  else {
    const section=u=>[[u,y,-b,.87],[u,y,b,.87],[u,top,b],[u,top,-b]];
    side.wall.wall(section(-span*.5),section(span*.5),col,.971,false);
  }
  for(const s of [-1,1]){
    const u=s*span*.5,lo=neighbours[s<0?0:1]??y;
    if(lo<top)side.wall.quad([u,lo,-b],[u,lo,b],[u,top,b],[u,top,-b],col,.873);
  }
  side.wall.box(0,top+.276,-b+.197,span-.091,.621,.41,0x886c54,.779);
  side.trim.box(0,top+.594,-b+.185,span+.14,.203,.538,0x9b815c,.932);
  side.trim.box(0,top-.126,b-.036,span-.114,.214,.593,C.ash,.88,.036);
  side.trim.box(0,top-.388,b-.039,span+.081,.291,.232,C.cliff,.69);
  parapet(side,0,top+.398,b-.487,span,1.244,mode===2?2.43:2.09,seed+913,col);
  // A few deep joints and buttressed piers break the long plane, without
  // turning the wall into an arcade everywhere around the town.
  const count=Math.round(span/6.273);
  for(let j=0;j<count;j++){
    const u=span*((j+.5)/count-.5);
    const w=rnd(1.501,2.319),h=rnd(2.279,3.69);
    if((j+seed)%3!==0) {
      const a=rnd(.37,.89)*.5;
      const cy=top-rnd(2.923,4.762);
      slit(side,u,cy,b+.032,a,1.563);
      side.trim.box(u,cy-.139,b+.101,a*1.597,.146,.376,C.clay,.768,.021);
    }
    const excluded=exclude&&Math.abs(u-exclude)<4.125;
    if(excluded)continue;
    const carved=mode===2&&chantries.some(([mid,w])=>Math.abs(mid-(x-u))<w*.5+1.73);
    if((j+seed)%3===2&&!carved) {
      const e=block();
      alcove(e,0,mode===2?10.47:y+1.638,.023,w,h,col);
      if(mode!==2&&j%2)leanTo(e,0,y+h+2.809,.016,w+1.621,1.604);
      place(side,e,u,0,-b,PI);
    }
    const corner=u+span*.307/count;
    const hip=rnd(1.04,1.473),reach=rnd(.671,1.094);
    const lo=top-(top-y)*rnd(.218,.537);
    const row=(v,a,t,l)=>[[corner-a,v,b,l],[corner+a,v,b,l],
      [corner+a,v,b+t,l],[corner-a,v,b+t,l]];
    const base=row(y,.635*hip,reach,.622),joint=row(lo,.499*hip,reach*.697,.976);
    const tip=row(lo+1.018,.442*hip,0,1.069);
    side.wall.face(base,col,.66,true);
    for(let i=1;i<4;i++){
      const k=(i+1)%4;
      side.wall.quad(base[i],base[k],joint[k],joint[i],col);
      if(i===2)side.wall.quad(joint[i],joint[k],tip[k],tip[i],col);
      else side.wall.triangle(joint[i],joint[k],tip[k],col);
    }
    side.trim.box(corner,lo-.083,b+reach*.37,hip+.081,.253,reach*.813,col,1.091,.059);
    const slitBack=block();
    if((j+seed)%3!==2&&!carved) {
      if(mode===2&&Math.abs(u)<9)continue;
      if(j%2===0)slit(slitBack,0,top-4.816,.026,.412,1.246);
      else lancet(slitBack,.893,top-5.236,.029,.667,2.159,false,1,C.cliff);
      place(side,slitBack,u,0,-b,PI);
    }
  }
  place(q,side,x,0,z,yaw);
}

function skirt(q,nav,x,z,start,r,n,top,roof,yaw,colour,visor=false,detail=0,lean=.11) {
  const h=top-start,edge=r*Math.cos(PI/n)*1.011;
  watchtower(q,{x,y:start,z,r:edge,h,roof,n,yaw,colour,slate:x<0?0x47332f:0x513430,
    seed:Math.floor(58*x+24*z),visor,detail,lean,tidy:n<6,step:.231,slitHeight:n<6?1.047:1.664});
  nav.trunk(x,z,r,top+roof-start+.792,start);
}


// A second opening in the east wall leads out onto the bare upland.
// Its lane lies between the two old stone houses, with a clear view
// back through the throat of the arch towards the opposite hill.
const gateStation=231.826;
function hillGate(state,work) {
  const {nav,land}=state;
  const col=0x876852,edge=0xa87e5e;
  const shell=block();
  const x=53.14,z=-gateStation,y=9.38;
  const width=7.127,h=9.98,face=1.582,r=2.195;
  archway(shell,{x:0,y,z:face,width,r,spring:4.608,rise:2.236,top:h,
    depth:3.164,thick:.507,detail:2,n:15,color:col,edge});
  shell.wall.box(0,8.016,0,width,2.716,3.164,col,.94);
  for(const s of [-1,1]){
    const f=block();
    bracketCourse(f,0,18.903,0,7.361,.754,8,col,false);
    archivolt(f.trim,0,y,.122,r,4.608,2.236,[[.063,.023,.814],[.171,.181,1.019],
      [.227,.193,1.152],[.512,.088,.667],[.693,.122,.801],[.771,.281,1.042],
      [.852,.219,.816],[.981,-.126,.646]],col,15);
    keystone(f,0,16.034,.431,.941,1.896,col);
    for(const t of [-1,1]){
      const u=t*2.674;
      f.trim.box(u,13.974,.126,1.241,.173,.529,edge,.895,.026);
      f.trim.box(u,13.785,.096,1.112,.213,.438,0x92684d,.764,.031);
      f.trim.box(u,10.272,.046,1.207,1.692,.512,col,.872,.052);
      f.trim.box(u,11.038,.092,1.233,.214,.639,edge,.942,.059);
      slit(f,u*.786,16.759,.058,.249,1.133);
      f.trim.box(u*.786,16.723,.069,.548,.082,.258,edge,.829);
      const lamp=block();
      lamp.iron.rod([0,0,0],[0,.322,.331],.034,C.ebony,5);
      lamp.iron.box(0,.323,.341,.231,.104,.228,C.ebony,.83,.01);
      lamp.glass.prism(0,.367,.341,.086,.131,.381,0xdf8836,6,.914);
      lamp.iron.prism(0,.726,.341,.202,.041,.172,0x392821,6,.836);
      place(f,lamp,u,11.599,.306);
      state.cityLamps.push({x:x+s*2.37,y:12.062,z:z-u*s,radius:2.859,color:0xf8a055,power:.744});
    }
    place(shell,f,0,0,s*face,s===1?0:PI);
    parapet(shell,0,19.617,s*1.336,7.443,1.183,1.531,s>0?318:638,col);
  }
  const rib=block();
  archivolt(rib.trim,0,y,0,r-.101,4.608,2.186,[[.013,0,.728],[.061,.061,.961],
    [.117,.054,.831],[.173,-.001,.596]],C.clay,15);
  for(const j of [-1,0,1])place(shell,rib,0,0,j*.972);
  place(work,shell,x,0,z,PI*.5);
  nav.block(x,z,4.267,4.391,4.924,14.871,true);
  const neck=2.049;
  for(const t of [200.25,265.55]){
    const sign=Math.sign(t-gateStation);
    const span=Math.abs(t-gateStation)-neck;
    nav.block(x,z-sign*(neck+span*.5),3.171,span,13.076,6.69);
  }
  // The road through the gate is level. Outside, each stone follows
  // the fall of the ground at the back with a short, worn leading lip.
  // The stones thin out as the broad threshold turns uphill.
  const rnd=random(7682),treads=new Carving();
  const bend=u=>-.076*Math.sin((u-49.816)*1.151);
  const point=(x,t,light,h=0)=>{
    const v=z+t+bend(x);
    return [x,land.surface(x,v)+.026+h,v,light];
  };
  // Conform the rock bed to the two exact terrain triangles in every
  // metre. Through the broken steps this reads as damp grey stone.
  const bed=(u,t)=>{
    const foot=Math.min(1,u-52,64-u,t-227,237-t);
    const v=land.surface(u,-t)+foot*.014+(foot-1)*.08;
    return [u,v,-t,.676+.192*Math.sin(u*3.87+t*1.06)];
  };
  for(let i=52;i<64;i++)for(let t=227;t<237;t++){
    const a=bed(i,t),b=bed(i+1,t),c=bed(i,t+1),d=bed(i+1,t+1);
    treads.triangle(a,b,c,0x665d43,.802);
    treads.triangle(c,b,d,0x665d43,.802);
  }
  for(let j=0;j<40;j++){
    const step=j>=15,a=step?53.573+(j-15)*.294:47.408+j*.411;
    const b=a+(step?.288:.402),fade=Math.max(0,(a-54.64)/6.235);
    const side=1.746-fade*.83,middle=.549*fade;
    let p=middle-side;
    for(let k=0;k<4;k++){
      const d=k===3?middle+side:middle+side*((k-1)*.5+rnd(-.156,.156));
      const broken=(k===0||k===3)&&step&&rnd()<fade*.518;
      if(broken||fade>.84&&rnd()<fade*.611){p=d;continue;}
      const lo=p+.013;
      const wear=.012+fade*.033;
      const jump=step?Math.min(.094,.021+.031*(a-53.402)):0;
      const h=jump*rnd(.824,1.074);
      const A=point(a+rnd(0,wear),lo,.921,h),B=point(a+rnd(0,wear),d,.786,h);
      const D=point(b,lo,.682,.002),E=point(b,d,.561,.002);
      const tint=step?0x8b8064:0x857562;
      const shade=rnd(.655,.969)*(1-.196*fade);
      const mat=step?treads:work.trim;
      mat.quad(A,B,E,D,tint,shade);
      if(step){
        const u=[A[0],A[1]-.022,A[2],1],v=[B[0],B[1]-.023,B[2],.945];
        mat.quad(A,B,v,u,0xc2a86e,shade);
        mat.quad(u,v,[B[0],B[1]-h-.086,B[2],.511],[A[0],A[1]-h-.089,A[2],.526],0x49372b,.707);
        for(const [first,last] of [[A,D],[E,B]]) {
          mat.quad(first,last,[last[0],last[1]-.263,last[2],.393],
            [first[0],first[1]-.27,first[2],.37],0x574839,.741);
        }
      }
      p=d;
    }
  }
  state.studio.mount(treads,'stonework','Risers on the hill path',93,false);
  state.land.sites.hillgate={x:51.27,y:land.heightAt(51.27,z),z};
}

// Broken green shale rises just beyond the eastern postern. The low
// ledges follow the contour of the slope outside the passable saddle.
function verge(state) {
  const {land,nav,studio}=state,r=random(190157),moss=new Carving(),fern=new Carving();
  for (const [x,t,w,h,d] of [
    [60.11,235.87,1.764,3.614,2.161],[59.046,234.56,1.012,2.733,1.119],
    [61.338,233.187,1.961,2.889,1.433],[62.336,231.936,1.497,2.356,1.101],
    [59.779,228.473,1.406,2.754,1.917],[61.86,229.062,1.551,3.164,1.467],
    [62.461,230.932,.891,1.627,1.153],[60.59,231.943,.758,1.201,.579]
  ]) {
    const y=land.surface(x,-t);
    const tab=shoulder(moss,r,x,y-1.044,-t,w,h,d,0x5f4238,0x818449,.79,1.418);
    nav.obstacle(x,-t,Math.max(w,d)*.95,h+2.1,y-2.09);
    for(let i=0;i<9;i++){
      const p=tab(r(-2.82,-.413),r(.143,.786)),step=r(.651,1.277);
      shoulder(moss,r,p[0],p[1]-.378,p[2],step*.473,step*.776,step*.514,
        0x765242,i%3?0x6b7834:0x3e562f,r(.67,1.13),1.36);
      if(i%3===0)trail(fern,p[0]-.377,p[1]+.401,p[2],r(.611,1.689),r,0x9a813e,.387);
      for(let j=0;j<4;j++){
        const a=tab(r(-2.96,-.276),r(.272,.912));
        blade(fern,a,r(0,6.28),r(.113,.478),r(-.17,.37),.087,j%2?0x8b8d45:0x576038,r(.57,1.13),.711);
      }
    }
  }
  // Strands of ground ivy cover the joints at the two broken verges.
  for(let i=0;i<34;i++){
    const s=i%2===0?1:-1,u=r(0,1),x=55.053+u*4.489,t=231.826-.576*u+s*(1.981-u*.584+r(-.242,.229));
    const y=land.surface(x,-t);
    const g=shoulder(moss,r,x,y-.226,-t,r(.223,.577),r(.294,.603),r(.167,.427),
      0x614434,i%3?0x66733d:0x797336,r(.637,.976),.971);
    for(let j=0;j<6;j++){
      const p=g(r(-2.416,-.743),r(.549,.973));
      blade(fern,p,r(0,6.28),r(.098,.437),r(-.247,.338),.055,j%2?0x8e8546:0x536639,r(.446,.927),.641);
    }
  }
  studio.mount(moss,'stonework','Shale outside the eastern gate',94,true);
  studio.mount(fern,'leaf','Ferns over the shale',73,false);
}

function flanks(state,s) {
  const {nav}=state,x=53.14*s;
  const q=yard(state,(s<0?'Western':'Eastern')+' curtain of the old city',154,4.28);
  const edge=s>0?-224.02:-222.31;
  // Measured positions are also used by the adjoining houses. One
  // postern, on the eastern face, is part of the small house opposite.
  const m=(200.25-edge)/2;
  // The local positive X direction runs north on the eastern curtain
  // and south on the western one. Reverse the neighbours with it.
  const bay=(a,b,top,seed,mode,south,north,exclude=0)=>{
    curtain(q,x,6.902,-(a+b)*.5,b-a,3.13,top,s*PI*.5,seed,mode,exclude,
      s>0?[south,north]:[north,south]);
  };
  const first=17.878,mid=s>0?18.725:16.763,last=17.957;
  bay(200.25,-edge,first,88+s,0,null,mid,s>0?217.68-m:0);
  if(s<0) {
    const seal=block();
    brokenSeal(seal);
    // Centre the old seal on the narrow lancet above the west lane.
    place(q,seal,x+1.565,11.178,-214.931,PI*.5);
    bay(-edge,243.25,mid,142+s,1,first,last);
    nav.block(x,-232.9,3.17,65.3,12,6.7);
  } else {
    bay(-edge,gateStation-3.557,mid,Math.round(82-edge),1,first,null);
    bay(gateStation+3.557,243.25,mid,Math.round(82+gateStation+3.557),1,null,last);
    hillGate(state,q);
    verge(state);
  }
  bay(243.25,265.55,last,211+s,0,mid,null);
  if(s===1){
    skirt(q,nav,x,edge,6.78,3.57,8,22.61,0,.079,0x8b6c56);
    skirt(q,nav,x,-243.25,6.78,3.57,4,24.82,9.877,-.34,0xa06e50,true,1,-.127);
    skirt(q,nav,x,-264.19,6.78,3.57,6,21.398,0,.43,0x8c624b);
  } else {
    skirt(q,nav,x,edge,6.78,3.57,6,20.279,6.878,.24,0x86624c);
    skirt(q,nav,x,-243.25,6.78,3.57,9,23.891,0,.08,0x89634f,false,1);
    skirt(q,nav,x,-264.19,6.78,3.57,4,26.224,7.362,.117,0x925e44,false,1);
  }
  q.finish();
}

// The two tucked-away chapels catch little light. Old runners rise from
// the mortar on the eastern side and hang over the high ledge into shade.
function sacristyIvy(state,q) {
  const r=random(217466),cover=new Carving(),z=-263.715;
  function shoot(curve,size,shade){
    const stem=curve.map(([x,y,relief],i)=>[x,y,z+relief,size*(1-.94*i/(curve.length-1)),r(.64,1)]);
    const curled=[stem[0]];
    for(let i=1;i<stem.length;i++){
      const a=stem[i-1],b=stem[i];
      const sign=Math.sin(i*1.942);
      curled.push([.53*a[0]+.47*b[0]+.063*sign,.46*a[1]+.54*b[1]-.049*sign,
        .52*a[2]+.48*b[2]+.022,.42*a[3]+.58*b[3],.81],b);
    }
    q.trim.tube(curled,0x544131,5,shade);
    for(let i=1;i<stem.length;i++){
      const [x,y,d]=stem[i];
      const top=y>13.862;
      const bushy=top&&r(0,1)<.65;
      const tone=i%4===0?0x8e7b3f:i%3===0?0x566d3f:0x788344;
      // The folded edge of each leaf catches the grazing light.
      const N=bushy?14:6;
      for(let j=0;j<N;j++){
        const a=-2.24+4.622*((j*5+i)%N+r(.09,.91))/N,n=r(.123,bushy?.462:.283);
        const u=n*Math.sin(a),v=-n*Math.cos(a);
        const tip=r(.012,top?.115:.044),offset=r(-.56,.47),c=r(.513,1.213)*shade;
        const point=(t,s,h,b)=>[x+u*t-v*s,y+v*t+u*s,d+tip*t+h+offset*n*s,b];
        const p=point(0,0,0,.275),m=point(.39,0,.038,.796),end=point(1,0,.01,1.238);
        // Triangulate both halves across the blade, leaving the raised
        // central vein as their shared edge from root to tip.
        cover.quad(m,p,point(.329,-.204,.019,.841),end,tone,c);
        cover.quad(m,end,point(.424,.237,.014,1.121),p,tone,c*.72);
      }
      if(bushy&&i%3===1)trail(cover,x,y,d,r(.57,1.62),r,tone,.518);
    }
  }
  shoot([[14.474,10.41,-.022],[14.223,11.206,.063],[14.434,11.804,.019],
    [14.302,12.19,.034],[13.942,12.609,.076],[13.983,13.137,.048],
    [14.267,13.406,.05],[14.311,13.93,.038],[14.573,14.491,.086],
    [14.405,15.002,.081],[14.526,15.653,.162],[14.269,16.323,.102],
    [13.763,16.724,.132],[13.641,17.014,.176],[13.862,17.512,.074],
    [13.619,17.726,.139],[13.477,18.084,.132],[13.619,18.58,.201],
    [13.48,18.917,.187],[13.135,19.264,.257],[12.928,19.376,-.038]],.106,.813);
  shoot([[13.763,16.724,.132],[13.431,16.619,.194],[12.914,16.78,.162],
    [12.543,16.687,.185],[12.291,16.775,.266],[12.247,17.066,.197],
    [12.491,17.296,.129],[12.6,17.568,.046]],.057,.924);
  shoot([[14.526,15.653,.162],[14.881,15.268,.154],[14.826,14.73,.196],
    [15.142,14.402,.167],[15.31,14.098,.043]],.042,.866);
  shoot([[14.311,13.93,.038],[14.028,14.444,.172],[13.672,14.604,.191],
    [13.409,15.071,.256],[13.202,15.462,.161]],.034,.788);
  shoot([[-13.934,18.889,-.042],[-14.128,18.555,.186],[-14.302,17.817,.109],
    [-14.046,17.41,.161],[-14.186,16.871,.137],[-13.855,16.372,.123],
    [-13.897,15.876,.228],[-13.677,15.313,.107],[-13.816,14.729,.089]],.093,.732);
  for(const [x,y,width] of [[14.397,15.534,.921],[13.894,16.799,.811],
      [13.677,17.944,.786],[8.198,17.041,1.185],[-14.132,16.872,.967]]){
    const chip=r(-.117,.117);
    q.trim.box(x,y,z,width,.24,.373,0x695640,.897,.047,chip);
    q.trim.box(x+.034,y+.133,z+.061,width+.141,.104,.415,0x94865b,.93,.033,chip+.017);
    shoulder(q.trim,r,x,y+.179,z+.061,.399,.176,.199,0x564733,0x597335,.935);
  }
  trail(cover,8.169,17.37,z+.196,1.962,r,0x567341,.691);
  trail(cover,8.53,17.29,z+.194,.978,r,0x747335,.55);
  for(const x of [7.742,8.131,14.094,14.528,14.918,-14.177,-13.891]){
    const h=r(.191,.607);
    shoulder(q.trim,r,x,10.477,z+.017,r(.249,.432),h,.079,0x695138,0x717934,.912);
    for(let i=0;i<7;i++)blade(cover,[x,10.55+h*.643,z+.056],i%2?1.451:-1.533,
      r(.186,.438),r(-.153,.476),.061,0x596f3d,r(.728,1.113),.522);
  }
  state.studio.mount(cover,'leaf','Ivy at the old candle stalls',61,false);
}

function north(state) {
  const {nav}=state;
  const q=yard(state,'The north curtain',156,4.57);
  nav.block(0,-265.34,106.7,3.26,12.7,6.3);
  const bays=[[-53.35,-36.746,18.331],[-36.746,-17,16.831],[-17,21.835,18.645],
      [21.835,43.846,17.996],[43.846,53.35,19.248]];
  for(const [i,[a,b,high]] of bays.entries()) {
    curtain(q,(a+b)*.5,6.69,-265.34,b-a,3.25,high,PI,Math.floor(946+b*11),2,0,
      [bays[i+1]?.[2],bays[i-1]?.[2]]);
  }
  skirt(q,nav,-36.746,-265.36,6.797,3.607,6,22.84,0,.057,0x8a694e);
  skirt(q,nav,-17,-265.36,6.797,3.166,4,26.993,9.893,-.216,0x876449,true,1);
  skirt(q,nav,21.835,-265.36,6.797,2.681,7,23.609,5.976,.279,0x905f4c);
  skirt(q,nav,43.846,-265.36,6.797,2.902,4,20.964,0,-.412,0x856454);
  for(const [x,y] of [[-27.54,12.082],[11.023,11.716],[32.105,12.091]]){
    state.cityLamps.push({x,y,z:-263.957,radius:2.67,color:0xff8f4e,power:.417});
  }
  const post=block();
  // A walled-up entrance is only seen from the sparse high woods.
  alcove(post,0,9.903,0,4.391,7.106,0x916748);
  keystone(post,0,16.71,.295,.9,1.26);
  place(q,post,5.419,0,-266.972,PI);
  sacristyIvy(state,q);
  q.finish();
}

function sideTower(q,{x,y,z,h,r,crown}) {
  const rear=z< -230,rich=rear||x>0;
  const n=rear?4:x>0?8:6;
  const yaw=rear?-.31:x>0?-.108:.324;
  const edge=r*Math.cos(PI/n)*1.004;
  const height=rear?h+.711:h-.79;
  const top=rear?crown+.277:x>0?0:crown*.663;
  const tint=x>0?0x926748:0x926656;
  watchtower(q,{x,y,z,r:edge,h:height,roof:top,n,yaw,colour:tint,slate:C.slate,step:.217,
    detail:1,lean:rear?.127:-.079,seed:5342+Math.ceil(x*17),lit:rear,visor:rear});
  if(x>0&&!rear){
    // Above the small roof of the market hall the tower turns through
    // three facets. Broken sills step down towards the covered passage.
    for(const j of [3,4,5,7]){
      const a=yaw+2*PI*j/n,p=block();
      const h=height-4.204-(j%2)*.287;
      p.trim.box(0,h+.972,.042,2.368,2.779,.176,tint,.696,.053);
      if(j===4){
        for(const side of [-1,1])lancet(p,side*.507,h+.134,.148,.621,2.012,false,2,C.ash);
        p.trim.prism(0,h-.141,.224,.109,.096,2.524,C.ash,6,.71);
      }else highWindow(p,0,h-.112,.162,1.498,2.319,false,C.ash);
      p.trim.box(0,h-.147,.193,2.218,.177,.365,C.clay,.929,.049);
      p.trim.box(0,h-.061,.203,2.395,.086,.444,C.ash,1.051,.019);
      if(j===5||j===4) {
        for(const k of [-1,1]){
          p.trim.box(.784*k,h-.369,.126,.257,.384,.324,C.cliff,.886,.049);
          p.trim.box(.784*k,h-.258,.18,.32,.153,.36,0x846242,.794,.027);
        }
      }
      place(q,p,x+Math.sin(a)*edge-.061,y,z+Math.cos(a)*edge,a);
    }
  }
  const outer=block();
  const size=rear?1.277:1.016;
  alcove(outer,0,.243,0,size*1.83,3.339*size,0x88604b);
  keystone(outer,0,3.316*size,.322,.573*size,.837*size);
  if(rich) {
    highWindow(outer,0,6.771,.018,1.173,2.615,x>0,tint);
    leanTo(outer,0,4.665,.027,size*2.364,1.648);
  }
  const a=yaw+2*PI/n*Math.round((x>0?-1:1)*n/4);
  place(q,outer,x+Math.sin(a)*(edge+.034),y,z+Math.cos(a)*(edge+.034),a);
}

export function newWards(state,buildStreets) {
  const towers=yard(state,'The three ward towers',143,3.963);
  buildStreets(state,(_,args)=>sideTower(towers,args));
  towers.finish();
  flanks(state,1);flanks(state,-1);
  north(state);
}
