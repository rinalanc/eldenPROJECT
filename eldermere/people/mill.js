import { Etch, joint, circle, range, delta } from './etch.js'
import { dress, animate } from './villagers.js'
import { sheepdog } from './sheepdog.js'

const {PI,sin,cos}=Math

// Each paper lamp starts on a pair of hands. The lanterns have their own
// pivots, so the men can lower the paper and hold the flame clear of it.
const households=[
  // door, step, side of stream, departure, launch, stature, lantern
  [-141,-139.5,-1,6.60,15.08,1.042,true],
  [-141,-139.5, 1,8.30,15.56,.733,false],
  [-131,-134.5,-1,7.45,16.04,.968,false],
  [-131,-134.5, 1,9.12,16.53,1.017,true],
  [-131,-129.5,-1,8.78,17.03,.794,false],
  [-131,-129.5, 1,10.56,17.49,.913,false]
]
const names=['The miller','His goddaughter','The weaver','The shepherd','The apprentice','The baker']

function lantern(parent,x=0,y=0,z=0) {
  const bail=joint(parent,'Pierced copper',x,y,z)
  const wick=joint(bail,'Wick',0,-.289,0)
  return {bail,wick}
}
function dressLamp(lamps,materials) {
  const b=new Etch(),wax=new Etch()
  const brass=0xd6a244,bronze=0x894724,dark=0x46271a
  b.line(brass,[[-.086,-.195,0],[-.091,-.092,0],[-.072,-.038,0],[-.032,-.009,0],
    [.032,-.009,0],[.072,-.038,0],[.091,-.092,0],[.086,-.195,0]],.0062,6,18)
  b.loft((u,v)=>v>.77?brass:v<.46?bronze:dark,
    [[-.241,.051,.051],[-.228,.115,.115],[-.212,.112,.112],[-.207,.093,.093],[-.171,.052,.052],
    [-.155,.039,.039],[-.147,.048,.048],[-.139,.028,.028],[-.112,.016,.016],[-.102,.001,.001]],8,13)
  b.loft(bronze,[[-.469,.007,.007],[-.452,.032,.032],[-.417,.064,.064],
    [-.399,.095,.095],[-.37,.082,.082],[-.369,.002,.002]],8,10)
  for(const y of [-.394,-.375,-.221,-.168])
    b.loop(y===-.375?dark:brass,circle(8,a=>[(y>-.2?.046:.095)*sin(a),y,(y>-.2?.046:.095)*cos(a)]),.0062,5,8)
  for(let i=0;i<8;i++) {
    const a=i*PI/4,s=sin(a),c=cos(a)
    b.line(i%2?bronze:dark,[[s*.081,-.396,c*.081],[s*.091,-.212,c*.091]],.0056,4,1)
    if(!(i%2))b.oval(brass,s*.088,-.303,c*.088,.011,.019,.011,6,4)
    b.oval(dark,s*.083,-.19,c*.083,.009,.014,.009,6,4)
  }
  wax.loft(0xffda76,[[-.38,.036,.036],[-.324,.034,.034],[-.308,.031,.031],
    [-.302,.02,.02],[-.301,.003,.003]],12,6)
  b.line(dark,[[0,-.307,0],[0,-.283,0]],.004,5,1)
  const cage=b.mount(lamps[0].bail,materials.gold,'Hinged brass lantern')
  const stub=wax.mount(lamps[0].bail,materials.glint,'Beeswax',false)
  for(let i=1;i<lamps.length;i++)lamps[i].bail.add(cage.clone(),stub.clone())
}

