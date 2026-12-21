import {roadX, pathMargin, hartDistance, springAt, burnLevel, lakeRadius, hartRadius, clamp, smooth, random as survey} from '../world/land.js'
import {lane, millFloor, landings} from '../world/stream.js'
import {westHeight} from '../world/western-path.js'
import {path as southPath} from '../world/south/chart.js'
import {centre,span,shorePoint,highWater} from '../world/south/drowned-tide.js'

// Reproduce the wet patches along the gutters from street-paving.js.
// The mesh spends 22 draws shaping the broken edge of each ellipse.
const pools = [[2.51,211.27,.674,.921],[-3.72,208.91,.39,.846],
  [-1.13,212.59,.921,.193],[3.381,208.68,.541,1.094]]
const puddle=survey(521158)
for (const side of [-1,1]) for (let i=0;i<13;i++) {
  pools.push([side*puddle(4.88,46.491),puddle(215.167,219.016),puddle(.491,1.42),puddle(.126,.357)])
  for (let j=0;j<22;j++) puddle()
}

function flagstone(x,z) {
  return z>278.36 && z<338.93 && Math.abs(x-centre(z))<span(z)
}

function southGround(x,y,z) {
  if (z>278 && z<341 && Math.abs(x)<39) {
    const [u,v]=shorePoint(Math.atan2(x/33.54,(z-310)/26.25))
    const wet=y<highWater && x*x+(z-310)**2<u*u+(v-310)**2
    if (wet) return 'water'
    if (flagstone(x,z)) return 'stone'
  }
  if (z>174 && z<191 && x< -143 && x> -167) {
    const rim=((x+156.5)/7.82)**2+((z-184)/4.614)**2
    if (rim<1 && y<3.61) return 'water'
    if (rim<1.36 || Math.hypot(x+154,z-176)<2.33) return 'stone'
  }
  if (z>161 && z<193 && x>144 && x<164) {
    // Seven broken rings encircle the censer. The grass aisle has two
    // lines of sunk curbstones at its edges.
    if (Math.hypot(x-154,z-185.4)<6.92 || Math.hypot(x-146.76,z-172.61)<1.84 ||
        Math.hypot(x-161.43,z-175.7)<1.84 ||
        (z>162 && z<178 && Math.abs(Math.abs(x-154)-4.08)<.52)) return 'stone'
  }
  if (z>530.07 && z<569 && Math.abs(x)<(z>=545?4.2:2.63+.35*smooth(536,545,z))) return 'stone'
  if (z>398 && z<442 && x> -186 && x< -133) {
    // The ash around the brazier continues between the broken nave
    // and the bridle road. More paving survives on the inner courses.
    if (Math.hypot(x+157,z-425)<6.39) return 'stone'
    const r=Math.hypot(x+159.58,z-419.89)
    if (Math.hypot(x+162,z-410)<7.32) return 'gravel'
    if (r>4.47 && r<15.3 && (z>406 || Math.abs(x+160)>4)) return 'stone'
    if (((x+159.58)/25.87)**2+((z-419.89)/20.416)**2<1) return 'gravel'
  }
  return southPath(x,z)<2.7 ? 'gravel' : 'moss'
}

// Classify each planted sole separately. A single stride can straddle
// the edge of a road, or the lip of the ford.
export function footing(p) {
  if (!p) return 'gravel'
  const {x,y,z} = p, t = -z
  if (z>15 && Math.abs(x)<255) return southGround(x,y,z)
  if (t >= 198) {
    if (y < 9 && t>207 && t<220 && pools.some(([u,v,w,d])=>((x-u)/w)**2+((t-v)/d)**2<.73)) return 'water'
    return 'stone'
  }
  if (Math.abs(x+50)<=8.15 && Math.abs(t-120)<=1.862) return 'wood'
  if (t>=125 && t<=144.82 && millFloor(x,t)!==null) {
    const d=Math.abs(x+50)
    const step=d<6.45 && landings.some(v=>Math.abs(v-t)<1.002)
    return d<7.48 && !step ? 'wood' : 'stone'
  }
  if (t>=54.14 && t<=59.71 && Math.abs(x)<3.34 ||
      t>=72 && t<=100 && Math.abs(x)<3.5 ||
      t>=157 && Math.abs(x-roadX(t))<3.42 ||
      t>=149 && t<184 && x>46 ||
      t>=130.44 && t<=134.23 && x>66.8 ||
      westHeight(x,z)!==null) return 'stone'
  if (t>149 && t<172 && x> -32 && x< -10 && y<burnLevel+.12) return 'water'
  if (t>150 && t<161.2 && x>19 && x<36) {
    const [center,width,level] = springAt(t)
    if (Math.abs(x-center)<width+.09 && y<level+.16) return 'water'
  }
  if (y< -1.84 && (lakeRadius(x,t)<1.011 || hartRadius(x,t)<1.049)) return 'water'
  if (pathMargin(x,t)<0 || hartDistance(x,t)<1.37 || lane(x,t)<1.65) return 'gravel'
  return 'moss'
}

