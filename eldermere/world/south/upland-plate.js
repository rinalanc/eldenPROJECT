import {burin} from '../../ink/burin.js'

// A whole mountain face stays in one coordinate system in a bank. The
// engraving runs down the screes, then across the beds on the lower slopes.
const plate=/* glsl */ `
  uniform sampler2D inkPlate;
  uniform vec3 inkMist;
  uniform vec2 inkLoft;
  uniform float inkClock;
  uniform float inkPitch;
  varying vec3 vInkWorld;
  varying vec2 vGouge;
  ${burin}

  vec3 distantWash(vec3 tint,vec3 normal) {
    vec3 p=vInkWorld;
    float d=length(p-cameraPosition),s=vGouge.y;
    // Fir boughs share the plate. The negative register keeps their
    // narrow silhouettes solid when many overlap at a distance.
    vec3 wash;
    if(s<-.5){
      float light=max(0.,dot(normal,vec3(-.701,.608,-.37)));
      float tip=smoothstep(-2.,-.919,s);
      float rib=s*17.37+vGouge.x*7.33+dot(p.xz,vec2(.51,.64));
      float needles=openCut(rib,.431,.39,0.,-3.);
      vec3 bough=tint*(.238+.358*light+.21*tip)+vec3(.004,.006,.003);
      bough+=vec3(.057,.062,.018)*needles*(.33+.73*light)*(.36+.71*tip);
      vec3 wood=mix(bough,vec3(.032,.046,.037),smoothstep(96.,513.,d)*.814);
      wash=wood;
    } else {
    float away=smoothstep(78.,407.,s);
    float air=smoothstep(81.,600.,d);
    float elevation=smoothstep(27.,108.,p.y);
    vec3 view=normalize(cameraPosition-p);
    float lip=1.-smoothstep(.02,.39,abs(dot(normal,view)));
    float azimuth=dot(p.xz,vec2(.798,.603));
    vec2 cell=vec2(azimuth,p.y);
    vec3 deposit=texture2D(inkPlate,p.xz*.0019+vec2(.14,-.03)).bar-.5;
    vec3 grain=texture2D(inkPlate,cell*vec2(.008,.0038)+deposit.xy*.011).bar-.5;
    vec2 weather=texture2D(inkPlate,cell*vec2(.036,.014)+grain.xy*.012).ba-.5;
    float sun=max(.0,dot(normal,vec3(-.701,.608,-.37)));
    float shelf=smoothstep(.262,.867,normal.y+.27*deposit.x);
    float pressure=clamp(.526+.53*deposit.x+.51*grain.x+.38*weather.x+.374*sun,.023,1.);
    float bed=p.y*.317+azimuth*.076-.23*deposit.y+.569*grain.y+.14*weather.y;
    float flute=azimuth*.307-p.y*.09+1.26*deposit.x+.59*grain.x+.158*weather.x;
    float lines=openCut(flute,.061+.574*pressure,.406,.273*weather.y,-3.);
    float seams=openCut(bed,.18+.424*pressure,.451,.323*weather.x,-3.);
    float comb=mix(lines,seams,shelf);
    float frost=smoothstep(80.,121.,p.y+31.*deposit.x+18.*grain.x+21.*weather.y);
    float gold=smoothstep(.76,.947,sun+.25*deposit.y+.18*grain.y);
    float stone=smoothstep(.17,.797,.56+.76*grain.x+.41*weather.x+.61*deposit.x);
    float tooth=pressure*(.159+(.41+.524*stone)*comb+.244*seams*lines);
    vec3 base=tint*(.052+.182*sun+.223*tooth);
    vec3 green=vec3(.055,.076,.041);
    vec3 mineral=mix(vec3(.056,.067,.059),green,shelf);
    mineral=mix(mineral,vec3(.147,.158,.117),frost);
    float shift=smoothstep(.069,.514,pressure*sun+.36*grain.x);
    vec3 copper=vec3(.092,.048,.018)*gold*(1.-frost)*(.61*lip+.39*comb);
    vec3 rock=base+mineral*tooth*(.185+.583*shift+.262*sun)+copper;
    float basin=1.-smoothstep(25.,63.,p.y+14.5*deposit.x+11.2*grain.y);
    rock*=mix(vec3(1.),vec3(.618,.727,.631),basin*(1.-.54*sun));
    rock+=vec3(.032,.017,.008)*sun*stone*(1.-basin)*shelf;
    rock+=vec3(.023,.041,.036)*lip*tooth*elevation;
    // Long streaks of low cloud separate the silhouette of each nearer
    // headland from the paler country behind it.
    float curl=texture2D(inkPlate,p.xz*.00141+vec2(inkClock*.00035,.093)).a-.5;
    float lift=12.7*curl+7.32*deposit.y+4.14*grain.x;
    float cloud=1.-smoothstep(1.,16.+8.*away,abs(p.y-28.-22.*away-lift));
    float smoke=(.254+.441*curl+.278*deposit.x+.16*grain.y)*cloud;
    float fog=clamp(.044+.38*air+.411*away+.083*deposit.y+smoke,.017,.874);
    vec3 patina=mix(vec3(.029,.042,.032),vec3(.078,.111,.102),away);
    patina=mix(patina,inkMist,.088);
    vec3 pigment=mix(rock,patina,fog);
    pigment+=smoke*vec3(.021,.032,.026)*(.47+.49*air);
    // A pale scumble strikes only the high faces above the cloud shelf.
    // Downhill seams stay in the bedrock as the camera banks past them.
    float cap=away*smoothstep(52.,106.,p.y+28.*grain.x+57.*deposit.y);
    float fillet=smoothstep(.214,.884,.163+.559*sun+.72*grain.x+.537*deposit.x+.31*weather.y);
    float sliver=mix(comb,seams,.35)*(.38+.62*fillet);
    vec3 mica=vec3(.178,.17,.131)*fillet*(.179+.87*sliver);
    pigment=mix(pigment,pigment*(.52+.35*fillet)+mica,.71*cap);
    float basinAir=smoothstep(136.,523.,d)*(1.-smoothstep(27.,126.,p.y+17.*grain.y));
    pigment+=vec3(.019,.026,.022)*basinAir*cloud*(.94+.39*curl+.23*grain.x);
    pigment*=1.-.147*away;
    wash=pigment;
    }
    return mix(wash,wash*vec3(.49,.694,.776),inkLoft.y);
  }
`

