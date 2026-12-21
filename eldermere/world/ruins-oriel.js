import {glaze} from './carve.js';
import {PI, TAU, random, smooth} from './land.js';

const {sin,cos,min,max}=Math;

// A single path, from the foot of the east jamb over the crown to the
// foot of the west jamb. A block spans the crown rather than two stones
// with overlapping ends. Distances run along the bed, then outwards.
function opening(x,y,r,rise) {
  const scale=(r+rise)*.5, length=scale*PI;
  const at=(s,d,z,light)=>{
    const a=max(0,min(PI,s/scale));
    return [x+(r+d)*cos(a),y+(rise+d)*sin(a)+min(0,s,length-s),z,light];
  };
  return {length,at};
}

// The corners need not be perfectly convex. Fan from the middle of
// the bed to avoid crossing a turned-down corner with a diagonal.
function lid(out,centre,points,dye,light) {
  const n=out.point(centre,dye,light);
  for(const p of points)out.point(p,dye,light);
  for(let i=0;i<points.length;i++)out.f.push(n,n+1+i,n+1+(i+1)%points.length);
}

// Cut back the corners, then roll the outer arris into the face. Each
// voussoir has an undercut bed and a slightly different depth and rake.
function stone(out,rnd,at,a,b,w,front,back,dye,lum,lip) {
  const h=b-a, chip=rnd(.007,.021), tilt=rnd(-.007,.007);
  const rim=[[.088,0],[.84,0],[1,.138],[1,.925],[.931,1],[.137,1],[0,.909],[0,.116]];
  const faces=[[],[],[]];
  for(const [u,v] of rim) {
    const i=u===0||u===1?u:rnd(.52,1.42)*(u<.5?u:u-1)+(u<.5?0:1);
    const j=v===0||v===1?v:rnd(.48,1.42)*(v<.5?v:v-1)+(v<.5?0:1);
    const d=w*i, s=a+h*j, cut=chip*rnd(.68,1.09);
    const glint=(.83+.29*j)*rnd(.83,1.15);
    const z=front+tilt*(i+j-1);
    faces[0].push(at(s,d+lip,back,.31+.27*(1-i)));
    faces[1].push(at(s,d,z-cut,.48+.42*glint));
    faces[2].push(at(s+cut*(1-2*j),d+cut*(1-2*i),z,glint*(i<.5?1.39:.94)));
  }
  const [rear,step,face]=faces;
  out.wall(rear,step,dye,lum,false);
  out.wall(step,face,glaze(dye,0xe15842,.23),lum,false);
  lid(out,at((a+b)*.5,w*.5,front+.002,.92),face,dye,lum);
  lid(out,at((a+b)*.5,w*.5+lip,back,.56),rear.reverse(),dye,lum*.63);
}

function courses(out,rnd,curve,beds,width,z,rear,colour,lip=0,stop=Infinity) {
  const {length,at}=curve;
  const arcCount=2*Math.floor(length/.288)+1;
  const turns=Array.from({length:arcCount+1},(_,i)=>length*i/arcCount);
  const joints=[...beds,...turns,...beds.slice().reverse().map(s=>length-s)];
  for(let i=1;i<joints.length;i++) {
    const a=joints[i-1], b=joints[i];
    if(a>=stop) break;
    const tint=colour((a+b)*.5,length);
    const key=i===joints.length/2;
    stone(out,rnd,at,a+.004,b-.004,width*rnd(.94,1.051)*(key?1.19:1),
      z+rnd(-.014,.011)+(key?.024:0),rear,tint,rnd(.71,1.03),lip);
  }
}

