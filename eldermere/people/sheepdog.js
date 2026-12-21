import { Etch, circle, joint, vec, shapes, mix, range, clamp } from './etch.js'

const {PI,sin,cos,sqrt,max,atan2,hypot}=Math
const rust=0xad4c21,red=0xc2672f,flame=0xe09047,shade=0x68311d,seal=0x281b1b,coal=0x171218
const white=0xf6deaa,cream=0xe2bd83,linen=0xcaa176,gold=0xf1b349
const wisp=(t,a,b,c,d)=>range(t,a,b)*(1-range(t,c,d))

function face(neck,m) {
  const skull=joint(neck,'Tansy',0,.112,-.096)
  const b=new Etch(),ears=[]
  b.loft(rust,[[-.088,.044,.062,-.024],[-.052,.094,.096,-.025],[-.009,.101,.106,-.018],
    [.047,.091,.104,-.017],[.082,.075,.08],[.097,.046,.051],[.105,.007,.009]],18,13)
  b.oval(shade,0,-.063,-.137,.055,.033,.097,12,7,-.03)
  b.oval(white,0,-.07,-.133,.052,.029,.091,13,7)
  b.oval(seal,0,-.054,-.156,.057,.018,.083,14,6)
  // The blaze continues from the forehead to the bridge of the nose.
  b.loft(cream,[[-.041,.061,.085,-.098],[-.024,.052,.081,-.085],[.029,.031,.055,-.079],
    [.079,.019,.056,-.046],[.102,.012,.041,-.011],[.106,.007,.01]],11,8)
  for(const s of [-1,1]) {
    b.oval(white,s*.024,-.039,-.159,.038,.03,.072,13,7,-.047,.15*s)
    b.oval(red,s*.068,-.025,-.039,.048,.048,.072,10,7,-.24,.16*s)
    b.line(white,[[s*.051,-.056,-.111,.441],[s*.09,-.046,-.056,.95],[s*.106,-.032,-.004,.036]],.029,7,6)
    for(let k=0;k<3;k++) {
      b.line(k===2?cream:red,[[s*.072,-.019,-.049,.45],[s*.098,-.033+k*.016,-.022,.78],
        [s*(.116+k*.005),-.049+k*.022,.021,.037]],.018,6,6)
      b.oval(shade,s*(.041+.005*k),-.039+.004*(k%2),-.214+.0096*k,.0022,.0022,.0022,4,3)
    }
    b.line(cream,[[s*.027,.053,-.113,.16],[s*.054,.058,-.094,.936],[s*.072,.041,-.075,.029]],.011,6,6)
    const ear=joint(skull,'Silk ear',s*.064,.057,.02)
    ears.push(ear)
    const flap=new Etch()
    flap.line(shade,[[0,-.023,0,1],[s*.017,.019,.002,1.1],[s*.028,.092,.018,.61],
      [s*.041,.119,-.007,.38],[s*.046,.123,-.035,.022]],.049,10,10,false,.487)
    flap.line(red,[[s*.005,0,-.018,.866],[s*.013,.022,-.023,.767],
      [s*.024,.079,-.004,.552],[s*.048,.12,-.015,.033]],.041,10,8,false,.294)
    flap.line(seal,[[s*.017,.021,-.034,.71],[s*.024,.041,-.03,.895],[s*.028,.081,-.013,.093]],.024,7,6,false,.354)
    flap.mount(ear,m.horse,'Turned tip')
  }
  b.oval(seal,0,-.021,-.226,.036,.024,.023,12,7,.053)
  b.oval(coal,-.019,-.024,-.24,.009,.007,.007,6,4)
  b.oval(coal,.019,-.024,-.24,.009,.007,.007,6,4)
  b.oval(0x8f7b62,.004,-.005,-.241,.011,.005,.004,6,4)
  const eyes=b.p.length/3
  for(const s of [-1,1]) {
    b.oval(seal,s*.052,.02,-.104,.024,.021,.014,11,7)
    b.oval(0x99511c,s*.052,.019,-.112,.015,.016,.01,10,6)
    b.oval(coal,s*.051,.021,-.117,.011,.013,.009,9,6)
    b.oval(0xffebb2,s*.051-.004,.027,-.125,.0044,.0044,.0044,6,4)
  }
  const blink=shapes(b.mount(skull,m.horse,'A pied muzzle'),(x,y,z,i)=>i<eyes?[0,0,0]:[0,(.019-y)*.96,0])
  return {skull,ears,blink}
}

