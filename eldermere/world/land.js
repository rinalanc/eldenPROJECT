import {cut,makeMarchLand} from './south/ground.js';
import {westHeight} from './western-path.js';
import {carveRill,millFloor,millRoad} from './stream.js';
import {streetSupport} from './street-support.js';

// Distances are metres. The road runs north (-Z), and the lake road loops
// through the hill on its east side. Rendering and movement use one surface.
export const PI = Math.PI, TAU = 2 * PI;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, f) => a + (b - a) * f;
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function hash(i, j, seed = 47) {
  let v = Math.imul(i, 0x1b873593) ^ Math.imul(j, 0x85ebca6b) ^ seed;
  v = Math.imul(v ^ (v >>> 16), 0x21f0aaad);
  v = Math.imul(v ^ (v >>> 15), 0x735a2d97);
  return ((v ^ (v >>> 15)) >>> 0) / 4294967296;
}
export function random(seed) {
  let k = seed | 0;
  return function (a = 0, b = 1) {
    k = k + 0x6d2b79f5 | 0;
    let t = Math.imul(k ^ k >>> 15, 1 | k);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return mix(a, b, ((t ^ t >>> 14) >>> 0) / 4294967296);
  };
}
export function noise(x, z, seed) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = smooth(0, 1, x - ix), fz = smooth(0, 1, z - iz);
  return mix(
    mix(hash(ix, iz, seed), hash(ix + 1, iz, seed), fx),
    mix(hash(ix, iz + 1, seed), hash(ix + 1, iz + 1, seed), fx), fz
  );
}
function profile(knots, t) {
  for (let i = 2; i < knots.length; i += 2) {
    if (t <= knots[i]) return mix(knots[i - 1], knots[i + 1], smooth(knots[i - 2], knots[i], t));
  }
  return knots[knots.length - 1];
}
const bends = [-30, -5, -3, 0, 8, 0, 17, -1.45, 29, 2.55, 43, -3, 55, 0, 116, 0, 132, 2.25, 152, -5.3, 167, 4.15, 182, -3.5, 197, 0];
const levels = [-30, 2, -2, 0, 9, 0, 21, 0.45, 33, 1.5, 42, 1.6, 54, 4, 72, 4, 100, 4, 115, 5, 141, -2.4, 157, -3.1, 198, 8, 222, 8, 235, 10.4];
export const roadX = t => profile(bends, t);
export const roadY = t => profile(levels, t);
export const roadWidth = t => 1.86 + 0.21 * Math.cos(t * 0.108) + smooth(42, 56, t) * 0.62 + smooth(174, 205, t) * 0.86;
export const deckY = t => 4 + 2 * Math.sin(PI * clamp((t - 72) / 28)) ** 2;
export const lakeRadius = (x, t) => Math.hypot((x - 52) / (x < 52 ? 12 : 10.96), (t - 132) / 10) +
  0.034 * Math.sin(x * 0.95 + t * 0.43) + 0.045 * Math.cos(t * 0.6 - x * 0.21);
export function hartRadius(x,t) {
  const u=(x-23.3)/7.35,v=(t-139)/7.65;
  // The opposite shore curls around a gravel spit beneath the hart.
  const f=u>0&&v>0?Math.pow(u**5+v**5,0.2):Math.hypot(u,v);
  const fringe=0.022*Math.sin(t*1.041+x*0.72)+0.024*Math.cos(t*1.43-x*0.82);
  return f+fringe*smooth(31.3,26.3,x)-0.043*smooth(142.56,146.13,t)*smooth(29.4,25.1,x)*smooth(19.7,22.5,x);
}
// The reed pool opens towards a low, south-eastern saddle. Its slope keeps
// the chapel isolated against the sky when the hart bends to drink.
export function hartNotch(x,t) {
  if(t>129||x<19) return 0;
  const dx=x-21.5,dz=154.3-t;
  const along=dx*0.507+dz*0.862;
  const cross=dx*0.862-dz*0.507;
  return smooth(25.3,34.1,along)*smooth(128.36,117.62,t)*smooth(0.487,0.287,Math.abs(cross)/along);
}
export const caveX = t => 58 - 10 * smooth(164, 181, t);
export const caveWidth = t => 4.75 + 4.5 * Math.exp(-((t - 163) ** 2) / 31);
const lakeBranch = [
  [1.8, 126], [11, 129], [22, 126], [33, 125], [39, 123],
  [46, 120.5], [56, 119], [64, 123], [64.42, 132], [64, 139.5], [58, 146],
  [58, 151], [58, 164], [52, 174], [48, 181], [47.2, 185.1], [42, 187], [37, 185],
  [27, 181], [21, 170], [17, 159], [6, 153], [-5.3, 152]
];
const lakeSpur = [[33, 125], [37, 131], [40, 139], [47, 144], [58, 146]];
const dialPath = [[0,119],[-7.5,126],[-16,132],[-20,137.5],[-21.6,143],[-18,150.2],[-12,153],[-5,152]];
const hartPath = [[21,126],[17.14,129.8],[15.5,134.8],[14.62,139.1],[15.8,143.99],[18,147.3],
  [23.8,149.27],[29.29,147.12],[32.26,143.1],[32.26,139],[32.26,131],[33,125]];
