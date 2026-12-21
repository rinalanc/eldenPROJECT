// A quiet room scored in the same mode as the valley. All the samples in
// here are generated at run time, including the cloth and the paper fibres.
import {clamp,dice} from './etch.js'

// Two soundscapes share one listener and one output limiter. The
// loudness change follows the bend in the passage in either direction.
export function mixedScore(ctx,master,random,makeOutside,channel) {
  const near=ctx.createGain(), far=ctx.createGain()
  near.connect(master);far.connect(master)
  near.gain.value=0
  const outside=makeOutside(ctx,far,random,channel)
  let room
  const open=()=>room||(room=makeLibraryAudio(ctx,near,channel))
  let active=false,previous=-1
  return {
    play(name,p,volume,rate){
      if(name.startsWith('library'))return open().play(name,p,volume,rate)
      if(!active)outside.play(name,p,volume,rate)
    },
    update(dt,t,p,state,flight){
      const depth=clamp(state.libraryDepth||0)
      if(depth!==previous){
        const at=ctx.currentTime
        const smoothing=previous<0?.017:.148
        near.gain.setTargetAtTime(Math.sqrt(depth),at,smoothing)
        far.gain.setTargetAtTime(Math.sqrt(1-depth),at,smoothing)
        previous=depth
      }
      active=depth>.83
      if(depth<.999)outside.update(dt,t,p,state,flight)
      if(room||depth>0)open().update(dt,t,p,state,flight)
    }
  }
}

