import * as THREE from 'three'
import {FeatherMesh} from './owl-mesh.js'
import {clamp,range,mix,spline,circle,TAU,joint,dice,vec} from './etch.js'

const {sin,cos,PI,hypot,abs,pow,max,min}=Math
const quill=0xd09d57,dusk=0x653a21
const chalk=0xf6dfb1,buff=0xd8a567,umber=0x4f3021
function width(v){
  return (.21+.787*range(v,0,.307))*(1-.961*pow(v,9.66))**.371
}
// Each quill has a dorsal and a ventral face. Pale transverse bars
// fade into the warm covert spots as the shafts vanish under the mantle.
function feather(b,length,w,kind,index,r){
  const primary=kind===0,remex=kind<2,under=kind===5
  const N=remex?8:5,L=remex?21:8
  const offset=r()*.055,slant=.091*(r()-.5)
  const hue=r()<.19?0x8d5c37:r()<.38?0xb27b41:r()<.76?0xc08a50:0x9f6c45
  const bias=primary?.179:.057
  function blade(u,v,face){
    const k=2*u-1,edge=abs(k)
    const x=w*(k*width(v)*(1+bias*k)+slant*sin(PI*v)-.116*v*v)
    const y=face*(.0005+min(w,.032)*(.151*(1-edge**1.334)+.071*(1-edge))*(.794+.22*sin(v*PI)))+
      length*.042*sin(PI*v)-w*.119*k*edge
    const z=length*(v-.021*k*k*sin(v*PI)-.023*edge**1.379*range(v,.68,1))
    const bar=abs(cos(PI*(v*4.16-offset+.033*index+.164*k+.066*edge)))
    const shade=(.573+.408*range(v,.055,.693))*(.947-.388*edge**4+.209*max(0,1-6*edge))
    return [x,y,z,shade*(face>0?.97:1.09),bar]
  }
  for(const face of [1,-1]){
    b.surface((u,v,[x,y,z,k,bar])=>{
      if(v>.972)return face>0?buff:0xe3c595
      if(face<0||under)return remex&&v>.476&&bar<.247?0xab7e56:chalk
      if(!remex)return v>.851?0xe6b972:v>.691?dusk:hue
      if(abs(u-.5)>.431)return 0x805136
      if(bar<.297)return umber
      return v<.264?dusk:bar<.411?0x855131:hue
    },N,L,(u,v)=>blade(u,v,face),false,false,face>0)
  }
  function ridge(u,v,h=0){
    const [x,y,z]=blade(u,v,1)
    return [x,y+h,z]
  }
  b.line(remex?quill:buff,[[...ridge(.5,.019),.78],[...ridge(.5,.284,.0007),1.09],
    [...ridge(.5,.67,.0008),.734],[...ridge(.5,.946,.0004),.012]],remex?.00227:.00157,4,remex?8:5)
  if(remex){
    for(let j=0;j<3;j++){
      const t=.493+j*.131+r()*.039
      const x=j%2?.267:.67
      const k=.00236+r()*.0039
      b.oval(umber,...ridge(x,t,.0006),k,.0029,k*1.31,5,4)
      b.oval(chalk,...ridge(x,t-.005,.0027),k*.736,.0023,k*.971,5,4)
    }
  }else if(!under){
    const x=.257+.41*r(),j=.473+.168*r()
    b.oval(umber,...ridge(x,j,.0011),.0073,.0027,.0096,6,4)
    b.oval(chalk,...ridge(x,j-.019,.0031),.0044,.0027,.0056,6,4)
  }
}
const primaries=[[1.194,-.216],[1.257,-.151],[1.278,-.059],[1.261,.043],
  [1.221,.144],[1.159,.215],[1.087,.287],[1.002,.344],[.907,.407],[.82,.464],[.719,.493],[.618,.501]]
