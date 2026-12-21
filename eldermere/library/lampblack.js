import * as THREE from 'three'
import { burin } from '../ink/burin.js'

// The gallery has hundreds of stationary reading lights. A small volume
// stores total irradiance and its incident direction at each sample. The
// direction is premultiplied so it fades evenly between adjoining lamps.
const low=new THREE.Vector3(60,-93,-163)
const extent=new THREE.Vector3(113,138,67)
const dimensions=[144,168,80]

function makeLighting() {
  const [w,h,d]=dimensions,n=w*h*d
  const cells=new Uint32Array(n)
  const pixels=new Uint8Array(cells.buffer)
  cells.fill(0x00808080)
  const texture=new THREE.Data3DTexture(pixels,w,h,d)
  texture.name='Reading lights'
  texture.minFilter=texture.magFilter=THREE.LinearFilter
  texture.unpackAlignment=1
  texture.needsUpdate=true
  const spacing=[extent.x/w,extent.y/h,extent.z/d]
  const clamp=(v,upper)=>Math.min(upper,Math.max(0,v))
  const axis=(r,x,a,s,limit)=>[clamp(Math.floor((x-r-a)/s),limit),clamp(Math.ceil((x+r-a)/s),limit)]
  function mark(pos,size=4.9,power=1) {
    const x=pos.x,y=pos.y,z=pos.z
    const [sx,sy,sz]=spacing
    const [x0,x1]=axis(size,x,low.x,sx,w), [y0,y1]=axis(size,y,low.y,sy,h), [z0,z1]=axis(size,z,low.z,sz,d)
    const limit=size*size
    for(let k=z0;k<z1;k++){
      const dz=z-(low.z+(k+.5)*sz)
      for(let j=y0;j<y1;j++){
        const dy=y-(low.y+(j+.5)*sy)
        let a=((k*h+j)*w+x0)*4
        for(let i=x0;i<x1;i++,a+=4){
          const dx=x-(low.x+(i+.5)*sx)
          const dist=dx*dx+dy*dy+dz*dz
          if(dist>=limit)continue
          const t=dist/limit
          const flux=power*(1-t)*(1-t)/(1+12*t)
          const q=flux*116/Math.sqrt(.22+dist)
          pixels[a]=clamp(pixels[a]+q*dx+.5,255)
          pixels[a+1]=clamp(pixels[a+1]+q*dy+.5,255)
          pixels[a+2]=clamp(pixels[a+2]+q*dz+.5,255)
          pixels[a+3]=Math.min(255,pixels[a+3]+flux*173+.5)
        }
      }
    }
  }
  function bake(lamps) {
    cells.fill(0x00808080)
    for(const lamp of lamps){
      const p=lamp.position||lamp
      mark(p,lamp.radius||4.9,lamp.power??1)
    }
    texture.needsUpdate=true
  }
  return {bake,texture}
}

const vertex=/* glsl */ `
  varying vec3 litPosition;
  varying vec3 cutPosition;
  varying vec2 quill;
`
const project=/* glsl */ `
  mat4 pageMatrix = modelMatrix;
  #ifdef USE_INSTANCING
    pageMatrix *= instanceMatrix;
  #endif
  litPosition=(pageMatrix*vec4(transformed,1.)).xyz;
  vec3 sizes=vec3(length(pageMatrix[0].xyz),length(pageMatrix[1].xyz),length(pageMatrix[2].xyz));
  cutPosition=position*sizes;
  quill=uv;
`

