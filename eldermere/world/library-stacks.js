import * as THREE from 'three';
import {arch} from './masonry.js';
import {PI,TAU,random,clamp} from './land.js';
import {shelfY,chamber,aisle,gallery} from './library-route.js';
import {green,oak,walnut,brass,iron,chain} from './library-studio.js';

const bays=32,arc=TAU/bays,deck=2*(shelfY(PI)-chamber.y),rCol=25.042;
const W=Math.tan(arc/2)*rCol,rBack=28.621;
const Back=Math.tan(arc/2)*rBack;
const seam=deck-.617,spring=4.89;
const profile=r=>rCol-r;
const occupied=(j,k)=>!(Math.abs(j)>14&&(k>1||k< -5)||j< -12&&k>=2&&k<=4||
  Math.abs(j)<=1&&(k===0||k===1));

// A repeating arch owns its clockwise pier. Where the ring breaks for
// the stair or the tall window, the final spring needs a second support.
function terminal(q,a,y,detail) {
  const c=aisle(a+arc*.5,rCol/Math.cos(arc*.5));
  const x=c.x,z=c.z,h=y+gallery.pitch*arc*.5;
  const {stone,gilt}=q;
  if(detail<2) {
    stone.prism(x,h-.147,z,.296,.213,spring+.184,green,7);
    stone.prism(x,h+spring-.563,z,.226,.461,.553,0x92a279,7);
    stone.prism(x,h-.073,z,.437,.383,.329,green,7);
    return;
  }
  stone.turn(x,z,[[h-.166,.351,.63],[h+.148,.402,.947],[h+.221,.389,1.261],
    [h+.277,.321,.797],[h+.411,.322],[h+.528,.236],[h+4.197,.199,.921],
    [h+4.231,.264,1.173],[h+4.312,.243,.768],[h+4.584,.418,1.152],
    [h+4.682,.441,.938],[h+4.777,.383]],0x758d74,13);
  stone.box(x,h+4.803,z,.878,.244,.85,green,.928,.044,a);
  for(let j=0;j<10;j++) {
    const f=TAU*j/10,d=Math.sin(f),e=Math.cos(f);
    const column=(v,r,b)=>[x+r*d,h+v,z+r*e,b];
    stone.tube([column(.39,.29,.046),column(.573,.222,.032),column(4.177,.197,.029),
      column(4.306,.213,.049),column(4.471,.372,.067),column(4.607,.409,.039)],0x9ba782,5,.814);
  }
  for(const [v,w] of [[.398,.341],[4.279,.277],[4.674,.454]])gilt.prism(x,h+v,z,w,w-.009,.044,brass,12);
}

function arched(q,detail,rnd) {
  const {stone}=q;
  const radius=W-.329,rise=2.34;
  const sections=detail===2?23:detail?16:9;
  // Extrados, soffit and ashlar voussoirs. The opening reveals shelves
  // set back nearly three metres behind the supporting colonnade.
  const point=(a,d,z)=>[(radius+d)*Math.cos(a),spring+(rise+d)*Math.sin(a),z];
  const b=.365;
  for(let i=0;i<sections;i++){
    const a=PI*(i+.005)/sections,t=PI*(i+.994)/sections;
    const front=rnd(.309,.354),lum=rnd(.733,1.08);
    const h=d=>[point(a,0,d),point(a,b,d),point(t,b,d),point(t,0,d)];
    if(detail>1)stone.wall(h(-.317),h(front),green,lum);
    else {
      stone.quad(...h(front),green,lum);
      stone.quad(...h(-.318),green,.738*lum);
      stone.quad(point(a,0,-.318),point(a,0,front),point(t,0,front),point(t,0,-.318),green,.491*lum);
    }
    const cover=d=>[point(a,b,d),point(t,b,d),[point(t,b,d)[0],seam,d],[point(a,b,d)[0],seam,d]];
    stone.quad(...cover(.247),green,.49);
    if(detail)stone.quad(...cover(-.245),green,.521);
  }
  if(detail) {
    const line=Array.from({length:sections+1},(_,i)=>[...point(i*PI/sections,-.036,.302),.064]);
    stone.tube(line,0x9ba689,5,.982);
  }
  if(detail>1) {
    for(let s of [-1,1])stone.box(s*.118,spring+rise+.184,.037,.21,.55,.815,0x9c9b7d,.876,.029);
    stone.turn(W,0,[[-.187,.395,.421],[.121,.419,.91],[.269,.391,.91],[.298,.353,1.1],[.343,.353,.72],
      [.43,.288,1],[.489,.279,.828],[.566,.236,1.069],[spring-.55,.208,.839],[spring-.52,.277,1.118],
      [spring-.45,.276,.841],[spring-.424,.249],[spring-.218,.397],[spring-.17,.431,1.217]],0x818c74,11);
    stone.box(W,.08,0,.797,.199,.813,green,.971,.034);
    stone.box(W,spring-.105,0,.918,.202,.897,0x788570,1.221,.033);
    stone.box(W,spring-.214,0,.766,.091,.791,green,.949,.02);
    stone.box(W,spring+.026,0,.842,.111,.856,green,.842,.024);
    for(let i=0;i<9;i++) {
      const a=TAU*i/9,u=Math.sin(a),w=Math.cos(a);
      stone.tube([[W+u*.241,spring-.46,w*.241,.029],[W+u*.314,spring-.335,w*.314,.041],
        [W+u*.417,spring-.249,w*.417,.029]],0xb3b08c,4,.843);
    }
    for(let i=0;i<7;i++){
      const a=TAU*i/7,u=Math.sin(a),w=Math.cos(a);
      stone.rod([W+u*.223,.553,w*.223],[W+u*.207,spring-.53,w*.207],.031,0x63765f,4,.024);
    }
  } else {
    stone.prism(W,-.098,0,.299,.214,spring+.127,0x84937c,detail?8:5);
    stone.prism(W,spring-.442,0,.214,.478,.331,0x9d9f7c,6);
    stone.box(W,.133,0,.717,.346,.719,green,1.01);
    stone.box(W,spring-.059,0,.871,.186,.842,0x87967e,1.04);
  }
}

