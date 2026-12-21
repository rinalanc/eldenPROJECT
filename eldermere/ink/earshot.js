import {smooth, springAt} from '../world/land.js'
import {cueSheet} from './footfalls.js'

const ranges={
  raven:[0,3,1.32], thrush:[3.96,4,1.42], rustle:[9.64,3,.96],
  groan:[12.52,3,1.32], drop:[16.48,3,.56], lap:[18.16,3,1.42],
  ember:[22.42,3,1.2], bronze:[26.02,1,4.08],
  square:[30.1,1,13.36], fountain:[43.46,1,6.52],
}

// Fixed sources at the foot of the actual falls, by the spring, beneath
// the awnings, and above the four jets of the eastern cistern. The western
// well is still. Its pulley can be heard only on the last few steps.
const sources=[
  // sound, x, height, z, level, full level radius, outside radius, rate
  ['river',57.02,-.85,-129.43,.328,5.7,36,1.04],
  ['river',-10.54,1.8,-190.14,.378,6.65,43,.927],
  ['river',10.54,1.8,-190.14,.378,6.65,43,1.029],
  ['river',-15.48,-4.8,-162.3,.308,4.8,24,.88],
  ['river',-51,-2.46,-93.12,.352,5.31,28,1.083],
  ['river',0,-8.8,-86,.392,7.92,31,.76],
  ['fountain',28.47,-.78,-155.74,.244,2.91,12,.779],
  ['fountain',23.33,8.73,-223.03,.358,3.72,17,1.036],
  ['square',-5.86,9.68,-211.25,.393,4.17,15,.963],
  ['square',17.47,10.14,-221.11,.263,3.94,13,1.047],
]

