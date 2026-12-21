import { TAU, circle, mix, range, spline, shapes, vec } from './etch.js'
import { Cut, grain, xyz, samples, signed, fold, bump, loopAt, thong, sew, shade } from './traveler-cut.js'
import { crook } from './traveler-creel.js'
import { legParts as roadBoots } from './traveler-boots.js'

const { cos, sin, PI, max }=Math
const hide=0x654127, saddle=0x9b653c, burnt=0x4a2a1b, bronze=0xb88745
const brass=0xc49651, oil=0x301c12, thread=0x9e7c4e

// An unstructured leather wallet, worn low and wrapped round one hip.
// The back is left free above the staff so the mantle can lift on a run.
function casework(b){
  b.as(grain.hide).loft(0x492e20,[
    [-.176,.067,.024,-.005,-.051,.42],[-.143,.139,.041,-.031,-.028,.67],
    [-.089,.167,.051,-.035,-.023,.78],[-.039,.168,.057,-.035,-.015,.67],
    [.022,.158,.054,-.039,-.008,.72],[.068,.131,.031,-.028,-.005,.59],
    [.083,.054,.021,-.022,-.002,.52]
  ],20,10)
  const sections=[
    [-.195,.071,.014,.028,-.066,.52],[-.186,.128,.047,.033,-.043,.78],
    [-.159,.16,.069,.031,-.031,.94],[-.097,.183,.077,.032,-.026,.98],
    [-.021,.192,.074,.031,-.019,.9],[.044,.186,.072,.027,-.012,.83],
    [.077,.177,.06,.021,-.012,.78],[.093,.142,.04,.019,-.009,.81],
    [.101,.071,.029,.018,-.022,.83],[.096,.002,.001,.016,-.014,.74]
  ]
  const bag=(a,v,h=0)=>{
    const [y,rx,rz,z,x,w]=spline(sections,v)
    const side=signed(sin(a),.807)
    const press=bump((side+.516)/.117)+bump((side-.693)/.093)
    const f=.62*fold(6*a+1.294*cos(4*a)-1.9*v)+.443*cos(8*a+3*v)+.16*sin(14*a+v)
    const k=range(v,1,.565)
    const seam=v-.271-.062*side+.023*sin(3*a)
    const pinch=bump(seam*33)-.831*bump((seam+.038)*26)
    const crease=.84*pinch+.29*sin(32*v+5*side+.48*cos(7*a))
    const d=(.0067*f-.008*press+.008*crease)*k+h
    const scuff=.779+.19*sin(a*3+1.44)+.079*cos(12*a+3.16*v)+.12*f+.251*crease-.179*press
    return [x+side*(rx+d),y+k*(.017*side+.006*cos(a*3+.41)+.0036*f),
      z+(rz+d)*signed(cos(a),.692),max(.133,scuff*w)]
  }
  b.as(grain.hide).surface(0x89572f,44,26,(u,v)=>bag(TAU*u,v))
  loopAt(b,burnt,a=>bag(a,.128,.0016),.0061,41)
  sew(b,(u,d)=>bag(TAU*u,.161+.0081*d,.0036),thread,48,.0018)
  // The middle of the pouch hangs between two pulled-in corners.
  // The reinforced edge has a light upper half and dark return.
  const welt=(u,k,d=0)=>{
    const a=(u-.5)*2.72
    return bag(a,.177+.137*sin(a)*sin(a)+.037*sin(5*a)+.009*k,.0028+d)
  }
  b.line(0x492719,samples(34,u=>xyz(welt(u,0))),.0067,5,36)
  b.line(0xb07645,samples(32,u=>xyz(welt(u,.61,.0033))),.0033,4,36)
  sew(b,(t,d)=>welt(t,1.61+.32*d,.0027),0xcc9c5e,27,.00189)
  const flap=(u,v,h=0)=>{
    const a=PI*(u-.5)*.961,side=sin(a)
    const fall=.127+.097*bump((side+.43)/.618)-.035*side
    const t=mix(.603-fall,.879,v)
    const [x,y,z,w]=bag(a,t,.0077+h)
    const roll=.008*cos(14*u+1.37*v)+.0056*sin(23*u-.78*v)
    const dent=bump((u-.288-.027*v)*26)+.7*bump((u-.623+.087*v)*19)
    const polish=bump((v-.094)*9)+.71*bump((v-.683+.062*sin(7*u))*7)
    return [x*.992,y+.004*cos(12*u),z+.014+roll-.007*dent,
      (.764+.411*w)*(.931+.154*cos(14*u)-.076*sin(8*u)+.251*polish-.237*dent)]
  }
  b.surface(saddle,37,12,(u,v)=>flap(u,v),false)
  // Two rowan sprigs pressed into the flap. Follow its actual triangles
  // so the thin ridges remain seated even across the folds in the lid.
  tooling(b,flap)
  b.as(grain.hide)
  b.line(0x482719,samples(37,t=>xyz(flap(t,.01))),.00496,4,37)
  b.line(0x9c6635,samples(37,t=>xyz(flap(t,.065,.00114))),.0023,4,37)
  sew(b,(t,d)=>flap(t,.095+d*.009,.0021),0xbd975f,32,.00169)
  // Short cracks in the polished roll, broken where the leather folds.
  for(let i=0;i<13;i++){
    const u=.124+.061*i,v=.788+.043*cos(17*i)
    const edge=samples(6,t=>{
      const p=flap(u+.009*sin(t*4.3+i)+.024*t,v-.161*t,.0017)
      return [...xyz(p),.073+.871*sin(t*PI)]
    })
    b.line(i%3?0x613722:0xc49058,edge,.00238,3,6)
  }
  // The clasp is held by a short double thickness of leather. A second
  // tab on the far side is left clear for the key taken at the water.
  const hasp=[
    [-.116,.087,.029,.72],[-.122,.051,.10,.73],[-.126,.019,.107,.94],
    [-.129,-.039,.117,1],[-.136,-.082,.109,.93],[-.134,-.121,.095,.84],[-.13,-.152,.082,.23]
  ]
  thong(b,hasp,.024,.0062,burnt,14,0xa96f3a,0xc79854)
  b.as(grain.brass).oval(bronze,-.133,-.067,.119,.025,.027,.0066,11,6)
  b.loop(brass,circle(14,a=>[-.133+.021*sin(a),-.067+.022*cos(a),.125]),.0024,4,16)
  b.as(grain.stone).oval(0x395342,-.133,-.067,.126,.012,.012,.005,9,5)
  b.as(grain.hide).line(hide,[[.101,.005,.094],[.133,-.012,.112],[.152,-.031,.136],
    [.151,-.057,.112],[.133,-.076,.079]],.0132,6,11,false,.512)
  b.as(grain.brass).loop(brass,circle(10,a=>[.139+.014*sin(a),-.051+.015*cos(a),.133]),.0031,4,13)
}

