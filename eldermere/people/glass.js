import { Etch, TAU, circle, clamp, dice, joint, mix, range, shapes, spline, vec } from './etch.js'

const {sin,cos,PI,pow,abs,min,max,sqrt}=Math
const lead=0x231917,black=0x170f13,old=0x83451f,leaf=0xc28a42,brass=0xe3b252,honey=0xffd77a
const carmine=[0x9b321f,0xc94323,0xc05028,0xa5311f,0xdd4c2f,0xdb6336,0xc53b21,0x812e20,0xc34729]
const green=[0x397459,0x457958,0x699356,0x508157,0x39755a,0x749458,0x42795b,0x446849,0x42593d]
const gold=[0xc47d32,0xdfa749,0xffc35e,0xf7b154,0xf7a145,0xf7be5c,0xffce62,0xed9946,0xdc9036]

// Each wing is a fan of longitudinal veins. The first and last lines
// of the fan sweep out the costa and the inner margin. Cross-veins span
// between them, curving at the ends like the windows in the cloister.
// The sections follow individual veins from the hinge to the scalloped
// edge. Each knot is also an intersection with a row of coloured glass.
const foreRays=[
 [[811,357],[1051,231],[1198,142],[1302,105],[1382,103],[1428,116],[1453,149]],
 [[812,367],[1107,184],[1194,176],[1278,167],[1334,166],[1397,174],[1445,194]],
 [[813,375],[1051,249],[1189,229],[1267,219],[1321,222],[1381,234],[1416,246]],
 [[813,385],[986,309],[1173,269],[1238,268],[1298,281],[1349,294],[1372,303]],
 [[814,393],[973,365],[1136,322],[1212,320],[1261,331],[1311,351],[1337,365]],
 [[815,404],[955,383],[1106,365],[1177,381],[1233,405],[1284,427],[1305,437]],
 [[816,420],[946,435],[1062,430],[1131,445],[1182,465],[1230,488],[1253,496]],
 [[817,449],[949,493],[1043,496],[1099,515],[1145,526],[1170,531],[1182,531]]]
const hindRays=[
 [[811,426],[962,469],[1051,480],[1111,505],[1149,522],[1177,538],[1191,563]],
 [[813,444],[961,511],[1066,533],[1112,562],[1157,595],[1188,621],[1206,641]],
 [[814,458],[961,550],[1053,583],[1118,630],[1157,661],[1179,686],[1191,701]],
 [[811,473],[1011,606],[1051,645],[1102,697],[1125,721],[1145,743],[1153,752]],
 [[805,480],[978,642],[1015,672],[1063,732],[1083,784],[1089,814],[1094,836]],
 [[797,492],[943,625],[963,677],[995,727],[1017,779],[1026,813],[1032,843]],
 [[790,498],[919,618],[929,686],[946,737],[953,785],[956,826],[958,846]],
 [[783,499],[849,610],[857,657],[864,707],[875,759],[884,787],[902,810]]]
