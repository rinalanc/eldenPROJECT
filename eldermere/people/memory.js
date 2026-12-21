import * as THREE from 'three'
import { Etch, TAU, clamp, delta, joint, mix, range } from './etch.js'
import { clockwork } from './clockwork.js'

const {sin,cos,hypot,max}=Math
const crankX=-27.802,crankZ=-140.902,crankHeading=-.848

// Only positions reached in play are inscribed. A chapter jump starts a new
// stroke. The list lives for this visit and the miniature is built on demand.
function journal() {
  const path=[]
  let jump=true
  function trim() {
    // Preserve the starts, ends and bends of older journeys preferentially.
    let w=0
    for(let i=0;i<path.length;i++) {
      const a=path[w-1],b=path[i],c=path[i+1]
      if(i<2560&&a&&c&&!b.start&&!c.start&&a.air===c.air&&b.air===a.air) {
        const dx=c.x-a.x,dz=c.z-a.z,span=hypot(dx,dz)
        const bend=Math.abs(dx*(b.z-a.z)-dz*(b.x-a.x))
        if(bend<.51*span&&span<12&&(b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)>=0)continue
      }
      path[w++]=b
    }
    path.length=w
    if(w>3584) {
      path.splice(0,768)
      path[0].start=true
    }
  }
  function note(p,air=false,force=false) {
    const prev=path[path.length-1]
    if(prev&&jump&&air===prev.air&&Math.abs(prev.x-p.x)<.01&&Math.abs(prev.z-p.z)<.01) {
      jump=false
      return
    }
    if(prev&&!jump) {
      const dx=p.x-prev.x,dz=p.z-prev.z
      const d=dx*dx+dz*dz
      if(d<(force?.0025:air?3.24:.5625)&&(!air||Math.abs(p.y-prev.y)<1.8)&&air===prev.air)return
      if(d>144)jump=true
    }
    if(path.length>=4096)trim()
    path.push({x:p.x,y:p.y,z:p.z,air,start:jump})
    jump=false
  }
  return {path,note,cut(p,air){if(!jump&&p)note(p,air,true);jump=true}}
}

