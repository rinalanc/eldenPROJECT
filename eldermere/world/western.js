import {PI, random} from './land.js';
import {Carving} from './carve.js';
import {block, yard, place, pigment as C} from './city-fabric.js';
import {archway, archFill, lancet, slit, gable} from './city-mason.js';
import {watchtower, bracketCourse, highWindow} from './city-towers.js';
import {keystone} from './city-gate.js';
import {makeViaduct} from './western-way.js';
import {rock} from './undergrowth.js';
import {strata} from './slate.js';
import {trail} from './grove.js';

// The square donjon catches the light on a single battered shoulder.
// The much taller, thinner shaft rises behind it, gilded only at its tip.
function sunsetFace(q) {
  watchtower(q,{x:-29.44,y:2.01,z:-176.93,r:2.906,h:32.19,yaw:-.398,
    step:.537,colour:0xa0765c,slitHeight:1.53,tidy:true,detail:1,seed:79,lean:.141});
  watchtower(q,{x:-27.09,y:10.41,z:-182.97,r:1.518,h:30.998,yaw:-.414,
    roof:9.972,colour:0x9e7959,slate:0x523434,slitHeight:1.137,
    tidy:true,detail:1,seed:503,lean:.241});
  watchtower(q,{x:-19.341,y:-1.37,z:-175.486,r:1.737,h:30.365,yaw:-.498,
    step:.347,colour:0xad7659,roof:5.019,slate:0x563839,slitHeight:1.457,
    tidy:true,detail:1,seed:557,lean:-.148});
  // A small stone sentry's seat nested in the left embrasure.
  const cap=block();
  cap.trim.box(0,.718,0,.207,1.216,.33,C.ash,.77);
  cap.trim.box(.458,.718,0,.207,1.216,.33,C.ash,.77);
  cap.trim.prism(.228,1.353,0,.678,.044,.664,C.cliff,4,.793,PI*.25);
  cap.trim.prism(.228,2.003,0,.116,.021,.536,C.copper,6,.671);
  place(q,cap,-30.432,34.49,-175.093,-.31);
  // The high hall spans the entry. Its very few tall openings are set
  // into a fine dark reveal below a timber sleeping chamber.
  const colour=0x956349;
  q.wall.box(-23.562,18.572,-179.37,7.704,14.836,9.144,colour,.911);
  q.wall.box(-24.09,10.076,-179.265,5.552,2.184,8.798,colour,.861);
  q.trim.box(-23.562,25.914,-179.37,7.931,.397,9.369,C.clay,.813,.097);
  q.trim.box(-23.562,26.168,-179.37,8.176,.153,9.651,C.chalk,.812,.044);
  bracketCourse(q,-23.381,25.68,-174.781,6.226,.846,9,colour,false);
  const sleeping=block();
  gable(sleeping,0,0,0,9.708,7.913,3.794,0x583434,colour);
  place(q,sleeping,-23.562,26.271,-179.37,PI*.5);
  for(const u of [-1,1]){
    const x=-23.385+u*.897;
    slit(q,x,22.371,-174.781,.661,1.669);
    slit(q,x,16.359,-174.781,.317,2.521);
    q.trim.box(x,21.939,-174.693,1.052,.277,.428,C.ash,.719,.052);
    q.trim.box(x,21.696,-174.726,.662,.179,.382,C.ash,.52,.036);
  }
  const box=block();
  box.wall.box(0,.432,-.042,2.384,.852,1.174,0x76543d,.729);
  for(const u of [-.754,0,.754]){
    box.trim.box(u,.39,.571,.523,.474,.124,0x412e23,.645,.038);
    box.trim.box(u,.422,.631,.289,.293,.116,0x875b45,.751,.028);
  }
  box.trim.box(0,.826,0,2.569,.177,1.494,0x9b6747,.811,.055);
  box.trim.box(0,-.065,0,2.427,.188,1.379,0x926c47,.797,.051);
  for(const side of [-1,0,1]) {
    const x=side*.836;
    box.trim.box(x,-.411,0,.403,.561,1.229,0x906340,.83);
    box.trim.box(x,-.787,-.198,.312,.399,.712,0x7f6349,.79);
  }
  place(q,box,-23.975,15.603,-174.584);
  // The court end is the actual north elevation, also seen from the
  // cathedral rampart and the upper landing at the end of the walk.
  const rear=block();
  for(const i of [-1,0,1])
    lancet(rear,i*2.056,19.869,.011,1.112,i===0?4.191:3.607,false,1,colour,true);
  rear.trim.box(0,19.518,.013,7.831,.255,.471,C.ash,.817);
  rear.trim.box(0,18.962,.039,7.957,.621,.431,C.cliff,.768,.047);
  place(q,rear,-23.562,0,-183.94,PI);
}

