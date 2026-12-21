import * as THREE from 'three'
import {Carving,glaze} from '../carve.js'
import {engrave} from './moon-metal.js'
import {TAU,mix,noise,smooth} from '../land.js'

const vec=(...args)=>new THREE.Vector3(...args)
const {sin,cos,abs,exp,sqrt,pow,PI,min,max}=Math
const pale=0xbeae91, joint=0x623e31, tide=0x36564c
const dorsal=vec(.658,.055,-.83).normalize()
// Cross-sections along the radius and ulna, then through the palm.
// y, centre x and z, half breadth, depth, rotation about the arm.
const sections=[
  [40.3,12.22,555.52,3.31,2.91,.255],
  [41.92,11.87,556.3,3.16,2.73,.31],
  [42.62,11.43,556.72,3.04,2.62,.352],
  [43.69,10.95,557.38,2.84,2.42,.404],
  [44.71,10.47,558.03,2.68,2.15,.48],
  [45.81,10.01,558.77,2.54,1.963,.529],
  [46.91,9.65,559.43,2.49,1.782,.554],
  [47.74,9.374,559.9,2.55,1.741,.598],
  [48.44,9.31,560.38,2.702,1.785,.608],
  [49.21,9.319,560.82,2.981,1.797,.641],
  [50.085,9.348,561.317,3.354,1.83,.653],
  [50.981,9.421,561.786,3.539,1.768,.681],
  [51.745,9.504,562.14,3.697,1.591,.712],
  [52.406,9.621,562.43,3.829,1.426,.715],
  [52.996,9.721,562.711,3.912,1.292,.698],
  [53.465,9.792,562.953,3.912,1.158,.678],
  [53.98,9.879,563.231,3.966,1.032,.687],
]
// The inner edges of the palms bear the lower hemisphere. Fingers leave
// the knuckles in a single fan and flex towards the pads, in the plane
// of each metacarpal. The outer two pass behind the rim of the moon.
// Rows run from the thumb to the little finger. The last three marks
// on a finger are its two hinges and the end of the nail bed.
const rays=[
  [[7.101,49.43,559.126],[5.839,50.644,558.357],[4.857,52.241,557.928],[4.199,53.971,557.967],[3.064,55.34,558.516]],
  [[7.627,54.166,561.382],[7.54,56.039,559.941],[7.397,58.109,558.991],[6.78,59.855,558.511],[5.912,61.508,558.273]],
  [[9.183,54.264,562.646],[9.878,56.511,562.293],[10.061,58.97,562.087],[9.579,61.336,562.288],[8.545,63.545,563.12]],
  [[10.674,53.961,563.864],[11.424,56.143,563.948],[11.501,58.398,564.299],[10.876,60.361,565.026],[9.851,62.017,565.811]],
  [[12.117,53.26,565.081],[12.931,54.815,565.712],[13.132,56.319,566.429],[12.715,57.749,567.424],[11.641,58.905,568.29]],
]
const rests=[
  [[7.101,49.43,559.126],[5.938,50.683,558.675],[4.951,52.21,558.346],[4.059,53.788,558.285],[2.919,54.886,558.719]],
  [[7.627,54.166,561.382],[7.849,56.124,559.945],[7.592,58.213,558.685],[7.026,60.094,558.143],[5.905,61.767,558.041]],
  [[9.183,54.264,562.646],[9.911,56.451,562.264],[10.068,58.829,561.953],[9.554,61.225,562.082],[8.437,63.531,562.744]],
  [[10.674,53.961,563.864],[11.439,56.113,564.103],[11.612,58.372,564.479],[11.091,60.438,565.095],[9.964,62.121,565.865]],
  [[12.117,53.26,565.081],[12.98,54.695,565.605],[13.352,56.232,566.209],[13.023,57.662,567.203],[12.06,58.704,568.187]],
]
// Cross-sections give each phalanx flatter planes on the back and a
// fuller pad opposite the nail. Only shallow ridges at the hinge points.
const folds=[
 [0,1.037,1.056],[.085,1.018,1.02],[.153,.964,1.017],[.23,.94,1.011],[.288,.926,1.007],
 [.357,.911,1.019],[.42,.929,1.018],[.473,.966,1.018],[.496,.97,1.021],[.519,.963,.998],
 [.55,.923,.99],[.596,.857,1.002],[.645,.813,1.027],[.699,.811,1.014],[.736,.829,.99],
 [.758,.832,.988],[.779,.807,.959],[.801,.779,.938],[.84,.746,.927],[.885,.724,.91],
 [.924,.679,.875],[.951,.598,.852],[.969,.482,.842],[.985,.353,.831],[.995,.223,.812],[1,.016,.8],
]
const radii=[1.041,.903,.919,.835,.687]
const bell=x=>exp(-x*x)
function notch(value,keys){
  let i=1
  while(i<keys.length-1&&keys[i][0]<value)i++
  const a=keys[i-1],b=keys[i],k=(value-a[0])/(b[0]-a[0])
  return [mix(a[1],b[1],k),mix(a[2],b[2],k)]
}
function frameAt(line,t,thumb){
  const origin=line.getPoint(t)
  const n=line.getTangent(t)
  const w=(thumb?vec(-.061,.11,-1):dorsal.clone()).cross(n).normalize()
  const d=n.clone().cross(w)
  return {origin,n,w,d}
}
function digit(lines,i) {
  const line=new THREE.CatmullRomCurve3(lines[i].map(p=>vec(...p)))
  const r=radii[i]
  // The exposed side carries a ridge on each joint. The pads and the
  // crescent of the nail are built from this same moving frame.
  function section(t){
    const axes=frameAt(line,t,i===0)
    const [size,thickness]=notch(t,folds)
    function at(theta,more=0){
      const a=sin(theta),b=cos(theta)
      const crease=i===0?bell((t-.708)*37):bell((t-.521)*61)+.69*bell((t-.766)*69)
      const root=bell(t*8.1)
      const thenar=i===0?.39*bell((t-.046)*4.13)-.07*bell((t-.546)*6.9)+.08*bell((t-.681)*12):0
      const compress=crease*(.02+.011*a*a-.009*max(0,b))
      const waist=i?.036*bell((t-.286)*8)+.021*bell((t-.647)*15):0
      const bw=r*(size+thenar-compress-waist)+more
      const bd=bw*thickness
      const plane=1+.148*a*a-.045*smooth(.743,.885,t)*max(0,b)
      const crest=max(0,b)*(.016+.067*bell((t-(i===0?.69:.481))*11))*bell(a*2.8)
      const pad=.073*max(0,-b)*bell((t-.872)*12)
      const stone=axes.origin.clone()
        .addScaledVector(axes.w,a*bw*(1+.041*b))
        .addScaledVector(axes.d,b*bd*(plane+pad+crest))
      const lift=.988+.054*a-.237*crease*(1-.34*max(b,0))-.139*root+.146*b+.83*crest
      return {stone,lift}
    }
    return {...axes,at,width:r*size,thickness:r*size*thickness}
  }
  return section
}