function legs(body,m) {
  const limbs=[]
  for(const s of [-1,1])for(const fore of [true,false]) {
    const upper=new Etch(),lower=new Etch(),foot=new Etch()
    upper.loft(fore?white:red,[[-.234,.026,.034],[-.211,.042,.047],[-.136,.054,.066],
      [-.058,.065,.089],[.031,.068,.085],[.084,.035,.053],[.093,.007,.006]],11,11)
    if(!fore)upper.oval(rust,s*.052,-.051,.011,.024,.081,.074,9,6,.175)
    lower.loft((u,v)=>fore||v<.431?white:rust,[[-.192,.021,.019],[-.157,.03,.032],[-.122,.032,.031],
      [-.074,.03,.037,.009],[0,.04,.054],[.041,.018,.014]],10,9)
    foot.oval(cream,0,-.01,-.019,.042,.029,.056,10,6)
    for(let k=-1;k<=1;k++) {
      foot.oval(white,k*.021,-.017,-.054+.009*k*k,.021,.02,.029,6,5)
      foot.oval(shade,k*.021,-.029,-.079+.01*k*k,.006,.006,.007,5,3)
    }
    limbs.push({s,fore,upper:upper.mount(body,m.horse,'Shoulder'),
      lower:lower.mount(body,m.horse,'Pied sock'),foot:foot.mount(body,m.horse,'Paw')})
  }
  return limbs
}
const down=vec(0,-1,0),origin=vec(),end=vec(),dir=vec(),pole=vec(),middle=vec(),axis=vec()
function stride(trunk,leg,angle,speed,sit,slope) {
  const {s,fore,upper,lower,foot}=leg
  const phase=angle+(fore===(s===1)?0:PI)
  origin.set(s*.075,fore?.034:-.002,fore?-.186:.182).applyQuaternion(trunk.quaternion).add(trunk.position)
  const swing=cos(phase)*speed,lift=max(0,sin(phase))*speed
  const z=fore?-.235+.124*swing:.193+.124*swing-.133*sit
  end.set(s*(.092+.011*lift),.036+.113*lift-z*slope,z)
  foot.position.copy(end)
  foot.rotation.x=.316*swing*lift+.66*slope
  dir.subVectors(end,origin)
  const d=clamp(dir.length(),.022,.392)
  dir.normalize()
  pole.set(.126*s,-.08,fore?1:-1)
  pole.addScaledVector(dir,-pole.dot(dir)).normalize()
  const span=.5*(d+(.209**2-.186**2)/d)
  middle.copy(origin).addScaledVector(dir,span).addScaledVector(pole,sqrt(max(.001,.209**2-span*span)))
  upper.position.copy(origin)
  upper.quaternion.setFromUnitVectors(down,axis.subVectors(middle,origin).normalize())
  lower.position.copy(middle)
  lower.quaternion.setFromUnitVectors(down,axis.subVectors(end,middle).normalize())
  lower.scale.y=clamp(end.distanceTo(middle)/.186,.89,1.26)
}