// Time ranges in the edited game mix, in seconds. One decoder per sheet.
// Short guards isolate adjacent takes and wrap the two continuous sounds.
export function cueSheet(ctx, recording, random, name, url, ranges, duration, advances) {
  let buffer, pad=0
  const history = new Map()
  recording(name,url).then(audio=>{
    if (!audio) return
    // Some decoders retain the initial 1105 samples of MP3 encoder delay.
    pad = audio.duration>duration+.03 ? 1105/32000 : 0
    buffer = audio
  })
  function play(key, parent, at, level, rate=1, repeat=false) {
    if (!buffer || level<=0) return null
    const [offset,count,span] = ranges[key]
    let index = 0
    if (count>1) {
      let recent = history.get(key)
      if (!recent) history.set(key,recent=[])
      // Choose uniformly from the remaining recordings. Even a deterministic
      // random source cannot stall on a previously played take.
      let n = Math.floor(random()*(count-recent.length))
      while (recent.includes(index) || n-- > 0) index++
      recent.push(index)
      if (recent.length>Math.min(3,count-2)) recent.shift()
    }
    const node=ctx.createBufferSource(), trim=ctx.createGain()
    node.buffer=buffer
    node.playbackRate.value=rate
    trim.gain.value=level
    node.connect(trim).connect(parent)
    const start=offset+index*span+pad
    if (repeat) {
      node.loop=true
      node.loopStart=start+.02
      node.loopEnd=start+span-.02
      node.start(at,node.loopStart+random()*(span-.04))
    } else {
      const lead=(advances?.[key]?.[index]||0)*.001
      // Some takes have a long shuffle before the iron bears weight.
      // Move the cut inside the shuffle, then ease in over its first 3 ms.
      if (lead>.004) {
        trim.gain.setValueAtTime(0,at)
        trim.gain.linearRampToValueAtTime(level,at+.003)
      }
      node.start(at,start+.015+lead,span-.018-lead)
    }
    return node
  }
  return {play,get ready(){return !!buffer}}
}

const materials=['gravel','moss','stone','wood','water']
// Milliseconds from the edited cue head, measured on the decoded attacks.
const advances={
  'hoof-gravel':[10,12,7,11,12,1,7,10],
  'hoof-moss':[1,10,14,10,10,7,8,6],
  'hoof-stone':[2,2,3,5,3,6,8,5],
  'hoof-wood':[4,4,4,4,4,4,4,4],
  'hoof-water':[10,5,3,12,8,1,8,6],
}
const takes={
  saddle:[28.80,8,.36], wool:[31.68,8,.36], bridle:[34.56,8,.36],
  breath:[37.44,5,.76], exhale:[41.24,4,.96], reply:[45.08,3,1.84],
}
for (const [i,m] of materials.entries()) {
  takes[m]=[2.88*i,8,.36]
  takes['hoof-'+m]=[2.88*(i+5),8,.36]
}

