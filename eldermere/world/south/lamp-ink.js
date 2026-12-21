// The spill is a small analytical light field in the frame of the wain.
// The wheels, lamps and turf share the same register. No additional lights
// have to be evaluated in the rest of the valley.
export const lot=[210.46,185.2],bearing=1.302
const tilt=Math.cos(bearing).toFixed(6),turn=Math.sin(bearing).toFixed(6)
const lamps=`
  vec3 coachHere(){
    vec3 p=vInkWorld-vec3(${lot[0]},10.085,${lot[1]});
    p.xz=mat2(${tilt},${turn},-${turn},${tilt})*p.xz;
    return p;
  }
  float coachPool(vec3 p,vec3 at,float w){
    vec3 d=p-at;
    float r=dot(d,d);
    return w*w/(w*w+3.7*r);
  }
  float coachSpill(vec3 p){
    vec3 q=abs(p);
    float flame=1.+.051*sin(inkClock*9.55+1.3*p.x)+.034*sin(inkClock*22.08-p.z);
    float lamps=coachPool(q,vec3(2.44,2.453,1.038),.94)*.99;
    float cups=coachPool(p,vec3(-3.94,.23,1.29),.976)+
               coachPool(p,vec3(-2.26,.23,1.808),.74)+
               coachPool(p,vec3(1.68,.23,1.951),.82);
    float stock=coachPool(p,vec3(.063,.43,1.329),1.11)+
                coachPool(p,vec3(-2.97,.53,-.294),1.1)+coachPool(p,vec3(.11,.24,-1.66),.817);
    float glass=coachPool(vec3(max(q.x-1.43,0.),q.yz),vec3(0.,2.39,1.07),.785);
    return flame*(.78*lamps+.39*glass+.82*stock+.83*cups);
  }
`
const turf=`
   if(max(abs(vInkWorld.x-${lot[0]}),abs(vInkWorld.z-${lot[1]}))<8.) {
     vec3 p=coachHere();
     float shade=(1.-smoothstep(4.,7.,length(p.xz)))*coachSpill(p);
     float press=clamp(.58+landSmall+.97*landLarge,0.,1.);
     float shutter=sin(31.*p.x+13.*p.z+5.4*landLarge);
     outgoingLight+=(.46+.48*press+.131*shutter)*shade*
       vec3(.423,.119,.018)*(vec3(.317)+4.07*diffuseColor.rgb);
   }
`
const body=`
   vec3 hp=coachHere();
   float glow=coachSpill(hp);
   outgoingLight+=vec3(.43,.132,.031)*glow*(.14+1.392*diffuseColor.rgb);
`
const pane=`
   vec3 p=coachHere();
   float nearDoor=step(1.749,abs(p.x));
   float k=floor(p.x/.72+.5);
   vec2 q=mix(vec2((p.x-.72*k)*3.83,(p.y-2.34)*1.91),vec2(p.z,p.y-3.556)*2.14,nearDoor);
   float shutter=sin(4.1*k+9.31*sign(p.z)+.921*p.x);
   vec2 grain=texture2D(inkPlate,p.xy*.294+p.zy*.238).ba;
   float pooled=length(q*vec2(.81,1.1)+vec2(shutter*.279,.133));
   float flicker=.96+.045*cos(inkClock*4.8+k)+.043*sin(inkClock*1.8+shutter);
   float slit=pow(max(0.,.61-shutter),2.)*(1.-smoothstep(.14,.85,abs(q.x+.55)));
   float bed=clamp(1.59-pooled*1.13+.176*shutter-.202*slit,0.,1.9);
   vec3 amber=mix(vec3(.178,.024,.008),vec3(1.13,.384,.052),smoothstep(.094,1.28,bed));
   vec3 mint=mix(vec3(.016,.046,.039),vec3(.27,.52,.341),smoothstep(0.,1.34,bed));
   float blue=step(.564,shutter)*(1.-nearDoor);
   float inner=smoothstep(.834,1.72,bed);
   vec3 lit=mix(amber,mint,blue)+vec3(.934,.652,.237)*inner;
   outgoingLight=.229*outgoingLight+lit*flicker*(.47+.731*grain.y+.21*grain.x);
`
const oil=`
   vec3 p=coachHere();
   vec2 grain=texture2D(inkPlate,p.xy*.592+p.zy*.37).ba;
   float flicker=.98+.051*cos(inkClock*7.8+p.z*3.11)+.046*sin(inkClock*14.85+3.7*p.x);
   float vertical=abs(vGouge.y-.411);
   float hot=1.-smoothstep(.08,.47,vertical+.081*sin(p.z*43.+.64*sin(inkClock*13.3)));
   float glaze=.56+.283*cos(47.91*vGouge.x)+.21*sin(vGouge.x*34.+3.91)+.32*grain.y;
   vec3 lit=mix(vec3(.39,.101,.007),vec3(1.92,.938,.181),hot*glaze);
   outgoingLight=.152*outgoingLight+flicker*lit*(.79+.22*grain.x);
`
export function wax(shader,kind){
 shader.fragmentShader=shader.fragmentShader
   .replace('void main() {',lamps+'\nvoid main() {')
   .replace('#include <opaque_fragment>',({turf,pane,oil,body})[kind]+'\n#include <opaque_fragment>')
}
export function lampStock(studio,key,type,kind){
 const brush=studio.material('coach-'+key,{kind:type,side:2})
 const cut=brush.onBeforeCompile
 brush.onBeforeCompile=(shader,...rest)=>{
    cut(shader,...rest)
    wax(shader,kind)
 }
 brush.customProgramCacheKey=()=> 'eldermere-coach-'+kind
 return brush
}
