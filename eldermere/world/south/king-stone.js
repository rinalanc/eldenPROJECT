import {mix,noise,smooth} from '../land.js';

const {sin,cos,abs,exp}=Math;
export const x0=-154,y0=3,z0=184;
export const ground=(x,y,z)=>[x0-x,y0+y,z0+z];

// The fallen head has its own tilted meridian. A point (x,y,w) on
// its carving is measured from the eye line, with +w towards the road.
const roll=-.244,pitch=.166,yaw=-.226;
const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
export function stone(x,y,w) {
  const u=cr*x-sr*y,v=sr*x+cr*y,h=cp*w+sp*v;
  return ground(1.57+cy*u+sy*h,9.679+cp*v-sp*w,11.692+sy*u-cy*h);
}

// Smooth, non-uniform horizontal sections through the head. The jaw
// contracts forward into the chin. At the temples it turns behind the ears.
const skull=[
  [-10.47,.001,5.062,2.1],[-10.14,2.28,6.33,2.41],
  [-9.17,4.389,7.137,3.477],[-8.287,5.213,7.213,4.583],
  [-7.234,6.13,7.041,6.164],[-6.73,6.426,7.059,6.739],
  [-5.321,6.833,7.343,7.675],[-3.493,7.269,7.172,8.687],
  [-1.987,7.657,7.133,9.043],[-.463,7.594,6.968,9.389],
  [1.467,7.311,7.291,9.551],[3.671,7.606,7.341,9.329],
  [5.388,7.597,6.995,8.854],[7.629,6.489,5.851,7.328],
  [9.271,4.57,4.077,5.284],[10.139,2.074,1.914,2.168],[10.389,.03,.02,.02],
];
const bridge=[
  [-4.21,0,.43,0],[-3.819,.362,.484,.143],[-3.643,1.327,.661,.327],
  [-3.427,2.352,.893,.913],[-3.141,2.641,.935,1.028],[-2.813,2.488,.836,.763],
  [-2.393,2.212,.772,.257],[-1.471,1.897,.663,.032],
  [-.391,1.214,.608,0],[.317,.883,.687,0],[1.014,.573,.897,0],[1.928,0,.692,0]
];
export function section(table,y) {
  let i=1;
  while(i<table.length-1&&table[i][0]<y)i++;
  const a=table[i-1],b=table[i],c=table[Math.max(i-2,0)],d=table[Math.min(i+1,table.length-1)];
  const span=b[0]-a[0],t=Math.min(1,Math.max(0,(y-a[0])/span)),f=t*t*(3-2*t);
  const cubic=j=>mix(a[j],b[j],f)+span*t*(1-t)*(
      (1-t)*(b[j]-c[j])/(b[0]-c[0])-t*(d[j]-a[j])/(d[0]-a[0]));
  return [cubic(1),cubic(2),cubic(3)];
}
export function taper(t){return Math.max(0,1-t*t)}
export function lid(t,s) {
  return -.066-.273*taper(t)-.099*t+.089*t*t*t+s*.041;
}
export function brow(t,s){
  return 1.261-.328*t-.346*t*t-.147*sin(3.14*(t+.027))+.094*s;
}
export function lip(t) {
  const q=abs(t);
  return -5.706-.371*t*t+.089*exp(-((q-.222)**2)/.019)+.063*t;
}
export const cheek=y=>1.483+.622*(-y-3.137)-.066*(-y-4)**2;
export const level=y=>section(skull,y);
export const bell=x=>exp(-x*x);
const eyeX=3.159,eyeR=1.723;
export function relief(x,y,septum) {
  const a=abs(x),s=x<0?-1:1;
  const b=(u,v,w,h)=>bell((a-u)/w)*bell((y-v)/h);
  let d=0,shade=1;
  // Malar arch, temple, the shallow hollow under the cheek and a
  // plane running diagonally behind the mouth to the angle of the jaw.
  d+=.871*b(4.146,-1.697,2.27,1.411)-.588*b(5.191,-4.174,1.446,1.629);
  d-=.392*b(6.177,.726,1.22,2.072);
  d+=.327*b(2.133,-2.671,1.171,1.727)+.288*b(2.787,-7.681,2.412,1.176);
  if(y> -3.9&&y<4.62){
    const t=(a-eyeX)/eyeR,g=taper(t),v=y-lid(t,s);
    const orbit=b(3.07,.172,2.041,1.038),browbone=bell((y-brow(t,s))/.593)*bell(t*.731);
    const sac=bell((v+.586+.077*t)/.344)*bell(t*.971);
    const furrow=bell((v+.956+.097*t)/.117)*bell(t*.928);
    d+=.961*browbone-1.133*orbit+.682*b(3.111,-.181,1.453,.826)+.248*sac-.14*furrow;
    d+=.217*bell((v-.276)/.291)*g-.212*bell(v/.101)*g;
    d-=.191*bell((v-.639*g-.217)/.132)*g;
    const crease=bell((a-.391+.194*sin(1.816*y))/.098)*bell((y-1.974)/.843);
    d-=.112*crease;
    shade*=1-.552*orbit-.211*furrow-.294*crease+.067*browbone;
  }
  if(y> -4.21&&y<1.928&&a<4.3){
    const [h,w,r]=septum||section(bridge,y);
    const nostril=b(.997,-3.444+.12*(a-.81),.374,.163);
    d+=h*bell(a/w)+r*bell((a-1.146)/.607)+.111*b(.97,-.076,.422,1.321);
    d-=.417*nostril+.237*b(1.753,-3.31,.166,.414);
    shade*=1-.831*nostril-.548*b(.972,-3.665,1.17,.247);
  }
  if(y< -2.621){
    const groove=bell((a-cheek(y))/.129)*bell((y+4.854)/1.664);
    const t=x/2.793,v=y-lip(t),g=taper(t);
    d+=.18*b(.284,-4.493,.211,.612)-.098*b(0,-4.419,.143,.664);
    d+=.338*b(1.218,-4.816,1.41,1.086)-.171*groove;
    d+=.478*bell((v-.189-.061*bell((a-.576)/.48))/.312)*g;
    d+=.57*bell((v+.352)/.387)*g-.154*bell(v/.081)*g;
    d-=.22*b(2.743,-6.038,.287,.343)+.273*b(.123,-6.691,1.493,.341);
    d+=.381*b(.01,-7.857,1.997,.879)-.17*b(.0,-7.888,.318,.276);
    shade*=1-.413*groove-.447*b(.364,-6.671,1.524,.368)-.53*g*bell(v/.087);
  }
  // Attrition is sparse across the portrait. A scuffed patch at the
  // broken temple continues over the high points of the cheek.
  const wound=b(5.692,-.93,1.7,1.985)*smooth(.11,-3.167,x);
  const rough=noise(x*2.87,y*2.87,355);
  d+=.112*(noise(x*1.07,y*1.136,133)-.5)+.046*(rough-.5);
  d-=wound*(.533*rough+.57*noise(x*1.96,y*1.731,226));
  shade*=1-.619*wound*rough;
  return [d,shade];
}
export function faceDepth(x,y) {
  const [r,f]=level(y),q=x/r,h=Math.sqrt(Math.max(0,1-q*q));
  return f*h*(1+.327*q*q)+smooth(.19,.55,h)*relief(x,y)[0];
}
export function face(x,y,d=0){return stone(x,y,faceDepth(x,y)+d)}
export function eye(t,s,v=0,d=0){return face(s*(eyeX+t*eyeR),lid(t,s)+v,d)}
