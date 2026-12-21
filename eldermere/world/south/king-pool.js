import {Carving,glaze} from '../carve.js';
import {TAU,noise,random,mix} from '../land.js';
import {x0,y0,z0} from './king-stone.js';
import {votives} from './king-votives.js';

const {sin,cos,sqrt,max}=Math;
export const level=3.61;
export const cx=x0-2.5,cz=z0,rx=7.82,rz=4.614;
const stone=0x886e4c,base=0x534835,leaf=0x666c38,heart=0xc09a5b;
export function edge(a,d=0,h=0) {
  return [cx+(rx+d)*sin(a),y0+h,cz-(rz+d)*cos(a)];
}
function stair(stonework,r,a,b,tier,lift,d0,d1) {
  const shape=[];
  for(const [t,d] of [[.024,d0],[0,d0+.074],[.02,d1-.102],[.213,d1],[.936,d1-.022],
      [1,d1-.114],[.982,d0+.042],[.92,d0]]){
    const u=mix(a,b,t);
    shape.push([...edge(u,d+r(-.052,.03),tier+lift+r(-.026,.034)),r(.73,1.082)]);
  }
  // Bevel each worn block about its own centre. A radial offset from
  // the centre of the pool folds the inner return under the tread.
  const [mx,,mz]=edge((a+b)*.5,(d0+d1)*.5);
  const trim=shape.map(([x,y,z,v])=>[x+.034*(x-mx),y-.056,z+.034*(z-mz),v*.92]);
  const foot=trim.map(([x,y,z])=>[x,y0-.068,z,.44]);
  const hue=glaze(0x6c533a,stone,r(.31,1));
  stonework.wall(foot,trim,base,.81,false);
  stonework.wall(trim,shape,hue,.92,false);
  stonework.face(shape,hue,.9,true);
}
export function pool(state) {
  const {studio,nav}=state;
  const block=new Carving(),inlay=new Carving(),flags=new Carving();
  const r=random(41709);
  const profile=[
    [-.174,-.211,.747],[-.164,.64,.371],[-.087,.711,.611],[.018,.747,.954],
    [.376,.731,.991],[.43,.672,.818],[.494,.442,.582],[.658,.411,.902],[.681,-.276,.554]
  ];
  const pieces=31;
  for(let j=0;j<pieces;j++){
    const a=TAU*j/pieces+.022,b=TAU*(j+1)/pieces+.022;
    const cleft=j===1||j===12||j===25;
    const broken=j===6||j===21;
    const slope=cleft?.041:broken?.14:r(-.092,.104);
    const step=cleft?-.061:broken?.066:r(.009,.139);
    const h=(t)=>step+t*slope;
    const hue=glaze(stone,j%4?0x9e825d:leaf,r(.144,.871));
    const lip=(u,k)=>{
      const [d,v,w]=profile[k];
      const angular=mix(a+.0016,b-.0012,u);
      const crack=.028*sin(517.416*angular+.941*k);
      const water=k<3;
      const y=max(water&&k>0?.613:-.305,v+h(u)+crack);
      const raise=d+.052*sin(17.612*angular)+.027*sin(116.16*angular+1.336*k);
      return [...edge(angular,raise,y),w*(.379+.83*noise(19*angular,k*.331,38))];
    };
    block.surface(hue,4,profile.length-1,(u,v,i,k)=>lip(u,k),true);
    for(const v of [0,1]){
      const p=profile.map((_,k)=>lip(v,k));
      block.face(p,base,.52,!!v);
    }
    if(!cleft){
      const angles=[.018,.32,.712,.992];
      for(const k of [0,1]){
        const w=k?.018:.031;
        const bands=angles.map(t=>[...edge(mix(a,b,t),k?.317:.096,.747+h(t)),w,r(.644,1.16)]);
        inlay.tube(bands,k?heart:base,5);
      }
      const u=(a+b)/2,l=.762+h(.5);
      inlay.tube([[...edge(u-.038,.192,l),.014],[...edge(u,.31,l),.026],
        [...edge(u+.036,.191,l),.018],[...edge(u,.09,l),.022],[...edge(u-.038,.192,l),.012]],heart,4);
    }
    if(cos(a)<-.11)continue;
    const row=TAU/(pieces*2);
    for(let k=0;k<2;k++){
      const start=a+k*row+.002;
      stair(flags,r,start,start+row-.004,.316,h(.5)*.37,.523,1.141);
      if(r()<.8)stair(flags,r,start+row*.44,start+row*1.39-.005,.056,r(-.013,.014),1.193,1.879);
    }
  }
  // The inner sleeve is continuous at the waterline, even where the
  // upper courses have broken. It hides the cut edge from a grazing eye.
  block.surface(base,115,1,(u,v)=>edge(TAU*u,-.044,.615-.618*v));
  const n=25;
  for(let j=0;j<n;j++){
    const a=TAU*j/n;
    const [x,,z]=edge(a,.046);
    nav.trunk(x,z,cos(a)>.03?1.178:.876,.957,y0-.04);
  }
  for(let i=-3;i<=3;i++){
    const x=i*2.136;
    nav.trunk(cx+x,cz,minRadius(x),.765,y0-.02);
  }
  votives(state,block,inlay,flags);
  studio.mount(block,'stonework','The Weeping King · the broken wellhead',149,true);
  studio.mount(inlay,'gold','The Weeping King · chased channels',66,false);
  studio.mount(flags,'stonework','The Weeping King · steps at the water',103,false);
}
function minRadius(x){ return sqrt(1-(x/rx)**2)*rz*.754; }
