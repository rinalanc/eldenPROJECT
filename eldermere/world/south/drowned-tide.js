import {DoubleSide,Vector4} from 'three'
import {lakeEtching} from '../../ink/lake-etching.js'
import {Carving,glaze} from '../carve.js'
import {noise,smooth,TAU} from '../land.js'

export const highWater=1.063
export const tenor=[7.24,16.29,315]
const {abs,cos,sin,max,min,hypot}=Math

// The first reach of the old processional road is still dry. Further
// along, the flags founder and turn east towards the tower's lower gate.
export function centre(z) {
  return tenor[0]*smooth(294.66,309.43,z)
}
export function span(z) {
  return 2.426-.54*smooth(285,295,z)-.36*smooth(294,304,z)
}
export function flagTop(z) {
  return 1+.168*smooth(278.1,282.36,z)-.065*smooth(287,291.14,z)-
    .078*smooth(294.4,300,z)+.119*smooth(305,310,z)-.117*smooth(320,326.01,z)+
    .077*smooth(328.14,332.4,z)-.104*smooth(336.72,339.32,z)
}
export function bed(x,z,ground){
  if(z<277.9||z>341.8||abs(x)>40.5)return null
  let lift=0
  if(z<=339.35&&x> -3&&x<tenor[0]+2.31){
    const m=abs(x-centre(z))-span(z)
    if(m<=.233)lift=(flagTop(z)-1)*smooth(.233,-.12,m)
  }
  const u=x/33.54,v=(z-310)/26.25,d2=u*u+v*v
  if(d2>.62&&d2<1.61){
    const t=Math.sqrt(d2)/radius(Math.atan2(u,v))
    lift=max(lift,shingle(t))
  }
  return lift>0?ground+lift:null
}
// The outline, the bank planting and the light colour at the very
// margin must agree, even where a shallow inlet cuts back on itself.
function radius(a){
  return 1+.051*cos(3*a+1.39)+.038*sin(5*a+.382)+.037*sin(11*a+.1)+.019*cos(21*a)
}
export function shingle(t) {
  return .094*smooth(.946,.994,t)*smooth(1.077,1.014,t)
}
export function shorePoint(a,t=1) {
  const r=t*radius(a)
  return [33.54*r*sin(a),310+26.25*r*cos(a)]
}

// The nearest flames throw a little light onto the steep faces of the
// ripples. The longer reflection still comes from the planar mirror.
const vigil=/* glsl */ `
  float wick(vec2 at,vec2 eye,float width,float turn) {
    float along=dot(at,eye);
    float across=abs(dot(at,vec2(-eye.y,eye.x))+turn);
    float stem=1.-smoothstep(.01,width+.091*max(0.,along),across);
    return stem*stem*smoothstep(-.63,.14,along)*(1.-smoothstep(.2,2.1+width*4.,along));
  }
`

