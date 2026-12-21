import { clamp, joint, mix, range, vec } from './etch.js'
import { hartForm } from './hart-form.js'
import { crown } from './antlers.js'
import { winterBreath } from './hart-breath.js'

// The glade has its own little clock. Returning here has no bearing on the
// key, the vault, or the great bell in the city.
export function whiteHart({group,materials,world,ink,play,notice}) {
  const site=world.sites.hart
  const root=joint(group,'The white hart',site.x,site.y,site.z)
  root.rotation.y=Math.PI/2
  const form=hartForm(root,materials.hart,world.sites.hartPool.y)
  const regalia=crown(form.head,materials,ink)
  const eyes=vec()
  const breath=winterBreath(root,form.head,ink.uniforms.inkPlate)
  let phase=0,elapsed=-1,answer=0,drink=1,initial=1,readyToRing=true
  let passage=-1,clearance=0,lastDistance=-1,heldDrink=.326
  function view(id) {
    // From the high road a rider glimpses the hart at the water. Its
    // response and the passage remain for those who turn off the path.
    breath.clear()
    phase=id==='hart'||id==='hart2'?0:16.4
    answer=0
    elapsed=passage=lastDistance=-1
    clearance=0
    initial=drink=1
    readyToRing=true
  }
  function available(p) {
    if(!root.visible||elapsed>=0||passage>=0)return false
    const near=(p.x>29.95&&p.x<36.68&&p.z<-129.09&&p.z>-149.2)
    const far=(p.x>12.13&&p.x<27.18&&p.z<-129.94&&p.z>-151.6)
    return near||far
  }
  function interact() {
    initial=drink
    elapsed=0
    play('hart',site,.89,.91)
    notice('The white hart','A little cathedral stirs among the branches.')
  }
  function update(t,dt,player) {
    root.visible=player.distanceToSquared(root.position)<55*55
    if(!root.visible) {
      if(lastDistance>=0)view()
      return
    }
    let paw=0
    if(elapsed>=0) {
      elapsed+=dt
      answer=range(elapsed,0,.8)*(1-range(elapsed,14,16))
      drink=mix(initial,1,range(elapsed,0,1.984))*(1-range(elapsed,2.2,6.4))
      paw=range(elapsed,4.11,4.92)*(1-range(elapsed,4.92,5.94))
      if(elapsed>=6.1&&elapsed-dt<6.1&&readyToRing&&player.distanceToSquared(root.position)<26*26)
        notice('The hart makes way',player.x<27.2?'Ride to the far bank and pass beneath its neck.':'Pass beneath its neck to sound the bells.')
      if(elapsed>=16) {
        elapsed=-1
        phase=12.63
      }
    } else {
      phase=(phase+dt)%25.79
      drink=1-range(phase,5.01,10.83)*(1-range(phase,15.23,22.41))
      paw=.43*range(phase,10.212,11.03)*(1-range(phase,11.08,12.09))
    }
    // Give way early, even to a rider approaching at a gallop. When the
    // traveler lingers underneath, keep the path clear through the next sip.
    const across=Math.abs(player.z-site.z)
    const speed=dt>0&&lastDistance>=0?clamp((lastDistance-across)/dt,0,9.1):0
    lastDistance=across
    const path=range(player.x,30.1,31.23)*range(player.x,36.91,35.43)
    const approach=range(across-.751*speed,6.2,2.31)*path
    clearance+=clamp(approach-clearance,-.318*dt,1.31*dt)
    clearance=Math.max(clearance,range(across,4.39,1.54)*path)
    drink=Math.min(drink,1-.674*clearance)
    if(passage>=0) {
      passage+=dt
      // On the western edge the animal is still lifting when the first
      // bell rings. Carry that exact pose into the hold before settling.
      const lift=mix(heldDrink,.326,range(passage,0,.736))
      drink=Math.min(drink,mix(lift,1,range(passage,3.91,6)))
      if(passage>6)passage=-1
    }
    if(passage<0&&readyToRing&&across<.62&&player.x>30.86&&player.x<33.54&&drink<.56) {
      readyToRing=false
      passage=0
      heldDrink=Math.max(.326,drink)
      play('hartBell',site,.89,1)
      notice('Under the white hart','Six bells, and a seventh in the water.')
    }
    if(across>4.32)readyToRing=true
    const out=form.pose(t,dt,player,drink,answer,paw,range(drink,.978,1),elapsed)
    breath.update(t,dt,out)
    regalia.update(t,dt,drink,answer)
    form.head.getWorldPosition(eyes)
  }
  return {
    root,head:form.head,muzzle:form.muzzle,shrine:regalia.shrine,eyes,bells:regalia.bells,
    ready:regalia.ready,view,update,interact,available,
    dispose(){breath.dispose();regalia.dispose()},
    get drink(){return drink},get answer(){return answer},get elapsed(){return elapsed},get passage(){return passage}
  }
}
