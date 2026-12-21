import * as THREE from 'three'
import { seeded } from './nib.js'

const TAU = 2*Math.PI
const dark='#302315',umber='#603619',gold='#bf832a',light='#ffe497',red='#9f3328',jade='#365d47'
const title='"Cinzel Variable", Georgia, serif'
const script='"IM Fell English", Georgia, serif'

// Each page may be lifted out of order. Its verse is a complete little
// observation, and the initial and leaves are drawn at their actual scale.
const verses=[
  ['Under the red caps','I found a golden thread.','It ran beneath the roots','and over every stone.','In all the length of it','I found a single knot,','tied by my own hand.'],
  ['When the old man','took off his pointed hat,','the swallows circled in.','All night they slept inside','the little cone of green.','At dawn he put it on','and vanished in the rain.'],
  ['Every thread I spin','is fastened to the arch.','One tremor in the silk','and I shall know your step.','I knew it when you came','beneath the boughs in spring.','I know it now in snow.'],
  ['Deep in the water','the hand that held the key','had traced a second sky.','I saw the sun go down','and watched it rise again','among the silver reeds','a fathom out of reach.'],
  ['Beneath the antlers','I heard six voices ring.','The last to join the song','came from the stillest pool.','Its note was soft and low.','It stirred the water once','and all the bells were quiet.'],
  ['Over the great mill','a moth of folded paper','went drifting on the spray.','A child ran down the bank','to follow with her lamp.','We watched the tiny fires','till both were out of sight.'],
  ['Turn the little handle','and watch the town unfold.','Here is the roof of blue,','and here a garden wall.','The towers cast their shade','upon a mote of dust.','A pilgrim waits below.'],
  ['From a single seed','a thousand leaves arose.','The wind caught every one','and laid them on the air.','The last was still to fall','when I began to climb','the stair the others made.']
]

function line(g,ink,width,...points){
  g.strokeStyle=ink
  g.lineWidth=width
  g.beginPath()
  g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.stroke()
}

function bead(g,x,y,r,colour,edge=dark,b=.9) {
  g.beginPath()
  g.arc(x,y,r,0,TAU)
  if(colour){g.fillStyle=colour;g.fill()}
  if(edge){g.lineWidth=b;g.strokeStyle=edge;g.stroke()}
}

function leaf(g,x,y,a,s,hue) {
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
  g.beginPath()
  g.moveTo(0,0);g.bezierCurveTo(.1,-2.6,4.42,-5.2,9.7,-3.6)
  g.bezierCurveTo(8.7,.17,4.34,2.28,0,0)
  g.fillStyle=hue;g.fill()
  g.lineWidth=.84;g.strokeStyle=dark;g.stroke()
  line(g,umber,.55,.41,-.08,5.63,-2.03)
  g.restore()
}

// Two stems wind past one another in the outer margin. Individual lobes
// catch the gold on alternate sides of the curl.
function braid(g,x,y,length,angle,scale,rand,ink) {
  g.save()
  g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
  const n=Math.max(2,Math.round(length/(scale*24.6)))
  const u=length/(n*scale)
  for(const d of [-1,1]){
    for(const [colour,w] of [[dark,2.6],[ink,1.16]]){
      g.beginPath();g.moveTo(0,0)
      for(let i=0;i<n;i++){
        const y=u*i,r=(i%2===0?d:-d)*7
        g.bezierCurveTo(r,y+u*.29,r,y+u*.71,0,y+u)
      }
      g.strokeStyle=colour;g.lineWidth=w;g.stroke()
    }
  }
  for(let i=0;i<n;++i){
    const d=i%2===0?1:-1
    const y=u*(i+.51)
    leaf(g,d*4.78,y,d>0?.28:3.54,.7+rand()*.39,i%3?gold:jade)
    if(i%2===0)leaf(g,-d*5,y-2,d<0?-.37:4.05,.74,gold)
    const size=1.79+rand()*1.07
    bead(g,0,y,size,i%4?red:jade,dark,.85)
    bead(g,-.48,y-.31,.7,light,null)
    bead(g,0,u*i,1.34,gold)
  }
  g.restore()
}

