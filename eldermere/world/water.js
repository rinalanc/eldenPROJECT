import * as THREE from 'three';
import {cataracts} from './cataract.js';
import {Carving, glaze} from './carve.js';
import {worldTexture} from './valley.js';
import {TAU, burnLevel, noise, random, smooth, springAt} from './land.js';

// Send the three latest displacements to the water plate. Cutting the
// marks into the surface keeps them on the sloping bed at every bend.
function shallows(state,water) {
  const contact=new THREE.Vector4(0,0,0,0);
  const wakes=Array.from({length:3},()=>new THREE.Vector4(0,0,2,0));
  const plate=water.onBeforeCompile;
  water.onBeforeCompile=(shader,renderer)=>{
    plate.call(water,shader,renderer);
    shader.uniforms.inkFord={value:contact};
    shader.uniforms.inkWake={value:wakes};
    shader.fragmentShader='#define ELDERMERE_FORD\nuniform vec4 inkFord, inkWake[3];\n'+shader.fragmentShader;
  };
  water.customProgramCacheKey=()=>'eldermere-shallows';
  let distance=0,index=0,echo=0;
  state.studio.flows.push(dt=>{
    const p=state.south?.player;
    if(!p)return;
    const t=-p.z;
    if(!contact.w&&(t<146||t>168))return;
    let depth=0;
    if(t>146.45&&t<161.11&&p.x>18&&p.x<32) {
      const [centre,width,level]=springAt(t);
      if(Math.abs(p.x-centre)<width*.891)depth=level-p.y;
    } else if(t>152.47&&t<167.11&&p.x> -28.23&&p.x< -15.61)depth=burnLevel-p.y;
    const wet=smooth(.007,.164,depth);
    if(!wet&&!contact.w)return;
    const moved=Math.hypot(p.x-contact.x,p.z-contact.y);
    if(!dt&&!moved)return;
    if(moved>1.5||!dt){
      for(const q of wakes)q.w=0;
      distance=echo=0;
    } else {
      for(const q of wakes)q.z+=dt;
      echo=Math.max(0,echo-dt);
      // Measure travel along the wet bed. Turning on the spot or
      // arriving by a change of scene should never throw a wake.
      distance=wet&&contact.z?distance+moved:0;
      if(distance>.369) {
        const strength=wet*(.72+Math.min(.49,.128*moved/dt));
        wakes[index].set(p.x,p.z,0,strength);
        index=(index+1)%3;
        distance%=.369;
        echo=1.18;
      }
    }
    contact.set(p.x,p.z,wet,wet||echo?1:0);
  });
}

export function makeWater(state) {
  const {studio,camera}=state;
  const rnd = random(42819);
  const sheen = worldTexture('ripples');
  const stream = worldTexture('cascade');
  const water = studio.material('water',{kind:'water', side:THREE.DoubleSide, map:sheen, hatch:0.74});
  shallows(state,water);
  const falls = studio.material('falls',{kind:'water', side:THREE.DoubleSide, map:stream, hatch:0.72});
  const foam = studio.material('foam',{kind:'water', side:THREE.DoubleSide,hatch:0.47,emissive:0x709475,emissiveIntensity:0.035});
  falls.defines.ELDERMERE_CASCADE=1;
  studio.flows.push((dt,t)=>{
    sheen.offset.set(0.024*Math.sin(0.34*t),-t*0.026);
    stream.offset.y = t*0.79;
  });
  function wakes(x,y,z,r,range=75,yaw=0) {
    const group = new Carving(), phase = rnd()*TAU;
    const bronze=Math.abs(x-44)<1&&Math.abs(z+132)<1;
    // These small waves are cut directly into the surface. The two
    // contact lines need to disappear separately as the hand withdraws.
    if (bronze || (x>56 && x<58 && z>-130 && z<-128)) return;
    // A wide curtain hits the river in several places. Distribute small
    // arcs along its foot, with their origins following the spillway.
    const spread=y<-8?Math.max(0,r-.992):0;
    const size=r-spread*.941;
    for (let i=0;i<29;i++) {
      const radius = rnd(0.22,1.23)*size, phi = rnd()*TAU, arc = rnd(0.28,1.96);
      const width = rnd(.009,.022)*Math.min(1.417,size);
      const origin=.695*spread*Math.sin(i*2.397+phase);
      const px=x+origin*Math.cos(yaw),pz=z-origin*Math.sin(yaw);
      group.surface(i%5 ? 0x97b390 : 0xd5c691, 18, 1, (u,v)=>{
        const a = phi+u*arc;
        const w = radius+Math.sin(Math.PI*u)*v*width+Math.sin(a*8+phase)*0.023*size;
        return [px+w*Math.sin(a),y+0.013+i*0.00049,pz+w*Math.cos(a),
          .281+(.351+.237*Math.sin(a*21.52+i))*Math.sin(Math.PI*u)];
      });
    }
    const mesh = studio.mount(group,foam,'Glints on the water',range,false);
    studio.flows.push((dt,t)=>{
      if (!mesh.visible) return;
      const scale = 1+0.049*Math.sin(t*2.31+phase);
      mesh.scale.set(scale,1,scale);
      mesh.position.set(x*(1-scale),0,z*(1-scale));
      mesh.updateMatrix();
    });
  }
  function plane(x,y,z,w,d,tint,name,range=118,east=false) {
    const river = new Carving();
    river.surface(tint,Math.ceil(w/1.2),Math.ceil(d/1.2),(u,v)=>{
      const px = x+(u-0.5)*w, pz = z+(0.5-v)*d;
      const tone = noise(px*0.11,pz*0.24,119);
      const n = noise(px*0.75,pz*0.61,442);
      return [px,y+0.018*(n-0.51),pz,0.49+tone*0.84,(east?pz:px)/6,(east?px:-pz)/5.3,glaze(tint,0x78917a,n*0.49)];
    });
    studio.mount(river,water,name,range,false);
  }
  const fall=cataracts(studio,camera,falls,foam,wakes);
  plane(0,-8.81,-86,246,19,0x214b40,'The lower gorge');
  plane(0,-9.21,-176.88,37,36,0x26463b,'The moat of the bird');
  return {fall,plane,wakes};
}
