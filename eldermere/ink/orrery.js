import * as THREE from 'three'
import { makeEmbers } from './tiny-lights.js'

const {smoothstep:smooth,lerp,clamp,damp}=THREE.MathUtils
const {sin,cos,atan2,atan,PI}=Math
const vector=(x,y,z)=>new THREE.Vector3(x,y,z)
const shortest=(a,b)=>atan2(sin(b-a),cos(b-a))

// The armillary shares one copy of the engraved iris with the sky.
// The enamel eye can open, follow a viewer and contract independently.
function makeJewel(mini,skyEye) {
  const source=skyEye.material
  const material=new THREE.ShaderMaterial({
    vertexShader:source.vertexShader,
    fragmentShader:source.fragmentShader,
    uniforms:{
      ...source.uniforms,
      watch:{value:new THREE.Vector4(0,0,0,0)},
      exposed:{value:2.03}, eclipse:{value:0}, constrict:{value:0},
      crossing:{value:new THREE.Vector4(3.11,.09,0,.19)},
    },
    transparent:true, depthWrite:true, toneMapped:false,
  })
  const eye=new THREE.Mesh(skyEye.geometry,material)
  // A fine curved wire connects the enamel ball to the roof finial.
  const arch=new THREE.CubicBezierCurve3(
    vector(17,114,-258),vector(16,135,-260),vector(6,144,-257),vector(-15,142,-252))
  const coil=new THREE.Mesh(new THREE.TubeGeometry(arch,32,.442,6,false),
    new THREE.MeshBasicMaterial({color:0xc2934d}))
  coil.name='The brass meridian'
  coil.visible=false
  mini.add(coil)
  eye.name='The eye of the instrument'
  eye.renderOrder=1
  eye.position.set(-15,142,-252)
  eye.visible=false
  mini.add(eye)
  return (camera,t,release)=>{
    const open=smooth(t,3.39,4.48)*(1-smooth(release,0,.7))
    eye.visible=coil.visible=open>.004
    coil.geometry.setDrawRange(0,36*Math.ceil(open*32))
    if(!eye.visible)return
    const glint=sin(PI*smooth(t,4.11,6.36))
    eye.scale.setScalar(open*(12.41+.74*glint))
    eye.lookAt(camera.position)
    eye.rotateY(.087*sin(1.3*t))
    eye.rotateX(.079*cos(.64*t))
    material.uniforms.eclipse.value=.075+.066*glint
    material.uniforms.constrict.value=.061*glint+.052*sin(.98*t)
  }
}

