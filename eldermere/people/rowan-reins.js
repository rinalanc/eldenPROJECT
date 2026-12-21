import * as THREE from 'three'
import {TAU, mix, range, vec, damp, clamp} from './etch.js'
import {RowanMesh, leather, brown, copper} from './rowan-tools.js'
import {bitWidth,bitY,bitZ} from './rowan-face.js'

const {sin,cos,PI,abs,hypot}=Math
const count=22,around=8,span=count+1,bridge=20

// Each station carries a small ring of leather on the same skeleton.
// Using rest positions for the grain keeps the cut on the leather as
// the two hands gather different lengths or the bit swings sideways.
export function reins(body,mat,n,h){
  const b=new RowanMesh(),bones=[],rest=[]
  const index=new Uint16Array((2*span+bridge-1)*around*4),weights=new Float32Array(index.length)
  for(const s of [-1,1]){
    const start=b.count
    for(let j=0;j<=count;j++){
      const v=j/count
      rest.push(vec(s*(.113+.154*sin(PI*v)),1.5+.103*v-.135*sin(PI*v),-1.35+1.04*v))
      bones.push(new THREE.Bone())
    }
    b.cut(leather).surface((u,v)=>v===1/count?copper:abs(sin(TAU*u))>.971?0xcf9152:0x593023,
      around,count,(u,v,i,j)=>{
        const row=rest[rest.length-span+j],k=1+.24*range(v,.109,0)-.159*range(v,.761,1)
        return [row.x+.0039*k*cos(TAU*u),row.y+.0104*k*sin(TAU*u),row.z]
      })
    for(let k=start;k<b.count;k++){
      const bone=Math.floor(k/around)
      index[k*4]=bone
      weights[k*4]=1
      bones[bone].name='Rein station'
    }
  }
  // The returning leather uses the same two end rings as the long
  // straps. Its winding reverses at the right glove. No free ends or
  // overlapping caps can open up when the hands move independently.
  const offset=2*span,dyed=new THREE.Color(brown),edge=new THREE.Color(0xb87543)
  for(let j=1;j<bridge;j++){
    const row=vec(0,1.612,-.308+.022*j)
    rest.push(row)
    bones.push(new THREE.Bone())
    bones.at(-1).name='Rein return'
    for(let k=0;k<around;k++){
      const a=k*TAU/around,v=j/bridge
      const id=b.count
      b.p.push(row.x+.00324*cos(a),row.y+.00873*sin(a),row.z)
      const c=abs(sin(a))>.97?edge:dyed
      b.c.push(c.r,c.g,c.b)
      b.uv.push(leather+k/around,v)
      index[id*4]=offset+j-1
      weights[id*4]=1
    }
  }
  const ring=(j,k)=>j===0?count*around+k:j===bridge?
    (2*span-1)*around+(around+around/2-k)%around:(offset+j-1)*around+k
  for(let j=0;j<bridge;j++)for(let k=0;k<around;k++){
    const next=(k+1)%around
    const a=ring(j,k),u=ring(j,next),v=ring(j+1,next),c=ring(j+1,k)
    b.i.push(a,u,v,a,v,c)
  }
  const g=b.geometry()
  // Each moving ring starts in the same local plane. Its lighting
  // follows the leather even across the return's two reversed seams.
  for(let j=0;j<g.attributes.normal.count;j++){
    const a=(j%around)*TAU/around,x=cos(a),y=.375*sin(a),r=hypot(x,y)
    g.attributes.normal.setXYZ(j,x/r,y/r,0)
  }
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(index,4))
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4))
  const mesh=new THREE.SkinnedMesh(g,mat)
  mesh.name='Bridle reins'
  mesh.receiveShadow=true
  mesh.add(...bones)
  mesh.bind(new THREE.Skeleton(bones))
  mesh.boundingSphere=g.boundingSphere.clone()
  mesh.boundingSphere.radius+=.87
  body.add(mesh)
  const bit=vec(),hand=vec(),target=vec(),seated=vec()
  const dx=vec(),dy=vec(),dz=vec(),frame=new THREE.Matrix4()
  const points=Array.from({length:span},()=>vec())
  const ends=Array.from({length:bridge+1},()=>vec())
  const beneath=[vec(),vec(),vec()],palmFrame=new THREE.Matrix4()
  const axes=ends.map(()=>vec()),tangents=ends.map(()=>vec())
  const curl=new THREE.Quaternion(),normal=vec()
  const falls=[.21,.21]
  const arc=points.map((_,j)=>sin(PI*j/count))
  function lay(s,hold,slack,grasp){
    let length=0
    const drop=range(bit.y,1.328,.851)*(1-hold)
    for(let j=0;j<=count;j++){
      const t=j/count,p=points[j].lerpVectors(bit,target,t)
      p.y-=slack*arc[j]
      const low=range(p.y,1.674,1.129)
      const centre=(bit.x-s*bitWidth)*(1-t)**1.24*(1-.97*low)
      // Pass outside the heavy locks at the crest, with a little
      // more room where Rowan's mane falls to her right.
      const crest=range(p.z,-1.105,-.731)
      const width=.205+.106*low+.047*crest+hold*((.058+.013*s)*crest-.031)
      const margin=width-s*(p.x-centre)
      const clearance=(margin+hypot(margin,.035))*.5
      p.x+=s*(clearance*range(t,0,.366)*range(t,1,.703+.12*drop+.061*hold)+.012*arc[j])
      p.y+=.041*drop*range(t,.78,.917)*range(t,1,.948)
      if(j>=count-3&&j<count&&grasp>0)p.lerp(beneath[count-j-1],grasp*(j===count-3?.59:1))
      if(j)length+=p.distanceTo(points[j-1])
    }
    return length
  }
  function orient(k,p,x,z){
    const bone=bones[k]
    dy.crossVectors(z,x)
    bone.quaternion.setFromRotationMatrix(frame.makeBasis(x,dy,z))
    bone.position.copy(rest[k]).applyQuaternion(bone.quaternion).negate().add(p)
  }
  function returnLeather(hold){
    const a=ends[3],b=ends[bridge-3]
    // A little weight between the two thumbs. When Rowan is standing
    // alone the same loop lies over the pommel instead.
    for(let j=4;j<bridge-3;j++){
      const u=(j-3)/(bridge-6),w=sin(PI*u),p=ends[j].lerpVectors(a,b,u)
      p.y+=w*(.049*(1-hold)+hold*(.037-.157*w))
      p.z+=w*(.003+.094*hold)+.008*hold*sin(TAU*u)
    }
    // Round the leather where it curves over the two thumbs.
    for(let end=3;end<=bridge-3;end+=bridge-6){
      normal.lerpVectors(ends[end-1],ends[end+1],.5)
      ends[end].lerp(normal,.48)
    }
    // Transport the narrow edge through both bends at the thumbs, then
    // spread any residual twist across the slack between the hands.
    for(let j=1;j<bridge;j++){
      const z=tangents[j].subVectors(ends[j+1],ends[j-1]).normalize()
      const r=curl.setFromUnitVectors(tangents[j-1],z)
      axes[j].copy(axes[j-1]).applyQuaternion(r)
    }
    normal.copy(axes[bridge-1]).applyQuaternion(curl.setFromUnitVectors(tangents[bridge-1],tangents[bridge]))
    const turn=Math.atan2(dy.crossVectors(normal,axes[bridge]).dot(tangents[bridge]),normal.dot(axes[bridge]))
    for(let j=1;j<bridge;j++){
      const z=tangents[j]
      axes[j].applyAxisAngle(z,turn*range(j,2,bridge-2))
      orient(offset+j-1,ends[j],axes[j],z)
    }
  }
  function gather(palms,rider,turn=0,dt=0) {
    const gathering=range(rider,.211,.893)
    let both=1
    for(let side=0;side<2;side++){
      const s=side*2-1
      const end=side*bridge
      bit.set(s*bitWidth,bitY-.004,bitZ+.04)
        .applyQuaternion(h.quaternion).add(h.position)
        .applyQuaternion(n.quaternion).add(n.position)
      // When the traveller steps down, each loose rein is looped over
      // its own side of the pommel, where it stays while Rowan is called.
      target.set(.17*s,1.607,-.308)
      let hold=gathering,grasp=0
      if(hold){
        palms[side].getWorldPosition(hand)
        const grip=palms[side].reinGrip
        if(grip?.hold>0) {
          grip.hand.localToWorld(seated.copy(grip.seat))
          hand.lerp(seated,grip.hold)
        }
        body.worldToLocal(hand)
        // The far hand is still on the cantle while the rider swings
        // across. Leave this rein hooked until its own hand comes past
        // the saddle horn. Reverse the same transfer when stepping down.
        const reach=range(s*hand.x,.032,.103)*range(hand.z,-.167,-.321)
        hold*=reach
        target.lerp(hand,hold)
        if(grip?.hold>0) {
          grasp=hold*grip.hold
          palmFrame.copy(body.matrixWorld).invert().multiply(grip.hand.matrixWorld)
          // Until pickup, measure both bends relative to the leather,
          // so a fast hand can't drag a loop inside out at the pommel.
          seated.copy(grip.seat).applyMatrix4(palmFrame).negate().add(target)
          palmFrame.elements[12]+=seated.x
          palmFrame.elements[13]+=seated.y
          palmFrame.elements[14]+=seated.z
          // Enter just below the little finger. Turn up through the
          // hollow behind the knuckles, then come out under the thumb.
          beneath[0].set(s*(side?-.028:-.023),-.112,.039).applyMatrix4(palmFrame)
          beneath[1].set(s*.005,-.166,.083).applyMatrix4(palmFrame)
          beneath[2].set(s*.051,-.21,.091).applyMatrix4(palmFrame)
        }
      }
      both=Math.min(both,hold)
      ends[end].copy(target)
      for(let k=1;k<=3;k++) {
        const p=ends[end-s*k].copy(target)
        p.x-=s*.011*k;p.y+=.012*k;p.z+=.002*k
        if(grasp>0){
          if(k===1)seated.set(-s*(side?.036:.03),-.116,-.023)
          else if(k===2)seated.set(-s*(side?.044:.039),-.111,-.047)
          else seated.set(-s*.053,-.108,-.073)
          p.lerp(seated.applyMatrix4(palmFrame),grasp)
        }
      }
      // The rein can slide in a hand but it should never behave like
      // elastic. Fit its length around the neck, correcting the sag
      // twice. The pull reaching a hand is faster than a loose strap
      // falling back between the hand and the bit.
      const wanted=mix(1.267,1.073+.011*turn*s,hold)
      const low=mix(.117,.023,hold),high=mix(.281,.179,hold)
      const taut=range(target.distanceTo(bit),.939,1.132)
      let sag=mix(.26-.075*taut,.155-.123*taut,hold)
      for(let attempt=0;attempt<2;attempt++){
        const error=wanted-lay(s,hold,sag,grasp)
        sag=clamp(sag+error/(.164+4.29*sag),low,high)
      }
      const rate=sag<falls[side]?82:37
      falls[side]=dt?damp(falls[side],sag,rate,dt):sag
      lay(s,hold,falls[side],grasp)
      for(let j=0;j<=count;j++){
        const k=span*side+j
        dz.subVectors(j===count?ends[end-s]:points[j+1],points[j?j-1:0]).normalize()
        dx.set(1,0,0).addScaledVector(dz,-dz.x).normalize()
        orient(k,points[j],dx,dz)
        if(j===count) {
          // Each narrow edge stays on the same side of the U-bend.
          // Reversing both axes here keeps the spare strap untwisted.
          axes[end].copy(dx).multiplyScalar(-s)
          tangents[end].copy(dz).multiplyScalar(-s)
        }
      }
    }
    returnLeather(both)
  }
  gather(null,0)
  return gather
}
