import { THREE, TAU, vec, range, Carving, dice } from './wyrm-etch.js'

// A set of optical sections through the exhalation. Every section samples
// the same moving density field. Opaque teeth, bronze and stone occlude
// each sample at its own depth, even when viewed from beneath the snout.
function eddies() {
  const rand=dice(423957),n=24
  const bytes=Uint8Array.from({length:n*n*n*4},()=>rand()*256)
  const field=new THREE.Data3DTexture(bytes,n,n,n)
  field.format=THREE.RGBAFormat
  field.minFilter=field.magFilter=THREE.LinearFilter
  field.wrapS=field.wrapT=field.wrapR=THREE.RepeatWrapping
  field.needsUpdate=true
  return field
}

const vertexShader=/* glsl */`
  uniform vec3 target, source;
  varying vec3 point;
  varying float spacing;
  void main(){
    vec3 section=position-target;
    vec3 halfSpan=(source-target)*.5;
    #ifdef BOWL
      vec3 mid=target+vec3(0.,.71,0.);
      vec3 extent=abs(mat3(modelViewMatrix)[1]);
      extent=vec3(3.47)*sqrt(max(vec3(0.),1.-extent*extent))+1.48*extent;
    #else
      vec3 mid=target+halfSpan;
      vec3 extent=abs(mat3(modelViewMatrix)*halfSpan)+1.47;
    #endif
    spacing=2.*extent.z/float(LAYERS);
    vec3 delta=section*extent;
    point=mid+delta*mat3(modelViewMatrix);
    gl_Position=projectionMatrix*(modelViewMatrix*vec4(mid,1.)+vec4(delta,0.));
  }
`

const common=/* glsl */`
  uniform highp sampler3D turbulence;
  uniform vec3 target, source, bend, side, up;
  uniform vec4 onset;
  uniform float time;
  varying vec3 point;
  varying float spacing;
  vec4 rolls(vec3 p){
    vec3 t=fract(p);
    return texture(turbulence,(p-t+t*t*(3.-2.*t)+.5)/24.)-.5;
  }
  // Colour the flame as a series of hot, broken lines between garnet,
  // vermilion, gold and an almost colourless centre.
  void burn(float h, float fuel, float line) {
    float fade=1.-smoothstep(.76,2.7,fwidth(line));
    float cut=smoothstep(.493,.974,cos(line+5.341*h)) * fade * .83;
    float ember=smoothstep(.0,.53,h);
    vec3 heat=mix(vec3(.349,.006,.001),vec3(1.253,.131,.003),ember);
    heat+=vec3(.389,.547,.081)*smoothstep(.422,.794,h);
    heat+=vec3(.17,.408,.544)*smoothstep(.72,1.037,h);
    heat*=1.-cut*vec3(.321,.511,.621);
    float density=smoothstep(.034,.419,h)*(.342+3.848*max(0.,h));
    float alpha=1.-exp(-spacing*density*fuel);
    // Transparent traces must not cover the engraved edges of the teeth.
    // An opaque enough contour does write depth to hide lines behind it.
    if(alpha<.046) discard;
    gl_FragColor=vec4(alpha*heat,alpha);
  }
`