// A horizontal set of tapered drypoint strokes, rotating into a second
// set when seen nearly end-on. The bell's wave packets perturb the cuts
// AND the projection, leaving the reflections registered between crests.
const tide=/* glsl */ `
  vec2 plane=vInkWorld.xz-vec2(0.,310.);
  vec2 eye=cameraPosition.xz-vInkWorld.xz;
  float grazing=1.-clamp(abs(cameraPosition.y-vInkWorld.y)/max(.001,dist),.0,1.);
  vec2 forward=eye*inversesqrt(dot(eye,eye)+.00001);
  float crossWay=smoothstep(.55,.86,abs(forward.x));
  vec2 drift=vec2(.0067*inkClock,.0019*inkClock);
  vec2 roll=texture2D(inkPlate,.0093*plane+drift).ab-.5;
  vec2 chop=texture2D(inkPlate,plane*vec2(.021,.076)+drift*1.26).ab-.5;
  vec2 scratch=texture2D(inkPlate,plane*vec2(.064,.397)+drift*1.17).ab-.5;
  vec2 scale=texture2D(inkPlate,plane*vec2(.319,.866)-drift*.819).ab-.5;
  float breath=sin(4.68*plane.y+.61*plane.x+3.31*roll.x+1.46*chop.x+.716*inkClock);
  float streak=.032*breath+.076*roll.x+.026*chop.x+.007*scratch.x;
  float stir=0.,foam=0.;
  float radius=length(plane-vec2(${tenor[0]},2.));
  for(int i=0;i<3;i++){
    float life=seePulse.x-.735-float(i)*1.6;
    float wave=radius-7.14*life+streak*2.13+.172*chop.x+.031*scale.x;
    float trail=1.-smoothstep(.123,2.81,abs(wave+1.89));
    float strength=trail*smoothstep(.01,.28,life)*(1.-smoothstep(3.14,4.2,life));
    float line=cos(5.91*wave+.07*radius+.38*scratch.y);
    stir+=line*strength;
    foam+=strength*smoothstep(.538,.997,line)*(.768+.343*chop.x+.177*scale.x);
  }
  vec2 rider=vInkWorld.xz-seePulse.yz;
  float wake=length(rider);
  float touch=seePulse.w*(1.-smoothstep(.5,1.98,wake));
  float pulse=sin(18.37*wake-6.56*inkClock+chop.x+.29*scratch.x);
  stir+=pulse*touch*.74;
  foam+=touch*smoothstep(.71,.98,pulse)*.48;
  float curve=streak+.049*stir;
  float streaks=.814*chop.x+.429*roll.x+.519*scratch.x+.121*breath;
  float bladeLight=smoothstep(-.32,.34,streaks);
  // Lay in long sweeps, then lift the tool quite clear of the page
  // through small pockets of shade. A change in the lean of the grain
  // keeps neighbouring ripples from running as perfectly parallel lines.
  float gap=smoothstep(-.229,.342,.72*scratch.x+.33*chop.x+.264*roll.x+.467*scale.x);
  float weight=.036+.176*bladeLight+.117*gap+.147*scratch.x+.117*scale.x+.104*foam;
  float tooth=.303*scratch.x+.231*chop.x+.194*scale.x+.109*scale.y+.083*tear;
  float longCut=cutAtScale(.127*(plane.y+curve),weight,.279,tooth,2.,.127*plane.y);
  float crossCut=cutAtScale(.127*(plane.x+curve),weight,.279,tooth,2.,.127*plane.x);
  float groove=mix(longCut,crossCut,crossWay);
  float nearBank=smoothstep(.875,.986,vGouge.y+.019*chop.x);
  float paint=smoothstep(-.288,.339,.627*scratch.x+.35*chop.x+.673*scale.x+.166*tear);
  float flash=groove*(.107+.527*paint+.409*gap)*(.418+.786*bladeLight);
  // A shallow green shelf shows under the wavelets. Small disturbances
  // lap the pier bases, out of phase with the bell's larger waves.
  vec2 choir=abs(vInkWorld.xz-vec2(${tenor[0]},315.))-vec2(5.1,5.21);
  float foot=abs(length(choir)-1.136)+streak;
  float roadZ=vInkWorld.z;
  float roadX=${tenor[0]}*smoothstep(294.66,309.43,roadZ);
  float width=2.426-.54*smoothstep(285.,295.,roadZ)-.36*smoothstep(294.,304.,roadZ);
  float kerb=abs(abs(plane.x-roadX)-width-.19*chop.x+streak);
  float shore=1.-smoothstep(.02,.636,kerb);
  shore*=1.-smoothstep(337.,339.,roadZ);
  float flood=.76*smoothstep(295.,299.,roadZ)*(1.-smoothstep(305.,308.,roadZ));
  flood+=.61*smoothstep(321.,325.,roadZ)*(1.-smoothstep(328.,332.,roadZ));
  float recede=.5+.5*cos(21.*kerb+1.46*chop.x-1.56*inkClock);
  float slap=.5+.5*sin(foot*17.02+2.51*chop.x-inkClock*2.186);
  float lace=(1.-smoothstep(.0,.693,foot))*slap*slap+.374*nearBank;
  lace+=.71*shore*(1.-flood)*recede*recede;
  float broad=smoothstep(-.37,.44,.419*chop.x+.94*roll.x+.09*breath);
  vec3 water=vec3(.003,.024,.018)+albedo*(.229+.161*roll.x+.228*flash);
  water+=vec3(.021,.114,.069)*broad*(.343+.491*paint);
  vec3 silver=vec3(.247,.486,.352);
  vec3 image=vec3(0.);
  // The higher well shares the mirror target. This distant water can
  // still be in the frustum while that surface owns the projection.
  float reflected=cameraPosition.z>242. ? inkMirrorMix : 0.;
  if(reflected>.001) {
    vec4 pos=inkMirrorVP*vec4(vInkWorld,1.);
    vec2 screen=.5+.5*pos.xy/max(.001,pos.w);
    vec2 warp=vec2(.023*chop.x+.012*scratch.x+.0067*breath+.028*stir,
      .0036*breath+.0056*chop.x+.0018*scale.x+.012*stir);
    reflected*=1.-smoothstep(.46,.501,max(abs(screen.x-.5),abs(screen.y-.5)));
    vec2 uv=clamp(screen+warp,.001,.999);
    vec2 tap=vec2(.004+.27*abs(warp.x),.00081);
    image=.58*texture2D(inkMirror,uv).rgb+
      .21*(texture2D(inkMirror,uv+tap).rgb+texture2D(inkMirror,uv-tap).rgb);
  }
  float blade=smoothstep(.038,.206,image.r);
  vec3 glaze=image*vec3(.96,.977,.881)*(.546+.628*grazing*grazing+.347*blade);
  water=mix(water,water*.49+glaze,reflected*(.465+.41*grazing));
  float gleam=smoothstep(.085,.529,scratch.x+.461*chop.x+.37*scale.x+.131*breath);
  vec3 slip=silver*(.086+.192*gleam+.131*foam+.196*lace);
  water*=.362+.873*flash;
  water*=1.-.451*shore*(1.-flood);
  water+=slip*flash*(.51+.827*gleam);
  vec3 ripple=mix(vec3(.163,.392,.24),vec3(.664,.449,.163),smoothstep(.32,.74,paint));
  water+=ripple*foam*(.168+.596*paint)*(.617+.689*flash);
  water+=vec3(.131,.229,.134)*lace*paint*paint*(.61+.831*groove);
  if(abs(plane.x)<15. && plane.y<5.) {
    float shake=.193*breath+.572*scratch.x+.774*chop.x+.291*stir;
    vec2 p=vInkWorld.xz;
    float embers=1.39*wick(p-vec2(-3.203,294.678),forward,.966,shake);
    embers+=wick(p-vec2(3.709,284.583),forward,.471,shake);
    embers+=wick(p-vec2(-3.668,287.316),forward,.436,shake);
    embers+=wick(p-vec2(3.558,289.526),forward,.541,shake);
    embers+=wick(p-vec2(-2.983,298.47),forward,.471,shake);
    embers+=wick(p-vec2(3.619,294.28),forward,.454,shake);
    embers+=wick(p-vec2(4.179,306.341),forward,.426,shake);
    embers+=wick(p-vec2(9.773,309.291),forward,.507,shake);
    water+=vec3(.864,.416,.096)*embers*(.016+.687*groove)*(.294+.692*paint);
  }
  return water;
`

