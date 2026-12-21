import * as THREE from 'three'
import { seeded } from './nib.js'
import { lift, peal, seventh, well } from './peal.js'

const smooth=THREE.MathUtils.smoothstep
const vec=()=>new THREE.Vector3()

// Low wisps along three banks. Their fibres are cut horizontally and only
// the thinnest upper edges catch a little of the reflected sunset.
function riverMist(scene,plate,rand) {
  const pos=[],uv=[],indices=[]
  for(const [x,z,w,h,yaw] of [[31.2,-134,12.1,1.23,.39],[26.3,-131.4,12.8,1.43,1.63],
                              [24.5,-146.81,12.8,.96,-1.57],[31.5,-143.4,8.3,1.1,-.73]]) {
    const off=pos.length/3,phase=rand()*6.28
    for(let i=0;i<=18;i++) {
      const u=i/18,a=w*(u-.5),depth=.29*Math.sin(phase+u*9)
      for(let j=0;j<=1;j++) {
        pos.push(x+a*Math.sin(yaw)+depth*Math.cos(yaw),-2.02+h*j*(1+.17*Math.sin(u*6.282+phase)),
                 z+a*Math.cos(yaw)-depth*Math.sin(yaw))
        uv.push(u,j)
      }
      if(i<18) {
        const k=off+i*2
        indices.push(k,k+2,k+1,k+1,k+2,k+3)
      }
    }
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  const material=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    uniforms:{time:{value:0},density:{value:0},plate:{value:plate}},
    vertexShader:/* glsl */ `
      varying vec2 face;
      varying vec3 p;
      void main(){
        p=position;
        face=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D plate;
      uniform float density;
      uniform float time;
      varying vec2 face;
      varying vec3 p;
      float grain(vec2 u){return texture2D(plate,u*.015625).a-.5;}
      void main(){
        vec2 q=vec2(.81*(p.x+.93*p.z)-time*.206,2.8*p.y);
        float a=grain(q),b=grain(2.51*q+a*.84),c=grain(6.34*q+.77*b),d=grain(18.*q);
        float mist=1.-smoothstep(.08,.78,face.y+.56*a+.27*b+.19*c+.091*d);
        float edges=smoothstep(0.,.162,face.x)*(1.-smoothstep(.783,1.,face.x));
        float dist=smoothstep(2.,6.,length(cameraPosition-p));
        float pressure=cos(6.28*(p.y*21.7+.81*a+.46*b+.29*c+.12*d));
        float plume=smoothstep(-.38,.18,a+.59*b+.32*c+.079*d+.19*mist);
        float alpha=edges*dist*mist*density*plume*smoothstep(.0,.17,face.y)*(1.-smoothstep(.78,.99,face.y));
        // A bank seen lengthwise should disappear into the horizontal haze.
        vec3 facing=normalize(cross(dFdx(p),dFdy(p)));
        alpha*=smoothstep(.095,.536,abs(dot(facing,normalize(cameraPosition-p))));
        gl_FragColor=vec4(vec3(.225,.225,.176),alpha*(.73+.27*pressure));
      }
    `,
  })
  const mist=new THREE.Mesh(geometry,material)
  mist.name='Mist in the reeds'
  scene.add(mist)
  return (t,density)=>{
    mist.visible=density>.001
    material.uniforms.time.value=t
    material.uniforms.density.value=density
  }
}

function rain(scene,rand) {
  const beads=84
  const points=beads+7
  const position=new THREE.BufferAttribute(new Float32Array(points*3),3)
  const weight=new THREE.BufferAttribute(new Float32Array(points*2),2)
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',position)
  geo.setAttribute('weight',weight)
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{focal:{value:0}},
    vertexShader:/* glsl */ `
      attribute vec2 weight;
      uniform float focal;
      varying float brightness;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        if(weight.y>.28) p.z+=.198;
        gl_Position=projectionMatrix*p;
        brightness=weight.x;
        gl_PointSize=clamp(focal*weight.y/max(.1,-p.z),3.,134.);
      }
    `,
    fragmentShader:/* glsl */ `
      varying float brightness;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float q=dot(uv,uv);
        float star=exp(-abs(uv.x*uv.y)*91.)*exp(-q*2.7);
        float burn=.57*star+.21*exp(-q*4.)+1.16*exp(-q*37.);
        gl_FragColor=vec4(vec3(.968,.621,.163),burn*brightness);
      }
    `,
  })
  // This pass is submitted even while the pool is dry.
  mat.userData.firstRide=true
  const particles=new THREE.Points(geo,mat)
  particles.name='The hart’s golden drinking drops'
  particles.frustumCulled=false
  scene.add(particles)
  const drops=Array.from({length:beads},()=>({p:vec(),v:vec(),alive:false,age:0,size:0}))
  const bell=vec()
  const intensity=age=>age<0?0:Math.exp(-3.78*age)*(.81+.19*Math.cos(21.7*age))
  let index=0
  return {
    shed(p,speed,up){
      const b=drops[(++index)%beads]
      b.p.copy(p)
      b.p.y=Math.max(-1.96,p.y)
      b.p.x-=.04+rand()*.094
      b.p.z+=(rand()-.5)*.167
      b.v.set(-(.09+.76*rand())*speed,up*rand()-.047,(rand()-.5)*1.36*speed)
      b.alive=true
      b.age=0
      b.size=.057+.16*rand()
    },
    tick(dt,focal,density,animal,t){
      let count=0
      for(const d of drops) {
        if(!d.alive)continue
        d.age+=dt
        d.v.y-=9.81*dt
        d.p.addScaledVector(d.v,dt)
        if(d.p.y< -2||d.age>1.29) {d.alive=false;continue}
        position.setXYZ(count,d.p.x,d.p.y,d.p.z)
        weight.setXY(count,density*(.69+.25*Math.cos(d.age*16.1)),d.size)
        count++
      }
      // One transparent point pass serves both the scattered water and
      // the moving brass. Each flare stays on its own swinging bell.
      if(animal?.bells) {
        for(let i=0;i<peal.length;i++){
          const [delay,k]=peal[i]
          const body=animal.bells[k]
          if(!body)continue
          const ring=intensity((animal.passage??-1)-delay)
          const call=intensity(animal.elapsed-lift[Math.min(i,4)])
          const glint=Math.pow(Math.max(0,Math.sin(t*1.762+k*5.14)),9)
          const power=ring*1.21+call*.628+.197*glint+.031+.074*animal.answer
          body.getWorldPosition(bell)
          position.setXYZ(count,bell.x,bell.y,bell.z)
          weight.setXY(count,density*power,.516+.703*power)
          count++
        }
        const returnLight=intensity((animal.passage??-1)-seventh)
        if(returnLight>.02){
          position.setXYZ(count,well.x,well.y+.047,well.z)
          weight.setXY(count,density*returnLight*1.85,1.47)
          count++
        }
      }
      particles.visible=count>0
      if(count){
        geo.setDrawRange(0,count)
        weight.needsUpdate=position.needsUpdate=true
        mat.uniforms.focal.value=focal
      }
    }
  }
}

