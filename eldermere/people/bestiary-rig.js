import * as THREE from 'three'
import { Etch, vec } from './etch.js'

// Each plate has its own rigid frame. The rest vertices, their normals and
// grain coordinates never change, so the cuts move with the shell.
export class Articulation extends Etch {
  constructor() {
    super()
    this.plates=[]
  }
  plate(name) {
    const bone=new THREE.Bone()
    bone.name=name
    this.plates.push({bone,start:this.p.length/3})
    return bone
  }
  bind(root,mat,name,margin) {
    const g=this.geometry(), n=g.attributes.position.count
    const index=new Uint16Array(n*4), weight=new Float32Array(n*4)
    const bones=this.plates.map(({bone,start},i)=>{
      const end=this.plates[i+1]?.start ?? n
      for(let j=start;j<end;j++){
        index[j*4]=i
        weight[j*4]=1
      }
      return bone
    })
    g.setAttribute('skinIndex',new THREE.BufferAttribute(index,4))
    g.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4))
    const mesh=new THREE.SkinnedMesh(g,mat)
    mesh.name=name
    mesh.add(...bones)
    mesh.bind(new THREE.Skeleton(bones))
    mesh.castShadow=mesh.receiveShadow=true
    mesh.boundingSphere=g.boundingSphere.clone()
    mesh.boundingSphere.radius+=margin
    root.add(mesh)
    return mesh
  }
}

const axis=vec(),bow=vec()
const {max,sqrt}=Math
// Find the bend of a two-link chain in the plane indicated by the pole.
export function hinge(a,c,lenA,lenB,pole,out) {
  axis.subVectors(c,a)
  const d=max(.0001,axis.length())
  axis.divideScalar(d)
  const along=(lenA*lenA-lenB*lenB+d*d)/(2*d)
  const bend=sqrt(max(0,lenA*lenA-along*along))
  bow.copy(pole).addScaledVector(axis,-axis.dot(pole)).normalize()
  out.copy(a).addScaledVector(axis,along).addScaledVector(bow,bend)
}