// The opening to the red sky is deep enough to show the returns of
// the voussoirs in profile. The narrow ledge stops at the blind wall.
export function westReveal(cut) {
  const curve=opening(-3.412,5.921,1.095,.96),rnd=random(50473);
  const {length,at}=curve, dark=0x492d28;
  const bed=-2.14, front=-56.604, rear=-57.139, bedDepth=.045;
  const west=-3.412-1.466,east=-3.412+1.482,base=5.921+bed,coping=7.558;
  for(const z of [front,rear]) {
    for(let j=0;j<32;j++) {
      const a=at(length*j/32,bedDepth,z,.67),b=at(length*(j+1)/32,bedDepth,z,.67);
      cut.quad(a,[a[0],coping,z,.44],[b[0],coping,z,.46],b,dark);
    }
    for(const s of [1,-1]) {
      const x=-3.412+s*(1.095+bedDepth), end=s<0?west:east;
      cut.quad([x,base,z],[end,base,z],[end,coping,z],[x,coping,z],dark,.61);
    }
  }
  for(const x of [west,east])cut.quad([x,base,rear],[x,base,front],
    [x,coping,front],[x,coping,rear],dark,.77);
  cut.quad([west,coping,front],[east,coping,front],[east,coping,rear],[west,coping,rear],0x815646);
  const q=[bed,...Array.from({length:33},(_,i)=>length*i/32),length-bed];
  for(let j=1;j<q.length;j++) {
    const a=q[j-1],b=q[j];
    cut.quad(at(a,bedDepth,front),at(b,bedDepth,front),at(b,bedDepth,rear),at(a,bedDepth,rear),dark,.59);
  }
  courses(cut,rnd,curve,[-2.14,-1.961,-1.807,-1.655,-1.497,-1.314,-1.204,-1.041,
    -.883,-.74,-.629,-.491,-.337,-.243,-.121],.144,-56.531,-57.153,()=>0xc05242,.018);
}

// A broken oil lamp in the shadow of the recess. The dark panes show
// between the ribs, with a little light only on the copper hems.
function hangingLamp(cut) {
  const x=-1.352,z=-56.277,iron=0x432525,rust=0x924432;
  const knot=(h,r,L=.62)=>[h,r,L];
  const lower=[knot(5.796,.005),knot(5.832,.028),knot(5.851,.023),
    knot(5.882,.078),knot(5.903,.125),knot(5.917,.123),knot(5.927,.109,.87)];
  cut.turn(x,z,lower,iron,10);
  cut.turn(x,z,[[5.916,.081,.52],[5.963,.108,.47],[6.116,.114,.32],[6.157,.094,.29]],0x291819,10);
  cut.turn(x,z,[[6.133,.109,.44],[6.139,.142,.96],[6.161,.143,.64],
    [6.177,.117,.49],[6.246,.05,.67],[6.276,.043,.87],[6.292,.018,.48]],iron,10);
  for(const [h,r] of [[5.911,.126],[6.147,.145],[6.256,.052]]) {
    cut.turn(x,z,[[h-.005,r-.004,.38],[h,r,.72],[h+.005,r-.003,.92]],rust,15);
  }
  for(let i=0;i<8;i++) {
    const a=i*TAU/8+.208;
    const stem=(h,r,w)=>[x+sin(a)*r,h,z+cos(a)*r,w,.47-.3*sin(a)];
    cut.tube([stem(5.899,.099,.023),stem(5.973,.124,.009),stem(6.061,.122,.008),
      stem(6.113,.135,.013),stem(6.152,.123,.017)],rust,5);
  }
  for(let i=0;i<5;i++) {
    const loop=Array.from({length:13},(_,j)=>{
      const a=j*TAU/12;
      return [x+.033*cos(a)*(i%2?.42:1),6.325+.091*i+.057*sin(a),
        z+.029*cos(a)*(i%2?1:-.22),.006];
    });
    cut.tube(loop,iron,4,.81);
  }
  cut.tube([[x,6.736,z,.019],[x,6.775,z-.038,.023],[x,6.779,-56.563,.018]],iron,6,.59);
}