export function makeFootfalls({ctx,output,room,filter,gain,recording,random}) {
  const sheet=cueSheet(ctx,recording,random,'footfalls',new URL('../assets/rowan-tread.mp3',import.meta.url),takes,50.6,advances)
  const bus=gain(output,.74)
  // A foot in the wood has little tail. Early returns arrive from opposite
  // walls in a lane. The same late field carries the bells and the score.
  const late=gain(room,.19), early=gain(output,0)
  bus.connect(late)
  const sides=filter(early,'lowpass',3270)
  for (const [pan,time] of [[-.65,.024],[.51,.057]]) {
    const tap=ctx.createDelay(.08)
    tap.delayTime.value=time
    bus.connect(tap)
    if (ctx.createStereoPanner) {
      const side=ctx.createStereoPanner()
      side.pan.value=pan
      tap.connect(side).connect(sides)
    } else tap.connect(sides)
  }
  let x=0,z=0,y=1.55,speed=0,prior=-1,lastRoom=-1
  let hoof=-1, boot=-1, gear=-1, breath=-2, neigh=-3, spent=false
  function near(p,height=0) {
    if (!p) return bus
    const u=p.x-x,v=p.z-z,h=p.y+height-y
    const distance=Math.hypot(u,v,h)
    const lx=ctx.listener.forwardX?.value??0, lz=ctx.listener.forwardZ?.value??-1
    const right=(v*lx-u*lz)/Math.max(.18,Math.hypot(lx,lz))
    // Underfoot, angular panning alone whips the sound from ear to ear.
    // Project against a listening radius and let individual steps shift
    // only slightly. A horse answering a call can use the full width.
    const side=ctx.createStereoPanner?.()
    if (side) {
      side.pan.value=clamp(.91*right/Math.max(2.34,distance),-.91,.91)
      side.connect(bus)
    }
    const dst=side||bus
    if (distance<2.52) return dst
    return gain(filter(dst,'lowpass',Math.max(1350,10800/(1+.118*distance))),2.52/distance)
  }
  function contact(p,shod,dst,at,weight,pitch) {
    const key=shod?'hoof-':''
    const material=footing(p)
    // A shallow pool over a sett keeps the hard strike under the spray.
    if (material==='water' && (p.z<=-198 || flagstone(p.x,p.z))) {
      sheet.play(key+'stone',dst,at,weight*.83,pitch)
      sheet.play(key+'water',dst,at+.013,weight*.46,pitch*1.11)
    } else sheet.play(key+material,dst,at,weight*(material==='moss'?.83:1),pitch)
  }
  function play(name,p,level,rate,at) {
    if (name==='stirrup') {
      if(sheet.ready)sheet.play('bridle',near(p,.86),at,level,rate)
      return true
    }
    if (!sheet.ready) return false
    if (name==='footstep') {
      const running=smooth(1.94,4.42,speed)
      const dst=near(p)
      const pitch=1+.7*(rate-1)+.052*running
      const weight=level*(.65+.083*running)*(.944+.112*random())
      contact(p,false,dst,at,weight,pitch)
      // The loose folds catch up after the sole has taken the weight.
      if (at-boot>.18) sheet.play('wool',dst,at+.092-.047*running,.093+.081*running,.87+random()*.21+.16*running)
      boot=at
      return true
    }
    if (name==='hoof') {
      // Keep the second iron just discernible. If the feet landed on
      // separate frames, that separation already exists in the pose.
      const pair=at-hoof<.039, energy=smooth(2.2,9.1,speed)
      const spread=pair ? Math.max(0,.006+.003*random()-(at-hoof)) : 0
      const strike=level*(.646-.132*energy)*(pair?.67:1)*(.94+.12*random())
      contact(p,true,near(p),at+spread,strike,rate)
      hoof=at
      return true
    }
    if (name==='leather') {
      const loading=level>1
      if (!loading && at-gear<.135) return true
      const seat=near(p,1.34)
      const stretch=loading?.033:.063+random()*.028
      sheet.play('saddle',seat,at+stretch,loading?.399:level*(.23+random()*.109),rate*.92)
      if (loading || random()<.39) sheet.play('bridle',seat,at+stretch+.041,loading?.328:level*.172,.911+random()*.162)
      if (loading) {
        sheet.play('wool',seat,at,.239,.813)
        sheet.play('saddle',seat,at+.237,.183,.769)
      } else if (speed>4.63 && at-breath>1.71+random()*.88) {
        sheet.play('breath',seat,at+.048,.13+.072*smooth(5,9,speed),.91+random()*.15)
        breath=at
        spent=true
      }
      gear=at
      return true
    }
    if (name==='whinny' || name==='exhale') {
      const reply=name==='whinny'
      if (at-neigh<1.8 || !reply && at-breath<.94) return true
      const head=near(p,reply?1.45:0)
      sheet.play(reply?'reply':'exhale',head,at,level*(reply?.93:.49),rate*.954)
      sheet.play('bridle',head,at+(reply?.82:.112),.087,.85+random()*.13)
      if (reply) neigh=at
      breath=at
      spent=false
      return true
    }
    return false
  }
  function update(p,state,dt,now) {
    const step=Math.hypot(p.x-x,p.z-z)
    if (prior<0 || now-prior>.42 || step>1.9) {
      speed=0
      spent=false
    } else {
      const s=step/Math.max(.001,dt)
      const before=speed
      speed+=(Math.min(12,s)-speed)*(1-Math.exp(-dt*12))
      if (speed<.63 && before>=.63 && now-boot<.51 && now-hoof>.52) sheet.play('wool',bus,now+.043,.112,.74)
      if (spent && speed<1.1) {
        if (now-hoof<.86 && now-breath>.56) {
          sheet.play('breath',bus,now+.208,.189,.767)
          breath=now+.208
        }
        spent=false
      }
    }
    x=p.x;y=p.y+1.55;z=p.z;prior=now
    if (now-lastRoom>.157 || step>1.9) {
      const cave=state.cave||0
      const walls=(state.city||0)*(1-smooth(10.5,18.2,p.y))
      early.gain.setTargetAtTime(.013+.102*walls+.154*cave,now,.149)
      late.gain.setTargetAtTime(.177+.443*walls+.534*cave,now,.224)
      lastRoom=now
    }
  }
  return {play,update,get speed(){return speed}}
}
