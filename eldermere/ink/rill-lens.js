import * as THREE from 'three'

const mix=THREE.MathUtils.lerp
const smooth=THREE.MathUtils.smoothstep
const v=()=>new THREE.Vector3()

// Local movement uses measured marks. Each cut follows an action, from the
// hand to the first shudder of the wheel, and from the palms to the boats.
export function makeRillLens(camera) {
  const start=v(),end=v(),aim=v(),prior=v()
  const original=new THREE.Quaternion()
  let page=0,phone=0,book=0
  function look(a,b,fov,u) {
    camera.position.lerpVectors(start.fromArray(a),end.fromArray(b),u)
    aim.lerpVectors(start.fromArray(a,3),end.fromArray(b,3),u)
    aim.x+=mix(a[6]||0,b[6]||0,u)*page
    camera.lookAt(aim)
    camera.fov=fov+book
  }
  const mark={
    hand:[-62.64,2.58,-114.73, -56.93,2.526,-116.19,-.55],
    grip:[-58.664,2.87,-114.76, -58.924,2.55,-115.763,.031],
    latch:[-58.514,2.814,-114.781, -58.933,2.497,-115.771,.027],
    axle:[-50.76,1.487,-112.39, -55.82,2.77,-109.6],
    falls:[-49.17,2.24,-112.67, -55.77,3.39,-109.76],
    wake:[-54.25,3.82,-112.47, -40.92,3.63,-109.79],
    flare:[-53.7,2.62,-106.08, -40.25,3.31,-115.04],
    aisle:[-50.23,2.74,-122.66, -50.018,2.53,-135.69],
    lane:[-50.62,1.91,-125.1, -49.667,1.67,-136.19],
    girl:[-48.71,1.38,-136.56, -45.37,1.391,-139.35],
    child:[-47.93,.814,-137.719, -45.731,.893,-139.364],
    palms:[-52.65,.922,-127.23, -54.51,1.09,-129.5],
    folds:[-52.73,.771,-127.52, -53.67,.741,-129.55],
    home:[-53.16,2.69,-89.41, -52.53,4.66,-114.88,-.39],
    mill:[-52.45,2.46,-90.71, -52.29,4.29,-115.39,-.31],
  }
  function move(age){
    const from=mark
    if(age<.486){
      look(from.hand,from.hand,44-1.17*smooth(age,0,.83),0)
    }else if(age<2.27){
      const a=smooth(age,.214,2.44)
      look(from.grip,from.latch,46.33-2.67*a,a)
    }else if(age<5.04){
      const x=(age-2.27)/2.77
      const a=mix(x,smooth(x,-.04,1.21),.71)
      look(from.axle,from.falls,53.71+.69*a,a)
    }else if(age<8.64){
      const a=smooth(age,4.53,9.12)
      look(from.wake,from.flare,49.41,a)
    }else if(age<11.66){
      const a=smooth(age,7.47,13.12)
      look(from.aisle,from.lane,53.74-6.11*a,a)
    }else if(age<16.177){
      const a=smooth(age,11.47,15.9)
      look(from.girl,from.child,43.11-7.59*a,a)
    }else if(age<17.53){
      const a=smooth(age,15.38,18.09)
      look(from.palms,from.folds,38.45+3.166*a,a)
    }else if(age<23.78){
      const x=(age-17.53)/6.25
      const a=smooth(x,0,1)
      const enter=smooth(x,.33,.72)
      // Both leading boats and the water-level camera fit under the arch.
      // The downstream end of the lens rises only after the last beam.
      const leave=smooth(x,.735,1.07)
      const z=-132.36+17.347*x
      const release=1-smooth(x,-.023,.26)
      camera.position.set(-51.02-.99*release-1.14*leave,1.053+.038*enter+.564*leave,z)
      aim.set(-51.41-1.26*release-1.83*leave,
        .771+.13*enter+1.09*leave,z+4.49+.87*a)
      camera.lookAt(aim)
      camera.fov=53.051+book-4.14*leave
    }else{
      const a=smooth(age,23.14,29.473)
      look(from.home,from.mill,50.75+.14*a,a)
    }
  }
  return function lens(state,vision){
    if(!state || state.age<0)return 0
    const age=state.age
    if(!state.lever && age<.486)return 0
    const cancel=state.cancel??-1
    if(cancel>.022 || !state.active) {
      if(cancel<0||cancel>.91)return 0
      // The return travels several bends. A short blink masks the cut
      // back to the player, including if they leave in mid-gathering.
      vision.closure=Math.max(vision.closure,smooth(cancel,0,.21)*(1-smooth(cancel,.306,.88)))
      if(cancel>=.254)return 0
    }
    const narrow=1-smooth(camera.aspect,.574,1.514)
    page=1-smooth(camera.aspect,.764,1.274)
    phone=1-smooth(camera.aspect,.448,.665)
    book=31*narrow+9*phone
    const a=smooth(age,0,.44)
    const before=camera.fov
    prior.copy(camera.position)
    original.copy(camera.quaternion)
    move(age)
    if(a<1){
      camera.position.lerp(prior,1-a)
      camera.quaternion.slerp(original,1-a)
      camera.fov=mix(before,camera.fov,a)
    }
    camera.updateProjectionMatrix()
    return a
  }
}
