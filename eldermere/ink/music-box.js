// The music of the brass instrument. Times on the first barrel follow
// the crank, four lowering bands, then the gold thread on the table.
const tones = [
  // beat, blade, accent
  [0,12,1.18],[2,7,.78],[3,10,.86],[4,14,.71],[6,15,.98],[7,14,.65],
  [8,12,.81],[10,7,.71],[12,5,1],[13,7,.72],[14,10,.83],[16,12,1.16],
  [17,19,.83],[18,17,.92],[20,14,.82],[21,10,.64],[22,7,.52],[23,5,.6],
  [24,3,1],[26,7,.74],[27,12,.86],[28,17,.88],[30,15,1],[31,14,.68],
  [32,12,1.22],[34,7,.66],[35,5,.62],[36,7,.84],[38,3,.84],[40,0,1],
  [42,5,.66],[43,7,.87],[44,10,.83],[46,14,.72],[47,10,.51],
]
const rootHz=293.664768
const hz=n=>rootHz*2**(n/12)
const coffer={x:-25,y:2.96,z:-143}

export function musicBox({ctx,spatial,instrument,tone,noise,pipe,bow,gut}) {
  let bus, gears, wheel, prior=-1, next=-1, turn=0, wasOpen=false, atOpen=-1
  const pan=(parent,value)=>{
    if(!ctx.createStereoPanner)return parent
    const ear=ctx.createStereoPanner()
    ear.pan.value=value
    ear.connect(parent)
    return ear
  }
  function blade(out,n,at,strength) {
    // One spring-steel tongue with an inharmonic high mode. The tine
    // brushes a pin a few milliseconds before the low mode rings.
    const f=hz(n)
    noise(out,2688+f*.71,2.13,.075*strength,at,.001,.038)
    tone(out,'sine',f*1.003,.078*strength,at+.004,.002,.018,2.35,f)
    tone(out,'sine',f*2.014,.017*strength,at+.005,.002,.003,.91,f*1.997)
    tone(out,'sine',f*4.416,.019*strength,at+.002,.001,.003,.25,f*4.163)
    tone(out,gut,f*.5,.034*strength,at+.007,.002,.001,.44)
  }
  function pin(out,at,h,vol) {
    noise(out,h*4.07,3.74,.24*vol,at,.001,.041)
    tone(out,'sine',h*1.734,.032*vol,at+.003,.001,.002,.073)
    tone(out,gut,h*.399,.044*vol,at+.001,.002,.002,.088,h*.276)
  }
  function open(volume,at,age=0) {
    bus?.gain.setTargetAtTime(0,ctx.currentTime,.071)
    gears?.gain.setTargetAtTime(0,ctx.currentTime,.071)
    atOpen=at
    bus=instrument(coffer,volume,7.6)
    wheel=[pan(bus,-.506),bus,pan(bus,.488)]
    next=0
    turn=Math.max(0,Math.floor((age-4.8)/16.8))
    wasOpen=true
    if(age>.25)return
    // Keep the crank and the latch audible with the music turned down.
    gears=spatial(coffer,volume,7.6)
    const winding=pan(gears,-.334)
    for(let i=0;i<18;i++) {
      // A little easing toward the end of each stroke, as on the lever.
      const u=i/17
      const pulse=at+.322+1.99*(.65*u+.35*Math.acos(1-2*u)/Math.PI)
      pin(winding,pulse,571+i%3*59,(i%4===0?.91:.52)*(1-u*.23))
    }
    const train=noise(winding,239,2.2,.392,at+.31,.54,3.43)
    train.frequency.setValueAtTime(177,at+.31)
    train.frequency.exponentialRampToValueAtTime(421,at+1.384)
    train.frequency.exponentialRampToValueAtTime(92,at+3.571)
    tone(bus,bow,73.43,.064,at+.61,.81,.764,3.51,110,2)
    blade(wheel[0],24,at+.487,.65)
    blade(wheel[0],19,at+.661,.44)
    tone(wheel[0],'sine',879.98,.036,at+.491,.002,.018,3.33)
    for (const [i,offset] of [0,.21,.38,.62].entries()) {
      const out=pan(gears,[-.506,.488,0][i%3])
      const fall=at+3.391+offset
      noise(out,654+109*i,2,.116,at+.68+offset,.32,2.46)
      pin(out,fall,376,.98)
      tone(out,'sine',103-i*8,.107,fall,.003,.009,.18,63)
      blade(wheel[(i*2)%3],[0,7,12,19][i],fall+.016,.63)
    }
    for(const [n,delay] of [[-19,1.61],[-12,2.2],[-5,2.83],[2,3.782],[7,4.179]]) {
      tone(bus,pipe,hz(n),.042,at+delay,.863,.194,4.33,hz(n)*.998,4)
    }
  }
  function close(at,within) {
    if(!bus)return
    bus.gain.setTargetAtTime(0,at,.161)
    gears?.gain.setTargetAtTime(0,at,.161)
    if(within) {
      const latch=spatial(coffer,.91,5.4)
      const comb=instrument(coffer,.91,5.4)
      const release=noise(latch,412,1.81,.287,at,.079,.78)
      release.frequency.exponentialRampToValueAtTime(127,at+.59)
      for(let i=0;i<4;i++)pin(latch,at+.185*i,670-i*87,.62)
      blade(comb,12,at,.47)
      blade(comb,7,at+.159,.47)
      blade(comb,0,at+.331,.69)
      tone(latch,'sine',125,.113,at+.77,.002,.007,.41,61)
      noise(latch,176,1.72,.24,at+.76,.011,.51)
    }
    bus=gears=wheel=null
    wasOpen=false
  }
  function update(m,now) {
    const t=m?.age??-1
    if(t<0 || !m?.open) {
      if(wasOpen && now-atOpen>.071)close(now,t>=0)
      prior=-1
      return false
    }
    if(!bus || (prior>0 && t<prior-.02 && now-atOpen>.22))open(.923,now+.012-t,t)
    prior=t
    // Follow the game clock when frames are late. A short look-ahead
    // also gives the comb even timing at low refresh rates.
    let beat,offset
    do {
      const [on,n,accent]=tones[next]
      beat=on+turn*56
      offset=4.8+beat*.3-t
      if(offset>.067)break
      if(offset>-.107) {
        const at=now+Math.max(.005,offset)
        const o=turn%3, i=(next+o)%3
        const energy=turn===0?1:.73
        const step=n+(o===1 && n>10?-12:0)
        blade(wheel[i],step,at,accent*energy)
        if(!(on%8)) {
          const root=[-12,-17,-17,-21,-17,-12][on/8]
          tone(bus,gut,hz(root),.096*energy,at,.004,.064,2.74)
          tone(bus,bow,hz(root-12),.042*energy,at,.421,.638,1.91,hz(root-12)*1.004,4)
          tone(wheel[2-i],pipe,hz(root+12),.028*energy,at+.113,.48,.39,1.96)
        }
      }
      if(++next===tones.length){next=0;turn++}
    }while(true)
    return true
  }
  return {open,update}
}
