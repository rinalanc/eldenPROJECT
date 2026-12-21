// One draw can contain many surfaces. Each two-unit interval of U
// carries a local 0..1 chart, with V following the sculpted sweep or fold.
// Keep the individual cuts in this chart even when the mesh is skinned.
export const portrait = /* glsl */ `
  // The thin burnished line on one side and the broad, dull one opposite
  // are reflections of two different parts of the sky. The warm flecks
  // stay in the same pits when the highlight crosses them.
  float chased(inout vec3 colour,vec3 dye,vec3 n,vec3 eye,float u,float v,
                float light,float chip,float tarnish,float stone) {
    vec3 ray=reflect(-eye,n);
    float strip=abs(ray.x+.31*ray.z+.11*ray.y);
    float aa=.37*fwidth(strip);
    float reflection=1.-smoothstep(.024,.136+aa,strip);
    reflection*=1.-smoothstep(.16,.93,aa);
    float glow=smoothstep(.03,.81,ray.y+.21*chip);
    float crescent=1.-smoothstep(.09,.57,abs(dot(eye,n)));
    float catchLight=clamp(.62*reflection+.43*glow+.59*crescent,.0,1.);
    float ochre=smoothstep(.018,.22,dye.r-dye.b);
    float pit=smoothstep(.12,.47,-tarnish+.24*chip);
    vec3 alloy=mix(vec3(.54,.62,.57),vec3(.956,.563,.208),ochre);
    float shine=(.13+.61*light+.33*glow)*(.93-.57*pit);
    float chase=carve(u+.027*v+.007*sin(6.283*u+5.*v),
                        .18+.18*light+.29*catchLight+.33*chip,.335,.17*tarnish);
    colour=mix(.59*colour+.48*dye,colour,.32)*shine;
    colour+=alloy*catchLight*(.071+.413*reflection+.132*crescent)*(.79+.53*chip);
    colour+=vec3(.008,.043,.029)*pit*ochre;
    if(stone>.5) {
      // A dark cabochon with internal colour on the lower facet and
      // a compact white reflection. Keep a black eye black elsewhere.
      float glint=smoothstep(.93,.996,dot(ray,vec3(-.39,.65,.65)));
      colour=dye*(.28+.71*light+.54*smoothstep(-.24,.83,-ray.y));
      colour+=vec3(.92,.88,.69)*glint+.086*crescent*dye;
      return .18+.51*chase+.19*(1.-light)-.77*glint-.24*crescent;
    }
    return .093+.98*chase+.19*pit-.52*catchLight-.22*reflection;
  }

  #ifdef ELDERMERE_ACTOR
  // The old man's shelf and ornaments share a single material with
  // his cloak. Their positions are relative to the seated figure,
  // so the clasp and the flask retain their own rubbed edges.
  float reliquary(inout vec3 colour,vec3 dye,vec3 eye,vec3 n,float body,
                 float light,float drypoint,float nick,float wear,float turn,float u,float v) {
    vec3 p=vPlate/(8.1*inkStyle.y);
    p.y/=inkStyle.z;
    p-=.041*vPlateNormal;
    float gold=smoothstep(.056,.191,dye.r-dye.b);
    float brass=smoothstep(.008,.091,dye.r-dye.g);
    float jade=smoothstep(.01,.063,dye.g-dye.r);
    float clasp=smoothstep(.668,.716,p.y)*(1.-smoothstep(1.129,1.196,p.y));
    clasp*=1.-smoothstep(.151,.227,abs(p.x-.081));
    clasp*=smoothstep(.237,.273,-p.z)*(1.-smoothstep(.412,.468,-p.z));
    float flask=1.-smoothstep(.063,.089,length(p.xz-vec2(.887,-.253)));
    flask*=smoothstep(.395,.437,p.y)*(1.-smoothstep(.773,.841,p.y));
    float cask=1.-smoothstep(.257,.289,length(p.xz-vec2(.469,.418)));
    cask*=smoothstep(.407,.439,p.y)*(1.-smoothstep(1.212,1.244,p.y));
    float shade=smoothstep(.008,.094,dye.r);
    float raised=clamp(.629*light+.517*turn+.371*nick+.359*drypoint,.0,1.);
    float relief=carve(u+.016*v+.0019*nick,.109+.192*light+.161*brass+.29*drypoint,.301,.209*wear+.129*nick);
    float edge=1.-smoothstep(.059,.239,abs(dot(n,eye)));
    float cold=smoothstep(.178,.818,dot(n,vec3(-.584,.61,.536)));
    float reflected=clamp(.16+.759*cold+.47*edge+.367*turn,.0,1.);
    vec3 leather=mix(vec3(.071,.034,.021),vec3(.269,.157,.073),brass);
    vec3 oak=leather*(.331+.726*raised+.544*reflected)*(.479+.517*shade);
    colour=mix(colour,.392*colour+.687*oak,cask);
    body=mix(body,.677*relief+.319*body+.116*(1.-shade)+.054*drypoint,cask);
    vec3 glass=mix(vec3(.018,.031,.027),vec3(.357,.149,.043),gold);
    glass+=vec3(.387,.273,.131)*edge*(.097+.519*raised);
    colour=mix(colour,glass,flask);
    body=mix(body,.26+.561*relief-.223*gold-.217*edge+.17*drypoint,flask);
    float stone=jade*(1.-smoothstep(.011,.034,abs(p.y-.816)));
    float brightLink=smoothstep(.049,.523,dye.r-.41*dye.g);
    float setting=1.-smoothstep(.051,.147,abs(p.y-.812));
    float reflection=abs(dot(reflect(-eye,n),vec3(.742,.461,-.474)));
    float burnish=smoothstep(.73,.97,reflection+.169*drypoint+.113*nick);
    float shine=smoothstep(.089,.963,.417*reflected+.517*burnish+.17*gold+.21*nick);
    vec3 amber=mix(vec3(.13,.043,.011),vec3(.437,.218,.042),.4*setting+.59*brightLink);
    vec3 metal=mix(amber,vec3(.079,.231,.143),stone);
    metal*=.117+.481*shine+.237*gold+.139*setting;
    metal+=vec3(.669,.371,.117)*(.072+.609*setting)*burnish*brightLink;
    float dome=smoothstep(.069,.217,dye.g)*stone;
    metal+=vec3(.077,.288,.193)*stone*(.383+.609*raised)+vec3(.744,.825,.523)*dome;
    colour=mix(colour,.318*colour+metal,clasp);
    body=mix(body,.623*relief+.347-.144*shine+.157*drypoint-.104*brightLink-.146*burnish-.314*dome-.079*stone,clasp);
    return body;
  }

  #ifdef ELDERMERE_FIXED_FELT
  // Follow the resting axis of the sleeve through the elbow, or that
  // of the boot through the knee. The grain turns round the limb and
  // stays there as it bends. Blend the two cuts at a seam, not their UVs.
  float turnedCloth(float body,float width,float drift,float snag,float drypoint,float dye) {
    vec3 p=vRestFrame;
    float side=sign(p.x);
    float across=abs(p.x);
    float highArm=max(1.433-p.y,0.);
    float lowArm=max(1.199-p.y,0.);
    float armX=.194+.373*highArm+.147*lowArm-.319*max(.987-p.y,0.)+.008*side;
    float armZ=.046-.028*highArm-.278*lowArm;
    float sleeve=smoothstep(.819,.888,p.y)*(1.-smoothstep(1.367,1.49,p.y));
    sleeve*=smoothstep(armX-.093,armX-.041,across);
    float legX=.089+.111*max(.926-p.y,0.)-.062*max(.541-p.y,0.)+.004*side;
    float legZ=.031-.051*smoothstep(.13,.541,p.y)+.026*smoothstep(.553,.926,p.y);
    float boot=(1.-smoothstep(.697,.863,p.y))*smoothstep(.063,.119,p.y);
    boot*=smoothstep(.004,.064,across);
    bool upper=p.y>.831;
    vec2 center=upper?vec2(armX,armZ):vec2(legX,legZ);
    vec2 radial=vec2(across,p.z)-center;
    float outer=max(sleeve,boot)*smoothstep(.019,.043,length(radial));
    float shoulder=smoothstep(.514,.929,abs(vPlateNormal.x))*(1.-outer);
    float angle=atan(radial.y,abs(radial.x)>.00001?radial.x:.00001);
    float arc=.5+.15915494*angle+.023*sin(angle*4.+p.y*6.514)+.011*sin(angle*3.-p.y*11.47);
    float seam=.5+p.z*.79+.018*sin(4.117*p.y+3.63*p.x)+.044*p.x;
    float grain=.28*drift+.34*drypoint;
    float wider=smoothstep(2.93,6.31,length(cameraPosition-vInkWorld));
    float sweep=arc+.019*boot*sin(17.*p.y+2.*angle)+.021*sleeve*sin(11.*p.y+.376*angle);
    float turn=carve(sweep,width+.128*snag+.036*dye+.054*sleeve-.087*boot,
                     .303-.081*wider,grain+.223*snag);
    float edge=carve(seam,width+.19*snag,.318-.067*wider,grain+.179*snag);
    float fold=mix(mix(body,edge,.784*shoulder),turn,.916*outer);
    // Short scuffs cross the grain at the glove, at the break of the
    // ankle and wherever the two worn boot tops turn over.
    float bootTop=1.-smoothstep(.447,.569,p.y);
    float glove=sleeve*(1.-smoothstep(1.003,1.082,p.y));
    float leather=clamp((bootTop+glove)*(.293+.707*dye),0.,1.);
    float lifted=1.-smoothstep(.019,.107,min(abs(p.y-.123),abs(p.y-.431)));
    float scrape=.491*drypoint+.44*snag+.23*drift;
    float wax=smoothstep(-.119,.291,scrape+.121*lifted);
    float score=carve(p.y+.183*p.z+.019*radial.x+.014*vPlateNormal.y,
                     .182+.243*wax+.317*scrape,.289-.067*wider,.343*drypoint+.19*drift);
    float worn=mix(fold,score,.063+.094*lifted+.239*wax)+.124*drypoint-.061*wax-.041*lifted;
    return mix(fold,worn,leather)+.113*boot*wider*(1.-lifted);
  }

  // The bronze votive mask sits just inside a deeper hood. These bounds
  // are in the unposed pilgrim mesh. A taper at the chin, and the overlap
  // of the cowl high on the brow, keep the fleece out of the metal plate.
  // The green stone in the little sun has a smaller version of the eye
  // suspended above the valley. Its pupil is inlaid in the cabochon.
  // A thin cream reflection is the only line allowed to glide over it.
  uniform vec3 votiveGaze; // eclipse, contraction and the last light after the bell
  float amberEye(inout vec3 colour,vec3 normal,vec3 eye,float marks,float light,float scratch) {
    vec3 p=vRestFrame-vec3(-.0124,1.4056,-.15);
    if(abs(p.x)>.038||abs(p.y)>.038||p.z>.014||p.z<-.008)return marks;
    vec2 at=p.xy*vec2(65.12,62.45);
    float r=length(at);
    float aa=clamp(.59*fwidth(r),.029,.492);
    float fall=1.-smoothstep(.803,1.65,aa*2.);
    float stone=(1.-smoothstep(1.01-aa,1.01+aa,r))*fall;
    float edge=(1.-smoothstep(.045,.123+aa,abs(r-1.178)))*fall;
    float a=atan(at.y,at.x+.0001);
    float vein=sin(24.*a+sin(6.*a+.81)*2.+4.19*r);
    float rays=.5+.5*sin(44.*a+.8*vein+sin(23.*r+3.*a));
    float iris=(.5+.22*vein+.281*rays)*(1.-smoothstep(.06,.23,aa));
    float pupil=.39-.164*votiveGaze.y;
    float voidEye=1.-smoothstep(pupil-aa,pupil+aa,r+scratch*.024);
    float brightness=.518+.379*light+.126*at.y+.263*scratch;
    vec3 fire=mix(vec3(.014,.073,.047),vec3(.092,.371,.186),iris);
    float rim=1.-smoothstep(.037,.268+aa,abs(r-pupil-.14));
    fire+=vec3(.132,.224,.123)*rim;
    // The lacuna and twisted rays repeat the great eye's corona,
    // resolving to one warm point when the stone is foreshortened.
    float corona=50.*a+1.39*sin(21.*r+4.*a)+.82*sin(7.*r+23.*a);
    float visible=1.-smoothstep(.03,.145,aa);
    float wisp=pow(.5+.5*cos(corona),7.)+.47*pow(.5+.5*sin(corona*.8-19.*r),14.);
    float spark=mix(.235,wisp,visible);
    vec3 osier=vec3(.024,.021,.008)+vec3(.151,.112,.013)*iris*iris;
    osier+=vec3(1.339,.96,.248)*spark+vec3(.418,.263,.041)*pow(rim,5.);
    osier+=vec3(.75,.51,.127)*(1.-smoothstep(.012,.061+aa,abs(r-pupil)));
    fire=mix(fire,osier,votiveGaze.x);
    fire+=vec3(.247,.091,.015)*votiveGaze.z*rim;
    fire*=1.-.756*smoothstep(.78,1.,r);
    fire*=brightness*(1.-.991*voidEye);
    vec3 ray=reflect(-eye,normal);
    vec2 shine=at-vec2(-.326,.331)-ray.xy*.162;
    float glint=1.-smoothstep(.032,.127+aa,length(shine));
    glint+=.44*(1.-smoothstep(.017,.086+aa,length(shine-vec2(.16,-.14))));
    glint*=(1.-smoothstep(.18,.41,aa))*(1.-.81*votiveGaze.x);
    colour=mix(colour,vec3(.74,.476,.17)*brightness,edge);
    colour=mix(colour,fire+vec3(1.48,1.33,.95)*glint,stone);
    return mix(marks,mix(.29+.36*voidEye-.16*iris-.48*glint,.31,edge*.42),stone);
  }
  float bronzeMask(inout vec3 colour,vec3 dye,vec3 n,vec3 eye,float cloth,
                   float light,float drypoint,float wash) {
    vec3 p=vRestFrame;
    if(p.y<1.542||p.y>1.751||abs(p.x)>.091||p.z>-.004)return cloth;
    float jaw=smoothstep(1.552,1.655,p.y);
    float hood=smoothstep(1.671,1.74,p.y);
    float width=.019+.053*jaw-.053*hood;
    float plane=1.-smoothstep(width-.006,width+.006,abs(p.x));
    plane*=smoothstep(1.553,1.564,p.y)*(1.-smoothstep(1.722,1.739,p.y));
    plane*=smoothstep(.013,.041,-p.z)*(1.-smoothstep(.103,.113,-p.z*hood));
    // The holes cut for the eyes are dark in the atlas. Keep them so
    // even as a specular highlight travels over the eyelid.
    vec3 raw=dye;
    #ifdef USE_MAP
      raw=texture2D(map,vMapUv).rgb;
    #endif
    float copper=smoothstep(.018,.131,raw.r)*smoothstep(.003,.054,raw.r-raw.g);
    float aperture=smoothstep(.004,.048,dot(raw,vec3(.48,.43,.09)));
    float opaque=plane*copper;
    // Tool marks curl beneath each cheek. Narrow vertical cuts follow
    // the ridges of the nose. A hammer has left shallow, irregular pits.
    vec2 at=vec2(p.x,p.y-1.647)*7.79;
    vec2 stamp=at+vec2(2.24,.173)*(p.z+.076);
    vec2 peen=texture2D(inkPlate,stamp*.229).ag-.5;
    float pit=texture2D(inkPlate,stamp*.817).a-.5;
    vec2 flaw=texture2D(inkPlate,stamp*vec2(.917,2.143)).ab-.5;
    float patina=smoothstep(-.019,.287,.764*peen.x-.349*pit+.21*wash+.38*flaw.x);
    float rough=.43*peen.x+.26*peen.y+.61*pit+.27*drypoint+.646*flaw.x+.52*flaw.y;
    float tip=1.-smoothstep(.031,.186,abs(at.x));
    tip*=smoothstep(-.372,-.139,at.y)*(1.-smoothstep(.21,.397,at.y));
    float jawLine=at.y-.653*at.x*at.x+.097*vPlateNormal.y+.014*sin(12.641*at.x+3.71*at.y);
    float nose=at.x+.047*vPlateNormal.x+.018*at.y;
    vec3 returnRay=reflect(-eye,n);
    float polish=smoothstep(.403,.971,returnRay.y+.136*peen.x);
    float strip=abs(returnRay.x+.21*returnRay.z-.139*returnRay.y);
    float glint=1.-smoothstep(.033,.141+.29*fwidth(strip),strip);
    float lip=1.-smoothstep(.014,.582,abs(dot(n,eye)));
    float rake=smoothstep(-.357,.817,dot(n,vec3(-.431,.632,-.616))+.17*rough);
    float sheen=clamp(.531*polish+.427*lip+.413*glint+.171*tip,.0,1.);
    float fire=clamp(.393*rake+.291*light+.548*sheen+.131*rough,.0,1.);
    float iris=carve(jawLine,.117+.413*fire+.127*sheen+.747*rough,.312,.354*pit+.31*peen.x+.519*flaw.x);
    float chase=carve(nose,.142+.338*fire+.541*rough+.114*tip,.309,.277*wash+.32*pit-.38*flaw.y);
    float crosscut=smoothstep(.132,.54,abs(rough)+.379*flaw.x);
    float shadow=mix(iris,chase,.087+.721*tip+.301*crosscut*(1.-tip));
    // Keep separation between brow, ridge and eyelid at portrait scale.
      float edgeOfBrow=1.-smoothstep(.017,.09+fwidth(at.y),abs(at.y-.167+.203*at.x*at.x));
      float bridgeLight=clamp(.3+.39*tip+.292*edgeOfBrow+.09*sheen,.0,1.);
      shadow+=.014+.063*patina+.147*pit-.191*sheen-.122*fire+.123*flaw.y-.131*bridgeLight;
    vec3 bronze=mix(vec3(.102,.049,.022),vec3(.482,.201,.052),.258+.717*fire);
    bronze=mix(bronze,vec3(.073,.147,.099),patina*(.971-.438*fire));
    bronze*=.614+.846*smoothstep(.038,.678,raw.r)+.24*bridgeLight;
    bronze+=vec3(.971,.643,.306)*(.191*sheen+.334*glint+.237*lip)*(.44+.61*rake+.346*pit);
    colour=mix(colour,bronze*aperture,opaque);
    return mix(cloth,shadow,opaque);
  }
  #endif
  float costume(inout vec3 colour,vec3 dye,vec3 n,float high,float tone,float edge,
                float old,float bend,float tear,float dry,float wash) {
    #ifdef ELDERMERE_FIXED_FELT
      // A continuous chart can span the whole figure. Leave both sides
      // of each triangle in the same chart as it crosses an integer U.
      float tile=2.;
    #else
      float tile=floor(.5*vGouge.x+.25);
    #endif
    float u=vGouge.x-2.*tile, v=vGouge.y;
    float azimuth=6.2831853*u;
    bool horse=inkFinish.z==4.;
    float arch=inkDistrict.x;
    float bridge=smoothstep(.07,.84,inkDistrict.y);
    float forest=inkBasin.w;
    vec3 eye=normalize(cameraPosition-vInkWorld);
    float facing=abs(dot(n,eye));
    float sun=smoothstep(-.29,.89,dot(n,vec3(-.56,.779,.28))+.065*bend);
    float crest=1.-smoothstep(.044,.5,facing);
    float light=clamp(.47*sun+.31*high+.31*tone+.111*facing,.0,1.);
    // The slow pressure field travels along an individual fibre. Only
    // the occasional snag cuts across the length of a raised thread.
    float strand=texture2D(inkPlate,vec2(1.98*u,.148*v)+.07*bend).a-.5;
    float tuft=texture2D(inkPlate,vec2(.374*u,.047*v)+.12*tear).a-.5;
    float fibre=texture2D(inkPlate,vec2(u*4.,v*.47)+.051*tear).a-.5;
    vec2 patchAt=vPlate.xz+vPlate.y*vec2(-.47,.66);
    float snag=texture2D(inkPlate,patchAt*.131).a-.5;
    // Another scale of broken marks is needed when looking closely at
    // the face. Trilinear filtering lets them disappear as the full
    // figure comes back into view, without a distance threshold.
    vec2 rasp=texture2D(inkPlate,patchAt*.679).ab-.5;
    float drypoint=.86*rasp.x+.44*rasp.y+.48*snag+.38*wash;
    float broken=smoothstep(.126,.462,drypoint-.29*strand-.26*tuft);
    float nick=.73*strand+.53*wash+.29*dry+.49*fibre+.59*snag;
    float tarnish=.57*tear+.37*wash+.23*dry+.21*bend+.33*snag;
    float ridge=.5+.5*sin(azimuth*7.+v*3.6+.81*sin(azimuth*3.+v*5.1));
    float width;
    float axis=u+.0044*sin(azimuth*5.+4.1*v)+.0028*sin(azimuth*9.+7.41*v);
    float drift=.33*tear+.38*strand+.107*dry+.24*wash+.27*fibre+.39*snag;
    float marks=old;

    if(tile==6. || tile==7.) {
      // Chased brass, polished steel, glass eyes and set stones.
      marks=chased(colour,dye,n,eye,u,v,light,nick,tarnish,tile-6.);
      if(tile==7.&&horse) {
        float limbus=smoothstep(.756,.97,abs(dot(n,eye)));
        float eyeLight=smoothstep(.934,.992,dot(reflect(-eye,n),vec3(.471,.779,.416)));
        colour+=vec3(.166,.071,.011)*limbus*(.51+.62*sun)+vec3(.984,.773,.321)*eyeLight;
        marks-=.162*limbus+.489*eyeLight;
      }
    } else if(tile==12.) {
      // Oxblood leather on the satchel. Rub through the dye along the
      // convex seam, keeping a single continuous grain across the flap.
      float rolled=smoothstep(.54,.94,crest+.24*sun+.069*drypoint);
      float oil=smoothstep(.21,.92,light+.146*sun+.056*tarnish);
      float crimp=sin(azimuth*2.+4.1*v+.31*sin(v*5.7));
      float curl=.018*crimp+.0012*strand;
      float gloss=.14+.227*light+.064*oil+.19*rolled+.083*nick+.052*drypoint;
      float channel=carve(axis+curl,gloss,.333,.33*drift);
      float crosscut=carve(v+.115*u-.018*crimp,.21+.37*light+.092*nick,.279,.31*drift);
      marks=mix(channel,crosscut,.18+.112*(1.-light))+.085*(1.-light)-.153*rolled+.043*tarnish;
      colour*=vec3(1.029,.883,.774)*(.654+.392*oil+.061*drypoint);
      colour+=vec3(.331,.134,.057)*(.172+.543*rolled+.113*oil)*(.94+.176*fibre);
        // The worn crest is broad. Use the long seams of the folded
        // leather as its axis rather than the vertical grain of the cloth.
        float gold=clamp(.36*rolled+.54*oil+.53*sun,.0,1.);
        float rolledFlap=smoothstep(.17,.43,v)*(1.-smoothstep(.83,1.,v));
        float sweep=sin(6.284*u+1.307*v);
        float across=v+.109*sweep+.052*sin(9.12*u+.971*v)+.081*crimp;
        float lightWell=clamp(.573*oil+.619*gold+.14*nick+.194*tarnish,.0,1.);
        float cut=carve(across,.112+.427*lightWell+.171*tarnish,.222,.173*drift+.093*snag);
        float pitch=1.-smoothstep(.012,.228,dot(dye,vec3(.52,.39,.09)));
        marks=mix(marks,cut,forest*(.41+.476*rolledFlap));
        marks+=forest*(.027+.079*pitch-.044*rolled);
        colour*=1.-forest*(.32*pitch+.307*(1.-lightWell));
        colour+=vec3(.107,.066,.024)*forest*(.074+.89*gold);
    } else if(tile==5. || tile==8. || tile==11.) {
      // Creased hide is dark in the hollows. The edges of a folded
      // strap take a much lighter, broken impression than the belly.
      float reed=tile==8.?1.:0.;
      float horn=tile==11.?1.:0.;
      float bendLine=.008*sin(azimuth*3.+8.3*v+.73*bend);
      float crease=texture2D(inkPlate,vec2(1.17*u+.29*v,v*.68)).a-.5;
      float rub=smoothstep(.091,.413,.56*tarnish+.81*crease+.39*tuft+.12*light);
      float wax=clamp(.86*crest+.37*light+.65*rub,.0,1.);
      float wear=smoothstep(.317,.84,wax+.32*tarnish);
      axis+=bendLine*(.34+.71*reed)+.0065*tuft;
      float score=carve(axis,.121+.431*wax+.17*reed+.39*nick+.24*crease,.307,drift);
      float scratch=carve(v+.13*u+.023*sin(azimuth*2.+v),.22+.27*rub,.273,.21*crease);
      float scuff=(.061+.39*rub+.142*horn)*(1.-.81*reed);
      marks=mix(score,scratch,scuff)+.18*(1.-light)+.086*tarnish-.161*wear;
      vec3 tan=mix(vec3(.31,.112,.033),vec3(.54,.29,.071),reed);
      tan=mix(tan,vec3(.276,.224,.132),horn);
      colour*=.56+.39*light+.32*wear;
      colour+=tan*(.37*wear+.46*crest+.092*reed)*(.71+.57*strand);
      if(horse) {
        // Burnished bridle and shallow scoring on the saddle flaps.
        float raised=clamp(.539*light+.413*crest+.349*rub+.246*ridge,0.,1.);
        float polished=raised*(1.-horn);
        colour+=vec3(.231,.101,.037)*(.214+.44*wear)*polished;
        marks+=(.153*drypoint+.134*crease-.116*polished);
      }
    } else if(tile==3. || (horse&&tile==0.)) {
      // On the barrel the short coat sweeps back in broad swirls. The
      // outer locks of the mane curl independently into the dark ones.
      float lock=tile==3.?1.:0.;
      float curl=sin(azimuth*2.+v*12.47+.63*sin(azimuth+v*15.42));
      axis+=mix(.038*sin(azimuth+v*2.39)+.023*v,.029*curl+.019*tuft,lock);
      float shine=smoothstep(-.03,.97,.73*sun+.47*crest+.26*tuft+.16*ridge);
      // Shorter strokes on a glossy coat, longer and more deliberate
      // on the mane. They lift as an individual lock rounds the croup.
      float crop=0.;
      if(horse) {
        vec2 guard=texture2D(inkPlate,vec2(2.16*u,.789*v)+.118*bend).ab-.5;
        crop=.517*drypoint+.387*snag+.438*guard.x+.272*guard.y+.331*fibre;
        crop*=.49-.02*lock;
        // The small of the neck and the broad haunch share one chart.
        // Keep the large dry marks in the mane, but draw short, fine
        // strokes over the saddle muscles so the light models their curve.
        float gloss=1.-lock;
        vec2 hair=texture2D(inkPlate,vec2(7.48*u+.233*v,1.17*v+.074*curl)).ab-.5;
        nick=mix(nick,.267*nick+.32*hair.x+.191*hair.y,gloss);
        tuft*=1.-.59*gloss;
        drift=drift*(1.-.32*gloss)+.317*gloss*hair.x;
        shine=mix(shine,smoothstep(-.067,.988,.769*sun+.56*crest+.11*tuft+.136*light),gloss);
        drift+=.438*crop;
        axis+=.0027*curl+.0013*strand;
      }
      float silk=carve(axis,.163+.331*shine+.178*tone+.48*nick+.156*tuft+.492*crop,.32,drift);
      float split=carve(axis+.046*v+.011*curl,.15+.28*light+.33*nick-.261*crop,.303,.176*wash);
      float brush=smoothstep(-.33,.28,tuft+.23*bend-.17*tear);
      marks=mix(silk,split,.299*brush)+.096*(1.-shine)-.057*brush+.089*dry;
      if(horse){
        float blaze=smoothstep(.11,.51,dye.g);
        vec3 chestnut=mix(vec3(.223,.066,.019),vec3(.427,.34,.185),blaze);
        chestnut=mix(chestnut,vec3(.176,.092,.034),lock);
        // Keep the rich brown of the bay. Warm reflected light picks
        // out the crest, the shoulder and the fetlocks at the bridge.
        colour=mix(colour,dye,.21)*(.83+.514*shine);
        colour+=chestnut*(.17+.41*shine)*(.76+.41*strand);
        colour*=1.-.61*bridge-.14*inkBasin.z;
        colour+=bridge*vec3(.392,.056,.028)*shine*(.188+.451*ridge+.38*crest);
        marks+=bridge*(.221-.13*shine)+.125*crop-.081*lock;
        colour+=vec3(.079,.044,.021)*lock*(.259+.597*light+.387*crest);
        // The long guard hairs change direction around the shoulder.
        // The undercoat is matte on the underside, broken and warm at
        // the grazing light. Carry this through the deformed UV chart.
        float flank=smoothstep(-.34,.81,dot(n,vec3(-.678,.65,.34))+.14*strand);
        float satin=flank*flank*(.51+.49*crest);
        float wool=.49+.194*(1.-flank)+.127*tuft-.221*shine;
        marks=mix(marks,old,.128+.197*broken*(1.-lock));
        marks=mix(marks,wool,.132+.124*(1.-flank));
        colour*=vec3(.55,.535,.577)+vec3(.583,.561,.526)*flank;
        colour+=vec3(.139,.064,.027)*satin*(.26+.74*shine)*(1.-lock)*(.86+.37*tuft);
      } else {
        colour*=.64+.29*shine;
        colour+=vec3(.196,.12,.032)*(.17+.51*shine+.36*nick);
        marks+=.036;
      }
    } else if(tile==4.) {
      float pad=.42*sin(azimuth+.58*sin(v*13.3))+.58*vPlateNormal.y;
      float skinLight=clamp(.54*sun+.42*facing+.23*high+.14*bend,.0,1.);
      float crease=carve(v+.041*pad+.017*sin(azimuth*2.+v*6.7),
                      .12+.347*skinLight+.49*tarnish+.49*drypoint,.321,.193*dry+.251*wash+.21*snag+.39*drypoint);
      marks=mix(crease,old,.209+.33*broken)+.21*(1.-skinLight)-.138*high+.24*nick+.12*rasp.x;
      colour*=.49+.51*skinLight;
      float skinTone=smoothstep(.011,.182,dye.r);
      colour=mix(colour,vec3(.651,.061,.056)*(.31+.64*skinLight)*(.53+.57*skinTone),.708*arch);
      colour+=vec3(.138,.043,.021)*skinLight*(.51+.46*wash);
      if(!horse){
        float faceLight=(1.-arch)*smoothstep(.019,.152,dye.r)*(.291+.627*skinLight);
        colour+=vec3(.184,.097,.044)*faceLight;
        marks-=.073*faceLight;
      }
    } else {
      // The tall hat is cut around its crown. The wayfarer's smaller
      // felt cap and the panels of the gown are cut along their length.
      float hat=tile==1.?1.:0.;
      float bonnet=tile==9.?1.:0.;
      float pleat=tile==2.?1.:0.;
      float linen=tile==10.?1.:0.;
      float charcoal=smoothstep(.007,.116,dye.g-dye.r);
      float pleatTop=smoothstep(-.14,.574,n.y+.23*tone+.13*bend);
      float fold=smoothstep(-.12,.84,.36*light+.19*ridge+.31*tone+.24*pleatTop+.137*tuft);
      float west=smoothstep(.34,.867,dot(n,vec3(-.97,.229,-.061))+.12*tear);
      float shoulder=1.-smoothstep(-1.96,-1.6,vInkWorld.x);
      shoulder*=smoothstep(4.78,5.586,vInkWorld.y);
      float crimson=arch*west*max(hat,shoulder)*clamp(.25+crest+.12*hat,.0,1.);
      float relief=clamp(.22*light+.24*facing+.51*fold+.136*ridge+.17*tuft,.0,1.);
      vec2 cape=(vInkWorld.xy-vec2(-2.451,5.179))*vec2(3.17,2.89);
      float shoulderLight=1.-smoothstep(.17,1.42,length(cape));
      crimson=max(crimson,arch*charcoal*shoulderLight*smoothstep(-.19,.59,-n.x+.32*edge+.11*tear));
      relief=mix(relief,.37+.19*sun+.24*facing+.16*ridge,hat);
      width=mix(.046+.477*relief,.103+.31*relief,hat)+.439*nick+.279*tuft+.39*drypoint+.147*crimson;
      axis+=.0019*sin(azimuth*3.+v*18.42)+.0027*bend+.00113*tuft;
      axis=mix(axis,v+.0076*sin(azimuth)+.0032*sin(azimuth*3.+3.14*v)+.0027*bend,hat);
      float run=carve(axis,width,.327-.048*hat+.014*bonnet,(drift+.517*drypoint)*(1.-.38*hat));
      #ifdef ELDERMERE_FIXED_FELT
        run=turnedCloth(run,width,drift,snag,drypoint,1.-charcoal);
      #endif
      // Short weft at worn points only. Avoid a second regular grid
      // across the chest, which would obscure the direction of the fall.
      float knot=smoothstep(.156,.444,-tuft+.37*wash+.22*bend);
      float weave=mix(.293,.44,linen)*knot+.124*(1.-hat)+.221*broken;
      marks=mix(run,old,weave)+.13*(.45-relief)+.052*dry-.065*crimson;
      marks+=.038*forest+.023*bonnet+.05*hat+.147*rasp.x+.073*drypoint;
      vec3 yarn=mix(colour,dye,.21)*(.49+.537*relief+.168*ridge+.186*bend);
      yarn+=vec3(.041,.059,.026)*charcoal*(.42+.694*relief);
      yarn*=mix(vec3(1.),vec3(.95,.878,.857),forest);
      yarn+=vec3(.047,.064,.031)*forest*crest;
      // Only genuinely green fabric picks up the cool reflected light.
      yarn*=mix(vec3(1.),vec3(.878,.891,.861),arch*charcoal);
      yarn=mix(yarn,vec3(.748,.042,.057)*(.81+.28*fold),crimson);
      colour=mix(colour,yarn,clamp(.36+.56*charcoal+max(max(pleat,hat),bonnet)+linen,.0,1.));
      if(tile==0.) marks=mix(old,marks,.42+.47*charcoal);
    }
    #ifdef ELDERMERE_FIXED_FELT
      marks=bronzeMask(colour,dye,n,eye,marks,light,drypoint,wash);
      marks=amberEye(colour,n,eye,marks,light,drypoint);
    #else
      float sage=arch*(1.-smoothstep(1.216,1.591,length(vInkWorld.xz-vec2(-1.9,-56.))));
      if(sage>.001&&!horse) {
        if(tile==0.){
          vec3 shelf=colour;
          float proof=reliquary(shelf,dye,eye,n,marks,light,drypoint,nick,tarnish,crest,u,v);
          colour=mix(colour,shelf,sage);
          marks=mix(marks,proof,sage);
        }
        if(tile==1.||tile==2.) {
          // Let the smaller raised seams catch the olive side of the wool.
          // The main vertical cut stays deep, especially behind the knee.
          float yarn=smoothstep(-.021,.069,dye.g-dye.r);
          float warm=sage*yarn;
          float loose=smoothstep(.124,.58,drypoint+.47*nick-.221*tuft);
          vec2 nap=texture2D(inkPlate,vec2(4.237*u,1.31*v)+.014*tarnish).ab-.5;
          float wear=.376*nap.x+.27*nap.y+.233*drypoint+.101*nick;
          colour*=mix(vec3(1.),vec3(1.191,1.031,.796),warm);
          colour+=warm*vec3(.037,.051,.026)*(.401+.412*ridge+.197*loose);
          // The seams describe a long fold with a soft reflected edge.
          // Sum transverse nicks into the felt instead of cutting each
          // one as deep as the primary engraved stroke.
          float lightPlane=smoothstep(-.44,.865,dot(n,vec3(-.77,.47,.478))+.113*tuft);
          float feltMass=.368+.18*(1.-lightPlane)+.089*tuft+.101*wear;
          marks=mix(marks,feltMass,warm*(tile==1.?.297:.236));
          colour*=mix(vec3(1.),vec3(.773,.797,.826)+vec3(.322,.253,.219)*lightPlane,warm);
          // Soft light scatters through the felt. Lift the folds next
          // to the deep creases, and roll off the narrow green sheen.
          float body=dot(colour,vec3(.28,.61,.11));
          float crease=smoothstep(.006,.063,body);
          float bare=smoothstep(.163,.44,body);
          float roll=smoothstep(.231,.692,lightPlane+.167*snag+.137*bend);
          vec3 thread=mix(vec3(.036,.079,.038),vec3(.079,.135,.056),roll);
          vec3 green=colour*vec3(.723,.817,.813)*(1.-.539*bare)+thread*crease*(.63-.494*bare);
          colour=mix(colour,green,warm*.867);
          marks+=warm*(.267*wear-.021*ridge-.024+.056*(1.-lightPlane));
        }
        if(tile==4.) {
          colour*=mix(vec3(1.),vec3(1.034,.86,.892),sage);
          float finger=smoothstep(.13,.78,n.y-.144*n.x+.113*nick);
          // Loose starts and stops on the knuckles, longer slender cuts
          // that swing around the bone on the back of the hand.
          float sinew=sin(azimuth*2.+v*6.94+.419*strand);
          float flex=carve(.93*u-.162*v+.011*sinew+.016*tear,
            .258+.361*finger+.43*tarnish+.428*drypoint,.289,.431*drypoint+.25*ridge+.263*snag);
          float crumb=smoothstep(-.155,.218,.521*snag+.39*rasp.x+.183*wash+.29*tuft+.413*tarnish);
          float openHand=.192+.299*crumb+.097*(1.-finger);
          marks=mix(marks,flex-.047*finger+.23*nick,openHand*sage);
          marks+=sage*(.186*drypoint+.071*(1.-light)-.117*finger+.071*rasp.y);
          colour*=1.-sage*(.157+.515*broken-.123*finger);
        }
        if(tile==3.) {
          colour*=mix(vec3(1.),vec3(1.024,1.126,1.213),sage);
          marks+=sage*(.113*drypoint+.056*nick-.051*light);
        }
      }
    #endif
    if(!horse) {
      // Slit of warm sky behind the rider.
      float rim=clamp(.11+.21*sun+1.31*crest,.0,1.);
      colour=mix(colour,colour*.11+vec3(.73,.31,.112)*rim,bridge);
      marks+=bridge*(.26-.39*rim);
    }
    return marks;
  }
  #endif
`