export function hartDistance(x,t) {
  if (x<9||x>38||t<121||t>154) return Infinity;
  return segmentDistance(hartPath,x,t);
}
export function hermitPass(x,t) {
  if(x<68.2)return 0;
  return smooth(68.2,72.7,x)*smooth(0.285,0.171,Math.abs(t-132.7)/(x-59.82));
}
export function westDistance(x,t) {
  if (x<-34 || x>4 || t<112 || t>160) return Infinity;
  return segmentDistance(dialPath,x,t);
}
function segmentDistance(points, x, t) {
  let d2 = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1], c = points[i][0] - a, d = points[i][1] - b;
    const u = clamp(((x - a) * c + (t - b) * d) / (c * c + d * d));
    d2 = Math.min(d2, (x - a - u * c) ** 2 + (t - b - u * d) ** 2);
  }
  return Math.sqrt(d2);
}
export function branchDistance(x, t) {
  if (x < -6 || x > 78 || t < 109 || t > 196) return Infinity;
  return Math.min(segmentDistance(lakeBranch, x, t), segmentDistance(lakeSpur, x, t));
}
export function pathMargin(x, t) {
  return Math.min(Math.abs(x - roadX(t)) - roadWidth(t), branchDistance(x, t) - 1.53, westDistance(x,t)-1.36);
}

// The short climbs at either end are separated by level turning landings.
export function rampartHeight(x,t) {
  if (t<204.98 || t>214.93 || x< -46.83 || x> -17.99) return null;
  if (t<=207.62 && x>=-46.83 && x<=-27.68) return 17.94;
  const lane = Math.min(Math.abs(x+29),Math.abs(x+45.5));
  if (t<=212.28 && lane<=1.32) return mix(14.32,17.94,clamp((212.28-t)/4.66));
  if (t>=212.28 && x>=-30.32 && x<=-18) return 8+6.32*clamp((-x-18)/9.68);
  if (t>=212.28 && x>=-46.83 && x<=-34) return 8+6.32*clamp((-x-34)/10.18);
  return null;
}

// The walkable skirts and the visible slopes use the same curved contours.
// Keep them shared so many small steps cannot climb a sheer wall.
export function outerShelf(x,t,knoll=noise(x*0.061,t*0.061)-0.44) {
  const sway=knoll*1.45+0.51*Math.sin(0.319*t+0.242*x);
  const west=smooth(75.61,78.22,-x+sway),east=smooth(81.05,83.38,x+sway);
  const south=smooth(13.69,16.89,-t+sway),north=smooth(266.25,268.49,t+sway);
  return Math.max(west,east,south*smooth(5.65,11,Math.abs(x)),north);
}
export function gorge(x,t,knoll=noise(x*0.061,t*0.061)-0.44) {
  const edge=Math.abs(t-86)+smooth(4,15,Math.abs(x))*(4.7*knoll+Math.sin(x*0.221)*1.35);
  return smooth(14.1,7,edge);
}

