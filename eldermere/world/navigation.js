import {rim} from './south/chart.js';
import {burnLevel, clamp, lakeRadius, hartRadius, caveWidth, caveX, roadX, outerShelf, gorge} from './land.js';
import {verge} from './undergrowth.js';
import {clearRill,waterBarrier} from './stream.js';
import {belowWater} from './waterline.js';

// Compact horizontal grid shared by walking, riding and the over-shoulder
// camera. High arches, caps and lintels can block a camera above the rider.
export function makeNavigation(land) {
  const cells = new Map();
  const obstacles = [];
  let vaultOpen = false;
  const key = (i, j) => (i + 128) * 512 + j + 128;
  const at = (x, z) => cells.get(key(Math.floor(x / 6), Math.floor(z / 6)));
  function register(x, z, rx, rz, lo, hi, round, pass) {
    const collider = {x, z, rx, rz, lo, hi, round, pass};
    for (let i = Math.floor((x - rx - 1.25) / 6); i <= Math.floor((x + rx + 1.25) / 6); i++) {
      for (let j = Math.floor((z - rz - 1.25) / 6); j <= Math.floor((z + rz + 1.25) / 6); j++) {
        const k = key(i, j);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(collider);
      }
    }
    return collider;
  }
  function trunk(x, z, r, h = 10, base = land.heightAt(x, z) - 0.3, pass = false) {
    register(x, z, r, r, base, base + h, true, pass);
  }
  // Keep fine contact shapes separate from planting until the woods and
  // stonework are complete, preserving the same canopy across all modes.
  function obstacle(x,z,r,h,base) { obstacles.push([x,z,r,h,base]); }
  function settle() {
    for (const args of obstacles) trunk(...args);
    obstacles.length=0;
  }
  function block(x, z, w, d, h = 12, base = land.heightAt(x, z) - 0.5, pass = false) {
    return register(x, z, w * 0.5, d * 0.5, base, base + h, false, pass);
  }
  function parasol(x,z,r,h,underside) {
    const cap=register(x,z,r,r,-Infinity,h,true,true);
    cap.underside=underside;
  }
  function intersects(b, x, z, r) {
    const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z);
    if (dx >= b.rx + r || dz >= b.rz + r) return false;
    // The west stair crosses the foundations of the gatehouse. Only
    // ignore the buried rocks while standing on its upper landings.
    if(b.round&&b.hi<20.81&&b.rx>.51&&x< -20.4&&x> -32.3&&z< -186.42&&z> -198.26){
      const y=land.heightAt(x,z);
      if(y>17.82&&y>b.hi+.12)return false;
    }
    return b.round
      ? dx * dx + dz * dz < (b.rx + r) ** 2
      : Math.max(0, dx - b.rx) ** 2 + Math.max(0, dz - b.rz) ** 2 < r * r;
  }
  function clear(x, z, r = 0.38, headRoom = false) {
    const neighbours = at(x, z);
    if (!neighbours) return true;
    for (const b of neighbours) {
      if (!b.pass && intersects(b,x,z,r)) return false;
      if (headRoom && b.underside && intersects(b,x,z,r*0.72)) {
        const top = land.heightAt(x,z)+(headRoom===true?(r>0.48?3.14:2.52):headRoom);
        if (top>b.underside(x,z)) return false;
      }
    }
    return true;
  }
  // The banks are neither circular nor elliptical. Follow a fixed ray
  // from the basin centre and converge on its actual irregular contour.
  // The approach and the stop coincide even at very small walking steps.
  function toBank(x,z,cx,cz,profile,limit) {
    const d=Math.hypot(x-cx,z-cz);
    const vx=d>1e-6?(x-cx)/d:-1,vz=d>1e-6?(z-cz)/d:0;
    for(let i=0;i<5;i++) {
      const value=profile(x,-z),delta=limit-value;
      if(Math.abs(delta)<1e-7)break;
      const rise=(profile(x+vx*0.01,-z-vz*0.01)-value)*100;
      const step=delta/Math.max(0.036,rise);
      x+=step*vx;
      z+=step*vz;
    }
    return {x,z};
  }
  function constrain(x, z, r, oldX, oldZ) {
    const t = -z;
    if(x<-38&&t>94&&t<152)x=waterBarrier(x,t,r);
    if (t > 72 && t < 100 && Math.abs(oldX) <= 3.25) x = clamp(x, -2.79 + r, 2.79 - r);
    if (t > 157 && t < 198 && Math.abs(oldX-roadX(-oldZ)) < 3.25) {
      const cx = roadX(t);
      x = clamp(x,cx-2.65+r,cx+2.65-r);
    }
    if (t > 119 && t < 145 && x > 38 && x < 66) {
      const limit=0.947+r*0.055;
      if (lakeRadius(x,t)<limit) ({x,z}=toBank(x,z,52,-132,lakeRadius,limit));
    }
    if (x>14 && x<33 && t>129 && t<149) {
      const limit=1.008+r*0.038;
      if (hartRadius(x,t)<limit) ({x,z}=toBank(x,z,23.3,-139,hartRadius,limit));
    }
    if (z>14 && oldZ>13 && Math.abs(oldX)<269) return {x,z};
    return {x:clamp(x, -80 + r, 85 - r), z:clamp(z, -270 + r, 18 - r)};
  }
  function canStep(x, z, oldX, oldZ, r) {
    const t = -z;
    if(x<-38&&t>94&&t<152&&Math.abs(x-waterBarrier(x,t,r))>1e-5)return false;
    if (t>119 && t<145 && x>38 && x<66 && lakeRadius(x,t)<0.94699+r*0.055)return false;
    if (t>129 && t<149 && x>14 && x<33 && hartRadius(x,t)<1.00799+r*0.038)return false;
    if (z>=14.3) {
      if(rim(x,z)<r+1.5)return false;
      // The pass narrows where it leaves the old valley. Never leave a
      // line of discontinuous heights at the bank above the arch.
      if(z<21&&Math.abs(x)>5.41-r+(z-14.3)*.35)return false;
    }else if ((x< -74||x>79||t< -12||t>264) && outerShelf(x,t)>0.241) return false;
    if (t>66 && t<106 && Math.abs(x)>2.8-r) {
      if (t>72 && t<100 && Math.abs(x)<3.58) return false;
      if (gorge(x,t)>0.113) return false;
    }
    if (t>157 && t<198) {
      const d=Math.abs(x-roadX(t));
      if(d>2.66-r && d<3.52) return false;
    }
    // The spindle projects beyond the grille. Keep the traveller on
    // the approaching side until the leaves have turned and lifted.
    // The mare's bridle sits 1.58 m forward of her centre. Her ordinary
    // turning radius covers the saddle but leaves her nose in the bars.
    if (!vaultOpen && Math.abs(t-163)<1.06+r && x>(r>.48?62.83:64.5-r)) return false;
    if (x > 64 && Math.abs(t-163) < 6.5) {
      if (!vaultOpen && x > 64.87 - r) return false;
      if (x > 77.35 - r || Math.abs(t-163) > (x < 67 ? 2.05 : 4.65) - r) return false;
    } else if (t > 149.6 && t < 180.4) {
      const d = Math.abs(x - caveX(t));
      if (d < 16 && d > caveWidth(t) - 0.14 - r) return false;
    }
    const y = land.heightAt(x, z);
    // Knee depth for a walker, a little deeper for the mare. The viaduct
    // and ward have their own raised surfaces, including the vaulted path.
    if (t>150 && t<169 && x> -28 && x< -13 && y<burnLevel-(r>.48?.344:.208))return false;
    if (t>157 && t<198 && Math.abs(x)<18.74 && y< -8.98) return false;
    const dh = y - land.heightAt(oldX, oldZ);
    return Math.abs(dh) < 0.075 + 0.84 * Math.hypot(x - oldX, z - oldZ);
  }
  function step(x, z, oldX, oldZ, r) {
    ({x, z} = constrain(x, z, r, oldX, oldZ));
    for (let pass = 0; pass < 3; pass++) {
      const neighbours = at(x, z);
      if (!neighbours) break;
      let changed = false;
      for (const b of neighbours) {
        if (b.pass || !intersects(b, x, z, r)) continue;
        const dx = x - b.x, dz = z - b.z;
        const vx = b.round ? dx : dx - clamp(dx, -b.rx, b.rx);
        const vz = b.round ? dz : dz - clamp(dz, -b.rz, b.rz);
        const d = Math.hypot(vx, vz);
        if (d < 0.0001) {
          if (b.rx - Math.abs(dx) < b.rz - Math.abs(dz)) x = b.x + Math.sign(dx || 1) * (b.rx + r + 0.001);
          else z = b.z + Math.sign(dz || 1) * (b.rz + r + 0.001);
        } else {
          const k = ((b.round ? b.rx : 0) + r + 0.001) / d - 1;
          x += vx * k;
          z += vz * k;
        }
        changed = true;
      }
      if (!changed) break;
    }
    ({x, z} = constrain(x, z, r, oldX, oldZ));
    if (canStep(x, z, oldX, oldZ, r) && clear(x, z, r - 0.002,true)) return {x, z};
    if (canStep(x, oldZ, oldX, oldZ, r) && clear(x, oldZ, r,true)) return {x, z:oldZ};
    if (canStep(oldX, z, oldX, oldZ, r) && clear(oldX, z, r,true)) return {x:oldX, z};
    return {x:oldX, z:oldZ};
  }
  function resolveMove(x, z, oldX, oldZ, radius = 0.34) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - oldX, z - oldZ) / 0.35));
    const dx = (x - oldX) / n, dz = (z - oldZ) / n;
    let p = {x:oldX, z:oldZ};
    for (let i = 0; i < n; i++) p = step(p.x + dx, p.z + dz, p.x, p.z, radius);
    return p;
  }
  // A route segment has to pass without sliding around an obstacle. Test
  // each half-step for the edge of a low cap as well as looking at the
  // rise of the ground over a full step, just as a rider sees it.
  function passage(a,b,r,margin) {
    const dx=b.x-a.x,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.35));
    const head=(r>.48?3.14:2.52)+margin*.81;
    let u=a.x,v=a.z;
    for(let i=1;i<=n;i++){
      const f=i/n,x=a.x+f*dx,z=a.z+f*dz;
      if(!clear(x,z,r+margin,head)||!clear((x+u)*.5,(z+v)*.5,r+margin,head)||
        !canStep(x,z,u,v,r+margin))return false;
      u=x;v=z;
    }
    return true;
  }
  function cameraDistance(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const length = Math.hypot(dx, dy, dz), steps = Math.ceil(length / 0.17);
    for (let i = 1; i <= steps; i++) {
      const s = i / steps, x = a.x + dx * s, y = a.y + dy * s, z = a.z + dz * s;
      const limit = Math.max(0.16, s * length - 0.27);
      if (y < land.heightAt(x, z) + 0.22 || belowWater(x,y,z)) return limit;
      const candidates = at(x, z);
      if (!candidates) continue;
      for (const item of candidates) {
        if (!item.disabled && y > item.lo - 0.1 && y < item.hi + 0.1 && intersects(item, x, z, 0.15)) {
          if(item.underside && y<item.underside(x,z)-0.081) continue;
          return limit;
        }
      }
    }
    return Infinity;
  }
  // Keep the random woodland placement stable outside the cleared valley.
  function excavate() {
    for(const [id,list] of cells)cells.set(id,list.filter(b=>!clearRill(b.x,-b.z)&&!verge(b.x,-b.z)));
  }
  // The mark left by a static mass on the ground remains visible
  // beyond the small moving shadow map which follows the saddle.
  function footprints(){
    const all=new Set()
    for(const cell of cells.values())for(const b of cell){
      if(!b.pass&&b.z>=20&&b.z<=611)all.add(b)
    }
    return all
  }
  return {footprints, trunk, block, parasol, obstacle, settle, excavate, clear, resolveMove, passage, cameraDistance, unlock(){ vaultOpen = true; }};
}
