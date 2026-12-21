import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Carving,glaze} from './carve.js';
import {blade} from './grove.js';
import {TAU,random} from './land.js';

const cx=9.15,cy=8.022,cz=-220.22;

function seat(studio) {
  const r=random(479986);
  const stone=new Carving(),leaf=new Carving();
  // Small plinth of mortised green stone. Its lower western corner has
  // split beneath the weight, leaving the bright line of the facing stone.
  const edge=[[-.92,.527],[-.827,.608],[-.581,.631],[-.283,.596],
    [-.187,.498],[-.121,.607],[.508,.64],[.579,.612],[.672,.613],[.861,.551],
    [.922,.358],[.921,-.486],[.739,-.631],[-.764,-.629],[-.922,-.421]];
  const layer=(h,k,flicker,lum)=>edge.map(([x,z])=>[cx+x*k,cy+h+r(-1,1)*flicker,cz+k*z,r(.751,1.087)*lum]);
  for(const [y0,y1,s,k,a,c] of [[-.162,.046,1,1,.613,0x584534],
    [.039,.062,1,.945,.963,0x8d7c52],[.057,.131,.939,.939,.62,0x373528],
    [.123,.162,.991,1.004,.883,0x57633f],[.153,.171,.996,.962,.737,0x504f37]]){
    stone.wall(layer(y0,s,.003,a),layer(y1,k,.004,a*1.129),c);
  }
  // Occlusion under the knee, folded leg and rear heel.
  for(const [x,z,w,d]of [[-.053,.325,.351,.181],[-.613,-.244,.219,.176],[.374,-.163,.287,.141]]){
    stone.surface(0x211e19,17,3,(u,v)=>{
      const a=u*TAU,b=v*(1+.17*Math.cos(a*7));
      return [cx+x+w*b*Math.cos(a),cy+.1795-.0091*v*v,cz+z+d*b*Math.sin(a),.553+v*.39,
        u,v,glaze(0x151516,0x544635,v)];
    });
  }
  for(let i=0;i<47;i++){
    const mul=i%2?1:-1;
    const x=mul*r(.493,.836),z=r(.402,.549);
    const p=[cx+x,cy+.167,cz+z];
    if(x<0&&z<.46)continue;
    for(let j=0;j<7;j++){
      const a=2.37*j+r(-.36,.36);
      blade(leaf,p,a,r(.026,.098),r(.016,.073),r(.004,.019),
        glaze(0x514020,0x92864b,r(.117,.976)),r(.617,1.03),.223);
    }
    if(i%4)stone.box(...p,r(.054,.128),r(.026,.07),r(.054,.121),
      i%2?0x6c5540:0x526137,.911,.017,r(0,TAU));
  }
  studio.mount(stone,'stonework','Footing of the Listener',46,true);
  studio.mount(leaf,'leaf','Saxifrage in the stone',32,false);
}

export async function makeListener({studio}) {
  seat(studio);
  if(typeof document==='undefined')return;
  const uri=new URL('../assets/listener.glb',import.meta.url);
  const result=await new GLTFLoader().loadAsync(uri.href);
  const source=result.scene.children[0];
  const geometry=source.geometry;
  source.material.dispose();
  if(!studio.group.parent){geometry.dispose();return;}
  // Pitch of the carved figure is part of the model. A small yaw turns
  // the long profile into the light from the opening on the left.
  geometry.scale(1.056,1.051,.89).rotateY(-.451).translate(cx+.043,cy+.003,cz+.014);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const pigment=studio.material('cityGargoyle',{vertexColors:true,hatch:1.083,side:THREE.DoubleSide});
  studio.add(new THREE.Mesh(geometry,pigment),'The Listener at the stair',48,true);
}
