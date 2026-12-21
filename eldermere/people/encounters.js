import { range, vec } from './etch.js'
import { weaver } from './spider.js'
import { elder as master } from './elder.js'
import { hermit } from './hermit.js'
import { stillwater } from './stillwater.js'
import { createOrchid } from './orchid.js'
import { omens } from './omens.js'
import { procession } from './procession.js'
import { whiteHart } from './hart.js'
import { crownTurn } from './crown.js'

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)

export function encounters({group,hero,world,play,notice,materials,ink}) {
  const {cloth,hide,fur,glint,gold}=materials
  const sites=world.sites, player=hero.root.position
  const handSite=vec(44,-2,-132)
  const spider=weaver(group,fur,sites.spider,glint)
  const elder=master(group,cloth,sites.wizard)
  const penitent=hermit(group,materials.hermit,sites.hermit)
  const lake=stillwater(group,hide,handSite,gold)
  const orchid=createOrchid({parent:group,ink,site:sites.hermit})
  const reveal=omens(group,hero,elder.root,sites.spider,materials)
  const vigil=procession(group,materials,world,play)
  const hart=whiteHart({group,materials,world,ink,play,notice})
  // An actual miniature of the key hangs from the pack after the offering.
  const keepsake=lake.key.clone()
  keepsake.name='The crown key, in your keeping'
  keepsake.material=ink({color:0xffffff,vertexColors:true,side:gold.side,kind:'gold',hatch:.811,
    emissive:0xe8a944,emissiveIntensity:0})
  keepsake.position.set(.132,-.109,.139)
  keepsake.scale.setScalar(.095)
  keepsake.rotation.z=-.238
  keepsake.castShadow=keepsake.visible=false
  hero.pack.add(keepsake)

  const socket=keepsake.position.clone(),grasp=vec(),axis=vec()
  const orientation=keepsake.quaternion.clone(),parentTurn=orientation.clone()
  const keyTurner=crownTurn(group,world,hero,keepsake)
  const gesture={event:'',age:100,unlock:''}
  const state={spoken:false,rang:false,key:false,prayer:false,open:false,treasure:false,bells:false}
  let last='', since=100, offer=0, nearSpider=false, soundTime=-100, reflection=false
  let remembered=false,returning=false,memoryAge=0
  let chimeDelay=0, pendingBell=false
  const options=[
    ['wizard',sites.wizard,3.7,'Speak to the old magus'],
    ['bridge',sites.spider,16.6,'Ring the little bell'],
    ['lake',handSite,7.25,'Take the crown key'],
    ['hermit',sites.hermit,3.64,'Bow to the penitent'],
    ['vault',sites.vault,3.21,'Examine the lock'],
    ['treasury',sites.treasury,3.81,'Listen at the vault'],
    ['cathedral',sites.cathedral,6.3,'Sound the cathedral bells']
  ]
  function current() {
    if(hart.available(player))return {id:'hart',site:hart.eyes,label:'Bow to the white hart'}
    for(const [id,site,radius,label] of options) {
      if((id==='lake'&&state.key)||(id==='vault'&&state.open)||(id==='treasury'&&!state.open))continue
      if(distance(player,site)<radius)return {id,site,label:id==='vault'&&state.key?'Turn the crown key':label}
    }
  }
  function ringNote() {
    pendingBell=false
    play('chime',player,.92,1.17)
    play('spider',sites.spider,.74,.72)
  }
  function interact(which,onFoot=false) {
    const found=which?options.find(row=>row[0]===which):null
    const event=found?{id:found[0],site:found[1]}:current()
    if(!event||since<.86)return ''
    const {id,site}=event
    if(gesture.unlock)keyTurner.reset()
    gesture.unlock=''
    last=id
    since=chimeDelay=0
    pendingBell=false
    if(id==='hart')hart.interact()
    else if(id==='wizard') {
      state.spoken=true
      play('wizard',site,.9)
      notice('The old magus',state.key?'“The lock lies in the eastern hollow.”':'“Ring your bell on the bridge. She knows its voice.”')
    } else if(id==='bridge') {
      state.rang=true
      // The mounted signal is immediate. On foot the traveler reaches
      // over the left shoulder before sounding the bell.
      if(onFoot) {
        chimeDelay=.49
        pendingBell=true
      } else ringNote()
      notice('The weaver listens','She lifts a leg toward the lake road.')
    } else if(id==='lake') {
      const memory=state.key
      if(memory) {
        returning=true
        memoryAge=0
      } else {
        state.key=true
        reflection=false
        remembered=true
      }
      play('chime',site,1,.92)
      play('splash',site,.85)
      if(memory)notice('The hand of Stillwater','The lake remembers what it gave you.')
      else notice('The crown key',state.prayer?'The lock lies inside the Hollow.':'Seek the horned pilgrim on the far shore.')
    } else if(id==='hermit') {
      state.prayer=true
      play('horns',site,.87)
      notice('The penitent',state.open?'“The old city hears you now.”':state.key?'“Enter the Hollow. The iron gate is on your right.”':'“A hand on the western shore offers the crown key.”')
    } else if(id==='vault') {
      if(state.open) {
        play('chime',site,.59,.811)
        notice('The gate of three leaves','Beyond the gate, the bell is waiting.')
      } else if(state.key) {
        state.open=true
        gesture.unlock=onFoot?'foot':'mounted'
        world.openVault(onFoot?true:'mounted')
        play('vault',site,1,onFoot?1:1.49)
        notice('The gate of three leaves','The crown key turns in the lock.')
      } else {
        play('chime',site,.44,.51)
        notice('The gate is locked','An inscription names the western shore of Stillwater.')
      }
    } else if(id==='treasury') {
      state.treasure=true
      world.ringBell?.()
      play('chime',site,1,.768)
      play('horns',site,.62,.84)
      notice('A bell beneath the hill','Another answers from the cathedral.')
    } else if(id==='cathedral') {
      state.bells=true
      if(state.treasure)world.ringBell?.()
      play('cathedral',site,.89)
      notice('The bells of Eldermere',state.treasure?'Beneath the hill, the lost bell answers.':'The sound carries all the way to Stillwater.')
    }
    return id
  }
  function update(t,dt,revisiting=false) {
    since+=dt
    gesture.event=last
    gesture.age=since
    const age=since-chimeDelay
    if(pendingBell&&age>=0)ringNote()
    const answer=range(age,0,.634)*(1-range(age,1.7,3.64))
    if(state.key)offer=Math.min(1,offer+dt*.545)
    const turning=gesture.unlock&&since<(gesture.unlock==='foot'?2.94:2.27)
    keepsake.visible=turning||offer>.811&&!state.open
    if(!turning&&keepsake.parent!==hero.pack)keyTurner.reset()
    keepsake.rotation.set(0,0,-.228+.041*Math.sin(4*t))
    spider.update(t,dt,player,last==='bridge'?answer:0)
    elder.update(t,dt,player,last==='wizard'?answer:0)
    penitent.update(t,dt,player,last==='hermit'?answer:0)
    hart.update(t,dt,player)
    const shore=distance(player,handSite)
    if(shore>24)remembered=reflection=returning=false
    if(shore<19&&revisiting&&state.key&&!remembered) {
      reflection=remembered=true
      returning=false
    }
    if(!revisiting&&shore>8)reflection=false
    if(returning)memoryAge=Math.min(1,memoryAge+.545*dt)
    lake.update(t,dt,player,reflection?(returning?memoryAge:0):offer)
    orchid.update(t,dt,player,state.prayer)
    vigil(t,dt,player,state)
    const d=distance(player,sites.spider)
    if(d<13&&!nearSpider&&t-soundTime>12&&!world.skyway?.engaged) {
      nearSpider=true
      soundTime=t
      if(last!=='bridge'||since>3) play('spider',sites.spider,.69,.86)
    }
    if(d>25)nearSpider=false
  }
  function attachments(t) {
    reveal(t,last,since-chimeDelay)
    const {grip,weight,keyTurn}=hero.motion
    keepsake.material.emissiveIntensity=.012+weight*(.058+.023*Math.cos(gesture.age*5.38))
    keepsake.position.copy(socket)
    keepsake.rotation.y=0
    keepsake.scale.setScalar(.095)
    const turning=gesture.unlock&&keepsake.visible
    if(!turning)keyTurner.wait(t,keepsake.visible?range(distance(player,sites.vault),5.86,3.08):0)
    if(!turning&&(weight<=0||state.open))return
    // Convert the physical grip back to the creel's local coordinates.
    // The very same object can then slide to the strap without a reparent.
    hero.pack.worldToLocal(grip.getWorldPosition(grasp))
    keepsake.rotation.y=keyTurn*weight
    keepsake.rotation.z+=weight*(.139+.097*Math.sin(gesture.age*5.47))
    keepsake.scale.setScalar(.095+.034*weight)
    axis.set(0,.835*keepsake.scale.y,0).applyQuaternion(keepsake.quaternion)
    keepsake.position.lerp(grasp.sub(axis),weight)
    if(turning) {
      keyTurner.update(since,gesture.unlock==='foot')
      return
    }
    // During the last part of the arc the full-sized crown and its
    // miniature occupy the same pose, including on a moving hand.
    if(last==='lake'&&offer>.553&&offer<.864&&lake.root.visible) {
      const transfer=range(offer,.553,.808)*range(weight,0,.93)
      lake.root.worldToLocal(keepsake.getWorldPosition(grasp))
      lake.key.position.lerp(grasp,transfer)
      keepsake.getWorldQuaternion(orientation).normalize()
      lake.root.getWorldQuaternion(parentTurn).invert()
      lake.key.quaternion.slerp(orientation.premultiply(parentTurn),transfer)
      lake.key.scale.lerp(keepsake.getWorldScale(axis),transfer)
      if(transfer>.993&&keepsake.visible)lake.key.visible=false
    }
  }
  function view(id) {
    // Waypoints can be revisited after the key has been used. Recall the
    // offering for the chapter portrait without duplicating the inventory.
    last=''
    if(gesture.unlock)keyTurner.reset()
    gesture.unlock=''
    if(id==='vault'&&state.key)offer=1
    chimeDelay=0
    pendingBell=false
    hart.view(id)
    since=100
    reflection=id==='lake'&&state.key
    remembered=reflection
    returning=false
    memoryAge=0
  }
  return {state,current,interact,update,orchid,hart,view,gesture,attachments,releaseKey:keyTurner.reset,
    get ring(){
      if(last!=='bridge'||pendingBell)return 0
      const age=since-chimeDelay
      return chimeDelay?-1.08*Math.exp(-3.88*age)*Math.sin(26.37*age):Math.exp(-2.82*age)*Math.sin(age*25)
    },
    get bow(){return (last==='hermit'||last==='wizard'||last==='hart')?range(since,0,.716)*(1-range(since,1.08,1.92)):0}}
}