// Individual book spines are bowed faceted covers. The far bays retain
// their colour, sizes and illuminated symbols with a single quad per book.
export function gildedRow({spines,oak:timber,hide},rnd,left,right,y,z,h,detail) {
  const size=(right-left),count=Math.max(2,Math.round(size/(detail===0?.334:detail===1?.239:.221)));
  const lean=rnd()>.571?rnd(-.137,.108):0;
  let last=left+Math.abs(lean);
  for(let i=0;i<count;i++) {
    const next=i===count-1?right-Math.abs(lean):left+(Math.abs(lean)+(i+rnd(.811,1.29))*(size-2*Math.abs(lean))/count);
    const w=next-last,v=rnd(),height=h*(.528+.467*Math.pow(v,.593));
    const dx=lean*(height/h),q=z+rnd(-.091,.018),tex=Math.floor(rnd(0,32));
    const ax=tex%16/16,ay=Math.floor(tex/16)*.5;
    const lit=rnd(.83,2.46),value=lit*(.877+.381*Math.sin(tex*1.81));
    const P=(u,t,front,shade)=>[last+w*u+dx*t,y+t*height,q+front,shade,ax+(.033+.931*u)*.0625,ay+.017+.465*t];
    if(detail>1){
      const a=[0,.113,.714,1],zh=[-.026,.01,.015,-.022],tone=[.51,1.139,1.047,.449];
      for(let j=0;j<3;j++) {
        const p=(k,t)=>P(a[k],t,zh[k],tone[k]*(t?1.072:.733));
        spines.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),0xfff9dd,value*1.037);
      }
      const u=last+dx,v=next+dx;
      timber.quad([u,y+height,q-.01],[v,y+height,q-.01],[v,y+height,q-.327],[u,y+height,q-.327],0xb19b76,.63);
      for(let p of [last,next])hide.quad([p,y,q-.019],[p+dx,y+height,q-.019],[p+dx,y+height,q-.399],[p,y,q-.399],tex%2?0x4e2d24:0x633324,.671);
    }else spines.quad(P(.015,0,0,.78),P(.984,0,0,.841),P(.984,1,0,.946),P(.015,1,0,1.105),0xfff4dc,value);
    last=next+(i%9===2?.026:.009);
  }
}

