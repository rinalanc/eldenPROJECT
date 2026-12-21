// The village follows a mill stream flowing south (+Z). Its banks,
// landing steps, bridge rails and moving lights all share these sections.
const clamp=v=>Math.max(0,Math.min(1,v));
function ease(a,b,t) {const q=clamp((t-a)/(b-a));return q*q*(3-2*q);}
const mix=(x,y,k)=>x+(y-x)*k;
export const waterLevel=.48;
export const wheelYaw=-.312;
export const wheelSite=[-55.82,2.971,-109.6];
export const millRoad=[[0,111],[-6,112],[-14,112.4],[-19,114],[-26.4,119.3],[-33.8,120],
  [-43,120],[-55.3,120],[-59.12,120],[-59.12,115.86]];
export const landings=[139.5,134.5,129.5];
export const quayTread=d=>.538+.502*ease(5.413,6.484,d);
export const bridgeY=x=>1.14+2.348*Math.cos(Math.PI*.5*clamp(Math.abs(x+50)/8.15))**2;
export function center(t) {
  return -50-2.024*ease(120,109.6,t)+1.28*ease(109.6,98,t)-1.61*ease(143,151,t);
}
export function width(t) {
  const rough=.21*Math.sin(t*1.11)+.13*Math.cos(t*2.605);
  const r=4.5+rough*(ease(124,120,t)*ease(113,116,t)+ease(107,99,t))+
    .63*ease(124,116,t)-.337*ease(116,110,t)+1.2*ease(109,101,t);
  return r*(1-.48*ease(144,151,t))*(1-.492*ease(98,93,t));
}
export function course(f) {
  const t=151-53*clamp(f),x=center(t),d=(center(t-.06)-center(t+.06))/.12;
  const l=Math.hypot(d,1);
  return {x,y:waterLevel,z:-t,dx:d/l,dz:1/l,width:2*width(t)};
}
function travel(a,b,x,t) {
  const u=b[0]-a[0],v=b[1]-a[1];
  const f=clamp(((x-a[0])*u+(t-a[1])*v)/(u*u+v*v));
  return Math.hypot(x-a[0]-f*u,t-a[1]-f*v);
}
export function lane(x,t) {
  if(t>149||t<101||x< -75||x>4)return Infinity;
  let d=Infinity;
  for(let i=1;i<millRoad.length;i++)d=Math.min(d,travel(millRoad[i-1],millRoad[i],x,t));
  for(const side of [-1,1]){
    const px=-50+8.77*side;
    d=Math.min(d,travel([px,119],[px,143],x,t));
  }
  return Math.min(d,travel([-42,126],[-35,126.3],x,t),travel([-35,126.3],[-21.03,135.63],x,t),
    travel([-41.2,120],[-45.23,114.32],x,t),travel([-45.23,114.32],[-44.41,108.73],x,t));
}
export function clearRill(x,t) {
  if(t<91||t>157||x< -74||x> -4)return false;
  if(t<=101)return Math.abs(x-center(t))<width(t)+3.68;
  if(x< -32.99&&x> -71.31&&t<151.91)return true;
  if(t>146&&Math.abs(x-center(t))<9.7)return true;
  if(x> -14&&t>115)return false;
  return lane(x,t)<2.86;
}

// The relief outside the cultivated valley is retained down to the last
// grain of the plate. All transitions die out before the highway.
export function carveRill(x,t,base,grain,knoll) {
  if(x>=-4||x< -77||t<87||t>160)return base;
  const u=lane(x,t),r=Math.abs(x-center(t)),shore=r-width(t);
  const field=ease(-77,-69,x)*ease(-25,-33,x)*ease(96,100.1,t)*ease(156,146,t);
  const path=ease(5.88,1.57,u);
  const swale=1.11+.104*grain+.59*knoll;
  const edge=ease(-59,-72,x)*ease(107,111,t)+ease(-40,-30,x)*ease(123,133,t);
  let bed=swale+Math.max(0,edge)*(.71+2.03*knoll);
  if(t>121&&t<150&&r<20.18) {
    bed=mix(bed,1.018,ease(122.21,125,t)*ease(148,145,t));
  }
  const west=ease(-55,-57,x)*ease(-69,-64,x)*ease(105,108,t)*ease(125,122,t);
  bed=mix(bed,1.14,west);
  const east=ease(-46,-43,x)*ease(-33,-35,x)*ease(102,105,t)*ease(121,116,t);
  bed=mix(bed,1.14,east);
  const hall=ease(-62,-60,x)*ease(-39,-41,x)*ease(115,117,t)*ease(125,122,t);
  bed=mix(bed,1.14,hall);
  const orchard=ease(-62,-68,x)*ease(113,117.7,t)*ease(124,119,t);
  bed+=3.07*orchard;
  let h=mix(base,bed,field);
  const contour=mix(5.05,1.14,ease(-6,-36,x));
  if(t<123.6&&x> -39.31) {
    h=mix(h,contour+grain*.038,path*ease(-4,-8,x)*ease(123.6,121.31,t));
  }
  if(t>122&&x>-36&&x<-21) h=mix(h,1.12+grain*.056,path*ease(-21,-26,x));
  const pond=ease(154,149,t)*ease(3.92,.07,shore);
  if(t>91&&r<width(t)+5.1){
    const low=mix(-.714,.828,ease(-1.35,1.51,shore))+.093*grain;
    h=mix(h,low,pond);
    const spill=ease(96.23,93.41,t)*ease(91,93,t)*ease(5.63,2.53,r);
    h=mix(h,-9.317+grain*.08,spill);
  }
  return h;
}
export function millFloor(x,t) {
  if(t<101||t>149||x< -69||x> -32)return null;
  const d=Math.abs(x+50);
  if(d<=8.15&&Math.abs(t-120)<=1.862)return bridgeY(x);
  if(t>=125&&t<=144.82&&d>=4.47&&d<=12.53) {
    const mark=Math.min(Math.abs(t-139.5),Math.abs(t-134.5),Math.abs(t-129.5));
    return mix(quayTread(d),1.04,ease(.833,1.39,mark));
  }
  if(x< -57.56&&x> -61.624&&t>=113.3&&t<=122.53)return 1.14;
  return null;
}
export function waterBarrier(x,t,r) {
  if(x>-38||x< -62.44||t<95||t>151.73||Math.abs(t-120)<1.857)return x;
  const pivot=center(t);
  const min=width(t)+r-.011+.132*ease(124,120,t);
  if(Math.abs(x-pivot)>=min)return x;
  return pivot+(x<pivot?-min:min);
}
