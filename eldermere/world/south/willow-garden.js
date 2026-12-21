import {Carving,glaze} from '../carve.js';
import {TAU,PI,mix,random,noise,smooth} from '../land.js';
import {bracken} from './willow-bracken.js';

const {cos,sin,hypot,abs}=Math;
const moor=0x5f5e35,slate=0x4a4641,straw=0x9f7a35;

// The old pavement has sunk into the turf. The fit is tight against the
// basin but roots have lifted individual stones and broken the outer ring.
function pavement(out,rand) {
  function flag(points,tint,h) {
    const mx=points.reduce((s,p)=>s+p[0],0)/points.length;
    const mz=points.reduce((s,p)=>s+p[1],0)/points.length;
    const top=[],heel=[];
    for(let i=0;i<points.length;i++) {
      const p=points[i],a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
      const t=rand(.027,.197);
      for(const side of [a,b]) {
        const x=mix(p[0],side[0],t),z=mix(p[1],side[1],t);
        const v=rand(.69,1.14);
        top.push([x,h+rand(-.005,.005),z,v,x,z]);
        heel.push([mix(x,mx,-.069),-.014,mix(z,mz,-.069),v*.53,x,z]);
      }
    }
    out.wall(heel,top,tint,.91,false);
    out.face(top,tint);
  }
  for(let ring=0;ring<7;ring++) {
    const r=1.921+ring*.72,n=14+ring*5;
    const offset=.41+ring*.197;
    for(let j=0;j<n;j++) {
      const a=offset+j*TAU/n,b=a+TAU/n;
      if(rand()<.023+ring*.027)continue;
      const inset=rand(.009,.067);
      const polar=(a,r)=>[sin(a)*r,1.4+cos(a)*r];
      const gap=inset/(r+.3),r0=r+rand(.014,.069),r1=r+rand(.616,.702);
      const tint=glaze(slate,ring===1||ring===4?0xb0926a:0x928470,rand(.12,.93));
      flag([polar(a+gap,r1),polar(b-gap,r1),polar(b-gap,r0),polar(a+gap,r0)],tint,rand(.012,.026));
    }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<37;i++) {
      const x=s*(rand(3.41,4.76)+Math.sin(i*.31)*.21),z=-21.94+i*.436;
      const w=rand(.16,.42),d=rand(.12,.374),yaw=rand(-.57,.57);
      const profile=[[-w,d],[w,d],[w,-d],[-w,-d]].map(([u,v])=>[x+u*cos(yaw)-v*sin(yaw),z+v*cos(yaw)+u*sin(yaw)]);
      flag(profile,glaze(slate,moor,rand(.31,.79)),rand(.026,.088));
    }
  }
}

// Broad folds under the green turf give each clump a dark underside.
// Where exposed, grey fragments of scree interrupt the cushioned edge.
function turf(out,x,z,r,h,phase,rand,stone) {
  const n=stone?7:9,tilt=rand(-.23,.19),rough=rand(0,TAU);
  const tint=stone?glaze(slate,0x988254,rand(.08,.58)):glaze(0x394132,moor,rand(.14,.73));
  const top=stone?0xb39c6b:0x929044;
  out.turn(x,z,[[-.083,r*.94,.24],[h*.32,r,.59],[h*.821,r*.67,.92],[h,r*.23,1.16],
    [h*1.021,.007,.98]],tint,n,phase,(p,a,j)=>{
    const b=sin(3*a+phase)*.1+sin(5*a+rough+.11*j)*.068,l=.69+.19*cos(rough);
    p[0]=x+(p[0]-x)*(1+b)+tilt*r*j*.13;
    p[2]=z+(p[2]-z)*(l+b);
    p[1]+=j===0?0:h*(.41*b+tilt*sin(a+.42)*.39);
    p[3]*=.87+.183*sin(6*a+rough);
    p[6]=glaze(tint,top,smooth(1.21,3.36,j+.73*sin(a+phase))*.71);
    return p;
  });
}

