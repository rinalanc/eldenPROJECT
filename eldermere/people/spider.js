import { range, damp, joint, dice, clamp } from './etch.js'
import { Articulation } from './bestiary-rig.js'
import { GuardHairs } from './weaver-coat.js'
import { legs } from './weaver-limbs.js'
import { mask } from './weaver-mask.js'
import { stays } from './weaver-silk.js'

const { sin, cos, exp, max, atan2 } = Math
const bell=x=>exp(-x*x)

export function weaver(parent,mat,site,eyeMat=mat) {
  const root=joint(parent,'The listener at the gate',site.x,site.y,site.z)
  const shell=new Articulation(),coat=new GuardHairs(),rand=dice(529)
  const {head,tail,details}=mask(shell,root,eyeMat,rand,coat)
  const settle=legs(shell,rand,coat)
  const body=shell.bind(root,mat,'Velvet limbs',2.5)
  coat.bind(root,body,eyeMat)
  const silk=stays(root)
  let attention=0,turn=0,nod=0,weight=0,lift=0,fold=0,call=0,ring=20,previous=0
  function update(t,dt,player,answer=0) {
    const dx=player.x-site.x,dz=player.z-site.z,d=Math.hypot(dx,dz)
    root.visible=d<90
    if(!root.visible)return

    // Keep the delayed on-foot bell in sync with the mounted cue. The
    // claw rises after the jolt of recognition and settles toe first.
    if(answer>.001&&(previous<=.001||previous-answer>.29))ring=0
    previous=answer
    ring+=dt
    const shake=bell((ring-.283)*4.91),lean=bell((ring-.591)*3.01)
    const watch=range(d,27,5)*(.38+.62*range(dz,-5,7))
    const overhead=range(d,15,3)
    attention=damp(attention,watch,2.9,dt)
    call=damp(call,answer,7.4,dt)
    lift=damp(lift,range(ring,.314,1.096)*(1-range(ring,2.063,3.42)),7.81,dt)
    fold=damp(fold,range(ring,.414,1.261)*(1-range(ring,1.912,3.217)),8.11,dt)

    // The front of the shield tracks the traveller. The abdomen follows
    // with a delay, hanging low when the right foot releases its load.
    const aim=clamp(atan2(dx,max(4.6,dz)),-.53,.53)
    const breath=.066*sin(1.261*t)+.019*sin(2.413*t+.29)
    const still=1-.88*attention
    const scan=.044*sin(.727*t+.49)+.021*sin(1.17*t-.313)
    turn=damp(turn,scan*still+aim*attention+.173*lift,3.78+4.03*shake,dt)
    nod=damp(nod,.119+.133*attention+.12*overhead+.138*call-.092*shake,4.77,dt)
    weight=damp(weight,lift+.34*lean,4.64,dt)
    head.rotation.set(nod+.127*breath,turn,-.049*weight+.017*cos(.681*t),'YXZ')
    // Follow the turn over the lip of the arch. The far palp sweeps
    // back towards the stone as the front foot is unweighted.
    const reach=.959*turn*turn+.19*weight
    head.position.set(-.124+.036*sin(.681*t)-.287*weight,.014+breath-.137*attention+.19*shake-.087*lean,
      .017+.049*cos(.594*t)+.297*attention+.431*overhead+.479*call-.148*shake+reach)
    tail.rotation.set(.027*sin(t*1.097)+.046*attention,-.211*turn,.034*weight,'YXZ')
    tail.position.set(-.072-.133*weight,.017+.062*sin(1.261*t-.584)-.167*weight,.26*head.position.z)
    const tremor=shake+.336*bell((ring-1.585)*6.38)
    details(t,nod,turn,attention,tremor,call)
    settle(head,t,attention+lean,lift,fold)
    silk(t,d,ring)
  }
  return {root,update}
}
