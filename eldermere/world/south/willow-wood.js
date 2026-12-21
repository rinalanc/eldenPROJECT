import * as THREE from 'three';
import {Carving,glaze} from '../carve.js';
import {TAU,PI,mix,random,smooth,clamp} from '../land.js';
import {rounded,skinPoint} from '../heartwood.js';
import {heartwood} from './willow-heartwood.js';
import {veils,pendant,canopy} from './willow-veil.js';

// All modelling is local to the root collar. The fork at the foot is
// wide enough to walk through, even behind the suspended reliquary.
export function growWillow(place) {
  const {put,block,studio,scatter}=place;
  const wood=new Carving(),grain=new Carving(),twig=new Carving();
  const rand=random(771032),moss=random(45895),fringe=random(18456);
  const leaves=[[],[]],fans=[],stations=[],low=[],limbs=[],ivy=[];
  const dark=0x352d30,pale=0xb58048,green=0x627243;

  // Carry furrows and projecting strips of living bark along a transported
  // frame. The exposed tops weather to silver, the damp sides to moss.
  function limb(path,sides,steps=2,ribs=0,root=false) {
    const axis=steps===1?path:rounded(path,steps);
    const collar=sides===38?path[1]:null;
    if(!root)limbs.push(axis);
    const shape=sides>5?wood:twig,first=shape.count;
    const phase=rand(0,TAU),heat=rand(.22,.57);
    const bark=glaze(dark,pale,heat),rough=sides>12;
    shape.tube(axis,bark,sides,1,(p,a,j)=>{
      const q=axis[j],v=j/(axis.length-1);
      const spin=a+phase+v*.87+.127*Math.sin(v*6.5+phase);
      const hollow=Math.sin(spin*5+phase+v*2.87)+.46*Math.cos(spin*8-3*v);
      const rake=Math.sin(11*spin+4.39*v)+.38*Math.sin(17*spin+3.45*v+phase);
      const width=1+(rough?.096:.071)*hollow+(rough?.051:.023)*rake;
      for(let k=0;k<3;k++)p[k]=mix(q[k],p[k],width);
      // The fork has grown around the font. Ease the low flare into a
      // round collar that also defines the two passages past the stone.
      if(collar&&p[1]<5.43) {
        const dx=p[0]-collar[0],dz=p[2]-collar[2],r=Math.hypot(dx,dz);
        if(r>2.62) {
          const limit=2.62+.55*Math.tanh((r-2.62)/.55);
          const k=mix(limit/r,1,smooth(3.23,5.43,p[1]));
          p[0]=collar[0]+k*dx;p[2]=collar[2]+k*dz;
        }
      }
      if(collar){
        // Give the glass a clear silhouette through the split in the bole.
        // Above the root collar, the two torn faces roll outwards.
        const open=smooth(3.7,6.83,p[1])*smooth(10.62,7.71,p[1]);
        const inward=smooth(6.04,1.484,Math.abs(p[0]));
        p[0]+=Math.sign(collar[0])*open*(.218+.703*inward);
      }
      const top=(p[1]-q[1])/q[3],height=q[1];
      const wet=smooth(.27,1.26,.73*top+.36*hollow+.24*Math.sin(3*spin-12*v)+.38*smooth(6,0,height));
      const old=smooth(.74,1.48,hollow+.172*rake);
      const lamp=smooth(8.7,2.6,Math.hypot(p[0],p[1]-4.18,p[2]-1.4));
      p[3]=Math.max(.09,.81+.21*hollow+.22*rake+.32*top+.57*lamp)*smooth(-.83,.37,p[1]);
      p[4]+=.017*Math.sin(3*a+9*v+phase);
      p[5]*=.23;
      p[6]=glaze(glaze(bark,0xce9758,.16*old+.51*lamp),green,wet*(root?.84:.46));
      return p;
    });
    for(let k=0;k<ribs;k++) {
      const start=moss(0,axis.length*.16)|0,end=Math.floor(axis.length*moss(.72,1));
      const r=moss(.033,.095),u=k/ribs+moss(-.042,.042),stroke=[];
      for(let j=start;j<=end;j++) {
        const t=(j-start)/(end-start);
        const a=u-.147*t+.028*Math.sin(t*7+phase+k*.78);
        const p=skinPoint(shape,first,sides,axis.length-1,a,j/(axis.length-1));
        const w=axis[j][3]*r*(.061+.94*Math.sin(PI*t)**.71);
        stroke.push([...p,w,.54+.29*Math.sin(k+4*t)]);
      }
      grain.tube(stroke,k%3?0xa98150:0x778046,4);
    }
    return axis;
  }

  // A root grips the soil at a series of knuckles. Only the portions
  // rising above the ankle need contact volumes.
  for(const sign of [-1,1]) {
    for(let k=0;k<9;k++) {
      const az=-1.48+3.1*k/8+rand(-.11,.11),phase=rand(0,TAU);
      const reach=rand(9.6,16.7),base=rand(.87,1.27);
      const path=[];
      for(let i=0;i<=15;i++) {
        const t=i/15,b=az+.168*Math.sin(t*6.9+phase);
        const x=sign*(4.72+reach*Math.cos(b)*t+.53*Math.sin(10*t+phase));
        const z=5.15+Math.sin(b)*reach*t+.49*Math.cos(6*t+phase);
        const w=base*(1-t)**1.37*(1.22+.18*Math.sin(11*t+phase))+.023;
        const y=5.38*(1-t)**8+w*(.19+.28*Math.sin(17*t+phase))-.116;
        path.push([x,y,z,w]);
      }
      const root=limb(path,11,2,1,true);
      for(let j=2;j<root.length;j++) {
        const [x,y,z,r]=root[j];
        if(y+r>.39&&y<3.6)block(x,z,r*1.05,Math.max(.39,y+r),0);
      }
      for(let j=5;j<13;j+=4) {
        const [x,y,z,r]=path[j],a=az+(j===5?-.83:.89);
        const dx=Math.cos(a)*sign*2.4,dz=Math.sin(a)*2.4;
        limb([[x,y,z,r*.39],[x+.51*dx,y*.49,z+.31*dz,r*.27],
          [x+.79*dx,.11,z+.64*dz,r*.16],[x+dx,-.09,z+dz,.017]],5,2,0,true);
      }
    }
  }
  // The two halves of a lightning-split bole wind around an arch of air.
  const forks=[
    [[-5.96,-1.7,5.5,3.53],[-5.65,1.91,5.53,2.83],[-5.18,4.37,5.69,2.51],
      [-4.13,6.52,5.11,2.29],[-2.81,8.84,4.73,2.14],[-.8,10.3,4.63,2.28],
      [1.8,13.1,5.72,2.46],[2.12,16.4,6.63,2.24],[-.3,20,7.84,1.78],
      [-2.03,22.7,6.71,1.21],[-.61,25.4,5.41,.74],[1.8,28.1,4.76,.37],[2,31,4.51,.032]],
    [[5.96,-1.8,5.48,3.57],[5.74,1.55,5.34,3.12],[5.31,4.14,5.19,2.74],
      [4.3,6.78,4.37,2.3],[2.74,9.28,4.14,2.06],[.42,10.8,4.51,2.23],
      [-2.46,12.14,5.8,2.41],[-4.37,14.87,6.87,2.02],[-4.28,18.89,7.28,1.51],
      [-6.53,21.41,8.85,1.1],[-9.53,23.34,8.2,.66],[-11.66,26.42,8.74,.32],[-14.9,27.62,9.16,.036]]
  ];
  for(const trunk of forks) {
    const first=wood.count,axis=limb(trunk,38,4,13);
    oldWounds(wood,grain,ivy,first,axis,trunk[0][0]>0);
    block(trunk[1][0],trunk[1][2],3.33,6.56,-.39);
    for(let j=3;j<=8;j++) {
      const [x,y,z,w]=trunk[j];
      block(x,z,w*1.11,w*2.33,y-1.15*w,true);
    }
  }
  limb([[-4.3,6.3,5.2,1.23],[-3.84,8.35,2.72,1.11],[-2.29,9.18,1.73,.88],
    [0,9.62,1.4,.74],[1.79,9.14,1.1,.49],[3.55,8.31,2.16,.33],[4.46,6.67,4.03,.12]],19,3,5);
  const crown=[
    [[-2.46,12.14,5.8],[-6.65,13.42,3.7],[-10.91,12.72,2.54],[-15.7,14.91,.31],[-19.73,14.28,-1.94],[-24.3,16.39,-2.7],[-27.64,15.67,-4.82]],
    [[-4.37,14.87,6.87],[-8.7,17.4,6.53],[-12.2,18.91,8.64],[-17.9,18.36,9.93],[-21.34,21.4,11.42],[-24.64,22.6,10.97],[-28.19,22.16,11.51]],
    [[-4.28,18.89,7.28],[-7.38,21.02,4.96],[-10.9,21.6,2.42],[-13.2,24.13,.62],[-17.6,25.42,-2.1],[-21.6,24.9,-2.57],[-24.2,25.64,-1.7]],
    [[-2.03,22.7,6.71],[-5,26.3,6.24],[-9.22,28.12,6.88],[-11.62,31.69,5.41],[-14.19,33.24,5.83],[-16.92,35.85,7.41],[-19.41,35.36,6.3]],
    [[-.61,25.4,5.41],[-1.73,29.26,6.17],[-.71,33.22,4.32],[1.91,34.1,6.01],[3.86,36.8,6.1],[5.71,39.02,8.84],[8.32,39.73,10.84]],
    [[1.8,13.1,5.72],[6.4,13.21,5.1],[10.61,15.27,4.48],[14.84,14.46,3.21],[18.1,15.67,.26],[22.9,15.39,.76],[26.4,13.82,-1.34]],
    [[2.12,16.4,6.63],[6.47,18.71,8.43],[11.47,19.14,8.26],[14.29,21.61,7.43],[18.36,22.13,8.61],[21.65,24,10.08],[25.91,23.21,9.28]],
    [[-.3,20,7.84],[3.57,23.16,7.29],[6.31,23.27,5.69],[9.57,25.87,3.26],[13.97,26.75,.11],[17.38,29.21,-2.64],[21.27,29.79,-3.5]],
    [[-.61,25.4,5.41],[2.86,28.4,6.17],[6.71,29.11,8.12],[9.69,31.94,8.66],[13.25,32.1,9.66],[16.81,34.25,9.26],[20.8,33.91,10.3]],
    [[-4.37,14.87,6.87],[-7.38,16.42,11.14],[-10.11,17.96,16.47],[-11.02,17.62,20.42],[-12.83,18.74,24.78],[-15.23,21.51,26.24],[-16.4,20.61,28.5]],
    [[1.8,13.1,5.72],[4.35,15.9,11.19],[5.11,17.22,16.34],[8.14,18.49,19.86],[10.68,20.74,24.29],[10.93,22.19,27.59],[13.97,21.27,29.28]],
    [[2.12,16.4,6.63],[4.23,18.31,2.04],[4.96,19.41,-2.58],[7.41,19.13,-6.48],[7.95,20.93,-10.74],[11.15,21.47,-13.33],[11.45,19.44,-17.39]],
    [[-4.28,18.89,7.28],[-5.02,21.41,2.11],[-5.61,21.91,-1.62],[-7.84,22.3,-5.94],[-8.13,24.04,-9.62],[-11.03,24.71,-12.82],[-13.61,22.85,-15.6]]
  ];

  function drape([x,y,z],a,j,reach) {
    const front=z<.3,opening=front&&Math.abs(x)<6.21;
    const len=Math.min(y-(opening?10.8:1.47),reach*fringe(.64,1.135));
    if(len<1.67)return;
    // Keep windows through the mantle. The wind cutting across a fork
    // lets the ends beyond it trail much longer than the inner growth.
    const veil=smooth(-.81,.67,Math.sin(x*.68-z*.24+y*.16)+.44*Math.cos(z*.88+x*.23));
    const w=fringe(.71,1.94)*(.73+.27*veil),light=fringe(.63,1.26)*(.72+.28*veil);
    const length=Math.min(y-3.63,len*(.43+.59*veil));
    // The leaf shader weights wind from the bud at local y=0 to y=1.
    // Turn the entire spray back over around x so the hanging tips sway.
    const pose=[x,y,z,a,w,-length,-w,light];
    leaves[j%2].push(pose);
    if(!opening&&Math.abs(x)<31&&Math.hypot(x,z)<37)stations.push([x,y,z,len]);
  }
  for(let l=0;l<crown.length;l++) {
    const path=crown[l],thickness=path[0][1]>22?.88:1.38;
    const arm=limb(path.map((p,i)=>[...p,thickness*(1-i*.154)**1.13+.05]),16,3,3);
    const n=arm.length-1;
    for(let i=4;i<=n;i+=2) {
      const p=arm[i],before=arm[i-1],side=((i>>1)+l)%2?1:-1;
      const angle=Math.atan2(p[0]-before[0],p[2]-before[2])+side*rand(.72,1.54);
      const sine=Math.sin(angle),cosine=Math.cos(angle),span=rand(4.16,9.11);
      const rise=rand(1.31,5.11),bow=rand(-1.76,2.38);
      const branch=[];
      for(let j=0;j<=5;j++) {
        const t=j/5,r=Math.sin(t*PI),b=r*bow;
        branch.push([p[0]+sine*t*span+cosine*b,
          p[1]+rise*t+1.86*r+.41*Math.sin(t*10.7),
          p[2]+cosine*t*span-sine*b,Math.min(.631,p[3]*.79)*(1-t*.939)]);
      }
      const end=branch[5];
      if(Math.hypot(end[0],end[2])>38.3||end[2]<-21.4)continue;
      limb(branch,7,2);
      if(i>6)stations.push([p[0],p[1],p[2],p[1]*rand(.28,.69)]);
      for(let k=2;k<=5;k++) {
        const [x,y,z,w]=branch[k],a=angle+(k%2?1:-1)*rand(.76,1.19);
        const dx=Math.sin(a)*rand(1.11,3.96),dz=Math.cos(a)*rand(1.11,3.96);
        const foot=[x+dx,y+rand(-1.66,.43),z+dz,.018];
        const arc=[x+dx*.63,y+rand(.53,1.88),z+dz*.66,.064];
        limb([[x,y,z,Math.min(.185,w*.93)],arc,foot],4,2);
        const w0=rand(1.21,3.38);
        fans.push([arc[0],arc[1],arc[2],a,w0,w0*rand(.61,.93),w0,rand(.48,1.09)]);
        const length=Math.min(16.43,y*rand(.26,.76));
        drape(foot,a,k,length);
        if(k===4)drape(branch[k],a+1.56,k+1,length*.84);
      }
    }
  }

  // Low reaching arms make the long cords legible at walking height.
  for(const s of [-1,1]) {
    const arch=limb([[4.68*s,5.94,4.78,.92],[6.2*s,7.36,1.47,.79],
      [9.69*s,7.89,-1.93,.61],[10.52*s,9.57,-5.12,.54],
      [13.71*s,10.64,-7.41,.38],[16.77*s,10.06,-10.14,.21],
      [19.94*s,8.82,-12.72,.032]],13,3,3);
    for(let j=4;j<arch.length;j+=2) {
      const [x,y,z,w]=arch[j],angle=rand(.26,2.71);
      const dx=s*rand(-2.71,3.21),dz=rand(-4.91,-1.71);
      const pt=[x+dx,y+rand(-.6,1.43),z+dz,.021];
      const q=[x+.61*dx,y+rand(.22,1.47),z+.48*dz,.083];
      limb([[x,y,z,Math.min(w,.21)],q,pt],6,2);
      low.push([x,y,z,y-rand(2.51,4.87)],[pt[0],pt[1],pt[2],pt[1]-rand(3.46,6.71)]);
      drape(pt,angle,j/2,rand(3.61,7.49));
      fans.push([q[0],q[1],q[2],angle,1.74,1.21,1.63,.76]);
    }
  }
  // A smaller crown, born from a split in the upper bole, sets an
  // uneven rhythm of copper-edged leaves against the sky.
  const peak=limb([[-.71,33.22,4.32,.69],[-3.77,34.18,5.18,.57],
    [-5.63,37.65,6.1,.43],[-10.11,38.12,6.85,.34],[-12.14,39.72,8.34,.18],
    [-14.17,39.15,9.15,.032]],11,3);
  for(let j=3;j<peak.length;j++) {
    const [x,y,z,w]=peak[j],a=rand(-1.73,1.33)+(j%2?PI:0);
    const s=Math.sin(a),c=Math.cos(a),reach=rand(2.61,5.11);
    const mid=[x+s*reach*.56,y+rand(1.02,2.03),z+c*reach*.57,.119];
    const tip=[x+s*reach,y+rand(-.72,.48),z+c*reach,.013];
    limb([[x,y,z,Math.min(w,.23)],mid,tip],5,2);
    fans.push([...mid.slice(0,3),a,rand(2.33,3.99),2.4,2.57,.89]);
    drape(tip,a,j,rand(4.71,10.4));
  }
  veils(leaves,fans,heartwood(wood,grain,ivy));
  put(wood,'bark','heartwood',510,true);
  put(grain,'bark','furrows in the bark',66,false);
  put(twig,'bark','terminal spurs',203,false);
  const amber=studio.material('willow-amber',{kind:'leaf',side:THREE.DoubleSide,wind:.195,hatch:.93});
  for(let i=0;i<2;i++)scatter(pendant(i),leaves[i],amber,'falling gold '+i,i?162:370);
  scatter(canopy(),fans,amber,'crown sprays',472);
  return {stations,low,ivy,clearBranch:branchSpace(limbs)};
}

