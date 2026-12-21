import * as THREE from 'three';
import {TAU, mix} from './land.js';

const palette = new Map();
export function paint(color) {
  if (typeof color === 'object') return color;
  if (!palette.has(color)) palette.set(color, new THREE.Color(color));
  return palette.get(color);
}
export function glaze(a, b, f) {
  const x = paint(a), y = paint(b);
  return {r:mix(x.r, y.r, f), g:mix(x.g, y.g, f), b:mix(x.b, y.b, f)};
}
export const ring = (n, fn) => Array.from({length:n}, (_, i) => fn(i * TAU / n, i));
const tangent = new THREE.Vector3(), east = new THREE.Vector3(), north = new THREE.Vector3();
const prev = new THREE.Vector3(), rot = new THREE.Quaternion();

// Static carvings are all indexed triangles. Accumulate area-weighted face
// normals directly and gather bounds during normalization. This avoids
// several extra passes over roughly a million vertices at first paint.
function finishMesh(g) {
  const p=g.attributes.position.array,ids=g.index.array,n=new Float32Array(p.length);
  for(let i=0;i<ids.length;i+=3) {
    const a=3*ids[i],b=3*ids[i+1],c=3*ids[i+2];
    const sx=p[c]-p[b],sy=p[c+1]-p[b+1],sz=p[c+2]-p[b+2];
    const tx=p[a]-p[b],ty=p[a+1]-p[b+1],tz=p[a+2]-p[b+2];
    const x=sy*tz-sz*ty,y=sz*tx-sx*tz,z=sx*ty-sy*tx;
    n[a]+=x;n[a+1]+=y;n[a+2]+=z;
    n[b]+=x;n[b+1]+=y;n[b+2]+=z;
    n[c]+=x;n[c+1]+=y;n[c+2]+=z;
  }
  const bounds=g.boundingBox=new THREE.Box3();
  const lo=bounds.min,hi=bounds.max;
  for(let i=0;i<n.length;i+=3) {
    const x=n[i],y=n[i+1],z=n[i+2];
    const length=1/(Math.sqrt(x*x+y*y+z*z)||1);
    n[i]*=length;n[i+1]*=length;n[i+2]*=length;
    lo.x=Math.min(lo.x,p[i]);hi.x=Math.max(hi.x,p[i]);
    lo.y=Math.min(lo.y,p[i+1]);hi.y=Math.max(hi.y,p[i+1]);
    lo.z=Math.min(lo.z,p[i+2]);hi.z=Math.max(hi.z,p[i+2]);
  }
  g.setAttribute('normal',new THREE.BufferAttribute(n,3));
  const center=bounds.getCenter(new THREE.Vector3());
  let maxD=0;
  for(let i=0;i<p.length;i+=3) {
    const x=p[i]-center.x,y=p[i+1]-center.y,z=p[i+2]-center.z;
    maxD=Math.max(maxD,x*x+y*y+z*z);
  }
  g.boundingSphere=new THREE.Sphere(center,Math.sqrt(maxD));
}

