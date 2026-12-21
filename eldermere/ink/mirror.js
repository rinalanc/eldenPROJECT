import * as THREE from 'three'
import { projectDepth } from './depth.js'

// The mill's bounding sphere extends high over the roofs. Test the flat
// surface instead, including the bends in the brook. The water planes
// are static. Every triangle belongs to one complete box even on a seam.
function reflectionBounds(mesh) {
  const boxes=new Map()
  const point=new THREE.Vector3()
  const {index,attributes:{position}}=mesh.geometry
  mesh.updateWorldMatrix(true,false)
  for(let i=0;i<index.count;i+=3) {
    point.fromBufferAttribute(position,index.getX(i)).applyMatrix4(mesh.matrixWorld)
    const key=Math.floor(point.x/3.5)*1024+Math.floor(point.z/3.5)
    let box=boxes.get(key)
    if(!box)boxes.set(key,box=new THREE.Box3())
    box.expandByPoint(point)
    for(let k=1;k<3;k++){
      point.fromBufferAttribute(position,index.getX(i+k)).applyMatrix4(mesh.matrixWorld)
      box.expandByPoint(point)
    }
  }
  const tiles=Array.from(boxes.values())
  const whole=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
  return frustum=>{
    if(!frustum.intersectsBox(whole))return false
    for(const tile of tiles)if(frustum.intersectsBox(tile))return true
    return false
  }
}

