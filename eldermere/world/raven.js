import {gateward} from './city-gate.js';
import {buildStair} from './city-stair.js';
import {makeWest} from './western.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Carving, glaze} from './carve.js';
import {PI, TAU, random, roadX} from './land.js';
import {blade, trail} from './grove.js';
import {rock} from './undergrowth.js';
import {strata} from './slate.js';

export function poppy(seed, bud=false) {
  const rnd = random(seed), out = new Carving();
  const h = rnd(0.73,1.36), ox = rnd(-0.22,0.22), oz = rnd(-0.24,0.24);
  const stem = [];
  for (let j=0;j<=7;j++) {
    const f=j/7, x=ox*f+0.05*Math.sin(TAU*f), z=oz*f-0.079*Math.sin(f*PI);
    stem.push([x,h*f,z,0.017-0.008*f]);
    if (j>0 && j<5) blade(out,[x,h*f,z],j*2.39,0.22,rnd(0.01,0.13),0.048,0x7c8d45,1,0.28);
  }
  out.tube(stem,0xb0aa62,5);
  if (bud) {
    out.turn(ox,oz,[[h,0.027],[h+0.061,0.084],[h+0.14,0.063],[h+0.17,0.017]],0x969742,8);
    return out;
  }
  const s = rnd(0.16,0.238);
  for (let j=0;j<5;j++) {
    const phi = TAU*j/5, lean=rnd(0.48,0.86);
    out.surface(glaze(0xdb3a3c,0xf66747,rnd()),6,3,(u,v)=>{
      const a=phi+(u-0.5)*(1.71-0.18*v);
      const w=s*(0.13+0.91*v)*(1-0.17*Math.abs(2*u-1)**2);
      const y = h+s*(lean*v**1.69+v*0.155*Math.cos(u*TAU*2)+v*0.085*Math.sin(a*9));
      return [ox+Math.sin(a)*w,y+0.43*w*Math.cos(a),oz+Math.cos(a)*w,0.09+1.15*v];
    });
  }
  out.turn(ox,oz,[[h+0.019,s*0.26],[h+0.057,s*0.19],[h+0.084,s*0.06]],0x282127,8);
  return out;
}
function inBloom({studio,land}) {
  const rnd = random(88561);
  const clusters = [[],[],[]];
  for (let i=0;i<171;i++) {
    const t = rnd(128,158), x = roadX(t)+(rnd()<0.5?-1:1)*rnd(2.42,7.36);
    if (t>139 && x>-7.36 && x<0.81) continue;
    const s = rnd(0.41,1.59)*(t>143 && t<154 ? 1.21:0.75);
    const group = rnd()<0.18 ? 2 : rnd()<0.5 ? 0:1;
    clusters[group].push([x,land.surface(x,-t)-0.03,-t,rnd(-1.36,1.36),s,s,s,rnd(0.62,1.15)]);
  }
  for (let k=0;k<3;k++) studio.scatter(poppy(640+k,k===2),clusters[k],'grass','Poppies on the approach',43,44,false);
}

function palisade(state) {
  const {nav,studio,water} = state;
  const rockery = new Carving(), vines = new Carving(), rnd = random(61173);
  gateward(state);
  for (const s of [-1,1]) {
    for (let i=0;i<22;i++) {
      const x=s*(7.88+i*2.09), z=rnd(-198.1,-194.12)-(x< -14&&x> -35?1.61:0), r=rnd(2.12,3.78);
      const top = rnd(6.7,9.94), tint = glaze(0x5f5a50,0x7e7055,rnd());
      rock(rockery,rnd,x,-8.71,z,r,top+9.12,r*1.2,tint,8,true,-0.77*s);
      nav.obstacle(x-s*0.46,z,r*1.081,top+9.32,-8.71);
      for (let k=0;k<4;k++) {
        const dx=x+rnd(-1.6,1.6), py=rnd(4.3,7.8);
        if (Math.abs(dx)<4.12) continue;
        const pz=z+rnd(0,1.51);
        rock(rockery,rnd,dx,py,pz,r*0.62,rnd(1.1,3.22),r*0.86,tint,7,true);
        nav.obstacle(dx,pz,Math.min(r*0.792,Math.abs(dx)-3.03),4.23,py-1.16);
      }
      if (i<7) trail(vines,x,7.43,z+2.33,rnd(0.81,3.03),rnd,0x6d8143,1.06);
    }
    const x = 10.52*s, z=-189.86;
    rock(rockery,rnd,x,-8.69,z-2.82,2.71,20.46,2.77,0x58604d,9,true);
    nav.obstacle(x,z-2.82,3.04,20.46,-8.69);
    water.fall(x,11.51,z-1.58,-9.19,1.45,s*-0.37,2.47);
    water.fall(x+s*1.25,8.07,z-1.29,-9.19,0.51,s*-0.43,2.16);
  }
  makeWest(state);
  strata(studio,rockery,'Cliffs beneath the raven',170,true);
  studio.mount(vines,'leaf','Rock garden of the raven',106,false);
}

async function sculptedGate({studio,onMesh}) {
  if (typeof document === 'undefined') return;
  const path = new URL('../assets/raven.glb',import.meta.url);
  const pigment = studio.material('raven',{kind:'raven',vertexColors:false,map:new THREE.Texture(),color:0xf8f0e3,side:THREE.DoubleSide,hatch:0.92});
  // The carved stone is textured and smooth. Give the driver the same
  // layout before the glTF arrives. Nothing here is drawn or uploaded.
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute([],3));
  shape.setAttribute('normal',new THREE.Float32BufferAttribute([],3));
  onMesh?.(new THREE.Mesh(shape,pigment));
  const gltf = await new GLTFLoader().loadAsync(path.href);
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(node=>{
    if (!node.isMesh) return;
    const source = node.material, map = source.map;
    if (!studio.group.parent) {
      node.geometry.dispose(); map?.dispose(); source.dispose();
      return;
    }
    if (map) map.anisotropy=4;
    pigment.map=map;
    const geo = node.geometry.applyMatrix4(node.matrixWorld)
      .scale(1.17,1.17,1.17).rotateY(-0.156).translate(-0.55,8.045,-196.81);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    studio.add(new THREE.Mesh(geo,pigment),'The black raven',149,true);
    source.dispose();
  });
}

export function makeRaven(state) {
  buildStair(state);
  inBloom(state);
  palisade(state);
  return sculptedGate(state);
}
