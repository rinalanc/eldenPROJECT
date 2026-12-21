import * as THREE from 'three'
import {coatFlow} from './rowan-coat.js'
import {range} from './etch.js'

// The fitted bay shares the feet, head, mane, tail and harness of Rowan.
// Baked at rest over those same 20 limb bones, the withers and the back.
export async function prepareBay(){
  try {
    const response=await fetch(new URL('./rowan-bay.bin',import.meta.url))
    if(!response.ok)throw Error('Rowan coat unavailable')
    const data=await response.arrayBuffer()
    const [count,indices]=new Uint32Array(data,0,2)
    if(!count||count>65535||!indices||indices%3||data.byteLength!==8+count*14+indices*2)throw Error('Invalid Rowan coat')
    return data
  } catch(error) {
    console.warn('Using Rowan’s hand-shaped coat.',error)
    return null
  }
}

function bayGeometry(data,sockets){
  const [count,indices]=new Uint32Array(data,0,2)
  const p=new Float32Array(3*count)
  const c=new Float32Array(3*count)
  const weights=new Float32Array(4*count)
  const bind=new Uint16Array(4*count)
  const row=new Uint8Array(data,8,count*14)
  const point=new Int16Array(data,8,count*7)
  for(let i=0;i<count;i++){
    const k=i*14
    for(let j=0;j<3;j++){
      p[3*i+j]=point[7*i+j]/15000
      c[3*i+j]=(row[k+6+j]/255)**2
      bind[4*i+j]=row[k+9+j]
    }
    weights[i*4]=row[k+12]/255
    weights[i*4+1]=row[k+13]/255
    weights[i*4+2]=(255-row[k+12]-row[k+13])/255
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(p,3))
  geometry.setAttribute('color',new THREE.BufferAttribute(c,3))
  geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(count*2),2))
  geometry.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4))
  geometry.setAttribute('skinIndex',new THREE.BufferAttribute(bind,4))
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(data,8+count*14,indices),1))
  // Reuse the exact contact rim positions and weights. Quantisation
  // is otherwise visible as a hairline on a brightly lit flexed pastern.
  const attr=geometry.attributes
  for(let i=0;i<count;i++){
    const x=p[3*i],y=p[3*i+1],z=p[3*i+2]
    if(y>.102)continue
    const leg=(x>0?1:0)+(z>0?2:0)
    const patch=sockets.limbs[leg]
    const source=patch.skin.attributes
    const a=source.position
    for(let k=patch.base;k<patch.base+patch.edge.length;k++){
      if(Math.abs(a.getX(k)-x)>.0001||Math.abs(a.getY(k)-y)>.0001||Math.abs(a.getZ(k)-z)>.0001)continue
      attr.position.copyAt(i,a,k)
      attr.skinIndex.setXYZW(i,1+leg*5,2+leg*5,0,0)
      attr.skinWeight.copyAt(i,source.skinWeight,k)
      break
    }
  }
  coatFlow(geometry,0,count,[0,0,0],0)
  geometry.computeBoundingSphere()
  return geometry
}

// Only the free rib wall and the patch of chest above the leather
// expand. There is no displacement at the girth, saddle or limb roots.
function ribMotion(g) {
  const p=g.attributes.position
  const offsets=new Float32Array(3*p.count)
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
    if(y<.705||y>1.504)continue
    const side=range(Math.abs(x),.02,.287)
    const ribs=range(z,-.189,.018)*range(z,.367,.157)*range(y,1.078,.887)
    const strap=1.46+.464*z
    const chest=range(-z,.537,.884)*range(y,strap+.043,strap+.154)*range(y,1.5,1.298)
    offsets[3*k]=Math.sign(x)*side*(.0128*ribs+.0091*chest)
    offsets[3*k+1]=-.0115*ribs*(1-.78*side)+.0028*chest
    offsets[3*k+2]=-.0076*chest*(1-.61*side)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new THREE.BufferAttribute(offsets,3)]
}

function leaveFurnishings(g,first,length){
  const kept=g.index.array.filter(i=>i<first||i>=first+length)
  g.setIndex(new THREE.BufferAttribute(kept,1))
}

export function wearBay(data,body,n,mat,torso,sockets){
  const legs=sockets.limbs.map(p=>body.children.find(o=>o.geometry===p.skin))
  const bones=[legs[0].skeleton.bones[5],...legs.flatMap(m=>m.skeleton.bones.slice(0,5)),n]
  const g=bayGeometry(data,sockets)
  ribMotion(g)
  const mesh=new THREE.SkinnedMesh(g,mat)
  mesh.name='Rowan, fitted coat'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.boundingSphere=g.boundingSphere.clone()
  mesh.boundingSphere.radius+=1.14
  body.add(mesh)
  body.updateWorldMatrix(true,true)
  mesh.bind(new THREE.Skeleton(bones))
  leaveFurnishings(torso.geometry,0,sockets.count)
  leaveFurnishings(sockets.neck.skin,0,sockets.neck.length)
  for(const p of sockets.limbs)leaveFurnishings(p.skin,p.base,p.length)
  return mesh
}
