import * as THREE from 'three'
import { depthRead } from './depth.js'

// Integrate light only as far as the surface in view. The forest uses
// the actual travelling shadow map, the streets use the permanent eastern
// projection and the lamp field already painted by dusk.js.
const fragmentShader = /* glsl */ `
  ${depthRead}
  uniform highp sampler2D relief;
  uniform highp sampler2DShadow canopy;
  uniform highp sampler2D towers;
  uniform highp sampler3D lamps;
  uniform sampler2D paper;
  uniform mat4 eye;
  uniform vec4 optics;
  uniform float infinity;
  uniform vec2 shift;
  uniform vec3 lampOrigin;
  uniform vec3 lampScale;
  uniform mat4 daylight;
  uniform bool town;
  uniform float age;
  varying vec2 coord;

  float transmitted(vec3 q) {
    float bound = max(abs(q.x-.5),abs(q.y-.5));
    float coverage = 1.-smoothstep(.4,.497,bound);
    float light = 0.;
    if(town) {
      float first = shadowDepth(textureLod(towers,vec2(q.x*.5,q.y),0.).x);
      light = smoothstep(-.00086,.00036,first-q.z);
    } else {
      light = texture(canopy,q);
    }
    return coverage*light;
  }

  void main() {
    float depth = optics.z/(eyeDepth(texture2D(relief,coord).x)+infinity);
    vec3 view = vec3((coord*2.-1.+shift)*optics.xy,-1.);
    vec3 ray = mat3(eye)*view;
    vec3 origin = eye[3].xyz;
    float reach = min(27.,depth);
    float delta = max(.0,reach-.47)/24.;
    vec3 stride = ray*delta;
    vec3 pos = origin+(.47+.5*delta)*ray;
    vec3 axis = (daylight*vec4(pos,1.)).xyz;
    vec3 jump = mat3(daylight)*stride;
    if(town) {
      axis = axis*.5+.5;
      jump *= .5;
    }
    // The slowest layer of air sits down by the roots. Ripples across
    // the light move with the wind without moving any sampled surface.
    vec2 wind = age*vec2(.00031,-.000173);
    float sill = town ? 8. : .12;
    vec3 field = vec3(.0);
    for(int i=0;i<24;i++) {
      vec2 uv = pos.xz*vec2(.00273,.00191)+pos.y*vec2(.00326,-.00719);
      float wisp = textureLod(paper,uv+wind,0.).a;
      float bank = 1.-smoothstep(sill+.57,sill+5.21,pos.y+2.5*(wisp-.5));
      float density = (.081+.919*bank)*(.51+.813*wisp);
      float sky = transmitted(axis);
      field.r += density*sky;
      field.g += density;
      if(town) {
        float flame = textureLod(lamps,(pos-lampOrigin)*lampScale,0.).a;
        field.b += flame*(.47+.53*density);
      }
      axis += jump;
      pos += stride;
    }
    gl_FragColor = vec4(field*delta*vec3(.076,.037,.36),reach/27.);
  }
`

