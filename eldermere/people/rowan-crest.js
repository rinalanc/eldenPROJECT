import * as THREE from 'three'
import {TAU, mix, range, dice, spline, shapes} from './etch.js'
import {RowanMesh, coat, hair, bay, black, dye, hill} from './rowan-tools.js'
import {soften,coatFlow} from './rowan-coat.js'

const {sin,cos,abs,PI}=Math
// The rings climb across a sloping section. The crest rises faster than
// the throat. At the poll the last two rings tuck inside the cheek.
const cervical=[
  [1.488,.13,-.727,.292,.245],[1.56,.132,-.793,.288,.224],
  [1.638,.135,-.857,.275,.203],[1.718,.131,-.916,.246,.182],
  [1.784,.124,-.978,.215,.166],[1.845,.105,-1.033,.186,.148],
  [1.895,.085,-1.077,.154,.134],[1.927,.066,-1.111,.122,.11],
  [1.947,.048,-1.139,.087,.081],[1.946,.018,-1.161,.04,.035]
]

function contour(a,foot){
  const s=sin(a),c=cos(a)
  return [[...foot,.94],...cervical.map(([h,p,z,r,w],i)=>{
    const t=(i+1)/cervical.length
    const ridge=hill(c,.173-.54*t,.36)*hill(t,.42,.35)
    const arch=hill(c,.49-.17*t,.215)*hill(t,.45,.39)
    const throat=hill(c,-.744+.114*t,.146)*hill(t,.24,.444)
    const hollow=hill(c,-.457+.19*t,.182)*hill(t,.489,.361)
    const root=hill(t,.124,.114)*hill(c,-.15,.36)
    const muscle=.86*ridge+.53*arch+.64*throat-.87*hollow-.49*root
    const groove=hill(c,.919,.122)*hill(t,.364,.276)
    const x=w*s*(1+.062*muscle-.169*groove-.079*c)
    const y=h+c*p+.017*ridge-.005*hollow
    const value=.931+.168*c+.153*muscle-.186*groove+.032*cos(4*a+t*8)
    return [x,y-1.36,z+r*c+.56,value]
  })]
}

