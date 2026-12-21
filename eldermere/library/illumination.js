import * as THREE from 'three'

const varying=/* glsl */ `
  uniform float age,clockTime,autumn,eclipse;
  varying vec3 atLocal;
  varying vec4 tint;
  varying vec3 flute;
  varying float bud;
  vec3 breath(vec3 p){
    float sweep=sin(clockTime*1.4+p.z*5.-p.x*9.);
    float gust=.27*sin(clockTime*2.6+p.z*13.+p.y*6.);
    float k=p.y*p.y;
    return p+vec3(k*(.011*sweep+.007*gust),k*.004*gust,k*.006*sweep);
  }
`

const wood=varying+/* glsl */ `
  attribute vec3 bevel;
  attribute vec2 date;
  attribute vec4 bark;
  void main(){
    float opening=smoothstep(0.,date.y,age-date.x);
    bud=age-date.x;
    vec3 p=breath(position+bevel*opening);
    atLocal=p;
    flute=normalize(bevel);
    tint=bark;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`
const leaf=varying+/* glsl */ `
  attribute vec3 twig,ray,blade;
  attribute vec4 season;
  void main(){
    float growth=smoothstep(0.,.549+.18*season.w,age-season.x);
    bud=age-season.x;
    float curl=sin(clockTime*2.7+season.w*18.+twig.x*29.)*.046;
    vec3 face=normalize(cross(blade,ray));
    float fold=position.z+position.y*position.y*(.126*sin(season.w*42.)-.124);
    vec3 tip=ray*position.y+blade*position.x*growth+face*length(ray)*(fold+curl*position.x);
    tip.y+=length(ray)*(1.-growth)*position.y*.86;
    vec3 p=breath(twig+growth*tip);
    atLocal=p;
    flute=vec3(position.xy,clamp(.45*face.y+.26*face.x+.38,-.1,1.));
    tint=season;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`
const paint=varying+/* glsl */ `
  uniform float castOnly;
  float line(float f,float w){
    float d=abs(fract(f+.5)-.5),s=fwidth(f);
    return mix(1.-smoothstep(w-.39*s,w+.46*s+.001,d),.5*w,smoothstep(.39,.78,s));
  }
  void main(){
    if(bud<0.)discard;
    if(castOnly>.5){
      gl_FragColor=vec4(1.,min(1.,max(.002,atLocal.y*1.66)),0.,1.);
      return;
    }
    vec3 p=atLocal;
    vec3 dye;
    float glow=1.-smoothstep(.026,.306,bud);
    float fade=smoothstep(-.09,.78,autumn);
    #ifdef MAPLE
      float hue=tint.y, n=tint.w;
      float spectral=.5+.5*sin((p.x+p.z*.79)*53.+7.*p.y);
      float high=clamp(tint.z*.68+.159*flute.z+.19*spectral+n*.099,0.,1.);
      float tintTime=autumn*1.35-.23*(p.y*.8+.3-hue*.9)-.24*n;
      float season=smoothstep(.06,.86,tintTime);
      float light=smoothstep(.2,1.,high+n*.237-.161);
      vec3 fern=mix(vec3(.024,.041,.013),vec3(.183,.219,.043),.11+.79*hue);
      vec3 newLeaf=mix(fern,vec3(.465,.494,.107),light*light);
      vec3 amber=mix(vec3(.271,.012,.002),vec3(1.064,.469,.038),smoothstep(.311,.781,hue+n*.062));
      dye=mix(newLeaf,amber,season);
      dye*=.21+light*.86;
      float mid=atan(flute.x,flute.y+.00001);
      float rib=line(mid*1.486,.052)*smoothstep(.09,.21,length(flute.xy));
      float rough=line((p.x+.8*p.y-.37*p.z)*294.+.08*sin(21.*mid),.123);
      dye*=.79+.21*rough;
      dye+=vec3(.576,.385,.078)*rib*(.16+.531*high);
      dye+=vec3(.112,.082,.016)*pow(max(0.,flute.y),4.)*(n+.18);
      dye+=vec3(.549,.32,.056)*glow;
    #else
      vec3 normal=normalize(flute);
      vec3 key=normalize(vec3(-.62,.53,.57));
      float illum=dot(normal,key);
      float a=tint.x*6.283185;
      float ripple=.47*sin(a*5.+tint.y*53.)+.28*sin(a*9.-tint.y*67.);
      float shift=ripple+.35*sin(tint.y*94.+a*4.);
      float lit=smoothstep(-.49,.96,illum-.24*ripple);
      float hatching=line(tint.x*24.+shift*1.07,.14);
      float split=line(tint.x*12.+.61*shift,.143);
      float fine=line(tint.x*48.+.63*shift,.082);
      vec3 bark=mix(vec3(.009,.009,.004),vec3(.208,.128,.04),lit*.78);
      bark*=.49+.47*tint.z+.18*tint.w*11.;
      bark*=1.-split*.65;
      float moss=smoothstep(.31,.91,.73*normal.y+.29*sin(7.*a+tint.y*55.));
      bark+=vec3(.024,.047,.003)*moss;
      dye=bark*(.65+.33*fine);
      dye+=vec3(.44,.311,.111)*hatching*lit*.65;
      dye+=vec3(.266,.181,.037)*pow(max(0.,-normal.x),6.)*tint.z;
      dye+=vec3(.839,.55,.09)*(1.-smoothstep(.006,.083,bud));
      dye+=vec3(.121,.092,.015)*glow;
    #endif
    gl_FragColor=vec4(dye*(1.+fade*.31)+vec3(.44,.226,.037)*eclipse,1.);
  }
`
const shadowVertex=/* glsl */ `
  uniform mat4 pageToLamp;
  varying vec2 sheet, ink;
  void main() {
    sheet=uv;
    ink=(pageToLamp*vec4(position,1.)).xy*.5+.5;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const shadowFragment=/*glsl*/ `
  uniform sampler2D shadow;
  uniform float age;
  varying vec2 sheet,ink;
  void main() {
    vec2 z=(sheet-vec2(.49,.393))*vec2(.73,1.012);
    float d=length(z);
    float t=smoothstep(2.1,2.37,age);
    if(t<=.0)discard;
    vec2 center=texture2D(shadow,ink).rg;
    float coverage=.146*center.x;
    float broad=.005+.014*center.y;
    vec2 axis=vec2(.119,.395)*broad;
    for(int i=0;i<9;i++){
      axis=mat2(-.7373688,.67549,-.67549,-.7373688)*axis;
      vec2 value=texture2D(shadow,ink+axis*sqrt(float(i)+.5)).rg;
      coverage+=value.x*(.158-.085*value.y);
    }
    float grain=sin(889.*sheet.y+1109.*sheet.x+1.4*sin(sheet.y*65.));
    float stipple=smoothstep(-.579,.673,grain);
    float root=1.-smoothstep(.003,.102,d);
    float quill=1.-smoothstep(.153,.157,length(vec2(z.x,z.y))+.003*grain);
    float inkDepth=t*min(.859,.35*root+(.432+.168*stipple)*coverage+.047*quill);
    gl_FragColor=vec4(.023,.014,.006,inkDepth);
  }
