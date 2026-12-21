import * as THREE from 'three'
import { burin } from '../ink/burin.js'
import { valleyInk } from './tor-etching.js'

// All of the ridges share the same directional cuts. In the near group
// a negative U records the two overlapping shelves behind the basalt.
// The long field of pale stone uses U as distance around the valley.
const declarations = /* glsl */ `
  uniform sampler2D inkPlate;
  uniform float inkClock;
  uniform float inkPitch;
  uniform float inkAir;
  uniform vec3 inkMist;
  uniform vec2 inkLoft;
  uniform float ridgeLayer;
  varying vec3 vInkWorld;
  varying vec2 vGouge;
  ${burin}
`

const ridgeInk = /* glsl */ `
  vec3 porphyry(vec3 stone,vec3 wash,vec3 n) {
    vec3 p=vInkWorld;
    float range=length(cameraPosition-p);
    float outer=step(.5,ridgeLayer);
    float border=step(4.5,ridgeLayer);
    float spur=step(5.5,ridgeLayer);
    float shelf=(1.-outer)*(1.-step(-2.5,vGouge.x));
    float back=(1.-outer)*(1.-step(-4.5,vGouge.x));
    float high=mix(smoothstep(10.,23.,p.y),smoothstep(8.,62.,p.y),outer);
    float side=dot(p.xz,vec2(.894,.448));
    float bank=step(3.5,ridgeLayer);
    float run=mix(vGouge.x*(744.+364.*ridgeLayer),p.x,bank);
    float axis=mix(side,run,outer-border);
    float depth=mix(1.,3.8,outer)-1.71*spur;
    vec2 q=vec2(axis,p.y)/depth;
    float root=texture2D(inkPlate,q*vec2(.007,.0027)).a-.5;
    vec2 scar=texture2D(inkPlate,q*vec2(.042,.011)+root*.009).ba-.5;
    vec2 tooth=texture2D(inkPlate,q*vec2(.078,.043)).ba-.5;
    vec2 hair=texture2D(inkPlate,q*vec2(.173,.113)).ba-.5;
    float pressure=clamp(.44+.64*scar.y+.51*root+.37*tooth.y+.31*hair.x,0.,1.);
    float east=max(0.,dot(n,vec3(.824,.501,.362)));
    float sky=max(0.,n.y);
    float light=dot(wash,vec3(.29,.57,.14))/max(.003,dot(stone,vec3(.29,.57,.14)));
    float sun=clamp(.13+.51*east+.167*sky+.236*light+.259*root,.0,1.);
    float beat=.61+.39*smoothstep(.19,.73,sun+.28*scar.y);

    // The slate splits vertically in the buttresses. Exposed beds in the
    // older ridge rise across the slope. A second set of tapering cuts
    // meets the first where one plane of stone turns under another.
    float crack=q.x-.051*q.y+.213*root+.081*scar.y+.028*tooth.y;
    float strata=sin(q.x*.611+q.y*.421)+.61*sin(q.y*.947-q.x*.813);
    float bedding=q.y+mix(.319,-.412,back)*q.x+.171*strata+.568*root+.198*scar.y+.043*tooth.y;
    float chip=.29*hair.y+.178*tooth.x;
    float width=clamp(.054+.227*pressure+.241*sun+.193*hair.x+.116*tooth.x,.028,.763);
    float ribs=openCut(crack,width,.472,chip,-3.);
    float bars=openCut(bedding,width+.069,.47,chip*.67,-3.);
    float rake=openCut(bedding+.929*q.x,.13+.218*pressure,.346,chip,-2.);
    float tip=smoothstep(.774,.97,vGouge.y);
    float fold=smoothstep(.491,.881,pressure+.29*scar.y);
    // At the western toe the bed runs into dark earth above the road.
    // Carry its vertical seams down through the undercut so both faces
    // meet the ground when viewed edge-on from the armillary.
    float soil=smoothstep(28.1,34.3,p.x+.89*root+.418*scar.y)*
               smoothstep(5.7,14.6,p.y+2.1*root+.71*scar.y);
    float moss=shelf*soil;
    float north=outer*(1.-border)*smoothstep(253.,284.,-p.z);
    float slope=mix(moss*(1.-.86*tip*fold),.51*sky+.37*back+.29*pressure,outer);
    slope=mix(slope,.86+.11*root+.13*scar.y,north);
    float cut=mix(ribs,bars,clamp(slope,0.,1.));
    float comb=cut*(.82+.41*rake)+.193*rake*pressure;
    float flecks=smoothstep(.383,.624,tooth.x+hair.x*.741+.33*scar.y);
    float ledge=smoothstep(.46,.82,.57*sun+.34*pressure+.32*scar.y);

    // A fine cleft divides each exposed plane. The sun rims one side of
    // the fracture and leaves a broader run of unprinted rock on the other.
    float cleft=fract(.746*crack+.117*strata+.094*root);
    float lip=(1.-smoothstep(.013,.083,cleft))*smoothstep(.28,.79,sun+.48*pressure);
    float seam=smoothstep(.49,.867,cleft);
    vec3 slate=vec3(.0017,.0014,.0014)+stone*(.041+.106*sun);
    float foil=smoothstep(.32,.91,sun+.21*root+.26*scar.y);
    float mark=(.19+.88*pressure)*(.32+.68*foil)*(.526+.61*high);
    vec3 chalk=mix(vec3(.088,.119,.092),vec3(.193,.193,.135),ledge);
    slate+=chalk*(mark*(comb+.413*lip)+.17*flecks*ledge)*(.45+.49*beat)*(.981-.371*seam);
    float grazing=1.-smoothstep(.071,.49,abs(dot(n,(cameraPosition-p)/max(.01,range))));
    float crown=high*high*(.11+.889*grazing)*(.32+.68*sun);
    slate+=vec3(.072,.103,.077)*crown*(.687*ribs+.416*lip)*(.341+.794*pressure);
    float stain=smoothstep(.17,.66,p.y*.046-.38*root+.243*scar.y);
    slate+=vec3(.072,.056,.034)*(.72-stain*.63)*pressure*(rake+.81*flecks);

    vec3 bed=mix(vec3(.005,.007,.006),vec3(.011,.017,.012),back);
    bed+=mix(vec3(.074,.129,.092),vec3(.127,.178,.103),back)*
         (.082+1.11*comb)*(.24+.63*sun+.63*pressure)*(.43+.71*high);
    bed+=vec3(.091,.092,.064)*ledge*(.18*flecks+.32*cut+.48*lip);
    bed*=1.156-.197*seam;
    vec3 nearHill=mix(slate,bed,moss);

    // Fine sage in the far folds, deep pine closer to the viewer. The
    // high crossing and the submerged country use the same displaced
    // geometry, so the gauze must be evaluated in current world space.
    float distanceBand=bank>.5?mix(.14,.62,step(1.5,vGouge.x)):clamp((ridgeLayer-1.)*.5,0.,1.);
    distanceBand=mix(distanceBand,.24-.124*spur,border);
    vec3 green=mix(vec3(.004,.007,.006),vec3(.018,.037,.026),distanceBand);
    vec3 silver=mix(vec3(.097,.173,.104),vec3(.159,.237,.184),distanceBand);
    vec3 crag=green+silver*(.017+comb)*(.23+.97*pressure)*(.19+1.15*sun);
    crag+=.29*stone*beat*sun;
    // At the high pass the afternoon light moves in long scumbles
    // across the bedding. Separate the near dark shoulders from the
    // older stone with a narrow opening of wind-borne vapour.
    float reach=smoothstep(292.,343.,-p.z);
    float sunward=smoothstep(.14,.92,.42*sun+.47*pressure+.34*high+.21*root);
    vec3 shale=mix(vec3(.0047,.0084,.0062),vec3(.024,.034,.027),reach);
    vec3 mineral=mix(vec3(.069,.104,.064),vec3(.136,.166,.124),reach);
    shale+=mineral*sunward*(.07+.73*comb+.117*flecks)*(.46+.73*pressure);
    crag=mix(crag,shale,.88*north);
    // The nearer outcrops are exposed to the last low sun. Carry a
    // tawny wash along the summit and turn to deep pine on the lee face.
    float tarn=smoothstep(.21,.98,vGouge.y)*(.14+.67*sun+.41*sky);
    vec3 ochre=mix(vec3(.087,.082,.052),vec3(.356,.246,.142),ledge);
    vec3 spurInk=crag*vec3(.797,.61,.55);
    spurInk+=ochre*(.018+.094*ledge+.791*comb+.51*lip+.17*flecks)*(.148+.731*tarn);
    crag=mix(crag,spurInk,spur);
    vec3 rock=mix(nearHill,crag,outer);
    float foot=smoothstep(.0,.87,1.-high);
    float veil=texture2D(inkPlate,p.xz*.0017-vec2(inkClock*.00082,0.)).a-.5;
    float rift=texture2D(inkPlate,vec2(axis,p.y)*vec2(.0017,.012)-vec2(inkClock*.00144,0.)).a-.5;
    float mist=abs(p.y-mix(11.3,31.7,outer)+depth*(4.1*veil+1.67*rift));
    float bankLight=(1.-smoothstep(.32,4.19,mist/depth))*(.44+.81*rift+.38*veil);
    vec3 gauze=mix(vec3(.033,.067,.048),vec3(.072,.126,.089),outer);
    gauze=mix(gauze,vec3(.039,.073,.075),inkLoft.y);
    float interior=clamp(.16*moss+.084*back*soil+.022*foot+.068*outer*distanceBand,.0,.52);
    float stream=bankLight*(.08+.26*moss+.53*outer-.31*spur)*smoothstep(15.,54.,range);
    float bankEdge=1.-smoothstep(.071,.81,abs(mist/depth-1.73));
    stream+=bankEdge*(.17*outer+.071*moss)*(.27+.75*bars)*(.51+.521*rift);
    float wisp=p.y-42.7-1.39*sin(.118*p.x+.043*inkClock)+2.7*rift+2.1*veil;
    float cloud=(1.-smoothstep(.1,3.42,abs(wisp)))*(.38+.29*bars+.47*root);
    float strand=1.-smoothstep(.13,1.53,abs(wisp-2.51+1.79*root));
    cloud+=strand*(.21+.14*bars)*smoothstep(-.41,.24,veil+.59*rift);
    stream+=north*cloud*(.33+.72*reach);
    gauze=mix(gauze,vec3(.112,.139,.108),north*reach*.71);
    rock=mix(rock,gauze,clamp(interior+stream,.0,.49));
    float density=max(.0,range-6.)*inkAir;
    float air=1.-exp(-density*(.19+.17*foot));
    float thick=smoothstep(.008,.024,inkAir);
    vec3 medium=mix(gauze*.64,inkMist,.27+.73*thick);
    float dusk=inkLoft.y;
    rock=mix(rock,rock*vec3(.28,.64,.77),dusk);
    rock=mix(rock,medium,air);
    rock=mix(rock,inkMist,thick*smoothstep(19.,97.,range)*.79);

    // The same shell descends behind the oaks. At walking distance the
    // pass should retain local sunlight and the moving shadows of trees.
    vec3 close=wash*(.27+.87*comb+.17*pressure)+chalk*.37*flecks*ledge;
    close=mix(close,inkMist,1.-exp(-density*.74));
    float retreat=mix(smoothstep(8.,33.,range),smoothstep(26.,57.,range),shelf);
    return mix(close,rock,retreat);
  }
`

export function mountainInk(studio,layer) {
  const brush=studio.material('porphyry '+layer,{kind:'stone',side:THREE.DoubleSide})
  if(brush.userData.porphyry)return brush
  brush.userData.porphyry=true
  const plate=brush.onBeforeCompile
  const local=layer===0
  brush.customProgramCacheKey=()=> local?'eldermere-porphyry-tor':'eldermere-porphyry'
  brush.onBeforeCompile=(program,renderer)=>{
    // Keep the common clock, pressure, world position, Lambert lighting
    // and shadows. Replace only the ink and air of the stone surface.
    const original=program.fragmentShader
    plate(program,renderer)
    program.uniforms.ridgeLayer={value:layer}
    program.fragmentShader=original
      .replace('void main() {',declarations+(local?valleyInk:ridgeInk)+'\nvoid main() {')
      .replace('#include <opaque_fragment>',`
        outgoingLight=porphyry(diffuseColor.rgb,outgoingLight,normal*mat3(viewMatrix));
        #include <opaque_fragment>
      `)
      .replace('#include <fog_fragment>','')
  }
  return brush
}
