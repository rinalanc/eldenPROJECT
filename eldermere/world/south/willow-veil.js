import {Carving,glaze} from '../carve.js';
import {PI,TAU,random,smooth} from '../land.js';

const {sin,cos,exp,pow,min,max,abs}=Math;
const field=(x,y)=>exp(-x*x-y*y);

// Silhouettes are arranged in lobes. A few long leaves descend out of
// each dark fold, with the spaces between left open to the evening sky.
// Leave the actual stations and flight of the souls entirely independent.
export function veils(leaves,fans,{left,right,leader,bow}) {
  const rand=random(508037);
  function wash(x,y,z) {
    const a=sin(.412*x+.277*z-.081*y)+.46*sin(.594*z-.263*y);
    const b=cos(.223*x-.139*y-.159*z);
    const fold=smooth(-1.12,1.33,a+.6*b);
    const gap=field((x+10.15)/7.9,(y-15.93)/6.91)
      +.72*field((x-4.2)/5.7,(y-15.07)/6.17)
      +.82*field((x-19.4)/4.76,(y-24.52)/4.47);
    const cut=smooth(.28,.984,gap+.12*b-.114*a);
    const fire=smooth(-.67,.531,sin(.232*x-.139*z-.394*y)+.37*a);
    return {fold,cut,fire};
  }
  // The prevailing wind takes the longest whips off one shoulder of
  // the tree. The opening slopes back into a hollow in the rear crown.
  function hem(x,z) {
    const q=x+.119*z;
    const east=field((q+12.86)/10.8,0),west=field((q-4.613)/5.24,0);
    const north=smooth(-8.4,4.4,z)*smooth(27,11,abs(q));
    const hollow=field((q+17.81)/5.487,0);
    const wave=1.68*sin(.671*x-.21*z)+1.27*cos(.493*x+.13*z);
    return 7.8+13.68*east+10.422*west+4.13*north+.179*z+wave+8.761*hollow;
  }
  for(let j=0;j<leaves.length;j++) {
    leaves[j]=leaves[j].filter(p=>{
      const [x,y,z]=p,{fold,cut,fire}=wash(x,y+.41*p[5],z);
      if(rand(0,1)<.064+.406*cut+.139*(1-fold))return false;
      const fork=field((x+.34)/7.8,(y-15.41)/9.24);
      const air=max(4.44+3.52*cut+9.21*fork,hem(x,z)-1.012*fold);
      const len=min(y-max(3.68,air),-p[5]*(.824+.356*fold-.422*cut));
      if(len<1.28)return false;
      const breadth=min(2.397,(.387+p[4])*(.917+.334*fold-.219*cut));
      p[4]=breadth;p[5]=-len;p[6]=-breadth;
      p[7]*=.561+.184*fold+.218*fire+.15*smooth(0,-11,z);
      return true;
    });
  }
  for(let j=fans.length-1;j>=0;j--) {
    const p=fans[j],[x,y,z]=p,{cut,fold,fire}=wash(x,y,z);
    if(rand(0,1)<.047+.531*cut||y<hem(x,z)+.19) {fans.splice(j,1);continue;}
    const s=.914+.244*fold-.321*cut;
    p[4]*=s;p[5]*=s;p[6]*=s;
    p[7]*=.72+.113*fire+.146*fold;
  }
  // The lowest fronds grow directly from the displaced surfaces of
  // the old branches. Tilt the fans so their folds overlap unequally.
  function drape(at,t,spread,count,drop,width,side,light) {
    for(let j=0;j<count;j++) {
      const q=(j+rand(.15,.85))/count;
      const u=.233+.212*sin(1.72*j+t)+rand(-.14,.23);
      const v=min(.998,t+spread*(q-.5));
      const [x,y,z]=at(u,v,-.018);
      const bow=sin(PI*q),a=side*(.781+1.273*q)+rand(-.316,.419);
      const w=width*(.71+.33*bow)*rand(.81,1.13);
      const len=min(y-3.67,drop*rand(.771,1.146)*(.52+.5*bow));
      const val=light*rand(.792,1.134);
      leaves[j%2].push([x,y,z,a,w,-len,-w,val]);
      if(j%2===1)fans.push([x,y,z,a+.567,w*1.24,w*.734,w*1.38,val*.831]);
    }
  }
  drape(left,.422,.116,4,3.41,1.21,1,.782);
  drape(left,.791,.214,7,5.37,1.711,1,.871);
  drape(left,.961,.08,4,6.76,1.51,1,.926);
  drape(right,.662,.109,3,2.94,1.138,-1,.727);
  drape(right,.895,.211,5,5.41,1.282,-1,.95);
  drape(leader,.59,.152,5,4.93,1.71,1,.952);
  drape(leader,.826,.117,6,5.71,1.874,1,.876);
  drape(leader,.976,.056,3,3.62,1.31,1,.712);
  drape(bow,.751,.043,3,4.16,1.09,-1,.689);
  drape(bow,.926,.052,4,6.38,1.43,-1,.787);
  drape(bow,.992,.016,2,4.81,1.17,-1,.739);
}