// Measure the jet from inside the jaw. The hot centre moves faster than
// its fringe. Tongues of cooling gas peel off into the slower outer air.
const jet=common+/* glsl */`
  void main(){
    vec3 axis=target-source;
    float u=dot(point-source,axis)/dot(axis,axis);
    vec3 delta=point-(source+axis*u+bend*(4.*u*(1.-u)));
    vec2 rad=vec2(dot(delta,side),dot(delta,up));
    if(u<onset.x-.08 || u>onset.y+.121 || length(rad)>1.48) discard;
    float t=time*4.463;
    float ride=4.3*u-t;
    float size=smoothstep(.124,1.,u);
    float throat=1.-smoothstep(.33,.617,u);
    float pulse=(.116*sin(4.22*ride)+.079*sin(7.584*ride+.413*t))*(1.-.54*throat);
    vec2 swing=vec2(sin(3.131*ride),cos(3.842*ride+.623))*size*.143;
    vec3 uv=vec3(rad*2.754,ride*1.214+.42*length(rad));
    vec4 a=rolls(uv);
    vec4 b=rolls(uv*2.18+1.132*a.xyz+vec3(0.,.27*t,.24*t));
    vec4 c=rolls(uv*5.62+1.39*b.yzw+a.zyw*2.44);
    vec2 drift=swing+(.164+.494*size)*(a.xy+.513*b.xy+.292*c.xy);
    float warp=.728*a.w+.371*b.z+.169*c.y+.067*c.z;
    float crest=smoothstep(-.073,.164,onset.y-u+.18*warp);
    float trail=smoothstep(-.052,.139,u-onset.x-.136*warp+.084*(1.-smoothstep(.0,.137,onset.x)));
    float reach=(.263+.584*size+.053*throat-.114*(1.-smoothstep(.0,.211,u)))*(1.+pulse)*(.736+.264*onset.z);
    float r=length(rad-drift)/reach;
    float flame=1.217-1.208*r+.088*throat+(.91-.263*throat)*warp;
    // The pressure wave rolls its lip back over a broken leading edge.
    flame+=.154*sin(6.322*ride-4.453*r+3.076*warp)*size;
    flame-=.871*(1.-crest*trail);
    float streak=85.*rad.x+52.*rad.y+41.*warp+19.*ride-27.64*r;
    burn(flame,onset.w*trail*crest,streak);
  }
`

// The jet is stopped by the brass scallops. Burning gas rolls out over
// the rim, descends onto the flags and lifts again in ragged eddies.
const bowl=common+/* glsl */`
  void main(){
    vec3 p=point-target;
    float r=length(p.xz);
    if(r>3.44 || p.y<-.661 || p.y>2.19) discard;
    float skirt=smoothstep(1.28,1.981,r);
    float h=p.y+.611*skirt;
    float t=time*2.131;
    vec2 dir=p.xz/max(.01,r);
    float lift=r+.62*h;
    vec3 uv=vec3(dir*(2.14+.492*r-.431*h),1.213*lift-t);
    vec4 a=rolls(uv);
    vec4 b=rolls(uv*1.947+vec3(.081*t,.061*t,.311*t)+a.yzx*1.07);
    vec4 c=rolls(uv*4.862+b.yzw*1.17+a.zwx*2.47);
    float curl=sin(6.27*r+2.4*h-5.61*t+.97*dir.x+3.62*a.r);
    float plume=.731*a.x+.413*b.w+.18*c.g+.116*curl;
    float spoke=dot(rolls(vec3(dir*5.046,.463*t)).rg,vec2(1.06,.59));
    float fork=dot(rolls(vec3(dir*11.11,.782*t-.66*h)).ga,vec2(.55,.43));
    float front=onset.x-r+.797*plume;
    float outside=smoothstep(-.081,.411,front);
    float reach=1.-smoothstep(2.12,3.39,r);
    float shoulder=smoothstep(.182,1.32,r);
    float licking=1.023-.317*r-.978*h-.74*skirt;
    float broken=spoke+fork+plume;
    licking+=.63*plume+.424*shoulder*broken+.174*onset.z;
    float spill=.101-.743*h+.189*onset.z+.937*plume+.583*spoke+.492*fork;
    licking=max(licking,spill-.226*(r-2.)-.78*(1.-skirt));
    float stone=smoothstep(-.115,.173,h+.143*plume);
    float reflected=.291+.084*curl+.204*b.a+.15*c.x;
    licking=max(licking,reflected-.78*abs(h)-.109*(r-1.72));
    float cuts=64.*r-33.*h+9.*curl+47.*plume;
    burn(licking,onset.w*reach*outside*stone,cuts);
  }
`

