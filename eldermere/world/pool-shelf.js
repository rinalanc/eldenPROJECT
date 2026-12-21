import {glaze} from './carve.js';
import {noise,random,smooth,mix,TAU} from './land.js';
import {rounded,skinPoint} from './heartwood.js';
import {trail,blade} from './grove.js';

const {sin,cos,min,max}=Math;

// A projecting bed of ironstone across the front of the old sluice.
// Seen from the hand, the runnels come to light just below its lip.
// Behind it the rock turns back on both sides of the upper channel.
// Each station gives northing, front and rear, soffit and crown.
const brow=[
  [-130.921,56.518,56.733,.614,.801],
  [-130.809,56.372,57.131,.496,.998],
  [-130.518,56.193,57.582,.382,1.147],
  [-130.312,56.089,57.871,.381,1.113],
  [-130.082,56.097,57.588,.414,1.356],
  [-129.916,56.124,56.821,.397,1.573],
  [-129.723,56.162,56.711,.361,1.871],
  [-129.392,56.202,56.743,.43,2.116],
  [-129.124,56.327,56.732,.593,2.039],
  [-128.837,56.238,56.759,.541,2.348],
  [-128.643,56.174,56.791,.459,2.38],
  [-128.484,56.281,57.281,.288,2.182],
  [-128.251,56.437,57.756,-.153,2.321],
  [-127.987,56.779,58.408,-.258,2.114],
  [-127.413,57.316,59.297,-.563,1.756],
  [-126.837,57.527,59.691,-.719,1.181]
];

// The forward edge steps out twice. In each broad face leave a very
// dark break, a narrow bright return and a long slant into the next cut.
const section=[
  [.17,.017,.266],[.052,.079,.418],[.031,.13,.726],
  [-.073,.155,1.17],[-.126,.203,1.089],[-.106,.252,.711],
  [-.012,.288,.446],[.028,.298,.201],[.054,.347,.249],
  [-.053,.421,.743],[-.036,.457,.891],[.063,.482,.562],
  [.087,.556,.479],[.055,.613,.679],[.004,.642,1.092],
  [.037,.693,.742],[.142,.754,.417],[.082,.801,.843],
  [.164,.881,.797],[.399,.959,.992],[.704,1,1.071],
  [.936,.889,.79],[1,.626,.589],[1,.374,.443],
  [.973,.093,.317],[.688,-.004,.336],[.452,.043,.152]
];

export function springBrow(bank,leaves) {
  const path=rounded(brow,4),n=section.length,m=path.length-1,first=bank.count;
  const moss=random(28317);
  bank.surface(0x79372c,n,m,(u,v,i,j)=>{
    const [z,front,rear,lo,hi]=path[j];
    const [s,t,value]=section[i%n];
    const near=1-smooth(.14,.83,s);
    const step=smooth(.01,.115,v)*smooth(.998,.87,v);
    const y=mix(lo,hi,t);
    const dip=.061*sin(z*7.38+.79*t)+.027*sin(z*18.41-1.21*t);
    const streak=noise(4.73*z+.71*t,1.89*y+z*.31,978);
    const ripple=.026*sin(41.63*z+t*2.714)+.017*sin(24.6*z-3.11*t);
    const fissure=smooth(.67,.997,cos(17.516*z-.83*y+.07*sin(21.27*y)));
    const weather=near*step;
    const chip=(.114*fissure+.084*streak+ripple-.061)*weather;
    const x=mix(front,rear,s)+chip;
    const slope=y+weather*(dip+.049*streak+.018*fissure);
    const shade=(.67+.46*streak-.413*fissure)*(.69+.311*near);
    const ore=glaze(0x6d3327,0xb85635,smooth(.11,.89,streak));
    const damp=glaze(0x281e22,ore,smooth(.014,.162,t)*smooth(.684,.19,s));
    return [x,slope,z,max(.061,value*shade),u,v,damp];
  },true);
  for(const k of [0,m]){
    const [z,a,b,y,h]=path[k];
    const start=first+k*(n+1);
    const mid=bank.vertex((a+b)*.5,(y+h)*.5,z+(k?.039:-.037),0x673425,.664);
    for(let j=0;j<n;j++) {
      const p=start+j;
      if(k)bank.f.push(mid,p+1,p);
      else bank.f.push(mid,p,p+1);
    }
  }
  // Firmly seated in the same triangles as the sill, just a few
  // liverwort sprays and fine wet roots pick out the edge of the cut.
  for(const j of [6,11,13,15,18,34,39,41,43,46,47,51]) {
    const xz=j/m,band=(j%3===0?14:4);
    const [x,y,z]=skinPoint(bank,first,n,m,band/n,xz);
    const hue=glaze(0x5c5937,0x9c7a42,moss());
    if(j%3===1)trail(leaves,x+.018,y,z,moss(.183,.553),moss,hue,.273,true);
    for(let k=0;k<5;k++) {
      const a=1.041*TAU+k*2.4;
      blade(leaves,[x+.009,y-.018,z],a,moss(.023,.11),moss(.044,.137),
        moss(.008,.023),hue,moss(.48,.817),.53);
    }
  }
}
