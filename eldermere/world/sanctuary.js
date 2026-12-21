import {stainedGlass} from '../ink/lancets.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Carving} from './carve.js';
import {PI, TAU, random, smooth} from './land.js';

const plinth = [0,12.285,-257.95];
const orb = [plinth[0],plinth[1]+2.5615,plinth[2]+0.3931];
const hues = [0x3f9983,0x4574de,0xffba42,0xfa2922,0x7e7bef];
const atlasU = (panel,u) => (panel+0.012+u*0.976)*0.2;
const atlasV = v => 0.003+v*0.994;

// Use the same circular branches as the paired masonry arcs, clipping the
// actual glass instead of stretching the artwork towards the pointed apex.
function aperture(u,w,h) {
  const r=w*0.5,b=w*0.94,a=(r*r+b*b)/(2*r),dx=a-r+Math.abs(u-0.5)*w;
  return h-b+Math.sqrt(Math.max(0,a*a-dx*dx));
}
function stainedLights(state,requests,lum) {
  const {studio}=state;
  const art = new Carving(), fragments = new Carving();
  for (const [x,y,z,angle,w,h,panel,value] of requests) {
    const c=Math.cos(angle),s=Math.sin(angle);
    art.surface(0xffffff,18,1,(u,v)=>{
      const height=v*aperture(u,w,h);
      return [x+c*w*(u-0.5),y+height,z-s*w*(u-0.5),value,atlasU(panel,u),atlasV(height/h)];
    });
  }
  // The inner rosette and its exterior share the same five glass colours.
  for (const side of [-1,1]) {
    const y=23.39,z=-236.2+1.084*side;
    for(let j=0;j<12;j++) {
      const a=j*TAU/12;
      const panel=[2,1,0,3,4,2,3,1,4,3,0,1][j];
      art.surface(0xffffff,5,16,(u,v)=>{
        const b=Math.sin(v*PI)**0.74*(0.3+0.7*(1-v));
        const rad=3.37*(0.248+v*0.57);
        const q=a+(u-0.5)*b*0.596;
        return [rad*Math.sin(q),y+rad*Math.cos(q),z,1.19,atlasU(panel,u),atlasV(0.16+v*0.55)];
      });
    }
  }
  for(let j=1;j<=4;j++) {
    const z=-238.87-5.43*(j-1),panel=[2,3,1,3][j-1];
    fragments.surface(0xffffff,16,23,(u,v)=>{
      const height=aperture(u,2,8.24)*v;
      const sx=6.12-(5.25+height)*0.83,sz=z+(5.25+height)*0.301;
      const fade=smooth(0,0.085,u)*smooth(1,0.936,u)*smooth(0,0.074,v)*smooth(1,0.953,v);
      return [sx,10.472,sz-2.12*(u-0.5),fade*0.77,atlasU(panel,u),atlasV(height/8.24)];
    });
  }
  for(let k=-2;k<=2;k++) {
    fragments.surface(0xffffff,10,19,(u,v)=>{
      const height = aperture(u,1.56,11.86-Math.abs(k)*1.67)*v;
      const x=(k*1.81+(u-0.5)*1.54)*(1+0.23*v);
      const fade=smooth(0,0.06,u)*smooth(1,0.92,u)*smooth(0,0.29,v)*smooth(1,0.91,v);
      return [x,10.476,-257.4+height*0.72,fade,atlasU(k+2,u),atlasV(height/11.86)];
    });
  }
  const light = studio.material('Five saints',new THREE.MeshBasicMaterial({
    color:0xffffff,vertexColors:true,side:THREE.DoubleSide,fog:false
  }));
  const floor = studio.material('Five saints · reflected',new THREE.MeshBasicMaterial({
    color:0xffffff,vertexColors:true,side:THREE.DoubleSide,fog:false,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.47
  }));
  floor.forceSinglePass=true;
  const panes=studio.mount(art,light,'Stained glass · the crown, the rose and the moon',106,false);
  const pool=studio.mount(fragments,floor,'Coloured light on the flags',57,false);
  panes.visible=pool.visible=false;
  panes.userData.noShadow=pool.userData.noShadow=true;
  if(typeof document==='undefined') return;
  studio.flows.push(()=>{
    if (!light.map) { panes.visible=pool.visible=false; return; }
    light.color.setScalar(0.94+0.58*lum.after+0.84*lum.pulse-0.44*lum.eclipse);
    floor.opacity=0.41+0.33*lum.after+0.31*lum.pulse;
  });
  return stainedGlass('abbey').ready.then(map=>{
    if(!studio.group.parent) {map.dispose();return;}
    light.map=map;
    floor.map=map;
    light.needsUpdate=floor.needsUpdate=true;
  });
}

