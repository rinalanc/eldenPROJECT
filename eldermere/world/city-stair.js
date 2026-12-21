import {PI,random,mix,roadX,roadY} from './land.js';
import {Carving,glaze} from './carve.js';
import {trail} from './grove.js';
import {yard,pigment as C} from './city-fabric.js';
import {tread} from './city-wear.js';

// A ribbon of masonry bends with the old causeway. The arches are cut
// out of that same ribbon, so the stair can be seen through from the
// western riverbank, the eastern glade and in flight above the valley.
const N=74;
const stride=41/N;
const t=i=>157+stride*i;
const point=(i,y,side,b=0,lum=1)=>[roadX(t(i))+side*(2.887+b),y,-t(i),lum];
const top=i=>roadY(t(i))-.277;
const foot=-10.81;
const led=-9.08;
const colour=0x805f4d;

function undercroft(q,rnd) {
  const {wall,trim}=q;
  const pj=(i,y,side,b,l)=>point(i,y,side,b,l);
  function section(i,j,a,b) {
    for(const side of [-1,1]) {
      const h=top(i),k=top(j);
      wall.quad(pj(i,a,side,0,.58),pj(j,b,side,0,.58),pj(j,k,side,0,.916),pj(i,h,side,0,.916),colour,.987);
      trim.quad(pj(i,h-.16,side,0,.618),pj(j,k-.16,side,0,.618),pj(j,k,side,.156,1.102),pj(i,h,side,.156,1.102),C.clay);
    }
    trim.quad(pj(i,a,1),pj(j,b,1),pj(j,b,-1),pj(i,a,-1),C.cliff,.394);
  }
  let cursor=0;
  for(const [left,right,drop,below] of [[3,12,2.866,1.257],[15,27,3.594,1.329],[31,44,4.328,1.585],
     [48,59,3.772,1.377],[62,71,2.979,1.024]]) {
    const mid=(left+right)*.5,half=(right-left)*.5;
    const spring=top(mid)-drop-below;
    for(let i=cursor;i<left;i++)section(i,i+1,foot,foot);
    cursor=right;
    for(const v of [-1,1]){
      const edge=mid+v*half;
      trim.quad(pj(edge,foot,-1),pj(edge,foot,1),pj(edge,spring,1),pj(edge,spring,-1),C.cliff,.432);
      for(const s of [-1,1]){
        const rim=[[-.043,-.024,.638],[.013,.083,.813],[.096,.144,1.02],
                   [.419,.108,.956],[.483,.291,1.256],[.523,.026,.744]];
        const row=(a,d,f,lum)=>pj(mid+v*(half+d/stride)*Math.cos(a),
          spring+(drop+d)*Math.sin(a),s,f,lum);
        let last=rim.map(([d,f,l])=>pj(edge+v*d/stride,led,s,f,l));
        for(let i=0;i<=10;i++){
          const arc=PI*i/20;
          const next=rim.map(([d,f,l])=>row(arc,d,f,l));
          const light=rnd(.712,.981);
          for(let j=1;j<last.length;j++)trim.quad(last[j-1],last[j],next[j],next[j-1],i===10?C.chalk:C.ash,light);
          if(s===1&&i){
            const a=arc-PI/20;
            section(mid+v*half*Math.cos(a),mid+v*half*Math.cos(arc),
              spring+drop*Math.sin(a),spring+drop*Math.sin(arc));
          }
          last=next;
        }
      }
    }
  }
  for(let i=cursor;i<N;i++)section(i,i+1,foot,foot);
}

function support(state,q,vines,rnd,s,i) {
  const [x,,z]=point(i,0,s,.258);
  const ground=roadY(t(i)),h=ground+.642;
  const reach=rnd(.96,1.321);
  q.wall.turn(x,z,[[foot-.116,reach,.747],[h,.64,.881]],0x856451,7,.116);
  q.trim.prism(x,ground-.522,z,.746,.856,.381,C.cliff,7,.777,.116);
  q.trim.prism(x,ground-.211,z,.897,.805,.166,C.ash,7,.851,.116);
  state.nav.obstacle(x,z,.657,h-foot+.29,foot);
  // Joined courses lead into the worn conical cap. The chalk edge
  // and the foot of the cone have no hidden, opposed horizontal caps.
  const ring=(height,r,light)=>Array.from({length:7},(_,j)=>{
    const a=.116+j*2*PI/7;
    return [x+r*Math.sin(a),h+height,z+r*Math.cos(a),light];
  });
  const footRing=ring(-.139,.716,.79),lip=ring(-.041,.723,.914);
  const shoulder=ring(-.017,.74,1.042),neck=ring(.052,.678,.856),tip=ring(.408,.111,1);
  q.trim.face(footRing,C.cliff,.609,true);
  q.trim.wall(footRing,lip,C.chalk,.92,false);
  q.trim.wall(lip,shoulder,C.chalk,1.034,false);
  q.trim.wall(shoulder,neck,C.ash,1,false);
  q.trim.wall(neck,tip,C.ash,.984,false);
  q.trim.face(tip,C.ash,.984);
  if(i>8&&i<60) {
    const drop=ground-foot;
    q.trim.prism(x,foot+drop*.368,z,mix(reach,.64,.36)+.09,mix(reach,.64,.36)+.059,.179,C.ash,7,.796,.116);
    for(let j=0;j<5;j++)trail(vines,x+s*rnd(.722,.996),ground-.358,z+rnd(-.51,.51),rnd(.85,2.981),rnd,0x727040,.871);
  }
}