function flower(g,x,y,size,fill,petals=8) {
  g.save();g.translate(x,y);g.scale(size,size)
  bead(g,0,0,14,gold,dark,1.35)
  bead(g,0,0,11.7,fill,dark,.85)
  for(let i=0;i<petals;i++){
    g.rotate(TAU/petals)
    g.beginPath();g.moveTo(1.8,0);g.quadraticCurveTo(7.8,-6,10.9,0)
    g.quadraticCurveTo(9.2,4.3,1.8,0)
    g.fillStyle=light;g.fill();g.lineWidth=.96;g.strokeStyle=umber;g.stroke()
  }
  bead(g,0,0,3.8,gold,dark,.92)
  bead(g,0,0,1.54,red)
  g.restore()
}

function initial(g,letter,x,y,w,hue) {
  g.save();g.translate(x,y);g.scale(w/80,w/80)
  g.fillStyle=dark;g.fillRect(-2,-2,84,84)
  for(const [pad,c] of [[0,gold],[3.3,dark],[5,light],[6.5,hue],[10,umber]]){
    g.fillStyle=c;g.fillRect(pad,pad,80-2*pad,80-2*pad)
  }
  for(let i=6;i<75;i+=3.7)line(g,'#e6b76565',1.11,i,9,Math.min(70,i+9),70)
  for(let i=0;i<4;i++){
    flower(g,9,9,.55,i===0?red:jade,5)
    g.translate(80,0);g.rotate(Math.PI*.5)
  }
  g.font='bold 63px '+title
  g.textAlign='center';g.textBaseline='alphabetic'
  g.strokeStyle=dark;g.lineWidth=5.7;g.strokeText(letter,40,63)
  g.fillStyle=light;g.fillText(letter,40,63)
  g.restore()
}

function paper(g,x,y,w,h,rand,side) {
  g.save();g.translate(x,y)
  const a=g.createLinearGradient(0,0,w,0)
  for(const [u,c] of [[0,'#a36933'],[.012,'#c39656'],[.051,'#efd295'],[.2,'#fae5b6'],[.7,'#ffeabf'],[.96,'#f1d399'],[1,'#cc9a62']])
    a.addColorStop(side?u:1-u,c)
  g.fillStyle=a;g.fillRect(0,0,w,h)
  const b=g.createLinearGradient(0,0,0,h)
  for(const [u,c] of [[0,'#703b1b71'],[.04,'#82461404'],[.925,'#66311100'],[1,'#7b41197d']])b.addColorStop(u,c)
  g.fillStyle=b;g.fillRect(0,0,w,h)
  for(let j=0;j<35;j++){
    const x=rand()*w,y=rand()*h
    const burn=g.createRadialGradient(x,y,0,x,y,13+rand()*52)
    burn.addColorStop(0,'#91501c15');burn.addColorStop(1,'#95512000')
    g.fillStyle=burn;g.fillRect(x-64,y-64,128,128)
  }
  for(let i=0;i<1150;i++){
    const x=rand()*w,y=rand()*h
    g.fillStyle=i%3?'#57240f28':'#fff4d575'
    g.fillRect(x,y,.37+rand()**3*4,.38+rand()*1.26)
  }
  g.restore()
}

function verse(g,lines,side,number,rand) {
  g.save();g.beginPath();g.rect(0,0,384,486);g.clip()
  paper(g,0,0,384,486,rand,side)
  const x=side?34:44,w=306
  const hue=number%3?red:jade
  for(const [offset,ink] of [[-2,umber],[0,gold],[2,red]]) {
    g.lineWidth=offset?1.45:1.9
    g.strokeStyle=ink
    g.strokeRect(x-6+offset,35+offset,w+12-2*offset,412-2*offset)
  }
  g.textAlign='center';g.font='15px '+title
  g.fillStyle=red;g.fillText('✦   '+['I','II','III','IV','V','VI','VII','VIII'][number]+'   ✦',x+153,28)
  initial(g,lines[0][0],x+5,54,64,hue)
  for(const i of [0,1,2,3,4,5,6]){
    const first=i<2
    const row=i?lines[i]:lines[0].slice(1)
    const u=x+(first?78:9),y=i===0?82:i===1?115:113+(i-1)*43
    g.textAlign='left';g.font=(i===0?'italic 30px ':'italic 26px ')+script
    g.fillStyle=i===0?hue:dark
    g.fillText(row,u,y,w-(first?81:15))
    if(i>1&&i<6)line(g,'#934a1f55',.66,x+9,y+7,x+w-12,y+7)
  }
  braid(g,x+63,391,177,-Math.PI/2,.96,rand,gold)
  for(const u of [x+8,x+w-9])flower(g,u,430,.81,hue,6)
  line(g,umber,.86,x+34,430,x+w-36,430)
  for(const u of [x+44,x+w-44])bead(g,u,430,2.63,red)
  g.restore()
}

