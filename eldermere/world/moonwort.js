import {glaze} from './carve.js'
import {random} from './land.js'

const {cos,sin,PI}=Math
// Narrow fronds arch out from a hanging stalk, each with two veined
// planes either side of the midrib. As the leaves mature they droop
// and the illuminated edge turns away from the tips. Chart 4 carries
// their long, unbroken pen line rather than a field of moss hatching.
export function moonwort(out,anchor,seed,direction,h,reach) {
  const r=random(seed)
  const phase=r(0,6.283)
  const trail=(u)=>[
    anchor[0]+direction*(reach*(1-(1-u)**1.86)+.096*h*sin(u*8.94+phase)*u),
    anchor[1]-h*(.841*u+.159*u*u)+.0137*sin(13*u),
    anchor[2]+h*(.134*sin(3.978*u)+.22*u),
    .0117*(1-.81*u),.717+.39*u
  ]
  const path=Array.from({length:19},(_,j)=>trail(j/18))
  out.tube(path,0x998840,5)
  const leaflet=([x,y,z],a,l,drop,w,bow,dye,light)=>{
    const s=sin(a),c=cos(a),twist=r(-.73,.66)
    const sway=r(-1.99,2.077),lobes=r(6,9)
    out.surface(dye,2,8,(u,v)=>{
      const wing=2*u-1,t=v*(1.57-.57*v)
      const bend=sin(PI*v)
      const open=(.041+.959*bend**.53)*w*(1+.107*sin(lobes*PI*v))
      const curl=w*sway*v*v
      const off=open*wing+curl
      const fall=bow*bend-l*v*(.196+v*drop)
      const pleat=open*(.219-.367*Math.abs(wing)+wing*twist*(1.-1.43*v))
      const glint=light*(.68+.191*v+.34*bend-.239*wing)
      return [x+s*l*t+c*off, y+fall+pleat, z+c*l*t-s*off,glint,4+u,v]
    })
  }
  for(let i=0;i<7;i++){
    const u=(i+.8)/8
    const a=(i%2?-.91:1.6)+r(-.8,.77)
    const q=trail(u),s=sin(a),c=cos(a)
    const glint=r(.64,1.24),angle=r(-.349,.304)
    const length=h*r(.146,.27)*(.79+.26*sin(3.47*u))
    const shoot=Array.from({length:8},(_,k)=>{
      const t=k/7
      return [q[0]+s*t*length,q[1]+length*(t*angle+.124*sin(PI*t)-.371*t*t),
              q[2]+c*t*length,.0057*(1-.77*t),glint]
    })
    out.tube(shoot,0xa7a355,4)
    for(let k=1;k<=7;k++){
      const s=k%2?1:-1
      const l=length*r(.387,.824)*(1.23-.51*k/7)
      const hue=glaze(0x546431,0xc79945,r(.191,.923))
      const turn=k===7?.2:s*r(.731,1.381)
      leaflet(shoot[k],turn+a,l,r(.38,1.112),l*r(.069,.158),l*r(.207,.392),hue,r(.77,1.349)*glint)
    }
  }
}