function carveHand(side,details) {
  const hand=new Carving(), bronze=new Carving(),cut=new Carving()
  const positive=side>0
  const origins=positive?rays:rests
  const digits=origins.map((_,i)=>digit(origins,i))
  // The hands share a topology. The lower one inclines towards the
  // offering and leans back a little at the heel.
  const transform=p=>{
    const {x,y,z}=p
    const f=smooth(42,54,y)
    return positive?p:vec(-x-.26*f-.012*(y-48)*f,y-.847*f+.029*(x-10)*f,z+1.23-.051*(x-9)-.515*f)
  }
  function sculpt(point,light=1,moss=0){
    const {x,y,z}=transform(point)
    const deposit=noise(.749*x+.196*y-.11*z,.56*y+.367*z,45)
    const vein=noise(y*.267-.47*x,z*.518+y*.71,66)
    const chisels=noise(x*2.91+z,y*1.79-x*.845,615)
    const tint=glaze(joint,pale,.277+.49*vein+.192*deposit)
    const damp=glaze(tint,tide,min(1,moss+.651*smooth(.33,.794,1-deposit)))
    const quarry=noise(.738*x-.761*z,.321*y+.274*x,101)
    const rift=1-smooth(.0,.078,abs(quarry-.347+.073*chisels))
    const moonlight=smooth(48.13,58,y)*smooth(16,4.29,abs(x))
    const tone=light*(.736+.271*deposit+.143*(chisels-.5)-.16*rift+.314*moonlight)
    return hand.vertex(x,y,z,damp,tone)
  }
  function connect(a,b,skip=40){
    for(let i=0;i<a.length;i++){
      if(i>=skip)continue
      const j=(i+1)%a.length
      if(positive)hand.f.push(a[i],b[i],a[j],b[i],b[j],a[j])
      else hand.f.push(a[i],a[j],b[i],b[i],a[j],b[j])
    }
  }
  function palm(q,angle){
    const [y,x,z,r,h,t]=sections[q]
    const palm=smooth(45.81,51.97,y)
    const crest=smooth(49.62,53.94,y)
    const wrist=smooth(44,48,y)*(1-smooth(48,52,y))
    const out=q>9?smooth(9,16,q):0
    const u=angle/4-.5,finger=cos(TAU*u)
    const inside=angle>=20
    const i=angle<=16?angle:angle<=20?16:angle<=36?36-angle:0
    const corner=(angle>16&&angle<20)||(angle>36)
    const s=corner?(angle%4)/4:0
    const across=(i-8)/8
    const edge=abs(across)
    const fan=mix(.751,.941,palm)
    const cap=mix(.66,.695,palm)
    const a=sin(PI*s)
    const b=corner?cos(PI*s)*(angle<20?1:-1):inside?-1:1
    const w=r*across*(fan+(1-fan)*a)
    const rib=.108*wrist*bell((across-.197)*8.3)
    const dome=(1-edge*edge)*(1-cap)*h
    const tendon=(.104+.108*finger)*smooth(46,50,y)*max(0,b)
    const split=exp(-4.7*(1+finger))*crest*.092
    const arch=inside?-.186*palm*bell(across*2.9):.141*palm*bell((across-.17)*1.37)
    const bone=(corner?0:tendon+.117*crest*finger+arch+rib)
    const d=b*(h*cap+dome+bone-split)
    const lift=out*(.264-.356*across-.374*across*across-.407*pow(max(0,across),4)+.15*finger)
    const place=vec(x+w*cos(t)+d*sin(t),y+lift+.112*b*crest,z+w*sin(t)-d*cos(t))
    const colour=.893+.081*b+(.106*crest+.069*palm)*finger-.124*wrist+.071*edge
    return sculpt(place,colour,.411*smooth(46.2,42,y))
  }
  const layers=[]
  for(let j=0;j<sections.length;j++){
    const row=Array.from({length:40},(_,i)=>palm(j,i))
    layers.push(row)
    if(j)connect(layers[j-1],row,(j>7&&j<=11)?36:40)
  }
  const thumb=layers[7].slice(36).concat(
    layers[7][0],layers[8][0],layers[9][0],layers[10][0],
    layers[11][0],layers[11][39],layers[11][38],layers[11][37],
    layers[11][36],layers[10][36],layers[9][36],layers[8][36])
  const top=layers.at(-1),back=i=>top[36-i]
  const get=i=>vec().fromArray(hand.p,i*3)
  const web=[[top[0],top[39],top[38],top[37],top[36]]]
  for(let i=1;i<4;i++) {
    const q=i*4,a=top[q],b=back(q),nodes=[a]
    for(let j=1;j<4;j++) {
      const p=get(a).lerp(get(b),j/4)
      p.y+=.034*sin(PI*j/4)
      nodes.push(hand.vertex(p.x,p.y,p.z,joint,.61))
    }
    nodes.push(b);web.push(nodes)
  }
  web.push(top.slice(16,21))
  const roots=[thumb]
  for(let i=0;i<4;i++){
    const a=i*4
    roots.push(top.slice(a,a+4).concat(web[i+1].slice(0,4),
      [back(a+4),back(a+3),back(a+2),back(a+1)],
      web[i].slice(1).reverse()))
  }
  // Join the hand and all five fingers directly. The webs and the sides
  // of the thumb are shared vertices, with no visible cylinder bases.
  const stems=[]
  for(let i=0;i<digits.length;i++){
    stems.push(hand.count)
    const section=digits[i]
    const ring=Array.from({length:16},(_,k)=>TAU*(k-2)/16)
    const base=section(.12)
    let cost=Infinity,offset=0
    for(let j=0;j<16;j++){
      let d=0
      for(let k=0;k<16;k++){
        const p=transform(base.at(ring[k]).stone)
        d+=p.distanceToSquared(get(roots[i][(j+k)%16]))
      }
      if(d<cost){cost=d;offset=j}
    }
    let prev=ring.map((_,k)=>roots[i][(offset+k)%16])
    for(let j=1;j<folds.length;j++){
      const t=folds[j][0],joint=section(t)
      const row=ring.map(theta=>{
        const {stone,lift}=joint.at(theta)
        return sculpt(stone,lift,.066*(1-cos(theta)))
      })
      connect(prev,row)
      prev=row
    }
    for(let j=2;j<prev.length;j++){
      if(positive)hand.f.push(prev[0],prev[j],prev[j-1])
      else hand.f.push(prev[0],prev[j-1],prev[j])
    }
    // A shallow crescent grows out from each bed. There is a little more
    // exposed edge at the tips of the two thumbs.
    hand.surface(0xbfa783,10,9,(u,v)=>{
      const a=2*u-1
      const t=mix((i===0?.768:.791)+.029*a*a,.974-.018*a*a,v)
      const theta=a*(i===0?.824:.758)*(.883+.131*sin(v*PI))
      const joint=section(t)
      const k=sin(u*PI)**.294*sin(v*PI)**.306
      const rim=smooth(.051,.24,v)*(1-smooth(.867,1,v))
      const margin=smooth(.676,.946,abs(a))
      // Return the nail into the bed. Both its perimeter and the end
      // of the crescent are embedded beneath the stone at all angles.
      const edge=-.093+k*(.164+.041*v)
      const {stone}=joint.at(theta,edge)
      const p=transform(stone)
      const crescent=smooth(.692,.899,v+.144*a*a)
      const tone=(.319+.839*rim+.408*crescent)*(1-.411*margin)
      return [p.x,p.y,p.z,tone,u,v,glaze(0xaf9676,0xe0d3ad,crescent)]
    },positive)
  }
  // Fair the webbing as one connected piece, including the saddle at
  // the base of the thumb. Pin the cuff, the finger pads and all signets.
  const free=new Map()
  for(let j=6;j<layers.length;j++)for(let k=0;k<40;k++){
    const heel=(k>34||k<2)&&j<=12
    free.set(layers[j][k],heel?.64:j<14?.093:.42)
  }
  for(const a of web)for(const k of a)free.set(k,.55)
  for(const [id,a] of stems.entries()){
    for(let j=0;j<(id?2:4);j++){
      for(let k=0;k<16;k++)free.set(a+16*j+k,id?.475:[.72,.65,.4,.19][j])
    }
  }
  const near=new Map()
  for(let i=0;i<hand.f.length;i+=3)for(let j=0;j<3;j++){
    const n=hand.f[i+j]
    if(!free.has(n))continue
    if(!near.has(n))near.set(n,[])
    near.get(n).push(hand.f[i+(j+1)%3])
  }
  for(let j=0;j<7;j++){
    const p=hand.p.slice()
    for(const [n,links] of near)for(let c=0;c<3;c++){
      const total=links.reduce((s,k)=>s+p[k*3+c],0)
      hand.p[n*3+c]=mix(p[n*3+c],total/links.length,free.get(n))
    }
  }
  if(details) details({side,hand,bronze,cut,digits,transform,sections})
  // Reorient and offset in a single pass so metal sits on the same hand.
  if(!positive)for(const item of [bronze,cut]){
    for(let i=0;i<item.p.length;i+=3){
      const p=transform(vec().fromArray(item.p,i))
      item.p[i]=p.x;item.p[i+1]=p.y;item.p[i+2]=p.z
    }
    for(let i=0;i<item.f.length;i+=3){
      const tmp=item.f[i];item.f[i]=item.f[i+1];item.f[i+1]=tmp
    }
  }
  return {hand,bronze,cut}
}