`

// Project the animated tree back onto the actual bend of the paper. The
// distance from each leaf to the page controls its penumbra in the print.
function silhouette(renderer,plant,frame,page,uniforms) {
  const target=new THREE.WebGLRenderTarget(544,544,{depthBuffer:true})
  const scene=new THREE.Scene()
  const camera=new THREE.OrthographicCamera(-.759,.759,.759,-.759,.01,4.12)
  camera.up.set(0,0,-1)
  camera.position.set(-.861,2,.63)
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  const localFromPage=frame.matrix.clone().invert()
  const pageToLamp=new THREE.Matrix4()
  const colour=new THREE.Color()
  for(const obj of plant.children) {
    const o=new THREE.Mesh(obj.geometry,obj.material)
    o.frustumCulled=false
    scene.add(o)
  }
  const shader=new THREE.ShaderMaterial({
    uniforms:{...uniforms,shadow:{value:target.texture},pageToLamp:{value:pageToLamp}},
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1,
    vertexShader:shadowVertex,fragmentShader:shadowFragment,toneMapped:false
  })
  const receiver=new THREE.Mesh(page.geometry,shader)
  receiver.name='Penumbra on laid paper'
  receiver.visible=false
  page.add(receiver)
  page.updateWorldMatrix(true,false)
  pageToLamp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  pageToLamp.multiply(localFromPage).multiply(page.matrixWorld)
  let last=-10
  return function expose(visible,age,clock) {
    receiver.visible=visible
    if(!visible){last=-10;return}
    if(clock>=last&&clock-last<(age<6.9?.042:.176))return
    last=clock
    const previous=renderer.getRenderTarget()
    const alpha=renderer.getClearAlpha()
    renderer.getClearColor(colour)
    uniforms.castOnly.value=1
    renderer.setRenderTarget(target)
    renderer.setClearColor(0,0)
    renderer.clear()
    renderer.render(scene,camera)
    renderer.setRenderTarget(previous)
    renderer.setClearColor(colour,alpha)
    uniforms.castOnly.value=0
  }
}

export function illumination(renderer,library,frame,geometry) {
  const uniforms={age:{value:0},clockTime:{value:0},autumn:{value:0},castOnly:{value:0},eclipse:{value:0}}
  const plant=new THREE.Group()
  plant.name='The Last Leaf'
  plant.matrix.copy(frame.matrix)
  plant.matrixAutoUpdate=false
  plant.visible=false
  for(const blades of [false,true]) {
    const material=new THREE.ShaderMaterial({
      defines:blades?{MAPLE:1}:{},uniforms,side:THREE.DoubleSide,toneMapped:false,
      vertexShader:blades?leaf:wood,fragmentShader:paint
    })
    const o=new THREE.Mesh(blades?geometry.leaves:geometry.wood,material)
    o.name=blades?'Five palmate lobes':'Leader, boughs and roots'
    o.frustumCulled=false
    plant.add(o)
  }
  library.root.add(plant)
  const shadow=silhouette(renderer,plant,frame,library.page,uniforms)
  function update(age,t,autumn=0,eclipse=0) {
    plant.visible=age>2.166
    if(plant.visible)geometry.flutter(age)
    uniforms.age.value=age
    uniforms.clockTime.value=t
    uniforms.autumn.value=autumn
    uniforms.eclipse.value=eclipse
    shadow(plant.visible,age,t)
  }
  return {update,plant}
}
