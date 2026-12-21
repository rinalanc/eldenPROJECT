import * as THREE from 'three'
import {Etch} from './etch.js'

// Each vane is an indexed patch with separate vertices at the leading
// and trailing edges. Accumulate area-weighted normals on the packed
// coordinates so these broad, dense batches finish between two frames.
export class FeatherMesh extends Etch {
  geometry(){
    if(this.p.length<1200)return super.geometry()
    const g=new THREE.BufferGeometry()
    const points=new Float32Array(this.p), n=new Float32Array(points.length)
    const indices=points.length<196605?new Uint16Array(this.i):new Uint32Array(this.i)
    for(let i=0;i<indices.length;i+=3){
      const a=3*indices[i], b=3*indices[i+1], c=3*indices[i+2]
      const x=points[c]-points[b],y=points[c+1]-points[b+1],z=points[c+2]-points[b+2]
      const u=points[a]-points[b],v=points[a+1]-points[b+1],w=points[a+2]-points[b+2]
      const l=y*w-z*v,m=z*u-x*w,r=x*v-y*u
      n[a]+=l;n[b]+=l;n[c]+=l
      n[a+1]+=m;n[b+1]+=m;n[c+1]+=m
      n[a+2]+=r;n[b+2]+=r;n[c+2]+=r
    }
    for(let i=0;i<n.length;i+=3){
      const a=n[i], b=n[i+1], c=n[i+2]
      const k=1/(Math.sqrt(a*a+b*b+c*c)||1)
      n[i]=a*k; n[i+1]=b*k; n[i+2]=c*k
    }
    g.setIndex(new THREE.BufferAttribute(indices,1))
    g.setAttribute('position',new THREE.BufferAttribute(points,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2))
    g.setAttribute('normal',new THREE.BufferAttribute(n,3))
    g.computeBoundingSphere()
    return g
  }
}