const coordinates=(hind,x,z)=>[(x-760)/116-.276,(z-414)/116+(hind?-.193:.384)]
const local=rays=>rays.map(keys=>keys.map(([x,z])=>coordinates(rays===hindRays,x,z)))
const foreEdge=local(foreRays),hindEdge=local(hindRays)
export const radial=(hind,u,v)=>{
  const rays=hind?hindEdge:foreEdge,n=rays.length-1
  const i=min(n-1,Math.floor(n*v)),b=v*n-i
  const [x1,z1]=spline(rays[i],u)
  const [x2,z2]=spline(rays[i+1],u)
  const lobe=sin(PI*b)**2
  // Wings narrow in gently curved bays between the vein tips.
  const edge=(hind?[.016,.08,.113,.228,.116,.072,.026]:[-.049,.008,.043,.06,.052,.036,-.04])[i]
  const r=1-edge*lobe*u**7/max(1,Math.hypot(x1,z1))
  const x=mix(x1,x2,b)*r
  const sweep=mix(z1,z2,b)*r
  // The rider's boots hang between the two hinges. A curved bay in
  // each membrane leaves them clear at full extension and on the fold.
  const dir=hind?1:-1,bay=hind?.607:.359
  const space=(sweep-bay)*dir
  const edgeZ=bay+dir*.5*(space+Math.sqrt(space*space+.097))
  const z=mix(edgeZ,sweep,range(x,.593,1.428))
  const crown=.102*sin(PI*v)*(.17+.83*u)+.018*sin(3.41*x+z)*u
  return [x,crown-.014*x+.023*sin(PI*u),z]
}
const lift=(p,d,w=1)=>[p[0],p[1]+d,p[2],w]
const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function field(hind) {
  const edge=new Etch(),glass=new Etch(),lights=new Etch()
  const count=7
  const rand=dice(hind?78103:1883)
  const [rx,rz]=hind?coordinates(true,983,605):coordinates(false,1094,293)
  const star=[rx,.063,rz]
  const cap=radial(hind,1,hind?.431:.071)
  // Mark out each inter-vein cell. The amber lunules, the sea-green
  // border and the last two dark bands echo the animal's false eyes.
  const cross=(row,v)=>{
    const lobe=sin(PI*count*v)**2,ripple=.027*sin(20.2*v+.33*row)
    switch(row) {
      case 0:return 0
      case 1:return (1-.103*lobe+ripple)/6
      case 2:return (2-.216*lobe+ripple)/6
      case 3:return (3+.116*lobe+ripple)/6
      case 4:return (4+.06*lobe+ripple)/6
      case 5:return (5.113-.367*lobe+ripple)/6
      case 6:return (5.257+.16*lobe+ripple)/6
      default:return 1
    }
  }
  const mark=(u,v,offset=0)=>lift(radial(hind,u,v),offset)
  const amber=j=>!hind&&j<5
  function tone(k,j) {
    if(k===0)return hind?[0x6e502a,0x83633f,0x747249,0x787544,0x7e7743,0x746638,0x7d5628][j]
      :[0x8a5230,0x863526,0x75271f,0x772d24,0x9d4724,0x65261a,0x6e3323][j]
    if(k===1)return hind?[0xc68838,0xb98031,0xc98237,0xc67c33,0xb27a3d,0x996225,0xb87a3a][j]:carmine[j]
    if(k===2)return hind?carmine[j]:amber(j)?gold[j]:green[j]
    if(k===3)return green[j]
    if(k===4)return [0x39291e,0x251e1d,0x27231c][j%3]
    if(k===5)return j%3===0?0xc18542:j%3===1?0xc68e42:0xb5793f
    return j%2?0x3a251a:0x241919
  }
  for(let j=0;j<count;j++) {
    for(let k=0;k<7;k++) {
      const tint=tone(k,j),gain=.912+.192*rand()
      const steps=[14,9,6,5,4,4,4][k],rows=8
      const start=glass.uv.length
      glass.surface(tint,steps,rows,(a,b,i,l)=>{
        const v=(j+b)/count
        const low=cross(k,v),u=mix(low,cross(k+1,v),a)
        const p=radial(hind,u,v)
        const bevel=min(a,1-a,b,1-b)
        const weight=.513+.477*range(bevel,0,.199)
        const relief=.019*sin(a*PI)*sin(b*PI)
        const radiance=(k===2&&amber(j)?1.51:1.14)+.134*sin(u*23+v*27)+.149*rand()
        const root=range(u,.017,.29)
        return lift(p,relief,gain*weight*radiance*(.485+.515*root))
      },false,false,true)
      // Preserve the direction of the scales through the pane boundaries.
      for(let i=start;i<glass.uv.length;i+=2) {
        const v=(j+glass.uv[i+1])/count
        glass.uv[i]=mix(cross(k,v),cross(k+1,v),glass.uv[i])
        glass.uv[i+1]=v
      }
    }
  }

  for(let j=0;j<=count;j++) {
    const v=j/count, outside=j===0||j===count
    // Two tapering ridges of brass flank the dark central rib.
    const rib=sample(22,u=>{
      const p=mark(u,v,.003)
      p[3]=.47+.59*(1-u)+.46*pow(abs(2*u-1),8)
      return p
    })
    edge.line(lead,rib,outside?.059:.037,6,27,false,.891,[0,1,0])
    edge.line(outside?brass:old,rib.map(([x,y,z,w])=>[x,y+(outside?.049:.029)*w,z,w]),
      outside?.014:.008,4,26,false,.63,[0,1,0])
    if(j===count)break
    for(let k=1;k<=7;k++) {
      const n=k===7?10:8
      const seam=sample(n,a=>{
        const v=(j+a)/count
        const p=mark(cross(k,v),v,.004)
        p[3]=1+.315*cos(a*TAU)
        return p
      })
      const size=[0,.024,.031,.032,.028,.018,.017,.033][k]
      edge.line(k===7?black:lead,seam,size,5,n,false,.84,[0,1,0])
      if(k===7||k===3)edge.line(k===3?old:brass,
        seam.map(([x,y,z,w])=>[x,y+size*w*.904,z,w]),k===3?.006:.009,4,n,false,.85,[0,1,0])
    }

    // Split veins follow the longest approach to each pane. The little
    // strokes of leaf gold are set just proud of the coloured glass.
    for(let a=0;a<6;a++) {
      const v=(j+.093+.814*rand())/count
      const x0=.045+.34*rand(),x1=x0+.109+.214*rand()
      edge.surface(a%3===0?old:lead,1,6,(s,t)=>{
        const d=(s-.5)*.0041*sin(t*PI)
        return mark(mix(x0,x1,t),v+d+.02*sin(t*PI)/count,.023)
      },false)
    }
    if(!hind||j<7) {
      const u=mark(.99,(j+.47)/count,.031)
      edge.oval(leaf,...u.slice(0,3),.027,.023,.029,5,3)
    }
    if((j%3)!==2) {
      for(let m=0;m<5;m++){
        const v=(j+(m+1)/6)/count
        const p=mark(cross(4,v)-.012,v,.026)
        const s=.009+.009*sin(PI*(m+1)/6)
        lights.oval(0xf7c367,...p.slice(0,3),s,s*.67,s,5,3)
      }
    }
  }
  if(hind) train(glass,edge,lights)
  roundel(hind,star,edge,lights)
  return {glass,edge,lights,star,cap}
}