// The causeway is a separate masonry deck spanning the riverbed. A small
// saddle in the road is left clear until the player has crossed the gorge.
export function landY(x, t) {
  const farther = Math.abs(x), d = Math.abs(x - roadX(t));
  const base = roadY(t);
  const knoll = noise(x * 0.061, t * 0.061) - 0.44;
  const n = noise(x * 0.027, t * 0.027, 101);
  const grain = noise(x * 0.42, t * 0.42) - 0.5;
  const high = smooth(38, 132, farther) + smooth(260, 310, t) + smooth(-13, -43, t);
  const city = smooth(190, 198, t) * smooth(273, 262, t) * smooth(62, 52, farther);
  const woods = smooth(110, 55, t);
  const bank = smooth(roadWidth(t) - 0.72, 6.2, d);
  const raw = (0.36 + 0.47 * woods + (1.8 + woods * 2.4) * knoll +
    (0.9 + n * 4.8) * smooth(6, 24, d) + grain * 0.41) * bank;
  let h = base + (raw + 0.044 * grain + (9 + 28 * n + 9 * knoll) * high) * (1 - city);
  if (t < 16) h *= Math.max(smooth(1.8, 5.6, Math.abs(x)), smooth(10, 16, Math.abs(t)));
  if (t > 47 && t < 65) h = mix(4, h, smooth(3.05, 6.5, Math.hypot(x, t - 56)));
  if (t > 57 && t < 115) {
    const channel = gorge(x,t,knoll);
    h = mix(h, -9.85 + knoll * 1.26 + grain * 0.35, channel);
  }
  if (x > -6 && x < 91 && t > 102 && t < 197) {
    const branch = branchDistance(x, t);
    const approach = mix(t > 149 ? -3.1 : roadY(t), -1.8 + smooth(173, 190, t) * 0.45, smooth(3, 35, x));
    h = mix(h, approach + grain * 0.078, smooth(6.45, 1.4, branch) * smooth(-4, 8, x));
    const r = lakeRadius(x, t);
    const rim = -3.77 + smooth(0.77, 1.07, r) * 1.97 + grain * 0.07;
    h = mix(h, rim, smooth(1.58, 1.04, r));
    const cave = smooth(140, 153, t) * smooth(186, 176, t) * smooth(28, 15, Math.abs(x - caveX(t)));
    h = mix(h, -1.96 + grain * 0.2 + 0.41 * smooth(167, 181, t), cave);
    const cliff = smooth(144, 153, t) * smooth(184, 177, t) *
      smooth(caveWidth(t) - 0.05, caveWidth(t) + 5.5, Math.abs(x - caveX(t))) *
      smooth(31, 15, Math.abs(x - caveX(t)));
    h += cliff * (11.2 + knoll * 4.2 + n * 8) * smooth(1.65,4.3,branch);
    const backWall = smooth(1.32, 2.1, r) * smooth(3.38, 1.92, r) * smooth(4, 10, branch);
    h += (5 + 11 * n) * backWall * smooth(0, 8, x - 39 + (t - 130) * 0.32);
    const hall = smooth(60, 64, x) * smooth(81, 78, x) * smooth(8.5, 5.3, Math.abs(t - 163));
    h = mix(h, -1.96, hall);
    h = mix(h, -1.8, smooth(4.2, 1.5, Math.abs(t-132)) * smooth(64, 66, x) * smooth(75, 71, x));
  }
  if (t > 157 && t < 198) {
    const gulf = smooth(157,165,t)*smooth(198,190,t)*smooth(19.5,10,farther);
    h = mix(h,-10.55+0.71*knoll,gulf);
  }
  if(x>8 && x<41 && t>122 && t<160) {
    const r=hartRadius(x,t),path=hartDistance(x,t);
    const west=smooth(8.6,15.52,x)*smooth(40.62,38.53,x);
    // A low shelf behind the reeds keeps an unobstructed view across the
    // water from the glade, even as the rider passes under the hart.
    const shelf=smooth(14.7,18.33,x)*smooth(29.74,23.81,x);
    const shoulder=mix(smooth(156.74,150.81,t),smooth(159.94,154.81,t),shelf);
    const clearing=west*smooth(122.67,128.24,t)*shoulder;
    const flat=smooth(0.33,1,clearing);
    const bank=smooth(139.6,146.3,t)*smooth(31.8,28.9,x)*smooth(18.1,23.4,x);
    const lake=-3.86+smooth(0.783,1.021,r)*(2.04-0.115*bank);
    const rim=Math.min(smooth(1.08,1.37,r),smooth(32.2,29.1,x)+smooth(143.2,147.3,t));
    h=mix(h,lake+grain*0.131*rim*smooth(0.61,2.03,path),flat);
  }
  if (x < 0 && t>116 && t<161) {
    const garden = Math.hypot(x+25,t-143);
    const path = westDistance(x,t);
    const sy = t<137 ? mix(roadY(t),1.14,smooth(117,137,t)) : mix(1.14,-3.03,smooth(143,154,t));
    h=mix(h,sy+grain*0.06,smooth(4.15,1.41,path)*smooth(3,12,-x));
    h=mix(h,1.14,smooth(9.27,4.98,garden)*smooth(1.27,3.26,path));
    h=mix(h,1.14,smooth(6.78,4.71,garden));
  }
  if(t<129&&x>19) {
    const low=0.21+0.031*Math.hypot(x-21.5,154.3-t)+1.181*n+0.91*knoll;
    h=mix(h,Math.min(h,low),hartNotch(x,t));
  }
  if(x>64) {
    h=mix(h,-1.8,smooth(64.13,66.2,x)*smooth(76.3,72.61,x)*smooth(125.47,127.56,t)*smooth(135.48,133.92,t));
    h=mix(h,Math.min(h,0.14+0.047*(x-64)+n*1.03+0.83*knoll),hermitPass(x,t));
  }
  // The climbing shelves meet the outer mountain skirts. Their inward
  // faces grow steeper than the mare can climb just before the map limit.
  if(x< -74||x>79||t< -12||t>264) {
    const gap=Math.max(hermitPass(x,t),hartNotch(x,t));
    const rise=mix(6.17+6.51*n+3.18*knoll,3.72,smooth(0.31,0.94,gap));
    h+=rise*outerShelf(x,t,knoll);
  }
  // Above the north wall the open ground folds under the freestanding
  // granite ridge, leaving the more intricate stone silhouettes visible.
  if(t>273)h=mix(h,Math.min(h,29.1+grain*3.2+knoll*6.1),smooth(273,292,t));
  if(x<-4&&t>87&&t<160)h=carveRill(x,t,h,grain,knoll);
  return h;
}