function tresses(b,point,roots) {
  const rand=dice(45193)
  const marks=[]
  function tuft(color,path,radius,n,m,flat,axis,start,end){
    const from=b.count
    b.cut(hair).line(color,path,radius,n,m,false,flat,axis)
    for(let i=from;i<b.count;i++){
      const v=b.uv[2*i+1]
      roots[i]=mix(start,end,v*v)
      marks[i]=v
    }
  }
  const comb=Array.from({length:14},(_,i)=>{
    const t=i/13
    const [x,y,z]=point(.035+.851*t,0)
    const root=range(t,.284,.019)
    return [x-.012*sin(4.63*t),y+.004-.042*root,z+.009-.029*root,.16+.83*range(t,0,.189)*range(t,1,.716)]
  })
  const core=b.count
  tuft(black,comb,.064,10,36,.776,[1,0,0],.08,.98)
  for(let i=core;i<b.count;i++){
    roots[i]=.035+.851*marks[i]
    marks[i]=0
  }
  // A slim dark undercoat ties the parted locks to the nuchal ridge.
  // A short wedge of flyaway hairs straddles the little dip between
  // the first lock and the withers, even as the neck tucks downward.
  for(let i=-4;i<=4;i++){
    const side=i<0?-1:1,t=abs(i)/4
    const from=.198-.011*t,end=.047+.041*t
    const path=[]
    for(let j=0;j<6;j++){
      const f=j/5
      const [x,y,z]=point(mix(from,end,f),i*.069*(.44+f))
      path.push([x+.009*side*f,y+.011-.101*f*f,z+.009-.028*f,.03+.913*sin(PI*(.096+.904*f))])
    }
    tuft(i%2===0?black:0x372229,path,.021,4,6,.79,[1,0,0],from,end)
  }
  const mantle=b.count
  b.cut(hair).surface(0x251a1e,40,9,(u,v)=>{
    const f=.073+.745*u
    const a=(v-.224)*1.39*(.7+.28*range(f,.058,.264)+.127*cos(44*f))
    const q=f-v*v*range(f,0,.238)*.12
    const [x,y,z]=point(q,a)
    const r=-.047+.058*range(v,.871,.413)*range(v,.0,.125)*range(u,0,.079)*range(u,1,.91)
      -.019*range(v,.531,.835)*(.92+.24*sin(19.73*u))
    return [x+sin(a)*r,y+cos(a)*r,z+cos(a)*r,.78+.157*sin(91.2*u+v)]
  },false)
  for(let i=mantle;i<b.count;i++){
    const t=b.uv[2*i+1],f=.073+.745*(b.uv[2*i]-hair)
    roots[i]=f-t*t*range(f,0,.238)*.12
    marks[i]=.33*t
  }
  // Each lock is laid onto a different arc of the neck. Longer falls on
  // the near side are interleaved with short locks blowing over the crest.
  for(let i=0;i<34;i++) {
    const f=.078+.768*(i+.29*rand())/34
    const side=(i%5===1||i%7===0)?-1:1
    const reach=range(f,.0,.247)
    const width=.62+.42*reach
    const end=f-(.12+.156*rand())*reach*(side<0?.73:1)
    const angle=(.814+.436*rand()+.411*reach)*(side<0?.835:1)
    const roll=(.76+.28*rand())*PI
    const wave=.011+.018*rand()
    const path=[]
    for(let k=0;k<=7;k++){
      const u=k/7,p=u*u
      const a=angle*u-.135*(1-u)
      const v=mix(f,end,p)+.021*sin(roll*u*2)
      const [x,y,z]=point(v,a*side)
      const curve=.88+.22*sin(4.14*u+i*.377)
      const lift=.021+.019*sin(PI*u)+.012*rand()
      const taper=range(u,1.015,.38)**.74
      path.push([x+side*(sin(a)*lift+.024*u+.013*sin(4*u+i*.841)*u),
        y+lift*cos(a)+.018*(1-u)-.047*p*reach,
        z+lift*cos(a)*.64+wave*sin(roll*u*2)+.076*p*reach,
        (.647+.424*sin(PI*u))*curve*taper])
    }
    const color=i%5===2?0x372323:i%3?0x21191c:0x2b1d1d
    tuft(color,path,.048*width,6,11,.463,[0,.61,-.793],f,end)
    const glint=i%6===0?0x764439:i%3===1?0x523029:0x3c2625
    const wisp=path.map(([x,y,z,r],j)=>{
      const t=j/7
      return [x+side*(.008+.012*sin(t*PI)),y+.012*(1-t)-t*t*.014,
        z+.013*sin(3.57*t-.43)+.009,r*(.63+.31*sin(PI*t))]
    })
    tuft(glint,wisp,.009+.004*rand(),4,9,.62,[0,.52,-.82],f,end)
    if(i%2===0) {
      const loose=path.map(([x,y,z,r],j)=>{
        const t=j/7
        return [x+side*(.015+.028*t*t),y+.011*(1-t)-.012*t,
          z+.019*cos(5.1*t+i*.47)+.031*t,r*(.61+.54*sin(PI*t))]
      })
      tuft(i%4?0x28191b:0x482b27,loose,.0096,4,9,.519,[0,.52,-.82],f,end)
    }
  }
  return marks
}

