import * as THREE from 'three'
import { Etch, dice, range, vec, TAU } from './etch.js'

const { sin,cos,PI }=Math
const up=vec(0,1,0)

// Feathered contact shadows share one field beneath the boots and hoofs.
// Their planes follow the ground at each footfall, fading at toe-off.
const sides=16,rings=5,stride=sides*rings
function field(parent,count,moving) {
  const positions=new THREE.BufferAttribute(new Float32Array(stride*count*3),3)
  const colors=new THREE.BufferAttribute(new Float32Array(stride*count*4),4)
  const indices=[],offsets=[],opacity=[.64,.57,.37,.116,0]
  for(let i=0;i<stride*count;i++) {
    const j=i%stride,r=Math.floor(j/sides),a=(j%sides)*TAU/sides
    if(i<stride)offsets.push(vec(sin(a)*r/4,0,-cos(a)*r/4))
    colors.setXYZW(i,1,1,1,0)
    if(r===0)continue
    const k=i+(j%sides===sides-1?1-sides:1)
    indices.push(i-sides,i,k,k,k-sides,i-sides)
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setIndex(indices)
  if(moving){
    positions.setUsage(THREE.DynamicDrawUsage)
    colors.setUsage(THREE.DynamicDrawUsage)
  }
  geometry.setAttribute('position',positions)
  geometry.setAttribute('color',colors)
  const ink=new THREE.MeshBasicMaterial({color:0x140d12,vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1})
  ink.forceSinglePass=true
  const mesh=new THREE.Mesh(geometry,ink)
  mesh.name='Weight of the living'
  if(moving)mesh.frustumCulled=mesh.visible=false
  parent.add(mesh)
  const point=vec()
  function mark(b,x,y,z,wide,len,weight,slope) {
    for(let j=0;j<stride;j++){
      const i=j+b*stride
      point.copy(offsets[j])
      point.x*=wide
      point.z*=len
      if(slope) point.applyQuaternion(slope)
      positions.setXYZ(i,point.x+x,point.y+y,point.z+z)
      colors.setW(i,weight*opacity[Math.floor(j/sides)])
    }
  }
  return {mark,mesh,positions,colors}
}

export function settleShade(parent,contacts) {
  const f=field(parent,contacts.length,false)
  for(let i=0;i<contacts.length;i++){
    const [x,y,z,w,l,weight,angle=0]=contacts[i]
    f.mark(i,x,y,z,w,l,weight,angle?new THREE.Quaternion().setFromAxisAngle(up,angle):null)
  }
}

export function contactShade(parent,hero,mare,ground) {
  const {mesh,mark,positions,colors}=field(parent,6,true)
  const tilt=new THREE.Quaternion(),normal=vec()
  const heel=vec(),toe=vec(),centre=vec(),heading=vec(),yaw=new THREE.Quaternion()
  const bones=hero.votive?.rig.bones
  const feet=bones?[bones.LeftFoot,bones.RightFoot]:[]
  // During a vault the walking anchors no longer follow the boots.
  // Keep a shadow just under the supporting heel or the pushing toe.
  function grounded(index,bone) {
    bone.updateWorldMatrix(true,false)
    const frame=bone.matrixWorld
    heel.set(0,-.108,.037).applyMatrix4(frame)
    toe.set(0,-.101,-.158).applyMatrix4(frame)
    const back=heel.y-ground(heel.x,heel.z),front=toe.y-ground(toe.x,toe.z)
    const high=range(Math.min(back,front),.009,.153)
    if(high>=1)return index
    const r=range(Math.abs(back-front),.014,.119)
    heading.subVectors(heel,toe)
    yaw.setFromAxisAngle(up,Math.atan2(heading.x,heading.z))
    centre.copy(heel).lerp(toe,.5+r*(back>front?.37:-.37))
    const {x,z}=centre
    normal.set(ground(x-.075,z)-ground(x+.075,z),.15,ground(x,z-.075)-ground(x,z+.075)).normalize()
    tilt.setFromUnitVectors(up,normal).multiply(yaw)
    mark(index,x,ground(x,z)+.016,z,.135+.047*high,.248-.116*r,1-high,tilt)
    return index+1
  }
  return (seat,mounting)=>{
    const legs=mare.root.visible&&mare.root.position.distanceToSquared(hero.root.position)<280
    const boots=hero.root.visible&&(mounting?feet.length!==0:seat<.05)
    mesh.visible=boots||legs
    if(!mesh.visible)return
    let index=0
    if(boots&&mounting){
      for(const bone of feet)index=grounded(index,bone)
    }else if(boots)for(const foot of hero.soles){
      const height=range(foot.air,.008,.173)
      const size=1+.42*height
      const stretch=1-.317*range(Math.abs(foot.roll),.061,.47)
      const weight=(1-height)*(foot.break?.64:1)
      const c=foot.contact
      mark(index++,c.x,c.y+.016,c.z,.135*size,.248*stretch*size,weight,foot.slope)
    }
    if(legs)for(const leg of mare.legs){
      const {x,y,z}=leg.contact, high=range(leg.air,.008,.178)
      if(high>=1)continue
      normal.set(ground(x-.117,z)-ground(x+.117,z),.234,ground(x,z-.117)-ground(x,z+.117)).normalize()
      tilt.setFromUnitVectors(up,normal).multiply(mare.root.quaternion)
      mark(index++,x,y+.017,z,.149+.056*high,.172+.081*high,.986*(1-high),tilt)
    }
    mesh.geometry.setDrawRange(0,index*(rings-1)*sides*6)
    colors.needsUpdate=positions.needsUpdate=true
  }
}

// Crossed veils give the exhale a soft edge from the side and the front.
// Feather both the width and length of each curl into clear air.
function vapor() {
  const geo=new THREE.BufferGeometry(),vertices=[],colors=[],indices=[]
  const tint=new THREE.Color(0xc9c79e)
  for(let j=0;j<3;j++)for(let i=0;i<=10;i++){
    const t=i/10, f=sin(PI*t),a=PI*j/3+.33*t
    const x=.021*sin(TAU*t+.45),z=.015*cos(TAU*t)
    for(let k=-2;k<=2;k++){
      const n=vertices.length/3
      const width=.041*k*f*(.83+.28*t)
      vertices.push(x+width*sin(a),.224*(t-.5),z+width*cos(a))
      colors.push(tint.r,tint.g,tint.b,f*f*(1-.25*k*k)**3)
      if(i&&k>-2)indices.push(n-6,n-1,n,n,n-5,n-6)
    }
  }
  geo.setIndex(indices)
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4))
  return geo
}

