import * as THREE from 'three';
import {Carving} from '../carve.js';
import {TAU,smooth,mix,random} from '../land.js';
import {lakeEtching} from '../../ink/lake-etching.js';
import {face,lid,eye} from './king-stone.js';
import {cx,cz,rx,rz,level} from './king-pool.js';

const {abs,sin,cos,sqrt,max,min}=Math;
const wave=/* glsl */`
  // Light enters the old faults from below, pauses in the king's eyes
  // and dies in the last beaten edge of gold. Height sets the delay.
  vec3 result=vec3(0.);
  bool hidden=false;
  if(vGouge.x>11.5) {
    float age=royalTear.x;
    float gilded=step(15.4,vGouge.x);
    float jewel=step(17.5,vGouge.x);
    float lid=step(13.5,vGouge.x)-gilded;
    float moment=2.16+.099*(vInkWorld.y-4.)+.097*sin(vInkWorld.x*4.184);
    float q=age-moment;
    float lamp=smoothstep(-.037,.179,q)*(1.-smoothstep(1.31,2.44,q));
    hidden=lamp<.034;
    float glint=exp(-4.74*abs(q-.268));
    float gleam=exp(-5.619*abs(q-.846));
    float pane=1.-carve(.417*vGouge.x+vGouge.y*.013,.312+.219*glint,.348,.126*dry);
    vec3 tint=mix(vec3(.961,.421,.069),vec3(.064,.713,.522),jewel);
    // Twelve facets between the old gold setting and the dark stone.
    if(jewel>.5){
      float angle=(vGouge.x-18.)*7.75702;
      float v=vGouge.y;
      vec2 cut=vec2(sin(angle),cos(angle))*(1.-v);
      float facet=.5+.5*cos(.523599*floor(1.909859*angle+.016)-1.93);
      float inner=.177+.663*facet*(1.-smoothstep(.13,.81,v))+.223*pane;
      tint=mix(tint*inner,vec3(.89,.655,.219),.746*(1.-smoothstep(.04,.159,v)));
      tint+=vec3(.81,.86,.451)*(1.-smoothstep(.016,.26,length(cut-vec2(-.29,.34))));
    }
    float flash=lamp*(.253+.591*glint+.231*gleam)*(.56+.77*pane);
    result=flash*tint*(.742+.483*lid+.221*gilded+.537*jewel)+.21*glint*vec3(.91,.64,.358);
  } else if(vGouge.x>1.5) {
    // Narrow incisions above the pool follow the tear from the corner of
    // the lid to the splash. Accelerate the bright flecks as they fall.
    float pulse=royalTear.y;
    float q=fract(vGouge.x), t=vGouge.y-inkClock;
    float cut=texture2D(inkPlate,vec2(.63*q,t*.267)).b-.5;
    float vein=texture2D(inkPlate,vec2(.268*q,t*.086)).a-.5;
    float glint=cos(31.416*q+2.12*vein+.236*sin(27.46*t));
    float jewel=step(7.7,vGouge.x);
    float sparkle=step(5.75,vGouge.x);
    float bright=glint*.294+.44*cut+.38*vein+.0288*sin(43.21*t);
    float streak=1.-carve(.722*q+.014*cut+.023*vein,.353+.29*bright,.369,.217*cut);
    hidden=vGouge.x>=5.&&vGouge.x<5.53&&vein+.29*cut<.074;
    float gold=step(9.8,vGouge.x);
    vec3 pearl=mix(vec3(.037,.283,.244),vec3(.193,.933,.703),.64+.61*bright);
    pearl=mix(pearl,vec3(.921,.661,.226),gold);
    float core=smoothstep(.11,.49,bright+.083*sparkle);
    vec3 luminous=pearl*(.074+.15*pulse+streak*(.427+.5*bright+.41*pulse)+.37*jewel);
    result=luminous + vec3(.614,.52,.295)*core*(.124+.692*streak+.43*jewel);
  } else {
    vec2 p=vInkWorld.xz-vec2(-156.5,184.);
    vec2 current=inkClock*vec2(.0016,-.0019);
    vec2 drift=texture2D(inkPlate,p*vec2(.042,.085)+current).ab-.5;
    vec2 grain=texture2D(inkPlate,p*vec2(.047,.48)-current*2.3).ab-.5;
    vec2 silk=texture2D(inkPlate,p*vec2(.267,.77)+current*3.9).ab-.5;
    float eddy=.113*drift.x+.042*grain.y+.011*silk.x;
    float t=royalTear.x;
    float d=length(p-vec2(-.626,2.315));
    float first=length(p-vec2(2.5,-3.987))-(t-.31)*3.647;
    float swell=d-(t-2.13)*2.693;
    float quiet=sin(29.387*(d+eddy)-8.974*inkClock);
    float a=sin(31.416*(first+eddy))*exp(-1.72*abs(first))*smoothstep(.31,.466,t)*(1.-smoothstep(.47,2.25,t));
    float b=sin(17.326*(swell+eddy+.028*silk.x)+.194*grain.y)*(1.-smoothstep(.15,1.36,abs(swell+.21)))
      *smoothstep(2.13,2.31,t)*(1.-smoothstep(3.47,5.42,t));
    float foam=exp(-4.29*d);
    float rings=quiet*exp(-.648*d)+a+b*1.58;
    float undulation=eddy+.026*quiet*exp(-1.044*d)+.021*a+.048*b;
    float dryInk=.512*grain.x+.341*grain.y+.687*silk.x+.564*drift.y+.171*rings;
    float skim=1.-carve(.16*(p.y+undulation),.198+.441*dryInk,.302,.317*grain.y+.419*silk.y+.366*grain.x);
    float lustre=skim*(.229+.753*smoothstep(-.218,.293,dryInk));
    float wet=exp(-.929*abs(p.x+.66+drift.x*.156))*(1.-smoothstep(2.51,3.52,p.y));
    vec3 tint=mix(vec3(.072,.153,.093),vec3(.113,.473,.352),wet+.27*drift.x);
    float flash=max(.0,rings)*(.18+.74*lustre)+.49*foam;
    vec3 wash=vec3(.002,.006,.005)+tint*lustre+vec3(.155,.47,.327)*flash;
    wash+=vec3(.74,.517,.223)*royalTear.z*(flash*.577+wet*.356*lustre);
    if(inkMirrorMix>.001){
      vec4 q=inkMirrorVP*vec4(vInkWorld,1.);
      vec2 samplePoint=.5+.5*q.xy/max(.001,q.w);
      float edgeFade=1.-smoothstep(.457,.498,max(abs(samplePoint.x-.5),abs(samplePoint.y-.5)));
      vec2 uv=clamp(samplePoint+vec2(.052*grain.x+.043*silk.x+.021*rings,undulation*.47),.001,.999);
      vec3 reflection=texture2D(inkMirror,uv).rgb;
      wash+=reflection*vec3(.72,.86,.727)*edgeFade*inkMirrorMix*(.031+1.36*lustre);
    }
    result=wash;
  }
  // Finish the derivative-based cuts before discarding unlit facets.
  if(hidden)discard;
  return result;
`;
function enamel(studio,pulse) {
  const m=studio.material('king · tealwater',{kind:'water',side:THREE.DoubleSide});
  const ink=m.onBeforeCompile;
  m.onBeforeCompile=(shader,renderer)=>{
    ink.call(m,shader,renderer);
    shader.uniforms.royalTear={value:pulse};
    shader.fragmentShader='uniform vec3 royalTear;\n'+shader.fragmentShader.replace(lakeEtching,wave);
  };
  m.customProgramCacheKey=()=>'eldermere-weeping-1';
  return m;
}