export function buildCrest(parent,mat,patch,torso) {
  const {edge,angle}=patch
  const b=new RowanMesh(),n=edge.length,m=30
  const base=parent.position.toArray()
  const p=torso.geometry.attributes.position
  const rim=edge.map(i=>[p.getX(i)-base[0],p.getY(i)-base[1],p.getZ(i)-base[2]])
  const sections=rim.map((r,i)=>contour(angle(i),r))
  const point=(f,a)=>{
    const t=(a/TAU-5/n+2)%1
    return spline(contour(a,spline(rim,t,true)),f)
  }
  b.cut(coat).surface((u,v)=>dye(bay,0x693026,.36*range(v,.541,.92)),n,m,
    (u,v,i)=>spline(sections[i],v))
  const roots=new Array(b.count)
  for(let i=0;i<b.count;i++)roots[i]=b.uv[2*i+1]
  const first=b.count
  const tips=tresses(b,point,roots)
  // Settle the low end of the mane onto the relaxed shoulder seam.
  for(let k=3*first;k<b.p.length;k+=3){
    const w=range(b.p[k+2]+base[2],-.692,-.372)*range(b.p[k+1]+base[1],1.407,1.63)
    b.p[k+1]-=.076*w
    b.p[k+2]-=.026*w
  }
  const g=b.geometry()
  for(let i=0;i<n;i++)g.attributes.color.copyAt(i,torso.geometry.attributes.color,edge[i])
  soften(torso.geometry,patch,g,0,1,base)
  coatFlow(g,0,first,base)
  patch.skin=g
  patch.length=first
  const index=new Uint16Array(b.count*4),weight=new Float32Array(b.count*4)
  for(let i=0;i<b.count;i++){
    const free=range(roots[i],.008,.356)
    index[i*4+1]=1
    weight[i*4]=free
    weight[i*4+1]=1-free
  }
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(index,4))
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weight,4))
  const mesh=new THREE.SkinnedMesh(g,mat)
  const free=new THREE.Bone(),held=new THREE.Bone()
  free.name='Neck'
  held.name='Shoulder seam'
  mesh.name='Crest and mane'
  mesh.add(free,held)
  mesh.bind(new THREE.Skeleton([free,held]))
  mesh.receiveShadow=mesh.castShadow=true
  mesh.boundingSphere=g.boundingSphere.clone()
  mesh.boundingSphere.radius+=.36
  parent.add(mesh)
  // Phase varies both along the crest and along the length of a strand.
  // A fourth target lets gravity keep pulling down as the mare lowers her head.
  const locks=shapes(mesh,
    (x,y,z,i)=>{
      const k=i<first?0:range(tips[i],.106,1)
      return [Math.sign(x)*k*.029,.046*k,.129*k]
    },
    ...[0,PI*.5].map(phase=>(x,y,z,i)=>{
      if(i<first)return [0,0,0]
      const k=range(tips[i],.088,1)
      const a=phase+roots[i]*8.25-2.8*k
      return [k*.019*sin(a),k*.035*cos(a),k*.034*sin(a)]
    }),
    (x,y,z,i)=>{
      const k=i<first?0:range(tips[i],.075,.986)
      return [Math.sign(x)*.011*k,-.039*k,-.121*k]
    })
  return {locks,flex(){
    held.quaternion.copy(parent.quaternion).invert()
    locks[3]=-sin(parent.rotation.x)
  }}
}

