import {DoubleSide} from 'three'
import {smooth} from '../land.js'
import {bed,flood} from './drowned-tide.js'
import {makeBell} from './drowned-bell.js'
import {belfry} from './drowned-belfry.js'
import {flagstones} from './drowned-causeway.js'
import {block,setDown} from './drowned-fabric.js'
import {transept} from './drowned-window.js'
import {parish} from './drowned-parish.js'
import {votive} from './drowned-votive.js'
import {marsh} from './drowned-marsh.js'

// A quiet answer in two groups of windows. The nearer lanterns catch
// each pulse under the arch, the outer parish about two seconds later.
// Both share the city glass shader and already-batched window geometry.
function answer(t,delay) {
  let glow=0
  for(let i=0;i<3;i++){
    const v=t-delay-i*1.6
    if(v>0&&v<1.86)glow+=smooth(0,.193,v)*smooth(1.86,.27,v)
  }
  return glow
}

export function makePlace(state) {
  const {south,studio}=state
  south.support(bed)
  const pulse=flood(state)
  const swing=makeBell(state)
  const glow=(id,color)=>studio.material(id,{
    side:DoubleSide,kind:'cityGlass',emissive:color,emissiveIntensity:0
  })
  const inner=glow('drownedChapel',0xf8a64e)
  const outer=glow('drownedParish',0xf3c575)
  belfry(state,inner)
  flagstones(state)
  const close=block()
  transept(state,close)
  parish(state,close)
  setDown(state,close,'Flooded parish',225,true,outer)
  const bank=block()
  votive(state,bank)
  marsh(state,bank)
  setDown(state,bank,'Way of candles',97)
  let age=99,wake=0,chapelEmbers=0,parishEmbers=0
  function relight(){
    const trace=south.done?.has('drowned') ? .021*smooth(4.6,7.76,age) : 0
    const fade=smooth(.52,0,age)
    inner.emissiveIntensity=trace+.453*answer(age,1.213)+fade*chapelEmbers
    outer.emissiveIntensity=trace+.243*answer(age,3.179)+fade*parishEmbers
  }
  function reset(){
    age=99
    wake=0
    swing(age)
    relight()
    pulse.set(age,0,0,0)
  }
  studio.flows.push(dt=>{
    const {x,z}=south.player
    if(Math.abs(z-310)>112||Math.abs(x)>112){
      if(age<99)reset()
      return
    }
    const velocity=Math.min(1,Math.hypot(x-pulse.y,z-pulse.z)/Math.max(.001,dt*1.42))
    wake+=(velocity-wake)*(1-Math.exp(-dt*4.8))
    if(age<12){
      age+=dt
      swing(age)
      relight()
    }
    pulse.set(age,x,z,wake)
  })
  function activate(){
    chapelEmbers=inner.emissiveIntensity
    parishEmbers=outer.emissiveIntensity
    age=0
  }
  return {activate,reset}
}
