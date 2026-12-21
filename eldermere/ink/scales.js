import * as THREE from 'three'
import { seeded } from './nib.js'

const vertexShader=/* glsl */ `
  attribute vec4 candle;
  varying vec3 radiance;
  varying float burn;
  varying float scale;
  uniform float focus;
  void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    float d=max(.17,-v.z);
    scale=candle.w;
    burn=candle.x*smoothstep(.3,1.5,d)*(1.-smoothstep(18.,48.,d));
    radiance=mix(vec3(.963,.425,.102),vec3(.342,.756,.531),candle.z);
    float width=clamp(candle.y*focus/d,2.,max(236.,focus*.20));
    // The metal eyes project above the folding membrane. Move their
    // glow along the viewing ray so it sits on the gilt, never behind it.
    if (scale<.0)v.xyz*=1.-min(.52,.39/d);
    gl_Position=projectionMatrix*v;
    gl_PointSize=width;
  }
`
const fragmentShader=/* glsl */ `
  varying vec3 radiance;
  varying float burn;
  varying float scale;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float d2=dot(p,p);
    float light;
    if (scale<.0) {
      float flash=exp(-d2*23.)*.77+exp(-d2*6.)*.28;
      float ray=exp(-abs(p.y)*86.-abs(p.x)*4.)+.51*exp(-abs(p.x)*73.-abs(p.y)*6.);
      light=flash+ray*.46+exp(-d2*462.)*1.31;
    } else {
      float c=cos(scale),s=sin(scale);
      vec2 t=abs(mat2(c,s,-s,c)*p);
      float leaf=1.-smoothstep(.26,.73,t.x*1.92+t.y*.78);
      light=.21*exp(-d2*4.)+leaf*1.47;
    }
    gl_FragColor=vec4(radiance,burn*light*(1.-smoothstep(.61,.99,d2)));
  }
`

// Small scales detach from the two tips on a downstroke and then fall
// independently. The four much wider lights sit on the roundels themselves.
export function makeScales(scene,seed) {
  const cap=94, random=seeded(seed+6981)
  const g=new THREE.BufferGeometry()
  const mark = (name,size) => {
    const attr=new THREE.BufferAttribute(new Float32Array((cap+4)*size),size)
    attr.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute(name,attr)
    return attr
  }
  const position=mark('position',3)
  const candle=mark('candle',4)
  const m=new THREE.ShaderMaterial({
    vertexShader,fragmentShader,transparent:true,blending:THREE.AdditiveBlending,
    depthWrite:false,toneMapped:false,uniforms:{focus:{value:990}},
  })
  const dust=new THREE.Points(g,m)
  dust.name='Scales shed by the Glasswing'
  dust.renderOrder=5
  dust.frustumCulled=false
  dust.visible=false
  scene.add(dust)
  const vector=()=>new THREE.Vector3()
  const flakes=Array.from({length:cap},()=>({p:vector(),v:vector(),age:4,life:0}))
  const centre=vector(), last=[vector(),vector()], tips=[vector(),vector()]
  let spent=0, slot=0, active=false
  return (dt,t,focus,flight,choir) => {
    if (!flight?.roundels?.length || (flight.awake<.012 && !flight.active)) {
      dust.visible=active=false
      return
    }
    let n=0
    const glow=Math.min(1,flight.awake||0)
    const phase=flight.wingbeat*6.28318
    for (let i=0;i<4;i++) {
      const anchor=flight.roundels[i]
      if(!anchor)continue
      anchor.getWorldPosition(centre)
      position.setXYZ(n,centre.x,centre.y,centre.z)
      const radiant=.44+.44*Math.pow(.5+.5*Math.cos(phase+i*.081),2)+choir*.62
      const light=glow*glow*radiant
      candle.setXYZW(n++,light*.48,i<2 ? 1.70 : 1.33,.022,-1)
    }
    let launch=0
    if (flight.active && flight.tips?.length===2) {
      spent+=dt*(5+11*(.5+.5*Math.cos(phase))+11*Math.abs(flight.bank||0))
      launch=Math.min(3,Math.floor(spent))
      spent-=launch
      for (let side=0;side<2;side++) {
        const p=flight.tips[side].getWorldPosition(tips[side])
        if (!active || last[side].distanceToSquared(p)>21) last[side].copy(p)
        for (let i=0;i<launch;i++) {
          const f=flakes[slot]
          slot=(slot+1)%cap
          f.p.lerpVectors(last[side],p,(i+random())/launch)
          f.v.set(.81*(random()-.5),-1+1.56*random(),.97*(random()-.5))
          f.v.addScaledVector(p,.35).addScaledVector(last[side],-.35)
          f.life=.78+1.44*random()
          f.age=0
          f.size=.028+.061*random()
          f.hue=random()<.18 ? .63 : .0
          f.phase=random()*6.283
        }
        last[side].copy(p)
      }
    }
    active=!!flight.active
    for(const f of flakes) {
      if (f.age>=f.life) continue
      f.age+=dt
      const age=f.age/f.life
      f.p.addScaledVector(f.v,dt)
      f.v.y-=dt*.98
      f.v.x+=Math.sin(f.phase+t)*dt*.7
      f.v.z+=Math.cos(f.phase+t)*dt*.51
      const shine=.62+.38*Math.cos(f.phase+t*8.1)
      const fade=1-THREE.MathUtils.smoothstep(age,.09,1)
      position.setXYZ(n,f.p.x,f.p.y,f.p.z)
      candle.setXYZW(n++,fade*shine*.87,f.size,f.hue,1+f.phase+3*f.age)
    }
    dust.visible=n>0
    g.setDrawRange(0,n)
    position.needsUpdate=candle.needsUpdate=true
    m.uniforms.focus.value=focus
  }
}
