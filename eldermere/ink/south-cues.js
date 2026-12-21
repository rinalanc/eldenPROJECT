// The low D and A in the travelling music are common to all six places.
// The responses have their own physical attacks, pitches and timing.
export function southCues({ctx,filter,tone,noise,bell,breath,voices,bow,pipe,gut,brass,world,take,random}) {
  const {sample}=world
  const D=146.8324
  const between=(lo,hi)=>lo+(hi-lo)*random()
  function chime(dst,at,hz,level,tail=2.7) {
    take('glass',dst,at,.49*level,hz/(4*D))
    tone(dst,'sine',hz,.066*level,at,.008,.032,tail)
    tone(dst,'sine',hz*2.736,.018*level,at+.003,.006,.016,tail*.39)
    tone(dst,'sine',hz*1.0041,.037*level,at+.013,.012,.051,tail*.71)
  }
  function chain(dst,at,level,pitch) {
    if (!take('chain',dst,at,level,pitch)) {
      noise(dst,2010,1.71,.16*level,at,.01,.21)
      tone(dst,gut,551*pitch,.041*level,at+.037,.003,.014,.36)
    }
  }
  function stone(dst,at,level,pitch=1) {
    take('lock',dst,at,level,pitch)
    tone(dst,'sine',94*pitch,.142*level,at,.012,.042,.643,41*pitch)
    noise(dst,187,1.03,.32*level,at,.009,.731)
  }
  function water(dst,at,level) {
    sample('drop',dst,at,level,.96+random()*.167)
    tone(dst,'sine',493,.038*level,at,.01,.012,.112,824)
    tone(dst,'sine',227,.041*level,at+.006,.014,.014,.217,414)
  }
  function king([basin,face,lip],t,chord) {
    // The offered drop touches the lip first. The eye answers above it.
    water(lip,t+.31,.664)
    tone(face,pipe,229,.037,t+.79,.27,.23,1.36,146.83,2.6)
    breath(face,t+.72,1.49,.211)
    tone(face,'sine',581,.034,t+1.46,.31,.29,.16,166)
    water(basin,t+2.13,.831)
    sample('lap',basin,t+2.16,.475,.84)
    tone(basin,'sine',109,.073,t+2.134,.014,.062,1.348,54.9)
    sample('lap',lip,t+2.76,.308,.73)
    take('grind',face,t+2.39,.245,.716)
    const answer=filter(chord,'lowpass',1936)
    voices(answer,t+2.52,.199)
    tone(chord,bow,D*.474,.095,t+2.47,.68,.48,3.1,D*.5,4)
    tone(chord,pipe,D*.744,.069,t+2.91,.67,1.01,2.1,110,4.6)
    tone(chord,'sine',220.5,.043,t+3.27,.94,.97,2.43,220)
    water(lip,t+6.36,.37)
  }
  function willow([west,east,crown],t,chord) {
    // Follow the rising points of light from either side to the crown.
    sample('groan',crown,t,.247,.783)
    breath(crown,t,2.13,.486)
    sample('rustle',west,t+.22,.326,1.238)
    for (const [i,delay] of [.55,1.038,1.723,2.436,3.05,3.526,4.247].entries()) {
      const dst=i>4?crown:i%2?east:west
      const hz=[440,587.33,493.88,659.25,880,739.99,880][i]
      chime(dst,t+delay,hz,.65-i*.037,2.71)
      sample('rustle',dst,t+delay+.071,.114,1.53+.054*i)
    }
    breath(crown,t+2,5.75,.512)
    for (const [i,hz] of [D,220,D*2,329.627,440].entries()) {
      tone(chord,i<2?bow:pipe,hz*.984,.054/(1+.25*i),
        t+1.72+i*.56,1.33,1.12,2.88,hz,6.4)
    }
    for (const [i,dt] of [3.89,4.91,5.33,6.16].entries()) {
      tone(chord,'sine',[1174.66,1318.5,1174.66,880][i],.012-i*.0017,t+dt,.134,.17,1.54)
    }
    for (const [i,hz] of [440,329.628,293.665].entries()) {
      tone(chord,pipe,hz*.992,.03-.004*i,t+5.04+.796*i,.83,.52,3.61,hz,4.2)
    }
  }
  function drowned([loft,surface,bank],t) {
    // The same iron crosses centre three times. Each surface disturbance
    // returns from the foundation at the speed of the visible wave fronts.
    const glass=filter(surface,'lowpass',726)
    const x=ctx.listener.positionX?.value??0
    const z=ctx.listener.positionZ?.value??292
    const transit=.185+Math.min(3.8,Math.hypot(x-(surface.positionX?.value??7.24),z-312)/7.14)
    sample('groan',loft,t,.41,.733)
    chain(loft,t+.119,.274,.689)
    for (const [i,delay] of [.55,2.15,3.75].entries()) {
      const at=t+delay,weight=[1,.839,.92][i],hz=109.998
      const metal=filter(loft,'lowpass',3380-i*184)
      take('tongue',metal,at,.356*weight,1+.002*(1-i))
      world.bronze(metal,at,hz,.289*weight)
      bell(metal,hz,.118*weight,at,7.7)
      tone(metal,'sine',hz*2.004,.039*weight,at,.009,.043,5.61)
      tone(metal,'sine',hz*3.992,.036*weight,at+.006,.009,.042,2.16)
      // The tongue and upper lip speak before the low hum of the bell.
      tone(metal,'sine',hz*8.614,.046*weight,at,.006,.011,1.47)
      tone(metal,'sine',hz*14.721,.023*weight,at,.004,.007,.913)
      sample('lap',surface,at+.096,.437,.86+i*.062)
      tone(glass,bow,hz*.498,.033*weight,at+.147,.32,.34,3.45,hz*.5,5)
      tone(glass,'sine',hz*1.493,.035*weight,at+.267,.123,.37,3.94,hz*1.501)
      sample('lap',bank,at+transit,.37*weight,1.22-i*.079)
      if (i<2) sample('groan',loft,at+.791,.184,.69+i*.102)
    }
  }
  function wyrm([jaw,flame,spire],t) {
    // Wake and lower the throat. At the opening of the jaw the leading
    // edge travels from the mouth to the charred ground in a tenth of a second.
    if (!take('throat',jaw,t+.225,.409,.984)) {
      breath(jaw,t+.24,2.71,1.18)
      tone(jaw,brass,53,.084,t+.43,.73,.31,1.81,94,28)
    }
    sample('rustle',spire,t+.48,.403,.567)
    sample('groan',spire,t+.59,.29,.617)
    noise(spire,293,.74,.29,t+.393,.521,1.86)
    tone(jaw,'sine',73,.045,t+1.07,.512,.49,.94,45,16)
    const heat=filter(jaw,'lowpass',3250)
    take('jet',heat,t+2.72,.398,1.039)
    noise(heat,608,.617,.214,t+2.701,.133,2.34)
    tone(heat,'sine',84,.049,t+2.706,.049,.127,1.96,43)
    for (const [i,start] of [2.83,3.26,3.817,4.74,5.89].entries()) {
      sample('ember',flame,t+start,.241-i*.025,between(.87,1.34))
    }
    breath(jaw,t+4.721,2.79,.719)
    sample('groan',spire,t+5.24,.187,.649)
    tone(spire,bow,55.6,.047,t+5.218,.37,.34,2.33,54.66,7.4)
  }
  function whale([head,lamps,hull],t) {
    // A small two-note summons stays on the ground. The song, its answer
    // and the hanging iron move with the rig throughout its 13.6 s circuit.
    const horn=filter(hull,'lowpass',1540)
    tone(horn,pipe,D*2,.039,t,.141,.11,.88,D*2,4)
    tone(horn,brass,289.2,.022,t+.031,.102,.077,.323,D*2)
    tone(horn,pipe,220,.046,t+.344,.23,.21,1.74,219.94,6)
    tone(horn,brass,217.6,.026,t+.364,.167,.28,.955,220.1)
    sample('groan',hull,t+.63,.251,.671)
    if (!take('singer',head,t+1.04,.43,.867)) {
      tone(head,pipe,117,.084,t+1.16,.67,1.31,3.15,179,16)
      tone(head,'sine',466,.048,t+2.07,.61,.81,1.96,267,13)
    }
    tone(head,'sine',73.38,.046,t+1.12,1.22,1.66,3.79,55.26)
    breath(head,t+2.763,4.573,.773)
    for (const [i,dt] of [1.876,3.254,5.178,5.716,7.4,10.11].entries()) {
      chain(lamps,t+dt,[.184,.237,.386,.314,.218,.139][i],between(.615,.94))
    }
    chime(lamps,t+4.27,440,.473)
    chime(lamps,t+6.33,329.628,.494,3.4)
    sample('groan',hull,t+6.76,.33,.694)
    take('answer',head,t+6.79,.324,.841)
    tone(head,'sine',149.1,.048,t+6.939,.89,.74,3.77,109.5,5.8)
    sample('rustle',hull,t+8.91,.33,.689)
    chime(lamps,t+10.92,587.33,.266)
  }
  function moon([orb,left,right],t,chord) {
    chime(orb,t,4*D,.843,3.93)
    for (const [i,dt] of [.45,.81,1.416,1.794].entries()) {
      chain(i%2?right:left,t+dt,.453-.041*i,.608+.112*i)
    }
    take('grind',left,t+.838,.226,.811)
    take('grind',right,t+2.37,.191,.699)
    take('grind',orb,t+2.949,.213,.776)
    for (const [i,dt] of [1.403,2.177,3.24,4.18].entries()) {
      stone(i%2?right:left,t+dt,.162+.021*i,1.42-.117*i)
    }
    // The two halves shift into unison as the fractures close. A common
    // tonic and a fifth remain after the grinding and the chains fall quiet.
    for (const [i,hz] of [D*.5,D,220,D*2,349.228,440].entries()) {
      const v=.048/(1+.128*i)
      const start=t+1.37+.26*i
      tone(chord,i<3?bow:pipe,hz*(i%2?.923:1.093),v,start,5.55+t-start,.31,2.12,hz,3.3)
    }
    stone(orb,t+5.587,.391,.696)
    tone(chord,'sine',D,.064,t+5.631,.26,.47,2.34)
    chime(orb,t+6,4*D,1.03,4.35)
    tone(chord,pipe,220,.042,t+5.828,.416,.635,2.638,220.1,3.4)
    tone(left,'sine',439.64,.031,t+6.028,.073,.43,3.06,440)
    tone(right,'sine',440.66,.031,t+6.028,.073,.43,3.09,440)
  }
  const acts={king,willow,drowned,wyrm,whale,moon}
  function ambient(id,[a,b,c],phase,t,chord) {
    const turn=phase%2
    switch (id) {
      case 'king':
        if (turn) sample('lap',a,t,.216,between(.79,1.07))
        else water(c,t,between(.263,.411))
        return between(3.3,7.4)
      case 'willow':
        sample('rustle',turn?a:b,t,between(.178,.299),between(.68,1.17))
        if (phase%3!==2) chime(turn?b:a,t+.422,[440,587.33,659.25][phase%3],between(.199,.326))
        else sample('groan',c,t+.32,.14,.793)
        return between(3.4,7.7)
      case 'drowned':
        sample('lap',turn?b:c,t,between(.261,.422),between(.715,1.14))
        if (phase%3===2) sample('groan',a,t+.307,.16,.741)
        else sample('drop',b,t+.774,.164,1.17)
        return between(2.43,5.48)
      case 'wyrm':
        sample('ember',b,t,.229,between(.684,1.187))
        if (!turn) breath(a,t+.631,2.7,.554)
        else noise(c,173,.91,.129,t+.41,.784,1.73)
        return between(3.26,6.39)
      case 'whale':
        if (turn) chain(b,t,.179,.741)
        else sample('groan',c,t,.238,.787)
        if (phase%4===2) take('answer',a,t+.894,.247,.73)
        return between(5.3,8.74)
      case 'moon':
        tone(chord,bow,D*.5,.034,t,.92,1.54,3.41,D*.497,3.7)
        if (phase%3===1) chain(turn?b:c,t+.64,.184,.58)
        else tone(turn?c:b,'sine',turn?439.53:293.9,.016,t+.79,.41,1.37,2.41)
        return between(6.28,9.114)
    }
  }
  return {play:(id,voices,t,chord)=>acts[id](voices,t,chord),ambient}
}
