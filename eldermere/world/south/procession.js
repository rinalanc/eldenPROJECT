import {slabs} from './procession-chisel.js'
import {vestments} from './procession-vestments.js'
import {visage} from './procession-visage.js'
import {offerings} from './procession-offerings.js'
import {emblems} from './procession-emblems.js'
import {remains,erode} from './procession-remains.js'

// The old road turns between the censer bearer and the sword. The
// third pilgrim has sunk to his girdle in the long, steeper bank.
const stations=[
  [-111.47,467.43,.19,1.084,.127,0x50695b,0xa7a080],
  [-121.75,505.34,1.797,1.047,-.273,0x70392d,0xb39e77],
  [-72.43,501.82,.096,1.037,-3.78,0x536863,0xaeae92]
]

function station(state,batches,keys,i){
  const {land,nav}=state
  const [x,z,yaw,scale,sink,cloth,stone]=keys
  const y=land.heightAt(x,z)+sink
  const fallen=i===2,knight=i===1,s=knight?1:-1
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const place=(u,h,w)=>[x+scale*(u*cs+w*sn),y+h*scale,z+scale*(w*cs-u*sn)]
  const block=(u,w,r,h,b=-2,pass=false)=>{
    const [a,l,c]=place(u,b,w)
    nav.trunk(a,c,scale*r,scale*(h-b),l,pass)
  }
  const layers=slabs()
  const figure={...layers,cloth,stone,knight,fallen,s,place,block,state}
  vestments(figure)
  visage(figure)
  offerings(figure)
  emblems(figure)
  remains(figure)
  erode(layers,i)
  for(const name in layers)batches[name].append(layers[name],x,y,z,yaw,scale)
  if(fallen)block(0,-.417,3.211,8.148,2.419)
  else{
    block(0,-1.23,3.991,7.53)
    block(.036,-4.196,2.328,2.37)
  }
  block(-s*.47,1.803,2.469,10.714)
  block(0,2.327,2.131,14.51,9.138,true)
  if(!fallen){
    block(s*1.749,3.279,1.462,5.361)
    block(-s*1.528,2.77,1.146,1.566)
    block(s*2.73,3.541,1.173,9.416,3.106,true)
    if(knight)block(1.397,5.992,.57,9.766)
    else block(-2.583,6.882,1.259,9.439,2.49,true)
  }else{
    block(0,5.192,1.146,10.12,3.31)
    for(const j of [-1,1])block(j*2.29,2.759,1.071,8.691,4.377)
  }
}

export function makePlace(state){
  const {studio}=state,batches=slabs()
  stations.forEach((q,i)=>station(state,batches,q,i))
  const title='Last Pilgrims · '
  studio.mount(batches.mass,'stonework',title+'figures on the ascent',308,true)
  studio.mount(batches.border,'stonework',title+'hands and seamwork',166,true)
  studio.mount(batches.gilt,'gold',title+'relics of the road',147,false)
  studio.mount(batches.chase,'stonework',title+'the worn borders',81,false)
}