// The tails are continuations of the hindwing, with a narrow waist and
// a spoon-shaped, gilt terminal. Their last two shape keys ripple out of
// phase with the wing, even while the moth is coasting.
function train(glass,edge,lights) {
  const base=radial(true,.991,.50)
  const [x,y,z]=base
  const points=[[x,y,z,.311],[x+.13,y+.009,z+.168,.208],[x+.242,y-.037,z+.522,.12],
    [x+.397,y-.095,z+.939,.088],[x+.56,y-.151,z+1.337,.079],
    [x+.623,y-.202,z+1.659,.153],[x+.592,y-.253,z+1.887,.173],
    [x+.531,y-.319,z+2.058,.123],[x+.434,y-.339,z+2.137,.002]]
  const ribbon=(u,v,h=0)=>{
    const [a,b,c,w]=spline(points,v)
    const s=radial(true,1,.50+.052*u)
    const bend=range(v,0,.252)
    return [mix(s[0],a-u*w,bend),mix(s[1],b+.047*w*(1-u*u),bend)+h,mix(s[2],z+(c-z)*.659+.163*w*u,bend)]
  }
  const start=glass.uv.length
  glass.surface((u,v)=>v>.67?0xd8963f:v>.42?0x689156:0x8f3b24,8,29,(u,v)=>{
    const p=ribbon(u*2-1,v)
    return [...p,.604+.696*sin(PI*u)]
  },false)
  for(let i=start;i<glass.uv.length;i+=2) {
    const v=glass.uv[i+1]
    glass.uv[i+1]=.50+.052*(2*glass.uv[i]-1)
    glass.uv[i]=1+.51*v
  }
  for(const side of [-1,1]) {
    edge.line(black,sample(26,t=>ribbon(side,t)),.028,5,29,false,.87,[0,1,0])
    edge.line(leaf,sample(26,t=>ribbon(side,t,.025)),.008,4,29,false,.88,[0,1,0])
    edge.line(old,sample(17,t=>ribbon(side*.423,t,.008)),.012,4,19,false,1,[0,1,0])
    edge.line(lead,sample(16,t=>ribbon(side*.536*sin(PI*t),.604+.353*t,.011)),.017,4,16)
  }
  lights.line(0xe5a839,sample(11,t=>[...ribbon(0,.655+.281*t,.009),.87*sin(PI*t)]),.039,5,13)
}

