import * as THREE from 'three';
import {Carving} from './carve.js';
import {PI,TAU,hash} from './land.js';
import {finial} from './masonry.js';

const brass=0xbb8747,wrought=0x614a37;
function bracket() {
  const arm=new Carving();
  arm.box(0,-0.15,0.04,0.12,0.94,0.136,wrought,1,0.031);
  arm.box(0,0.05,0.55,0.086,0.111,1.14,wrought,1,0.018);
  finial(arm,0,0.089,1.011,0.228,brass);
  for (const t of [-0.56,0.14]) arm.rod([0,t,0],[0,t,0.14],0.053,brass,6);
  const coil=[];
  for(let i=0;i<=22;i++){
    const u=i/22,q=TAU*1.16*u;
    const r=0.257*(1-u*0.85);
    coil.push([0,-0.281+r*Math.cos(q),0.294+r*Math.sin(q),0.027]);
  }
  arm.tube(coil,brass,5);
  arm.tube([[0,-0.47,0.077,0.028],[0,-0.43,0.4,0.016],[0,-0.317,0.584,0.023],
    [0,-0.106,0.724,0.023],[0,0.021,0.83,0.031]],wrought,5);
  return arm;
}
function lantern() {
  const metal=new Carving(),light=new Carving();
  metal.rod([0,0,0],[0,-0.362,0],0.018,brass,5);
  for(let i=0;i<3;i++) {
    const chain=[];
    for(let j=0;j<=8;j++) {
      const a=TAU*j/8,w=0.047*Math.sin(a);
      chain.push([i%2?w:0,-0.072-i*0.101+0.081*Math.cos(a),i%2?0:w,0.013]);
    }
    metal.tube(chain,brass,4);
  }
  metal.turn(0,0,[[-0.602,0.294],[-0.546,0.275],[-0.408,0.132],[-0.397,0.091],[-0.327,0.074],[-0.294,0.021]],brass,8);
  metal.turn(0,0,[[-1.389,0.014],[-1.263,0.066],[-1.19,0.092],[-1.081,0.216],[-1.036,0.222]],brass,8);
  for(let i=0;i<8;i++) {
    const a=TAU*i/8,dx=Math.sin(a),dz=Math.cos(a);
    metal.rod([dx*0.206,-1.069,dz*0.206],[dx*0.254,-0.598,dz*0.254],0.022,wrought,4);
    const b=a+PI/4;
    const p=(a,r,h)=>[Math.sin(a)*r,h,Math.cos(a)*r];
    metal.rod(p(a,0.21,-1.021),p(b,0.242,-0.612),0.008,brass,3);
    metal.rod(p(b,0.21,-1.021),p(a,0.242,-0.612),0.008,brass,3);
  }
  light.turn(0,0,[[-1.065,0.199,0.86],[-0.88,0.204,1.35],[-0.592,0.243,1.09]],0xffc961,8);
  return {metal,light};
}

