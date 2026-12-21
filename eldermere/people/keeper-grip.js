import * as THREE from 'three'
import {range,vec} from './etch.js'

const {sin,cos}=Math

// Flesh, wrinkles and the small crescent of each nail are one mesh.
// Recover each centreline from its swept sections while still at rest.
// Later ornaments take the nearest projection onto that same curve.
function stations(p,{first,end,sides,rows}) {
  const curve=[]
  const point=vec(),delta=vec(),toward=vec()
  for(let i=0;i<=rows;i++){
    const centre=vec()
    for(let j=0;j<sides;j++)centre.add(point.fromBufferAttribute(p,first+i*sides+j))
    curve.push(centre.multiplyScalar(1/sides))
  }
  const at=new Float32Array(end-first)
  for(let i=first;i<end;i++){
    const row=Math.floor((i-first)/sides)
    if(row<=rows){at[i-first]=row/rows;continue}
    point.fromBufferAttribute(p,i)
    let best=Infinity
    for(let k=0;k<rows;k++){
      delta.subVectors(curve[k+1],curve[k])
      toward.subVectors(point,curve[k])
      const v=THREE.MathUtils.clamp(toward.dot(delta)/Math.max(.000001,delta.lengthSq()),0,1)
      const d=toward.addScaledVector(delta,-v).lengthSq()
      if(d<best){best=d;at[i-first]=(k+v)/rows}
    }
  }
  return {at,pivot:u=>curve[Math.round(rows*u)]}
}

function flex(p,o,x,y,z) {
  const a=p.x-o.x,b=p.y-o.y,c=p.z-o.z
  const u=a*cos(y)+c*sin(y),v=c*cos(y)-a*sin(y)
  const w=b*cos(x)-v*sin(x)
  p.set(o.x+u*cos(z)-w*sin(z),o.y+u*sin(z)+w*cos(z),o.z+v*cos(x)+b*sin(x))
}

// Three relative shapes. The thumb lifts first, then the fingers
// uncurl at their interphalangeal joints before the knuckles fan apart.
export function keeperGrip(mesh,digits) {
  const geo=mesh.geometry,p=geo.attributes.position,normal=geo.attributes.normal
  const positions=Array.from({length:3},()=>new THREE.BufferAttribute(new Float32Array(p.count*3),3))
  const rest=vec(),q=vec()
  for(const digit of digits){
    const {first,end,finger}=digit
    const {at,pivot}=stations(p,digit)
    const thumb=finger<0
    const base=pivot(thumb?.157:.104),joint=pivot(thumb?.405:.326),tip=pivot(thumb?.617:.673)
    for(let i=first;i<end;i++){
      const t=at[i-first]
      rest.fromBufferAttribute(p,i)
      if(thumb){
        const p1=range(t,.43,.688),p2=range(t,.286,.518),p3=range(t,.047,.269)
        q.copy(rest)
        flex(q,tip,0,.216*p1,-.391*p1)
        flex(q,joint,.063*p2,.273*p2,-.603*p2)
        flex(q,base,-.242*p3,.617*p3,-.301*p3)
        q.sub(rest)
        positions[0].setXYZ(i,q.x,q.y,q.z)
      } else {
        for(let j=1;j<=2;j++){
          const stretch=j===1?.647-.028*finger:1
          const p1=stretch*range(t,.548,.786),p2=stretch*range(t,.211,.439)
          const p3=stretch*range(t,.021,.209)
          const fan=(finger-1.43)*.119-.131
          q.copy(rest)
          flex(q,tip,0,-.911*p1,0)
          flex(q,joint,.091*fan*p2,(-1.163+.077*finger)*p2,.034*p2)
          flex(q,base,fan*p3,(-.741+.071*finger)*p3,.076*p3)
          q.sub(rest)
          positions[j].setXYZ(i,q.x,q.y,q.z)
        }
      }
    }
  }
  // Rotate the light with the knuckles. The engraving stays attached
  // to the rest coordinates, even at full extension during the offering.
  const stage=new THREE.BufferGeometry()
  stage.setIndex(geo.index)
  const temp=p.clone()
  stage.setAttribute('position',temp)
  geo.morphAttributes.position=positions
  geo.morphAttributes.normal=positions.map(target=>{
    for(let i=0;i<p.array.length;i++)temp.array[i]=p.array[i]+target.array[i]
    stage.computeVertexNormals()
    const n=stage.attributes.normal.clone()
    for(let i=0;i<n.array.length;i++)n.array[i]-=normal.array[i]
    return n
  })
  stage.dispose()
  geo.morphTargetsRelative=true
  geo.computeBoundingSphere()
  mesh.updateMorphTargets()
  const weights=mesh.morphTargetInfluences
  return offer=>{
    const extend=range(offer,.106,.309)*(1-.28*range(offer,.482,.786))
    weights[0]=range(offer,.001,.129)*(1-.33*range(offer,.497,.701))
    weights[1]=range(offer,.021,.131)*(1-extend)
    weights[2]=extend
  }
}
