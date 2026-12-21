import * as THREE from 'three'
import { seeded } from './nib.js'
import { makeMixer } from './audio-mixer.js'
import { lift, peal, seventh, well } from './peal.js'
import { airMusic } from './air-music.js'
import { musicBox } from './music-box.js'
import { millMusic } from './mill-music.js'
import { makeFootfalls, footing } from './footfalls.js'
import { makeEarshot } from './earshot.js'
import { makeSouthScore } from './south-score.js'

export function makeAudio(camera,seed,score) {
  const random = seeded(seed + 259)
  let ctx, ambience, outside, cue
  const forward = new THREE.Vector3(), up = new THREE.Vector3()
  const mixer = makeMixer((context,master,channel)=>{
    ctx=context
    if (ctx.listener.positionX) {
      const listener = ctx.listener
      listener.positionX.value = camera.position.x
      listener.positionY.value = camera.position.y
      listener.positionZ.value = camera.position.z
    }
    const exterior=(...args)=>(outside=soundscape(...args))
    ambience = score ? score(ctx,master,random,exterior,channel) : exterior(ctx,master,random,channel)
  })
  return {
    prime:mixer.prime,
    unlock:mixer.unlock,
    setLevels:mixer.setLevels,
    setMuted:mixer.setMuted,
    setPaused:mixer.setPaused,
    toggle:mixer.toggle,
    get enabled(){ return mixer.enabled },
    warp(id) { outside?.warp?.(id) },
    onCue(fn) { cue = fn },
    play(name,p,volume=1,rate=1) {
      // The bells and the key also move the world when sound is muted.
      if ((name === 'cathedral' || name === 'splash') && cue?.(name,p) === false) return
      if (!mixer.active) return false
      ambience.play(name,p,volume,rate)
      return true
    },
    update(dt,t,p,region,flight) {
      if (!mixer.active) return
      const listener = ctx.listener
      camera.getWorldDirection(forward)
      up.setFromMatrixColumn(camera.matrixWorld,1).normalize()
      if (listener.positionX) {
        // A boat at the far bank should sound beside the camera once
        // the listener has joined it on the water.
        const k = region?.rill?.lens || region?.lens || 0
        listener.positionX.value = p.x + k*(camera.position.x-p.x)
        listener.positionY.value = p.y + 1.55 + k*(camera.position.y-p.y-1.55)
        listener.positionZ.value = p.z + k*(camera.position.z-p.z)
        listener.forwardX.value = forward.x
        listener.forwardY.value = forward.y
        listener.forwardZ.value = forward.z
        listener.upX.value = up.x
        listener.upY.value = up.y
        listener.upZ.value = up.z
      }
      ambience.update(dt,t,p,region,flight)
    },
  }
}