function makeRoute(heightAt) {
  const nodes = [];
  let length = 0;
  for (let i = 0; i <= 231 * 4; i++) {
    const t = i * 0.25, x = roadX(t), dx = roadX(t + 0.25) - roadX(t - 0.25);
    const s = Math.hypot(dx, 0.5);
    if (i) length += Math.hypot(x - nodes[i - 1].x, 0.25);
    nodes.push({x, z:-t, dx:dx / s, dz:-0.5 / s, progress:length});
  }
  function interpolate(i, f) {
    const a = nodes[i], b = nodes[i + 1];
    const x = mix(a.x, b.x, f), z = mix(a.z, b.z, f);
    return {
      x, y:heightAt(x, z), z, nearestX:x, nearestZ:z, dx:mix(a.dx, b.dx, f), dz:mix(a.dz, b.dz, f),
      length, progress:mix(a.progress, b.progress, f), width:roadWidth(-z) * 2
    };
  }
  function route(x, z) {
    let best = Infinity, ix = 0, f = 0;
    // Search a neighbourhood along the road. Its lateral excursion is < 11 m.
    const mid = clamp(-4 * z, 0, nodes.length - 1) | 0;
    const radius = Math.max(60, Math.ceil(Math.abs(x) * 2.6));
    const end = Math.min(mid + radius, nodes.length - 1);
    for (let i = Math.max(0, mid - radius); i < end; i++) {
      const a = nodes[i], b = nodes[i + 1], dx = b.x - a.x;
      const t = clamp(((x - a.x) * dx - (z - a.z) * 0.25) / (dx * dx + 0.0625));
      const d = (x - a.x - dx * t) ** 2 + (z - a.z + t * 0.25) ** 2;
      if (d < best) { best = d; ix = i; f = t; }
    }
    return interpolate(ix, f);
  }
  function sampleRoute(distance) {
    let i = 0, j = nodes.length - 1;
    while (j > i + 1) {
      const k = (i + j) >> 1;
      if (nodes[k].progress <= distance) i = k;
      else j = k;
    }
    return interpolate(i, clamp((distance - nodes[i].progress) / (nodes[i + 1].progress - nodes[i].progress)));
  }
  return {route, sampleRoute, routeLength:length};
}

