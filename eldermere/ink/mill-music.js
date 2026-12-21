import {wheelSite,landings,waterLevel} from '../world/stream.js'

// A tune in six for six folded lights. The opening is kept almost bare
// so the catch and the first interrupted revolution of the wheel speak.
const score = [
  // seconds, semitones above D3, length, strength
  [4.13,7,.78,.63],[5.24,12,1.41,.81],[6.81,15,.59,.61],[7.31,14,1.19,.71],
  [8.69,12,.81,.82],[9.61,7,.37,.51],[10.16,5,1.26,.79],[11.88,10,.93,.81],
  [12.86,12,.4,.67],[13.43,14,1.34,.82],[15.08,15,.781,.74],[16.04,19,.41,.55],
  [16.53,17,.92,.64],[17.49,12,1.42,.81],[19.01,7,.52,.81],[19.54,12,.91,.74],
  [20.55,14,.33,.63],[21.06,15,1.16,.66],[22.38,14,.58,.57],[22.99,10,.53,.54],
  [23.79,12,1.57,.92],[25.57,7,.44,.66],[26.14,5,.74,.57],[27.05,0,2.23,.71],
]
const drones=[[2.41,-12],[5.23,-5],[8.68,-9],[11.88,-14],[15.08,-9],[17.49,-5],[21.05,-14],[23.79,-12],[27.05,-24]]
const hands=[15.08,15.56,16.04,16.53,17.03,17.49]
const bells=[19,24,26,27,31,36]
const sluice={x:-58.744,y:2.49,z:-115.58}
const axle={x:wheelSite[0],y:wheelSite[1],z:wheelSite[2]}
const pool={x:axle.x+.62,y:waterLevel+.26,z:axle.z-.02}
const fire={x:-40.13,y:1.69,z:-106.6}
const hz=n=>146.832384*2**(n/12)
const ease=(x,a,b)=>{
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}

