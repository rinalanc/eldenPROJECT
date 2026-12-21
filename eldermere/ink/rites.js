import * as THREE from 'three'
import { seeded } from './nib.js'
import { makeFlight } from './flight.js'
import { makeHeights } from './heights.js'
import { makeScales } from './scales.js'
import { makeChoir } from './choir.js'
import { makeOrrery } from './orrery.js'
import { makeRill } from './rill.js'

const smooth = THREE.MathUtils.smoothstep
const segment = (x,a,b,c,d) => smooth(x,a,b) * (1-smooth(x,c,d))
const vec = (x, y, z) => new THREE.Vector3(x,y,z)

function makeCorona(eye) {
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    uniforms:{ time:{ value:0 }, rise:{ value:0 }, pulse:{value:0} },
    vertexShader:/* glsl */ `
      varying vec2 dial;
      void main() {
        dial = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      varying vec2 dial;
      uniform float time;
      uniform float rise;
      uniform float pulse;
      float pen(float d,float width) {
        float aa = max(fwidth(d)*.77,.0008);
        return 1. - smoothstep(width-aa,width+aa,abs(d));
      }
      void main() {
        float r = length(dial);
        float a = atan(dial.y,dial.x);
        float v = r-1.;
        float u = a + time*.014;
        float w = a - time*.043;
        float streak = sin(67.*w+2.17*sin(37.*u))*.042 + .05*sin(113.*w);
        float rays = .5+.5*cos(156.*u + .12*sin(77.*w));
        float fine = .5+.5*cos(393.*u+.37*sin(43.*u)+.54*sin(37.*u));
        float crown = abs(cos(14.*w));
        float stretch = .14+.11*crown+.37*pow(crown,21.)+.23*pow(abs(cos(7.*w)),76.);
        float ends = stretch + streak + .092*fine;
        float sun = exp(-v*4.) * (.29+.12*fine) + .42*exp(-v*31.);
        float lace = pen(v-.245,.003) + pen(v-.27,.0018);
        lace += pen(v - .335 - .079 * cos(42.*w),.0026);
        lace += pen(v - .335 + .079 * cos(42.*w),.0026);
        lace += min(pen(v-.43,.0016),pen(cos(42.*w),.79));
        float gem = length(vec2(cos(42.*w)*.047,(v-.335)*.52));
        lace += pen(gem-.021,.0018);
        float foil = (1.-smoothstep(ends-.19,ends,v)) * (pow(rays,5.)*.51+fine*.22);
        foil += .31 * pow(crown,72.) * (1.-smoothstep(ends-.22,ends,v));
        float waver = .074*sin(17.*u + v*4.)+.012*cos(101.*w);
        float ring = pen(v-.14-pulse*.97,.005)*(.73-.68*pulse);
        float wash = 1.-smoothstep(.91,1.41,v);
        float fade = rise * (1.-smoothstep(rise*.75-waver,rise*1.36-waver,v));
        float glow = wash * (sun + foil + .655*lace + ring);
        vec3 gold = mix(vec3(.921,.514,.143),vec3(.82,.183,.037),smoothstep(.21,.75,v));
        gl_FragColor = vec4(gold,fade*glow);
      }
    `,
  })
  const halo = new THREE.Mesh(new THREE.RingGeometry(.98,2.49,256),material)
  halo.name = 'The crown of the last bell'
  halo.position.z = -.06
  halo.renderOrder = -1
  eye.add(halo)
  return vision => {
    halo.visible = vision.eclipse>.003
    material.uniforms.time.value = vision.age
    material.uniforms.rise.value = vision.eclipse
    material.uniforms.pulse.value = smooth(vision.age,6.25,8.99)
  }
}

