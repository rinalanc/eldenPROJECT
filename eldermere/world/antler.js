import {stainedGlass} from '../ink/lancets.js';
import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {PI,TAU,random} from './land.js';
import {lancet,taper,finial,archPoint} from './masonry.js';
import {rock} from './undergrowth.js';
import {blade,trail} from './grove.js';

const bone=0xd3bc8b,stone=0x99866c,lead=0x383e45,iron=0x4a382e,amber=0xf4b654;

function arc(out,x,y,z,r,w,colour,n=30) {
  const line=[];
  for(let k=0;k<=n;k++) {
    const q=k*TAU/n;
    line.push([x+Math.sin(q)*r,y+Math.cos(q)*r,z,w]);
  }
  out.tube(line,colour,5);
}

function lights(assembly,x,y,z,angle,w,h,index) {
  const {masonry,gold,windows}=assembly;
  const nx=Math.sin(angle),nz=Math.cos(angle);
  lancet(masonry,x,y,z,angle,w,h,false,bone,1);
  const width=w*0.875,height=h-w*0.14;
  windows.surface(0xffffff,8,1,(u,v)=>{
    const radius=width*0.5,rise=width*0.925;
    const r=(radius*radius+rise*rise)/(2*radius);
    const dx=width*(u-0.5),offset=r-radius+Math.abs(dx);
    const py=v*(height-rise+Math.sqrt(Math.max(0,r*r-offset*offset)));
    return [x+dx*nz+nx*0.008,y+0.052*w+py,z-dx*nx+nz*0.008,1.48,(index+0.021+u*0.958)*0.2,0.065+0.882*py/height];
  });
  for(const s of [-1,1]) {
    const px=x+s*(w*0.563)*nz+nx*0.01,pz=z-s*(w*0.563)*nx+nz*0.01;
    gold.prism(px,y-0.015,pz,w*0.072,w*0.042,h-w*0.84,0xd2a452,5);
  }
}

function spire(assembly,x,z,y,r,h,spireH,phase,main=false) {
  const {masonry,slate,gold,flame}=assembly;
  const n=main?8:6,b=PI/n,top=y+h;
  masonry.prism(x,y,z,r,r*0.94,h,stone,n,0.922,b);
  for(const [v,a,w,d] of [[0,1.08,1.044,0.096],[0.49,1.005,0.992,0.044],[0.945,1.008,1.059,0.081],[1,1.087,1.03,0.062]]) {
    masonry.prism(x,y+v*h,z,r*a,r*w,r*d,bone,n,0.97,b);
  }
  const ledge=r*0.959*Math.cos(b),width=1.155*r*Math.sin(b);
  for(let i=0;i<n;i++) {
    const a=TAU*i/n,s=Math.sin(a),c=Math.cos(a);
    const dx=x+s*ledge,dz=z+c*ledge;
    lights(assembly,dx,y+0.526*h,dz,a,width,h*0.365,(i+phase)%5);
    if(!main) lights(assembly,dx+s*r*0.034,y+0.124*h,dz+c*r*0.034,a,width*0.773,h*0.257,(i+2*phase)%5);
    const ex=x+Math.sin(a+b)*r*0.971,ez=z+Math.cos(a+b)*r*0.971;
    masonry.prism(ex,y+0.08*r,ez,r*0.092,r*0.061,h*0.962,bone,5,0.887);
    if(i%2===0||main) {
      const h0=r*0.85;
      slate.prism(ex,top-r*0.053,ez,r*0.16,r*0.15,h0*0.43,lead,5);
      taper(slate,ex,top+h0*0.37,ez,r*0.161,h0*0.93,lead,5);
      finial(gold,ex,top+h0*1.21,ez,h0*0.327);
      flame.prism(ex,top+h0*1.37,ez,r*0.042,0.001,h0*0.141,0xffd66e,5);
    }
  }
  const apex=top+spireH;
  slate.prism(x,top,z,r*0.88,r*0.66,spireH*0.17,lead,n,1,b);
  taper(slate,x,top+spireH*0.17,z,r*0.66,spireH*0.83,lead,n,b);
  for(let i=0;i<n;i++) {
    const a=TAU*i/n+b;
    const edge=(w,t,s)=>[x+s*r*Math.sin(a),top+t*spireH,z+s*r*Math.cos(a),w*r];
    gold.tube([edge(0.041,0.009,0.895),edge(0.028,0.175,0.674),edge(0.009,1,0)],i%2?0xb69256:0x84745c,4);
  }
  for(const t of [0.157,0.51,0.744]) {
    const rr=r*0.847*(1-t);
    gold.prism(x,top+spireH*t,z,rr,rr*0.96,0.019,0xc39c5e,n,1,b);
  }
  finial(gold,x,apex-0.022,z,main?0.191:0.112);
  if(main) {
    arc(gold,x,apex+0.123,z,0.063,0.009,0xe4b253,14);
    flame.turn(x,z,[[apex+0.092,0.002],[apex+0.119,0.034],[apex+0.157,0.001]],0xffdf88,8);
  }
}

