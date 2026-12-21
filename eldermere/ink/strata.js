// A blunt tool skips on coarse stone. Short, opposing cuts break up the
// main bedding planes. Mud and gravel have their own much flatter grain.
export const strata = /* glsl */ `
  #ifdef ELDERMERE_TERRAIN
  // Hold fast to the earth. Blend the pressure of neighbouring sizes
  // instead of stretching the drawing as the camera changes its pitch.
  vec3 groundStrokes(vec2 uv,vec2 bed) {
    vec2 depth=vec2(dFdx(bed.y),dFdy(bed.y));
    float across=length(vec2(dFdx(bed.x),dFdy(bed.x)));
    float size=clamp(log2(max(.125,inkPitch*max(length(depth)*239.,across*51.))),-3.,4.);
    vec2 scale=exp2(-floor(size)*vec2(.63,1.));
    vec2 stretch=vec2(.646,.5);
    vec2 a=dFdx(bed)*scale,b=dFdy(bed)*scale;
    vec3 cut=textureGrad(inkStrokes,uv*scale,a,b).rgb;
    vec3 second=textureGrad(inkStrokes,uv*scale*stretch,stretch*a,stretch*b).rgb;
    return mix(cut,second,smoothstep(.167,.841,fract(size)));
  }
  float footpath(inout vec3 colour, vec3 n, float existing, float tone,
                 float bend, float tear, float dry, float wash) {
    vec3 p=vPlate/(8.1*inkStyle.y);
    float woodland=inkBasin.w;
    float crossing=smoothstep(.07,.84,inkDistrict.y);
    float hill=smoothstep(.11,.71,1.-abs(n.y));
    float field=sin(.92*p.x+.337*p.z+.63*bend);
    vec2 gravel=texture2D(inkPlate,p.xz*vec2(.177,.347)).ag-.5;
    float drift=texture2D(inkPlate,p.xz*vec2(.041,.12)+vec2(.017*field,0.)).a-.5;
    float dust=.49*wash+.48*gravel.x+.37*dry+.37*tear;
    float scuff=smoothstep(-.132,.281,dust+.39*gravel.y-.24*bend);
    float moss=smoothstep(-.16,.277,.47*drift+.73*bend+.53*tear+.23*wash);
    float first=p.z+.118*p.y+.067*p.x+.093*field+.119*bend+.061*drift+.037*tear;
    float cleft=p.x+.57*p.y-.189*p.z+.14*bend+.087*drift;
    float fill=.247+.259*tone+.332*drift+.146*gravel.y+.37*dust;
    float furrow=1.-cutAtScale(first,fill,.283,.236*gravel.x+.17*tear+.218*wash,-3.,p.z+.118*p.y+.067*p.x);
    float rocks=1.-cutAtScale(cleft,.29+.33*scuff+.37*dust,.277,.19*wash+.29*drift,-3.,p.x+.57*p.y-.189*p.z);
    float chip=smoothstep(-.023,.291,.673*gravel.x+.727*drift-.119*field+.314*bend);
    float bank=mix(furrow,rocks,.103*scuff+.624*hill+.261*chip*(1.-hill));
    float stroke=mix(existing,bank,.297+.104*woodland+.114*crossing+.128*hill);
    stroke+=.197*dust+.154*gravel.y+.047*(1.-scuff)+.064*(.47-moss);
    // Leave the worn road warm. Isolated mossy pockets cool as
    // the shallow furrows climb the bank towards the roots.
    float lane=woodland*(1.-hill);
    float flint=smoothstep(-.059,.183,.53*dust+.73*gravel.x-.416*drift+.48*wash);
    stroke+=lane*(.061-.072*flint+.274*gravel.x+.139*chip*tear);
    colour*=mix(vec3(1.),vec3(.66,.703,.747),lane);
    colour+=vec3(.038,.052,.024)*lane*flint*scuff;
    colour+=vec3(.042,.081,.041)*moss*(.17+.69*hill)*woodland;
    colour*=mix(vec3(1.),vec3(.778,.909,.913),crossing);
    colour+=vec3(.071,.033,.011)*scuff*crossing;
    // Short shallow scratches in the clay. Moist soil stays warm where
    // the light gets through. At either edge the growth creeps back in.
    float glen=woodland*(1.-smoothstep(22.,42.,-vInkWorld.z))*(1.-smoothstep(4.,14.,vInkWorld.z));
    if(glen>.0001) {
      vec3 q=vInkWorld;
      vec2 clay=q.xz+q.y*vec2(.29,.18);
      float rise=q.z+.27*sin(q.x*1.09-q.z*.238);
      float walk=q.x+.29*sin(rise*.64-.036)+.328*sin(rise*1.036+.31)-.26;
      walk+=.429*smoothstep(.97,2.53,q.z)-.516*smoothstep(-1.8,-.478,q.z)*(1.-smoothstep(.79,1.84,q.z));
      float crushed=smoothstep(-.23,.31,.49*drift+.38*bend+.39*tear+.26*wash);
      float thread=sin(7.55*clay.x+1.65*clay.y+2.71*drift);
      float lichen=smoothstep(.218,1.396,abs(walk)+.236*drift+.28*tear+.29*(crushed-.5));
      float grove=smoothstep(2.86,9.7,-q.z+.42*q.x+.656*bend);
      float pit=smoothstep(-.062,.262,.51*gravel.x+.497*gravel.y+.43*wash+.25*tear);
      float toe=smoothstep(.73,2.98,q.z);
      float key=.5+.5*sin(.93*rise-.897*clay.x+1.13*drift+.391*bend);
      float lit=clamp(.732+.369*key-.287*crushed-.206*lichen+.109*pit-.16*toe,.02,1.1);
      float worn=(1.-smoothstep(.44,1.72,abs(walk)+.54*drift+.46*tear))*(1.-grove);
      float stain=smoothstep(-.114,.364,.79*drift+.337*gravel.y+.214*wash+.19*thread);
      float pressed=smoothstep(-.17,.24,.61*gravel.x+.46*tear+.149*thread);
      // Small rills run across the slope, with paired rises where the
      // sandstone crumbles. Break the long comb of light across the path.
      vec2 r=vec2(.776,.098)*clay;
      float swale=.0131*sin(3.826*q.x-1.23*q.z+.433*drift)+.018*sin(2.721*q.x+1.399*q.z+1.237*bend);
      r.y+=.642*swale;
      float nib=sin(14.32*q.x+6.722*q.z+1.72*drift+.473*thread);
      float swell=sin(17.08*q.z-8.894*q.x+2.41*wash+1.17*stain);
      vec2 arc=vec2(.039*bend+.011*tear,.0023*thread+.0068*bend+.0053*drift+.00213*wash+.00137*tear);
      arc.y+=.0039*sin(4.58*clay.x-5.7*clay.y+.839*field);
      arc.y+=.00203*nib+.0013*swell+.0025*gravel.y;
      arc.x+=.021*stain+.037*pit;
      vec3 strokes=groundStrokes(r+arc,r);
      float scar=strokes.b*(.421+.579*pit);
      float varnish=smoothstep(.111,.822,strokes.r+.14*dust+.049*thread-.289*scar);
      float scratch=mix(strokes.r,varnish,.512);
      float burr=smoothstep(.22,.667,.338*nib+.223*swell+.27*stain+.448*gravel.y);
      float peel=clamp(.058+.19*burr+.362*scar+.167*lichen+.234*chip,.013,.731);
      float dashes=mix(.784-.672*scratch+.127*dust+.146*gravel.y+.041*stain-.052*pressed,stroke,.943*peel);
      dashes+=.19*(.61-lit)+.081*crushed-.071*worn+.159*toe+.014*stain;
      // Catch a little flint in the hollow of a scrape. Only its lip
      // is touched, with the two sides of the nick in different ink.
      float glint=smoothstep(.419,.887,strokes.b+.227*strokes.g+.184*gravel.y)*(1.-.5*lichen);
      float grit=smoothstep(.741,.95,strokes.g+.27*strokes.b-.117*strokes.r)*(.37+.63*pressed);
      dashes-=.177*glint+.116*grit-.088*burr;
      dashes+=.036*nib-.051*swell+.076*stain-.012;
      vec3 clayLight=vec3(.271,.084,.032)*(.439+.74*lit+.21*pit);
      vec3 leaf=mix(vec3(.114,.081,.039),vec3(.082,.107,.046),grove);
      vec3 earth=mix(leaf,clayLight,.047+.911*worn+.31*(1.-grove)*(1.-worn));
      earth=mix(earth,vec3(.206,.137,.059),.398*scar+.251*glint);
      earth*=.648+.386*lit+.341*gravel.x+.182*drift+.043*stain+.067*nib;
      earth+=vec3(.078,.06,.037)*grit;
      float here=glen*smoothstep(.76,.95,abs(n.y));
      earth*=mix(vec3(.895,.914,.926),vec3(.863,.798,.913),lichen);
      stroke=mix(stroke,dashes,here);
      colour=mix(colour,earth,here*.891);
    }
    // A different grain on the hard landing. The scoring runs from
    // step to step, fading in the moss rather than crossing square
    // flags at a fixed interval.
    float landing=inkBasin.y*smoothstep(61.5,64.4,vInkWorld.x)*(1.-smoothstep(69.,72.,vInkWorld.x));
    landing*=1.-smoothstep(2.03,5.49,abs(vInkWorld.z+131.1));
    if(landing>.001) {
      vec3 q=vInkWorld;
      vec2 base=vec2(.743*q.z,.218*q.x+.092*q.y);
      vec2 offset=vec2(.059*bend,.012*tear+.021*drift+.013*gravel.x+.009*bend+.014*field);
      vec3 tool=groundStrokes(base+offset,base);
      float split=smoothstep(.283,.759,.51*chip+.31*tool.b+.411*moss+.39*tear);
      float chalk=smoothstep(.147,.986,scuff+.472*gravel.x+.179*tear);
      float etch=1.01-.736*tool.r-.321*tool.b+.149*wash+.193*gravel.y-.221*chalk;
      stroke=mix(stroke,etch,landing*.839);
      vec3 clay=mix(vec3(.159,.07,.018),vec3(.113,.148,.052),split)*(.521+.773*chalk+.421*tool.b);
      colour=mix(colour,clay+colour*.326,landing*.931);
    }
    return stroke;
  }

  float chisel(inout vec3 colour,vec3 n,float old,float high,float tone,float dist,
               float bend,float tear,float dry,float wash) {
    vec3 p=vPlate/(8.1*inkStyle.y);
    float masonry=inkFinish.z==8.?1.:0.;
    float stepFace=smoothstep(.37,.829,abs(n.y));
    float approach=1.-smoothstep(36.,94.,dist);
    float forest=inkBasin.w;
    float bridge=smoothstep(.07,.82,inkDistrict.y);
    float cellar=inkBasin.y;
    float amber=inkBasin.x;
    // Width and pressure follow the small chips. Keep only the larger
    // irregularities in the axis, so the grooves stay crisp in motion.
    vec2 at=p.xz+vec2(-.48,.63)*p.y;
    float dust=texture2D(inkPlate,at*.297).a-.5;
    vec2 scratch=texture2D(inkPlate,at*.102).ab-.5;
    float nick=.49*dry+.48*dust+.34*wash+.38*scratch.y;
    float pit=smoothstep(-.02,.28,dust+.279*dry-.39*tear+.21*bend);
    float broken=.51*scratch.x+.29*bend+.31*wash-.19*dry;
    float slope=.053*vPlateNormal.x-.081*vPlateNormal.z;
    float sweeps=.081*sin(.716*p.x-.41*p.z+1.32*p.y+.26*bend);
    // A chip can bend a cut without changing the spacing of an entire
    // course. Derive the footprint from the undisturbed stone underneath.
    float bed=p.y+.08*p.z-.031*p.x;
    float plane=bed+.042*bend+.023*tear+.014*scratch.x;
    plane+=(1.-.83*masonry)*(sweeps+.54*slope+.06*bend+.046*tear);
    float upright=p.x+.61*p.z+.191*p.y;
    float seam=upright+.062*tear+.17*bend+.47*slope;
    float weather=smoothstep(-.287,.341,broken+.17*tear+.23*high);
    float light=clamp(.48*high+.23*weather+.43*tone+.11*stepFace,.0,1.);
    float width=.106+.328*light+.071*masonry+.133*pit+.348*nick+.247*broken;
    float course=1.-cutAtScale(plane,width,.279,.15*nick+.14*wash-.083*scratch.x,-3.,bed);
    float split=1.-cutAtScale(seam,.087+.291*light+.37*nick+.31*weather,.259,.16*dust+.11*scratch.y,-3.,upright);
    float crosscut=smoothstep(-.06,.31,.48*bend-.34*scratch.x+.59*tear-.16*wash);
    float tilt=mix(.147+.393*crosscut,.106+.229*crosscut,masonry);
    tilt+=stepFace*.181;
    float chip=mix(course,split,tilt)+.267*nick+.044*(1.-weather);
    chip+=.071*crosscut-.071*pit-.068*high;
    colour*=1.+.25*approach*pit;
    float mortar=0.;
    #ifdef USE_MAP
      if(masonry>.5) {
        // The same atlas controls pigment, mortar shadow and the lip
        // just above a joint, so a tool mark cannot bridge two blocks.
        float stone=texture2D(map,vMapUv).g;
        mortar=1.-smoothstep(.081,.351,stone);
        float lip=smoothstep(.69,.949,stone)*(1.-mortar);
        chip+=.346*mortar-.12*lip;
        colour*=.84+.163*lip+.148*weather-.56*mortar;
        colour+=vec3(.066,.047,.026)*lip*(.31+.67*pit);
      }
    #endif
    // Keep the portico and the blind arch dark. The occasional fleck
    // of moss sits on a horizontal chipped edge, never across the void.
    float near=approach*(1.-inkLoft.x);
    float strength=near*(.391+.162*masonry+.068*stepFace);
    strength*=1.-.68*inkDistrict.x;
    float grain=mix(old,chip,strength);
    #ifdef USE_MAP
      if(inkFinish.z==15.) {
        // The schist atlas carries the local bedding plane, iron stains
        // and the losses in each vein. Incisions stop at a fracture.
        vec3 quartz=texture2D(map,vMapUv).rgb;
        float crack=1.-smoothstep(.413,.751,quartz.g);
        float seamLight=smoothstep(.829,.985,quartz.g);
        float rust=smoothstep(-.043,.061,quartz.r-quartz.b);
        vec2 slide=vMapUv;
        float form=.017*sin(6.91*slide.x+3.07*slide.y+.461*bend)+.016*bend+.009*tear;
        float bed=slide.y+.073*slide.x+form;
        float shear=slide.x-.147*slide.y+.389*form+.011*scratch.x;
        float lift=.13*seamLight+.086*stepFace-.124*crack;
        float plate=1.-openCut(bed,.149+.271*light+.498*nick+.129*weather+lift,.297,.194*dry+.31*dust,-3.);
        float facet=1.-openCut(shear,.119+.273*light+.367*broken+.147*pit+lift,.321,.34*dust+.24*wash,-3.);
        float rock=mix(plate,facet,.127+.546*crosscut+.123*pit);
        float faceWeight=near*(.196+.156*bridge+.124*forest+.071*stepFace);
        grain=mix(grain,rock+.153*nick+.126*broken+.039*pit-.029*high,faceWeight);
        grain+=near*(.314*crack+.137*nick+.07*(.5-seamLight));
        colour*=1.-near*(.319*crack+.106*bridge);
        colour*=mix(vec3(1.),mix(vec3(.772,.898,.962),vec3(1.023,.938,.846),rust),near);
        colour+=near*vec3(.07,.084,.069)*seamLight*pit*light;
        // Inset keystones at the mouth of the weaver's vault. Follow
        // the two radial centres used by the original Gothic arch.
        if(bridge>.001) {
          vec2 arc=vec2(abs(vInkWorld.x)+.334,max(.0,vInkWorld.y-6.98));
          float radius=length(arc);
          float lip=1.-smoothstep(.074,.157,abs(vInkWorld.z+83.981));
          lip*=smoothstep(3.964,4.041,radius)*(1.-smoothstep(4.414,4.534,radius));
          lip*=smoothstep(6.54,7.85,vInkWorld.y)*bridge;
          float angle=atan(arc.y,arc.x);
          float phase=14.114*angle;
          float joint=abs(fract(phase)-.5);
          float bedrock=1.-smoothstep(.092,.233,abs(radius-4.119+.041*bend));
          float stoneEdge=smoothstep(.311,.463,joint);
          float dent=texture2D(inkPlate,vInkWorld.xy*vec2(.119,.226)).a-.5;
          float block=sin(floor(phase)*91.627+.282);
          float planeLight=.216+.187*bedrock+.173*weather+.17*pit+.127*stoneEdge+.47*dent+.127*block;
          float chiselling=1.-openCut(angle*4.085+.084*bend+.067*tear,planeLight,.308,.344*dust+.197*wash+.173*dent,-3.);
          float join=smoothstep(.416,.496,joint);
          float wear=.31*nick+.17*broken+.181*crack-.127*dent;
          grain=mix(grain,chiselling*.717+grain*.199+wear+.564*join,lip);
          vec3 patina=vec3(.349,.215,.094)*(.551+.279*bedrock+.22*pit+.204*weather+.133*block);
          colour=mix(colour,.596*colour+patina+.057*stoneEdge,lip);
        }
      }
    #endif
    float material=smoothstep(.006,.08,dot(colour,vec3(.3,.6,.1)));
    // Rushes of vermilion follow the bedding of the ironstone.
    // Where the water has washed the foot of the ledge leave dark
    // mineral veins under a short warm lip. These cuts turn round
    // the near and far banks with the face of the rock.
    if (amber>.001 && inkFinish.z==15.) {
      vec3 q=vInkWorld;
      float cutback=1.-smoothstep(18.,31.,length(q.xz-vec2(46.,-132.)));
      float dryBank=smoothstep(-2.026,-1.823,q.y+.127*bend+.153*dust);
      float key=smoothstep(-.459,.63,n.y-.247*n.x+.14*n.z+.183*tear);
      float iron=amber*near*cutback*dryBank*material;
      vec2 redBed=vec2((q.x*.48+.29*q.z),q.y*.361+.026*q.x-.032*q.z);
      float drape=sin(1.79*q.x+.146*q.y+.93*q.z+.38*bend);
      vec2 registerPoint=redBed+vec2(.034*wash+.019*tear,.017*bend+.0091*tear+.029*drape);
      vec3 tool=groundStrokes(registerPoint,redBed);
      float opening=.107+.748*weather+.204*pit+.237*light+.307*stepFace+.258*key;
      float fleck=smoothstep(.637,.94,tool.g+.293*tool.b+.327*scratch.y);
      float lift=smoothstep(-.117,.237,.42*scratch.x+.31*dust+.219*tear+.217*broken+.217*drape);
      float slash=1.242-1.033*tool.r-.172*fleck+.214*nick-.154*stepFace+.046*(1.-pit);
      grain=mix(grain,slash,iron*(.438+.314*lift));
      grain+=iron*(.186*nick+.141-.093*key+.211*broken+.077*(1.-lift)-.043*stepFace);
      vec3 earth=mix(vec3(.071,.018,.022),vec3(.344,.043,.046),.43*lift+.159*light+.243*key+.127*pit);
      vec3 ochre=vec3(.104,.068,.046)*fleck*lift;
      colour=mix(colour,colour*vec3(.327,.231,.238)+earth*opening+ochre,iron);
    }
    // The west wall of the cloister is chipped sandstone. Keep the
    // hand of the stonecutter different from the stitch on the robe.
    if(inkDistrict.x>.001 && vInkWorld.x<.01 && vInkWorld.z> -58.53 && vInkWorld.z< -55.714) {
      vec3 q=vInkWorld;
      vec2 centre=q.xy-vec2(-3.412,5.921);
      vec2 side=vec2(centre.x,max(.0,centre.y)*1.141);
      float edge=1.-smoothstep(.104,.216,abs(q.x+.904));
      float radius=length(side);
      float lit=1.-smoothstep(.193,.518,abs(radius-1.214));
      float stone=near*inkDistrict.x*max(edge,lit)*smoothstep(4.09,4.281,q.y)*smoothstep(-57.32,-56.55,q.z);
      float crown=1.112*atan(side.y,max(.01,abs(side.x)))+min(.0,centre.y);
      float course=mix(crown,q.y-.039*q.x,edge);
      float angle=mix(radius,q.x,edge);
      vec2 bed=vec2(3.74*angle+.643*q.z,1.27*course+.37*q.z);
      float whorl=sin(16.574*q.y+21.611*q.x+8.31*q.z+.886*dry);
      vec2 change=vec2(.113*bend+.181*scratch.y,.029*scratch.x+.021*bend+.009*whorl+.006*tear);
      vec3 chip=groundStrokes(bed+change,bed);
      float pit=smoothstep(.073,.438,.196*whorl+.579*scratch.y+.49*dust+.396*tear+.266*bend);
      float frost=smoothstep(.558,.879,chip.b+.216*chip.g+.071*whorl+.237*scratch.y);
      float stoneStroke=1.154-.893*chip.r-.194*chip.b+.218*pit+.21*broken+.236*nick-.197*frost;
      grain=mix(grain,stoneStroke,stone*.724);
      vec3 back=vec3(.152,.036,.046)*(.29+.51*light+.273*weather);
      vec3 brown=vec3(.272,.109,.032)*frost*weather;
      colour=mix(colour,colour*(.319+.284*chip.g+.24*scratch.y)+back+brown,stone);
    }
    if(cellar>.001) {
      // The hermitage is cut into dark slate. Leave the vertical
      // risers warm and allow a low flash of jade over the treads.
      vec3 q=vInkWorld;
      float slant=smoothstep(-2.344,-1.8,q.y)*(1.-smoothstep(-.614,.14,q.y));
      float treads=cellar*near*slant*stepFace*material;
      float rain=sin(2.131*q.z+.48*q.x+.417*tear);
      vec2 foot=vec2(.778*q.z,.72*(q.x+.074*q.y));
      vec3 clay=groundStrokes(foot+vec2(.033*dry+.014*wash,.011*bend+.009*scratch.y+.014*rain),foot);
      float grit=clay.b*(.337+.683*weather);
      float slate=.967-.826*clay.r+.258*nick+.222*broken-.131*pit+.213*dry;
      float coping=1.-smoothstep(.046,.231,fract((q.x-66.698)*2.898+.013*scratch.x));
      float drop=smoothstep(.183,.39,clay.g+.167*dry);
      float lime=treads*coping*drop;
      colour+=vec3(.039,.117,.054)*lime;
      grain-=.119*lime;
      grain=mix(grain,slate,.448*treads);
      colour=mix(colour,colour*vec3(.427,.654,.619)+vec3(.031,.086,.054)*(.088+.37*light+.36*grit),treads);
    }
    colour*=1.-.207*near*crosscut;
    colour*=mix(vec3(1.),vec3(.689,.841,.798),near*cellar);
    colour+=near*vec3(.081,.143,.047)*weather*stepFace*material*(.28+.63*bridge+.51*forest);
    colour+=near*vec3(.154,.047,.019)*amber*material*pit*(.26+.69*light);
    colour*=mix(vec3(1.),vec3(.766,.808,.929),bridge*near);
    #ifndef USE_MAP
      // The banks in the old wood have long, wind-combed moss
      // growing down the landward face. Let those fibres run together
      // around each shoulder, with small interruptions of bare soil.
      float glen=forest*(1.-smoothstep(19.,34.,-vInkWorld.z))*(1.-smoothstep(5.,11.,vInkWorld.z));
      if(glen>.001) {
        vec3 tree=vInkWorld;
        float left=1.-smoothstep(-1.,1.,tree.x);
        vec2 rock=vGouge;
        float scarp=step(1.99,rock.x)*step(rock.x,3.01);
        rock.x-=2.*scarp;
        float spread=smoothstep(.0021,.079,rock.y);
        float sweep=sin(rock.x*18.85+rock.y*6.18+.451*bend);
        float flow=5.97*tree.y+2.77*tree.z+.73*sin(2.6*tree.y+3.24*tree.z);
        float wave=sin(flow+.49*sweep)+.377*cos(1.716*flow+.41*tear);
        vec2 axis=vec2(.731*rock.y,.648*rock.x-.187*rock.y);
        vec2 warp=vec2(.033*bend+.0061*wave,.0129*sweep+.0117*bend+.0048*tear+.0029*scratch.x+.0055*wave);
        vec3 tuft=groundStrokes(axis+warp,axis);
        float bloom=smoothstep(-.292,.27,.5*bend+.33*scratch.x+.295*tear+.174*sweep+.222*dust);
        float give=smoothstep(-.283,.832,.531*n.y+.57*(left*2.-1.)*n.x+.31*n.z+.31*broken);
        float body=clamp(.63*give+.256*bloom+.214*high,.0,1.);
        float cut=1.04-1.04*tuft.g+.193*tuft.b+.261*scratch.x-.13*pit+.177*nick;
        float clump=smoothstep(-.224,.37,.166*wave+.563*bend+.291*tear+.241*scratch.y);
        float shadow=smoothstep(.062,.33,dot(colour,vec3(.26,.63,.11)));
        cut+=.413*(.484-body)+.083*(1.-left)+.236*(1.-bloom)+.141*(.61-clump)-.174*shadow;
        float graze=smoothstep(.33,.93,tree.y+.23*tear);
        vec3 leaf=vec3(.131,.15,.084);
        vec3 peat=vec3(.231,.114,.059);
        vec3 moss=mix(peat,leaf,.29+.33*left+.317*bloom);
        moss*=.173+1.164*body+.217*pit;
        moss*=.45+.721*clump+.359*shadow;
        moss+=vec3(.064,.053,.036)*tuft.b*bloom;
        float strength=glen*min(1.,spread*.78+.141);
        grain=mix(grain,cut,strength*mix(.56,.971,graze));
        colour=mix(colour,moss,glen*(.47+.327*graze));
        colour*=1.-glen*(.31-.22*left);
        colour+=vec3(.062,.111,.071)*glen*left*clump*graze;
        if(scarp>.5){
          // Cast a dark shelf beneath projecting lips. The little
          // hooks of moss at their edges catch a blade of cool light.
          float shelf=smoothstep(-.13,.538,.73*n.y+.34*n.z+.41*bend+.261*wave+.291*tear);
          float lip=clamp(.41+.27*give+.61*clump-.411*(1.-shelf)+.211*scratch.x,.0,1.);
          float cracks=smoothstep(.123,.372,.31*scratch.x+.24*clump+.615*tear+.27*dust);
          float soft=clamp(.42+.38*n.x+.217*n.y+.143*shelf+.233*tear,.0,1.);
          float pip=tuft.b+.461*tuft.r+.096*nick;
          float hungry=smoothstep(.097,.321,.38*scratch.x+.317*dry+.219*tear+.157*wave);
          float satin=.414*tuft.g+.54*tuft.r+.122*pip;
          float dew=smoothstep(.724,.925,tuft.b+.244*tuft.g+.211*scratch.y+.134*wave);
          float mossTip=smoothstep(.671,.876,tuft.r+.29*tuft.g+.127*bend)*shelf;
          float carved=1.19-1.261*satin+.277*cracks+.28*nick+.362*dry+.459*(.585-lip)-.074*hungry;
          carved+=.127*(1.-soft)-.116*pip-.32*dew-.211*mossTip;
          float trim=1.-cutAtScale(rock.x-.236*rock.y+.012*bend+.0074*wave,.354+.24*lip+.117*tuft.g+.26*scratch.x-.318*cracks,.303,.272*tear+.23*scratch.x,-3.,rock.x-.236*rock.y);
          carved=mix(carved,trim,.228+.187*shelf)+.058*(1.-shelf)+.047*cracks;
          grain=mix(grain,carved,.873*glen);
          vec3 under=mix(vec3(.133,.101,.079),vec3(.131,.176,.109),.473+.473*bloom);
          under*=.18+.552*lip+.303*hungry+.247*soft;
          under+=vec3(.087,.142,.065)*(.19+.81*soft)*tuft.g*clump;
          under+=vec3(.159,.17,.094)*(dew+.343*mossTip);
          colour=mix(colour,under,glen*.829);
        }
      }

      // Each fallen stone is charted around its own crown. The short
      // cuts of the lichen climb its sides and fall away in patches.
      if (bridge>.001) {
        vec2 rock=vGouge;
        float chart=smoothstep(.00002,.00024,fwidth(rock.x)+fwidth(rock.y));
        float crown=smoothstep(.349,.635,rock.y+.101*tear+.089*bend);
        float cover=bridge*near*chart*crown*smoothstep(-84.8,-83.4,vInkWorld.z);
        float tuftNoise=texture2D(inkPlate,rock*vec2(2.,.718)).a-.5;
        float angle=6.2831853*rock.x;
        float tufts=sin(5.*angle+rock.y*8.63+.371*bend);
        float band=sin(3.*angle-rock.y*4.83+.431*tear);
        float clump=smoothstep(-.08,.36,.171*tufts+.157*band+.463*scratch.x+.37*bend+.51*dust+.39*tuftNoise);
        float ridge=smoothstep(-.17,.48,rock.y-.621+.18*stepFace+.13*light+.213*band+.164*tufts);
        float curl=rock.y+.017*tufts+.029*band+.027*bend+.022*tear;
        float slip=.32*dust+.37*scratch.x+.261*dry;
        float opening=.087+.143*light+.168*clump+.124*ridge+.537*nick+.283*scratch.x+.56*tuftNoise;
        float rake=1.-openCut(curl,opening,.311,slip,-3.);
        float hair=1.-openCut(rock.x+.091*rock.y-.003*tufts+.013*bend+.009*tear,
                             opening-.129+.211*pit,.32,.367*dry+.291*wash+.27*tuftNoise,-3.);
        float scale=mix(rake,hair,.161+.396*clump+.131*pit);
        // Interrupted crescent strokes grow up the shaded face of the
        // rock. Break at the low edge and catch a glint on each tip.
        vec2 stem=vec2(.64*rock.x,.47*rock.y);
        vec2 sway=vec2(.037*bend+.013*tufts,.016*band+.008*tear+.012*bend);
        vec3 pad=groundStrokes(stem+sway,stem);
        float mint=smoothstep(.373,.771,pad.g+.31*pad.b+.096*tufts+.134*scratch.x);
        float glaze=clamp(mint*(.63+.434*clump+.236*pit),0.,1.);
        float mossCuts=.9-.723*pad.r-.193*glaze-.214*ridge+.123*scratch.x+.136*nick;
        scale=mix(scale,mossCuts,.396+.231*clump);
        float spot=.186-.077*ridge-.117*clump+.181*nick+.193*scratch.y-.284*tuftNoise;
        grain=mix(grain,scale+spot-.063*glaze,.726*cover);
        float tuft=clump*(.193+.651*ridge+.22*pit);
        vec3 moss=colour*vec3(.601,.736,.701);
        moss+=vec3(.141,.228,.112)*tuft+vec3(.281,.177,.078)*pit*(1.-clump);
        moss+=vec3(.061,.122,.051)*glaze*(.44+.67*tuft);
        colour=mix(colour,moss,cover);
      }
    #endif
    float land=cellar*(1.-smoothstep(-.088,.178,vInkWorld.y))*smoothstep(66.21,67.53,vInkWorld.x);
    grain+=land*(1.-stepFace)*.231;
    // At the ascent to town the slate has split vertically. The lower
    // grooved faces catch blue-green reflected light between the steps
    // and the cliff, with warmer marks on the sunward facets.
    vec3 cliff=vInkWorld;
    float ledge=smoothstep(3.84,5.67,cliff.x)*(1.-smoothstep(18.,21.69,cliff.x));
    ledge*=smoothstep(176.,180.,-cliff.z)*(1.-smoothstep(187.,191.,-cliff.z));
    ledge*=smoothstep(.6,3.01,cliff.y)*(1.-masonry)*near;
    float shearing=.52*sin(1.71*p.z+.98*p.x+.37*p.y+1.92*bend)+.27*sin(2.89*p.z+.77*p.y);
    float vein=smoothstep(-.23,.57,.44*bend+.51*tear+.13*dust+.267*n.x+.19*high+.233*shearing);
    float reflected=smoothstep(-.42,.83,-n.x+.46*n.y+.31*scratch.x);
    vec3 slate=mix(vec3(.047,.108,.083),vec3(.196,.108,.054),reflected*weather);
    slate*=.158+.51*vein+.33*high+.19*pit;
    colour=mix(colour,.184*colour+slate,ledge);
    float fissure=mix(split,course,.078+.551*crosscut+.136*pit);
    grain=mix(grain,fissure+.067-.09*vein+.31*nick+.19*broken+.144*shearing,ledge);
    return grain;
  }
  #endif
`
