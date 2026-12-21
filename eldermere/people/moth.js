import * as THREE from 'three'
import { Etch, TAU, circle, clamp, dice, joint, mix, range, shapes, spline, vec } from './etch.js'
import { roseWings } from './glass.js'

const {sin,cos,PI,max,min,sqrt,abs,pow}=Math
const soot=0x241816,ebony=0x180f16,red=0x7d351c,twig=0x552b1b
const fox=0xab6637,cream=0xf6bd77,seed=0xc78845,fur=0x9f632f,sorrel=0x78472a
const gilt=0xd89e48,brass=0xb16f2b
const tufts=[sorrel,fur,fox,seed,0xc18043,0xb57138,0xdc9e5a,0x995323,0x93562e]
const section=(row,a,r=1)=>{
  const [z,rx,ry,y,g]=row
  return [rx*sin(a)*r,y+ry*cos(a)*r,z,g]
}
const brush=(count,f)=>Array.from({length:count+1},(_,j)=>f(j/count,j))

// A velvet cuticle and a second irregular nap. The tufts have a ridge
// and two tapered flanks, like overlapping gouge marks under raking light.
function velvet(b,keys,n,m,density,size,rand,trim=0) {
  const rows=brush(m,t=>spline(keys,t))
  b.surface((u,v)=>v>.361&&v<.502?fur:sorrel,n,m,(u,v,i,j)=>{
    const a=TAU*u
    const p=section(rows[j],a,1+.017*sin(a*11+v*17)+.019*sin(a*8-v*15))
    p[3]*=(.811+.216*cos(a))*(1+.089*sin(a*23-v*8))
    return p
  },true,false,true)
  for(let j=0;j<density;j++) {
    const a=rand()*TAU
    const u=.048+.807*rand()
    const row=spline(keys,u)
    if(trim&&cos(a)>.41&&row[0]>.056&&row[0]<.586&&rand()<.7)continue
    const tuft=tufts[Math.floor(rand()*tufts.length)]
    const width=(.022+.064*rand())*size
    const fade=clamp(row[1]/.29,.322,1)
    let length=(.113+.094*rand())*size*fade
    if(trim&&row[0]>.106&&cos(a)>.38)length*=.47
    const swept=.063*size*(rand()-.5)-.027*sin(a)
    const root=section(row,a,.964+.031*rand())
    const progress=1/(keys.at(-1)[0]-keys[0][0])
    const end=section(spline(keys,min(.995,u+length*progress*.76)),a,1)
    const fluff=(.067+.073*rand())*sqrt(size)*fade
    const gain=(.684+.522*rand())*(.81+.23*cos(a))*row[4]
    const start=b.uv.length
    b.surface(tuft,2,2,(v,t)=>{
      const dx=(v-.5)*2*width*(1-.975*t)+swept*t
      const h=(.46+.58*sin(PI*t))*(1-.23*abs(v-.5))*fluff-.012
      const x=mix(root[0],end[0],t)+sin(a)*h+dx*cos(a)
      const y=mix(root[1],end[1],t)+cos(a)*h-dx*sin(a)
      const z=root[2]+length*t
      return [x,y,z,gain*(.713+.422*t)*(v===.5?1.158:.826)]
    },false,false,true)
    for(let i=start;i<b.uv.length;i+=2) {
      b.uv[i]=a/TAU+(b.uv[i]-.5)*width*.16
      b.uv[i+1]=u+b.uv[i+1]*length*progress
    }
  }
}

