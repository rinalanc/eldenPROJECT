import {TAU, mix, range, circle, spline, shapes} from './etch.js'
import {rib} from './rowan-coat.js'
import {ironSwivel} from './rider.js'
import {hill, dye, wool, leather, cordovan, metal, glass, brown, oak, bark, copper, brass, gold, thread, jade, garnet} from './rowan-tools.js'

const {sin,cos,abs,sign,PI,min}=Math
const oxblood=0x762b25, border=0x362123, gilt=0xc1894b, gilded=0xf1b762, iron=0x957255
// A bound wool pad follows the rib cage down to the widest part, then
// hangs free. The rear corners are longer and cut to a shallow point.
function cloth(s,t,layer=0){
  const p=abs(s),side=sign(s),drape=p**3
  const end=.032*range(p,.826,1)
  const z=mix(-.388+end,.492-end,t)+.017*(1-p*p)+.008*drape*sin(PI*t)
  const a=1.931*p
  const [w,y]=rib(z,min(a,1.52))
  const r=range(t,.521,.839)
  const crease=.0051*sin(t*TAU*5+.52*p)+.0026*sin(t*TAU*9-1.32*p)
  const lower=.969+.093*(1-t)-.05*hill(t,.843,.156)+.032*hill(t,.13,.182)
    +.055*range(t,.925,1)+.039*range(t,.107,0)+.006*sin(TAU*t*7+.21)
  const width=w+sin(min(a,1.572))*(.028+.033*r)+drape*(.009+crease)
  const x=side*(width+sin(min(a,1.57))*layer)
  const py=mix(y+.034*cos(a*.754),lower,range(p,.671,1))
  const drop=.013*sin(PI*range(p,.671,1))
  return [x,py+drop+layer*cos(min(a,1.57)),z]
}
function plate(b){
  const y=1.007,z=-.979
  // Small pear-shaped catch at the sternum. A cabochon is held by four
  // corners of stamped brass and a darker, recessed outer setting.
  b.cut(leather).oval(0x4f281b,0,y,z,.074,.075,.024,15,9)
  b.cut(metal).loop(copper,circle(14,a=>[.062*sin(a),y+.064*cos(a),z-.016]),.008,6,21)
  b.cut(metal).stamp(brass,(x,h,d)=>[x,y+h,z-.023-d],.062,.064,.005)
  b.cut(glass).oval(jade,0,y,z-.027,.023,.028,.011,10,7)
  b.cut(metal).loop(gold,circle(10,a=>[.024*sin(a),y+.028*cos(a),z-.029]),.0031,5,15)
  b.cut(metal).line(copper,[[0,y-.059,z-.002,.56],[0,y-.084,z-.004,1],
    [0,y-.12,z+.01,.013]],.018,6,6,false,.39)
}

