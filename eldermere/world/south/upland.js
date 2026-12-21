import {Carving,glaze} from '../carve.js'
import {mix,smooth,noise,hash} from '../land.js'
import {edge,xmin,extent,length} from './ground.js'
import {uplandInk} from './upland-plate.js'
import {gradeHeight} from './upland-pass.js'
import {growWoods} from './upland-woods.js'

const {sin,cos,hypot,abs,max,min,exp}=Math
const radii=[0,2.6,5.5,9,13.5,18.5,24,30,37,45,54,64,75,87,100,114,
  130,147,165,184,204,225,247,270,294,319,345,372,400,429,459,490,522,555,592,636]

function bed(x,z,d,y) {
  const q=noise(x*.011,z*.012,379)-.5
  const l=noise(x*.0073,z*.0061,173)-.5
  const u=x*.751+z*.66,v=z*.751-x*.66
  // Shear the transverse valleys and the shoulder of each ridge. Dark
  // gullies travel down a face instead of ending at each contour.
  const scar=noise(u*.026+q*.34,v*.014,218)-.5
  const rib=1-abs(2*noise(u*.039+.496*l,v*.013+.291*scar,1005)-1)
  const nick=noise(x*.116,z*.093,862)-.5
  const t=d+43*l+19*q+8*scar
  const lower=23+17*q+11*scar+5*nick+6*rib+12*l
  const ridge=exp(-(((t-94)/46)**2))
  const medial=exp(-(((t-224)/64)**2))
  const upper=exp(-(((t-437)/99)**2))
  const rift=abs(2*noise(u*.0043,v*.0053,745)-1)
  const ridgelet=abs(2*noise(u*.008,v*.0073,196)-1)
  const detail=.769+.224*q+.14*scar+.079*rib+.034*nick
  const high=59*medial*(1.193-.67*rift-.267*ridgelet)
  const ice=108*upper*(1.19-.553*ridgelet-.425*rift)
  let elevation=lower+detail*(ridge*(14+18*rift)+high+ice)
  // The twin keep and its eye, moon stair and the two creatures of the
  // glens are each framed by a saddle when seen over the long road.
  const moon=smooth(630,682,z)*smooth(252,21,abs(x+.147*(z-670)))
  const keep=smooth(-328,-518,z)*smooth(299,32,abs(x-61))
  const col=smooth(479,630,z)*smooth(154,9,abs(abs(x)-.441*(z-51)))
  elevation-=max(moon,keep,col)*max(0,elevation-19-.41*lower)*.953
  // Keep the upper valley's original skyline. This is a static contour:
  // as the viewer crosses the pass all peaks retain their parallax.
  const west=smooth(153,324,-x)*smooth(-137,-525,z)
  const east=smooth(462,723,x)*smooth(-634,-366,z)
  const north=smooth(-153,-342,z)*(1.-.933*max(west,east))
  elevation-=north*max(0,elevation-7-.384*lower)
  elevation-=smooth(-481,-732,z)*smooth(411,169,abs(x))*48
  const flank=smooth(164,-129,z)*smooth(293,472,abs(x))
  elevation-=flank*max(0,elevation-42-.437*lower)*.389
  const level=mix(y,elevation,smooth(0,37,d))
  const stone=glaze(0x1e322f,0x636854,.418+.438*q+.216*scar+.183*rib)
  const top=glaze(0x343d41,0x7c9584,.628+.348*scar+.181*nick)
  const colour=glaze(stone,top,smooth(36,136,level))
  return [x,level,z,.773+.331*rib+.224*nick,u,d,colour]
}

function coastline(land,outside) {
  // Clockwise, starting on the northern lip. The original apron was
  // sampled at irregular intervals. Keep every one on the inner edge.
  const ring=[...outside.north.slice(0,-1),...outside.east.slice(1).reverse()]
  const push=(x,z)=>ring.push([x,gradeHeight(x,z,land.south.surface(x,z)),z])
  for(let z=edge;z<edge+length;z++)push(xmin+extent,z)
  for(let x=xmin+extent;x>xmin;x--)push(x,edge+length)
  for(let z=edge+length;z>edge;z--)push(xmin,z)
  ring.push(...outside.west.slice(0,-1))
  return ring
}

function traverse(m,a,b) {
  // Join different sampling densities by the common survey index. A
  // skipped edge sample still belongs to exactly one adjacent triangle.
  let i=0,j=0
  while(i<a.length-1||j<b.length-1){
    const x=a[i][1],y=b[j][1]
    if(j===b.length-1||i<a.length-1&&a[i+1][0]<=b[j+1][0]) {
      m.f.push(x,a[i+1][1],y)
      i++
    } else {
      m.f.push(x,b[j+1][1],y)
      j++
    }
  }
}

export function* makeUplands({land,studio},live,outside,shoulder) {
  const ring=coastline(land,outside),m=new Carving()
  const n=ring.length
  const p=ring.map(([x,y,z],i)=>{
    const r=hypot(x,z-66)
    return [x,y,z,x/r,(z-66)/r,hash(i,167)]
  })
  const cut=[]
  let prev=null
  for(let i=0;i<n;i++){
    const [x,y,z]=p[i]
    if(!prev||hypot(x-prev[0],z-prev[2])>=2.7){
      cut.push(i)
      prev=p[i]
    }
  }
  let last
  for(const d of radii){
    const row=[],first=m.count
    for(let k=0;k<(d===0?n:cut.length);k++){
      const i=d===0?k:cut[k]
      const [x,y,z,u,v,chip]=p[i]
      const shift=(chip-.5)*min(5,d*.24)
      const f=d+shift
      const a=x+u*f,b=z+v*f
      row.push([i,m.point(bed(a,b,d,y),0x56624e)])
    }
    row.push([n,first])
    if(last)traverse(m,last,row)
    last=row
    yield
  }
  const ink=uplandInk(studio)
  live.mount(m,ink,'The far glens of the Long South')
  yield* growWoods(live,m,shoulder,land.south.grid.stride,ink,land.south.grid.heights)
}
