import {Carving,glaze} from '../carve.js';
import {PI,TAU,mix,random,smooth} from '../land.js';
import {trail,blade} from '../grove.js';
import {leaflet} from '../heartwood.js';
import {level,stone,face} from './king-stone.js';
import {girdle} from './king-diadem.js';

const {max,sin,cos}=Math;
const root=0x53452c,earth=0x887449,fern=0x6c8238,amber=0x9c863c;
export function ivy(bark,leaves,pts,seed,scale=1) {
  const length=pts.length,phase=seed(0,6.28);
  for(let j=0;j<length;j++) {
    const f=j/length;
    const p=pts[j];
    const angle=j*2.386+phase;
    const w=scale*(1-.539*f);
    const n=j%4===1?2:1;
    for(let k=0;k<n;k++){
      const u=angle+k*2.424;
      const h=seed(.159,.341)*w,tone=seed(.477,.991);
      const color=glaze(fern,amber,smooth(.3,1,f+.35*sin(3.67*f+phase)));
      if(j%5===1)leaflet(leaves,p,u,h,-.442*h,.414*h,color,tone,.412);
      else blade(leaves,p,u,h,-.741*h,.401*h,color,tone,.638);
    }
  }
  bark.tube(pts.filter((p,i)=>i%2===0||i===length-1),root,4);
}

// Stone locks fold behind the ears, developing a different fluted
// profile at each height. Some survive only as a loose curl in the bank.
export function locks({studio}) {
  const surface=new Carving(),light=new Carving(),creepers=new Carving(),stem=new Carving();
  const rnd=random(192182);
  for(let i=0;i<=17;i++){
    const k=i/17,a=.947+k*(TAU-1.894),sign=i<9?1:-1;
    const outer=i===0||i===17;
    const height=outer?rnd(4.21,6.19):rnd(11.37,14.91);
    const phase=i*.774+sin(.842*i);
    const dye=glaze(0x514834,0x968668,rnd(.13,.769));
    const strand=(u,t,offset=0)=>{
      const y=5.649-t*height+.193*sin(4.73*u)*t;
      const [r,h,b]=level(y),v=TAU*u;
      const low=smooth(.447,1,t);
      const width=1.174*(1-.746*t**7);
      const w=.736+.269*sin(t*4.71)+.043*cos(5*v+.483*t)+.077*cos(3*v);
      const q=a+.143*width*sin(v)+sign*(.148*sin(8.38*t-.5+phase)*(.281+low)+.137*t);
      const s=sin(q),c=cos(q);
      const curl=sin(PI*t);
      const swell=(.243+(w+offset)*cos(v))*(.423+.43*curl+1.071*low)*width;
      const depth=c>=0?h*(1+.327*s*s):b;
      return [...stone(s*(r+swell),y,c*(depth+swell)),
        (.377+.413*max(0,cos(v))+.076*cos(3*v))*(.693+.48*curl)];
    };
    surface.surface(dye,10,18,(u,v)=>strand(u,v),true);
    for(const u of [.083,.91]){
      const pts=Array.from({length:17},(_,j)=>{
        const t=.052+.921*j/16;
        const [x,y,z,w]=strand(u,t,.012);
        return [x,y,z,.031+.061*sin(PI*t),w*.961];
      });
      light.tube(pts,u>.5?earth:root,4);
    }
    if(i%2===0){
      const p=strand(.08,.351);
      trail(creepers,p[0],p[1],p[2],rnd(1.17,3.863),rnd,fern,rnd(1.321,1.872));
    }
  }
  for(const s of [-1,1]) {
    for(let k=0;k<3;k++){
      const pts=Array.from({length:13},(_,j)=>{
        const t=j/12,a=t*4.742+1.13*k;
        const x=s*(4.4+.711*k+1.392*t+.162*sin(a*2));
        const y=4.788-(1.116+.927*k)*t+.562*cos(a);
        const w=1.136*(1-.391*k/4);
        const p=face(x,y,.174);
        return [...p,.171+.389*w*sin(PI*t),.662+.212*cos(a)];
      });
      surface.tube(pts,glaze(0x544d36,0x726047,rnd()),8);
    }
  }
  // The main branch crosses the chipped left side. Little roots follow
  // the meanders of the bronze and emerge under the surviving cabochons.
  for(const [a,lo,len,side] of [[-.747,7.926,4.389,1],[-1.354,8.76,6.87,-1],
      [1.071,7.512,2.647,1],[1.411,8.32,4.18,-1],[2.017,6.21,3.81,1],
      [-2.138,8.822,4.631,1],[2.951,7.841,5.721,-1]]){
    const path=[];
    for(let j=0;j<=30;j++){
      const t=j/30;
      const y=lo-len*t,q=a+.037*sin(14.73*t)+.256*t*side;
      const p=girdle(q,y,.283+.126*cos(10.611*t)-.496*smooth(6.441,7.71,y));
      path.push([...p,.041+.096*(1-t)]);
      if(j===8||j===14||j===23) {
        const len=rnd(.872,3.11);
        trail(creepers,...p,len,rnd,rnd()<.22?amber:fern,rnd(1.023,1.688));
      }
    }
    ivy(stem,creepers,path,rnd,1.72);
  }
  for(const [x0,y0,x1,y1,b] of [[-5.06,4.27,-5.963,.163,.418],[-5.372,3.613,-4.753,2.371,.32],
      [5.764,4.59,6.29,.396,.216],[-5.728,-.347,-6.48,-3.696,.217],
      [5.932,-4.311,4.684,-7.229,.295]]){
    const points=[];
    for(let i=0;i<=21;i++){
      const t=i/21;
      const x=mix(x0,x1,t)+b*sin(t*7.416)*sin(PI*t);
      const p=face(x,mix(y0,y1,t),.081);
      points.push([...p,.066*(1-.812*t)]);
    }
    ivy(stem,creepers,points,rnd,1.14);
  }
  studio.mount(surface,'stonework','The Weeping King · folded locks',202,true);
  studio.mount(light,'stonework','The Weeping King · cut flutes',91,false);
  studio.mount(stem,'stone','The Weeping King · a living fillet',101,false);
  studio.mount(creepers,'leaf','The Weeping King · ivy of the circlet',134,false);
}