const flight=(u,q=0)=>[-157.075-.051*u+.074*u*q,
  9.551-2.219*u-3.722*u*u,187.89-1.575*u-.238*q*u];
function tear(t,side=0) {
  const arc=flight((t-.28)/.72,side);
  if(t>=.28)return arc;
  const q=t/.28;
  const p=face(3.267+.243*q+side*.062,lid(.062,1)-.729*q,.133+.053*q);
  // The stream leaves the cheek tangent to its free fall. Blend into
  // that arc before release so the offering follows the same surface.
  const k=smooth(.426,.987,q);
  return [mix(p[0],arc[0],k),mix(p[1],arc[1],k),mix(p[2],arc[2],k)];
}
function source(out) {
  // An uneven lip of water resting in the closed eyelid.
  const path=[];
  for(let i=0;i<=32;i++){
    const t=-.713+1.54*i/32;
    path.push([...eye(t,1,-.026,.146),.008+.102*sin(Math.PI*i/32),.88]);
  }
  out.tube(path,0x5bbf9b,8,1,(p,a,j,i)=>[...p.slice(0,4),2+a/TAU*.789,p[5]*.31]);
  for(const [q,w] of [[0,.181],[1.319,.034],[-1.719,.029],[.734,.061],[-.851,.049]]){
    const body=[];
    const n=q===0?42:32;
    for(let j=0;j<=n;j++){
      const u=j/n,t=q===0?u:u*1.006;
      const fall=max(0,(t-.28)/.72);
      const p=tear(t,q*(.529+.471*fall));
      // Keep the broad meniscus under the lid. Below the release,
      // cross-sectional area falls as the water gains speed.
      const speed=Math.hypot(1.575,2.219+7.444*fall);
      const taper=sqrt(2.721/speed);
      const scuff=(q?.024:.011)*sin(2.1*q+u*18)*sin(Math.PI*u);
      const width=w*taper*(.957+.093*sin(t*17+q*1.48));
      body.push([p[0]+scuff,p[1],p[2]+.529*scuff,width,.891]);
    }
    out.tube(body,0x5bbf9b,q===0?10:6,1,(p,a,j)=>[...p.slice(0,4),
      (abs(q)>1?5:3)+a/TAU*(abs(q)>1?.49:.94),1.363*j/n]);
  }
}
function drop(out,kind) {
  out.surface(0xa9ddd3,12,10,(u,t)=>{
    const q=2*t-1,a=TAU*u,r=sqrt(max(0,1-q*q))*(1-.391*q);
    return [r*sin(a),q*1.63,r*cos(a),1,kind+.873*u,.29*t];
  });
}

