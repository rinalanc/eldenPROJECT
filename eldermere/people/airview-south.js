import {range,clamp,delta,mix} from './etch.js'

const {atan2,hypot,sin,cos,exp,PI,abs,sign,tanh,max}=Math

// Distances along the long glide. Hold a point in the landscape across
// the turn, then give the heading back to the pilot before the next pass.
// Signed offset places that point over one wing and the rider over the other.
// enter / hold / release / leave, x y z, offset, boom, angle of view.
// In portrait, centre the Sunken See on its outlying bell tower.
const views=[
  [ 402, 482, 552, 626,  -154,14,196,  .594,18.4,47], // king
  [ 612, 655, 666, 714,  -136,11,319,  .521,17.3,52], // bones
  [ 704, 757, 842, 922,  -160,38,421, -.468,17.8,47], // cinder
  [ 900, 933, 943,1001,  -123,25,505,  .517,18.2,49], // penitent
  [ 985,1050,1108,1191,     0,59,565,  .514,18.2,46], // moon
  [1180,1260,1404,1484,   163,34,419, -.491,18.8,45], // whale
  [1469,1493,1496,1525,    65,18,316,  .253,18.3,51], // arcade
  [1505,1552,1572,1662,     0,17,302, -.511,18.5,48,7.24,315], // drowned see
  [1656,1701,1737,1828,   154,36,187,  .493,19.2,49]  // lantern tree
]

export function southernLens() {
  const view={weight:0,yaw:0,radius:0,lift:0,side:0,focus:0,fov:0}
  const velocity={...view}
  let active=false,tracking=false,age=0
  // Critically damp each parameter. Carry its speed across a takeover
  // rather than snapping back to the heading on the first steering input.
  function follow(k,target,h,rate,decay,reset) {
    const offset=view[k]-target
    const impulse=velocity[k]+rate*offset
    view[k]=reset?target:target+(offset+impulse*h)*decay
    velocity[k]=reset?0:(velocity[k]-rate*impulse*h)*decay
  }
  return function frame(f,dt,aspect,snap) {
    const p=f.root.position
    // The connector can enter anywhere. Its station remains the old one
    // until it joins, so keep the ordinary chase camera while connecting.
    const guided=f.southern&&f.state==='glide'
    const crossing=guided||f.state==='free'||f.state==='approach'
    const w=crossing?range(p.z,-54,0):0
    if(w===0&&(snap||view.weight<.001||p.z<-72)) {
      active=false
      view.weight=velocity.weight=0
      return null
    }
    if(tracking!==guided)age=0
    if(!active||snap)age=2
    age+=dt
    tracking=guided
    // On narrow screens stack a landmark above the Glasswing. Leaving
    // the same offset as the horizontal composition would crop it.
    const narrow=range(aspect,1.59,.63)
    const width=1-.84*narrow,extra=6.82*narrow+4.91*range(aspect,.5,.36)
    let yaw=.071*width-.113*f.bank,radius=15.76+extra,lift=5.52+5.7*narrow
    let side=.54*width,focus=1.34+1.44*f.pitch+3.54*narrow,fov=50.5
    if(guided) for(const [a,b,c,d,x,y,z,skew,arm,lens,nx=x,nz=z] of views){
      const s=f.distance
      if(s<=a||s>=d)continue
      const gain=range(s,a,b)*range(s,d,c)
      const bias=skew*(1-.987*narrow)
      const dx=p.x-mix(x,nx,narrow),dz=p.z-mix(z,nz,narrow)
      const bearing=atan2(dx,dz)+bias
      // Compute the angle of depression to the subject independently
      // of the airfoil pitch. Look a little lower to leave headroom.
      const depression=atan2(p.y-.133*f.heave*f.fly-y+1.47+3.54*narrow,hypot(dx,dz)*cos(bias))
      const pitch=clamp(depression+.117+.142*narrow,.064,.901+.217*narrow)
      // The See can be directly behind us as it fades out. Continue
      // turning in the same direction even on a very narrow display.
      let angle=delta(f.heading,bearing)
      if(s>c&&abs(angle)>PI*.5&&angle*skew>0)angle-=sign(skew)*2*PI
      // As the focus passes abeam, release the turn progressively.
      // A guided scenic shot should never look back into the rider.
      const limit=1.17+.45*narrow
      if(abs(angle)>limit)angle=sign(angle)*(limit+.42*tanh((abs(angle)-limit)/.42))
      const offset=1.43-.581*range(pitch,.31,.79)+3.54*narrow
      yaw=mix(yaw,angle,gain)
      radius=mix(radius,(arm+extra)*cos(pitch),gain)
      lift=mix(lift,offset+(arm+extra)*sin(pitch),gain)
      side=mix(side,skew*6.67*width,gain)
      focus=mix(focus,offset,gain)
      fov=mix(fov,lens,gain)
    }
    // Ease off the composition on takeover. Apply the player's orbit
    // independently so steering and looking around never fight each other.
    const rate=mix(2.54,13.4,range(age,.83,2.1))
    const decay=exp(-rate*dt),init=snap||!active
    follow('weight',w,dt,6.48,exp(-6.48*dt),snap)
    follow('yaw',yaw,dt,rate,decay,init)
    follow('radius',radius,dt,rate,decay,init)
    follow('lift',lift,dt,rate,decay,init)
    follow('side',side,dt,rate,decay,init)
    follow('focus',focus,dt,rate,decay,init)
    follow('fov',fov+17.7*narrow,dt,rate,decay,init)
    active=true
    return view
  }
}

// A long orbit at speed can carry the eye past a tree before the rider
// reaches it. Anticipate the swept arm and settle slowly behind a crown.
// Unlike the nave there is no overhead stone, so lift without changing
// the horizontal footprint used for the final clearance check.
export function southernArm(world) {
  let x=Infinity,z=Infinity,angle=0,raise=0
  function minimum(x,y,z,dx,dz,n) {
    let floor=-Infinity
    for(let i=1;i<=n;i++){
      const k=i/n
      const h=world.flightFloor(x+k*dx,z+k*dz,1,y)
      floor=max(floor,y+(h+.62-y)/k)
    }
    return floor
  }
  return function clear(p,eye,phi,dt,snap) {
    const dx=eye.x-p.x,dz=eye.z-p.z
    const base=minimum(p.x,p.y,p.z,dx,dz,20)
    const required=max(0,base-eye.y)
    if(!snap&&dt>0&&hypot(p.x-x,p.z-z)<2.5) {
      const vx=(p.x-x)/dt,vz=(p.z-z)/dt
      const turn=clamp(delta(angle,phi)/dt,-2.7,2.7)
      let horizon=base
      for(let i=1;i<=6;i++){
        const t=i*.08,c=cos(turn*t),s=sin(turn*t)
        const future=minimum(p.x+vx*t,p.y,p.z+vz*t,c*dx+s*dz,c*dz-s*dx,8)
        horizon=max(horizon,future-13*t)
      }
      const want=max(0,horizon-eye.y)
      const step=(want-raise)*(1-exp(-(want>raise?10:4.6)*dt))
      raise=max(required,raise+clamp(step,-13*dt,23*dt))
    } else raise=required
    eye.y+=raise
    x=p.x;z=p.z;angle=phi
  }
}
