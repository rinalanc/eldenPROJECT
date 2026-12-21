import {Carving,glaze} from '../carve.js';
import {TAU,noise,random,smooth} from '../land.js';
import {strata} from '../slate.js';
import {blade,trail} from '../grove.js';
import {rock} from '../undergrowth.js';
import {leaflet} from '../heartwood.js';
import {ground,x0,y0,z0} from './king-stone.js';
import {edge} from './king-pool.js';

const {abs,sin,cos,max,min}=Math;

// The shale pitches away from the fallen king's brow. Parallel facets
// break into dissimilar blocks along three nearly vertical joints.
function bluff(out,fronds,nav,r,q) {
  const [u,v,w,h,d,lean,phase]=q;
  const [x,y,z]=ground(u,-.142,v);
  const coarse=0x625439,moss=0x647336;
  const slices=[[0,-.281,1,.374],[.123,.221,1.036,.486],[.33,.441,.883,.713],[.45,.487,.949,.731],
    [.672,.776,.857,.937],[.754,.88,.876,1.072],[.867,.946,.711,.99],[1,.991,0,.773]];
  const point=(a,k)=>{
    const [t,f,thickness,tone]=slices[k];
    const m=sin(a),n=cos(a),j=a+phase;
    const chip=.14*cos(3*j+.52*t)+.148*sin(7*j-.6*t)+.037*sin(17.281*t+a*3.71);
    const shelf=.21*sin(3*j)+.47*cos(2*a+phase);
    const rise=.081*sin(2*j-.611)+.081*chip+.187*shelf;
    const radius=thickness*(.894+chip*.717);
    const side=w*m*radius-lean*f;
    const back=d*n*radius+.041*t*d;
    const height=h*(f+rise*thickness-.067+lean*.021*m*radius)+.081*side;
    const ox=x+side,oz=z+back;
    const dye=glaze(coarse,moss,smooth(.581,.942,f+.193*chip+.173*noise(ox,oz,322)));
    const value=tone*(.47+.52*noise(ox*.931,oz*.869,76)+.137*n);
    return [ox,y+height,oz,max(.1,value),a,t,dye];
  };
  const n=w>4?19:13;
  out.surface(coarse,n,slices.length-1,(u,t,i,j)=>point(u*TAU,j));
  const solid=min(w,d)*.953;
  nav.trunk(x,z,solid,h*1.048,y0-.22);
  if(w>d*1.26)for(const s of [-1,1])nav.trunk(x+s*(w-.773*d),z,.72*d,h*.84,y0-.24);
  if(d>w*1.26)for(const s of [-1,1])nav.trunk(x,z+s*(d-.821*w),.731*w,h*.9,y0-.24);
  for(let i=0;i<(w>3?8:3);i++){
    const a=TAU*Math.round(n*r(.206,.79))/n;
    // Several sprays can pick the same lip. Move their roots along the
    // actual facet so blades never share a plane with another clump.
    const row=r()<.737?5:3,near=point(a,row),far=point(a+TAU/n,row);
    const offset=.063+.819*((.618034*i+.061)%1);
    const x=near[0]+offset*(far[0]-near[0]),y=near[1]+offset*(far[1]-near[1]);
    const z=near[2]+offset*(far[2]-near[2]);
    if(r()<.561)trail(fronds,x,y,z,r(.62,1.92),r,0x728042,r(.812,1.363));
    for(let j=0;j<7;j++) {
      const l=r(.091,.518);
      blade(fronds,[x,y-.038,z],a+j*2.4+.385*i,l,.46*l,.147*l,glaze(0x50522a,0x92a244,r()),r(.511,1.02),.845);
    }
  }
}