// Each group is beyond the reflection range of the next. Project only
// the visible water level, sharing one mirror camera, texture and pass.
export function makeMirror(renderer, scene, camera, world, ink) {
  const target = new THREE.WebGLRenderTarget(4, 4, {
    colorSpace:THREE.SRGBColorSpace, generateMipmaps:false, stencilBuffer:false,
  })
  target.texture.name = 'Stillwater reflection'
  const mirror = projectDepth(new THREE.PerspectiveCamera(),renderer)
  const up = new THREE.Vector3(0,1,0)
  const sight = new THREE.Vector3()
  const eyeSpace = new THREE.Plane()
  const clipping = new THREE.Vector4(), opposite = new THREE.Vector4()
  const pools = [
    { mesh:world.group.getObjectByName('Stillwater'), x:51.53, z:-132, inner:26, outer:39 },
    { mesh:world.group.getObjectByName('Hartwater'), x:23.3, z:-139, inner:18.7, outer:23.3 },
  ].filter(pool=>pool.mesh)
  const brook = world.group.getObjectByName('Millwater')
  const stream = brook ? [{ mesh:brook, x:-50.1, z:-121, inner:15.8, outer:24.3 }] : []
  const king=world.group.getObjectByName('The wailing well')
  const well=king?[{mesh:king,x:-156.5,z:184,inner:19,outer:34}]:[]
  const flooded=world.group.getObjectByName('The Sunken See · Floodwater')
  const see=flooded?[{mesh:flooded,x:0,z:310,inner:46,outer:63}]:[]
  for(const pool of [...pools,...stream,...well,...see])pool.inView=reflectionBounds(pool.mesh)
  const frustum = new THREE.Frustum()
  const viewProjection = new THREE.Matrix4()
  const uniforms = ink.uniforms
  const material = uniforms.inkMirror
  const placeholder = material.value
  let active = false, enabled = true, keeper

  function resize(width,height,tier='High') {
    // On a downgrade release the old attachment and put the paper sampler
    // back in place. The water shader still samples it at zero mirror mix.
    enabled = tier !== 'Light'
    active = false
    material.value = placeholder
    uniforms.inkMirrorMix.value = 0
    const scale = !enabled ? 0 : tier==='Balanced' ? Math.min(.42,640/width,540/height)
      : tier==='Ultra' ? Math.min(.6,1280/width,1080/height)
      : Math.min(.53,890/width,744/height)
    target.setSize(Math.max(4,Math.round(width*scale)), Math.max(4,Math.round(height*scale)))
  }

  function render() {
    uniforms.inkMirrorMix.value = 0
    active = false
    // The hand is built after the mirror. Keep its wave packet in lockstep
    // with the pose even on paused captures and chapter recalls.
    keeper ??= scene.getObjectByName('The hand of Stillwater')
    if (keeper?.visible && keeper.userData.churn) {
      uniforms.inkOffering.value.fromArray(keeper.userData.churn)
    } else uniforms.inkOffering.value.set(-3,0,5,0)
    // From the bend in the stair the parapet hides the water, even
    // while a sliver of the valley is still visible through the arch.
    if (!enabled || !world.group.visible || world.library?.depth > .57) return
    const {x,z}=camera.position
    const south=z>149
    const west=!south && x < -25.8
    const lakeY=south ? (z>242 ? 1.063 : 3.61) : west ? .48 : -2
    const planes=south ? (z>242 ? see : well) : west ? stream : pools
    if (camera.position.y < lakeY+.045 || camera.position.y > 30 || !planes.length) return
    if(south) {
      const p=planes[0]
      if(Math.abs(x-p.x)>p.outer||Math.abs(z-p.z)>p.outer)return
    } else if(west ? x > -28.23 || x < -75 || z > -78 || z < -167
                   : x < -.2 || z > -92.7) return
    camera.updateMatrixWorld()
    viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(viewProjection,camera.coordinateSystem,camera.reversedDepth)
    let strength = 0
    for (const pool of planes) {
      pool.visible = pool.mesh.visible
      if (!pool.visible) continue
      const z = Math.abs(camera.position.z-pool.z)
      const radius = Math.hypot(camera.position.x-pool.x,west ? Math.max(0,z-23) : z)
      if (radius >= pool.outer) continue
      if (!pool.inView(frustum)) continue
      strength = Math.max(strength,1-THREE.MathUtils.smoothstep(radius,pool.inner,pool.outer))
    }
    if(west)strength *= 1-THREE.MathUtils.smoothstep(camera.position.x,-34.3,-28.23)
    strength *= 1-THREE.MathUtils.smoothstep(camera.position.y,16,30)
    if (strength < .002) return

    mirror.position.copy(camera.position)
    mirror.position.y = lakeY * 2 - camera.position.y
    camera.getWorldDirection(sight).reflect(up).add(mirror.position)
    mirror.up.copy(up).applyQuaternion(camera.quaternion).reflect(up)
    mirror.lookAt(sight)
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.near = camera.near
    mirror.far = camera.far

    // Oblique near-plane projection. The opposite corner is the far
    // frustum corner in the half-space retained by the water plane.
    eyeSpace.set(up,-lakeY-.013).applyMatrix4(mirror.matrixWorldInverse)
    const n = eyeSpace.normal
    clipping.set(n.x,n.y,n.z,eyeSpace.constant)
    const reverse=camera.reversedDepth
    opposite.set(Math.sign(n.x),Math.sign(n.y),reverse?0:1,1).applyMatrix4(camera.projectionMatrixInverse)
    const dot = clipping.dot(opposite)
    if (dot <= .0001) return
    // In the reversed 0..w volume the plane must land at z=w and
    // the opposite corner at zero. In the ordinary -w..w volume it is -w.
    clipping.multiplyScalar((reverse?-1:2)/dot)
    const e = mirror.projectionMatrix.elements
    e[2] = clipping.x
    e[6] = clipping.y
    e[10] = clipping.z + (reverse?-1:1)
    e[14] = clipping.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    uniforms.inkMirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)

    // The reflected camera is below the surface, looking through it.
    // Its down-going rays cannot reach the water. Keep the highest
    // possible horizon across the lens, plus the furthest wave sample.
    // Leave the viewport intact so the projection still lines up.
    const horizontal=(Math.abs(n.x)+n.x*e[8])/e[0]-n.z
    const horizon=n.y<-.001?.5-.5*(e[9]+horizontal*e[5]/n.y):1
    const reach=Math.ceil(target.height*(horizon+(west?.042:.089)))+3
    target.scissorTest=reach<target.height
    if(target.scissorTest)target.scissor.set(0,0,target.width,Math.max(1,reach))

    const previous = renderer.getRenderTarget()
    const shadows = renderer.shadowMap.autoUpdate
    for (const pool of planes) pool.mesh.visible = false
    material.value = placeholder
    renderer.shadowMap.autoUpdate = false
    try {
      renderer.setRenderTarget(target)
      renderer.render(scene,mirror)
    } finally {
      renderer.setRenderTarget(previous)
      renderer.shadowMap.autoUpdate = shadows
      for (const pool of planes) pool.mesh.visible = pool.visible
    }
    material.value = target.texture
    uniforms.inkMirrorMix.value = strength
    active = true
  }
  return { render, resize, get active(){return active},
    get size(){return enabled ? [target.width,target.height] : null},
    dispose:()=>target.dispose() }
}