// The departure and the lingering swarm use the same motes. Their winding
// path crosses the water, then gathers below the entrance to the hollow.
function foxfire(scene, seed) {
  const rand = seeded(seed+2809)
  const count = 117
  const geometry = new THREE.BufferGeometry()
  const random = new Float32Array(count*3)
  for (let j=0;j<random.length;j++) random[j] = rand()
  geometry.setAttribute('position',new THREE.BufferAttribute(random,3))
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    uniforms:{ age:{value:0}, focal:{value:0}, fade:{value:0} },
    vertexShader:/* glsl */ `
      uniform float age;
      uniform float focal;
      uniform float fade;
      varying float gleam;
      varying vec3 colour;
      void main() {
        vec3 k = position;
        float start = .57*k.y + .066*k.z;
        float lift = smoothstep(start,1.61+k.y,age);
        float climb = smoothstep(1.06 + k.z,8.91+4.*k.x,age);
        float turn = k.z*6.28318 + (.31 + k.y*.21)*age + lift*6.21 + 5.31*climb;
        float radius = (.2 + .94*k.x) * (.17 + lift);
        vec3 p = vec3(44.,-.69,-132.) + vec3(14.,.28,-19.) * climb;
        p.x += radius*cos(turn) + .78*sin(3.2*climb);
        p.z += radius*sin(turn) + .64*sin(6.5*climb);
        p.y += -1.05*climb + lift*(.17+1.18*k.y) + 1.73*sin(3.14159*climb);
        p.y += lift * (.47*cos(turn*1.767)+.21*sin(2.07*turn+k.y*6.283));
        vec4 v = viewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*v;
        float d = max(.1,-v.z);
        gl_PointSize = clamp((.08+.097*k.y) * focal / d,8.,74.);
        float twitch = .53 + .45*sin(4.71*k.x+age*(2.3+k.y));
        gleam = smoothstep(start,start+.17,age) * (.33+.87*twitch);
        gleam *= smoothstep(.06,.73,d) * (1.-smoothstep(21.,51.,d)) * fade;
        gleam *= 1.-.68*climb;
        colour = mix(vec3(.16,.94,.35),vec3(.99,.51,.081),smoothstep(.06,.63,k.z));
      }
    `,
    fragmentShader:/* glsl */ `
      varying float gleam;
      varying vec3 colour;
      void main() {
        vec2 p = gl_PointCoord*2.-1.;
        float q = dot(p,p);
        float core = exp(-q*96.);
        float haze = exp(-q*7.)*.31;
        gl_FragColor = vec4(colour+.25*core,gleam*(core*2.+haze));
      }
    `,
  })
  const swarm = new THREE.Points(geometry,material)
  swarm.name = 'The lights of Stillwater'
  swarm.frustumCulled = false
  scene.add(swarm)
  let fade = 1
  return (dt,age,focal,open) => {
    if (open) fade = Math.max(0,fade-dt*.7)
    swarm.visible = age>=0 && fade>.001
    if (!swarm.visible) return
    material.uniforms.age.value = age
    material.uniforms.focal.value = focal
    material.uniforms.fade.value = fade
  }
}