export function makeGlade({scene,people,ink,audio,seed}) {
  const rand=seeded(seed+6127)
  const u=ink.uniforms
  const mist=riverMist(scene,u.inkPlate.value,rand)
  const drops=rain(scene,rand)
  const muzzle=vec(), shrine=vec(), prior=vec()
  const waves=u.inkHartWaves.value
  let nextWave=0,slot=0,wet=0,nextDrop=0,lastTime=-10,lastChime=-8,priorTouch=0,priorPassage=-1
  const state={weight:0,answer:0,light:0,touch:0,muzzle,shrine}
  const locate=(obj,p)=>obj.getWorldPosition?obj.getWorldPosition(p):p.copy(obj)
  return (dt,t,focal)=>{
    const p=people.position
    const animal=people.hart
    const strength=animal ? smooth(p.x,5.7,13.36)*(1-smooth(p.x,35.6,38.38))*
                           (1-smooth(Math.abs(p.z+139),10.6,19.91)) : 0
    state.weight=strength
    if(!animal?.muzzle || !animal?.shrine || strength<.001) {
      mist(t,0)
      state.touch=state.answer=state.light=0
      u.inkHart.value.z=u.inkHart.value.w=u.inkShrine.value.w=0
      if(lastTime>0){
        drops.tick(2,focal,0)
        priorPassage=-1
        lastTime=-10
        wet=priorTouch=nextWave=0
        for(const w of waves)w.w=0
      }
      return state
    }
    locate(animal.muzzle,muzzle)
    locate(animal.shrine,shrine)
    const answer=THREE.MathUtils.clamp(animal.answer||0,0,1)
    const touch=1-smooth(muzzle.y,-1.976,-1.819)
    const speed=lastTime>t-.14&&dt>0?(muzzle.y-prior.y)/dt:0
    const age=animal.passage??-1
    let pealing=0
    if(age>=0) {
      for(const [delay] of peal) if(age>=delay)pealing+=.26*Math.exp(-3.68*(age-delay))
      if(age>=seventh) {
        pealing+=.83*Math.exp(-1.28*(age-seventh))
        for(let i=0;i<3;i++){
          const trigger=seventh+.32*i
          if(priorPassage<trigger&&age>=trigger) {
            waves[slot].set(well.x,well.z,t-.063,1.69-.32*i)
            slot=(slot+1)%waves.length
            for(let j=0;j<20-i*5;j++)drops.shed(well,2.1,4.06-i*.93)
          }
        }
      }
    }
    const flare=answer*(.73+.13*Math.sin(t*2.86)+.07*Math.sin(t*5.06))
    const shimmer=(.184+.07*Math.sin(.97*t)+.031*Math.cos(3.39*t)+flare+pealing)*strength
    state.answer=answer
    state.touch=touch
    state.light=shimmer
    u.inkHart.value.set(muzzle.x,muzzle.z,touch,answer)
    u.inkShrine.value.set(shrine.x,shrine.y,shrine.z,shimmer)
    if(touch>.31) {
      wet=1.23
      // Waypoint visitors arrive mid-sip. Preserve the same succession of
      // waves they would have seen on the ordinary approach from the road.
      if(lastTime<0) {
        for(let i=3;i>0;i--) {
          waves[slot].set(muzzle.x,muzzle.z,t-.062-.633*i,.91)
          slot=(slot+1)%waves.length
        }
      }
      if(t>nextWave || priorTouch<.31 && t>nextWave-.49) {
        waves[slot].set(muzzle.x,muzzle.z,t-.062,.71+.24*rand()+.33*answer)
        slot=(slot+1)%waves.length
        nextWave=t+.613+.098*rand()
        for(let j=0;j<5;j++)drops.shed(muzzle,1.62,1.19)
        if(t>lastChime+2.97&&audio.play('hartSip',muzzle,.627)!==false)lastChime=t
      }
    } else wet=Math.max(0,wet-dt)
    if(wet>0 && speed>.07 && t>nextDrop) {
      drops.shed(muzzle,.31,.11)
      nextDrop=t+.031+.087*rand()
    }
    mist(t,strength*(.39+.17*answer))
    drops.tick(dt,focal,strength,animal,t)
    prior.copy(muzzle)
    priorTouch=touch
    priorPassage=age
    lastTime=t
    return state
  }
}
