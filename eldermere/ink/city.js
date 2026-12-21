import * as THREE from 'three'
import { depthRead } from './depth.js'
import { burin } from './burin.js'
import { makeDusk } from './dusk.js'
import { cityStones } from './ash.js'
import { fountainVertex, moveCrests, fountainInk } from './fountain.js'

// The same paper and sky are shared by the valley and the architecture.
// Stone, oak and slate each have their own fields of curved cuts.
const vertex=/* glsl */ `
  uniform vec4 districtStyle;
  uniform float inkClock;
  varying vec3 wallPosition;
  varying vec2 masonUv;
`
const place=/* glsl */ `
  mat4 block=modelMatrix;
  #ifdef USE_INSTANCING
    block*=instanceMatrix;
  #endif
  wallPosition=(block*vec4(transformed,1.)).xyz;
  masonUv=uv;
  if(districtStyle.x==9.&&uv.x>3.98&&uv.x<5.08){
    // The wick stays fixed in the socket as the flame leans. Each
    // candle shares the draught but responds a little differently.
    float seed=dot(wallPosition.xz,vec2(1.314,.779));
    float gust=.51+.321*sin(inkClock*3.717)+.167*cos(inkClock*5.113+.364*seed);
    float swing=.63*sin(inkClock*7.606+seed)+.37*sin(inkClock*11.19+seed*1.739);
    float freeTip=smoothstep(.07,.996,uv.y)*uv.y;
    transformed.x+=freeTip*(.012*gust+.0096*swing);
    transformed.z+=freeTip*.0063*cos(inkClock*6.943+seed);
    transformed.y+=freeTip*(.0062*swing-.0037*gust);
    wallPosition=(block*vec4(transformed,1.)).xyz;
  }
  if(districtStyle.x==3.&&uv.x>3.98)masonUv.x=4.+(uv.x-4.)*max(uv.y,.0003);
`
const fragment=/* glsl */ `
  varying vec3 wallPosition;
  varying vec2 masonUv;
  uniform sampler2D inkPlate;
  uniform sampler2D stonePress;
  ${depthRead}
  uniform highp sampler2D townRelief;
  uniform vec2 townTexel;
  uniform highp sampler3D streetLight;
  uniform vec4 districtStyle;
  uniform mat4 sunPlate;
  uniform mat4 skyPlate;
  uniform vec3 cityRay;
  uniform vec3 wardLow;
  uniform vec3 wardScale;
  uniform vec3 inkMist;
  uniform vec2 inkLoft;
  uniform float inkAir;
  uniform float inkPitch;
  uniform float inkFocus;
  uniform float inkClock;

  float oldTownTone(vec3 c){return dot(c,vec3(.277,.62,.103));}
  ${burin}
  // Keep the same opening and taper as the valley plate. Narrow chisel
  // marks can now open up without moving the previous line sideways.
  float hatchLine(float x,float width,float rate,float slip) {
    return openCut(x,width,rate,slip,-3.);
  }
  float covered(vec3 pos) {
    vec2 u=abs(pos.xy-.5);
    return 1.-smoothstep(.481,.5,max(u.x,u.y));
  }
  // Convert depth in a fixed orthographic view back to metres to measure
  // ledges, lintels and the amount of sky visible above a point.
  // The city depth and lamp atlases have one level. Explicit sampling also
  // keeps the reflection loop independent of screen-space derivatives.
  float heightDiff(vec3 q,vec2 texel) {
    return 279.99*(q.z-shadowDepth(textureLod(townRelief,q.xy+texel,0.).r));
  }
  vec3 exposureAt(vec3 p,vec3 n) {
    vec3 q=(sunPlate*vec4(p+n*.094,1.)).xyz*.5+.5;
    vec3 r=(skyPlate*vec4(p+n*.17,1.)).xyz*.5+.5;
    float exists=covered(q);
    float inSky=covered(r);
    q.x*=.5;
    r.x=.5+r.x*.5;
    vec2 texel=townTexel;
    float bias=.039+.123*(1.-max(0.,dot(n,cityRay)));
    float beam=smoothstep(-.043,.057,heightDiff(q,vec2(0.))-bias);
    vec4 east=vec4(heightDiff(q,texel*vec2(-.7,.38)),heightDiff(q,texel*vec2(.62,.61)),
                   heightDiff(q,texel*vec2(-.3,-.84)),heightDiff(q,texel*vec2(.52,-.43)));
    vec4 shade=smoothstep(vec4(-.039),vec4(.089),east-bias);
    float exposure=1.-exists*(.42*beam+.145*dot(shade,vec4(1.)));
    float high=heightDiff(r,vec2(0.));
    float roof=smoothstep(.064,.46,high);
    vec4 nearWall=vec4(heightDiff(r,texel*vec2(4.,1.)),heightDiff(r,texel*vec2(-3.,-1.)),
                        heightDiff(r,texel*vec2(-1.,3.8)),heightDiff(r,texel*vec2(1.1,-4.6)));
    float block=dot(smoothstep(vec4(.089),vec4(1.49),nearWall),vec4(.25));
    float ambient=1.-inSky*(.48*roof+.48*block);
    float ridge=clamp(.54*block+.71*roof,0.,1.)*inSky;
    return vec3(exposure,ambient,ridge);
  }
  vec4 streetLamp(vec3 p,vec3 n) {
    vec3 uv=(p-wardLow)*wardScale;
    vec4 a=textureLod(streetLight,uv+n*.417*wardScale,0.);
    vec4 b=textureLod(streetLight,uv-n*.298*wardScale,0.);
    return max(.28*a,.996*a-.57*b);
  }
  vec3 rainGlass(vec3 p,vec3 v,vec3 n,vec3 noise) {
    vec3 offset=vec3(.041*noise.y,.0,.117*noise.z+.034*noise.x);
    vec3 ray=reflect(-v,normalize(n+offset));
    vec3 fire=vec3(0.);
    float damp=0.;
    for(int i=0;i<7;i++){
      float t=.61+float(i)*(1.13+.201*float(i));
      vec3 source=p+ray*t;
      vec3 r=(skyPlate*vec4(source,1.)).xyz*.5+.5;
      r.x=.5+.5*r.x;
      float roof=smoothstep(.01,2.61,heightDiff(r,vec2(0.)));
      vec3 glow=textureLod(streetLight,(source-wardLow)*wardScale,0.).rgb;
      fire=max(fire,glow*(1.-.516*damp));
      damp=max(damp,roof);
    }
    vec3 sky=mix(vec3(.035,.039,.031),vec3(.012,.021,.018),damp);
    float flow=p.z+.039*p.x+.0037*noise.y+.0016*noise.z;
    float ripples=hatchLine(flow,.32+.36*noise.x,.292,.118*noise.x);
    float glint=smoothstep(.09,.284,.47*noise.z+.476*noise.y);
    float flash=glint*ripples*pow(1.-max(.0,v.y),2.);
    return (sky*1.383+fire*vec3(.721,.538,.279))*(.67+.71*ripples+.377*noise.x)
           +vec3(.211,.177,.076)*flash;
  }

  void engraving(vec3 ink,vec3 incident,vec3 normalEye,inout vec3 impression) {
    vec3 p=wallPosition;
    vec3 n=normalize(inverseTransformDirection(normalEye,viewMatrix));
    vec3 sight=cameraPosition-p;
    float dist=max(.001,length(sight));
    vec3 v=sight/dist;
    float facing=max(0.,dot(n,v));
    float edge=1.-smoothstep(.06,.461,facing);
    float kind=districtStyle.x;
    float scale=districtStyle.z;
    float pressure=districtStyle.y;
    vec3 face=abs(cross(dFdx(p),dFdy(p)));
    // A diagonal facet lies exactly on a projection tie. Give the tie
    // a consistent axis, rather than switching plates on adjacent quads.
    bool table=face.y>1.025*max(face.x,face.z);
    float across=face.z>1.025*face.x?p.x:p.z;
    vec2 q=(table?vec2(p.x,-p.z):vec2(across,p.y))*scale;
    vec2 grain=p.xz+vec2(.419,-.753)*p.y;
    // Reserve a fresh patch of the plate for each elevation. On a long
    // recess, projecting the same strokes across the front and returns
    // would give the alley one broad diagonal seam.
    if(kind==0.||kind==1.||kind==10.){
      vec2 facePlane=table?p.xz:vec2(across,p.y);
      vec2 plane=mat2(.988,.151,-.151,.988)*facePlane;
      if(p.z < -200.)grain=plane;
    }
    if(kind==7.||kind==8.)grain=table?p.xz:vec2(across+.011*p.y,p.y*1.739);
    if(kind==5. && masonUv.x>3.98 && p.x>51.19 && p.x<51.48 && abs(p.z+217.68)<1.05){
      // Each of the ten planks gets its own grain. The fibres turn
      // around knots, terminating at the edges of the board.
      vec2 board=masonUv-vec2(4.5,.5);
      float phase=17.57*(p.z+217.68-.1662*board.x);
      float knot=board.y-.312*sin(phase);
      float tip=.053*sin(board.x*6.29+phase)*exp(-112.*knot*knot);
      grain=vec2(1.717*(board.x+tip)+phase,.622*board.y+2.48*sin(phase));
    }
    vec3 cloud=texture2D(inkPlate,grain*.037).arb-.5;
    vec3 nick=texture2D(inkPlate,grain*.147).arb-.5;
    vec3 fine=texture2D(inkPlate,grain*.364).bar-.5;
    // Chipped grain runs across the scored courses, without carrying
    // a second diagonal band of light across an entire elevation.
    cloud.y=.77*nick.x+.23*cloud.y;
    nick.y=.618*fine.y+.382*nick.y;
    if(kind==0.||kind==1.||kind==10.){
      float foot=smoothstep(184.,204.,-p.z);
      cloud.y=mix(cloud.y,.531*nick.x+.469*fine.y,foot);
      nick.y=mix(nick.y,.621*fine.y+.379*cloud.z,foot);
    }
    float cut=.39*cloud.y+.42*nick.x+.192*nick.y+.49*fine.x-.12*cloud.x;
    float scar=smoothstep(-.041,.198,cut);
    float stipple=smoothstep(.084,.283,nick.z*.39+cloud.x*.31+fine.x*.86);
    float lilt=.063*cloud.x+.029*nick.x+.0067*fine.y;
    float drag=.016*sin(.93*p.x+1.663*p.y+1.19*p.z+cloud.y*.53)+.037*cloud.y+.018*nick.y;
    float direct=max(0.,dot(n,cityRay));
    float west=max(0.,dot(n,normalize(vec3(-.479,.567,-.526))));
    float bounce=max(0.,n.y);
    float westRim=pow(max(0.,dot(reflect(cityRay,n),v)),5.);
    float spec=pow(max(0.,dot(reflect(-cityRay,n),v)),13.);
    float local=clamp(oldTownTone(incident/(ink+vec3(.033))),0.,1.);
    vec3 castle=exposureAt(p,n);
    float sun=castle.x*smoothstep(.021,.341,direct)*(.42+.72*direct);
    float sky=castle.y;
    float occlusion=castle.z;
    float eaves=1.-smoothstep(8.06,10.07,p.y);
    float where=smoothstep(7.,11.,p.y);
    float weather=.52+.43*cloud.x+.41*cloud.z+.17*nick.y;
    float moss=smoothstep(.576,.836,weather+.13*eaves+.084*occlusion);
    float wind=.94+.063*sin(inkClock*2.311+p.x*.713+p.z*.814)+.027*sin(inkClock*5.142+p.y);
    vec4 nearby=streetLamp(p,n)*wind;
    float hearth=nearby.a;
    float day=.546*sun+.31*sky+.141*local+.166*edge;
    float fall=smoothstep(17.,55.,dist);
    float fire=clamp(day+.565*hearth+.169*west*sky-.057*eaves,.0,1.31);
    float lit=smoothstep(.071,.83,fire);
    float axis=q.y+lilt+drag;
    float traverse=q.x+.064*q.y-.713*lilt;
    float width=.077+.747*lit+.279*cut+.183*stipple+.063*edge;
    float scaleLine=.382;
    float rim=0.,joint=0.,chips=0.;
    float burred=0.,rubbed=0.,upright=0.,wrought=0.,heartwood=0.;
    vec3 pigment=ink;
    vec3 gilt=vec3(1.,.591,.238);
    bool routed=masonUv.x>3.98;
    // The isolated belfry by the gorge stands against a crimson sky.
    // Only the left facets, the exposed quoins and the rake of each
    // pointed roof catch the light. Its east face stays almost black.
    if(p.z> -103. && p.z< -84. && p.x< -6. && p.x> -22.){
      float lateral=smoothstep(-.196,.937,dot(n,normalize(vec3(-.888,.398,.28))));
      float sweep=clamp(.63*lateral+.217*bounce+.158*edge+.143*scar,0.,1.);
      float trace=clamp(.098+.307*sweep+.216*edge+.189*stipple+.11*cut,.036,.833);
      float seam=across+.074*drag;
      float ridge=0.;
      float wall=1.;
      if(kind==0.){
        vec4 brick=texture2D(stonePress,q/vec2(7.84,7.488),-.276);
        ridge=brick.g*2.-1.;
        wall=brick.r*(.45+.533*brick.a);
        trace+=.217*ridge+.097*(brick.b-.5);
      }
      if(kind==3. && routed)seam=(masonUv.x-4.)/max(masonUv.y,.0003)+.000346*nick.x;
      if(kind==7.)trace+=.18;
      float roof=kind==2.?1.:0.;
      float lineAxis=(kind==3.)?seam:(q.y+.131*drag+.027*q.x);
      if(kind==2.)lineAxis=across+.176*p.y+.361*drag+.037*nick.x;
      float streak=hatchLine(lineAxis,trace*(1.-.129*roof),.377,.048*fine.x);
      float flank=hatchLine(kind==3.?p.y+across*.047:seam,.124+.197*scar,.376,.047*nick.z);
      float facet=clamp(.239+.84*sweep+.451*edge+.316*max(0.,ridge),.081,1.53);
      float line=smoothstep(.043,.903,streak+.129*flank+.117*scar);
      float wound=smoothstep(.187,.69,.47*scar+.288*nick.x+.436*stipple+.17*edge);
      line*=1.-.316*roof;
      line=clamp(line+.57*wound-.216*scar,.0,1.24);
      vec3 hot=vec3(.659,.049,.078)*(.869+.297*weather+.154*stipple);
      hot+=vec3(.117,.092,.037)*stipple*edge;
      float stone=smoothstep(.009,.112,oldTownTone(ink)*1.75);
      if(kind==3.)stone=max(.929,stone);
      else stone=max(.46+.316*lateral,stone);
      impression=wall*mix(vec3(.004,.0005,.0009),hot,clamp(.014+line*facet,0.,1.))*stone;
      return;
    }
    if(kind==12.){
      // The bird and its pedestal are a single carving. Use coordinates
      // in the tilted gate to cut from the crest toward the beak, then
      // down the curling wings. The two lights rake across its relief.
      vec3 block=(p-vec3(-.55,8.045,-196.81))/1.17;
      vec2 bird=vec2(.98786*block.x+.15537*block.z,
                     .98786*block.z-.15537*block.x);
      float z=bird.y,x=abs(bird.x),y=block.y;
      float bill=smoothstep(.83,2.42,z);
      float crown=smoothstep(8.71,13.43,y);
      float wings=smoothstep(2.89,6.32,x);
      float barb=.447*smoothstep(.25,.92,-n.x)+.553*smoothstep(.24,.88,n.x);
      float curled=length(vec2(x*.71,y-9.1));
      float plumage=mix(curled-.753*barb-.24*z,y+.71*x+.53*z,wings)*.253;
      float axisMark=mix(plumage,.61*x-.148*z-.134*y,bill);
      axisMark+=.034*drag+.009*nick.x;
      float goldLight=smoothstep(.12,.91,dot(n,vec3(.476,.823,.313)));
      float emberLight=smoothstep(.14,1.,dot(n,vec3(-.811,.466,.357)));
      float under=smoothstep(-.866,.411,n.y+.27*n.z);
      float spot=smoothstep(8.72,12.37,y)*(1.-smoothstep(4.7,6.52,x));
      float dark=clamp(.517*occlusion+.424*(1.-under),.0,.82);
      float polish=.54*goldLight+.396*emberLight+.733*edge;
      float catchLight=clamp(.114+.412*crown+.507*bill+.267*spot,.0,1.);
      float lightFalls=catchLight*(1.-.36*dark);
      float dryInk=smoothstep(.03,.367,oldTownTone(ink));
      float etched=hatchLine(axisMark,.133+.357*polish+.147*cut+.168*dryInk,.375,.122*fine.x);
      float scratch=hatchLine(.214*x+.221*y-.12*z-.031*drag,.111+.376*polish,.344,.13*nick.y);
      float marks=smoothstep(.09,.946,.701*etched+.239*scratch+.21*stipple+.214*scar-.027);
      vec3 lightCopper=vec3(.637,.281,.107)*goldLight;
      lightCopper+=vec3(.464,.052,.038)*emberLight;
      lightCopper+=vec3(.921,.583,.291)*edge*(.317+.917*scar);
      vec3 stone=vec3(.084,.127,.083)*(.683+.46*sky+.671*dryInk);
      vec3 patina=stone*(.49+.483*wings)+.316*ink;
      patina+=lightCopper*(.036+.942*lightFalls);
      float wiped=mix(.133,.77,under)*(.54+.718*dryInk+.374*weather);
      vec3 relief=patina*wiped*marks;
      relief+=gilt*(.276*spec+.062*stipple)*scar*marks*(.11+lightFalls);
      impression=relief;
      return;
    }
    if(kind==1.&&masonUv.x>7.95&&masonUv.x<13.09&&length(p.xz-vec2(12.115,-221.15))<8.){
      // Relics at the foot of the arch. The stroke turns with the brow
      // of a skull and then follows the rim into each hollow socket.
      bool tuft=masonUv.x>11.95;
      bool lichen=masonUv.x>9.95&&!tuft;
      float lightInk=oldTownTone(ink);
      float along=masonUv.x-(tuft?12.:(lichen?10.:8.));
      float lid=masonUv.y;
      float shell=lid+.037*along+.0271*cloud.y+.0127*fine.y+.013*nick.x;
      if(tuft)shell=along+.013*nick.x;
      if(lichen)shell=.117*p.x+p.z+.516*p.y+.004*nick.x+.005*cloud.x;
      float relief=smoothstep(.009,.103,lightInk);
      float litBone=smoothstep(-.631,.829,dot(n,vec3(-.573,.743,.334)));
      float rubbed=clamp(.111+.497*litBone+.311*bounce+.131*sun+.143*edge,.03,1.);
      float lineCut=hatchLine(shell,.162+.373*rubbed+.136*scar+.085*stipple,.331,.073*fine.y);
      float crossCut=hatchLine(p.x+.338*p.z-.517*p.y+.0023*nick.y,.127+.248*scar,.36,.087*nick.x);
      float etch=smoothstep(.161,.849,.791*lineCut+.193*crossCut+.219*stipple+.148*scar);
      vec3 amber=mix(vec3(.136,.067,.038),vec3(.481,.263,.111),rubbed);
      if(lichen){
        float moist=smoothstep(.271,.673,weather+.161*cloud.x+.177*nick.y);
        amber=mix(vec3(.496,.291,.099),vec3(.09,.289,.098),moist*.88);
      }else if(tuft){
        amber=mix(vec3(.119,.059,.022),vec3(.613,.341,.148),clamp(.573*lid+.36*rubbed+.07*scar,0.,1.));
      }else{
        float cheek=1.-smoothstep(.21,.863,lid+.081*cloud.x);
        amber=mix(amber,vec3(.054,.214,.083),cheek*.621);
      }
      vec3 stain=mix(amber,ink,.413);
      stain*=.794+.249*scar+.179*weather;
      stain+=vec3(.216,.147,.077)*edge*scar;
      stain+=nearby.rgb*.273;
      float shade=tuft ? .817 : (lichen ? .553 : .786);
      float pressureCut=.011+etch*(.218+.782*etch);
      impression=stain*pressureCut*(.011+.989*relief)*(.267+.739*rubbed)*shade;
      return;
    }
    if(kind==1. && masonUv.x>13.95 && masonUv.x<19.09){
      // A low broken slab at the left, then a deep lancet recess and
      // the far chapel. Only their projecting ledges catch the green.
      float slab=1.-step(15.95,masonUv.x);
      float tower=step(17.95,masonUv.x);
      float rake=max(0.,dot(n,normalize(vec3(.784,.482,.112))));
      float ridge=smoothstep(.16,.574,rake+.42*bounce+.474*edge+.134*stipple);
      float weight=smoothstep(.017,.157,oldTownTone(ink));
      float axisMark=mix(p.y+.011*cloud.y+.008*nick.x,across-.046*p.y,.638*tower+.139);
      if(table)axisMark=p.z+.158*p.x+.007*nick.x+.018*cloud.y;
      float pin=hatchLine(axisMark,.227+.296*ridge+.211*scar,.356,.093*fine.y+.086*cloud.x);
      float scratch=hatchLine(p.y-.144*across+.117*drag,.132+.134*stipple,.322,.071*nick.x);
      float trace=smoothstep(.067,.91,.782*pin+.341*scratch+.171*stipple+.147*scar);
      vec3 fern=mix(vec3(.044,.107,.045),vec3(.101,.243,.095),slab+.367*tower);
      fern+=vec3(.156,.095,.042)*stipple*(.41+.64*weather);
      float litFace=.289+.44*ridge+.287*sky+.207*spec;
      float matte=.657+.084*tower+.324*slab;
      float lith=.018+.177*edge+.848*trace;
      impression=fern*lith*weight*litFace*matte+ink*(.031+.054*tower)*trace;
      return;
    }
    if(kind==1. && masonUv.x>19.95 && masonUv.x<25.09){
      // A translucent edge around the flame, with a darker lee side. The
      // direction around a raised drip differs from that on its shaft.
      float rise=clamp(masonUv.y,0.,1.);
      float drip=step(21.85,masonUv.x)*(1.-step(23.6,masonUv.x));
      float cold=step(23.9,masonUv.x);
      float turn=masonUv.x-20.-2.*drip-4.*cold;
      float a=6.283185*turn;
      vec3 radial=vec3(cos(a),0.,-sin(a))*sign(-p.x);
      float slope=dot(vec3(-sin(a),0.,-cos(a)),n);
      float stem=(1.-smoothstep(.19,.77,abs(n.y)))*(1.-drip);
      vec3 waxNormal=normalize(mix(n,radial,.673*stem));
      float crest=smoothstep(.151,.906,abs(slope));
      float waxKey=dot(waxNormal,vec3(.312,.211,-.926));
      float side=smoothstep(-.562,.823,waxKey);
      float wick=smoothstep(.821,.994,rise+.023*sin(7.*a)+.033*nick.x)*(1.-.871*cold);
      float curled=smoothstep(.121,.619,n.y);
      float amber=.127+.198*side+.487*rise*rise+.391*curled+.071*edge;
      float sag=sin(2.*a+11.3*rise+2.5*cloud.y)+.643*sin(4.*a-9.7*rise);
      float groove=turn+.0087*sag+.00286*fine.x+.0047*nick.z;
      float bruise=smoothstep(-.46,.415,sin(7.*a+1.466*sag)+nick.y*2.1);
      float stripe=hatchLine(groove,.142+.267*amber+.123*scar+.093*bruise,.282,.113*fine.y);
      float bead=hatchLine(rise+.043*sag+.009*nick.x,.141+.187*curled+.132*stipple,.286,.071*nick.x);
      float tint=.246+.255*side+.331*bruise+.18*scar;
      float dent=smoothstep(.017,.939,stripe*.803+bead*(.149+.31*curled)+.224*scar+.161*stipple);
      float sheen=smoothstep(.465,.988,dot(waxNormal,normalize(v+vec3(.276,.311,-.903))));
      vec3 wax=ink*vec3(1.029,.857,.687)*amber*(.142+.827*dent)*(.342+.722*tint);
      wax*=1.+drip*(.484+.492*side-.881*crest);
      wax+=vec3(.613,.321,.07)*sheen*(.122+.237*stripe+.451*drip)*(.647+.544*scar);
      wax+=vec3(.917,.536,.098)*wick*(.211+.573*stripe+.211*bead+.27*curled);
      wax+=nearby.rgb*(.032+.097*edge)*(.206+.513*dent);
      impression=wax;
      return;
    }
    if(kind==13.){
      // On the crouching figure the long strokes curl around the cheek
      // and shoulders. Shorter crossing cuts pick up light on the
      // upper planes, breaking away beneath the muzzle and hands.
      vec3 stone=p-vec3(9.15,8.12,-220.22);
      float faceBand=smoothstep(1.57,2.34,stone.y);
      float crown=smoothstep(2.19,2.64,stone.y);
      float snout=smoothstep(.164,.589,stone.x);
      float knee=1.-smoothstep(.491,1.356,stone.y);
      vec3 cheek=stone-vec3(.18,2.133,.117);
      vec3 shoulder=stone-vec3(-.091,1.552,.274);
      float skull=length(cheek*vec3(.74,1.,.73));
      float sweep=length(shoulder*vec3(.77,.974,.44));
      // Keep each family of marks intact as one reaches the next
      // on the shoulder and neck. Blending their coordinates instead
      // would pinch the engraved curves into a point on the collar.
      vec2 uv=vec2(stone.x+.291*stone.z,stone.y-.713*stone.z);
      vec4 sand=texture2D(inkPlate,uv*.689)-.5;
      vec4 grit=texture2D(inkPlate,uv*1.96)-.5;
      float horn=masonUv.x-4.;
      float burr=.0067*sand.x+.0031*sand.w+.00128*grit.w+.0039*knee*grit.x;
      float wave=.031*sin(stone.x*13.761+5.72*stone.y+.224*nick.x);
      float sweepCut=sweep-.241*stone.y+.111*stone.z+.31*wave+burr;
      float cheekCut=skull+.173*stone.x+.46*wave+burr*.76;
      if(routed)cheekCut=horn+.371*burr;
      float rag=smoothstep(-.139,.27,.631*sand.y+.43*grit.w+.76*grit.z+.326*nick.z);
      float acrossMark=.716*stone.x+.389*stone.y-.524*stone.z+.049*drag;
      vec3 rake=normalize(vec3(-.396,.821,.337));
      vec3 ember=normalize(vec3(.794,.569,.119));
      float red=smoothstep(-.241,.936,dot(n,rake));
      float ruby=smoothstep(-.27,.924,dot(n,ember));
      float crest=smoothstep(.367,.996,dot(n,rake)+.124*cut);
      float upper=smoothstep(-.309,.318,n.y);
      float glancing=edge*(.212+.788*upper);
      float light=clamp(.046+.714*red+.299*ruby+.149*glancing,0.,1.);
      light*=1.-.485*knee;
      float foil=glancing*(.217+.773*scar)+.63*crest+.287*ruby*crown;
      float bright=clamp(foil*light+.849*stipple*light+.216*spec,0.,1.);
      float hair=.113+.358*light+.121*scar+.188*rag+.183*glancing;
      float feather=.161*nick.y+.086*grit.z;
      float ridge=hatchLine(sweepCut,hair,.372,feather);
      float tuft=hatchLine(cheekCut,hair,.36,feather);
      float flute=mix(ridge,tuft,faceBand);
      float spur=hatchLine(acrossMark+.266*wave+burr,.087+.293*light+.169*scar,.364,.191*sand.w);
      float dry=smoothstep(.132,.923,.667*flute+.287*spur+.261*stipple+.186*rag+.163*scar+.146*grit.z);
      float dab=smoothstep(.171,.479,.435*sand.x+.671*grit.w+.653*grit.z+.138*stipple);
      float tone=oldTownTone(ink);
      float cavity=smoothstep(.007,.101,tone);
      float lift=.69+.61*smoothstep(.062,.264,tone);
      vec3 redStone=ink*vec3(1.037,.987,1.149)+vec3(.117,.017,.015)*cavity;
      redStone*=.367+1.215*light;
      vec3 spark=vec3(.326,.227,.126)*bright*(.338+.611*cavity);
      vec3 scratch=redStone+spark+vec3(.203,.019,.013)*ruby*snout;
      scratch+=nearby.rgb*(.153+.143*light);
      float twilight=.006+.476*light+.504*light*light;
      float seat=.347+.653*upper;
      float pressed=mix(.004,1.,dry*dry)*.617+.383*dry;
      vec3 rubbed=scratch*lift*(pressed+.123*bright)*twilight*seat;
      float grainLight=(.189+.567*red+.371*ruby+.376*glancing)*light;
      float dabs=(.348+.435*rag+.437*scar)*dab;
      rubbed+=vec3(.383,.377,.137)*dabs*grainLight*(.284+.717*seat+.279*knee);
      rubbed+=ink*(.012+.093*stipple+.168*rag)*light*seat;
      rubbed+=vec3(.331,.131,.11)*glancing*spur*(.233+.722*scar);
      if(routed){
        // A thin reflected band picks out the second horn against the
        // unlit doorway. Its broken glints curl around the old ridges.
        float backHorn=1.-.92*smoothstep(.676,.828,dot(stone.xz,vec2(.436,.9)));
        float band=smoothstep(10.719,10.867,p.y)*backHorn;
        float fold=1.-smoothstep(.092,.331,abs(fract(masonUv.y+.039*grit.w+.002)-.5));
        float side=1.-.313*smoothstep(.31,.944,abs(n.y));
        float crests=smoothstep(.025,.84,.792*rag+.39*fold+.38*fine.x+.158*nick.x);
        float polish=.563+.311*rag+.573*crests+.404*fold+.181*glancing;
        float bronze=polish*band*side*(1.-smoothstep(.326,.746,light));
        rubbed=max(rubbed,vec3(.116,.027,.011)*bronze);
      }
      impression=rubbed*(.017+.983*cavity);
      return;
    }
    if(kind==0.||kind==10.){
      bool paved=kind==10.;
      vec2 span=paved?vec2(.34,.18):vec2(.49,.312);
      if(paved){
        // The courses run across the way. They turn a quarter turn at
        // the cross street, beyond the bronze ring in the square.
        if(abs(p.x)>4.119&&p.z< -214.803&&p.z> -219.088)q=vec2(-q.y,q.x);
        float drift=texture2D(inkPlate,vec2(q.x*.0087,q.y*.0063)).a-.5;
        // Sett courses bow out around the lowered drainage channels.
        vec2 sag=texture2D(inkPlate,q*.0029).ar-.5;
        q+=vec2(.28,.13)*sag+.057*vec2(sin(q.y*.781),sin(q.x*.709));
        q+=vec2(.041*cloud.x+.143*drift,.017*nick.x+.016*cloud.x+.047*drift);
        span*=vec2(1.084,1.173);
      }
      vec2 w=q/(vec2(16.,24.)*span);
      vec2 slip=vec2(.018*cloud.x+.008*nick.y,.033*cloud.y+.009*nick.x);
      vec4 brick=texture2D(stonePress,w+slip/vec2(16.,24.),.048);
      float seed=brick.b;
      float pool=max(fwidth(q.x)/span.x,fwidth(q.y)/span.y);
      float chiselled=smoothstep(.024,.135,pool);
      float channel=1.-brick.r;
      joint=mix(channel,smoothstep(.019,.663,channel+.043*nick.z),chiselled);
      rim=brick.g*2.-1.;
      chips=1.-brick.a;
      // A few quoins show the return of the tool. Cross the strokes
      // instead of interpolating their phases through a mortar joint.
      upright=paved?0.:.793*smoothstep(.827,.994,seed);
      pigment*=.869+.243*seed;
      burred=.251*cloud.x+.462*nick.x+.317*fine.y-.309*fine.x+.173*cloud.z;
      float curl=.0093*sin(q.x*3.64+3.67*seed-1.78*q.y)+.007*cloud.x+.0012*nick.y;
      axis=q.y+curl+.0069*q.x;
      traverse=q.x*.98-q.y*.084+.23*lilt;
      width+=.251*rim-.221*chips+.059*(seed-.5)+.039-.093*lit+.41*burred;
      scaleLine=.339;
      if(paved){
        // Stone crowns stay dry under passing feet. Cooler, damper
        // courses keep their moss and a thin copper lip beside each joint.
        float drift=texture2D(inkPlate,p.xz*.0068).a-.5;
        float boots=.71*drift+.171*cloud.x+.38*(seed-.5)+.136*nick.x;
        rubbed=smoothstep(-.181,.204,boots+.029-.109*chips-.173*joint);
        pigment*=mix(vec3(.59,.806,.741),vec3(1.036,.823,.647),rubbed);
        axis=q.y+.022*q.x+.012*nick.x+.024*cloud.x+.003*nick.y;
        traverse=q.x+.057*q.y-.216*drag;
        width+=.153*(seed-.5)-.121+.143*rubbed-.057*moss;
        scaleLine=.311;
      }
      pigment=mix(pigment,pigment*vec3(.482,.953,.563),.647*moss);
    }else if(kind==1.){
      // Cut arches use radial thickness and length along the voussoirs.
      burred=.437*cloud.x+.391*nick.x+.438*fine.y+.142*fine.x-.181*nick.y;
      if(routed){
        axis=(masonUv.x-4.)+.009*lilt+.012*drag;
        traverse=masonUv.y+.028*nick.x;
        width+=.051+.168*edge;
      }else{
        float pitch=table?.019:-.037;
        axis=q.y+pitch*q.x+.227*lilt+.171*drag+.012*cloud.y;
        traverse=q.x-.213*q.y+.239*drag;
      }
      width+=.439*burred-.048*lit+.061*edge;
      pigment*=vec3(.953,1.029,.992);
      pigment=mix(pigment,pigment*vec3(.356,.936,.629),moss*.67);
      scaleLine=.333;
      pressure*=.996;
    }else if(kind==2.){
      vec2 tile=vec2(across,p.y)*scale;
      if(abs(n.y)>.963)tile=vec2(p.x,-p.z)*scale;
      vec4 slate=texture2D(stonePress,tile/vec2(5.23,4.42)+.0012*cloud.xy);
      joint=(1.-slate.r)*.863;
      rim=(slate.g*2.-1.)*.713;
      axis=tile.x+.035*tile.y+.43*drag;
      traverse=tile.y+.094*tile.x-.33*lilt;
      pigment=mix(ink,vec3(.049,.061,.054),.287)*(.59+slate.b*.856);
      width+=.317*rim+.31*spec-.027;
      scaleLine=.326;
    }else if(kind==3.){
      // Seam position is divided by the interpolated roof radius. This
      // keeps the long cuts running to the finial on tapered gables.
      float angular=routed?(masonUv.x-4.)/max(masonUv.y,.0003):across*.19;
      float facingSun=smoothstep(.19,.97,sun);
      float seam=angular+.00026*nick.x+.00031*cloud.x;
      float flash=pow(max(.0,stipple),2.);
      float foil=.046+.463*facingSun+.097*edge+.082*scar;
      float seams=hatchLine(seam,foil,.377,.023*nick.y+.027*fine.x);
      float shine=.047+.843*smoothstep(.032,.898,seams);
      vec3 lead=mix(vec3(.031,.056,.038),vec3(.428,.116,.081),.149+.809*facingSun);
      float chapel=1.-smoothstep(1.22,2.37,length(p.xz-vec2(11.903,-227.834)));
      lead=mix(lead,vec3(.067,.124,.069)*(.327+.569*sky+.371*facingSun),.952*chapel);
      float candle=.39+.611*sky+.281*sun;
      // Lapped copper sheets with a dark rain edge and a narrow curl
      // catching light just under it. Courses cross the standing seams.
      // Filter at the actual footprint, so a roof on the horizon reads
      // as a wash instead of a vibrating stack of parallel lines.
      float height=p.y*2.14+.165*cloud.y+.051*nick.x;
      float cover=max(.001,length(vec2(dFdx(height),dFdy(height)))*inkPitch);
      float readEdge=1.-smoothstep(.273,.793,cover);
      float lift=fract(height);
      float valance=1.-smoothstep(.025,.098+cover*.424,abs(lift-.396));
      float curl=1.-smoothstep(.024,.074+cover*.389,abs(lift-.234));
      float channel=angular*38.+.071*cloud.y+.018*nick.z;
      float fold=max(.001,length(vec2(dFdx(channel),dFdy(channel)))*inkPitch);
      float show=1.-smoothstep(.212,.91,fold);
      float leadwork=abs(fract(channel+.5)-.5);
      float crest=1.-smoothstep(.016,.051+.424*fold,leadwork);
      float dark=1.-smoothstep(.053,.155+.35*fold,leadwork);
      float age=clamp(.38+cloud.x*.298+nick.x*.334+.19*cos(channel*.993)
                        +.236*sin(.841*channel+.677*p.y)+.142*cloud.z,0.,1.);
      float old=smoothstep(.59,.938,age);
      vec3 oxide=mix(vec3(.089,.038,.026),vec3(.06,.093,.073),old);
      float exposed=(.31+.623*facingSun+.19*sky);
      float tender=.27+.68*smoothstep(.072,.962,shine);
      vec3 sheet=lead*shine*candle*(.633+.551*weather+.191*flash);
      sheet*=1.04-.321*age-.51*valance*readEdge-.388*dark*show;
      sheet+=oxide*(.071+.376*old)*exposed;
      sheet+=vec3(.276,.137,.057)*tender*exposed*(readEdge*curl*.486+show*crest*.926);
      impression=ink*.119+sheet+vec3(.13,.093,.054)*flash*spec;
      return;
    }else if(kind==4.){
      width+=.037+.119*weather;
      axis=q.y-.128*q.x+.43*drag;
      width-=.137*occlusion+.107*moss;
      pressure*=.784;
      pigment*=vec3(.937,.909,.891);
      pigment*=.807+.29*where+.12*cloud.x;
    }else if(kind==5.){
      // The beams and door panels carry U across the board. Wood
      // fibres narrow and lengthen as they bend round a dark knot.
      float fibre=routed?masonUv.x-4.:q.x+.039*q.y;
      float run=routed?masonUv.y:q.y;
      vec2 veins=texture2D(inkPlate,vec2(.141*fibre+.018*cloud.x,.0263*run)).ab-.5;
      float swirl=.54*cloud.x+.32*nick.x+.476*veins.x;
      float knot=smoothstep(.069,.303,swirl);
      float pitch=sin(6.513*run+1.899*veins.x+1.33*cloud.x);
      axis=fibre+.029*pitch+.009*nick.x+.092*swirl*knot+.027*veins.x;
      traverse=run+.247*drag+.296*swirl;
      burred=.41*veins.x+.318*nick.y+.214*cloud.z+.641*fine.y;
      heartwood=smoothstep(.004,.084,oldTownTone(ink))*(.881-.269*knot+.29*veins.y);
      width+=.061+.373*burred-.134*knot+.036*hearth;
      pigment*=vec3(1.166,.951,.847)*(.887+.246*heartwood);
      scaleLine=.312;
    }else if(kind==6.){
      float glimmer=.654*scar+.286*stipple+.216*sky;
      float oil=smoothstep(.029,.263,ink.r);
      float western=1.-smoothstep(1.89,4.31,length(p-vec3(-24.14,6.62,-182.74)));
      impression=(ink*(.043+.71*oil*wind)*(.597+.676*glimmer)+gilt*.143*edge*scar)*(1.-.589*western);
      return;
    }else if(kind==7.||kind==8.){
      bool brass=kind==7.;
      // The hammer leaves pale ridges in the blue-black metal. On the
      // raised scrollwork the surviving gilding catches fire instead.
      float scuff=.379*nick.y+.491*cloud.x+.63*fine.y+.31*fine.x;
      float turned=smoothstep(.23,.841,.41*edge+.64*westRim+.73*spec+.36*bounce+.517*scuff);
      wrought=clamp(.141*edge+.271*scar+.179*stipple+.503*turned+.154*west+.263*spec,0.,1.);
      pigment=brass?mix(ink,gilt,.358):mix(ink,vec3(.081,.123,.12),.37+.32*wrought);
      axis=routed?masonUv.x-4.+.007*nick.x:q.y+.043*q.x+.154*lilt-.151*drag;
      traverse=q.x-.19*q.y+.381*drag;
      width+=.124+.193*wrought+.331*spec+.31*scuff;
      rim=.101+.253*edge+.342*westRim+.23*turned;
      scaleLine=.308;
    }else if(kind==9.){
      if(routed&&masonUv.x<5.08){
        float wick=smoothstep(.0,.235,masonUv.y);
        float tip=smoothstep(.394,.994,masonUv.y);
        float gold=smoothstep(.537,.791,ink.g);
        vec3 heart=mix(vec3(1.,.437,.071),vec3(1.,.879,.454),gold);
        vec3 firelight=mix(heart,vec3(.958,.084,.027),tip*(1.-.561*gold));
        impression=firelight*(.39+.631*wick)*(.783+.241*wind+.131*stipple);
        return;
      }
      impression=ink*(.933+.317*wind+.493*stipple)+gilt*.41*wind;
      return;
    }else if(kind==11.){
      impression=rainGlass(p,v,n,nick);
      return;
    }
    // Deep chambers collect a cool green reflected light. Narrow bands
    // of copper survive along the coping where the red sky catches it.
    float metal=(kind==7.||kind==8.) ? 1. : 0.;
    float fleck=.38*scar+.47*stipple+.19*cloud.y;
    float crest=smoothstep(.27,.88,fire+.22*rim+.327*edge+.189*westRim);
    vec3 lichen=vec3(.396,.94,.721);
    vec3 ochre=vec3(1.46,.937,.757);
    // Green reflected light rises from the damp street. Only the dry
    // upper masonry remains the colour of iron oxide.
    float masonry=(kind==0.||kind==1.||kind==10.)?1.:0.;
    float damp=(1.-smoothstep(10.,23.,p.y))*(.657+.501*moss+.167*eaves);
    float street=smoothstep(177.,213.,-p.z)*(1.-smoothstep(252.,268.,-p.z));
    float ward=1.-street;
    float tor=smoothstep(3.7,8.,p.x)*(1.-smoothstep(17.,24.,p.x))*(1.-smoothstep(143.,158.,-p.z));
    float path=smoothstep(151.,161.,-p.z)*(1.-smoothstep(196.,200.,-p.z));
    float eastWalk=(1.-smoothstep(7.,9.5,abs(p.x)))*(1.-smoothstep(8.71,12.6,p.y));
    float westWalk=(1.-smoothstep(3.7,5.4,abs(p.x+23.8)))*(1.-smoothstep(4.21,6.76,p.y));
    float stairs=path*(eastWalk+westWalk);
    float gate=(1.-smoothstep(5.68,8.11,abs(p.x)))*(1.-smoothstep(1.73,4.627,abs(p.z+201.8)));
    float stain=clamp(damp*masonry*street*(1.-.776*hearth)*(1.-.616*rubbed),0.,1.);
    vec3 sage=vec3(.414,.784,.487)*oldTownTone(ink);
    pigment=mix(pigment,sage*(.823+.488*weather+.149*cloud.y),stain);
    ochre=mix(ochre,vec3(.833,1.139,.916),stain);
    // Scattered light catches only the scratches on a face which is
    // sheltered from the key. A cavity remains nearly solid ink.
    float ash=clamp(.41*scar+.36*stipple+.24*sky+.126*edge+.26*rim,.0,1.);
    float reverseKey=(.49+.51*west)*(.44+.772*local+.39*sky);
    float seam=clamp(.34+.512*rim+.183*scar,.0,1.);
    vec3 materialLight=pigment*(.032+.097*sky+.063*local);
    materialLight+=pigment*lichen*(.081+.194*west+.084*where)*sky;
    materialLight+=pigment*ochre*(.106+1.03*sun)*(.61+.39*castle.x);
    materialLight+=vec3(.053,.019,.009)*max(.0,-n.z)*sky*(.58+.57*scar);
    materialLight+=pigment*nearby.rgb*(1.592+.744*crest);
    materialLight+=nearby.rgb*(.044+.141*edge+.116*stipple);
    vec3 wash=materialLight*(.827+.267*weather+.161*rim+.211*scar);
    vec3 gold=mix(vec3(.223,.412,.279),gilt,smoothstep(.09,.72,day+.48*hearth));
    if(kind==8.)gold=mix(vec3(.194,.261,.243),vec3(.723,.831,.789),clamp(.317*wrought+.936*day,0.,1.));
    float burnish=spec*(.147+.493*metal)+edge*(.132+.286*metal);
    wash+=gold*burnish*(.31+.821*seam)*(1.-.634*occlusion);
    wash+=gold*max(.0,rim)*(.148+.273*day+.137*scar);
    wash+=gilt * (.026+.074*west+.069*day)*stipple*lit;
    float white=oldTownTone(wash);
    wash*=mix(1.,mix(1.463,.826,smoothstep(.04,.478,white)),ward*masonry);
    wash*=mix(vec3(1.),vec3(.668,.797,1.021),tor*masonry);
    wash*=1.-.677*stairs*masonry;
    wash*=1.-.574*chips;
    wash*=1.-.383*occlusion*(1.-.46*hearth);
    if(kind==8.)wash*=.821;
    if(kind==10.)wash*=.541+.169*rubbed;
    width+=ward*masonry*(.086+.083*sun);
    width=mix(width,min(width,.816+.267*cut),ward*masonry*smoothstep(.54,.938,sun));
    width-=.033*tor+.154*stairs*masonry;
    width-=smoothstep(.33,.871,bounce)*.058;
    float distantStone=masonry*smoothstep(9.,57.,dist*inkFocus);
    float burr=burred*(1.-.49*distantStone);
    float primary=hatchLine(axis,width+.049*scar,scaleLine,.112*nick.y+.044*fine.y+.287*burr);
    float shorter=.043+.583*fire+.413*cut+.216*burred;
    float crossWidth=mix(shorter,width,upright);
    float closer=hatchLine(traverse+.16*drag,crossWidth,.324,.125*nick.x-.191*burr);
    primary=mix(primary,clamp(width+.049*scar,0.,1.),.32*distantStone);
    closer=mix(closer,clamp(crossWidth,0.,1.),.58*distantStone);
    primary=mix(primary,closer,upright);
    float tooth=texture2D(inkPlate,q*.071).b-.5;
    float exposed=.673*primary+.218*closer+.279*fleck+.123*lit+.138*tooth-.089+.113*burred;
    float stroke=smoothstep(.037,.98,exposed);
    float corner=.736+.288*sky+.13*fall;
    stroke=mix(1.,stroke,clamp(pressure,.0,1.));
    stroke*=1.-.973*joint;
    float pit=smoothstep(.61,.92,occlusion)*(1.-smoothstep(.09,.58,day+hearth));
    float wiped=.114+.553*sun+.422*sky+.251*local;
    float pass=mix(.133,1.,smoothstep(.026,.839,wiped+hearth));
    vec3 colour=wash*(.005+stroke*(.417+.631*stroke))*pass*corner;
    colour*=1.-.86*pit;
    colour+=max(.0,rim)*(.035+.089*sky)*gold*scar*(1.-joint);
    float baseLight=smoothstep(.021,.174,oldTownTone(ink));
    if(kind==5.||metal>.5) {
      // A little skylight reaches the worn outlines even under a hood.
      // Respect dark pigment on recessed fittings and the door infill.
      float key=clamp(.143+.318*sky+.264*west+.487*hearth+.201*edge,.07,1.);
      float proof=smoothstep(.073,.938,.831*primary+.13*closer+.244*scar+.247*stipple+.139*tooth);
      if(kind==5.) {
        vec3 cutWood=mix(vec3(.076,.039,.016),vec3(.31,.123,.047),clamp(heartwood,0.,1.));
        vec3 mark=cutWood*heartwood*key*(.046+.614*proof+.228*stipple+.182*edge);
        colour=max(colour,mark)+vec3(.067,.034,.016)*primary*key*heartwood;
      }else{
        float weight=smoothstep(.0011,.034,oldTownTone(ink));
        vec3 cool=mix(vec3(.038,.064,.066),vec3(.353,.441,.423),wrought);
        vec3 warm=mix(vec3(.137,.046,.013),vec3(.917,.524,.169),wrought);
        vec3 rake=kind==8.?cool:warm;
        float finish=.037+.404*proof+.221*edge+.17*scar+.196*wrought;
        colour=max(colour,rake*finish*key*(.173+.913*weight));
        colour+=nearby.rgb*(.02+.117*edge+.121*spec)*proof;
      }
    }
    float etch=(.189*closer+.777*primary+.237*scar+.393*stipple);
    float line=smoothstep(.16,.884,ash*.381+.751*etch);
    vec3 whisper=mix(vec3(.165,.093,.071),vec3(.143,.211,.113),stain);
    whisper*=.747+.549*baseLight;
    whisper*=line*(.353+.75*reverseKey)*(1.-joint)*(.824+.283*edge);
    colour=max(colour,whisper*masonry*baseLight);
    // Late reflected light along the step noses leads into the vault.
    float tread=stain*smoothstep(.24,.883,bounce)*baseLight;
    if(kind==10.)tread*=.327;
    float riser=(.048+.747*primary+.202*stipple+.189*closer)*(.657+.482*weather+.48*burred);
    vec3 marks=vec3(.083,.221,.096)*riser*tread*(1.-joint);
    colour=max(colour,marks);
    colour+=.056*gilt*stipple*sky*stain*baseLight;
    colour+=gilt*.021*stipple*ash*baseLight*sun;
    float shade=(1.-smoothstep(.09,.68,sun))*ward*masonry;
    float point=smoothstep(.066,.331,stipple*.64+tooth*.76+.237*nick.y-.103);
    float flake=shade*point*baseLight*(1.-joint);
    colour+=vec3(.172,.104,.076)*flake*(.142+.743*scar+.516*rim);
    // A hairline of peach survives on the far jamb of each cut. Let
    // the tiny irregular edge chips catch it across the shadow as well.
    float side=smoothstep(.013,.083,oldTownTone(ink));
    float flint=smoothstep(-.047,.168,tooth+.181*nick.x+.15*nick.y);
    float pinhole=smoothstep(.139,.636,flint*.51+primary*.339+.237*scar+.194*rim);
    float chipsLit=smoothstep(.42,.941,flint*.271+.427*primary+.217*stipple+.119*scar+.141*rim);
    float chisels=(.069+.104*primary+.226*flint+.267*rim+.691*chipsLit)*pinhole;
    colour+=vec3(.139,.069,.037)*shade*side*chisels*(1.-joint);
    colour+=vec3(.028,.104,.034)*stain*baseLight*side*flint*stroke*(.31+.547*scar);
    float belowGate=1.-smoothstep(13.,21.,p.y);
    colour*=1.-.826*gate*(.58+.42*belowGate);
    vec3 ironGreen=vec3(.097,.084,.059)*(.33+.376*primary+.647*scar+.284*stipple);
    vec3 stepLight=mix(vec3(.142,.201,.103),vec3(.237,.179,.078),.158+.387*scar)*riser*baseLight;
    vec3 paving=mix(ironGreen*(.19+.71*primary),stepLight,smoothstep(.41,.953,n.y));
    colour=mix(colour,paving*(1.-.878*joint),masonry*stairs*.714);
    float grating=street*smoothstep(.06,.83,n.z*.649+.51*abs(n.x))*(1.-.48*hearth);
    float redStroke=grating*(.24+.76*ash)*(.948*primary+.143*stipple+.331*edge);
    redStroke*=baseLight*max(.0,.99-joint)*(.47+.42*sky+.674*west);
    colour+=vec3(.118,.021,.016)*redStroke;
    if(kind==10.){
      float bed=(.628+.279*sky+.21*sun)*(.703+.394*rubbed+.085*moss);
      vec3 peat=mix(vec3(.677,1.043,.887),vec3(1.317,.891,.733),rubbed);
      colour*=bed*peat;
      colour+=vec3(.221,.107,.038)*max(0.,rim)*(.11+.89*stipple)*scar;
    }
    float parapet=westWalk*(1.-smoothstep(147.,153.,-p.z))*smoothstep(140.,146.,-p.z);
    float footing=westWalk*smoothstep(147.,156.,-p.z)*(1.-smoothstep(162.,173.,-p.z));
    colour*=1.-masonry*(.523*footing+.196*parapet)*(.68+.32*bounce);
    // The vaulted stair holds a cool green wash. The tip of the
    // graver follows the jambs, turns with the ring and then travels
    // in long straight cuts across each course. The bevels shine
    // through in places. Leave the recess above the treads in ink.
    vec3 vault=p-vec3(12.115,8.,-221.15);
    if(masonry>.5&&dot(vault.xz,vault.xz)<49.&&vault.y<10.){
      float falloff=1.-smoothstep(4.78,6.94,length(vault.xz));
      falloff*=1.-smoothstep(6.55,9.96,vault.y);
      float behind=1.-smoothstep(-1.23,-.12,vault.z);
      float onStep=(1.-smoothstep(1.883,2.183,abs(vault.x)))
                  *(1.-smoothstep(1.24,1.57,vault.z))*(1.-smoothstep(2.,2.21,vault.y));
      float up=smoothstep(.314,.773,n.y);
      float head=clamp(.178+.37*sky+.328*sun+.207*edge+.117*westRim,0.,1.);
      float arch=(routed && kind==1.) ? 1. : 0.;
      float lower=1.-smoothstep(.19,.87,vault.y);
      float broken=1.-smoothstep(-2.918,-2.341,vault.x);
      vec2 arc=vec2(vault.x,max(.0,vault.y-4.042));
      float radius=length(arc);
      float inward=1.-smoothstep(.31,.669,abs(n.z));
      float archStroke=mix(radius,p.z+.007*radius,step(.506,inward));
      float curve=mix(table?p.z+.026*p.x:p.y,archStroke,arch);
      float slip=.0018*sin(.718*p.y+12.61*across)+.00314*nick.x+.00113*fine.y;
      float bend=curve+slip*(.47+abs(n.z))+.00471*cloud.x;
      float brim=max(.0,rim);
      float peel=smoothstep(-.741,.653,.92*cloud.x+.617*nick.x+.239*fine.y);
      float strength=clamp(.173+.265*head+.087*baseLight+.134*brim+.131*cloud.x+
                           .1*peel-.053*broken+.039*arch+.073*onStep,.175,.674);
      float clean=hatchLine(bend,strength,.326,.021*fine.y+.027*nick.x);
      // Hairlines break at tiny crosscuts and pause at the chipped
      // ends of the blocks. Keep enough of the long cut to read its curve.
      float cutEnds=smoothstep(.11,.463,.43*nick.y+.352*cloud.x+.641*fine.x);
      float incision=smoothstep(.126,.826,clean);
      incision*=.83+.235*closer-.367*cutEnds;
      incision+=.176*stipple*closer;
      float rockGate=smoothstep(.009,.097,oldTownTone(ink));
      // Eroded joints darken the broken wall at the left. Keep the
      // deepest planes in ink, even where the lantern reaches them.
      float under=arch*(1.-smoothstep(1.966,2.087,radius));
      float halfLight=(1.-.967*behind)*(1.-.917*under);
      float pocket=.274+.356*head+.269*baseLight+.132*scar+.123*weather;
      vec3 bottle=mix(vec3(.059,.147,.076),vec3(.223,.287,.135),.604*weather+.307*hearth);
      bottle+=vec3(.001,.087,.047)*(.41+.751*edge);
      bottle*=mix(vec3(1.),vec3(.963,.843,.755),lower);
      float flakeLight=smoothstep(.11,.669,stipple*.617+.33*brim+.749*edge+.237*scar);
      vec3 block=bottle*pocket*(.011+.989*incision);
      block+=vec3(.171,.249,.161)*(brim+.318*edge+.201*stipple)*(.074+incision);
      block+=vec3(.057,.152,.083)*closer*(.074+.466*brim+.174*arch);
      block*=.45+.389*peel+.131*weather;
      block+=vec3(.211,.143,.067)*flakeLight*incision*(.181+.894*scar);
      block*=halfLight*(.247+.35*baseLight+.298*head+.178*arch);
      block*=1.-broken*(.547+.143*lower);
      block*=mix(vec3(1.),vec3(.63,.963,.749),broken);
      block*=1.-.487*lower*(1.-onStep);
      block*=1.-.49*inward*arch;
      // The worn nosing of each tread catches a single irregular line.
      // The stonework is laid at 1.934 m rise over 3.715 m of run.
      float course=max(0.,floor(vault.y*(11./1.934)+.348)-1.);
      vec2 scrape=texture2D(inkPlate,p.xz*.0533+vec2(.264,.311)).ab-.5;
      float signet=texture2D(inkPlate,p.xz*.21+vec2(.389,.675)).a-.5;
      float feet=.63*scrape.x+.273*signet+.533*cloud.x+.188*nick.x+.166*fine.y;
      float fray=.029*signet+.028*scrape.x+.041*cloud.x+.016*nick.x;
      float worn=1.257-course*(3.715/11.)-vault.z+fray;
      float lip=1.-smoothstep(.012,.093,abs(worn+.156*drag));
      float stepWash=1.-smoothstep(.642,1.91,vault.y);
      float wear=smoothstep(-.181,.21,feet);
      float lead=smoothstep(.025,.321,lip*.44+signet*.39+feet*.164+scrape.y*.194);
      float pallor=.12+.39*stepWash+.367*wear+.102*stipple;
      float stitch=.172+.42*pallor+.071*scar+.139*lead;
      float rubbed=hatchLine(vault.z+fray*.613+.34*drag,stitch,.353,.079*fine.y);
      float margin=smoothstep(.124,.843,rubbed*.795+.297*incision+.216*stipple);
      vec3 body=mix(vec3(.302,.152,.042),vec3(.081,.291,.093),.46+.542*wear);
      vec3 stepColour=body*(.026+margin)*(.279+.613*stepWash+.313*wear);
      stepColour+=vec3(.173,.086,.033)*margin*(.137+.821*(1.-wear))*scar;
      stepColour+=vec3(.233,.296,.161)*lip*lead*(.191+.417*wear+.621*scar+.218*edge);
      stepColour*=1.-.417*behind;
      vec3 riserColour=vec3(.141,.074,.028)*(.022+.744*incision)*(.242+.807*stipple)*stepWash*stepWash;
      block=mix(block,mix(riserColour,stepColour,up),onStep);
      // Shallow warm glints across the flagstones in front of the stair.
      // Cold green patches survive in the hollows between the feet.
      float approach=smoothstep(1.04,1.724,vault.z)*lower*up;
      vec3 wornStone=mix(vec3(.341,.161,.039),vec3(.087,.261,.091),smoothstep(-.117,.144,feet-.218));
      float bruise=hatchLine(.583*vault.x-.814*vault.z+.338*drag+.146*fray,.417+.172*lead+.13*wear,.392,.091*nick.y);
      float abrasion=smoothstep(.103,.863,.803*bruise+.168*incision+.264*stipple-.049*nick.x);
      block+=wornStone*abrasion*approach*(.332+.39*peel+.451*scar+.291*edge);
      block*=rockGate*(1.-.983*joint)*(.991-.58*chips);
      block+=nearby.rgb*(.007+.169*incision);
      float glaze=.882+.108*onStep-.117*lower-.063*broken;
      colour=mix(colour,block,falloff*(kind==10. ? .334+.237*approach : glaze));
    }
    // On the two north memorials the stone is damp under the canopy.
    // Small changes in the shoulders of the arches leave ochre chips
    // above a darker green band at pavement level.
    if(p.z< -262.94 && p.z> -267.43 && abs(p.x)<17.9 && masonry>.5 && p.y<19.18){
      bool rightBank=p.x>.0;
      vec2 corner=rightBank?vec2(11.023,14.025):vec2(-11.274,13.963);
      float radius=rightBank?2.163:1.919;
      vec2 profile=p.xy-corner;
      float front=smoothstep(262.94,263.49,-p.z)*(1.-smoothstep(266.46,267.43,-p.z));
      float border=(1.-smoothstep(3.67,6.43,abs(profile.x)))*smoothstep(10.36,10.91,p.y);
      float apex=length(vec2(profile.x,max(.0,profile.y)*.863))-radius;
      float opening=1.-smoothstep(-.156,.098,apex);
      float pressureWall=(1.-smoothstep(.067,.917,abs(apex)))*edge;
      float watermark=.5+.22*sin(1.727*p.x+.91*p.y+cloud.y)+.53*cut+.32*cloud.x;
      float dampEdge=clamp(1.-smoothstep(11.41,16.61,p.y+1.79*watermark-1.63*nick.z)+.227*scar,.0,1.);
      float scant=smoothstep(.13,.879,watermark+.119*rim);
      float lightBand=smoothstep(.213,.899,scant+.23*stipple+.31*pressureWall);
      vec3 greyStone=vec3(1.05,.966,.817)*oldTownTone(colour);
      vec3 greenShade=vec3(.477,.971,.647)*oldTownTone(colour);
      vec3 ledge=mix(mix(colour,greyStone,.648),greenShade,.217+.683*dampEdge);
      ledge*=.107+.341*lightBand+.163*scant+.17*pressureWall;
      ledge+=vec3(.167,.154,.067)*edge*(.06+.647*stipple+.293*scar);
      // Preserve the tiny oculus and gilt hanging behind the shade.
      // The shutters sit farther forward, in the middle of the recess.
      float within=smoothstep(263.85,264.47,-p.z);
      float reveal=opening*(.461+.517*within);
      ledge*=1.-.71*opening*(1.-within);
      colour=mix(colour,ledge,front*border*(1.-reveal)*(1.-smoothstep(18.74,19.18,p.y)));
    }
    // A lantern beside the eastern door reflects off the worn planks.
    // Its oblique light grazes the proud hinges and brass rivets, leaving
    // the recess behind the door in deep ink.
    if(p.x>51.16 && p.x<51.485 && abs(p.z+217.68)<1.06 && p.y<11.65 &&
        (kind==5.||metal>.5)){
      vec3 fromDoor=vec3(50.76,9.92,-218.63)-p;
      float fade=1./(.74+.442*dot(fromDoor,fromDoor));
      float glance=max(0.,dot(normalize(fromDoor),n));
      float front=smoothstep(51.16,51.31,p.x)*(1.-smoothstep(51.477,51.485,p.x));
      float lamp=fade*(.533+.571*glance+.26*rim)*front;
      float chip=clamp((.521*primary+.251*scar+.201*stipple+.124*closer-.054)*1.32,.026,1.);
      float latch=smoothstep(.033,.29,ink.r);
      float warm=.113+.526*metal+.637*latch;
      vec3 doorTint=mix(vec3(.181,.086,.036),vec3(.147,.141,.109),metal);
      doorTint=mix(doorTint,vec3(.431,.204,.061),latch);
      float lip=smoothstep(.062,.481,abs(n.y)+.42*edge);
      float mark=mix(.126+.973*chip,.08+.339*chip+.811*lip,metal);
      vec3 light=doorTint*lamp*mark*(.824+.313*weather);
      light+=gilt*warm*(.103+.859*lamp)*(.103*stipple+.23*spec+.119*edge)*(.71+.263*chip);
      colour=max(colour,light);
    }
    // The aqueduct crosses the cold side of the ravine. Short raised
    // cuts on the outer stones catch the last of the warm light.
    if(p.z< -270. && p.x>10. && masonry>.5){
      float bank=smoothstep(270.,273.,-p.z)*smoothstep(10.,14.,p.x);
      float wear=smoothstep(.242,.749,.084+.53*stipple+.254*scar+.184*rim+.249*edge);
      float rake=smoothstep(.3,.843,.13+spec+.81*max(0.,rim)+.241*west+.294*edge+.081*nick.x);
      float sandstone=.257+.141*weather+.222*wear+.252*rake+.214*wear*rake;
      if(kind==1.)sandstone+=.093+.126*wear;
      vec3 bridge=colour*vec3(.891,.978,1.111)*sandstone;
      float ivy=(1.-smoothstep(30.,36.,p.y))*(.52+.277*weather);
      bridge=mix(bridge,oldTownTone(bridge)*vec3(.921,1.221,.742),ivy);
      colour=mix(colour,bridge,bank);
    }
    if(street>.001 && masonry>.5){
      // Downward stains accumulate in the shadow of the parapets.
      // Project from the joint plane so rain still falls down both
      // walls of a corner. Keep the rust out of the pale dressings.
      vec2 faceUV=vec2(across+.018*nick.x+.072*cloud.x,p.y);
      vec2 stains=texture2D(inkPlate,faceUV*vec2(.045,.004)).ab-.5;
      float roofWater=smoothstep(.027,.39,stains.x+.41*stains.y+.23*cloud.y);
      float drip=roofWater*(1.-abs(n.y))*(1.-smoothstep(14.,22.,p.y));
      float lintel=smoothstep(.13,.94,sky+.29*west+.28*lit);
      float cave=clamp(.91*occlusion+.58*(1.-lintel),.0,1.);
      float vein=smoothstep(.14,.69,.56*stipple+.35*scar+.21*weather+.28*edge);
      vec3 stone=colour*mix(vec3(.68,.83,.789),vec3(1.22,1.024,.918),lintel);
      stone*=1.-.45*cave-.43*drip;
      float ledge=clamp(.63*edge+.91*max(.0,rim)+.39*bounce,.0,1.);
      vec3 warm=vec3(.216,.111,.061)*(.43+.41*west+.36*sky);
      vec3 patina=mix(warm,vec3(.057,.102,.069),clamp(.57*damp+.81*drip,.0,1.));
      float dress=kind==1.?.86:.39;
      stone+=patina*ledge*dress*vein*(1.-joint)*(.46+.86*lit);
      if(kind==1.&&routed){
        // Grazing sky strikes the worn underside of an archivolt.
        // The faint reflected line turns into the spring of the arch.
        float archKey=(.27+.371*sky+.419*west+.31*edge)*(.57+.49*baseLight);
        float wornLine=smoothstep(.171,.879,.639*primary+.316*scar+.167*closer+.224*vein);
        vec3 chalk=mix(vec3(.041,.107,.071),vec3(.196,.119,.054),clamp(.731*lit+.437*hearth,0.,1.));
        stone+=chalk*archKey*wornLine*baseLight*(.693+.331*edge);
      }
      stone+=nearby.rgb*vein*(.041+.233*ledge);
      if(kind==10.){
        float polish=clamp(.58*weather+.43*scar+.24*stipple,.0,1.);
        float grazed=pow(1.-facing,3.)*smoothstep(.19,.82,polish);
        vec3 wet=vec3(.104,.054,.037)*sky+nearby.rgb*.541;
        stone=mix(stone,colour,.42)+wet*grazed*(1.-joint)*(.779-.491*rubbed);
        stone+=vec3(.151,.084,.043)*rubbed*primary*vein*(1.-joint);
        stone*=1.-.216*joint-.216*chips;
      }
      // The towers shade whole sections of the older housing.
      // Leave a directionally lit boundary across the lower stories
      // and let brass lamps hold their own colour in the shade.
      float gaps=texture2D(inkPlate,p.xz*.00264).a-.5;
      float penumbra=.411+.038*(p.y-11.)+.42*sun+.26*west+.46*gaps-.33*occlusion;
      float slant=smoothstep(.24,.79,penumbra+.106*cloud.x);
      float contrast=mix(.55,1.32,slant);
      float lantern=clamp(hearth*1.48,.0,1.);
      stone*=mix(vec3(.89,.973,1.046)*contrast,vec3(1.18,1.03,.94),lantern);
      stone+=vec3(.128,.084,.051)*vein*(.21+.79*ledge)*slant*(1.-joint);
      colour=mix(colour,stone,street);
    }
    impression=max(vec3(.0003),colour);
  }
  vec3 inTheValley(vec3 base) {
    vec3 p=wallPosition;
    float d=length(cameraPosition-p);
    float high=smoothstep(11.,54.,p.y);
    float layers=1.-exp(-max(0.,d-8.)*inkAir*(.336-.181*high));
    float aerial=inkLoft.x;
    vec3 mist=mix(inkMist*vec3(.766,.805,.735),vec3(.018,.007,.004),.61*high);
    float low=1.-smoothstep(6.,21.,p.y);
    mist=mix(mist,vec3(.042,.056,.038),low*.48);
    if(p.z> -103. && p.z< -84. && p.x< -6. && p.x> -22.)mist=vec3(.016,.003,.006);
    if(aerial>.001){
      mist=mix(mist,vec3(.163,.132,.088),aerial*.821);
      layers*=1.+aerial*.73;
    }
    float court=smoothstep(181.,205.,-cameraPosition.z)*(1.-smoothstep(261.,281.,-cameraPosition.z));
    float hollow=1.-smoothstep(8.7,22.,p.y);
    float breeze=.85+.15*sin(.381*p.y+.128*p.x+.247*p.z+inkClock*.067);
    float lowBank=court*(1.-aerial)*smoothstep(9.,41.,d)*breeze;
    vec3 wash=mix(vec3(.092,.041,.042),vec3(.047,.071,.061),hollow);
    vec3 layer=mix(base,mist,clamp(layers,.0,.821));
    return mix(layer,wash,.286*lowBank);
  }
`

