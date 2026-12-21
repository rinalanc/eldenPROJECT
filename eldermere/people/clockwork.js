import { Etch, TAU, circle, joint, range } from './etch.js'
import { radial } from './glass.js'
const {sin,cos,atan2}=Math
const brass=0xb77b38,leaf=0xffcb69,tarnish=0x5e391f,coal=0x2c1a1b,pearl=0xffedac
const shade=0x2e503d,robe=0x608551,rust=0xb44729

// The sun in the magus's hand and the moth above the little city share
// exactly the same costa, veins and scalloped edge as the living Glasswing.
const patterns=new WeakMap()
function carve(root,material) {
  const body=new Etch(),wings=new Etch()
  body.oval(0x693e27,0,0,.811,.396,.404,1.96,7,6,.137)
  body.oval(brass,0,.12,-.216,.642,.653,1.036,8,6)
  body.oval(leaf,0,.266,-1.032,.497,.446,.541,8,6)
  for(const s of [-1,1]) {
    body.oval(coal,s*.361,.382,-1.279,.267,.264,.247,8,5)
    body.oval(pearl,s*.415,.61,-1.351,.071,.064,.079,5,3)
    body.line(coal,[[s*.476,.443,-.814],[s*.421,.606,-.548],[s*.38,.644,-.123],
      [s*.31,.541,.369],[s*.119,.44,.621,.11]],.046,4,7)
    body.line(tarnish,[[s*.311,.483,-1.345],[s*.521,.621,-1.718],[s*1.31,.654,-2.3,.067]],.071,4,5)
    body.line(leaf,[[.156*s,.48,-1.41,.281],[.513*s,.491,-1.94,1.03],[1.226*s,.59,-2.29,.17]],.086,4,6)
  }
  body.oval(tarnish,0,.738,-.209,.216,.061,.406,7,4)
  body.oval(0x5a9d77,0,.773,-.232,.148,.084,.273,6,5)
  body.oval(pearl,-.014,.849,-.29,.047,.033,.097,5,3)
  for(let j=0;j<4;j++) {
    const z=1.103+.331*j
    body.oval(j%2?leaf:brass,0,-(j+1)*.047,z,.444-.059*j,.446-.059*j,.141,6,4)
  }
  const shell=body.mount(root,material,'Golden thorax',false)
  const marks=[]
  for(const hind of [false,true]) {
    const edge=(u,v,lift=0)=>{
      const [x,y,z]=radial(hind,u,v)
      return [x+.276,y+(hind?.036:.223)+lift,z+(hind?.193:-.384)]
    }
    const colors=hind?[brass,0xba4222,0xf3842d,0xd43a20,0x68905c,leaf]:[0x589671,0xd14724,0xffb34e,0xd23123,0xe48924,0x6f9b68]
    for(let i=0;i<7;i++) {
      for(let j=0;j<6;j++) {
        const color=(i+j)%7===0?0xffde77:colors[j]
        wings.surface(color,1,2,(u,v)=>edge((u+j)/6,(i+v)/7),false,false,true)
      }
    }
    for(let i=0;i<=7;i++) {
      const points=Array.from({length:7},(_,j)=>edge(j/6,i/7))
      wings.line(i===0||i===7?brass:coal,points,i===0?.102:.047,4,8)
    }
    for(let j=1;j<=6;j++) {
      const points=Array.from({length:15},(_,i)=>edge(j/6,i/14))
      wings.line(j===6?leaf:coal,points,j===6?.076:.042,4,14)
    }
    const [x,y,z]=edge(.264,.437)
    marks.push([x,y+.162,z])
    const r=hind?.446:.685
    for(const [i,color] of [coal,leaf,0xa2271a,0xffca5b].entries())
      wings.oval(color,x,y+.063*i,z,r*(1-.236*i),.124,r*(.949-.236*i),9,4)
    if(hind) {
      const [x,y,z]=edge(1,.57)
      wings.line(leaf,[[x,y,z,1.25],[x+.045,y-.157,z+.44,.5],[x-.338,y-.19,z+1.08,.542],
        [x-.464,y-.251,z+1.716,.794],[x-.343,y-.17,z+2.174,.011]],.149,4,8)
    }
  }
  const wing=wings.mount(root,material,'Enamel and brass',false)
  return {shell,wing,marks}
}

export function enamel(root,material,roundels=[],palette) {
  // The palm-sized enamel is made when the court is populated. Its cast
  // doubles as a mould for the moving figure, so unveiling it costs a copy.
  const original=palette&&patterns.get(palette)
  const duplicate=mesh=>{
    const o=mesh.clone(false)
    o.geometry=mesh.geometry.clone()
    o.material=material
    root.add(o)
    return o
  }
  const cast=original?{shell:duplicate(original.shell),wing:duplicate(original.wing),marks:original.marks}:carve(root,material)
  if(palette&&!original)patterns.set(palette,cast)
  const {wing:l,marks}=cast
  const r=l.clone()
  r.scale.x=-1
  root.add(r)
  for(const [x,y,z] of marks)for(const o of [r,l])roundels.push(joint(o,'Small roundel',x,y,z))
  return (t,spread=1)=>{
    const phase=t*TAU*1.203
    const beat=(.193+.564*sin(phase)+.076*cos(phase*2))*spread+1.46*(1-spread)
    l.rotation.z=beat
    r.rotation.z=-beat
    l.rotation.y=.081*cos(phase-.41)
    r.rotation.y=-l.rotation.y
  }
}