// A low fork at the pommel, a cupped seat and a swept cantle. All three
// are one wooden tree upholstered in the same continuous skin.
function tree(b){
  const top=[
    [-.352,.022,1.547,.006,.015],[-.334,.156,1.601,.061,.041],
    [-.309,.211,1.656,.119,.076],[-.281,.239,1.643,.136,.103],
    [-.246,.246,1.609,.118,.111],[-.173,.232,1.573,.102,.101],
    [-.061,.216,1.552,.089,.092],[.041,.218,1.553,.086,.094],
    [.13,.232,1.569,.109,.103],[.188,.251,1.606,.138,.112],
    [.236,.261,1.656,.167,.119],[.269,.258,1.677,.176,.124],
    [.298,.239,1.646,.145,.089],[.32,.157,1.592,.081,.053],
    [.333,.012,1.54,.006,.025]
  ]
  const bed=(u,v,h=0)=>{
    const a=u*TAU,q=sin(a),c=cos(a)
    const [z,w,y,d,t]=spline(top,v)
    return [q*w,y-d*q*q-t*.5*(1-c)+h,z+.011*q*q*sin(PI*v),.753+.226*c+.039*cos(9*a)]
  }
  b.cut(cordovan).surface((u,v)=>cos(u*TAU)<.17?brown:v<.267||v>.626?bark:oak,
    28,32,(u,v)=>bed(u,v),true,false,true)
  for(const back of [false,true]){
    const station=(back?11:2.24)/14
    const rim=Array.from({length:23},(_,i)=>{
      const u=(i/22-.5)*.49
      return bed(u,station,.002).slice(0,3)
    })
    const d=back?1:-1
    b.cut(cordovan).line(0x482417,rim,.019,8,28)
    b.line(0xe39e58,rim.map(([x,y,z])=>[x,y+.011,z+d*.012]),.0044,4,25)
    for(let k=-5;k<=5;k++){
      const [x,y,z]=bed(k*.0338,station)
      b.cut(metal).oval(k?brass:gilded,x,y+.004,z+.017*d,k?.0052:.009,k?.0055:.009,.0038,6,4)
    }
  }
  for(const s of [-1,1]){
    const seam=Array.from({length:15},(_,i)=>bed(s*.156,.206+.535*i/14,.003).slice(0,3))
    b.cut(leather).line(0xb96b3b,seam,.0034,5,21)
    // A small raised keeper for the reins when Rowan stands unridden.
    b.cut(metal).loop(brass,circle(10,a=>[s*.17,1.568+.016*cos(a),-.305+.014*sin(a)]),.0042,5,14)
    b.cut(leather).belt(brown,[[s*.175,1.537,-.319],[s*.17,1.559,-.315],[s*.17,1.551,-.292]],.012,[1,0,0],6)
  }
}

function girth(b){
  const belt=Array.from({length:27},(_,i)=>{
    const a=1.224+(TAU-2.448)*i/26
    const [x,y,z]=rib(-.273,a)
    return [x+.012*sin(a),y+.012*cos(a),z+.007*cos(a)]
  })
  b.belt(0x4e281b,belt,.053,[0,0,1],34,.237)
  for(const s of [-1,1]){
    const path=belt.map(([x,y,z],i)=>{
      const a=1.224+(TAU-2.448)*i/26
      return [x+.009*sin(a),y+.009*cos(a),z+s*.041]
    })
    b.cut(leather).line(0xd79458,path,.0033,4,26)
  }
}

function woolwork(b,s){
  const pad=(p,t,d)=>cloth(s*p,t,d)
  // A contrasting woven edge, worked on the blanket itself to keep
  // the inlay on the folds at either corner.
  b.cut(wool).surface(border,5,36,(u,v)=>pad(.843+.153*u,v,.0047),false)
  const rail=(p,d,r,color)=>{
    const path=Array.from({length:29},(_,i)=>pad(p,i/28,d))
    b.cut(wool).line(color,path,r,5,41)
  }
  rail(1,.003,.0115,brown)
  rail(.982,.0093,.0045,thread)
  rail(.855,.007,.0043,gilt)
  rail(.83,.004,.0027,gilt)
  for(const t of [0,1]){
    const turn=t?1:-1
    const edge=Array.from({length:19},(_,i)=>pad(i/18,t,.002))
    b.cut(wool).line(brown,edge,.011,6,26)
    const pip=Array.from({length:17},(_,i)=>pad(i/16,t-.024*turn,.0056))
    b.line(gilt,pip,.004,5,23)
  }
  for(let i=0;i<13;i++){
    const v=(i+.5)/13
    const center=(x,y,d)=>pad(.918-y,v+x,.008+d)
    b.cut(wool).stamp(i%2?0xbe7d41:0xe6aa55,center,.032,.059,.0028)
    if(i%2===0)b.stamp(garnet,(x,y,d)=>pad(.918-y,v+x,.011+d),.011,.023)
  }
  // The traveller's mark, a rowan sprig with pairs of leaflets and
  // vermilion berries on an oval field near each rear corner.
  const motif=(x,y,d)=>pad(.64-y,.812+x,d)
  const outline=Array.from({length:18},(_,i)=>{
    const a=TAU*i/18
    return motif(.116*sin(a),.155*cos(a),.009)
  })
  b.cut(wool).surface(0x532326,26,6,(u,v)=>motif(.116*v*sin(u*TAU),.155*v*cos(u*TAU),.004+.003*(1-v)))
  b.loop(gilt,outline,.0036,4,28)
  const stem=Array.from({length:6},(_,i)=>motif(-.018+.0075*i,.037*i-.102,.0091))
  b.line(0xc6924e,stem,.004,4,9)
  for(let j=0;j<3;j++)for(const side of [-1,1]){
    const q=.044*j-.074
    b.surface(j===2?0xe0a657:0xb77c41,4,6,(u,v)=>{
      const tip=sin(PI*v)*(u-.5)
      return motif(.184*q+side*(.073*v+.011*tip)*(1-.097*j),
        q+.051*v-.032*tip,.009+.004*sin(PI*u)*sin(PI*v))
    },false)
  }
  for(const [x,y] of [[-.012,.088],[.038,.092],[.017,.116]]){
    const q=motif(x,y,.01)
    b.cut(wool).oval(0xdc5633,...q,.0056,.0097,.0089,6,4)
  }
}

