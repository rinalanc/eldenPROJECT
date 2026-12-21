import * as THREE from 'three'
import { clamp, mix, range, vec } from './etch.js'

const { sqrt, min, max } = Math

// A hinge takes up its last few degrees progressively. This rounded limit
// has matching derivatives at either side of the transition to full reach.
function pressure(x,w) {
  return x>=w?x:x<=-w?0:(x+w)*(x+w)/(4*w)
}
function limit(x,lo,hi,w) {
  return x+pressure(lo-x,w)-pressure(x-hi,w)
}

// Rowan's legs share the original continuous engraving surface. Each joint
// gets an independent rigid transform in that surface's rest coordinates.
// Bind before the animal is placed. Keeping position and normal intact here
// lets the ink shader deform the hatch along with the horse.
function bind(geo, parent, mat, fore) {
  const p=geo.attributes.position
  const index=new Uint16Array(p.count*4), weight=new Float32Array(p.count*4)
  const seams=[[.083,.149],[.144,.263],[.441,.585],[.738,.963],fore?[.932,1.348]:[1.017,1.455]]
  for(let i=0;i<p.count;i++) {
    const y=p.getY(i)
    let k=0
    while(k<seams.length&&y>seams[k][1])k++
    const w=k<seams.length?range(y,seams[k][0],seams[k][1]):0
    index[i*4]=k
    index[i*4+1]=min(5,k+1)
    weight[i*4]=1-w
    weight[i*4+1]=w
  }
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(index,4))
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weight,4))
  const mesh=new THREE.SkinnedMesh(geo,mat)
  mesh.name=fore?'Foreleg':'Haunch'
  mesh.castShadow=mesh.receiveShadow=true
  const bones=[ 'Hoof', 'Pastern', 'Cannon', fore?'Forearm':'Gaskin', fore?'Upper arm':'Thigh', 'Flank' ]
    .map(name=>{const b=new THREE.Bone();b.name=name;mesh.add(b);return b})
  mesh.bind(new THREE.Skeleton(bones))
  // The mark is small. Include the full sweep without recomputing a
  // bounding sphere from all the skin vertices on the first extended pose.
  mesh.boundingSphere=geo.boundingSphere.clone()
  mesh.boundingSphere.radius+=1.12
  parent.add(mesh)
  return bones
}

// Two rigid lengths between end points. Project the bend direction onto
// the plane normal to the line between them. Knees and hocks face opposite
// ways, including when the horse is banking across the path.
const unit=vec(),pole=vec(),scratch=vec(),other=vec()
function triangle(a,b,x,y,sign,side,out) {
  unit.subVectors(b,a)
  const d=max(.001,unit.length())
  unit.multiplyScalar(1/d)
  const axial=(x*x-y*y+d*d)/(2*d)
  const radius=sqrt(max(0,x*x-axial*axial))
  pole.set(side*.105,0,sign)
  pole.addScaledVector(unit,-unit.dot(pole)).normalize()
  out.copy(a).addScaledVector(unit,axial).addScaledVector(pole,radius)
}

function segment(bone,rest,dir,start,end) {
  bone.quaternion.setFromUnitVectors(dir,scratch.subVectors(end,start).normalize())
  bone.position.copy(start).sub(other.copy(rest).applyQuaternion(bone.quaternion))
}

// Resolve a contracted or extended leg from the loaded fetlock upward.
// On the foreleg the scapula can slide over the ribs. On the hindleg the
// stifle lifts towards the belly and the hock folds under the tail.
export function shoeLeg(parent,mat,side,fore,geo,x,z) {
  const joints=bind(geo,parent,mat,fore)
  const rest=[
    vec(x,.007,z-.056),
    vec(x,.199,z+.016),
    vec(x,.505,z+(fore?.008:.071)),
    vec(x-.009*side,.857,z+(fore?.104:-.119)),
    vec(x-.027*side,fore?1.178:1.293,z+(fore?-.052:-.024))
  ]
  const lengths=rest.slice(1).map((p,i)=>p.distanceTo(rest[i]))
  const dirs=rest.slice(1).map((p,i)=>p.clone().sub(rest[i]).normalize())
  const [pastern,cannon,arm,thigh]=lengths
  const limb=arm+thigh+cannon
  const [sole,fetlock,lower,upper,root]=rest.map(p=>p.clone())
  const q=new THREE.Quaternion()
  const leg={x,z:z-.056,fore,side,air:0,contact:vec(),center:vec(),rotation:new THREE.Quaternion(),
    anchor:vec(),launch:vec(),goal:vec(),yaw:0,yawFrom:0,yawTo:0,prior:0,bias:0,age:0,
    pitch:0,bank:0,fromPitch:0,fromBank:0,toPitch:0,toBank:0,duration:0,
    turning:0,pivotArc:0,arcTurn:0,riser:0,landingHeight:0,
    avoid:vec(),weight:0,clearance:0,progress:0,adjusted:false,
    support:true,seen:false,roll:0,step:0,swing:0,reset:0,release:0,relax:0,
    joints:[sole,fetlock,lower,upper,root]}
  leg.apply=(origin,inverse,load)=>{
    sole.copy(leg.center).sub(origin).applyQuaternion(inverse)
    q.copy(inverse).multiply(leg.rotation)
    joints[0].quaternion.copy(q)
    joints[0].position.copy(sole).sub(other.copy(rest[0]).applyQuaternion(q))

    // The pastern sinks and tilts as it takes weight, straightens while
    // pushing, then folds back under the lifted cannon in flight.
    const fold=leg.step, air=leg.swing
    const dx=clamp((rest[4].x-sole.x)*.16,-.056,.056)
    // Preserve the rise from coronet to fetlock even under the full
    // load of the leading foreleg. Let the shoulder take up extra reach.
    const dz=limit(.062+(rest[4].z-sole.z)*.158+.047*load
      -(fore?.107:.083)*fold*max(.05,1.32-air),-.134,.149,.023)
    const dy=sqrt(max(.0002,pastern*pastern-dx*dx-dz*dz))
    fetlock.copy(sole)
    fetlock.x+=dx;fetlock.y+=dy;fetlock.z+=dz
    root.copy(rest[4])
    const sweep=fetlock.z-rest[1].z
    root.z+=limit(sweep*(fore?.352:.192),-.214,.222,.038)
    root.x+=clamp(.121*(fetlock.x-root.x),-.031,.031)
    root.y+=.032*fold-.027*load
    let d=root.distanceTo(fetlock)
    const extension=pressure(d-limb+.006,.039)
    if(extension>0)root.lerp(fetlock,extension/d)
    d-=extension
    // Choose how much of the flex goes into each hinge. The carpus
    // stays nearly straight through support. It folds much farther than
    // a hock during the first half of the forward swing.
    const flex=fore?.035+.682*fold:.097+.302*fold
    const compound=clamp(mix(d-cannon,thigh+arm,flex),
      max(Math.abs(d-cannon),Math.abs(thigh-arm))+.00005,min(d+cannon,thigh+arm)-.00005)
    triangle(root,fetlock,compound,cannon,fore?-1:1,side,lower)
    triangle(root,lower,thigh,arm,fore?1:-1,side,upper)
    segment(joints[1],rest[0],dirs[0],sole,fetlock)
    segment(joints[2],rest[1],dirs[1],fetlock,lower)
    segment(joints[3],rest[2],dirs[2],lower,upper)
    segment(joints[4],rest[3],dirs[3],upper,root)
  }
  return leg
}
