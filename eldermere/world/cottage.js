import * as THREE from 'three';
import {PI,smooth,mix,random} from './land.js';
import {Carving,glaze} from './carve.js';
import {halo,bentStock} from './mill-stock.js';
import {timber,mountJoint,bay,oak,peat,tawny,edge,lead,brass} from './joinery.js';
import {loft} from './mill-loft.js';
import {crossGable,dovecote} from './mill-gables.js';
import {doorLeaf,casement,entryHood,pots,kitchenWindow} from './mill-craft.js';

const deep=0x49301d;
// The houses on the two sides of the water were limewashed in
// different seasons. Cooler slates face the surviving red pantiles.
const plaster=[0xbb9061,0xd0ae75,0xb5ab78,0xd99861,0xe5c38c,0xcaa574,0xcf9864,0xc2bc8d];
const slates=[0x75392f,0x472824,0x384746,0x6c2e22,0x8a2b21,0x24403d,0x4a2922,0x66332d];
const lichen=[0xbe6537,0xa47742,0x78845d,0xb74b25,0xc9592b,0x6c815a,0xb25235,0xc56e38];
const crests=[1,0,3,2,0,3,1,2];
const glassURL=new URL('../assets/hearths.webp',import.meta.url);

// Cut tiles individually where the roof sweeps down toward the wall.
// A dark underlayer remains between courses and under the chipped corners.
function shingles(o,w,d,h,q,drift) {
  const {roof,tile,wood,thin,rnd}=o;
  const run=w+.694,len=d+.977;
  const m=Math.round(len/.438),n=Math.round(Math.hypot(q,run)/.323);
  const sag=(t,v)=>.157*Math.sin(v*PI)*(1-.4*t)+.319*Math.sin(t*PI);
  const red=slates[o.id],dye2=lichen[o.id];
  const step=(s,t,v,pad=0)=>[drift*(1-t)+s*run*t,h+q*(1-t)-sag(t,v)-.263*t+pad,.494-v*len];
  for(const v of [.001,.996]){
    const p=Array.from({length:19},(_,i)=>step(Math.sign(i-9),Math.abs(i-9)/9,v,-.04));
    bentStock(wood,p,.217,.12,deep);
    const s=v<.5?1:-1;
    for(let i=1;i<p.length-1;i++){
      const [x,y,z]=p[i];
      thin.rod([x,y,z+s*.051],[x,y,z+s*.079],.027,brass,5,.019);
    }
  }
  for(const s of [-1,1]){
    roof.surface(0x503325,6,6,(t,v)=>[...step(s,t,v),.754],s<0);
    for(let i=0;i<n;i++){
      const a=(i-.086)/n;
      for(let j=0;j<=m;j++){
        const b=(i+1+rnd(-.086,.097))/n,start=(j-(i%2)*.5)/m;
        const c=Math.max(0,start),e=Math.min(1,start+1/m);
        if(c>=1)continue;
        const f=(t,v,l)=>[...step(s,t,v,.055+(t-a)*.094*n),l];
        const v0=c+.00065,v1=e-.0013;
        const tone=rnd(.71,1.167);
        const moss=.74*Math.sin(a*17.66+c*14.31)+.43*Math.cos(.393*i-j*.45)+rnd(-.31,.31);
        const pigment=moss>.963?glaze(red,0x848334,rnd(.41,.92)):glaze(red,dye2,rnd(.04,.78));
        const r=f(b-.019/n,v0,1.12),l=f(b,v1,.918);
        tile.quad(f(a,v0,.54),f(a,v1,.604),l,r,pigment,tone);
        tile.quad(r,l,[l[0],l[1]-.071,l[2],.35],[r[0],r[1]-.081,r[2],.48],red,tone);
      }
    }
    for(const t of [.066,.266,.48,.714,.94]) {
      const ptr=step(s,t,.044,-.067);
      const end=step(s,t,.991,-.067);
      timber(wood,ptr,end,.128,tawny,.12);
    }
    timber(wood,step(s,1,0,-.082),step(s,1,1,-.082),.18,deep,.165);
  }
  const ridge=Array.from({length:19},(_,i)=>[...step(1,0,i/18,.084),.164,.911,.878]);
  wood.tube(ridge,red,7);
  for(let j=1;j<ridge.length;j++)tile.rod(ridge[j-1],ridge[j],.181,j%3?red:dye2,7,.151,.91);
}

