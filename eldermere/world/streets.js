import {PI,random,glaze,batch,bake} from './street-bench.js'
import {house} from './street-house.js'
import {paving} from './street-paving.js'
import {flags} from './street-flags.js'
import {market} from './street-market.js'
import {link} from './street-link.js'
import {workshop} from './abbey.js'
import {makeLamps} from './lamps.js'

export function makeStreets(state,belfry){
  const {land,nav}=state,rnd=random(552248)
  const lamps=[]
  paving(state)
  flags(state)
  for(const side of [-1,1]){
    const name=side<0?'West ward':'East ward'
    const towers=workshop(state,name+' · belfries',118)
    const ward=batch()
    let i=0
    const put=(x,t,w,d,h,tint,rich,kind=0,turn=0)=>{
      const y=land.surface(x,-t),z=-t
      const seed=5745+side*481+372*i
      const rise=w*rnd(.38,.65)
      // This stream established the original parcel survey. Retain its
      // dimensions so side passages and the processional path stay put.
      const count=11+Math.max(2,Math.floor(w/2.33))*(h>8.8?2:1)+(rich?1:0)
      for(let j=0;j<count;j++)rnd()
      house(state,ward,{x,y,z,turn,w,d,h,rise,tint,rich,kind,seed})
      i++
    }
    for(const [x,t,w,d,h] of [[11.03,210.24,8.8,8.3,8.67],[11.51,225.52,8.74,8.53,9.82]]){
      const kinds=side<0?[1,2]:[3,4],tones=side<0?[0x9f8468,0x88765c]:[0x998064,0x88836b]
      put(x*side,t,w,d,h,tones[i],true,kinds[i],-side*PI*.5)
    }
    for(let ix=0;ix<3;ix++)for(let j=0;j<4;j++){
      if(side<0&&j===0||side>0&&ix<2&&j>=2||ix===0&&j===1)continue
      const x=(23.42+11.83*ix)*side,t=[210.25,225.67,239.09,253.08][j]
      const y=land.surface(x,-t),width=rnd(7.31,9.47),depth=rnd(6.78,9.39)
      if(j===3&&ix===1||ix===2&&j===1){
        belfry(towers,{x,y:y-.21,z:-t,r:4.01,h:rnd(14,20),crown:rnd(8,11),rich:true,quatrefoil:true})
        nav.trunk(x,-t,4.04,28,y-.21)
        nav.trunk(x,-t,4.187,8.26,y-.21,true)
      }else{
        put(x,t,width,depth,rnd(7.59,12.51),glaze(0x796950,0xa79173,rnd()),ix===0,0,j===0?PI:0)
      }
    }
    if(side>0)link(state,ward)
    towers.finish()
    lamps.push(...ward.lamps)
    bake(state,ward,name+' · houses',143)
  }
  for(const sign of [-1,1])lamps.push(
    [27.5+2.86*sign,14.08,-253.06,0,.827],[19.981,13.54,-244.17+sign*2.1,PI*.5,.724],
    [3.66*sign,12.91,-205.032,PI,.883],[4.83*sign,14.32,-235.12,0,.861]
  )
  for(const [x,y,z,a,size] of lamps)state.cityLamps.push({
    x:x+Math.sin(a)*size,y:y-.816*size,z:z+Math.cos(a)*size,
    radius:4.25*size,color:0xffab58,power:.87
  })
  makeLamps(state,lamps)
  market(state)
}