// Fold the lamina over a continuous midrib. Only the youngest leaves
// on the outside of a shoot keep a sharp point. Width and roll select
// whether the eye sees the front, the rim, or just a bright eyelash.
function leaf(out,rnd,p,angle,len,shade) {
  const c=cos(angle),s=sin(angle),w=rnd(.284,.426),roll=rnd(-.89,.59);
  const rise=rnd(.18,.62), curl=rnd(-.22,.11), bow=rnd(-.22,.22);
  const n=out.count,dy=glaze(0x278a3e,0x79a742,rnd());
  const tint=glaze(dy,0xcb8341,rnd(0,.183));
  const profile=[[0,.013],[.091,.69],[.24,.97],[.368,.765],[.447,1],
    [.572,.819],[.657,.529],[.766,.437],[1,.014]];
  for(const [t,u] of profile) {
    const k=sin(t*PI),dx=t+bow*k*.14;
    for(const side of [-1,0,1]) {
      const v=side*u,b=w*v+bow*k;
      const a=dx-.069*max(.12-t,0)*u+.053*v-.026*v*v;
      const depth=rise*t+curl*k+.141*k*(1-Math.abs(v))+w*roll*v+.036*sin(t*8)*v;
      const light=(.52+.63*t+.26*k+(!side?.32:side*roll*.21))*shade;
      out.vertex(p[0]+len*(s*a+c*b),p[1]+len*(-c*a+s*b),p[2]+len*depth,
        tint,light,.5+.482*side,t);
    }
  }
  out.skin(n,2,profile.length-1,true);
}

// The old stem clings to the return, bows out and finds purchase in the
// next joint. Leave air between sprays, especially beside the seated hand.
function climber(wood,leaves) {
  const rnd=random(516372);
  const stem=t=>[-.782-.063*sin(17*t)-.028*cos(29*t),
    4.477+t*2.538,-56.047-.047*cos(t*17)+.026*sin(13*t),
    .022-.012*t,.88+.34*cos(13*t)];
  const main=Array.from({length:45},(_,i)=>stem(i/44));
  wood.tube(main,0x735037,7);
  const strand=main.map(([x,y,z,r],i)=>[x+r*cos(.749*i),y,z+r*sin(.749*i),r*.31,.91+.41*sin(.731*i)]);
  wood.tube(strand,0x9c6741,5);
  const sprays=[
    [.045,.127,-.121,6,.091],[.081,-.083,.124,4,.113],[.14,.173,-.128,5,.103],[.201,.22,.054,6,.098],
    [.272,-.104,-.064,4,.109],[.314,.201,.063,6,.113],[.411,.126,-.114,4,.089],
    [.5,-.176,-.185,8,.113],[.53,.195,-.022,6,.112],[.558,-.146,.056,5,.1],
    [.601,.174,-.108,7,.127],[.641,-.164,.107,7,.114],[.705,.122,-.133,6,.131],
    [.748,-.135,-.161,7,.147],[.765,-.146,.138,9,.116],[.831,-.163,.037,8,.132],
    [.86,-.173,.153,7,.124],[.912,.206,-.113,7,.116],[.931,-.159,.106,6,.103],
    [.26,.191,-.18,6,.119],[.334,.095,.129,5,.088],[.49,.204,-.09,7,.109],
    [.579,-.092,-.136,6,.106],[.691,.153,-.01,6,.103],[.779,.206,-.103,7,.112],
    [.818,.172,-.019,6,.093],[.897,-.137,-.106,6,.111]
  ];
  for(const [start,dx,dy,n,size] of sprays) {
    const [x,y,z]=stem(start),sign=Math.sign(dx), sweep=rnd(.057,.129),light=rnd(.721,1.17);
    const twig=Array.from({length:n+1},(_,j)=>{
      const t=j/n;
      return [x+t*dx,y+t*dy+sweep*sin(PI*t),z+.088*t+.048*sin(PI*t),.012-.01*t];
    });
    wood.tube(twig,0x6a492e,4,.84);
    for(let j=1;j<=n;j++) {
      const angle=sign*((j%2?1.34:-.11)+rnd(-.48,.48));
      leaf(leaves,rnd,twig[j],angle,size*rnd(.629,1.196)*(1-.27*j/n),light);
    }
  }
  for(const [t,side,scale] of [[.243,1,.126],[.313,-1,.11],[.476,1,.171],[.591,-1,.102],[.784,1,.115]]) {
    const [x,y,z]=stem(t);
    const thread=Array.from({length:25},(_,i)=>{
      const k=i/24,a=TAU*1.41*k, r=(1-k*.89)*scale;
      return [x+side*(scale-r*cos(a)),y+r*sin(a)-.071*k,z+.041*k,.006-.004*k];
    });
    wood.tube(thread,0x896538,4,.81);
  }
}