function rose(assembly,x,y,z,r) {
  const {masonry,gold,windows,flame}=assembly;
  const p=(a,w,d=0)=>[x+w*r*Math.sin(a),y+w*r*Math.cos(a),z+d];
  for (const [scale,w,col] of [[1.09,0.078,bone],[0.95,0.052,iron],[0.883,0.027,amber],[0.262,0.058,amber]]) {
    arc(masonry,x,y,z,r*scale,r*w,col,28);
  }
  for(let k=0;k<12;k++) {
    const a=TAU*k/12;
    const uv=(f,w,u,v)=>p(a+f,w,0.012).concat(1.81,((k%5)+0.03+u*0.94)*0.2,0.28+v*0.48);
    const petals=[uv(0,0.29,0.5,0),uv(-0.191,0.61,0,0.48),uv(-0.149,0.751,0.19,0.797),
      uv(0,0.864,0.5,1),uv(0.149,0.751,0.81,0.797),uv(0.191,0.61,1,0.48)];
    windows.face(petals,0xffffff);
    gold.tube([...petals,petals[0]].map(v=>[v[0],v[1],v[2]+0.005,0.0051]),0xe7b869,4);
    flame.triangle(p(0,0,0.025),p(a-0.26,0.202,0.022),p(a+0.26,0.202,0.022),k%2?0xffb741:0xffcb51,1.36);
  }
}

