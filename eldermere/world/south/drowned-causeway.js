import {glaze} from '../carve.js'
import {random,hash} from '../land.js'
import {C,block,setDown} from './drowned-fabric.js'
import {centre,span,flagTop} from './drowned-tide.js'

export function flagstones(state) {
  const q=block(),r=random(56273)
  const count=65
  for(let i=0;i<count;i++) {
    const v=i*.932+278.364
    const offset=i%2?.134:-.134
    const sections=[0,.304+offset+r(-.033,.024),.68+offset+r(-.026,.026),1]
    for(let j=0;j<3;j++){
      const low=sections[j],high=sections[j+1]
      const a=j===0?r(.017,.231):.01,b=j===2?r(.02,.244):.01
      const face=r(.019,.092),end=r(.014,.078)
      const tilt=r(-.016,.016)
      const light=r(.861,1.218)
      const stone=glaze(0x897958,0x94a293,r())
      const curb=(t,u,d,h=0)=>{
        const z=v+t
        const x=centre(z)+span(z)*(2*u-1)+d
        return [x,flagTop(z)+tilt*(u*2-1)-h,z]
      }
      const rim=[
        curb(.92-end,low,a),curb(.919,low,a+.088),curb(.917,high,-b-.063),
        curb(.912-end,high,-b),curb(face,high,-b),curb(.014,high,-b-.082),
        curb(.016,low,a+.073),curb(face,low,a)
      ]
      // The arris has worn down differently on every stone. Work in
      // the grain of the road as it bends to keep the edges inside the
      // bed, even on the narrow end pieces. The centre keeps its height.
      const nick=hash(i,j,743)
      const bevel=.021+.017*nick
      const wall=rim.map(([x,y,z])=>[x,y-.171,z,.284])
      const lower=rim.map(([x,y,z],k)=>[x,y-bevel*(.67+.63*hash(i,k,j)),z,.413])
      const top=rim.map(([x,y,z],k)=>{
        const t=v+.464+(z-v-.464)*(1-2.34*bevel)
        const run=centre(t)-centre(z)
        const left=k<2||k>=6
        const carry=(left?1:-1)*bevel
        return [x+run+carry,y+flagTop(t)-flagTop(z),t,.793+.202*hash(i,k,377+j)]
      })
      const slant=top.map(([x,y,z],k)=>[x,y,z,1.17+.361*hash(i,k,j)])
      q.trim.wall(wall,lower,C.tarn,light,false)
      q.trim.wall(lower,slant,stone,light,false)
      q.trim.face(top,stone,light)
    }
  }
  setDown(state,q,'Way of the oarsmen',99,false)
}