// The old entrance was once a freestanding arch. A shallow second
// screen of stone carries the projecting edge of the room above it.
// The two courses return over the side cheeks of the arch.
function lintel(q) {
  const x=-24.14,z=-173.673,tint=0x815d46;
  const head=block();
  const lip=0xa17c57;
  bracketCourse(head,0,11.673,0,6.887,.793,9,tint,false);
  head.trim.box(0,12.057,-.354,7.237,.103,1.79,lip,.74,.029);
  head.trim.box(0,12.273,-.476,7.117,.387,1.824,tint,.678,.067);
  head.trim.box(0,12.48,-.525,7.323,.119,2.227,0x98835d,.899,.032);
  // A narrow slot cut through the lintel, seen in deep shadow.
  for(const s of [-1,1]){
    const u=s*2.714;
    const pier=0x785a43;
    head.wall.box(u,9.986,-.113,.838,2.291,.704,pier,.836);
    head.trim.box(u,11.063,.033,.992,.204,.722,lip,.79,.027);
    head.trim.box(u,11.272,.011,1.063,.244,.917,pier,.784,.029);
    head.trim.box(u,8.817,.008,.911,.211,.588,lip,.927,.051);
    head.trim.box(u,8.622,.023,.831,.167,.473,tint,.754,.038);
    slit(head,u,9.392,.262,.271,.941);
  }
  const key=block();
  keystone(key,0,9.558,.311,.759,1.041,0x9f7753);
  key.trim.box(0,10.652,.056,.959,.197,.536,lip,.809,.043);
  place(head,key);
  for (const sign of [-1,1]) {
    // The corner blocks project further at the top. Exposed inclined
    // faces carry light along the spring of the arch.
    const u=sign*3.347;
    head.trim.box(u,8.557,-.264,.487,4.814,.737,tint,.659,.024);
    for(const [h,w,reach,shade] of [[9.027,.52,.231,.641],[10.437,.617,.432,.769],[11.343,.681,.537,.843]])
      head.trim.box(u,h,-.047,w,.194,reach,lip,shade,.021);
  }
  place(q,head,x,0,z);
}