function breast(parent,paint,rand) {
  const b=new Etch(),belt=new Etch()
  const shape=[[-1.07,.152,.21,.097,.487],[-.918,.391,.442,.061,.853],[-.662,.601,.582,.042,1.27],
    [-.343,.651,.623,.009,1.127],[-.042,.566,.533,-.031,.996],[.201,.468,.471,-.039,.855],
    [.403,.409,.396,-.039,.77],[.537,.402,.371,-.039,.844],[.724,.269,.28,-.024,.483]]
  velvet(b,shape,32,23,682,1.049,rand,1)
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++)b.oval(twig,.431*side,-.171,-.444+i*.354,.149,.233,.213,12,8)
    // The narrow braided girth encircles the space just behind the ruff.
    belt.line(twig,[[side*.11,.471,.053],[side*.339,.342,.067],[side*.482,.091,.09],
      [side*.509,-.124,.123],[side*.382,-.347,.141],[side*.154,-.518,.142]],
      .066,7,15,false,1.07,[0,0,1])
    for(const z of [-.052,.059]) {
      belt.line(brass,[[side*.122,.494,.06+z],[side*.338,.375,.074+z],[side*.51,.103,.09+z],
        [side*.548,-.114,.127+z],[side*.408,-.351,.144+z],[side*.167,-.554,.136+z]],
        .012,5,18)
    }
    // The reins are short loops. In flight the gloves close over them.
    const loop=[[.18,.477,.118],[.221,.591,.034],[.246,.637,-.074],
      [.283,.646,-.182],[.312,.559,-.264],[.316,.499,-.304]].map(([x,y,z])=>[side*x,y,z])
    belt.line(red,loop,.033,7,18)
    belt.line(gilt,loop.map(([x,y,z])=>[x+.023*side,y+.011,z]),.008,4,18)
    for(const z of [.076,-.243])belt.oval(brass,.281*side,.521,z,.047,.042,.054,8,5)
    for(const k of [-1,1]) {
      const v=k*.012
      belt.line(sorrel,[[side*.301,.286,.486+v],[side*.415,.196,.495+v],
        [side*.46,.08,.488+v],[side*.471,-.07,.411+v]],.013,4,10)
    }
  }
  b.mount(parent,paint.body,'Mantle of russet velvet')
  belt.oval(twig,0,.367,.411,.364,.079,.344,18,9,-.15)
  belt.oval(red,0,.419,.427,.312,.073,.324,18,9,-.116)
  belt.loop(seed,circle(27,a=>[.279*sin(a),.459+.026*cos(a),.427+.285*cos(a)]),.012,5,28)
  belt.mount(parent,paint.metal,'The little bridle of Saint Orra')
}

function abdomen(parent,paint,rand) {
  const links=[]
  const sizes=[.462,.537,.546,.497,.431,.363,.265,.167]
  for(let j=0;j<8;j++) {
    const s=sizes[j]
    const pitch=j/7
    const len=.362-.091*pitch
    const link=joint(links.at(-1)||parent,'Abdominal ring '+(j+1),0,j?.002:-.084,j?.341-.084*pitch:.513)
    const b=new Etch()
    const keys=[[-.148,.69*s,.62*s,-.011,.333],[-.072,.86*s,.756*s,0,.571],
      [.022,.98*s,.806*s,0,1.214],[len*.47,s,.829*s,0,1.028],[len*.798,s*.959,s*.751,0,.712],
      [len*.941,s*.766,s*.711,0,.48],[len,s*.479,s*.499,0,.289]]
    if(j===7)keys.push([len+.139,.012,.008,-.046,.428])
    velvet(b,keys,j<4?19:16,11,75-j*5,.73-.031*j,rand)
    b.loop(soot,circle(22,a=>[s*.895*sin(a),.734*s*cos(a),len*.833+.032*cos(a*3)]),.017,5,24)
    if(j<7)for(const side of [-1,1]){
      b.oval(ebony,s*.973*side,-.064,len*.37,.021,.067,.049,7,5)
      b.oval(cream,s*.992*side,-.042,len*.29,.012,.023,.014,6,4)
    }
    b.mount(link,paint.body,'Chestnut and sable scales')
    links.push(link)
  }
  return links
}

function plume(parent,mat,side) {
  const root=joint(parent,'Antenna',.137*side,.233,-.163)
  root.scale.x=side
  const b=new Etch()
  const path=[[0,0,0,1.3],[.078,.226,-.294,1.074],[.279,.408,-.598,.887],
    [.614,.56,-.928,.734],[.932,.67,-1.259,.568],[1.144,.704,-1.597,.433],
    [1.231,.681,-1.84,.176],[1.263,.653,-1.932,.021]]
  b.line(twig,path,.027,7,38)
  b.line(cream,path.map(([x,y,z,w])=>[x-.009*w,y+.021*w,z,w]),.008,4,31)
  for(let k=0;k<27;k++) {
    const q=(k+.262)/27.74
    const [x,y,z]=spline(path,q)
    const [dx,dy,dz]=spline(path,min(1,q+.031))
    const forward=vec(dx-x,dy-y,dz-z).normalize()
    const normal=vec(-forward.z,.919,forward.x).normalize()
    for(const s of [-1,1]) {
      const width=pow(sin(q*PI),.817)*(.186+.107*(1-q))*(s>0?1:.866)
      const at=(t,d)=>[x+forward.x*d+normal.x*s*t,y+forward.y*d+normal.y*t*s+.057*t,
        z+forward.z*d+normal.z*s*t]
      const f=width*(1+.094*sin(k*3.99))
      const ps=[[0,-.012,.471],[.34,.176,1.061],[.686,.413,.824],[.926,.725,.418],[1,.984,.023]]
      b.line(k%3===0?seed:fur,ps.map(([a,d,w])=>[...at(a*width,d*f),w]),.0227,4,5,false,.871)
      if(k%2===0)b.line(cream,ps.slice(1).map(([a,d,w])=>{
        const [i,j,l]=at(a*width,d*f)
        return [i,j+.009,l,w]
      }),.006,4,4)
    }
  }
  const feathers=b.mount(root,mat,'Pectinate antenna',false)
  const weights=shapes(feathers,
    (x,y,z)=>[-.232*z*z/4,.116*x,-.066*x],
    (x,y,z)=>[.034*z,.074*z*z,.109*x],
    (x,y,z)=>[.036*x*sin(6*z),.039*x*sin(z*9),.01*z])
  return {root,weights,side}
}

