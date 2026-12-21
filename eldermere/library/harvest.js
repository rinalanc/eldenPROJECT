import * as THREE from 'three'
import habit from './maple.json'

// A model in the scale of the old illustrated folio. The vertical
// proportions lengthen as they leave the engraving and turn into wood.
const mm = .000116
const rise = .000149
const { cos, sin, PI, max, min, sqrt } = Math
const { lerp, smoothstep } = THREE.MathUtils
const point=(...p)=>new THREE.Vector3(...p)
const up=point(0,1,0)
const TAU=2*PI
function botanist() {
  let seed=habit.seed
  return ()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
}
const indexAt=(a,v)=>{
  const n=Math.min(a.length-2,Math.max(0,Math.floor(v)))
  return [n,v-n]
}
function between(a,k) {
  const [i,f]=indexAt(a,k)
  return lerp(a[i],a[i+1],f)
}
function at(a,k) {
  const [i,f]=indexAt(a,k)
  return a[i].clone().lerp(a[i+1],f)
}

// X follows the lines of type. The maple grows nearly vertical while
// the youngest roots cling to the sloping paper, even by the gutter.
export function leafFrame(library) {
  const u=.49, v=.393
  const origin=library.leaf(u,v,point())
  const x=library.leaf(u+.235,v,point()).sub(origin).setY(0).normalize()
  const z=point().crossVectors(x,up).normalize()
  const upright=point().crossVectors(z,x)
  const matrix=new THREE.Matrix4().makeBasis(x,upright,z).setPosition(origin)
  const temp=point(), back=matrix.clone().invert()
  function paper(a,b) {
    let s=u+a/.73,t=v-b/1.012
    for(let i=0;i<2;i++) {
      library.leaf(s,t,temp).applyMatrix4(back)
      s+=(a-temp.x)/.73
      t-=(b-temp.z)/1.012
    }
    return temp.y
  }
  return {matrix,paper,origin,x,z}
}