function habit(b,x,y,z,fabric) {
  b.loft(fabric,[[y,.382,.436,z+.086,x,.782],[y+.45,.27,.326,z+.053,x],
    [y+.891,.283,.224,z,x],[y+1.044,.136,.144,z,x]],9,6)
  b.oval(tarnish,x,y+1.027,z-.044,.161,.212,.168,7,4)
  b.oval(0x926039,x,y+.684,z+.251,.214,.286,.192,7,4)
  b.oval(brass,x,y+.849,z+.292,.234,.074,.176,7,4)
  b.loft(fabric,[[y+1.167,.427,.416,z,x],[y+1.261,.292,.276,z,x],
    [y+1.52,.121,.123,z+.041,x+.09],[y+1.861,.007,.011,z+.133,x+.273]],10,5)
  b.oval(leaf,x,y+1.292,z,.251,.043,.26,7,4)
  b.line(tarnish,[[x-.226,y+.387,z+.24],[x-.411,y+1.273,z+.232]],.04,4,2)
  b.oval(leaf,x-.41,y+1.22,z+.232,.084,.108,.079,5,4)
}

function ferry(parent,material) {
  const rowan=joint(parent,'Over the spider bridge')
  const b=new Etch(),feet=[]
  b.oval(0x935031,0,1.166,.046,.34,.43,.833,9,5)
  b.oval(0x7a3e1f,0,1.452,-.741,.258,.596,.32,7,4,-.389)
  b.oval(0x955636,0,1.753,-1.114,.19,.209,.421,7,5,-.513)
  b.oval(pearl,0,1.894,-1.203,.078,.139,.202,6,4,-.613)
  b.line(coal,[[0,1.48,-.442],[0,1.891,-.734],[0,1.941,-.981]],.126,5,5)
  b.line(coal,[[0,1.42,.764],[.044,1.011,1.052],[-.092,.468,1.31,.263]],.141,5,5)
  b.oval(rust,0,1.31,.167,.398,.291,.451,8,5)
  habit(b,0,1.251,.036,robe)
  for(const side of [-1,1]) {
    b.line(robe,[[side*.107,1.692,.01],[side*.422,1.336,-.243],[side*.394,1.029,-.011]],.117,5,4)
    b.oval(coal,side*.421,.989,-.087,.097,.118,.166,6,4)
    b.line(tarnish,[[side*.211,2.103,-.017],[side*.289,1.861,-.491],[side*.196,1.897,-1.11]],.047,4,4)
    b.oval(tarnish,side*.111,2.012,-.919,.056,.166,.074,5,4)
    for(const fore of [false,true]) {
      const foot=joint(rowan,'Trot',side*.197,1.061,fore?-.463:.541)
      const s=fore?1:-1
      const leg=new Etch()
      leg.line(0x79412b,[[0,.164,0,1.5],[0,-.369,-s*.098,.797],[0,-.945,.01,.537]],.113,5,5)
      leg.oval(coal,0,-.987,-.033,.092,.081,.113,6,4)
      leg.mount(foot,material,'Hoof',false)
      feet.push({foot,s:s*side})
    }
  }
  b.mount(rowan,material,'The wayfarer and Rowan',false)
  return (t,height,rise)=>{
    // Cross the central arch on each pass of the moth. Slow at the
    // narrow turn and pitch the saddle to match the crown of the bridge.
    const a=(t-4.66)*TAU/17.54+Math.PI,phi=a+.136*sin(2*a)
    const x=.979*cos(phi),z=-86+18.846*sin(phi)
    const pace=.24+.76*Math.abs(cos(phi)),step=sin(8.27*t)
    const slope=atan2(height(x,z-1.44)-height(x,z+1.44),2.88)
    rowan.rotation.set(-cos(phi)*slope,atan2(.979*sin(phi),-18.846*cos(phi)),0,'YXZ')
    rowan.position.set(x,height(x,z)+.286+.17*pace*Math.abs(step),z)
    rowan.scale.setScalar(3.018*rise)
    for(const {foot,s} of feet)foot.rotation.x=s*.452*pace*step
  }
}