// Tie both the opening pose and its shadow to the same gesture.
// Wrist and cuff stay anchored while the palms open with the moon.
function spread(p){
  const {x,y,z}=p
  const left=x>0,a=smooth(46.5,54.9,y)
  const reach=smooth(3.45,7.445,abs(x))
  return p.set(x+a*(left?1.318+.545*reach:-.824),y+a*(left?.419:.004),z-a*(left?.328*reach:.057))
}

export function supplicants({studio,nav}){
  const pads={closed:[],open:[]}
  function fittings(args){
    engrave(args)
    // One tapered capsule on the moon-facing side of each long
    // finger and thumb. The two short outer fingers stand clear.
    for(let digit=0;digit<4;digit++)for(const u of [.38,.899]){
      const f=args.digits[digit](u)
      const end=args.transform(f.origin)
      pads.closed.push(new THREE.Vector4(end.x,end.y,end.z,f.width))
      spread(end)
      pads.open.push(new THREE.Vector4(end.x,end.y,end.z,f.width))
    }
  }
  const hands=new Carving(),gold=new Carving(),etch=new Carving()
  for(const sign of [-1,1]){
    const {hand,bronze,cut}=carveHand(sign,fittings)
    hands.append(hand,0,0,0)
    gold.append(bronze,0,0,0)
    etch.append(cut,0,0,0)
    const z=sign>0?0:1.23
    nav.trunk(sign*11.489,556.748+z,3.31,4.98,41.6)
    nav.trunk(sign*10.231,558.8+z,2.69,4.47,43.31)
    nav.trunk(sign*9.4,561.3+z,3.37,5.36,47,true)
    nav.trunk(sign*5.53,558.3+z,1.76,5.79,48.86,true)
  }
  const paint=studio.material('moon · veined alabaster',{kind:'stone',side:THREE.DoubleSide,hatch:.833,scale:.938})
  // The blocks move apart by almost two metres across the knuckles.
  // A single pose, pivoting above the cuffs, follows the split. Metal
  // and stone use the same field so the settings never lag the fingers.
  function seat(surface,material,name,range,shadow){
    const mesh=studio.mount(surface,material,name,range,shadow)
    const geo=mesh.geometry
    const open=geo.attributes.position.clone()
    const p=vec()
    for(let i=0;i<open.count;i++){
      spread(p.fromBufferAttribute(open,i))
      open.setXYZ(i,p.x,p.y,p.z)
    }
    const target=new THREE.BufferGeometry().setAttribute('position',open).setIndex(geo.index)
    target.computeVertexNormals()
    geo.morphAttributes.normal=[target.attributes.normal]
    geo.morphAttributes.position=[open]
    geo.computeBoundingBox();geo.computeBoundingSphere()
    mesh.updateMorphTargets()
    return mesh
  }
  const palms=seat(hands,paint,'Last Stair · paired hands in limestone',508,true)
  const rings=seat(gold,'gold','Last Stair · cuffs and gem settings',363,true)
  const filigree=seat(etch,'gold','Last Stair · engraved filigree',83,false)
  return {pads,hold(open){
    palms.morphTargetInfluences[0]=rings.morphTargetInfluences[0]=filigree.morphTargetInfluences[0]=open
  }}
}
