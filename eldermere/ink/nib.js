import { makeStrokes } from './strokes.js'
import { burin } from './burin.js'
import { lakeEtching } from './lake-etching.js'
import * as THREE from 'three'
import { makeGlass } from './glass.js'
import { incisions } from './linework.js'

// Every cut is sampled at rest, before skinning, wind, or object motion. The
// mips and neighboring stroke scales trade off as a surface recedes.
export function seeded(seed) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return n / 4294967296
  }
}
const saturate = x => Math.max(0, Math.min(1, x))
const smooth = x => x * x * (3 - 2 * x)
const fract = x => x - Math.floor(x)
const mix = (a, b, t) => a + (b - a) * t

function field(rand, size) {
  const arr = Float32Array.from({ length: size * size }, () => rand() - 0.5)
  const m = size - 1
  return (u, v) => {
    const x = u * size, y = v * size
    const a = Math.floor(x), b = Math.floor(y)
    const dx = smooth(x - a), dy = smooth(y - b)
    const r = (b & m) * size, s = ((b + 1) & m) * size
    const i = a & m, j = (a + 1) & m
    return mix(mix(arr[r + i], arr[r + j], dx), mix(arr[s + i], arr[s + j], dx), dy)
  }
}

// R and G measure the pressure of two crossing families of tapered strokes.
// B carries the paper tooth, A is a smooth noise tile for the sky and haze.
export function makePlate(seed = 64173) {
  const rand = seeded(seed)
  const wave = field(rand, 4), tooth = field(rand, 32), stain = field(rand, 8)
  const fibre = field(rand, 128), nick = field(rand, 64)
  const size = 512
  const pixels = new Uint8Array(size * size * 4)
  for (let j = 0, i = 0; j < size; j++) {
    for (let k = 0; k < size; k++) {
      const u = k / size, v = j / size
      const n = wave(u, v), m = stain(u, v), h = tooth(u, v), f = fibre(u, v)
      const paper = rand() - 0.5
      const a = n * 2.26 + m * 0.77 + h * 0.147 + f * 0.073
      const b = wave(u + 0.36, v + 0.47) * 1.88 + stain(v, u) * 1.13 + h * 0.25 + f * 0.071
      const cut1 = 1 - 2 * Math.abs(fract(25 * v - 5 * u + a) - 0.5)
      const cut2 = 1 - 2 * Math.abs(fract(17 * u + 10 * v + b) - 0.5)
      const skip = nick(u, v) * 0.12 + f * 0.12 + paper * 0.052
      pixels[i++] = 255 * saturate(cut1 + skip + h * 0.178 + m * 0.205)
      pixels[i++] = 255 * saturate(cut2 - skip + h * 0.23 + n * 0.34)
      pixels[i++] = 255 * saturate(0.5 + paper * 0.83 + f * 0.42 + h * 0.22 + m * 0.07)
      pixels[i++] = 255 * saturate(0.5 + nick(u, v))
    }
  }
  const map = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat)
  map.name = 'Copperplate, crossed gouges'
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

