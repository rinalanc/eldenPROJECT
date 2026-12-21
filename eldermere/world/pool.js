import {Carving,glaze} from './carve.js';
import {PI,TAU,random,smooth,hartDistance,hartRadius,pathMargin} from './land.js';
import {arch,archPoint} from './masonry.js';
import {blade,trail} from './grove.js';
import {rock} from './undergrowth.js';
import {strata} from './slate.js';
import {poppy} from './raven.js';

function portal({studio,dress,nav,land},green,stones) {
  // Sit astride the lake road, beyond the haunch even when the hart
  // shifts its weight to drink. The mouldings and colliders share this frame.
  const a=-1.113,x=42.76,y=-2.59,z=-140.98,ss=Math.sin(a),cc=Math.cos(a);
  const stone=new Carving(),trim=new Carving(),rnd=random(897);
  const p=(u,v,d)=>[x+u*cc+d*ss,y+v,z+d*cc-u*ss];
  const r=1.694,spring=3.416,rise=2.413;
  arch(stone,{x,y,z,yaw:a,r,spring,rise,b:0.653,depth:1.037,sections:12,layers:3,color:0xbd965f});
  for(const sign of [-1,1]) {
    const [xp,yp,zp]=p(sign*(r+0.33),0,0);
    nav.trunk(xp,zp,0.487,5.11,yp);
    const moulding=[p(r*sign,0,0.58).concat(0.083),p(r*sign,spring,0.58).concat(0.084)];
    for(let k=1;k<=17;k++) {
      const [u,v]=archPoint(r,rise,k/17);
      moulding.push(p(u*sign,spring+v,0.59).concat(0.074));
    }
    trim.tube(moulding,0xd3b984,7);
    trim.tube(moulding.map(([u,v,w])=>[u-0.092*sign,v+0.047,w-0.019,0.03]),0xc29764,5);
    for(let k=0;k<9;k++) {
      const [xx,yy,zz]=p(sign*(r+0.31),0.192+k*0.374,0.48);
      trim.box(xx,yy,zz,0.376,0.349,0.197,0xab946e,rnd(0.81,1.12),0.025,a);
    }
    for(let k=0;k<7;k++) {
      const u=(r+rnd(0.08,0.65))*sign;
      trail(green,...p(u,rnd(3.46,4.08),0.614),rnd(0.423,2.037),rnd,0x829149,0.622);
    }
    for (let j=0;j<7;j++) {
      const [xx,yy,zz]=p(sign*(2.61+0.495*j),0,0.065);
      const high=sign>0?0.92:4.18-j*0.493;
      if(sign<0) {
        const rows=Math.ceil(high/0.418);
        for(let k=0;k<rows;k++) {
          const h=high/rows;
          stone.box(xx,yy+(k+0.5)*h,zz,0.492,h*0.997,0.889,0x8a795e,rnd(0.48,0.97),0.046,a);
        }
        if(yy+high>land.surface(xx,zz))nav.trunk(xx,zz,0.365,high,yy);
      }
      if(sign<0 || j<1) rock(stones,rnd,xx,yy+high-0.164,zz,0.446,rnd(0.193,0.47),0.441,0x7e755e,7,true);
    }
  }
  for(let j=-8;j<=8;j++) {
    const s=Math.sign(j),u=1-Math.abs(j)/9;
    const [dx,dy]=archPoint(r+0.67,rise+0.713,u);
    const [xx,yy,zz]=p(s*dx,spring+dy,0.04);
    stone.box(xx,yy+0.034,zz,rnd(0.279,0.562),rnd(0.168,0.523),rnd(0.38,0.86),0x817353,rnd(0.73,1.14),0.042,a);
    if (j%3===0)trail(green,xx,yy+0.069,zz-0.384,rnd(0.27,1.176),rnd,0x839746,0.519);
  }
  // The local lintel runs diagonally across the road. Let the
  // camera pass underneath it without cutting into either jamb.
  for(const u of [-1.24,0,1.24]){
    const [xx,,zz]=p(u,0,0);
    nav.block(xx,zz,1.47,1.56,3.61,1.32,true);
  }
  dress(stone,'The half-drowned door',78,true,0.224);
  const relief=studio.material('honey limestone',{kind:'stone',side:studio.material('stonework').side,
    hatch:0.925,emissive:0xb97940,emissiveIntensity:0.133});
  studio.mount(trim,relief,'Archivolt of the half-drowned door',67,false);
}