function tooling(b,flap){
  function at(u,v,rise) {
    const x=u*37,y=v*12,i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j
    const p=flap(i/37,j/12),q=flap((i+1)/37,(j+1)/12)
    const r=s>t?flap((i+1)/37,j/12):flap(i/37,(j+1)/12)
    const lo=Math.min(s,t),hi=Math.max(s,t)
    const d=[0,1,2].map(k=>p[k]*(1-hi)+q[k]*lo+r[k]*(hi-lo))
    d[2]+=rise
    return d
  }
  // The heel of the awl leaves a dark lip below the gilt impression.
  function bough(origin,tip,arc,dx,dy){
    const stem=t=>[mix(origin[0],tip[0],t)+arc*sin(PI*t),mix(origin[1],tip[1],t)]
    const cut=color=>b.as(color?grain.brass:grain.hide)
    for(const gilt of [false,true]){
      cut(gilt).line(gilt?0xb67b37:0x391e12,samples(15,t=>at(...stem(t),gilt?.0011:0)),gilt?.00086:.00168,4,19)
      function leaf(t,d,size){
        const [x,y]=stem(t)
        const a=dx*d*size,c=dy*size*(d?.6:1)
        const extra=gilt?.72:1.
        cut(gilt).surface(gilt?0xc09146:0x4e2616,4,7,(u,v)=>{
          const z=u*2-1,span=(.022+sin(PI*v)**.817)*(1.24-.54*v)*extra
          const bend=.193*span+.806*v
          const U=x+a*bend+span*z*dx*(d?.245:.318)
          const V=y+c*v+.071*dy*sin(v*PI)-.132*span*d*dy*z
          const pt=at(U,V,gilt?.00121+.0011*span*(1-Math.abs(z)):.00073)
          return [...pt,gilt?(.6+.27*z+.15*v):.58]
        },false)
      }
      for(let k=0;k<3;k++){
        leaf(.144+.218*k,-1,1-.127*k)
        leaf(.201+.218*k,1,.92-.079*k)
      }
      leaf(.718,0,.813)
    }
  }
  bough([.413,.16],[.431,.581],-.004,.029,.15)
  bough([.602,.139],[.674,.552],-.006,.041,.154)
}