const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
function spray(out,amplitude) {
  const r=random(56825);
  for(let i=0;i<20;i++){
    const a=i*2.39996,d=r(.149,.813)*amplitude,h=r(.086,.362)*amplitude;
    out.tube(curve(8,f=>[d*f*sin(a),4*h*f*(1-f)-.019,d*f*cos(a),
      max(.003,.024*sin(Math.PI*f)*(.176+.411*amplitude))]),0xa6dad0,4,1,
      (p,t,j)=>[...p.slice(0,4),6+t/TAU*.731,j*.0671]);
  }
}

function moving(studio,mesh,surface,title) {
  const piece=studio.mount(mesh,surface,'The Weeping King · '+title,Infinity,false);
  piece.userData.noShadow=true;
  piece.visible=false;
  return piece;
}
function set(piece,p,r,h=r) {
  piece.visible=r>.001;
  if(!piece.visible)return;
  piece.position.fromArray(p);
  piece.scale.set(r,h,r);
  piece.updateMatrix();
}
export function falling({studio,camera},glints) {
  const basin=new Carving(),wisp=new Carving(),drop1=new Carving(),drop2=new Carving(),springs=new Carving();
  const pulse=new THREE.Vector3(12,0,0);
  const brush=enamel(studio,pulse);
  basin.surface(0x719a6d,79,3,(u,t)=>[cx+rx*sin(TAU*u)*t,level,cz-rz*cos(TAU*u)*t,.91,u,t]);
  const wet=studio.mount(basin,brush,'The wailing well',139,false);
  wet.userData.noShadow=true;
  source(wisp);
  studio.mount(wisp,brush,'The Weeping King · never dry',176,false).userData.noShadow=true;
  drop(drop1,10);drop(drop2,8);spray(springs,1);
  const gold=moving(studio,drop1,brush,'the offering');
  const pearl=moving(studio,drop2,brush,'the answer');
  const crest=moving(studio,springs,brush,'the first splash');
  const seams=studio.mount(glints,brush,'The Weeping King · the voice of the stone',103,false);
  seams.userData.noShadow=true;
  const impact=flight(1),offering=[-154,level+.491,180.013];
  const lamp=camera.parent?.userData?.southernLamps?.king;
  // The reply travels down the cheek, gathers just below the eye and
  // leaves the stone in a clean arc. Its contact is also the sound mark.
  let age=12;
  function restore(){
    pulse.set(12,0,0);
    if(lamp){lamp.scale=1;lamp.position.set(-157.17,10.42,187.49)}
  }
  studio.flows.push((dt,t)=>{
    const near=Math.abs(camera.position.x-cx)<99&&Math.abs(camera.position.z-cz)<99;
    if(age<12)age=min(12,age+dt);
    if(!near){
      gold.visible=pearl.visible=crest.visible=seams.visible=false;
      if(pulse.x!==12)restore();
      return;
    }
    const fill=smooth(.266,1.071,age)*(1-smooth(2.113,4.378,age));
    const echo=smooth(2.03,2.521,age)*(1-smooth(3.739,6.821,age));
    seams.visible=age>2.057&&age<6.997;
    pulse.set(age,fill,echo);
    const coin=min(1,age/.31);
    offering[1]=level+.491*(1-coin*coin);
    set(gold,offering,.132*(1-smooth(.31,.397,age)));
    const rise=smooth(.461,1.16,age),descent=smooth(.886,1.253,age);
    const f=age<1.253?.28*descent:.28+.72*min(1,(age-1.253)/.877);
    const pos=f<1?tear(f):impact;
    if(f<1){
      pos[1]-=.047*rise;
      pos[2]-=.157*rise*(1-smooth(.672,1,f));
    }
    const gain=rise*(1-smooth(2.06,2.21,age));
    set(pearl,pos,.31*gain,gain*(.242+.164*descent+.048*sin(31.047*age)));
    const after=age-2.13;
    const cap=.739+.228*sin(12.1*t)+1.93*smooth(0,.087,after)*(1-smooth(.11,.471,after));
    set(crest,impact,cap,.613+.327*sin(16.37*t)+max(.0,cap-1)*.839);
    if(lamp){
      const low=smooth(.984,1.461,age)*(1-smooth(2.626,4.62,age));
      lamp.scale=1+fill*2.34+echo*2.133;
      lamp.position.set(-157.17,mix(10.42,max(4.073,pos[1]),low),mix(187.49,pos[2]-.496,low));
    }
  });
  return {activate(){age=0},reset(){age=12;restore()},pulse};
}
