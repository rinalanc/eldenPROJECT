import {Carving,glaze} from './carve.js';
import {random,PI,TAU} from './land.js';
import {bentStock,halo,peg} from './mill-stock.js';
import {timber,peat,oak,brass,edge,lead,tawny} from './joinery.js';

const {sin,cos}=Math;
const iron=0x342922,gold=0xc28a42,pale=0xd0a15e,rust=0x814328;
const paints=[0x704336,0x75402b,0x395548,0x8e4930,0x496048,0x7f402d,0x74332b,0x37574e];

// The sills stand clear of the full-width casks by the doors. Leave
// space at the back of the pots for their leaves and the window lead.
export function kitchenWindow(id,w){
  const near=id<4,x=w*(near?.537:.432);
  return {x:near?-x:x,y:near?1.362:1.375,z:near?.134:.115,
    width:near?.861:.847,height:near?1.056:1.061};
}

// A thumb-sized brass escutcheon for each of the four painted lights.
// All the work is made in the coordinates of the moving door leaf.
function token(g,motif){
  const x=.793,y=1.383;
  const ring=(r,z,n=16)=>Array.from({length:n},(_,i)=>[x+r*sin(i*TAU/n),y+r*cos(i*TAU/n),z]);
  g.wall(ring(.199,.047),ring(.212,.082),iron);
  halo(g,x,y,.087,.178,.015,gold,'z',14);
  const leaf=(pts,tint,depth=.094)=>g.face(pts.map(([u,v])=>[x+u,y+v,depth]),tint);
  if(motif===1){
    for(let j=0;j<8;j++){
      const t=j*PI/4,point=(r,u)=>[r*sin(t)+u*cos(t),r*cos(t)-u*sin(t)];
      leaf([point(.041,-.017),point(.157,-.009),point(.151,.031),point(.043,.019)],gold);
    }
    peg(g,x,y,.091,.043,brass);
  }else if(motif===2){
    // Folded ears and a narrow muzzle of the sleeping fox.
    leaf([[-.126,.073],[0,.121],[.126,.073],[0,-.134]],0xc26b33);
    for(const s of [-1,1]){
      leaf([[s*.122,.033],[s*.11,.119],[s*.054,.064]],pale,.102);
      leaf([[s*.098,.008],[s*.044,-.028],[s*.011,-.121]],pale,.107);
      leaf([[s*.088,.041],[s*.027,.019],[s*.05,.004]],iron,.113);
    }
  }else if(motif===3){
    for(const s of [-1,1]){
      leaf([[s*.011,.014],[s*.089,.111],[s*.144,.034],[s*.108,-.004],[s*.017,-.02]],pale);
      leaf([[s*.016,-.025],[s*.096,-.016],[s*.065,-.116],[s*.036,-.072]],gold);
    }
    g.rod([x,y-.088,.102],[x,y+.071,.102],.009,gold,5,.021);
  }else{
    for(const s of [-1,1]){
      leaf([[s*.011,.058],[s*.146,.106],[s*.101,-.016],[s*.014,-.09]],gold);
      peg(g,x+s*.051,y+.021,.101,.031,iron);
      peg(g,x+s*.051,y+.021,.122,.019,pale);
    }
    leaf([[0,.009],[.028,-.048],[0,-.111],[-.028,-.048]],pale,.114);
  }
}

export function doorLeaf(o,motif){
  const g=new Carving(),rnd=random(6177+o.id);
  g.box(.788,1.129,-.031,1.572,2.251,.086,peat,.87);
  for(let j=0;j<8;j++){
    const x=.099+.197*j;
    g.box(x,1.129,.032,.19,2.23,.064,glaze(paints[o.id],tawny,rnd(.016,.448)),rnd(.782,1.094),.011);
    for(let k=0;k<2;k++){
      const u=x+rnd(-.073,.052),v=k?2.24:.041;
      const h=rnd(.223,.598)*(k?-1:1);
      g.triangle([u,v,.068],[u+.014,v,.069],[u-.013,v+h,.069],peat,.733);
    }
  }
  for(const y of [.374,1.858]){
    g.box(.745,y,.078,1.443,.127,.043,oak);
    g.box(.374,y,.09,.754,.075,.056,iron);
    for(const u of [.154,.417,.702])peg(g,u,y,.122,.026,brass);
    for(const s of [-1,1]){
      // Curled wrought strap, driven into a lozenge at its end.
      const line=[[.398,.02,.023],[.521,.074,.022],[.668,.163,.022],
        [.794,.18,.019],[.847,.119,.016],[.807,.087,.012],[.765,.114,.007]];
      g.tube(line.map(([x,v,r])=>[x,y+s*v,.117,r]),iron,4);
    }
    const profile=[[.71,0],[.846,.052],[.981,0],[.846,-.052]];
    g.face(profile.map(([x,v])=>[x,y+v,.124]),gold);
    g.prism(.036,y-.108,.116,.033,.032,.217,lead,6);
  }
  token(g,motif);
  g.box(1.369,1.074,.077,.118,.281,.047,lead,.81,.021);
  peg(g,1.369,1.118,.117,.052,brass);
  halo(g,1.369,1.032,.157,.083,.016,brass,'z',12);
  return g;
}