// Rust-red shelves and pale cicatrices grow on both faces of the fork.
// Follow the actual displaced bark so their back edges stay buried.
function oldWounds(wood,grain,ivy,first,axis,left) {
  const rnd=random(left?2663:56142);
  const sites=left?[[.268,5.07,.43],[.717,7.41,.38],[.841,4.21,.36],[.152,9.14,.46]]:
      [[.222,7.77,.39],[.826,5.66,.43],[.654,9.48,.49],[.342,4.43,.33]];
  const at=(u,row)=>skinPoint(wood,first,38,axis.length-1,u,row/(axis.length-1));
  for(const [u,j,w] of sites) {
    const rim=[];
    for(let i=0;i<=21;i++) {
      const t=i/21,a=t*TAU-.42;
      const p=at(u+.022*Math.sin(a+.29*Math.cos(a)),j+1.17*Math.cos(a));
      rim.push([...p,w*(.074+.156*Math.sin(PI*t)),.64+.41*Math.sin(a)]);
    }
    grain.tube(rim,0xb2844c,5);
    for(let k=0;k<4;k++) {
      const row=j-.69+.377*k,angle=u+rnd(-.023,.021);
      const [x,y,z]=at(angle,row),center=axis[Math.round(row)];
      const a=Math.atan2(x-center[0],z-center[2]);
      const r=w*rnd(.69,1.23),phase=rnd(0,TAU);
      const s=Math.sin(a),c=Math.cos(a);
      const lip=[[-.38,.18,.28],[.377,.224,.88],[.692,.146,.69],[.891,.056,1.11],
        [1,-.014,1.23],[.96,-.096,.87],[.53,-.121,.54],[-.39,-.246,.37]];
      grain.surface(0x923c29,12,lip.length-1,(u,v,i,j)=>{
        const [d,h,lum]=lip[j],t=u*2-1;
        const wave=.073*Math.sin(12*t+phase)+.041*Math.sin(22*t-phase);
        const m=(.91+wave)*d*Math.cos(t*PI*.5)-.274*t*t,b=t*(.64+d*.31);
        const dye=j===4||j===5?0xf1b857:j>5?0xab7454:j===1?0x932b22:0xc05c2b;
        return [x+r*(s*m+c*b),y+r*(h+.54*wave-.148*t),z+r*(c*m-s*b),lum,u,v,dye];
      },true);
      if(!k)ivy.push([x+.17*s,y,z+.17*c,a,r*1.61,r*2.81,r*1.41,.91]);
    }
  }
}