export const scatteredLight = /* glsl */ `
  uniform sampler2D airPlate;
  uniform highp sampler3D lamps;
  uniform highp sampler2D towers;
  uniform mat4 daylight;
  uniform mat4 overhead;
  uniform vec3 lampOrigin;
  uniform vec3 lampScale;
  uniform float airWeight;

  // The first half of the atlas sees the last daylight from the east.
  // The second sees roofs and projecting cornices from above. Split
  // the two colours of the masonry only where this light reaches it.
  vec3 masonryLight(vec3 wash, vec3 world, vec3 n, float fire, float cut) {
    vec3 point = world + .126*mat3(eye)*n;
    vec3 east = (daylight*vec4(point,1.)).xyz*.5+.5;
    vec3 roof = (overhead*vec4(point,1.)).xyz*.5+.5;
    float sunward = shadowDepth(textureLod(towers,vec2(.5*east.x,east.y),0.).r)-east.z;
    float skyward = shadowDepth(textureLod(towers,vec2(.5+.5*roof.x,roof.y),0.).r)-roof.z;
    float open = smoothstep(-.003,.00031,skyward);
    float raking = smoothstep(-.0013,.00031,sunward)*smoothstep(.027,.743,dot(n,key));
    float surface = smoothstep(.39,.929,(mat3(eye)*n).y);
    float neutral = 1.-smoothstep(.014,.133,wash.r-wash.g);
    float cold = neutral*(.392+.517*surface+.308*(1.-raking));
    float eaves = 1.-smoothstep(7.47,16.9,world.y);
    float warm = (.24+.76*raking)*(.16+.84*open)*(1.-.77*surface);
    float metal = smoothstep(.193,.591,max(wash.r,max(wash.g,wash.b)));
    float daylightOnly = (1.-.84*metal)*(1.-smoothstep(.012,.52,fire));
    vec3 stone = wash*mix(vec3(1.),vec3(.679,1.001,1.17),min(1.,cold));
    stone += vec3(.008,.028,.018)*cut*cold*(.5+.71*eaves);
    vec3 sunset = stone*vec3(1.296,.642,.895);
    sunset += vec3(.082,.003,.006)*cut*raking;
    return mix(wash,mix(stone,sunset,warm),daylightOnly);
  }

  // Light reaches the two banks from opposite sides of the opening.
  // Project the breaks in the high canopy down the light vector so
  // shadows continue from the sloping ground onto a root or a stem.
  vec3 lanternWood(vec3 wash,vec3 world,vec3 n,float depth,float actor,float blade) {
    float grove=district.x*(1.-smoothstep(24.,42.,-world.z))*(1.-smoothstep(4.,14.,world.z));
    if(grove<.001)return wash;
    vec2 xz=world.xz+world.y*vec2(-.498,.341);
    vec2 spread=textureLod(paper,xz*vec2(.0063,.0044)+vec2(.217,.366),0.).ab-.5;
    float fleck=textureLod(paper,xz*vec2(.027,.041),.75).a-.5;
    float canopy=spread.x+.34*fleck+.103*spread.y;
    float windowLight=smoothstep(-.23,.339,canopy-.042);
    float left=1.-smoothstep(-.827,1.01,world.x);
    float street=1.-smoothstep(.87,2.24,abs(world.x-.29*sin(.811*world.z))+.39*canopy);
    float level=1.-smoothstep(.087,.431,world.y);
    float trellis=smoothstep(4.61,6.42,world.y);
    float nearWood=1.-smoothstep(4.,14.,-world.z);
    float ochre=smoothstep(2.5,6.,world.y)*nearWood;
    float red=smoothstep(.031,.13,wash.r-1.927*wash.g);
    float high=clamp(.58*n.y+.65*left*n.x-.51*(1.-left)*n.x+.13*n.z,.04,1.);
    float tip=smoothstep(.09,.88,high+.19*canopy);
    float stroke=smoothstep(-.14,.34,blade);
    float lift=windowLight*(.24+.52*tip+.24*stroke);
    float side=(.94-.43*left)*(1.-street*.79);
    float dark=smoothstep(5.,17.,-world.z)*(1.-street*.71)*(1.-red*.83);
    vec3 light=mix(vec3(1.051,.843,.698),vec3(.978,.994,.928),left);
    light=mix(light,vec3(1.116,.924,.704),ochre);
    float form=.592+.23*tip+.38*lift+.139*stroke-.164*side;
    light*=form*(1.-.309*dark);
    float flank=smoothstep(1.03,3.58,abs(world.x));
    float tall=smoothstep(1.06,4.2,world.y);
    float highTwigs=left*trellis*nearWood*(1.-red);
    float flankLight=(1.-red)*flank*(1.-trellis)*(.77+.81*stroke+.47*windowLight);
    light+=mix(vec3(.356,.173,.123),vec3(.386,.424,.37),left)*flankLight*(.86-.23*tall+.19*tip);
    light+=vec3(.9,.673,.384)*highTwigs;
    // Thin petals transmit more of the red light than the thick stems.
    light=mix(light,vec3(.976+.04*lift,1.,1.044),red*(.41+.53*trellis));
    light=mix(light,vec3(1.04,.902,.79)*(.87+.23*windowLight),level*street*nearWood);
    light=mix(light,vec3(.768,.964,.763),level*street*(1.-nearWood));
    vec3 shelter=mix(vec3(.814,.922,.861),vec3(1.209,1.084,.954),.733*tip+.267*lift);
    float away=smoothstep(11.,23.,depth);
    light=mix(light,shelter*(1.-.747*away),actor);
    return wash*mix(vec3(1.),light,grove);
  }

  vec3 scatter(vec3 wash, vec3 world, vec3 normal, float depth, float figure,
               float local, float value) {
    if(airWeight<.001 || depth>228.)return wash;
    vec4 field = textureLod(airPlate,coord,0.);
    float difference = abs(field.a-min(1.,depth/27.));
    float matched = 1.-smoothstep(.022,.125,difference);
    float city = district.y;
    // Keep the darkest recesses on the plate. A brightly cut stroke
    // receives more of the backlight than the ink directly beside it.
    float cut = smoothstep(-.189,.416,local);
    float lifted = smoothstep(.003,.085,value);
    float pressure = .25+.53*cut+.29*lifted;
    vec3 rays = mix(vec3(.022,.031,.019),vec3(.059,.014,.016),city);
    vec3 cold = mix(vec3(.005,.014,.011),vec3(.003,.011,.012),city);
    vec3 diffuse = field.r*rays + field.g*cold;
    diffuse += vec3(.156,.03,.009)*field.b;
    float veil = matched*(1.-.76*figure)*(1.-smoothstep(133.,228.,depth));
    veil *= 1.-.817*district.x*smoothstep(1.03,4.12,world.y);
    vec3 light = diffuse*pressure*veil;
    if(city>.001 && figure<.999) {
      vec3 tinted = masonryLight(wash,world,normal,field.b,cut*smoothstep(.003,.039,value));
      float layer = (1.-smoothstep(65.,118.,depth))*(1.-figure);
      wash = mix(wash,tinted,airWeight*layer);
    }
    if(figure>.001 && city>.001) {
      // Sample two points on either side of a moving fold to find the
      // side that faces a lamp. Keep the opposite side of the coat dark.
      vec3 turn = mat3(eye)*normal*.38;
      vec3 a = textureLod(lamps,(world+turn-lampOrigin)*lampScale,0.).rgb;
      vec3 b = textureLod(lamps,(world-turn-lampOrigin)*lampScale,0.).rgb;
      vec3 lamp = max(a*.129,a-.79*b);
      light += lamp*figure*city*(.12*lifted+.36*cut);
    }
    return wash + airWeight*light;
  }
`