const fragment=/* glsl */ `
  varying vec3 litPosition;
  varying vec3 cutPosition;
  varying vec2 quill;
  uniform sampler2D pressGrain;
  uniform highp sampler3D readingLights;
  uniform vec3 atlasMin;
  uniform vec3 atlasExtent;
  uniform vec4 quillStyle;
  uniform vec4 windowCentre;
  uniform vec4 deskLight;
  uniform vec4 flightLight;
  uniform vec4 travelLight;
  uniform vec4 bookPhase;
  uniform float readingTime;

  uniform float inkPitch;
  ${burin}

  // Each new cut shares its ink with its neighbours as the paper gets
  // closer. Integrate the part of the cut that lands inside the pixel
  // so the tilted gold leaf and the carpet hold still on a slow pan.
  float penLine(float axis,float opening,float frequency,float drift) {
    return openCut(axis,opening,frequency*.961,drift,-.5);
  }

  float glowAt(vec4 lamp,vec3 world,vec3 n) {
    vec3 d=lamp.xyz-world;
    float r=dot(d,d);
    float falloff=1./(1.+r);
    return lamp.w*falloff*(.317+.683*max(.0,dot(n,d*inversesqrt(.008+r))));
  }

  vec3 colours(vec3 ink, vec3 light, vec3 normalEye) {
    float kind=quillStyle.x;
    float pressure=min(1.,quillStyle.y);
    if(kind==.0&&ink.g<.003&&litPosition.x>148.)return ink*.062;
    vec3 n=normalize(inverseTransformDirection(normalEye,viewMatrix));
    vec3 world=litPosition;
    vec3 sight=cameraPosition-world;
    float dist=max(.001,length(sight));
    vec3 v=sight/dist;
    float facing=abs(dot(n,v));
    float edge=1.-smoothstep(.03,.52,facing);
    vec3 p=cutPosition*quillStyle.z;
    vec2 grainCoord=p.xz+vec2(p.y*.47,-p.y*.83);
    vec3 pull=texture2D(pressGrain,grainCoord*.137).bar-.5;
    vec3 wave=texture2D(pressGrain,grainCoord*.034).bar-.5;
    float change=.403*pull.y+.37*wave.y+.256*pull.x+.161*wave.z;
    float chip=smoothstep(-.09,.31,change+.107*wave.y);
    vec3 seed=(world-atlasMin)/atlasExtent;
    vec4 cabinet=texture(readingLights,clamp(seed,0.,1.));
    vec3 lobe=(cabinet.xyz-vec3(.50196))*2.;
    float fire=max(0.,cabinet.a*.57+.54*dot(n,lobe));
    float flicker=.054*sin(readingTime*3.671+world.x*.78)+.023*sin(readingTime*6.481+world.z*.626);
    float lamp=fire*(1.+flicker)+glowAt(travelLight,world,n);
    float wick=glowAt(deskLight,world,n);
    float bird=glowAt(flightLight,world,n);

    vec3 shaft=normalize(vec3(141.3,-2.42,-129.89)-windowCentre.xyz);
    vec3 rel=world-windowCentre.xyz;
    float s=dot(rel,shaft);
    vec3 cone=rel-s*shaft;
    vec3 right=normalize(cross(shaft,vec3(0.,1.,0.)));
    vec3 lift=cross(right,shaft);
    vec2 rose=vec2(dot(cone,right),dot(cone,lift));
    float rim=length(rose);
    float angle=atan(rose.y,rose.x);
    float gate=1.-smoothstep(.63,1.18,rim/max(2.35,windowCentre.w*.93-.066*s));
    float lead=.69+.31*smoothstep(.07,.42,abs(sin(angle*6.+.23)));
    float ray=gate*lead*(1.-smoothstep(38.,48.,s))*smoothstep(-1.,3.,s);
    float high=max(0.,dot(n,-shaft));
    float key=clamp(dot(light/(ink+vec3(.037)),vec3(.263,.62,.117)),0.,1.37);
    float rimLight=smoothstep(.011,.866,dot(n,normalize(vec3(-.27,.42,.86))));
    float bounce=max(0.,n.y);
    float margin=clamp(.534*key+.239*high+.131*bounce+.141*edge+.082*rimLight,0.,1.1);
    float descent=smoothstep(9.,50.,-world.y);
    float ceiling=smoothstep(15.,40.,world.y);
    float fall=1.-.84*descent-.67*ceiling;
    float range=length(world.xz-vec2(139.2,-129.89));
    float screen=smoothstep(9.,22.,range);
    float gallery=screen*smoothstep(100.,114.,world.x);
    float entry=1.-smoothstep(99.,115.,world.x);
    float chamber=smoothstep(93.,114.,world.x)*(1.-smoothstep(148.,170.,world.x));
    float mystery=1.-smoothstep(33.,75.,dist);
    float glint=pow(max(0.,dot(reflect(shaft,n),v)),11.);
    float flame=lamp+.77*wick+.59*bird;
    float amber=clamp(.49*flame+.331*ray+.211*key,0.,1.);
    vec3 gold=vec3(1.,.544,.147);
    vec3 fill=vec3(.71,.87,.783);
    vec3 warmth=mix(vec3(.928,.942,.913),vec3(1.076,.542,.193),amber);
    float bright=clamp(.513*margin+.22*high+.51*flame+.126*rimLight+.273*ray+.191*change+.061,0.,1.);
    float width=.109+.613*bright+.361*change+.081*edge;

    // The wider stroke lies along the grain. Shorter cross strokes
    // collect in shadow and break where the edge has been worn smooth.
    float axis=dot(p,vec3(.253,1.,.371));
    float hatchAxis=dot(p,vec3(-.79,-.193,.874));
    float nick=.041*wave.y+.012*pull.y+.0095*sin(6.691*p.x+.661*p.y+2.47*p.z);
    float crumb=.164*wave.x+.34*pull.y+.12*pull.z+.084*sin(3.73*p.x+5.123*p.z+.47*p.y);
    float ripple=.093*sin(1.087*p.x+2.412*p.z+2.38*p.y+wave.z);
    axis+=nick+ripple;
    hatchAxis+=.054*wave.z+.071*wave.y-.48*ripple;
    vec3 pigment=ink*fill;
    float patina=.53+.37*chip+.12*pull.z+.157*wave.y;
    float size=.367;
    if(kind==1.){
      axis=dot(p,vec3(.723,.117,.774))+.73*nick;
      float ring=sin((axis+(.243*wave.z+.146*wave.y))*27.82);
      width+=.097*ring+.047*high;
      pigment=ink*vec3(1.63,1.295,.971)+vec3(.051,.019,.008)*patina;
      pigment+=gold*(.12*gallery+.043)*(.86+.54*crumb)*(.53+.87*chip);
      width+=.07*gallery+.231*crumb;
      size=.391;
    }else if(kind==2.){
      if(ink.r<.03)return (.423+.561*chip)*ink+vec3(.0093,.0063,.0026)*glint;
      float polish=pow(max(.0,dot(normalize(v-shaft),n)),7.);
      float spec=.53*max(.0,dot(n,-shaft))+.33*chip+.77*edge+.74*polish;
      pigment=mix(ink,vec3(.694,.37,.09),.473)+gold*spec*patina;
      pigment+=vec3(.775,.569,.263)*(.54*glint+.34*edge+.122*high)*(.184+.81*chip);
      // At the scale of the hanging chains a bright edge is often
      // the only part of a link wide enough to catch the eye.
      float collar=smoothstep(4.3,10.83,dist)*smoothstep(103.,115.,world.x);
      pigment+=vec3(1.07,.74,.314)*collar*(.061+.583*spec)*(.493+.66*patina);
      width+=.086*spec+.049+.154*collar;
    }else if(kind==3.){
      // Pages keep the pressure of the printed drawing. A few shallow
      // comb lines cross the gutter where the sheet folds over itself.
      float seam=1.-smoothstep(.01,.24,abs(quill.x-.5));
      float faceUp=.3+.7*abs(n.y);
      float faceLight=smoothstep(-.21,.799,dot(n,vec3(-.339,.777,.447)));
      float curl=(1.-faceUp)*.51+.171*(1.-faceLight);
      float keyLine=penLine(quill.x+.002*sin(quill.y*8.3),.036+.23*curl,.367,.021*wave.y);
      float deck=smoothstep(112.,115.4,world.x)*(1.-smoothstep(135.6,139.,world.x));
      vec3 sheet=ink*vec3(1.125,1.121,1.169)*(.585+.271*faceUp+.124*ray+.052*key+.063*deck);
      sheet*=1.-deck*(.051+.149*curl+.12*abs(change)+.081*seam);
      sheet*=1.-.27*keyLine-.061*pressure+.059*change-.077*seam*curl;
      return sheet*mix(.91,1.,mystery);
    }else if(kind==4.){
      pigment=ink*vec3(1.47,1.21,1.17)+vec3(.036,.009,.007)*patina;
      pigment+=gallery*(vec3(.038,.012,.004)*patina+ink*vec3(.71,.59,.43));
      pigment*=1.-.183*gallery*smoothstep(9.,29.,dist);
      width+=.041*gallery+.301*crumb;
      // The bird's verdigris mantle catches cool light from the shelves.
      float emerald=smoothstep(.002,.042,ink.g-ink.r);
      vec3 wool=ink*vec3(.863,1.613,1.251)+vec3(.007,.029,.024)*patina;
      pigment=mix(pigment,wool,emerald);
      warmth=mix(warmth,vec3(.996,.958,.881),emerald);
      axis=dot(p,vec3(.192,1.,.069))+.67*nick;
      width+=.18*chip-.04;
      // The corridor runner carries a repeating feather, picked out in
      // old straw and faded madder. Its warp follows the crooked selvedge
      // in the mesh. The lit spine of the quill never leaves the fabric.
      if(quill.x>3.9) {
        vec2 loom=vec2((quill.x-4.)*15.7,quill.y*1.452);
        float worn=smoothstep(.194,.71,.37+.39*pull.x+.48*wave.z+.23*wave.y);
        float fw=clamp(.84*max(fwidth(loom.x),fwidth(loom.y)),.001,.09);
        vec2 cell=vec2(fract(loom.x*(7./15.7))-.5,loom.y*.446)*2.;
        vec2 xy=abs(cell);
        float border=xy.x+xy.y;
        float edges=abs(border-.831);
        float rim=1.-smoothstep(.012,.028+fw,edges);
        float knot=1.-smoothstep(.011,.027+fw,abs(border-.724));
        // Two displaced arcs describe each side of a feather. Oblique
        // bars meet its central vane at slightly different intervals.
        float web=xy.y+.476*cell.x*cell.x;
        float limit=1.-smoothstep(.159,.179+fw,web);
        float tip=1.-smoothstep(.018,.035+fw,abs(web-.2));
        float nib=1.-smoothstep(.007,.017+fw,xy.y);
        float shaft=nib*(1.-smoothstep(.533,.786,xy.x));
        float teeth=abs(fract(6.*cell.x-6.31*xy.y+.028*wave.y)-.5);
        float bar=(1.-smoothstep(.078,.155+fw*2.,teeth))*limit;
        float trim=smoothstep(.79,.826,xy.y)*(1.-smoothstep(.829,.865,xy.y));
        float rail=1.-smoothstep(.008,.026+fw,abs(xy.y-.628));
        float pos=abs(quill.y);
        float borderWeave=trim*(1.-smoothstep(.082,.173,abs(fract(cell.x*7.)-.5)));
        float stamp=clamp(.88*rim+.47*knot+.84*tip+.93*shaft+.714*bar+.58*rail+.813*borderWeave,0.,1.);
        float woven=stamp*(.54+.412*worn)*(1.-smoothstep(.684,.765,pos))*(1.-smoothstep(.031,.09,fw));
        float deep=1.-smoothstep(.678,.73,border);
        pigment*=vec3(.86,.81,.83)*(1.-.369*deep);
        pigment+=vec3(.024,.045,.036)*deep*patina;
        pigment=mix(pigment,vec3(.523,.263,.064)*(.84+.41*chip),woven);
        axis=loom.y+.288*loom.x+.39*nick;
        hatchAxis=loom.x-.161*loom.y+.21*nick;
        width+=.066*woven;
        size=.368;
      }
    }else if(kind==5.){
      pigment=ink*(1.41+.61*margin)+vec3(.661,.465,.157)*(.59*glint+.46*edge);
      width+=.171;
    }else if(kind==6.){
      return ink*(1.05+.391*chip+flicker);
    }else if(kind==7.){
      // Fine feather vanes meet the shaft in a shallow V. The whole
      // pattern bends along with the owl's actual skinned wings.
      vec2 q=quill;
      float strand=2.*abs(q.x-.5);
      float spine=1.-smoothstep(.011,.053,strand);
      float bend=q.y+.155*strand+.053*q.y*strand+.013*wave.y+.011*sin(9.5*q.y+3.8*strand);
      float wing=penLine(bend,.493+.23*bright+.326*change,.423,.074*pull.x+.091*wave.y);
      float comb=penLine(q.x+.021*sin(q.y*5.),.571+.306*bright,.368,.066*change);
      float face=clamp(.76*wing+.19*comb+.23*spine-.044+.224*change,0.,1.);
      float pale=smoothstep(.067,.446,ink.g);
      float plume=clamp(.16+.24*margin+.37*high+.22*bird+.24*edge+.196*chip,0.,1.);
      float stain=clamp(.526*pale+.552*face+.196*plume+.045*change-.116*edge,0.,1.);
      pigment=ink*vec3(1.27,1.23,1.19)*(.496+.571*plume+.123*chip)+gold*edge*patina*.117;
      // Light passes through the thin trailing edge of the spread wings.
      float sail=smoothstep(5.1,10.81,dist)*smoothstep(111.83,113.31,world.x)*(1.-smoothstep(137.5,139.88,world.x));
      float vane=.20+.404*plume+.212*face+.18*edge;
      pigment*=1.+sail*.507;
      return pigment*(.019+stain*stain)*mix(.87,1.,mystery)+vec3(.77,.561,.306)*vane*sail*(.079+.484*pale);
    }else{
      float stair=smoothstep(.4,.93,n.y);
      pigment=ink*vec3(.824,1.08,1.043)+vec3(.015,.033,.021)*patina;
      float raking=.49+.32*high+.38*edge+.481*chip;
      float cornice=smoothstep(.61,.95,n.y+.197*n.z);
      pigment+=mix(vec3(.019,.062,.048),vec3(.152,.121,.072),cornice)*raking*gallery;
      pigment+=vec3(.171,.083,.027)*(.133+.288*edge+.377*chip)*smoothstep(.23,.98,high)*raking;
      width+=.46*crumb+.043*gallery-.076*stair;
      axis=mix(axis,.694*p.x-.534*p.z+.491*p.y+.483*nick+.224*ripple,stair);
      // Use the smooth plane to choose density at a low viewing angle.
      // Fine nicks can deflect a cut, never generate or erase a family.
      size=mix(.339,.301,stair);
      pressure*=.767-.115*stair;
      float lichen=smoothstep(.092,.334,wave.y+.29*pull.x+.117*pull.z);
      pigment+=vec3(.031,.069,.037)*lichen;
      pigment+=vec3(.051,.079,.052)*gallery*smoothstep(.163,.752,high+.47*rimLight);
      width+=.094*chip+.027*high;
    }
    float plane=kind==0.?smoothstep(.4,.93,n.y):0.;
    float shape=mix(axis,dot(p,vec3(.694,.491,-.534)),plane);
    float grain=mix(hatchAxis,dot(p,vec3(-.79,-.193,.874)),plane);
    float stroke=cutAtScale(axis,width,.958*size,.107*pull.y+.053*wave.y,-.5,shape);
    float crossCut=cutAtScale(hatchAxis,.267+.31*bright+.267*change,.357,.076*wave.z,-.5,grain);
    float burnish=smoothstep(.12,.85,.467*stroke+.583*crossCut+.263*change+.096*bright);
    float cut=clamp(.668*stroke+.367*burnish+.199*change-.093*edge+.17*crumb,.018,1.);
    cut=mix(1.,cut,pressure);
    vec3 lightWash=pigment*(.327+.548*margin+.333*chip)*(.707+.268*fall);
    lightWash*=warmth*(.818+.181*high+.191*flame);
    lightWash+=gold*flame*(.226+.576*ink)*(.47+.61*chip);
    lightWash+=vec3(.161,.092,.027)*ray*(.67+1.17*high)*patina;
    lightWash+=vec3(.123,.081,.034)*glint*(.73+chip)*(.33+.91*ray);
    lightWash+=vec3(.147,.131,.074)*edge*(.27+.81*chip)*(.141+margin);
    float dark=(.094+.941*fall)*(.42+.58*mystery);
    dark*=1.-.13*entry+.484*gallery;
    dark*=1.-.42*smoothstep(34.,70.,dist);
    dark*=1.+.241*gallery*fall*clamp(margin+.47*bright,.03,.94);
    dark*=1.-.137*chamber;
    // The reading lamps fall off outside the plinth. As a branch
    // emerges from the leaf, darken the recess behind the manuscript
    // and throw the colour of its red binding onto the paving.
    float sideLight=smoothstep(1.41,5.9,distance(world.xz,vec2(141.243,-129.89)));
    float volume=bookPhase.z;
    float gloom=volume*(.34+.167*gallery);
    dark*=1.-(.17+.38*volume)*gallery;
    dark*=1.-smoothstep(14.,24.,dist)*volume*.316;
    dark*=1.-.42*smoothstep(.51,.85,n.y)*gallery;
    dark*=1.-gloom*sideLight;
    if(kind==.0)dark*=1.-.251*volume;
    vec3 footing=world-vec3(140.81,-3.61,-129.91);
    float ember=bookPhase.z*exp(-dot(footing.xz,footing.xz)*.997-abs(footing.y)*3.77);
    lightWash=mix(lightWash,lightWash*vec3(1.41,.421,.319)+vec3(.284,.016,.009)*(.57+.671*chip),ember);
    // The ledge and the hanging rock read as separate islands of light
    // in the broad view. Leave a very dark well underneath the rock.
    float shaftEdge=1.-smoothstep(3.,18.,range);
    dark*=1.-.75*shaftEdge*smoothstep(6.,18.,-world.y);
    if(kind==.0) {
      float plinth=(1.-smoothstep(5.8,7.,range))*(1.-smoothstep(-3.49,-3.29,world.y));
      float floorEdge=1.-smoothstep(-1.4,2.71,world.x-140.95);
      float edgeShade=.23+.41*floorEdge+.36*ember;
      dark*=mix(1.,edgeShade,volume*plinth);
      lightWash*=mix(vec3(1.),vec3(1.02,.56,.31),.76*ember);
      float threshold=smoothstep(100.,107.,world.x)*(1.-smoothstep(113.46,117.,world.x));
      float ledge=threshold*smoothstep(.38,.78,n.y);
      lightWash*=mix(vec3(1.),vec3(.417,.679,.638),.87*ledge);
      lightWash+=vec3(.013,.031,.021)*ledge*patina;
      float core=(1.-smoothstep(4.4,6.27,range))*smoothstep(3.873,5.76,-world.y)*(1.-smoothstep(11.8,18.73,-world.y));
      float skim=smoothstep(.043,.619,n.z*.872-n.x*.339+n.y*.312);
      lightWash+=core*vec3(.166,.236,.126)*(.13+.69*rimLight+.231*chip)*(.429+.726*skim);
      dark*=1.+.448*core*skim;
      lightWash+=gallery*(.127+.226*rimLight)*vec3(.108,.149,.106)*(.671+.83*patina);
      dark*=1.+.159*gallery;
    }
    if(kind==1.)dark*=1.-.28*volume;
    return lightWash*(.006+cut*(.38+.623*cut))*dark;
  }
`