function alders({studio,land,nav},green) {
  const bark=new Carving(),rnd=random(75178);
  function bough(start,a,r,len,depth,zs) {
    const [x,y,z]=start,points=[];
    const bend=rnd(-0.36,0.41);
    for(let i=0;i<=7;i++) {
      const f=i/7,j=a+f*bend+0.068*Math.sin(f*9.5+a*31);
      const px=x+f*len*Math.sin(j),py=y+f*len*Math.cos(j),pz=z+f*len*zs;
      points.push([px,py,pz,r*(1-0.629*f),0.754+0.164*Math.cos(j*4)]);
    }
    bark.tube(points,depth>=3?0x594536:0x403832,depth<2?4:8);
    if(depth===3) for(const [px,py,pz,w] of points) {
      if(py-land.surface(px,pz)>2.77||pathMargin(px,-pz)<0.24||hartDistance(px,-pz)<1.1)continue;
      nav.obstacle(px,pz,w*1.15,2.38*w,py-w);
    }
    if(depth>1 && rnd()<0.52) {
      const [px,py,pz]=points[4];
      trail(green,px,py,pz,rnd(0.711,2.164),rnd,0x7f894a,rnd(0.26,0.517));
    }
    if (!depth) return;
    bough(points[7],a+rnd(-0.14,0.391),r*0.48,len*rnd(0.47,0.77),depth-1,zs+rnd(-0.19,0.28));
    const s=rnd()<0.5?1:-1;
    bough(points[5],a+s*rnd(0.391,0.875),r*0.48,len*rnd(0.392,0.71),depth-1,zs+rnd(-0.31,0.22));
    if(depth>1) bough(points[3],a-s*rnd(0.474,1.012),r*0.35,len*rnd(0.34,0.65),depth-1,rnd(-0.45,0.28));
  }
  for(const [x,z,r,h,a] of [[42.53,-142.117,0.567,6.1,-0.18],[44.89,-140.792,0.37,5.31,0.11],
    [24.01,-127.62,0.229,3.14,0.162],[29.67,-128.27,0.263,3.47,0.17],[14.81,-143.71,0.134,2.66,-0.16]]) {
    const y=land.surface(x,z);
    if (hartDistance(x,-z)<1.36||pathMargin(x,-z)<0.067)continue;
    bough([x,y-0.41,z],a,r,h,4,-0.06);
    nav.obstacle(x,z,r*1.12,h,y);
    for(let i=0;i<6;i++) {
      const a=TAU*i/6;
      const path=[];
      for(let k=0;k<=7;k++) {
        const u=k/7,w=r*(0.21+u*3.1),q=a+0.21*Math.sin(u*6.61);
        const px=x+w*Math.sin(q),pz=z+w*Math.cos(q);
        path.push([px,land.surface(px,pz)+(1-u)**4*r*2.4,pz,r*(0.41-0.401*u),0.79]);
      }
      bark.tube(path,0x514536,6);
    }
  }
  studio.mount(bark,'bark','The crooked alders',66,true);
}

// A thicket of small hawthorns on the far side of the road. Bare boughs
// frame the rose window and the thin tips pick up the colour of the sky.
function hawthorns({studio,land,nav},stones) {
  const rnd=random(67043);
  for(let variant=0;variant<4;variant++) {
    const tree=new Carving(),stand=[];
    function branch(start,a,r,h,n,skew) {
      const [x,y,z]=start,pts=[];
      const bend=rnd(-0.53,0.45),count=n>1?5:3;
      for(let i=0;i<=count;i++) {
        const t=i/count,w=a+bend*t+0.086*Math.sin(8.7*t+a*7);
        pts.push([x+h*t*Math.sin(w),y+h*t*Math.cos(w),z+h*t*skew,r*(1-(n?0.55:0.926)*t)]);
      }
      tree.tube(pts,n>=3?0x493d35:0x3a342f,n>=3?6:4);
      if(!n)return;
      const side=rnd()<0.5?1:-1;
      branch(pts[count],a+bend*0.52+rnd(-0.17,0.17),r*0.554,h*rnd(0.54,0.78),n-1,skew+rnd(-0.19,0.17));
      branch(pts[count-1],a+side*rnd(0.39,0.91),r*0.487,h*rnd(0.393,0.812),n-1,rnd(-0.47,0.43));
      if(n>1)branch(pts[2],a-side*rnd(0.61,1.16),r*0.369,h*rnd(0.43,0.693),n-1,rnd(-0.59,0.38));
    }
    branch([0,0,0],rnd(-0.17,0.18),0.126,1.636,3,0.041);
    for(let j=0;j<10;j++) {
      const x=29.861+2.572*j+variant*0.824+rnd(-0.56,0.63),t=rnd(115.2,122.93);
      if(pathMargin(x,t)<0.736) continue;
      const y=land.surface(x,-t);
      const h=rnd(0.478,1.27)*(1-0.43*smooth(33,43,x));
      const w=h*rnd(0.913,1.641);
      stand.push([x,y-0.211,-t,rnd(-0.438,0.918),w,h,w,rnd(0.579,0.916)]);
      nav.obstacle(x,-t,0.132*w,3.77*h,y);
      for(let k=0;k<3;k++) {
        const px=x+rnd(-0.95,0.98),pz=-t+rnd(-1.21,1.83);
        if(pathMargin(px,-pz)<0.26)continue;
        const q=rnd(0.251,0.912),s=rnd(0.149,0.651);
        const py=land.surface(px,pz);
        rock(stones,rnd,px,py-0.171,pz,q,s,q*0.831,0x725f48,6,true);
        if(s>0.51)nav.obstacle(px,pz,0.69*q,s,py);
      }
    }
    for(let j=0;j<3;j++) {
      const x=34.56+3.19*j+0.801*variant,t=119.22-1.04*variant;
      if(pathMargin(x,t)<0.503)continue;
      const h=0.553+0.57*((variant*3+j)*0.613%1);
      const y=land.surface(x,-t);
      stand.push([x,y-0.065,-t,0.31*j-0.51*variant,h*1.321,h,h,0.755]);
      nav.obstacle(x,-t,0.154*h,3.77*h,y);
    }
    studio.scatter(tree,stand,'bark','Hawthorns on the far shore',76,120,false);
  }
}