function binding(b){
  const brace=[
    [-.111,.042,-.053,.69],[-.079,.09,.042,.78],[-.018,.069,.106,1],
    [.038,.03,.122,.95],[.087,-.061,.114,1],[.102,-.13,.101,.92],[.077,-.181,.042,.7]
  ]
  thong(b,brace,.024,.0063,0x57341f,18,0x825026,thread)
  // The staff is free to shift lengthwise through the two sleeves.
  for(const s of [-1,1]){
    const cy=s>0?.057:-.083,cx=.035-.488*cy
    const loop=(u,v,d=0)=>{
      const a=(u-.5)*PI,q=.053*sin(a)+.0046*(2*u-1)
      const y=mix(-.017,.017,v)
      const z=.054+.164*max(0,cos(a))**.781
      return [cx+.898*q-.437*y,cy+.437*q+.898*y,z+d,.69+.258*cos(a)+.089*sin(PI*v)]
    }
    b.as(grain.hide).surface(0x7d4a2e,16,5,(u,v)=>loop(u,v),false)
    for(const j of [0,1]){
      b.line(burnt,samples(15,u=>xyz(loop(u,j))),.0041,4,16)
      sew(b,(t,q)=>loop(t,j?.83+q*.037:.17+q*.037,.00138),0xb08b55,14,.00136)
      const [x,y,z]=loop(j?.896:.104,.5)
      b.as(grain.brass).oval(0xb88a53,x,y,z,.006,.006,.004,6,4)
    }
  }
}

export function basket(b){
  casework(b)
  // Block the filled wallet into a rounded barrel. Shape the stitching,
  // pressed leaves and hardware along with the hide. Keep the shaft and
  // its two sleeves at their original grip and ground-contact points.
  for(let i=0;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2]
    const bow=bump((x+.034)*6.42)
    const lip=range(y,-.016,.099),heel=range(y,-.039,-.185)
    const front=range(z,.011,.084)
    b.p[i]*=.97-.152*lip*(1-bow)-.177*heel
    b.p[i+1]+=lip*(.024+.048*bow)-heel*(.013+.021*bow)
    b.p[i+2]+=front*(.016*bow+.011*heel)*range(z,.152,.112)
  }
  binding(b)
  b.dyeHide()
  const start=b.p.length/3
  shade(b,0,(x,y,z)=>(.61+.449*range(y,-.221,.091))*(1-.393*bump((x+.486*y-.034)/.048)))
  crook(b)
  shade(b,start,(x,y,z)=>.77+.091*cos(17*y+.43)+.126*range(y,.361,.92))
  return [start,b.p.length/3]
}