function crown(parent,paint,rand) {
  const head=joint(parent,'Head of the Glasswing',0,.054,-.994)
  const b=new Etch(),face=new Etch(),glow=new Etch()
  velvet(b,[[-.51,.117,.113,0,.533],[-.371,.358,.297,.019,.96],
    [-.184,.427,.361,.037,1.124],[.067,.453,.368,.058,.846],[.223,.29,.184,.017,.551]],
    21,14,197,.745,rand)
  for(const side of [-1,1]) {
    const x=.304*side,y=.065,z=-.272
    face.oval(soot,x,y,z,.228,.257,.224,22,14,-.36)
    face.oval(ebony,x+.013*side,y-.012,z-.01,.213,.246,.224,20,14,-.314)
    // The lenses are domed. Tiny ocelli break the edge of the high light.
    for(let i=0;i<11;i++)for(let j=0;j<8;j++) {
      const a=(j-3.5)*.217+.087*(i%2)
      const d=(i-5)*.211
      const r=.218*cos(a)
      const h=.005+.004*max(0,cos(d))
      const col=rand()>.53?0x543422:0x3d2120
      face.oval(col,x+side*(.02+r*cos(d+.286)),y-.012+.247*sin(a),z-.01+r*sin(d+.286),h,h,h,4,3)
    }
    face.line(gilt,[[x-.031*side,y+.209,z-.134,.07],[x+.079*side,y+.204,z-.141,.724],
      [x+.163*side,y+.16,z-.107,1],[x+.207*side,y+.061,z-.089,.562],
      [x+.217*side,y-.019,z-.058,.046]],.028,6,15)
    glow.oval(0xffce76,x+.136*side,y+.175,z-.091,.036,.03,.03,8,5)
    glow.oval(0xef9d40,x+.204*side,y+.082,z+.071,.016,.015,.015,6,4)
    b.line(twig,[[.084*side,-.065,-.293,1],[.123*side,-.148,-.411,.79],
      [.122*side,-.202,-.549,.74],[.099*side,-.164,-.625,.247]],.072,8,9)
    b.oval(fur,.119*side,-.169,-.465,.069,.084,.101,9,6,.133)
  }
  const curl=brush(36,t=>{
    const a=t*TAU*2.271,r=.114*(1-.879*t)
    return [.016*sin(2*a),-.256+cos(a)*r,-.446-sin(a)*r,1-.784*t]
  })
  face.line(brass,curl,.022,5,48)
  b.mount(head,paint.body,'Labial palps and mane')
  face.mount(head,paint.metal,'Compound eyes')
  glow.mount(head,paint.light,'Two catches of candlelight',false)
  const plumes=[plume(head,paint.metal,-1),plume(head,paint.metal,1)]
  return {head,plumes}
}