export function uplandInk(studio) {
  const ink=studio.material('The further country',{kind:'stone',side:2})
  const compile=ink.onBeforeCompile
  ink.customProgramCacheKey=()=> 'eldermere-southern-alps'
  ink.onBeforeCompile=(program,renderer)=>{
    const original=program.fragmentShader
    compile(program,renderer)
    program.fragmentShader=original
      .replace('void main() {',plate+'\nvoid main() {')
      .replace('#include <opaque_fragment>',`
        outgoingLight=distantWash(diffuseColor.rgb,normal*mat3(viewMatrix));
        #include <opaque_fragment>
      `)
      .replace('#include <fog_fragment>','')
  }
  return ink
}

// The northward look from the peat moor sees the reverse face of the
// old turquoise cliffs. A cooler shadow on the scree joins these to the
// new lower woods. The original material is restored when the bird lands.
export function returnInk(brush) {
  const ink=brush.clone()
  ink.customProgramCacheKey=()=> 'eldermere-ridge-in-flight'
  ink.onBeforeCompile=(program,renderer)=>{
    brush.onBeforeCompile(program,renderer)
    program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 lee=vInkWorld;
      float shoulder=smoothstep(119.,224.,abs(lee.x));
      float southern=smoothstep(-87.,22.,cameraPosition.z);
      float bank=smoothstep(-323.,-68.,lee.z);
      float high=smoothstep(11.,86.,lee.y);
      float edge=smoothstep(-50.,11.,lee.z);
      float lean=shoulder*bank*southern;
      vec3 stain=mix(vec3(.537,.422,.377),vec3(.754,.672,.628),high);
      vec3 ochre=outgoingLight*stain+vec3(.0052,.0057,.0046);
      ochre=mix(ochre,vec3(.012,.015,.013)+.211*outgoingLight,edge);
      outgoingLight=mix(outgoingLight,ochre,lean);
      #include <opaque_fragment>
    `)
  }
  return ink
}
