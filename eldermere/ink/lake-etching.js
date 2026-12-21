// The plate is drawn in the horizontal plane. Each level of detail
// inherits half the lines of the next finer one. Disturb the grooves
// and the reflected image together, but leave quiet water between swells.
export const lakeEtching = /* glsl */ `
  #if defined(ELDERMERE_CASCADE)
    vec3 waterfall=vec3(0.);
    if(vGouge.x<-.5) {
      vec2 delta=vGouge.x<-2.?vec2(vGouge.y,5.+vGouge.x):vInkWorld.xz-vec2(56.97,-129.46);
      float r=length(delta*vec2(1.,.627));
      vec2 grain=texture2D(inkPlate,.118*delta+.037*inkClock).ab-.5;
      float pulse=sin(r*41.36+2.41*grain.x+1.34*tear-inkClock*11.173);
      float froth=(1.-smoothstep(.05,.618,r))*(.42+.48*grain.x+.19*pulse);
      float mark=.217+froth+.26*grain.x+.184*tear+.193*pulse;
      float cut=1.-carve(.181*(delta.x+.049*grain.x+.019*pulse),mark,.332,.283*grain.y);
      vec3 gleam=mix(vec3(.078,.146,.072),vec3(.679,.668,.314),
        smoothstep(-.17,.746,1.4*froth+.24*pulse+.31*grain.x));
      waterfall=vec3(.002,.004,.003)+gleam*(.025+.79*cut);
    } else {
      // A parcel accelerates down the curtain. Travelling breaks in
      // the silver threads follow that parcel from crest to spray.
      float flight=vGouge.y-inkClock;
      float cataract=step(7.,vGouge.x);
      float sprayMist=cataract*(1.-smoothstep(-8.81,-6.751,vInkWorld.y));
      vec2 vein=texture2D(inkPlate,vec2(.681*vGouge.x,.241*flight)).ab-.5;
      float roll=texture2D(inkPlate,vec2(.083*vGouge.x,.081*flight)).a-.5;
      float drift=.0081*roll+.0029*vein.x+.0017*sin(14.*flight+59.17*vGouge.x);
      float rush=sin(139.83*flight+31.69*vGouge.x+2.81*roll+2.07*vein.x);
      float open=.261+.527*vein.x+.291*roll+.157*tear+(.071+.154*rush)*cataract+.126*sprayMist;
      float run=1.-carve(.379*(vGouge.x+drift),open,.333,.154*vein.y+.296*vein.x);
      float pulse=smoothstep(-.361,.298,roll+.84*vein.x+.41*tear+.124*vein.y);
      vec3 star=mix(vec3(.119,.214,.131),vec3(.701,.692,.394),pulse);
      vec3 jet=star*(.381+clamp(albedo.g,.027,.826)+.143*cataract+.214*sprayMist);
      waterfall=vec3(.0027,.0049,.0036)+jet*(.016+.929*run+.037*cataract+.107*sprayMist);
    }
    return waterfall;
  #elif !defined(USE_MAP)
    return albedo*(.476+.114*tear+.112*dry);
  #else
    vec2 lake = vInkWorld.xz-vec2(44.,-132.);
    bool keeper = vInkWorld.x>37. && abs(vInkWorld.y+2.)<.1;
    bool deer = !keeper && abs(vInkWorld.y+2.)<.1 && vInkWorld.x>12.;
    vec2 bed = keeper ? lake : deer ? vInkWorld.xz-vec2(23.3,-139.) : vInkWorld.xz;
    vec2 way = keeper ? vec2(1.,0.) : deer ? vec2(.486,.874) : vec2(0.,1.);
    vec2 plane = vec2(dot(way,bed),dot(vec2(-way.y,way.x),bed));
    vec2 drift = inkClock*vec2(.0023,-.0004);
    float undertow = texture2D(inkPlate,plane*vec2(.009,.006)+drift).a-.5;
    float eddy = texture2D(inkPlate,plane*vec2(.032,.009)+drift*.76).a-.5;
    float breeze = texture2D(inkPlate,plane*vec2(.134,.029)+drift*1.73).a-.5;
    float wind = sin(plane.x*6.831+1.38*plane.y+1.432*eddy+inkClock*.97);
    vec2 swash = texture2D(inkPlate,plane*vec2(.173,.131)+drift*1.617).ab-.5;
    float height = .067*undertow+.033*eddy+.012*breeze+.0063*wind+.0163*swash.x;

    float surge=0., crest=0., rim=0., shade=0.;
    float warm=0., gleam=0., curving=0., braid=0., trough=0., gilding=0.;
    vec2 here = cameraPosition.xz-vInkWorld.xz;
    vec2 toward = here*inversesqrt(dot(here,here)+.00001);
    vec2 across = vec2(-toward.y,toward.x);
    float pixel = clamp(.39*length(fwidth(bed)),.001,.091);
    if(keeper) {
      // Two separate points of contact. As the arm sinks, the
      // intersection moves from the flared mail cuff to the fingertips.
      float lift=inkOffering.x;
      float wrist=smoothstep(-1.149,-.794,lift);
      float held=inkOffering.y;
      float emerged=smoothstep(-1.088,-.585,lift);
      float h=smoothstep(-.706,.084,lift);
      float fist=1.-smoothstep(-.734,-.429,lift);
      vec2 sleeve=vec2(.021+.056*h,-.023+.662*h);
      vec2 elbow=(lake-sleeve)*vec2(1.,.754);
      float shaft=length(lake);
      float arm=length(elbow);
      float lip=arm-(.154+.141*smoothstep(-.372,-.097,lift)+.071*fist);
      float seam=.012*eddy+.007*breeze+.006*tear;
      float edgeWidth=.0034+pixel*1.037;
      float keyRim=1.-smoothstep(.0,edgeWidth,abs(shaft-.069+.34*seam));
      float cuffRim=1.-smoothstep(.001,edgeWidth,abs(lip-.008+seam));
      rim=held*keyRim+wrist*cuffRim;
      shade=held*exp(-10.*shaft)+wrist*exp(-10.*abs(lip));
      // The little ripples around the shank are absorbed by the broader
      // swell at the sleeve. Break up the lip where it crosses the wind.
      float tip=held*(1.-smoothstep(.129,.396,shaft));
      float wristline=wrist*(1.-smoothstep(.067,.284,abs(lip)));
      float blown=seam+.004*wind+.01*swash.x;
      float keyWave=sin((shaft+.83*blown)*109.41-inkClock*4.13);
      float sleeveWave=sin((lip+blown)*86.11-inkClock*3.71);
      curving=tip*keyWave+wristline*sleeveWave;
      braid=tip*smoothstep(.907,.993,keyWave)+wristline*smoothstep(.914,.995,sleeveWave);
      // Thin concentric wakes track the hand. A second larger packet
      // travels freely after the key has risen or the wrist has sunk.
      vec2 centre=vec2(.041,.302*h);
      vec2 q=(lake-centre)*vec2(1.571,.656);
      float r=length(q);
      float wake=r+blown+.008*sin(13.*lake.x+.71*inkClock+lake.y*7.6);
      float phase=64.12*wake-2.83*inkClock+.66*wind+1.27*sin(14.07*wake-.917*inkClock);
      float fade=(1.-smoothstep(.297,.847,r))*smoothstep(.081,.224,r)*wrist;
      // The long faces of a ripple catch light in short groups. Leave
      // gaps where it turns away, especially at the ends of the oval.
      float faceOn=abs(dot(q,toward))/max(.001,r);
      float arc=(.394+.606*smoothstep(.107,.842,faceOn))
               *smoothstep(-.273,.232,swash.x+.38*breeze+.16*wind+.28*tear);
      // A hairline of light on the back of each wave, with a wider
      // hollow immediately in front. Both fade when viewed edge-on.
      float footprint=min(.33,6.24*pixel);
      float stroke=(1.-smoothstep(.017,.047+footprint,abs(fract(phase*.159155)-.5)))
                     *(.047/(.047+footprint));
      float pulse=sin(phase);
      float age=inkOffering.z;
      float radius=length(lake-vec2(.014,.209));
      float delta=radius-.087-1.03*age+seam;
      float envelope=(1.-smoothstep(.02,.287,abs(delta+.202)))*inkOffering.w*
          smoothstep(.0,.17,age)*(1.-smoothstep(.337,2.47,age));
      float strike=sin(43.66*delta);
      crest=1.27*fade*stroke*arc+smoothstep(.796,.995,strike)*envelope;
      braid*=.19+.81*arc;
      trough=fade*smoothstep(.11,.91,-pulse);
      surge=fade*.593*pulse+envelope*strike+.369*curving;
      // The reflection of the wrist leads to the narrower one of the
      // fingers. Let the near side break into flecks of red and green.
      float reach=dot(toward,lake);
      float offset=dot(across,lake-sleeve*(.84-.75*smoothstep(.12,1.22,reach)));
      warm=emerged*exp(-5.14*offset*offset)*smoothstep(-.38,.16,reach)
                  *(1.-smoothstep(1.05,2.9,reach));
      float shank=dot(across,lake)+.061*swash.x+.04*wind;
      gilding=held*exp(-82.*shank*shank)*smoothstep(-.06,.082,reach)
                   *(1.-smoothstep(.317,.761,reach));
      float falls=length((lake-vec2(11.834,2.519))*vec2(.812,.687));
      float splash=(1.-smoothstep(.16,1.57,falls))*.76;
      float fallLine=sin(falls*17.093-inkClock*9.89+breeze*1.92);
      surge+=splash*fallLine;
      crest+=splash*smoothstep(.49,.923,fallLine);
    } else if(deer) {
      // Independent, short-lived rings originate at every sip.
      vec3 sip=waveField(vInkWorld.xz,tear);
      vec2 muzzle=vInkWorld.xz-inkHart.xy;
      float d=length(muzzle);
      float touch=inkHart.z*exp(-2.4*d);
      crest=sip.x+touch*.71;
      surge=sip.y+touch*sin(22.*d-inkClock*8.);
      gleam=exp(-2.09*pow(abs(dot(across,muzzle)),2.))*smoothstep(-.53,.41,dot(toward,muzzle))*(.79+inkShrine.w);
    }
    #ifdef ELDERMERE_FORD
      if(inkFord.w>.5&&distance(vInkWorld.xz,inkFord.xy)<4.1) {
        // A quiet wrap around the ankles and broken crests in the wake.
        // The western burn carries the rings east, the spring south.
        vec2 flowDir=inkFord.x<0.?vec2(.17,0.):vec2(0.,.24);
        float seam=.018*swash.x+.023*eddy+.009*tear+.009*sin(7.38*plane.x+12.1*plane.y+inkClock*.164);
        float broken=.247+.753*smoothstep(-.237,.263,.667*tear+.476*swash.y+.251*wind+.327*breeze);
        float ankle=length(vInkWorld.xz-inkFord.xy)+seam;
        float wet=inkFord.z*(1.-smoothstep(.15,.56,ankle));
        float small=sin(ankle*46.74-inkClock*3.647+wind*.45);
        crest+=wet*smoothstep(.697,.969,small)*broken;
        surge+=small*wet;
        shade+=wet;
        for(int i=0;i<3;i++){
          vec4 stepMark=inkWake[i];
          float age=stepMark.z;
          if(age>1.18||stepMark.w<=.001)continue;
          float d=length((vInkWorld.xz-stepMark.xy-age*flowDir)*(vec2(1.)-.471*flowDir))+seam;
          float q=d-.077-.694*age;
          float envelope=stepMark.w*(1.-smoothstep(.043,.247,abs(q)))*smoothstep(.0,.116,age)
            *(1.-smoothstep(.339,1.18,age));
          float pulse=sin(39.137*q+.318*wind);
          surge+=envelope*pulse*.873;
          crest+=envelope*smoothstep(.727,.964,pulse)*1.47*broken;
        }
      }
    #endif
    if(keeper) height=.064*undertow+.031*eddy+.0081*breeze+.0052*wind+.016*swash.x
                      +.0126*surge+.0027*curving;
    else height+=.0123*surge+.0037*curving;
    // The near bank reads across the page. A second family takes
    // over on the side banks, with no swimming in the intervening pan.
    float axis=plane.x+height;
    float crossway=smoothstep(.658,.795,abs(dot(across,way)));
    vec2 cuts=texture2D(inkPlate,vec2(.287*axis,.049*plane.y)+drift*2.67).ab-.5;
    vec2 lateral=texture2D(inkPlate,vec2(.287*(plane.y+height),-.049*plane.x)+drift*2.67).ab-.5;
    cuts=mix(cuts,lateral,crossway);
    vec2 burr=texture2D(inkPlate,vec2(.843*axis,.431*plane.y)+drift*3.17).ab-.5;
    vec2 tooth=texture2D(inkPlate,vec2(.543*axis,.961*plane.y)+drift*1.513).ab-.5;
    float close=1.-smoothstep(3.27,5.89,dist);
    float mark=.452*cuts.x+.107*cuts.y+.319*breeze+.221*eddy+.669*burr.x+.456*swash.x+.346*tooth.x;
    float width=.169+.344*mark+.084*eddy+.067*undertow+.031*wind+.039*crest+.053*close;
    float pitch=mix(.287,.331,inkImpression);
    float slip=.244*cuts.x+.112*swash.y+.276*burr.x+.11*burr.y+.529*swash.x+
        (.16+.112*close)*tooth.x+(.033+.074*close)*tooth.y;
    float bandLight=0., barbs=0., overhang=0., missed=0.;
    if(keeper){
      // A long wet stroke runs under several shorter broken ones. Let
      // neighbouring cuts share the lean of the first, then part again.
      vec2 rake=texture2D(inkPlate,vec2(.771*axis,.114*plane.y)+drift*2.11).ab-.5;
      bandLight=smoothstep(-.292,.273,.83*cuts.x+.34*breeze+.21*wind+.518*rake.x);
      barbs=smoothstep(-.274,.264,.527*burr.x+.486*tooth.x+.236*rake.y+.544*rake.x);
      // A dry patch on the copper under the left bank. Alternate bare
      // carbon with isolated long flecks of ochre, tapering downstream.
      overhang=smoothstep(.09,1.93,lake.x)*(1.-smoothstep(9.1,16.2,lake.x))
              *(1.-smoothstep(-1.282,.453,lake.y+.267*undertow+.21*eddy));
      float drag=.273*cuts.y+.361*swash.x+.384*burr.y+.63*rake.x-.49*tooth.x;
      // Lighter swells in the lee of the offering and crest fragments
      // carried away from the banks. Pin the groups to the water.
      float pocket=1.-smoothstep(.604,1.041,swash.y+.41*burr.y+.73*tooth.x+.364*wind);
      missed=1.-smoothstep(-.34,.143,drag-.157*overhang)*pocket;
      float broken=.52*burr.x+.23*tooth.y+.37*swash.x+.294*cuts.y+.107*wind;
      float scud=.509*barbs+.33*bandLight+.294*broken;
      pitch=mix(.213,.248,inkImpression)+.011*close;
      width=.139+.119*bandLight+.084*barbs+.044*eddy+.089*swash.x+.02*crest;
      width+=.127*broken+.046*(scud-.42);
      slip=.196*cuts.x+.054*swash.y+(.283+.133*close)*rake.x+.208*burr.x+.083*burr.y
          +.487*swash.x+(.143+.31*close)*tooth.x+.137*tooth.y+.141*broken+.071*wind;
    }
    // On Stillwater set the stroke spacing on the quiet bed. This lets
    // passing waves turn the lines without doubling their density.
    vec2 bedAxis=keeper?plane:plane+height;
    float line=cutAtScale(.127*axis,width,pitch,slip,2.,.127*bedAxis.x);
    float alt=cutAtScale(.127*(plane.y+height),width,pitch,slip,2.,.127*bedAxis.y);
    line=mix(line,alt,crossway);
    float edgeLight=smoothstep(-.379,.382,mark+.47*eddy+.14*wind);
    float flow=smoothstep(-.362,.427,undertow+.37*eddy+.157*breeze);
    float skipped=smoothstep(-.436,.193,mark+.337*tear+.197*tooth.y);
    float skim=clamp((1.048*line-.018)*(.297+.671*skipped)*(.616+.423*flow),.0,1.);

    vec3 mirror=vec3(0.);
    float visible=(keeper||deer)?inkMirrorMix:0.;
    if(visible>.001) {
      vec4 reflected=inkMirrorVP*vec4(vInkWorld.x,-2.,vInkWorld.z,1.);
      vec2 uv=.5+.5*reflected.xy/max(.001,reflected.w);
      float scatter=.009*wind+.032*breeze+.046*cuts.x+.013*eddy+.032*surge+.033*burr.x;
      vec2 warp=vec2(scatter,.007*breeze+.003*wind+.012*surge);
      if(keeper) warp*=vec2(.77,.58);
      float fringe=max(abs(uv.x-.5),abs(uv.y-.5));
      visible*=1.-smoothstep(.465,.502,fringe);
      vec2 address=clamp(uv+warp,.001,.999);
      // The mirror has only level zero. Its visibility can vary per pixel.
      mirror=textureLod(inkMirror,address,0.).rgb;
      vec2 tap=vec2(.007+.012*abs(scatter),.0011);
      mirror=.52*mirror+.24*(textureLod(inkMirror,address+tap,0.).rgb+textureLod(inkMirror,address-tap,0.).rgb);
    }
    // Reeds and green rock show through in deep water. The broken
    // reflection lies brightest on the small faces turned up to the sky.
    // The long gap between the banks turns to the right behind the
    // offering, then narrows under the oak above the falls. Leave bands
    // of shadow on the water where the ironstone shoulders reach out.
    float run=smoothstep(-.44,3.4,lake.x)*(1.-smoothstep(5.6,12.9,lake.x));
    float channel=lake.y-(.226+.752*run+.142*undertow+.081*eddy);
    float pool=keeper ? exp(-.428*channel*channel) : .48;
    float jade=keeper ? smoothstep(.013,.84,pool+.113*undertow+.076*eddy+.034*breeze)
                      : smoothstep(-.179,.866,.85*pool+.53*undertow+.71*eddy+.327*breeze);
    float gold=smoothstep(.247,.652,mark+.23*eddy+.132*wind);
    vec3 green=mix(vec3(.139,.096,.054),vec3(.092,.207,.106),jade);
    if(keeper)green=mix(vec3(.179,.139,.081),vec3(.092,.231,.111),jade);
    else green=mix(green,albedo, .33);
    vec3 light=green+vec3(.188,.138,.062)*gold;
    float copper=visible*smoothstep(.014,.126,mirror.r-mirror.g);
    float sunset=smoothstep(.063,.291,mirror.r);
    vec3 tint=mirror*vec3(.83,.81,.728);
    if(keeper){
      float opening=pool*run;
      float surface=.53*breeze+.62*cuts.x+.233*wind+.46*burr.x+.31*tooth.x+.21*surge;
      float rust=warm*(.149+.851*smoothstep(-.092,.231,surface));
      float copperLight=clamp(.858*rust+.741*copper,0.,.967);
      // Let the opening in the canopy show as a green run behind the
      // offering. A warmer second ink skips over the foremost strokes.
      float straw=smoothstep(.067,.427,.37*tear+.54*swash.x+.41*burr.x+.69*cuts.y);
      light=mix(green,vec3(.134,.234,.127),.6*opening)+vec3(.151,.081,.029)*straw;
      light=mix(light,vec3(.524,.069,.034),copperLight);
      light+=vec3(.178,.017,.013)*rust+vec3(.246,.184,.087)*gilding*barbs;
      light*=.858+.115*close-.086*overhang;
      // Carve away the faces between groups. The dark return carries
      // the same reflection as the crest with only a trace of its hue.
      tint*=.757-.313*warm;
      skim=line*(.398+.376*bandLight+.179*barbs)*(.814+.171*flow+.049*opening);
      skim*=(1.-.836*missed)*(1.-.341*overhang);
      skim*=1.-.156*warm-.263*trough;
      skim*=1.-.382*min(1.,shade);
    }
    if(deer) light+=vec3(.47,.291,.081)*gleam*gold;
    float glancing=1.-clamp(abs(cameraPosition.y-vInkWorld.y)/dist,.0,1.);
    float silver=visible*(.211+.583*glancing*glancing+.218*sunset);
    vec3 bottom=vec3(.0013,.0018,.0013)+green*(.007+.008*flow);
    if(keeper)bottom+=green*(.001+.006*pool);
    bottom*=1.-.781*min(1.,shade);
    vec3 water=bottom+light*skim+silver*tint*(.028+1.04*skim);
    vec3 flare=deer ? vec3(.671,.394,.114):vec3(.494,.389,.199);
    if(keeper){
      // Narrow rust and brass seams connect the hand to its reflection.
      // Reserve the brightest copper for the two actual contact points.
      flare=mix(vec3(.236,.229,.112),vec3(.412,.067,.036),warm);
      float fleck=.178+.822*barbs;
      water*=1.-.361*min(1.,abs(curving));
      water+=mix(flare,vec3(.421,.316,.128),gilding)*rim*(.09+.53*fleck);
      water+=flare*(braid*(.078+.458*fleck)+crest*(.231+.751*fleck));
      water+=vec3(.242,.011,.004)*warm*skim*(.209+.941*barbs);
      water+=vec3(.027,.055,.016)*pool*skim*(.51+.58*bandLight);
      water+=vec3(.056,.009,.007)*warm*crest*(.5+.5*flow);
    } else {
      water*=1.-.519*min(1.,abs(curving));
      water+=flare*rim*(.094+.658*edgeLight*skipped);
      water+=mix(vec3(.641,.126,.042),flare,.78*edgeLight)*braid*(.018+.193*edgeLight*skipped);
      water+=flare*crest*(deer?.108+.496*edgeLight*skipped:.033+.413*edgeLight*skipped);
    }
    return max(vec3(.0),water);
  #endif
`