export function miniature(frame) {
  const rand=botanist()
  const positions=[], bevel=[], dates=[], bark=[], faces=[]
  const stem=[], dir=[], wing=[], seasons=[]
  const paths=new Map()
  const quarter=point()
  function sweep(p,r,birth,n,sub=1,dye=.5) {
    const count=(p.length-1)*sub
    const curve=new THREE.CatmullRomCurve3(p,false,'centripetal')
    const a=point(),b=point(),tangent=point(),q=point()
    let length=0,previous=point()
    const seed=rand()*6.283
    for(let i=0;i<=count;i++) {
      const f=i/count,k=i/sub
      curve.getPoint(f,q)
      const rad=between(r,k)
      const start=between(birth,k)
      curve.getTangent(f,tangent)
      if(i===0) {
        a.copy(quarter.set(.21,.03,.97))
        if(Math.abs(a.dot(tangent))>.92)a.set(.91,.13,.07)
      } else length+=q.distanceTo(previous)
      a.projectOnPlane(tangent).normalize()
      b.crossVectors(tangent,a).normalize()
      const root=positions.length/3
      for(let j=0;j<=n;j++) {
        const u=j/n,angle=TAU*u
        const theta=angle+length*(n>10?6:9)+seed
        const groove=cos(theta*5-seed-.44*sin(length*111))
        const w=rad*(1.+(n>8?.082:.027)*groove+(n>13?.037:0)*sin(theta*9+1.68*length))
        const s=cos(theta)*w,t=sin(theta)*w
        positions.push(q.x,q.y,q.z)
        bevel.push(a.x*s+b.x*t,a.y*s+b.y*t,a.z*s+b.z*t)
        dates.push(start,n>11?.455:n>5?.235:.154)
        bark.push(u,length,dye,rad)
        if(i&&j<n) {
          const idx=root+j,left=idx-n-1
          faces.push(left,left+1,idx,left+1,idx+1,idx)
        }
      }
      previous.copy(q)
    }
  }

  const roots=[]
  for(const [id,parent,...knots] of habit.branches) {
    const isRoot=id>=500&&id<1000,trunk=id===1
    const p=[],diam=[],length=[0]
    for(let i=0;i<knots.length;i++) {
      const [a,h,b,r]=knots[i]
      const x=a*mm+(isRoot?0:h*rise*.208),z=b*mm
      const rad=(r*(trunk?1.22:isRoot?1.09:id<500?1.27:1.39)+(trunk?0:1.6))*mm
      let y=h*rise
      if(isRoot) {
        const attachment=frame.paper(x,z)
        y=attachment+max(rad*.025,h*mm*.82+.00067)
      }
      const v=point(x,y,z)
      p.push(v)
      diam.push(rad)
      if(i)length.push(length[i-1]+v.distanceTo(p[i-1]))
    }
    if(isRoot)roots.push({p,id})
    let start=trunk?2.74:2.216+rand()*.158
    const other=paths.get(parent)
    if(other&&(!isRoot||parent!==1)) {
      let distance=Infinity,match=0
      for(let j=0;j<other.p.length-1;j++) {
        const a=other.p[j],b=other.p[j+1],line=b.clone().sub(a)
        const t=Math.min(1,Math.max(0,p[0].clone().sub(a).dot(line)/Math.max(line.lengthSq(),1e-10)))
        const d=p[0].distanceToSquared(a.clone().lerp(b,t))
        if(d<distance){distance=d;match=j+t}
      }
      start=between(other.times,match)+.048+.034*rand()
      p[0]=at(other.p,match)
    }
    const times=length.map(d=>start+d*(isRoot?4.86:trunk?3.24:2.446))
    paths.set(id,{p,times,diam})
    const last=times.length-1
    if(isRoot)diam[last]=.00016
    sweep(p,diam,times,trunk?26:isRoot?12:id<500?13:id>47000?4:7,trunk?4:isRoot||id<500?3:1,.34+rand()*.6)
  }
  // Marginalia from the tips of the buried roots. The narrowest spill
  // of ink catches the light while the quill is drawing that root.
  for(const {p,id} of roots) {
    const tip=p[p.length-1],line=paths.get(id)
    const end=line.times[line.times.length-1]
    const angle=Math.atan2(tip.z,tip.x)
    const num=1+Math.floor(rand()*3)
    for(let j=0;j<num;j++) {
      const ps=[tip],rs=[.00093],ts=[end]
      let a=angle+(rand()-.5)*.62
      const turn=(rand()-.5)*1.16
      for(let k=0;k<11;k++) {
        a+=(rand()-.5)*.99+.39*turn
        const last=ps[ps.length-1],x=last.x+cos(a)*.009,z=last.z+sin(a)*.009
        if(x<-.262||x>.264||z>.195||z<-.343)break
        ps.push(point(x,frame.paper(x,z)+.00049,z))
        rs.push(.00031+.00106*(1-k/11))
        ts.push(end+(k+1)*.046)
      }
      if(ps.length>1)sweep(ps,rs,ts,3,1,.04)
    }
  }

  function blade(o,angle,len,pitch,birth,hue,exposure) {
    const along=point(cos(angle)*cos(pitch),sin(pitch),sin(angle)*cos(pitch))
    const transverse=point(-sin(angle),0,cos(angle))
    transverse.applyAxisAngle(along,(rand()-.5)*1.76)
    const width=.445+rand()*.256
    stem.push(o.x,o.y,o.z)
    dir.push(...along.multiplyScalar(len).toArray())
    wing.push(...transverse.multiplyScalar(len*width).toArray())
    seasons.push(birth,hue,exposure,rand())
  }
  for(const [id,knot,X,Y,Z,A,B,C,autumn] of habit.crown) {
    const path=paths.get(id),k=knot*.01
    const foot=at(path.p,k)
    const centre=point(mm*X+Y*rise*.208,Y*rise,Z*mm)
    const shootTime=between(path.times,k)+.082
    const phase=rand()*TAU
    const sprays=3+Math.floor(rand()*4)
    for(let j=0;j<sprays;j++) {
      const angle=phase+2.3999632*j+.42*rand()
      const span=j===0?.14:sqrt(.156+.83*rand())
      const dx=cos(angle)*mm*A*span,dz=sin(angle)*mm*C*span
      const dy=mm*B*((rand()-.54)*1.57+(j===0?.58:.24-span*.24))
      const top=point(centre.x+dx,centre.y+dy,centre.z+dz)
      const middle=foot.clone().lerp(top,.51)
      middle.y+=.012*rand()
      const bud=shootTime+.042+.177*rand()+.63*top.distanceTo(foot)
      const sprout=Math.min(5.905,bud)
      const hue=autumn/255+(rand()-.5)*.29
      const surface=THREE.MathUtils.clamp(.37+top.y*.86+dy*3.7-dx*1.42+.24*(rand()-.5),.07,1)
      sweep([foot,middle,top],[.00082,.00061,.00022],[shootTime,lerp(shootTime,sprout,.42),sprout],3,1,surface)
      const n=2+Math.floor(rand()*3)
      const leafAge=lerp(4.44,5.67,smoothstep(top.y,.08,.56))+.32*rand()
      for(let h=0;h<n;h++) {
        const azimuth=angle+((h+rand()*.74)/n-.49)*5.96
        const petiole=middle.clone().lerp(top,h===0?.38:.82+rand()*.22)
        const size=.016+.024*rand()
        const pitch=(rand()-.45)*1.16+.11*(surface-.33)
        const unfurl=Math.min(6.22,max(sprout,leafAge)+.145*rand())
        blade(petiole,azimuth,size,pitch,unfurl,hue,surface)
      }
    }
  }

  // The last three leaves slip free and settle between the lines of
  // type. Each starts at a real twig, ends flush with the curved sheet,
  // and shares its parent's light, shader and shadow pass.
  const loose=[]
  const fixed=stem.length/3
  function mark(x,y,z,a,b,when,spin,size,heading) {
    const from=point(x,y,z)
    const to=point(a,frame.paper(a,b)+.0022,b)
    let pick=-1,best=Infinity
    for(let i=0;i<fixed;i++){
      const penalty=.74*max(0,seasons[4*i]-when+.36)
      const cost=(stem[i*3]-x)**2+(stem[i*3+1]-y)**2+(stem[i*3+2]-z)**2+penalty*penalty
      if(cost<best){best=cost;pick=i}
    }
    from.fromArray(stem,pick*3)
    const view=point()
    const side=point(1,0,0)
    const delta=.005
    const slopeX=(frame.paper(a+delta,b)-frame.paper(a-delta,b))/(2*delta)
    const slopeZ=(frame.paper(a,b+delta)-frame.paper(a,b-delta))/(2*delta)
    const upPage=point(-slopeX,1,-slopeZ).normalize()
    const index=stem.length/3
    blade(from,heading,size,-.27,Math.max(when-.45,seasons[4*pick]-.034),.388,.761)
    loose.push({from,to,view,side,upPage,index,spin,size,heading,when})
  }
  mark(-.205,.405,.115,-.143,.113,5.07,1.3,.034,-.55)
  mark(.227,.446,.128,.182,.056,5.34,-1.78,.029,1.12)
  mark(.152,.435,.156,.064,.175,5.55,1.81,.047,-.047)
  let prior=-1
  function flutter(age) {
    const t=Math.min(6.8,Math.max(4.5,age))
    if(t===prior)return
    prior=t
    const {twig,ray,blade}=leaves.attributes
    for(const d of loose) {
      const {from,to,view,side,index,heading,spin,size,upPage}=d
      const u=THREE.MathUtils.clamp((t-d.when)/1.23,0,1)
      const fall=u*u*(2.-u)
      const settle=smoothstep(u,.61,1)
      const lift=sin(u*PI)
      const sway=lift*sin(spin*u*TAU)
      const x=lerp(from.x,to.x,fall)+sway*.071
      const z=lerp(from.z,to.z,fall)+.046*lift+.017*lift*cos(u*TAU*1.48)
      const y=lerp(from.y,to.y,fall)+sway*.013+.021*lift
      twig.setXYZ(index,x,y,z)
      const yaw=heading-spin*(1.-u)*PI
      view.set(cos(yaw),0,sin(yaw)).projectOnPlane(upPage).normalize()
      side.crossVectors(view,upPage)
      view.applyAxisAngle(side,(.39*cos(spin*TAU*u)-.46)*(1.-settle))
      side.applyAxisAngle(view,(1.-settle)*1.07*cos(17.*u+.25*spin))
      view.multiplyScalar(size)
      side.multiplyScalar(size*.732)
      ray.setXYZ(index,view.x,view.y,view.z)
      blade.setXYZ(index,side.x,side.y,side.z)
    }
    for(const a of [twig,ray,blade]){
      a.clearUpdateRanges()
      a.addUpdateRange(fixed*3,loose.length*3)
      a.needsUpdate=true
    }
  }

  const wood=new THREE.BufferGeometry()
  wood.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  wood.setAttribute('bevel',new THREE.Float32BufferAttribute(bevel,3))
  wood.setAttribute('date',new THREE.Float32BufferAttribute(dates,2))
  wood.setAttribute('bark',new THREE.Float32BufferAttribute(bark,4))
  wood.setIndex(faces)
  wood.computeBoundingSphere()
  const leaves=new THREE.InstancedBufferGeometry()
  const ribs=[0,0,.047]
  const cut=[]
  // One folded palmate blade with five lobes and the two heel spurs.
  const tips=[[-1.846,.441],[-1.27,.775],[-.687,.923],[0,1],[.682,.911],[1.292,.782],[1.827,.428]]
  for(const [a,l] of tips) {
    for(const [delta,rise,fold] of [[-.269,.246,-.005],[-.145,.603,.021],[0,1,.06],[.145,.611,.019],[.256,.268,-.006]]) {
      ribs.push(sin(a+delta)*l*rise,cos(a+delta)*l*rise,fold-.065*rise*rise)
      const n=ribs.length/3-1
      if(n>1)cut.push(0,n,n-1)
    }
  }
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(ribs,3))
  for(const [name,arr,n] of [['twig',stem,3],['ray',dir,3],['blade',wing,3],['season',seasons,4]]){
    leaves.setAttribute(name,new THREE.InstancedBufferAttribute(new Float32Array(arr),n))
  }
  leaves.setIndex(cut)
  leaves.instanceCount=stem.length/3
  leaves.boundingSphere=new THREE.Sphere(point(0,.307,0),.721)
  return {wood,leaves,flutter,counts:{limbs:paths.size,blades:leaves.instanceCount,triangles:faces.length/3+leaves.instanceCount*cut.length/3}}
}