// Gilded wire laid directly on the slopes. In flight it lifts off the ground
// and breaks into small separate dashes. A chapter boundary never draws an edge.
function inscription(parent,material,height,needle) {
  let line=null,cursor=0,marks=[],length=0
  const dot=new Etch()
  dot.oval(0xffdb79,0,1.63,0,1.6,2.44,1.6,9,5)
  for(let i=0;i<8;i++) {
    const a=i*TAU/8,l=i%2?3.1:5.4
    dot.line(0xffed93,[[0,1.5,0,1.46],[l*cos(a),1.5,l*sin(a),.03]],.46,4,1)
  }
  for(let i=0;i<dot.c.length;i++)dot.c[i]*=2.79
  const light=dot.mount(needle,material,'Light on the road',false)
  const sparks=Array.from({length:5},()=>{
    const spark=light.clone()
    parent.add(spark)
    spark.visible=false
    return spark
  })
  function* write(path) {
    if(line) {
      line.removeFromParent()
      line.geometry.dispose()
      line=null
    }
    const b=new Etch(),section=[[1,.14,0x803812,1],[.76,.47,0xffac16,1.78],
      [.34,.6,0xffde43,2.33],[0,.72,0xfff49d,3.18],[-.34,.6,0xffde43,2.33],
      [-.76,.47,0xffac16,1.78],[-1,.14,0x803812,1]]
    const colors=section.map(([,,color,light])=>new THREE.Color(color).multiplyScalar(light))
    let prev=null
    marks=[]
    length=cursor=0
    for(const p of path) {
      if(marks.length%167===166)yield
      const a=!p.start&&prev?prev:p,air=p.air||a.air
      const dx=p.x-a.x,dz=p.z-a.z
      const span=hypot(dx,dz)
      const steps=clamp(Math.ceil(span/(air?1.89:1.16)),1,7)
      for(let j=1;j<=steps;j++) {
        const f=j/steps,x=mix(a.x,p.x,f),z=mix(a.z,p.z,f)
        const y=height(x,z)
        const lift=air?clamp((mix(a.y,p.y,f)-y)*.29,.56,23):.48
        length+=p.start?5:max(.19,span/steps)
        marks.push({x,y:y+lift,z,air,start:p.start,length,count:0})
      }
      prev=p
    }
    let last=-1
    yield
    for(let i=0;i<marks.length;i++) {
      if(i%184===183)yield
      const p=marks[i],a=p.start?p:marks[i-1],d=marks[i+1]
      const c=d&&!d.start?d:p
      const dx=c.x-a.x,dz=c.z-a.z,n=max(.001,hypot(dx,dz))
      const first=b.p.length/3
      for(let k=0;k<section.length;k++) {
        const [r,h]=section[k],clr=colors[k]
        const s=r*(p.air?.936:1.253)/n
        b.p.push(p.x+dz*s,p.y+h,p.z-dx*s)
        b.c.push(clr.r,clr.g,clr.b)
        if(k&&!p.start&&(!p.air||p.length%5.86<3.39)) {
          const u=last+k,v=first+k
          b.i.push(u-1,u,v,v,v-1,u-1)
        }
      }
      last=first
      // A small signet stamps each end, including a solitary chapter visit.
      if(p.start||c===p) {
        const radius=c===p?1.85:1.38
        b.oval(0xffdf67,p.x,p.y+.51,p.z,radius,.65,radius,8,4)
      }
      p.count=b.i.length
    }
    for(const spark of sparks)spark.visible=false
    // Unlit gold uses only position and colour, even for a long journey.
    yield
    const geo=new THREE.BufferGeometry()
    geo.setIndex(b.i)
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3))
    geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,14,-134),177)
    geo.setDrawRange(0,0)
    line=new THREE.Mesh(geo,material)
    line.name='The remembered road'
    parent.add(line)
    needle.visible=false
  }
  function draw(t,release) {
    const f=clamp((t-4.8)/4.8)
    const at=length*mix(f,range(f,0,1),.36)
    while(cursor<marks.length&&(marks[cursor].length<=at||cursor===0&&f>0))cursor++
    line.geometry.setDrawRange(0,cursor?marks[cursor-1].count:0)
    needle.visible=cursor>0
    if(!cursor)return
    const p=marks[cursor-1],q=marks[cursor]
    needle.position.set(p.x,p.y+.4,p.z)
    if(q&&!q.start) {
      const k=clamp((at-p.length)/(q.length-p.length))
      needle.position.x+=k*(q.x-p.x)
      needle.position.y+=k*(q.y-p.y)
      needle.position.z+=k*(q.z-p.z)
    }
    needle.rotation.y=t*1.46
    const heroMark=p.start&&!q
    const rest=heroMark?1:range(t,9.55,10.67)
    needle.scale.setScalar((1.19-.738*rest+.147*sin(t*6.31))*range(t,4.8,5.1)*(1-release))
    // Flecks of leaf caught on the moving burin. Lift it completely clear
    // between strokes, preserving discontinuous journeys across the valley.
    let trail=cursor-1
    for(let j=0;j<sparks.length;j++) {
      const spark=sparks[j]
      const lag=at-2.68*(1+j)
      while(trail>0&&!marks[trail].start&&marks[trail].length>lag)trail--
      const d=marks[trail],ready=d.length<=lag&&trail!==cursor-1
      spark.visible=ready&&f<1
      if(!spark.visible)continue
      const phase=t*8.111+j*2.914
      spark.position.set(d.x+.61*sin(phase),d.y+1.04+j*.41,d.z+.63*cos(phase))
      spark.rotation.y=phase*.653
      spark.scale.setScalar((.581-.084*j)*(1+.33*cos(phase))*range(f,1,.946)*(1-release))
    }
  }
  return {write,draw}
}

