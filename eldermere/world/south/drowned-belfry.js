import {PI,TAU,random} from '../land.js'
import {archPoint} from '../masonry.js'
import {archway,archivolt,lancet,band} from '../city-mason.js'
import {C,block,place,setDown,crocket,shaft,hoop} from './drowned-fabric.js'
import {tenor} from './drowned-tide.js'
import {light} from './drowned-parish.js'

const {sin,cos,abs,max}=Math
const [X,axis,Z]=tenor
const gate=2.761,half=5.38
const floor=.441,ledge=8.44,cap=20.317

// A continuous oak lintel sits across both braces. The straps wrap over
// the top and underside, and a stepped boss closes the end of the axle.
function bearing(q,z) {
  const beam=z-.917
  q.oak.box(0,axis+.093,beam,9.04,.379,.467,C.oak,.947,.046)
  const boss=(d,r,b)=>[0,axis,beam+d,r,b]
  q.gilt.tube([boss(-.483,.161,.58),boss(-.476,.278,.71),
    boss(-.347,.351,.916),boss(-.33,.441,.68),boss(.319,.459,.577),
    boss(.342,.432,.83),boss(.349,.346,1)],C.iron,12)
  q.gilt.tube([boss(.314,.376,.63),boss(.374,.409,.918),
    boss(.419,.386,1),boss(.438,.346,.944),boss(.446,.276,.394),
    boss(.501,.271,.695),boss(.511,.155,.696)],C.copper,12)
  q.gilt.tube([boss(.461,.201,.58),boss(.597,.198,.981),
    boss(.633,.127,1.187),boss(.642,.001,.663)],C.gold,6)
  for(const s of [-1,1]){
    q.oak.rod([s*4.539,axis-1.547,beam+.021],[s*1.17,axis+.043,beam+.021],
      .236,C.oak,5,.154)
    for(const u of [.619,1.46,3.614]){
      q.gilt.box(s*u,axis+.093,beam,.158,.449,.548,C.iron,.873,.038)
      for(const t of [-1,1]){
        const y=axis+.093+t*.116
        const p=(d,r)=>[s*u,y,beam+d,r]
        q.gilt.tube([p(.239,.053),p(.287,.061),p(.327,.013)],C.gold,6,.792)
      }
    }
  }
}

function chamber(q,front){
  const r=4.041,spring=5.83,rise=5.156
  const z=half
  archway(q,{y:ledge,z,width:half*2,r,spring,rise,top:cap-ledge,depth:.763,
    color:C.ash,edge:C.ivory,thick:.574,detail:front?2:1,n:11})
  // The upper last of the great bell arch carries a string of pendant
  // cusps. The front sightline to the moving bell remains unobstructed.
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const teeth=[]
      for(let i=0;i<=4;i++){
        const t=(j+i/4)/6
        const notch=sin(PI*i/4)*.243-.023
        const [x,y]=archPoint(r-notch,rise-notch,t)
        teeth.push([side*x,ledge+spring+y,z+.064,.079])
      }
      q.trim.tube(teeth,C.break,5)
    }
    const u=side*4.812
    shaft(q,u,z+.011,ledge+.124,spring-.119,.366,true)
    lancet(q,side*3.843,17.408,z+.007,.734,1.862,false,1,C.break,true)
  }
  if(front)bearing(q,z)
  q.trim.box(0,cap-.076,z+.082,2*half+.203,.203,.368,C.ivory,1.137,.041)
  for(let i=-7;i<=7;i++){
    const x=i*.674
    q.trim.box(x,cap-.397,z+.071,.344,.473,.286,C.break,.771)
    q.trim.box(x,cap-.479,z+.169,.421,.157,.237,C.ivory,.957)
  }
}