export function soundscape(ctx, output, random, channel) {
  const gain = (parent, value=1) => {
    const node = ctx.createGain()
    node.gain.value = value
    node.connect(parent)
    return node
  }
  const filter = (parent, type, hz, Q=.65) => {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = hz
    node.Q.value = Q
    node.connect(parent)
    return node
  }
  const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.of(0,...partials))
  const bow = wave([.87,.25,.38,.062,.11,.024,.071,.043,.06,.03,.022,.036,.011,.021])
  const pipe = wave([1,.116,.31,.025,.049,.033,.077,.01,.016,.025])
  const brass = wave([.89,.85,.68,.34,.28,.13,.19,.11,.04,.08,.07,.03,.019,.032,.009,.011])
  const gut = wave([.81,.56,.22,.2,.16,.05,.14,.032,.028,.036,.016,.014])
  const throat = wave(Array.from({length:29},(_,i)=>Math.pow(i+1,-.83)))
  function oscillator(parent, voice, hz, at, duration) {
    const node = ctx.createOscillator()
    if (typeof voice === 'string') node.type = voice
    else node.setPeriodicWave(voice)
    node.frequency.value = hz
    node.connect(parent)
    node.start(at)
    if (duration) node.stop(at+duration)
    return node
  }
  function sway(param,hz,depth,when=ctx.currentTime,duration) {
    return oscillator(gain(param,depth),'sine',hz,when,duration)
  }
  const hall = ctx.createBuffer(2, Math.round(ctx.sampleRate*2.95), ctx.sampleRate)
  for (let channel=0;channel<2;channel++) {
    const a = hall.getChannelData(channel)
    let lp = 0
    for (let i=0;i<a.length;i++) {
      const t = i/hall.sampleRate
      lp = lp*.71 + (random()-.5)*.29
      a[i] = t < .031 ? 0 : lp * Math.exp(-2.19*t) * Math.min(1,(t-.031)*29)
    }
  }
  // Use the same acoustic response for both categories. Return each
  // reflection to its own channel so a muted sound leaves no echo.
  function space(key) {
    const bus=channel(output,key)
    const send=gain(bus,.32), dry=gain(bus,.87)
    const room=ctx.createConvolver()
    room.buffer=hall
    room.connect(filter(send,'lowpass',4300))
    dry.connect(room)
    return {bus,dry,room,send}
  }
  const effects=space('effects'), score=space('music')
  const {dry,room}=effects
  const music = gain(score.dry,.68)
  const dust = ctx.createBuffer(2, Math.round(22050*7.7), 22050)
  for (let ch=0;ch<2;ch++) {
    const a = dust.getChannelData(ch)
    for (let i=0;i<a.length;i++) a[i] = 2*random()-1
  }
  function hiss(parent,at,duration,rate=1) {
    const n = ctx.createBufferSource()
    n.buffer = dust
    n.loop = true
    n.playbackRate.value = rate
    n.connect(parent)
    n.start(at,random()*6)
    if (duration) n.stop(at+duration)
    return n
  }
  function envelope(parent, volume, at, attack, hold, fall) {
    const a = gain(parent,0)
    a.gain.setValueAtTime(0,at)
    a.gain.linearRampToValueAtTime(Math.max(.0001,volume),at+attack)
    a.gain.linearRampToValueAtTime(Math.max(.0001,volume*.79),at+attack+hold)
    a.gain.exponentialRampToValueAtTime(.00005,at+attack+hold+fall)
    return a
  }
  function tone(parent, voice, hz, value, at, attack, hold, fall, to, vibrato=0) {
    const duration = attack+hold+fall+.02
    const node = oscillator(envelope(parent,value,at,attack,hold,fall),voice,hz,at,duration)
    if (to) node.frequency.exponentialRampToValueAtTime(to,at+attack+hold+fall*.72)
    if (vibrato) sway(node.detune,4.07+random(),vibrato,at,duration)
    return node
  }
  function noise(parent,hz,q,level,at,attack,fall,type='bandpass') {
    const source = filter(envelope(parent,level,at,attack,0,fall),type,hz,q)
    hiss(source,at,attack+fall+.02,.88+.21*random())
    return source
  }
  // Reserve binaural processing for a handful of sounds with a real
  // elevation cue. The score and the mobile mix keep equal-power panning.
  const binaural=window.navigator.hardwareConcurrency>=4 && !window.navigator.maxTouchPoints
  function spatial(p,level,reach=2.45,directional=false,parent=dry) {
    if (!p) return gain(parent,level)
    const stage = ctx.createPanner()
    stage.panningModel = directional && binaural ? 'HRTF' : 'equalpower'
    stage.distanceModel = 'inverse'
    stage.refDistance = reach
    stage.rolloffFactor = .74
    stage.maxDistance = 180
    stage.setPosition(p.x,p.y,p.z)
    stage.connect(parent)
    return gain(stage,level)
  }
  const bells = [
    [.499,.41,1.2], [1,.65,1], [1.195,.28,.66], [1.509,.16,.56],
    [2.008,.57,.77], [2.698,.21,.5], [3.14,.17,.38], [4.17,.095,.34],
  ]
  function bell(parent,hz,level,at,decay) {
    for (const [step,strength,tail] of bells) {
      tone(parent,'sine',hz*step,level*strength,at,.006,.012,decay*tail)
    }
    noise(parent,hz*3,2,level*.42,at,.001,.074)
  }
  let windBuffer
  function breath(source,at,duration,volume) {
    const cavity = filter(envelope(source,volume,at,duration*.27,.12,duration*.74),'bandpass',438,.73)
    cavity.frequency.exponentialRampToValueAtTime(191,at+duration)
    if (!windBuffer) {
      hiss(cavity,at,duration+.18,.34)
      return
    }
    const throat = ctx.createBufferSource()
    throat.playbackRate.value = .45+.31*random()
    throat.buffer = windBuffer
    throat.loop = true
    throat.connect(cavity)
    throat.start(at,random()*windBuffer.duration)
    throat.stop(at+duration+.18)
  }
  const carillon = [146.832, 195.998, 220, 293.665, 261.626, 195.998, 146.832]
  let soundingUntil = -1
  function voices(source,at,amount) {
    // Three independent glottal waves feed resonances that open from a
    // rounded vowel to an open one. Tiny staggered breaths break the chord.
    for (const [i,hz] of [110.04,146.832,219.84].entries()) {
      const start = at+[0,.43,.78][i]
      const voice = ctx.createGain()
      const level = amount/(1+.16*i)
      const vowel = envelope(source,level,start,.62,1.38,3.67)
      for (const [a,b,volume,q] of [[338,610,1.2,4.3],[752,1103,.92,6.1],[2240,2390,.51,8.9]]) {
        const body = filter(gain(vowel,volume),'bandpass',a, q)
        body.frequency.setValueAtTime(a,start)
        body.frequency.exponentialRampToValueAtTime(b,start+1.37+.17*i)
        body.frequency.exponentialRampToValueAtTime(.91*a,start+3.49)
        voice.connect(body)
      }
      const pitch = oscillator(voice,throat,hz*.973,start,5.72)
      pitch.frequency.setValueAtTime(hz*.973,start)
      pitch.frequency.exponentialRampToValueAtTime(hz,start+.31)
      pitch.frequency.exponentialRampToValueAtTime(i===2?195.998:hz*.993,start+2.42)
      sway(pitch.detune,4.81+i*.19,6.6,start,5.72)
      noise(source,996,.84,level*.43,start,.24,.93)
    }
  }
  const instrument=(p,level,reach)=>spatial(p,level,reach,false,score.dry)
  const clock = musicBox({ctx,spatial,instrument,tone,noise,pipe,bow,gut})
  const mill = millMusic({ctx,dry:score.dry,gain,filter,tone,noise,spatial,pipe,bow,gut,recording})
  const crossing = airMusic({ctx,dry:score.dry,gain,filter,noise,tone,bell,voices,spatial,bow,gut,brass,pipe})
  const steps=makeFootfalls({ctx,output:effects.bus,room,gain,filter,recording,random:seeded(random()*0xffffffff)})
  const world=makeEarshot({ctx,filter,spatial,recording,hiss,random:seeded(random()*0xffffffff)})
  const south=makeSouthScore({ctx,effects,score,gain,filter,binaural,recording,random:seeded(958261),
    world,tone,bell,breath,noise,voices,pipe,bow,gut,brass})
  function play(name,p,volume=1,rate=1) {
    const at = ctx.currentTime+.005
    if (name.startsWith('south-')) {
      south.play(name.slice(6),volume,at)
      return
    }
    if (name === 'cathedral' && soundingUntil > at+2.6) return
    if(name==='mill') {
      mill.start(volume,at)
      return
    }
    if(name==='armillary') {
      clock.open(volume,at)
      return
    }
    const r = rate*(.967+.066*random())
    if (crossing.play(name,p,volume,r,at)) return
    world.reaction(name,p,volume,rate,at)
    if (steps.play(name,p,volume,r,at)) return
    const source = spatial(p,volume)
    // Each contact still speaks while a decoder is warming up, or if the
    // browser cannot read a recording at all.
    if (name === 'exhale') {
      breath(source,at,.742,.34)
    } else if (name === 'leather') {
      // The buckle takes up the load after the cloth brushes the skirt.
      noise(source,623*r,.72,.078,at+.011,.023,.174)
      const creak=noise(source,361*r,7,.094,at+.025,.018,.134)
      creak.frequency.exponentialRampToValueAtTime(606*r,at+.118)
      if(random()<.31){
        tone(source,'sine',1431*r,.016,at+.068,.001,.001,.079)
        tone(source,'sine',2442*r,.008,at+.074,.001,.001,.121)
      }
    } else if (name === 'footstep' || name === 'hoof') {
      const shod=name==='hoof',material=footing(p)
      const wood=material==='wood',stone=material==='stone',soft=material==='moss'||material==='water'
      const hz=(shod?163:113)*r
      tone(source,'sine',hz,soft?.137:.178,at,.002,.004,.121,hz*.49)
      noise(source,hz*1.12,2.9,.74,at,.002,.131)
      noise(source,(stone?1730:wood?970:soft?574:835)*r,1.07,soft?.19:.34,at,.003,.122)
      if(shod){
        tone(source,gut,252*r,soft?.047:.107,at+.004,.001,.002,.066,165*r)
        tone(source,'triangle',534*r,soft?.009:.042,at+.017,.002,.004,.078,456*r)
      }
      if(wood){
        tone(source,'sine',308*r,.099,at+.007,.001,.001,.211)
        tone(source,'sine',609*r,.043,at+.014,.001,.002,.168)
      }else if(stone){
        noise(source,3540*r,2.12,.36,at+.013,.001,.075)
        tone(source,'sine',1530*r,shod?.039:.012,at+.018,.002,.002,.145)
      }else if(soft){
        noise(source,2049,.68,.127,at+.019,.034,.188)
      }else{
        for(let i=0;i<5;i++)noise(source,800+random()*2180,3,.079,at+.018+random()*.108,.003,.047)
      }
    } else if (name === 'whistle') {
      const call = tone(source,'sine',843,.062,at,.038,.428,.21,null,12)
      call.frequency.linearRampToValueAtTime(1625,at+.139)
      call.frequency.linearRampToValueAtTime(1570,at+.214)
      call.frequency.linearRampToValueAtTime(1210,at+.304)
      call.frequency.linearRampToValueAtTime(1521,at+.541)
      noise(source,2410,1.41,.078,at,.1,.64)
    } else if (name === 'whinny') {
      const throat = filter(source,'lowpass',1342)
      const whinny = tone(throat,brass,194*r,.034,at,.15,.171,.67,null,113)
      whinny.frequency.exponentialRampToValueAtTime(478*r,at+.22)
      whinny.frequency.exponentialRampToValueAtTime(153*r,at+.74)
      noise(source,386,.74,.49,at,.091,.51)
      noise(source,251,.67,.72,at+.39,.14,.73)
      for (let i=0;i<6;i++) noise(source,671,1.82,.27,at+.46+i*.073,.014,.19)
    } else if (name === 'spider') {
      breath(source,at,1.9,1.2)
      const hiss = noise(source,3460,.73,.18,at,.16,.95)
      hiss.frequency.exponentialRampToValueAtTime(543,at+.87)
      for (let i=0;i<13;i++) {
        const click = at+.035*i+.064*random()
        noise(source,1300+1400*random(),4,.32,click,.001,.048)
        tone(source,gut,155+random()*124,.041,click,.002,.003,.062,98)
      }
    } else if (name === 'wizard') {
      breath(source,at,1.45,.74)
      const strings=instrument(p,volume)
      for (const [i,n] of [146.832,220,293.665,349.228].entries()) {
        tone(strings,bow,n,.075,at+i*.177,.084,.14,1.66,n*.997,6)
      }
      bell(source,587.33,.038,at+.6,2.05)
    } else if (name === 'horns') {
      breath(source,at,2.4,.82)
      const voice = filter(source,'lowpass',1360)
      for (const [i,n] of [73.416,110,146.86].entries()) {
        tone(voice,brass,n*.962*r,.155,at+i*.12,.37,.75,2.38,n*1.008*r,6)
      }
      noise(source,371,.42,.42,at,.39,2.2)
    } else if (name === 'hartSip') {
      const water = spatial(p,volume,13)
      const draw = noise(water,572,.59,.42,at,.12,1.21)
      draw.frequency.exponentialRampToValueAtTime(197,at+.71)
      noise(water,1687,.62,.196,at+.11,.078,1.77)
      for (let i=0;i<7;i++) {
        const hz=370+random()*857, splash=at+.47*random()
        tone(water,'sine',hz,.034,splash,.004,.012,.18,hz*1.61)
      }
      tone(water,'sine',879.97,.041,at+.071,.018,.034,2.47)
      tone(water,'sine',1318.51,.027,at+.419,.018,.04,1.97)
    } else if (name === 'hartBell') {
      for (const [delay,index,hz,level,decay] of peal) {
        const point={x:p.x-3.74,y:p.y+8,z:p.z+(index>2?-1:1)*(1.91+.64*(index%3))}
        bell(spatial(point,volume,11.73),hz,level,at+delay,decay)
      }
      const echo=spatial(well,volume,12)
      const submerged=filter(echo,'lowpass',690)
      bell(submerged,146.832,.173,at+seventh,8.1)
      tone(submerged,'sine',73.416,.168,at+seventh,.131,.46,6.13,73.89,7)
      noise(echo,778,1.71,.34,at+seventh,.034,1.86)
      for(let i=0;i<5;i++) {
        const hz=370+random()*914, splash=at+seventh+.19*random()
        tone(echo,'sine',hz,.029,splash,.006,.018,.287,1.32*hz)
      }
      voices(instrument(p,volume,8),at+1.58,.111)
      next=Math.max(next,at+6.1)
    } else if (name === 'hart') {
      const animal = spatial(p,volume,17.1)
      if (currentCue) currentCue.gain.setTargetAtTime(0,at,.76)
      next=Math.max(next,at+9.85)
      breath(animal,at,2.28,windBuffer ? .719 : .319)
      // A quiet inhalation gives way to a low, sliding call at the lift.
      const chest = filter(animal,'lowpass',638)
      chest.frequency.setValueAtTime(281,at+1.44)
      chest.frequency.exponentialRampToValueAtTime(1320,at+3.17)
      chest.frequency.exponentialRampToValueAtTime(371,at+5.73)
      for(const [i,f] of [1,.496,1.012].entries()) {
        const call=tone(chest,i===1?bow:brass,89*f,.139/(1+i*.43),at+1.52,.83,1.12,3.04,undefined,11)
        call.frequency.setValueAtTime(89*f,at+1.52)
        call.frequency.exponentialRampToValueAtTime(110.3*f,at+2.54)
        call.frequency.exponentialRampToValueAtTime(112.14*f,at+3.07)
        call.frequency.exponentialRampToValueAtTime(97.998*f,at+4.31)
        call.frequency.exponentialRampToValueAtTime(73.42*f,at+5.49)
      }
      breath(animal,at+2.67,3.78,windBuffer ? .68 : .242)
      voices(music,at+3.01,.245)
      for(const [i,hz] of [220,293.664,329.628,440,659.256].entries()) {
        const belfry=spatial({x:p.x-2,y:p.y+6+i*.57,z:p.z+(i%2?2.73:-2.73)},volume,15)
        const stamp=at+lift[i]
        bell(belfry,hz,.131-i*.0085,stamp,5.74)
        tone(belfry,'sine',hz*3.96,.036,stamp,.003,.01,2.17)
      }
      tone(music,bow,73.42,.089,at+4.66,1.63,.59,5.34,73.39,4)
      tone(music,pipe,220,.054,at+5.21,1.38,.42,4.03,219.88,4)
    } else if (name === 'procession') {
      if (at >= soundingUntil) voices(instrument(p,volume,6.8),at,.292)
    } else if (name === 'cathedral') {
      soundingUntil = at+15.22
      if (currentCue) currentCue.gain.setTargetAtTime(0,at,.47)
      cueName = 'choir'
      next = Math.max(soundingUntil,next)
      nextBird = Math.max(soundingUntil+2.14,nextBird)
      nextBell = Math.max(soundingUntil+7.9,nextBell)
      // Alternating towers answer one another. The final toll travels
      // across the valley after a rest in the pattern.
      for (const [i,hz] of carillon.entries()) {
        const tower = spatial({x:p.x + (i%2 ? -8 : 9), y:p.y+18, z:p.z-5},volume,15)
        const strike = at+[.092,1.09,2.14,2.79,3.62,4.831,7.06][i]
        world.bronze(tower,strike,hz,.28)
        bell(tower,hz,.197 - .004*i,strike,7.6)
        // Fast-decaying, inharmonic rim modes identify each bronze strike
        // even when the fundamental coincides with the pipes below it.
        for (const [ratio,amplitude,tail] of [[3.982,.093,2.31],[5.347,.058,1.62],[6.724,.037,1.31],[9.321,.029,.72],[12.81,.023,.51]]) {
          tone(tower,'sine',hz*ratio*1.0018,amplitude,strike,.003,.01,tail,hz*ratio)
        }
        noise(tower,hz*7.2,1.39,.33,strike,.0016,.132)
      }
      // Three ranks of pipes enter around the last peal. The high voice
      // rises through the clouds and leaves a suspended third behind it.
      const nave = filter(gain(music,.77),'lowpass',1850)
      const swell = (chord,delay,duration,voice,level) => {
        for (const [i,hz] of chord.entries()) {
          const stamp = at+delay+i*.064
          tone(nave,voice,hz,level/(1+i*.38),stamp,duration*.51,.24,duration*.78,hz*1.001,2)
          tone(nave,pipe,hz*2.004,level*.36/(1+i*.35),stamp+.07,duration*.53,.18,duration*.83,hz*2,3)
        }
      }
      breath(music,at+1.18,3.33,.56)
      // A short crossing of wings from the nearer tower to the eastern one.
      for (let i=0;i<8;i++) {
        const wings = spatial({x:p.x-5+i*1.57,y:p.y+2.15,z:p.z+1},.89,4.7)
        const wingbeat = at+2.87+i*.203+random()*.046
        const sweep = noise(wings,657,.8,.223,wingbeat,.058,.237)
        sweep.frequency.exponentialRampToValueAtTime(191,wingbeat+.175)
        noise(wings,2091,.69,.077,wingbeat+.061,.043,.151)
      }
      swell([55,110,146.832,220,293.665],1.36,3.81,bow,.109)
      swell([49,97.99,146.832,195.998,246.94,293.665],3.76,4.34,pipe,.135)
      swell([73.416,110,146.832,184.997,220,293.665],6.4,6.27,pipe,.158)
      for (const [i,hz] of [440,493.88,587.33,739.99,880,1174.66].entries()) {
        tone(nave,'sine',hz,.024/(1+.17*i),at+5.93+i*.221,.25,.3,5.3,hz*.998,5)
      }
      bell(source,73.416,.088,at+7.88,8.33)
      voices(music,at+10.93,.134)
      bell(music,587.332,.057,at+11.8,4.2)
      bell(music,440,.046,at+12.73,3.7)
    } else if (name === 'vault') {
      // The key meets the barrel, five pins slip over, then the chain
      // takes the weight. The stone settles as the gate reaches its stop.
      const mounted = rate > 1.2
      const click=at+(mounted ? .60 : 1.09), lift=click+.4, stop=lift+(mounted ? 1.10 : 1.29)
      noise(source,968,1.45,.27,click,.002,.122)
      tone(source,brass,137,.11,click,.001,.006,.136,74)
      tone(source,'sine',917,.045,click+.009,.001,.003,.22)
      const grind = noise(source,222,2.45,.38,click+.006,.031,.47)
      grind.frequency.exponentialRampToValueAtTime(411,lift)
      const stone = noise(source,104,.62,.94,lift,.13,1.88)
      stone.frequency.exponentialRampToValueAtTime(39,stop)
      tone(source,bow,49,.138,lift,.094,.73,.88,38,17)
      for (let n=0;n<17;n++) {
        const pin=n<5
        const tap = pin ? click+.051+.069*n+.013*random() : lift+(stop-lift)*.08*(n-5)+.026*random()
        const link = (pin?862:580)+127*random()
        noise(source,pin ? 2648 : 1836,1.7,pin ? .145 : .21,tap,.001,pin ? .048 : .088)
        tone(source,'sine',link,pin ? .026 : .044,tap,.001,.001,.095)
        tone(source,'sine',link*2.38,pin ? .011 : .018,tap+.008,.001,.002,.094)
      }
      noise(source,161,.69,.81,stop,.008,.49)
      tone(source,brass,61,.083,stop,.004,.002,.34,31)
      bell(source,440,.042,stop+.17,2.56)
    } else if (name === 'water' || name === 'splash') {
      noise(source,1160,.45,.24,at,.048,.47)
      for (let i=0;i<5;i++) {
        const pitch = 326+random()*597
        tone(source,'sine',pitch,.025,at+i*.076,.003,.004,.106,pitch*1.46)
      }
    } else {
      bell(source,439.98*r,.077,at,2.5)
      bell(source,587.33*r,.073,at+.166,2.4)
      bell(source,879.99*r,.044,at+.41,2.85)
    }
  }
  // Independent, incommensurate wind layers move between the wood,
  // open ground, the aqueduct and the hollow. No sound starts on load.
  const wind = gain(dry,.069)
  const gust = gain(filter(dry,'lowpass',4250),0)
  recording('wind',new URL('../assets/wind.mp3',import.meta.url)).then(buffer=>{
    windBuffer = buffer
    if (!buffer) return
    fieldLoop(buffer,gust)
    gust.gain.setTargetAtTime(.119,ctx.currentTime,.72)
  })
  const air = filter(wind,'bandpass',326,.72)
  const leaves = filter(wind,'highpass',2640)
  const rustle = gain(leaves,.068)
  hiss(air,0,0,.693)
  hiss(rustle,0,0,.908)
  sway(air.frequency,.0473,172)
  sway(air.frequency,.113,43)
  sway(rustle.gain,.137,.052)
  const ocean = filter(dry,'lowpass',234,.74)
  const bed = gain(ocean,.081)
  hiss(bed,0,0,.47)
  sway(bed.gain,.062,.049)
  async function recording(_name,url) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw Error(response.status)
      return await ctx.decodeAudioData(await response.arrayBuffer())
    } catch {
      // The filtered layers continue independently if the media codec is absent.
      return null
    }
  }
  function fieldLoop(buffer,parent,rate=1) {
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.loop = true
    node.playbackRate.value = rate
    node.connect(parent)
    node.start(ctx.currentTime,random()*buffer.duration)
  }
  const drone = filter(music,'lowpass',784)
  for (const [hz,volume,waver] of [[36.706,.033,.034],[73.416,.043,.077],[73.55,.028,.13],[110.03,.028,.056],[146.85,.019,.041]]) {
    const halo = gain(drone,volume)
    const pipe = oscillator(halo,bow,hz,0)
    sway(halo.gain,waver,volume*.43)
    sway(pipe.detune,waver*1.84,3.1)
  }
  // Original air in D, played on a breathy pipe over a bowed fifth.
  // The rests leave room for hoofbeats and local calls.
  const verse = [
    [0,2.22,4.1],[7,1.24,1.6],[5,1.74,2.3],[3,1.25,1.8],[0,3.56,5.9],
    [-2,1.91,2.2],[-5,3.62,6.1],[0,1.24,1.8],[2,.84,1.3],[3,3.2,5.2],
    [7,2.02,2.6],[10,1.6,2.4],[7,2.5,3.8],[5,2.2,2.6],[3,2.1,2.6],
    [2,3.52,5.8],[-5,1.18,1.5],[-2,1.44,2.1],[0,3.55,10.2],
  ]
  // Short location-specific variations share the opening melody's tonic.
  // Each new phrase releases its predecessor, including on fast travel.
  const themes = [
    ['magus',-2,-56,11,[12,10,7,5,3,0]],
    ['weaver',0,-85,18,[0,1,7,1,0,-5]],
    ['eye',0,-114,14,[-12,-5,0,3,7,12]],
    ['hart',21.6,-139,12.5,[7,14,12,19,14,7]],
    ['water',44,-132,14,[12,19,17,15,10,12]],
    ['pilgrim',66,-132,10,[0,-5,-2,-5,-12]],
    ['vault',61,-163,18,[-5,7,10,0]],
    ['raven',0,-181,24,[-5,2,3,7,5,10]],
    ['choir',0,-223,17,[3,5,10,7,12,15]],
  ]
  let currentCue, cueName = '', nextCue = 0
  function arrival(x,z,now) {
    const found = themes.find(([,u,v,r])=>Math.hypot(x-u,z-v) < r)
    if (!found) {cueName = ''; return}
    const [name,u,v,r,melody] = found
    if (name === cueName || now < nextCue) return
    cueName = name
    nextCue = now+3.54
    if (currentCue) currentCue.gain.setTargetAtTime(0,now,.33)
    const lead = currentCue = gain(music,1)
    const air = filter(lead,'lowpass',name==='vault'?650:2150)
    const dark = name==='weaver' || name==='vault' || name==='pilgrim'
    const high = name==='water' || name==='magus' || name==='hart'
    const large = name==='eye' || name==='choir' || name==='raven'
    const start = now+.043
    if (large || dark) {
      const swell = filter(lead,'lowpass',837)
      swell.frequency.setValueAtTime(152,start)
      swell.frequency.linearRampToValueAtTime(1140,start+3.57)
      swell.frequency.linearRampToValueAtTime(248,start+8.1)
      for (const [i,key] of (dark ? [-12,0,1,7] : [-12,-5,0,3,7]).entries()) {
        const hz = 146.832*2**(key/12)
        tone(swell,i<2?brass:bow,hz*.996,.052/(1+i*.25),start+i*.18,1.1,2.27,4.9,hz*1.003,5)
      }
    }
    if (dark || name==='eye') breath(spatial({x:u,y:4,z:v},.73,r*.65),now,3.1,1.01)
    for (const [i,key] of melody.entries()) {
      const hz = 146.832 * 2**(key/12)
      const at = start + (high ? .58 : .83)*i + .065*(i%2)
      if (high || dark) {
        tone(air,gut,hz,.076,at,.008,.07,1.95)
        if (i%2===1) tone(lead,'sine',hz*2.002,.026,at+.133,.013,.091,2.12)
      } else {
        tone(air,bow,hz,.043,at,.36,.55,1.93,hz*1.002,6)
        tone(air,'sine',hz*2,.016,at+.25,.53,.33,2.36,hz*2.006,3)
      }
    }
    if (name==='water' || name==='choir') bell(lead,name==='water'?587.332:146.833,.04,start+.83,6.5)
    if (name==='hart') {
      voices(lead,start+1.2,.098)
      bell(lead,329.628,.043,start+1.91,5.3)
    }
    next = Math.max(next, now + (large ? 7.8 : 5.4))
  }
  let next = ctx.currentTime + .85, note = 0, nextBird = next+5.6, nextBell = next+17
  let lastRegion = -2
  function update(dt,t,p,state,flight) {
    const now = ctx.currentTime
    const airborne = crossing.update(flight,now)
    const miniature = clock.update(state.memory,now)
    const rill = mill.update(state.rill,now)
    const occupied=airborne || miniature || rill
    const presence=south.update(now,p,occupied)
    steps.update(p,state,dt,now)
    world.update(now,p,state,steps.speed,occupied || presence)
    if (now >= lastRegion+.2) {
      const cave = state.cave
      const walls=(state.city||0)*(1-THREE.MathUtils.smoothstep(p.y,11,19))
      const shelter = miniature ? .25 : rill ? .41 : (1-.57*(state.hart || 0))*(1-.52*walls)
      const height = state.air||0
      const speed = flight?.active ? Math.min(1.4,Math.abs(flight.speed||0)/16) : 0
      const veil = 1-.69*(state.choir||0)
      wind.gain.setTargetAtTime((windBuffer ? .033 : .063)*(1+.52*state.valley+.84*height+1.41*speed)*(1-.91*cave)*shelter*veil,now,.73)
      gust.gain.setTargetAtTime((.108 + .152*state.valley+.062*state.opening+.14*height+.27*speed)*(1-.96*cave)*shelter*veil,now,.74)
      const reflection=.38 + .49*cave + .18*state.city
      effects.send.gain.setTargetAtTime(reflection,now,.65)
      score.send.gain.setTargetAtTime(reflection,now,.65)
      drone.frequency.setTargetAtTime(774-480*cave+213*state.opening,now,.82)
      const bed=presence===2?.4:presence?.739:.82-.27*cave+.19*state.valley
      music.gain.setTargetAtTime(miniature ? .32 : rill ? .41 : airborne ? .34 : bed,now,presence===2?.17:.73)
      lastRegion = now
    }
    if (occupied || presence===2) {
      if (currentCue) currentCue.gain.setTargetAtTime(0,now,.25)
      currentCue=null
      cueName=''
      next=Math.max(next,now+.68)
      nextBird=Math.max(nextBird,now+2.71)
      nextBell=Math.max(nextBell,now+6.81)
      return
    }
    if (now>=soundingUntil) arrival(p.x,p.z,now)
    if (next < now+.06) {
      const [step,length,interval] = verse[note % verse.length]
      const at = Math.max(now+.014,next)
      const hz = 293.66477 * Math.pow(2, step/12)
      const quiet = .057 * (1 - .62*state.cave)
      tone(music,pipe,hz*.993,quiet,at,.38,length*.57,length*.72,hz,5.3)
      tone(music,'sine',hz*.5006,quiet*.59,at+.04,.53,length*.54,length*.91,hz*.5,3.2)
      noise(music,hz*3,3.1,.023,at,.34,length+.7)
      if (note%3===1 || note%6===0) {
        tone(music,gut,hz*.5,.076,at+.27,.008,.13,1.9)
        tone(music,gut,hz*.75,.055,at+.64,.011,.1,2.1)
        tone(music,'sine',hz*2,.019,at+.92,.009,.08,2.75)
      }
      next = at + interval
      note++
    }
    // A court has its own small sounds. Keep distant birds on the open
    // road and leave the old cathedral's clock in its original valley.
    if (presence) {
      nextBird=Math.max(nextBird,now+2.71)
      nextBell=Math.max(nextBell,now+6.81)
      return
    }
    if (nextBird < now) {
      if (!world.bird(now,state)) {
        const place=spatial({x:p.x+random()*24-12,y:p.y+4,z:p.z-9},.49)
        const pitch=373+random()*84
        if (state.cave>.33) tone(place,'sine',810,.061,now,.003,.004,.3,1169)
        else for (const k of [0,.47]) tone(place,pipe,pitch,.085,now+k,.071,.09,.31,pitch*.808,12)
      }
      nextBird=now+(state.cave>.33?2.14+random()*4.71:13+random()*14)
    }
    if (nextBell < now && p.z<=15) {
      const tower = spatial({x:-9,y:23,z:-224},.66,16)
      world.bronze(tower,now,146.832,.32)
      world.bronze(tower,now+2.63,110,.27)
      bell(tower,146.832,.15,now,7.9)
      bell(tower,110,.115,now+2.63,8.7)
      nextBell = now + 40 + random()*14
    }
  }
  return { play, update, warp:south.warp }
}