// Append shapes to one indexed buffer per region, pigment and viewing range.
// Multipliers on each point carry local contact tones into the engraved plate.
export class Carving {
  constructor() {
    this.p = []; this.c = []; this.uv = []; this.f = [];
  }
  get count() { return this.p.length / 3; }
  vertex(x, y, z, color, value = 1, u = 0, v = 0) {
    const p = paint(color);
    this.p.push(x, y, z);
    this.c.push(p.r * value, p.g * value, p.b * value);
    this.uv.push(u, v);
    return this.count - 1;
  }
  point(p, color, value = 1, u = 0, v = 0) {
    return this.vertex(p[0], p[1], p[2], p[6] ?? color, value * (p[3] ?? 1), p[4] ?? u, p[5] ?? v);
  }
  triangle(a, b, c, color, shade = 1) {
    const n = this.point(a, color, shade);
    this.point(b, color, shade, 1); this.point(c, color, shade, 0.5, 1);
    this.f.push(n, n+1, n+2);
  }
  quad(a, b, c, d, color, shade = 1) {
    const n = this.point(a, color, shade);
    this.point(b, color, shade, 1); this.point(c, color, shade, 1, 1);
    this.point(d, color, shade, 0, 1);
    this.f.push(n, n+1, n+2, n, n+2, n+3);
  }
  face(points, color, shade = 1, reverse = false) {
    const n = this.count;
    for (const p of points) this.point(p, color, shade);
    for (let i = 2; i < points.length; i++) {
      if (reverse) this.f.push(n, n+i, n+i-1);
      else this.f.push(n, n+i-1, n+i);
    }
  }
  skin(first, sides, rows, flip = false) {
    const width = sides + 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < sides; i++) {
        const a = first + j * width + i, b = a + width;
        if (flip) this.f.push(a, b, a+1, b, b+1, a+1);
        else this.f.push(a, a+1, b, b, a+1, b+1);
      }
    }
  }
  surface(color, sides, rows, point, flip = false) {
    const first = this.count;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= sides; i++) {
        const u = i / sides, v = j / rows;
        this.point(point(u, v, i, j), color, 1, u, v);
      }
    }
    this.skin(first, sides, rows, flip);
  }
  wall(base, top, color, shade = 1, caps = true) {
    const count = base.length;
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      this.quad(base[i], base[j], top[j], top[i], color, shade);
    }
    if (caps) {
      this.face(top, color, shade);
      this.face(base, color, 0.66 * shade, true);
    }
  }
  box(x, y, z, w, h, d, color, value = 1, bevel = 0, yaw = 0) {
    const a = w * 0.5, b = d * 0.5, c = Math.min(bevel, a * 0.95, b * 0.95);
    const profile = c > 0
      ? [[-a+c,b], [a-c,b], [a,b-c], [a,c-b], [a-c,-b], [c-a,-b], [-a,c-b], [-a,b-c]]
      : [[-a,b], [a,b], [a,-b], [-a,-b]];
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const side = (dy, lum) => profile.map(([u,v]) => [x + u*cos + v*sin, y + dy, z + v*cos - u*sin, lum]);
    this.wall(side(-h*0.5, 0.87), side(h*0.5, 1), color, value);
  }
  // Vertical section keys [elevation, radius, shade, x offset, z offset, radius z].
  turn(x, z, sections, color, sides = 10, phase = 0, deform) {
    this.surface(color, sides, sections.length - 1, (u, v, i, j) => {
      const row = sections[j];
      const a = u * TAU + phase, rx = row[1], rz = row[5] ?? rx;
      const p = [x + Math.sin(a) * rx + (row[3] || 0), row[0], z + Math.cos(a) * rz + (row[4] || 0), row[2] ?? 1, u, v];
      return deform ? deform(p, a, j, i) : p;
    });
  }
  prism(x, y, z, r, top, h, color, sides = 8, lum = 1, angle = 0) {
    const a = ring(sides, q => [x + r * Math.sin(q + angle), y, z + r * Math.cos(q + angle), 0.79]);
    const b = ring(sides, q => [x + top * Math.sin(q + angle), y + h, z + top * Math.cos(q + angle)]);
    this.wall(a, b, color, lum);
  }
  // Parallel transport keeps the ribs on the outside of a twisting root.
  // Each section contains x, y, z, radius, optional tone and axial squash.
  tube(points, color, sides = 6, value = 1, deform) {
    const first = this.count;
    let length = 0;
    for (let j = 0; j < points.length; j++) {
      const a = points[j-1] || points[j], b = points[j+1] || points[j], p = points[j];
      tangent.set(b[0]-a[0], b[1]-a[1], b[2]-a[2]).normalize();
      if (!j) {
        if (Math.abs(tangent.x) > 0.94) east.set(0, 1, 0);
        else east.set(1, 0, 0);
        east.addScaledVector(tangent, -east.dot(tangent)).normalize();
      } else {
        length += Math.hypot(p[0]-a[0], p[1]-a[1], p[2]-a[2]);
        east.applyQuaternion(rot.setFromUnitVectors(prev, tangent));
      }
      north.crossVectors(tangent, east);
      prev.copy(tangent);
      for (let i = 0; i <= sides; i++) {
        const u = i / sides, angle = u * TAU;
        const c = p[3] * Math.cos(angle), s = p[3] * Math.sin(angle) * (p[5] ?? 1);
        const x = p[0] + east.x*c + north.x*s;
        const y = p[1] + east.y*c + north.y*s;
        const z = p[2] + east.z*c + north.z*s;
        const lum = value * (p[4] ?? 1);
        if (deform) this.point(deform([x,y,z,lum,u,length], angle, j, i), color);
        else this.vertex(x, y, z, color, lum, u, length);
      }
    }
    this.skin(first, sides, points.length - 1);
  }
  rod(a, b, radius, color, sides = 5, top = radius, value = 1) {
    this.tube([[a[0],a[1],a[2],radius],[b[0],b[1],b[2],top]], color, sides, value);
  }
  append(other, x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx, shade = 1) {
    const offset = this.count, s = Math.sin(yaw), c = Math.cos(yaw);
    for (let i = 0; i < other.p.length; i += 3) {
      const u = other.p[i] * sx, v = other.p[i+2] * sz;
      this.p.push(x + u*c + v*s, y + other.p[i+1] * sy, z + v*c - u*s);
      this.c.push(other.c[i]*shade, other.c[i+1]*shade, other.c[i+2]*shade);
    }
    for (let i = 0; i < other.uv.length; i++) this.uv.push(other.uv[i]);
    for (let i = 0; i < other.f.length; i++) this.f.push(other.f[i]+offset);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    const Index=this.count<=65535?THREE.Uint16BufferAttribute:THREE.Uint32BufferAttribute;
    g.setIndex(new Index(this.f,1));
    finishMesh(g);
    return g;
  }
}

