import * as THREE from 'three'
import { seeded } from './nib.js'

// Lamp flares and flecks of light moving along the water are small enough
// to share one point buffer. Their coordinates use the relief's own metres.
const vertexShader=/* glsl */ `
  uniform float age;
  uniform float release;
  uniform float focal;
  uniform vec3 trail;
  attribute vec4 thread;
  varying vec3 gleam;
  varying float star;
  varying float flow;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float d=max(.1,-p.z);
    float phase=thread.y;
    float size=thread.z;
    float power=smoothstep(2.86,4.13,age)*(1.-smoothstep(.01,.63,release));
    float bright=0.;
    vec3 colour=vec3(1.,.481,.089);
    star=.81;
    flow=0.;
    if (thread.x < .5) {
      // As the little sun reaches the city the windows light outwards.
      float wave=length(position.xz-vec2(-3.,-231.))*.006+phase*.37;
      float t=age-3.39-wave;
      float lit=smoothstep(.02,.39,t);
      float flicker=.923+.065*sin(5.37*t+9.1*phase)+.068*sin(8.28*t+34.*phase);
      float pulse=exp(-4.*abs(t-.43));
      if(thread.w>.5)colour=thread.w>1.5?vec3(.984,.18,.06):vec3(.28,.907,.624);
      float visit=trail.z*(1.-smoothstep(1.3,24.,distance(trail.xy,position.xz)));
      bright=lit*flicker*(1.03+1.21*pulse+1.36*visit);
      colour=mix(colour,vec3(1.,.77,.22),visit);
      size*=.154+.078*pulse+.108*visit;
      p.z+=.012;
    } else if (thread.x < 1.5) {
      float beat=.5+.5*sin(phase*.46-3.48*age+thread.w);
      float flake=.5+.5*cos(phase*4.182-6.31*age);
      float peak=pow(beat,6.)*pow(flake,3.);
      colour=mix(vec3(.178,.71,.545),vec3(.997,.89,.562),peak);
      bright=peak*.87+.017;
      star=.43+peak*.41;
      size*=.057;
      flow=1.;
      p.z+=.0021;
    } else if (thread.x < 2.5) {
      float twinkle=.5+.5*sin(age*5.82+phase);
      size*=.098;
      bright=(.58+.6*twinkle)*smoothstep(4.29,4.53,age);
      p.z+=.0071;
      star=1.47;
    } else if (thread.x<3.5) {
      // A pinprick travels with the silk, lighting just the newest part.
      float turn=.5+.5*sin(age*7.21);
      size*=.163;
      bright=(.84+.37*turn)*smoothstep(4.77,5.09,age)*(1.-smoothstep(9.67,11.42,age));
      p.z+=.0068;
      star=1.;
    } else {
      // Behind the convex enamel only the soft edge of this glow shows.
      colour=vec3(.117,.865,.417);
      size=.786;
      star=0.;
      bright=.76*smoothstep(3.83,4.46,age);
    }
    gl_PointSize=clamp(size*focal/d,4.1,248.);
    gl_Position=projectionMatrix*p;
    gleam=colour*bright*power*step(.0001,size);
  }
`
const fragmentShader=/* glsl */ `
  varying vec3 gleam;
  varying float star;
  varying float flow;
  void main() {
    vec2 p=gl_PointCoord*2.-1.;
    p.y*=1.+flow*1.64;
    float q=dot(p,p);
    float r=length(p);
    float streak=exp(-67.*min(abs(p.x),abs(p.y)))*(1.-smoothstep(.0,.86,r));
    float core=exp(-q*126.);
    float light=core*1.41+.68*star*streak+.438*exp(-q*27.)+.146*exp(-q*5.3);
    gl_FragColor=vec4(gleam*(1.+vec3(.04,.45,.83)*core),light);
  }
`

export function makeEmbers(table,seed){
  const rand=seeded(seed+32107)
  const knobs={age:{value:-1},release:{value:0},focal:{value:1},trail:{value:new THREE.Vector3()}}
  const anchor=new THREE.Vector3()
  let points,attribute,total
  function build(){
    const pins=[],data=[]
    function push(x,y,z,kind,phase,size,dye=0) {
      pins.push(x,y,z)
      data.push(kind,phase,size,dye)
    }
    for(let i=0;i<4;i++)push(0,0,0,2,2.72*i,1)
    push(0,0,0,3,0,1)
    for(const l of table.lamps){
      const dye=l.palette==='scarlet'?2:l.palette==='green'?1:0
      push(l.x,l.y+.08,l.z,0,rand(),(l.size??1)*(.74+.46*rand()),dye)
    }
    push(-15,142,-252,4,0,1)
    for (const bank of table.streams) {
      const phase=rand()*6.2832
      let travel=0
      for(let i=1;i<bank.length;i++) {
        const a=bank[i-1], b=bank[i]
        const dx=b.x-a.x,dz=b.z-a.z
        const length=Math.hypot(dx,dz)
        if(length<.001)continue
        const n=Math.max(1,Math.floor(length/1.36))
        for(let k=0;k<n;k++){
          const u=(rand()*.86+k)/n
          const s=(rand()-.5)*1.27/length
          push(a.x+dx*u-dz*s,a.y+(b.y-a.y)*u+.075,a.z+dz*u+dx*s,
            1,travel+u*length,.85+rand()*.53,phase)
        }
        travel+=length
      }
    }
    total=table.lamps.length+table.streams.length
    const mesh=new THREE.BufferGeometry()
    attribute=new THREE.Float32BufferAttribute(pins,3).setUsage(THREE.DynamicDrawUsage)
    mesh.setAttribute('position',attribute)
    mesh.setAttribute('thread',new THREE.Float32BufferAttribute(data,4))
    const material=new THREE.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:knobs,
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    })
    points=new THREE.Points(mesh,material)
    points.name='A night in the little valley'
    points.renderOrder=11
    points.frustumCulled=false
    table.mini.add(points)
  }
  return (age,release,focus,memory)=>{
    if(age<2.87 || release>.739 || !table.ready){
      if(points)points.visible=false
      return
    }
    if(points&&total!==table.lamps.length+table.streams.length){
      points.removeFromParent()
      points.geometry.dispose()
      points.material.dispose()
      points=null
    }
    if(!points)build()
    points.visible=true
    const trail=knobs.trail.value
    trail.z=0
    for(let i=0;i<5;i++){
      const pin=i===4?memory?.needle:memory?.roundels?.[i]
      if(pin&&pin.visible&&pin.parent) {
        pin.getWorldPosition(anchor)
        table.mini.worldToLocal(anchor)
        attribute.setXYZ(i,anchor.x,anchor.y,anchor.z)
        if(i===4&&age>4.8&&age<10.02)trail.set(anchor.x,anchor.z,1-THREE.MathUtils.smoothstep(age,9.64,10.02))
      }else attribute.setXYZ(i,0,-1e4,0)
    }
    for(let i=0;i<table.lamps.length;i++){
      const l=table.lamps[i]
      attribute.setXYZ(5+i,l.x,l.y+.08,l.z)
    }
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,3*(5+table.lamps.length))
    attribute.needsUpdate=true
    knobs.age.value=age
    knobs.release.value=Math.max(0,release)
    knobs.focal.value=focus
  }
}
