import * as THREE from 'three'
import { makeWindow,makeDust } from './rose.js'

const smooth=THREE.MathUtils.smoothstep
const {lerp}=THREE.MathUtils

export function makeOculus({scene,camera,heavens,people,library,plate,ink,light}){
  const {sun,rim,sky}=light
  const c=scene.children.find(n=>n.isPointLight)
  const original={sun:sun.color.clone(),sky:sky.color.clone(),ground:sky.groundColor.clone(),rim:rim.position.clone()}
  const v=ink.uniforms,u=plate.uniforms
  const study=people.library
  const gallery=library.hall||library.root
  const stream=makeWindow(gallery,u,library.windowCenter)
  const focal=makeDust(gallery,stream,library.lamps,u)
  const sunset=new THREE.Color(0xffe7b9), iron=new THREE.Color(0xbacbbc),floor=new THREE.Color(0xad7457)
  const gilt=new THREE.Color(0xffb461), ash=new THREE.Color(0x191a18), cloud=new THREE.Color(0xe39056)
  const angle=new THREE.Vector3(-.74,.34,-.26),temp=new THREE.Vector3(),target=new THREE.Vector3()
  let visited=false
  return (dt,t,state,focus)=>{
    const q=state.libraryDepth, room=library.inside
    if(!visited&&!q)return
    heavens.sky.visible=heavens.motes.visible=!room
    if(room)heavens.eye.visible=false
    if(!q){
      if(visited){
        sun.color.copy(original.sun);sky.color.copy(original.sky)
        sky.groundColor.copy(original.ground)
        rim.position.copy(original.rim)
        if(!camera.userData.tableLens.x)camera.userData.tableLens.z=0
        visited=false
      }
      return
    }
    visited=true
    const intro=study.intro??-1,age=study.turnage??-1
    const released=smooth(intro,.57,3.4)
    const page=smooth(age,.5,2.31),tree=smooth(age,3.32,6.8)
    const rise=smooth(camera.position.x,96.,110.)
    const warmth=.33+.37*Math.sin(t*2.119)+.13*Math.sin(t*4.272)
    const stroke=intro>.55?Math.exp(-1.37*(intro-.55)):0
    const pulse=Math.max(page,stroke)
    u.bookPhase.value.set(released,pulse,tree,study.press||0)
    u.readingTime.value=t
    u.deskLight.value.set(141.28,-1.714,-129.82,1.29+.56*page+.38*tree+.17*warmth)
    const head=study.leading
    u.flightLight.value.set(head.x,head.y+.28,head.z,1.25+.42*released)
    const p=people.position
    u.travelLight.value.set(p.x+.31,p.y+1.47,p.z-.61,1.15+stroke*.671+warmth*.174)
    sky.color.copy(original.sky).lerp(iron,q)
    sky.groundColor.copy(original.ground).lerp(floor,q)
    sky.intensity=lerp(sky.intensity,.733+.13*rise,q)
    sun.color.copy(original.sun).lerp(sunset,q)
    sun.intensity=lerp(sun.intensity,2.13+rise*.419+page*.342,q)
    rim.color.lerp(gilt,q)
    rim.intensity=lerp(rim.intensity,.827+.29*rise,q)
    rim.position.copy(original.rim).lerp(angle,q)
    target.set(p.x,p.y+1.5,p.z).lerp(temp.copy(camera.position),.127)
    sun.target.position.lerp(target,q)
    temp.copy(sun.target.position).addScaledVector(stream.direction,-68.)
    sun.position.lerp(temp,q)
    if(c){
      c.color.lerp(cloud,q)
      temp.set(p.x+1.11,p.y+2.08,p.z-.63)
      c.position.lerp(temp,q)
      c.intensity=lerp(c.intensity,3.12+2.183*rise+.473*warmth+stroke*2.43,q)
    }
    v.inkBasin.value.multiplyScalar(1-q)
    v.inkDistrict.value.multiplyScalar(1-q)
    v.inkAir.value=lerp(v.inkAir.value,.019,q)
    v.inkMist.value.lerp(ash,q)
    v.inkImpression.value=lerp(v.inkImpression.value,1.,q)
    scene.fog.color.copy(v.inkMist.value)
    scene.fog.density=v.inkAir.value*.767
    const lens=camera.userData.tableLens
    lens.z=lerp(lens.x>0?lens.z:0,.217-.121*page,q)
    focal.value=focus
  }
}
