import {glaze} from '../carve.js'
import {ash,chalk,flint,tarn,gilt,ore} from './arcade-carve.js'

const {sin,cos,PI}=Math

// Each voussoir has its own worn bevel. End faces are left open where
// the next wedge is keyed into the same radial plane. Only the difference
// in depth is exposed there, and is closed by the joint in arcade-spans.
export function voussoir(out,corners,ends,bevel,dye,shade,edges,seed) {
  const [lo,hi]=ends
  const a=corners.map(([x,y])=>[x,y,lo])
  const b=corners.map(([x,y])=>[x,y,hi])
  for(const i of edges){
    const n=(i+1)%4
    out.quad(a[i],a[n],b[n],b[i],dye,shade*.649)
  }
  for(const rim of [a,b]){
    const f=rim===a?-1:1
    const wash=.89+.109*f
    const bed=rim.map(([x,y,z],i)=>{
      const next=rim[(i+1)%4],prev=rim[(i+3)%4]
      const wear=sin(seed+.79*i+f)
      const u=(i%2 ? .037 : .092)*(1+.264*wear)
      const v=(i%2 ? .092 : .037)*(1-.347*wear)
      return [x+(next[0]-x)*u+(prev[0]-x)*v,y+(next[1]-y)*u+(prev[1]-y)*v,
        z+f*bevel,.857+.106*wear]
    })
    out.face(bed,dye,shade*wash,f<0)
    for(let i=0;i<4;i++){
      const n=(i+1)%4
      const light=(i===0 ? .416 : i===2 ? 1.14 : .741)*shade*wash
      out.quad(rim[i],rim[n],bed[n],bed[i],dye,light)
    }
  }
}

// Across the arch, two projecting rolls frame the hollow keel. Between
// adjacent stones the transverse groove is cut directly into the intrados.
// The inner stations stay put even where a block sticks out on one side.
const ribs=[
  [-1.356,-.019,.564],[-1.217,-.141,.976],[-1.084,-.164,1.169],
  [-.973,-.058,.693],[-.817,.039,.35],[0,.108,.744],
  [.817,.039,.35],[.973,-.058,.693],[1.084,-.164,1.169],
  [1.217,-.141,.976],[1.356,-.019,.564]
]
const hollow=glaze(flint,ash,.467)
export function soffit(out,at,t,u,ends,broken,lo,light) {
  const stations=[[ends[0],0,.883],...ribs,[ends[1],0,.883]]
  const start=at(0,t),end=at(lo,u)
  const rows=[0,.049,.951,1]
  out.surface(ash,stations.length-1,3,(s,v,i,j)=>{
    const [z,offset,lum]=stations[i],edge=i===0||i===stations.length-1
    const k=rows[j],joint=j===0||j===3
    const chipped=broken&&j>=2
    const depth=chipped ? lo : offset+(joint&&!edge ? .056 : 0)
    // Keep the outside edges exactly on the straight return of the
    // neighbouring bevel. The body of the block follows the curved bed.
    const [x,y]=edge?[start[0]+(end[0]-start[0])*k,start[1]+(end[1]-start[1])*k]:
      at(depth,t+(u-t)*k)
    const color=Math.abs(z)<.92?hollow:chalk
    return [x,y,z,light*lum*(joint&&!edge ? .47 : 1),s,k,color]
  })
}

// The heraldry of the watercourse, seen from directly underneath. Leaves
// fold down out of the keystone around one beaten copper drop.
export function pendant(q,x,y,old) {
  const count=old?5:6,base=y-.349
  const copper=old?glaze(ore,tarn,.46):gilt
  q.bone.turn(x,0,[[base-.432,.347,.621],[base-.29,.618,.983],
    [base-.12,.727,.782],[base+.118,.888,1.034],[base+.547,.936,.616]],flint,12,.023)
  const first=q.gold.count
  q.gold.turn(x,0,[[base-1.324,.026,.49],[base-1.151,.163,.967],
    [base-.983,.231,1.137],[base-.853,.179,.712],[base-.731,.104,.651],
    [base-.529,.167,.96],[base-.441,.367,1.087],[base-.294,.41,.683]],copper,9,.15)
  for(let j=1;j<8;j++)q.gold.f.push(first,first+j+1,first+j)
  for(let i=0;i<count;i++){
    const angle=i*2*PI/count+.28,reach=old&&i===1 ? .733 : 1.15
    // A crisp ridge and two curved, recessed margins. Both ends run
    // into the solid bell, leaving no flat ornament on its surface.
    q.trim.surface(chalk,2,5,(u,t,k)=>{
      const bend=sin(PI*t)
      const radius=reach*(.263+.767*t+.117*bend)
      const a=angle+(u-.5)*(.068+.685*bend)
      const rise=base-.46+.742*t*t+.148*bend*(k===1?-1:1)
      return [x+radius*sin(a),rise,radius*cos(a),.471+.649*t+(k===1 ? .19 : 0),u,t,
        k===1?chalk:ash]
    })
  }
}