function profile(r){
  const specs=[]
  function add(kind,index,from,to,r0,r1,w0,w1,spread=.03){
    specs.push({kind,index,from:vec(...from),to:vec(...to),r0:vec(...r0),r1:vec(...r1),w0,w1,spread})
  }
  // A narrow, rounded hand fan and a row along the ulna. Closed positions
  // describe concentric rows on the outside of the flanks.
  for(let j=0;j<primaries.length;j++){
    const t=j/(primaries.length-1),[x,z]=primaries[j]
    const n=.0028*j
    add(0,j,
      [.071+n,-.042-.12*t,-.073+.14*t],[.016+.081*t,-.509+.114*t,.371-.273*t],
      [.835-.214*t,.042-.031*t,-.185+.119*t],[x,-.03+.045*t+.012*r(),z],
      .044+.005*t,.079+.007*t,.08)
  }
  for(let j=0;j<11;j++){
    const t=j/10
    add(1,j,[.092-.031*t,-.037-.089*t,-.093+.221*t],[.102-.096*t,-.297-.058*t,.063+.293*t],
      [.602-.497*t,.046-.072*t,-.109+.228*t],[.592-.519*t,.016-.068*t,.519-.03*t+.016*sin(t*PI)],
      .044,.053+.007*t,.063)
  }
  // Greater and lesser coverts conceal the root of each flight feather.
  for(let layer=0;layer<3;layer++)for(let j=0;j<17;j++){
    const t=j/16,v=layer*.5
    const x=.072+.817*t
    const z=-.019+.011*sin(TAU*t)-.153*t*t
    const q=.088+.029*sin(t*PI)-.036*t*t
    const y=.042+v*.037
    const angle=range(t,.484,1)
    const length=.37-.17*v
    const bias=-.153+.381*t
    add(2+layer,j,
      [q+.008*v,-.012-.007*layer,bias*.81],
      [.093+.021*sin(t*PI)-.057*t*t+.016*v,-.221+.097*v-.039*sin(PI*t)-.073*t+.009*r(),bias+.109-.101*v],
      [x,y+.039*t,z-.026*v],
      [x+.051+.241*angle*(1-.38*v),.033+.087*v+.018*t,
        z+length*(1-.593*angle)-.043*v],
      .0258-.001*layer,.054-.002*layer,.046)
  }
  for(let i=0;i<3;i++){
    const q=i/2
    add(4,17+i,
      [.096,-.012,-.123+.036*q],[.101,-.206,-.051+.068*q],
      [.635,.076,-.169+.056*q],[.883+.066*q,.083-.037*q,-.234+.076*q],.029,.045,.043)
  }
  return specs
}