function pilgrims(parent,material) {
  const people=[]
  for(let i=0;i<3;i++) {
    const body=joint(parent,'A little lantern bearer')
    const b=new Etch()
    habit(b,0,.218,0,[0xc68546,shade,0xb2472d][i])
    for(const side of [-1,1])b.oval(coal,side*.132,.129,side*.086,.093,.166,.137,5,3)
    b.line(tarnish,[[.216,.913,0],[.475,.782,-.264]],.1,5,2)
    b.oval(leaf,.475,.568,-.264,.146,.221,.144,6,4)
    b.oval(0xffda68,.475,.562,-.325,.121,.175,.172,6,4)
    b.mount(body,material,'Red and green cloaks',false)
    people.push(body)
  }
  return (t,height,rise)=>{
    people.forEach((o,i)=>{
      const a=i*2.06+t*.143+.16*sin(t*.29+i),p=t*6.318+i*1.914
      const x=5.08*cos(a),z=-217.67+8.57*sin(a)
      o.position.set(x,height(x,z)+.14*Math.abs(sin(p)),z)
      o.rotation.set(-.05,atan2(5.08*sin(a),-8.57*cos(a)),.13*sin(p),'YXZ')
      o.scale.setScalar((2.81+.079*i)*rise)
    })
  }
}

function whiteHart(parent,material) {
  const root=joint(parent,'At the reed pool'),head=joint(root,'The chapel in the antlers',-.59,3.218,0)
  const ivory=0xf1db9c,b=new Etch(),h=new Etch()
  b.oval(ivory,1.48,2.691,0,2.133,.748,.654,8,5)
  b.oval(ivory,-.077,2.814,0,.686,.751,.601,8,5)
  h.oval(ivory,.133,-.147,0,.571,.644,.579,8,5)
  for(const s of [-1,1]) {
    b.line(ivory,[[.026,2.663,s*.314,1.511],[-.161,1.394,s*.418,.831],[s*.26,.089,s*.539,.69]],.18,5,5)
    b.line(ivory,[[2.92,2.649,s*.317,2.263],[3.381,1.28,s*.458,.941],[3.079+s*.22,.064,s*.618,.622]],.188,5,5)
  }
  h.line(ivory,[[.671,-.421,0,1.39],[-.342,.176,0,1.173],[-1.449,.586,0,.766],
    [-2.63,.691,0,.893],[-3.482,.193,0,.513]],.519,7,8)
  h.oval(tarnish,-3.461,.211,0,.182,.198,.284,6,4)
  for(const s of [-1,1]) {
    h.oval(coal,-2.723,.762,.343*s,.084,.114,.112,5,4)
    h.line(leaf,[[-2.381,1.03,s*.201],[-2.13,1.56,s*.831],[-1.427,2.769,s*1.942],
      [-.841,3.476,s*2.176,.029]],.108,4,6)
    for(let i=0;i<3;i++)h.line(leaf,[[-2.126+i*.327,1.57+i*.542,s*(.806+i*.51)],
      [-2.274+i*.211,2.283+i*.57,s*(1.336+i*.399),.053]],.103,4,2)
  }
  h.oval(brass,-2.51,1.323,0,.264,.359,.229,6,4)
  const base=joint(head,'The upright reliquary',-2.51,1.61,0)
  const tower=new Etch()
  tower.oval(brass,0,0,0,.711,.17,.692,8,4)
  for(let i=-1;i<=1;i++) {
    const y=i===0?1.756:.992
    tower.loft(ivory,[[.037,.291,.264,i*.452],[y,.259,.254,i*.452]],5,1)
    tower.loft(brass,[[y,.343,.339,i*.452],[y+(i===0?1.189:.853),.004,.004,i*.452]],5,1)
    tower.oval(rust,-.232,y-.325,i*.452,.048,.223,.081,6,4)
  }
  tower.mount(base,material,'Ivory reliquary',false)
  h.mount(head,material,'The six bells',false)
  b.mount(root,material,'Carved white hart',false)
  return (t,height,rise)=>{
    root.position.set(34.292,height(34.292,-139),-139)
    root.scale.setScalar(1.48*rise)
    head.rotation.z=.436+.567*sin(t*.924+.43)
    base.rotation.z=-.793*head.rotation.z
  }
}

export function* clockwork(parent,materials,height,moth,roundels) {
  const beat=enamel(moth,materials.bell,roundels,materials)
  const folk=[]
  for(const carve of [ferry,pilgrims,whiteHart]) {
    yield
    folk.push(carve(parent,materials.bell))
  }
  return (t,release)=>{
    const rise=range(t,4.29,4.64)*(1-range(release,.035,.67))
    for(const animate of folk)animate(t,height,rise)
    // An oblique orbit leaves the spire and crosses the open sky at the
    // moment the bezel slips into place. Bank broadside to the viewer.
    const a=(t-4.66)*TAU/8.77,c=cos(a),s=sin(a)
    const dx=22*s+46*c,dz=-38*s-19*c-12.4*s*(1-c),dy=-15*s+18*c+22*cos(2*a)
    moth.position.set(-1-22*c+46*s,98+15*c+18*s+11*sin(2*a),-242+38*c-19*s-6.2*(1-c)**2)
    moth.rotation.set(atan2(dy,Math.hypot(dx,dz)),atan2(-dx,-dz),-.854-.504*c,'YXZ')
    moth.scale.setScalar(rise*4.101)
    beat((t-4.66)*(10/8.77/1.203)-.059)
  }
}
