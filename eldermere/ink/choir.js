import * as THREE from 'three'
import { seeded } from './nib.js'

const vec=(...p)=>new THREE.Vector3(...p)
const {lerp,smoothstep:smooth,smootherstep:ease,clamp}=THREE.MathUtils
const point=(d,h,side=0)=>vec(42.73-.3105*d+.9506*side,h,-260.4+.9506*d+.3105*side)
const zenith=vec(60.8,102,-316)

// A sky chart drawn in the shape of the steed. Stars and the strokes
// between them must flex together even as the four wings fold.
const chartVertex=/* glsl */ `
  uniform float hour;
  uniform float focal;
  uniform float answer;
  attribute vec3 light;
  varying vec3 emission;
  varying float radiance;
  void main() {
    vec3 p=position;
    float span=abs(p.x);
    float hind=smoothstep(-.03,.37,-p.y);
    float phase=sin(3.51*hour-1.19*span-.99*hind);
    float fold=span*(.27+.38*phase+.95*(1.-smoothstep(3.,6.4,hour)));
    float waver=sin(6.28318*light.y+hour*2.79);
    float star=smoothstep(-.15,1.26,hour-2.02-1.83*span-.81*hind);
    float scatter=smoothstep(13.63,15.17,hour);
    p.x*=cos(fold);
    p.z+=span*sin(fold);
    p.y+=.037*span*phase;
    #ifdef POINTS
      float angle = 6.28318*(light.y+scatter*.18);
      p.xy += vec2(cos(angle),sin(angle))*scatter*(.9+1.71*light.y);
      p.z+=scatter*light.y*.58;
      p.y+=scatter*.61;
      p.z+=.003;
    #endif
    vec4 v = modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    emission=mix(vec3(.98,.576,.159),vec3(.312,.843,.671),light.z);
    float strength=.71+.26*waver+answer*.51;
    #ifdef POINTS
      gl_PointSize=clamp(light.x*focal/max(.1,-v.z),3.,max(150.,focal*.13));
      radiance=star*(1.-scatter)*(.89+.45*strength);
    #else
      radiance=light.x*star*strength*(1.-smoothstep(13.16,14.31,hour));
    #endif
  }
`

const chartFragment=/* glsl */ `
  varying vec3 emission;
  varying float radiance;
  void main() {
    #ifdef POINTS
      vec2 p=gl_PointCoord*2.-1.;
      float d=dot(p,p);
      vec2 ray=abs(p);
      float crosslet=exp(-ray.x*82.-ray.y*3.)+exp(-ray.y*82.-ray.x*3.);
      float core=exp(-d*67.);
      float energy=core*2.13 + exp(-d*5.)*.27 + crosslet*.61;
      gl_FragColor=vec4(emission+core*.41,energy*radiance*(1.-smoothstep(.51,1.,d)));
    #else
      gl_FragColor=vec4(emission,radiance);
    #endif
  }
`