export function makeAirPlate(vertexShader, common) {
  const band = new THREE.WebGLRenderTarget(4,4,{depthBuffer:false})
  band.texture.name = 'Light below the canopy'
  const { relief, optics, shift, infinity, eye, paper } = common
  common.airPlate = {value:band.texture}
  common.airWeight = {value:0}
  common.lamps = {value:null}
  common.lampOrigin = {value:new THREE.Vector3()}
  common.lampScale = {value:new THREE.Vector3()}
  common.towers = {value:null}
  common.daylight = {value:new THREE.Matrix4()}
  common.overhead = {value:new THREE.Matrix4()}
  const { lamps, lampOrigin, lampScale, towers, daylight } = common
  const u = {
    relief, optics, shift, infinity, eye, paper, lamps, lampOrigin, lampScale,
    daylight, canopy:{value:null}, towers,
    town:{value:false}, age:{value:0}
  }
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms:u,
    depthTest:false, depthWrite:false, toneMapped:false
  })
  return {
    material, band,
    resize(w,h) {
      band.setSize(Math.ceil(w/3),Math.ceil(h/3))
    },
    prepare(field) {
      common.airWeight.value=0
      if(!field || field.haze<.001)return false
      const {sun,town} = field
      const view = sun.shadow
      u.town.value = field.district.y>0
      if(!view.map?.depthTexture || (u.town.value && !town?.streetLight.value))return false
      if (town) {
        u.towers.value = town.townRelief.value
        common.overhead.value.copy(town.skyPlate.value)
        lamps.value = town.streetLight.value
        lampOrigin.value.copy(town.wardLow.value)
        lampScale.value.copy(town.wardScale.value)
      }
      u.canopy.value = view.map.depthTexture
      u.daylight.value.copy(u.town.value ? town.sunPlate.value : view.matrix)
      u.age.value = field.time
      common.airWeight.value = field.haze
      return true
    },
    dispose() {
      band.dispose()
      material.dispose()
    }
  }
}