export function makeRites({scene, heavens, camera, canvas, audio, people, seed, ink, world, prefs}) {
  const veil = document.querySelector('#veil')
  const halo = makeCorona(heavens.eye)
  const fire = foxfire(scene,seed)
  const flight = makeFlight(scene,ink,seed)
  const heights = makeHeights(scene,ink,seed)
  const scales = makeScales(scene,seed)
  const choir = makeChoir(scene,camera,heavens.eye,seed)
  const rill = world.mill && makeRill(scene,camera,world,ink)
  const orrery = world.armillary && makeOrrery(camera,world,heavens.eye,seed,canvas)
  const vision = {
    age:-1, sparks:-1, closure:0, eclipse:0, constrict:0, after:0,
    fly:false, inside:false, light:people.position, gaze:people.position, face:vec(),
    flight:null, skyway:false, air:0, choir:0, chime:0, answer:-1, ascent:false,
  }
  const outlook = vec(0,12,-157)
  const gaze = vec()
  const start = vec(-11,13,-146)
  const finish = vec(15,50,-194)
  const target = vec(-2.7,38.7,-228)
  const end = vec(-4.4,84.3,-294)
  const orb = vec(0,14.8465,-257.5569)
  const pilgrim = vec(0,14.51,-258.45)
  const close = vec(.37,14.29,-255.82)
  const retreat = vec(1.84,12.41,-251.92)
  const aim = vec()
  const nearStar = vec(),offset = vec(),base = vec()
  function followClasp(s,portrait) {
    const body=people.hero.root
    const u=smooth(s,7.42,10.49),f=smooth(s,7.34,10.38)
    // Match the outer eye to the gold setting. Use the local forward
    // direction even if the bells were rung away from the centre step.
    people.hero.votive.clasp(nearStar)
    body.localToWorld(offset.set(-.013-.573*u,.011+.167*u,-.242-1.005*u))
    offset.sub(body.getWorldPosition(base))
    camera.position.copy(nearStar).add(offset)
    body.localToWorld(offset.set(-.00074+.061*f,-.0041+.111*f,0))
    camera.lookAt(nearStar.add(offset.sub(base)))
    camera.fov=18.86+19.66*f+(14.14+12.86*f)*portrait
    camera.updateProjectionMatrix()
  }
  let bells = false, key = false
  function begin(name) {
    if (name === 'cathedral') {
      if (vision.age >= 0 && vision.age < 15.13) return false
      vision.age = 0
    }
    if (name === 'splash' && vision.sparks < 0) vision.sparks = 0
  }
  audio.onCue(begin)
  function interrupt(hard=false) {
    choir.interrupt(hard===true)
    vision.age = -1
    vision.closure = vision.eclipse = vision.constrict = 0
    vision.fly = vision.inside = false
    veil.classList.remove('cinematic')
  }
  canvas.addEventListener('pointerdown',interrupt,true)
  canvas.addEventListener('wheel',interrupt,{capture:true,passive:true})
  window.addEventListener('keydown',e=>{
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || veil.classList.contains('open')) return
    if (e.code==='KeyE' && (vision.fly || vision.inside || vision.ascent)) {
      interrupt()
      e.preventDefault()
      e.stopImmediatePropagation()
      return
    }
    if (/^(Arrow|Space|Key[WASDFRTGCQ])/.test(e.code)) interrupt()
  },true)
  function update(dt,t,height) {
    if (people.quest.bells && !bells) begin('cathedral')
    if (people.quest.key && !key) begin('splash')
    bells = people.quest.bells
    key = people.quest.key
    if (vision.sparks>=0) vision.sparks += dt
    if (vision.age>=0) vision.age += dt
    const s = vision.age
    if (s>15.61) vision.age = -1
    vision.fly = !prefs.motion && s>=1.37 && s<=11.42
    vision.inside = !prefs.motion && s>11.42 && s<14.91
    vision.closure = prefs.motion ? 0 : segment(s,.86,1.318,1.436,2.024) + segment(s,10.87,11.36,11.481,12.07)
                   + segment(s,14.42,14.86,14.96,15.49)
    vision.eclipse = segment(s,2.79,5.73,8.75,10.82)
    vision.constrict = segment(s,5.84,6.91,7.73,9.43)
    if (bells && (s<0 || s>8.12)) vision.after = Math.min(1,vision.after+dt*.44)
    vision.gaze = vision.light = people.position
    const moth = vision.flight = people.flight
    vision.skyway = !!world?.skyway?.engaged
    vision.air = vision.skyway || moth?.active ? smooth(people.position.y,11.5,39) : 0
    const answer = vision.answer = moth?.answer ?? -1
    vision.choir = segment(answer,.31,5.6,12.3,16.1)
    const note = answer-.525
    vision.chime = note>=0 ? Math.exp(-.217*note-4.38*(note%.67)) : 0
    if (vision.fly) {
      // A slow crane over the tower roofs. The camera is rewritten by the
      // player controller at the start of each frame, so any input releases it.
      const a = THREE.MathUtils.clamp((s-1.29)/10.19,0,1)
      const lift = .33*a + .67*smooth(a,0,.91)
      camera.position.lerpVectors(start,finish,lift)
      camera.position.y += 7.1*Math.sin(Math.PI*a)
      camera.position.x += 4.3*Math.sin(Math.PI*a)
      aim.lerpVectors(target,end,.42*lift+.58*smooth(a,.11,.81))
      aim.y += 3.86*Math.sin(Math.PI*a)
      camera.lookAt(aim)
      const portrait = 1 - smooth(camera.aspect,.49,1.11)
      camera.fov = 54 - 2*lift + 33*portrait
      camera.updateProjectionMatrix()
      vision.light = outlook
      vision.gaze = gaze.lerpVectors(people.position,camera.position,smooth(s,1.65,4.76))
      if (s>=7.34 && !people.mounted && !people.touring && people.hero.root.visible &&
          !moth?.active && people.hero.votive?.clasp) {
        followClasp(s,portrait)
        vision.light=people.position
      }
    } else if (vision.inside) {
      // The pupil gives way to the small sun in the pilgrim's hands.
      const f = smooth(s,11.37,14.92)
      camera.position.lerpVectors(close,retreat,f)
      camera.position.x += .34*Math.sin(f*Math.PI)
      camera.lookAt(aim.lerpVectors(orb,pilgrim,f))
      camera.fov = 42+6*f+16*(1-smooth(camera.aspect,.49,1.11))
      camera.updateProjectionMatrix()
      vision.light = camera.position
    }
    choir.update(vision,height,dt)
    // Region lighting is sampled at ground level. The eye fixes on the
    // point between the two eyes of the posed rider, even in flight.
    vision.arrival=people.arrival
    vision.stride=people.speed
    if(vision.gaze===people.position)people.head.localToWorld(vision.face.set(0,.01,-.114))
    else vision.face.copy(vision.gaze)
    if(orrery)vision.orrery=orrery(dt,people.memory,height)
    if(rill && people.mill)vision.rill=rill(t,height,vision,people.mill)
    const leaving=people.mill?.cancel??-1
    veil.classList.toggle('cinematic',vision.ascent || (!prefs.motion && s>1.21 && s<15.26) || (leaving>=0 && leaving<.61))
    halo(vision)
    flight(t,vision)
    heights(t,vision)
    const focus=height*.5/Math.tan(camera.fov*Math.PI/360)
    scales(dt,t,focus,moth,vision.choir)
    fire(dt,vision.sparks,focus,people.quest.open)
    return vision
  }
  // A saved bell or crown key has already had its first appearance.
  // Set the lasting light without playing either camera sequence again.
  function restore() {
    bells = !!people.quest.bells
    key = !!people.quest.key
    vision.after = bells ? 1 : 0
  }
  return { interrupt, update, vision, restore }
}