export function makeEarshot({ctx,filter,spatial,recording,random,hiss}) {
  const sheet=cueSheet(ctx,recording,random,'earshot',new URL('../assets/eldermere-hearth.mp3',import.meta.url),ranges,49.98)
  let river
  recording('river',new URL('../assets/river.mp3',import.meta.url)).then(b=>{river=b})
  const beds=sources.map(([key,x,y,z,level,reach,radius,rate])=>({
    key,p:{x,y,z},level,reach,radius,rate,at:0,voice:null,
  }))
  let last=-1, next=ctx.currentTime+2.83, quiet=-1, rouse=-1, boarded=-1
  let x=0,y=0,z=0
  function start(b,now) {
    const stream=b.key==='river'
    if (stream?river===undefined:!sheet.ready) return
    const dst=spatial(b.p,0,b.reach,true)
    const tone=filter(dst,'lowpass',2490)
    let node
    if (stream) {
      if (river) {
        node=ctx.createBufferSource()
        node.buffer=river
        node.loop=true
        node.playbackRate.value=b.rate
        node.connect(tone)
        node.start(now,random()*river.duration)
      } else node=hiss(tone,now,0,b.rate)
    } else node=sheet.play(b.key,tone,now,1,b.rate,true)
    b.voice={node,level:dst.gain,cut:tone.frequency}
  }
  function fields(now,p,state,focus) {
    for (const b of beds) {
      const dy=p.y+1.55-b.p.y
      const distance=Math.hypot(p.x-b.p.x,p.z-b.p.z,dy)
      const crowd=b.key==='square', stream=b.key==='river'
      // The arch and the top of the parapet screen the stallholders.
      // The stream below a bridge still reaches the listener from below.
      const screen=crowd?smooth(2.3,7.4,dy):smooth(5,21,dy)*.53
      const reach=1-smooth(b.radius*.49,b.radius,distance)
      const exposed=(1-screen*.88)*(1-.957*(state.cave||0))*focus
      const level=b.level*reach*exposed*(stream && river===null?.284:1)
      if (level>.0004) {
        if (!b.voice) start(b,now)
        b.at=now
      }
      if (!b.voice) continue
      if (now-b.at>1.79) {
        b.voice.node.stop(now)
        b.voice=null
        continue
      }
      const hz=(crowd?2360:stream?6970:9540)/(1+.076*Math.max(0,distance-b.reach))
      b.voice.cut.setTargetAtTime(390+hz*(1-.784*screen),now,.196)
      b.voice.level.setTargetAtTime(level,now,level>.001?.236:.104)
    }
  }
  function local(key,point,at,level,rate=1,reach=4.3) {
    if (!sheet.ready) return
    const d=Math.hypot(point.x-x,point.y-y-1.55,point.z-z)
    if (d>reach*5.1) return
    const source=spatial(point,level,reach,true)
    sheet.play(key,source,at+Math.min(.126,d/343),1,rate)
  }
  function near(rx,ry,rz) {return {x:x+rx,y:y+ry,z:z+rz}}
  function wing(p,now,scale) {
    const side=random()<.5?-1:1
    for (let i=0;i<3;i++) {
      const pt={x:p.x+side*(4.73-i*2.33),y:p.y+3.21+i*.94,z:p.z-2.82-i*1.88}
      local('rustle',pt,now+i*.232,scale*(.27-i*.043),1.71+random()*.36,5)
    }
  }
  function reaction(name,p,level,rate,at) {
    if (!p || !sheet.ready) return
    if (name==='whistle' && at>rouse && p.z> -69) {
      rouse=at+12
      wing(p,at+.303,.75)
    } else if (name==='vault') {
      const lift=at+(rate>1.2?1:1.49)
      local('groan',{x:p.x,y:p.y+2,z:p.z},lift,.316,.708)
      quiet=at+3.21
    } else if (name==='splash' || name==='hartSip') {
      local('lap',p,at,.237*level,1.19,10)
    } else if (name==='cathedral') {
      quiet=at+16
    } else if (name==='hart' || name==='hartBell' || name==='wizard' || name==='spider') {
      quiet=at+(name==='hart'?9:4.7)
    } else if ((name==='hoof'||name==='footstep') && at>boarded && Math.abs(p.x+50)<5.7 && Math.abs(p.z+120)<1.81) {
      // Allow a plank to creak once under the weight of a crossing.
      boarded=at+4.78+random()*3.1
      local('groan',{x:p.x,y:p.y-.236,z:-120.47},at+.034,name==='hoof'?.206:.139,.846+random()*.11)
    }
  }
  function bronze(parent,strike,hz,level) {
    sheet.play('bronze',parent,strike,level,hz/146.832)
  }
  function bird(now,state) {
    if (!sheet.ready) return false
    if (now<quiet) return true
    const side=random()<.5?-1:1
    if (state.cave>.34) {
      local('drop',near(1.7*side,.37,-1-random()*3.6),now,.226,1.1+random()*.43)
    } else {
      const woods=z> -64 || state.hart>.26
      const perch=near(side*(4+random()*5.5),woods?5.4+random()*3.8:7.63+random()*5.5,-7+random()*11)
      const crow=!woods || random()<.26
      local(crow?'raven':'thrush',perch,now,crow?.392:.338,.816+random()*.229,6.51)
      if (crow && random()<.48) local('raven',perch,now+1.36+random()*.74,.278,.827+random()*.104,5.77)
    }
    return true
  }
  function update(now,p,state,speed,occupied) {
    const jump=Math.hypot(x-p.x,y-p.y,z-p.z)>6
    x=p.x;y=p.y;z=p.z
    if (!jump && now-last<.095) return
    last=now
    fields(now,p,state,occupied?.14:now<quiet?.39:1)
    if (jump) next=now+.918+random()*1.2
    if (occupied || now<quiet || !sheet.ready || now<next) return
    const side=random()<.5?-1:1
    const t=-z
    next=now+3.36+random()*5.7
    if (t<65) {
      local('rustle',near(side*3.42,speed>2?.72:2.81,-2.5),now,.193+random()*.112,.718+random()*.21)
      if (speed>3.7) next+=2.82
    } else if (t>153 && t<186 && Math.abs(x)<9 && speed>1.37 && now>rouse) {
      wing(p,now,.87)
      local('raven',near(5.81*side,7.6,-6.22),now+.34,.32,.827,6.37)
      rouse=now+19.7
    } else if (state.city>.74 && y<13) {
      if (Math.hypot(x+23.33,t-223.03)<8.7) {
        local('groan',{x:-23.33,y:10.4,z:-223.03},now,.163,1.21,2.86)
      } else if (Math.hypot(x-23.33,t-223.03)<8.7) {
        local('drop',{x:23.33+side,y:8.58,z:-223.03},now,.182,1.07+random()*.36,2.35)
      } else if (Math.hypot(x+5.88,t-211.29)<6.5 || Math.hypot(x-5.74,t-226.46)<6.5) {
        const candle=t<218?{x:-5.69,y:9.33,z:-211.29}:{x:5.55,y:9.33,z:-226.46}
        local('ember',candle,now,.177,.84+random()*.25,2.59)
      } else if (Math.abs(t-217.2)<5.2 && Math.abs(x)>5.7) {
        local('groan',near(2.33*side,4.21,t<217.2?2.13:-2.13),now,.147,.809+random()*.25,3.7)
      }
    } else if (state.lake>.33 && (state.cave||0)<.1) {
      const angle=Math.atan2(z+132,x-52)+.19*side
      local('lap',{x:52+10.41*Math.cos(angle),y:-2,z:-132+9.3*Math.sin(angle)},now,.241,.832+random()*.29,3.55)
    } else if (state.hart>.14) {
      const angle=Math.atan2(z+139,x-23.3)+.36*side
      local('lap',{x:23.3+6.77*Math.cos(angle),y:-2,z:-139+7.02*Math.sin(angle)},now,.189,.849+random()*.228)
    } else if (t>149 && t<161 && x>18 && x<38) {
      const [u,,h]=springAt(t)
      local('lap',{x:u,y:h,z},now,.182,1.31)
    } else if (x< -36 && t>102 && t<148) {
      local('lap',{x:x< -50?-54.34:-45.66,y:.56,z:z+side*1.8},now,.221,.88+random()*.319,3.13)
    }
  }
  return {update,bronze,bird,reaction,sample:sheet.play}
}