function skirt(b,s){
  // The registered outlines are in transverse and longitudinal rug
  // coordinates. Even the leather flange follows the underlying rib curve.
  const line=[[.232,.143],[.441,.062],[.648,.081],[.772,.147],[.819,.239],
    [.795,.353],[.741,.47],[.709,.597],[.633,.692],[.474,.718],[.298,.646],[.203,.427]]
  const panel=(u,v,d)=>{
    const [p,t]=spline(line,u,true)
    return cloth(s*mix(.521,p,v),mix(.348,t,v),d)
  }
  b.cut(cordovan).surface((u,v)=>v>.89?0x462116:0x753820,32,9,(u,v)=>{
    const p=panel(u,v,.024+.012*(1-v*v))
    return [...p,.756+.21*sin(PI*v)+.18*hill(v,.79,.173)+.088*cos(TAU*u)]
  })
  function outline(r,d,color,w){
    b.cut(leather).loop(color,Array.from({length:26},(_,i)=>panel(i/26,r,d)),w,5,33)
  }
  outline(1,.016,0x3f2218,.0128)
  outline(.918,.029,0xe3a561,.0037)
  outline(.83,.032,0x4e2a1c,.0042)
  // Individual waxed stitches beside the rolled lip.
  for(let i=0;i<47;i++){
    const u=(i+.117)/47
    b.line(0xdf9859,[panel(u,.87,.032),panel(u+.011,.87,.033)],.00192,3,2)
  }
  // Repoussé leather rosettes around the two panel fasteners.
  for(const [p,v] of [[.531,.171],[.501,.582]]){
    const at=(x,y,d)=>cloth(s*(p-y),v+x,.038+d)
    b.cut(cordovan).stamp(brown,at,.061,.085,.006)
    const [x,y,z]=at(0,0,.003)
    b.stud(x,y,z,.02,copper).stud(x+.007*s,y,z,.013,gold)
  }
}