function roundel(hind,center,edge,light) {
  const [x,y,z]=center
  const yaw=hind?-.416:1.317,c=cos(yaw),s=sin(yaw)
  const p=(a,b,h)=>[x+c*a-s*b,y+h,z+s*a+c*b]
  const polar=(angle,r,h)=>p(sin(angle)*r,cos(angle)*r,h)
  const base=hind?.367:.283
  // Two-faced raised rosette, with dark lead between every inlay.
  edge.loft(black,[[y-.113,base*.821,base*.861,z,x,.71],[y-.079,base,base,z,x,.83],
    [y+.071,base,base,z,x,1],[y+.105,base*.904,base*.904,z,x,1]],30,5)
  edge.loop(old,circle(32,a=>polar(a,base+.017*sin(6*a),.048)),.031,6,37)
  edge.loop(lead,circle(32,a=>polar(a,base+.068+.019*sin(6*a),.022)),.022,5,38)
  for(let j=0;j<18;j++) {
    const v=polar(j*TAU/18,base+.047,.05)
    edge.oval(j%3?leaf:brass,...v,.019,.014,.019,5,3)
  }
  for(const side of [-1,1]) {
    const disc=(mat,r,h,color)=>{
      mat.surface(color,32,3,(u,v)=>polar(TAU*u,r*(.003+.997*v),side*(h-.012*v*v)),true,false,side===1)
    }
    disc(edge,base*.955,.119,lead)
    edge.loop(leaf,circle(28,a=>polar(a,base*.904,.109*side)),.019,5,32)
    if(!hind) {
      // An elliptical eye with a gilded slit, carried in an almond-shaped
      // frame. The narrow highlight has a slightly offset reflected pupil.
      for(const sign of [-1,1]) {
        const arc=(t,r,h)=>p((2*t-1)*.435,sign*r*pow(sin(t*PI),.904),side*h)
        edge.line(black,sample(18,t=>arc(t,.236,.123)),.057,6,20)
        edge.line(brass,sample(18,t=>arc(t,.217,.161)),.023,5,20)
        edge.line(old,sample(18,t=>arc(t,.155,.142)),.017,5,20)
        edge.line(old,sample(13,t=>[...p(sign*(.238+.56*t),sign*.123*sin(t*PI),.083*(1-t)),1-t]),
          .026,5,14)
      }
      light.oval(0xf0aa32,...p(0,0,side*.139),.218,.031,.15,25,8)
      for(const direction of [-1,1]) {
        edge.line(old,sample(13,t=>[...p((t-.5)*.386,direction*.079*sin(PI*t),side*.179),sin(PI*t)]),.021,5,15)
      }
      light.line(0xffdf86,sample(14,t=>[...p((t-.5)*.375,.019*sin(PI*t),side*.17),sin(PI*t)]),.054,6,17)
      light.oval(0xffedb1,...p(.076,-.036,side*.198),.041,.017,.034,7,5)
    } else {
      for(let k=0;k<3;k++) {
        const a=k*TAU/3
        const place=(u,r,h)=>p(.151*sin(a)+r*sin(u),.151*cos(a)+r*cos(u),side*h)
        edge.loop(old,circle(19,u=>place(u,.15,.126)),.029,5,24)
        edge.loop(brass,circle(19,u=>place(u,.128,.15)),.018,5,22)
        light.oval(0xe8a53d,...place(0,0,.142),.121,.031,.121,14,6)
        light.oval(0xffca67,...place(a,.029,.162),.073,.023,.081,8,5)
      }
      edge.oval(black,...p(0,0,.166*side),.063,.022,.063,8,5)
      light.oval(0xffeb92,...p(0,0,.18*side),.041,.019,.041,7,5)
    }
  }
}

// The frame, glass and terminal jewels all share the same deformation.
// Keep the original vertex positions intact for the print shader. Two
// powers of curvature keep the length of the leading edge nearly constant.
function bendKeys(hind) {
  const len=hind?4.45:5.66
  return [
    (x,y,z)=>[-y*x/len,.5*x*x/len,0],
    (x,y,z)=>[-x*x*x/(6*len*len),-.5*y*x*x/(len*len),0],
    (x,y,z)=>[0,-(z+(hind?-.35:.377)*x)*range(x,0,1.32),y],
    (x,y,z)=>[0,sin(PI*clamp(x/len))*(.722+.148*z),.229*x/len],
    (x,y,z)=>{const r=range(z,2.48,4.97);return hind?[.156*r,.582*r,-.083*r]:[0,.054*x*z,-.022*x*x]},
    (x,y,z)=>{const r=range(z,2.66,4.719);return hind?[-.287*r,.576*r*sin((z-2)*2.61),.047*r]:[-.03*x*z,-.026*z*z,0]}
  ]
}
function shape(parent,source,shade,name,keys,shadow) {
  const m=source.mount(parent,shade,name,shadow)
  shapes(m,...keys)
  // A lifted wing may move entirely outside its resting sphere.
  m.geometry.boundingSphere.radius+=2.21
  m.geometry.computeBoundingBox()
  return m
}