export function buildStair(state) {
  const q=yard(state,'The folded stair',161,4.19);
  const vines=new Carving(),rnd=random(29933);
  const {trim,wall}=q;
  undercroft(q,rnd);
  let oldH=roadY(t(0))-.109;
  const lastTop=[];
  for(let i=0;i<N;i++){
    const a=t(i),b=t(i+1),hA=roadY(a),hB=roadY(b),xA=roadX(a),xB=roadX(b);
    const h=mix(hA,hB,.542)+.032;
    // Wide flagstones have a bright worn shoulder into a near-black
    // riser. The joint falls on a different line at every step.
    const count=i%3===1?4:3,w=5.714/count;
    const tint=glaze(0x86715b,0xbb9068,rnd());
    trim.quad([xA-2.899,h-.043,-a],[xA+2.899,h-.043,-a],[xB+2.899,h-.043,-b],[xB-2.899,h-.043,-b],C.mortar,.421);
    let start=-2.857;
    for(let j=0;j<count;j++){
      const end=j===count-1?2.857:-2.857+w*(j+1+rnd(-.27,.27));
      const tail=i%2?.022:0;
      const l=start+.007+(j===0?tail:0),r=end-.007-(j===count-1?tail:0);
      const v=h+rnd(-.013,.012),v2=v+rnd(-.018,.015);
      const col=rnd(.739,1.131);
      const shine=rnd(.734,1.181);
      const level=mix(v,v2,.5);
      tread(trim,xA+l,xA+r,level,-a+.031,stride+.094,Math.max(.13,level-oldH+.102),
        tint,17863+i*27+j,.74*col+.26*shine,(xB-xA)*(1+.094/stride),.69);
      start=end;
    }
    oldH=h;
    for(const s of [-1,1]) {
      const p=(u,y,d)=>point(i+u,y,s,d);
      const z=-(a+b)*.5;
      const x=(xA+xB)*.5+2.883*s;
      const upper=h+(rnd()<.109&&i>9?.263:.506);
      const bottom=top(i),next=top(i+1);
      const w=Math.hypot(stride,xA-xB);
      const back=.245,front=-.249;
      for(const d of [back,front]){
        wall.quad(p(0,bottom,d),p(1,next,d),p(1,upper,d),p(0,upper,d),C.ash,.933);
      }
      // The underside runs unbroken to the outside edge. Its one
      // exposed bevel projects beyond that edge and rejoins the wall.
      trim.quad(p(0,bottom,back),p(1,next,back),p(1,next+.053,back+.051),
        p(0,bottom+.053,back+.051),C.ash,.836);
      const profile=(u,y)=>[p(u,y-.117,front-.064),p(u,y-.117,back+.065),p(u,y,back+.051),p(u,y,front-.046)];
      trim.wall(profile(.008,upper),profile(.992,upper),C.chalk,rnd(.667,.932));
      // Adjacent parapet blocks share a joint. Only the exposed step
      // between their two coping heights needs a returning face.
      const end=(u,a,b)=>trim.quad(p(u,a,front),p(u,a,back),p(u,b,back),p(u,b,front),C.ash,.669);
      const side=s>0?1:0;
      if(!i)end(0,bottom-.077,upper-.099);
      else if(Math.abs(upper-lastTop[side])>.001)end(0,lastTop[side]-.099,upper-.099);
      if(i===N-1)end(1,next-.077,upper-.099);
      lastTop[side]=upper;
      trim.quad(p(0,bottom,-2.887),p(1,next,-2.887),p(1,next,back),p(0,bottom,back),C.cliff,.522);
      state.nav.block(x,z,.503,w,upper-h+1.997,h-1,true);
      if(rnd()<.261)trail(vines,x+s*.354,upper,z,rnd(.577,1.81),rnd,0x717e45,.871);
    }
  }
  for(const i of [1.17,13.48,29,46,60.49,72.64])for(const s of [-1,1])support(state,q,vines,rnd,s,i);
  state.studio.mount(vines,'leaf','Rootfalls under the stair',72,false);
  q.finish();
}