// Leaded lights use different regions of a circular four-portrait plate.
// Ordinary lights are left as small lozenges one can see from the highway.
function pane(o,at,W,H,motif=-1,dormer=false,planter=false) {
  const {wood,thin,glass,fire}=o;
  const [x,y,z,s=0]=at;
  const p=bay(x,y,z,s),r=W*.5,h=H*.5;
  const post=(a,b,d,col,size)=>timber(wood,p(...a,d),p(...b,d),size,col,size);
  wood.box(x,y,z,W+.163,H+.14,.121,deep,.83,0,s);
  const luminous=motif>=0?glass:fire;
  const point=(u,v)=>{
    const a=(u-.5)*W,b=(v-.5)*H;
    const ux=motif<0?u:.5*(motif%2)+.009+.482*u;
    const vy=motif<0?v:(motif>1?0:.5)+.01+.48*v;
    return [...p(a,b,.084),1,ux,vy];
  };
  luminous.quad(point(0,0),point(1,0),point(1,1),point(0,1),motif>=0?0xffffff:0xffbf5b);
  if(motif<0){
    for(let k=-6;k<=6;k++){
      const t=k*.363;
      const u=Math.max(-r,(-h-t)*.66),v=Math.min(r,(h-t)*.66);
      if(v<=u)continue;
      for(const a of [-1,1]){
        thin.rod(p(a*u,u/.66+t,.097),p(a*v,v/.66+t,.097),.013,lead,4);
      }
    }
    if(W>.92)post([0,-h],[0,h],.135,oak,.067);
  }
  for(const i of [-1,1]) {
    post([-r-.087,i*h],[r+.087,i*h],.108,tawny,.104);
    post([i*r,-h],[i*r,h],.112,oak,.086);
  }
  const sill=p(0,-h-.118,planter?.151:.067);
  wood.box(...sill,W+.298,.157,planter?.437:.347,tawny,.879,.021,s);
  if(!dormer)for(const q of [-1,1]){
    timber(thin,p(q*(r-.039),-h-.389,-.01),p(q*(r-.039),-h-.16,.197),.122,deep,.101);
  }
  const loc=o.P(...p(0,0,.21));
  o.lamps.push(Object.assign(new THREE.Vector3(...loc),{delay:o.delay,house:o.id,yaw:o.yaw+s}));
}
function chimney(o,x,h,z,high) {
  const {stone,thin,rnd}=o;
  stone.box(x,h+high*.5,z,.778,high,.763,0x685645,.94,.079);
  for(let j=0;j<Math.floor(high/.237);j++){
    const w=rnd(.41,.557),s=j%2?-1:1;
    for(let a=0;a<2;a++){
      const d=a?.881-w:w;
      const px=x+(a?s:-s)*(.881-d)/2;
      const shade=rnd(.687,1.18);
      stone.box(px,h+.119+.238*j,z,d-.009,.222,rnd(.827,.895),j%3?0x935630:0x8c7457,shade,.036);
    }
  }
  stone.box(x,h+high-.058,z,.991,.198,.989,0x765541,.98,.075);
  stone.box(x,h+high+.103,z,.927,.145,.918,0x573a33,.83,.042);
  thin.box(x,h+high+.178,z,.634,.014,.596,0x170f0c);
  const pot=pots(o,x,h+high+.174,z);
  const p=Object.assign(new THREE.Vector3(...o.P(x,h+high+.201+pot,z)),{delay:o.delay,house:o.id});
  o.chimneys.push(p);
}

