import {Carving,glaze} from './carve.js';
import {PI,TAU,random} from './land.js';
import {timber,oak,peat,brass,edge,tawny} from './joinery.js';
import {halo,bentStock,peg} from './mill-stock.js';

const {cos,sin,abs}=Math;
const walnut=0x43251e, gilt=0xd1984d, aged=0x805138;
const local=()=>({wood:new Carving(),thin:new Carving(),fire:new Carving(),tile:new Carving()});
function attach(o,b,x,y,z,yaw,k=1){
  for(const key in b)o[key].append(b[key],x,y,z,yaw,k);
}

// The eight blades of the seal turn up again in the dormer window.
// Each glowing quarry is its own convex cut, framed in dark oak.
function wheelLight({wood,thin,fire},x,y,z,R,lobes){
  const point=(a,r,w=0,q=1)=>[x+R*r*sin(a),y+R*r*cos(a),z+w,q];
  const ring=(r,d)=>Array.from({length:24},(_,j)=>point(j*TAU/24,r,d));
  wood.wall(ring(1.123,-.083),ring(1.123,.032),walnut);
  halo(wood,x,y,z+.051,R*1.039,.052,aged,'z',24);
  halo(thin,x,y,z+.073,R*.956,.016,edge,'z',24);
  const step=TAU/lobes;
  for(let j=0;j<lobes;j++){
    const a=j*step;
    const pane=[[0,.193,1.42],[-.377,.574,.823],[-.302,.812,.713],
      [0,.915,1.041],[.302,.812,.854],[.377,.574,1.026]]
      .map(([u,r,q])=>point(a+step*u,r,.059,q));
    fire.face(pane,j%2?0xffac44:0xffda70);
    const outer=point(a+.5*step,1.054,.086);
    peg(thin,outer[0],outer[1],outer[2],.024,brass);
  }
  halo(thin,x,y,z+.072,R*.159,.023,tawny,'z',12);
  fire.face(ring(.121,.068),0xffdf88,1.276);
}

// A swept eyebrow above the round window. Its cheeks run into the
// main tiles and the ridge dies into the uphill side of the roof.
export function crossGable(o,w,d,h,side,offset,size){
  const g=local(),{wood,thin,tile}=g;
  const randomTile=random(5318+o.id),cool=o.id===5||o.id===2;
  const plaster=cool?0xad8a65:0xc69d65;
  const colour=cool?0x36504c:0x6f2921,light=cool?0x839277:0xb25930;
  const pitch=2.344;
  const edgeH=.913;
  const run=(w+.76)/size;
  const face=[[-.921,-.313,0],[.921,-.313,0],[.921,edgeH,0],[0,pitch-.099,0],[-.921,edgeH,0]];
  const rear=face.map(([x,y])=>[x,y-.265,-run]);
  wood.wall(rear,face,plaster,.77);
  const path=Array.from({length:15},(_,i)=>{
    const u=(i-7)/7;
    return [u*1.194,pitch-.028-1.54*abs(u)-.181*sin(abs(u)*PI),.214];
  });
  bentStock(wood,path,.147,.166,walnut);
  const p=(a,v,b=0)=>{
    const t=abs(a);
    return [1.193*a,pitch+.072-1.544*t-.181*sin(t*PI)-.184*v+b,
      .241-v*(run+.174)];
  };
  for(const side of [-1,1]){
    wood.surface(peat,6,2,(u,v)=>p(side*u,v,-.054),side<0);
    for(let j=0;j<6;j++){
      for(let i=0;i<7;i++){
        const a=(i+.018)/7,b=(i+.991)/7;
        const c=j/6,d=(j+1.094)/6;
        const tint=glaze(colour,light,randomTile(.059,.81));
        const A=p(side*d,a,.051),B=p(side*d,b,.066);
        tile.quad(p(side*c,a,.013),p(side*c,b,.016),B,A,tint,randomTile(.743,1.1));
        tile.quad(A,B,p(side*d,b,-.026),p(side*d,a,-.034),colour,.613);
      }
    }
    const x=side*.847;
    timber(wood,[side*.925,1.01,.029],[side*.925,.882,-run*.68],.154,walnut,.093);
    timber(wood,[side*.926,.129,.007],[side*.926,.901,-.876],.093,oak,.074);
    wood.box(x,.283,.057,.142,1.316,.159,walnut,1,.022);
    timber(wood,[x,.811,.05],[x*.32,1.82,.063],.123,oak,.117);
    timber(wood,[x,-.166,.086],[x,-.648,-.573],.112,oak,.103);
    wood.box(x,-.273,.132,.208,.158,.241,tawny,.863,.012);
    for(const y of [.103,.728])peg(thin,x,y,.135,.031,gilt);
    const pt=p(side,0,-.101);
    thin.turn(pt[0],pt[2],[[pt[1]-.389,.009],[pt[1]-.261,.084],
      [pt[1]-.164,.04],[pt[1]-.11,.094],[pt[1],.078]],aged,7);
    halo(thin,pt[0],pt[1]-.158,pt[2],.066,.017,brass,'y',8);
  }
  const roof=p(0,0,.081);
  wood.rod(roof,p(0,1,.081),.114,colour,8,.086);
  wood.turn(0,.24,[[pitch-.064,.077],[pitch+.226,.088],[pitch+.252,.128],
    [pitch+.323,.083],[pitch+.51,.012]],gilt,8);
  wood.box(0,-.212,.057,2.083,.188,.26,walnut,.851,.033);
  wood.box(0,-.11,.131,2.146,.083,.224,tawny,.973,.023);
  wheelLight(g,0,.728,.039,.583,o.id===4?8:6);
  // Near the wheel keep everything, including the braces, above the rim.
  attach(o,g,side*(w+.788),h+.183,-d*offset,side*PI/2,size);
}