// A denser grid around the walkable routes, with a shared row of vertices
// along each change in density. The nav query interpolates the drawn triangle.
function axis(spec) {
  const values = [spec[0]];
  for (let i = 1; i < spec.length; i += 2) {
    for (let v = spec[i - 1] + spec[i]; v <= spec[i + 1]; v += spec[i]) values.push(v);
  }
  return values;
}
function indexOf(a, value) {
  let lo = 0, hi = a.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (a[mid] > value) hi = mid;
    else lo = mid;
  }
  return lo;
}
// The burn has a steep rock lip towards the moors, a low walkable ford on
// the south and a narrow sluice under the two arched abutments. These heights
// feed the actual ground mesh as well as the rider and camera.
export const burnLevel=-2.985;
function cutBurn(x,t,h) {
  // The ward rests on a quarried shelf behind the uphill landing.
  if(t>171 && t<187 && x> -31 && x< -14){
    const q=smooth(171,173,t)*smooth(187,184,t)*smooth(-31,-28,x)*smooth(-14,-17,x);
    h=mix(h,Math.min(3.449,h),q);
  }
  if(x< -32 || x> -10 || t<149 || t>172)return h;
  const west=westDistance(x,t);
  const ford=smooth(149,152,t)*smooth(2.345,4.029,west);
  const x0=-21.34+.79*Math.sin((t-152)*.44);
  const r=Math.hypot((x-x0)/5.18,(t-159.79)/7.72);
  const flaw=noise(x*.318,t*.368,41052)-.4;
  const shore=1-smooth(.768,1.32,r+.167*flaw);
  const sluice=smooth(-20.15,-17.78,x)*smooth(-12.48,-15,x)*
      (1-smooth(.788,2.172,Math.abs(t-162.139-.199*(x+16))));
  const k=ford*Math.max(shore,sluice);
  h=mix(h,Math.min(h,burnLevel-.684+.381*flaw+.178*(r-.4)),k);
  // The avenue below the terrace stays walkable on either side of the gate.
  if(t>=150 && t<167){
    const v=x+24.26-(2.26/15)*Math.max(0,t-152);
    if(t<=152)h=mix(h,1,smooth(-32,-30,x)*smooth(-20,-22,x));
    else {
      const limit=mix(.97,.85,smooth(152,165,t));
      const margin=smooth(5.3,3.134,Math.abs(v));
      h=mix(h,Math.min(h,limit+.039*flaw),margin);
    }
  }
  return h;
}

