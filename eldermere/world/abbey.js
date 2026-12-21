import {greatChurch, flyingArch} from './city-minster.js';
import {Carving} from './carve.js';
import {PI, TAU, random, hash} from './land.js';
import {ash, arch, archPoint, lancet, finial} from './masonry.js';
import {makeSanctuary} from './sanctuary.js';
import {furnish} from './furnish.js';

export function workshop(state, name, range = 169) {
  const wall = new Carving(), trim = new Carving(), roof = new Carving(), flags = new Carving();
  const gilt = new Carving(), glass = new Carving(), stone = new Carving();
  function finish() {
    const {dress,studio} = state;
    dress(wall,name+' · ashlar',range,true);
    studio.mount(roof,'stonework',name+' · slate',range,true);
    studio.mount(trim,'stonework',name+' · tracery',range,true);
    studio.mount(gilt,'gold',name+' · leaf gold',range,false);
    studio.mount(glass,'lantern',name+' · lights',range,false);
    studio.mount(flags,'cloth',name+' · standards',range,false);
    studio.mount(stone,'stone',name+' · plaster',range,true);
  }
  return {wall,trim,roof,gilt,glass,flags,stone,finish};
}
const chalk = 0xbaa584;

function circle(out,x,y,z,r,w,color,n=36) {
  const pts = [];
  for (let i=0;i<=n;i++) {
    const a = TAU*i/n;
    pts.push([x+r*Math.cos(a),y+r*Math.sin(a),z,w]);
  }
  out.tube(pts,color,5);
}
function roseWindow(work,x,y,z,r,reverse=false) {
  const {trim,gilt,glass} = work, side = reverse ? -1 : 1, rnd = random(516);
  const p = (a,w,d=0) => [x+r*w*Math.sin(a),y+r*w*Math.cos(a),z+side*d];
  for (let j=0;j<48;j++) {
    trim.triangle([x,y,z],p(j*TAU/48,1),p((j+1)*TAU/48,1),0x24212a);
  }
  for (const [rad,thick,tint] of [[1.034,.066,chalk],[0.959,.041,0x786648],[0.891,.022,0xb49973],[0.22,.034,chalk]]) {
    circle(trim,x,y,z+0.063*side,r*rad,r*thick,tint,48);
  }
  for (let i=0;i<12;i++) {
    const a = i*TAU/12, s = 0.225;
    const color = i%2 ? 0x3a675f : 0xba452e;
    const cusp = [p(a,0.223,0.055),p(a-s,0.51,0.055),p(a-s*0.71,0.74,0.055),
      p(a,0.84,0.055),p(a+s*0.71,0.74,0.055),p(a+s,0.51,0.055)];
    glass.face(cusp,color,rnd(0.69,1.3));
    trim.tube([...cusp,cusp[0]].map(q=>[q[0],q[1],q[2]+side*0.026,0.023*r]),chalk,5);
    const m = p(a+TAU/24,0.76,0.094);
    circle(trim,m[0],m[1],m[2],r*0.094,r*0.017,0xb39a71,10);
    const n = p(a,0.485,0.08);
    gilt.rod(n,p(a,0.74,0.08),r*0.017,0xc09453,4);
  }
  for (let i=0;i<12;i++) {
    const a = i*TAU/12;
    glass.triangle(p(0,0,0.08),p(a-0.261,0.182,0.08),p(a+0.261,0.182,0.08),i%2 ? 0xebcd75:0xc59445);
  }
}

