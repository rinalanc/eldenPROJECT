import {smooth} from '../land.js'
import {brokenMoon} from './moon-basin.js'
import {supplicants} from './moon-hands.js'
import {makeStair} from './moon-stair.js'

// The Last Stair. Distances and timers are in metres and seconds.
export function makePlace(state){
  const {studio,camera,south}=state
  const lamp=camera?.parent?.userData?.southernLamps?.moon
  const sky=studio.group.parent?.userData||camera?.parent?.userData||{}
  const night=sky.nightfall={night:0,gold:0,flare:0,all:0}
  const {hold,pads}=supplicants(state)
  const orbit=brokenMoon(state,pads)
  const chains=makeStair(state)
  let age=-1,joined=!!south.done.has('moon'),reprise=false
  function activate(){
    reprise=joined
    joined=true
    age=0
  }
  function reset(){
    age=-1
    joined=!!south.done.has('moon')
    if(lamp)lamp.scale=1
  }
  studio.flows.push((dt,time)=>{
    if(age>=0)age+=dt
    if(Math.abs(camera.position.z-566)>557)return
    const live=age>=0
    const onset=reprise?smooth(0,1.34,age):1
    const open=live?onset*(1-smooth(1.68,5.61,age)):joined?0:1
    const gather=live?1-onset*(1-smooth(.8,4.41,age)):joined?1:0
    const pulse=live?smooth(5.48,6,age)*(1-smooth(6.19,7.96,age)):0
    const light=live?1-onset*(1-smooth(.08,1.64,age)):joined?1:0
    night.night=live?1-onset*(1-smooth(1.6,5.72,age)):joined?1:0
    night.gold=live?1-onset*(1-smooth(5.47,6.81,age)):joined?1:0
    night.flare=pulse
    night.all=south.done.size>=6?1:0
    if(lamp)lamp.scale=1+3.15*pulse+.44*night.gold
    chains(age)
    hold(open)
    orbit(time,open,gather,pulse,light*1.243)
    if(age>=8)age=-1
  })
  return {activate,reset}
}
