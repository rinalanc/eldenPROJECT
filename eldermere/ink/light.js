import * as THREE from 'three'
import { projectDepth } from './depth.js'
import { contactLayer } from './printContact.js'
import { courts } from '../world/south/chart.js'

const smooth = THREE.MathUtils.smoothstep
export const plateLights = new WeakMap()

// The forest has several deep layers of overlapping leaves and mushroom
// caps. Let the depth test discard covered fragments before shading the
// copperplate, while respecting authored object groups and render order.
const nearestFirst = (a,b) => a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder ||
  a.z-b.z || a.material.id-b.material.id || a.materialVariant-b.materialVariant || a.id-b.id

// A wash is laid down over the whole heath, then stained locally. The
// shapes of the hills and the actual player position drive the changes,
// including when travelling across country or returning by another road.
function southernLight(scene,sun,rim,sky,lamp) {
  const mix=THREE.MathUtils.lerp
  const colour=hex=>new THREE.Color(hex)
  const original={sun:sun.color.clone(),sky:sky.color.clone(),earth:sky.groundColor.clone(),range:lamp.distance}
  const back=new THREE.Vector3(.69,.19,.81).setLength(rim.position.length())
  const wash=(dye,air,key,rim,upper,lower,powers,horizon,bank,edge,ceiling,leaf,bronze)=>({
    mist:colour(dye),air,sun:colour(key),rim:colour(rim),sky:colour(upper),earth:colour(lower),
    power:new THREE.Vector3(...powers),low:colour(horizon),high:colour(bank),edge:colour(edge),ceiling,leaf,bronze,
  })
  const plain=wash(0x394b41,.0047,0xffead0,0xf15c51,0xb4d4c9,0xe69e76,[4.3,2.11,.94],
                   0xbf3841,0x79102a,0xf45248,.47,.8,.23)
  const stains={
    king:wash(0x29453e,.0057,0xfbf6de,0x6dbeaa,0xa0c7bb,0xd48056,[4.17,1.65,.82],
              0xce3c42,0x76182e,0xf84c44,.48,.71,.29),
    willow:wash(0x292e35,.0065,0xffde9d,0x96c4d8,0x97b9cc,0xffac56,[3.96,1.35,.74],
                0xc6452a,0x352b40,0xdb5849,.29,.74,.14),
    drowned:wash(0x245360,.00635,0xf5ebd9,0x78c7bc,0x96becc,0xe1a17a,[4.09,1.58,.87],
                 0xb94948,0x70283f,0xe67956,.43,.63,.24),
    wyrm:wash(0x513e3d,.0051,0xfce8c6,0xff6335,0xd6c9c3,0xe77a4c,[4.59,2.23,.82],
              0xc1432f,0x8a473a,0xf68441,.44,.63,.47),
    whale:wash(0x365260,.0049,0xd5f5ff,0xbbd8ca,0x9dccdd,0xec9e6c,[4.18,1.91,.87],
               0xa55347,0x264958,0xadd2cc,.43,.57,.05),
    moon:wash(0x392425,.0057,0xf7dfb8,0xf46847,0xaebfcc,0xcf896d,[3.95,2.15,.79],
              0xd84349,0x621d1c,0xeb7547,.38,.87,.36)
  }
  // The riding camera reaches only one of these clearings at a time.
  // The tear, ember and offerings can therefore all use the cavern lamp.
  // Their own animation may move the focus or raise its intensity.
  const pool=(x,y,z,hex,power,range,flicker=0)=>({
    position:new THREE.Vector3(x,y,z),colour:colour(hex),power,range,flicker,scale:1
  })
  const lamps=scene.userData.southernLamps={
    king:pool(-157.17,10.42,187.49,0x72ebc5,3.3,10),
    willow:pool(154,14.18,185.4,0xff9d41,25,14,.08),
    drowned:pool(-2.48,2.08,293.64,0xffaa52,5.1,8,.13),
    wyrm:pool(-164.6,18.46,408.3,0xff6626,8,14,.09),
    whale:pool(158.35,12.95,405.22,0xffbc69,4.7,9,.11),
    moon:pool(0,55.6,562,0xffda84,83,22)
  }
  const midnight=colour(0x273a58),lunar=colour(0x9ebfe6),blue=colour(0x51728c),moonlight=colour(0xffdd95)
  const paint=Object.keys(plain).filter(key=>plain[key].isColor)
  const tone={...plain,power:plain.power.clone(),amount:0,moon:0}
  for(const key of paint) tone[key]=plain[key].clone()
  function update(t,p,amount,field,ink) {
    if(tone.amount) {
      sun.color.copy(original.sun)
      sky.color.copy(original.sky)
      sky.groundColor.copy(original.earth)
      lamp.distance=original.range
    }
    tone.amount=amount
    if(!amount)return
    tone.power.copy(plain.power)
    tone.air=plain.air
    tone.ceiling=plain.ceiling
    tone.leaf=plain.leaf
    tone.bronze=plain.bronze
    tone.moon=0
    for(const key of paint) tone[key].copy(plain[key])
    for(const {id,x,z} of courts) {
      const d=Math.hypot(x-p.x,z-p.z)
      if(d>=146)continue
      const w=1-smooth(d,44,146),local=stains[id]
      for(const key of paint) tone[key].lerp(local[key],w)
      tone.power.lerp(local.power,w)
      tone.air=mix(tone.air,local.air,w)
      tone.ceiling=mix(tone.ceiling,local.ceiling,w)
      tone.leaf=mix(tone.leaf,local.leaf,w)
      tone.bronze=mix(tone.bronze,local.bronze,w)
      if(id==='moon')tone.moon=w
      if(d>=85)continue
      const l=lamps[id]
      const flicker=.62*Math.sin(8.37*t)+.38*Math.sin(13.26*t)
      lamp.position.copy(l.position)
      lamp.distance=l.range
      lamp.color.copy(l.colour)
      lamp.intensity=l.power*l.scale*(1+l.flicker*flicker)*(1-smooth(d,59,85))
    }
    const seal=scene.userData.nightfall
    const night=(seal?.night||0)*tone.moon
    if(night>.001){
      tone.sun.lerp(lunar,.89*night)
      tone.rim.lerp(moonlight,.876*night)
      tone.sky.lerp(blue,.746*night)
      tone.mist.lerp(midnight,.97*night)
      tone.power.x*=1-.276*night
      tone.power.y*=1+(.479+.71*seal.flare)*night
      tone.power.z*=1-.149*night
    }
    // The iron mouth of the gate catches a pool of firelight and
    // the last colours of the sky beyond the arch.
    const entrance=smooth(p.z,7,29)*(1-smooth(p.z,43,65))*(1-smooth(p.y,14,30))
    if(entrance>0){
      lamp.position.set(.4,11.87,40.1)
      lamp.distance=15.8
      lamp.color.setHex(0xffb953)
      lamp.intensity=(22+1.6*Math.sin(4.32*t)+1.42*Math.sin(5.4*t))*entrance
      tone.power.y+=1.36*entrance
    }
    // Keep both sides of the saddle legible. The pale key falls across
    // the face of each monument, the lower return catches its far edge.
    sun.color.lerp(tone.sun,amount)
    sun.intensity=mix(sun.intensity,tone.power.x,amount)
    rim.color.lerp(tone.rim,amount)
    rim.position.lerp(back,amount)
    rim.intensity=mix(rim.intensity,tone.power.y,amount)
    sky.color.lerp(tone.sky,amount)
    sky.groundColor.lerp(tone.earth,amount)
    sky.intensity=mix(sky.intensity,tone.power.z,amount)
    ink.inkMist.value.lerp(tone.mist,amount)
    // Fog over the old valley is lit from the abbey. The southern
    // weather takes over above the gate, as it does on the road.
    ink.inkLoft.value.x*=1-.93*amount
    ink.inkAir.value=mix(ink.inkAir.value,tone.air,amount)
    ink.inkBasin.value.w=mix(ink.inkBasin.value.w,.21,amount)
    ink.inkImpression.value=mix(ink.inkImpression.value,.96,amount)
    field.district.x=mix(field.district.x,tone.leaf,amount)
    field.district.w=tone.bronze*amount
    field.haze*=1-amount
  }
  return {tone,update}
}

