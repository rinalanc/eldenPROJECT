import * as THREE from 'three'

// The dark gaps are part of the drawing. Drag a succession of unevenly
// loaded tools, leaving a soft shoulder at the start and a sharp exit.
// R is the trampled road, G the longer fibres of the banks. B carries
// chips scooped out by a wider tool. A holds long, tapered cap ribs.
// All four impressions wrap in both directions.
export function makeStrokes(random) {
  const size=1024, mask=size-1
  const pixels=new Uint8Array(size*size*4)
  const rand=(lo,hi)=>lo+(hi-lo)*random()
  const TAU=Math.PI*2
  function draw(x,y,width,h,lean,curve,c,shade,skip) {
    const phase=rand(0,TAU), sway=rand(0,.36), slope=rand(-.54,.54)
    const starved=rand(.29,.91), tooth=rand(.056,.245)
    let jolt=0, wet=0
    const n=Math.ceil(width)
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n
      jolt=.72*jolt+rand(-.465,.465)
      wet=.87*wet+rand(-.12,.12)
      const bow=Math.sin(Math.PI*t)
      const depth=shade*(.919+wet*.613+.15*Math.sin(phase+t*5.7))
      const arc=curve*bow+sway*Math.sin(j*.092+phase)
      const mid=y+jolt+arc+lean*t+.16*wet
      const end=Math.min(1,Math.min(19*t,12-12*t))
      const catchPoint=Math.abs(t-starved)
      const crack=skip*Math.max(0,1-catchPoint/tooth)
      const radius=Math.max(.05,h*(.71+.29*bow+wet+.127*Math.sin(j*.24+phase)+slope*(t-.5)-crack)*Math.sqrt(end))
      const lo=Math.floor(mid-radius),hi=Math.ceil(mid+radius),offset=(x+j)&mask
      for(let row=lo;row<=hi;row++){
        const k=(((row&mask)*size+offset)<<2)+c
        const inside=Math.min(1,radius+.51-Math.abs(row-mid))
        if(inside>0)pixels[k]=Math.max(pixels[k],Math.min(255,Math.round(inside*depth)))
      }
    }
  }
  for(let c=0;c<2;c++){
    const road=!c, pitch=road?12.8:12.19
    for(let row=0;row<(road?80:84);row++){
      let x=Math.floor(random()*size), y=(row+.5)*pitch
      const stop=x+size,weight=rand(.79,1.16),kink=rand(-1,1)
      while(x<stop){
        const w=rand(road?26:57,road?161:296),h=rand(2.5,5.95)*weight
        const slip=rand(-1.,1.)*(road?4.6:3.2), bend=rand(-.45,.45)*h
        const pressure=rand(207,292)
        const wiggle=y+rand(-1.26,1.26)-slip*.47
        draw(x,wiggle,w,h,slip,bend,c,pressure,rand(.06,1.03))
        if(random()>.451)draw(x+Math.round(.61*w),wiggle+slip+h*1.47+.9*kink,w*rand(.24,.81),rand(.69,1.83),-slip*.61,-bend,c,rand(159,273),.27)
        x+=Math.max(14,Math.floor(w+rand(-18,12)))
      }
    }
  }
  for(let i=0;i<824;i++){
    const x=Math.floor(size*random()), y=size*random()
    const h=rand(3.1,10.5),w=rand(7,48), lean=rand(-8,9)
    draw(x,y,w,h,lean,h*rand(-1,1),2,257,.23)
  }
  // Work in small sheaves. Lines share a slight bow but each starts
  // at a different depth and ends in its own fine split. These marks
  // run across the atlas; the cap charts carry them from lip to tip.
  for(let j=0;j<88;j++){
    let lead=rand(-9,9),amplitude=rand(.85,1.13)
    const space=size/88, y=(j+.5)*space+rand(-.137,.137)*space
    const arch=rand(0,TAU), skip=rand(0,TAU),pleat=Math.floor(j/5)
    const split=rand(.03,.91), tooth=rand(0,TAU)
    let flex=0, load=0
    for(let i=0;i<size;i++){
      const u=i/size,a=u*TAU, loop=Math.sin(Math.PI*u)
      const belly=Math.sin(3*a+arch), bend=Math.sin(2*a+.841*pleat)
      const weight=.31*Math.cos(4*a+skip)+.196*Math.sin(6*a+tooth)
      const flake=Math.sin(31*a+arch)+.46*Math.cos(49*a+skip)
      flex=.93*flex+rand(-.347,.347);load=.94*load+rand(-.092,.092)
      const mid=y+1.59*bend+1.19*belly+.306*flake+loop*(.21*lead*Math.sin(a+skip)+flex)
      const height=space*.26*amplitude*(1.+weight+.251*load*loop+.079*flake)
      const pit=Math.min(1,41*Math.abs(split-u))
      const finger=Math.max(.09,height*(.33+.67*pit))
      const depth=rand(.93,1.)*(.954+.084*Math.sin(3*a+tooth)+load*.36*loop)
      const nick=rand(-.39,.39)
      const begin=Math.floor(mid-8.5),end=begin+17
      const second=Math.max(0,Math.sin(a*2+skip)-.33)
      for(let row=begin;row<end;row++){
        const d=row-mid+nick, line=Math.min(1,finger+.5-Math.abs(d))
        const burr=second*Math.min(1,2.-Math.abs(d-5.73))
        const value=Math.min(255,Math.round(255*depth*Math.max(line,burr)))
        if(value>0)pixels[(((row&mask)*size+i)<<2)+3]=value
      }
    }
  }
  const map=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat)
  map.name='Strokes on clay and moss'
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=2
  map.needsUpdate=true
  return map
}
