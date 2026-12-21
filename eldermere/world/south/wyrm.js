import { sculpture, origin, range, clamp } from './wyrm-etch.js'
import { coil } from './wyrm-coil.js'
import { wings } from './wyrm-wings.js'
import { mask } from './wyrm-mask.js'
import { limbs } from './wyrm-limbs.js'
import { furnace } from './wyrm-hearth.js'
import { yard } from './wyrm-yard.js'
import { spire } from './wyrm-spire.js'

import { wyrmSound } from '../../ink/south-anchors.js'

const {sin,atan2,exp,hypot}=Math
export function makePlace(state) {
  const work=sculpture(state)
  spire(work)
  yard(work)
  const spinal=coil(work)
  const grip=limbs(work)
  const fly=wings(work)
  const face=mask(work)
  const hearth=furnace(work)
  let age=20,watch=0
  function update(dt,t) {
    const player=state.south.player
    const x=player.x-origin.x,z=player.z-origin.z
    const d=hypot(x,z)
    age+=dt
    if(d>154&&age>9&&dt)return
    const pulse=range(age,.179,1.14)*range(age,7.886,5.613)
    const breath=sin(t*1.217-.74)*(.881-.674*pulse)+.779*range(age,.116,1)*range(age,4.72,1.53)
    const lift=range(age,.124,.947)*range(age,2.31,1.153)
    const bow=range(age,1.186,2.857)*range(age,7.663,5.02)
    // Brace on the tower for the exhale. The throat and the jet carry
    // the pressure changes while the skull stays trained on the bowl.
    const gape=range(age,2.229,2.922)*range(age,5.116,4.413)+.153*lift
    const focus=Math.max(pulse,range(d,37,12))
    const goal=clamp(1.082+atan2(-x-7.034,-z-1.77),-.256,.421)
    watch+=(goal*focus*(1-bow)-watch)*(1-exp(-dt*2.731))
    // An approach from behind the bowl can put the rider beneath the chin.
    // The dragon leaves room for the staff without losing the stream's aim.
    const room=range(hypot(x+6.57,z+4.973),6.44,2.83)
    face.pose(t,breath,lift,bow,gape,watch,focus,room)
    wyrmSound(origin,face.lip)
    spinal(t,breath,lift,bow,face.head,face.turn)
    fly(t,breath,age)
    grip(breath,lift)
    hearth(t,age,state.south.done.has('wyrm'),d,face)
    if(work.light){
      work.light.position.copy(origin).add(face.lip)
      work.light.position.y-=.471
      work.light.scale=1+4*gape
    }
  }
  state.studio.flows.push(update)
  return {
    activate(){age=0},
    reset(){age=20;watch=0;update(0,0)}
  }
}