// A handful of instanced pen strokes. All coordinates are in world space,
// so that a footprint or wisp of breath stays behind when the animal moves.
export function traces(parent,mare,ground) {
  const rand=dice(8273),frame=new THREE.Object3D()
  const batches=[]
  function batch(name,etch,count,opacity) {
    const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity})
    material.userData.firstRide=true
    const mesh=new THREE.InstancedMesh(etch.geometry(),material,count)
    mesh.name=name
    mesh.count=0
    mesh.visible=mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    parent.add(mesh)
    const slots=Array.from({length:count},()=>({p:vec(),v:vec(),q:new THREE.Quaternion(),age:10,life:0}))
    let head=0
    function birth(life) {
      const slot=slots[head]
      head=(head+1)%count
      slot.life=life
      slot.age=0
      return slot
    }
    function update(dt,draw) {
      let n=0
      for(const s of slots) {
        if(s.age>=s.life)continue
        s.age+=dt
        if(s.age>=s.life)continue
        draw(s,s.age/s.life)
        frame.updateMatrix()
        mesh.setMatrixAt(n++,frame.matrix)
      }
      mesh.count=n
      mesh.visible=n>0
      if(n)mesh.instanceMatrix.needsUpdate=true
    }
    batches.push(slots)
    return {birth,update,material}
  }
  const hoof=new Etch(),boot=new Etch(),silt=new Etch()
  const earth=0x261911
  hoof.line(earth,Array.from({length:13},(_,i)=>{
    const a=(i/12-.5)*4.84
    return [.067*sin(a),0,-.085*cos(a)-.022,.92-.023*Math.abs(i-6)]
  }),.015,4,14,false,.46,[1,0,0])
  hoof.line(earth,[[-.043,0,.061,.55],[0,0,.013,.905],[.043,0,.059,.48]],.016,4,5)
  boot.oval(earth,0,0,-.085,.065,.005,.106,11,4)
  boot.oval(earth,0,0,.052,.059,.005,.042,10,4)
  silt.oval(0xb98850,0,0,0,.83,1,.73,4,3)
  const hooves=batch('Hoofprints',hoof,42,.587)
  const boots=batch('A trail of boots',boot,20,.414)
  const grit=batch('Flecks of earth',silt,38,.726)
  const breath=batch('Breath in the cold',{geometry:vapor},16,.039)
  breath.material.side=THREE.DoubleSide
  breath.material.forceSinglePass=true
  const plume=new THREE.Euler(0,0,0,'YXZ')
  const normal=vec(),angle=new THREE.Quaternion()
  let next=0
  function step(isHorse,x,z,yaw,speed) {
    // Dressed stone and the moss by the lake leave no dusty trail.
    if(z< -157||x>34||z< -72&&z> -100||speed<.35)return
    const y=ground(x,z)
    const print=(isHorse?hooves:boots).birth(4.7+rand()*1.68)
    print.p.set(x,y+.012,z)
    normal.set(ground(x-.112,z)-ground(x+.112,z),.224,ground(x,z-.112)-ground(x,z+.112)).normalize()
    print.q.setFromUnitVectors(up,normal).multiply(angle.setFromAxisAngle(up,yaw))
    const energy=range(speed,.25,7.65)
    const count=(isHorse?1:0)+Math.floor(rand()*2+energy*2)
    for(let i=0;i<count;i++) {
      const scale=.47+1.61*energy
      const p=grit.birth(.218+rand()*.146)
      p.p.set(x+.046*rand(),y+.028,z+.046*rand())
      p.v.set(sin(yaw)*.496+rand()-.5,.579+.434*rand(),cos(yaw)*.496+rand()-.5).multiplyScalar(scale)
      p.spin=rand()*TAU
      p.size=(.012+.017*rand())*(.75+energy*.689)
    }
  }
  const stamp=(p,f)=>{
    frame.position.copy(p.p)
    frame.quaternion.copy(p.q)
    frame.scale.setScalar(1-range(f,.5,1))
  }
  function update(t,dt,player,eye) {
    hooves.update(dt,stamp)
    boots.update(dt,stamp)
    grit.update(dt,(p,f)=>{
      frame.position.copy(p.p).addScaledVector(p.v,p.age)
      frame.position.y-=4.906*p.age*p.age
      frame.rotation.set(f*5.81,p.spin+f*2.24,f*3.93)
      frame.scale.setScalar(p.size*(1-f*f))
    })
    const close=mare.root.position.distanceToSquared(player)<155
    if(close&&mare.root.visible&&t>next&&sin(t*2.28)>.607) {
      const a=mare.root.rotation.y
      for (const s of [-1,1]) {
        const p=breath.birth(.85+.34*rand())
        mare.head.localToWorld(p.p.set(.071*s,-.377,-.435))
        const heading=p.heading=a-.206*s
        p.v.set(-sin(heading)*.56+.03,.042+.053*rand(),-cos(heading)*.56)
        p.spin=rand()*TAU
      }
      next=t+.119
    }
    breath.update(dt,(p,f)=>{
      frame.position.copy(p.p).addScaledVector(p.v,p.age*(1-.29*f))
      frame.position.x+=.084*f*sin(4*f+p.spin)
      frame.position.y+=.199*f*f+.073*f*sin(p.spin+3*f)
      frame.quaternion.setFromEuler(plume.set(-1.09+f*(.94+.41*sin(p.spin)),p.heading+.41*sin(3*f+p.spin),.3*cos(4*f+p.spin)))
      // The camera can cross a previous exhale on a tight turn or a cut.
      // Let the marks thin to nothing before the lens enters a wisp.
      const air=eye ? range(frame.position.distanceTo(eye),.49,1.34) : 1
      const size=air*1.32*sin(f*PI)
      frame.scale.set(size*(.63+1.09*f),size,size*(.63+1.09*f))
    })
  }
  function clear() {
    for(const slots of batches)for(const s of slots)s.age=s.life
    next=0
  }
  return {step,update,clear}
}
