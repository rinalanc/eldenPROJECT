import * as THREE from 'three'

export const TAU = Math.PI * 2
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b))
export const mix = (a, b, w) => a + (b - a) * w
export const ease = x => x * x * (3 - 2 * x)
export const range = (x, a, b) => ease(clamp((x - a) / (b - a)))
export const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt))
export const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const turn = (a, b, k, dt) => a + delta(a, b) * (1 - Math.exp(-k * dt))
export const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export function joint(parent, name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group()
  g.name = name
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export function dice(s) {
  return () => {
    s = Math.imul(1664525, s) + 1013904223 | 0
    return (s >>> 0) / 4294967296
  }
}

// Cubic interpolation through a row of sections. Profiles may include radius,
// color strength and other channels in addition to xyz.
export function spline(keys, t, ring = false) {
  const n = keys.length, q = clamp(t) * (ring ? n : n - 1), i = Math.floor(q), f = q - i
  const sample = j => keys[ring ? (j + n) % n : clamp(j, 0, n - 1)]
  const a = sample(i - 1), b = sample(i), c = sample(i + 1), d = sample(i + 2)
  return b.map((x, k) => {
    const p = a[k] ?? x, r = c[k] ?? x, s = d[k] ?? r
    return x + .5 * f * (r - p + f * (2*p - 5*x + 4*r - s + f * (3*(x - r) + s - p)))
  })
}

const pigments = new Map()
function pigment(c) {
  if (!pigments.has(c)) pigments.set(c, new THREE.Color(c))
  return pigments.get(c)
}

// All the embroidery, contours and sculpted volumes of a moving piece share
// a single indexed mesh. Winding follows dU cross dV. Wrapped seams share normals.
export class Etch {
  constructor() {
    this.p = []
    this.c = []
    this.uv = []
    this.i = []
  }
  surface(color, nu, nv, at, wrapU = true, wrapV = false, flip = false) {
    const off = this.p.length / 3
    const w = nu + !wrapU, h = nv + !wrapV
    const constant = typeof color !== 'function' ? pigment(color) : null
    for (let j = 0; j < h; j++) {
      const v = j / nv
      for (let i = 0; i < w; i++) {
        const u = i / nu, point = at(u, v, i, j)
        this.p.push(point[0], point[1], point[2])
        const col = constant ?? pigment(color(u, v, point))
        const a = point[3] ?? 1
        this.c.push(col.r * a, col.g * a, col.b * a)
        this.uv.push(u, v)
      }
    }
    for (let j = 0; j < nv; j++) {
      const row = off + j * w, next = off + ((j + 1) % h) * w
      for (let i = 0; i < nu; i++) {
        const k = (i + 1) % w, a = row + i, b = row + k, c = next + k, d = next + i
        if (flip) this.i.push(a, c, b, a, d, c)
        else this.i.push(a, b, c, a, c, d)
      }
    }
    return this
  }
  oval(color, x, y, z, rx, ry, rz, n = 10, m = 7, tilt = 0, roll = 0) {
    const c = Math.cos(tilt), s = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll)
    return this.surface(color, n, m, (u, v) => {
      const a = TAU * u, b = (v - .5) * Math.PI, w = Math.cos(b)
      const xx = rx * Math.sin(a) * w, zz = rz * Math.cos(a) * w, yy = ry * Math.sin(b)
      const py = yy * c - zz * s
      return [x + xx * cr - py * sr, y + py * cr + xx * sr, z + yy * s + zz * c, .72 + .3 * v]
    })
  }
  // Sections [y, x radius, z radius, z center, x center, value] from bottom to top.
  loft(color, keys, n = 16, m = (keys.length - 1) * 2, deform) {
    const rows = Array.from({length:m+1}, (_, j) => spline(keys, j / m))
    return this.surface(color, n, m, (u, v, i, j) => {
      const [y, rx, rz, z = 0, x = 0, value = 1] = rows[j], a = TAU * u
      const p = [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz, value]
      return deform ? deform(p, a, v, rows[j]) : p
    })
  }
  // Ribbon or tube swept on a rotation-minimising frame, points [x, y, z,
  // radiusMultiplier]. The first axis is projected into the initial normal plane.
  line(color, keys, radius, n = 5, m = Math.max(3, (keys.length - 1) * 2), loop = false, squash = 1, axis = [1,0,0]) {
    if(keys.some(p=>p.length===4)) keys=keys.map(p=>p.length===4?p:[...p,1])
    const samples = Array.from({length:m+1}, (_, j) => spline(keys, j / m, loop))
    const t = vec(), prev = vec(), east = vec(...axis), north = vec(), q = new THREE.Quaternion()
    const frames = []
    for (let j = 0; j <= m; ++j) {
      const a = samples[j-1] ?? samples[loop ? m-1 : 0]
      const b = samples[j+1] ?? samples[loop ? 1 : m]
      t.set(b[0]-a[0], b[1]-a[1], b[2]-a[2]).normalize()
      if (j === 0) {
        if (Math.abs(t.dot(east)) > .96) east.set(0,1,0)
        east.addScaledVector(t, -t.dot(east)).normalize()
      } else east.applyQuaternion(q.setFromUnitVectors(prev, t))
      north.crossVectors(t, east)
      frames.push([east.x, east.y, east.z, north.x, north.y, north.z])
      prev.copy(t)
    }
    return this.surface(color, n, m, (u, v, i, j) => {
      const [x,y,z,weight = 1] = samples[j], f = frames[j], a = u * TAU
      const r = radius * Math.max(.006, weight)
      const c = Math.cos(a) * r, s = Math.sin(a) * r * squash
      return [x + f[0]*c + f[3]*s, y + f[1]*c + f[4]*s, z + f[2]*c + f[5]*s, .91 + .09 * Math.sin(a)]
    }, true, loop)
  }
  loop(color, keys, radius, n = 5, m = keys.length * 2) {
    return this.line(color, keys, radius, n, m, true)
  }
  add(piece, transform, value = 1) {
    const off = this.p.length / 3
    for (let i = 0; i < piece.p.length; i += 3) {
      const [x,y,z] = transform(piece.p[i], piece.p[i+1], piece.p[i+2])
      this.p.push(x,y,z)
      this.c.push(piece.c[i]*value, piece.c[i+1]*value, piece.c[i+2]*value)
    }
    for (const u of piece.uv) this.uv.push(u)
    for (const i of piece.i) this.i.push(i + off)
    return this
  }
  geometry() {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(this.i)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return geo
  }
  mount(parent, material, name, shadow = true) {
    const obj = new THREE.Mesh(this.geometry(), material)
    obj.name = name
    obj.castShadow = shadow
    obj.receiveShadow = true
    parent.add(obj)
    return obj
  }
}

export const circle = (n, fn) => Array.from({length:n}, (_, i) => fn(TAU*i/n, i))

// Keep the reference coordinates in 'position' so the engraving never slides
// across the skin. Express independent motions as relative shape keys.
export function shapes(obj, ...fields) {
  const g = obj.geometry
  const rest = g.attributes.position.array
  g.morphTargetsRelative = true
  g.morphAttributes.position = fields.map(fn => {
    const v = new Float32Array(rest.length)
    for (let i=0;i<rest.length;i+=3) {
      const d = fn(rest[i],rest[i+1],rest[i+2],i/3)
      v[i]=d[0]
      v[i+1]=d[1]
      v[i+2]=d[2]
    }
    return new THREE.BufferAttribute(v,3)
  })
  obj.updateMorphTargets()
  return obj.morphTargetInfluences
}