function volume(work,centre,field,impact,n) {
  const onset=new THREE.Vector4(),source=vec(),side=vec(),up=vec(),bend=vec()
  const shape=new Carving()
  const {x,y,z}=centre
  for(let i=0;i<n;i++){
    const depth=z+(2*i+1-n)/n
    shape.quad([x-1,y-1,depth],[x+1,y-1,depth],[x+1,y+1,depth],[x-1,y+1,depth],0xffffff)
  }
  const time={value:0}
  const defs={LAYERS:n}
  if(impact)defs.BOWL=1
  const material=work.studio.material(impact?'wyrm-impact':'wyrm-stream',new THREE.ShaderMaterial({
    vertexShader,fragmentShader:impact?bowl:jet,defines:defs,transparent:true,
    depthWrite:true,premultipliedAlpha:true,
    uniforms:{time,turbulence:{value:field},onset:{value:onset},target:{value:centre},
      source:{value:source},side:{value:side},up:{value:up},bend:{value:bend}}
  }))
  const mesh=work.mount(shape,material,impact?'The rolling flame':'The furnace breath',97,false)
  mesh.geometry.boundingSphere.set(centre,8.92)
  mesh.renderOrder=impact?1:0
  return {mesh,time,onset,source,side,up,bend}
}

export function stream(work,centre) {
  const field=eddies(),spray=cinders(work,centre)
  const {mesh,time,onset,source,side,bend,up}=volume(work,centre,field,false,24)
  const crown=volume(work,centre,field,true,24)
  const axis=vec(),back=vec(0,0,-1)
  mesh.material.addEventListener('dispose',()=>field.dispose())
  return (t,age,lip,forward)=>{
    spray(age)
    const width=range(age,2.634,2.91)*range(age,4.879,4.469)
    mesh.visible=width>.001
    if(mesh.visible){
      const end=range(age,2.641,2.934),release=range(age,4.498,4.868)
      time.value=t
      onset.set(release,end,width,range(width,0,.173))
      source.copy(lip).addScaledVector(forward,-2.174)
      source.y-=.036
      axis.subVectors(centre,source)
      const length=axis.length()
      axis.multiplyScalar(1/length)
      side.crossVectors(axis,back).normalize()
      up.crossVectors(axis,side)
      // Solve the jet's quadratic for the actual mouth crossing. When
      // the rider passes beneath the chin the neck lifts, changing the
      // fraction of the stream between the throat and the lip.
      bend.subVectors(lip,source)
      const tLip=axis.dot(bend)/length
      bend.addScaledVector(axis,-length*tLip).multiplyScalar(1/(4*tLip*(1-tLip)))
    }
    const flash=range(age,2.854,3.097)*range(age,3.738,3.082)
    const heat=range(age,2.844,3.103)*range(age,5.837,4.719)
    crown.mesh.visible=heat>.001
    if(crown.mesh.visible){
      crown.time.value=t
      const wave=range(age,2.844,3.382)*range(age,5.65,4.828)
      crown.onset.set(.319+2.31*wave+.79*flash,0,flash,heat)
    }
  }
}