export function sheepdog(root,m) {
  const body=joint(root,'The mill dog')
  body.visible=false
  const back=joint(body,'Back')
  const b=new Etch(),neck=joint(back,'Collar',0,.041,-.216)
  const trunk=new Etch()
  trunk.loft((u,v)=>v<.36?rust:v<.76?red:white,
    [[-.32,.021,.042,.04],[-.268,.102,.117,.008],[-.197,.127,.133,.009],[-.082,.123,.114,.033],
      [.013,.12,.129,.018],[.147,.129,.155,-.004],[.228,.117,.137,.016],[.305,.079,.093,.053],
      [.335,.037,.045,.061]],16,20)
  b.add(trunk,(x,y,z)=>[x,z,-y])
  b.oval(cream,0,-.038,-.141,.106,.133,.146,13,8,.13)
  b.oval(rust,0,.114,-.044,.066,.037,.206,11,7,.03)
  b.mount(back,m.horse,'Sable saddle')
  const ruff=new Etch()
  ruff.loft(white,[[-.182,.031,.04,-.061],[-.127,.091,.075,-.06],[-.06,.124,.105,-.034],
    [.007,.123,.109,-.019],[.077,.096,.094,-.057],[.149,.075,.071,-.078]],17,11)
  for(let k=0;k<11;k++) {
    const a=2*PI*k/11,x=.116*sin(a),z=.095*cos(a)
    ruff.line(k%3===2?cream:white,[[x*.76,.073,z-.05,.8],[x,.013,z-.04,1.115],
      [x*1.047,-.072,z-.04,1.012],[x*.867,-.119+.028*sin(k*3.71),z-.061,.039]],.035,6,8)
  }
  ruff.loop(0x295b4b,circle(19,u=>[.115*sin(u),.048,.114*cos(u)-.041]),.018,6,21)
  ruff.oval(gold,0,-.002,-.169,.027,.032,.012,10,6)
  ruff.mount(neck,m.horse,'White ruff')
  const head=face(neck,m),limbs=legs(body,m)
  const tail=joint(back,'Brush',0,.068,.234)
  const brush=new Etch()
  brush.line((u,v)=>v>.661?white:v>.525?rust:red,
    [[0,0,0,.42],[0,.021,.082,.661],[0,.041,.182,1],[0,.108,.299,1.11],
      [0,.21,.377,.767],[0,.295,.371,.472],[0,.333,.328,.057]],.061,11,19,false,1.398)
  for(let k=0;k<5;k++) {
    const x=(k-2)*.016
    brush.line(k<3?cream:white,[[x,.099,.313,.74],[x,.152,.368,.986],[x,.231,.394,.863],
      [x+.006,.297+.035*sin(k*7),.384,.052]],.018,6,9)
  }
  brush.mount(tail,m.horse,'Brush')

  function pose(t,floorAt,player) {
    body.visible=t>=9.47
    if(!body.visible)return
    const u=clamp((t-9.47)/4.812)
    const walk=range(u,0,.139)*(1-range(u,.831,1))
    const ease=.35*u+.65*u*u*(3-2*u)
    const x=mix(-37.26,-45.234,ease)
    const across=range(x,-39.11,-43.157)
    const z=mix(-141,-138.882,across)
    const heading=PI*.5+.692*4*across*(1-across)+.139*range(t,13.731,14.48)
    const angle=57.663*ease
    const dy=floorAt(x-.26,z)-floorAt(x+.26,z)
    const slope=clamp(dy/.52,-.681,.681)
    body.position.set(x,floorAt(x,z),z)
    body.rotation.y=heading
    const expect=wisp(t,13.61,14.36,14.523,15.17)
    const sniff=wisp(t,14.381,15.621,16.329,17.636)
    const settle=range(t,17.16,17.927)
    const flick=wisp(t,15.974,16.243,16.454,16.698)+wisp(t%4.713,1.114,1.314,1.418,1.827)
    const toWater=range(t,14.829,15.704)
    const downstream=range(t,15.603,17.766)
    let face=-.284*expect-.711*sniff+.726*downstream
    let watch=0,attend=0
    if(player&&settle>0) {
      const dx=x-player.x,dz=z-player.z,d=hypot(dx,dz)
      const turn=atan2(dx,dz)-heading,angle=atan2(sin(turn),cos(turn))
      watch=range(d,4.67,1.43)*range(Math.abs(angle),1.812,.866)*settle
      attend=watch*atan2(player.y+1.476-body.position.y-.541,d)
      face=mix(face,angle,watch)
    }
    back.position.set(.012*sin(angle)*walk,
      .376-.129*settle+.029*walk*sin(2*angle-.077)-.041*sniff+.006*sin(3.941*t),.044*settle-.033*sniff)
    back.rotation.set(.587*settle-.311*sniff+.086*sin(angle)*walk+.007*sin(4*t)+slope*.76,
      .093*cos(angle-.312)*walk+.099*face,.046*sin(angle)*walk)
    for(const limb of limbs)stride(back,limb,angle,walk,settle,slope)
    neck.rotation.set(-.434*sniff+.184*expect+.074*sin(4*t)+.03*cos(angle)*walk,
      .481*face,-.069*sin(3.78*t))
    const pant=.041*sin(5.61*t)
    head.skull.rotation.set(.147+.185*expect-.472*sniff-.532*settle+.049*sin(7.13*t)+attend,
      .434*face+.046*sin(2.07*t),.229*expect-.148*toWater+.127*flick+.134*watch)
    for(let j=0;j<2;j++) {
      const ear=head.ears[j]
      ear.rotation.set(-.047-.197*walk*sin(angle+.862*j)-.267*expect+.382*sniff+.313*flick+.153*j,
        (j?1:-1)*(.178+.17*flick-.056*expect), (j?-1:1)*(.196-.1*expect-.136*watch+.112*walk))
    }
    head.blink[0]=wisp(t%3.717,.41,.51,.544,.628)
    tail.rotation.set(.37-.365*settle-.204*expect+.051*sin(7.481*t)+pant,
      (.297+.19*walk+.219*watch+.177*expect-.129*settle)*sin(t*9.042+.61*sin(2.369*t)),
      .17*sin(4.839*t))
  }
  return {body,pose}
}