const shared = /* glsl */ `
  uniform float inkClock;
  uniform vec4 inkStyle;
  uniform vec4 inkFinish;
  varying vec3 vPlate;
  varying vec3 vPlateNormal;
  varying vec3 vInkWorld;
  varying vec2 vGouge;
  #ifdef ELDERMERE_FIXED_FELT
    varying vec3 vRestFrame;
  #endif
`
const vertex = /* glsl */ `
  // Preserve the local frame of each instance even on non-uniform scales.
  mat4 stamp = modelMatrix;
  #ifdef USE_INSTANCING
    stamp *= instanceMatrix;
  #endif
  #ifdef USE_BATCHING
    stamp *= batchingMatrix;
  #endif
  vec3 sizes = max(vec3(0.0001), vec3(length(stamp[0].xyz), length(stamp[1].xyz), length(stamp[2].xyz)));
  #ifdef USE_INSTANCING
    // Part the stem of each windblown clump when the low valley camera
    // passes through it. All its vertices share the same point of contact.
    if (inkStyle.w>.05) {
      vec3 root=stamp[3].xyz;
      vec2 away=cameraPosition.xz-root.xz;
      float radius=clamp(.6*max(sizes.x,sizes.z),.34,1.13);
      float close=1.-smoothstep(radius,radius+1.24,length(away));
      close*=1.-smoothstep(.51,1.52,abs(cameraPosition.y-root.y));
      transformed*=1.-.97*close;
      transformed.y-=close*.082/sizes.y;
    }
  #endif
  vec3 local = position * sizes;
  vGouge = uv;
  // On the small, four-corner leaves, the stem and tip are opposite
  // corners of the square chart. Put them on the same centre line as
  // the folded leaves before the fragment shader opens the veins.
  if(inkFinish.z==9. && abs(uv.x-.5)==.5 && abs(uv.y-.5)==.5) {
    vGouge=vec2(.5+.5*(uv.x-uv.y),.5*(uv.x+uv.y));
  }
  #ifdef ELDERMERE_FIXED_FELT
    vRestFrame=position;
  #endif
  vPlateNormal = normal / sizes;
  vPlateNormal *= inversesqrt(max(0.000001,dot(vPlateNormal,vPlateNormal)));
  vPlate = local + vPlateNormal * 0.041;
  vPlate.y *= inkStyle.z;
  vPlate *= 8.1 * inkStyle.y;
  vInkWorld = (stamp * vec4(transformed, 1.0)).xyz;
  if (inkStyle.w != 0.0) {
    float bend = sin(dot(vInkWorld.xz, vec2(0.37, 0.57)) + inkClock * 1.48)
               + 0.34 * sin(dot(vInkWorld.xz, vec2(-1.54, 1.95)) - inkClock * 2.17);
    float move = inkStyle.w * bend * clamp(position.y, 0., 1.);
    transformed.xz += vec2(move, move * .41) / sizes.xz;
  }
`
const fragment = /* glsl */ `
  uniform sampler2D inkPlate;
  #ifdef ELDERMERE_ENGRAVED
    uniform sampler2D inkStrokes;
  #endif
  #ifdef ELDERMERE_PELT
    uniform vec4 wingLight;
  #endif
  uniform vec3 inkMist;
  uniform float inkAir;
  uniform float inkFocus;
  uniform float inkPitch;
  uniform vec4 inkDistrict;
  uniform vec4 inkBasin;
  uniform vec2 inkLoft;
  #ifdef ELDERMERE_MILLWORK
    uniform vec4 inkMillLamp[15];
  #endif
  #if defined(ELDERMERE_PELT) || defined(ELDERMERE_WATER)
    uniform vec4 inkHart;
    uniform vec4 inkShrine;
  #endif
  #ifdef ELDERMERE_WATER
    uniform mat4 inkMirrorVP;
    uniform sampler2D inkMirror;
    uniform float inkMirrorMix;
    uniform vec4 inkHartWaves[4];
    uniform vec4 inkOffering;
    #ifdef ELDERMERE_RILL
      uniform vec4 inkWheel;
      uniform vec4 inkVotives[6];
    #endif
    // Every sip leaves an independent expanding wave. Keep old rings
    // centred on the place of contact as the muzzle lifts away.
    vec3 waveField(vec2 xz,float crack) {
      vec3 field = vec3(0.);
      for(int i=0;i<4;i++) {
        vec4 w = inkHartWaves[i];
        float age = inkClock - w.z;
        float r = length(xz-w.xy);
        float offset = r - age*(.837+.137*w.w);
        float edge = .019+.0061*age+clamp(.47*fwidth(r),.0,.083);
        float split = .012*crack;
        float front = 1.-smoothstep(edge*.3,edge*1.6,abs(offset+split));
        float echo = 1.-smoothstep(edge*.2,edge*1.32,abs(offset+.13+.034*age+split));
        float wash = 1.-smoothstep(.0,.38+.04*age,abs(offset));
        float fade = (1.-smoothstep(1.37,2.96,age))*smoothstep(.0,.123,age)*w.w;
        field += vec3(front+.47*echo, wash*sin(17.*offset),wash)*fade;
      }
      return field;
    }
  #endif
  // Explicit gradients avoid a texture seam on either side of a scale step.
  vec3 impressions(vec3 pos, vec3 dx, vec3 dy, vec3 w) {
    return textureGrad(inkPlate, pos.yz, dx.yz, dy.yz).rgb * w.x
         + textureGrad(inkPlate, pos.xz, dx.xz, dy.xz).rgb * w.y
         + textureGrad(inkPlate, pos.yx, dx.yx, dy.yx).rgb * w.z;
  }

  ${burin}
  float striations(float tone, bool bark) {
    // Cap ribs taper towards the crown. Subdivide the ribs as their
    // projected width increases, retaining every other cut across a split.
    float u = vGouge.x, v = vGouge.y;
    float warp = sin(6.2831853 * u * 11. + v * 8.9) * .0026;
    warp += .0019 * (texture2D(inkPlate, vec2(u * 2., v * .24)).a - .5);
    warp += .00073 * (texture2D(inkPlate, vec2(u * 4., v * 1.83)).a - .5);
    float taper = smoothstep(.11, .87, v);
    float width = bark ? .235 + .41*tone : .417 + .37 * tone + .52 * taper;
    return carve(u+warp,width,.34,0.);
  }
  float contour(float coordinate, float width, float desired) {
    return carve(coordinate,width,.91*desired,0.);
  }
  ${incisions}
  vec3 printMarks(vec3 paint, vec3 albedo, vec3 n, vec3 view, float dist) {
    vec3 w = vPlateNormal * vPlateNormal;
    w *= w;
    w *= w;
    w = (w + 0.0001) / (dot(w, vec3(1.)) + 0.0003);
    // When an object is small, the visible incisions are the broader ones.
    // Interpolate coverage, never texture coordinates, between octaves.
    float face = abs(dot(n, view));
    float soil = smoothstep(.43,.86,abs(vPlateNormal.y));
    float enlarge = inkFinish.w == 1. ? mix(1.,max(1., .285/max(.052,face)),soil) : 1.;
    float level = max(-1., log2(max(.01, dist * inkFocus * enlarge))) - .34*smoothstep(15.,116.,dist);
    float aerial = inkLoft.x*smoothstep(12.,53.,dist);
    // From a saddle the grooves cut across a metre of grass. Above the
    // houses show a finer set of incisions, gathering into broken bands.
    if (inkFinish.w == 1.) level -= 1.32*aerial;
    #ifdef ELDERMERE_ENGRAVED
      float detail=inkFinish.w<0.?.364:inkFinish.w==2.?.212:.106;
      level-=inkImpression*detail;
    #endif
    // The high-contrast courses in limestone need two samples across the
    // exposed part of a cut. Filter the engraver's plate at its projected
    // size, independently of the diffuse map, so mortar stays sharp.
    float receding=0.;
    if(inkFinish.w==2.) {
      receding=smoothstep(4.,32.,dist*inkFocus);
      level+=.235+.347*receding+.21*(1.-smoothstep(.09,.49,face));
    }
    float band = exp2(-floor(level));
    // Slow undulations turn the cut with the anatomy. A second, much
    // smaller deviation chips the edge of the mark where the grain turns.
    vec2 grainPos = vPlate.xz + vPlate.y * vec2(.43,-.58);
    float bend = texture2D(inkPlate,grainPos*.00157).a-.5;
    float tear = texture2D(inkPlate,grainPos*.00963).a-.5;
    vec3 shapePos = vPlate + vec3(.096,-.164,.133)*bend + vec3(.037,.029,-.023)*tear;
    #if defined(ELDERMERE_TERRAIN) || defined(ELDERMERE_MILLWORK)
    if (inkFinish.w == 1.) {
      shapePos.xz *= mix(vec2(1.24,1.08),vec2(.404,.457),soil);
      shapePos.z += .253*vPlate.y*soil + .347*bend + .132*tear;
      shapePos.x += .317*bend + .114*tear;
      #ifdef ELDERMERE_ENGRAVED
        float cuts=texture2D(inkPlate,grainPos*.01653).a-.5;
        shapePos.xz+=inkImpression*soil*vec2(.137*bend+.31*tear+.134*cuts,.126*bend+.254*tear+.116*cuts);
      #endif
    } else if (inkFinish.w == 2.) {
      shapePos.x += .123*bend+.067*tear;
      shapePos.y += .221*bend+.041*tear;
      shapePos = shapePos.xzy;
      w = w.xzy;
    }
    #endif
    vec3 p = shapePos * band;
    vec3 dx = dFdx(shapePos) * band, dy = dFdy(shapePos) * band;
    vec3 fine = impressions(p, dx, dy, w);
    vec3 broad = impressions(.5 * p, .5 * dx, .5 * dy, w);
    float shift = smoothstep(0.02, 0.98, fract(level));
    float dry = mix(fine.b, broad.b, shift) - .5;
    #if defined(ELDERMERE_WATER) && !defined(ELDERMERE_RILL)
      // The lake and its local replacements supply the complete colour.
      // Only the mill stream continues through the ordinary engraving pass.
      {
        ${lakeEtching}
      }
    #else
    float edge = 1. - smoothstep(0., .49, face);
    float tone = clamp(1.19 * sqrt(max(0., dot(paint, vec3(.30,.58,.12)))), 0., 1.);
    if (inkFinish.w == 1.) tone *= .654+.11*(1.-soil);
    float dark = clamp(1. - tone + dry * .23 + edge * .105, .0, 1.);
    vec2 ramp = vec2(.724, 1.08) - vec2(.337, .442) * dark;
    ramp += (.037*bend + .034*tear);
    if (inkFinish.w < -.5) {
      ramp.x -= .04;
      ramp.y += .176;
    }
    float feather=.095*receding;
    vec2 c1 = smoothstep(ramp - .138 - feather, ramp + .126 + feather, fine.rg);
    vec2 c2 = smoothstep(ramp - .138 - feather, ramp + .126 + feather, broad.rg);
    float stroked = mix(1. - (1. - c1.x) * (1. - c1.y),
                        1. - (1. - c2.x) * (1. - c2.y), shift);
    float count = smoothstep(.085,.89,stroked);
    vec3 realNormal = n * mat3(viewMatrix);
    float high = smoothstep(-.21,.79,dot(realNormal,vec3(-.67,.70,.24)));
    vec3 paper = paint * (.93 + dry * .42) + albedo * (.405 + .19 * tone);
    #if defined(ELDERMERE_TERRAIN) || defined(ELDERMERE_MILLWORK)
    if (inkFinish.w == 1.) {
      paper *= vec3(.734,.656,.656) * (.96 + .46*bend + .31*tear);
      paper *= mix(vec3(.41,.68,.58),vec3(1.),soil);
      float soilMark = smoothstep(.38,.78,mix(fine.g,broad.g,shift)+.21*bend+.18*dry);
      count = mix(count,soilMark,.172*soil)+.16*bend+.159*tear;
      float path = max(inkDistrict.y,inkBasin.z);
      paper *= mix(vec3(1.),vec3(.76,.51,.49),path*soil);
      count += soil*path*.073;
      if (aerial>.001) {
        float slope = dot(realNormal,vec3(.633,.59,-.499));
        float ray = smoothstep(-.19,.704,slope+.491*bend+.27*tear);
        float crest = smoothstep(6.,28.,vInkWorld.y+9.*bend+3.*tear);
        float field = smoothstep(-.43,.391,bend*1.19+.37*tear+.33*dry);
        float lichen = .267+.64*field+.19*high;
        vec3 moss = vec3(.12,.268,.148)*(.45+.87*crest);
        vec3 amber = vec3(.221,.151,.083)*(.38+.47*high);
        paper *= mix(vec3(1.),vec3(.713,.743,.682),aerial);
        paper += mix(amber,moss,soil*.72+.16)*ray*lichen*aerial;
        count = mix(count,.693+.129*tear+.093*bend-.18*ray-.073*field,.633*aerial);
      }
    }
    if (inkFinish.w == 2.) {
      float chips = texture2D(inkPlate,grainPos*.0322).b-.5;
      paper *= (.63+.52*high) * (1.05 + .54*bend + .31*tear + .47*chips);
      count = clamp(count + .18*chips + .052*bend,0.,1.);
      #ifdef USE_MAP
        if (inkFinish.z == 8.) {
          float stone = smoothstep(.24,.73,texture2D(map,vMapUv).g);
          paper *= .044 + 1.17*stone;
          count += .245*(1.-stone);
        }
      #endif
      paper *= (1.-.27*inkDistrict.x);
      float jade = max(inkDistrict.w,inkDistrict.z);
      paper *= mix(vec3(1.),vec3(.482,.889,.797),jade);
      count += .112*jade;
      // Mossy steps, warm riverbanks and late sunlight on distant roofs.
      float shoal = inkBasin.x * smoothstep(-2.13,-1.75,vInkWorld.y);
      float wall = smoothstep(.21,.86,dot(realNormal,vec3(-.61,.71,-.34))+.23*bend);
      paper = mix(paper,paper*vec3(1.63,.31,.27)+vec3(.19,.029,.018)*wall,shoal);
      // Only the treads catch the green light. The risers, and the portion
      // of the stair beneath the arch, retain the colour of the black stone.
      float penitent = inkBasin.y;
      float tread = smoothstep(.76,.95,realNormal.y);
      float worn = smoothstep(-.29,.41,.43*wall+tear+.27*bend);
      float litStep = tread*(1.-smoothstep(-.79,.66,vInkWorld.y));
      float faceLit = .25+.51*wall+.16*worn+.59*litStep;
      paper *= mix(1.,.24+.69*faceLit,penitent);
      paper += vec3(.047,.147,.048)*penitent*faceLit*(.56+.69*chips+.4*tear);
      count += penitent*(.151-.229*faceLit+.11*bend);
      float glow = inkBasin.z*smoothstep(12.,61.,dist)*wall;
      paper = mix(paper,paper*vec3(1.22,.91,.89)+vec3(.124,.037,.019),glow);
      float crossing = inkDistrict.y*smoothstep(.86,.94,abs(realNormal.y));
      paper *= mix(vec3(1.),vec3(.54,.404,.337),crossing);
      count += .144*crossing;
      float crest = inkDistrict.y*smoothstep(.07,.75,realNormal.y+.33*wall+.2*tear);
      float tiny = smoothstep(.14,.36,.39*bend+.29*chips+.57*tear);
      paper += crest * vec3(.14,.157,.077)*(.28+.77*tiny);
      count -= crest*.089*tiny;
      float distant = smoothstep(27.,107.,dist);
      count = mix(count,.427+count*.29,distant*.49);
      paper += vec3(.028,.036,.028)*distant;
      if (aerial>.001 && inkFinish.z!=8.) {
        // Planes of sage and ochre alternate with the exposed dark
        // strata. Keep the front of the airborne church in shadow.
        float h = smoothstep(16.,58.,vInkWorld.y+9.*bend);
        float west = smoothstep(-.33,.73,dot(realNormal,vec3(-.843,.417,.33))+.56*bend+.36*tear);
        float sun = smoothstep(.21,.76,dot(realNormal,vec3(.621,.77,-.11))+.34*tear+.29*bend);
        float ledge = smoothstep(.27,.88,.44+.56*bend+.76*tear+.21*chips);
        float radius = length(vInkWorld.xz-vec2(42.73,-260.4));
        float reach = aerial*smoothstep(36.,131.,dist)*smoothstep(12.,36.,radius);
        vec3 silver = vec3(.147,.273,.206)*(.43+.92*west);
        vec3 setting = vec3(.314,.208,.119)*(.33+.71*sun);
        float tilt = smoothstep(-.49,.59,realNormal.x+.37*bend);
        vec3 pigment = mix(silver,setting,tilt*.64);
        paper += pigment*reach*(.32+1.11*h)*(.33+.59*ledge);
        count -= reach*(.094+.091*h)*(.63+.53*west);
        #ifdef ELDERMERE_ENGRAVED
        // Vertical cleavages catch faint malachite light on the near
        // ridges. Beyond them the strokes turn with the exposed strata.
        if(vInkWorld.z< -266.){
          float wash=texture2D(inkPlate,grainPos*.043).a-.5;
          float nick=.31*wash+.41*dry+.18*tear;
          float fleck=smoothstep(.041,.29,nick+.153*bend);
          float rough=smoothstep(.126,.701,.46*broad.x+.41*wash+.63*dry+.84*tear);
          float top=smoothstep(-.26,.79,realNormal.y+.24*tear);
          vec3 ridge=vInkWorld;
          float nearCliff=1.-smoothstep(311.,347.,-ridge.z);
          float farSlope=smoothstep(319.,349.,-ridge.z)*(1.-smoothstep(65.,82.,ridge.x));
          float cleft=smoothstep(266.,279.,-ridge.z)*smoothstep(8.,19.,ridge.y)*
                   (1.-smoothstep(57.,71.,ridge.y))*inkLoft.x;
          float sideLight=smoothstep(-.22,.84,dot(realNormal,vec3(-.627,.48,.615))+.13*tear);
          float scar=.113*sin(.66*ridge.y+.41*ridge.x+.17*ridge.z)+.027*wash+.151*tear;
          float stratum=.124*(ridge.y+.278*ridge.x-.197*ridge.z+.88*scar);
          float fissure=.092*(ridge.x+.249*ridge.z-.133*ridge.y+.52*scar);
          float pale=.232+.149*sideLight+.118*nick+.071*rough;
          float slit=carve(fissure,pale-.057*nearCliff,.434,.031*dry);
          float bedding=carve(stratum,pale+.071*rough,.396,.048*dry);
          float tooth=mix(slit,bedding,farSlope);
          tooth=.054+.827*tooth+.041*nearCliff+.12*nick-.069*high-.039*sideLight;
          vec3 mineral=mix(vec3(.069,.141,.091),vec3(.042,.182,.123),nearCliff);
          mineral*=.429+.51*sideLight+.278*rough+.143*high;
          mineral+=vec3(.069,.068,.044)*fleck*top;
          count=mix(count,tooth,cleft*.973);
          paper=mix(paper,mineral+.153*paper,cleft*.939);
        }
        #endif
      }
    }
    #endif
    #ifdef ELDERMERE_PELT
      // Two lengths of engraved hair follow the silhouette. A light, broken
      // undercoat shows through beneath the longer guard hairs and antlers.
      float s = vGouge.x;
      float h = vGouge.y;
      float skin = smoothstep(.046,.326,dot(albedo,vec3(.29,.58,.13)));
      float flake = texture2D(inkPlate,vec2(s*1.0,h*.34)).a-.5;
      float nib = texture2D(inkPlate,vec2(s*3.,h*.614)).a-.5;
      float curl = .0096*sin(6.28318*s*11.+6.87*h)+.0083*bend+.0038*tear+.0033*flake;
      float g = contour(s+curl,.356+.33*tone+.21*tear+.38*flake,.415);
      float comb = contour(s+.053*h+.0054*sin(43.*h+s*19.)+.0021*tear,.44+.25*tone+.27*nib,.394);
      float beard = mix(g,max(g,comb),1.-smoothstep(-.27,.36,bend+.38*nib+.53*tear+.21));
      float seam = 1.-smoothstep(.046,.132,fwidth(s));
      float velvet = smoothstep(-.52,.73,dot(realNormal,vec3(-.41,.74,-.531)));
      float crest = smoothstep(.26,.93,1.-face);
      float light = inkShrine.w*(.4+.6*crest)/(1.+.08*distance(inkShrine.xyz,vInkWorld));
      vec3 pearl = mix(vec3(.833,.861,.843),vec3(1.09,1.037,.887),velvet);
      vec3 glow = vec3(.316,.167,.059)*light*skin;
      if (inkFinish.z == 13.) {
        // Soft bands of ochre and pitch on the shoulders and abdomen.
        float fur = contour(s+.019*sin(13.*h)+.53*curl,.425+.217*velvet+.27*flake,.368);
        float fleece = smoothstep(-.42,.29,tear+.21*bend+.33*nib);
        float amber = smoothstep(.014,.154,albedo.r);
        vec3 lightFur = vec3(.26,.134,.041)*(.21+.45*amber+.42*crest);
        paper *= vec3(.732,.611,.496)*(.89+.36*nib+.23*flake);
        paper += lightFur*(.28+.79*velvet+.51*fleece+.31*crest);
        vec3 ash = vec3(.53,.49,.389)*dot(paper,vec3(.41,.48,.11));
        paper = mix(ash,paper,.083+.917*wingLight.y);
        paper += lightFur * wingLight.y * (.273+.41*crest) * fleece;
        count = mix(count,max(.58*beard,fur),.64*seam);
        count = clamp(count+.121*(1.-amber)+.12*tear+.05*fleece+.049*(1.-wingLight.y),0.,1.);
      } else if (inkFinish.z == 11.) {
        // Interrupted tufts, like cuts from the corner of a V-shaped graver.
        float tuft = smoothstep(-.34,.27,.19-.53*flake+.81*bend+.31*tear+.61*nib);
        float counter = smoothstep(.49,.82,mix(fine.g,broad.g,shift)+.31*flake);
        float barbs = smoothstep(.16,.75,count+.23*beard+.61*nib+.28*flake+.14*counter);
        count = mix(barbs,beard,seam*(.19+.42*tuft));
        count = clamp(count+.087*tear+.14*(1.-velvet)+.121*(1.-skin),.0,1.);
        paper = mix(paper,(paper*.439+albedo*.641)*pearl,skin);
        paper += vec3(.185,.171,.164)*skin*(.141+.64*velvet+.54*crest)+glow;
        paper *= .798+.23*velvet+.188*flake+.161*bend;
      } else {
        float growth = contour(h+.013*bend+.0027*tear,.19+.27*tone,.326);
        count = mix(count,.39*growth+.61*g,.73*seam);
        count += (.1+.11*bend)*(1.-velvet);
        paper = paper*.77*pearl+skin*vec3(.194,.141,.071)*(.43+1.62*crest)+glow*1.27;
      }
    #elif defined(ELDERMERE_RILL)
      // Planar reflection and engraved, travelling cuts share a small
      // displacement. A bright tear remains aligned with its candle.
      vec2 plane=vInkWorld.xz;
      float surge=inkWheel.w;
      vec2 grain=plane*vec2(.026,.173)-inkClock*vec2(-.002,.045+.022*surge);
      float a=texture2D(inkPlate,grain).a-.5;
      float b=texture2D(inkPlate,grain*vec2(3.74,2.61)+.07*inkClock).a-.5;
      float c=texture2D(inkPlate,plane*vec2(.0097,.017)-.007*inkClock).a-.5;
      float crosswave=sin(11.7*plane.y-inkClock*2.13+1.13*sin(1.37*plane.x+1.63*plane.y));
      float wave=.021*crosswave+.143*a+.03*b+.23*c;
      float line=contour(.079*(plane.y+wave+.013*tear),.48+.11*a+.31*b,.39);
      float gilt=smoothstep(-.02,.46,.43*tear+.72*a+.83*b+.17*c);
      float front=0.,spark=0.,disturb=0.;
      float aa=clamp(length(fwidth(plane))*.43,.002,.131);
      for(int i=0;i<6;i++){
        vec4 mark=inkVotives[i];
        vec2 q=plane-mark.xy;
        float r=length(q);
        vec2 toward=normalize(cameraPosition.xz-mark.xy+vec2(.00001));
        float u=dot(q,vec2(-toward.y,toward.x));
        float w=dot(q,toward);
        float phase=28.76*r+1.97*a+1.07*b-6.71*inkClock;
        float rip=sin(phase);
        float life=mark.w*max(.0,1.-r*.97)*smoothstep(.0,.14,mark.z);
        float taper=1.-smoothstep(.073,.18,aa);
        front+=life*smoothstep(.82,.99,rip)*taper;
        disturb+=rip*life;
        float streak=exp(-u*u*(26.-20.*smoothstep(.16,1.77,w))-.94*abs(w));
        spark+=mark.w*streak*smoothstep(-.24,.04,w);
      }
      float churning=length((plane-inkWheel.xy)*vec2(.84,.65));
      front+=surge*(1.-smoothstep(.21,1.9,churning))*smoothstep(.32,.78,a+.33*tear+.28*b+.63);
      vec4 coord=inkMirrorVP*vec4(plane.x,.48,plane.y,1.);
      vec2 q=.5+.5*coord.xy/max(.001,coord.w);
      q.x+=.019*a+.013*b+.004*c+.0041*disturb;
      q.y+=.0081*wave+.0037*b+.0018*crosswave+.0032*disturb;
      vec3 mirrored=texture2D(inkMirror,clamp(q,.001,.999)).rgb;
      float lit=smoothstep(.048,.327,mirrored.r);
      vec3 darkGlass=vec3(.008,.023,.021)+vec3(.018,.035,.018)*gilt;
      vec3 russet=vec3(.097,.028,.011)*(.51+.4*c+.23*gilt);
      vec3 dawn=darkGlass+russet*exp(-.082*pow(abs(plane.x+50.34),2.));
      vec3 pool=darkGlass*.47+mirrored*vec3(.91,.884,.738)*(.89+.071*crosswave+.17*gilt);
      paper=mix(dawn,pool,inkMirrorMix*(.72+.25*lit));
      count=.85*line*(.78-.33*lit)+.16*tear-.116*front;
      paper+=vec3(.612,.355,.093)*spark*(.073+.61*gilt+.73*gilt*line);
      paper+=vec3(.172,.145,.091)*front*(.24+.76*gilt);
      paper+=vec3(.048,.041,.024)*gilt*(.14+.86*line);
      edge*=.071;
    #elif defined(ELDERMERE_ACTOR)
      if (inkFinish.z == 7.) {
        // Ochre stipple gathers on the planes that turn up into the light.
        // Let a few uneven cuts cross each other around the bony joints.
        float tooth = texture2D(inkPlate,grainPos*.062).b-.5;
        float scaleTone = smoothstep(.08,.72,tone + .21*tear + .18*bend);
        float fold = contour(vGouge.y + .025*tear + .008*bend,.27+.21*tone,.364);
        float hair = smoothstep(.36,.76,mix(fine.x,broad.x,shift) - .09*tear);
        float pits = smoothstep(.34,.83,.42 + .9*tooth + .29*tear);
        float copper = smoothstep(.017,.202,albedo.r);
        float crown = smoothstep(.019,.849,dot(realNormal,vec3(-.169,.781,-.596))+.164*tear+.093*bend);
        float light = copper*(.05+.89*crown+.14*edge);
        float raised = .38*count+.21*fold+.144*hair+.283*pits+.145*(1.-scaleTone);
        count = smoothstep(.105,.861,raised+.191*(1.-crown)+.198*tooth-.041*crown);
        paper *= mix(vec3(.161,.197,.144),vec3(.91,.736,.61),light);
        paper += light*vec3(.451,.067,.074)*(.853+.376*bend+.28*tear);
        paper += vec3(.307,.236,.073)*smoothstep(.157,.397,tooth+.36*tear)*(.11+.91*crown);
        // A second, finer cut catches the eyelids and the underside of
        // the cheekbones. Anchor to the moving head's local coordinates.
        float visage = (1.-smoothstep(.62,1.65,vPlate.y))*smoothstep(-.589,-.321,vInkWorld.y);
        float profile = smoothstep(.037,.88,dot(vPlateNormal,vec3(.639,.483,-.596))+.24*tear);
        float eyelid = smoothstep(.09,.23,albedo.g)*(1.-smoothstep(.041,.19,abs(vPlate.y-.056)));
        float lip = smoothstep(.132,.536,tooth+.43*tear+.12*bend);
        paper += visage * (vec3(.251,.046,.031)*profile*(.53+.81*lip)+vec3(.83,.497,.129)*eyelid);
        count -= visage * (.093*profile+.374*eyelid+.131*lip);
      } else if (inkFinish.z == 3.) {
        float bristles = striations(tone, true);
        float fibre = 1.-smoothstep(.034,.146,fwidth(vGouge.x));
        float silver = smoothstep(.011,.145, dot(albedo,vec3(.21,.72,.07)));
        float raised = smoothstep(-.47,.84,dot(realNormal,vec3(-.574,.768,.21))+.083*bend);
        float pile = .213*dry+.264*tear+.162*(1.-raised);
        float tip = smoothstep(.096,.247,albedo.g);
        count = mix(count, bristles*.671+count*.329, fibre*.93);
        count = smoothstep(.126,.893,count+pile)*mix(.443,1.014,fibre);
        paper = paper * vec3(1.43,1.76,1.57) + vec3(.58,.67,.409) * silver * (.31+.78*raised+.48*tear);
        paper += vec3(.46,.57,.197)*inkDistrict.y*(high*.48+.97*tip)*(.62+tear)*silver;
      }
    #elif !defined(ELDERMERE_TERRAIN)
      if (inkFinish.z == 9.) {
        float ochre = smoothstep(.103,.412,bend + tear*.38 + dry*.28);
        paper *= vec3(.935,1.01,1.18);
        paper += vec3(.387,.275,.126) * ochre * (.31+.79*high);
        count += .129*tear;
      } else if (inkFinish.z == 2.) {
        #ifndef ELDERMERE_ENGRAVED
          float rings = striations(tone,true);
          float relief=smoothstep(.00003,.00072,fwidth(vGouge.x));
          count=mix(count,rings*.78+count*.22,relief*.96);
        #endif
        count=clamp(count+.093*bend+.117*tear,0.,1.);
        paper += vec3(.039,.026,.024) + albedo*(.12 + .31*bend);
        paper *= .82+.36*high;
        float velvet = inkDistrict.y*smoothstep(-.36,.56,dot(realNormal,vec3(-.38,.81,.357))+.59*bend);
        float bough = smoothstep(-.29,.52,tear+.41*bend+.59*dry);
        paper += vec3(.297,.243,.114)*velvet*(.37+1.09*bough);
        count -= velvet*(.07+.22*bough);
      } else if (inkFinish.z == 1.) {
        count = mix(striations(tone,false), 1., count * .27);
        float lip = 1. - smoothstep(.0,.037,vGouge.y);
        paper = min(vec3(.697,.096,.135), (paint*.194 + albedo * (.782 + .19*tone)) * vec3(.92,.87,1.44));
        paper += vec3(.0,.011,.022) * albedo.r + vec3(.1,.062,.038)*lip;
      }
    #endif
    #ifdef ELDERMERE_MILLWORK
      // Amber on the reveals of a window belongs to that house alone.
      float lamps=0.;
      for(int i=0;i<15;i++){
        vec4 lamp=inkMillLamp[i];
        vec3 q=lamp.xyz-vInkWorld;
        float r=dot(q,q);
        float facing=clamp(dot(q,realNormal)*inversesqrt(.12+r),0.,1.);
        lamps+=lamp.w*(.62+.57*facing)*max(.0,1.-.071*r)/(.78+1.03*r);
      }
      float rubbing=.83+.19*tear+.16*bend+.13*dry;
      vec3 gold=vec3(.598,.202,.029)*rubbing;
      paper*=vec3(.878,.822,.746);
      paper+=gold*(.13+albedo*.717)*lamps;
      count-=min(.144,.069*lamps);
    #endif
    // Light from the arch stains only the west-facing edges. Work in
    // world space to preserve the direction during an orbit or a close-up.
    float west = smoothstep(.282,.912,dot(realNormal,vec3(-.978,.187,-.07))+.068*tear);
    float sideRed = inkDistrict.x * west * smoothstep(-61.,-56.8,vInkWorld.z);
    sideRed *= inkFinish.w == -1. ? .683 : .63;
    #ifdef ELDERMERE_ENGRAVED
      if(inkFinish.w==-1.) sideRed*=1.-inkImpression;
    #endif
    paper = mix(paper, vec3(.733,.041,.079) * (.92 + .31*tear + .15*bend), sideRed);
    count -= .124*sideRed;
    float backwash = inkDistrict.x * (1.-smoothstep(-60.,-55.,vInkWorld.z));
    paper *= 1.-.42*backwash;
    if (inkFinish.w == 1. || inkFinish.w == 2.) {
      paper *= 1.-.33*inkDistrict.x*smoothstep(.43,.91,realNormal.y);
    }
    paper *= mix(vec3(1.),vec3(.83,.98,.94),inkDistrict.w);
    if (inkFinish.x > 1.5) {
      paper *= mix(vec3(1.),vec3(.45,.49,.64),inkDistrict.w);
      count += inkDistrict.w*.17;
    }
    float glint = (1. - smoothstep(.04,.16,abs(mix(fine.x,broad.x,shift)-.092))) *
                  smoothstep(.32,.86,tone);
    paper += vec3(.098,.080,.046) * glint * inkStyle.x;
    paper += vec3(.17,.09,.035) * inkFinish.x * pow(max(0.,dot(view,reflect(vec3(-.28,-.43,-.86), n))),10.);
    paper += albedo * edge * inkFinish.y;
    #ifdef ELDERMERE_ENGRAVED
      if(inkImpression>.001) {
        count=edition(paper,count,realNormal,edge,high,tone,dist,bend,tear,dry,
                      mix(fine,broad,shift),grainPos,albedo);
      }
      float force=.979+.048*inkDistrict.y-.076*inkBasin.y-.033*inkBasin.w;
      float style=inkStyle.x*mix(1.,force,inkImpression);
      float pressure=clamp(style*((1.02-.018*inkImpression)*count+(.32-.084*inkImpression)*edge*edge),0.,1.);
      // Densely inked marks approach carbon while leaving the neighbouring
      // cut bright. This contrast is set on the surface, before the fog.
      pressure=mix(pressure,smoothstep(.146,.873,pressure),.496*inkImpression*(1.-.83*receding));
      // Ink carried across from adjacent fibres is still stained by the
      // underlying glaze. This preserves folds and rounded cuts in shade.
      float pressType=inkFinish.z;
      float fibreCarry=pressType==1.||pressType==5.||pressType==14.?.77:1.;
      float carry=mix(.058,.159,receding)*inkImpression*fibreCarry;
      pressure=mix(pressure,clamp(.68-.41*tone-.079*high+.111*edge,.25,.88),carry);
    #else
      float pressure = clamp(inkStyle.x * (1.02 * count + .32 * edge * edge),0.,1.);
    #endif
    float exposed = 1. - pressure;
    #if defined(ELDERMERE_TERRAIN) || defined(ELDERMERE_MILLWORK)
    if(inkFinish.w==2.) {
      // Gather very fine tool marks into the tone of their plane, leaving
      // real joints, contact shadows and the edges of stones untouched.
      float oblique=1.-smoothstep(.18,.67,face);
      float distanceFade=smoothstep(7.,63.,dist);
      float masonry=inkFinish.z==8.?1.:0.;
      float held=mix(.073,.18,masonry)+(.272+.097*masonry)*receding+.135*oblique+.147*distanceFade;
      float toneOfFace=clamp(.214+.316*tone+.109*high-.175*edge+.08*tear+.045*bend,.09,.72);
      exposed=mix(exposed,toneOfFace,min(.73,held));
    }
    #endif
    #ifdef ELDERMERE_ENGRAVED
      float cut=mix(.49,.454,inkImpression);
      float base=mix(.012,.0063,inkImpression);
      return max(vec3(0.),paper)*(base+exposed*mix(cut,1.,exposed));
    #else
      return max(vec3(0.),paper) * (exposed * (.49+.51*exposed)+.012);
    #endif
    #endif
  }
`
const outgoing = /* glsl */ `
  float inkDistance = max(.001, length(vViewPosition));
  vec3 printView = vViewPosition / inkDistance;
  outgoingLight = printMarks(outgoingLight - totalEmissiveRadiance, diffuseColor.rgb,
                             normal, printView, inkDistance) + totalEmissiveRadiance;
`
const fog = /* glsl */ `
  #ifdef USE_FOG
    float inkElevation = smoothstep(-4., 43., vInkWorld.y);
    float inkVeil = max(0., inkDistance - 5.) * inkAir;
    float lowAir = 1. + .13 * sin(vInkWorld.y * .86 + vInkWorld.x * .13 + inkClock * .092);
    float inkDensity = 1. - exp(-inkVeil * mix(lowAir, .49, inkElevation));
    vec3 dye = mix(inkMist, inkMist * vec3(1.03,.79,.70), inkElevation);
    // A narrow veil sits down in the fern beds. Let the openings
    // above the caps stay black against the lunar disc.
    float floorFog=(1.-smoothstep(1.1,6.8,vInkWorld.y)) * inkBasin.w;
    float lowMist = floorFog*smoothstep(8.,22.,inkDistance)*(1.-smoothstep(29.,46.,inkDistance));
    dye+=vec3(.018,.039,.032)*lowMist;
    if (inkLoft.x>.001) {
      float layer = smoothstep(38.,175.,inkDistance);
      float heights = 1.-smoothstep(2.,61.,abs(vInkWorld.y-34.));
      float arch = length(vInkWorld.xz-vec2(42.73,-260.4));
      vec3 dawn = mix(vec3(.094,.179,.119),vec3(.212,.171,.107),layer);
      dawn = mix(dawn,vec3(.103,.159,.149),smoothstep(163.,356.,inkDistance));
      float bank = layer*(.307+.62*heights)*smoothstep(12.,27.,arch);
      dye = mix(dye,dawn,bank*inkLoft.x*(1.-inkLoft.y));
      #ifdef ELDERMERE_TERRAIN
        if(inkFinish.w==2. && inkFinish.z!=8.){
          float pass=inkLoft.x*smoothstep(266.,292.,-vInkWorld.z)*
                       (1.-smoothstep(57.,71.,vInkWorld.y))*layer;
          float swell=smoothstep(311.,389.,-vInkWorld.z);
          dye=mix(dye,mix(vec3(.014,.039,.028),vec3(.051,.127,.091),swell),pass*.91);
          inkDensity*=1.-.413*pass;
        }
      #endif
    }
    #ifdef ELDERMERE_ENGRAVED
      float hill=smoothstep(3.14,7.8,cameraPosition.x)*smoothstep(112.,118.,-cameraPosition.z)*
        (1.-smoothstep(131.,165.,-cameraPosition.z))*inkImpression*inkBasin.z;
      float far=smoothstep(29.,77.,inkDistance);
      float depth=smoothstep(98.,196.,inkDistance);
      float peak=smoothstep(5.,24.,vInkWorld.y);
      vec3 hazed=mix(vec3(.009,.037,.022),vec3(.044,.139,.098),peak);
      dye=mix(dye,hazed,hill*far*(1.-depth));
      inkDensity*=1.-.52*hill*far*(1.-depth);
      gl_FragColor.rgb*=1.-.837*hill*depth;
      gl_FragColor.rgb*=1.-.721*inkImpression*inkDistrict.x*smoothstep(19.,33.,inkDistance);
    #endif
    gl_FragColor.rgb = mix(gl_FragColor.rgb, dye, min(.932,inkDensity));
  #endif
  // The drawing pass can distinguish characters from their surroundings
  // without another scene submission. The final paper is fully opaque.
  #if defined(ELDERMERE_ACTOR) && defined(OPAQUE)
    #ifdef ELDERMERE_FIXED_FELT
      gl_FragColor.a = .125;
    #else
      gl_FragColor.a = .25;
    #endif
  #endif
`