function crossing(q,front){
  const h=ledge-floor
  if(front) {
    archway(q,{y:floor,z:half,width:half*2,r:gate,spring:3.734,rise:3.597,
      top:h,depth:1.281,color:C.tuff,edge:C.break,thick:.629,n:10,detail:2})
    for(const side of [-1,1]){
      const x=side*3.184
      shaft(q,x,half+.117,.721,3.437,.259,true)
      light(q,side*4.013,2.116,half+.012,.736,3.361,0xb55a36,2)
    }
  } else {
    q.wall.box(0,ledge*.5,half-1.309,8.215,ledge,2.615,C.tuff,.817)
    for(const s of [-1,1]){
      lancet(q,s*1.631,1.09,half+.013,1.831,5.532,false,1,C.ash,true)
      const inside=block()
      light(inside,s*1.917,1.627,.011,1.277,3.296,0xce743b,2)
      place(q,inside,0,0,gate,PI)
    }
  }
  q.trim.box(0,ledge-.113,half+.088,half*2+.477,.353,.483,C.break,.984,.067)
  q.trim.box(0,ledge-.457,half+.094,half*2+.192,.173,.302,C.ash,.816,.041)
}

// The copper steeple has lost an entire wedge. Bare rafters reveal a
// second smaller cap and a broken spine through the missing lead sheets.
function brokenSpire(q){
  const r=4.831,h=11.372,y=cap+.92
  const rnd=random(5392)
  band(q.trim,0,cap,0,half+.12,.183,C.break)
  band(q.wall,0,cap+.156,0,half-.174,.527,C.tuff)
  band(q.trim,0,cap+.679,0,half+.229,.237,C.ivory)
  band(q.trim,0,y,0,r,.48,C.copper,.81,8,r+.382)
  const knots=[[.0,1.103],[.053,.986],[.109,.887],[.256,.693],[.503,.451],[.738,.217],[.925,.047],[1,.019]]
  const pt=(i,j,dr=0)=>{
    const [t,w]=knots[j],a=i*TAU/16+PI/8
    const u=(r*w+dr)
    return [u*sin(a)+.51*t*t,y+h*t,u*cos(a)-.3*t]
  }
  for(let i=0;i<16;i++){
    const n=[2,1,3,4,7,6,5,4,4,3,4,6,7,6,4,3][i]
    const rib=[]
    for(let j=0;j<=7;j++){
      const [t,w]=knots[j]
      if(j<=n||(i%2===0&&j<=6)){
        rib.push([...pt(i,j,.027),.036+.076*w])
      }
      if(j===0||j>n)continue
      const near=(u,v)=>[...pt(u,v),v*.026+.79,4+u/16,knots[v][1]]
      const a=near(i,j-1),b=near(i+1,j-1),c=near(i+1,j),d=near(i,j)
      if(j===n&&n<6)q.spire.triangle(a,b,i%3?d:c,C.copper,rnd(.711,1.121))
      else q.spire.quad(a,b,c,d,C.copper,rnd(.77,1.137))
      if(i%2===0&&j<=4){
        const A=pt(i,j,-.13),B=pt(i+2,j,-.13)
        q.trim.rod(A,B,.142,C.oak,5,.126)
      }
    }
    q.trim.tube(rib,C.break,5,.837)
  }
  q.trim.rod([0,y,0],[.68,y+h+1.352,-.17],.382,C.oak,7,.074)
  q.gilt.rod([-.03,y+h+.671,-.17],[1.292,y+h+.763,-.17],.054,C.gold,5)
  hoop(q.gilt,.684,y+h+.663,-.17,.391,.059,C.gold,15)
  for(const s of [-1,1])for(const t of [-1,1]){
    crocket(q,s*4.931,cap+.862,t*4.921,.688,
      s===t?6.324:5.239,s===-1&&t===-1)
  }
}