// Slender quarto piles interrupt the standing spines. Some reveal
// their fore edges, others show the raised bands of the leather back.
function flatBooks({hide,oak:wood,gilt},x,y,z,n,seed) {
  const rnd=random(seed);
  for(let k=0;k<n;k++) {
    const c=x+rnd(-.054,.048),w=rnd(.588,.731),h=rnd(.109,.147),d=z+rnd(.393,.464);
    const red=[0x772328,0x3f5d47,0x783d23][(k+seed)%3];
    const at=(s,t,v=0)=>[c+s*w,y+t*h,d+v];
    for(const t of [.08,.91])hide.box(c,y+t*h,d-.164,w,.016,.373,red,.91);
    if((seed+k)%3===0) {
      wood.quad(at(-.48,.14),at(.48,.14),at(.48,.87),at(-.48,.87),0xe2be74,.824);
      for(const f of [.42,.65])hide.triangle(at(-.428,f,.003),at(.398,f,.003),at(-.239,f+.048,.003),0x74452d,.84);
    }else{
      hide.quad(at(-.5,.097,.019),at(.5,.097,.019),at(.5,.89,.019),at(-.5,.89,.019),red,1.292);
      for(const u of [-.426,-.387,.387,.426])gilt.rod(at(u,.061,.023),at(u,.921,.023),.006,brass,4);
    }
    for(const s of [-.491,.491])wood.quad(at(s,.127),at(s,.878),at(s,.878,-.347),at(s,.127,-.347),0xab8f55,.883);
    y+=h+.003;
  }
}

function volumes(q,detail,variant,rnd) {
  const {oak:wood,gilt}=q;
  const z=profile(rBack),w=Back-.086;
  wood.box(0,3.56,z-.222,Back*2+.094,8.11,.359,0x301f1a,.5);
  const rows=detail?10:8,dy=7.373/rows;
  for(let j=0;j<rows;j++) {
    const y=.217+j*dy;
    const shelf=rnd(.581,.733);
    if(detail) {
      // The back and ends are housed in the solid case.
      const d=z+.161+shelf*.5,U=w+.011,t=rnd(.774,1.06);
      const board=(s,v,f)=>[s*U,y+v,f?d:z-.083,v<0?.823:1.06];
      wood.quad(board(-1,0,1),board(1,0,1),board(1,-.084,1),board(-1,-.084,1),oak,t);
      for(const h of [0,-.084])wood.quad(board(-1,h,1),board(1,h,1),board(1,h,0),board(-1,h,0),oak,h===0?t:t*.688);
    }
    else wood.quad([-w,y-.11,z+.422],[w,y-.11,z+.422],[w,y,z+.422],[-w,y,z+.422],oak,.928);
    if(variant===1&&j<4) {
      gildedRow(q,rnd,-w,-.871,y,z+.397,dy-.077,detail);
      gildedRow(q,rnd,.871,w,y,z+.409,dy-.077,detail);
    }else if(detail>1&&(j+variant)%4===1) {
      const x=(j%3?1:-1)*(.66+variant*.248);
      gildedRow(q,rnd,-w,x-.438,y,z+.396,dy-.092,detail);
      flatBooks(q,x,y+.004,z,2+j%3,638+j*47+variant*79);
      gildedRow(q,rnd,x+.438,w,y,z+.396,dy-.092,detail);
    }else gildedRow(q,rnd,-w,w,y,z+.396,dy-.092,detail);
    if(detail>1) {
      wood.rod([-w,y-.008,z+.523],[w,y-.008,z+.523],.022,0xb0703c,4);
      if(j%2===1) {
        const u=rnd(-w+.19,w-.19);
        gilt.box(u,y-.048,z+.533,.208,.069,.018,brass);
        wood.box(u,y-.044,z+.547,.17,.046,.014,0x35241c);
      }
    }
  }
  if(variant===1){
    for(let side of [-1,1]) {
      const x=.415*side;
      wood.box(x,1.438,z+.508,.812,2.829,.129,oak,.857,.023);
      for(let u of [-.348,.347])wood.box(x+u,1.422,z+.598,.061,2.818,.066,0xa45c35);
      for(let v of [.144,.914,2.69])wood.box(x,v,z+.61,.741,.073,.071,0x79412b,.88);
      gilt.rod([x*.267,1.224,z+.571],[x*.267,1.224,z+.683],.059,brass,6,.038);
      if(detail>1)for(let i=0;i<3;i++) {
        wood.rod([x-.19+i*.193,1.018,z+.598],[x-.19+i*.193,2.618,z+.598],.018,0x45271f,4);
      }
    }
    arch(wood,{z:z+.61,r:.757,y:.121,spring:2.136,rise:.827,b:.114,depth:.132,color:0x915533,trim:false,sections:6,layers:1,col:false});
  }
  wood.box(Back,3.788,z+.122,.189,8.326,.783,walnut,1.134);
  wood.box(0,.032,z+.081,2*Back,.289,.933,0x552e26);
  if(detail>1) {
    wood.box(Back,3.836,z+.534,.117,8.128,.087,0x8f4324,1.176,.016);
    for(let h of [.19,.265,2.983,4.39,6.22,7.46])gilt.box(Back,h,z+.554,.214,.042,.126,brass);
  }
}