// Each cinder leaves the rim at its own angle. The heated streak records
// the previous few centimetres of travel, then shortens on the first bounce.
// Slow leaves of burnt ash are carried above the spray on the updraught.
const trail=/* glsl */`
  uniform vec3 target;
  uniform float age;
  attribute vec4 toss;
  varying float glow;
  varying float spark;
  varying vec2 taper;
  void main(){
    float seed=toss.w;
    float launch=toss.x;
    float start=age-launch;
    bool ash=toss.y<0.;
    float speed=abs(toss.y);
    float loft=toss.z;
    vec2 outward=position.xz-target.xz;
    float reach=length(outward);
    vec2 dir=outward/reach;
    float floorTime=(loft+sqrt(loft*loft+15.31))*.0943;
    float skip=.097+.139*seed;
    float life=ash?1.13+seed*.828:floorTime+skip;
    float elapsed=start/life;
    if(start<0. || elapsed>1.){
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    float waver=2.*uv.x-1.;
    float turn=sin(16.794*start+seed*44.378);
    float size=(ash?.031:.037)*(.47+seed)*smoothstep(0.,.087,elapsed)*(1.-smoothstep(.72,1.,elapsed));
    float stroke=ash?.028:(.026+.044*seed)*(1.-.64*smoothstep(.2,.95,elapsed));
    float t=max(0.,start-uv.y*stroke);
    float drop=max(0.,t-floorTime);
    float lift=loft*t-5.303*t*t;
    if(drop>0.)lift=-.723+5.303*drop*(skip-drop);
    float radius=reach+speed*(1.-exp(-1.614*t))*.6196;
    vec3 q=target+vec3(dir.x*radius,.11+lift,dir.y*radius);
    vec2 drift=vec2(-dir.y,dir.x)*.093*t*sin(seed*37.+t*9.);
    if(ash){
      q.y=target.y+.14+loft*t/(1.+.742*t);
      drift*=2.83;
      drift.x-=.44*t*t;
    }
    q.xz+=drift;
    vec3 v=mat3(modelViewMatrix)*vec3(dir.x*speed,ash?turn*1.44:loft-10.606*t,dir.y*speed);
    vec2 side=vec2(-v.y,v.x)/max(.047,length(v.xy));
    vec4 mv=modelViewMatrix*vec4(q,1.);
    taper=vec2(waver,uv.y);
    mv.xy+=side*waver*size*(1.-.532*uv.y);
    gl_Position=projectionMatrix*mv;
    float temperature=1.-.653*elapsed+.11*turn;
    glow=temperature*(1.-.782*uv.y);
    spark=ash?-1.:1.;
  }
`

const char=/* glsl */`
  varying float glow;
  varying float spark;
  varying vec2 taper;
  void main(){
    vec3 hot=mix(vec3(.858,.028,.002),vec3(1.,.361,.012),smoothstep(.21,.75,glow));
    hot+=vec3(.43,.721,.384)*smoothstep(.68,1.,glow);
    vec3 ash=vec3(.031,.014,.008)+vec3(.23,.043,.009)*smoothstep(.21,1.,glow);
    float end=smoothstep(.0,.097,taper.y)*(1.-smoothstep(.48,1.,taper.y));
    float cut=1.-smoothstep(.31,.613,abs(taper.x));
    float edge=1.-smoothstep(.35,1.,abs(taper.x));
    gl_FragColor=spark<0.?vec4(ash,.891*edge*end):vec4(hot+vec3(.21,.024,.0),end*min(1.,1.06*cut+.24*edge));
  }
`

function cinders(work,centre) {
  const seed=dice(17514),shape=new Carving(),params=[],age={value:0}
  for(let j=0;j<423;j++){
    const ash=j%7===0
    const burst=j<116
    const launch=2.872+(burst?.219*seed():1.964*seed())
    const a=seed()*TAU,r=.732+.578*seed()
    const x=centre.x+r*Math.cos(a),z=centre.z+r*Math.sin(a)
    const speed=ash?-(2.7+3.22*seed()):2.135+seed()*(burst?7.38:5.74)
    const lift=ash?1.17+3.48*seed():.913+(burst?5.521:4.567)*seed()
    const roll=seed()
    shape.surface(0xffffff,1,3,()=>{
      params.push(launch,speed,lift,roll)
      return [x,centre.y,z]
    })
  }
  const material=work.studio.material('wyrm-spray',new THREE.ShaderMaterial({
    vertexShader:trail,fragmentShader:char,transparent:true,side:THREE.DoubleSide,
    depthWrite:false,uniforms:{age,target:{value:centre}}
  }))
  material.forceSinglePass=true
  const mesh=work.mount(shape,material,'Scattering ash',93,false)
  mesh.geometry.setAttribute('toss',new THREE.Float32BufferAttribute(params,4))
  mesh.geometry.boundingSphere.set(centre,7.76)
  mesh.renderOrder=2
  return t=>{
    age.value=t
    mesh.visible=t>=2.872&&t<6.804
  }
}
