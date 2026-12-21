import {section} from './arcade-carve.js'
import {footing} from './arcade-piers.js'
import {channel,half,key} from './arcade-spans.js'
import {riser} from './arcade-fount.js'
import {colours} from './arcade-colours.js'
import {overgrow} from './arcade-ivy.js'

export function makePlace(state) {
  const {nav}=state
  const west=section(state,'Bracken'),east=section(state,'Argent'),far=section(state,'Cliff')
  const sections=[west,west,east,east,east,far,far]
  sections.forEach((q,i)=>{
    footing(q,nav,i)
    if(i!==2&&i!==6)riser(q,i)
  })
  half(west,0,1)
  half(west,1,0)
  key(west,0)
  half(west,1,2,.641)
  channel(west,51.985,81.34)
  // A breach in the watercourse frames the sailing whale as the rider
  // crests the far hill. The last arches survived on either side.
  half(east,3,2,.491)
  half(east,3,4)
  half(east,4,3)
  key(east,3)
  half(east,4,5,1,true)
  half(far,5,4,1,true)
  key(far,4)
  half(far,5,6,.623)
  channel(east,142.84,187.21)
  channel(far,200.28,210.21)
  colours(state,west,east,far)
  overgrow(sections)
  for(const q of [west,east,far])q.publish()
}