function ladder(q,x,y,z,detail,seed) {
  const wood=q.oak;
  const height=4.63+seed*.763;
  // Set each foot on the pitch of the floor. At the top, bronze wheels
  // travel along a rail returned into both uprights of the case.
  const rail=z-.267,high=y+height-.082;
  wood.rod([-Back,high,rail],[Back,high,rail],.042,0xae743d,6);
  for(const u of [-Back+.126,Back-.126])q.gilt.rod([u,high,rail+.008],[u,high,rail-.487],.047,brass,6);
  for(let s of [-1,1]){
    const foot=.002-gallery.pitch*Math.atan2(x+s*.308,26.803);
    const top=x+s*.283;
    wood.rod([x+s*.308,foot,z+.986],[top,y+height,z-.176],.051,0x8d5030,6,.043);
    // At a distance a worn brass line separates the moving ladder
    // from the much finer marks of the volumes behind it.
    q.gilt.rod([x+s*.308,y+.067,z+1.019],[x+s*.284,y+height-.083,z-.113],.016,0xe0a95d,4,.011);
    if(detail>1) {
      q.gilt.rod([x+s*.308,foot-.013,z+.986],[x+s*.308,y+.134,z+.953],.058,brass,6,.055);
      q.gilt.rod([top,high,z-.213],[top,high,z-.054],.083,brass,8,.066);
      wood.rod([top,high,z-.061],[top,high,z-.036],.041,0x6a381c,7,.018);
      q.gilt.tube([[top,y+height-.066,z-.155,.024],[top,high+.098,rail,.032],
        [top,high+.044,rail-.098,.027],[top,high-.031,rail-.073,.018]],brass,5);
      q.gilt.rod([x+s*.285,y+height-.316,z-.093],[x+s*.283,y+height,z-.176],.056,0xd69b51,5,.049);
      wood.rod([x+s*.303,y+.237,z+.957],[x+s*.283,y+height-.03,z-.139],.016,0x713418,4);
    }else q.gilt.rod([top,high,rail],[top,high,z-.136],.063,brass,5);
  }
  const n=Math.floor(height/.362);
  for(let i=1;i<n;i++){
    const f=i/n,h=y+height*f,w=z+.986-1.162*f;
    wood.rod([x-.317,h,w],[x+.317,h,w],.035,0xbb7941,5);
    if(detail>1&&i%3===0)q.gilt.rod([x-.222,h+.012,w+.026],[x+.247,h+.012,w+.026],.011,0xd49245,4);
  }
}

function masonryLane(stone,detail,rnd) {
  const bottom=gallery.inner,top=gallery.outer+.412;
  // Taper the slab ends toward the axis so adjacent sections meet.
  const face=(r,u,y)=>[r*Math.tan(u*arc),y,profile(r)];
  const band=(a,b,u,v,y,h,color,shade,light=.91)=>{
    const poly=k=>[face(a,u,k),face(a,v,k),face(b,v,k),face(b,u,k)];
    const A=poly(y-h),B=poly(y);
    if(detail===2)stone.wall(A,B,color,shade);
    else {
      stone.quad(A[0],A[1],B[1],B[0],color,shade);
      stone.quad(...B,color,shade*light);
      stone.quad(...A,0x323a2e,.673);
    }
  };
  band(bottom+.074,top+.353,-.5,.5,-.047,.587,0x454f41,.753);
  const n=detail?5:3,m=detail===2?3:1;
  for(let u=0;u<n;u++)for(let j=0;j<m;j++) {
    const r=bottom+(top-bottom)*j/m;
    band(r,r+(top-bottom)/m-.01,-.5+(u+.005)/n,-.5+(u+.995)/n,.004,.213,green,rnd(.794,1.122));
  }
  if(detail) {
    band(bottom-.055,bottom+.082,-.5,.5,-.161,.108,0x9a9c74,.936);
    for(let i=0;i<n+1;i++)band(bottom+.031,bottom+.194,-.5+(i+.006)/(n+1),-.5+(i+.994)/(n+1),-.284,.308,green,rnd(.673,.961));
  }
}