// A second, higher swing at the end of the unveiling shows the mark
// of the traveller. Then the lens moves down to the little town.
export function makeOrrery(camera,world,eye,seed,canvas) {
  const table=world.armillary
  const lens=camera.userData.tableLens || (camera.userData.tableLens=vector())
  const c=table.center
  const jewel=makeJewel(table.mini,eye)
  const lights=makeEmbers(table,seed)
  const base=vector(), framed=vector(), at=vector(), aim=vector()
  const begin=vector(), before=new THREE.Quaternion(), normal=new THREE.Quaternion()
  const up=vector(0,1,0), swivel=new THREE.Quaternion()
  const spark=vector(), bright=vector(), glimmer=vector(), lever=vector()
  const plan={value:0,open:false,t:-1,closing:-1,c,spark,bright,memory:null}
  let old=-1, last=-1, angle=0, lift=0, zoom=0, manual=0, controlled=false
  let startFov=50, frame=0, free=0, sweep=0
  // Choose a point under the cursor or the midpoint of a pinch. A thin
  // sample of vertices per mesh is enough to focus on a turret or a
  // moving pilgrim, even where a steep slope hides the valley floor.
  const pin=vector(), desired=vector(), sample=new THREE.Vector4()
  const plate=new THREE.Matrix4(), toScreen=new THREE.Matrix4()
  let picked=false, previous=-1000
  function choose(x,y) {
    if(!plan.open || plan.t<4.12 || !table.ready)return
    const box=canvas.getBoundingClientRect()
    const u=2*(x-box.left)/box.width-1, v=1-2*(y-box.top)/box.height
    plate.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    let best=3.29
    table.mini.traverseVisible(o=>{
      if(!o.isMesh)return
      const position=o.geometry?.attributes.position
      if(!position)return
      const jump=Math.max(1,Math.floor(position.count/1289))
      toScreen.multiplyMatrices(plate,o.matrixWorld)
      for(let i=0;i<position.count;i+=jump) {
        sample.set(position.getX(i),position.getY(i),position.getZ(i),1).applyMatrix4(toScreen)
        const d=sample.w
        if(d<=.1)continue
        const px=(sample.x/d-u)*camera.aspect, py=sample.y/d-v
        const loss=374*(px*px+py*py)+.176*d
        if(loss>=best)continue
        best=loss
        desired.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
      }
    })
    if(best===3.29)return
    desired.sub(c)
    desired.y=clamp(desired.y,.06,1.37)
    const extent=Math.hypot(desired.x,desired.z)
    if(extent>1.69){
      desired.x*=1.69/extent
      desired.z*=1.69/extent
    }
    desired.add(c)
    if(!picked)pin.copy(desired)
    picked=true
  }
  if(canvas) {
    canvas.addEventListener('wheel',e=>{
      if(!plan.open)return
      if(e.deltaY<0&&e.timeStamp-previous>310)choose(e.clientX,e.clientY)
      previous=e.timeStamp
    },{passive:true,capture:true})
    canvas.addEventListener('touchstart',e=>{
      if(!plan.open||e.touches.length!==2)return
      const [a,b]=e.touches
      choose((a.clientX+b.clientX)*.5,(a.clientY+b.clientY)*.5)
    },{passive:true})
  }
  function update(dt,m,height) {
    const seconds=m?.age ?? -1
    if(seconds<0){
      if(old>=0){
        lens.set(0,0,0)
        plan.value=0
        plan.memory=null
        plan.t=plan.closing=old=last=-1
        plan.open=false
        jewel(camera,-1,0)
        lights(-1,0,0)
      }
      return plan
    }
    const closing=m.closing??-1
    const age=seconds-Math.max(0,closing)
    const start=old<0 || seconds+.01<old || (last>=0&&closing<0)
    if(start) {
      bright.copy(c).y+=.23
      begin.copy(camera.position)
      before.copy(camera.quaternion)
      startFov=camera.fov
      manual=angle=lift=zoom=0
      controlled=picked=false
      previous=-1000
      frame=age
    }
    const releasing=closing>=0&&last<0
    old=seconds
    last=closing
    plan.open=m.open
    plan.memory=m
    plan.t=age
    plan.closing=closing
    const crank=m.crank
    const intro=crank?smooth(age,.05,1.37):smooth(age,.27,3.36)
    // A long return has a steady middle speed and short eases at the
    // ends so turning away from the back of the dial stays comfortable.
    const v=clamp(closing/1.564,0,1)
    const leave=v<.2 ? v*v/.32 : v>.8 ? 1-(1-v)*(1-v)/.32 : (v-.1)/.8
    const alive=plan.value=smooth(age,.2,2.35)*(1-leave)
    const face=smooth(age,1.79,5.18)
    const hands=smooth(age,3.07,4.85)
    if(!controlled && Math.abs(m.lookX)+Math.abs(m.lookY)+Math.abs(m.zoom)>.002) {
      controlled=true
      free=Math.max(age,5.64)
    }
    manual=damp(manual,controlled?1:0,3.7,dt)
    frame=lerp(age,Math.min(age,free),manual)
    angle+=shortest(angle,m.lookX||0)*(1-Math.exp(-13*dt))
    lift=damp(lift,m.lookY||0,13.2,dt)
    zoom=damp(zoom,clamp(m.zoom||0,-.6,.1),14.3,dt)

    // The entrance uses the player's actual orbit. A high arc is needed
    // when the opening view is on the far side of the instrument.
    const aspect=camera.aspect
    const portrait=1-smooth(aspect,.56,1.25)
    const phone=1-smooth(aspect,.448,.665)
    const final=smooth(frame,8.83,13.43)
    const zenith=smooth(frame,5.42,8.27)-final
    const position=table.sun.position
    at.copy(position)
    spark.copy(at)
    glimmer.copy(c)
    glimmer.y+=.23
    if(m.needle&&age>4.77&&age<10.51) {
      m.needle.getWorldPosition(aim)
      if(aim.distanceToSquared(c)<12.1)glimmer.lerp(aim,smooth(age,4.79,5.4)*(1-smooth(age,9.23,10.38)))
    }
    // A waypoint starts a new stroke. Let the lantern and lens cross
    // that gap softly even when two marks are on opposite hillsides.
    bright.lerp(glimmer,1-Math.exp(-5.13*dt))
    const study=smooth(age,2.12,4.55)*(1-zenith)*(1-manual)
    const guide=.436-.506*smooth(frame,1.42,4.82)+.844*zenith
              +.04*sin(.663*frame)-.081*sin(Math.max(0,frame-13.35)*.183)
    const yaw=guide+angle*hands-.032*study*(1-portrait)
    const pitch=clamp(.129+.144*face+.03*study+.599*zenith+
      hands*(lift+(.028-.016*study)*sin(frame*.39)),.143+.128*hands,1.549)
    const distance=4.96+.212*face+.06*zenith+1.935*study
    const near=clamp(-zoom/.6,0,1)*hands
    const toward=(1.48*smooth(pitch,.35,1.32)-.29)*near
    aim.copy(c)
    aim.x-=.229*study*(1-portrait)
    aim.y+=.54+.398*sin(PI*smooth(age,.34,4.91))-.11*face-.174*zenith-.109*study
    aim.lerp(at,.19*(1-smooth(age,2.03,5.11)))
    if (picked) {
      pin.lerp(desired,1-Math.exp(-10*dt))
      aim.lerp(pin,.97*near)
    } else {
      aim.x+=sin(yaw)*toward
      aim.z+=cos(yaw)*toward
    }
    aim.lerp(bright,.112*smooth(age,4.91,6.02)*(1-smooth(age,8.33,10.03))*(1-manual))
    const travel=distance*(1+.335*zoom*hands)
    framed.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(travel).add(aim)
    framed.y=Math.max(framed.y,c.y+1.762*hands)
    const distanceOut=Math.hypot(framed.x-c.x,framed.z-c.z)
    const rim=5.41+1.64*study
    if(distanceOut>rim) {
      framed.x=c.x+(framed.x-c.x)*rim/distanceOut
      framed.z=c.z+(framed.z-c.z)*rim/distanceOut
    }
    const area=lerp(5.53,3.94,face)+1.82*zenith+.528*study
    const span=Math.max(area,5.82/aspect)*(1+zoom*hands*.827)
    let fov=clamp(360/PI*atan(span/(2*travel)),19.6,98.8)
    if(crank&&age<4.48) {
      const hand=1-smooth(age,1.82,4.48),approach=smooth(age,.01,2.2)
      lever.set(-27.87+.36*approach,2.71+.251*approach,-137.11-1.14*approach)
      framed.lerp(lever,hand)
      lever.set(-26.31-.28*approach-(1-smooth(aspect,.764,1.274))*(.562+.1*approach)-.114*phone,2.93-.16*approach,-141.78+.46*approach)
      aim.lerp(lever,hand)
      fov=lerp(fov,44-5*approach+31*(1-smooth(aspect,.574,1.514))+9*phone,hand)
    }
    // Blend all the way back to the moving follow camera on release.
    // Avoid crossing the brass sphere on the way to either viewpoint.
    base.copy(begin).lerp(camera.position,leave)
    normal.copy(before).slerp(camera.quaternion,leave)
    const ordinary=lerp(startFov,camera.fov,leave)
    const blend=intro*(1-leave)
    const from=atan2(base.x-c.x,base.z-c.z)
    const to=atan2(framed.x-c.x,framed.z-c.z)
    // Preserve the side of travel across the ±π seam. Linear travel
    // from behind would otherwise cut straight through a turning ring.
    const delta=shortest(from,to)
    sweep=start||releasing?delta:sweep+shortest(sweep,delta)
    const bend=smooth(Math.abs(sweep),.51,1.34)
    const high=bend*sin(blend*PI)
    camera.position.lerpVectors(base,framed,blend)
    if(bend>.001 && blend>0 && blend<1) {
      const r0=Math.hypot(base.x-c.x,base.z-c.z)
      const r1=Math.hypot(framed.x-c.x,framed.z-c.z)
      const route=lerp(r0,r1,blend)
      const radius=lerp(route,clamp(route,3.63,5.21),high)
      const a=from+sweep*blend
      camera.position.x=lerp(camera.position.x,c.x+radius*sin(a),bend)
      camera.position.z=lerp(camera.position.z,c.z+radius*cos(a),bend)
    }
    camera.position.y+=high*1.46
    camera.lookAt(aim)
    if(bend>.001)normal.premultiply(swivel.setFromAxisAngle(up,sweep*blend*bend))
    camera.quaternion.slerp(normal,1-blend)
    camera.fov=lerp(ordinary,fov,blend)+high*6.25
    camera.updateProjectionMatrix()
    const focus=height*.5/Math.tan(camera.fov*PI/360)
    const depth=camera.position.distanceTo(aim)
    lens.set(alive,depth*(1/camera.near-1/camera.far),alive*smooth(age,1.46,4.23))
    jewel(camera,age,m.release??closing)
    lights(age,m.release??closing,focus,m)
    return plan
  }
  return update
}