// A small window in the wall below the stair. Its two narrow lights
// are held by pewter cames. An oak spindle bridges the interrupted
// mullion and carries a worn bronze sun towards the foot of the arch.
function sunWindow(q) {
  const screen=block();
  highWindow(screen,0,0,0,1.636,2.616,false,0xaf7d5b);
  for(const side of [-1,1]){
    const cx=side*.375;
    archFill(screen.glass,cx,.176,.049,.237,1.077,.391,
      side<0?0x956337:0x475541,.739,8);
    for(let j=0;j<7;j++) {
      const y=.149+.168*j,d=.021,u=side*(j%2?.217:-.217);
      screen.iron.rod([cx+u,y,.074],[cx-u,y+.198,.074],d,C.ebony,4);
      screen.iron.rod([cx-u,y,.074],[cx+u,y+.198,.074],d,C.ebony,4);
    }
    screen.oak.rod([cx,.136,.078],[cx,1.536,.078],.029,0x452318,5);
    for(const a of [-1,1]){
      screen.iron.rod([cx+a*.211,.183,.069],[cx+a*.211,1.193,.069],.041,C.ebony,5);
      screen.iron.rod([cx+a*.211,1.193,.069],[cx,1.565,.069],.041,C.ebony,5);
    }
    for(const v of [.237,.879,1.161])
      screen.iron.rod([cx-.271,v,.064],[cx+.271,v,.064],.027,C.ebony,4);
  }
  screen.trim.box(0,1.286,.112,.189,2.434,.207,0x724a37,.796,.043);
  screen.trim.box(0,1.856,.044,.611,.19,.279,0x7f513c,.889,.036);
  screen.oak.rod([0,-.006,.211],[0,1.936,.211],.042,0x452719,6);
  const center=1.316;
  const mark=(a,r,z)=>[Math.cos(a)*r,center+Math.sin(a)*r,z];
  for(const [r,w,tint] of [[.463,.046,0x654330],[.404,.024,0x9d6a44],[.155,.033,0xba8953]]){
    const ring=Array.from({length:25},(_,i)=>[...mark(i*PI/12,r,.247),w]);
    screen.gilt.tube(ring,tint,5);
  }
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    screen.gilt.triangle(mark(a-.179,.142,.246),mark(a,.337+(j%2?.055:-.039),.244),
      mark(a+.179,.142,.246),0x96603d,j%2?.882:1.097);
    screen.glass.triangle(mark(a,.137,.259),mark(a+PI/8,.137,.259),
      [0,center,.303],0xd37f37,.765);
  }
  screen.trim.box(0,-.204,.016,2.271,.111,.574,C.cliff,.833,.048);
  place(q,screen,-24.14,5.295,-182.739);
}

function innerGate(state,q) {
  const {nav,cityLamps}=state;
  // Actual empty portal above a narrow stair. Both rims are cut. Pieces
  // facing the northern courtyard keep their own contrasting silhouette.
  archway(q,{x:-24.14,y:3.083,z:-173.702,width:7.024,r:1.993,spring:3.927,
    rise:2.308,top:9.422,depth:1.828,thick:.621,detail:2,n:12,color:0x805a45,edge:0xa47e58});
  lintel(q);
  const centre=-24.14;
  for(const s of [-1,1]){
    const x=centre+s*2.871;
    q.wall.box(x,2.962,-174.59,1.65,.424,2.21,C.ash,.663);
    q.trim.box(x,3.124,-174.532,1.805,.239,2.3,C.chalk,.917,.052);
    q.wall.box(x,7.583,-177.21,1.527,6.182,3.531,0x94634a,.96);
    q.trim.box(x,7.132,-177.143,1.711,.213,3.513,C.clay,.92);
    nav.block(x,-176.62,1.642,5.28,10.861,0);
    const jamb=block();
    lancet(jamb,0,0,0,.714,1.654,s===1?0xb66b36:false,2,C.ash);
    if(s===1){
      for(const u of [-.196,0,.196]){
        const tip=u===0?1.534:1.216;
        jamb.iron.rod([u,.016,.047],[u,tip,.047],.022,C.ebony,5);
      }
      for(let i=0;i<3;i++){
        const h=.521*i+.102;
        const key=[[0,h,.063],[.219,h+.242,.063],[0,h+.477,.063],[-.219,h+.242,.063]];
        for(let j=0;j<4;j++)jamb.iron.rod(key[j],key[(j+1)%4],.019,C.ebony,4);
      }
    }
    place(q,jamb,x-s*.777,5.28,-177.343,-s*PI*.5);
  }
  nav.block(-24.314,-174.63,5.11,1.78,28.05,8.612,true);
  nav.block(-24.09,-179.7,5.623,8.24,25.367,9.002,true);
  nav.block(-20.419,-179.7,1.79,8.24,17.367,11.172,true);
  q.wall.box(-29.34,5.256,-181.509,6.706,16.26,7.13,C.cliff,.832);
  q.wall.box(-29.34,16.198,-182.05,6.66,5.825,6.411,0x936e56,.981);
  q.wall.box(-24.24,5.79,-184.235,4.84,10.216,2.937,C.cliff,.969);
  q.trim.box(-24.24,10.746,-184.235,5.23,.275,3.351,C.ash,.934,.041);
  q.trim.box(-24.24,10.511,-184.235,5.076,.153,3.173,C.ash,.809);
  q.wall.box(-19.909,5.67,-183.51,2.443,7.213,1.456,0x94634a,.934);
  q.trim.box(-19.893,9.163,-183.51,2.447,.278,1.624,C.clay,.948,.036);
  nav.block(-29.731,-181.773,7.244,6.914,20,0);
  nav.block(-23.918,-184.266,5.179,3.146,11.236,0);
  nav.block(-19.861,-183.607,2.444,1.671,9.421,0);
  nav.block(-19.42,-175.256,4.131,4.278,28,-1.381);
  nav.block(-29.37,-176.842,6.825,6.773,34,-.217);
  // Low Romanesque ribs visible in the first chamber, with an opening
  // at the east end looking out along the river.
  for(const z of [-176.317,-178.911]) {
    archway(q,{x:centre,y:4.132,z,width:4.659,r:1.834,spring:3.112,rise:1.811,
      top:5.366,depth:.461,thick:.274,detail:1,n:9,color:0x70503f,edge:C.ash});
  }
  sunWindow(q);
  cityLamps.push({x:-24.391,y:6.422,z:-182.039,radius:4.02,color:0xffad56},
    {x:-22.6,y:6.168,z:-177.343,radius:3.79,color:0xf08a39});
}