function rake(parts) {
  // Set the deck to the same shallow spiral as the walking surface.
  // Bookcases stay upright and each horizontal board stays level.
  for(let key of ['stone']) {
    const q=parts[key];
    for(let i=0;i<q.p.length;i+=3)q.p[i+1]-=gallery.pitch*Math.atan2(q.p[i],rCol-q.p[i+2]);
  }
}

function makeBay(studio,detail,variant) {
  const q=studio.pieces(),rnd=random(4275+detail*1303+variant*27263);
  masonryLane(q.stone,detail,rnd);
  arched(q,detail,rnd);
  volumes(q,detail,variant,rnd);
  if(variant===2&&detail)ladder(q,.418,.021,profile(27.789),detail,rnd());
  rake(q);return q;
}

function watchlight({pieces}) {
  const q=pieces(),a=q.gilt;
  q.iron.rod([0,.48,0],[0,.68,0],.018,iron,5);
  a.prism(0,.417,0,.188,.057,.146,brass,7);
  a.prism(0,.021,0,.096,.155,.081,brass,7);
  for(let j=0;j<4;j++) {
    const s=j*PI*.5;
    a.rod([.137*Math.cos(s),.1,.137*Math.sin(s)],[.143*Math.cos(s),.431,.143*Math.sin(s)],.012,brass,4);
  }
  q.glass.prism(0,.108,0,.108,.122,.296,0xffbf66,6);
  q.flame.turn(0,0,[[.141,.017],[.201,.047],[.308,.01]],0xffc572,6);
  return q;
}

export function galleries({root,schedule},studio) {
  const rnd=random(55722),group=new THREE.Group(),sets=new Map(),lights=[];
  const accents=studio.pieces();
  group.name='The spiral of bound stars';
  root.add(group);
  for(let k=-11;k<=5;k++){
    for(let j=-bays/2;j<bays/2;j++){
      const a=j*arc;
      const upper=Math.abs(k);
      const [x,y,z]=[chamber.x-rCol*Math.cos(a),shelfY(a)+k*deck,chamber.z+rCol*Math.sin(a)];
      const additional=j>=13||j<=-13;
      const galleryEnd=Math.abs(j)>14;
      if(!occupied(j,k))continue;
      const detail=upper===0||galleryEnd&&upper===1?2:upper<=3?1:0;
      if(!(j===15?occupied(-16,k+1):occupied(j+1,k)))schedule(()=>terminal(accents,a,y,j===-2?2:detail));
      const variant=detail?(j+100+k*17+68)%4:0;
      const key=detail*5+variant;
      if(!sets.has(key))sets.set(key,[]);
      const darken=galleryEnd?.272:additional?(Math.abs(j)===14?.487:.741):1;
      sets.get(key).push([x,y,z,PI/2+a,rnd(.794,1.173)*darken*(1-smoothFar(k))]);
      if((j+3*k+71)%4===0&&upper<8) {
        const side=a-.046,w=27.116;
        const cx=chamber.x-w*Math.cos(side),cz=chamber.z+w*Math.sin(side);
        const h=y+rnd(2.445,4.351);
        lights.push([cx,h,cz,a+PI/2]);
        accents.iron.rod([cx,h+.62,cz],[cx,y+deck-.542,cz],.018,iron,4);
        studio.lamp(cx,h+.234,cz,upper===0?4.97:4.372,rnd(.657,1.131));
      }
      if(upper<=3&&(j+k+31)%6===0) {
        const a0=aisle(a-.072,24.697),a1=aisle(a+.096,24.641);
        const end=(j+k+31)%3===0&&rnd()<.481;
        const start=[a0.x,y-.073,a0.z];
        const tip=end?[a0.x+.788,y-rnd(2.351,5.926),a0.z+.229]:[a1.x,y+.019,a1.z];
        const sag=end?.12:rnd(.854,1.817);
        schedule(()=>chain(accents.gilt,start,tip,sag,.103,0xa47a43,upper>1?3:4,upper>1?6:8));
      }
    }
  }
  for(const [key,positions] of sets) {
    const tier=Math.floor(key/5),variant=key%5;
    schedule(()=>{
      const bay=makeBay(studio,tier,variant);
      studio.mount(bay,'The shelved annals '+tier+'.'+variant,group,false,positions);
    });
  }
  schedule(()=>studio.mount(watchlight(studio),'Lanterns of the patrons',group,false,lights));
  schedule(()=>studio.mount(accents,'Chain and wick',group,false));
  return group;
}
function smoothFar(k) {
  const f=clamp((Math.abs(k)-1.1)/9);
  return .729*f*f;
}
