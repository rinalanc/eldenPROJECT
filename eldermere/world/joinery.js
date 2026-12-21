import * as THREE from 'three';
import {Carving} from './carve.js';

export const peat=0x3b251d, oak=0x714831, tawny=0x966438, edge=0xb38752, brass=0xd59945;
export const lead=0x333538, lightIron=0x636463;
const d=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3();
const forward=new THREE.Vector3(0,0,1),right=new THREE.Vector3(1,0,0);

// Rectangular adzed timber between two mortises. The narrow face is
// kept parallel to the facade wherever the beam runs in a gable.
export function timber(out,a,b,s,dy=oak,w=s,value=1) {
  if(s<=0||w<=0)return;
  d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  if(d.lengthSq()<1e-8)return;
  d.normalize();
  u.crossVectors(Math.abs(d.z)<.95?forward:right,d).normalize();
  v.crossVectors(d,u);
  const loop=(p,lum)=>[[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>[
    p[0]+(u.x*x*s+v.x*y*w)*.5,p[1]+(u.y*x*s+v.y*y*w)*.5,
    p[2]+(u.z*x*s+v.z*y*w)*.5,lum*(.93+.051*x+.038*y)]);
  out.wall(loop(a,value),loop(b,value*1.04),dy);
}
export function bay(x,y,z,yaw) {
  const sn=Math.sin(yaw),cs=Math.cos(yaw);
  return (a,h,d)=>[x+a*cs+d*sn,y+h,z+d*cs-a*sn];
}
export function mountJoint(c,shape,brush,name,x,y,z,range=64,shadow=true){
  const f=new Carving();f.append(shape,x,y,z);
  const mesh=c.studio.mount(f,brush,name,range,shadow);
  mesh.geometry.translate(-x,-y,-z);
  mesh.position.set(x,y,z);mesh.updateMatrix();
  return mesh;
}
export function halo(out,x,y,z,r,w,color,axis='x',n=24) {
  const a=Array.from({length:n+1},(_,i)=>{
    const b=Math.PI*2*i/n,c=r*Math.cos(b),s=r*Math.sin(b);
    return axis==='x'?[x,y+c,z+s,w]:axis==='y'?[x+s,y,z+c,w]:[x+s,y+c,z,w];
  });
  out.tube(a,color,5);
}