function cliff(state) {
  const out=new Carving(),leaves=new Carving(),rnd=random(6914);
  // Dark shale descends from the western buttress to the head of
  // the burn. The taper along the riverbank is visible under each span.
  for(let i=0;i<16;i++){
    const a=PI*i/15;
    const x=-32.837-rnd(2.59,6.53)*Math.sin(a),z=-180.46+10.753*Math.cos(a);
    const w=rnd(3.151,5.278),h=rnd(17.18,25.75),d=rnd(3.561,6.637);
    rock(out,rnd,x,-6.611,z,w,h,d,0x765440,8,true,-.724);
    state.nav.obstacle(x-.317,z,w*.911,h,-6.611);
  }
  for(const [x,z,r,h,d,lean] of [
      [-30.11,-172.03,3.37,22.592,4.35,-1.03],[-29.643,-169.62,2.681,17.39,4.181,-1.44],
      [-28.49,-165.81,1.794,12.15,2.393,-1.236],[-27.875,-173.12,1.64,15.41,2.89,-.89],
      [-19.52,-172.915,2.145,13.571,3.147,.517],[-17.33,-173.16,2.471,16.14,4.06,.49],
      [-17.275,-177.41,2.121,12.283,1.517,.532],[-15.53,-172.866,1.933,10.591,2.98,.12],
      [-19.055,-170.887,1.923,10.461,3.024,.139],[-18.784,-167.298,1.379,9.053,2.923,.14],
      [-29.916,-183.136,3.598,23.413,2.94,-1.33]]){
    rock(out,rnd,x,-6.43,z,r,h,d,0x755241,9,true,lean);
    state.nav.obstacle(x,z,r*.908,h,-6.43);
  }
  for(const [x,z,y,w] of [[-25.831,-173.429,10.768,1.41],[-21.832,-173.453,8.518,1.539],
    [-27.65,-171.831,9.716,2.212],[-17.356,-174.38,11.364,.956]]){
    for(let i=0;i<9;i++)trail(leaves,x+rnd(-.625,.624),y+rnd(-1.31,.991),z+rnd(-.26,.26),rnd(.537,3.725),rnd,0x767246,w*.78);
  }
  strata(state.studio,out,'Shale at the head of the burn',168,true);
  state.studio.mount(leaves,'leaf','Bramble over the stair',84,false);
}

export function makeWest(state) {
  makeViaduct(state);
  const q=yard(state,'The western high keep',214,5.481);
  sunsetFace(q);
  innerGate(state,q);
  q.finish();
  cliff(state);
}
