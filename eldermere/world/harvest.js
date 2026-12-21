import {Carving,glaze} from './carve.js';
import {PI,TAU,random,mix} from './land.js';
import {halo} from './mill-stock.js';
import {kitchenWindow} from './mill-craft.js';
import {timber,bay,oak,tawny,lead,peat,edge,brass} from './joinery.js';
import {blade,trail} from './grove.js';

function barrel(f,keg=false){
  const p=0x936235;
  const sections=[[0,.308,.59],[.237,.358],[.492,.368],[.863,.311]];
  const point=(i,a,s=0)=>[Math.sin(a)*(sections[i][1]+s),sections[i][0],Math.cos(a)*(sections[i][1]+s)];
  for(let i=0;i<14;i++) {
    const a=TAU*i/14,b=TAU*(i+1)/14-.006;
    for(let j=0;j<3;j++){
      f.quad(point(j,a),point(j,b),point(j+1,b),point(j+1,a),i%3?p:tawny,.76+.057*(i%4));
    }
  }
  for(const [y,r] of [[.068,.331],[.317,.367],[.701,.349],[.793,.333]]){
    f.turn(0,0,[[y-.023,r,.534],[y+.026,r]],lead,14);
  }
  f.prism(0,.81,0,.293,.291,.021,peat,14);
  if(keg){
    halo(f,0,.846,0,.305,.012,brass,'y',14);
    f.box(0,.849,0,.588,.039,.101,edge);
    f.prism(.146,.866,0,.034,.041,.031,peat,7);
  }
}
function basket() {
  const f=new Carving(),rnd=random(34781);
  // A single scalloped wall carries the woven ridges. Continue over
  // the rolled rim to the dark inside of the creel.
  const rows=[[0,.248,.42]];
  for(let i=0;i<8;i++) {
    const y=.031+i*.041,r=.272+.011*i;
    rows.push([y-.015,r-.012,.638],[y,r+.011,i%2?1.042:1.162]);
  }
  rows.push([.338,.346,1.167],[.333,.32,.84],[.226,.303,.34]);
  f.turn(0,0,rows,0xc1904f,12,0,(p,a,j)=>{
    const k=1+.019*Math.cos(6*a+j*1.571);
    p[0]*=k;p[2]*=k;
    return p;
  });
  for(let j=0;j<11;j++) {
    const a=j*TAU/11;
    f.rod([Math.sin(a)*.271,.04,Math.cos(a)*.271],[Math.sin(a)*.341,.327,Math.cos(a)*.341],.012,tawny,4);
  }
  const bow=Array.from({length:15},(_,i)=>{
    const a=PI*i/14;
    return [Math.cos(a)*.337,.31+Math.sin(a)*.427,0,.023];
  });
  f.tube(bow,edge,5);
  f.prism(0,.257,0,.313,.329,.049,0x72301f,10);
  for(let j=0;j<15;j++) {
    const a=j*2.396,r=.278*Math.sqrt(j/15);
    const h=.446-.111*j/15;
    const x=r*Math.sin(a),z=r*Math.cos(a);
    const tint=glaze(0x922213,0xe95f32,rnd());
    f.turn(x,z,[[h-.083,.043],[h,.076],[h+.063,.041],[h+.077,.001]],tint,5);
    f.rod([x,h+.057,z],[x-.024,h+.112,z+.016],.009,peat,3,.004);
  }
  return f;
}
function bench() {
  const seat=new Carving();
  for(const s of [-1,1]){
    const x=.61*s;
    for(const q of [-1,1])timber(seat,[x,.003,q*.203],[x,.418,q*.16],.087,oak,.093);
    timber(seat,[x,.12,-.136],[x,.92,-.276],.073,tawny,.082);
    seat.box(x,.397,0,.103,.102,.471,oak);
  }
  for(let j=-1;j<=1;j++)seat.box(0,.479,j*.153,1.641,.073,.144,j%2?oak:tawny,.964,.015);
  for(let j=0;j<2;j++)seat.box(0,.697+j*.174,-.203-j*.043,1.596,.137,.083,tawny,.941,.014);
  return seat;
}
function cans() {
  const f=new Carving(),rnd=random(6419);
  f.turn(0,0,[[0,.09],[.063,.199],[.276,.173],[.328,.118],[.364,.144],[.376,.117],[.301,.116]],0x9d462c,9);
  halo(f,0,.253,0,.182,.011,brass,'y',9);
  for(let i=0;i<21;i++) {
    const a=i*2.395,d=rnd(.134,.322);
    blade(f,[0,.344,0],a,d,rnd(.018,.251),d*.273,glaze(0x486342,0x9fa155,rnd()),.91,.442);
  }
  for(let i=0;i<7;i++) {
    const a=i*2.397,d=rnd(.064,.138);
    const at=[Math.sin(a)*d,rnd(.571,.675),Math.cos(a)*d];
    f.rod([0,.297,0],at,.011,0x779541,3,.006);
    for(let j=0;j<5;j++)blade(f,at,j*1.256,.044,.019,.033,i%2?0xe88c5a:0xecc772,1.177,.533);
  }
  return f;
}
function fence(ctx,x,t,X,T,n) {
  const {wood,rnd,land,nav,corners}=ctx;
  const yaw=Math.atan2(T-t,X-x);
  const span=Math.hypot(X-x,T-t);
  const top=[];
  const axis=(j,h)=>{
    const f=j/n,a=mix(x,X,f),b=mix(t,T,f);
    return [a,land.surface(a,-b)+h,-b];
  };
  for(let i=0;i<=n;i++) {
    const [a,h,b]=axis(i,0);
    const length=rnd(.67,.941);
    const s=rnd(.102,.153);
    const lean=rnd(-.121,.109);
    const color=glaze(oak,edge,rnd(.03,.61));
    const end=i===0||i===n;
    const shared=end&&corners.some(([x,z])=>Math.hypot(a-x,b-z)<.09);
    if(end&&!shared)corners.push([a,b]);
    if(i%4!==0&&!end) {
      wood.box(a,h+length*.47,b,s,length,.089,color,.963,0,yaw+lean);
      wood.prism(a,h+length*.911,b,s*.621,.006,.168,color,4,.91,yaw+.775);
    }
    if(i%4===0||i===n) {
      if(top.length){
        const trim=.033*n/span;
        for(const q of [.281,.611])timber(wood,axis(top[top.length-1]+trim,q),axis(i-trim,q),.077,peat,.077);
      }
      if(!shared){
        wood.box(a,h+.438,b,.13,1.129,.157,tawny,.87,.017,yaw);
        wood.prism(a,h+.977,b,.104,.018,.139,color,4,.91,yaw+.775);
      }
      top.push(i);
    }
  }
  const m=Math.ceil(span/.54);
  for(let j=0;j<=m;j++) {
    const [a,h,b]=axis(n*j/m,0);
    nav.trunk(a,b,.151,1.184,h-.107);
  }
}