// Each row gives vertical stretch, glint, rim, profile and grain direction.
const finishes = {
  wood: [.39, 0, .008, 2, 0],
  leaf: [.78, 0, .062, 9, 0],
  cap: [1.17, .11, .031, 1, 0],
  veil: [.59, .016, .019, 14, 0],
  cloth: [.84, .04, .033, 0, -1],
  fur: [.74, .21, .054, 3, -1],
  horse: [.82, .11, .053, 4, -1],
  hide: [.86, .04, .049, 5, -1],
  hermit: [.95, .024, .033, 7, 0],
  ground: [1, 0, 0, 0, 1],
  gold: [.72, 1.85, .16, 0, 0],
  water: [.22, .8, .09, 6, 0],
  stone: [1, 0, .008, 0, 2],
  masonry: [1, 0, .012, 8, 2],
  schist: [1, 0, .008, 15, 2],
  hart: [.88, .059, .138, 11, .5],
  ivory: [.76, .124, .171, 12, .5],
  moth: [.79, .138, .104, 13, .5],
}

export function makeInk(plate) {
  const common = {
    inkClock: { value: 0 },
    inkImpression: { value: 0 },
    inkPitch: { value: 1 },
    inkWheel: { value: new THREE.Vector4(-56.36,-109.6,0,0) },
    inkVotives: { value: Array.from({length:6},()=>new THREE.Vector4()) },
    inkMillLamp: { value: Array.from({length:15},()=>new THREE.Vector4()) },
    wingLight: { value: new THREE.Vector4() },
    inkPlate: { value: plate },
    inkStrokes: { value: makeStrokes(seeded(128637)) },
    inkMist: { value: new THREE.Color(0xb6a073) },
    inkAir: { value: .014 },
    inkFocus: { value: .81 },
    inkDistrict: { value: new THREE.Vector4() },
    inkBasin: { value: new THREE.Vector4() },
    inkLoft: { value: new THREE.Vector2() },
    inkMirror: { value: plate },
    inkMirrorVP: { value: new THREE.Matrix4() },
    inkMirrorMix: { value: 0 },
    inkHart: { value: new THREE.Vector4(30.18,-139,0,0) },
    inkShrine: { value: new THREE.Vector4(32,6,-139,0) },
    inkHartWaves: { value: Array.from({length:4},()=>new THREE.Vector4(30.18,-139,-100,0)) },
    inkOffering: { value: new THREE.Vector4() },
  }

  function ink(params = {}) {
    const { kind = 'stone', hatch = 1, scale = 1, wind = 0, mill = false, ...standard } = params
    if (kind === 'glasswing') return makeGlass(common,standard)
    const plateName = standard.map?.name || ''
    const brush = kind === 'stone' && plateName.startsWith('Old ashlar') ? 'masonry'
      : kind === 'stone' && plateName === 'Quartz veins and shale' ? 'schist' : kind
    const [stretch, spec, rim, profile, direction] = finishes[brush] || finishes.stone
    const material = new THREE.MeshLambertMaterial(standard)
    if (kind === 'hart' || kind === 'ivory' || kind === 'moth') {
      material.defines = { ...material.defines, ELDERMERE_PELT:1 }
    } else if (kind === 'water') {
      material.defines = { ...material.defines, ELDERMERE_WATER:1 }
    }
    if (mill) {
      const mark = kind === 'water' ? 'ELDERMERE_RILL' : 'ELDERMERE_MILLWORK'
      material.defines = { ...material.defines, [mark]:1 }
    }
    // Give the moving figures, stone surfaces and plants separate
    // fragment programs. The wing and mill lighting have their own passes.
    if (!mill && !material.defines?.ELDERMERE_PELT) {
      const flags = material.defines = { ...material.defines, ELDERMERE_ENGRAVED:1 }
      if (direction < 0 || brush === 'hermit') flags.ELDERMERE_ACTOR = 1
      else if (direction > 0) flags.ELDERMERE_TERRAIN = 1
    }
    material.userData.copperplate = true
    const style = { value: new THREE.Vector4(hatch, Math.max(.01, scale), stretch, wind) }
    const finish = { value: new THREE.Vector4(spec, rim, profile, direction) }
    function compile(program) {
      Object.assign(program.uniforms, common, { inkStyle: style, inkFinish: finish })
      program.vertexShader = shared + program.vertexShader
        .replace('#include <project_vertex>', vertex + '\n#include <project_vertex>')
      program.fragmentShader = shared + program.fragmentShader
        .replace('void main() {', fragment + '\nvoid main() {')
        .replace('#include <opaque_fragment>', outgoing + '\n#include <opaque_fragment>')
        .replace('#include <fog_fragment>', fog)
    }
    const attach = target => {
      target.onBeforeCompile = compile
      target.customProgramCacheKey = () => 'eldermere-plate-v2'
      target.clone = () => {
        const duplicate = new THREE.MeshLambertMaterial().copy(target)
        if (target.defines) duplicate.defines = { ...target.defines }
        return attach(duplicate)
      }
      return target
    }
    return attach(material)
  }
  ink.uniforms = common
  return ink
}