const {sin,pow,max}=Math
const pitches=[146.8324,164.8138,174.6141,195.9977,220,261.6256,293.6648,349.2282,391.9954,440,523.2511,587.3295]
const D=pitches[0],A=pitches[4],F=pitches[2],C=pitches[5],G=pitches[3]
export function makeLibraryAudio(ctx,output,channel) {
  // Independent seed so a visit never changes choices in the outside score.
  const random=dice(7165243)
  const safety=.00001
  function gain(into,weight){
    const o=ctx.createGain()
    o.gain.value=weight
    o.connect(into)
    return o
  }
  function filter(into,type,freq,q=.778){
    const o=ctx.createBiquadFilter()
    o.frequency.value=freq
    o.Q.value=q
    o.type=type
    o.connect(into)
    return o
  }
  function spatial(into,pos,volume,reach){
    const stage=ctx.createPanner()
    stage.panningModel='equalpower'
    stage.distanceModel='inverse'
    stage.refDistance=reach
    stage.rolloffFactor=.913
    stage.positionX.value=pos.x
    stage.positionY.value=pos.y
    stage.positionZ.value=pos.z
    stage.connect(into)
    return gain(stage,volume)
  }
  function spectrum(weights){
    return ctx.createPeriodicWave(new Float32Array(weights.length+1),new Float32Array([0,...weights]))
  }
  const viol=spectrum([1,.207,.291,.137,.109,.041,.041,.017,.033,.023,.022,.007,.012,.018])
  const flute=spectrum([1,.047,.227,.044,.029,.033,.014,.005,.012])
  const lute=spectrum([.88,.581,.261,.156,.109,.077,.017,.031,.024])
  const reed=ctx.createBuffer(1,44100,22050)
  const paper=ctx.createBuffer(1,44100,22050)
  const velvet=reed.getChannelData(0),sheet=paper.getChannelData(0)
  let pressure=0
  for(let k=0;k<velvet.length;k++){
    const w=2*random()-1
    pressure=.32*pressure+w*.68
    velvet[k]=pressure
    sheet[k]=w*(.329+.674*pow(.5+.5*sin(k*.036+sin(k*.14)*1.86),2))*(random()<.006?1:.537)
  }
  // Direct sound plus the much later, darker return from the galleries.
  // Separate left/right reflections leave a still point at center for the bell.
  function gallery(key,ir){
    const sound=filter(channel(output,key),'highpass',39,.716)
    const reflected=gain(sound,.364),inside=gain(sound,.832)
    const hall=ctx.createConvolver()
    hall.buffer=ir
    hall.connect(filter(reflected,'lowpass',3220))
    inside.connect(hall)
    return inside
  }
  let effects,score,bus,notes,bed
  function prepare(){
    if(!effects){
      const rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.round(3.763*rate),rate)
      // Interpolate the long decay every 32 samples. The timing of early
      // echoes and the noise of the two channels remain independent.
      const fade=new Float32Array((ir.length>>5)+2)
      for(let i=0;i<fade.length;i++)fade[i]=pow(max(0,1-i*32/ir.length),5.327)
      for(let ch=0;ch<2;ch++){
        const y=ir.getChannelData(ch)
        let low=0
        for(let i=Math.ceil(rate*.028);i<y.length;i++){
          const t=i/rate,w=2*random()-1
          low+=.213*(w-low)
          const echo=.023*clamp((t-.028)*14)
          const j=i>>5,tail=fade[j]+(fade[j+1]-fade[j])*(i&31)/32
          y[i]=echo*(low+.156*w)*tail
        }
        for(const [sec,level] of [[.021,.234],[.047,.199],[.074,.214],[.116,.182],[.217,.107],[.421,.061]]){
          const at=Math.round(rate*(sec+ch*.0093+random()*.002))
          for(let j=0;j<14;j++)y[at+j]+=level*(.984-j*.061)*(random()-.39)
        }
      }
      effects=gallery('effects',ir)
      score=gallery('music',ir)
    }
    if(!bus){
      bus=gain(effects,1)
      notes=gain(score,1)
      bed=gain(notes,.71)
    }
  }
  function envelope(into,at,peak,rise,hold,release){
    const amp=gain(into,0),a=amp.gain
    a.setValueAtTime(0,at)
    a.linearRampToValueAtTime(max(safety,peak),at+rise)
    a.setValueAtTime(max(safety,peak*.942),at+rise+hold)
    a.exponentialRampToValueAtTime(safety,at+rise+hold+release)
    return amp
  }
  function note(into,wave,hz,at,peak,rise=.02,hold=.04,release=1,glide=1){
    const source=ctx.createOscillator()
    if(typeof wave==='string')source.type=wave
    else source.setPeriodicWave(wave)
    source.frequency.setValueAtTime(hz,at)
    if(glide!==1)source.frequency.exponentialRampToValueAtTime(hz*glide,at+rise+hold+.43*release)
    source.connect(envelope(into,at,peak,rise,hold,release))
    source.start(at)
    source.stop(at+rise+hold+release+.012)
  }
  function breath(into,at,frequency,q,peak,up,down,rate=1,page=false){
    const source=ctx.createBufferSource()
    source.buffer=page?paper:reed
    source.playbackRate.value=rate
    source.loop=true
    const f=filter(envelope(into,at,peak,up,.008,down),'bandpass',frequency,q)
    f.frequency.exponentialRampToValueAtTime(frequency*.667,at+up+down)
    source.connect(f)
    source.start(at,random()*.788)
    source.stop(at+up+down+.02)
  }
  function bronze(into,hz,at,level,life){
    const partials=[[1,1,1],[1.0028,.44,1.13],[1.5113,.143,.713],[2.076,.33,.417],
      [2.712,.114,.39],[3.016,.116,.273],[4.144,.077,.214],[5.73,.053,.071]]
    for(const [k,v,d] of partials){
      note(into,'sine',hz*k,at,v*level,.004,.002,d*life,k>2?.993:.998)
    }
  }
  function string(into,hz,at,w,d){
    note(into,viol,hz,at,w,d*.247,.134*d,d*.87,1.001)
    note(into,viol,hz*.9973,at+.08,w*.576,d*.281,.221*d,d*.886,1.0036)
  }
  function pipe(into,hz,at,w,d){
    note(into,flute,hz*.993,at,w,d*.291,.246*d,d*.757,1.0083)
    note(into,'sine',hz*1.999,at+.067,w*.109,d*.193,.216*d,d*.741,1.0037)
    breath(into,at,hz*3.146,1.041,w*.34,.116,.418)
  }
  function pluck(into,hz,at,w,d){
    note(into,lute,hz,at,w,.013,.028,d,.9972)
    note(into,'sine',hz*2.009,at+.016,w*.347,.004,.006,d*.416)
  }
  function ruffle(into,at,g,rate){
    breath(into,at,1850*rate,.772,.167*g,.066,.294,rate,true)
    breath(into,at+.077,691*rate,.833,.284*g,.079,.233,rate)
    for(let j=0;j<6;j++){
      const u=random()
      breath(into,at+.212*u,(3300+1751*random())*rate,1.675,g*.113,.003,.027+.024*u,rate,true)
    }
  }
  let roomAge=0,pulse=0,motif=0,previous=-1,nextStep=0,quietUntil=0
  function play(name,pos,volume=1,rate=1){
    prepare()
    const at=ctx.currentTime+.008
    const source=name==='libraryBloom'?notes:bus
    const local=pos?spatial(source,pos,volume,name==='libraryWing'?5.64:3.557):gain(source,volume)
    if(name==='libraryBell'){
      breath(local,at,1106,1.034,.144,.002,.041)
      note(local,'sine',246,at,.102,.002,.007,.112,.78)
      bronze(local,880,at+.012,.146,4.59)
      bronze(local,1760,at+.049,.026,.616)
      // The Keeper draws breath before moving her head.
      breath(local,at+.328,1167,1.721,.07,.119,.444,.89)
      breath(local,at+.347,463,1.591,.135,.137,.519,.94)
      quietUntil=max(quietUntil,at+3.8)
    }else if(name==='librarySole'||name==='libraryStep'){
      const paper=name==='libraryStep'
      const at2=at+.017
      note(local,'sine',(paper?137:114)*rate,at,paper?.126:.168,.004,.002,.138,.461)
      breath(local,at,(paper?851:475)*rate,.815,.281,.011,.131,rate)
      breath(local,at2,(paper?2842:1678)*rate,.779,.163,.021,.123,rate,paper)
      if(paper){
        breath(local,at+.081,2120*rate,1.073,.192,.032,.23,rate,true)
        // A sparse reply from the next page, never a note on every step.
        if(at>nextStep){
          const melody=[0,3,4,7,6,5,4,1,3,2,0]
          pluck(local,pitches[melody[motif++%melody.length]]*2,at+.181,.069,2.31)
          nextStep=at+1.376+.262*random()
        }
      }
    }else if(name==='librarySpring'){
      ruffle(local,at,.92,1.016)
      bronze(local,1474,at+.064,.014,.56)
      const dark=filter(bed,'lowpass',1320)
      string(dark,D*.5,at,.077,7.462)
      string(dark,A,at+.681,.037,6.093)
      pipe(dark,F*2,at+.792,.034,1.681)
      pipe(dark,G*2,at+1.963,.032,1.413)
      pipe(dark,A*2,at+2.763,.028,2.96)
      quietUntil=max(quietUntil,at+5.88)
    }else if(name==='libraryWing'){
      // Soft low-frequency displacement, with a much shorter cloth edge.
      const d=.861+random()*.322
      breath(local,at,335*rate,.756,.197*d,.068,.284,.85)
      breath(local,at+.017,891*rate,1.682,.057*d,.067,.246)
      if(random()<.358)breath(local,at+.078,2847*rate,.981,.054,.032,.161)
    }else if(name==='libraryTouch'){
      breath(local,at,846,1.172,.164,.005,.107)
      note(local,'sine',301,at,.076,.003,.001,.172,.763)
      note(local,'sine',263,at+.019,.069,.006,.001,.156,.843)
      ruffle(local,at+.277,.63,.831)
      pluck(bed,A,at+.037,.042,4.916)
      pluck(bed,D*2,at+.171,.048,4.939)
      quietUntil=max(quietUntil,at+3.47)
    }else if(name==='libraryClose'){
      // The leaf lifts from the left, rustles, then settles on the table.
      pluck(local,G,at+.168,.029,3.1)
      pluck(local,D,at+.601,.034,3.12)
      ruffle(local,at+2.376,.519,.968)
      breath(local,at+2.627,1368,.879,.104,.206,.421,.916,true)
      note(local,'sine',158,at+3.232,.056,.021,.009,.201,.514)
      breath(local,at+3.258,642,.768,.161,.017,.204,.86,true)
    }else if(name==='libraryLeap'){
      breath(local,at,607,.818,.161,.089,.273,.91)
      breath(local,at+.227,1461,.918,.143,.084,.196,.87)
    }else if(name==='librarySettle'){
      breath(local,at,877,.985,.103,.012,.179)
      bronze(local,1174.6,at+.015,.032,.819)
    }else if(name==='libraryLeaf'){
      // Keep the first rustle at .454 seconds even though the reader has
      // a moment to withdraw their hand before the page starts moving.
      const at=ctx.currentTime+.008-.368
      ruffle(local,at+.454,.582,.791)
      const silk=filter(local,'highpass',744,.641)
      breath(silk,at+.589,1808,.603,.167,.393,.924,.912,true)
      breath(silk,at+.744,673,.689,.259,.274,.645,.773,true)
      ruffle(local,at+1.731,.822,1.21)
      note(local,'sine',193,at+1.991,.044,.043,.013,.249,.676)
      pluck(bed,D*1.003,at+1.769,.067,4.436)
      quietUntil=max(quietUntil,at+9.464)
    }else if(name==='libraryBloom'){
      const wood=filter(bed,'lowpass',1785)
      const bough=[D,A,D*2,F*2,G*2,C*2,A*2,G*2,D*4]
      const beats=[.021,.389,.688,.934,1.29,1.51,1.84,2.476,3.117]
      for(let i=0;i<bough.length;i++){
        pluck(local,bough[i],at+beats[i],.049-.0023*i,2.981)
        bronze(wood,bough[i]*3,at+beats[i]+.066,.008,1.847)
      }
      string(wood,D*.5,at,.058,5.27)
      string(wood,A,at+.23,.038,4.76)
      pipe(wood,F,at+.336,.029,1.44)
      pipe(wood,G,at+1.39,.033,1.86)
      pipe(wood,D*2,at+2.59,.04,3.54)
    }
  }
  function update(dt,t,p,state) {
    const visit=state?.library
    if(!visit?.active||(state.libraryDepth||0)<.001){
      if(bus&&previous>0){
        bus.gain.setTargetAtTime(safety,ctx.currentTime,.116)
        notes.gain.setTargetAtTime(safety,ctx.currentTime,.116)
        bus=notes=bed=null
      }
      roomAge=pulse=motif=previous=0
      return
    }
    prepare()
    const at=ctx.currentTime+.037
    if(previous<=0){quietUntil=0;nextStep=0}
    previous=1
    if(roomAge<=0){
      const key=[D*.5,A*.5,G*.5,C*.5,F*.5,A*.5][pulse%6]
      const low=filter(bed,'lowpass',777+181*random())
      const air=filter(bed,'lowpass',2201)
      const floor=at<quietUntil?.424:1
      const length=6.7+.943*random()
      string(low,key,at,.049*floor,length)
      string(low,key*1.501,at+.516,.021*floor,length*.979)
      breath(air,at,508,.627,.043,1.38,5.91,.61)
      if(floor===1&&pulse%2===1)pipe(air,key*3,at+1.261,.021,length*.433)
      pulse++
      roomAge=length*.667
    }
    roomAge-=dt
  }
  return {play,update}
}
