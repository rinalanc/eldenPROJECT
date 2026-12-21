import * as THREE from 'three'
import { seeded } from './nib.js'
import { makeCloudRelief, makeThunderheads } from './cloud-relief.js'
import { makeIris } from './iris-etching.js'
import { zenith } from './zenith.js'
import { empyrean } from './empyrean.js'
import { makeWatch } from './watch.js'

const skyVertex = /* glsl */ `
  varying vec3 skyRay;
  void main() {
    vec2 centre = vec2(projectionMatrix[2][0], projectionMatrix[2][1]);
    vec2 focal = vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
    vec3 local = vec3((position.xy+centre)/focal, -1.);
    skyRay = local * mat3(viewMatrix);
    #ifdef USE_REVERSED_DEPTH_BUFFER
      gl_Position = vec4(position.xy, 0., 1.);
    #else
      gl_Position = vec4(position.xy, 1., 1.);
    #endif
  }
`

// Both the painted sky and its image on the sphere use the same
// meridian. At the wrap take the gradient of the shorter arc to avoid
// a stripe of the coarsest mip following the eye across the horizon.
const cylindrical = /* glsl */ `
  vec4 cylinderSample(sampler2D image,vec2 at) {
    vec2 dx=dFdx(at),dy=dFdy(at);
    dx.x-=floor(dx.x+.5);
    dy.x-=floor(dy.x+.5);
    return textureGrad(image,at,dx,dy);
  }
  vec2 cloudBearing(vec3 ray,vec3 origin,float air) {
    vec3 bank=normalize(ray+(origin-vec3(0.,0.,-125.))*.00059);
    return vec2(atan(bank.x,-bank.z),asin(clamp(bank.y,-1.,1.))+.098*air);
  }
  vec2 cloudPage(vec2 bearing,float clock) {
    return vec2((bearing.x-clock*.00338)*.159154943,bearing.y*1.01859);
  }
`
const skyFragment = /* glsl */ `
  varying vec3 skyRay;
  uniform sampler2D plate;
  uniform float clockTime;
  uniform sampler2D rolls;
  uniform sampler2D storm;
  uniform float opening;
  uniform vec4 impression;
  uniform float bridge;
  uniform float valley;
  uniform float grove;
  uniform vec2 millstream;
  uniform float eclipse;
  uniform float afterBell;
  uniform vec3 eyeOrigin;
  uniform vec4 crossing;
  uniform vec3 south;
  uniform vec3 horizon;
  uniform vec3 vault;
  uniform vec3 scud;
  uniform vec3 heath;

  ${cylindrical}
  ${empyrean}
  float grain(vec2 p) { return cylinderSample(plate,p*.015625).a-.5; }
  float inkCoverage(float phase,float width,float pixel) {
    // Area of the cut in a single pixel. On broad highlights a second
    // stroke can enter from the far edge of the same period.
    float w=clamp(width,0.,1.);
    float aa=clamp(1.13*pixel,.043,1.);
    float d=abs(fract(phase)*2.-1.);
    float overlap=max(.0,min(w,d+aa)-max(-w,d-aa))+max(.0,d+aa+w-2.);
    return mix(.5*overlap/aa,w,smoothstep(.417,.794,pixel));
  }
  float cutPitch(float phase) {
    return length(vec2(dFdx(phase),dFdy(phase)));
  }
  float lineCut(float phase, float w) {
    return inkCoverage(phase,w,cutPitch(phase));
  }
  vec3 lantern(vec2 u) {
    vec2 d = (u - vec2(.011,.410)) / .0171;
    d+=vec2(.839,-3.354)*impression.w;
    float radius = length(d);
    float fire = 1. - smoothstep(.926, 1., radius);
    float crescent = smoothstep(.98,1.07,length(d + vec2(.45,.22))-impression.w*.044);
    crescent = mix(crescent,.93,afterBell);
    float scar = grain(6.2*d) + .36 * grain(d*22.);
    scar=mix(scar,scar+.239*grain(d*33.),impression.w);
    float crater = abs(scar) + abs(grain(4.1 * d - .11)) * .32;
    float fleck = smoothstep(.09,.21,crater);
    float etch = (1. - smoothstep(.845,.97,1.-radius)) * (1. - fleck);
    float rim = smoothstep(.84,.96,radius);
    float mark=lineCut((d.y+.098*d.x+.059*scar)*12.6,.529+.17*scar);
    float ash=clamp(.198*etch+crescent*(etch+.56*rim),.0,1.);
    return fire*vec3(.393,.172,.071)*ash*(.532+.477*mark)+
           vec3(.023,.009,.002)*exp(-radius*radius*1.43);
  }
  vec4 stormSurface(vec2 p,vec2 wind) {
    vec2 scale=vec2(2.5,1.953125);
    vec2 at=(p-vec2(-.24,.112)+wind)*scale;
    // Leave room for the fine cuts at a turbulent edge. A change of
    // wind can bend a roll but should not blur its whole lit contour.
    vec2 page=(p+.69*wind)*scale;
    return textureGrad(storm,at,dFdx(page),dFdy(page));
  }

  float thunderheads(vec2 u,float cloud,float c,float d,float e,float f,float fine) {
    if(abs(u.x)>.39 || u.y<.117 || u.y>.667)return .0;
    float gust=.011*sin(.067*clockTime)+.004*sin(.161*clockTime);
    vec2 low=u+vec2(gust-.021+cameraPosition.x*.00047,-.032)+vec2(.044,-.063)*impression.w;
    float eddy=grain(mat2(537.,-301.,312.,541.)*u+vec2(-.78,.228)*clockTime);
    float fleck=grain(mat2(897.,-187.,176.,928.)*u+vec2(-.87,.226)*clockTime);
    vec2 shift=vec2(.0061*d+.0037*e+.0019*f+.0011*eddy,
                    .0064*c+.0048*d+.0037*e+.0021*f+.0014*fine);
    vec4 roll=stormSurface(low,shift);
    vec4 canopy=stormSurface(u+vec2(.5*gust,.0),vec2(.5,.63)*shift);
    float grit=.18*e+.361*f+.432*fine+.311*eddy+.526*fleck;
    float phase=low.y-.026*roll.b+.012*roll.a+.00064*f+.00023*fine;
    float stroke=lineCut(312.*phase,.31+.51*roll.r+.21*fine);
    float lit=roll.r*(1.+.51*grit);
    float fire=smoothstep(.126,.854,lit+.197*grit)*smoothstep(.0,.11,roll.r);
    float light=(.09*roll.r+.75*fire+.401*roll.g)*max(.0,.646+.431*stroke+.734*grit);
    float glow=light/(.666+.865*light);
    float fall=smoothstep(.154,.226,low.y)*(1.-smoothstep(.307,.349,low.y));
    float bulk=glow*fall*(.928+.302*smoothstep(.161,.263,low.y));

    // The upper bank moves more slowly. Only narrow, broken openings
    // admit reflected light from below the tree line.
    float gap=smoothstep(.0,.394,.13+cloud+.21*e+.26*f);
    float rim=canopy.r*(.049+.79*canopy.r)*(.114+1.16*gap)+.57*canopy.g;
    float under=lineCut(312.*(u.y+.021*canopy.b-.012*canopy.a+.00061*f),.31+.51*canopy.r+.21*fine);
    float gauze=1.21*rim*clamp(.29+.54*under+1.63*grit,.0,1.);
    return bulk+gauze*smoothstep(.348,.413,u.y);
  }

  // Integrate the cut over its footprint and let the next coarser
  // family of strokes appear before neighboring marks become subpixel.
  float etch(float phase,float width) {
    float footprint=cutPitch(phase);
    return mix(inkCoverage(phase*2.,width,footprint*2.),inkCoverage(phase,width,footprint),
               smoothstep(.158,.29,footprint));
  }

  // Raised cloud tops catch a seam of vermilion. Hatch along the
  // curvature of the rolls, leaving narrow slits on the lee side.
  vec3 cloudPrint(vec3 base,vec4 form,float height,float veil,float swirl,float soot,float chip,float rip) {
    float shape=form.r+.29*chip+.253*soot;
    float cover=smoothstep(.127,.858,shape);
    float rim=clamp(form.a+.12*soot+.172*chip,0.,1.);
    float high=.125+form.g+.196*soot+.137*swirl+.178*chip;
    float pale=smoothstep(.036,.819,high);
    // The height of the front surface lifts each row of cuts over the
    // exposed swell. It drops abruptly into the shadow at the next fold.
    float curl=height-.017*form.b-.0023*form.g+.00096*soot+.00051*chip;
    float phase=curl*236.;
    float width=.285+.587*pale+.177*chip;
    // Select the family of strokes from the slope of the sheet. A
    // passing crease changes the direction of a line, never its octave.
    float density=cutPitch(height)*236.;
    float pixel=mix(density,cutPitch(phase),.617);
    float cut=mix(inkCoverage(phase*2.,width,pixel*2.),inkCoverage(phase,width,pixel),
                  smoothstep(.158,.29,density));
    float tooth=clamp(.146+.707*cut+.132*rip+.332*chip,.018,1.);
    float fire=clamp((.028+1.13*pale)*tooth+.301*rim+.10*chip,0.,1.);
    vec3 ink=mix(vec3(.092,.014,.016),vec3(.018,.008,.008),veil);
    vec3 pigment=mix(ink,vec3(.689,.052,.059),fire);
    float opacity=cover*(.293+.311*veil+.454*pale+.108*rim);
    return mix(base,pigment,min(1.,opacity));
  }

  vec3 redSky(vec3 ray,vec2 u,float cloud,float e,float f,float fine,out float crest) {
    // The cuts underneath the clouds stay registered to the horizon.
    // The fine ridges drift with the air. Keep the red openings clear.
    float high=smoothstep(.176,.57,u.y+.124*crossing.x);
    float marine=grain(vec2(71.3014*u.x,339.*u.y));
    float skip=grain(vec2(264.8338*u.x,717.*u.y));
    float wind=.0009*sin(29.*u.x+23.*u.y)+.0042*cloud+.00094*e+.00031*f;
    float course=u.y+wind+.00041*marine+.00024*skip;
    float span=clamp(.697-.317*high+.221*marine+.154*skip+.167*fine,.08,.933);
    float cut=etch(course*312.,span);
    vec3 dusk=mix(vec3(.657,.055,.063),vec3(.269,.083,.067),high*mix(1.,high,.836));
    float stain=clamp(.542+.355*cloud+.167*e+.132*fine,.18,1.);
    float base=(.031+.762*cut)*(1.-.096*high)*(.543+.544*stain);
    float vespers=.057+.149*pow(1.-high,2.39);
    vec3 ink=dusk*(base+vespers);
    vec2 air=cloudBearing(ray,cameraPosition,crossing.x);
    vec2 p=cloudPage(air,clockTime);
    float gale=grain(vec2(p.x,air.y*.42)*128.+vec2(.009*clockTime,2.1));
    vec2 gather=vec2(.0,.001*clockTime+.51*gale);
    vec2 p1=vec2(p.x*256.,air.y*86.)+gather;
    float b=grain(p1);
    float c=grain(p1*2.+vec2(53.+gale,b));
    float d=grain(p1*4.+vec2(c,gale-.014*clockTime));
    float curl=grain(p1*8.+vec2(b,d));
    vec2 turbulence=vec2(.00153*gale+.00109*b+.00064*d+.00034*curl,
                         .0091*gale+.0073*b+.0045*c+.0029*d+.00148*curl);
    float height=air.y+.0038*b+.00147*c+.00108*d;
    // The wind veers higher up, opening a ragged break between decks.
    float shear=smoothstep(.364,.53,air.y);
    vec2 lower=p+vec2(.0,.07917)+vec2(-.004,.022)*shear+turbulence;
    // The distant layer moves at half speed with respect to the peaks.
    vec2 upper=vec2(u.x*.318309886-.000469*clockTime+.171,
                    (u.y+.127*crossing.x)*1.728-.261)+turbulence*.463;
    vec4 remote=cylinderSample(rolls,upper);
    vec4 nearRoll=cylinderSample(rolls,lower);
    crest=max(remote.g*.59,nearRoll.g+.22*nearRoll.a)*(.41+.48*cut+.27*curl);
    float weight=smoothstep(.136,.414,air.y)*(1.-smoothstep(.615,.943,air.y));
    vec3 distant=cloudPrint(ink,remote,u.y+.003*cloud+.0018*e,weight,cloud,e,fine,cut);
    ink=mix(ink,distant,.479-.31*high);
    ink=cloudPrint(ink,nearRoll,height,weight,gale,d,curl,cut);
    float smoke=smoothstep(.568,1.08,u.y);
    return mix(ink,vec3(.026,.006,.007)*(.69+.38*cut+.21*gale)*(.27+.73*cos(u.y)),smoke);
  }

  ${zenith}

  // Two sheets of the same cloud relief as the valley, viewed from
  // the opposite side. The low bank is backlit on its engraved edge;
  // high above it only the undersides catch the last of the light.
  vec3 southSky(vec3 ray,vec2 u,float cloud,float e,float f,float fine) {
    // Intersect a fixed dome. Foreshortening changes the formation
    // above each landmark and the banks slide apart on the long ride.
    vec3 origin=(cameraPosition-vec3(0.,11.,317.))*.00221;
    float slide=dot(origin,ray);
    float distanceToCloud=sqrt(max(.002,1.-dot(origin,origin)+slide*slide))-slide;
    vec3 wind=normalize(origin+ray*distanceToCloud);
    float az=atan(wind.x,wind.z);
    float alt=asin(clamp(wind.y,-1.,1.));
    float angle=az*.159154943-.000413*clockTime;
    float longWave=.047*sin(az*3.+.0039*cameraPosition.z)+.027*cos(az*5.);
    float shear=.019*cloud+.006*e+.0034*f+.0017*fine;
    float h=u.y+longWave+.81*shear;
    float mid=smoothstep(.026,south.y,h+.024*cloud);
    float dusk=smoothstep(.63*south.y,south.y+.332,h-.066*cloud);
    vec3 paper=vec3(.0016,.0015,.0014);
    vec3 wash=mix(horizon,vault,mid);
    // Long, dry horizontal strokes in the unbroken fields of colour.
    float marine=grain(vec2(u.x*152.788745,u.y*327.));
    float pitch=u.y+.0034*cloud+.0011*e+.00061*marine+.00033*fine;
    float cut=etch(pitch*224.,.79-.37*mid+.19*marine+.21*fine);
    float change=clamp(.93+.19*cloud+.11*marine+.072*e,.56,1.14);
    float light=mix(.77+.23*cut,.31+.69*cut,smoothstep(.08,.46,h));
    float scar=.51+.38*sin(2.*az+1.96*h)+.13*sin(az*7.-3.21*h+.024*clockTime);
    light*=.78+.26*scar+.13*cloud;
    vec3 skyColour=paper+wash*change*light*(1.-.978*dusk);
    vec2 crossWind=vec2(.0022*cloud+.00081*f,shear);
    vec4 farBank=cylinderSample(rolls,vec2(u.x*.318309886-.00026*clockTime+.167,
      (u.y+longWave)*1.39+.102)+crossWind*.76);
    vec4 nearBank=cylinderSample(rolls,vec2(angle+.049,alt*1.024+.079)+crossWind);
    float crease=u.y+.017*nearBank.b+.005*farBank.b+.0027*cloud+.00123*f+.00049*fine;
    float face=clamp(nearBank.g+.19*e+.14*f+.131*fine,0.,1.);
    float edge=clamp(nearBank.a+.63*farBank.a+.17*fine,0.,1.);
    float roll=etch(crease*188.,.27+.51*face+.21*fine);
    float drift=smoothstep(.17,.74,farBank.r+.29*e+.16*fine);
    float bank=smoothstep(.15,.83,nearBank.r+.33*f+.24*fine);
    float fire=(.09+.73*roll+.18*cut)*(.51*face+.19*farBank.g+.09*fine)+.41*edge;
    float veil=max(.37*drift,bank);
    float lantern=1.-smoothstep(.31,.99,alt+.11*cloud);
    float seam=.14+.86*smoothstep(.095,.517,abs(ray.x)+.17*cloud);
    vec3 folds=paper+scud*max(.0,fire)*(.18+.82*lantern)*(.67+.33*seam);
    skyColour=mix(skyColour,folds,veil*mix(.29,.91,mid)*(.52+.48*seam));
    skyColour=highEngraving(skyColour,ray);
    // Leave a clear, soot-dark hollow behind the actual broken moon.
    // This aperture follows the distant stone, even from the side stair.
    if(south.z>.001) {
      vec3 arch=vec3(0.,60.,566.)-cameraPosition;
      float arc=length(ray-arch/max(.01,length(arch)));
      float radius=clamp(9.2/max(1.,length(arch)),.055,.73);
      float gap=1.-smoothstep(.74,2.18,arc/radius+.17*cloud+.071*e);
      skyColour=mix(skyColour,paper+vault*(.066+.08*roll+.07*cloud),gap*south.z*.938);
    }
    float mist=1.-smoothstep(-.156,.014,u.y+.012*cloud+.0043*f);
    return mix(skyColour,heath*(.71+.28*cut+.19*cloud),mist);
  }


  void main() {
    vec3 ray = normalize(skyRay);
    vec2 u = vec2(atan(ray.x,-ray.z), asin(clamp(ray.y,-1.,1.)));
    // Angular coordinates keep the burin strokes fixed to the painted sky.
    vec2 p = u * vec2(10.185916,13.43);
    p.x -= clockTime * .013;
    float a = grain(p + 3.1);
    float b = grain(p * 2. + vec2(2.1,a));
    float c = grain(p * 4. + vec2(1.2*a,b));
    float d = grain(p * 8. + vec2(a,b));
    float e = grain(p * 16.);
    float f = grain(p * 32.);
    float cloud = a*.79 + b*.48 + c*.25 + d*.139 + e*.071 + f*.052;
    float lobes = abs(b + .52*c + .27*d) + .22*e;
    float fine = grain(p * 64.);
    vec3 moor=vec3(.0);
    if(south.x>.0) {
      moor=southSky(ray,u,cloud,e,f,fine);
      if(diadem.x>.0001)moor=goldVault(moor,ray,u,cloud,fine);
      if(south.x>=1.) {
        gl_FragColor=vec4(moor,1.);
        return;
      }
    }
    float skyMarks = lineCut((u.y + .0041*cloud + .002*e + .001*f) * 392., .50 + .37*cloud);
    vec3 forest = vec3(.00165,.00145,.00128);
    if (opening < 1.) {
      float billow=thunderheads(u,cloud,c,d,e,f,fine);
      forest += lantern(u) + vec3(.634,.039,.043)*billow;
    }
    vec3 rose = mix(vec3(.636,.041,.061),vec3(.617,.061,.059),valley) * (1. + .071*grain(p*3.));
    float fade = smoothstep(.03,.75,u.y);
    float turbulence = .006 * grain(p) + .0031*c + .0026*d + .00121*f + .00071*fine;
    float redInk = lineCut((u.y + turbulence)*366., clamp(.96 - .87*fade + .17*cloud+.25*e,.12,.98));
    float shade = clamp(.32 + .46 * smoothstep(-.38,.60,cloud) - .18*fade,.13,1.);
    float clouds = smoothstep(.21,.43,cloud+.105*lobes);
    float sunlit = smoothstep(.02,.39,.58*lobes + .54*cloud + .42*e);
    float flames = clouds * sunlit * (.33+.54*skyMarks+.39*f+.18*fine);
    float haze = max(flames, redInk * shade * (.99-.4*fade));
    vec3 sunset = rose;
    float crest=0.;
    if (valley>.001 || bridge>.001 || crossing.x>.001)
      sunset=redSky(ray,u,cloud,e,f,fine,crest);
    vec3 day=mix(rose,sunset,valley);
    if (bridge>.001) {
      // The weaver is backlit by an opening between banks of soot.
      float bank = smoothstep(.32,.81,u.y+.103*cloud+.089*lobes);
      bank *= smoothstep(.07,.33,abs(ray.x)+.16*lobes+.11*cloud);
      float sweep = clamp(.199+.18*fade+.626*bank+.129*e,.0,.938);
      day = mix(day,day*vec3(.868,1.061,.884),bridge);
      day = mix(day,sunset,bridge*sweep);
    }
    // A solid pink wash behind the small branches. The distant cliffs
    // have the same ink laid more lightly between banks of cloud.
    if(impression.w>.001){
      vec3 tint=vec3(.678,.042,.056)*(.961+.121*cloud+.073*fine);
      day=mix(day,tint,impression.y*impression.w);
      if(bridge>.001){
        // The trees frame a clear pool of red directly above the arch.
        // The grain shows through the wash, with soot drifting across the
        // sides where it meets the more heavily engraved banks.
        float flank=smoothstep(.125,.419,abs(ray.x)+.067*cloud+.033*e+.018*fine);
        float lid=smoothstep(.51,.968,u.y+.074*cloud);
        float dust=grain(vec2(988.033887*u.x,1053.*u.y));
        vec3 window=vec3(.779,.064,.072)*(.988+.089*cloud+.138*fine+.084*e+.109*dust);
        window=mix(window,sunset,.12*lid+(.127+.486*lid)*flank);
        day=mix(day,window,bridge*impression.w);
      }
    }
    if (impression.x>.001) {
      // A soot-dark bank behind the Pool. A few warm nicks through
      // the branches are the last light above the falling water.
      vec3 soot=vec3(.0037,.003,.0032)+vec3(.051,.009,.006)*flames;
      day=mix(day,soot,impression.x);
    }
    // Light breaks between the cloud banks over the chapel. Their
    // silhouettes drift while a small field of rose remains clear.
    vec3 street=(cameraPosition-vec3(9.,9.71,-218.56))*vec3(.063,.129,.072);
    float nook=1.-smoothstep(.313,1.,dot(street,street));
    if(nook>.001){
      vec2 gap=(u-vec2(.381,.49))*vec2(2.026,1.787);
      float torn=length(gap)+.213*cloud+.134*e+.039*fine;
      float slip=1.-smoothstep(.479,1.119,torn);
      vec3 glow=vec3(.634,.044,.055)*(.965+.128*cloud+.056*fine);
      day=mix(day,glow,nook*slip*.974);
    }
    vec3 result = mix(forest,day,opening);
    if (grove>.001) {
      float smoke = .59 + .52*(1.-smoothstep(.13,.51,u.y));
      vec3 russet = vec3(.411,.074,.052) * (haze+.018) * smoke;
      russet += vec3(.058,.015,.0063)*(1.-smoothstep(.14,.63,u.y));
      result = mix(result,russet,grove);
    }
    if (crossing.x>.001) {
      // The high crossing reveals the lower side of the same cloud
      // deck and a strip of pale air along the distant shoreline.
      vec2 air=u+vec2(.013*e,.017*cloud+.007*e);
      float tall=smoothstep(.079,.58,air.y);
      float cut=etch((air.y+.0037*e+.0013*f)*177.,.35+.27*tall);
      float engrave=(.43+.57*skyMarks)*(.64+.36*cut);
      float roll=flames+.22*cut*smoothstep(.17,.49,cloud);
      vec3 weather=sunset*vec3(.87,.92,.87)*(.92-.42*tall);
      weather+=vec3(.013,.007,.004)*tall;
      result=mix(result,weather,crossing.x);
      float horizon=1.-smoothstep(-.108,.034,air.y-.021*e);
      vec3 sediment=vec3(.052,.084,.057)*(.77+.49*skyMarks+.31*cloud);
      result=mix(result,sediment,horizon*crossing.x);
      if (crossing.y>.001) {
        float wall = smoothstep(-.17,.16,air.y);
        vec3 night = vec3(.0023,.0055,.009) + engrave*vec3(.008,.027,.041)*(.76+.77*cloud);
        night += vec3(.31,.12,.021) * engrave * (flames+.38*roll)*(1.-.66*wall);
        vec3 star = normalize(vec3(60.8,102.,-316.)-cameraPosition);
        float choir = pow(max(.0,dot(ray,star)),12.);
        night += choir*vec3(.023,.046,.044)*(1.+.86*cloud)*engrave;
        night += vec3(.043,.026,.007)*crossing.z*skyMarks;
        // Two curtains of light, with individual strokes hanging from
        // the folds. The folded edge advances with the bells.
        float along = u.x+.043*clockTime+.09*sin(3.*u.y+.17*clockTime);
        float curl = .093*sin(4.*along)+.034*cos(11.*along)+.016*sin(25.*along+.28*clockTime);
        float height = u.y+.122*cloud-.082-.097*sin(along*3.)-.14*crossing.w;
        float fan = along-.24*height+.021*sin(11.*height+clockTime*.39);
        float seam = height-curl-.096;
        float fold2 = seam-.272+.037*sin(16.*fan);
        float shaft=133.053532*fan+2.74*b+.31*e;
        vec2 pitch=vec2(dFdx(shaft),dFdy(shaft));
        pitch-=836.*floor(pitch/836.+.5);
        float rays=inkCoverage(shaft,.28,length(pitch));
        float bands = (.18+.82*rays)*(.59+.33*cos(73.*fan)+.38*e);
        float light = smoothstep(-.03,.006,seam)*exp(-abs(seam)*6.5);
        light += .53*smoothstep(-.02,.011,fold2)*exp(-abs(fold2)*11.);
        float frill = exp(-abs(seam)*117.)+.47*exp(-abs(fold2)*106.);
        vec3 sea = mix(vec3(.013,.223,.154),vec3(.136,.091,.184),smoothstep(.066,.39,seam));
        night += sea*(.116+.71*bands)*light*(1.-.63*choir);
        night += vec3(.039,.114,.058)*frill*engrave;
        // A star field fixed to the heading rather than the frame.
        vec2 cell = u*vec2(44.5634,44.56);
        vec2 id = floor(cell);
        vec3 dotColour = texture2D(plate,(id+vec2(233.5,193.5))*.001953125).rgb;
        vec2 offset = fract(cell)-.17-.66*dotColour.rg;
        float fire = smoothstep(.787,.953,dotColour.b)*exp(-dot(offset,offset)*516.);
        night += vec3(.69,.61,.32)*fire*(.73+.27*sin(clockTime*3.+id.x))*wall;
        result = mix(result,night,crossing.y);
      }
    }
    if (millstream.x>.001) {
      // A narrow strip of late sunlight in the gap between the two banks.
      float h=u.y+.019*cloud+.007*fine+.036*sin(u.x*2.);
      float centre=1.-smoothstep(.13,.831,abs(u.x+.031));
      float reddening=exp(-19.*(h-.244)*(h-.244));
      float silver=lineCut((h+.005*c+.002*f)*219.,.41+.19*f);
      vec3 coal=vec3(.051,.006,.009);
      vec3 glow=vec3(.314,.047,.021)*(.43+.57*millstream.y);
      vec3 finalLight=result*vec3(.647,.526,.449)+coal*(.116+.29*skyMarks);
      finalLight+=glow*centre*reddening*(.45+.414*silver+.53*haze);
      result=mix(result,finalLight,millstream.x);
    }
    // The scarlet layer is thinnest around the outlines of the
    // clouds. Preserve the separate, much darker eclipse plate.
    float redWash=smoothstep(.113,.541,result.r-result.g);
    result*=mix(vec3(1.),vec3(.773,.963,.968),redWash);
    if (afterBell > .001 || eclipse > .001) {
      // When the bells reach the far ridge the light travels along the
      // engraved cloud edges, leaving ochre in the red sky afterwards.
      vec3 gold = vec3(.436,.147,.026);
      float fires = flames * .49 + haze * .32 + crest*.53;
      float heading = clamp(dot(ray,normalize(eyeOrigin-cameraPosition)),-1.,1.);
      float d = sqrt(max(.001,2. - 2.*heading));
      float sweep = smoothstep(d-.068,d+.052,eclipse*1.66);
      vec3 ember = mix(vec3(.038,.047,.039),gold,.55 * sunlit);
      vec3 dark = vec3(.0018,.002,.0018) + ember * fires;
      dark += vec3(.061,.189,.121) * exp(-d*d*4.) * (.32 + .61 * skyMarks);
      dark += gold * pow(max(.0,1. - 3.*abs(d-eclipse*1.19)),3.) * fires;
      result = mix(result,result*vec3(1.,1.51,.89) + gold*.14*fires,afterBell*.79);
      result = mix(result,dark,sweep*min(1.,eclipse*1.5));
    }
    // The first glimpse of the red sky is through a narrow opening under
    // the toll bell. Looking back up the old lane stays in forest shade.
    float aperture=smoothstep(.817,.964,ray.z)*smoothstep(.0,.095,south.x);
    float skyMix=south.x+aperture*(1.-south.x)*.91;
    gl_FragColor = vec4(mix(result,moor,skyMix),1.);
  }
`

