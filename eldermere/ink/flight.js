import * as THREE from 'three'
import { Etch } from '../people/etch.js'
import { seeded } from './nib.js'

const { sin, cos, abs, PI } = Math
const smooth = THREE.MathUtils.smoothstep

// An anatomical flight cycle with a separate wrist action. A broad hand
// sweeps down on the power stroke, then bends back to recover. The wing
// feathers remain separate all the way from their bases to the tips.
function raven() {
  const p = new Etch()
  p.oval(0x222028,0,0,.006,.092,.091,.228,10,7,.19)
  p.oval(0x292830,0,.042,-.183,.073,.074,.104,9,6,.087)
  p.oval(0x343139,0,.053,-.224,.063,.067,.076,8,6)
  p.line(0x554e49,[[0,.047,-.242,1.13],[0,.047,-.295,.88],[0,.038,-.353,.44],[0,.019,-.376,.045]],.044,7,5,false,.76)
  for (const side of [-1,1]) p.oval(0xb98a48,.058*side,.057,-.243,.012,.009,.01,5,4)
  for (let i=-4;i<=4;i++) {
    p.surface(0x302c35,2,4,(u,v)=>[
      (u-.5)*(.012+.042*sin(v*2.69)) + .028*i*v,
      .012*sin(u*PI)-.026*v-.002*abs(i),.109+v*(.305-.022*abs(i)),
      .56+.38*u,
    ],false)
  }
  const first = p.p.length/3
  for (const s of [-1,1]) {
    // Elbow, carpal joint and the thick leading web.
    p.surface(0x302c34,7,5,(u,v)=>{
      const x = .061 + .502*u
      const z = .052*sin(PI*u)-.093*sin(PI*.63*u)-.102 + v*(.253-.033*u)
      return [x*s,.031+.059*sin(PI*u)+.037*sin(v*PI)-.034*v,z,.56+.54*sin(PI*v)]
    },false,false,s>0)
    for (let j=0;j<15;j++) {
      const u = j/14
      const root = .096 + .412*Math.min(1,u*1.57)
      const endX = .148+u*.758-.136*Math.pow(u,12)
      const rootZ = .027 - .16*u
      const endZ = .20+.122*sin(u*PI)-.33*Math.pow(u,3.34)
      const w = .111 - .041*u
      p.surface(j%2?0x3a3941:0x2f2c35,2,6,(a,v)=>{
        const breadth = w*(.09+.91*Math.pow(sin(PI*v),.64))
        const x = root+(endX-root)*v+(a-.5)*breadth*(1-u)
        const z = rootZ+(endZ-rootZ)*v + (.5-a)*breadth*u
        const y = .018+.033*sin(PI*v)+.041*sin(PI*u)-.018*sin(PI*a)+.028*Math.pow(u,3)
        return [x*s,y,z,.63+.37*a-.17*v]
      },false,false,s<0)
    }
  }
  const geo = p.geometry()
  const base = geo.attributes.position
  const keys = [], normals = []
  for (const [up,tip] of [[.97,.74],[-.94,-.64],[.65,-.35]]) {
    const shape = base.clone()
    for (let i=first;i<base.count;i++) {
      const x = base.getX(i), y = base.getY(i), z = base.getZ(i)
      const shoulder = .081
      const span = Math.max(0,abs(x)-shoulder)
      const arm = Math.min(.369,span)
      const hand = Math.max(.0,span-arm)
      const distance = shoulder + arm*cos(up) + hand*cos(tip)
      const height = arm*sin(up)+hand*sin(tip)
      const fold = Math.max(0,up-tip) * hand
      shape.setXYZ(i,Math.sign(x)*distance,y+height,z+fold*.48)
    }
    const target = new THREE.BufferGeometry()
    target.setIndex(geo.index)
    target.setAttribute('position',shape)
    target.computeVertexNormals()
    keys.push(shape)
    normals.push(target.attributes.normal)
  }
  geo.morphAttributes.position = keys
  geo.morphAttributes.normal = normals
  return geo
}

