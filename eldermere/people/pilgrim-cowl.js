import { range, vec } from './etch.js'

const { abs, sin, cos, exp, max } = Math

// Shape the *same skin* that surrounds the mask. The high seam falls
// away behind the brow and gathers over the nape. Leave the face, the
// turned inner edge and the collar at their original bind positions.
export function fitHood(x,y,z,out) {
  const side=abs(x)
  const nape=range(z,-.045,.027)
  const cover=range(y,1.534,1.671)*max(nape,
    range(side,.074,.127)*range(z,-.11,-.052),range(y,1.744,1.796))
  const high=range(y,1.694,1.831)
  const pleat=range(y,1.534,1.631)*range(y,1.838,1.711)
  const seam=.023*exp(-(((x+.024)*37)**2))*high
  const ridge=sin(73*x+9*y+12*z)+.56*cos(114*x-8*z+18*y)
  const fold=(.0072*ridge+.0067*sin(82*z+14*y+3*x))*pleat
  const sag=range(y,1.738,1.591)
  const dx=.015+.019*range(-x,.024,.131)-.056*x
  const width=range(side,.031,.129)
  const draw=.016*high+.024*sag+.008*ridge*pleat
  return out.set(
    x+cover*(dx+width*Math.sign(x)*fold),
    y+cover*(.013*high+seam+.37*fold-.007*width*pleat),
    z+cover*(draw*nape+.53*fold+.013*high-.096*z))
}

// A tight turn over the ear can fold a triangle inside out. Save its
// original orientation before cutting the hood. UV seams share a point
// but only share a normal if the sculpt already had a smooth edge.
export function cowlSeams(geometry) {
  const {position:p,normal:n}=geometry.attributes
  const index=geometry.index
  if(!index)return
  const corner=new Array(p.count),weld=new Map(),u=vec(),v=vec(),w=vec()
  const da=vec(),db=vec(),dc=vec()
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)
    if(y<=1.54)continue
    const x=p.getX(i),z=p.getZ(i)
    let joint=weld.get(x)
    while(joint&&(joint.bind.y!==y||joint.bind.z!==z))joint=joint.next
    if(!joint) {
      joint={bind:vec(x,y,z),at:vec(),normals:[],next:weld.get(x)}
      weld.set(x,joint)
    }
    u.fromBufferAttribute(n,i)
    let normal=joint.normals.find(q=>q.dot(u)>.9999)
    if(!normal){normal=u.clone();joint.normals.push(normal)}
    corner[i]={joint,normal}
  }

  return ()=>{
    for(let i=0;i<corner.length;i++)if(corner[i]){
      const {joint,normal}=corner[i]
      joint.at.fromBufferAttribute(p,i)
      normal.fromBufferAttribute(n,i)
    }
    const all=[]
    for(let j=0;j<index.count;j+=3){
      const A=corner[index.getX(j)],B=corner[index.getX(j+1)],C=corner[index.getX(j+2)]
      if(!A||!B||!C)continue
      const a=A.joint,b=B.joint,c=C.joint
      const axis=da.crossVectors(u.subVectors(b.bind,a.bind),v.subVectors(c.bind,a.bind))
      const area=axis.length()
      if(area<1e-9)continue
      w.crossVectors(u.subVectors(b.at,a.at),v.subVectors(c.at,a.at))
      const size=w.length()
      if(w.dot(axis)<.54*size*area||size<.34*area||A.normal.dot(w)+B.normal.dot(w)+C.normal.dot(w)<1.8*size)
        a.active=b.active=c.active=true
      all.push({A,B,C,axis:axis.clone().normalize(),area})
    }
    // Only solve compressed faces and their immediate neighbours,
    // once at load time. A small signed area keeps both sides open.
    const faces=all.filter(({A,B,C})=>A.joint.active||B.joint.active||C.joint.active)
    for(let pass=0;pass<12;pass++)for(const {A,B,C,axis,area} of faces){
      const a=A.joint.at,b=B.joint.at,c=C.joint.at
      w.crossVectors(u.subVectors(b,a),v.subVectors(c,a))
      const loss=max(.14*area,.3*w.length())-w.dot(axis)
      if(loss<=1e-11)continue
      // Shift each corner perpendicular to its opposite edge. The
      // three displacements sum to zero, keeping the seam in place.
      db.crossVectors(v,axis)
      dc.crossVectors(axis,u)
      da.addVectors(db,dc).negate()
      const amount=loss/max(1e-12,da.lengthSq()+db.lengthSq()+dc.lengthSq())
      a.addScaledVector(da,amount)
      b.addScaledVector(db,amount)
      c.addScaledVector(dc,amount)
    }
    // Where the original cloth normal faced into the corrected fold,
    // turn it towards the new surface without flattening the nap.
    for(let pass=0;pass<6;pass++)for(const {A,B,C} of faces){
      const a=A.joint.at,b=B.joint.at,c=C.joint.at
      const na=A.normal,nb=B.normal,nc=C.normal
      w.crossVectors(u.subVectors(b,a),v.subVectors(c,a)).normalize()
      const d=(na.dot(w)+nb.dot(w)+nc.dot(w))/3
      if(d>=.52)continue
      const lift=.95*(.52-d)
      na.addScaledVector(w,lift).normalize()
      nb.addScaledVector(w,lift).normalize()
      nc.addScaledVector(w,lift).normalize()
    }
    for(let i=0;i<corner.length;i++)if(corner[i]){
      const {joint:{at},normal}=corner[i]
      p.setXYZ(i,at.x,at.y,at.z)
      n.setXYZ(i,normal.x,normal.y,normal.z)
    }
  }
}