// Paired lanceolate blades, incurved on one edge, with a raised midrib.
// The whole spray grows along local +Y, then turns over with its instance.
// The stem stays pinned to the bud when the wind moves its free end.
export function pendant(type) {
  const rand=random(62133+1633*type),out=new Carving();
  for(let k=0;k<4;k++){
    const a=k*2.399+type*1.43+rand(-.314,.316),phase=rand(0,TAU);
    const reach=k===0?rand(.448,.697):rand(.56,1.01);
    const drop=k===0?.93:k===3?.557:rand(.708,.89);
    const steps=k===3?7:k===0?12:10;
    const pigment=glaze(0x50522d,0xb4762e,rand(.08,.728));
    const hot=k===0||k===3,stem=[];
    for(let j=0;j<=steps;j++) {
      const t=j/steps,y=drop*pow(t,1.332)-.013*sin(PI*t);
      const drift=.346*t*sin(4.9*t+phase)+.124*t;
      const d=reach*(1-pow(1-t,3.76))+.057*sin(t*8.14+phase)*t;
      const x=d*sin(a+drift),z=d*cos(a+drift);
      const turn=a+drift+.476*sin(4.63*t+phase);
      const w=.017-.013*t;
      stem.push([x,y,z,w*cos(turn),w*sin(turn)]);
      if(!j)continue;
      const strength=sin(PI*(.096+.869*t)),sweep=.383+.612*strength;
      const sun=(hot?.937:.778)*(.793+.207*t+.129*cos(phase+5*t));
      const tint=glaze(pigment,type?0xd19635:0xc68f3b,(hot?.34:.166)*t);
      for(const sign of [-1,1]) {
        const s=sin(turn+sign*.187),c=cos(turn+sign*.187);
        const spread=sign*rand(.212,.32)*sweep;
        const reach=rand(.076,.118)*(.761+.239*strength);
        const slope=sign*rand(.027,.062);
        const blade=rand(.059,.102)*(.697+.303*strength);
        // Each pair alternates a little up the petiole.
        const lead=sign*(.137+.079*sin(11*t+phase));
        const root=out.vertex(x,y,z,tint,.412*sun,.5,0);
        const centerX=x+c*spread*.572+s*slope,centerZ=z-s*spread*.572+c*slope;
        for(const edge of [-1,0,1]) {
          const tuck=edge===0?.028:-.008;
          const dy=(.398-edge*sign*.187+lead*.71)*reach;
          out.vertex(centerX+c*blade*edge+s*tuck,y+dy,centerZ-s*blade*edge+c*tuck,
            tint,(edge===0?1.216:edge>0?.933:.613)*sun,.5+edge*.5,.387);
        }
        out.vertex(x+c*spread+s*slope*.6,y+reach*(1+lead),z-s*spread+c*slope*.6,tint,.978*sun,.5,1);
        const i=root;
        out.f.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3);
      }
    }
    out.surface(0x634327,1,steps,(u,t,i,j)=>{
      const [x,y,z,dx,dz]=stem[j],sign=i?1:-1;
      return [x+sign*dx,y,z-sign*dz,.687+.18*t,u,t];
    });
  }
  return out;
}

// Broad, dark shoulders above the falling leaves bridge the separate
// sprays. The shorter blades turn outward and catch a sliver of sky.
export function canopy() {
  const rand=random(80019),out=new Carving();
  for(let k=0;k<6;k++){
    const az=k*2.394+rand(-.37,.41),reach=rand(.64,1.126);
    const rise=rand(.27,.549),fall=rand(.15,.488),phase=rand(0,TAU);
    const green=glaze(0x373a27,0x99702c,rand(.21,.72)),stem=[];
    for(let j=0;j<=6;j++) {
      const t=j/6,a=az+.374*t*sin(5.61*t+phase);
      const x=sin(a)*reach*t,y=rise*sin(PI*t)-fall*t,z=cos(a)*reach*t;
      const d=.018-.013*t;
      stem.push([x,y,z,d*cos(a),d*sin(a)]);
      if(j===0)continue;
      for(const sign of [-1,1]) {
        const q=a+sign*rand(.47,1.26),s=sin(q),c=cos(q);
        const dx=rand(.138,.307),dy=rand(.037,.231)*t,w=rand(.046,.111);
        const tint=glaze(green,0xbd8736,.266*t),value=rand(.65,.986);
        const root=out.vertex(x,y,z,tint,.39*value,.5,0);
        for(const side of [-1,1])out.vertex(x+s*dx*.489+c*side*w,y-dy*.21+.033,z+c*dx*.489-s*side*w,
          tint,(side<0?.66:1.045)*value,(side+1)*.5,.442);
        out.vertex(x+s*dx,y-dy,z+c*dx,tint,value,.5,1);
        out.f.push(root,root+1,root+2,root+1,root+3,root+2);
      }
    }
    out.surface(0x463727,1,6,(u,t,i,j)=>{
      const [x,y,z,dx,dz]=stem[j],s=i?1:-1;
      return [x+s*dx,y,z-s*dz,.746,u,t];
    });
  }
  return out;
}