function cattails() {
  const basket=new Carving(),rnd=random(212);
  for(let i=0;i<6;i++) {
    const a=i*2.39,h=rnd(0.413,1.37),s=Math.sin(a),c=Math.cos(a),r=rnd(0.16,0.34);
    const shape=(f,w)=>[r*s*(f**2),h*f,r*c*f,w];
    if(i%3===1) {
      basket.tube([shape(0,0.011),shape(0.46,0.009),shape(0.78,0.008),shape(1,0.006)],0x98a455,4);
      basket.tube([shape(0.81,0.013),shape(0.85,0.041),shape(0.98,0.033),shape(1,0.01)],0x9b6545,6);
    }
    for(const k of [-1,1]) {
      const points=[];
      for(let j=0;j<=5;j++) {
        const t=j/5,dx=r*t*(1.7+0.48*k),b=a+k*0.49;
        const w=0.033*Math.sin(0.47+2.671*t);
        const px=dx*Math.sin(b),py=h*(t*1.24-0.76*t**3),pz=dx*Math.cos(b);
        points.push([[px+w*c,py,pz-w*s,0.63+t*0.58],[px-w*c,py+0.54*w,pz+w*s,0.63+t*0.37]]);
      }
      for(let j=0;j<5;j++)basket.quad(points[j][0],points[j+1][0],points[j+1][1],points[j][1],0x7f9049);
    }
  }
  return basket;
}