export function createMill({world,group,materials,play}) {
  const table=world.mill,site=world.sites.mill
  const root=joint(group,'The evening of the moths')
  const lamps=[]
  const carriers=households.map(([door,step,side,start,release,scale,light],i)=>{
    const body=joint(root,names[i])
    body.visible=false
    body.scale.setScalar(scale)
    const anchor=joint(body,'Folded paper')
    anchor.rotation.y=PI
    const lamp=light?lantern(body):null
    if(lamp)lamps.push(lamp)
    return {body,anchor,i,door,step,side,start,release,scale,lamp,
      radius:.305*scale,height:1.846*scale,rest:i===3?27.35:release+2.65}
  })
  const hook=lantern(root,-58.66,2.78,-116.35)
  lamps.push(hook)
  const lanterns=lamps.map(l=>l.wick)
  const gesture={event:'bridge',age:0,release:0}
  const s={age:-1,active:false,lit:false,cancel:-1,lever:false,stance:null,
    lanterns,carriers,gesture,available,begin,close,reset,update,clearFeet,liftCamera}
  let made=false,dog=null,builder=null,nextPiece=0
  root.visible=false
  function* assemble() {
    // Layer the small figures in the quiet interval before the first
    // door opens. Their individual hinges and cloth stay for replays.
    for(const a of carriers)yield* dress(a,materials)
    dog=sheepdog(root,materials)
    guests.push({body:dog.body,radius:.229,height:.779,rest:18.3})
  }
  // Let a walker slip past a settled onlooker along the landing, including
  // the little gap beside the dog. Never push the walker off a wet step.
  const guests=carriers.slice()
  function clearFeet(player,x,z,r) {
    if(s.age<17||!root.visible)return
    let moved=false
    for(const a of guests) {
      if(s.age<a.rest)continue
      const center=a.body.position,dx=x-center.x,dz=z-center.z
      const d2=dx*dx+dz*dz,minGap=r+a.radius
      if(d2>=minGap*minGap||d2<.000001)continue
      const gap=Math.min(minGap,Math.hypot(player.x-center.x,player.z-center.z))
      if(d2>=gap*gap)continue
      const shift=gap/Math.sqrt(d2)-1
      x+=dx*shift
      z+=dz*shift
      moved=true
    }
    if(moved)return {x,z}
  }
  // Skylight over the quay leaves room to carry the camera just above
  // the nearest shoulder. A passing face need not shorten the whole arm.
  function liftCamera(eye) {
    if(s.age<17||!root.visible)return
    let lift=0
    for(const a of guests) {
      if(s.age<a.rest)continue
      const p=a.body.position,high=p.y+a.height+.139
      if(eye.y>=high)continue
      const r=Math.hypot(eye.x-p.x,eye.z-p.z)-a.radius
      lift=Math.max(lift,(high-eye.y)*range(r,1.43,.113))
    }
    eye.y+=lift
  }
  function available(p) {
    return !!site&&!!table&&(s.age<0||s.age>=30.2)&&(p.x-site.x)**2+(p.z-site.z)**2<5.6**2
  }
  function begin(p,yaw,riding,mount) {
    const arc=delta(yaw,-PI*.5),d2=(p.x-site.x)**2+(p.z-site.z)**2
    s.lever=!riding&&!!table.grip&&Math.abs(arc)<1.16&&d2<.68**2&&
      (mount.x-site.x)**2+(mount.z-site.z)**2>1.43**2
    s.stance=s.lever&&d2+arc*arc>.004**2?{x:p.x,z:p.z,yaw,goalX:site.x,goalZ:site.z,arc}:null
    gesture.event=s.lever?'mill':'bridge'
    gesture.age=s.age=gesture.release=0
    s.cancel=-1
    s.active=true
    if(!builder&&!dog)builder=assemble()
    nextPiece=0
    update(0,p)
    play('mill',site,1,1)
  }
  function close() {
    if(!s.active)return
    s.active=false
    s.cancel=0
    s.stance=null
  }
  function reset(p) {
    if(s.age>=1.4)s.lit=true
    if(s.age>=0) {
      table.pose(-1,s.lit)
      for(const a of carriers)a.body.visible=false
      if(dog)dog.body.visible=false
    }
    s.active=s.lever=false
    s.stance=null
    s.cancel=s.age=-1
    update(0,p)
  }
  function update(dt,p) {
    if(!table||!site)return
    root.visible=s.active||(p.x+50)**2+(p.z+129)**2<41*41
    if(root.visible&&!made) {
      dressLamp(lamps,materials)
      made=true
    }
    if(s.age<0)return
    if(builder&&s.age>=nextPiece) {
      if(builder.next().done)builder=null
      nextPiece=s.age+.094
    }
    s.age+=dt
    if(s.cancel>=0)s.cancel+=dt
    if(s.active&&s.age>=28.6){close();s.cancel=s.age-28.6}
    if(s.age>=30.2)s.lit=true
    if(s.age<3.17) {
      gesture.age=s.age
      gesture.release=range(s.cancel,0,.365)
      if(s.lever)gesture.grip=table.grip(s.age)
    }
    table.pose(s.age,s.lit&&s.age>=30.2)
    if(!root.visible)return
    for(const a of carriers) {
      a.body.visible=s.age>=a.start
      if(a.body.visible)animate(a,s.age,world.heightAt,p)
    }
    if(dog)dog.pose(s.age,world.heightAt,p)
  }
  return s
}