export function makeStudio({scene, camera, ink, onMesh}) {
  const group = new THREE.Group(), tiles = [], brushes = {}, flows = [];
  group.name = 'The valley of Eldermere';
  scene.add(group);
  function material(key, options = {}) {
    if (brushes[key]) return brushes[key];
    const m = options.isMaterial ? options : ink({kind:key, vertexColors:true, ...options});
    m.name = 'Valley · ' + key;
    brushes[key] = m;
    return m;
  }
  material('leaf', {side:THREE.DoubleSide, hatch:0.97});
  material('grass', {kind:'leaf', side:THREE.DoubleSide, wind:0.057, hatch:0.81});
  material('cloth', {side:THREE.DoubleSide});
  material('wood', {hatch:1.06});
  material('stone');
  material('stonework', {kind:'stone', side:THREE.DoubleSide});
  material('gold', {kind:'gold', side:THREE.DoubleSide});
  material('lantern', {kind:'gold', side:THREE.DoubleSide, hatch:0.79, emissive:0xc76525, emissiveIntensity:0.184});
  function add(mesh, name, range, shadow, min = 0) {
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.castShadow = shadow;
    // Culling can turn a remote caster off before its first shadow
    // program is linked. Keep the original setting with the tile.
    if (shadow) mesh.userData.nearShadow = true;
    mesh.receiveShadow = true;
    const b = mesh.isInstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox;
    tiles.push({mesh, range, min, shadow, x0:b.min.x, x1:b.max.x, z0:b.min.z, z1:b.max.z});
    group.add(mesh);
    onMesh?.(mesh);
    return mesh;
  }
  function mount(shape, brush, name, range = Infinity, shadow = true, min = 0) {
    if (!shape.count) return null;
    const mesh = new THREE.Mesh(shape.geometry(), typeof brush === 'string' ? material(brush) : brush);
    return add(mesh, name, range, shadow, min);
  }
  const matrix = new THREE.Matrix4(), tone = new THREE.Color();
  // Instances are grouped in horizontal cells, so a clump of distant reeds
  // doesn't keep several acres of detailed ground cover on the GPU.
  function scatter(shape, placements, brush, name, range = 65, cell = 32, shadow = false, min = 0) {
    if (!placements.length || !shape.count) return;
    const geo = shape.geometry(), mat = typeof brush === 'string' ? material(brush) : brush;
    const packs = new Map();
    for (const entry of placements) {
      const key = Math.floor(entry[0] / cell) * 4096 + Math.floor(entry[2] / cell);
      if (!packs.has(key)) packs.set(key, []);
      packs.get(key).push(entry);
    }
    for (const pack of packs.values()) {
      const mesh = new THREE.InstancedMesh(geo, mat, pack.length);
      for (let i = 0; i < pack.length; i++) {
        const [x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx, light = 1] = pack[i];
        const c = Math.cos(yaw), s = Math.sin(yaw);
        matrix.set(c*sx, 0, s*sz, x, 0, sy, 0, y, -s*sx, 0, c*sz, z, 0, 0, 0, 1);
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, tone.setRGB(light, light, light));
      }
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      add(mesh, name, range, shadow, min);
    }
  }
  function update(dt, time) {
    const {x,z} = camera.position;
    for (const tile of tiles) {
      const dx = Math.max(0, tile.x0 - x, x - tile.x1);
      const dz = Math.max(0, tile.z0 - z, z - tile.z1);
      const d2 = dx*dx + dz*dz;
      tile.mesh.visible = d2 < tile.range ** 2 && d2 >= tile.min ** 2;
      tile.mesh.castShadow = tile.shadow && d2 < 52 ** 2;
    }
    for (const f of flows) f(dt, time);
  }
  function dispose() {
    const geometries = new Set();
    for (const {mesh} of tiles) {
      geometries.add(mesh.geometry);
      if (mesh.isInstancedMesh) mesh.dispose();
    }
    for (const g of geometries) g.dispose();
    for (const m of Object.values(brushes)) {
      m.map?.dispose(); m.dispose();
    }
    group.removeFromParent();
  }
  return {group, mount, add, scatter, material, update, flows, dispose};
}