function foundation(q,x,z,h,r,broken=false){
  const b=.638
  band(q.wall,x,b,z,r,h-b+.017,C.tuff,.813,4,r*1.27)
  band(q.trim,x,b,z,1.46*r,1.111,C.shade,.875,4,1.568*r)
  band(q.trim,x,b+1.103,z,1.317*r,.371,C.break,.917,4,1.51*r)
  for(let i=1;i<4;i++){
    const u=1.27-.053*i
    band(q.trim,x,h*i*.242+1.263,z,u*r,.176,C.break,.862,4,u*r+.083)
    band(q.trim,x,h*i*.242+1.134,z,u*r+.062,.139,C.ash,.673)
  }
  crocket(q,x,h,z,r,4.91*r,broken)
}

// A pair of buttress piers straddles the water. A long pointed rampant
// arch bridges the gap, with a smaller echo leading into the belfry.
function flyer(q,s){
  const h=s>0?13.435:10.387
  const x=s*9.825,z=2.41
  foundation(q,x,z,h,.721,s<0)
  for(const offset of [0,4.187]){
    const base=h-offset-.636
    const a=(u,v)=>[s*(5.193+4.693*u),base+4.371*(1-u*u)+v,z+.087]
    const top=[]
    for(let i=0;i<9;i++){
      const t=i/9,n=(i+1)/9
      const f=(u,d,b)=>[...a(u,d).slice(0,2),z+b]
      const low=(u)=>-1.443*u*u-.164
      for(const sign of [-1,1]){
        const b=sign*.424
        q.wall.quad(f(t,low(t),b),f(n,low(n),b),f(n,.592,b),f(t,.592,b),C.tuff,.812)
      }
      q.trim.quad(f(t,.592,.43),f(t,.592,-.43),f(n,.592,-.43),f(n,.592,.43),C.ash)
      q.trim.quad(f(t,low(t),.424),f(t,low(t),-.424),f(n,low(n),-.424),f(n,low(n),.424),C.shade,.623)
      top.push([...a(t,.569),.156,1,3.18])
    }
    top.push([...a(1,.569),.159,1,3.18])
    q.trim.tube(top,C.break,5,.961)
  }
}

export function belfry(state,lantern){
  const {nav}=state
  const assembly=block(),q=block()
  for(let k=0;k<4;k++){
    const p=block(),front=k%2===0
    chamber(p,front)
    crossing(p,front)
    place(q,p,0,0,0,PI*k/2,1,1,1,k===1?.817:.983)
  }
  for(const s of [-1,1]){
    for(const b of [-1,1]){
      const u=s*5.029,v=b*5.193
      foundation(q,u,v,cap-.013,.691)
      shaft(q,u,v+b*.872,.439,8.271,.427,true)
      nav.block(X-u,Z-v-b*.107,2.118,2.392,24.539,.382)
    }
    flyer(q,s)
    nav.block(X-s*9.825,Z-2.41,2.214,2.214,s>0?17.21:11.916,.28)
    nav.block(X-s*7.472,Z-2.41,4.918,1.032,9.935,s>0?7.13:4.41,true)
    nav.block(X-s*(gate+half)*.5,Z,half-gate,half*2+.34,cap,.341)
    nav.block(X-s*3.208,Z,1.209,half*2+.813,3.832,.341)
  }
  const clearance=nav.block(X,Z,gate*2,half*2+.481,17.374,4.04,true)
  if(clearance)clearance.underside=x=>{
    const r=gate,rise=3.59,L=(rise*rise+r*r)/(2*r)
    return 4.034+Math.sqrt(max(0,L*L-(abs(x-X)+L-r)**2))
  }
  // Vault ribs can be seen from horseback through the lower arch.
  q.wall.box(0,8.334,0,10.62,.37,10.59,C.tarn,.619)
  for(const v of [-3.89,-.28,3.91]){
    archivolt(q.trim,0,.71,v,gate-.093,3.48,3.482,
      [[-.029,-.191,.562],[.057,.091,.968],[.227,.192,.813],[.313,.061,.541]],C.break,9)
  }
  brokenSpire(q)
  place(assembly,q,X,0,Z,PI)
  setDown(state,assembly,'Campanile',464,true,lantern)
}
