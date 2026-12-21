import * as THREE from 'three';
import {earthenPass} from './south/soil.js';
import {plates,raster} from './data.js';
import {lane} from './stream.js';
import {mountainInk} from './porphyry.js';
import {ridgeWood} from './upper-spruce.js';
import {Carving, glaze} from './carve.js';
import {noise, hash, pathMargin, roadX, smooth, random, lakeRadius, caveX, hartDistance, hartRadius, hartNotch, hermitPass, TAU, mix} from './land.js';

// Repeatable pigment wash. Fine directional grain stays fixed on the ground
// and has its own mip chain, independent of the renderer's pressure marks.
export function worldTexture(key) {
  const {name,size,pixel}=plates[key];
  const tex = new THREE.DataTexture(raster(size,pixel), size, size, THREE.RGBAFormat);
  tex.name = name;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
function pigment(x, t, h, nx, nz) {
  const fleck = noise(x * 0.7, t * 0.7, 91);
  const wet = noise(x * 0.152, t * 0.152, 961);
  const streak = noise(x * 2.11, t * 0.42);
  let margin = Math.min(pathMargin(x,t),lane(x,t)-1.49);
  if(Math.abs(x)<6.49) {
    const grove=smooth(31,7,t),crossing=smooth(61,71,t)*smooth(84,73,t);
    const rill=.738+.178*Math.sin(t*.713+1.211)+.199*wet;
    margin+=grove*(rill+.544*smooth(1,-2.34,t))+crossing*(1.669+.461*wet);
  }
  const density = smooth(0.99, -0.77, margin + fleck * 1.01 - 0.51);
  const close = Math.abs(x - roadX(t));
  const shadow = smooth(9, 3, close) * (1 - smooth(65, 104, t));
  let grass = glaze(0x39513c, 0xa1a04c, wet * 0.66 + fleck * 0.34);
  const path = glaze(0x89644f, 0xebaa71, fleck*0.46 + streak*0.54);
  let color = glaze(grass, path, density * 0.92);
  color = glaze(color, 0x73655b, smooth(0.47, 1.33, Math.hypot(nx, nz)));
  let lum = 0.57 + 0.32 * wet + 0.32 * streak + 0.17 * density;
  if (t < 106) lum *= 0.52 + shadow * 0.33 + fleck * 0.17;
  if(t<70)color=glaze(color,0x436146,.671*smooth(10,29,t)*smooth(52,31,t));
  if (t > 192 && t < 270 && Math.abs(x) < 57) {
    color = glaze(0x535752, 0xc39170, 0.48 * wet + 0.34 * streak);
  }
  if (t > 147 && t < 184 && Math.abs(x - caveX(t)) < 10) {
    color = glaze(0x344542, 0x748163, wet);
    lum *= 0.31 + density * 0.45;
  }
  if (x > 37 && x < 68 && t > 119 && t < 145) {
    const shore = smooth(1.27, 0.94, lakeRadius(x, t));
    color = glaze(color, 0x344639, shore);
  }
  if(x>10 && x<39.6 && t>122 && t<155) {
    color=glaze(color,0xbd966d,smooth(1.82,0.58,hartDistance(x,t))*0.72);
    color=glaze(color,0x29443a,smooth(1.17,0.97,hartRadius(x,t)));
  }
  if(x>13&&x<34&&t>147&&t<167){
    const clearing=smooth(147,151,t)*smooth(167,162,t)*smooth(13,20,x)*smooth(34,31,x);
    const trail=156.02-2.13*Math.cos(.517*x)+.113*(x-24);
    const trailMix=smooth(.987,.231,Math.abs(t-trail+.374*(fleck-.51)));
    const grass=glaze(0x455a32,0xb5ac50,wet*.76+fleck*.24);
    color=glaze(color,glaze(grass,0xde7447,trailMix),clearing);
    lum+=clearing*.253;
  }
  if(x>34&&x<51&&t>142&&t<164&&h>11){
    const crag=smooth(34,41,x)*smooth(51,48,x)*smooth(142,151,t)*smooth(164,155,t);
    const mask=crag*smooth(11,19,h);
    color=glaze(color,glaze(0x272923,0x46523a,wet*.61+streak*.39),mask);
    lum*=1.-mask*(.49+.32*streak);
  }
  return earthenPass(x,-t,color,lum * (1 - smooth(12,32,h) * .38));
}

export function makeTerrain({studio, land}) {
  const {xs, ts, ys} = land, stride = xs.length;
  const ground = studio.material('ground', {map:worldTexture('ground'), hatch:0.94});
  for (let start=0; start < ts.length-1; start+=38) {
    const j=Math.max(start,ts.indexOf(-16));
    for (let i = 0; i < xs.length - 1; i += 42) {
      const cols = Math.min(xs.length - 1 - i, 42), rows = Math.min(ts.length - 1 - j, start+38-j);
      const tile = new Carving(), normals = [];
      for (let b = j; b <= j + rows; b++) {
        const t = ts[b];
        for (let a = i; a <= i + cols; a++) {
          const x = xs[a], h = ys[b*stride+a];
          const l = Math.max(0, a-1), r = Math.min(xs.length-1, a+1);
          const top = Math.min(ts.length-1, b+1), base = Math.max(0, b-1);
          const nx = (ys[b*stride+l] - ys[b*stride+r]) / (xs[r] - xs[l]);
          const nz = (ys[top*stride+a] - ys[base*stride+a]) / (ts[top] - ts[base]);
          const len = Math.hypot(nx, 1, nz);
          const [color, value] = pigment(x, t, h, nx, nz);
          tile.vertex(x, h, -t, color, value, x*0.31, t*0.31);
          normals.push(nx / len, 1 / len, nz / len);
        }
      }
      tile.skin(0, cols, rows);
      const mesh = studio.mount(tile, ground, 'Heather and red earth', 190, false);
      mesh.geometry.attributes.normal.array.set(normals);
    }
  }
}

export function makePeaks(state) {
  const {studio}=state;
  ridgeWood(state);
  const rnd = random(8445);
  for (let row = 0; row < 3; row++) {
    const ridge = new Carving();
    const count = 180 + row * 60;
    const radius = 178 + 75 * row;
    const frost = [0x414d48, 0x52625d, 0x687e72][row];
    const color = [0x232f2a, 0x243c34, 0x334f43][row];
    const peaks = [];
    for (let j = 0; j < 29; j++) peaks.push([rnd(0, count), rnd(12, 67), rnd(1.6, 6)]);
    for (let i = 0; i < count; i++) {
      const theta = TAU * i / count;
      let y = 0;
      for (const [k, h, w] of peaks) {
        const d = Math.min(Math.abs(i-k), count - Math.abs(i-k));
        y = Math.max(y, h * Math.max(0, 1 - d / w));
      }
      const valley = 0.27 + 0.73 * smooth(0, 0.38, Math.abs(Math.sin(theta - 0.05)));
      const vx=Math.sin(theta)*radius,vt=135+Math.cos(theta)*radius*1.29;
      const glen=Math.max(hartNotch(vx,vt),hermitPass(vx,vt));
      const east=smooth(68,93,vx)*smooth(243,266,vt);
      const height = (27 + 14*row + y + rnd(0, 16)) * valley*(1-0.929*glen)*(1-.294*east);
      const reach = radius + rnd(-10, 14);
      const offset = rnd(-9, 9), value = rnd(0.53, 1.04);
      for (let r = 0; r <= 5; r++) {
        const u = r / 5, angle = theta + (1-u) * offset / radius;
        const d = reach - (1-u) * (46 + rnd(-9, 9));
        ridge.vertex(Math.sin(angle)*d, mix(-12, height, u) + rnd(-5, 2), -135 - Math.cos(angle)*d*1.29, glaze(color, frost, u), value);
      }
    }
    // A torn skyline and lines of exposed bedding break the long ridges.
    // Each vertical seam continues down its own face, dividing it from
    // the next with one light and one dark flank.
    const spine=new Carving(),N=count*(row===0?9:6);
    spine.surface(color,N,5,(u,v,k,r)=>{
      const step=u*count,i=Math.floor(step)%count,j=(i+1)%count,f=step-Math.floor(step);
      const idx=(i*6+r)*3,next=(j*6+r)*3;
      const at=(attr,axis)=>mix(attr[idx+axis],attr[next+axis],f);
      const x=at(ridge.p,0),y=at(ridge.p,1),z=at(ridge.p,2);
      const q=k%N,pleat=hash(q,row,71),flake=hash(q,r,1717);
      const ex=Math.sin(TAU*u),ez=Math.cos(TAU*u);
      // Sample the bedding on a circle. Each fold follows the fall of
      // the cliff and closes across the seam of the east and west sky.
      const shoulder=noise(17*ex+.3*v,17*ez+.78*v,961+row)-.5;
      const ridgelet=noise(37*ex+.49*v,37*ez-.47*v,869+row)-.5;
      const blade=noise(159*ex+.29*v,159*ez-.44*v,721+row)-.5;
      const stratum=0.56+0.43*pleat+0.14*flake+.27*blade+.51*ridgelet;
      const c={r:at(ridge.c,0),g:at(ridge.c,1),b:at(ridge.c,2)};
      const h=Math.min(1,Math.max(0,y)*0.081);
      const north=smooth(257,321,-z);
      const broken=((pleat-.37)*2.72+flake-.4)*(1-.843*north);
      const reach=broken+(10.4*shoulder+6.27*ridgelet+3.83*blade)*(.73+v*(1-v))*(1-.611*north);
      // The upper edges of one bed have weathered more than the other.
      // Shear the top of each fold along the contour, leaving its foot
      // in place, and vary the cut without opening the closing seam.
      const high=smooth(29,86,y)*smooth(.37,1,v);
      const lean=high*(5.451*shoulder+4.871*ridgelet+1.528*blade)*(1-.61*north);
      const lift=(6.97*shoulder+5.1*ridgelet+4.63*blade)*(1+.599*high);
      const fz=(pleat-0.52)*2.51+1.64*(flake-0.5)+lift;
      // Round the high back of the northern pass into two long shoulders.
      // The lip of one cuts across the older, farther stratum.
      const saddle=36+26*smooth(-129,-94,x)*smooth(-58,-92,x)
        +7*smooth(-97,-83,x)*smooth(-68,-82,x)+5*ridgelet+1.2*blade;
      const back=north*smooth(-143,-119,x)*smooth(-23,-57,x);
      const top=mix(y,mix(-12,saddle,v),back*.856);
      const baseZ=z-reach*ez+lean*ex;
      const shoulderZ=-355+39*(1-v)-7.1*shoulder-2.6*ridgelet;
      const rz=mix(baseZ,shoulderZ,row===0?back*.91:0);
      // To the south the mountains part, revealing the open moors beyond
      // the arch. Fold the old stage ridges underneath the travelled ground.
      const cut=smooth(-49,12,rz);
      return [x+reach*ex+lean*ez,mix(top+fz*(0.21+0.79*v)*h*(1-.741*north),-48,cut),rz,stratum,u,v,c];
    });
    studio.mount(spine, mountainInk(studio,row+1), 'The mountains beyond the pale', Infinity, false);
  }
  // The far valley has a high broken rim on its eastern flank. Each plane
  // of rock runs downslope into a dark cleft with a narrow sunlit edge.
  const wall=new Carving();
  for(let layer=0;layer<2;layer++) {
    const foot=layer?296:324,cols=layer?791:823;
    wall.surface(0x476058,cols,13,(u,v,i,j)=>{
      const x=mix(-127,126,u),seam=hash(i,layer,9617),chip=hash(i,j,8411);
      const phase=layer*71.145;
      const swell=(a,b,c)=>smooth(a,b,x)*smooth(c,b,x);
      const remote=44+10.8*swell(-124,-100,-73)+7.2*swell(-92,-78,-56)
        +10.4*swell(-50,-19,1)+7.6*swell(-23,-9,17)+6.3*swell(1,18,39)
        +9*swell(29,57,86)-5.7*swell(-67,-46,-21);
      const bastion=32.2+11*swell(-102,-63,-22)+8*swell(-64,-47,-34)
        +10*swell(-28,-3,16)+9.3*swell(-6,14,34)
        +21.7*swell(19,51,87)+7.3*swell(35,47,55)+4.3*swell(48,59,77);
      const debris=6.4*(noise(x*.092,phase,1729)-.5)+2.52*(noise(x*.257,phase,822)-.5)
        +.79*(noise(x*.831,phase,113)-.5)+.31*(seam-.5);
      const oldBed=3.1*swell(-43,-29,-23)-1.1*swell(-30,-24,-18)
        -3.1*swell(-25,-14,-11)+4.3*swell(-17,-9,2)+1.7*swell(-4,2,6)
        +3.2*swell(-57,-52,-34)+1.95*swell(-97,-88,-85);
      const scarp=4.29*swell(-57,-37,-27)+3.66*swell(-49,-34,-12)
        -2.41*swell(39,46,52)+1.37*swell(39,42,45)+1.91*swell(51,54,56);
      const crumbles=1.68*(noise(.428*x,phase,129)-.5)+.61*(noise(x*.762,phase,819)-.5);
      const top=(layer?bastion+scarp:remote+oldBed)+debris+crumbles;
      const angle=layer?1:-0.77;
      const depth=1-v;
      const dx=depth*angle*(9.31+2.4*Math.sin(x*.117));
      const strata=noise(x*.077+v*1.8,phase+v*2.17,722)-.5;
      const chipY=(chip-.49)*.236+strata*3.31*v*depth;
      const flute=1.8*(noise(x*.103+v*.48,phase,148)-.5);
      const z=foot-depth*(layer?17:27)*(1.26-.26*v)+.086*chip+3.82*Math.cos(.067*x)
        +flute+depth*v*(13.8*strata+1.3*Math.sin(x*.67+v*8.2));
      const light=.492+.344*v+.062*seam+.273*strata;
      const color=glaze(layer?0x263531:0x334e4c,layer?0x446052:0x61897a,v);
      return [x-dx,mix(8.46,top,v)+chipY,-z,light,u+(layer?0:2),v,color];
    });
  }
  studio.mount(wall,mountainInk(studio,4),'Bedding of the far ridge',Infinity,false);
}