// A single material program for the room, plus its mapped pages. All
// the silhouettes and moving parts still use the scene's shadow pass.
const types={libraryStone:0,libraryOak:1,libraryBrass:2,libraryPaper:3,libraryLeather:4,
  libraryGlass:5,libraryCandle:6,libraryOwl:7,stone:0,wood:1,gold:2,cloth:4,leaf:0}

export function makeLampblack({ink:base}) {
  const illumination=makeLighting()
  const uniforms={
    atlasMin:{value:low},atlasExtent:{value:extent},
    inkPitch:base.uniforms.inkPitch,
    pressGrain:base.uniforms.inkPlate, readingLights:{value:illumination.texture},
    windowCentre:{value:new THREE.Vector4(166.18,19.46,-139.08,7.92)},
    deskLight:{value:new THREE.Vector4(141.3,-1.779,-129.89,1.39)},
    flightLight:{value:new THREE.Vector4(111.4,-3,-131,1.27)},
    travelLight:{value:new THREE.Vector4(110.25,-3.5,-129.61,1)},
    bookPhase:{value:new THREE.Vector4()},
    readingTime:{value:0}
  }
  function ink(options={}) {
    const {kind='libraryStone',hatch=.921,scale=1,wind,mill,...params}=options
    const style={value:new THREE.Vector4(types[kind]??0,hatch,scale,0)}
    function compile(program) {
      Object.assign(program.uniforms,uniforms,{quillStyle:style})
      program.vertexShader=vertex+program.vertexShader
        .replace('#include <project_vertex>',project+'\n#include <project_vertex>')
      program.fragmentShader=program.fragmentShader
        .replace('void main() {',fragment+'\nvoid main() {')
        .replace('#include <opaque_fragment>',`
          outgoingLight=colours(diffuseColor.rgb,outgoingLight-totalEmissiveRadiance,normal)+totalEmissiveRadiance;
          // As the reader steps under the arch, let the eye adjust to
          // the dark. The first taper is visible even from the shore.
          float adjusted=smoothstep(63.5,69.6,cameraPosition.x);
          float taper=quillStyle.x==6. ? .29 : .025;
          outgoingLight*=mix(taper,1.,adjusted);
          #include <opaque_fragment>
        `)
        .replace('#include <fog_fragment>','')
    }
    function attach(brush) {
      brush.customProgramCacheKey=()=> 'eldermere-library'
      brush.onBeforeCompile=compile
      brush.clone=()=>attach(new THREE.MeshLambertMaterial().copy(brush))
      brush.userData.readingRoom=kind
      return brush
    }
    return attach(new THREE.MeshLambertMaterial(params))
  }
  ink.uniforms=base.uniforms
  function connect(lib,front) {
    const c=lib.windowCenter
    uniforms.windowCentre.value.set(c.x,c.y,c.z,c.radius)
    illumination.bake(lib.lamps)
    // Like a physical illuminated leaf, the moving page has its own
    // written side. Its reverse shares the woodcut of the old grove.
    const page=lib.book.over
    if(page&&front) {
      const paper=page.material.clone()
      const prepare=paper.onBeforeCompile
      paper.customProgramCacheKey=()=> 'eldermere-library-recto'
      paper.onBeforeCompile=program=>{
        prepare(program)
        program.uniforms.recto={value:front}
        program.fragmentShader='uniform sampler2D recto;\n'+program.fragmentShader
          .replace('#include <map_fragment>',`
            if(gl_FrontFacing)diffuseColor*=texture2D(recto,quill);
            else {
              #include <map_fragment>
            }
          `)
      }
      page.material=paper
      page.geometry.addEventListener('dispose',()=>{front.dispose();paper.dispose()})
    }
  }
  return {ink,connect,uniforms}
}