// The upstream gable carries a dovecote with a lead-capped spire. Keep
// the openings genuinely hollow so the sky shows between the uprights.
export function dovecote(o,x,y,z){
  const {wood,thin,fire}=o;
  const base=y-.161;
  const turn=(rows,color)=>wood.turn(x,z,rows.map(([h,r,q])=>[base+h,r,q]),color,8,PI/8);
  turn([[-1.174,.63,.593],[.029,.632],[.136,.857],[.29,.724],[.356,.686]],walnut);
  turn([[.162,.831],[.214,.839]],edge);
  turn([[.317,.673],[.432,.631],[1.054,.618],[1.206,.799]],0xa3704a);
  for(let j=0;j<8;j++){
    const a=j*PI/4,u=sin(a),v=cos(a);
    const point=(r,w,h)=>[x+r*u+v*w,base+h,z+r*v-u*w];
    wood.face([point(.628,-.129,.551),point(.628,.129,.551),point(.628,.129,.847),
      point(.628,0,.971),point(.628,-.129,.847)],0x271d19,.49);
    wood.box(...point(.659,0,.533),.333,.056,.169,tawny,.691,.012,a);
    const q=point(.616,.255,.961);
    wood.prism(...q,.083,.061,1.476,walnut,6);
    const foot=point(.641,.263,1.117);
    wood.prism(...foot,.097,.099,.197,aged,6);
  }
  const bowl=base+1.372;
  thin.turn(x,z,[[bowl,.391,.74],[bowl+.092,.392],[bowl+.166,.311],
    [bowl+.351,.231],[bowl+.586,.211],[bowl+.697,.123],
    [bowl+.776,.023]],0xb9803e,12);
  thin.prism(x,bowl-.121,z,.084,.044,.261,brass,8);
  halo(thin,x,bowl+.136,z,.334,.026,gilt,'y',12);
  turn([[2.099,.61,.7],[2.192,.828],[2.315,.852],[2.411,.94]],walnut);
  turn([[2.299,.759,.493],[2.391,1.037],[2.451,1.061],[2.6,.743],
    [2.931,.523],[3.317,.327],[3.797,.181],[4.23,.063]],0x386151);
  for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4;
    thin.tube([[2.448,1.058],[2.6,.747],[2.931,.525],[3.317,.333],[3.797,.187],[4.235,.059]]
      .map(([h,r])=>[x+sin(a)*r,base+h,z+cos(a)*r,.027]),edge,4);
  }
  wood.turn(x,z,[[base+4.11,.056],[base+4.241,.161],[base+4.359,.138],
    [base+4.428,.054],[base+4.959,.007]],brass,8);
  fire.prism(x,base+4.261,z,.167,.151,.054,0xffca59,8);
}