async function pilgrim({studio},lum) {
  if (typeof document==='undefined') return;
  const url=new URL('../assets/vesper.glb',import.meta.url);
  const {scene}=await new GLTFLoader().loadAsync(url.href);
  scene.updateMatrixWorld(true);
  scene.traverse(node=>{
    if(!node.isMesh) return;
    const source=node.material, map=source.map;
    if(!studio.group.parent) {
      node.geometry.dispose();map?.dispose();source.dispose();return;
    }
    if(map) map.anisotropy=4;
    const material=studio.material('The pilgrim',{kind:'gold',map,vertexColors:false,
      side:THREE.DoubleSide,emissive:0xffe5bc,emissiveMap:map,emissiveIntensity:0.32,hatch:0.83});
    const g=node.geometry.applyMatrix4(node.matrixWorld).translate(...plinth);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    studio.add(new THREE.Mesh(g,material),'The pilgrim of Vesper',87,true);
    studio.flows.push(()=>{
      material.emissiveIntensity=0.19+0.41*lum.pulse+0.14*lum.after;
    });
    source.dispose();
  });
}

// Three intersecting sheets integrate across a beam. Their weight is the
// square of the face-on fraction to give smooth intensity around the axis.
function godRays({studio},lum) {
  const shafts=new Carving(), rnd=random(86127);
  function beam(start,end,w,spread,tint,power) {
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end);
    const axis=b.clone().sub(a).normalize();
    const across=axis.clone().cross(new THREE.Vector3(0,1,0)).normalize();
    for(let k=0;k<3;k++) {
      const dir=across.clone().applyAxisAngle(axis,k*PI/3);
      shafts.surface(tint,1,1,(u,v)=>{
        const p=a.clone().lerp(b,v).addScaledVector(dir,(u*2-1)*(w+spread*v));
        return [p.x,p.y,p.z,power,u,v];
      });
    }
  }
  for(let j=0;j<4;j++) {
    const z=-238.87-5.43*j,panel=[2,3,1,3][j];
    for(let k=0;k<9;k++) {
      const h=rnd(6.12,12.2),a=rnd(-0.76,0.76),color=hues[panel];
      const end=[6.12-0.83*h,10.32,z+0.301*h+a];
      beam([6.12,10.4+h,z+a],end,k===0?0.97:rnd(0.054,0.31),k===0?0.86:0.23,color,k===0?0.125:rnd(0.041,0.114));
    }
  }
  for(let k=-2;k<=2;k++) {
    const x=k*1.94;
    for (let i=0;i<4;i++) {
      const h=rnd(7.2,13.2)-0.61*Math.abs(k),a=rnd(-0.41,0.41);
      beam([x+a,10.4+h,-260.73],[(x+a)*1.23,10.37,-259.38+h*0.73],
        i===0?0.79:rnd(0.069,0.19),i===0?0.47:0.23,hues[k+2],i===0?0.106:0.062);
    }
  }
  const ray=studio.material('Painted air',new THREE.ShaderMaterial({
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
    vertexColors:true,uniforms:{strength:{value:1},clock:{value:0}},
    vertexShader:`
      varying vec2 coords;
      varying vec3 hue;
      varying vec3 view;
      varying vec3 n;
      void main(){
        coords=uv; hue=color;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        view=-pos.xyz; n=normalMatrix*normal;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec2 coords;
      varying vec3 hue;
      varying vec3 view;
      varying vec3 n;
      uniform float strength;
      uniform float clock;
      void main(){
        float head=dot(normalize(view),normalize(n));
        float density=pow(1.-abs(coords.x*2.-1.),1.8);
        float l=coords.y;
        density*=smoothstep(.0,.065,l)*(1.-.64*l)*(1.-smoothstep(.95,1.,l));
        float grain=.91+.09*sin(coords.x*54.+sin(clock*.4)+l*2.1);
        float weight=grain*density*(head*head+.039)*strength;
        gl_FragColor=vec4(hue,weight);
      }`
  }));
  ray.forceSinglePass=true;
  const mesh=studio.mount(shafts,ray,'Sun through the clerestory',58,false);
  mesh.userData.noShadow=true;
  studio.flows.push((_,t)=>{
    ray.uniforms.strength.value=0.89+0.72*lum.pulse+0.37*lum.after-0.51*lum.eclipse;
    ray.uniforms.clock.value=t;
  });
}