// Longitudinal survey of the spring. Half-breadth and water height travel
// with the channel. The valley soil and the water use the very same bends.
const springLine = [
  [146.064,21.934,1.828,-1.987],[148.119,21.373,1.693,-1.926],
  [149.666,22.127,1.326,-1.872],[151.514,23.148,1.291,-1.692],
  [152.636,23.298,1.082,-1.423],[153.588,23.784,1.106,-1.206],
  [154.701,25.862,1.175,-.978],[155.718,28.459,1.186,-.825],
  [156.644,29.184,1.269,-.708],[157.861,28.079,.926,-.536],
  [158.924,27.876,.679,-.37],[160.793,29.436,.582,.016],
  [161.16,29.4,.372,.051]
];
export function springAt(t) {
  const k=springLine;
  let i=1;
  while(i<k.length-1 && t>k[i][0])i++;
  const a=k[i-1],b=k[i],c=k[Math.max(0,i-2)],d=k[Math.min(k.length-1,i+1)];
  const span=b[0]-a[0],u=clamp((t-a[0])/span),f=u*u*(3-2*u);
  const cubic=j=>mix(a[j],b[j],f)+span*u*(1-u)*(
      (1-u)*(b[j]-c[j])/(b[0]-c[0])-u*(d[j]-a[j])/(d[0]-a[0]));
  const scale=1+.069*Math.cos(t*2.73)+.047*Math.sin(t*4.829);
  return [cubic(1),scale*cubic(2),cubic(3)];
}
function springBank(x,t,h) {
  if(t>150&&t<159.9&&x>26.1&&x<39.97) {
    const lobe=smooth(26.1,30.4,x)*smooth(39.97,36.116,x);
    const bar=smooth(150,152.99,t)*smooth(159.9,155.2,t);
    const relief=noise(x*.718,t*.564,693)-.5;
    const mud=-.931+.41*(t-152.416)+relief*.523+.082*(x-31.758);
    h=mix(h,Math.min(h,mud),lobe*bar);
  }
  if(x>23.01&&x<37.37&&t>149.04&&t<155.98) {
    const spread=smooth(149.04,151.21,t)*smooth(155.98,153.81,t);
    const fan=smooth(23.01,25.47,x)*smooth(37.37,33.31,x);
    const top=-1.884+.331*(t-149.121)+.231*(noise(x*.611,t*.774,31)-.5);
    h=mix(h,Math.min(h,top),fan*spread);
  }
  if(t<150.01||t>163.95||x<19||x>36)return h;
  const [channel,width,y]=springAt(t);
  const distance=Math.abs(x-channel),delta=distance-width;
  const ridge=noise(x*.733,t*.692,365)-.5;
  const shelf=smooth(-.14,2.786,delta);
  const spread=4.21+.319*Math.cos(t*2.17);
  const cut=(1-smooth(1.183,spread,delta))*smooth(150.533,152.022,t)*smooth(163.637,160.553,t);
  const dry=1.154*shelf+.182*smooth(-.26,.424,delta);
  const bed=y-.219+.149*ridge+dry;
  // A little extra room for the quick bend below the rocks. Do not allow
  // a single square of terrain to bridge across the head of the spring.
  const above=smooth(152.37,155.154,t)*smooth(161.3,159.88,t);
  const lower=mix(.027,.274,above)*(1-smooth(.238,1.69,delta));
  return mix(h,Math.min(h,bed-lower),cut);
}

function northernHeights() {
  const xs = axis([-154, 4, -82, 1, -74, 2, -20, 1, -9, 0.5, 9, 1, 77, 2, 79, 1, 87, 2, 101, 4, 157]);
  const ts = axis([-64, 4, -20, 1, -8, 0.5, 72, 1, 196, 1, 264, 1, 272, 2, 282, 4, 326]);
  const stride = xs.length, ys = new Float32Array(stride * ts.length);
  for (let j = 0; j < ts.length; j++) {
    for (let i = 0; i < xs.length; i++) ys[j * stride + i] = cut(xs[i],-ts[j],landY(xs[i], ts[j]));
  }
  // A shallow green shelf descends from the birch wood toward the
  // reed pool. This surface also carries the rivulet, riders and camera.
  for(let j=0;j<ts.length;j++){
    const t=ts[j];
    if(t<=149.91||t>=163.7)continue;
    for(let i=0;i<xs.length;i++) {
      const x=xs[i];
      const crest=smooth(149.91,154.08,t)*smooth(163.7,158.38,t);
      const incline=smooth(20.31,24.54,x)*smooth(32.427,28.163,x);
      ys[j*stride+i]+=1.296*crest*incline;
    }
  }
  for(let j=0;j<ts.length;j++){
    if(ts[j]<149 || ts[j]>187)continue;
    for(let i=0;i<xs.length;i++){
      const k=j*stride+i;
      ys[k]=springBank(xs[i],ts[j],cutBurn(xs[i],ts[j],ys[k]));
    }
  }
  return {xs,ts,ys};
}