const axis=vec(0,1,0),span=vec(),end=vec(),pole=vec(),knee=vec(),segment=vec()
function limb(parent,paint,j,side) {
  const a=new Etch(),b=new Etch(),d=new Etch()
  a.loft(sorrel,[[0,.072,.058],[.131,.108,.106],[.267,.118,.095],[.413,.091,.083],
    [.799,.063,.061],[.926,.063,.071],[1,.041,.051]],9,11)
  a.oval(twig,0,.973,0,.091,.084,.094,10,6)
  b.loft(twig,[[0,.067,.049],[.126,.077,.064],[.389,.054,.049],[.862,.037,.038],[1,.039,.038]],8,9)
  for(let k=0;k<6;k++) {
    const y=.316+.108*k
    b.line(k%2?sorrel:seed,[[.036*side,y,.002],[.071*side,y+.026,-.009,.76],
      [side*(.127+.007*k),y+.102,.002,.026]],.012,4,4)
  }
  for(const s of [-1,1])b.line(sorrel,[[0,.813,.023*s],[.046*side,.937,s*.077,.371],
    [.062*side,1.151,.094*s,.018]],.021,4,5)
  d.line(soot,[[0,0,0],[side*.034,-.03,-.066],[side*.053,-.079,-.153,.736],
    [side*.083,-.107,-.24,.53],[side*.109,-.118,-.32,.311]],.049,6,10)
  for(let k=0;k<4;k++)d.oval(fox,side*(.026+.017*k),-.036-.021*k,-.071-.064*k,.043-.005*k,.038-.004*k,.037,7,4)
  for(const s of [-1,1])d.line(brass,[[.083*side,-.108,-.232,.887],
    [(s*.036+.123)*side,-.097,-.298,.618],[(s*.058+.14)*side,-.139,-.362,.073]],.02,5,5)
  const thigh=a.mount(parent,paint.body,'Foreleg')
  const shank=b.mount(parent,paint.metal,'Tibia')
  const foot=d.mount(parent,paint.metal,'Hooked tarsus')
  const hip=vec([.426,.429,.348][j]*side,-.276,[-.578,-.143,.314][j])
  const rest=vec([1.037,1.471,1.239][j]*side,-.998,[-1.374,-.256,1.241][j])
  const folded=vec([.531,.598,.426][j]*side,-.62,[.239,.882,1.478][j])
  const line=(mesh,x,y)=>{
    mesh.position.copy(x)
    segment.subVectors(y,x)
    mesh.scale.y=segment.length()
    mesh.quaternion.setFromUnitVectors(axis,segment.normalize())
  }
  function pose(t,fly,wing,weight,bob) {
    const power=range(fly,.066+.043*j,.921+.033*j)
    end.lerpVectors(rest,folded,power)
    const tip=sin(t*2.21+side+j*1.18)
    end.y+=power*(.074*tip-.11*wing)-bob*(1-power)+weight*(1-power)*.038
    end.x+=side*.084*power*tip
    const aim=span.subVectors(end,hip),gap=aim.length()
    aim.normalize()
    const f=.659+.041*j,h=.829+.029*j
    const d=.5*(gap+(f*f-h*h)/max(.02,gap))
    const rise=sqrt(max(.009,f*f-d*d))
    pole.set(side*(1-.08*power),.68-.826*power,[-1,.021,.821][j]-.423*power)
    pole.addScaledVector(aim,-aim.dot(pole)).normalize()
    knee.copy(hip).addScaledVector(aim,d).addScaledVector(pole,rise)
    line(thigh,hip,knee);line(shank,knee,end)
    foot.position.copy(end)
    foot.rotation.set(.391*power,side*mix([-.493,-1.413,-2.321][j],-2.968+.107*tip,power),.103*tip*power)
  }
  return pose
}

export function glasswing(parent,ink) {
  const root=joint(parent,'The cathedral moth')
  const thorax=joint(root,'Thorax')
  root.rotation.order='YXZ'
  const material=(kind,hatch=.87)=>ink({color:0xffffff,kind,vertexColors:true,hatch,scale:.921,side:THREE.DoubleSide})
  const paints={body:material('moth'),metal:material('gold',.77),glass:material('glasswing',.887),
    light:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})}
  const rand=dice(3726)
  breast(thorax,paints,rand)
  const {head,plumes}=crown(thorax,paints,rand)
  const links=abdomen(thorax,paints,rand)
  const limbs=[]
  for(let i=0;i<3;i++)for(const s of [-1,1])limbs.push(limb(thorax,paints,i,s))
  const wings=roseWings(thorax,paints)
  const {tips,roundels}=wings
  const seat=joint(thorax,'Saddle of the Glasswing',0,.533,.427)
  function pose(t,phase,effort,perch,bank,wind,fly,load,awake,sail=0) {
    const inhale=.62*sin(1.942*t)+.38*sin(3.87*t-.17)
    const pulse=sin(phase-.18)
    const bob=thorax.position.y=.026*inhale-.119*load*(1-fly)-.023*effort*pulse
    head.position.y=.054+.116*sail
    head.rotation.set(.102*sail+.051*inhale+.088*effort*cos(phase-.37)+.208*awake-.177-.137*load*(1-fly),
      -.339*bank-.243*sail+.091*sin(1.21*t)*perch+.035*sin(1.45*t+.377),.058*bank+.026*sin(t*2))
    for(let i=0;i<links.length;i++){
      const q=i*.397
      links[i].rotation.set((i?0:.024)+.015*wind+.021*inhale+effort*.036*sin(phase-q-.64),
        (i?.034:.097)*bank+.011*sin(t*2.77-q),.019*sin(t*2.26-q))
    }
    for(const {root:p,side,weights} of plumes) {
      const a=t*1.741+side
      p.rotation.set(-.236*wind+.188*sail+.09*awake+.031*inhale,.067*bank+.061*sin(a)*perch,.054*effort*cos(phase))
      weights[0]=.331*sin(a+2.671)+.276*wind+.256*bank*side
      weights[1]=.269*cos(a*1.381)+.198*effort*cos(phase-.83)
      weights[2]=.481*wind*sin(t*9.72+side)+.39*effort*cos(phase)
    }
    for(const poseLeg of limbs)poseLeg(t,fly,pulse*effort,load,bob)
    wings.update(t,phase,effort,perch,bank,wind,sail)
  }
  return {root,thorax,head,tips,roundels,seat,pose}
}