export function flood({studio}) {
  const water=new Carving()
  // A single shared hub, then closed rings. No zero-area triangles at
  // the pole, no duplicate seam down the middle of the flood.
  const sectors=117,rows=21
  water.vertex(0,highWater,310,0x457964)
  for(let j=1;j<=rows;j++)for(let i=0;i<sectors;i++){
    const u=i/sectors,v=j/rows
    const [x,z]=shorePoint(TAU*u,v)
    const s=noise(x*.086,z*.133,2458)
    const bank=smooth(.72,.976,v)
    const path=smooth(span(z)+2.14,span(z)*.94,abs(x-centre(z)))
    const chancel=smooth(8,4.4,hypot(x-tenor[0],z-tenor[2]))
    const tint=glaze(0x214639,0x669975,min(1,.117+.362*s+.347*bank+.344*path))
    const a=water.vertex(x,highWater,z,tint,(.822+.618*s)*(1-.37*chancel),u,v)
    const b=i+1===sectors?a+1-sectors:a+1
    if(j>1)water.f.push(a-sectors,b-sectors,a)
    water.f.push(a,j===1?0:b-sectors,b)
  }
  const brush=studio.material('drownedTide',{kind:'water',side:DoubleSide})
  const ink=brush.onBeforeCompile
  const pulse=new Vector4(99,0,0,0)
  brush.onBeforeCompile=(shader,renderer)=>{
    ink.call(brush,shader,renderer)
    shader.uniforms.seePulse={value:pulse}
    shader.fragmentShader='uniform vec4 seePulse;\n'+vigil+shader.fragmentShader.replace(lakeEtching,tide)
  }
  brush.customProgramCacheKey=()=>'eldermere-drowned-tide-2'
  studio.mount(water,brush,'The Sunken See · Floodwater',209,false)
  return pulse
}