function threshold(o,x,moving) {
  const {thin,wood,stone,fire,c}=o;
  for(const s of [-1,1]){
    wood.box(x+s*.879,1.171,.104,.183,2.512,.301,oak,.94,.034);
    stone.box(x+s*.891,.227,.139,.314,.497,.367,0x827258,.93,.039);
    timber(wood,[x+s*.865,1.81,.14],[x+s*.43,2.287,.139],.108,deep,.263);
  }
  wood.box(x,2.371,.132,2.16,.201,.344,deep,.93,.054);
  timber(wood,[x-1.021,2.449,.254],[x+1.022,2.449,.254],.076,tawny,.09);
  const door=doorLeaf(o,crests[o.id]);
  if(!moving){
    thin.append(door,x-.789,0,.109);
    return;
  }
  const slot=c.mill.doors[o.id];
  const shutter=mountJoint(c,door,'milltimber','A door by the landing',...o.P(x-.789,0,.002),68,true);
  shutter.rotation.y=o.yaw;shutter.updateMatrix();
  c.flows.push((dt,t,age,lit)=>{
    const f=age<0&&lit?1:smooth(slot.delay,slot.delay+.563,age);
    shutter.rotation.y=o.yaw+1.524*f;
    shutter.updateMatrix();
  });
  // A little depth inside each door. Warm wall, shelves, tile stove
  // and settling bench are well behind the passing lantern bearer.
  stone.box(x,-.073,-1.317,2.198,.136,2.866,0x897152,.773);
  wood.box(x,1.22,-2.702,2.166,2.472,.23,0x986639,.84);
  for(const s of [-1,1])wood.box(x+.981*s,1.237,-1.533,.136,2.611,2.988,0x774124,.79);
  wood.box(x,2.315,-1.593,2.141,.215,3.006,tawny);
  for(const y of [1.22,1.732]) {
    thin.box(x,y,-2.372,1.89,.066,.392,peat);
    for(let j=0;j<4;j++) {
      const q=x+.099+.222*j;
      thin.turn(q,-2.304,[[y+.032,.046,.69],[y+.154,.081],[y+.211,.036],[y+.265,.041]],
        j%2?0x998450:0xb06b37,6);
    }
  }
  wood.box(x+.233,.296,-2.029,1.391,.149,.459,oak);
  for(const a of [-.341,.812])wood.box(x+a,.154,-2.036,.123,.31,.355,deep);
  stone.box(x-.548,.494,-2.207,.588,.988,.703,0x98512d,.93,.067);
  thin.box(x-.543,.526,-1.828,.434,.517,.097,peat);
  fire.box(x-.543,.518,-1.77,.347,.402,.047,0xff7320);
  for(let i=-1;i<=1;i++)thin.box(x-.543+i*.097,.506,-1.742,.028,.436,.018,lead);
}
function lowerWalls(o,w,d,moving,mill,door) {
  const {stone,wood,rnd}=o;
  const ash=0x857154;
  const base=mill?-.991:o.id===6?-1.473:-.687;
  const height=2.442;
  const y=(height+base)/2;
  if(moving){
    for(const s of [-1,1]) {
      stone.box(s*(w+.818)*.5,y,-d/2,w-.818,height-base,d,ash,.873,.049);
    }
    stone.box(0,y,-.5*(d+2.89),1.709,height-base-.034,d-2.919,ash);
  }else{
    stone.box(0,y,-d*.5,2*w,height-base,d,ash,.823,.076);
  }
  const block=(lo,hi,a,b,z,yaw)=>{
    const n=Math.max(1,Math.ceil((hi-lo)/.927));
    const p=bay(0,0,0,yaw);
    let back=lo;
    for(let j=0;j<n;j++){
      const end=j===n-1?hi:mix(lo,hi,(j+rnd(.782,1.142))/n);
      const tint=glaze(0x72614f,0xb8a177,rnd(.11,.793));
      const point=p((back+end)/2,(a+b)/2,z-.044);
      stone.box(...point,end-back-.016,b-a-(yaw?.037:.019),rnd(.158,.282),tint,rnd(.73,1.14),.033,yaw+rnd(-.016,.016));
      back=end;
    }
  };
  {
    const n=o.id===6?9:7;
    for(let i=0;i<n;i++){
      const a=mix(base,height,i/n),b=mix(base,height,(i+1)/n);
      block(-w,door-.819,a,b,0,0);
      block(door+.819,w,a,b,0,0);
      for(const side of [-1,1]){
        if(o.id<4||o.id===5&&side>0||o.id===6&&side<0||o.id===7) {
          for(const u of [0,d-.752]){
            stone.box(side*(w+.008),(a+b)*.5,-u-.35,.213,b-a-.041,.783,ash,rnd(.8,1.22),.051);
          }
        }else{
          block(side>0?0:-d,side>0?d:0,a,b,w,side*PI/2);
        }
      }
    }
  }
  threshold(o,door,moving);
  wood.box(0,2.434,-d*.5,2*w+.296,.262,d+.33,deep,.95,.051);
  for(let j=-3;j<=3;j++) {
    const x=j*(w-.094)/3;
    timber(wood,[x,2.379,-.177],[x,2.46,.431],.193,tawny,.159);
    timber(wood,[x,2.086,.064],[x,2.474,.371],.122,oak,.102);
  }
}
function upperWalls(o,w,d,h,rise,drift) {
  const {wood,thin,wall}=o;
  const color=glaze(plaster[o.id],o.id%2?0xac835d:0x9c7752,o.rnd(.071,.213));
  const ledge=.181;
  wall.box(0,(h+2.481)*.5,-d*.5,w*2+.184,h-2.448,d+.382,color,.915,.028);
  const crown=[drift,h+rise-.107];
  for(const v of [.16,-d])wall.triangle([-w,h-.166,v],[w,h-.166,v],[...crown,v],color,.94);
  for(const v of [ledge,-d-.198]){
    timber(wood,[-w-.15,h,v],[w+.157,h,v],.223,deep,.256);
    bentStock(wood,[[-w,h-.07,v],[drift,h+rise-.018,v],[w,h-.07,v]],.198,.207,oak);
    timber(wood,[0,h-.091,v],[drift,h+rise-.16,v],.19,oak,.183);
    timber(wood,[-w*.576,h+rise*.416,v],[w*.563,h+rise*.416,v],.123,oak,.152);
    for(const s of [-1,1]){
      timber(wood,[s*w,2.371,v],[s*(w+.09),h+.15,v],.206,deep,.217);
      timber(wood,[s*w*.586,h,v],[s*w*.589,h+rise*.411,v],.109,deep,.161);
      timber(wood,[s*w*.219,h+.054,v],[s*w*.498,h+rise*.39,v],.079,oak,.144);
      timber(wood,[s*w*.437,2.447,v],[s*w*.437,h,v],.136,oak,.209);
      timber(wood,[s*w*.514,2.464,v],[s*w*.99,h-.073,v],.149,oak,.172);
      timber(wood,[s*w*.829,h-.046,v],[s*w*.987,h-.617,v],.106,oak,.154);
      if(v>0) {
        for(const a of [.436,.991])thin.rod([s*w*a,h,v+.081],[s*w*a,h,v+.136],.029,brass,6,.023);
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*(w+.098);
    const n=3;
    for(let j=0;j<=n;j++){
      const z=-d*j/n;
      timber(wood,[x,2.511,z],[x,h,z],.116,oak,.151);
      if(j!==1&&j<n)timber(wood,[x,2.477,z],[x,h,z-d/n+.1],.122,oak,.133);
    }
    timber(wood,[x,h-.015,.248],[x,h-.015,-d-.26],.189,deep,.192);
  }
}

function owl(o,x,y,z){
  const {thin:f,fire}=o;
  const b=new Carving();
  // Barn owl weather-vane. Three irregular feather rows wrap the
  // chest and cover the sockets between the long folded wings.
  b.turn(0,0,[[0,.074],[.112,.203],[.417,.264],[.676,.188],[.807,.136]],0x9a612d,11);
  b.turn(0,.06,[[.601,.136],[.704,.234],[.867,.239],[.95,.173],[.992,.016]],0xc4863e,11);
  for(const s of [-1,1]){
    b.tube([[s*.122,.178,-.028,.07],[s*.166,.519,-.084,.116],[s*.241,.649,-.031,.079],
      [s*.271,.473,-.107,.095],[s*.213,.106,-.243,.079],[s*.131,-.137,-.356,.008]],oak,7);
    b.tube([[s*.101,.867,.079,.105],[s*.204,.942,.071,.062],[s*.264,1.042,.049,.004]],tawny,6);
    b.rod([s*.102,.83,.181],[s*.103,.829,.296],.097,peat,9,.084);
    halo(b,s*.102,.829,.281,.082,.018,brass,'z',12);
    const pupil=[x+s*.102,y+.828,z+.297];
    fire.rod(pupil,[pupil[0],pupil[1],pupil[2]+.013],.036,0xffb739,7,.019);
    b.rod([s*.091,.132,0],[s*.081,.009,.145],.033,brass,5);
    b.tube([[0,.841,.313,.034],[s*.102,.924,.266,.037],[s*.19,.95,.176,.007]],edge,5);
  }
  b.rod([0,.82,.276],[0,.709,.352],.041,brass,5,.003);
  for(let j=0;j<3;j++)for(let k=-2;k<=2;k++){
    const u=k*.405+.119*(j%2),h=.627-j*.139;
    const p=a=>[.252*Math.sin(a+u),h-Math.cos(a*6)*.073,.251*Math.cos(a+u),.01];
    b.tube([p(-.157),p(0),p(.157)],0xdfa75d,4);
  }
  f.append(b,x,y,z);
}
// The bank falls sharply in front of the wheel house and dovecote.
// Deep footings carry the flagstones and the goods standing on them.
function forecourt({id,stone}){
  const court=id===4;
  const rnd=random(48111+id);
  const x0=court?-2.547:.929,x1=court?2.443:2.522;
  const z0=-.094,z1=court?1.779:1.042;
  const rows=court?2:1,cols=court?6:2;
  const colors=[0x8e7358,0xae9470,0x86755b,0x9d7958];
  const deep=court?-1.084:-1.638;
  stone.box((x0+x1)/2,(deep-.068)/2,(z0+z1)/2,x1-x0-.158,-deep-.068,z1-z0-.162,0x66563f,.853,.086);
  for(let i=0;i<rows;i++){
    const z=mix(z0,z1,(i+.5)/rows),d=(z1-z0)/rows;
    let x=x0;
    for(let j=0;j<cols;j++){
      const end=j===cols-1?x1:mix(x0,x1,(j+rnd(.879,1.15))/cols);
      const h=rnd(.163,.211);
      stone.box((x+end)/2,.009-h/2,z,end-x-.014,h,d-.021,colors[(j+i)%4],rnd(.931,1.16),rnd(.031,.068));
      x=end;
    }
  }
  for(let j=0;j<(court?2:3);j++){
    const y=-.306-j*.314;
    for(let k=0;k<rows;k++){
      const d=(z1-z0)/rows;
      stone.box(x1-.206,y,z0+d*(k+.5),rnd(.27,.343),.302,d-.046,colors[(k+j)%4],.812,.042);
    }
    const w=(x1-Math.max(x0,.608)-.314)/2;
    for(let k=0;k<2;k++){
      stone.box(x1-.314-w*(k+.5),y,z1-.179,w-.024,.293,rnd(.263,.317),colors[(k+j+1)%4],.88,.043);
    }
  }
}
function porch(o,door,w=1.62){
  const {wood,tile,rnd}=o;
  const h=3.266;
  for(const s of [-1,1]){
    const x=door+(s<0?-1.143:w);
    wood.box(x,1.118,1.424,.188,2.38,.191,deep,.91,.024);
    timber(wood,[x,2.089,1.441],[x,h,.122],.141,oak,.171);
    timber(wood,[x,1.679,1.427],[x,2.596,.511],.113,oak,.16);
    timber(wood,[x,1.716,1.426],[x-.384*s,2.146,1.421],.099,oak,.127);
  }
  timber(wood,[door-w-.187,2.136,1.424],[door+w+.187,2.136,1.424],.173,tawny,.157);
  const p=(u,v,f)=>[door+(u-.5)*(w*2+.57),h-1.17*v-.106*Math.sin(v*PI)+f,-.204+1.91*v];
  wood.quad(p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),peat);
  for(let j=0;j<8;j++)for(let i=0;i<10;i++) {
    const a=i/10,b=a+.098,v=j/8,u=v+.139;
    tile.quad(p(a,v,.013),p(b,v,.02),p(b,u,.085),p(a,u,.071),glaze(0x813623,0xb45836,rnd(.16,.97)),rnd(.73,1.192));
  }
}
const groups=['stone','wall','wood','thin','roof','tile'];
function cottage(c,g,settings,atlas) {
  const {studio,nav,mill}=c;
  const [id,x,y,z,yaw,plotWidth,d,h,q,drift,delay]=settings;
  // Keep the plot, doors and footpaths where they were surveyed. The
  // mill is set back inside that plot so the wheel clears its shutters.
  const w=id===4?plotWidth-.229:plotWidth;
  const P=bay(x,y,z,yaw),large=id===4||id===5;
  const o={id,c,x,y,z,yaw,P,delay,chimneys:mill.chimneys,lamps:mill.windows,rnd:random(938+id*811)};
  for(const key of [...groups,'glass','fire'])o[key]=new Carving();
  const moving=id<4;
  const front=moving?0:id===4?-.136:-.894;
  lowerWalls(o,w,d,moving,id===4,front);
  if(id===4||id===6)forecourt(o);
  upperWalls(o,w,d,h,q,drift);
  shingles(o,w,d,h,q,drift);
  const near=id===4;
  const width=large?1.214:1.011;
  const upper=(h+2.547)*.5;
  pane(o,[0,upper,.231],width,width,crests[id]);
  casement(o,upper,width,h);
  if(id===1||id===2||id===6||id===7)entryHood(o,front);
  if(!large){
    const seat=kitchenWindow(id,w);
    if(moving)pane(o,[-seat.x,1.375,.115],.847,1.061);
    pane(o,[seat.x,seat.y,seat.z],seat.width,seat.height,-1,false,true);
  }else if(id===5)pane(o,[w*.618,1.766,.115],.847,.775);
  if(large||!moving){
    const side=near?1:-1;
    pane(o,[side*(w+.119),upper,-d*.487,side*PI/2],.922,.984);
    pane(o,[drift*.147,h+.616,.233],.424,.643,-1,true);
  }
  if(id===5)pane(o,[-w-.092,1.436,-d*.554,-PI/2],1.32,1.08);
  if(near){
    loft(o,d,h-.581);
    owl(o,drift,h+q+.199,.462);
    porch(o,front);
    const xx=w+.111;
    for(const t of [.153,.872])pane(o,[xx,upper,-d*t,PI/2],.478,.927);
    o.thin.box(xx,1.818,-3.047,.126,1.059,1.313,deep);
    halo(o.thin,xx+.069,1.831,-3.047,.358,.058,lead,'x',20);
  }
  if(near)crossGable(o,w,d,h,1,.492,1);
  if(id===5)crossGable(o,w,d,h,-1,.493,.877);
  if(id===6)dovecote(o,drift,h+q,-1.16);
  const side=id%2?1:-1;
  chimney(o,side*w*(near?.447:.57),h+q*.24,-d*.503,q*.921);
  for(const key of groups)g[key].append(o[key],x,y,z,yaw);

  const tint=new THREE.Color();
  const glasses=[];
  for(const [key,map] of [['glass',atlas],['fire',null]]) {
    const mat=studio.material('Hearth window '+key+' '+id,new THREE.MeshBasicMaterial({
      map,color:0x674230,side:THREE.DoubleSide,vertexColors:true,toneMapped:false
    }));
    mat.userData.firstRide=true;
    glasses.push(mat);
    const lights=new Carving();
    lights.append(o[key],x,y,z,yaw);
    if(near&&key==='fire')lights.append(c.bridgeLights,0,0,0);
    const glow=studio.mount(lights,mat,key==='fire'?'Candle diamonds':'The pictured light '+(id+1),118,false);
    if(glow)glow.userData.noShadow=true;
  }
  c.flows.push((dt,t,age,lit)=>{
    const k=lit?1:smooth(delay,delay+.841,age);
    const hot=1+.044*Math.sin(t*4.7291+1.419*id)+.078*Math.sin(t*1.31-.693*id);
    const cold=id===4||id===5?.277:.066;
    tint.setRGB(mix(cold,1.72,k),mix(cold*.651,1.172,k),mix(cold*.444,.816,k)).multiplyScalar(hot);
    glasses[0].color.copy(tint);
    glasses[1].color.copy(tint).multiplyScalar(.891);
  });
  if(moving){
    nav.block(x-Math.sign(yaw)*d*.5,z,d,w*2,7.611,.191);
  }else{
    for(let i=0;i<4;i++){
      const [a,,b]=P(0,0,-d*(i+.5)/4);
      nav.block(a,b,plotWidth*2,d/4+.14,h+q,.161);
    }
  }
  if(near)nav.block(x+front,z+.873,3.294,1.497,3.456,.761);
}
export function makeHouses(c) {
  const g={};
  for(const k of groups)g[k]=new Carving();
  let map=null;
  if(typeof document!=='undefined'&&typeof Image!=='undefined'){
    map=new THREE.TextureLoader().load(glassURL.href);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  }
  // Id 0–3 are walked by the procession, 4 drives the wheel, 5 keeps
  // the fire opposite, and 6–7 close the little upstream street.
  const plots=[
    [4,-59.882,1.14,-107.077,0,2.532,5.304,5.499,3.197,-.097,3.84],
    [5,-40.739,1.14,-111.329,-.231,2.672,5.223,4.976,3.372,.178,4.31],
    [0,2.86,5.624,4.461,3.13,.207,4.831],
    [1,3.216,5.71,4.822,3.585,-.245,5.239],
    [2,3.09,4.52,5.117,3.444,.271,5.493],
    [3,2.879,4.63,4.477,2.663,.122,6.019],
    [6,-56.988,1.118,-147.06,.178,2.464,4.11,5.119,3.176,-.133,6.429],
    [7,-43.171,1.118,-147.572,-.393,2.696,4.21,4.374,2.562,-.239,6.902]
  ];
  for(const p of plots){
    if(p[0]<4){
      const {x,y,z,yaw}=c.mill.doors[p[0]];
      p.splice(1,0,x,y,z,yaw);
    }
    cottage(c,g,p,map);
  }
  c.mill.plots=plots;
  const {studio}=c;
  studio.mount(g.stone,'millwork','Footings of field stone',119,true);
  studio.mount(g.wall,'millwall','Ochre and lime',123,true);
  studio.mount(g.wood,'milltimber','Crucks and braces',114,true);
  studio.mount(g.roof,'milltiles','Roofs at the bend',128,true);
  studio.mount(g.thin,'milltimber','Latches and diamond lead',49,false);
  studio.mount(g.tile,'milltiles','Courses of tile',84,false);
}