function sunstone({studio},lum) {
  const col=studio.material('The amber sphere',new THREE.MeshBasicMaterial({
    color:0xf7b747,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  }));
  // The carved surface extends 213.83 mm at the crown. Leave the fingers
  // clear below the equator, where the sculpted sphere is a little slimmer.
  const shape=new THREE.SphereGeometry(0.21472,72,42);
  const p=shape.getAttribute('position');
  for(let i=0;i<p.count;i++) {
    const f=1-0.0118*smooth(0,-0.08,p.getY(i));
    p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f);
  }
  shape.translate(...orb);
  shape.computeBoundingBox();shape.computeBoundingSphere();
  const stone=studio.add(new THREE.Mesh(shape,col),'The first sun',66,false);
  stone.userData.noShadow=true;
  const rnd=random(153),data=[...orb,0];
  for (let i=1;i<=174;i++) {
    const r=rnd(0.23,1.87),phase=rnd(0,TAU);
    data.push(orb[0]+r*Math.sin(phase),orb[1]+rnd(-2.34,3.28),orb[2]+r*Math.cos(phase),i);
  }
  for (let i=175;i<=513;i++) {
    data.push(rnd(-4.1,5.39),rnd(10.7,19.1),rnd(-256,-238),i);
  }
  const g=new THREE.BufferGeometry(),buf=new THREE.InterleavedBuffer(new Float32Array(data),4);
  g.setAttribute('position',new THREE.InterleavedBufferAttribute(buf,3,0));
  g.setAttribute('phase',new THREE.InterleavedBufferAttribute(buf,1,3));
  g.computeBoundingBox();g.computeBoundingSphere();
  const motes=studio.material('Vespers',new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
    uniforms:{clock:{value:0},power:{value:0},rise:{value:0}},
    vertexShader:`
      attribute float phase;
      varying float light;
      varying float halo;
      uniform float clock;
      uniform float power;
      uniform float rise;
      void main(){
        vec3 p=position;
        halo=1.-step(.5,phase);
        float angle=.63*clock+phase*1.864;
        if(halo<.5){
          p.xz+=.22*vec2(sin(angle),cos(angle*1.87));
          p.y+=.37*sin(clock*.5+phase*.49);
          if(phase<175.) p.y+=rise*(.53+.37*sin(angle));
        }
        vec4 q=modelViewMatrix*vec4(p,1.);
        float s=1./max(.14,-q.z);
        float spark=pow(.5+.5*cos(angle*2.83),4.);
        light=(.03+.63*spark)*(.52+power)*smoothstep(0.,.082,s);
        light*=phase<175.?1.:.46;
        if(halo>.5) light=.67+power;
        gl_Position=projectionMatrix*q;
        gl_PointSize=halo>.5?min(500.,(1002.+power*782.)*s):clamp((24.+spark*29.)*s,1.3,7.6);
      }`,
    fragmentShader:`
      varying float light;
      varying float halo;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float r=length(q);
        float d=max(0.,1.-r);
        float spark=max(0.,1.-abs(q.x*q.y)*39.);
        float v=halo>.5?d*d*d*(.44+.49*d):d*(.48+.81*spark);
        gl_FragColor=vec4(vec3(1.,.585,.181),light*v);
      }`
  }));
  const points=studio.add(new THREE.Points(g,motes),'Suspended incense',52,false);
  points.userData.noShadow=true;
  studio.flows.push((_,t)=>{
    const power=lum.pulse+0.22*lum.after+0.023*Math.sin(t*2.11);
    col.opacity=0.26+power*0.55;
    motes.uniforms.clock.value=t;
    motes.uniforms.power.value=power;
    motes.uniforms.rise.value=lum.after+1.4*lum.pulse;
  });
}

export function makeSanctuary(state,windows) {
  const light={pulse:0,after:0,eclipse:0};
  function evocation(vision) {
    const {age}=vision;
    const flicker=smooth(0.34,0.61,age)*smooth(1.1,0.64,age);
    const flare=smooth(11.43,11.83,age)*smooth(14.81,12.04,age);
    light.pulse=flicker*0.52+flare;
    light.after=vision.after;
    light.eclipse=vision.eclipse;
  }
  godRays(state,light);
  sunstone(state,light);
  const ready=Promise.all([stainedLights(state,windows,light),pilgrim(state,light)]);
  return {evocation,ready};
}