// All lamps share a pair of instanced meshes. A local falloff on the wall
// and paving gives each a warm pool without a separate dynamic light pass.
export function makeLamps({studio,land},anchors) {
  const arms=new Carving(),splash=new Carving(),fixtures=[],arm=bracket();
  for(const [x,y,z,a,scale=1] of anchors) {
    const dx=Math.sin(a),dz=Math.cos(a);
    const px=x+dx*scale,pz=z+dz*scale;
    arms.append(arm,x,y,z,a,scale);
    fixtures.push({x:px,y,z:pz,a,scale,phase:hash(x*491|0,z*411|0)*TAU});
    const surface=(u,v,w,d)=> {
      const q=scale*w*(2*u-1);
      return [x+dz*q+dx*d,y+scale*((2*v-1)*w-0.796),z-dx*q+dz*d];
    };
    splash.surface(0xff7922,1,1,(u,v)=>[...surface(u,v,2.23,0.038),0.131,u,v]);
    const width=2.13*scale;
    splash.surface(0xfa8626,12,12,(u,v)=>{
      const xx=px+width*(2*u-1),zz=pz+width*(2*v-1);
      return [xx,land.surface(xx,zz)+0.033,zz,0.104,u,v];
    });
  }
  const {metal,light}=lantern();
  const frame = new THREE.InstancedMesh(metal.geometry(),studio.material('gold'),fixtures.length);
  const glass = new THREE.InstancedMesh(light.geometry(),studio.material('lantern'),fixtures.length);
  const m = new THREE.Object3D(),tint=new THREE.Color();
  const glints=new THREE.BufferGeometry();
  const locations=new THREE.BufferAttribute(new Float32Array(fixtures.length*3),3);
  const energy=new THREE.BufferAttribute(new Float32Array(fixtures.length),1);
  glints.setAttribute('position',locations); glints.setAttribute('energy',energy);
  function sway(t) {
    for(let i=0;i<fixtures.length;i++) {
      const {x,y,z,a,scale,phase}=fixtures[i];
      const swing=0.078*Math.sin(t*1.94+phase)+0.015*Math.sin(t*4.42+phase);
      m.rotation.set(0.035*Math.cos(t*2.35+phase),a,swing,'YXZ');
      m.scale.setScalar(scale);
      m.position.set(x,y,z);
      m.updateMatrix();
      frame.setMatrixAt(i,m.matrix);
      glass.setMatrixAt(i,m.matrix);
      const flicker=0.91+0.123*Math.cos(8.17*t+phase)+0.102*Math.sin(t*5+4.7*phase);
      glass.setColorAt(i,tint.setScalar(flicker));
      const e=m.matrix.elements;
      locations.setXYZ(i,x-0.813*e[4],y-0.813*e[5],z-0.813*e[6]);
      energy.setX(i,flicker*scale);
    }
    frame.instanceMatrix.needsUpdate=glass.instanceMatrix.needsUpdate=true;
    glass.instanceColor.needsUpdate=true;
    locations.needsUpdate=energy.needsUpdate=true;
  }
  sway(0);
  for(const mesh of [frame,glass,glints]) {
    mesh.computeBoundingBox();mesh.computeBoundingSphere();
    mesh.boundingBox.expandByScalar(0.31);mesh.boundingSphere.radius+=0.31;
  }
  const halo=studio.material('Lantern haze',new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute float energy;
      varying float power;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.z+=.269;
        float nearView=1./max(.11,-p.z);
        power=energy*(1.-smoothstep(.91,3.17,nearView));
        gl_PointSize=clamp(1250.*nearView*energy,2.,382.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying float power;
      void main(){
        float d=max(0.,1.-length(2.*gl_PointCoord-1.));
        gl_FragColor=vec4(1.,.377,.066,power*(.31*d*d*d+.075*d));
      }`
  }));
  const spill=studio.material('Lantern light',new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexColors:true,uniforms:{clock:{value:0}},
    vertexShader:`
      varying vec2 q;
      varying vec3 dye;
      void main(){
        q=uv*2.-1.; dye=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 q;
      varying vec3 dye;
      uniform float clock;
      void main(){
        vec2 v=q+.031*vec2(sin(clock*1.94),cos(clock*2.35));
        float w=max(.0,1.-length(v));
        gl_FragColor=vec4(dye,w*w*(.87+.153*sin(clock*8.17)+.074*cos(clock*4.12)));
      }`
  }));
  spill.forceSinglePass=true;
  studio.mount(arms,'gold','Iron lantern brackets',60,false);
  studio.add(frame,'The lamplighters’ cages',60,false);
  studio.add(glass,'Mica and fire',60,false);
  studio.add(new THREE.Points(glints,halo),'Amber halos',56,false).userData.noShadow=true;
  studio.mount(splash,spill,'Light beneath the eaves',43,false).userData.noShadow=true;
  studio.flows.push((_,t)=>{
    if(!frame.visible)return;
    sway(t);
    spill.uniforms.clock.value=t;
  });
}