// Warm sandstone is worn through to a cooler layer beneath the tread.
// Lay just one layer over the ground so the worn tops never shear into
// another set of paving. Narrow joints leave the earth visible.
function sett(out,rnd,x,y,z,width,depth,h,colour,light,corner=.092,surface) {
  const a=width*.5,b=depth*.5;
  const chip=()=>rnd(.34,1)*min(a*.52,b*.73,corner);
  const rim=[[-a+chip(),b],[a-chip(),b],[a,b-chip()],[a,-b+chip()],
    [a-chip(),-b],[-a+chip(),-b],[-a,-b+chip()],[-a,b-chip()]];
  // The exposed edge of the step has lost two chips. Carry both cuts
  // through the bevel and into the darker course below the lip.
  if(h<.12 && width>.36)rim.splice(1,0,[-.61*a,b-.019,-.007],[-.41*a,b+.008],
    [-.17*a,b+.012],[.08*a,b-.005,-.019],[.21*a,b-.03,-.01],[.48*a,b+.007]);
  const skew=rnd(-.027,.027),top=[],lip=[],foot=[];
  for(const [X,Z,wear=0] of rim) {
    const k=y+skew*X+rnd(-.006,.002)+wear;
    foot.push([x+X*.961,y-h,z+Z*.944,rnd(.23,.43)]);
    lip.push([x+X,k-min(h*.31,rnd(.014,.036)),z+Z,rnd(.63,1.021)]);
    const u=x+X*rnd(.826,.965),v=z+Z*rnd(.832,.973);
    top.push([u,surface?max(k,surface(u,v)+.007):k,v,rnd(.841,1.19)]);
  }
  out.wall(foot,lip,colour,light,false);
  out.wall(lip,top,glaze(colour,0xd86b43,.23),light,false);
  lid(out,[x,y+.002,z],top,colour,light);
}

export function chapelPaving(cut,rnd,px,pz,tone,surface) {
  const split=rnd()<.684;
  const joint=split?rnd(.267,.56):.84;
  const add=(x,w)=>sett(cut,rnd,x,surface(x,pz)+rnd(.009,.014),pz,w-.019,.407,.139,
    glaze(0x935540,0x705338,rnd()),tone*rnd(.918,1.193),.092,surface);
  add(px-.42+joint*.5,joint);
  if(split)add(px+joint*.5,.84-joint);
}

function chip(cut,rnd,x,y,z,w,d,angle) {
  const colour=glaze(0x694632,0x99833e,rnd()),tilt=rnd(-.26,.26);
  const a=cos(angle),b=sin(angle),n=9;
  const shape=Array.from({length:n},(_,i)=>{
    const p=i*TAU/n, u=w*.5*sin(p)*rnd(.78,1.12),v=d*.5*cos(p)*rnd(.82,1.16);
    return [u*a+v*b,v*a-u*b,tilt*u+rnd(-.01,.009),rnd(.69,1.16)];
  });
  const bed=(h,r,l)=>shape.map(([u,v,m,k])=>[x+r*u,h+r*m,z+r*v,l*k]);
  const h=y-3.978,low=bed(3.972,.836,.28),waist=bed(y-.36*h,1,.71);
  const crown=bed(y-.083*h,.745,1.07),top=bed(y,.457,1.19);
  cut.wall(low,waist,colour,.81,false);
  cut.wall(waist,crown,colour,1,false);
  cut.wall(crown,top,colour,1,false);
  lid(cut,[x+.007,y+.012,z],top,colour,1.14);
}

