import * as THREE from 'three'
import { seeded } from '../ink/nib.js'

const vec=(...args)=>new THREE.Vector3(...args)
const PI=Math.PI
const diskVertex=/* glsl */ `
  varying vec2 point;
  void main(){
    point=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const diskFragment=/* glsl */ `
  varying vec2 point;
  uniform sampler2D grain;
  uniform float r;
  uniform float day;
  const float pi=3.14159265;
  vec2 radial(vec2 p,float sectors,float offset){
    float arc=pi*2./sectors;
    float a=mod(atan(p.y,p.x)+offset+arc*.5,arc)-arc*.5;
    return vec2(cos(a),sin(a))*length(p);
  }
  float pane(vec2 v,float thick){
    float cut=length(v);
    float aa=max(.001,.51*fwidth(cut));
    return 1.-smoothstep(1.-thick-aa,1.-thick+aa,cut);
  }
  void main(){
    vec2 p=point/r;
    float d=length(p);
    vec3 hand=texture2D(grain,p*.647).bar-.5;
    float whorl=.42*hand.x+.361*hand.y+.217*hand.z;
    vec2 petal=radial(p,12.,0.);
    vec2 side=radial(p,12.,.261799);
    float a=atan(p.y,p.x);
    float chorus=smoothstep(.11,.41,abs(sin(6.*a)));
    float flicker=sin(day*.71+d*1.6+hand.y);
    vec3 vermilion=mix(vec3(.794,.094,.053),vec3(.928,.248,.074),smoothstep(-.214,.239,whorl));
    vec3 amber=mix(vec3(.881,.294,.064),vec3(1.,.637,.136),smoothstep(-.13,.361,whorl));
    vec3 scarlet=mix(vermilion,amber,.656*exp(-d*2.42));
    vec2 lancet=(petal-vec2(.519,0.))/vec2(.356,.086+.105*smoothstep(.179,.934,d));
    float leaves=pane(lancet,.067);
    float buds=pane((abs(vec2(0.,side.y))+vec2(side.x-.734,0.)-vec2(0.,.055))/vec2(.094,.064),.03);
    float crown=pane((side-vec2(.851,0.))/vec2(.089,.116),.012);
    float jewel=pane((radial(p,6.,pi/6.)-vec2(.115,0.))/vec2(.069,.05),.06);
    float seam=abs(abs(sin(6.*a))-.62);
    float lead=1.-smoothstep(.012,.018,abs(d-.911));
    float rim=1.-smoothstep(.023,.036,abs(d-.961));
    float halo=1.-smoothstep(.028,.041,abs(d-.211));
    float ring=smoothstep(.021,.068,seam)-.16*chorus;
    // Each of the twelve lancets carries a smaller six-petalled flower
    // in lead and honey glass. Use a soft border at distant viewpoints.
    vec2 bud=(petal-vec2(.566,0.))*vec2(.731,1.);
    float theta=atan(bud.y,bud.x),rd=length(bud);
    float curve=.096+.027*cos(theta*6.);
    float aa=clamp(fwidth(rd)*.69,.004,.026);
    float fillet=1.-smoothstep(.014-aa,.014+aa,abs(rd-curve));
    float wire=1.-smoothstep(.011-aa,.011+aa,abs(petal.y));
    wire*=smoothstep(.211,.267,d)*(1.-smoothstep(.811,.834,d));
    float heart=1.-smoothstep(.049-aa,.049+aa,rd);
    float petals=max(fillet,wire*(1.-smoothstep(-aa,aa,curve-rd)));
    float opaque=max(max(max(halo,lead),rim),petals*.92);
    float clear=max(leaves,max(buds*.84,crown));
    clear=max(clear,jewel);
    clear=max(clear,1.-smoothstep(.056,.081,d));
    float scratch=smoothstep(-.461,.017,hand.z+.47*whorl);
    float silver=smoothstep(.444,.93,hand.x+.613*hand.z+.34*hand.y);
    float glass=clamp(clear+.27*ring,.0,1.);
    vec3 colour=mix(vec3(.007,.003,.002),scarlet,glass);
    colour*=.73+.27*scratch+.38*whorl+.076*flicker;
    colour=mix(colour,amber,max(.65*jewel,1.-smoothstep(.04,.078,d)));
    colour=mix(colour,vermilion,1.-smoothstep(.041,.071,d));
    colour=mix(colour,amber,heart*.849);
    colour+=silver*.179;
    colour*=1.-opaque*.98;
    colour+=vec3(.179,.056,.019)*opaque*scratch*.51;
    colour*=vec3(.896,.746,.783)*(1.-smoothstep(.952,1.07,d));
    gl_FragColor=vec4(colour,1.);
  }