function makeChart(scene,seed) {
  const random=seeded(seed+70001)
  const figure=new THREE.Group()
  figure.name='A map of the lamps above the choir'
  figure.visible=false
  scene.add(figure)
  const hour={value:0}, focal={value:920}, answer={value:0}
  const stars=[],lamps=[],traces=[],lines=[]
  const star=([x,y,z=.0],r=.81,hue=.13)=>{
    stars.push(x,y,z)
    lamps.push(r,random(),hue)
  }
  const wire=(shape,weight=.33,hue=.0,spacing=0)=>{
    let i=0,last=null
    for(const [x,y,z=.0] of shape) {
      const p=[x,y,z]
      if (last) {
        traces.push(...last,...p)
        lines.push(weight,i*.024,hue,weight,(i+1)*.024,hue)
      }
      if (spacing && !(i%spacing)) star(p,.55+random()*.57,hue)
      last=p
      i++
    }
  }
  // Roundels echo the amber eyes in the larger pair of glass wings.
  function ring(x,y,rx,ry,n,phase=0,petals=0) {
    return Array.from({length:n+1},(_,i)=>{
      const t=i*2*Math.PI/n
      const r=1+Math.cos(t*petals)*Math.min(.176,petals)
      const u=r*rx*Math.cos(t),v=r*ry*Math.sin(t)
      return [x+Math.cos(phase)*u-Math.sin(phase)*v,y+Math.cos(phase)*v+Math.sin(phase)*u]
    })
  }
  for(const side of [-1,1]) {
    const sym=path=>path.map(([x,y])=>[side*x,y])
    const strike=(path,...args)=>wire(sym(path),...args)
    const spark=(x,y,r,h)=>star([x*side,y],r,h)
    const contour=[
      [.03,.064],[.17,.239],[.306,.341],[.501,.438],[.692,.495],[.906,.482],
      [.998,.431],[.968,.297],[.916,.215],[.864,.118],[.749,.042],[.565,-.013],
      [.687,-.076],[.711,-.134],[.627,-.22],[.564,-.307],[.492,-.354],
      [.488,-.523],[.51,-.6],[.47,-.633],[.404,-.523],[.389,-.39],
      [.289,-.385],[.193,-.307],[.132,-.249],[.03,-.061],
    ]
    strike(contour,.57,.08,2)
    for (const j of [1,4,6,7,10,11,14,18,21,23]) spark(...contour[j],1.37,.0)
    const vein=[.334,.132],joint=[.192,.051],tail=[.296,-.107]
    strike([[.028,.028],joint,vein,[.615,.312],[.906,.482]],.57,.26,2)
    strike([[.042,.049],[.332,.264],[.698,.431],[.979,.434]],.27,.08)
    strike([vein,[.462,.093],[.731,.21],[.968,.297]],.41,.34)
    strike([joint,[.367,.025],[.586,.046],[.864,.118]],.37,.19)
    strike([[.031,-.032],tail,[.515,-.067],[.687,-.076]],.52,.52,2)
    strike([tail,[.442,-.227],[.492,-.354],[.472,-.588]],.34,.27)
    strike([tail,[.242,-.25],[.289,-.385]],.49,.31)
    strike([[.023,.101],[.054,.183],[.153,.279],[.219,.38],[.217,.427],[.182,.432]],.53,.15,2)
    strike(ring(.478,.229,.115,.065,28,.64),.48,.0,7)
    strike(ring(.478,.229,.057,.057,28),.31,.1)
    strike(ring(.39,-.138,.077,.060,39,.52,3),.53,.19,13)
    spark(.478,.229,2.47,.0)
    spark(.39,-.138,1.98,.2)
    strike([[0,.131],[.038,.078],[.05,.038],[.048,-.058],[.017,-.253],[0,-.316]],.49,.72,2)
    for (let j=0;j<6;j++) {
      const x=.665+.092*Math.sin(j*.64)
      const y=.4-.056*j
      spark(x,y,.82,.66)
      strike([[x-.074,y-.038],[x+.067,y+.029]],.26,.87)
    }
    // Minute flecks catch on the trailing margin of each wing.
    for (let j=0;j<114;j++) {
      const p=contour[Math.floor(random()*contour.length)]
      const span=.087*random()
      spark(p[0]+(random()-.5)*span,p[1]+(random()-.5)*span,.162+.34*random(),random())
    }
  }
  wire([[0,.114],[0,-.127],[0,-.24],[0,-.305]],.76,.1,1)
  star([0,.074],3.7,.13)
  star([0,-.03],2.37,.24)
  function mount(points,vertices,weights) {
    const geom=new THREE.BufferGeometry()
    geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geom.setAttribute('light',new THREE.Float32BufferAttribute(weights,3))
    const m=new THREE.ShaderMaterial({
      uniforms:{hour,focal,answer},defines:points?{POINTS:1}:{},
      vertexShader:chartVertex,fragmentShader:chartFragment,
      transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,
    })
    const layer=points?new THREE.Points(geom,m):new THREE.LineSegments(geom,m)
    layer.name=points?'Moth of stars':'The golden thread'
    layer.frustumCulled=false
    layer.renderOrder=points ? 8 : 7
    figure.add(layer)
  }
  mount(false,traces,lines)
  mount(true,stars,lamps)
  return {figure,hour,focal,answer}
}

// Times are measured from the first pull of the bell rope. The path stays
// below the ribs of the vault until the roof ends 13.2 m past the altar.
const knots=[
  [0,point(10.3,74.63,-.51)], [1.62,point(9.76,74.65,-.43)],
  [4.37,point(6.9,74.58,-.13)], [6.82,point(0,75.41)],
  [7.9,point(-3.9,76.44,.11)], [10,point(-15,82.1,.29)],
  [11.42,point(-21,87.4,3.71)], [13.48,point(-26,95.7,12.36)],
  [15.31,point(-27,99.7,16.61)],
]
export function passage(t,out) {
  const last=knots.length-1
  let i=0
  while (i<last-1 && knots[i+1][0]<t) i++
  const [ta,a]=knots[i], [tb,b]=knots[i+1]
  const [tp,p]=knots[Math.max(0,i-1)], [tn,n]=knots[Math.min(last,i+2)]
  const s=clamp((t-ta)/(tb-ta),0,1), end=s*s*(3-2*s)
  out.copy(a).multiplyScalar(1-end).addScaledVector(b,end)
  const x=(tb-ta)/(tb-tp)*s*(1-s)*(1-s)
  const y=(tb-ta)/(tn-ta)*s*s*(s-1)
  return out.addScaledVector(b,x).addScaledVector(p,-x).addScaledVector(n,y).addScaledVector(a,-y)
}