// Larder doors are clear down the centre. Goods collect to either side,
// like the pots on the kitchen sills opposite the first landing.
function goods(c) {
  const {studio,mill,nav,land}=c;
  const wood=new Carving(),ivy=new Carving(),rnd=random(471111);
  const ctx={...c,wood,rnd,corners:[]};
  const baskets=[],barrels=[],seats=[],flowers=[];
  function place(store,p,s=1,yaw=0,r=.22,raised=false) {
    const [x,y,z]=p;
    const base=raised||r===0?y:land.surface(x,z)-.008;
    store.push([x,base,z,yaw,s]);
    if(r>0)nav.trunk(x,z,r*s,.842*s,base-.037);
  }
  for(const [id,x,y,z,yaw,w,d,h] of mill.plots){
    const P=bay(x,y,z,yaw);
    const hero=id===4||id===5;
    for(const q of [-1,1]) {
      const side=q*(w-.177);
      const p=P(side,h-.136,.339);
      if(id!==4||q<0) {
        for(let j=0;j<4;j++)trail(ivy,p[0]+rnd(-.123,.123),p[1],
          p[2]+rnd(-.139,.154),rnd(.839,2.54),rnd,0x768743,.724);
      }
      if(!hero&&q<0){
        const seat=kitchenWindow(id,w);
        const level=seat.y-seat.height*.5-.043;
        for(const v of [-1,1])place(flowers,P(seat.x+v*.212,level,seat.z+.294),.581,yaw,0);
      }
      if(hero&&q<0) {
        for(let j=0;j<4;j++){
          const r=P(side,.13,.281-j*.18);
          blade(ivy,r,yaw+rnd(-1.1,1.1),rnd(.258,.621),rnd(.071,.287),.09,0x6d8537,.861,.831);
        }
      }
    }
    if(id===4) {
      place(barrels,P(-2.139,0,.717),1.083,.07,.347,true);
      place(barrels,P(-1.746,0,1.371),.821,.311,.357,true);
      place(baskets,P(1.318,0,.636),1.077,.1,.32,true);
      place(flowers,P(1.87,.003,1.422),.873,.078,.134,true);
      place(flowers,P(2.152,.003,.774),1.053,.371,.138,true);
    } else if(id===5){
      const benchP=P(1.464,-.005,.494);
      place(seats,benchP,1.093,yaw,0);
      for(const k of [-.513,0,.513]) {
        const [a,,b]=P(1.464+k,0,.497);
        nav.trunk(a,b,.264,1.173,y);
      }
      place(baskets,P(1.983,.555,.542),.788,yaw,0);
      place(barrels,P(2.831,0,.566),.93,yaw,.362);
      place(flowers,P(.321,0,.54),.918,yaw,.172);
      place(flowers,P(-2.199,0,.697),1.167,yaw,.181);
      place(barrels,P(-w-.525,0,-3.589),.862,yaw,.342);
      place(baskets,P(-w-.529,0,-2.933),.983,yaw,.28);
      for(const q of [-1,1]) {
        const z0=-d*.554+q*.967;
        const a=P(-w-.164,1.437,z0);
        wood.box(...a,.426,1.151,.086,oak,.93,.013,yaw-PI*.5);
        for(const j of [-1,1]) {
          const b=P(-w-.228,1.437+j*.336,z0);
          wood.box(...b,.431,.071,.068,tawny,.99,0,yaw-PI*.5);
        }
      }
    } else {
      place(barrels,P(w-.378,0,.561),.817+rnd(0,.234),yaw,.363,id===6);
      if(id%2)place(baskets,P(w-.914,0,.746),.761,yaw,.304);
      else place(flowers,P(-w+.158,0,.693),1.103,yaw,.179);
    }
  }
  for(const [x,t,X,T,n] of [
    [-65.18,105.439,-61.938,105.402,14],[-65.177,105.44,-65.963,109.077,14],
    [-39.244,108.984,-35.77,108.94,16],[-35.77,108.94,-35.014,113.713,19],
    [-63.631,122.43,-61.266,123.092,9],[-38.196,123.23,-34.802,123.363,14],
    [-62.318,145.366,-59.184,145.213,12],[-40.421,145.014,-37.88,145.093,10]
  ])fence(ctx,x,t,X,T,n);
  for(const [x,t] of [[-59.524,103.378],[-38.867,107.841],[-62.981,123.671]]){
    place(baskets,[x,land.heightAt(x,-t),-t],1.046,.23,.31);
  }
  const tun=new Carving();barrel(tun,true);
  studio.scatter(tun,barrels,'milltimber','The cider maker’s casks',47,71,true);
  studio.scatter(basket(),baskets,'milltimber','Apples packed in willow',39,71,false);
  studio.scatter(cans(),flowers,'leaf','Crockery on the sill',38,71,false);
  studio.scatter(bench(),seats,'milltimber','Bench by the hearth',61,71,true);
  studio.mount(wood,'milltimber','Chestnut paling',64,true);
  studio.mount(ivy,'leaf','High ivy in the eaves',53,false);
}
export function makeHarvest(c) {goods(c);}