// A tiny hand-drawn grove in the left leaf. Each trunk is filled with
// narrow curves cut parallel to its bark. The white between trunks opens
// onto the last bend of the path, where the little figure is walking.
function woodblock(g,seed) {
  const rand=seeded(seed),w=450,h=624
  g.save();g.translate(159,178)
  g.beginPath();g.rect(0,0,w,h);g.clip()
  const center=251, horizon=380
  g.fillStyle='#e7c186';g.fillRect(0,0,w,h)
  const sun=g.createRadialGradient(center,horizon-64,15,center,horizon-64,340)
  sun.addColorStop(0,'#fff1cc');sun.addColorStop(.43,'#f1d9a2');sun.addColorStop(1,'#916539')
  g.fillStyle=sun;g.fillRect(0,0,w,h)
  for(let j=0;j<177;++j){
    const y=j*2.1
    for(let i=0;i<5;i++){
      const x=rand()*w
      if(Math.abs(x-center)+Math.abs(y-horizon)*.65<141*rand()+41)continue
      const width=14+rand()*72
      line(g,'#53342164',.8+rand()*.86,x,y,x+width*.6,y+rand()-1,x+width,y+1.8*rand())
    }
  }
  for(let i=0;i<53;i++){
    const x=rand()*w,y=375+rand()*35,q=x>center?1:-1
    const dx=(x-center)*.14
    if(Math.abs(x-center)>11)line(g,'#4a382586',1+rand()*2.1,x,y,x+dx,y-142,x+dx-41*q,y-251,x-51*q,y-338)
  }
  for(let i=0;i<213;++i){
    const y=horizon+i*1.2
    const x=center+(y-horizon)*.12+21*Math.sin(i*.039)
    const r=(i+25)*.38
    const v=rand()-.5
    const d=x+v*r*1.8
    line(g,'#6c3e1c85',.5+rand(),d,y,d+v*(2+rand()*18),y+rand()*3)
    for(const sign of [-1,1]){
      for(let j=0;j<6;++j){
        const u=x+sign*(r*(.82+.17*rand())+rand()*179)
        const a=sign*(4+j*3+rand()*9)
        line(g,j%4?'#4e3824a9':'#644321b5',.81+rand()*1.14,u,y,u+a*.6,y+rand()*3,u+a,y+rand()*5-3)
      }
    }
  }
  function branch(x,y,r,sign,bend,length,ink,level=0) {
    const a=sign*(.64*length),dx=length*bend,dy=length*-.86
    const h=(.83*length)*sign
    const traces=Math.floor(3+1.64*r)
    for(let i=0;i<traces;i++){
      const k=(i/traces-.5)*2
      const z=k*r,jitter=rand()*3
      const heavy=k*sign<-.35
      g.lineWidth=(heavy?.9:1.49)+.69*rand()
      g.strokeStyle=i%4===1?ink:i%5?'#34271bf1':'#765431c9'
      if(i%5===2&&heavy)continue
      g.beginPath();g.moveTo(x+z*(1.13+rand()*.5),y+jitter)
      g.bezierCurveTo(x+z-.11*a,y-.29*length+jitter,x+z*.83+dx,y-.44*length,x+.55*z+dx,y+dy)
      g.bezierCurveTo(x+.48*z+dx,y+dy-h*.314*sign,x+dx+z*.41-a*.25,y+dy-.36*length,x+dx-a*.57+z*.19,y+dy-.64*length)
      g.stroke()
      if(i%3===1){
        g.beginPath();g.moveTo(x+z,y-1)
        g.quadraticCurveTo(x+z+a*.033,y+r*.43,x+z+sign*r*(rand()*2+1),y+r*(.4+.73*rand()))
        g.stroke()
      }
    }
    for(let j=0;j<7;j++){
      const yj=y-length*(.08+rand()*.67)
      const xj=x+dx*((y-yj)/length)
      const xr=xj-sign*(22+rand()*.36*length)
      const yr=yj-(27+.2*length*rand())
      line(g,ink,1.43+rand()*1.85,xj,yj,xr*.31+xj*.69,yj-(yj-yr)*.7,xr,yr)
      for(let i=0;i<5;i++){
        const u=xr+(rand()-.5)*31,v=yr+(rand()-.5)*13
        line(g,ink,.82+rand(),xr,yr,u,v,u-sign*rand()*17,v-24*rand())
      }
    }
    if(level)return
    branch(x+dx,y+dy,r*.36,sign,.32*sign,length*.49,ink,1)
    branch(x+dx,y+dy,r*.52,sign,-.57*sign,length*.55,ink,1)
  }
  for(const [x,y,r,s,b,l] of [[173,409,8,-1,-.27,228],[332,427,12,1,.24,229],[115,437,11,-1,.13,275],[369,474,14,1,-.17,307],[63,489,21,-1,-.03,365],[402,521,27,1,.08,373],[35,577,46,-1,.13,422],[447,588,33,1,-.08,423]])
    branch(x,y,r,s,b,l,dark)
  for(let i=0;i<1834;i++){
    const x=rand()*w
    const y=rand()**2*146+Math.abs(x-center)*.46
    const a=(rand()-.5)*8.4
    line(g,i%3?'#30261ed4':'#34422ac7',.69+rand()**2*3.2,x,y,x+a,y+rand()*5,x+a*1.8,y+rand()*3.7)
  }
  for(let i=0;i<234;i++){
    const s=i%2?-1:1,r=rand()*127
    const x=center+s*(140+rand()*207)
    const y=563+r*.53+rand()*23
    line(g,dark,.71+rand()*2,x,y,x+rand()*14,y-r*.41,x+rand()*15-8,y-r*.6)
  }
  const u=center+12,v=horizon+23
  bead(g,u,v,3.1,dark)
  g.fillStyle=dark;g.beginPath()
  g.moveTo(u-1,v-12);g.lineTo(u+5,v-1);g.lineTo(u+3,v+7)
  g.lineTo(u+6,v+14);g.lineTo(u-8,v+14);g.lineTo(u-3,v);g.closePath();g.fill()
  line(g,dark,1.35,u-2,v+13,u-3,v+20,u-6,v+21)
  line(g,dark,1.4,u+1,v+11,u+3,v+21,u+4,v+23)
  line(g,dark,1.26,u+3,v-7,u+11,v+19)
  g.restore()
}