export function makeLand(survey) {
  // Both routes use the same height arrays along the border. Rebuild the
  // live support functions here, where the bridges and stairs register.
  const {xs,ts,ys}=survey??northernHeights();
  const stride=xs.length;
  const south=makeMarchLand(northSurface,survey?.grid);
  if(survey?.tiles)south.tiles=survey.tiles;
  function surface(x,z) { return z>16?south.surface(x,z):northSurface(x,z); }
  function northSurface(x, z) {
    const i = indexOf(xs, x), j = indexOf(ts, -z);
    const fx = clamp((x - xs[i]) / (xs[i+1] - xs[i])), ft = clamp((-z - ts[j]) / (ts[j+1] - ts[j]));
    const n = j * stride + i;
    return fx + ft <= 1
      ? ys[n] * (1 - fx - ft) + ys[n + 1] * fx + ys[n + stride] * ft
      : ys[n + stride + 1] * (fx + ft - 1) + ys[n + 1] * (1 - ft) + ys[n + stride] * (1 - fx);
  }
  function heightAt(x, z) {
    if(z>16)return south.heightAt(x,z);
    if(x< -14 && z< -151 && z> -202){
      const q=westHeight(x,z);
      if(q!==null)return q;
    }
    if(x<-32&&z<-101&&z>-149){
      const h=millFloor(x,-z);
      if(h!==null)return h;
    }
    if(z< -251.54&&z> -259.72&&x>32.47&&x<40.63) {
      const ground=surface(x,z);
      const stone=ground+.09*smooth(4.013,3.581,Math.hypot(x-36.55,z+255.63));
      return Math.max(stone,streetSupport(x,z,ground));
    }
    if (z < -204 && z > -216 && x < -17) {
      const h=rampartHeight(x,-z);
      // Setts extend under the first stair at both ends of the wall.
      if (h!=null) return Math.max(h,streetSupport(x,z,surface(x,z)));
    }
    if (z <= -72 && z >= -100 && Math.abs(x) < 3.5) return deckY(-z);
    // The first setts meet the raised causeway just before the gate.
    // Apply the same easing over its deck and the surrounding ground.
    const onCauseway = z < -157 && z > -198 && Math.abs(x - roadX(-z)) < 3.42;
    const base = onCauseway ? roadY(-z) : surface(x, z);
    return streetSupport(x,z,base);
  }
  const sites = {};
  function marker(name, x, z, y = heightAt(x,z)) { sites[name] = {x, y, z}; }
  marker('spawn', 0, 0);
  marker('horse', 1.5, -7);
  marker('wizard', -1.9, -56);
  marker('bridge', 0, -86);
  marker('spider', 0, -86, 16);
  marker('lookout', 0, -115);
  marker('valley', 7.82, -118.61);
  marker('lake', 52, -132, -2);
  marker('hart',36,-139,-1.82);
  marker('hartPool',23.3,-139,-2);
  marker('hermit', 66, -132);
  marker('cave', 58, -151);
  marker('chamber', 58, -163);
  marker('vault', 64.8, -163);
  marker('treasury', 73, -163);
  marker('exit', 48, -180);
  marker('gate', 0, -198);
  marker('raven', roadX(152), -152);
  marker('capital', 0, -220);
  marker('cathedral', 0, -231);
  marker('armillary', -25, -143);
  marker('mill',-59.12,-115.86,1.14);
  marker('garden', 29, -241);
  marker('rampart', -36, -206.3);
  const detour = [...lakeBranch.slice(0, 4), [37, 128], [39.1, 132], [39.2, 126.4], ...lakeBranch.slice(4)];
  function footsteps(points) {
    const path = [];
    for (let i = 1; i < points.length; i++) {
      const [x0, t0] = points[i-1], [x1, t1] = points[i];
      const steps = Math.ceil(Math.hypot(x1 - x0, t1 - t0) / 0.48);
      for (let j = (i === 1 ? 0 : 1); j <= steps; j++) {
        const x = mix(x0, x1, j / steps), z = -mix(t0, t1, j / steps);
        path.push({x, y:heightAt(x, z), z});
      }
    }
    return path;
  }
  const sideRoads = {
    mill: footsteps(millRoad).reverse(),
    hart: footsteps(hartPath),
    armillary: footsteps(dialPath),
    rampart: footsteps([[0,217.3],[-16.91,217.3],[-17,213.6],[-29,213.6],[-29,206.3],[-45.5,206.3],[-45.5,213.6],[-32,213.6],[-32,218],[0,218]]),
    garden: footsteps([[0,231],[15,233],[26.4,237.3],[24,242],[23,244.17],[0,244.17],[0,231]])
  };
  return {xs, ts, ys, south, surface, heightAt, height:heightAt, sites, branch:footsteps(detour), sideRoads, ...makeRoute(heightAt)};
}
