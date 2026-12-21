import * as THREE from 'three'
import { TAU, mix, range, vec } from './etch.js'

// The same openwork key leaves the hand at Stillwater, hangs from the
// willow basket, comes to the hand and finally rides up with the lock.
function glint(key) {
  // Two thin crossed washes share the existing unlit vertex-color program.
  // Several ray tips extend the brushwork around the tiny amber jewel.
  const pos=[],color=[],index=[],n=32
  const levels=[[0,.88],[.117,.59],[.246,.265],[.478,.089],[1,0]]
  for(let plane=0;plane<2;plane++)for(let j=0;j<levels.length;j++) {
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,[d,w]=levels[j],sharp=i%8===0
      const r=d*(1.0+(sharp?.713:.039)*Math.sin(d*2.08))
      const edge=r*Math.cos(a)
      const at=pos.length/3
      pos.push(plane?0:edge,r*Math.sin(a),plane?edge:0)
      color.push(1,.472+.334*(1-d),.072+.239*(1-d),w*(sharp?1.26:.92))
      if(j) {
        const next=i<n-1?at+1:at+1-n
        index.push(at-n,at,next,next,next-n,at-n)
      }
    }
  }
  const g=new THREE.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,4))
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
  material.forceSinglePass=true
  const mesh=new THREE.Mesh(g,material)
  mesh.name='The light kept in the crown'
  mesh.position.set(0,1.925,.051)
  mesh.scale.setScalar(1.424)
  mesh.visible=false
  key.add(mesh)
  return mesh
}

// A moving nib draws three hairlines in the air behind the crown. The
// samples carry timestamps so the length stays even when frame rates vary.
function flourish(parent) {
  const count=52,strips=3
  const samples=Array.from({length:count},()=>({p:vec(),age:-10}))
  const pos=new THREE.BufferAttribute(new Float32Array(count*strips*6),3)
  const color=new THREE.BufferAttribute(new Float32Array(count*strips*8),4)
  const indices=[]
  for(let k=0;k<strips;k++)for(let j=0;j<count;j++) {
    const i=2*(j+k*count)
    if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
    for(let l=0;l<2;l++)color.setXYZW(i+l,1,k?.589:.844,k?.117:.431,0)
  }
  const g=new THREE.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',pos.setUsage(THREE.DynamicDrawUsage))
  g.setAttribute('color',color.setUsage(THREE.DynamicDrawUsage))
  const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
  m.forceSinglePass=true
  const stroke=new THREE.Mesh(g,m)
  stroke.name='Three strands of Stillwater gold'
  stroke.frustumCulled=stroke.visible=false
  parent.add(stroke)
  let head=0
  function clear() {
    stroke.visible=false
    for(const sample of samples)sample.age=-10
  }
  function draw(jewel,t) {
    stroke.visible=t>.03&&t<.713
    if(!stroke.visible)return
    if(t<.457) {
      head=(head+1)%count
      const sample=samples[head]
      sample.age=t
      jewel.getWorldPosition(sample.p)
    }
    for(let k=0;k<strips;k++) {
      let end=false
      for(let j=0;j<count;j++) {
        const at=2*(j+k*count), sample=samples[(head-j+count)%count]
        const u=(t-sample.age)/.256
        if(end||u>=1) {
          end=true
          pos.copyAt(at,pos,Math.max(0,at-2))
          pos.copyAt(at+1,pos,Math.max(0,at-1))
          color.setW(at,0)
          color.setW(at+1,0)
          continue
        }
        const {x,y,z}=sample.p
        const turn=sample.age*16.63+t*2.16+k*TAU/3
        const a=(1-u)*range(sample.age,.034,.177)*range(sample.age,.471,.379)
        const radius=(k?.066:.023)*Math.sin(Math.PI*u)
        const dy=Math.cos(turn)*radius-.207*u*u
        const dz=Math.sin(turn)*radius
        const width=.0007+.0046*Math.sqrt(a)
        for(let l=0;l<2;l++) {
          pos.setXYZ(at+l,x,y+dy+(l?width:-width),z+dz)
          color.setW(at+l,a*(k?.538:.83))
        }
      }
    }
    pos.needsUpdate=color.needsUpdate=true
  }
  return {clear,draw}
}

export function crownTurn(group,world,hero,key) {
  const pack=hero.pack
  const jewel=glint(key),trail=flourish(group)
  const turn=new THREE.Quaternion().setFromAxisAngle(vec(0,0,1),Math.PI/2)
  const q=turn.clone(),load=turn.clone()
  const base=vec(),tip=vec(),p=vec()
  function reset() {
    trail.clear()
    jewel.visible=false
    if(key.parent!==pack)pack.add(key)
    key.rotation.set(0,0,-.228)
  }
  function wait(t,near) {
    jewel.visible=near>.012
    jewel.material.opacity=(.095+.041*Math.cos(t*4.4))*near
    key.material.emissiveIntensity+=(.101+.039*Math.cos(t*4.4))*near
  }
  function update(age,onFoot) {
    const s=age+(onFoot?0:.49),socket=world.vaultSocket
    const shine=(.201+.799*range(s,.038,.359))*range(s,2.091,1.49)
    const flash=.046*Math.sin(28*s)+.23*range(s,.934,1.124)*range(s,1.59,1.24)
    key.material.emissiveIntensity=.039+(.301+flash)*shine
    jewel.visible=shine>.023
    jewel.material.opacity=(.428+flash)*shine
    if(socket&&s>=1.09) {
      // The world advances after the actor rig. Parenting the key to the
      // spindle keeps the two synchronized, even on a long frame.
      if(key.parent!==socket)socket.add(key)
      key.position.set(.115,0,0)
      key.quaternion.copy(turn)
      key.scale.setScalar(.251)
    } else {
      const fly=range(s,.613,1.013)
      const insert=range(s,.932,1.087)
      // Turn about the grip, widening the little crown to fit the bore.
      pack.getWorldQuaternion(load).normalize()
      q.multiplyQuaternions(load,key.quaternion)
      tip.set(0,.835*key.scale.y,0).applyQuaternion(q)
      key.getWorldPosition(base).add(tip)
      const scale=mix(key.scale.y,.251,range(s,.557,.929))
      q.slerp(turn,range(s,.528,.963))
      tip.set(0,.835*scale,0).applyQuaternion(q)
      base.sub(tip)
      if(socket)socket.getWorldPosition(p)
      else p.set(64.586,-.203,-163)
      p.x+=mix(-.104,.115,insert)
      base.lerp(p,fly)
      const arch=Math.sin(Math.PI*fly)
      base.y+=.241*arch
      base.z+=.238*arch
      key.position.copy(pack.worldToLocal(base))
      key.quaternion.multiplyQuaternions(load.invert(),q)
      key.scale.setScalar(scale)
    }
    trail.draw(jewel,s-.609)
  }
  return {update,reset,wait}
}