function spurs(r,stone,fronds,nav) {
  for(const q of [
   [0,18,9.47,10.48,8.4,1.52,1.41],
   [-8.48,17.24,6.92,7.16,7.281,1.768,.29],
   [9.16,17.46,7.159,9.132,6.99,-.93,.11],
   [3.73,23.521,7.664,5.193,5.113,1.369,2.051],
   [-11.642,10.834,5.58,5.826,5.54,-1.71,.96],
   [10.811,11.694,5.343,8.33,4.712,-1.516,5.53],
   [14.622,13.852,3.937,6.61,4.877,1.739,.27],
   [15.917,8.99,3.584,4.441,3.321,-1.18,1.4],
   [-14.22,17.535,4.315,4.331,5.797,1.427,3.011],
   [-7.12,8.64,4.33,3.711,3.577,.72,2.41],
   [7.58,7.126,3.47,3.876,4.01,.46,1.28],
   [4.27,7.673,2.951,2.756,2.673,.49,5.731],
   [-3.926,8.427,3.573,2.937,3.336,.821,2.18],
   [-1.433,7.258,2.986,1.784,2.62,.541,.51],
   [13.89,5.478,2.712,2.723,3.274,-.77,.792],
   [-10.537,5.319,3.871,2.681,3.921,.39,1.386],
   [-14.786,7.221,3.584,3.962,3.156,-.377,.141],
   [-16.961,6.424,2.671,2.331,3.758,-.55,.893],
   [-9.62,2.139,3.179,2.073,2.336,-.43,2.48],
   [10.771,2.782,2.519,2.124,2.441,-.681,3.96],
   [6.34,24.45,3.831,3.417,5.618,.13,2.981],
   [-4.37,24.31,4.411,4.851,4.814,.51,2.913],
   [-9.471,22.31,5.681,3.411,3.428,.88,.24],
   [13.321,20.19,4.771,4.114,5.272,.32,.31],
   [-22.74,12.46,4.964,3.127,4.782,1.174,.63],
   [21.63,17.378,6.73,4.392,3.926,-1.331,2.96],
   [20.86,5.766,3.787,2.331,2.761,.317,4.13]
  ])bluff(stone,fronds,nav,r,q);
}

function splitStones(state,stone,green,r) {
  const {land,nav}=state;
  for(const [ox,oz,a,n,len,high] of [
    [-11.577,1.829,.97,11,9.23,1.611],[-15.874,-1.443,2.39,17,8.57,.926],
    [-6.293,-1.831,.77,9,5.71,1.186],[11.642,-.16,-.947,12,8.76,1.34],
    [16.892,1.722,-2.466,15,10.11,1.071],
    [-9.01,25.218,1.776,17,16.57,1.367],[7.321,22.61,-1.629,15,16.04,1.436],
    [-8.561,-14.641,.43,8,3.15,.58],[9.916,-11.79,-.37,8,4.839,.644],
    [-22.39,15.881,.81,9,5.42,.931],[22.128,21.761,-1.34,9,6.73,.824]
  ]){
    const hue=glaze(0x48382f,0x776344,r());
    for(let j=0;j<n;j++){
      const u=j/n,m=1-.631*u;
      const x=x0-ox+len*u*sin(a)+r(-1.43,1.43),z=z0+oz+len*u*cos(a)+r(-1.38,1.38);
      const y=land.heightAt(x,z),h=r(.34,1.293)*m*high;
      const w=h*r(.84,2.1),d=w*r(.683,1.37);
      rock(stone,r,x,y-.04,z,w,h,d,hue,7,true,-.167);
      if(h>.252)nav.trunk(x,z,min(w,d)*.864,h*1.113,y-.127);
      if(j%3===0)for(let i=0;i<4;i++){
        const a=r(0,TAU),l=r(.313,.71);
        leaflet(green,[x,y+.611*h,z],a,l,-.153*l,l*.132,0x7e9745,.63,.77,true);
      }
    }
  }
  // Small mossy flags continue the court out to the gravel crossroads.
  // They sit almost flush, always clear of the well's first raised step.
  for(let j=0;j<187;j++){
    const q=r(0,TAU);
    const d=r(1.61,9.46);
    const [x,,z]=edge(q,d);
    if(abs(x-x0)<3.191||z>z0+2.57)continue;
    const y=land.heightAt(x,z),w=r(.08,.773);
    rock(stone,r,x,y-.012,z,w,r(.026,.126),w*.774,glaze(0x53452f,0x8c7c62,r()),6,false);
  }
}
export function escarpment(state) {
  const {studio,nav}=state;
  const stone=new Carving(),shale=new Carving(),fronds=new Carving();
  const r=random(111879);
  spurs(r,stone,fronds,nav);
  splitStones(state,shale,fronds,r);
  strata(studio,stone,'The Weeping King · the fallen shelf',361,true);
  strata(studio,shale,'The Weeping King · scraps of slate',110,true);
  studio.mount(fronds,'leaf','The Weeping King · overgrown escarpment',96,false);
}