function rib(trim,y,z,width,height,radius=0.19,color=chalk) {
  for (const s of [-1,1]) {
    const rail = [];
    for (let j=0;j<=12;j++) {
      const [x,dy] = archPoint(width,height,j/12);
      rail.push([x*s,y+dy,z,radius]);
    }
    trim.tube(rail,color,6);
  }
}
function lightStand(work,x,y,z) {
  const {trim,gilt,glass} = work;
  trim.turn(x,z,[[y,0.24],[y+0.09,0.24],[y+0.18,0.13],[y+0.98,0.072],[y+1.24,0.26],[y+1.33,0.29]],0x6e5636,8);
  for (let k=0;k<5;k++) {
    const a=k*TAU/5, px=x+0.17*Math.sin(a), pz=z+0.17*Math.cos(a), h=0.19+hash(k,x|0)*0.23;
    gilt.prism(px,y+1.31,pz,0.037,0.039,h,0xf4d99e,5);
    glass.turn(px,pz,[[y+1.3+h,0.022],[y+1.36+h,0.047],[y+1.51+h,0.002,1.42,0.025]],0xffca69,6);
  }
}
export function makeAbbey(state) {
  const {nav} = state;
  const windows=[];
  const work = workshop(state,'Abbey of the broken sun',176);
  const {wall,trim,gilt} = work;
  const y = 10.4, z = -236.2, tail = -261.6;
  const minster=greatChurch(state);
  nav.block(0,z,5.8,2.38,15,y+5.2,true);
  roseWindow(work,0,y+12.99,z+1.01,3.37);
  roseWindow(work,0,y+12.99,z-1.01,3.37,true);
  for (const s of [-1,1]) {
    const tx = 9.46*s;
    nav.trunk(tx,z-1.85,3.59,39,y-0.31);
    nav.block(s*5.11,z,4.81,2.34,18,y);
    if (s<0) {
      nav.block(s*6.84,z-13.36,1.11,26,17,y);
      wall.box(s*6.85,y+8.58,z-13.13,1.1,17.16,25.59,0x907e6b,0.96);
      trim.box(s*6.83,y+0.49,z-12.81,1.53,1.02,26.2,0x9e8b6b,0.91);
    } else {
      const threshold = -244.17;
      arch(wall,{x:6.85,y,z:threshold,yaw:PI/2,r:1.47,spring:2.2,rise:1.96,b:0.37,
        depth:1.26,sections:9,layers:2,capWidth:5.35,capTop:17.16,color:ash});
      for(const [a,b] of [[236.26,241.52],[246.83,262.1]]) {
        const l=b-a,cz=-(a+b)/2;
        wall.box(6.85,y+8.58,cz,1.1,17.16,l,0x907e6b,0.96);
        trim.box(6.83,y+0.49,cz,1.53,1.02,l+0.058,0x9e8b6b,0.91);
        nav.block(6.85,cz,1.11,l+0.25,17,y);
      }
      for(const s of [-1,1]) nav.block(6.85,threshold+s*2.04,1.19,1.17,17,y);
      nav.block(6.85,threshold,1.26,3.06,14.1,y+3.71,true);
    }
    trim.box(s*6.9,y+17.21,z-12.81,1.83,0.45,26.64,chalk,0.96);
    for (let k=0;k<2;k++) {
      const px = s*(4.22+1.24*k);
      lancet(trim,px,y+9.41,z+1.016,0,0.78,6.78,false,chalk,1);
      lancet(trim,px,y+1.41,z+1.016,0,0.72,5.74,false,chalk,1);
      windows.push([px,y+9.47,z+1.052,0,0.68,6.58,s>0 ? 1+k:3-k,0.68]);
      windows.push([px,y+1.47,z+1.052,0,0.63,5.56,s>0 ? 3+k:k,0.76]);
      trim.prism(px+0.44*s,y,z+1.15,0.19,0.17,16.88,chalk,7);
    }
    lightStand(work,s*3.63,y,z+2.21);
    for (let k=0;k<4;k++) {
      const cz = z-5.23-5.43*k;
      flyingArch(minster,s,cz,k);
      nav.block(s*15.35,cz,1.72,2.03,17,y);
      const cx = s*5.69;
      wall.prism(cx,y,cz,0.65,0.54,9.97,0x957e61,8);
      for (let j=0;j<5;j++) {
        const a=j*TAU/5;
        trim.prism(cx+0.5*Math.sin(a),y,cz+0.5*Math.cos(a),0.18,0.145,9.88,chalk,6);
      }
      for (const dy of [0,0.31,9.42,9.83]) trim.prism(cx,y+dy,cz,0.83,0.81,0.26,chalk,8);
      nav.trunk(cx,cz,0.79,10,y);
      for (const face of [-1,1]) {
        const angle = face*s*PI/2;
        const px = s*(6.85+face*0.568);
        const rear = cz+2.56;
        lancet(trim,px,y+5.12,rear,angle,2.18,8.63,false,chalk,1);
        const panel=(s>0?[2,3,1,3]:[4,0,2,1])[k];
        windows.push([px+face*s*0.066,y+5.23,rear,angle,1.94,8.28,panel,face>0?0.62:1.35]);
      }
      lightStand(work,cx-s*0.98,y,cz+0.12);
    }
  }
  wall.box(0,y+8.5,tail,13.81,17.1,1.31,0x63584e);
  nav.block(0,tail,14.31,1.43,18,y);
  trim.rod([0,y+23.56,z+1.41],[0,y+23.56,tail-1],0.33,chalk,7);
  for (const end of [z+0.86,tail-0.45]) {
    wall.triangle([-7.55,y+17.13,end],[7.55,y+17.13,end],[0,y+23.43,end],ash);
  }
  finial(gilt,0,y+23.64,z+1.38,2.73);
  for (let i=0;i<4;i++) {
    const pz = z-5.23-5.43*i;
    rib(trim,y+9.89,pz,5.71,7.44,0.24);
    if (i<3) for (const side of [-1,1]) {
      const line = [];
      for (let j=0;j<=16;j++) {
        const t=j/16;
        const [u,v] = archPoint(5.71,7.44,1-Math.abs(2*t-1));
        line.push([side*(t<0.5 ? -u : u),y+9.89+v,pz-5.43*t,0.11]);
      }
      trim.tube(line,0xa28765,5);
    }
  }
  for (const s of [-1,1]) {
    trim.surface(0x5e554a,14,5,(u,v)=>{
      const [px,py] = archPoint(5.98,7.78,u);
      return [s*px,y+9.81+py,z-1.05-v*24.41,0.8+0.15*Math.sin(u*12)];
    });
  }
  // The five lights sit on one carved sill. Individual returns here
  // used to overlap each neighbour by 43 cm in the very same plane.
  trim.box(0,y+2.313,tail+.754,10.186,.209,.416,chalk,.951,.041);
  trim.box(0,y+2.187,tail+.712,9.956,.072,.323,0x95744e,.893,.014);
  for (let j=-2;j<=2;j++) {
    const h = 12.68-Math.abs(j)*1.67;
    lancet(trim,j*1.95,y+2.38,tail+0.69,0,1.78,h,false,chalk,1,false);
    windows.push([j*1.95,y+2.49,tail+0.76,0,1.59,h-0.32,j+2,1.56]);
  }
  for (let j=0;j<3;j++) {
    trim.box(0,y+0.11+j*0.19,tail+3.6,7.4-0.72*j,0.21,4.58-0.63*j,ash,1,0.16);
  }
  nav.block(0,tail+3.08,6.28,3.64,2,y);
  trim.box(0,y+1.12,tail+3.65,3.62,1.16,1.24,0x927a5c,1,0.09);
  trim.box(0,y+1.78,tail+3.65,4.12,0.21,1.51,chalk,1,0.09);
  for (const side of [-1,1]) lightStand(work,side*2.66,y+0.4,tail+3.56);
  for (let k=0;k<16;k++) {
    const a=TAU*k/16;
    const px = 1.19*Math.sin(a), py = y+4.86+1.19*Math.cos(a);
    gilt.rod([px,py,tail+2.5],[px*1.41,y+4.86+1.69*Math.cos(a),tail+2.5],0.124,0xcca652,6,0.019);
  }
  roseWindow(work,0,y+4.86,tail+2.53,1.13);
  work.finish();
  minster.finish();
  furnish(state,workshop(state,'The pilgrim chapel',62));
  return makeSanctuary(state,windows);
}