export function createMemory({world,materials,play}) {
  const book=journal(),sphere=world.armillary,site=world.sites.armillary
  const s={age:-1,open:false,closing:-1,lookX:0,lookY:0,zoom:0,release:0,crank:false,stance:null,
    focus:sphere?.mini?.parent,moth:null,roundels:[],needle:null,gesture:{event:'bridge',age:0},
    get count(){return book.path.length},available,begin,close,reset,update,orbit,zoomBy,dispose}
  let theatre=null,mini=null,builder=null,road=null,writer=null
  function available(p) {
    return !!sphere&&s.age<0&&(p.x-site.x)**2+(p.z-site.z)**2<=64
  }
  function begin(p,yaw,riding,mount) {
    // Close a last half step if arriving at the spindle on foot. Across
    // the dial or from horseback, the little bell calls it into motion.
    const away=(p.x-crankX)**2+(p.z-crankZ)**2
    const arc=delta(yaw,crankHeading)
    s.crank=!riding&&!!sphere.grip&&Math.abs(arc)<1.04&&away<.575**2&&
      (mount.x-crankX)**2+(mount.z-crankZ)**2>1.43**2
    if(s.crank&&(away>.004**2||Math.abs(arc)>.005)) {
      s.stance={x:p.x,z:p.z,yaw,goalX:crankX,goalZ:crankZ,arc}
    }
    s.gesture.event=s.crank?'armillary':'bridge'
    s.gesture.age=0
    book.note(p,false,true)
    s.open=true
    s.age=s.release=s.lookX=s.lookY=s.zoom=0
    sphere.pose(0,0,0)
    play('armillary',site,1,1)
    if(!theatre) {
      theatre=joint(sphere.mini,'The little kingdom')
      s.needle=joint(theatre,'The end of the golden thread')
      s.moth=joint(theatre,'Enamel glasswing')
    }
    s.needle.visible=false
    theatre.visible=false
  }
  function close() {
    if(!s.open)return
    s.open=false
    s.closing=0
  }
  function finish() {
    if(s.age>=0)sphere.pose(-1,0,0)
    if(theatre)theatre.visible=false
    s.open=s.crank=false
    s.stance=writer=null
    s.age=s.closing=-1
    s.release=s.lookX=s.lookY=s.zoom=0
  }
  function reset(p,air=false) {
    finish()
    book.cut(p,air)
  }
  function orbit(dx,dy) {
    s.lookX-=dx*.005
    s.lookY=clamp(s.lookY-dy*.004,-.81,.81)
  }
  function zoomBy(delta) {
    s.zoom=clamp(s.zoom+delta*.167,-.6,.1)
  }
  function update(dt,p,air=false) {
    if(!sphere)return
    if(!s.open)book.note(p,air)
    if(s.age<0)return
    if(s.closing>=0) {
      s.closing+=dt
      if(s.closing>=1.6)return finish()
      s.release=s.closing/1.6
    }
    const prior=s.age
    s.age+=dt
    if(s.stance&&prior<.318&&s.age>=.318)book.note(p,false,true)
    s.gesture.age=s.age
    if(s.crank&&s.age<3.17) {
      s.gesture.grip=sphere.grip(s.age)
      s.gesture.release=range(s.closing,0,.46)
    }
    sphere.pose(s.age,0,s.release)
    // Stagger the two small builds before the unfolding first exposes them.
    if(!mini&&s.age>=1.06) {
      builder??=clockwork(theatre,materials,sphere.height,s.moth,s.roundels)
      const stage=builder.next()
      if(stage.done){mini=stage.value;builder=null}
    }
    if(!road&&s.age>=1.61)road=inscription(theatre,materials.glint,sphere.height,s.needle)
    if(prior<1.89&&s.age>=1.89)writer=road.write(book.path.slice())
    if(writer) {
      const end=performance.now()+1.64
      do {
        if(writer.next().done){writer=null;break}
      } while(s.age>=4.29||performance.now()<end)
    }
    if(s.age<4.29)return
    theatre.visible=s.release<.74
    if(theatre.visible) {
      mini(s.age,s.release)
      road.draw(s.age,s.release)
    }
  }
  function dispose() {
    reset()
    if(!theatre)return
    const shapes=new Set()
    theatre.traverse(o=>{if(o.geometry)shapes.add(o.geometry)})
    for(const geometry of shapes)geometry.dispose()
    theatre.removeFromParent()
  }
  return s
}