function flourish(g,x,y,angle,k) {
  g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k)
  for(const sign of [-1,1]){
    g.save();g.scale(1,sign)
    for(const [size,colour] of [[5.1,dark],[2.52,gold]]){
      g.beginPath();g.moveTo(0,0)
      g.bezierCurveTo(5,-34,28,-34,55,-43)
      g.bezierCurveTo(95,-61,66,-89,50,-73)
      g.bezierCurveTo(39,-60,60,-55,62,-65)
      g.lineWidth=size;g.strokeStyle=colour;g.stroke()
    }
    for(const [x,y,a] of [[11,-21,2.9],[29,-33,-1.5],[45,-40,1.48],[65,-48,-.12],[70,-71,-.2]])
      leaf(g,x,y,a,2.17,gold)
    bead(g,55,-67,4.3,jade,dark,1.4)
    g.restore()
  }
  flower(g,0,0,1.42,red)
  g.restore()
}

function binding(g,rand,side) {
  g.save();g.translate(side?768:0,0)
  g.beginPath();g.rect(0,0,768,1024);g.clip()
  paper(g,0,0,768,1024,rand,side)
  const trim=side?gold:umber
  for(const [edge,thickness,hue] of [[30,2.1,umber],[35,4,gold],[41,1.7,dark],[73,1.36,trim],[79,2.32,umber]]){
    g.strokeStyle=hue;g.lineWidth=thickness;g.strokeRect(edge,edge,768-2*edge,1024-2*edge)
  }
  for(const x of [56,712])braid(g,x,83,858,0,1.37,rand,trim)
  for(const y of [56,968])braid(g,87,y,594,-Math.PI/2,1.27,rand,trim)
  for(const x of [57,711])for(const y of [57,967])flower(g,x,y,2.23,x>400?jade:red,10)
  if(!side) {
    woodblock(g,674)
    for(const [gap,w,tint] of [[0,5,dark],[7,7,gold],[12,2.5,dark],[19,2,umber]]){
      g.lineWidth=w;g.strokeStyle=tint;g.strokeRect(159-gap,178-gap,450+gap*2,624+gap*2)
    }
    for(let i=0;i<4;i++){
      const x=i%2?628:140,y=i>1?822:158
      flower(g,x,y,1.68,i%2?red:jade,8)
    }
    for(const x of [113,655])for(const y of [315,526,718])flourish(g,x,y,x<400?Math.PI:0,.57)
    flourish(g,384,128,Math.PI*.5,1.13)
    g.fillStyle=dark;g.font='italic 40px '+script;g.textAlign='center'
    g.fillText('The wood beyond the door',384,894,557)
    line(g,red,1.8,261,918,508,918)
    bead(g,384,918,5.7,gold,dark)
  } else {
    for(const x of [114,654])for(const y of [113,906]){
      flower(g,x,y,1.52,y>500?jade:red)
    }
    g.fillStyle=dark;g.textAlign='center';g.font='italic 35px '+script
    g.fillText('Here the last leaf takes root.',384,902,465)
    line(g,umber,1.45,233,924,535,924)
    for(const x of [221,547])bead(g,x,924,4.9,gold,dark,1.3)
  }
  g.restore()
}