function nave(assembly) {
  const {masonry,slate,gold,flame}=assembly;
  masonry.box(0,0.949,0,0.896,1.16,1.398,0x977f64,1,0.024);
  for(const y of [0.39,0.468,0.979,1.483]) {
    masonry.box(0,y,0,0.959,0.041,1.472,bone,0.923,0.028);
  }
  for(const s of [-1,1]) {
    slate.quad([s*0.49,1.53,0.763],[0,2.064,0.763],[0,2.064,-0.763],[s*0.49,1.53,-0.763],lead);
    for(let j=0;j<10;j++) {
      const t=j/10;
      const x=s*0.492*(1-t),y=1.53+0.534*t;
      slate.rod([x,y,-0.762],[x,y,0.762],0.008,0x827066,4);
    }
    for(const k of [-1,0,1]) lights(assembly,s*0.453,0.57,k*0.248,s*PI/2,0.178,0.779,k+(s>0?1:3));
    const side=s*0.741;
    masonry.triangle([-0.481,1.474,side],[0.481,1.474,side],[0,2.046,side],0xa18a70);
    const q=new Carving();
    for (const sign of [-1,1]) {
      const edge=sign*0.418;
      masonry.rod([edge,1.486,side],[0,2.06,side],0.034,bone,5);
      gold.rod([edge,1.604,side+0.021*s],[0,2.117,side+0.021*s],0.014,amber,4);
      for(let i=1;i<=4;i++) {
        const u=i/5;
        finial(gold,edge*u,2.101-u*0.525,side,0.061);
      }
      q.prism(edge,0.441,0.73,0.057,0.043,1.145,bone,6);
      taper(q,edge,1.58,0.73,0.073,0.451,lead,5);
      const curve=[];
      for(let i=0;i<=10;i++) {
        const [x,h]=archPoint(0.198,0.269,i/10);
        curve.push([x*sign,0.723+h,0.776,0.016]);
      }
      q.tube(curve,bone,5);
      q.prism(0.194*sign,0.424,0.775,0.019,0.017,0.308,bone,5);
    }
    lancet(q,0,0.391,0.734,0,0.308,0.531,false,0xc6a879,1);
    masonry.append(q,0,0,0,s>0?0:PI);
    const glassSide={masonry:new Carving(),gold:new Carving(),windows:new Carving(),flame:new Carving()};
    rose(glassSide,0,1.292,0.745,0.249);
    for(const name of Object.keys(glassSide)) assembly[name].append(glassSide[name],0,0,0,s>0?0:PI);
    for(const sign of [-1,1]) {
      const xx=sign*0.285;
      lights(assembly,xx,0.514,0.736*s,s>0?0:PI,0.103,0.433,sign>0?3:1);
      flame.prism(0.127*sign,0.472,0.768*s,0.022,0.019,0.18,amber,5);
    }
    finial(gold,0,2.036,side,0.176);
    for(let k=0;k<4;k++) {
      masonry.box(0,0.341+k*0.028,s*(0.845-k*0.031),0.408-0.029*k,0.039,0.091,stone,1,0.008);
    }
  }
}

function cradle(assembly) {
  const {masonry,gold,moss,slate}=assembly;
  const rnd=random(228);
  slate.turn(0,0,[[0.018,0.463,0.52,0,0,0.293],[0.117,0.937,0.67,0,0,0.499],
    [0.196,1.286,0.873,0,0,0.718],[0.367,1.342,1,0,0,0.734],[0.422,0.003,0.65]],0x61563c,27);
  for(let i=0;i<32;i++) {
    const a=TAU*i/32,s=Math.sin(a),c=Math.cos(a);
    const px=1.176*s,pz=0.697*c;
    const w=rnd(0.121,0.288);
    rock(masonry,rnd,px,0.171,pz,w,rnd(0.093,0.269),w*0.673,0x83745a,6,true);
    const line=[[px*0.35,0.012,pz*0.36,0.024],[px*0.73,0.092,pz*0.62,0.043],[px,0.277,pz,0.021],
      [px*1.153,0.336,pz*1.184,0.009]];
    masonry.tube(line,i%2?0x705539:0x84683f,5);
    if (i%2) gold.tube(line.map(p=>[p[0],p[1]+0.016,p[2],p[3]*0.57]),0xbd8a47,4);
    if(Math.abs(px)>0.27) {
      for(let k=0;k<7;k++) blade(moss,[px,0.348,pz],k*2.396,rnd(0.047,0.15),rnd(-0.049,0.072),0.033,
        glaze(0x52633b,0xb4ab56,rnd()),rnd(0.61,1.28));
      if (i%3!==0) trail(moss,px*1.134,0.417,pz*1.201,rnd(0.173,0.575),rnd,0x96a557,0.219);
      const root=[];
      for(let k=0;k<7;k++) {
        const t=k/6;
        const w=0.221*Math.sin(PI*t)+1.083-0.46*t;
        const offset=0.161*Math.sin(5.4*t+i);
        root.push([px*w+c*offset,0.39-0.469*t,pz*w-offset*s*0.56,0.048*(1-0.83*t)]);
      }
      masonry.tube(root,i%3?0x745b39:0x786944,5);
      if(i%3===0)gold.tube(root.map(([x,y,z,r])=>[x*1.017,y+0.008,z*1.064,r*0.342]),0xb3924d,4);
    }
  }
  for(const side of [-1,1]) for(const face of [-1,1]) {
    const arch=[],ridge=[];
    for(let j=0;j<=11;j++) {
      const t=j/11,xx=side*(1.217-t*0.876),zz=face*(0.263+t*0.054);
      const py=0.609+0.691*Math.sqrt(1-(1-t)**2)+0.232*t;
      arch.push([xx,py,zz,0.038*(1-t*0.33)]);
      ridge.push([xx,0.955+t*0.657,zz,0.021]);
      if(j>0) {
        const q=p=>p.slice(0,3);
        masonry.quad(q(arch[j-1]),q(arch[j]),q(ridge[j]),q(ridge[j-1]),stone,0.81);
      }
    }
    masonry.tube(arch,bone,5);
    gold.tube(ridge,0xcaa15a,5);
    const x=1.183*side,z=0.283*face;
    masonry.prism(x,0.351,z,0.094,0.072,0.739,stone,6);
    taper(slate,x,1.07,z,0.117,0.529,lead,6);
    finial(gold,x,1.57,z,0.108);
  }
}