function shutter(g,id,s,r,h,colour,wide){
  const b=new Carving(),rnd=random(1993+17*id+s);
  const w=wide?.597:.438;
  for(let j=0;j<3;j++){
    const u=(j+.5)*s*w/3;
    b.box(u,0,0,w/3-.008,2*h+rnd(.037,.104),.067,colour,rnd(.796,1.234));
    const y=j%2?-h:h;
    b.triangle([u,y,.039],[u+.016,y,.039],[u+.019,y*.381,.039],peat);
  }
  const rail=(y,d)=>b.box(s*w*.492,y,.049,w+.038,d,.058,oak);
  for(const t of [-1,1]){
    const y=t*h*.694;
    rail(y,.097);
    b.box(.372*w*s,y,.084,w*.861,.046,.026,iron);
    peg(b,.167*w*s,y,.101,.019,gold);
    peg(b,.754*w*s,y,.101,.022,gold);
  }
  timber(b,[s*.059,-h*.69,.042],[s*(w-.056),h*.676,.044],.068,tawny,.033);
  const angle=(s>0?.387:.2)+.129*sin(id*4);
  g.append(b,s*(r+.124),0,.423,-angle*s);
}

// Painted oak shutters stand proud of a bead of sapwood. A shallow
// hood keeps the oval owl and moth portraits clear when the rain comes.
export function casement(o,upper,width,h){
  const {id,wood,thin}=o;
  const face=new Carving(),r=width/2,wide=id===4||id===5;
  for(const s of [-1,1]){
    if(id!==0&&id!==7)shutter(face,id,s,r,r,paints[id],wide);
    else{
      // The two plainer lights have a broad frame with a seed carving.
      const x=s*(r+.138);
      face.box(x,0,.311,.136,width+.119,.137,oak,1,.023);
      for(const y of [-r*.826,r*.826])peg(face,x,y,.382,.036,gold);
      timber(face,[x,-r,.363],[x,r,.363],.056,tawny,.066);
    }
    face.box(s*(r-.021),0,.394,.028,width-.094,.032,edge,.881);
  }
  const top=upper+r+.164;
  if(h-top>.146){
    const w=r+.394;
    wood.box(0,top,.358,w*2+.128,.093,.36,peat,.913,.031);
    const rod=Array.from({length:11},(_,i)=>{
      const u=(i-5)/5;
      return [u*w,top+.089-.071*u*u,.529];
    });
    bentStock(wood,rod,.073,.114,tawny);
    for(let i=-4;i<=4;i++){
      const x=i*w*.196;
      const a=[x-.072,top-.041,.514],b=[x+.072,top-.041,.514];
      const c=[x,top-.143,.494],d=[x,top-.08,.567];
      thin.triangle(a,b,d,gold,.86);
      thin.triangle(a,d,c,rust);
      thin.triangle(b,c,d,edge);
    }
  }
  thin.append(face,0,upper,0);
}

// Cut a scalloped edge through the outer board. The underside remains
// open from post to post, including when the villagers pass beneath it.
export function entryHood(o,x){
  const {wood,tile,thin,id}=o;
  const rnd=random(5172+id);
  const green=id===2||id===7;
  const w=id===6?1.589:1.25;
  const paint=green?0x365349:0x884121;
  const p=(u,v,k=0)=>[x+u*w,2.943-.456*v-.048*sin(v*PI)+.118*u*u+k,.185+.664*v];
  wood.surface(peat,8,3,(u,v)=>p(2*u-1,v));
  for(let i=0;i<11;i++){
    const a=-1+2*i/11,b=a+.174;
    const hue=glaze(paint,green?0x829369:0xc27543,rnd(.163,.764));
    const flow=rnd(.983,1.071);
    const A=p(a,flow,.062),B=p(b,flow,.063);
    tile.quad(p(a,0,.019),p(b,0,.029),B,A,hue);
    tile.quad(A,B,p(b,flow,-.028),p(a,flow,-.019),paint,.592);
  }
  bentStock(wood,Array.from({length:13},(_,i)=>p(i/6-1,.869,-.064)),.144,.127,oak);
  for(const s of [-1,1]){
    const q=x+s*(w-.133);
    timber(wood,[q,2.01,.111],[q,2.569,.768],.127,tawny,.138);
    timber(wood,[q,2.438,.142],[q,2.552,.714],.118,oak,.13);
    peg(thin,q,2.518,.823,.042,brass);
  }
}

// Fired clay pots with a flared crown and a dark throat. Twin flues
// break the roofline on the hearth opposite the mill.
export function pots(o,x,y,z){
  const twin=o.id===5||o.id===1;
  const n=twin?2:1;
  let top=0;
  for(let j=0;j<n;j++){
    const a=x+(j-(n-1)/2)*.406,r=twin?.173:.223;
    const h=.327+((o.id*3+2*j)%5)*.087;
    top=Math.max(top,h);
    const ring=(u,f,v=1)=>[y+u*h,r*f,v];
    o.stone.turn(a,z,[ring(-.073,1.147,.671),ring(.121,1.083),ring(.168,.87),
      ring(.787,.729),ring(.819,.932),ring(.97,.99),ring(1,.881),
      ring(.983,.677,.464),ring(.644,.636,.193)],o.id%3?0xaf6038:0x98684a,9);
    o.thin.prism(a,y+.51*h,z,.117,.105,.071,0x2d1d19,8);
  }
  return top;
}