// The worn leather grip of a broken crook, wedged under the east
// sill. The binding changes pitch where the wood begins to bend.
function crook(cut,fibre) {
  const path=t=>[-.986+.396*t,4.359-.309*t+.045*t*t,-56.101+.264*t-.131*t*t];
  const stave=Array.from({length:13},(_,i)=>{
    const t=i/12;
    return [...path(t),.046-.021*t,.57+.34*sin(t*PI)];
  });
  cut.tube(stave,0x694027,9);
  const handle=Array.from({length:11},(_,i)=>{
    const t=.192+i*.067;
    return [...path(t),.052-.016*t,.91+.36*sin(t*PI)];
  });
  fibre.tube(handle,0xe8aa51,10,1.54,(p,a,j)=>{
    p[3]*=.839+.47*cos(a-.29)+.105*sin(j*4.302);
    p[5]=j/10;
    return p;
  });
  for(const t of [.067,.169,.88]) {
    const r=.053-.011*t;
    cut.tube([[...path(t-.029),r-.008],[...path(t-.021),r],
      [...path(t+.02),r],[...path(t+.028),r-.008]],0x583324,10);
  }
  const lace=Array.from({length:70},(_,i)=>{
    const t=.189+.664*i/69,[x,y,z]=path(t),a=TAU*(t*11+.762*t*t);
    const r=.054-.016*t,p=sin(a)*r,q=cos(a)*r;
    return [x+.516*p-.31*q,y+.827*p+.133*q,z+.911*q,.005];
  });
  cut.tube(lace,0x704026,4);
  cut.tube([[...path(.972),.029],[...path(1),.034],[-.571,4.074,-55.968,.026],
    [-.569,4.04,-55.968,.022],[-.592,4.003,-55.972,.016]],0x8f5c32,8);
}

function footstones(cut,vines,rnd) {
  // Riven end of the seat and a return rising into the right buttress.
  for(const [x,y,z,w,d,h,tint,k] of [
    [-.976,4.214,-56.338,.572,.526,.29,0x472e26,.59],
    [-.986,4.452,-56.351,.534,.474,.263,0x49241e,.73],
    [-.987,4.524,-56.321,.63,.593,.116,0xd03c31,1.42],
    [-1.415,4.488,-56.308,.419,.506,.189,0x8a3d31,.87],
    [-.754,4.865,-56.296,.193,.441,.388,0x623825,.69],
    [-.793,4.948,-56.256,.259,.463,.113,0x914a31,.92]
  ])sett(cut,rnd,x,y,z,w,d,h,tint,k,.069);
  // A tumble under the worn lip. The tall chips are pushed back against
  // the bench. A few small ones sit in the dirt ahead of it.
  for(const [x,y,z,w,d,a] of [
    [-2.433,4.161,-54.93,.281,.147,-.41],[-2.29,4.218,-54.962,.206,.13,.394],
    [-2.214,4.171,-55.011,.147,.169,-.529],[-2.087,4.139,-55.147,.282,.219,-.418],
    [-1.964,4.164,-55.247,.163,.19,.132],[-2.347,4.128,-54.836,.219,.178,-.197],
    [-2.175,4.089,-54.908,.213,.125,-.19],[-2.035,4.082,-55.018,.204,.184,.247],
    [-1.087,4.058,-55.801,.234,.185,-.281],[-.879,4.079,-55.964,.21,.207,.527],
    [-.711,4.127,-56.043,.202,.134,.128],[-2.318,4.162,-54.897,.119,.089,.211],
    [-2.055,4.118,-55.072,.098,.13,.273],[-.993,4.121,-56.026,.123,.149,-.23]
  ])chip(cut,rnd,x,y,z,w,d,a);
  crook(cut,vines);
}

export function blindArch(bricks,cut,vines) {
  // One unbroken dark recess keeps the far edge of the hat legible.
  bricks.box(-1.429,5.647,-56.742,1.546,3.76,.461,0x1b1315,.291,.036);
  bricks.box(-.79,5.458,-56.637,.255,3.287,.411,0x452a24,.57,.033);
  const {length,at}=opening(-1.511,6.074,.409,.831), rnd=random(7519);
  // The broken end of the moulding turns back into the dark wall.
  const curve={length,at:(s,d,z,l)=>at(s,d,z-.364*smooth(.36,.74,s/length),l)};
  courses(cut,rnd,curve,[-2.227,-2.064,-1.905,-1.721,-1.557,-1.401,-1.25,
    -1.129,-.999,-.846,-.696,-.597,-.47,-.317,-.193,-.108],.22,-56.229,-56.591,
    (s,end)=>glaze(0x9c4637,0x231719,max(0,min(1,s/end*2.82-.43))),0,length*.74);
  hangingLamp(cut);
  climber(cut,vines);
  footstones(cut,vines,rnd);
}