export function makeHartPool(state) {
  const {studio,land,water}=state;
  const green=new Carving(),stones=new Carving(),glowers=new Carving(),flowers=[[],[],[]],reeds=[];
  const rnd=random(9971);
  portal(state,green,stones);
  alders(state,green);
  hawthorns(state,stones);
  const edge=(a,r)=>{
    const s=Math.sin(a),c=Math.cos(a);
    if(s>0&&c<0)r/=Math.pow(s**5-c**5,0.2);
    return [23.3+7.35*r*s,-139+7.65*r*c];
  };
  for(let i=0;i<146;i++) {
    const a=TAU*i/146,r=rnd(0.979,1.043),[x,z]=edge(a,r);
    const right=x>28.25&&Math.abs(z+139)<0.561;
    const fore=x>22.7&&z< -141.84&&x<30.37;
    if(right||fore) continue;
    const s=rnd(0.173,0.571);
    if (i%4 || x>28) {
      const h=rnd(0.23,0.624);
      rock(stones,rnd,x,-2.26,z,s,h,rnd(0.65,1.16)*s,glaze(0x5b5046,0x97745e,rnd()),7,rnd()<0.78);
    }
    if (z>-136.27 || x<18.3 || x<23.49&&z< -145.55) {
      const scale=rnd(0.47,1.03);
      reeds.push([x,-2.209,z,a,scale,scale*rnd(0.93,1.74),scale,rnd(0.79,1.15)]);
    }
  }
  for(let i=0;i<237;i++) {
    const a=rnd(0,TAU),[x,z]=edge(a,rnd(1.061,1.53));
    const d=hartDistance(x,-z);
    if(d<0.34||z< -149.79||(x>22.71&&x<30.13&&z< -144.3))continue;
    const y=land.surface(x,z);
    if(y< -2) continue;
    for(let k=0;k<11;k++) {
      const b=a+2.396*k;
      const h=rnd(0.082,0.361),s=rnd(0.084,0.28),q=rnd(0.017,0.042);
      blade(green,[x,y-0.021,z],b,s,h,q,glaze(0x45573c,0xa49e59,rnd()),rnd(0.57,1.36),0.631);
    }
    if (d>1.234&&rnd()<0.421) rock(stones,rnd,x,y-0.052,z,rnd(0.074,0.289),rnd(0.077,0.342),rnd(0.083,0.28),0x877665,6,true);
  }
  for(const [ox,oz,n] of [[30.87,-145.06,10],[31.16,-143.89,6],[31.08,-140.83,5],[34.43,-144.12,11],
    [38.79,-143.38,7],[31.77,-133.64,7],[17.32,-133.13,8],[22.62,-148.08,8],[36.22,-128.13,7]]) {
    for(let i=0;i<n;i++) {
      const a=TAU*i/n,r=rnd(0.083,0.82),s=rnd(0.271,0.68);
      const x=ox+r*Math.sin(a),z=oz+r*Math.cos(a);
      if(hartDistance(x,-z)<0.503 || hartRadius(x,-z)<1.033) continue;
      const k=rnd(0,3)|0;
      flowers[k].push([x,land.surface(x,z),z,a,s,s*rnd(0.72,1.236),s,rnd(0.721,1.453)]);
    }
  }
  for(let i=0;i<41;i++) {
    const a=rnd(0,TAU),[x,z]=edge(a,rnd(0.783,0.96));
    if(x>21.17&&z< -135.9 || i%5===0) continue;
    const w=rnd(0.097,0.282);
    for(let j=0;j<10;j++) {
      const v=a+j*0.603,p=b=>[x+w*Math.sin(b),-1.977,z+w*Math.cos(b)];
      green.triangle([x,-1.984,z],p(v),p(v+0.602),0x7d925b,rnd(0.611,0.959));
    }
    if(rnd()<0.48) {
      for(let k=0;k<8;k++)blade(glowers,[x,-1.949,z],k*TAU/8,w*0.51,w*rnd(0.377,0.764),w*0.197,0xf1c166,1.17,0.219);
    }
  }
  // Low islands of moss and poppies on the spit, below a rider's knees.
  // Leave the clear reach between the muzzle and the reflected spire.
  const garden=random(4121);
  for(const [cx,cz,n] of [[31.69,-147.44,18],[32.34,-144.89,9],[34.93,-144.02,14],
    [30.84,-142.73,15],[33.21,-140.2,7],[35.91,-137.38,6],[38.35,-142.7,7]]) {
    for(let j=0;j<n;j++) {
      const a=2.39*j,q=garden(0.092,0.936);
      const x=cx+q*Math.cos(a),z=cz+q*Math.sin(a);
      const y=land.surface(x,z),d=hartDistance(x,-z),s=garden(0.285,0.516);
      if(d<0.432||y< -2.05)continue;
      if(j%3!==1)flowers[garden()<0.48?0:1].push([x,y-0.024,z,a,s*1.43,s*0.691,s*1.43,garden(1.19,1.72)]);
      for(let k=0;k<9;k++)blade(green,[x,y-0.011,z],a+k*2.39,s*0.513,s*garden(0.26,0.733),
        garden(0.022,0.044),glaze(0x70853e,0xb5ab59,garden()),garden(0.766,1.471),0.613);
      if(j%5===1)rock(stones,garden,x,y-0.079,z,s*0.628,s*0.465,s*0.691,0x94805c,6,true);
    }
  }
  for(let j=0;j<21;j++) {
    const x=garden(30.11,30.67),z=garden(-145.17,-141.19),w=garden(0.156,0.459);
    if(hartRadius(x,-z)<0.971)continue;
    rock(stones,garden,x,-2.171,z,w,garden(0.211,0.479),w*1.26,0x90745e,7,true);
  }
  for(const [x,z] of [[21.7,-132.1],[16.38,-138.7],[28.1,-134.3]])water.wakes(x,-2,z,0.341,43);
  for(let i=0;i<3;i++)studio.scatter(poppy(i+920,i===2),flowers[i],'grass','Glade poppies',57,111);
  studio.scatter(cattails(),reeds,'grass','Cattails and yellow flags',47,113);
  studio.mount(green,'leaf','Rushes of the white hart',61,false);
  studio.mount(glowers,'lantern','Gilded water lilies',46,false);
  strata(studio,stones,'Moss shelves around Hartwater',72,true);
}