export function createAntlerChapel(parent,ink) {
  const group=new THREE.Group();
  group.name='The chapel of the white hart';
  // Working drawings look south. The stag faces north in its local frame.
  group.rotation.y=PI+0.362;
  parent.add(group);
  const parts={masonry:new Carving(),slate:new Carving(),gold:new Carving(),windows:new Carving(),flame:new Carving(),moss:new Carving()};
  cradle(parts);
  nave(parts);
  for(const side of [-1,1]) {
    spire(parts,side*0.548,0.507,0.359,0.188,1.253,0.857,side>0?1:3);
    spire(parts,side*0.581,-0.504,0.364,0.193,1.188,0.739,side>0?3:1);
    spire(parts,side*0.976,0.013,0.339,0.156,0.827,0.672,side>0?2:0);
  }
  spire(parts,0,-0.057,1.386,0.366,0.921,0.917,2,true);
  const metallic=opts=>ink({vertexColors:true,kind:'gold',side:THREE.DoubleSide,...opts});
  const glass=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xe5ae5d,fog:false});
  const materials={
    masonry:ink({vertexColors:true,kind:'stone',side:THREE.DoubleSide,hatch:0.835,emissive:0xc49961,emissiveIntensity:0.041}),
    slate:ink({vertexColors:true,kind:'stone',side:THREE.DoubleSide,hatch:0.94}),
    gold:metallic({hatch:0.61,emissive:0xb68536,emissiveIntensity:0.093}),
    windows:glass,flame:metallic({hatch:0.29,emissive:0xfdb749,emissiveIntensity:0.86}),
    moss:ink({vertexColors:true,kind:'leaf',side:THREE.DoubleSide,hatch:0.82})
  };
  for(const [key,shape] of Object.entries(parts)) {
    const mesh=new THREE.Mesh(shape.geometry(),materials[key]);
    mesh.name='Hart chapel · '+key;
    mesh.castShadow=key==='masonry'||key==='slate';
    mesh.receiveShadow=true;
    mesh.matrixAutoUpdate=false;
    group.add(mesh);
  }
  let gone=false;
  const ready=typeof document==='undefined'?Promise.resolve():
    stainedGlass('hart').ready.then(map=>{
      if(gone){map.dispose();return;}
      glass.map=map;glass.color.setRGB(1.79,1.28,0.87);glass.needsUpdate=true;
    });
  function update(dt,t) {
    const flare=0.087*Math.sin(t*5.31)+0.061*Math.sin(t*8.47);
    materials.flame.emissiveIntensity=1.03+flare;
    if(glass.map)glass.color.setRGB(1.79+flare,1.28+flare*0.83,0.87+flare*0.64);
  }
  function dispose() {
    gone=true;
    group.removeFromParent();
    glass.map?.dispose();
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}
  }
  return {group,ready,update,dispose};
}
