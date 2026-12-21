import * as THREE from 'three'
import { enamel } from './clockwork.js'
import { Etch, vec, TAU, dice, circle, joint, range } from './etch.js'

const {sin,cos,abs,pow,PI}=Math

// Rose window in spun silk. Each span sags a little between adjacent
// radials. The wave travels out through the web before it unravels.
function rose(parent) {
  const b=new Etch(),rand=dice(7143)
  const silk=0xa0be93,sun=0xefc771
  const n=19
  const sectors=circle(n,(a,i)=>[a+(rand()-.5)*.074,.934+.077*rand(),i*.703])
  const strand=(i,r,sag=0)=>{
    const [a,w,phase]=sectors[(i+n)%n]
    const p=a+.018*sin(r*8+phase)+.027*sin(phase)
    const x=w*sin(p)*r*3.27, y=w*cos(p)*r*(cos(p)>0?2.012:2.963)
    return [x+.075*r*r,y-sag-.096*r+.08*sin(phase)*r,.167*sin(a*3)*r-.214*r*r+.042*cos(a*5)]
  }
  for(let i=0;i<n;i++) {
    const w=1.1+.123*rand()
    b.line(i%3?silk:sun,Array.from({length:7},(_,j)=>strand(i,w*(j+.071)/6)),.0169,4,12)
  }
  for(let j=0;j<10;j++) {
    const r=.133+.076*j+.0015*j*j
    const loop=[]
    for(let i=0;i<n;i++){
      const a=strand(i,r),c=strand(i+1,r)
      loop.push(a,[.482*(a[0]+c[0]),.483*(a[1]+c[1])-.038*r,.5*(a[2]+c[2])-.069*r])
      if(rand()<.45) {
        const [x,y,z]=loop.at(-1),s=.012+.021*rand()
        b.oval(j%3?0xd6dbac:0xffde85,x,y-.63*s,z,s,1.52*s,s,5,4)
      }
    }
    b.loop(j%3?silk:sun,loop,.0118+.0045*(1-r),4,57)
  }
  for(let i=0;i<8;i++) {
    const a=i/8*TAU
    const x=(r,t)=>[r*sin(a+t),.922*r*cos(a+t),.055*sin(t*8)]
    b.loop(sun,[x(.065,0),x(.317,.343),x(.65,.227),x(.851,0),x(.65,-.227),x(.317,-.343)],.015,4,17)
  }
  const uniforms={age:{value:0},wind:{value:0},rest:{value:0},rider:{value:vec()}}
  const mat=new THREE.ShaderMaterial({
    uniforms,vertexColors:true,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float wind, age, rest;
      varying vec4 pigment;
      varying vec3 silkPoint;
      void main(){
        vec3 p=position;
        float r=length(p.xy*vec2(.317,.376));
        float pulse=age-r*.73;
        float build=smoothstep(-.12,.19,pulse);
        float glint=exp(-19.*abs(pulse-.16))+.41*exp(-9.*abs(pulse-.62));
        float collapse=smoothstep(1.18,2.02,age+.35*r);
        float ripple=sin(17.*pulse)*exp(-2.25*max(0.,pulse))*build;
        p.z+=.218*ripple+.049*sin(wind*1.17+1.473*position.y);
        p.y+=collapse*(2.65+.39*position.y)+.058*ripple;
        p.x*=1.-collapse*.37;
        silkPoint=p;
        vec3 c=mix(color,vec3(1.,.803,.37),.175+.56*glint);
        float alpha=rest+.76*build+.24*glint;
        pigment=vec4(c*(.81+glint),min(.97,alpha)*(1.-collapse));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec4 pigment;
      varying vec3 silkPoint;
      uniform vec3 rider;
      void main(){
        gl_FragColor=pigment;
        // Dissolve into the two-centred arch, then part around Rowan
        // and the rider. Evaluate along the strand so even a long radial
        // passing through the silhouette is clear between its vertices.
        vec2 arc=vec2(abs(silkPoint.x)+.334,max(.0,silkPoint.y+2.14));
        float opening=1.-smoothstep(3.91,4.044,length(arc));
        vec3 q=silkPoint-rider;
        float saddle=length(vec3(q.x,max(0.,q.y-3.31),q.z));
        float mare=length(vec3(q.x,1.61*max(0.,q.y-1.41),q.z));
        float space=smoothstep(1.094,2.03,saddle)*smoothstep(2.161,3.027,mare);
        gl_FragColor.a*=opening*smoothstep(-3.21,-2.971,silkPoint.y)*space;
        #include <colorspace_fragment>
      }`
  })
  const web=b.mount(parent,mat,'The rose of silver silk',false)
  web.position.set(0,9.12,-83.721)
  web.renderOrder=3
  return (t,age,distance,player)=>{
    const after=age<=3?1:range(age,3,3.73)
    const rest=.049*range(distance,15.27,12.49)*(1-range(distance,9.57,4.73))
    web.visible=distance<39&&(rest>0||age>=0&&age<=3)
    uniforms.rider.value.copy(player).sub(web.position)
    uniforms.age.value=age>3?-5:age-.466
    uniforms.wind.value=t
    uniforms.rest.value=rest*after
  }
}

function beam(parent) {
  const b=new Etch()
  b.surface(0xffda78,5,65,(u,v)=>[.018*cos(u*TAU),.018*sin(u*TAU),v])
  const uniforms={age:{value:0},origin:{value:vec()}}
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float age;
      uniform vec3 origin;
      varying float gleam;
      void main(){
        float t=position.z;
        vec3 p=mix(origin,vec3(0.,9.118,-83.681),t);
        p.y+=sin(t*3.14159)*2.86;
        p.x+=sin(t*6.283)*sin(t*3.14159)*.86;
        gleam=exp(-9.*abs(t-age*1.974));
        p.xy+=position.xy*(.47+2.4*gleam);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float gleam;
      void main(){
        gl_FragColor=vec4(1.,.716+.247*gleam,.271+.481*gleam,gleam);
        #include <colorspace_fragment>
      }`
  })
  const thread=b.mount(parent,mat,'A bell note made visible',false)
  thread.frustumCulled=false
  thread.renderOrder=4
  return (age,hero)=>{
    thread.visible=age>=0&&age<.967
    if(thread.visible) {
      uniforms.age.value=age
      hero.bell.localToWorld(uniforms.origin.value.set(0,-.071,0))
    }
  }
}

function beads(parent) {
  const rand=dice(8411),drop=new Etch()
  drop.oval(0xe6cf8a,0,0,0,.038,.089,.033,5,4)
  const g=drop.geometry(),mat=new THREE.MeshBasicMaterial({vertexColors:true})
  const count=92, points=new THREE.InstancedMesh(g,mat,count), frame=new THREE.Object3D()
  points.name='Dew falling from the web'
  points.frustumCulled=false
  points.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  parent.add(points)
  const drops=Array.from({length:count},()=>[rand(),rand(),rand(),rand(),rand()])
  return age=>{
    points.visible=age>1.473&&age<4.331
    if(!points.visible)return
    let alive=0
    for (const [a,b,c,d,e] of drops){
      const f=(age-1.473-a*.963)/(1.18+e*.511)
      if(f<0||f>1)continue
      const radius=(.26+.737*c)*3, angle=b*TAU
      frame.position.set(radius*sin(angle)+.5*f*f*sin(6*d),9.45+radius*cos(angle)+f*(1.57+d)-f*f*8.36,-83.797+c*f*4.26)
      frame.scale.setScalar((.43+d)*sin(f*PI))
      frame.rotation.set(-.37+f*.536,0,(c-.5)*.914)
      frame.updateMatrix()
      points.setMatrixAt(alive++,frame.matrix)
    }
    points.count=alive
    points.instanceMatrix.needsUpdate=true
  }
}

// A miniature armillary turns in the magus' raised palm.
function armillary(parent,materials) {
  const light=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  const ring=joint(parent,'A memory of the sun')
  const radii=[2.56,2.23,1.9,1.57]
  const paints=[0xf5a13b,0xffd76e,0x9cbca2,0x9acbb9]
  const wheels=radii.map((r,j)=>{
    const b=new Etch()
    b.loop(paints[j],circle(23,t=>[r*sin(t),0,r*cos(t)]),j===0?.058:.041,4,34)
    for(let i=0;i<16;i++) {
      const a=i*TAU/16
      if(i%2===0||j===0)b.oval(i%2?0xe39032:0xffef9e,r*sin(a),0,r*cos(a),.067,.129,.067,4,3)
    }
    return b.mount(ring,light,'Brass meridian',false)
  })
  const b=new Etch()
  b.oval(0xffdc68,0,0,0,.54,.54,.54,11,7)
  for(let i=0;i<16;i++) {
    const a=TAU*i/16,r=i%2?.89:1.22
    b.line(0xffac31,[[.44*sin(a),.44*cos(a),0],[r*sin(a),r*cos(a),0,.008]],.1,4,1)
  }
  const sun=b.mount(ring,light,'The seed of the sun',false)
  const moth=joint(ring,'The new wings')
  const beat=enamel(moth,light,[],materials)
  ring.visible=false
  return (t,age)=>{
    ring.visible=age>.277&&age<3.286
    if(!ring.visible)return
    const rise=range(age,.277,.973)*(1-range(age,2.114,3.286))
    ring.scale.setScalar(.001+.051*rise)
    ring.position.set(-.252,.88+.187*rise+.022*sin(4.7*t),-.592)
    const open=range(age,.818,1.748)*(1-range(age,2.313,2.964))
    for(let i=0;i<wheels.length;i++) {
      const c=wheels[i]
      c.rotation.set((1-open)*(.74+i*.638),.371*i+(i%2?-1:1)*(age*1.38+4.61*open),.278*(1-open),'YXZ')
      c.position.y=-open*i*.133
    }
    sun.rotation.y=.72
    sun.rotation.z=age*2.24
    sun.scale.setScalar(1-open*.74)
    sun.position.y=-.351*open
    moth.position.set(.086*open,2.164*open,-.439*open)
    moth.scale.setScalar(.506*open)
    moth.rotation.set(1.256,2.521,.337*sin(t*4.48),'YXZ')
    beat(age*1.334,open)
  }
}

export function omens(group,hero,magus,bridge,materials) {
  const web=rose(group),silk=beam(group),dew=beads(group),sun=armillary(magus,materials)
  return (t,last,since)=>{
    const age=last==='bridge'?since:-10
    const p=hero.root.position
    web(t,age,Math.hypot(p.x-bridge.x,p.z-bridge.z),p)
    silk(age,hero)
    dew(age)
    sun(t,last==='wizard'?since:20)
  }
}