const eyeVertex = /* glsl */ `
  varying vec3 surface;
  varying vec3 shell;
  varying vec3 reflection;
  varying vec2 gleam;
  void main() {
    surface = position;
    // Aim the eye itself at the traveller. The corneal reflection uses
    // the world normal and actual eye-to-camera ray, including for water.
    vec3 normalW=normalize(mat3(modelMatrix)*position);
    vec3 view=normalize(cameraPosition-modelMatrix[3].xyz);
    vec3 localView=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
    vec3 x=normalize(cross(vec3(0.,1.,0.),view)+vec3(.00001,0.,0.));
    vec3 y=cross(view,x);
    vec3 sun=modelMatrix[3].x>60.?vec3(.272,.147,.951):vec3(.734,.153,.662);
    reflection=reflect(-localView,normalW);
    shell=vec3(dot(normalW,x),dot(normalW,y),dot(normalW,localView));
    vec3 delta=normalW-normalize(sun+localView);
    gleam=vec2(dot(delta,x),dot(delta,y))*1.21;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`
const eyeFragment = /* glsl */ `
  varying vec3 surface;
  varying vec3 shell;
  varying vec3 reflection;
  varying vec2 gleam;
  uniform sampler2D plate;
  uniform sampler2D vein;
  uniform sampler2D rolls;
  uniform vec3 eyeOrigin;
  uniform vec4 watch;
  uniform float clockTime;
  uniform float exposed;
  uniform float eclipse;
  uniform float afterBell;
  uniform float constrict;
  uniform vec4 crossing;

  ${cylindrical}
  void main() {
    vec3 n=normalize(surface);
    vec2 p=n.xy;
    float r=length(p);
    float rest=mix(.310,.269,watch.w*(1.-eclipse));
    float pupil=rest+.007*sin(clockTime*.72)+.004*sin(clockTime*1.23)+watch.x;
    pupil=clamp(pupil+.258*eclipse-.383*constrict+crossing.y*(-.095+.212*crossing.w),.103,.672);
    float a=atan(p.y,p.x+1.e-7)*.159154943;
    float bite=r-pupil;
    // The returning hooks fade into the black shell. Keep them within
    // the gilded setting when the bell, choir or armillary takes over.
    float openRim=watch.w*(1.-max(eclipse,max(afterBell,crossing.y)));
    float h=clamp(bite/(mix(.801,.844,openRim)-pupil),0.,1.);
    float limbus=1.-smoothstep(.646+.010*openRim,.822+.045*openRim,r);
    // On contraction the peripheral fibers straighten last. Torsion and
    // compression fall to zero where the iris meets the outer wall.
    float strain=rest-pupil;
    float fold=h*(1.-h);
    float twist=watch.z*.159154943*(1.-h)*(1.-h);
    vec2 sampleAt=vec2(a+twist,h+fold*strain*.99);
    vec3 pattern=cylinderSample(vein,sampleAt).rgb;
    float stroma=pattern.r;
    float incision=pattern.g;
    float silk=pattern.b;
    float opening=smoothstep(-.012,.006,bite+.015*openRim*(silk-.12));
    float fringe=exp(-abs(h-.126-.133*silk-.052*stroma)*16.);
    float under=1.-smoothstep(.029,.491,p.y+.113*p.x+.061*silk-.085*incision);
    float lit=.014+.967*under+.12*watch.y*under+.41*eclipse;
    float light=lit*opening*limbus*smoothstep(-.121,.129,h+silk*.099);
    light*=1.-.143*smoothstep(.257,.427,h)*openRim;
    vec3 tissue=vec3(.012,.061,.032)*stroma+vec3(.059,.194,.098)*incision;
    tissue+=vec3(.112,.114,.046)*silk*(.39+.887*(1.-h));
    tissue+=fringe*vec3(.032,.043,.019)*(.59*stroma+.49*silk+.33*incision);
    float comb=smoothstep(.008,.13,h)*(1.-smoothstep(.28,.65,h));
    light*=1.-.26*comb*smoothstep(.16,.50,-p.y-.83*abs(p.x));
    tissue+=vec3(.007,.033,.015)*comb*(.19+.84*silk+.45*stroma);
    tissue+=vec3(.071,.028,.0)*silk*smoothstep(.4,.89,h);
    float knots=smoothstep(.61,.89,h)*incision;
    tissue+=vec3(.091,.058,.014)*knots;
    vec3 iris=tissue*light;
    vec3 gilt=vec3(.94,.563,.084);
    iris*=mix(vec3(1.),vec3(1.34,1.22,.71),afterBell);
    iris+=gilt*eclipse*opening*limbus*(.74+.81*constrict)*incision;
    iris+=gilt*eclipse*(.57+.62*incision)*
         (exp(-abs(bite)*83.)+.56*exp(-abs(r-.832)*268.));
    iris+=vec3(.135,.396,.271)*eclipse*pow(1.-clamp(n.z,0.,1.),2.);
    iris+=gilt*afterBell*(.148*exp(-abs(r-.825)*218.)+.21*exp(-abs(bite)*132.)*incision);
    if(crossing.x>.001) {
      iris*=1.+.114*crossing.x;
      float edge=exp(-abs(bite-.038)*49.)+.56*exp(-abs(r-.765)*76.);
      iris+=crossing.y*vec3(.684,.412,.117)*edge*(.29+1.27*incision);
      iris+=vec3(.259,.211,.038)*crossing.y*crossing.w*incision*opening*limbus;
    }

    // A thin moving reflection of the crimson sky sits on the curved
    // lacquer, separate from the responsive tissue and the two pinlights.
    vec3 reflected=normalize(reflection);
    vec2 uv=vec2(atan(reflected.x,-reflected.z),asin(clamp(reflected.y,-1.,1.)));
    uv*=vec2(.159154943,.209844);
    uv.x-=clockTime*.000203125;
    float high=cylinderSample(plate,uv+vec2(.04844)).a;
    float low=cylinderSample(plate,uv*2.+vec2(.032813,.015625*(high-.5))).a;
    vec2 sky=cloudBearing(reflected,eyeOrigin,crossing.x);
    vec2 address=cloudPage(sky,clockTime)+vec2(.0012*(low-.5),.07917+.018*(high-.5));
    vec4 image=cylinderSample(rolls,address);
    float cirrus=clamp(.13*high+.27*low+.53*image.g+.19*image.a,0.,1.);
    float glass=1.-clamp(shell.z,.0,1.);
    float veil=watch.w*(1.-eclipse);
    float ruby=cirrus*smoothstep(.083,.361,reflected.y)*(.34+1.21*glass);
    vec3 glaze=veil*(vec3(.012,.0036,.0023)*ruby+vec3(.002,.006,.005)*glass*glass);
    glaze+=veil*vec3(.002,.004,.002)*incision*limbus*opening;
    vec2 delta=mix(p-vec2(.406,.245),gleam,watch.w);
    delta.x+=.34*delta.y;
    delta.y*=.837;
    delta+=.014*vec2(high-.5,low-.5);
    float front=smoothstep(.185,.625,shell.z);
    float spot=dot(delta,delta);
    // Green light scattered beneath the reflection picks out only the
    // fibers that actually pass behind it as the globe turns.
    float jade=front*veil*opening*limbus*(1.-smoothstep(.0015,.046,spot));
    glaze+=vec3(.017,.139,.055)*jade*(.48*stroma+.79*incision+.15*silk);
    // A broken ivory reflection with a warm shoulder. Both planes
    // travel with the corneal highlight, independent of iris torsion.
    float spec=exp(-spot*358.);
    float glow=exp(-spot*119.);
    float facet=max(1.14*abs(delta.x),.96*abs(delta.y));
    float pin=1.-smoothstep(.027,.083,max(facet,.89*sqrt(spot)));
    float shard=1.-smoothstep(.012,.037,abs(delta.x+.016)+.58*abs(delta.y-.010));
    vec2 point=mix(p,shell.xy,watch.w)-vec2(.091,.154);
    float mote=exp(-dot(point,point)*7392.);
    point+=vec2(.027,-.019);
    float echo=exp(-dot(point,point)*13321.);
    vec3 fleck=vec3(.279,.086,.054)*spec+vec3(.253,.188,.122)*pin
              +vec3(.073,.040,.023)*glow+vec3(.051,.112,.142)*shard;
    fleck+=vec3(.214,.151,.081)*(mote+.69*echo);
    glaze+=fleck*front*(.68+.36*high+.173*low);
    vec3 ink=vec3(.00165,.00147,.00142);
    vec3 color=ink+(iris*smoothstep(.0,.177,n.z)+glaze)*exposed;
    gl_FragColor=vec4(color,smoothstep(.035,.779,exposed));
  }
`