function inscription(g,rand) {
  // A complete face of its own. As the reader lifts this page, the
  // woodcut of the grove on the reverse meets its mate on the left.
  g.save()
  g.beginPath()
  g.rect(0,0,768,1024)
  g.clip()
  paper(g,0,0,768,1024,rand,true)
  for(const [edge,width,hue] of [[30,2.1,umber],[35,4,gold],[41,1.7,dark],[73,1.36,jade],[79,2.32,umber]]){
    g.strokeStyle=hue;g.lineWidth=width;g.strokeRect(edge,edge,768-2*edge,1024-2*edge)
  }
  for(const x of [56,712])braid(g,x,83,858,0,1.37,rand,gold)
  for(const y of [56,968])braid(g,87,y,594,-Math.PI/2,1.27,rand,gold)
  for(const x of [57,711])for(const y of [57,967])flower(g,x,y,2.23,x>400?jade:red,10)
  const lines=[
    'A seed lay sleeping',
    'between the pages,',
    'in the dark hollow of a letter.',
    'The owl saw it fall',
    'and kept the place for me.',
    'I drew a path through the wood,',
    'but when I turned the leaf',
    'a living bough had grown',
    'beyond the margin.'
  ]
  initial(g,'A',117,206,124,jade)
  g.save()
  g.translate(384,152)
  for(let i=0;i<8;i++) {
    leaf(g,0,0,-.17+i*TAU/8,4.33,i%2?red:gold)
  }
  bead(g,0,0,9.1,gold,dark,2.7)
  bead(g,-.84,-2.2,3.94,light,null)
  g.restore()
  braid(g,134,150,174,-Math.PI*.5,1.12,rand,jade)
  braid(g,460,150,174,-Math.PI*.5,1.12,rand,jade)
  g.font='italic 45px '+script
  g.textAlign='left'
  for(let i=0;i<lines.length;i++){
    const x=i<2?261:129,y=251+i*62+(i>4?29:0)
    g.fillStyle=i===0||i===5?red:dark
    g.fillText(i?lines[i]:lines[i].slice(2),x,y,641-x)
    line(g,'#9d582842',1.64,x,y+10,640,y+10)
  }
  for(const x of [126,642])flourish(g,x,850,x===126?-.22:Math.PI+.22,.618)
  line(g,umber,1.72,235,850,533,850)
  flower(g,384,850,2.04,jade,8)
  g.textAlign='center';g.font='italic 26px '+script
  g.fillStyle=red;g.fillText('From the hand of a wayfarer',384,918,354)
  g.restore()
}

export function makeFolioAtlas() {
  const make=(w,h,paint,name)=>{
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const g=canvas.getContext('2d',{alpha:false})
    g.lineCap=g.lineJoin='round'
    const r=seeded(7501)
    paint(g,r)
    const map=new THREE.CanvasTexture(canvas)
    map.name=name
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  const bridge=make(1536,1536,(g,r)=>{
    for(let i=0;i<8;i++){
      g.save();g.translate((i%4)*384,Math.floor(i/4)*768)
      g.scale(1,768/486)
      verse(g,verses[i],i%2,i,r)
      g.restore()
    }
  },'Eight songs on the air')
  const manuscript=make(1536,1024,(g,r)=>{
    binding(g,r,false)
    binding(g,r,true)
  },'The threshold to the grove')
  const front=make(768,1024,inscription,'The keeper of my place')
  return {bridge,manuscript,front}
}
