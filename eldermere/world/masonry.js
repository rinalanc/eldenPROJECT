import * as THREE from 'three';
import {Carving, ring} from './carve.js';
import {worldTexture} from './valley.js';
import {PI, TAU, hash, random} from './land.js';

export const ash = 0xa49277, jade = 0x677665, umber = 0x655149, shadow = 0x241f1c;

export function makeAshlar(studio) {
  const masonry = studio.material('masonry',{kind:'stone',map:worldTexture('ashlar'), side:THREE.DoubleSide, hatch:1.04});
  function place(shape, name, range = 138, shadows = true, scale = 0.184) {
    const m = studio.mount(shape,masonry,name,range,shadows);
    if (!m) return null;
    const {position,normal,uv} = m.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i));
      uv.setXY(i,(nx > nz && nx > ny ? z : x)*scale,(ny > nx && ny > nz ? -z : y)*scale);
    }
    return m;
  }
  return place;
}

function wedge(out, ax,ay,bx,by,cx,cy,dx,dy,z,depth,color,shade) {
  const base = [[ax,ay,z-depth/2],[bx,by,z-depth/2],[cx,cy,z-depth/2],[dx,dy,z-depth/2]];
  const front = base.map(([u,v])=>[u,v,z+depth/2]);
  out.wall(base,front,color,shade);
}
// A circular arch and two-centred Gothic arch share the same masonry tooling.
// The outer and inner curves meet at a common apex on the vertical axis.
export function archPoint(radius,rise,q) {
  const r = (rise*rise + radius*radius)/(2*radius);
  const center = r-radius, a = q*Math.acos(center/r);
  return [Math.cos(a)*r-center,Math.sin(a)*r];
}
export function arch(piece, {
  x=0,y=0,z=0,yaw=0,r=2,spring=2.6,rise=r,b=0.49,depth=1.4,color=ash,
  sections=11,layers=2,gate=false,capWidth=0,capTop=0,col=true,impost=true,trim=true
} = {}) {
  const out = new Carving(), rnd = random((x*381+z*521+y*11)|0);
  const curve = (d,t,side) => {
    const [u,v] = archPoint(r+d,rise+d*(rise>r ? 1.13 : 1),t);
    return [u*side, spring+v];
  };
  for (const side of [-1,1]) {
    const cx = (r+b/2)*side;
    if (col) {
      const count = Math.max(2,Math.round(spring/(b*0.91)));
      const step = spring/count;
      for (let i = 0; i < count; i++) {
        out.box(cx,step*(i+0.5),0,b,step*0.994,depth*rnd(0.98,1.02),color,rnd(0.64,1.02),b*0.065);
      }
      if (impost) {
        out.box(cx,spring-0.087*b,0,b*1.36,0.32*b,depth+0.32*b,color,1.1,0.09*b);
        out.box(cx,spring-0.36*b,0,b*1.19,0.17*b,depth+0.19*b,color,0.77,0.04*b);
        out.box(cx,0.26*b,0,b*1.45,b*0.52,depth+0.45*b,color,0.83,0.1*b);
        out.box(cx,0.63*b,0,b*1.21,b*0.22,depth+0.21*b,color,0.97,0.049*b);
      }
      if (trim) for (const face of [-1,1]) {
        out.prism(cx-side*b*0.23,0,face*depth*0.48,0.12*b,0.106*b,spring-0.15*b,color,7,1.18);
      }
    }
    if (capWidth > 0) {
      const wing = capWidth/2 - r - b;
      if (wing > 0) out.box(side*(r+b+wing/2),capTop*0.5,0,wing,capTop,depth*0.84,color,0.75);
    }
    for (let i = 0; i < sections; i++) {
      const u0 = i/sections, u1 = (i+1)/sections;
      for (let j = 0; j < layers; j++) {
        const inner = j*b/layers, outer = (j+1)*b/layers;
        const [ax,ay] = curve(inner,u0,side), [bx,by] = curve(outer,u0,side);
        const [cx,cy] = curve(outer,u1,side), [dx,dy] = curve(inner,u1,side);
        const thickness = depth*(1.012 - j*0.046) + b*rnd(-0.044,0.075);
        wedge(out,ax,ay,bx,by,cx,cy,dx,dy,0,thickness,color,rnd(0.71,1.03));
      }
      if (capWidth > 0) {
        const [ax,ay] = curve(b,u0,side), [bx,by] = curve(b,u1,side);
        wedge(out,ax,ay,bx,by,bx,capTop,ax,capTop,0,depth*0.84,color,0.74);
      }
    }
    if (trim) for (const face of [-1,1]) {
      const profile = [];
      for (let i = 0; i <= sections; i++) {
        const [a,h] = curve(0.24*b,i/sections,side);
        profile.push([a,h,face*depth*0.508,b*0.086]);
      }
      out.tube(profile,color,6,1.21);
    }
    if (gate) {
      out.quad([0,0,0],[side*r,0,0],[side*r,spring,0],[0,spring,0],shadow,0.24);
      for(let i=0;i<sections;i++) {
        const [ax,ay] = curve(0,i/sections,side), [bx,by] = curve(0,(i+1)/sections,side);
        out.triangle([0,spring,0],[ax,ay,0],[bx,by,0],shadow,0.24);
      }
    }
  }
  if (impost) {
    const yy = spring+rise;
    wedge(out,-b*0.34,yy-b*0.09,b*0.34,yy-b*0.09,b*0.61,yy+b*1.23,-b*0.61,yy+b*1.23,0,depth+b*0.29,color,1.06);
  }
  piece.append(out,x,y,z,yaw);
}
export function lancet(out,x,y,z,yaw,w,h,lit=false,color=ash,detail=1,sill=true) {
  const q = new Carving(), half = w/2, ledge = h-Math.min(w*0.94,h*0.55);
  const dark = lit ? 0xefad53 : 0x251d1c;
  q.quad([-half,0,0],[half,0,0],[half,ledge,0],[-half,ledge,0],dark);
  for (const sign of [-1,1]) {
    const edge = [[sign*half,0,0.012,w*0.064],[sign*half,ledge,0.012,w*0.064]];
    const n = detail ? 4 : 1;
    for (let j = 1; j <= n; j++) {
      const [a,b] = archPoint(half,h-ledge,j/n);
      const p = [a*sign,ledge+b,0.012,w*0.064], prev = edge[edge.length-1];
      q.triangle([0,ledge,0],[prev[0],prev[1],0],[p[0],p[1],0],dark);
      edge.push(p);
    }
    if (detail) q.tube(edge,color,4,0.93);
  }
  if (detail) {
    if(sill)q.box(0,-0.036*w,0.035*w,w*1.34,w*0.115,w*0.23,color,0.95);
    if (detail > 1) {
      q.rod([0,0,0.018],[0,h,0.018],w*0.024,color,4);
      q.rod([-half,ledge*0.72,0.018],[half,ledge*0.72,0.018],w*0.028,color,4);
    }
  }
  out.append(q,x,y,z,yaw);
}
export function taper(out,x,y,z,r,h,color,sides=8,angle=0) {
  const rim = ring(sides,a=>[x+r*Math.sin(a+angle),y,z+r*Math.cos(a+angle)]);
  const p = [x,y+h,z];
  for (let k=0;k<sides;k++) out.triangle(rim[k],rim[(k+1)%sides],p,color,k%2 ? 0.77 : 1);
  out.face(rim,color,0.65,true);
}
export function finial(out,x,y,z,h,tone=0xb99152) {
  out.turn(x,z,[[y,h*0.091,0.71],[y+h*0.19,h*0.058],[y+h*0.34,h*0.105],[y+h*0.44,h*0.066],
    [y+h*0.5,h*0.028],[y+h*0.74,h*0.068]],tone,6);
  // One triangle per facet at the tip. A ring of radius zero doubles
  // the vertex at the pole and leaves a collapsed face on every side.
  const base=out.count-7;
  const tip=out.point([x,y+h,z],tone,1,.5,1);
  for(let i=0;i<6;i++)out.f.push(base+i,base+i+1,tip);
}
export function pendant(out,x,y,z,w,h,color=0x933a34) {
  function cut(u,v) {
    const edge = (1-Math.abs(u*2-1))*w*0.49*v;
    const d = v*0.12+0.083*Math.sin(10*u+v*6)*w;
    return [x+w*(u-0.5), y-v*h-edge, z+d, 0.85+0.18*Math.sin(10*u+v*6)];
  }
  out.surface(color,9,5,cut,true);
  const line = (a,b,c,d,r) => {
    const p = cut(a,b), q = cut(c,d);
    p[2] += 0.047; q[2] += 0.047;
    out.rod(p,q,r,0xd7ad5f,4);
  };
  for (const sign of [-1,1]) {
    for (let j=0;j<5;j++) {
      const u = 0.5+sign*0.44;
      line(u,j/5,u,(j+1)/5,w*0.013);
    }
    line(0.5,0.22,0.5+sign*0.27,0.42,w*0.032);
    line(0.5,0.61,0.5+sign*0.27,0.42,w*0.032);
  }
  line(0.5,0.09,0.5,0.77,w*0.022);
  out.rod([x-w*0.67,y,z],[x+w*0.67,y,z],0.048*w,0xa07c42,6);
}
export function cask(wood,band,x,y,z,r=0.51,h=1.32) {
  const p = [[0,0.8],[0.1,0.89],[0.49,1],[0.88,0.91],[1,0.84]];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = TAU*i/n, b = TAU*(i+0.988)/n;
    const point = (a,j) => [x+r*Math.sin(a)*p[j][1],y+h*p[j][0],z+r*Math.cos(a)*p[j][1]];
    for (let j=0;j<p.length-1;j++) wood.quad(point(a,j),point(b,j),point(b,j+1),point(a,j+1),0x98623d,0.74+hash(i,3)*0.26);
  }
  for (const t of [0.07,0.25,0.77,0.94]) {
    const width = (0.85 + Math.sin(t*PI)*0.17)*r;
    band.prism(x,y+t*h,z,width,width,0.042*h,0x564e44,n);
  }
  wood.prism(x,y+h*0.97,z,r*0.83,r*0.83,0.02*h,0x744728,n);
}