const motesVertex = /* glsl */ `
  uniform float clockTime;
  uniform float focal;
  varying float burn;
  void main() {
    float k = position.x * 1.127 + position.z * 10.;
    vec3 q = position + vec3(.44*sin(k+.31*clockTime)+clockTime*.061,
                           .36*cos(k+clockTime*.26)+clockTime*.122,
                           .52*sin(k*.6-clockTime*.34));
    vec3 size = vec3(37.,20.,37.);
    vec3 relative = mod(q - cameraPosition + size*.5,size)-size*.5;
    vec3 v = mat3(viewMatrix)*relative;
    float d = max(-v.z,.02);
    burn = smoothstep(.65,2.1,d) * (1.-smoothstep(9.,18.,length(relative))) *
           pow(.55+.45*sin(k+clockTime*(.54+.11*cos(k))),1.8);
    gl_Position = projectionMatrix * vec4(v,1.);
    gl_PointSize = clamp(focal * (.017 + .009*sin(k*2.)) / d,1.8,8.4);
  }
`
const motesFragment = /* glsl */ `
  varying float burn;
  void main() {
    vec2 p = gl_PointCoord*2.-1.;
    float core = exp(-dot(p,p)*4.);
    float halo = max(.0,1.-length(p));
    gl_FragColor = vec4(vec3(.98,.62,.143),burn*(core+.31*halo));
  }
`