export function makeFlight(scene, ink, seed) {
  const rand = seeded(seed+105)
  const count = 33
  const birds = Array.from({length:count},(_,i)=>({
    offset: Math.floor(i/11)*.254+.09*rand(),
    x:rand()*12-6, y:rand()*7-3.5, z:rand()*13-6.5,
    delay:rand()*6.28, cycle:15.4+rand()*3.62, span:.87+.27*rand(),
  }))
  const geometry = raven()
  const material = ink({kind:'cloth',hatch:.87,scale:.43,vertexColors:true,side:THREE.DoubleSide})
  const flock = new THREE.InstancedMesh(geometry,material,count+1)
  flock.name = 'The thirty-three ravens'
  flock.frustumCulled = false
  flock.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(flock)
  const curve = (keys,closed) => new THREE.CatmullRomCurve3(keys.map(p=>new THREE.Vector3(...p)),closed)
  const track = curve([
    [-73,27,-160],[-35,24,-161],[-4,41,-181],[24,52,-206],[43,53,-237],[68,39,-230],
    [72,29,-189],[48,26,-165],[21,16,-147],[-8,12,-136],[-44,20,-135],
  ],true)
  const rising = curve([
    [-64,10,-142],[-28,19,-155],[-10,27,-168],[3,37,-180],[19,48,-195],
    [31,57,-218],[9,68,-242],[-36,75,-264],[-68,83,-273],
  ],false)
  const rig = new THREE.Mesh(geometry,material)
  // Declare instanced morphing before the renderer prepares hidden shaders.
  for (let i=0;i<=count;i++) flock.setMorphAt(i,rig)
  flock.count = count
  flock.morphTexture.needsUpdate = true
  const p = new THREE.Vector3(), ahead = new THREE.Vector3(), v = new THREE.Vector3()
  // A solitary bird rides the updraft under the north bridge. Its clock
  // eases into step with the rider on the final turn, then runs freely
  // again. Handing back the controls never moves the bird in one jump.
  let orbit = 0, last = -1, lastPass = 0
  function escarpment(t,vision) {
    const f = vision.flight
    const dt = last < 0 ? 0 : Math.max(0,t-last)
    const step = f.active ? Math.max(0,f.elapsed-lastPass) : dt
    last = t
    lastPass = f.elapsed
    const guide = f.homeward && f.state==='glide' && f.distance>275 &&
      vision.light.x>8 && vision.light.z< -173
    const free = 1.23
    const rate = guide ? THREE.MathUtils.clamp(f.speed*.093,.97,1.46) : free
    orbit += rate*step
    if (guide) {
      const delta = .093*(f.distance-428.2)-orbit
      const offset = Math.atan2(sin(delta),cos(delta))
      orbit += THREE.MathUtils.clamp(offset,-step*.51,step*.51)
    }
    orbit %= 2*PI
    const s = sin(orbit), c = cos(orbit)
    const beat = smooth(s, .14,.77)
    const phase = 14.6*t + 1.7*c
    rig.position.set(42.65-6.88*s,35.33+1.62*c-.44*s-.044*beat*sin(phase),-265.48-3.34*c)
    v.set(-6.88*c,-1.74*s-.44*c,3.34*s).normalize()
    rig.rotation.set(Math.asin(v.y),Math.atan2(-v.x,-v.z),.44+.37*s*s,'YXZ')
    rig.scale.setScalar(1.23)
    rig.updateMatrix()
    const lift = sin(phase), fold = smooth(cos(phase),.15,.94)
    rig.morphTargetInfluences[0] = Math.max(0,lift)*beat*(1-fold)+.128*(1-beat)
    rig.morphTargetInfluences[1] = Math.max(0,-lift)*beat*(1-fold)
    rig.morphTargetInfluences[2] = fold*beat*.93
    flock.setMatrixAt(count,rig.matrix)
    flock.setMorphAt(count,rig)
    flock.count++
  }
  return (t,vision)=>{
    const fly = vision.fly
    flock.visible = fly || (vision.light.z < -66 && vision.light.z > -282)
    if (!flock.visible) return
    for (let i=0;i<count;i++) {
      const b = birds[i]
      const phase = t*b.cycle+b.delay
      const beat = smooth(sin(t*1.24+b.delay*2.36),-.614,-.267)
      const pass = (t*.031+b.offset+.129)%1
      const rise = THREE.MathUtils.clamp((vision.age-1.37)*.085+.113-b.offset*.18,.001,.998)
      const path = fly ? rising : track
      const u = fly ? rise : pass
      path.getPointAt(u,p)
      path.getPointAt(fly?Math.min(1,u+.0015):(u+.0015)%1,ahead)
      v.subVectors(ahead,p).normalize()
      rig.position.set(p.x+b.x+sin(.69*t+b.delay)*1.62,
        p.y+b.y+cos(.65*t+b.delay)*1.6-.043*beat*sin(phase),
        p.z+b.z+sin(.54*t+b.delay*.76)*1.27)
      const bank = .41*sin(t*1.09+b.delay)+.066*beat*cos(phase)
      rig.rotation.set(Math.asin(v.y),Math.atan2(-v.x,-v.z),bank,'YXZ')
      rig.scale.setScalar(b.span)
      rig.updateMatrix()
      const lift = sin(phase)
      const fold = smooth(cos(phase),.15,.94)
      const strength = .54+.44*beat
      rig.morphTargetInfluences[0] = Math.max(.0,lift)*beat*(1-fold)+.12*(1-beat)
      rig.morphTargetInfluences[1] = Math.max(.0,-lift)*beat*(1-fold)
      rig.morphTargetInfluences[2] = fold*beat*strength
      flock.setMatrixAt(i,rig.matrix)
      flock.setMorphAt(i,rig)
    }
    flock.count = count
    if (vision.skyway && vision.flight) escarpment(t,vision)
    else { last = -1; lastPass = 0 }
    flock.instanceMatrix.needsUpdate = true
    flock.morphTexture.needsUpdate = true
  }
}
