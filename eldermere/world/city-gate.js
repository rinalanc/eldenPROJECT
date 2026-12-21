import {PI,TAU,random} from './land.js';
import {Carving} from './carve.js';
import {trail} from './grove.js';
import {yard,block,place,pigment as C} from './city-fabric.js';
import {archway,archivolt,archFill,lancet,slit,band,needle} from './city-mason.js';
import {watchtower,bracketCourse,parapet,highWindow} from './city-towers.js';

// The cut is wider at the crown. A narrow black fissure separates it
// from the arch itself. A shallow shell at its face catches the raking sun.
export function keystone(work,x,y,z,w,h,col=C.clay) {
  const {trim}=work;
  const rim=(off,shade,d)=>[[x-w*(.303-off),y+h*off,z+d,.724*shade],
    [x+w*(.303-off),y+h*off,z+d,.931*shade],
    [x+w*(.572-off),y+h*(1-off),z+d,.991*shade],
    [x-w*(.572-off),y+h*(1-off),z+d,1.203*shade]];
  const a=rim(-.039,.527,-.107),b=rim(-.012,.589,.094),c=rim(.028,.969,.129);
  trim.wall(a,b,C.ebony,.541,false);
  trim.wall(b,c,col,1.016,false);
  trim.face(c,col);
  const rx=w*.247,cy=y+h*.523;
  archFill(trim,x,cy,z+.132,rx,h*.107,h*.134,C.ebony,.734,7);
  for(let j=0;j<4;j++){
    const u=(j-1.5)*w*.082;
    trim.box(x+u,cy+h*.049,z+.138,w*.048,h*.096,.027,C.ash,.892);
  }
  archivolt(trim,x,cy,z+.137,rx,h*.107,h*.134,[[0,.013,.732],[w*.062,.046,1.13],[w*.083,0,.899]],col,7);
}

function innerPortal(state,q) {
  const {nav}=state;
  const col=0x8c644f;
  // Leave the carved bird's profile high above this short parapet.
  // On the reverse a second entrance opens back towards the river.
  archway(q,{x:0,y:7.917,z:-202.091,width:15.481,r:2.851,spring:5.46,
    rise:3.15,top:11.592,depth:2.776,thick:.802,detail:2,n:17,color:col,edge:0xad8765});
  nav.block(0,-201.6,6.4,6.494,8.881,14.25,true);
  q.wall.box(0,3.571,-201,17.322,8.796,6.931,0x654d41,.746);
  for(const s of [-1,1]){
    nav.block(s*5.66,-201.429,5.87,8.278,15.93,7.97);
    q.wall.box(s*5.698,10.512,-202.221,5.381,4.946,2.847,0x624b3b,.942);
    q.trim.box(s*5.793,8.305,-204.641,5.88,.692,.841,C.clay,.764,.119);
  }
  const rear=block(),edge=0xae8b68;
  archivolt(rear.trim,0,7.984,.018,2.848,5.393,3.15,[
    [.024,-.02,.827],[.211,.163,1.139],[.256,.139,.867],[.273,.235,.942],
    [.384,.293,1.033],[.436,.246,.818],[.539,.191,.783],[.556,.316,1.062],
    [.701,.434,1.26],[.896,.227,.76],[1.036,.29,.813],[1.193,.176,.913]],edge,17);
  keystone(rear,0,16.273,.455,1.245,2.312,0x936548);
  for(const s of [-1,1]) {
    const x=s*3.386;
    rear.trim.box(x,13.172,.109,1.252,.353,.723,C.clay,.876,.036);
    rear.trim.box(x,13.386,.197,1.353,.166,.817,C.ash,1.093,.041);
    rear.trim.box(x,8.238,.176,1.268,.583,.891,C.clay,.874,.072);
    rear.trim.box(x,8.579,.211,1.363,.179,.933,edge,.969,.046);
    for(let j=0;j<8;j++){
      const y=8.698+j*.526;
      rear.trim.box(x+s*(j%2?.026:0),y+.237,.139,1.128,.515,.711,C.ash,j%2?.821:.942,.034);
    }
    const u=s*5.873;
    highWindow(rear,u,12.276,.021,1.263,3.338,false,0xa27958);
    rear.trim.box(u,16.389,.041,2.353,.141,.336,edge,.87,.034);
    for(let j=0;j<3;j++)slit(rear,u+(j-1)*.501,16.703,.027,.27,.812);
  }
  bracketCourse(rear,0,18.846,0,15.633,1.105,16,C.clay,false);
  place(q,rear,0,0,-204.871,PI);
  const end=block();
  parapet(end,0,19.56,0,15.789,.942,1.388,1007,0xa07959);
  place(q,end,0,0,-204.769,PI);
}

function shoulder(state,q,side,x,top,r,roof,n,yaw,options={}) {
  const z=x===20.52?-199.5:x===10.64?-201.38:x===51?-201.89:-201.7;
  const start=x<28?4.225:4.912;
  const size=r*Math.cos(PI/n)*1.024;
  watchtower(q,{x:side*x,y:start,z,r:size,h:top-start,roof,n,yaw,colour:side<0?0x956851:0x9c725a,
    slate:side<0?0x4b332e:0x50332c,detail:x>27?0:1,seed:Math.floor(x*196),slitHeight:1.432,
    step:.226,lean:x===10.64?side*.132:0,...options});
  state.nav.trunk(side*x,z,r,top+roof-start,start);
}

