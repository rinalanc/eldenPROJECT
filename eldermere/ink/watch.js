import * as THREE from 'three'

const {smoothstep:smooth,clamp,damp}=THREE.MathUtils
const {sin,cos,exp,abs,max,min}=Math
const vector=()=>new THREE.Vector3()

// The east and west title views frame different gaps between the peaks.
// Pick one on arrival. Crossing that terrain on foot never moves the sphere.
const ridge={x:-18.15,y:99.4,z:-305,r:27.71}
const inlet={x:105.9,y:97.8,z:-305,r:24.68}
const spire={x:-4.4,y:89,z:-305,r:26.5}
const aloft={...spire,r:24.61}
function saccade(t,from,to) {
  const k=clamp((t-from)/(to-from),0,1)
  return k*k*k*(10+k*(6*k-15))
}
export function vantage(id){
  if(id==='valley')return inlet
  if(['start','traveller','tour','wizard','horse','bridge','lookout','raven','mill','armillary'].includes(id))return ridge
  return ['glasswing','flight','choir','shrine'].includes(id)?aloft:spire
}

// Aim the sphere itself. The reflected camera and the real one both see
// the same turn, even when the player walks sideways or circles the horse.
export function makeWatch(eye,seed) {
  const w=eye.material.uniforms.watch.value
  const prior=vector(), lead=vector(), gaze=vector(), velocity=vector()
  const movement=vector(), aim=vector(), right=vector(), forward=vector()
  const up=new THREE.Vector3(0,1,0)
  let seen=false, glimpse=0, arrival, wasRite=false, previous=-1
  let notice=9, awake=0, settled=0, hold=0, torsion=0, slow=0
  let next=0, at=0, span=.6, tickX=0, tickY=0, side=1, drift=0
  // Separate the irregular, very short fixations from the continuous pursuit.
  let salt=seed>>>0
  const random=()=>((salt=(Math.imul(salt,1664525)+1013904223)>>>0)/4294967296)
  function place(p) {
    eye.position.set(p.x,p.y,p.z)
    eye.scale.setScalar(p.r)
  }
  return function follow(t,face,vision,exposed) {
    const dt=clamp(t-previous,0,.1)
    const rite=!!(vision.fly||vision.ascent||vision.inside)
    const changed=arrival!==vision.arrival
    // The eclipse uses a special position above the spire. On the cut
    // back (including an interruption), restore this journey's skyline.
    if(changed||previous<0||(wasRite&&!rite))place(vision.arrival?.sky||ridge)
    if(vision.fly&&!wasRite)place(spire)
    // The choir and bell sequences have their own camera choreography.
    // Reset when crossing the cut so the pupil never chases a teleport.
    const cut=changed||previous<0||t<previous||t-previous>.35||
              wasRite!==rite||face.distanceToSquared(prior)>36
    if(changed||previous<0||exposed<=.035){seen=false;glimpse=t}
    previous=t
    arrival=vision.arrival
    wasRite=rite
    const range=max(1,eye.position.distanceTo(face))
    const scripted=rite||vision.choir>.02||vision.eclipse>.01
    if(cut){
      prior.copy(face)
      gaze.copy(face)
      velocity.setScalar(0)
      settled=awake=hold=torsion=slow=0
      tickX=tickY=drift=0
      notice=9
      side=eye.position.x>60?1:-1
      next=t+1.73+random()*.78
    } else notice+=dt
    // Hold the distant gaze from the very first hint through the arch.
    // Spring toward the rider once, without turning away or restarting
    // pursuit while already opaque. A slow walker can stop on the bridge.
    if(!seen){
      const waiting=!scripted&&vision.air<.05
      if(waiting)notice=0
      if(exposed>.035&&(!waiting||exposed>.68||t-glimpse>2.1)){
        seen=true
        next=Math.max(next,t+1.73)
      }
    }
    movement.subVectors(face,prior)
    prior.copy(face)
    const step=1-exp(-20*dt)
    if(dt>1e-6)velocity.lerp(movement.multiplyScalar(1/dt),1-exp(-9*dt))
    // At steady speed the exponentially weighted centre lags by this much.
    // Compensate in world units, including at irregular frame intervals.
    const lag=step>.00001?dt*(1-step)/step:0
    lead.copy(face).addScaledVector(velocity,lag*.93)
    gaze.lerp(lead,step)
    aim.copy(rite?face:gaze)
    forward.subVectors(aim,eye.position).normalize()
    right.crossVectors(up,forward).normalize()
    const across=velocity.dot(right), approach=-velocity.dot(forward)
    const rate=scripted?0:smooth(vision.stride||0,.085,1.63)
    // The difference between a fast and slow response briefly constricts
    // the pupil as the traveller sets off, independent of refresh rate.
    awake=damp(awake,rate,rate>awake?12:4.1,dt)
    settled=damp(settled,rate,3.7,dt)
    const stir=max(0,awake-settled)
    slow=damp(slow,across,3.8,dt)
    // Roll the inner fibers with sustained travel. Only a decisive turn
    // earns a quick correction, so a nod or a bouncing saddle cannot
    // keep rattling the pupil around the point of fixation.
    const turn=across-slow
    const correction=turn*smooth(abs(turn),.23,.91)
    const torque=clamp(.031*slow+.045*correction,-.139,.139)
    torsion=damp(torsion,torque,7.1,dt)
    // A single long movement from the distant ridge. A second, much
    // smaller correction brings the line of sight onto the traveller.
    const seek=(1-saccade(notice,.137,.306))-.042*smooth(notice,.263,.309)*(1-saccade(notice,.333,.418))
    const snap=smooth(notice,.193,.516)*(1-smooth(notice,.638,1.48))
    if(t>=next&&seen&&!scripted){
      at=t
      span=.191+random()*.441
      next=t+span+.73+random()*2.21
      const angle=random()*Math.PI*2
      const size=.0017+.0062*random()
      tickX=cos(angle)*size
      tickY=sin(angle)*size*.67
      drift=random()-.5
    }
    const since=t-at
    const micro=saccade(since,0,.052)*(1-saccade(since,span-.061,span))*(1-.91*awake)
    const creep=micro*(since/span)*drift
    const flick=clamp(correction*.0027,-.0041,.0041)*awake
    const weight=scripted?0:1
    eye.lookAt(aim)
    eye.rotateY(weight*(side*.21*seek+micro*tickX-creep*tickY+flick))
    eye.rotateX(-weight*(.092*seek+micro*tickY+creep*tickX))
    // Iris sphincter and dilator have different response times. The air
    // crossing and the golden corona take precedence over both muscles.
    const depth=smooth(range,64,247)
    const effort=min(1,.76*awake+.51*stir+.042*abs(approach)+.11*smooth(abs(turn),2,5))
    const target=.071*seek-.059*snap-.047*effort+.062*depth-.059
    hold=cut||notice===0?target:damp(hold,target,hold>target?12.4:3.12,dt)
    w.set(weight*hold,weight*clamp(effort*.77+snap+.28*abs(seek),0,1),
          weight*(torsion-.072*side*seek+.022*side*snap),1)
  }
}
