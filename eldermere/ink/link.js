import * as THREE from 'three'

// Three's compileAsync checks each material's currentProgram. A material can
// already have several linked variants (output, morphs, shadows). Check the
// submitted programs directly so we neither miss those nor compile the rest
// of the valley. Never ask a pending program for uniforms or link status.
export async function waitForPrint(renderer, stopped = () => false, budget = 2500) {
  if (stopped() || !renderer.extensions.has('KHR_parallel_shader_compile')) return
  const source = renderer.info.programs
  if (!source?.length) return
  const gl = renderer.getContext()
  const deadline = performance.now() + budget
  const waiting = new Set(source)
  let poll = waiting.values()
  while (waiting.size && performance.now() < deadline) {
    if (stopped() || gl.isContextLost() || renderer.info.programs !== source) return
    const slice = Math.min(deadline,performance.now() + 4)
    // Continue a slow sweep at the next program, even if the first shader
    // is still compiling. Ready variants drop out of subsequent sweeps.
    while (performance.now() < slice) {
      const {done,value:program} = poll.next()
      if (done) {
        poll = waiting.values()
        break
      }
      // Three polls again only for a literal false. An invalid query can
      // leave a cached null that another pass cannot advance.
      if (!program.program || program.isReady?.() !== false) waiting.delete(program)
    }
    const delay = Math.min(10,deadline-performance.now())
    if (waiting.size && delay > 0) await new Promise(resolve => setTimeout(resolve,delay))
  }
}

// Link each common engraving program as soon as a real mesh uses it.
// The CPU can keep building the valley while the driver compiles. Match
// the lighting and colour space of the later render into the print plate.
export function linkPrint(renderer, scene, camera, press, heavens) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return null
  const submitted = new Set()
  const gl = renderer.getContext()
  const schedule = object => {
    const previous = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(press.target)
      renderer.compile(object,camera,scene)
    } finally {
      renderer.setRenderTarget(previous)
    }
    gl.flush()
  }
  press.compile()
  // Ultra prints into a linear register before resolving to the display.
  // Three selects a different program for this output colour space.
  const output = renderer.getRenderTarget()
  try {
    renderer.setRenderTarget(press.target)
    press.compile()
  } finally {
    renderer.setRenderTarget(output)
  }
  schedule(heavens.sky)
  schedule(heavens.motes)
  return object => {
    const m = object.material
    // Tracks and lamplight first enter the frame during a stride. Queue
    // those exact variants now, while the first plate is still being cut.
    if (!m?.userData?.firstRide && (!(m?.userData?.copperplate || m?.userData?.city) || m.transparent || m.alphaTest || m.defines?.ELDERMERE_PELT)) return
    // The King's spring and the town tide are etched directly in GLSL.
    // Link their mapless water programs before they crest the horizon.
    // The stone, skin and leaf fragments differ even when their vertices
    // share the same layout. Warm each once as its first mesh arrives.
    const g = object.geometry
    const stamp = [m.type, +m.transparent, m.customProgramCacheKey(), JSON.stringify(m.defines), m.side,
      +!!m.map, +!!m.vertexColors, +!!g.attributes.normal, +!!object.isInstancedMesh,
      +!!object.instanceColor, +!!object.isSkinnedMesh,
      g.morphAttributes.position?.length || 0, +!!g.morphAttributes.normal].join('/')
    if (submitted.has(stamp)) return
    submitted.add(stamp)
    schedule(object)
  }
}

// Three builds another vertex and shadow shader for every morph count.
// Group the short cloth and animal rigs into two sizes. The added slots
// have zero displacement and zero weight. Keep the original arrays alive
// because the animators hold the weights by reference.
export function shareRigs(scene, submit) {
  scene.traverse(node => {
    const shape = node.geometry
    const positions = shape?.morphAttributes?.position
    const weights = node.morphTargetInfluences
    if (!positions?.length || positions.length > 6 || !Array.isArray(weights) ||
        !shape.morphTargetsRelative || shape.morphAttributes.normal || shape.morphAttributes.color) {
      if (node.material?.userData?.firstRide || node.material?.defines?.ELDERMERE_ACTOR || node.material?.userData?.city || node.isSkinnedMesh) submit?.(node)
      return
    }
    const slots = positions.length <= 3 ? 3 : 6
    if (positions.length < slots) {
      const blank = new THREE.BufferAttribute(new Float32Array(positions[0].count * 3),3)
      while (positions.length < slots) positions.push(blank)
    }
    while (weights.length < slots) weights.push(0)
    submit?.(node)
  })
}

// Three draws two different depth plates. Only the view looking up
// from the road inherits the scene fog. Both use the same light set.
// Only borrow geometry for shader selection. No vertex data is uploaded
// or copied and no real scene objects change material, layers or pose.
export function linkShadows(renderer,scene,camera,target) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return
  const sunlight = new THREE.Scene()
  scene.traverseVisible(light=>{ if(light.isLight)sunlight.add(light.clone(false)) })
  const ordinary = new THREE.Group(), contacts = new THREE.Group()
  const variants = new Set()
  const upper = new THREE.MeshDepthMaterial({side:THREE.DoubleSide,colorWrite:false})
  const reverse = [THREE.BackSide,THREE.FrontSide,THREE.DoubleSide]
  const materials = [upper]
  function prepare(node,fromBelow=false) {
    if (!node.isMesh || !node.layers.mask || node.customDepthMaterial) return
    if (!node.castShadow && !node.userData.nearShadow) return
    const m = node.material, g = node.geometry
    if (!m || Array.isArray(m) || m.alphaTest || m.displacementMap) return
    const side = fromBelow ? THREE.DoubleSide : (m.shadowSide ?? reverse[m.side])
    const map = fromBelow ? null : (m.map || null)
    const key = [+fromBelow, side, map?.channel ?? -1, +!!node.isSkinnedMesh,
      +!!node.isInstancedMesh, +!!node.instanceColor, +!!node.morphTexture,
      ...['position','normal','color'].map(name=>g.morphAttributes[name]?.length||0)].join('/')
    if (variants.has(key)) return
    variants.add(key)
    const paint = fromBelow ? upper : new THREE.MeshDepthMaterial({side,map})
    if (!fromBelow) materials.push(paint)
    const proxy = node.isSkinnedMesh ? new THREE.SkinnedMesh(g,paint)
      : node.isInstancedMesh ? new THREE.InstancedMesh(g,paint,1)
      : new THREE.Mesh(g,paint)
    if (node.isInstancedMesh) {
      proxy.instanceColor = node.instanceColor
      proxy.morphTexture = node.morphTexture
    }
    const group = fromBelow ? contacts : ordinary
    group.add(proxy)
  }
  scene.traverse(node=>prepare(node))
  for (const name of ['The wayfarer','Rowan, the bay mare']) {
    scene.getObjectByName(name)?.traverse(node=>prepare(node,true))
  }
  const prior = renderer.getRenderTarget()
  try {
    renderer.setRenderTarget(target)
    renderer.compile(ordinary,camera,sunlight)
    renderer.compile(contacts,camera,scene)
  } finally {
    renderer.setRenderTarget(prior)
  }
  renderer.getContext().flush()
  // Keep the programs available for the later steps in the journey.
  window.addEventListener('pagehide', event=>{
    if (!event.persisted) for (const material of materials) material.dispose()
  })
}