// Conservatively reserve a capsule along each tapering bough until the
// lanterns are hung. The index can be discarded once the cords are cut.
function branchSpace(limbs) {
  const grid=new Map(),cell=n=>Math.floor(n/5);
  for(const path of limbs)for(let i=1;i<path.length;i++) {
    const [x,y,z,w]=path[i-1],[u,v,t,r]=path[i];
    const margin=Math.max(w,r)*1.21+1.29;
    const dx=u-x,dy=v-y,dz=t-z;
    const span={x,y,z,w,dx,dy,dz,dw:r-w,inv:1/(dx*dx+dy*dy+dz*dz||1)};
    for(let a=cell(Math.min(x,u)-margin);a<=cell(Math.max(x,u)+margin);a++) {
      for(let b=cell(Math.min(z,t)-margin);b<=cell(Math.max(z,t)+margin);b++) {
        const k=a*64+b;
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(span);
      }
    }
  }
  return (x,y,z,r)=>{
    const nearby=grid.get(cell(x)*64+cell(z));
    if(nearby)for(const b of nearby) {
      const dx=x-b.x,dy=y-b.y,dz=z-b.z;
      const t=clamp((dx*b.dx+dy*b.dy+dz*b.dz)*b.inv);
      const reach=r+1.24*(b.w+b.dw*t);
      if((dx-t*b.dx)**2+(dy-t*b.dy)**2+(dz-t*b.dz)**2<reach*reach)return false;
    }
    return true;
  };
}