`

// A fluted, tapering volume from the aperture to the plinth. An analytic
// line integral estimates how much dust each viewing ray crosses. The
// opaque shelving still occludes the rays as it passes in front of them.
const beamVertex=/* glsl */ `
  varying vec3 point;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    point=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`
const beamFragment=/* glsl */ `
  varying vec3 point;
  uniform vec3 start;
  uniform vec3 direction;
  uniform vec3 across;
  uniform vec3 up;
  uniform float distanceToLeaf;
  uniform float widthAtGlass;
  uniform float widthAtLeaf;
  uniform sampler2D grain;
  uniform float day;
  uniform vec4 book;
  void main(){
    vec3 sight=normalize(point-cameraPosition);
    float k=dot(direction,sight);
    vec3 offset=cameraPosition-start;
    float a=dot(offset,direction);
    float determinant=max(.001,1.-k*k);
    float t=(k*a-dot(offset,sight))/determinant;
    float reach=dot(point-cameraPosition,sight);
    t=clamp(t,0.,reach);
    float u=clamp((a+t*k)/distanceToLeaf,0.,1.);
    vec3 closest=offset+sight*t-direction*u*distanceToLeaf;
    float r=mix(widthAtGlass,widthAtLeaf,u);
    float radius=length(closest)/r;
    vec3 sheet=point-start;
    float along=dot(sheet,direction)/distanceToLeaf;
    vec2 polar=vec2(dot(sheet,across),dot(sheet,up))/max(.01,mix(widthAtGlass,widthAtLeaf,along));
    float covering=1.-smoothstep(.64,1.,radius);
    float section=atan(polar.y,polar.x);
    float slope=abs(sin(section*6.+.21));
    float lead=.61+.39*smoothstep(.21,.57,slope);
    float nick=texture2D(grain,polar*.18+vec2(day*.0047,.0)).a-.5;
    float thread=polar.x+.31*polar.y+.0037*nick;
    float q=clamp(floor(log2(.489/max(fwidth(thread),.000031))),2.,10.);
    float line=1.-smoothstep(.087,.384,abs(fract(thread*exp2(q)+.5)-.5)*2.);
    vec2 dust=texture2D(grain,gl_FragCoord.xy*.001953125).br-.5;
    float fade=smoothstep(-.031,.039,along)*(1.-smoothstep(.781,1.013,along));
    float distanceFade=smoothstep(.27,3.79,reach);
    float taper=.361+.639*(1.-smoothstep(.031,1.273,along));
    float collimation=clamp(1.-abs(k)*.233,.13,1.);
    float wet=.461+.573*line+.38*dust.y+.571*dust.x+.47*nick;
    float flow=covering*lead*fade*distanceFade*taper*collimation*(.225+.114*book.y);
    flow*=clamp(.367+.671*wet,.0,1.33);
    vec3 honey=mix(vec3(.633,.239,.059),vec3(.854,.498,.158),line);
    gl_FragColor=vec4(honey,flow);
  }