const families={cityAshlar:0,cityStone:1,cityRoof:2,citySpire:3,cityPlaster:4,
  cityOak:5,cityGlass:6,cityBrass:7,cityIron:8,cityLamp:9,cityPavers:10,cityWet:11,raven:12,cityGargoyle:13}

export function makeCity(base) {
  const light=makeDusk()
  const uniforms={...base.uniforms,...light.uniforms,stonePress:{value:null}}
  function ink(opts={}) {
    const type=families[opts.kind]
    if(type===undefined)return base(opts)
    // Leave the opening sky and terrain programs free to link while
    // the stone plate is being cut, close to the end of assembly.
    if(!uniforms.stonePress.value)uniforms.stonePress.value=cityStones()
    const {kind,hatch=1,scale=1,wind,mill,...standard}=opts
    if(kind==='cityWet'){
      standard.transparent=true
      standard.depthWrite=false
      standard.forceSinglePass=true
    }
    const style={value:new THREE.Vector4(type,hatch,scale,0)}
    const wet = type===11
    function engrave(program){
      Object.assign(program.uniforms,uniforms,{districtStyle:style})
      const vertexTop = vertex + (wet?fountainVertex:'')
      const position = place + (wet?moveCrests:'')
      const fragmentTop = fragment + (wet?fountainInk:'')
      program.vertexShader=vertexTop+program.vertexShader
        .replace('#include <project_vertex>',position+'\n#include <project_vertex>')
      const colour=wet?`
          vec3 colour=diffuseColor.rgb;
          if(masonUv.x>25.5) {
            drawCistern(normal,colour,diffuseColor.a);
          } else {
            engraving(diffuseColor.rgb,outgoingLight-totalEmissiveRadiance,normal,colour);
            vec2 r=wallPosition.xz;
            float slip=texture2D(inkPlate,r*.168).a-.5;
            float fade=1.-smoothstep(.448,.978,masonUv.x+.283*slip);
            float rim=hatchLine(r.y+.019*r.x+.004*slip,.494+.373*slip,.312,.041*slip);
            diffuseColor.a*=fade*(.361+.419*rim+.126*slip);
          }
      `:`
          vec3 colour=diffuseColor.rgb;
          engraving(diffuseColor.rgb,outgoingLight-totalEmissiveRadiance,normal,colour);
      `
      program.fragmentShader=program.fragmentShader
        .replace('void main() {',fragmentTop+'\nvoid main() {')
        .replace('#include <opaque_fragment>',colour+`
          outgoingLight=inTheValley(colour+totalEmissiveRadiance);
          #include <opaque_fragment>
        `)
        .replace('#include <fog_fragment>','')
    }
    function attach(brush){
      brush.customProgramCacheKey=()=> wet?'eldermere-cistern':'eldermere-city'
      brush.onBeforeCompile=engrave
      brush.clone=()=>attach(new THREE.MeshLambertMaterial().copy(brush))
      brush.userData.city=kind
      return brush
    }
    return attach(new THREE.MeshLambertMaterial(standard))
  }
  ink.uniforms=base.uniforms
  ink.cityLight=light.uniforms
  ink.connectCity=(renderer,world)=>{
    light.paint(renderer,world)
    const dispose=world.dispose
    world.dispose=()=>{uniforms.stonePress.value?.dispose();dispose()}
  }
  return ink
}
