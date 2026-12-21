import * as THREE from 'three'
import { makeVotives } from './votives.js'
import { makeKindling } from './kindling.js'
import { makeRillLens } from './rill-lens.js'

const smooth=THREE.MathUtils.smoothstep

// After the sluice opens, walking away releases the camera but leaves the
// neighbours to finish their work. Only the mechanism needs a close view.
export function makeRill(scene,camera,world,ink) {
  const mill=world.mill
  const group=new THREE.Group()
  group.name='Lantern night'
  group.visible=false
  scene.add(group)
  const lens=makeRillLens(camera)
  const fire=makeKindling(group,mill,ink)
  const lights=makeVotives(group,mill,ink)
  const wheel=ink.uniforms.inkWheel.value
  const p=new THREE.Vector3()
  const view={weight:0,lit:0,age:-1,state:null,lens:0,camera,lamp:p,power:0,candles:lights.points}
  let on=false
  return function update(t,height,vision,state) {
    const s=view.age=state.age
    view.state=state
    view.lens=lens(state,vision)
    const here=camera.position
    const x=here.x+50,y=here.y-2,z=Math.max(0,Math.abs(here.z+123)-18)
    const d=Math.hypot(x,y*1.29,z)
    const weight=view.weight=(1-smooth(here.x,-35.41,-28.23))*(1-smooth(d,18.72,28.51))*(1-(vision.orrery?.value||0))
    view.lit=s>=0?smooth(s,1.13,6.27):+state.lit
    const rise=s>=0?smooth(s,1.13,2.417):+state.lit
    wheel.set(mill.wheel.x,mill.wheel.z,s,rise)
    group.visible=weight>.001
    if(!group.visible&&!on)return view
    on=group.visible
    const focal=height*.5/Math.tan(camera.fov*Math.PI/360)
    if(on)lights.update(state,t,fire)
    else for(const ripple of ink.uniforms.inkVotives.value)ripple.w=0
    fire.update(state,t,weight,focal,here.z)
    const a=mill.sluice
    p.set(a.x+.15,a.y+.324,a.z-.66)
    let power=3.47
    if(s>=.486&&s<2.27){
      p.x+=.41
      p.z+=1.129
      power=.813
    }
    if((s>=2.27&&s<5.04) || s>=23.78){
      p.copy(mill.wheel)
      p.x+=s>=23.78?2.14:1.27
      p.z+=s>=23.78?1.77:-1.41
      power=s>=23.78?32.14:11.3
    }else if(s>=5.04&&s<8.64 || s<0&&state.lit) {
      p.copy(mill.hearths[0])
      p.y+=.83
      power=19.85
    }else if(s>=8.64){
      if(s<11.66)p.copy(fire.lampEnds[0])
      else if(s<16.177)p.copy(lights.points[1])
      else p.copy(lights.points[4])
      p.x+=.189
      p.y+=.25
      power=1.27
    }
    view.power=power*(.913+.084*Math.sin(8.23*t)+.073*Math.sin(12.33*t))
    return view
  }
}
