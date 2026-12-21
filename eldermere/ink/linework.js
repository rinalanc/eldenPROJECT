import { strata } from './strata.js'
import { portrait } from './portrait.js'

// Pressure varies along each cut. The widest silver highlights follow
// the turn of the model, and the broken ends stay attached as it moves.
export const incisions = /* glsl */ `
  #ifdef ELDERMERE_ENGRAVED
  uniform float inkImpression;
  ${portrait}
  ${strata}

  #if !defined(ELDERMERE_TERRAIN) && !defined(ELDERMERE_ACTOR) && !defined(ELDERMERE_WATER)
  // A row of sweeping lines defines the dome. Downhill lines can
  // join, taper apart and cross, while staying fixed in the surface.
  float fluting(vec2 opening, float width, float curve, float press) {
    vec2 du=vec2(dFdx(opening.x),dFdy(opening.x));
    float level=clamp(log2(.301/(88.*inkPitch*max(.000002,length(du)))),0.,6.);
    float pow2=exp2(floor(level));
    vec2 uv=vec2(opening.y*.536,opening.x+curve);
    vec2 scale=vec2(.893*exp2(.63*floor(level)),pow2);
    vec2 dx=dFdx(opening.yx)*scale*vec2(.536,1.);
    vec2 dy=dFdy(opening.yx)*scale*vec2(.536,1.);
    vec2 tool=uv*scale+vec2(.014*press,.0037*press);
    float gouge=textureGrad(inkStrokes,tool,dx,dy).a;
    vec2 stepUp=vec2(1.548,2.);
    float other=textureGrad(inkStrokes,tool*stepUp,dx*stepUp,dy*stepUp).a;
    float line=mix(gouge,other,smoothstep(.138,.842,fract(level)));
    return clamp(.997-line-(width-.486)*.751,.0,1.);
  }
  #endif

  // Fine cuts in the shadow, held longer on the ridges. A few of the
  // secondary cuts survive as tiny burrs across the primary stroke.
  float edition(inout vec3 paper, float count, vec3 n, float edge, float high,
                float tone, float dist, float bend, float tear, float dry,
                vec3 grain, vec2 coords, vec3 albedo) {
    float profile=inkFinish.z;
    float face=inkFinish.w;
    float arch=inkDistrict.x;
    float bridge=smoothstep(.079,.818,inkDistrict.y);
    float pool=inkBasin.x;
    float hermit=inkBasin.y;
    float crest=inkBasin.z;
    float forest=inkBasin.w;
    float wash=texture2D(inkPlate,coords*.043).a-.5;
    float nick=.31*wash+.41*dry+.18*tear;
    float fleck=smoothstep(.041,.29,nick+.153*bend);
    float shortfall=smoothstep(.129,.566,abs(tear)+.25*dry);
    float top=smoothstep(-.26,.79,n.y+.24*tear);
    float side=smoothstep(-.163,.942,dot(n,vec3(-.742,.543,-.31))+.24*bend);
    float engraved=smoothstep(.071,.916,count+.17*nick-.031);
    float ink=engraved;
    vec3 pigment=paper;
    float valleyGreen=smoothstep(.13,.96,high+.31*tear+.18*bend);

    #ifdef ELDERMERE_WATER
      return count; // The lake and rill plates own their entire impression.
    #elif defined(ELDERMERE_ACTOR)
      if(profile==3.){
        // Bright guard hairs lie in short, swept bunches, with the
        // darker velvet showing through whenever a bunch lifts.
        float u=vGouge.x, v=vGouge.y;
        float tip=smoothstep(.012,.159,albedo.g);
        float shine=clamp(.41*side+.42*top+.72*edge,0.,1.);
        float crestLine=sin(25.13274*u+v*6.8+sin(v*5.4));
        float comb=u+.0098*crestLine+.0042*sin(62.83*u+12.1*v);
        float down=texture2D(inkPlate,vec2(1.7*u,.74*v)).a-.5;
        float wisp=texture2D(inkPlate,vec2(3.14*comb,v*1.27)+.04*bend).a-.5;
        float bristle=texture2D(inkPlate,coords*.027).a-.5;
        float lifted=smoothstep(-.097,.214,.31*tear+.83*down+.69*bristle+.23*wash);
        float split=.57*down+.61*wisp+.39*bristle+.18*wash;
        float w=.083+.278*shine+.134*tip+.187*(lifted-.5)+.628*split;
        float hair=carve(comb,w,.302,.47*wisp+.24*down+.37*tear);
        float missed=.162*(1.-lifted)+.115*(1.-shine)+.13*(1.-tip)-.18*edge;
        float inked=mix(hair,engraved,.087+.227*(1.-lifted))+.18*nick+missed;
        ink=mix(ink,inked,bridge);
        vec3 straw=mix(vec3(.129,.186,.087),vec3(.743,.968,.607),tip);
        float gleam=(.347+.579*shine+.48*lifted)*(.56+.74*shine);
        pigment=mix(pigment,(.83*paper+straw*gleam)*(.79+.23*lifted),bridge);
      }else if(profile==4. || (profile==0. && face==-1.)){
        ink=costume(pigment,albedo,n,high,tone,edge,engraved,bend,tear,dry,wash);
      }else if(profile==5.){
        // Follow each pressure pad around the key. The roll is read
        // from the rest normal so the final segment at the wrapped UV
        // seam follows the same arc as its neighbour.
        float u=vGouge.x, v=vGouge.y;
        vec3 eye=normalize(cameraPosition-vInkWorld);
        float facing=abs(dot(n,eye));
        float ridge=smoothstep(-.236,.923,dot(n,vec3(-.54,.744,-.43))+.079*tear);
        ridge=clamp(.617*ridge+.423*facing+.041*tear,.0,1.);
        vec2 pore=texture2D(inkPlate,coords*.152).ba-.5;
        float ridgeTip=texture2D(inkPlate,coords*.416).a-.5;
        float pinch=.62*pore.y+.39*wash+.28*pore.x+.29*tear+.45*ridgeTip;
        if(u>=9.5) {
          // Damp mail is almost black. Each turned link catches a
          // short copper glint on the side that faces the opening.
          float link=smoothstep(.039,.203,albedo.r);
          float catchLight=pow(max(0.,dot(reflect(-eye,n),vec3(-.32,.86,-.374))),6.);
          float flash=link*smoothstep(.301,.81,.54*ridge+.41*high+.27*pinch+.22*edge);
          float cuff=carve(u+.017*sin(v*6.28),.143+.18*ridge+.12*link+.44*pinch,.31,.22*wash);
          pigment=mix(.34*paper,.38*albedo+vec3(.111,.047,.031),link);
          pigment+=vec3(.438,.134,.052)*(flash*.51+.74*catchLight)*link;
          ink=mix(cuff,engraved,.49)+.19*(1.-link)-.131*flash-.24*catchLight*link+.26*nick;
        } else {
          float digit=step(3.5,u);
          float thumb=step(5.5,u);
          float nail=step(7.5,u);
          vec3 p=vPlate/(8.1*inkStyle.y*vec3(1.,inkStyle.z,1.))-.041*vPlateNormal;
          float thenar=1.-smoothstep(.31,1.,length((p-vec3(.212,.588,.079))*vec3(8.1,7.3,6.2)));
          float under=1.-smoothstep(.38,1.07,length((p-vec3(.029,.999,.212))*vec3(6.32,21.,11.)));
          float contact=.34*thenar+.62*under*digit*(1.-thumb);
          float roll=dot(vPlateNormal,vec3(.81,-.31,.45));
          float bow=sin(roll*2.17+v*5.83+.68*thumb);
          float axis=v+.023*roll+.023*bow+.021*bend+.006*tear+.008*sin(v*8.3+6.82*roll);
          axis+=digit*(.016*sin(v*7.19+2.06*vPlateNormal.y)-.034*vPlateNormal.y);
          float tip=smoothstep(.63,.87,v)*digit;
          axis+=tip*(.04*roll-.023*vPlateNormal.z)+.051*digit*vPlateNormal.x;
          // Nail plates use a square chart with V along the finger.
          float crossNail=u-8.5;
          axis=mix(axis,v+.39*crossNail*crossNail+.021*bend,nail);
          float bone=.5+.5*sin(v*19.28+.711*roll);
          float width=.181+.407*ridge+.053*bone+.286*pinch+.139*nick-.154*contact;
          float stroke=carve(axis,width+.063*nail,.343+.032*digit,.39*pinch+.29*wash+.193*tear+.24*ridgeTip);
          float scuff=smoothstep(.123,.39,pinch+.27*dry+.17*bend);
          float shadow=.167*(1.-ridge)+.146*contact+.038*tip-.038*bone;
          ink=mix(stroke,engraved,.062+.224*scuff)+shadow+.174*nick+.146*pore.x;
          vec3 vermilion=mix(vec3(.608,.071,.067),vec3(.771,.124,.08),nail);
          vec3 blush=.59*vermilion+.311*albedo+.184*min(paper,vec3(.624));
          pigment=blush*vec3(1.076,.982,.974)*(.378+.687*ridge+.219*tear-.28*contact);
          pigment+=vec3(.152,.076,.043)*ridge*fleck;
          pigment+=vec3(.18,.079,.026)*smoothstep(.54,.921,n.y+.17*edge+.12*tear)*(.13+.74*fleck);
          ink+=.033*nail+.062*contact-.012*digit;
        }
      }else if(profile==7.){
        // Short arcs travel around the shoulders and wrists. On the
        // underside they break into dots, with just a trace of the
        // red ground visible between the darker deposits of ink.
        vec3 local=vPlateNormal;
        float raised=smoothstep(-.218,.717,dot(n,vec3(-.33,.717,-.56))+.131*bend+.12*tear);
        float skin=smoothstep(.044,.19,albedo.r);
        float horn=smoothstep(.106,.284,albedo.g);
        float turn=dot(local,vec3(.44,.59,-.53));
        float arc=vGouge.y+.057*turn+.018*sin(6.37*turn+vGouge.y*12.19)+.019*bend;
        float ridge=texture2D(inkPlate,coords*.083).a-.5;
        vec2 pock=texture2D(inkPlate,coords*.313).ba-.5;
        // Weathering scales from old, deep creases to small deposits
        // of pigment. Anchor the larger patches in the figure's rest
        // frame so they continue over separate shoulder and neck charts.
        vec2 hide=texture2D(inkPlate,(vPlate.xy+vPlate.z*vec2(.38,-.71))*.031).ab-.5;
        float stain=.71*hide.x+.33*ridge+.38*bend+.24*hide.y;
        float raw=smoothstep(-.122,.251,stain-.18*tear)*(1.-.83*horn);
        float creases=smoothstep(-.092,.141,-abs(.69*ridge+.36*hide.x+.31*tear)+.159-.31*stain);
        float grainy=.62*ridge+.58*pock.y+.29*pock.x+.32*dry+.28*wash;
        float dots=smoothstep(-.096,.223,grainy+.313*tear);
        float gleam=smoothstep(.038,.804,.47*raised+.36*high+.309*edge+.263*horn+.393*grainy);
        // Let light move round the shoulder. A second, scumbled pass
        // across the grain breaks up the long combs on a moving joint.
        float skinLight=smoothstep(-.66,.85,dot(n,vec3(-.71,.68,.26))+.16*stain);
        float marks=carve(arc,.179+.262*gleam+.114*horn+.372*grainy,.306,.238*wash+.248*pock.y+.251*ridge);
        float stubble=carve(vGouge.x+.029*turn-.032*arc,.553+.33*grainy,.296,.394*ridge+.36*pock.y);
        float stipple=mix(marks,max(marks,stubble),.289+.327*raw-.106*horn);
        float pits=mix(engraved,stipple,.291+.216*raised+.203*horn+.217*creases);
        float sponge=smoothstep(-.163,.262,.591*dry+.296*pock.y+.49*hide.y+.291*wash);
        pits=mix(pits,sponge,.311*(1.-horn));
        float buff=pits+.167*(1.-dots)+.14*dry-.094*gleam+.083*(1.-skin)+.146*pock.y;
        buff+=(1.-.71*horn)*(.163*creases-.064+.156*stain+.049*raw);
        ink=mix(ink,buff,.971*hermit);
        vec3 copper=mix(vec3(.249,.095,.043),vec3(.417,.199,.064),horn);
        vec3 red=mix(copper,vec3(.427,.076,.051),.54*raised*(1.-horn));
        pigment=mix(pigment,.62*pigment*vec3(.812,.958,.912)+red*(.112+.56*gleam+.28*dots)*skin,hermit);
        pigment*=mix(vec3(1.),vec3(1.02,.724,.796),hermit*raw);
        pigment+=hermit*vec3(.14,.152,.067)*dots*gleam*(.214+.47*fleck+.221*creases);
        float form=smoothstep(.035,.192,albedo.r)*smoothstep(-.39,.78,.64*raised+.287*n.y-.17*n.x+.13*bend);
        pigment*=mix(vec3(1.),vec3(.523,.668,.653)+vec3(.71,.582,.465)*form,hermit);
        pigment*=mix(vec3(1.),vec3(.792,.839,.812)+vec3(.339,.276,.259)*skinLight,hermit);
        ink+=hermit*(.063-.076*form-.079*skinLight);
        // Very short crossing arcs accumulate on the unlit flank.
        // A print of the weak light bouncing off the stair lets
        // individual muscles emerge without a long glossy highlight.
        float haze=smoothstep(.051,.312,.115*dot(n,vec3(-.27,.57,-.64))+.413*pock.y+.439*ridge+.329*wash+.41*grainy+.162);
        float redEarth=(.161+.546*haze+.273*dots)*(.433+.51*skin);
        vec3 clay=vec3(.319,.103,.082)*redEarth;
        vec3 blood=mix(.669*pigment+clay*.75,pigment*vec3(.789,.68,.819),smoothstep(.037,.41,dot(pigment,vec3(.429,.48,.091))));
        pigment=mix(pigment,blood,.94*hermit);
        float crossHatch=carve(vGouge.x-.132*turn+.17*arc+.019*bend,.283+.161*skin+.23*dots+.24*grainy,.33,.49*pock.x+.42*hide.y);
        ink=mix(ink,crossHatch+.132-.17*haze,.336*hermit*(1.-.91*horn));
        // Pigment breaks into scumbled dots on the warm side of the
        // shoulder and cheek. Weave them through the larger curves
        // of the arm, using rest coordinates so they follow each pose.
        vec2 skinUV=vPlate.xy+vPlate.z*vec2(.793,-.627);
        vec2 spot=texture2D(inkPlate,.326*skinUV+.018*ridge).ba-.5;
        vec3 nibs=texture2D(inkStrokes,skinUV*.094+.002*spot).rgb;
        float crossInk=.49*spot.x+.421*spot.y+.428*pock.x+.32*pock.y;
        float tooth=smoothstep(.287,.721,.61*nibs.r+.386*nibs.g+.217*nibs.b+.45*crossInk);
        float lamp=smoothstep(-.24,.63,dot(n,vec3(-.867,.234,-.371))+.23*ridge);
        float paintPatch=.47+.381*lamp+.11*gleam+.261*stain+.236*crossInk;
        float load=clamp(.283+.483*lamp+.289*skinLight+.146*raised+.174*crossInk,.04,1.);
        float flank=hermit*smoothstep(.004,.139,albedo.r)*(1.-.924*horn);
        float rub=1.131-.541*tooth-.196*nibs.b+.21*dry-.219*load+.321*crossInk;
        ink=mix(ink,rub,flank*.676);
        vec3 umber=mix(vec3(.159,.049,.031),vec3(.369,.084,.076),load);
        vec3 sage=vec3(.227,.274,.067)*tooth*smoothstep(.059,.49,.41*spot.y+.398*dry+.219*lamp+.134*wash);
        pigment=mix(pigment,.201*pigment+umber*(1.023*paintPatch)+sage*.859,.962*flank);
        pigment*=1.-horn*hermit*.127;
      }
      // Light comes through a slit over the western bank. Pick out
      // the left edges of rider and horse against the dark woods.
      if(profile==4. || (profile==0. && face==-1.)){
        float crossing=bridge*smoothstep(63.,67.,-vInkWorld.z)*(1.-smoothstep(74.,80.,-vInkWorld.z));
        float cosine=abs(dot(n,normalize(cameraPosition-vInkWorld)));
        float grazing=1.-smoothstep(.119,.493,cosine+.032*tear);
        float west=smoothstep(.219,.818,dot(n,vec3(-.828,.509,-.152))+.103*bend);
        float sheen=crossing*west*clamp(grazing*1.17+.067*fleck,0.,1.);
        vec3 gleam=profile==4.?vec3(1.067,.288,.082):vec3(1.166,.669,.25);
        pigment+=gleam*sheen*(.899+.479*fleck);
        ink-=.719*sheen;
      }
    #elif defined(ELDERMERE_TERRAIN)
      if(face==1.){
        float scrub=smoothstep(-.15,.484,.51*bend+.81*tear+.12*wash);
        float lichen=step(albedo.r,albedo.g+.017);
        float rough=smoothstep(.313,.873,grain.y+.263*nick+.223*tear);
        ink=mix(engraved,rough,.19+.087*scrub)+.151*nick+.126*bend-.043*fleck;
        float bright=forest+.91*bridge;
        float woodcut=clamp(grain.g-.21*dry+.43*nick,.0,1.);
        pigment*=1.-.393*bright*smoothstep(.346,.811,dot(paper,vec3(.24,.69,.07)));
        vec3 loam=mix(vec3(.448,.118,.048),vec3(.217,.349,.139),lichen);
        pigment+=loam*bright*(.61*fleck+.099*scrub)*(.331+.51*top);
        // Fern beds in the north give way to iron earth under Thorn Gate.
        float roadbed=smoothstep(6.,15.,vInkWorld.z)*(1.-smoothstep(31.,51.,vInkWorld.z));
        pigment+=vec3(.038,.134,.054)*forest*smoothstep(8.,16.,dist)*(.63+wash)*(1.-roadbed);
        pigment*=.873+.183*scrub+.261*dry;
        ink+=.042*bridge+.041*forest+.197*nick-.072*arch;
        ink=mix(ink,smoothstep(.023,.906,ink*.64+.367*woodcut+.272*wash-.061),.759*bright);
        ink=footpath(pigment,n,ink,tone,bend,tear,dry,wash);
        // At the Glasswing's height the printing block is nearly parallel
        // to the ground on the passes. Cut the weathered faces in a vertical
        // plane, varying the rake of the fault through the hill.
        float wing=smoothstep(.0,.069,inkLoft.x)*smoothstep(31.,98.,vInkWorld.z);
        if(wing>.001){
          vec3 cragPoint=vInkWorld;
          float height=cragPoint.y;
          float run=dot(cragPoint.xz,vec2(.879,.477));
          vec2 m=texture2D(inkPlate,cragPoint.xz*.0053).ba-.5;
          vec2 q=texture2D(inkPlate,vec2(.009*run,.026*height)+m*.019).gb-.5;
          vec2 relief=texture2D(inkPlate,vec2(.067*run,.058*height)+q*.018).ba-.5;
          float heightMark=height*.147-run*.031+.306*m.x+.09*q.y+.034*relief.y;
          float split=run*.119+height*.042+.67*m.y+.181*q.x+.057*relief.x;
          float face=1.-smoothstep(.456,.91,abs(n.y)+.109*q.x+.083*m.y);
          float steep=face*wing*smoothstep(29.,68.,dist);
          float pale=smoothstep(.11,.89,.34+dot(n,vec3(-.572,.498,.147))+.65*m.x+.43*q.y+.24*relief.x);
          float hew=carve(heightMark,.213+.571*pale,.463,.131*relief.x);
          float facet=carve(split,.293+.38*scrub,.315,.103*m.y);
          float cutRock=hew*(.58+.377*facet)+.106*facet;
          vec3 rockDye=mix(vec3(.012,.022,.019),vec3(.116,.113,.079),pale);
          rockDye*=.583+.84*cutRock+.27*q.x;
          float lightRim=pow(1.-clamp(abs(dot(n,normalize(cameraPosition-cragPoint))),0.,1.),5.);
          pigment=mix(pigment,.323*pigment+rockDye+.074*lightRim*vec3(.774,.672,.439),.863*steep);
          ink=mix(ink,.063+.667*cutRock+.122*nick-.064*pale,.881*steep);
          // Bands of low sunlight cross the clearings. Their scale
          // survives mip filtering as the road drops away below the rider.
          float heath=(1.-face)*wing*smoothstep(22.,67.,dist);
          float fen=smoothstep(.109,.911,.57+.811*m.x+.517*q.x+.339*relief.x);
          pigment*=mix(vec3(1.),mix(vec3(.67,.78,.97),vec3(1.37,1.25,.942),fen),.84*heath);
        }
        float roadCut=abs(vInkWorld.x)+.47*wash+.196*bend;
        float shore=smoothstep(1.82,3.69,roadCut);
        float earth=roadbed*(.64+.36*forest);
        pigment=mix(pigment,pigment*vec3(.94,.72,.57)+.21*albedo,earth);
        ink+=earth*(.079*shore+.027+.118*nick);
        float bank=hermit*smoothstep(.183,.71,1.-abs(n.y));
        vec3 fernEarth=mix(vec3(.051,.048,.032),vec3(.071,.143,.087),scrub);
        pigment=mix(pigment,pigment*vec3(.824,.826,.69)+.26*fernEarth,hermit);
        pigment+=bank*fernEarth*(.14+.29*side+.27*rough+.38*fleck);
        ink+=hermit*(.137*tear+.18*nick+.124*wash);
        ink-=.097*bank*(.31+.81*rough);
        vec2 shale=texture2D(inkPlate,coords*.019).ba-.5;
        float mottled=.26*shale.x+.33*shale.y+.17*wash;
        ink+=mottled*clamp(forest+bridge+arch,.0,1.);
        pigment+=vec3(.123,.07,.037)*arch*(.308+.978*fleck);
        pigment+=vec3(.221,.107,.056)*(forest+bridge)*top*(.312+.813*scrub);
        pigment*=mix(vec3(1.),vec3(.714,.829,.964),arch+.61*bridge);
        pigment*=mix(vec3(1.),vec3(.676,.749,.881),clamp(.87*forest+.47*bridge+.74*arch,.0,1.));
        pigment+=forest*vec3(.067,.145,.073)*smoothstep(9.,13.,dist)*(1.-smoothstep(17.,43.,dist));
      }else if(face==2.){
        float flakes=smoothstep(.063,.74,grain.y-.29*tear+.15*dry);
        float streak=mix(engraved,.57*engraved+.43*flakes,.373+.459*shortfall);
        float edgeTone=clamp(high+.41*top+.139*side+.31*nick,.0,1.);
        float rough=smoothstep(.126,.701,.46*grain.x+.41*wash+.63*dry+.84*tear);
        ink=streak+.21*nick+.18*bend-.069*fleck;
        // A narrow crimson grazing light in the magus' broken arch.
        float lintel=arch*smoothstep(-63.2,-56.11,vInkWorld.z);
        float door=1.-smoothstep(.26,1.86,abs(vInkWorld.x+1.62));
        float stain=(.26+.78*side+.183*rough)*(.57+.96*edge);
        float dark=1.-.68*door*(1.-top);
        pigment*=1.-arch*(.422+.231*door);
        pigment+=vec3(.368,.019,.032)*stain*lintel*(.41+.76*rough)*dark;
        pigment+=vec3(.142,.027,.039)*arch*high*(.379+.61*fleck);
        float sill=smoothstep(.31,.83,top+.131*tear);
        pigment+=arch*vec3(.182,.086,.027)*sill*(.218+.75*rough);
        ink-=.079*sill*arch;
        float column=arch*smoothstep(-.39,-.128,vInkWorld.x)*(1.-top);
        float windows=arch*smoothstep(6.,13.,dist);
        pigment+=vec3(.44,.059,.053)*(column+.86*windows)*(.094+.759*rough)*(.42+.51*side);
        ink-=arch*top*.071;
        pigment+=arch*vec3(.319,.027,.034)*side*windows*(.21+.93*fleck);
        ink+=.031*arch*(1.-stain);
        // On the small west aperture turn the strokes outwards in a
        // fan, then follow each short bed joint down the jamb. The
        // unlit blind window between the two openings stays untouched.
        if(arch>.001 && vInkWorld.z> -58.18 && vInkWorld.z< -56.181){
          vec3 well=vInkWorld-vec3(-3.412,5.921,-56.873);
          vec2 cap=vec2(well.x,max(0.,well.y)*1.141);
          float roundWall=length(cap);
          float ring=smoothstep(.98,1.084,roundWall)*(1.-smoothstep(1.325,1.62,roundWall));
          ring*=1.-smoothstep(.314,.49,well.z);
          float cheek=1.-smoothstep(.172,.22,abs(vInkWorld.x+.888));
          cheek*=smoothstep(-56.951,-56.589,vInkWorld.z);
          float ledge=max(cheek,ring)*arch*smoothstep(3.98,4.39,vInkWorld.y);
          float course=atan(max(.0001,cap.y),max(.001,abs(cap.x)))*1.09+min(0.,well.y);
          course=mix(course,well.y-.073*well.x,cheek);
          float blockStep=mix(course*4.093,(vInkWorld.y-4.07)*2.958+.5,step(.5,cheek));
          float chink=abs(fract(blockStep+.013*nick)-.5);
          float key=smoothstep(.359,.487,chink);
          float lip=smoothstep(.307,.418,chink)*(1.-key);
          float curl=.0029*dry+.0037*tear+.0047*sin(16.47*well.x+4.84*well.y);
          float first=carve((course+.123*well.z+curl)*.198,.303+.233*rough+.13*edge+.18*lip,.356,.106*dry);
          float block=carve((well.z+well.x*.74-.31*well.y+curl)*.223,.126+.184*rough,.36,.078*dry);
          float rake=.177+.521*edge+.326*rough+.236*side+.179*top+.283*lip;
          ink=mix(ink,first*(.81+.143*block)+.068*nick+.384*key-.082*lip-.064*cheek,.879*ledge);
          vec3 brick=vec3(.536,.039,.058)*(rake+.148+.23*cheek)+vec3(.153,.077,.051)*fleck;
          pigment=mix(pigment,brick*(.773+.319*rough+.247*edge+.151*cheek),ledge*.856);
          float behind=(1.-smoothstep(.423,.707,abs(vInkWorld.x+1.597)));
          float blind=behind*(1.-smoothstep(.037,.096,albedo.r))*arch;
          pigment*=1.-.753*blind;
          ink+=.18*blind;
        }
        // The high steps lose their shaded risers. Only their top lips,
        // chips in the masonry and the keystone take the green spill.
        float steps=smoothstep(.66,.938,n.y);
        float glitter=smoothstep(.199,.54,rough+.16*tear-.12*dry);
        pigment=mix(pigment,pigment*vec3(1.09,.911,.854)+vec3(.143,.126,.081)*glitter*(.31+.71*steps),hermit);
        ink+=hermit*(.118-.186*steps-.109*glitter+.171*nick);
        float landing=hermit*(1.-smoothstep(-.078,.295,vInkWorld.y))*smoothstep(66.16,67.49,vInkWorld.x);
        vec2 relic=vInkWorld.xz-vec2(67.436,-129.563);
        float ivory=hermit*(1.-smoothstep(.275,.365,length(relic)))*
          smoothstep(-1.436,-1.361,vInkWorld.y)*(1.-smoothstep(-.896,-.716,vInkWorld.y))*
          smoothstep(.012,.067,albedo.r-albedo.g);
        float riser=landing*(1.-steps)*(1.-ivory);
        pigment+=ivory*vec3(.39,.273,.147)*(.083+.396*rough+.511*edgeTone);
        ink-=ivory*(.101+.19*edgeTone);
        float edgeX=fract((vInkWorld.x-66.698)/.345);
        float rimLight=landing*steps*(1.-smoothstep(.03,.26,edgeX));
        pigment*=1.-.674*riser;
        pigment+=rimLight*vec3(.131,.241,.097)*(.268+.738*rough);
        ink+=.273*riser-.128*rimLight;
        pigment+=hermit*(vec3(.096,.104,.073)*(.196+.57*rough)+vec3(.079,.166,.109)*steps*(.471+.53*fleck));
        pigment*=mix(vec3(1.),vec3(1.005,1.009,1.131),hermit);
        float lower=hermit*(1.-smoothstep(-1.723,-.766,vInkWorld.y))*steps;
        pigment=mix(pigment,pigment*vec3(.701,.769,.627)+vec3(.181,.076,.037)*(.149+.73*rough+.43*fleck),lower);
        ink+=lower*(.087+.262*nick+.19*wash);
        float aperture=hermit*smoothstep(70.54,70.811,vInkWorld.x)*(1.-smoothstep(.019,.061,albedo.r));
        pigment*=1.-.997*aperture;
        pigment*=1.-.442*riser;
        ink+=.36*aperture;
        pigment+=pool*(vec3(.231,.056,.043)*edgeTone+vec3(.326,.127,.054)*fleck)*(.094+.734*rough);
        float rusted=pool*smoothstep(.15,.82,.47*edgeTone+.16*top+.419*rough+.311*tear);
        pigment*=1.-pool*(.27+.226*edge-.174*rough);
        pigment+=rusted*vec3(.261,.073,.047)*(.16+.73*fleck);
        ink+=pool*(.247-.164*edgeTone+.227*nick);
        // At water level the iron-rich stone has a band of verdigris.
        // Only the upper faces retain their red oxide.
        float shoreline=1.-smoothstep(-1.89,-.62,vInkWorld.y+.43*bend+.17*wash);
        vec3 bronze=mix(vec3(1.08,.67,.61),vec3(.387,.889,.591),shoreline);
        pigment=mix(pigment,mix(pigment,bronze*dot(pigment,vec3(.39,.52,.09)),.63),pool);
        pigment*=mix(vec3(1.),vec3(1.26,.96,.875),pool);
        pigment*=1.-pool*(.21+.31*(1.-edgeTone));
        ink+=pool*(.126+.26*wash-.106*rough);
        pigment*=1.-.31*arch*top;
        pigment=mix(pigment,vec3(1.23,.93,.624)*dot(pigment,vec3(.33,.54,.13)),arch*top*.517);
        ink+=.09*arch*top;
        pigment+=bridge*vec3(.39,.427,.216)*(.13+.826*fleck+.291*rough)*smoothstep(.38,.93,n.y+.13*tear);
        ink+=bridge*(.154-.105*rough-.069*edgeTone);
        pigment+=bridge*vec3(.196,.113,.049)*(.239+.711*rough)*(.62+.71*edgeTone);
        float loam=bridge*smoothstep(.33,.89,n.y);
        pigment=mix(pigment,pigment*vec3(1.16,.847,.729)+vec3(.13,.046,.021)*fleck,loam);
        pigment+=bridge*vec3(.051,.189,.091)*top*(.167+.817*fleck);
        ink+=bridge*.376*nick-.047*loam;
        float ochre=bridge*top*smoothstep(.02,.21,pigment.r-pigment.g);
        pigment=mix(pigment,pigment*vec3(.663,.784,.913),ochre);
        pigment*=mix(vec3(1.),vec3(.74,.96,1.13),bridge*(1.-loam)*.58);
        ink+=.038*bridge*top;
        if(crest>.001){
          float far=smoothstep(51.,173.,dist);
          float river=smoothstep(2.1,7.98,cameraPosition.x)*smoothstep(112.,118.4,-cameraPosition.z)*
              (1.-smoothstep(127.,159.,-cameraPosition.z));
          float wet=smoothstep(.064,.834,n.y+.222*bend+.367*tear);
          float patina=far*(.51+.42*high+.41*rough);
          vec3 mountain=vec3(.029,.168,.117)*patina*wet;
          vec3 sunlight=vec3(.281,.103,.052)*(.094+.61*high+.52*rough)*(1.-wet);
          vec3 highland=vec3(.046,.123,.089)*(.37+.64*high+.41*rough)*(.42+.59*wet);
          float crag=smoothstep(16.,56.,dist);
          float dark=river*crag*smoothstep(69.,92.,dist);
          float ridge=river*crag*(1.-smoothstep(89.,112.,dist));
          vec2 corner=vInkWorld.xz-vec2(11.9,-136.);
          float tower=river*(1.-smoothstep(3.1,8.14,length(corner)))*smoothstep(6.1,9.23,vInkWorld.y);
          float faceLight=smoothstep(-.24,.764,dot(n,vec3(.73,.155,.59))+.088*tear);
          pigment+=crest*(mountain+sunlight*(1.-far))*(1.-crag*river);
          pigment=mix(pigment,pigment*vec3(.166,.219,.191)+highland,ridge);
          pigment*=1.-.897*dark;
          pigment+=tower*vec3(.235,.103,.059)*faceLight*(.047+.796*rough);
          ink+=crest*(.126*dark+.048*ridge+.043*nick)+tower*(.153-.13*faceLight);
          // The two porphyry shelves at the ford take different cuts.
          // The darker, nearer escarpment drops in almost vertical
          // strokes. Across the saddle they follow the bedding planes.
          float shelves=river*smoothstep(23.1,27.6,vInkWorld.x)*
            smoothstep(148.,155.,-vInkWorld.z)*(1.-smoothstep(181.,191.,-vInkWorld.z));
          float cliff=1.-smoothstep(161.,168.,-vInkWorld.z);
          vec2 gully=vInkWorld.xz;
          float swell=sin(.947*gully.x+.592*gully.y+vInkWorld.y*.851);
          float dip=.017*swell+.0013*tear+.0037*wash;
          float downcut=.097*(gully.x+.197*gully.y)+.004*vInkWorld.y+.146*dip;
          float slant=.084*(vInkWorld.y+.26*gully.x)-.65*dip+.017*tear;
          float hatch=carve(mix(slant,downcut,cliff),.237+.164*rough+.153*nick+.063*high,.394,.083*dry);
          float rockFace=.15+.497*high+.295*rough+.099*swell;
          float darkFace=.17+.244*rough+.291*high;
          vec3 spruce=mix(vec3(.041,.109,.076),vec3(.139,.192,.12),clamp(rockFace*.42,0.,1.));
          vec3 jade=mix(spruce*(.591+.566*rockFace),vec3(.041,.071,.053)*darkFace,cliff);
          pigment=mix(pigment,jade,shelves*.934);
          ink=mix(ink,.037+.577*hatch+.095*cliff-.081*high+.119*nick,shelves*.953);
        }
        pigment*=1.016+.38*fleck+.19*tear;
        ink=chisel(pigment,n,ink,high,tone,dist,bend,tear,dry,wash);
      }
    #else
      if(profile==1.){
        // A radial stroke stays almost continuous down the canopy.
        // Let the copper run together very near the crown only. At
        // the hem, ink breaks open where long fibres split apart.
        // The young bell under the western bough is translucent along
        // the side that faces the opening. Keep its throat dark.
        vec3 bud=(vInkWorld-vec3(-2.674,5.7,-1.466))*vec3(1.,.51,1.);
        float young=forest*(1.-smoothstep(.844,1.14,length(bud)));
        float u=vGouge.x,v=vGouge.y;
        float collar=1.-smoothstep(.008,.108,v);
        float bloom=smoothstep(.19,.997,v);
        float ripe=smoothstep(.64,.941,v);
        vec2 band=texture2D(inkPlate,vec2(3.*u,.132*v)).ab-.5;
        float ridge=texture2D(inkPlate,vec2(8.*u,.39*v)).a-.5;
        float curl=texture2D(inkPlate,vec2(2.*u,v*.179)).a-.5;
        vec2 pore=texture2D(inkPlate,coords*.107).ab-.5;
        float split=smoothstep(.091,.401,.722*band.x+.41*ridge+.21*tear+.25*pore.x);
        float turn=sin(25.13274*u-3.2*v+.75*sin(31.416*u+3.84*v));
        float warp=.0033*turn+.00124*sin(69.115*u+v*6.81);
        float flare=smoothstep(.013,.827,.447*side+.322*top+.238*high+.231*bend);
        float pit=1.-smoothstep(.014,.193,albedo.r);
        float adult=smoothstep(2.09,4.08,vInkWorld.y);
        float width=.424+.056*flare+.054*tone+.198*bloom+.291*ripe+.044*collar;
        // A single fine fibre can rejoin a neighbour or die away.
        // The irregularity comes from the skin of the fruit, and
        // travels with it rather than crawling as the camera moves.
        float nib=texture2D(inkPlate,vec2(14.*u,.273*v)+vec2(.002*curl,.003*ridge)).a-.5;
        float crown=smoothstep(.467,.884,v+.059*band.x);
        float brush=.123*sin(62.83185*u+1.81*v)+.104*sin(100.531*u-3.7*v);
        float down=1.-smoothstep(.37,.83,v);
        width+=.157*nib+.103*ridge+.229*crown+.083*brush;
        width+=(1.-adult)*(.081+.173*bloom+.239*pore.x);
        width+=.033+.347*band.x+.171*ridge+.136*pore.x+.13*wash-.168*split-.154*pit;
        float slip=.212*band.x+.328*ridge+.137*curl+.073*pore.x+.09*dry+.158*tear;
        slip+=.19*texture2D(inkPlate,vec2(9.*u,v*1.9)).a-.095;
        warp+=.00112*sin(157.0796*u+v*9.13+.24*turn);
        warp+=.00079*sin(6.2831853*(u*17.+v*2.1)+.14*turn)*down;
        slip+=.137*nib+.047*band.y;
        // Choose a family of adjacent cuts on the cap, and load each
        // with a different amount of pigment. Press through the middle
        // and lose the tip before a second cut picks up the rhythm.
        float sway=sin(17.*v+31.4159*u+8.*sin(12.56637*u-1.41*v));
        float seam=u+warp*.761+.00118*curl+.00061*sway;
        float driftwood=sin(6.2831853*(113.*u-1.24*v+1.71*warp)+turn)+
                         .63*sin(6.2831853*(69.*u+.93*v)+1.31);
        float toothLine=texture2D(inkPlate,vec2(2.61*u+.0071*sin(19.7*v+turn),.053*v)).r-.5;
        float fib=.117*driftwood+.327*toothLine+.146*tear+.117*band.x;
        float flareUp=smoothstep(.076,.326,v+.13*band.x+.049*driftwood);
        float edgePress=1.-smoothstep(.001,.089+.09*split,v);
        // Keep a family of contiguous strokes together across the cap,
        // then feather just one out. The gouge should never cut a white
        // picket fence along the rim.
        float fork=sin(6.2831853*(51.*u+.63*v)+1.19*turn)+.48*sin(6.2831853*(203.*u-.582*v)-.781);
        float nicked=smoothstep(-.384,.416,fork+.448*driftwood);
        width+=adult*(fib*(.49-.223*bloom)+.083*(nicked-.5)-.013+.049*edgePress-.038*split+.021*flareUp);
        slip+=.058*driftwood+.128*toothLine+.071*sin(23.*v+62.83*u+tear);
        slip+=adult*(.046*fork+.127*texture2D(inkPlate,vec2(12.*u,v*.91)).a-.064);
        // The deep red is pooled under the cuts. Keep angular
        // variation in the fibres themselves, without letting a series
        // of neighbours print as one broad, dark wedge.
        float satin=(.563+.171*bloom+.178*ripe+.258*crown+.023*edgePress);
        width=mix(width,satin,.369*adult*(1.-.7*pit));
        float ribs=1.-cutAtScale(seam,width,.324,1.029*slip,2.,u);
        float etched=fluting(vec2(u,v),width,warp*.721+.00067*curl,.36*slip);
        float strike=mix(etched,smoothstep(.103,.878,etched),.521);
        ribs+=.167*(strike-.5)*adult*(1.-.59*crown);
        ribs=mix(ribs,1.-min(1.,width+.116),.071*adult);
        float talon=mix(.21,.067,flareUp);
        ribs=mix(ribs,smoothstep(talon,1.-talon,ribs),.414);
        ribs+=.019*adult*(1.-crown);
        float burl=smoothstep(.077,.35,.67*wash+.533*tear+.55*pore.y);
        ink=mix(ribs,engraved,.052+.107*burl)+.051*nick+.079*pore.y+.097*split-.052*bloom;
        ink+=adult*(.041*flareUp-.053*split-.022*toothLine-.021+.015*brush);
        ink=mix(ink,.515+.884*(ink-.515),adult*(1.-.85*pit));
        vec3 scarlet=mix(vec3(.493,.077,.061),vec3(.617,.081,.061),bloom);
        pigment=mix(pigment*vec3(1.136,.981,.914),scarlet,.733-.371*pit);
        pigment*=.722+.324*flare+.103*band.x+.099*collar-.292*pit;
        pigment+=vec3(.154,.078,.039)*collar*(.31+.63*split);
        pigment*=mix(vec3(1.),vec3(1.09,.834,.823),1.-adult);
        pigment*=1.-.14*crown+.113*brush+.149*nib+.093*fib+.022*edgePress;
        pigment*=mix(vec3(1.),vec3(1.001,.87,.942),adult);
        pigment*=mix(vec3(.817,.719,.777),vec3(1.),smoothstep(2.,7.,dist));
        // The little pair on the east of the path catch a band of
        // light behind the downturned lips. Let the far return darken.
        float bell=forest*(1.-smoothstep(3.61,5.28,vInkWorld.y))*adult;
        bell*=smoothstep(1.22,2.21,vInkWorld.x)*(1.-smoothstep(4.51,6.178,vInkWorld.x));
        float pale=smoothstep(-.351,.693,n.y-.317*n.x+.193*wash+.079*nib);
        ink-=.051*bell*pale;
        float sunlight=smoothstep(-.12,.95,n.x+.631*n.y+.23*tear);
        ink-=young*(.08+.226*sunlight+.227*bloom);
        pigment*=1.+young*(.27*sunlight+.096*bloom-.137);
        pigment*=1.+bell*(.229*pale-.119);
      }else if(profile==14.){
        // The sculpted gills twist inwards from every nick in the
        // cap. Let only their raised edges catch reflected vermilion.
        float u=vGouge.x, v=vGouge.y;
        float lip=smoothstep(.74,.996,v);
        float ridge=smoothstep(.044,.463,albedo.r);
        float curl=.00187*sin(18.85*u+v*5.11)+.00084*sin(43.982*u-v*6.84);
        float thread=texture2D(inkPlate,vec2(u*4.,v*.129)).a-.5;
        float ripple=texture2D(inkPlate,vec2(2.9*u,.332*v)+.027*tear).a-.5;
        float slice=smoothstep(-.14,.221,.53*ripple+.58*thread+.35*tear+.53*wash);
        float light=.025+.066*ridge+.029*v+.033*lip+.28*thread+.354*nick+.251*ripple;
        float blade=carve(u+curl+.00097*thread,light,.241,.396*thread+.366*ripple+.325*wash);
        ink=blade+.144*(1.-slice)+.074*dry-.061*lip-.052*ridge+.077*(1.-v);
        pigment=.48*paper+.29*albedo+vec3(.091,.024,.017)*ridge*(.34+.713*v);
        pigment*=vec3(.857,.727,.756)*(.53+.37*ridge+.23*lip+.49*slice);
        vec3 throat=(vInkWorld-vec3(-2.674,5.7,-1.466))*vec3(1.,.51,1.);
        float young=forest*(1.-smoothstep(.844,1.14,length(throat)));
        float seam=smoothstep(.038,.958,v)*young;
        ink-=seam*(.118+.074*ridge-.127*nick);
        pigment+=vec3(.184,.028,.016)*seam*(.4+.517*slice);
      }else if(profile==2.){
        // A wide channel follows each flare of the twisted bole. Two
        // narrow, interrupted gouges separate around old wounds. Where
        // the bark peels, let the shorter crossing cuts show through.
        float u=vGouge.x,v=vGouge.y;
        float grainUV=smoothstep(.000011,.000097,fwidth(u));
        float flank=smoothstep(-.293,.413,.52*bend+.31*top+.67*tear+.25*side);
        float knot=texture2D(inkPlate,vec2(u,v*.039)).a-.5;
        vec2 scars=texture2D(inkPlate,vec2(3.*u,v*.16)+.027*bend).ab-.5;
        float tooth=texture2D(inkPlate,coords*.088).a-.5;
        float dust=.53*wash+.44*tear+.42*scars.y+.37*tooth;
        float lifted=smoothstep(-.136,.233,.69*knot+.71*scars.x+.41*wash+.47*tear);
        float swing=sin(31.41593*u+1.61*v+.67*sin(12.56637*u-v));
        float axis=u+.0081*swing+.0113*knot+.0034*sin(56.55*u-2.782*v);
        float width=.127+.224*tone+.161*top+.113*side+.409*nick+.23*knot+.297*dust;
        float nearSide=1.-smoothstep(8.,32.,dist);
        float bark=1.;
        #ifndef USE_MAP
          bark=0.;
        #endif
        float stem=(1.-bark)*forest*smoothstep(.022,.117,albedo.r-albedo.g);
        float bright=carve(axis,width+.107*stem,.292,.318*tooth+.37*scars.x+.28*tear);
        float second=carve(axis+.044*v+.043*knot+.027*swing,.106+.386*lifted+.282*dust,.319,.217*dry+.36*wash);
        float peeled=.198+.31*lifted+.169*flank;
        float trail=mix(bright,second,peeled*(.76-.38*stem));
        float scar=clamp(.091+.32*lifted+.216*(1.-nearSide)-.11*stem,.0,.73);
        ink=mix(engraved,trail,(1.-scar)*grainUV)+.13*nick+.041*(1.-top)+.167*scars.y;
        ink+=.084*(1.-lifted)-.094*flank-.043*stem;
        float moss=smoothstep(.009,.106,albedo.g-albedo.r+.029*wash);
        float catching=clamp(.32*side+.26*high+.369*top+.54*edge+.19*lifted,.0,1.);
        pigment*=.621+.58*catching+.52*fleck+.12*flank;
        vec3 heart=mix(vec3(.211,.09,.031),vec3(.143,.211,.091),moss);
        pigment+=heart*(.123+.39*catching+.19*fleck)*(.53+.47*nearSide);
        pigment*=mix(vec3(1.),vec3(.719,.856,.859),forest);
        pigment+=forest*vec3(.069,.103,.054)*(1.-stem)*(.31+.47*side+.54*fleck);
        // At the foot of the gills the last red reflection curves
        // round the thinning neck. Avoid a cut-off band of bright ribs.
        float neck=smoothstep(4.18,5.163,vInkWorld.y+.113*bend+.044*tear);
        float under=stem*neck*smoothstep(7.79,9.52,-vInkWorld.z)*(1.-smoothstep(11.84,13.58,-vInkWorld.z));
        pigment+=stem*vec3(.394,.053,.051)*(.21+.216*side+.66*edge+.29*lifted);
        pigment*=1.-.652*under;
        ink+=.167*under;
        pigment+=bridge*vec3(.374,.143,.068)*(.26+.64*side+.31*edge)*(.41+.53*fleck);
        pigment+=bridge*vec3(.079,.229,.133)*moss*(.17+.59*top+.37*lifted);
        pigment*=mix(vec3(.694,.739,.81),vec3(1.051,.948,.901),flank);
        pigment*=mix(vec3(1.),vec3(.876,.729,.884),bridge);
      }else if(profile==9.){
        float near=1.-smoothstep(12.,38.,dist);
        float pinch=clamp(1.22*side+.51*edge+.29*tear,.0,1.);
        float gold=smoothstep(.13,.49,.24*high+.37*side+.49*bend+.561*tear);
        ink=engraved+.179*nick+.071*(1.-pinch)-.17*fleck;
        // The halves of a folded leaf lean towards the tip. Its ribs
        // become fine speckle before the blade is a few pixels across.
        float quill=step(3.99,vGouge.x)*step(vGouge.x,5.01);
        float u=vGouge.x-.5-4.*quill, v=vGouge.y;
        float span=fwidth(u);
        float chart=smoothstep(.000028,.0039,span)*(1.-smoothstep(.079,.34,span));
        float midrib=1.-smoothstep(.019,.054+.68*span,abs(u));
        float leafEdge=smoothstep(.34,.481,abs(u));
        float direction=v-.459*abs(u)+.07*u*u+.019*sin(v*8.29+2.*u);
        float vein=carve(direction,.191+.31*pinch+.47*nick,.258,.24*wash+.14*tear);
        float flare=midrib*(.39+.51*pinch)+.276*leafEdge*fleck;
        float capillary=smoothstep(.21,.76,grain.g+nick);
        ink=mix(ink,.53*ink+.47*capillary,.26+.34*near);
        ink=mix(ink,vein+.12*nick-.42*flare,.72*chart*near);
        pigment+=vec3(.307,.287,.087)*chart*flare*near;
        pigment=mix(pigment,pigment*vec3(.847,1.16,.866)+vec3(.052,.196,.061)*pinch,forest*.43+bridge*.78);
        pigment+=vec3(.297,.291,.116)*gold*fleck*(.72+forest+1.31*bridge);
        pigment*=.95+.53*pinch+.77*fleck-.406*arch;
        pigment+=arch*vec3(.253,.091,.046)*top*(.213+.86*fleck);
        pigment*=mix(vec3(1.),vec3(.714,.873,.761),arch);
        ink+=.044*arch;
        float woodland=crest*smoothstep(6.2,13.2,dist);
        float cyan=woodland*(1.-smoothstep(24.,56.,dist))*(1.-smoothstep(8.1,10.7,vInkWorld.y));
        pigment*=1.-.347*woodland;
        pigment=mix(pigment,pigment*vec3(.337,.68,.544)+vec3(.051,.211,.126)*fleck,cyan*.861);
        ink+=woodland*(.088-.111*fleck);
        float blades=smoothstep(.039,.054,inkStyle.w);
        pigment*=mix(vec3(1.),vec3(.736,.68,.843),forest);
        float glen=forest*(1.-smoothstep(29.,49.,-vInkWorld.z))*(1.-smoothstep(4.,14.,vInkWorld.z));
        float hanging=smoothstep(3.8,5.9,vInkWorld.y);
        float oil=smoothstep(-.072,.241,bend+.348*tear-.229*wash);
        vec3 sap=mix(vec3(.116,.167,.057),vec3(.241,.128,.042),oil);
        vec3 verdure=mix(sap,vec3(.281,.193,.078),hanging*.68);
        vec3 dye=pigment*vec3(.539,.398,.264)+verdure*(.61+.83*pinch+.41*oil);
        pigment=mix(pigment,dye,glen);
        ink+=glen*(.074+.066*(1.-oil)-.039*leafEdge-.091*hanging);
        float tawny=glen*smoothstep(5.69,7.072,vInkWorld.y)*(1.-smoothstep(-1.47,-.33,vInkWorld.x));
        tawny*=smoothstep(-4.4,-2.97,vInkWorld.z);
        pigment+=tawny*vec3(.216,.127,.044)*(.382+.739*flare+.347*leafEdge);
        ink-=tawny*(.071-.101*nick);
        pigment*=1.-blades*(.219*forest+.131*bridge);
        pigment+=vec3(.223,.146,.067)*(1.-blades)*forest*gold*near;
        pigment+=vec3(.217,.104,.064)*arch*gold;
        // The ivy at the eastern jamb is in the shadow of a deep
        // moulding. Its tips and midribs catch small points of sunset.
        float ivy=arch*smoothstep(4.089,4.791,vInkWorld.y);
        ivy*=1.-smoothstep(.571,.793,abs(vInkWorld.x+.697));
        ivy*=1.-smoothstep(.229,.791,abs(vInkWorld.z+56.299));
        if(ivy>.001) {
          float stem=v;
          float wing=u;
          float feed=1.-smoothstep(.017,.061+.42*span,abs(wing));
          float rib=stem-.356*abs(wing)+.043*sin(5.68*stem+.789*tear);
          float nicked=texture2D(inkPlate,vec2(.317*stem,.177*wing)).a-.5;
          float ray=carve(rib,.109+.321*pinch+.097*gold+.387*nick+.369*nicked,.302,.267*wash+.233*tear+.227*nicked);
          float rank=smoothstep(-.037,.059,albedo.g-albedo.r+.043*wash);
          float sparkle=clamp(.232*side+.293*top+.73*gold+.433*fleck+.291*tear,.0,1.);
          vec3 vine=mix(vec3(.198,.118,.059),vec3(.081,.263,.097),.29+.704*rank);
          vine*=.421+.728*sparkle+.627*stem+.119*feed;
          vine+=vec3(.206,.061,.029)*sparkle*(.237+.43*side+.31*fleck);
          float veinMark=.536*ray+.259*ink+.143*capillary+.319*nick+.179*(1.-stem)-.193*feed;
          pigment=mix(pigment,.981*vine+.093*pigment,ivy);
          ink=mix(ink,veinMark,ivy);
        }
        float chlorophyll=clamp(.81*forest+.44*bridge+.32*crest,.0,1.);
        pigment=mix(pigment,vec3(.89,1.02,.86)*dot(pigment,vec3(.28,.63,.09)),.39*chlorophyll);
        ink+=.053*chlorophyll;
        pigment*=mix(vec3(1.),vec3(.34,.47,.51),hermit);
        ink+=.097*hermit;
        if(quill>.5) {
          // Catch one margin of each folded blade and let the opposite
          // edge vanish into the dark cap. Narrow leaves lose their
          // veins first; held against the sky the silhouette stays intact.
          float tip=smoothstep(.49,.94,v);
          float lift=clamp(.21+.52*top+.27*side+.38*bend+.421*tear,.0,1.);
          float halfLeaf=1.-smoothstep(-.36,.183,u+.114*v);
          float strip=1.-smoothstep(.029,min(.35,.117+.79*span),abs(u-.023));
          float root=1.-smoothstep(.0,.179,v);
          float flute=smoothstep(.27,.463,abs(u))*(.39+.61*halfLeaf);
          ink=(.964-.198*halfLeaf-.584*strip-.59*flute-.156*tip-.139*lift+.261*nick+.096*root);
          pigment=mix(vec3(.124,.168,.037),vec3(.597,.541,.166),.28+.463*lift-.142*tip);
          pigment*=.81+.21*tip+.17*gold;
        }
      }else if(inkFinish.x>1.5){
        vec3 eye=normalize(cameraPosition-vInkWorld);
        float gleam=clamp(.31*tone+.397*high+.328*side+.12*top,.0,1.);
        float gem=step(.027,albedo.g-albedo.r);
        float sweep=smoothstep(.000019,.00015,fwidth(vGouge.x)+fwidth(vGouge.y));
        float tarnish=.41*wash+.36*bend+.39*dry+.21*tear;
        vec3 gilded=pigment;
        float metal=chased(gilded,albedo,n,eye,vGouge.x,vGouge.y,gleam,nick,tarnish,gem);
        float chasing=clamp(.39+.266*sweep+.172*pool,.0,.957);
        ink=mix(ink,metal,chasing)+pool*(.074+.113*tear);
        pigment=mix(pigment,gilded,.64+.241*pool);
        pigment+=vec3(.482,.324,.138)*fleck*pool*(.16+.51*high);
        pigment*=1.-.143*arch;
      }
    #endif
    paper=mix(paper,max(pigment,vec3(0.)),inkImpression);
    return mix(count,ink,inkImpression);
  }
  #endif
`