function pair(parent,paints,hind,roundels,tips) {
  const {edge,glass,lights,star,cap}=field(hind)
  const keys=bendKeys(hind)
  const name=hind?'Train':'Mantle'
  let mirror
  const pair=[]
  for(const side of [-1,1]) {
    const hinge=joint(parent,name+' hinge',side*.276,hind?.026:.159,hind?.193:-.384)
    hinge.scale.x=side
    const pin=joint(hinge,hind?'Hindwing':'Forewing')
    pin.rotation.order='YXZ'
    let faces
    if(!mirror) {
      faces=[shape(pin,glass,paints.glass,name+' glass',keys,false),
        shape(pin,edge,paints.metal,name+' veins',keys,true),
        shape(pin,lights,paints.light,name+' amber',keys,false)]
      mirror=faces
    } else {
      faces=mirror.map(m=>{
        const n=m.clone()
        pin.add(n)
        return n
      })
    }
    const anchor=(p,name)=>{
      const object=joint(pin,name,...p)
      const base=vec(...p)
      const bends=keys.map(fn=>vec(...fn(...p)))
      return {object,update(weights){
        object.position.copy(base)
        for(let i=0;i<6;i++)object.position.addScaledVector(bends[i],weights[i])
      }}
    }
    const lamp=anchor(star,hind?'Cloister seal':'A lantern eye')
    const tip=anchor(cap,hind?'Tail':'Forewing tip')
    roundels.push(lamp.object)
    if(!hind)tips.push(tip.object)
    pair.push({side,pin,lamp,tip,faces})
  }
  return pair
}

export function roseWings(thorax,paints) {
  const roundels=[],tips=[]
  const fore=pair(thorax,paints,false,roundels,tips)
  const hind=pair(thorax,paints,true,roundels,tips)
  const w=new Float32Array(6)
  function update(t,phase,effort,perch,bank,wind,sail) {
    const cycle=sin(phase)
    const spasm=sin(7.8*t+sin(4.3*t))
    const stroke=mix(.209+.103*wind+.071*sin(1.61*t),.438,sail)+effort*(.697*cycle-.103*cos(phase*2-.38))
    const acceleration=cos(phase)
    for(const [pair,isBack] of [[fore,false],[hind,true]]) {
      for(const {side,pin,lamp,tip,faces} of pair) {
        const turn=side*bank
        const flex=effort*(.438*acceleration-.152*cycle)
        const slow=.021*sin(t*2.44+side*.374)
        const trail=isBack?-.126-.079*effort*acceleration:0
        const angle=stroke+trail+turn*.186+.018*side*sin(phase-.124)+slow
        pin.rotation.z=mix(angle,(isBack?.857:1.133)+slow+.021*spasm,perch)
        pin.rotation.y=mix(.025+turn*.165+.046*acceleration*effort,isBack?-.092:-.415,perch)
        pin.rotation.x=mix((isBack?.098:.062)-.146*acceleration*effort+turn*.091,
          isBack?.124:.219,perch)
        w[0]=mix(-flex+.041*sin(t*3.16+side*.31)-.102*wind,-.28+.033*spasm,perch)
        w[1]=w[0]*w[0]
        w[2]=(.183*acceleration*effort+.047*cycle*effort)*(1-perch)+.046*wind
        w[3]=.081+.073*wind+.101*effort*cos(phase-.297)
        w[4]=isBack?.681*sin(phase-1.281)*effort+.34*sin(3.57*t+side*.61):.181*effort*cycle
        w[5]=isBack?.251*sin(phase*2+1.16)+.217*wind*spasm:.29*wind
        for(const m of faces)for(let i=0;i<6;i++)m.morphTargetInfluences[i]=w[i]
        lamp.update(w);tip.update(w)
      }
    }
  }
  return {roundels,tips,update}
}