function stirrup(b,s){
  const x=.47*s,z=-.13
  const strap=[[.171*s,1.498,-.089],[.285*s,1.453,-.09],
    [.378*s,1.358,-.11],[.44*s,1.223,-.113],[.463*s,1.104,-.126],[x,1.016,z]]
  b.belt(brown,strap,.025,[0,0,1],18,.398)
  for(const j of [-1,1])b.cut(leather).line(0xe09f55,strap.map(([x,y,z])=>[x+s*.009,y,z+.016*j]),.0023,4,17)
  const flap=[[x+.006*s,1.033,z],[x+.008*s,1.089,z],
    [.462*s,1.166,-.122],[.455*s,1.193,-.122,.4]]
  b.belt(0x5b2a18,flap,.019,[0,0,1],11,.35)
  b.cut(metal).loop(brass,[[.471*s,1.155,-.151],[.471*s,1.155,-.093],
    [.478*s,1.114,-.094],[.478*s,1.114,-.155]],.0048,5,12)
  b.line(brass,[[.474*s,1.159,-.122],[.485*s,1.115,-.125]],.0038,4,4)
  for(let k=0;k<3;k++)b.stud(.479*s,1.052+.018*k,-.128,.00324,0x241914)
  // A forged arch and broad ribbed tread, with the ball of the rider's
  // foot landing at +/- .47, .86, -.13 in saddle space.
  const ironPath=[[-.067,.856],[-.074,.879],[-.064,.947],[-.046,.985],
    [-.018,1.011],[0,1.019],[.018,1.011],[.046,.985],[.064,.947],[.074,.879],[.067,.856]]
  b.cut(metal).line(brass,ironPath.map(([p,h])=>[x+s*p,h,z]),.0116,7,20,false,.764,[0,0,1])
  b.loop(copper,[[x-.018,1.015,z],[x-.019,1.036,z],[x+.019,1.036,z],[x+.018,1.015,z]],.0064,5,10)
  const shoeShape=t=>sign(t)*abs(t)**.429
  b.surface(iron,16,5,(u,v)=>{
    const a=u*TAU,m=.91+.09*sin(PI*v)
    return [x+.079*shoeShape(sin(a))*m,.839+.019*v,z+.037*shoeShape(cos(a))*m]
  })
  b.surface(brass,16,1,(u,v)=>[x+v*.073*shoeShape(sin(u*TAU)),.858,z+v*.034*shoeShape(cos(u*TAU))])
  b.surface(iron,16,1,(u,v)=>[x+v*.073*shoeShape(sin(u*TAU)),.839,z+v*.034*shoeShape(cos(u*TAU))],true,false,true)
  for(let i=-2;i<=2;i++)b.line(0x624c3e,[[x-.062,.859,z+.013*i],[x+.062,.859,z+.013*i]],.0025,4,2)
}

export function saddlery(b){
  girth(b)
  plate(b)
  const start=b.count
  b.cut(wool).surface((u,v)=>dye(oxblood,0x9a4230,.35+.19*cos(v*19)+.29*sin(u*16)),
    32,33,(u,v)=>{
      const s=2*u-1
      const p=cloth(s,v)
      return [...p,.865+.141*cos(s*PI)+.106*cos(7*s+v*4)+.085*sin(31*v+4*s)]
    },false,false,true)
  for(const s of [-1,1])woolwork(b,s)
  const hem=b.count
  tree(b)
  for(const s of [-1,1])skirt(b,s)
  const irons=b.count
  for(const s of [-1,1])stirrup(b,s)
  return mesh=>{
    // Two relative offsets per iron give an exact rotation of its
    // forged arch. Let the leather twist gradually below the saddle.
    const twist=(s,tangent)=>(x,y,z,i)=>{
      if(i<irons||x*s<0)return [0,0,0]
      const w=range(y,1.244,1.056)
      const u=(x-s*.47)*w,v=(z+.13)*w
      return tangent?[v,0,-u]:[u,0,v]
    }
    const rider=mesh.parent.parent.userData
    const drape=shapes(mesh,
      (x,y,z,i)=>{
        if(i<start||i>=hem)return [0,0,0]
        const f=range(y,1.254,.958)*range(z,-.176,.443)
        return [sign(x)*.026*f,.012*f,.018*f]
      },
      (x,y,z,i)=>{
        const f=i>=irons?range(y,1.279,.859):0
        return [sign(x)*f*.026,.008*f,.054*f]
      },twist(-1,true),twist(-1,false),twist(1,true),twist(1,false))
    return (a,move,canter,seat)=>{
      drape[0]=(.39+.44*canter)*move*(.766+.386*sin(2*a+.218))
      drape[1]=range(seat,.319,0)*move*sin(a+.461)
      const side=rider.vaultSide
      const angle=side?side*ironSwivel(rider.vaultQ):0
      drape[2]=side<0?sin(angle):0
      drape[3]=side<0?cos(angle)-1:0
      drape[4]=side>0?sin(angle):0
      drape[5]=side>0?cos(angle)-1:0
    }
  }
}
