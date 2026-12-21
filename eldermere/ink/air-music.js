// The downstroke is an instrument as well as a movement. The high wing
// whistles trade sides, and the two bells answer with the same interval.
export function airMusic({
  dry, gain, filter, noise, tone, bell, voices, spatial, bow, gut, brass, pipe,
}) {
  const drone = 146.8324
  const pitch = n => drone * 2 ** (n/12)
  const descent = [.0,.0]
  const cycle = [
    [0,7,12,14], [-5,7,10,15], [-2,5,10,17], [0,7,14,19],
    [-9,3,10,19], [-5,5,12,17], [-2,2,9,14], [0,7,14,19],
  ]
  const highNotes = [12,19,17,19,22,19,17,15,14,12,17,15,19,22,24,26]
  let score, flight, shot, next=0, beat=0, pulse=0, hush=-1, wasFlying=false
  let chorus, summit=0, beckon=0
  function release(bus,at,rate=.19) {
    if (bus) bus.gain.setTargetAtTime(0,at,rate)
  }
  function strand(bus,hz,power,start,hold,tail) {
    const clear=filter(bus,'lowpass',2378)
    clear.frequency.setValueAtTime(629,start)
    clear.frequency.exponentialRampToValueAtTime(2900,start+.30)
    clear.frequency.exponentialRampToValueAtTime(760,start+hold+tail*.83)
    tone(clear,bow,hz*.995,power,start,.43,hold,tail,hz*1.001,5.7)
    tone(clear,'sine',hz*2.004,power*.21,start+.058,.77,hold,tail*.87,hz*2,.73)
  }
  function tremolo(bus,hz,at,level) {
    tone(bus,gut,hz,level,at,.009,.037,1.26,hz*.997)
    tone(bus,pipe,hz*2.001,level*.32,at+.024,.052,.065,1.2,hz*1.998,3.3)
  }
  function start(at) {
    release(score,at)
    score=gain(dry,.81)
    next=at+.41
    beat=0
    pulse=0
    summit=beckon=0
  }
  function sustain(at) {
    const chord=cycle[Math.floor(beat/4)%cycle.length]
    if (beat%4===0) {
      for(let i=0;i<4;i++){
        const hz=pitch(chord[i])
        strand(score,i===0?hz*.5:hz,.044/(1+i*.32),at+.097*i,1.75,2.57)
      }
    }
    const n=highNotes[beat%highNotes.length]
    const power=flight?.guided ? .054 : .041
    if(beat%4!==2) tremolo(score,pitch(n),at+.05,power)
    if(beat%2===0) tone(score,pipe,pitch(n-12),power*.64,at,.19,.61,2.04,pitch(n-12)*1.002,6.9)
    if(beat%8===7) bell(score,pitch(n-12),.042,at+.18,4.3)
    if(beat%16===9) voices(score,at,.073)
    next=at+(beat%4===3?1.33:.91)
    beat++
  }
  function winds(p,volume,rate,at) {
    // Two panned sheets of silk. Set their relative levels by the bank
    // and send the air released by the hindwings a little later.
    const bank=flight?.bank||0
    const speed=Math.min(1,(flight?.speed||0)/15)
    const tilt=flight?.root?.rotation?.y || 0
    for (const side of [-1,1]) {
      const hit=at+(side>0 ? .019 : .007)+.028*(.67+side*bank)
      const reach=2.64
      const atWing=p ? {x:p.x+side*reach*Math.cos(tilt),y:p.y+.43,z:p.z-side*reach*Math.sin(tilt)} : null
      const gust=spatial(atWing,volume*(.66+.21*side*bank),4.7)
      const flightSound=noise(gust,472*rate,.81,.25+.11*speed,hit,.063,.47)
      flightSound.frequency.exponentialRampToValueAtTime(104*rate,hit+.273)
      const billow=noise(gust,1237*rate,.79,.094,hit+.119,.068,.38)
      billow.frequency.exponentialRampToValueAtTime(598*rate,hit+.41)
      const f=side>0?1.005:.995
      tone(gust,'sine',84*f*rate,.039,hit,.028,.032,.39,47*f*rate)
      const v=side>0?1:0
      const h=descent[v]||0
      if (pulse%4===v && at>h) {
        tone(gust,'sine',pitch(24+v*7),.017,hit+.11,.14,.036,.56,undefined,2.73)
        descent[v]=at+2.7
      }
    }
    pulse++
  }
  function shrine(at) {
    release(chorus,at)
    chorus=gain(dry,.80)
    const left=spatial({x:41.9,y:90.2,z:-260.3},.90,17)
    const right=spatial({x:47.8,y:84.4,z:-259.7},.91,16)
    for(let i=0;i<8;i++){
      const lower=i%2===0
      const where=lower?left:right
      const when=at+(lower ? .525 : 1.21)+Math.floor(i/2)*1.34
      const strength=.18*Math.exp(-i*.224)
      bell(where,lower?110.003:164.814,strength,when,lower?7.85:5.7)
      noise(where,lower?145:263,.57,.19*Math.exp(-i*.31),when,.007,.51)
    }
    // A pedal in D opens into the answer of the stained glass. Higher
    // voices rise in turn as the body and two pairs of wings unfold.
    const rise=filter(chorus,'lowpass',431)
    rise.frequency.setValueAtTime(431,at)
    rise.frequency.exponentialRampToValueAtTime(2540,at+4.3)
    rise.frequency.exponentialRampToValueAtTime(4200,at+10.35)
    rise.frequency.exponentialRampToValueAtTime(627,at+15.1)
    for (const [start,steps,power] of [
      [.18,[-12,0,7,12],.052], [3.27,[-9,3,10,15],.048], [6.26,[-5,5,12,17],.051],
      [9.6,[0,7,14,19,24],.057], [12.1,[-12,7,12,19],.047],
    ]) {
      for (const [i,n] of steps.entries()) strand(rise,pitch(n),power/(1+i*.28),at+start+.119*i,1.21,3.64)
    }
    for (const [n,time] of [[7,1.92],[12,2.75],[19,3.44],[22,4.31],[26,4.71],
          [15,5.45],[17,6.15],[24,6.91],[26,7.53],[29,8.51],[31,9.43],[26,10.61],[24,11.87]]) {
      tremolo(rise,pitch(n),at+time,.071)
    }
    for(const [i,n] of [0,3,7,12,14].entries()) {
      const hz=pitch(n+12)
      tone(chorus,'sine',hz,.029,at+8.67+i*.27,.85,1.44,3.92,hz*1.003,3.42)
    }
    voices(chorus,at+.47,.102)
    voices(chorus,at+4.77,.13)
    voices(chorus,at+9.46,.168)
    bell(chorus,293.664,.098,at+10.54,7.15)
    bell(chorus,73.416,.097,at+12.13,6.71)
    bell(chorus,587.33,.052,at+14.86,4.51)
    hush=at+16.67
  }
  function play(name,p,volume,rate,at) {
    if(name==='wings') {
      winds(p,volume,rate,at)
      return true
    }
    if(name==='choir') {
      shrine(at)
      return true
    }
    if(name!=='launch' && name!=='land' && name!=='moth')return false
    const source=spatial(p,volume,5.61)
    if(name==='launch') {
      start(at)
      const leap=noise(source,174,.61,.523,at,.08,.83)
      leap.frequency.exponentialRampToValueAtTime(967,at+.71)
      tone(source,brass,62,.082,at,.04,.029,.75,48,7.1)
      bell(score,220,.073,at+.34,3.72)
      voices(score,at+.85,.107)
    } else if(name==='land') {
      release(score,at,.59)
      score=null
      noise(source,263,.65,.48,at,.019,.46)
      tone(source,brass,76,.083,at,.007,.032,.53,41)
      bell(source,440,.047,at+.28,2.72)
      bell(source,659.25,.037,at+.59,2.76)
    } else {
      const ruffle=noise(source,722,.7,.29,at,.18,.65)
      ruffle.frequency.exponentialRampToValueAtTime(143,at+.56)
      tone(source,pipe,326,.047,at,.11,.12,.81,210,16)
      tone(source,'sine',731,.024,at+.23,.17,.053,.87,659,11)
    }
    return true
  }
  function update(f,now) {
    flight=f
    if(!f && !wasFlying)return false
    const active=!!f?.active
    const nearby=active || f?.state==='shrine'
    if (nearby && !shot) {
      shot=true
    } else if (!nearby && shot) {
      release(chorus,now,.32)
      chorus=null
      hush=-1
      shot=false
    }
    const sailing=active && f.state!=='board' && f.state!=='land'
    if(sailing && !score)start(now)
    if(active && !wasFlying) {
      release(chorus,now,.29)
      chorus=null
      hush=-1
    }
    if(!active && wasFlying) {
      release(score,now,.32)
      score=null
    }
    wasFlying=active
    if (active && score && now+.089>=next) sustain(Math.max(now+.018,next))
    if(sailing && f.guided && !f.homeward && score) {
      if(!summit && f.progress>.661 && f.progress<.802) {
        summit=1
        // The red sky opens above the valley. A thin upper voice
        // doubles the call heard at the floating chapel.
        voices(score,now+.16,.114)
        bell(score,329.628,.057,now+.44,5.47)
        bell(score,220,.061,now+1.68,6.31)
        for(const [n,k] of [[24,.811],[26,1.04],[29,1.28],[31,1.74],[26,2.28],[24,2.71]]) {
          tremolo(score,pitch(n),now+k,.042)
        }
      }
      if(!beckon && f.progress>.89) {
        beckon=1
        const bronze=spatial({x:42.6,y:89,z:-261.3},.81,31)
        bell(bronze,110.003,.121,now+.059,7.47)
        bell(bronze,164.814,.079,now+1.071,5.84)
      }
    }
    return nearby || now<hush
  }
  return {play,update}
}