// The dock leads the motion. Around the core are offset, flattened lengths
// of hair with different weights and uneven ends.
export function train(body,mat) {
  const b=new RowanMesh(),rand=dice(17347)
  const guide=[
    [0,.004,-.038,.047,.038],[.004,.008,.033,.062,.047],[.012,-.046,.103,.071,.054],
    [.018,-.145,.145,.085,.059],[.016,-.293,.173,.091,.067],
    [.002,-.472,.192,.094,.072],[-.025,-.647,.213,.104,.074],
    [-.031,-.81,.24,.112,.077],[-.019,-.952,.259,.113,.076],
    [.002,-1.09,.269,.098,.062],[.017,-1.202,.294,.071,.043],[.01,-1.303,.314,.047,.032]
  ]
  b.cut(hair).surface(black,15,23,(u,v)=>{
    const [x,y,z,w,d]=spline(guide,v*.944)
    const a=u*TAU+.13*sin(v*4)
    const taper=.91*range(v,1.012,.826)
    return [x+w*sin(a)*taper,y,z+d*cos(a)*taper,.83+.154*sin(a*5+v*7)]
  },true,false,true)
  // The dock is a curved, hair-covered root. Its shorter outer hairs
  // overlap the moving train, with the centre rising higher off the coat.
  for(let i=-8;i<=8;i++){
    const s=i/8,r=abs(s),q=1-r*r
    const offset=.006*cos(i*4.1)
    const path=[
      [.037*s,-.027,-.107,.292],
      [.057*s,.026+.014*q,-.068,.76],
      [.073*s,.046+.022*q+offset,-.017,1],
      [.081*s,.029+.041*q+offset,.044,.957],
      [.091*s,-.029+.045*q,.122+.022*q,.891],
      [.103*s,-.134+.025*q,.146+.059*q,.53],
      [.097*s+.014*sin(i*3.1),-.221-.096*q,.158+.071*q,.012]
    ]
    const c=i%3===0?0x412625:i%2===0?0x281c1d:0x1e181c
    b.line(c,path,.018,5,9,false,.753,[1,0,0])
    if(i%2) {
      const hairs=path.map(([x,y,z,w],j)=>[x+.002*s,y+.011*(1-j/7),z+.003*j,w])
      b.line(i%3?0x63392c:0x3d2424,hairs,.0037,3,8,false,.6,[1,0,0])
    }
  }
  for(let i=0;i<21;i++){
    const a=TAU*(i+rand()*.42)/21
    const end=.883+.117*rand()
    const shift=rand()-.5
    const offset=.67*rand()+.482
    const marks=[]
    for(let j=0;j<=10;j++){
      const v=j*.1,t=v*end
      const [x,y,z,w,d]=spline(guide,t)
      const twist=a+.176*sin(v*5.6+i*.316)+v*v*shift*1.4
      const edge=.131*sin(6.9*v+a*4)+.945
      const flex=range(v,.353,1)
      const stretch=(.56+.59*range(v,0,.31))*range(v,1.008,.69)**.56
      marks.push([x+sin(twist)*w*edge+.086*flex*shift,
        y+.009*cos(a)*v,z+cos(twist)*d*edge+.058*flex*sin(a*5.7+v*4),
        stretch*offset])
    }
    const axis=[cos(a),0,-sin(a)]
    b.line(i%4?0x241a1c:0x332020,marks,.033,6,19,false,.56,axis)
    const silk=marks.map(([x,y,z,r],j)=>{
      const t=j*.1,w=.017+.008*cos(a*3+t*6)
      return [x+w*sin(a)+.022*t*t*cos(a*8.1),y-.04*t*t,z+w*cos(a)+.012*t*cos(7*t+a),r]
    })
    b.line(i%5===0?0x633830:i%3?0x422725:0x2a1c20,silk,.008,4,15,false,.47,axis)
    if(i%2===0){
      const outer=silk.map(([x,y,z,r],j)=>[x+.014*sin(a+j*.286),y+.027*j*.1,z+.009+.012*cos(a),r])
      b.line(i%4?0x422a28:black,outer,.0046,3,15,false,.71,axis)
    }
  }
  const swish=b.mount(body,mat,'Tail')
  swish.position.set(0,1.408,.855)
  const wave=shapes(swish,
    (x,y,z)=>[range(y,-.13,-1.218)*.335,0,0],
    (x,y,z)=>[0,.069*range(y,-.41,-1.247),.172*range(y,-.416,-1.258)],
    ...[0,PI*.5].map(phase=>(x,y,z)=>{
      const f=range(y,-.067,-1.229)
      const a=phase+y*5.337+x*6.02
      return [.083*f*sin(a),.053*f*cos(a),.068*f*sin(a+.413)]
    }))
  return {swish,wave}
}
