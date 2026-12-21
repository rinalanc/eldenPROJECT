import * as THREE from 'three'
import { projectDepth, shadowBasis } from './depth.js'

// A small view from below the road records the first living surface.
// The hoof and sole are close and cast a sharp, dark shadow. The coat
// and saddle are a metre higher, so their shadows widen and fall away.
export const weightOfFigures = /* glsl */ `
  uniform highp sampler2D footprint;
  uniform mat4 fromRoad;
  uniform float shadowWeight;

  float opening(vec3 q) {
    float height = 12.*(shadowDepth(textureLod(footprint,q.xy,0.).x)-q.z);
    return smoothstep(-.065,.009,height)*(1.-smoothstep(.12,2.83,height));
  }

  float shadowOnRoad(vec3 world, vec3 n, float figure) {
    if(shadowWeight<.001 || figure>.996)return 1.;
    vec3 d = world-foot;
    if(abs(d.y)>1.1 || dot(d.xz,d.xz)>32.)return 1.;
    vec3 q = (fromRoad*vec4(world,1.)).xyz*.5+.5;
    float up = smoothstep(.079,.76,(mat3(eye)*n).y);
    float border = max(abs(q.x-.5),abs(q.y-.5));
    float reach = (1.-smoothstep(.381,.486,border))*(1.-smoothstep(.55,1.1,abs(d.y)));
    if(up*reach<.001)return 1.;
    float centre = opening(q);
    float tight = 0., loose = 0.;
    vec2 dir = vec2(.9510565,.309017);
    for(int i=0;i<6;i++) {
      vec2 tilt = vec2(-dir.y,dir.x);
      tight += opening(q+vec3(.0053*dir,0.));
      loose += opening(q+vec3(.0137*tilt,0.));
      dir = dir*.5+tilt*.8660254;
    }
    float occlusion = .23*centre+.066*tight+.062*loose;
    return 1.-.894*shadowWeight*occlusion*reach*up*(1.-figure);
  }
`

export const contactLayer = 29

export function makeContact(renderer,uniforms) {
  const pitch = 6.4/384
  const depth = new THREE.DepthTexture(384,384,THREE.UnsignedShortType)
  const plate = new THREE.WebGLRenderTarget(384,384,{
    depthTexture:depth,format:THREE.RedFormat,generateMipmaps:false
  })
  depth.name = 'The underside of the stride'
  const basis = new THREE.Matrix4()
  uniforms.fromRoad = {value:basis}
  uniforms.footprint = {value:depth}
  uniforms.shadowWeight = {value:0}
  uniforms.mounted = {value:0}
  const camera = new THREE.OrthographicCamera(-3.2,3.2,3.2,-3.2,.1,12.1)
  projectDepth(camera,renderer)
  camera.up.set(0,0,-1)
  const layer = contactLayer
  camera.layers.set(layer)
  const material = new THREE.MeshDepthMaterial({side:THREE.DoubleSide,colorWrite:false})
  const casters = [], saved = []
  let hero, mare
  function collect(o) {
    if(o.isMesh && o.castShadow && o.layers.mask && !o.userData.pivotOnly)casters.push(o)
  }
  function present(o,foot) { return o?.visible && o.position.distanceToSquared(foot)<32 }
  const dir = new THREE.Vector3(), right = new THREE.Vector3(), top = new THREE.Vector3()
  const centre = new THREE.Vector3()
  function draw(scene,light) {
    uniforms.shadowWeight.value=0
    uniforms.mounted.value=0
    if(!light || light.contact<.001)return
    if(!hero?.parent)hero = scene.getObjectByName('The wayfarer')
    if(!mare?.parent)mare = scene.getObjectByName('Rowan, the bay mare')
    if(hero?.visible && mare?.visible) {
      uniforms.mounted.value=1-THREE.MathUtils.smoothstep(
        hero.position.distanceToSquared(mare.position),.04,.53)
    }
    // The clothes can change after the first frame. Keep the live skin
    // and its accessories, skipping both hidden proxies and their children.
    casters.length=0
    if(present(hero,light.foot))hero.traverseVisible(collect)
    if(present(mare,light.foot))mare.traverseVisible(collect)
    if(!casters.length)return
    dir.set(.58*light.key.x,1.,.58*light.key.z).normalize()
    right.crossVectors(dir,camera.up).normalize()
    top.crossVectors(right,dir)
    centre.copy(light.foot)
    const x=right.dot(centre),y=top.dot(centre)
    centre.addScaledVector(right,Math.round(x/pitch)*pitch-x)
    centre.addScaledVector(top,Math.round(y/pitch)*pitch-y)
    camera.position.copy(centre).addScaledVector(dir,-5.9)
    camera.lookAt(centre)
    camera.updateMatrixWorld()
    shadowBasis(basis,camera)
    const previous = renderer.getRenderTarget()
    const shadows = renderer.shadowMap.autoUpdate
    const auto = scene.matrixWorldAutoUpdate
    const override = scene.overrideMaterial
    try {
      // Reuse the live skinned meshes, including every hoof and fold.
      // The ordinary scene pass has just refreshed their matrices.
      renderer.shadowMap.autoUpdate=false
      scene.matrixWorldAutoUpdate=false
      scene.overrideMaterial=material
      for(let i=0;i<casters.length;i++) {
        saved[i]=casters[i].layers.mask
        casters[i].layers.enable(layer)
      }
      renderer.setRenderTarget(plate)
      renderer.render(scene,camera)
      uniforms.shadowWeight.value=light.contact
    } finally {
      for(let i=0;i<casters.length;i++)casters[i].layers.mask=saved[i]
      scene.overrideMaterial=override
      scene.matrixWorldAutoUpdate=auto
      renderer.shadowMap.autoUpdate=shadows
      renderer.setRenderTarget(previous)
    }
  }
  return {draw,dispose(){material.dispose();plate.dispose()}}
}