// The narrow diagonal sash crosses the left shoulder. A broad second
// saddle strap carries the other corner, easing under the rolled lid.
// Morph only the lower end as the load shifts on a stride.
export function shoulderStrap(hero){
  const b=new Cut(),bag=hero.pack
  const strap=thong(b,[
    [.172,.457,.019,.68],[.18,.493,.067,.919],[.179,.502,.098,.963],
    [.169,.481,.133,1],[.148,.449,.152,1],[.113,.418,.169,1.027],
    [.091,.386,.179,.96],[.071,.362,.207,.914],
    [.055,.342,.25,.912],[.046,.314,.272,.771],[.047,.282,.271,.39]
  ],.031,.0069,0xa26b38,28,0x58311b,0xd19e5d,-.113)
  b.as(grain.hide)
  for(const s of [-1,1]){
    b.line(0xc89552,samples(25,t=>strap(s*.846,t,1.064)),.0028,4,26)
    b.line(0x67412a,samples(23,t=>strap(s*.525,t,1.042)),.00162,3,24)
  }
  const buckle=(u,v)=>strap(u,.515+v*.056,1.53)
  b.as(grain.brass).loop(bronze,circle(19,a=>buckle(1.179*signed(cos(a),.438),signed(sin(a),.464))),.0042,5,21)
  b.line(0xd7a359,[buckle(-1.177,.21),buckle(.03,.146),buckle(1.183,.112)],.00383,4,6)
  for(const v of [.329,.389,.674,.741]){
    const [x,y,z]=strap(0,v,1.147)
    b.oval(v<.5?0x3c2119:brass,x,y,z,.0046,.0052,.0036,7,4)
  }
  b.dyeHide()
  const belt=b.mount(bag.parent,bag.material,'Wallet shoulder strap')
  const weight=(y,z)=>range(y,.449,.329)*range(z,.142,.216)
  const drift=shapes(belt,(x,y,z)=>[weight(y,z),0,0],(x,y,z)=>[0,weight(y,z),0],(x,y,z)=>[0,0,weight(y,z)])
  const anchor=vec(.046,.098,.078),delta=vec()
  return ()=>{
    delta.copy(anchor).multiply(bag.scale).applyQuaternion(bag.quaternion).add(bag.position)
    drift[0]=delta.x-.041
    drift[1]=delta.y-.314
    drift[2]=delta.z-.272
  }
}

export function straps(load,mat){
  const b=new Cut()
  for(const s of [-1,1]){
    const n=s<0?.306:.235
    const strip=samples(11,v=>[
      s<0?-.17-.048*sin(v*2.184)+.011*v:.137+.028*sin(PI*v)+.016*v,
      (s<0?.015:.061)-v*n,.081+.023*sin(v*PI)+.019*v+.029*v*v,
      (.881+.12*cos(4*v))*(1-.78*range(v,.891,1))
    ])
    const ribbon=thong(b,strip,s<0?.013:.0109,.0049,hide,14,oil,0x93754d)
    const buckle=[[-1.31,.042],[-1.012,.001],[1,.001],[1.24,.028],[1.171,.111],[.79,.124],[-1.15,.118]]
    b.as(grain.brass).loop(bronze,buckle.map(([q,v])=>ribbon(q,v,1.25)),.00342,4,13)
    for(const t of [.216,.29,.365]){
      const [x,y,z]=ribbon(0,t)
      b.as(grain.hide).oval(0x211b13,x,y,z,.0028,.0033,.00167,6,4)
    }
    const [x,y,z]=ribbon(0,.947)
    b.as(grain.brass).oval(brass,x,y,z,.0059,.0071,.0028,7,4)
  }
  b.dyeHide()
  return b.mount(load,mat,'Loose harness ends')
}

// The skinned traveller still needs the full lasted boot, including
// every point of the tread. The visible gaiters belong to the skin.
export function contactBoot(s){
  return roadBoots(s).boot
}

// Keep the actual lasted boots for correct tread contact. Change the
// colour, take in the knees and fit the old oxblood gaiters more closely.
export function legParts(s) {
  const parts=roadBoots(s)
  for(const piece of [parts.thigh,parts.shin,parts.boot]){
    for(let i=0;i<piece.p.length;i+=3){
      const cloth=piece.c[i+1]>piece.c[i]
      const height=piece.p[i+1]
      if(piece!==parts.boot){
        const k=cloth?.904:.944+.056*range(height,-.35,-.438)
        piece.p[i]*=k
        piece.p[i+2]*=k
      }
      const wear=.866+.13*sin(84*height+13*piece.p[i])+ .087*cos(31*piece.p[i+2])
      if(cloth){
        piece.c[i]*=.672*wear
        piece.c[i+1]*=.449*wear
        piece.c[i+2]*=.694*wear
      } else if(piece.uv[i/3*2]<grain.brass){
        piece.c[i]*=.63*wear
        piece.c[i+1]*=.478*wear
        piece.c[i+2]*=.727*wear
      }
    }
  }
  return parts
}