// Two bones per feather carry its quill and the spring of its tip.
// Frame updates keep the entire layered train in a single skinned draw.
function* bind(b,segments,material,parent){
  const n=b.p.length/3
  const bones=[],indices=new Uint16Array(n*4),strengths=new Float32Array(n*4)
  for(const piece of segments){
    const root=new THREE.Bone(),tip=new THREE.Bone()
    const i=bones.length
    piece.bones=[root,tip]
    bones.push(root,tip)
    root.matrixAutoUpdate=tip.matrixAutoUpdate=false
    for(let j=piece.start;j<piece.stop;j++){
      const v=clamp(b.p[j*3+2]/piece.length)
      const k=range(v,.14,1)
      indices[4*j]=i; indices[4*j+1]=i+1
      strengths[4*j]=1-k; strengths[4*j+1]=k
    }
  }
  yield
  const g=b.geometry()
  g.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4))
  g.setAttribute('skinWeight',new THREE.BufferAttribute(strengths,4))
  const mesh=new THREE.SkinnedMesh(g,material)
  mesh.name='Primaries, secondaries and the three tiers of coverts'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  mesh.add(...bones)
  mesh.bind(new THREE.Skeleton(bones))
  mesh.boundingSphere=new THREE.Sphere(vec(.56,0,.05),1.16)
  parent.add(mesh)
  return mesh
}
const up=vec(),edge=vec(),tangent=vec(),a=vec(),c=vec(),bend=vec(),e=vec(),tip=vec(),axis=vec()
function flex(p,k,roll,twist){
  const q=max(0,p.x-.483)
  const h=p.y
  p.x-=q*(1-cos(k))
  p.y+=q*sin(k)
  p.y+=p.z*sin(roll)*(p.x+.094)+twist*q*q
  p.z+=q*(.068*sin(roll)-.052*twist)
  return p
}
function place(piece,reach,swing,twist,lag){
  const {from,to,r0,r1,kind,index,w0,w1,length,bones}=piece
  const t=reach
  const curve=sin(PI*t)
  const delay=kind<2?.524:.718
  a.copy(from).lerp(r0,t)
  c.copy(to).lerp(r1,t)
  a.y+=curve*(.067+.193*r0.x)
  c.y+=curve*(.057+.176*r1.x)-curve*delay*.128
  c.z+=curve*(.009+.166*r1.x)
  flex(a,swing,twist,lag*.93)
  flex(c,swing,twist,lag)
  // The primaries wait a moment behind the wrist when the hand reverses.
  const distal=range(r1.x,.541,1.34)
  const tipLag=(.051+.134*distal)*lag*t
  c.y+=tipLag*.351
  tangent.subVectors(c,a)
  const span=tangent.length()
  tangent.normalize()
  up.set(1-t+.052*t,.127*(1-t)+t,-.129+.084*t)
  up.x-=range(r1.x,.49,.91)*sin(swing)*t
  up.z-=sin(twist)*t
  edge.crossVectors(up,tangent).normalize()
  up.crossVectors(tangent,edge).normalize()
  const width=mix(w0,w1,t)/piece.width
  edge.multiplyScalar(width)
  tangent.multiplyScalar(span/length)
  bones[0].matrix.makeBasis(edge,up,tangent).setPosition(a)
  bend.copy(tangent).addScaledVector(up,tipLag/length)
  e.copy(edge).addScaledVector(up,.036*twist)
  tip.copy(a).addScaledVector(up,-.314*tipLag)
  bones[1].matrix.makeBasis(e,up,bend).setPosition(tip)
}
function boot(o,materials){
  // Small coverts wrap the rounded leading edge of the wing. Their
  // pale tips carry the barred pattern across the flexing elbow.
  const b=new FeatherMesh(),random=dice(6547)
  const keys=[[-.046,.019,.041,.014],[.001,.047,.084,.002],[.279,.058,.085,.008],
    [.629,.043,.076,.041],[.943,.042,.052,.018],[1.011,.012,.013,.026]]
  b.loft((u,v)=>v<.212?0xedc98e:0xbb8453,keys,21,14)
  for(let j=0;j<6;j++)for(let i=0;i<13;i++){
    const a=TAU*(i+.5*(j%2))/13
    const start=.034+.132*j+.024*random()+.013*sin(a)
    const points=[0,.25,.5,.75,1].map(v=>spline(keys,start+.257*v))
    const hue=random()<.44?0xd9995c:0xb88049
    function vane(u,v,k,l){
      const [y,xr,zr,z]=points[l]
      const q=a+(2*u-1)*.325*(.12+pow(max(.001,sin(PI*v)),.562))
      const h=.0013+.0047*v+.0042*sin(PI*u)
      return [(xr+h)*sin(q),y,z+(zr+h)*cos(q),.69+.372*v]
    }
    b.surface((u,v)=>v>.937?0xf4d59e:v>.74?0x7b4f2d:hue,4,4,vane,false,false,false)
    const [x,y,z]=vane(.5,.5,2,2)
    if((i+j)%2)b.oval(0xf2d7ab,x,y,z,.0025,.0093,.0025,5,4)
  }
  return b.mount(o,materials.plume,'Leading edge')
}
const start=vec(),elbow=vec(),wrist=vec(),axisY=vec(0,1,0)
function humerus(mesh,p,q,level){
  axis.subVectors(q,p)
  mesh.position.copy(p)
  mesh.scale.set(level,axis.length(),level)
  mesh.quaternion.setFromUnitVectors(axisY,axis.normalize())
}
export function* makeWing(parent,materials,side) {
  const group=joint(parent,side>0?'Right wing':'Left wing')
  group.scale.x=side
  const r=dice(197+side)
  const b=new FeatherMesh(),pieces=profile(r)
  let n=0
  for(const piece of pieces){
    if(n++%9===0)yield
    const {r0,r1,w0,w1,kind,index}=piece
    piece.start=b.p.length/3
    piece.length=r0.distanceTo(r1)
    piece.width=(w0+w1)*.5
    feather(b,piece.length,piece.width,kind,index,r)
    piece.stop=b.p.length/3
  }
  yield
  yield* bind(b,pieces,materials.plume,group)
  yield
  const arm=boot(group,materials)
  yield
  const fore=boot(group,materials)
  const contact=joint(group,'Outer quills')
  function pose(x,y,z,reach,stroke,swing,twist,lag){
    group.position.set(side*x,y,z)
    group.rotation.z=side*stroke
    const t=reach,knee=sin(PI*t)
    start.set(0,.011,-.012)
    elbow.set(mix(.046,.292,t),mix(-.164,-.014,t)+.127*knee,mix(.145,.063,t))
    wrist.set(mix(.068,.667,t),mix(-.003,.067,t)+.204*knee,mix(-.091,-.17,t))
    flex(wrist,swing,twist,lag)
    humerus(arm,start,elbow,.839+.157*t)
    humerus(fore,elbow,wrist,.732+.216*t)
    for(const piece of pieces) {
      place(piece,reach,swing,twist,lag)
      if(piece===pieces[2])contact.position.copy(c)
    }
  }
  return {group,contact,pose}
}
export function* makeTail(parent,materials){
  const b=new FeatherMesh(),pieces=[],r=dice(54811)
  for(let i=0;i<11;i++){
    const a=2*i/10-1
    const piece={
      index:i,kind:1,from:vec(.046*a,.023,0),to:vec(.119*a,-.218,.272-.031*abs(a)),
      r0:vec(.057*a,.023,0),r1:vec(.211*a,-.381+.079*a*a,.114),
      w0:.032,w1:.046,width:.039,length:.448,start:b.p.length/3
    }
    feather(b,piece.length,piece.width,1,i,r)
    piece.stop=b.p.length/3
    pieces.push(piece)
  }
  const tail=joint(parent,'Fan of tail feathers',0,.283,.091)
  yield* bind(b,pieces,materials.plume,tail)
  return (spread,opening,yaw)=>{
    for(const p of pieces){
      a.copy(p.from).lerp(p.r0,spread)
      c.copy(p.to).lerp(p.r1,spread)
      tangent.subVectors(c,a)
      const k=tangent.length()
      tangent.normalize()
      up.set(0,1,1)
      edge.crossVectors(up,tangent).normalize()
      up.crossVectors(tangent,edge).normalize()
      tangent.multiplyScalar(k/p.length)
      edge.multiplyScalar(mix(.032,.046,spread)/p.width)
      for(const q of p.bones)q.matrix.makeBasis(edge,up,tangent).setPosition(a)
    }
    tail.rotation.x=opening
    tail.rotation.y=yaw
  }
}