`
export function makeWindow(group,uniforms,centre){
  const start=vec().copy(centre),goal=vec(141.3,-2.87,-129.89)
  const normal=vec(-.9466,0,.3224).normalize()
  const width=centre.radius
  const disk=new THREE.Mesh(new THREE.CircleGeometry(width*1.266,112),new THREE.ShaderMaterial({
    uniforms:{grain:uniforms.pressGrain,r:{value:width},day:uniforms.readingTime},
    side:THREE.DoubleSide,toneMapped:false,vertexShader:diskVertex,fragmentShader:diskFragment
  }))
  disk.position.copy(start).addScaledVector(normal,-.275)
  disk.quaternion.setFromUnitVectors(vec(0,0,1),normal)
  disk.name='The window of the twelve lights'
  group.add(disk)

  const direction=vec().subVectors(goal,start)
  const distanceToLeaf=direction.length()
  direction.normalize()
  const across=vec().crossVectors(direction,vec(0,1,0)).normalize()
  const up=vec().crossVectors(across,direction).normalize()
  const widthAtGlass=width*.89,widthAtLeaf=2.661
  const mesh=new THREE.CylinderGeometry(widthAtLeaf,widthAtGlass,distanceToLeaf,72,1,true)
  const sun=new THREE.Mesh(mesh,new THREE.ShaderMaterial({
    uniforms:{
      start:{value:start},direction:{value:direction},across:{value:across},up:{value:up},
      distanceToLeaf:{value:distanceToLeaf},widthAtGlass:{value:widthAtGlass},widthAtLeaf:{value:widthAtLeaf},
      day:uniforms.readingTime,book:uniforms.bookPhase,grain:uniforms.pressGrain
    },
    transparent:true,side:THREE.BackSide,depthWrite:false,toneMapped:false,
    blending:THREE.AdditiveBlending,vertexShader:beamVertex,fragmentShader:beamFragment
  }))
  sun.name='Sun through rose glass'
  sun.position.lerpVectors(start,goal,.5)
  sun.quaternion.setFromUnitVectors(vec(0,1,0),direction)
  group.add(sun)
  return {start,goal,direction,across,up,widthAtGlass,widthAtLeaf,distanceToLeaf}
}

const sparksVertex=/* glsl */ `
  uniform float day;
  uniform float focus;
  uniform vec4 book;
  attribute vec3 quanta;
  varying vec2 star;
  void main(){
    vec3 p=position;
    float k=quanta.x;
    float w=quanta.y;
    float pulse=.61+.078*sin(day*4.617+k*12.6)+.064*cos(day*6.58+k);
    float scale=quanta.z;
    if(w<.5){
      p.x+=.174*sin(day*.55+k*2.);
      p.y+=.289*cos(k*12.59+day*.413)+.021*sin(day*1.97);
      p.z+=.101*sin(3.12+k*7.128+day*.649);
      pulse=.19+.91*pow(.5+.5*sin(day*1.694+k*149.619),4.);
      pulse*=.67+book.y*.913;
    }
    vec4 at=viewMatrix*vec4(p,1.);
    float near=max(.01,-at.z);
    at.z+=min(.141,.0147*near);
    gl_Position=projectionMatrix*at;
    gl_PointSize=clamp(focus*scale/near,w<.5?1.04:7.,w<.5?12.:224.);
    star=vec2(w,pulse*smoothstep(.31,3.41,near)*(1.-smoothstep(41.,89.,near)));
  }
`
const sparksFragment=/* glsl */ `
  varying vec2 star;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float q=dot(p,p);
    float lamp=star.x;
    float bead=exp(-q*1173.);
    float soft=exp(-q*13.);
    float mist=exp(-q*4.3);
    float jewel=exp(-q*5.4);
    vec3 d=mix(vec3(.817,.534,.214),vec3(1.,.47,.081)+bead*.47,lamp);
    float a=star.y*mix(jewel,1.64*bead+.276*soft+.074*mist,lamp);
    gl_FragColor=vec4(d,a);
  }
`
export function makeDust(group,window,lamps,uniforms) {
  const rand=seeded(167403),temp=vec()
  const pos=[],dose=[]
  const place=(p,kind,size)=>{
    pos.push(p.x,p.y,p.z)
    dose.push(rand(),kind,size)
  }
  for(let i=0;i<1420;i++){
    const along=rand()
    const r=1.12*Math.sqrt(rand())*THREE.MathUtils.lerp(window.widthAtGlass,window.widthAtLeaf,along)
    const a=rand()*PI*2
    temp.lerpVectors(window.start,window.goal,along)
    temp.addScaledVector(window.up,r*Math.cos(a))
    temp.addScaledVector(window.across,r*Math.sin(a))
    place(temp,0,.023+rand()**4*.091)
  }
  for(let i=0;i<1109;i++){
    temp.set(108+43*rand(),-20+22*rand(),-145+32*rand())
    place(temp,0,.012+rand()**4*.042)
  }
  for(const lamp of lamps)place(lamp.position||lamp,1,1.76*(lamp.power||1))
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geometry.setAttribute('quanta',new THREE.Float32BufferAttribute(dose,3))
  const focus={value:600}
  const dust=new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms:{day:uniforms.readingTime,focus,book:uniforms.bookPhase},
    transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,
    vertexShader:sparksVertex,fragmentShader:sparksFragment
  }))
  dust.name='Dust in the light'
  dust.frustumCulled=false
  group.add(dust)
  return focus
}