export function makeLight(scene, renderer, ink) {
  const sun = new THREE.DirectionalLight(0xffebc7, 3.17)
  const rim = new THREE.DirectionalLight(0xe84953, 1.22)
  const sky = new THREE.HemisphereLight(0xf3eed8, 0xc8aaa0, 1.05)
  const caveLamp = new THREE.PointLight(0x75bc87, 0, 13)
  sun.name = 'Late sun'
  sun.castShadow = true
  rim.name = 'Red horizon'
  rim.position.set(-3,.8,-2)
  caveLamp.position.set(59,2,-158)
  const span = 21
  const ortho = projectDepth(sun.shadow.camera,renderer)
  Object.assign(ortho, { left:-span, right:span, top:span, bottom:-span, near:1, far:115 })
  ortho.updateProjectionMatrix()
  // One texel covers 2 cm in the walking view. Keep its bias tied to
  // that distance so the shadow starts under the sole, even at the table.
  const pixels = Math.min(2048,renderer.capabilities.maxTextureSize)
  const pitch = 2*span / pixels
  sun.shadow.mapSize.set(pixels,pixels)
  sun.shadow.normalBias = .87*pitch
  sun.shadow.bias = -.64*pitch/(ortho.far-ortho.near)
  sun.shadow.radius = 1.47
  sun.shadow.intensity = .93
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  // Keep the light count constant across the ground and main views.
  // Otherwise Three requests a fresh depth variant on the next frame.
  // The ground pass still draws only depth and keeps shadow updates off.
  for (const light of [sun,rim,sky,caveLamp]) light.layers.enable(contactLayer)
  scene.add(sun,sun.target,rim,sky,caveLamp)
  scene.fog = new THREE.FogExp2(0x101014,.018)
  const forest = new THREE.Color(0x101012)
  const river = new THREE.Color(0x405c50)
  const arch = new THREE.Color(0x231416)
  const moss = new THREE.Color(0x75bc87), gilt = new THREE.Color(0xffba68)
  const grove = new THREE.Color(0x29271d)
  const crest = new THREE.Color(0x374038)
  const distance = new THREE.Color(0x435748)
  const vespers = new THREE.Color(0x1b3637)
  const silver = new THREE.Color(0x75c2b1)
  const lantern = new THREE.Vector3()
  const ax = new THREE.Vector3(-.60, .84, -.36).normalize()
  const side = new THREE.Vector3(0,1,0).cross(ax).normalize()
  const up = ax.clone().cross(side)
  const aim = new THREE.Vector3()
  const state = { opening:0, valley:0, cave:0, city:0 }
  const south=southernLight(scene,sun,rim,sky,caveLamp)
  state.south=south.tone
  // The same light direction drives the last stroke at the edge of
  // a figure. Its screen direction changes when the camera orbits.
  const field = {
    sun, town:ink.cityLight, time:0, haze:0, contact:0, hollow:0,
    key: new THREE.Vector3(),
    foot: new THREE.Vector3(),
    district: new THREE.Vector4()
  }
  plateLights.set(scene,field)
  const east = new THREE.Vector3(.824,.501,.362).normalize()
  const west = new THREE.Vector3(-.962,.267,-.103).normalize()
  const evening = rim.position.clone()
  const sideLight = new THREE.Vector3(-.79,.54,.48).normalize()
  const lowSun = new THREE.Vector3(-.84,.58,-.54).normalize()
  const glow = new THREE.Color(0xffcc86)
  const shade = new THREE.Color(0x120e0b)
  const dusk = new THREE.Color(0x422b26)
  const hearth = new THREE.Color(0xff963e)
  const smoke = new THREE.Color(0x392222)
  const quartz = new THREE.Vector3(54.83,.61,-152.56)
  const mineral = new THREE.Color(0x73e2bd)
  const copper = new THREE.Color(0xf96e38)
  const deepGreen = new THREE.Color(0x0f211d)
  const reflected = new THREE.Vector3(-1.06,.04,-.41).setLength(evening.length())
  const seam = new THREE.Vector3(-.91,.62,-.37).normalize()
  const slope = new THREE.Vector3(), cross = new THREE.Vector3(), tilt = new THREE.Vector3()
  const vertical = new THREE.Vector3(0,1,0)
  let nearFirst = false, lastSpan = span
  function follow(p,table,road) {
    // Lock the light-space origin to whole texels, avoiding traveling noise
    // on the shaded side of tree trunks and minuscule window tracery.
    const k = table?.value || 0
    const size = THREE.MathUtils.lerp(span,3.09,k)
    if (size!==lastSpan) {
      // One shadow map serves both the valley and its miniature. Tighten
      // its projection down to the diameter of the open brass drum.
      Object.assign(ortho,{left:-size,right:size,top:size,bottom:-size})
      ortho.updateProjectionMatrix()
      sun.shadow.normalBias = .87*pitch*size/span
      sun.shadow.bias = -.64*pitch*size/span/(ortho.far-ortho.near)
      lastSpan=size
    }
    const step = size * 2 / sun.shadow.mapSize.x
    aim.set(p.x,p.y+2.1+road*3.4,p.z-4.+road*9.)
    if (k>0||road>0) {
      if(k>0)aim.lerp(table.c,k)
      slope.lerpVectors(ax,road>0?lowSun:sideLight,road||k).normalize()
      cross.crossVectors(vertical,slope).normalize()
      tilt.crossVectors(slope,cross)
    }
    const left=k||road?cross:side, top=k||road?tilt:up
    const sx = left.dot(aim), sy = top.dot(aim)
    aim.addScaledVector(left, Math.round(sx/step)*step-sx)
    aim.addScaledVector(top, Math.round(sy/step)*step-sy)
    sun.target.position.copy(aim)
    sun.position.copy(aim).addScaledVector(k||road?slope:ax,69)
  }
  function update(t,p,focus,vision) {
    const k = -p.z
    const high = state.air = vision.air || 0
    const choir = state.choir = vision.choir || 0
    const ground = 1-high
    const canopy = high < .3 && k < (nearFirst ? 43 : 39)
    if (canopy !== nearFirst) {
      renderer.setOpaqueSort(canopy ? nearestFirst : null)
      nearFirst = canopy
    }
    state.opening = Math.max(high,smooth(k,16,38))
    state.bridge = ground*(1-smooth(Math.abs(k-82),7,19))
    state.city = smooth(k,176,220)
    state.valley = smooth(k,72,108) * (1 - state.city)
    state.cave = ground * smooth(k,145,154) * (1 - smooth(k,175,186)) * smooth(p.x,33,47)
    state.lake = ground * smooth(p.x,20,37) * (1-smooth(Math.abs(k-132),12,24))
    const glade=vision.glade
    state.hart=vision.fly||vision.inside?0:ground*(glade?.weight||0)
    state.hermit=ground*smooth(p.x,51,63)*(1-smooth(Math.abs(k-132),8,16))
    state.overlook=ground*state.valley*(1-smooth(p.x,6,29))*(1-state.hart)*(1-smooth(k,158,193))
    state.keeper=state.lake*(1-state.hermit)*(1-state.hart)*(1-state.cave)
    const table=vision.orrery
    state.memory=table?.memory
    const rill=state.rill=vision.rill
    // From horseback the arch hides the heath until the saddle clears.
    // A high flight sees the entire valley a good hundred metres sooner.
    const road=Math.max(smooth(p.z,6.5,58),high*smooth(p.z,-99,-6))
    follow(rill?.lens>.35?rill.camera.position:p,table,road)
    const dim = 1 - Math.max(.91*state.cave,.52*state.lake)
    sun.intensity = (3.04 - state.city * .45) * dim
    rim.intensity = (1.21 + 1.54 * state.opening - .97 * state.valley) * dim
    sky.intensity = (1.20 + .20 * state.valley) * (.34 + .66 * dim)
    sun.intensity *= 1 - .47 * vision.eclipse
    rim.intensity *= 1 + .63 * vision.eclipse
    rim.color.setHex(0xe84953).lerp(gilt,vision.eclipse*.98 + vision.after*.19)
    sky.intensity *= 1 - .56 * vision.eclipse
    const treasury = smooth(p.x,60,69)
    // Keep the point light in front and to the left of the swinging bronze.
    // A source on the bell's skin would bleach the carved triple-ring device.
    caveLamp.position.set(59+12.11*treasury,2-.86*treasury,-158-6.76*treasury)
    caveLamp.color.copy(moss).lerp(gilt,treasury)
    caveLamp.intensity = (43 - 12*treasury + (1.08+Math.sin(6.18*t))*1.89) * state.cave
    if (state.hart>.001) {
      // Both encounters are geographically separate. Reuse the lamp so
      // the remainder of the world pays for only one moving point light.
      const {muzzle,light,answer}=glade
      caveLamp.position.set(muzzle.x-1.21,muzzle.y+1.71,muzzle.z-.79)
      caveLamp.color.copy(gilt)
      caveLamp.intensity=state.hart*(2.79+light*14.1)
      rim.color.lerp(gilt,state.hart*(.62+.31*answer))
      rim.intensity *= 1+state.hart*.43
      sun.intensity *= 1-state.hart*.16
    }
    if (high > .001) {
      rim.color.lerp(gilt,high*.76).lerp(silver,.79*choir)
      rim.intensity = THREE.MathUtils.lerp(rim.intensity,2.17+.41*choir,high)
      sun.intensity = THREE.MathUtils.lerp(sun.intensity,3.31-1.59*choir,high)
      sky.intensity *= 1-.31*choir
      // The same lantern that illuminates the pools is free at altitude.
      if (vision.flight?.active) {
        caveLamp.position.set(p.x,p.y+.76,p.z)
        caveLamp.color.copy(gilt)
        caveLamp.intensity = high*(1.4+.35*vision.flight.heave)
      } else if (choir>.001) {
        caveLamp.position.set(42.31,77.6,-258.92)
        caveLamp.color.copy(gilt).lerp(silver,.51*choir)
        caveLamp.intensity = choir*(64+76*vision.chime)
      }
    }
    const moth = vision.flight
    if (moth?.awake>.01 && moth.head && p.y<21 && k>233 && p.x>27) {
      // At the low berth a small reflected light stirs in the folds
      // of the velvet collar and catches the rider as they climb.
      const awake = smooth(moth.awake,.01,.54)*(1-smooth(p.y,13.,21.))
      moth.head.getWorldPosition(lantern)
      lantern.x-=.82
      lantern.y+=1.47
      lantern.z+=.28
      if (caveLamp.intensity<.02)caveLamp.position.copy(lantern)
      else caveLamp.position.lerp(lantern,awake)
      caveLamp.intensity=THREE.MathUtils.lerp(caveLamp.intensity,4.53+.79*Math.sin(t*3.11),awake)
      caveLamp.color.lerp(gilt,awake)
      rim.color.lerp(gilt,.41*awake)
    }
    const uniforms = ink.uniforms
    uniforms.inkClock.value = t
    uniforms.inkLoft.value.set(high,choir)
    uniforms.inkFocus.value = 660 / focus
    uniforms.inkBasin.value.set(state.keeper,state.hermit,state.overlook,1-state.opening)
    uniforms.inkDistrict.value.set(
      ground*(1-smooth(Math.abs(k-54),4,14)),
      state.bridge,
      state.city, Math.max(state.cave,state.lake,.48*state.hart))
    uniforms.inkAir.value = .035 - .014 * state.opening - .0161 * state.valley + .047 * state.cave + .025*state.lake
    uniforms.inkMist.value.copy(forest).lerp(arch,state.opening).lerp(river,state.valley)
    uniforms.inkMist.value.lerp(crest,state.overlook)
    uniforms.inkMist.value.lerp(forest,Math.max(state.lake,state.cave))
    uniforms.inkMist.value.lerp(forest,vision.eclipse*.58)
    uniforms.inkMist.value.lerp(grove,state.hart)
    uniforms.inkAir.value=THREE.MathUtils.lerp(uniforms.inkAir.value,.0143,state.hart)
    if (high>.001) {
      uniforms.inkDistrict.value.z *= 1-high*.58
      uniforms.inkAir.value=THREE.MathUtils.lerp(uniforms.inkAir.value,.00543,high)
      uniforms.inkMist.value.lerp(distance,high).lerp(vespers,choir)
    }
    if(rill?.weight>.001){
      const village=rill.weight
      const on=rill.lit
      sky.intensity*=1-.346*village
      sun.intensity*=1-village*(.28+.092*on)
      rim.color.lerp(gilt,village*(.36+.27*on))
      rim.intensity*=1-.24*village
      caveLamp.color.copy(hearth)
      caveLamp.position.copy(rill.lamp)
      caveLamp.intensity=rill.power*village
      uniforms.inkMist.value.lerp(dusk,village).lerp(smoke,village*on)
      uniforms.inkAir.value=THREE.MathUtils.lerp(uniforms.inkAir.value,.0192,village)
    }
    if (table?.value>0) {
      const amount=table.value
      const dawn=smooth(table.t,2.37,4.07)
      const level=.27*Math.sin(table.t*3.36)+.15*Math.sin(table.t*5.13)
      const lamp=table.spark
      caveLamp.position.copy(lamp)
      caveLamp.position.x-=.18
      caveLamp.position.y+=.31
      caveLamp.position.z+=.19
      lantern.copy(table.c)
      lantern.x+=.59
      lantern.y+=1.52
      lantern.z-=.11
      lantern.lerp(table.bright,.199)
      caveLamp.position.lerp(lantern,dawn)
      caveLamp.intensity=amount*(4.86+level-2.93*dawn)
      caveLamp.color.copy(glow)
      sun.intensity*=1-(.22+.137*dawn)*amount
      uniforms.inkDistrict.value.w=.392*dawn*amount
      rim.color.lerp(silver,.63*amount)
      rim.intensity*=1-.11*amount
      sky.intensity*=1-.475*amount
      uniforms.inkMist.value.lerp(shade,amount)
      uniforms.inkAir.value=THREE.MathUtils.lerp(uniforms.inkAir.value,.072,amount)
    }
    uniforms.wingLight.value.set(moth?.wingbeat||0,moth?.awake||0,choir,t)
    const district=uniforms.inkDistrict.value
    const impression=Math.max(1-state.opening,district.x,state.bridge,state.keeper,state.hermit,
      state.overlook*(1-smooth(k,123,150)),.26*(1-smooth(k,127,149)))
    // Keep the engraving continuous between the compositions, including
    // the approach to town. The armillary, mill and flight have their
    // own plates and ease out of the ground lighting as before.
    const weight=uniforms.inkImpression.value=Math.max(.87,impression)*ground*
      (1-state.cave)*(1-state.hart)*(1-(rill?.weight||0))*(1-(table?.value||0))
    const woods = 1-state.opening
    sky.intensity*=1-weight*(.17+.079*woods-.09*state.city)
    sun.intensity*=1+weight*(.21+.083*woods-.082*state.city)
    rim.intensity*=1+weight*(.21+.23*woods)
    // Eastern light on the towers, reflected back onto moving cloth.
    // The western light still casts shadows under the canopy.
    const eastern = state.city*ground
    rim.position.copy(evening).normalize().lerp(east,eastern).setLength(evening.length())
    uniforms.inkMist.value.multiplyScalar(1-weight*(.19+.12*woods-.107*state.city))
    field.key.subVectors(sun.position,sun.target.position).normalize()
      .lerp(west,district.x).lerp(east,eastern).normalize()
    field.foot.copy(p)
    field.district.set(woods, state.city, district.x, state.bridge)
    const nave = smooth(k,224,233)*(1-smooth(Math.abs(p.x),6,12))
    field.time = t
    field.haze = (woods + state.city*(1-nave))*ground*weight
    field.hollow = ground*smooth(p.x,35,44)*(1-smooth(p.x,68,78))
      *smooth(k,132,146)*(1-smooth(k,180,193))
    // At the mouth the rider still stands in the last pool of red light
    // from outside. The first quartz fan throws a cold light across it.
    // Leave the fork, the doorway and the bell to their own lamp.
    if (k>142 && k<160 && !vision.fly && !vision.inside) {
      const opening=ground*smooth(k,142,146.82)*(1-smooth(k,153,160))
        *(1-smooth(Math.abs(p.x-58),3.24,5.27))*(1-smooth(p.y,-.48,1.68))
      if (opening>0) {
        const within=smooth(k,147.6,153.9)
        const mix=THREE.MathUtils.lerp
        sky.intensity=mix(sky.intensity,.193+.12*within,opening)
        sun.intensity=mix(sun.intensity,1.52-.96*within,opening)
        rim.position.lerp(reflected,opening)
        rim.color.lerp(copper,opening)
        rim.intensity=mix(rim.intensity,3.05-1.92*within,opening)
        // Reuse the lamp. Lift it away from the saddle and fade it
        // through shadow while crossing to the second pool.
        const crossing=opening*(1-opening)
        caveLamp.position.lerp(quartz,opening)
        caveLamp.position.y+=.81*within*opening+8.4*crossing
        caveLamp.color.lerp(mineral,opening)
        caveLamp.intensity=mix(caveLamp.intensity,83-37*within,opening)*(1-3.14*crossing)
        // Keep low mist on the path, with deep ink above the lode.
        uniforms.inkBasin.value.x*=1-.71*opening
        uniforms.inkBasin.value.w=(.39-.21*within)*opening
        uniforms.inkAir.value=mix(uniforms.inkAir.value,.051,opening)
        uniforms.inkMist.value.lerp(deepGreen,opening)
        uniforms.inkImpression.value=mix(weight,.967-.064*within,opening)
        field.key.lerp(seam,opening).normalize()
        // Cool stitches on the hood, broken copper across the flank.
        field.district.x=opening
        field.district.w=.443*opening
        field.hollow*=1+(.661-.39*within)*opening
      }
    }
    field.contact = vision.fly || vision.inside || vision.flight?.active ? 0
      : ground*(1-(table?.value||0))*(.81+.19*state.city)
    south.update(t,p,road,field,uniforms)
    state.impression=uniforms.inkImpression.value
    scene.fog.color.copy(uniforms.inkMist.value)
    scene.fog.density = uniforms.inkAir.value * .77
    return state
  }
  return { sun, rim, sky, state, update }
}