function seam(work,x,z,y,h,w,depth,tint) {
  const {wall,trim}=work;
  const row=(v,d,q,light)=>[[x-q,y+v,z+.066,light],[x+q,y+v,z+.066,light],
    [x+q,y+v,z+d,light],[x-q,y+v,z+d,light]];
  const piece=(v,d,a,V,D,b)=>wall.wall(row(v,d,w*a,.837),row(V,D,w*b,1.036),tint,1,false);
  piece(0,depth,.561,h*.521,depth*.849,.533);
  piece(h*.521,depth*.849,.533,h*.591,depth*.556,.472);
  piece(h*.591,depth*.556,.472,h-.373,depth*.392,.456);
  piece(h-.373,depth*.392,.456,h,.095,.468);
  wall.face(row(0,depth,w*.561,.711),tint,.767,true);
  wall.face(row(h,.095,w*.468,1.02),tint);
  trim.box(x,y+h*.507,z+depth*.437,w*1.136,.216,depth*.93,C.clay,.866,.056);
  trim.box(x,y+h-.433,z+depth*.193,w*1.014,.14,depth*.471,C.ash,.876,.027);
}

function wall(state,q,green,side) {
  const {nav}=state;
  const col=side<0?0x9c7359:0x97735a,rnd=random(side<0?419:3173);
  const z=-198.65;
  // Front wall changes height at the two old foundations. On the far
  // side, a covered gallery casts a narrow line of continuous shadow.
  nav.block(side*30.25,-201,45.24,4.87,17,2);
  const spans=[[7.689,20.52,side<0?16.466:17.182],[20.52,40.27,side<0?17.592:16.532],[40.27,52.74,16.927]];
  // One continuous curtain beneath the steps of the parapet. Give the
  // inner and outer faces identical endpoints at both returning towers.
  const front=-198.6515,inner=-202.969,rear=-203.3485,base=1.94;
  const end=(u,a,b)=>{
    const panel=(l,r,offset)=>{
      const lo=a===base?a:a+offset,hi=b+offset;
      q.wall.quad([side*u,lo,l],[side*u,hi,l],[side*u,hi,r],[side*u,lo,r],col,.874);
    };
    panel(front,inner,0);
    panel(inner,rear,.967);
  };
  for(const [i,[a,b,y]] of spans.entries()){
    const x=side*(a+b)*.5,w=b-a;
    const curtain=(l,d,h,v,k)=>q.wall.quad([side*a,l,d],[side*b,l,d],[side*b,h,v],[side*a,h,v],col,k);
    curtain(base,front,y,front,.939);
    curtain(base,front,base,rear,.738);
    curtain(y,front,y,inner,.939);
    curtain(y,inner,y+.967,inner,.741);
    curtain(y+.967,inner,y+.967,rear,.826);
    curtain(base,rear,y+.967,rear,.922);
    end(a,i?spans[i-1][2]:base,y);
    if(i===spans.length-1)end(b,base,y);
    q.trim.box(x,y-.326,z-.08,w+.009,.256,.616,C.clay,.856,.033);
    q.trim.box(x,y-.088,z-.018,w+.016,.144,.752,C.ash,.936,.014);
    parapet(q,x,y+.103,z-.122,w-.081,1.207,1.671,Math.round(a*233),col);
    q.trim.box(x,y-.111,-203.344,w-.143,.316,.386,C.clay,.925,.038);
    q.trim.box(x,y+.963,-203.137,w-.061,.119,.497,C.ash,.764,.025);
  }
  const fronts=[14.783,24.969,31.063,36.749,45.741];
  for(let i=0;i<fronts.length;i++){
    const x=side*fronts[i],h=(i===0?spans[0]:i<4?spans[1]:spans[2])[2];
    const size=i===1&&side===1?1.462:1.083;
    seam(q,x,z-.116,3.247,h-4.082,size,2.026,col);
    if(i===0||i===3)for(let j=0;j<9;j++)
      trail(green,x+rnd(-.631,.621),h-.479+rnd(-.89,.149),z+rnd(.39,.628),rnd(.628,3.461),rnd,C.lichen,.972);
  }
  for(const d of [16.68,27.903,33.877,43.823]) {
    const x=d*side;
    const tall=(side<0&&d>32)||(side>0&&d<30);
    if(tall)lancet(q,x,10.024,z+.028,1.509,4.869,false,1,col,true);
    else {
      slit(q,x,11.956,z+.069,.477,1.736);
      q.trim.box(x,11.778,z+.114,.869,.187,.362,C.clay,.8);
    }
    const back=block();
    for(let i=0;i<2;i++)lancet(back,(i-.5)*1.037,10.74,.031,.681,rnd(2.381,3.063),false,1,0x956b51);
    place(q,back,x-.216,0,-203.353,PI);
  }
}

export function gateward(state) {
  const q=yard(state,'Upper ward of the raven',186,4.086);
  const ivy=new Carving();
  innerPortal(state,q);
  for(const s of [-1,1])wall(state,q,ivy,s);
  // The two halves grew in different centuries. A broad, blunt
  // western shoulder leaves the eye clear above the carved bird.
  shoulder(state,q,-1,10.64,19.743,3.44,0,7,-.106,{tidy:true,detail:2});
  shoulder(state,q,-1,20.52,17.925,3.26,0,4,-.238,{tidy:true});
  shoulder(state,q,-1,40.27,21.907,3.14,5.263,7,.157);
  shoulder(state,q,-1,51,21.766,4.35,0,9,.227);
  shoulder(state,q,1,10.64,23.528,3.44,9.211,4,-.278,{visor:true,tidy:true,detail:2});
  shoulder(state,q,1,20.52,19.925,3.26,0,8,.17);
  shoulder(state,q,1,40.27,23.98,3.14,0,4,-.106);
  shoulder(state,q,1,51,21.47,4.35,6.594,8,.193);
  q.finish();
  state.studio.mount(ivy,'leaf','Tendrils under the parapet',87,false);
}
