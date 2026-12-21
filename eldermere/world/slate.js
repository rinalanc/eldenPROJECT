import * as THREE from 'three';
import {worldTexture} from './valley.js';

const slate=new WeakMap();

// Mineral bands are projected per rock face. Their depth varies slowly in
// world space while the short transverse fissures keep their fine grain.
export function strata(studio,form,name,range,shadow=true) {
  if (!form.count) return;
  if (!slate.has(studio)) {
    const map=worldTexture('schist');
    slate.set(studio,studio.material('schist',{kind:'stone',side:THREE.DoubleSide,map,hatch:0.989}));
  }
  const mesh=studio.mount(form,slate.get(studio),name,range,shadow);
  const {position:p,normal:n,uv}=mesh.geometry.attributes;
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    const h=y*0.228+0.0041*x+0.036*Math.sin(x*0.332+z*0.478);
    let u=x*0.184,v=h;
    if(nx>ny && nx>nz)u=z*0.167;
    if(ny>=nx&&ny>nz)v=-z*0.217+0.071*y;
    uv.setXY(i,u+0.0081*y,v);
  }
  return mesh;
}
