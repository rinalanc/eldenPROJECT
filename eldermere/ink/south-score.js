import {sites,zone,ease} from '../world/south/chart.js'
import {tenor} from '../world/south/drowned-tide.js'
import {whaleHead,whaleLantern,wyrmLip,willowFlight,bellLip} from './south-anchors.js'
import {cueSheet} from './footfalls.js'
import {southCues} from './south-cues.js'

const takes={
  singer:[0,1,4.88],answer:[4.88,1,2.8],throat:[7.68,1,3.2],jet:[10.88,1,2.6],
  grind:[13.48,1,2.32],lock:[15.8,1,1.04],chain:[16.84,3,.76],glass:[19.12,3,.8],
  tongue:[21.52,1,1.24],
}

// Each court shares three directional voices between the entrance, the
// moving figures and the returning quiet.
const sources={
  king:[[-157.126,3.61,186.315,9],[-157.133,10.49,188.671,14],[-154,3.61,180.013,7.3]],
  willow:[[146.76,13.7,172.61,9.2],[161.43,15.3,175.7,9.2],[154,14.18,185.4,16]],
  drowned:[[tenor[0],tenor[1]-4.82,tenor[2],26],[tenor[0],1.09,312,18],[-4.6,1.14,290.5,10]],
  wyrm:[[-164,26,414,13],[-164.65,18.684,407.919,9],[-153,32,421,21]],
  whale:[[174,28,420,23],[157,24,425,14],[146,13,417,15]],
  moon:[[0,60,566,30],[-16.675,43.481,554.075,17],[16.675,43.481,552.837,17]],
}

function position(node,x,y,z,now) {
  if (node.positionX) {
    node.positionX.setTargetAtTime(x,now,.035)
    node.positionY.setTargetAtTime(y,now,.035)
    node.positionZ.setTargetAtTime(z,now,.035)
  } else node.setPosition(x,y,z)
}

export function makeSouthScore(options) {
  const {ctx,effects,score,binaural,gain,recording,random,world}=options
  let sheet,place,finish=0,nextCheck=-1,readyAt=0
  const load=()=>sheet||=cueSheet(ctx,recording,random,'southern',new URL('../assets/southern-road.mp3',import.meta.url),takes,22.76)
  const take=(key,dst,at,volume,rate=1)=>sheet?.play(key,dst,at,volume,rate)
  const cues=southCues({...options,take})

  function point(bus,[x,y,z,reach]) {
    const node=ctx.createPanner()
    node.panningModel=binaural?'HRTF':'equalpower'
    node.distanceModel='inverse'
    node.refDistance=reach
    node.rolloffFactor=.89
    node.maxDistance=140
    node.setPosition(x,y,z)
    node.connect(bus)
    return node
  }
  function leave(now) {
    if (!place) return
    // Keep the last early reflections on an abrupt change of scene, but
    // retire scheduled notes and continuous sources with their own site.
    const {buses,stream}=place
    for (const bus of buses) {
      bus.gain.setTargetAtTime(0,now,.039)
      bus.gain.setValueAtTime(0,now+.32)
    }
    stream?.stop(now+.32)
    place=null
    finish=0
  }
  function enter(id,now) {
    if (place?.id===id) return
    leave(now)
    load()
    // Open valley, limestone bowl and broken nave each return a different
    // proportion of their sound to the common impulse response.
    const reflection={king:.26,willow:.11,drowned:.51,wyrm:.24,whale:.32,moon:.46}
    const buses=[]
    function send({dry,room}) {
      const bus=gain(dry,0)
      bus.connect(gain(room,reflection[id]))
      buses.push(bus)
      return bus
    }
    const sounds=send(effects)
    const voices=sources[id].map(p=>point(sounds,p))
    // The choir and strings answer from the face, crown or orb. Give
    // those responses the same position and room fade as the action.
    const anchor={king:1,willow:2,moon:0}[id]
    const chord=anchor===undefined?null:point(send(score),sources[id][anchor])
    place={id,buses,voices,chord,volume:1,stream:null,next:now+.57+random()*.91,
      last:-1,started:-100,phase:0}
  }
  function move(now) {
    const {id,voices,started}=place
    const age=now-started
    if (id==='whale') {
      position(voices[0],whaleHead.x,whaleHead.y,whaleHead.z,now)
      position(voices[1],whaleLantern.x,whaleLantern.y,whaleLantern.z,now)
      // The two notes belong to the horn beside the road. Return this
      // voice to the wreck in the silence between its wooden creaks.
      if (age>2.82 && place.atHorn) {
        position(voices[2],146,13,417,now)
        place.atHorn=false
      }
    } else if (id==='wyrm' && wyrmLip.live) {
      position(voices[0],wyrmLip.x,wyrmLip.y,wyrmLip.z,now)
    } else if (id==='wyrm' && age<8.2) {
      const bow=ease(1.2,2.7,age)*(1-ease(5.02,7.61,age))
      position(voices[0],-164+bow,26-4*bow,414-3*bow,now)
    } else if (id==='willow' && age<12.37) {
      position(voices[2],willowFlight.x,willowFlight.y,willowFlight.z,now)
    } else if (id==='drowned' && age<8.23) {
      position(voices[0],bellLip.x,bellLip.y,bellLip.z,now)
    }
  }
  function play(id,volume,at) {
    if (!Object.hasOwn(sources,id) || volume<=0) return
    const now=ctx.currentTime
    enter(id,now)
    place.started=at
    place.volume=volume
    for (const bus of place.buses) bus.gain.setTargetAtTime(volume,now,.017)
    if (id==='whale') {
      position(place.voices[2],156.731,12.91,406.807,now)
      place.atHorn=true
    }
    // Let the travelling air return under the quiet tail of the longer
    // animations, while their last lanterns and chains are still moving.
    finish=at+(id==='whale'?11.3:id==='willow'?8.7:8)
    place.next=at+(id==='whale'?13.6:id==='willow'?12.1:8)+1.34+random()*1.63
    readyAt=0
    cues.play(id,place.voices,at,place.chord)
  }
  function update(now,p,occupied) {
    if (p.z<=15 && !place) return 0
    if (p.z>28 && !sheet) load()
    if (now>=nextCheck || place && Math.abs(p.z-sites[place.id].z)>96) {
      nextCheck=now+.108
      const nearest=p.z>92?zone(p.x,p.z):null
      if (nearest && nearest.d<84) enter(nearest.id,now)
      else leave(now)
      if (place) {
        const intensity=1-ease(44,84,nearest.d)
        const mix=place.volume*intensity*(occupied?.08:1)
        for (const bus of place.buses) bus.gain.setTargetAtTime(mix,now,now<finish?.046:.276)
        if (!place.stream && place.id==='king') {
          place.stream=world.sample('fountain',place.voices[0],now,.213,.759,true)
        }
      }
    }
    if (!place) return 0
    if (now-place.last>.024) {
      place.last=now
      move(now)
    }
    if (!occupied && now>=place.next && now>=readyAt) {
      place.next=now+cues.ambient(place.id,place.voices,place.phase++,now+.017,place.chord)
    }
    return now<finish?2:1
  }
  function warp(id) {
    const now=ctx.currentTime
    leave(now)
    nextCheck=now
    readyAt=now+.42
    if (Object.hasOwn(sources,id)) load()
  }
  return {play,update,warp}
}