export function makeChoir(scene,camera,eye,seed) {
  const chart=makeChart(scene,seed)
  const {figure}=chart
  const entrance=point(-.95,76.68)
  const chest=vec(),iris=vec(),target=vec()
  const begin=vec(),rotation=new THREE.Quaternion()
  let prev=-1, live=false, lens=50, finish=false
  // Give the player the camera back on the same frame as input. Near
  // the doors, move back to the shoulder. Once beyond the vault, close
  // the eye briefly instead of flying backwards through solid masonry.
  const releaseFrom=vec(),releaseLook=new THREE.Quaternion()
  let release=-1,releaseFov=50,beyond=false,duration=.5
  function interrupt(hard=false) {
    if(hard)release=-1
    else if(live){
      release=0
      releaseFrom.copy(camera.position)
      releaseLook.copy(camera.quaternion)
      releaseFov=camera.fov
      beyond=prev>6.57
    }
    live=finish=false
  }
  function restore(vision,dt) {
    if(release<0)return
    if(release===0){
      const span=releaseFrom.distanceTo(camera.position)
      beyond=beyond||span>9.26||releaseLook.angleTo(camera.quaternion)>1.45
      duration=clamp(.295+.058*span,.35,.812)
    }
    release+=dt
    let progress
    if(beyond){
      const blink=smooth(release,0,.152)*(1-smooth(release,.245,.551))
      vision.closure=Math.max(vision.closure,blink)
      progress=release<.196?0:1
      if(release>=.551)release=-1
    }else{
      progress=smooth(release,0,duration)
      if(progress>=1)release=-1
    }
    if(progress<1){
      camera.position.lerp(releaseFrom,1-progress)
      camera.quaternion.slerp(releaseLook,1-progress)
      camera.fov=lerp(releaseFov,camera.fov,progress)
      camera.updateProjectionMatrix()
      vision.gaze=camera.position
    }
  }
  function update(vision,height,dt) {
    const t=vision.answer
    if (t>=0 && (prev<0 || t<prev-.01)) {
      release=-1
      begin.copy(camera.position)
      rotation.copy(camera.quaternion)
      lens=camera.fov
      live=t<1.5
      finish=false
    }
    prev=t
    if(t<0&&live)interrupt(!vision.flight?.homeward)
    if(t<0)finish=false
    if(t>15.37 && live){live=false;finish=true}
    vision.ascent=live
    figure.visible=t>1.44 && t<15.15
    restore(vision,dt)
    if(t<0 || t>16.15)return
    if(live)passage(t,camera.position)
    const intro=smooth(t,0,1.85)
    if(live)camera.position.lerp(begin,1-intro)
    const travel=ease(t,8.46,13.18)
    const portrait=1-smooth(camera.aspect,.49,1.12)
    iris.subVectors(camera.position,eye.position).setLength(27.24).add(eye.position)
    chest.lerpVectors(zenith,iris,travel)
    chest.x-=5.1*Math.sin(Math.PI*travel)
    chest.z-=12.3*Math.sin(Math.PI*travel)
    chest.y+=5.1*Math.sin(Math.PI*travel)+.47*Math.sin(t*1.49)*(1-travel)
    const unfold=smooth(t,6.36,9.63)
    chest.y-=12.1*(1-unfold)
    figure.position.copy(chest)
    const span=lerp(7.32+10.05*unfold,7.67,smooth(t,9.21,13.4))
    figure.scale.setScalar(span*(1-.39*portrait)*(1-.64*ease(t,13.37,15.15)))
    figure.lookAt(camera.position)
    figure.rotateZ(.057*Math.sin(t*1.8)+.343*Math.sin(travel*Math.PI))
    if (live) {
      target.lerpVectors(entrance,chest,smooth(t,1.14,5.88))
      target.lerp(eye.position,smooth(t,11.81,14.21))
      camera.lookAt(target)
      camera.quaternion.slerp(rotation,1-intro)
      const view=53-4.9*smooth(t,1.,5.43)+7.4*smooth(t,7.4,11.35)-7.12*smooth(t,11.86,15.36)
      camera.fov=lerp(lens,view+24*portrait,intro)
      camera.updateProjectionMatrix()
      vision.gaze=camera.position
      vision.closure+=smooth(t,14.72,15.32)
    } else if(finish) {
      vision.closure+=1-smooth(t,15.41,16.09)
    }
    chart.hour.value=t
    chart.focal.value=height*.5/Math.tan(camera.fov*Math.PI/360)
    chart.answer.value=vision.chime
  }
  return {update,interrupt}
}
