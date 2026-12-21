import * as THREE from 'three'
import { dice, vec, range } from './etch.js'
import { faceScale } from './hart-mask.js'

// One small group of soft, hatched billows. The vapour is left in the air
// as soon as it escapes a nostril. Subsequent head motion cannot drag it
// around, and the same geometry passes through the water mirror.
export function winterBreath(root,head,plate) {
  const count=48
  const rand=dice(45371)
  const cloud=Array.from({length:count},()=>({p:vec(),velocity:vec(),age:2,duration:1}))
  const g=new THREE.InstancedBufferGeometry()
  g.setIndex([0,1,2,0,2,3])
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3))
  const centre=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3)
  const plume=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4)
  centre.setUsage(THREE.DynamicDrawUsage)
  plume.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('centre',centre)
  g.setAttribute('plume',plume)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{plate},
    vertexShader:/* glsl */`
      attribute vec3 centre;
      attribute vec4 plume;
      varying vec2 local;
      varying vec2 mark;
      void main(){
        vec4 eye=modelViewMatrix*vec4(centre,1.);
        local=position.xy;
        float s=sin(plume.z),c=cos(plume.z);
        eye.xy+=mat2(c,-s,s,c)*(local*vec2(1.13,.89))*plume.x;
        mark=vec2(plume.y*smoothstep(.15,1.01,-eye.z),plume.w);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:/* glsl */`
      uniform sampler2D plate;
      varying vec2 local;
      varying vec2 mark;
      void main(){
        vec2 st=local*.071+mark.y;
        float a=texture2D(plate,st).a-.5;
        float b=texture2D(plate,st*2.74+.011*a).a-.5;
        float w=length(local)+.377*a+.196*b;
        float density=(1.-smoothstep(.09,.96,w))*(.73+.48*a+.37*b);
        float stroke=local.y*23.+1.8*sin(local.x*3.3+.8*mark.y)+3.*a;
        float hatch=cos(stroke)*max(0.,1.-fwidth(stroke)*.32);
        gl_FragColor=vec4(vec3(.825,.792,.671),mark.x*density*(.86+.14*hatch));
      }`
  })
  const mesh=new THREE.Mesh(g,material)
  mesh.name='Winter breath'
  mesh.visible=mesh.frustumCulled=false
  mesh.renderOrder=1
  root.add(mesh)
  let cursor=0,acc=0
  function clear() {
    mesh.visible=false
    for(const w of cloud)w.age=2
    cursor=acc=0
  }
  function jet(s,power) {
    const w=cloud[cursor]
    cursor=(cursor+1)%count
    w.age=0
    w.duration=.91+.423*rand()
    w.p.set(.127*s,-.608,-1.619).multiplyScalar(faceScale).applyQuaternion(head.quaternion).add(head.position)
    w.velocity.set(s*(.341+.24*rand()),-.314+.231*rand(),-1.595-.502*rand())
      .applyQuaternion(head.quaternion).multiplyScalar(.71+.376*power)
    w.turn=rand()*6.283
    w.spin=s*(.521+.551*rand())
    w.seed=.991*rand()
    w.width=.279+.123*rand()
    w.ink=(.091+.056*rand())*power
  }
  function update(t,dt,power) {
    acc+=dt*(power>.061?11.87:0)
    while(acc>=1) {
      acc-=1
      jet(1,power)
      jet(-1,power)
    }
    let n=0
    const damp=Math.exp(-2.29*dt)
    for(const w of cloud) {
      w.age+=dt
      if(w.age>=w.duration)continue
      const ratio=w.age/w.duration
      const eddy=sinusoid(t,w.seed)
      w.velocity.multiplyScalar(damp)
      w.velocity.x+=dt*(.316+.367*eddy)
      w.velocity.y+=dt*(.691+.174*eddy)
      w.velocity.z-=dt*(.142+.364*ratio)
      w.p.addScaledVector(w.velocity,dt)
      const density=w.ink*range(ratio,0,.071)*range(ratio,1,.192)*range(w.p.y,-.139,.021)
      const radius=.044+w.width*ratio*(1.17-.24*ratio)
      centre.setXYZ(n,w.p.x,w.p.y,w.p.z)
      plume.setXYZW(n,radius,density,w.turn+w.spin*w.age,w.seed+.011*w.age)
      n++
    }
    mesh.visible=n>0
    g.instanceCount=n
    if(n)centre.needsUpdate=plume.needsUpdate=true
  }
  return {clear,update,dispose(){g.dispose();material.dispose()}}
}

function sinusoid(t,seed) {
  return Math.sin(4.17*t+22.361*seed)+.44*Math.cos(2.722*t+14.23*seed)
}