export function makeSky(scene, plate, seed) {
  const impression={value:new THREE.Vector4()}
  const time = { value: 0 }
  const opening = { value: 0 }, valley = { value: 0 }, grove = { value:0 }
  const bridge = { value:0 }, millstream = {value:new THREE.Vector2()}
  const eclipse = { value:0 }, afterBell = { value:0 }, constrict = { value:0 }
  const crossing = { value:new THREE.Vector4(0,0,0,0) }
  const eyeOrigin = { value:new THREE.Vector3(-4.4,89,-305) }
  const rolls = { value:makeCloudRelief(seed+349) }
  const weather={
    storm:{value:makeThunderheads(seed+810)},
    diadem:{value:new THREE.Vector4(0,0,0,0)},
    south:{value:new THREE.Vector3()},horizon:{value:new THREE.Color()},
    vault:{value:new THREE.Color()},scud:{value:new THREE.Color()},heath:{value:new THREE.Color()}
  }
  const body = new THREE.BufferGeometry()
  body.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const sky = new THREE.Mesh(body, new THREE.ShaderMaterial({
    vertexShader: skyVertex, fragmentShader: skyFragment,
    uniforms: { clockTime: time, impression, rolls, plate: { value: plate }, opening, valley, eclipse, afterBell, eyeOrigin, grove, bridge, crossing, millstream, ...weather },
    depthWrite: false, depthFunc: THREE.LessEqualDepth, toneMapped: false,
  }))
  sky.name = 'The ember vault'
  sky.frustumCulled = false
  sky.renderOrder = 10000
  scene.add(sky)

  const eye = new THREE.Mesh(new THREE.SphereGeometry(1,96,64), new THREE.ShaderMaterial({
    vertexShader: eyeVertex, fragmentShader: eyeFragment,
    uniforms: { clockTime: time, rolls, eyeOrigin, plate: { value: plate }, vein: { value: makeIris(seed + 50) }, exposed: {value:0},
                eclipse, afterBell, constrict, crossing, watch:{value:new THREE.Vector4()} },
    transparent: true, depthWrite: false, toneMapped: false,
  }))
  eye.name = 'The sleepless eye'
  eye.position.copy(eyeOrigin.value)
  eye.scale.setScalar(26.5)
  scene.add(eye)

  const rand = seeded(seed + 9)
  const dust = new THREE.BufferGeometry()
  const data = Float32Array.from({ length: 880*3 }, () => 64 * rand())
  dust.setAttribute('position', new THREE.BufferAttribute(data,3))
  const motes = new THREE.Points(dust, new THREE.ShaderMaterial({
    vertexShader: motesVertex, fragmentShader: motesFragment,
    uniforms: { clockTime: time, focal: { value: 900 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }))
  motes.name = 'Drifting gilded spores'
  motes.frustumCulled = false
  scene.add(motes)
  const follow=makeWatch(eye,seed+513)
  return {
    eye, sky, motes,
    update(t, position, focal, environment, vision) {
      time.value = t
      eclipse.value = vision?.eclipse || 0
      afterBell.value = vision?.after || 0
      constrict.value = vision?.constrict || 0
      const height = environment.air || 0
      const answer = vision?.answer ?? -1
      const peak = THREE.MathUtils.smoothstep(answer,8.4,11.61)
      crossing.value.set(height,vision?.choir||0,vision?.chime||0,peak)
      opening.value = environment.opening
      bridge.value = environment.bridge
      grove.value = environment.hart||0
      millstream.value.set(environment.rill?.weight||0,environment.rill?.lit||0)
      const south=environment.south
      const chart=scene.userData.nightfall
      const mon=south?.moon||0
      weather.diadem.value.set((chart?.night||0)*mon,(chart?.flare||0)*mon,(chart?.gold||0)*mon,chart?.all||0)
      weather.south.value.set(south?.amount||0,south?.ceiling||0,south?.moon||0)
      if(south?.amount) {
        weather.horizon.value.copy(south.low)
        weather.vault.value.copy(south.high)
        weather.scud.value.copy(south.edge)
        weather.heath.value.copy(south.mist)
      }
      // The air grows thicker along the streets. Keep the high clouds
      // and the eye above the rooftops when looking up from the city.
      valley.value = Math.min(1, environment.valley + environment.city*.77)
      const watch = Math.min(1,environment.valley+environment.city+height)*(1.-THREE.MathUtils.smoothstep(position.z,12,128))*(1-.93*(environment.rill?.weight||0))
      eye.visible = watch > .03
      const {keeper,hermit,overlook}=environment
      impression.value.set(keeper||0,hermit||0,overlook||0,environment.impression||0)
      const streets=THREE.MathUtils.smoothstep(-position.z,141.,194.)*(1-height)
      impression.value.z=Math.max(impression.value.z,.883*streets)
      impression.value.w=Math.max(impression.value.w,.839*streets)
      eye.material.uniforms.exposed.value = watch
      follow(t,vision.face,vision,watch)
      eyeOrigin.value.copy(eye.position)
      motes.material.uniforms.focal.value = focal
    },
  }
}
