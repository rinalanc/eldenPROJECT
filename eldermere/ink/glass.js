import * as THREE from 'three'

// The membranes are individually coloured triangles. The lead and gilding
// sit above them as their own geometry. The cuts run along the wing in UV
// space so each stroke stays on its cell as it curls.
const vertexShader = /* glsl */ `
  #include <common>
  #include <morphtarget_pars_vertex>
  uniform vec3 dye;
  varying vec3 pigment;
  varying vec2 fan;
  varying vec3 point;
  void main() {
    fan=uv;
    pigment=dye;
    #ifdef USE_COLOR
      pigment*=color.rgb;
    #endif
    vec3 transformed=position;
    #include <morphinstance_vertex>
    #include <morphtarget_vertex>
    vec4 v=modelMatrix*vec4(transformed,1.);
    point=v.xyz;
    gl_Position=projectionMatrix*viewMatrix*v;
  }
`
const fragmentShader = /* glsl */ `
  uniform sampler2D inkPlate;
  uniform vec3 inkMist;
  uniform float inkAir;
  uniform float inkClock;
  uniform vec4 wingLight;
  varying vec2 fan;
  varying vec3 pigment;
  varying vec3 point;
  // Line density grows toward the base of a scallop and across the
  // underside. At a glancing angle it collapses into the average tint.
  float hatch(float phase, float r) {
    float level=clamp(log2(.30/max(.00031,fwidth(phase))),2.,8.);
    float k=exp2(floor(level));
    vec2 slits=abs(fract(phase*k*vec2(1.,2.))*2.-1.);
    vec2 strokes=1.-smoothstep(vec2(r-.196),vec2(r+.176),slits);
    return mix(strokes.x,strokes.y,smoothstep(.11,.89,fract(level)));
  }
  void main() {
    float u=fan.x, v=fan.y;
    float beat=wingLight.x, wake=wingLight.y;
    vec3 sight=cameraPosition-point;
    float d=max(.01,length(sight));
    vec3 V=sight/d;
    vec3 N=normalize(cross(dFdx(point),dFdy(point)));
    float face=abs(dot(V,N));
    vec3 lantern=normalize(vec3(-4.4,89.,-305.)-point);
    float back=abs(dot(N,lantern));
    float sheen=abs(dot(N,normalize(V+vec3(-.436,.829,-.35))));
    vec2 s=vec2(u*1.74,v+u*.23);
    vec4 a=texture2D(inkPlate,s*.121+vec2(.333,.71));
    vec4 b=texture2D(inkPlate,s*.509);
    vec4 c=texture2D(inkPlate,vec2(s.x*2.21,s.y*4.36));
    float smear=a.a-.5, tooth=b.a-.5;
    float rough=c.b-.5;
    float toothline=v+.0042*smear+.00182*tooth+.00087*rough;
    float vane=toothline+.014*sin(4.97*u+v*3.37);
    float stria=hatch(vane-.057*u,.248+.21*smear+.06*tooth);
    float counter=hatch(.518*u+.24*v+.0056*sin(39.*v)+.001*smear,.196+.19*smear);
    float flutes=abs(sin(v*21.991149));
    float veins=1.-smoothstep(.047,.21,flutes);
    float shoulder=1.-smoothstep(.21,.91,flutes);
    float red=smoothstep(.06,.38,pigment.r-pigment.g);
    float gold=smoothstep(.195,.432,pigment.g)*smoothstep(.11,.66,pigment.r);
    float green=smoothstep(.005,.085,pigment.g-pigment.r);
    float light=smoothstep(.018,.28,dot(pigment,vec3(.48,.39,.13)));
    float corner=1.-smoothstep(.043,.46,face);
    float shade=1.-smoothstep(.043,.27,u);
    float border=1.-smoothstep(.005,.071,min(v,1.-v));
    float fine=smoothstep(.51,.78,c.r+rough*.17+tooth*.23);
    float broken=smoothstep(-.12,.34,rough*.47+tooth+.7*smear);
    float cuts=.685*stria+.29*counter*(.31+.92*broken)+.227*fine+.238*veins;
    float pressure=clamp(cuts*(.89+.44*corner+.47*shade)+.193*border+.052*tooth,.0,.93);
    float wave=.5+.5*cos(beat*6.28318-3.72*u-1.31*tooth);
    float sun=(.49+.37*back+.59*pow(sheen,4.3)+.21*wave)*(.54+.46*wake);
    float pulse=exp(-pow(abs(fract(wingLight.w*.586-u*.34-.5)+.001-.5)*7.,2.));
    float flame=wake*(.06+.29*wave+.31*pulse)+wingLight.z*.72;
    vec3 stain=pigment*vec3(.972,.944,.859);
    stain*=.63+.41*sun+.68*smear+.28*tooth+.32*rough;
    stain+=vec3(.243,.039,.008)*red*flame;
    stain+=vec3(.627,.315,.074)*gold*flame*(.39+.61*sun);
    stain+=vec3(.014,.107,.071)*green*(.24+.61*sun+.34*wave);
    // Bubbles, inclusions and a trace of amber along the lead. Let the
    // uneven glass catch red light as the raised tips turn toward the eye.
    float vein=1.-smoothstep(.011,.13,abs(tooth+.64*smear+.094*rough));
    float wear=smoothstep(.12,.447,smear+.73*tooth+.26*rough);
    stain*=mix(vec3(1.),vec3(.812,.751,.728),.74*shoulder+.22*wear);
    stain+=vec3(.109,.041,.006)*(.54*red+.86*green)*(.21+wave)*(.51*vein+.83*wear);
    stain+=vec3(.168,.092,.032)*wear*(.26+.62*sun)*shoulder;
    float fibre=smoothstep(.71,.94,b.r+.21*rough);
    vec3 dust=vec3(.195,.104,.047)*fibre*broken;
    stain+=dust*(.22+.78*light);
    float glint=pow(sheen,39.)*(.31+.62*broken)+pow(1.-face,5.)*.19;
    vec3 result=(stain+.31*glint*vec3(.88,.51,.24))*(1.-pressure*.956);
    result*=1.-shade*.53;
    result+=vec3(.024,.008,.004)*(1.-stria);
    vec3 bronze=vec3(.72,.63,.428)*dot(result,vec3(.41,.47,.12));
    result=mix(bronze,result,.077+.923*wake);
    float air=1.-exp(-max(0.,d-11.)*inkAir);
    result=mix(result,inkMist,air);
    float opacity=clamp(1.-.10*wake+.076*pressure-.086*sun-.09*gold*flame+.067*corner,.724,.982);
    gl_FragColor=vec4(result,opacity);
  }
`

export function makeGlass(common, options) {
  const glass=new THREE.ShaderMaterial({
    side:THREE.DoubleSide, vertexColors:options.vertexColors!==false,
    transparent:true, depthWrite:true, depthTest:true, forceSinglePass:true,
    toneMapped:false, vertexShader, fragmentShader,
    uniforms:{
      dye:{value:new THREE.Color(options.color ?? 0xffffff)},
      inkPlate:common.inkPlate, inkAir:common.inkAir, inkMist:common.inkMist,
      inkClock:common.inkClock, wingLight:common.wingLight,
    },
  })
  glass.name='Hand-coloured glass'
  return glass
}