function meadow() {
  const out=new Carving(),rand=random(18733);
  for(let i=0;i<17;i++) {
    const a=rand(0,TAU),d=rand(.08,.974),len=rand(.19,.51),lean=rand(.1,.42);
    const x=d*sin(a),z=d*cos(a),yaw=a+rand(-.73,.64);
    const dx=lean*sin(yaw),dz=lean*cos(yaw),w=rand(.023,.079);
    const dye=glaze(0x4e643e,straw,rand(.03,.816));
    const px=x+dx*.41,pz=z+dz*.41;
    const j=out.vertex(x,-.036,z,moor,.37,.5,0);
    out.vertex(px+cos(yaw)*w,len*.683,pz-sin(yaw)*w,dye,.91,0,.61);
    out.vertex(px-cos(yaw)*w,len*.714,pz+sin(yaw)*w,dye,.73,1,.61);
    out.vertex(x+dx,len,z+dz,dye,1.13,.5,1);
    out.f.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  return out;
}

function fallen() {
  const out=new Carving(),rand=random(89137);
  for(let i=0;i<11;i++) {
    const a=rand(0,TAU),x=rand(-.63,.63),z=rand(-.79,.79);
    const yaw=a+rand(-.57,.67),len=rand(.089,.291),s=sin(yaw),c=cos(yaw);
    const w=rand(.022,.056),h=rand(.013,.033),dye=glaze(0x7a3e23,0xe29827,rand(.17,.98));
    const j=out.vertex(x,.006,z,dye,.41,.5,0);
    out.vertex(x+s*len*.44+c*w,h,z+c*len*.44-s*w,dye,.91,0,.44);
    out.vertex(x+s*len*.51,h+.026,z+c*len*.51,dye,1.19,.5,.51);
    out.vertex(x+s*len*.48-c*w,h*.67,z+c*len*.48+s*w,dye,.61,1,.48);
    out.vertex(x+s*len,h*1.09,z+c*len,dye,1.07,.5,1);
    out.f.push(j,j+1,j+2,j,j+2,j+3,j+1,j+4,j+2,j+2,j+4,j+3);
  }
  return out;
}

// Small trails of ground ivy spill from the seams in the stone.
function vine() {
  const out=new Carving(),rand=random(74339);
  for(let j=0;j<3;j++) {
    const u=rand(-1.141,1.141),s=sin(u),c=cos(u),phase=rand(0,TAU);
    const stroke=[];
    for(let i=0;i<7;i++) {
      const t=i/6,d=.17*t+.25*sin(PI*t*.73)+.057*sin(t*6+phase);
      const x=s*d,y=-t*t*.641,z=c*d;
      stroke.push([x,y,z,.018-.013*t]);
      if(!i)continue;
      const a=u+(i%2?1:-1)*rand(.61,1.32),l=rand(.091,.244),w=.43*l;
      const dx=sin(a)*l,dz=cos(a)*l;
      const dye=glaze(0x496442,0xb79139,rand(.06,.83));
      const ix=out.vertex(x,y,z,dye,.38,.5,0);
      for(let k=-1;k<=1;k++)out.vertex(x+dx*.49+k*w*cos(a),y-l*.14-(k?.052:0),
        z+dz*.49-k*w*sin(a),dye,k?.77:1.13,(k+1)*.5,.489);
      out.vertex(x+dx,y-.132,z+dz,dye,1.09,.5,1);
      out.f.push(ix,ix+1,ix+2,ix,ix+2,ix+3,ix+1,ix+4,ix+2,ix+2,ix+4,ix+3);
    }
    out.surface(0x605139,1,6,(a,t,i,j)=>{
      const [x,y,z,w]=stroke[j],side=i?1:-1;
      return [x+side*w*c,y,z-side*w*s,.74,a,t];
    });
  }
  return out;
}

export function willowGarden(place,{ivy,beds}) {
  const {put,scatter}=place,rand=random(287634),out=new Carving(),grasses=[],leafFall=[];
  pavement(out,rand);
  const free=(x,z,r)=>hypot(x,z)+r<41.89&&abs(z+28)>3.16+r&&
    (z>-7.6||abs(x)>3.13+r)&&hypot(x,z-1.4)>2.07+r;
  // Two narrow, worn passages curl around the basin and meet behind
  // the fork. Keep the mounds off both tracks, even at their widest turn.
  const track=z=>2.496+1.161*smooth(-2.51,.63,z)*smooth(5.17,2.74,z)-.84*smooth(11,16,z);
  function bank(x,z,r,stone=false) {
    if(!free(x,z,r))return;
    if(z>-6.7&&z<24.31) {
      const width=Math.max(track(z-r),track(z),track(z+r));
      x=Math.sign(x||1)*Math.max(abs(x),width+r*(1.15+.076*sin(7*z)));
    }
    const h=Math.min(.291,r*(stone?rand(.26,.54):rand(.13,.34)));
    const a=rand(0,TAU);
    const verge=smooth(-14,-17,z)*smooth(-24,-22,z)*smooth(16,8,abs(x));
    const height=h*(1-.71*verge);
    turf(out,x,z,r,height,a,rand,stone);
    if(!stone)grasses.push([x,.061*height,z,a,r*.93,rand(.76,1.54),r*.91,rand(.73,1.19)]);
    if(h>.219&&rand()<.43)ivy.push([x,height*.72,z,a,r*.71,height*1.29,r*.74,rand(.54,.97)]);
  }
  for(const [x,z,r] of beds)for(let i=0;i<9;i++) {
    const a=i/9*TAU+rand(-.21,.21),d=r*rand(.83,1.66);
    bank(x+d*sin(a),z+d*cos(a),rand(.38,.93),i%4===0);
  }
  for(const s of [-1,1]) {
    for(let i=0;i<59;i++) {
      const a=rand(-1.34,4.59),d=rand(2.781,6.79);
      const x=s*(5.07+d*sin(a)),z=5+d*cos(a);
      if(abs(x)<2.38)continue;
      bank(x,z,rand(.54,1.39),i%4===2);
    }
    for(let i=0;i<91;i++) {
      const t=i/91,x=s*(3.66+1.63*sin(t*7.248)+.43*sin(28.8*t)+rand(.04,2.13));
      bank(x,-23.72+t*21.23,rand(.39,1.13),rand()<.34);
    }
  }
  for(let i=0;i<159;i++) {
    const a=rand(0,TAU),d=rand(11,39);
    bank(d*sin(a),d*cos(a),rand(.38,1.923),rand()<.38);
  }
  for(let i=0;i<2011;i++) {
    const a=rand(0,TAU),d=rand(4,41.1),x=sin(a)*d,z=cos(a)*d;
    const wet=noise(x*.147,z*.147,8892);
    if(wet<.278||abs(x)<2.47&&z<11||!free(x,z,1.58))continue;
    const w=rand(.46,1.38);
    const tuft=[x,-.008,z,rand(0,TAU),w,rand(.52,1.14)*(.3+wet),w*.91,rand(.6,1.23)];
    if(z>24.31||abs(x)>track(z)+w*.67)grasses.push(tuft);
  }
  for(let i=0;i<526;i++) {
    const a=rand(0,TAU),d=rand(2.44,25),x=d*sin(a),z=d*cos(a);
    if(!free(x,z,.83))continue;
    const w=rand(.67,1.33),floor=hypot(x,z-1.4)<6.93?.012:0;
    leafFall.push([x,floor,z,rand(0,TAU),w,rand(.73,1.141),w*.81,rand(.49,1.14)]);
  }
  // Only a thin drift of leaves crosses the worn lip of the path.
  for(const s of [-1,1])for(let i=0;i<8;i++) {
    const z=-22.41+1.857*i+rand(-.48,.51),x=s*(2.846+.196*cos(1.27*i));
    const w=rand(.417,.726);
    leafFall.push([x,.007,z,rand(0,TAU),w,.849,w*.87,rand(.538,.916)]);
  }
  bracken(place,out,ivy,grasses,free);
  put(out,'stonework','the sunken pavement',81);
  scatter(meadow(),grasses,'grass','rushes and sedge',96);
  scatter(fallen(),leafFall,'leaf','fallen leaves',49);
  scatter(vine(),ivy,'leaf','ivy on stone',71);
}