export function millMusic({ctx,dry,gain,filter,noise,tone,pipe,bow,gut,spatial,recording}) {
  let bus, upper, lower, wheel, spray, embers, timber, next=0, prior=-1
  let watching=false,loaded=false,opened=-1,field=-1,lastAmount=0
  const events=[]
  const event=(at,play)=>events.push({at,play})

  // The fields are needed only in the west cleft. Load once on approach.
  // All clip references are inlined by the self-contained build.
  function prepare(){
    if(loaded)return
    loaded=true
    wheel=spatial(axle,0,6.17)
    spray=spatial(pool,0,7.36)
    embers=spatial(fire,0,4.08)
    const field=(at,name,url,volume,rate)=>recording(name,url).then(buffer=>{
      if(!buffer)return
      const audio=ctx.createBufferSource()
      audio.buffer=buffer
      audio.loop=true
      audio.playbackRate.value=rate
      audio.connect(gain(at,volume))
      audio.start(ctx.currentTime)
    })
    recording('sluice',new URL('../assets/sluice.mp3',import.meta.url)).then(b=>{timber=b})
    field(filter(wheel,'lowpass',741,.68),'mill',new URL('../assets/mill.mp3',import.meta.url),.43,.98)
    field(filter(spray,'lowpass',5715,.81),'paddles',new URL('../assets/paddles.mp3',import.meta.url),.47,1.01)
    field(embers,'firelight',new URL('../assets/firelight.mp3',import.meta.url),.53,.97)
  }

  function click(at,h,weight,where) {
    const out=spatial(where,weight,5.2)
    tone(out,gut,h,.082,at,.007,.017,.272,h*.67)
    noise(out,h*4,.91,.41,at,.003,.115)
    tone(out,'sine',h*2.728,.039,at+.012,.002,.006,.143)
  }
  event(.513,at=>{
    const out=spatial(sluice,.81,5.6)
    if(timber){
      const recording=ctx.createBufferSource()
      recording.buffer=timber
      recording.connect(gain(out,.85))
      recording.start(at)
    }else{
      const wood=noise(out,363,2.3,.194,at,.27,1.7)
      wood.frequency.exponentialRampToValueAtTime(128,at+1.411)
    }
    click(at,187,.84,sluice)
  })
  event(1.13,at=>{
    const rush=noise(spatial(pool,.55,7.13),311,.92,.457,at,.384,2.511,'lowpass')
    rush.frequency.exponentialRampToValueAtTime(3229,at+1.29)
  })
  event(1.73,at=>click(at,117,.86,sluice))
  event(2.41,at=>{
    click(at,84,1.12,axle)
    click(at+.139,139,.68,axle)
    tone(bus,bow,hz(-12),.041,at,.51,1.17,2.94,hz(-12)*1.002,4)
  })
  for(let i=0;i<4;i++){
    const position={x:i<2?-61.9:-38.1,y:2.01,z:i%2?-131:-141}
    event(5.8+i*.833,at=>{
      click(at,146+i*11,.91,position)
      noise(spatial(position,.56,7.55),549,2.14,.15,at+.041,.145,.49)
    })
  }
  for(let i=0;i<6;i++){
    const position={x:i%2?-45.67:-54.33,y:.62,z:-landings[Math.floor(i/2)]}
    event(hands[i],at=>{
      const side=spatial(position,.81,5.18), f=hz(bells[i])
      // Touch of paper, followed by the small bright note of a wick.
      noise(side,2703,.96,.093,at,.013,.217)
      noise(side,682,.91,.13,at+.028,.02,.311)
      tone(side,'sine',f,.073,at+.013,.005,.03,2.89)
      tone(side,'sine',f*2.014,.016,at+.014,.003,.019,1.76)
      tone(i%2?upper:lower,pipe,f*.5,.012,at+.077,.214,.036,2.17)
    })
  }
  for(const [when,n,length,accent] of score)event(when,at=>{
    const f=hz(n)
    const shift=when<17.4?lower:upper
    tone(shift,pipe,f*.989,.053*accent,at,.091,length*.65,length+.526,f,4.09)
    tone(bus,'sine',f*1.001,.019*accent,at+.045,.316,length*.49,length+1.17,f*.998,3)
    noise(shift,f*3.21,2.61,.021*accent,at,.077,length+.317)
    if(length>.7)tone(when<17.4?upper:lower,gut,f*.5,.034*accent,at+.48,.011,.061,1.27)
  })
  for(const [at,n] of drones)event(at,t=>{
    const gain=n===-24?.068:.049
    tone(lower,bow,hz(n),gain,t,.61,1.22,3.32,hz(n)*1.001,3)
    tone(upper,'sine',hz(n+7),.024,t+.141,.91,.83,3.57)
    tone(bus,gut,hz(n+12),.059,t,.019,.041,1.87)
    tone(upper,gut,hz(n+19),.043,t+.66,.011,.013,1.71)
    tone(lower,gut,hz(n+24),.029,t+1.19,.017,.091,1.79)
  })
  events.sort((a,b)=>a.at-b.at)
  function pan(parent,x){
    if(!ctx.createStereoPanner)return parent
    const out=ctx.createStereoPanner()
    out.pan.value=x
    out.connect(parent)
    return out
  }
  function start(volume,at){
    prepare()
    if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.118)
    bus=gain(dry,volume)
    upper=pan(bus,.29)
    lower=pan(bus,-.26)
    watching=true
    opened=at
    prior=-1
    next=0
  }
  function update(view,now) {
    if(!view)return false
    const amount=view.weight
    if(amount>.003&&!loaded)prepare()
    if(!loaded)return false
    const t=view.age, active=view.state.active
    const playing=t>=0&&t<29.13
    if(now-field>.104||Math.abs(lastAmount-amount)>.22){
      const awake=t<0?+view.state.lit:ease(t,1.13,2.34)
      const started=t<0?+view.state.lit:ease(t,2.33,3.09)
      const glowing=t<0?+view.state.lit:ease(t,4.45,5.98)
      wheel.gain.setTargetAtTime(started*amount,now,.177)
      spray.gain.setTargetAtTime(awake*amount,now,.29)
      embers.gain.setTargetAtTime(glowing*amount,now,.32)
      lastAmount=amount
      field=now
    }
    if(!playing||!active){
      if(watching&&now-opened>.071){
        bus.gain.setTargetAtTime(0,now,t>27?.836:.337)
        watching=false
      }
      return false
    }
    if(!watching||t<prior-.08)start(.91,now)
    prior=t
    while(next<events.length&&events[next].at<t+.071){
      const cue=events[next++],delta=cue.at-t
      if(delta>-.137)cue.play(now+Math.max(.005,delta))
    }
    return true
  }
  return {start,update}
}
