import * as THREE from 'three';
import {Carving, glaze} from './carve.js';
import {worldTexture} from './valley.js';
import {moonwort} from './moonwort.js';
import {trail} from './grove.js';
import {sculptCap,buttonBed} from './pileus.js';
import {leaflet,rounded,skinPoint} from './heartwood.js';
import {TAU, clamp, mix, smooth, random, pathMargin, roadX, roadWidth} from './land.js';

// Each cap has a continuous wavy edge. A second surface starts at the stem
// and folds into that same edge, forming real, pleated gills in silhouette.
function grow(caps, stems, opt) {
  const {x, y, z, h, lean, fore, bowl, tilt, shade, seed, detail} = opt;
  // A mature cap can open or wither without changing the buried stalk.
  const r=opt.stock ?? opt.r, taper=Math.min(1,1.35*opt.r/r);
  const rnd = random(seed), twist = rnd(0, TAU), bow = rnd(-0.115, 0.115);
  const stemSides = opt.crown && detail===3 ? 24 : [5, 8, 16, 26][detail], joints = [3, 5, 8, 13][detail];
  const ox = x + lean, oz = z + fore, rim = y + h;
  const stockNeck = r * (opt.cup ? .61 : opt.vermilion ? .792 : 1)* Math.min(0.2, 0.086 + h/r * 0.044);
  const face = Math.atan2(-ox, 8 - oz);
  const sx = Math.sin(face), sz = Math.cos(face);
  const squash = rnd(0.81, 1.08), asymmetric = rnd(-0.12, 0.12);
  const stalkTint = glaze(opt.vermilion?0x8e282a:0x844337,opt.vermilion?0xea6749:0xe38158,rnd(.26,.84));
  const path = [], tall=opt.tall, broadCup=opt.cup && r>.18;
  for (let i = 0; i <= joints; i++) {
    const t = i / joints, radial = 0.72 + 0.84 * (1-t)**4 + 0.51 * t**8;
    const sway = Math.sin(t * Math.PI) * h * bow * (opt.reaching ? .243 : opt.cup ? .377 : tall ? .49 : 1.6);
    path.push([
      x + lean * (opt.reaching?t**4.03:tall?t*t:t) + sway * Math.cos(twist + t * 3.1),
      y + (h + Math.min(r,opt.r) * 0.083) * t - (1 - t) * Math.min(0.53, 0.22 * h),
      z + fore * t + sway * Math.sin(twist + t * 3.1),
      stockNeck * radial * mix(1,taper,smooth(.06,.71,t)),
      shade * (0.41 + 0.55 * Math.sin(t * Math.PI) + 0.11 * t)
    ]);
  }
  if(opt.crown==='blush') {
    // A younger, paired bell on the outer edge of the bank. The foot
    // first grows into the slope, then turns back into the moonlight.
    for(let i=0;i<=joints;i++) {
      const t=i/joints;
      const s=Math.sin(t*Math.PI);
      path[i]=[mix(x,ox,t)+.263*s+.018*Math.sin(2*Math.PI*t),
        mix(y-.142,rim-.138*r,t),mix(z,oz,t)+.036*s,.077+.077*(1-t)**3+.024*t**7,
        .567+.536*s-.478*t**4];
    }
  }
  if(opt.crown==='west') {
    // The old root runs under the bank before emerging in the clearing.
    // Leave the broad foot below ground and turn upwards in a long arc.
    path.splice(0,path.length,
      [x,y-.69,z,.54,.27],[-5.61,1.45,-10.794,.401,.32],
      [-5.07,1.49,-10.83,.318,.49],[-4.761,1.732,-10.87,.239,.68],
      [-4.626,2.146,-10.903,.191,.89],[-4.625,2.581,-10.937,.164,1.11],
      [-4.647,3.021,-10.971,.143,1.21],[-4.605,3.466,-10.983,.132,1.28],
      [-4.516,3.882,-11.042,.133,1.17],[-4.445,4.266,-11.134,.129,.93],
      [-4.417,4.61,-11.251,.126,.74],[-4.401,4.931,-11.382,.132,.58],
      [-4.36,5.124,-11.473,.146,.41],[-4.312,rim-.094*r,oz,.174,.18]);
  }
  if(opt.reaching) {
    // A bending stem straightens and narrows as it enters the bell.
    path.splice(joints-3,4,[x+.194,3.882,z+.036,.084,.91],
      [x+.603,4.444,z+.06,.097,1.59],
      [ox-.106,4.967,oz-.033,.069,1.71],[ox,rim-.332*r,oz,.052,.82]);
  }
  if(opt.crown==='east') {
    const base=path[joints-6];
    for(let j=1;j<=6;j++) {
      const t=j/6,u=.34*t+.66*smooth(0,1,t);
      path[joints-6+j]=[mix(base[0],ox,u),mix(base[1],rim-.129*r,t),
        mix(base[2],oz,t)-.047*Math.sin(Math.PI*t),.394-.034*Math.sin(Math.PI*t),
        mix(base[4],.22,t*t)];
    }
  }
  // Follow the bend of tall stems, whose necks can lean several feet to
  // one side of their root stock. The cap itself has a separate underside.
  const west=opt.crown==='west', obstacleTop=west ? rim-1.32 : y+3.51;
  if(opt.nav && h>0.63) for(let j=west?2:1;j<path.length;j++) {
    const [px,py,pz,w]=path[j];
    if(py>obstacleTop) break;
    if(Math.hypot(px-x-lean*(tall ? .02 : .21),pz-z-fore*.21)+w<r*.145)continue;
    if(pathMargin(px,-pz)<w+0.127)continue;
    opt.nav.obstacle(px,pz,w*1.037,1.08,py-0.541);
  }
  if(!opt.nav)for(let j=1;j<joints;j++) {
    const t=j/joints;
    const swing=opt.cup ? .31 : 1;
    path[j][0]+=.099*swing*h*Math.sin(t*Math.PI)*Math.sin(twist+2.43*t);
    path[j][2]+=.066*swing*h*Math.sin(t*Math.PI)*Math.cos(twist+2.43*t);
    path[j][3]*=.817+.097*Math.sin(t*7.8+twist);
  }
  if(broadCup) {
    const p=path[joints-1];
    p[1]=Math.min(p[1],rim-.411*r);
    path[joints]=[ox,rim-.24*r,oz,stockNeck*.791,.32];
  }
  const steps=opt.reaching ? 4 : detail>1 ? 2 : 1;
  const stem=steps>1 ? rounded(path,steps) : path;
  // Only the camera can reach a high, overhanging neck. The shorter
  // contact cylinders follow each bend without widening the footprint.
  if(tall||opt.crown)for(let j=1;j<stem.length;j++) {
    const a=stem[j-1],b=stem[j];
    if(!tall && b[1]<obstacleTop-.54)continue;
    const radius=Math.max(a[3],b[3])*1.1+.5*Math.hypot(a[0]-b[0],a[2]-b[2]);
    opt.nav.trunk((a[0]+b[0])*.5,(a[2]+b[2])*.5,radius,b[1]-a[1]+.09,a[1]-.045,true);
  }
  // The last ring is level. Its actual vertices form the inside edge
  // of the gill fan, including the tiny flutes of the stalk.
  const neck=opt.crown || broadCup ? {first:stems.count,sides:stemSides,rows:stem.length-1,p:stem.at(-1)} : null;
  stems.tube(stem, stalkTint, stemSides, 1, (p, a, j) => {
    const t=j/steps;
    const phase = a * 7 + twist + t * .107, grain=Math.cos(phase)+.47*Math.cos(4*a-t*.29);
    const k = 1 + .073*grain;
    const section = stem[j];
    p[0] = mix(section[0], p[0], k);
    p[2] = mix(section[2], p[2], k);
    if(neck && j===neck.rows) {
      p[0]=section[0]+k*section[3]*Math.cos(a);
      p[1]=section[1];
      p[2]=section[2]-k*section[3]*Math.sin(a);
    }
    p[3] *= .91 + .321*grain;
    if(opt.cup)p[3]*=.18+.71*smooth(.29,.74,t/joints);
    if(opt.vermilion && detail>1) {
      // Light from the clearing rakes across a few flutes. The collar
      // casts a short shadow, the cap a much wider one at the throat.
      const v=t/joints;
      const side=((p[0]-section[0])*sx+(p[2]-section[2])*sz)/section[3];
      const pool=smooth(-.87,.74,side+.24*Math.sin(t*1.31+a*2));
      const collar=neck ? 0 : smooth(.48,.67,v)*smooth(.757,.681,v);
      const throat=smooth(.79,.99,v);
      p[3]*=(.43+.74*pool)*(1-.43*collar-.66*throat);
      p[4]+=.0041*Math.sin(3*a+v*9.7+twist);
    }
    p[5] *= .43;
    return p;
  });
  sculptCap(caps,opt.gills||stems,stems,{...opt,ox,oz,rim,sx,sz,squash,asymmetric,twist,neck,grove:true});
  if(detail>1 && !opt.cup && !opt.crown) {
    // The fine mantle tears away from the cap as the stalk grows. One
    // side of the remaining collar curls up where the veil split.
    const k=Math.floor(joints*.74),p=path[k],neck=stockNeck*taper;
    if(opt.nav && p[1]-neck-y<3.22 && pathMargin(p[0],-p[2])>neck*1.72) {
      opt.nav.obstacle(p[0],p[2],neck*1.71,neck*1.437,p[1]-neck);
    }
    const n=detail===3 ? 68 : 32;
    const slope=axis=>(path[k+1][axis]-path[k-1][axis])/(path[k+1][1]-path[k-1][1]);
    const tx=slope(0),tz=slope(2);
    const levels=[[-.76,1.52,.39],[-.81,1.69,.73],[-.53,1.58,.64],[-.28,1.16,.55],[.03,.79,.46],[.43,.49,.31]];
    stems.turn(p[0],p[2],levels.map(([rise,width,v])=>[p[1]+neck*rise,neck*width,v]),
      0xcb7960,n,twist,(q,a,j)=>{
        const fold=Math.sin(11*a+twist)+.46*Math.sin(a*5+1.3);
        const split=smooth(.69,.94,Math.sin(3*a-twist)*.74+.29*Math.cos(7*a));
        const flutter=Math.min(1,(5-j)*.25),f=1+flutter*(.103*fold-.33*split);
        const roll=.62*((q[0]-p[0])*tx+(q[2]-p[2])*tz);
        q[0]=mix(p[0],q[0],f)+tx*(q[1]-p[1]);
        q[2]=mix(p[2],q[2],f)+tz*(q[1]-p[1]);
        q[1]+=neck*flutter*(.19*fold+.62*split+.24*Math.cos(2*a))-roll;
        q[3]*=shade*(.64+.22*fold+.13*Math.sin(3*a));
        return q;
      });
  }
  // This is the lower surface drawn above. A broad phase cylinder covers
  // the wavy edge, then the tilt and fold depth decide head clearance.
  return function underside(px,pz) {
    const dx=px-ox,dz=pz-oz;
    const f=clamp((Math.hypot(dx,dz/squash)/opt.r-0.07)/0.93);
    return rim-tilt*(dx*sx+dz*sz)-opt.r*(0.12*Math.sin(f*Math.PI)+0.055*(1-f)+0.037);
  };
}

// [x, z, distance from foot to rim, cap radius, horizontal lean, longitudinal
// lean, crown depth, forward tilt, optional stock radius before opening].
const royal = [
  [5.91, -5.16, 5.606, 4.72, -1.548, -0.48, 0.491, 0.26],
  [-3.819, -1.6, 5.593, .653, 1.145, .134, 1.148, .062],
  [-6.65, -10.7, 3.479, 4.36, 1.838, -0.82, 0.414, 0.18],
  [4.36, -8.2, 2.19, 0.36, -0.38, 0.22, 0.428, 0.22],
  [2.897, -10.87, 3.322, 1.122, -.453, .195, .613, .137, .858],
  [8.2, -16.23, 4.94, 3.55, -0.73, 0.01, 0.335, 0.22],
  [-4.85, -5.92, 0.92, 0.76, 0.15, -0.16, 0.64, 0.17],
  [2.99, -2.65, 1.18, 0.274, 0.15, 0.14, 0.41, 0.12],
  [-3.37, 1.75, 0.69, 0.57, 0.17, -0.07, 0.55, 0.13],
  [3.25, 2.03, 0.62, 0.49, -0.21, -0.13, 0.48, 0.05],
  [5.35, 6.79, 5.95, 5.04, -0.6, 0.44, 0.45, 0.11],
  [-5.19, 8.91, 6.48, 4.73, 0.47, -0.15, 0.48, 0.07],
  [-9.64, -19.72, 5.32, 3.48, 0.07, -0.2, 0.44, 0.12],
  [4.296, -19.91, 3.173, 1.753, 0.392, 0.21, 0.581, 0.16, 1.23],
  [-6.86, -24.1, 3.78, 0.72, -0.39, 0.45, 0.41, 0.13, 2.89],
  [9.96, -26.55, 5.34, 3.76, -0.47, -0.2, 0.31, 0.16],
  [6.41, -32.82, 10.701, 2.798, -2.47, 0.03, 0.515, 0.1, 2.41],
  [-6.95, -32.64, 6.74, 1.431, 0.61, 0.85, 0.45, 0.16],
  [-8.67, -40.7, 4.79, 1.127, -0.48, 0.44, 0.37, 0.13],
  [5.91, -43.45, 4.17, 3.14, 0.26, -0.34, 0.49, 0.13, 2.89],
  [-6.04, -47.2, 3.11, 0.48, -0.39, -0.07, 0.41, 0.11]
];

// The wood is half sunk in the bank. The shoots on the upper seam
// attach to the drawn bark, so they follow the small twists in the root.
function mossyRoot(wood,leaves,knots,seed) {
  const rand=random(seed),axis=rounded(knots,3),first=wood.count,sides=11;
  wood.tube(axis,0x4f422e,sides,1,(p,a,j)=>{
    const q=axis[j],rib=Math.sin(a*4+seed+j*.23)+.47*Math.sin(a*7-j*.36);
    const high=smooth(-.05,.81,(p[1]-q[1])/q[3]);
    for(let k=0;k<3;k++)p[k]=mix(q[k],p[k],1+.086*rib);
    p[3]=.21+.24*high+.104*rib;
    p[5]*=.84;
    p[6]=glaze(0x594328,0x40542e,high);
    return p;
  });
  for(let i=0;i<58;i++){
    const v=rand(.14,.86),p=skinPoint(wood,first,sides,axis.length-1,rand(),v);
    const base=axis[Math.round(v*(axis.length-1))];
    if(p[1]<base[1]||p[1]<.05)continue;
    const a=Math.atan2(p[0]-base[0],p[2]-base[2]);
    const dye=glaze(0x253829,0x677338,rand(.04,.67));
    for(let j=0;j<4;j++){
      const span=rand(.037,.127),angle=a+j*1.36;
      leaflet(leaves,p,angle,span,span*rand(-.37,.84),span*rand(.19,.34),dye,rand(.29,.66),.51);
    }
  }
}

export function makeFungi(state) {
  const {studio,land,nav}=state;
  const rnd = random(61844);
  const cap = studio.material('cap', {map:worldTexture('caps'), hatch:1.055, side:THREE.DoubleSide});
  const veil = studio.material('veil', {side:THREE.DoubleSide, hatch:1.05});
  const stalk = studio.material('stalk', {kind:'wood', side:THREE.DoubleSide, hatch:1.05});
  const zones = new Map(), crowns = [], leaves=new Carving();
  // Grow the pendants from actual lamellae. The shorter runners sit
  // beneath the crown, the longer fronds curl over the edge of the ride.
  function garden(sample) {
    const rand=random(48718);
    moonwort(leaves,sample(.951,.993),18926,-1,1.457,.398);
    moonwort(leaves,sample(.926,.991),50222,1,1.116,.251);
    for(let i=0;i<6;i++) {
      const edge=i<3;
      const u=edge ? rand(.918,.967) : rand(.803,.974);
      const [x,y,z]=sample(u,edge?rand(.916,.995):rand(.19,.56));
      const length=Math.min(y-3.61,rand(.32,1.02)*(edge?.673:1.21));
      if(length<.24)continue;
      const gold=glaze(0x525e2a,0xb89540,rand(.19,.91));
      trail(leaves,x,y+.026,z,length,rand,gold,rand(.53,.939),true);
      if(edge)for(let j=0;j<4;j++){
        const a=rand(-1.49,1.27),reach=rand(.21,.48);
        leaflet(leaves,[x,y,z],a,reach,rand(-.49,-.206),.084*reach,gold,rand(.44,.942),.109);
      }
    }
  }
  function place(entry, detail, shade) {
    let [x,z,h,r,lean,fore,bowl,tilt,stock=r] = entry;
    const tier=royal.indexOf(entry),tall=tier===16;
    const crown=tier===0?'east':tier===1?'bell':tier===2?'west':tier===4?'blush':null;
    const rimStyle=tier===4?'lower':tier===13?'upper':null;
    if(tier===4) { h-=land.surface(x,z);shade=1.94; }
    if(tier===1) { shade=1.261; h-=land.surface(x,z); }
    // Leave the slender spent stems in place beneath the giants. Their
    // shrunken caps sit deep in shade between three open, sunlit bells.
    const spent=[3,7,14,17,18,20].includes(tier);
    const curl=spent ? .86 : tier===5 ? .68 : 0;
    if(spent)shade*=.049;
    if(tier===5||tier===15)shade*=.152;
    if(tier===13||tier===19)shade*=1.69;
    if(tall)shade*=1.15;
    // Darken the shaded third row of bells beyond the forest entrance.
    shade*=1-.381*smooth(10.93,23,-z);
    const y = land.surface(x,z) - Math.min(0.06, h*0.036);
    const key = Math.floor((z+10)/28)*64 + Math.floor((x+14)/28);
    if (!zones.has(key)) zones.set(key, [new Carving(), new Carving(), new Carving()]);
    const [caps, stems, gills] = zones.get(key);
    const underside=grow(caps, stems, {x, y, z, h, r, lean, fore, bowl, tilt, detail, shade, nav, gills,
      vermilion:true,crown,curl,tall,stock,rimStyle,garden:crown==='east'?garden:null,reaching:crown==='bell',seed:rnd(33, 9951145)|0});
    crowns.push([x+lean,z+fore,r,h+y]);
    if (h > 0.63) {
      // The old western foot is below ground. Its visible stalk is
      // covered by the curved sequence of obstacles above.
      if(crown!=='west')nav.trunk(x+lean*(tall ? .02 : .21),z+fore*.21,stock*.139,tall||crown ? 3.38 : h+.4,y-.15);
      nav.parasol(x+lean,z+fore,r*1.013,y+h+r*(bowl+0.033),underside);
    }
  }
  for (const entry of royal) place(entry, entry[3] > 3.3 || entry===royal[4] ? 3 : 2, rnd(0.99, 1.34));
  for (let i = 0; i < 340; i++) {
    const t = rnd(-22, 57), x = rnd(-39,39), r = rnd(1.52,5.31);
    if (Math.abs(x) < Math.max(7, (t + 8)*0.24) + r || pathMargin(x,t) < 2.1) continue;
    const h = r*rnd(0.98, 1.89), top = land.surface(x,-t)+h;
    if (crowns.some(([cx,cz,cr,cy]) => Math.abs(cy-top) < (r+cr)*0.64 && (cx-x)**2 + (cz+t)**2 < ((cr+r)*0.94)**2)) continue;
    place([x, -t, h, r, rnd(-1.12,1.12), rnd(-1,1), rnd(0.32,0.62), rnd(-0.09,0.3)], 1, rnd(0.48,0.99));
  }
  for (const [caps, stems, gills] of zones.values()) {
    studio.mount(caps, cap, 'Royal parasols · lacquer', 97, true);
    studio.mount(stems, stalk, 'Royal parasols · stems', 97, true);
    studio.mount(gills, veil, 'Royal parasols · fluted gills', 97, false);
  }
  // A slender second storey and the hanging garden on the nearest cap
  // give the forest a vertical rhythm even through a very narrow lens.
  {
    const caps=new Carving(),stems=new Carving(),gills=new Carving();
    const x=-11.29,z=-15.27,y=land.surface(x,z)-0.06,h=11.031-y;
    const underside=grow(caps,stems,{x,y,z,h,r:1.784,lean:1.06,fore:0.32,bowl:0.566,tilt:0.205,shade:1.223,seed:7855,detail:2,nav,gills});
    nav.obstacle(x+0.228,z+0.07,0.438,h+0.41,y-0.15);
    nav.parasol(x+1.06,z+0.32,1.811,y+h+1.07,underside);
    studio.mount(caps,cap,'Lantern in the high wood',58,true);
    studio.mount(stems,stalk,'Ladders of the high wood',58,true);
    studio.mount(gills,veil,'Gills of the high lantern',58,false);
  }
  {
    const caps=new Carving(),stems=new Carving(),gills=new Carving(),rand=random(89571);
    // The tiny ground colonies are in two distinct stages. Some bells
    // retain the dark torn cork of the egg across the bright vermilion cap.
    const cluster=(x,z,h,r,seed,shaggy,fan=false)=>{
      h+=.019;
      const reach=x<0&&r>.31 ? .324 : 0;
      const lean=reach+rand(-.139,.21)*h*(x<0||r>.14 ? .197 : .275);
      const fore=rand(-.093,.183)*h*(r<.14 ? .21 : 1);
      const age=rand(.477,.813),pitch=rand(.074,.18);
      const bowl=x<0&&r<.18 ? 1.061 : x>0&&r>.3 ? .482 : age;
      const tilt=x>0&&r>.3 ? -.163 : r<.14 ? pitch+.319*Math.sin(seed) : pitch+.17*Math.sin(seed);
      const opened=fan ? 1 : x>0 ? .47*smooth(.183,.32,r/h)*smooth(.308,.213,r) : 0;
      grow(caps,stems,{x:x-reach,y:-.019,z,h,r,lean,fore,bowl,tilt,shade:rand(.811,1.248),seed,
        vermilion:true,cup:true,detail:r>.142||fan?2:1,gills,opened,fan,
        curl:r>.28 ? .24 : .49+.42*Math.cos(seed),shaggy:shaggy?rand:null});
    };
    const clusters=[
      [-1.934,2.061,1.161,.351],[-1.451,2.12,.818,.293],
      [-1.684,2.701,.912,.097],[1.383,2.659,.927,.365],
      [1.68,3.016,.722,.086],[1.258,3.529,.471,.159]
    ];
    for(let i=0;i<clusters.length;i++)cluster(...clusters[i],3317+51*i,true,i===4);

    // A broken ring of bells fruits from three roots. Narrow fans
    // overlap in projection but grow at different heights on the wood.
    const pockets=[
      [1.603,3.137,.666,.096,1], [1.751,3.302,.553,.069,1],
      [1.542,3.343,.507,.081,1], [1.678,3.463,.347,.058],
      [.778,3.328,.396,.068], [.937,3.512,.454,.097,1],
      [.791,3.727,.417,.052], [.866,3.875,.354,.11],
      [.906,4.073,.296,.063], [1.046,4.159,.419,.108],
      [1.037,3.756,.446,.104], [1.328,3.937,.461,.079],
      [1.467,3.754,.427,.071], [1.233,4.11,.381,.099,1],
      [1.146,4.333,.276,.052], [.935,4.342,.339,.054],
      [.841,4.39,.263,.061], [.886,4.512,.31,.041],
      [.982,4.541,.358,.035], [1.166,4.55,.253,.059],
      [.867,2.806,.579,.042],[.905,2.977,.643,.034],
      [.83,2.878,.526,.029],[.956,2.94,.482,.047]
    ];
    for(const [i,[x,z,h,r,fan]] of pockets.entries())cluster(x,z,h,r,4879+47*i,i%3===1,fan);
    mossyRoot(stems,leaves,[[-2.34,-.13,2.61,.089],[-1.98,.31,2.61,.21],
      [-1.62,.36,2.83,.206],[-1.28,.28,2.803,.18],[-.98,-.095,2.55,.055]],931);
    mossyRoot(stems,leaves,[[.647,-.128,3.63,.067],[.841,.106,3.799,.131],
      [1.096,.151,3.74,.134],[1.321,.197,3.49,.131],[1.558,.318,3.217,.113],
      [1.731,.372,3.18,.166],[2.12,-.18,3.02,.129]],2179);
    mossyRoot(stems,leaves,[[1.506,.193,3.267,.059],[1.629,.31,3.198,.092],
      [1.695,.392,3.014,.092],[1.913,.143,2.856,.104],[2.032,-.068,2.89,.042]],3876);
    mossyRoot(stems,leaves,[[.791,-.066,4.18,.032],[.991,.083,4.22,.096],
      [1.203,.106,4.129,.119],[1.438,.149,3.913,.085],[1.811,-.08,3.832,.041]],3177);
    // Rosettes occupy the moist gaps below the buttons. Keep the gold
    // to the western bank, where the tip of each folded blade sees sky.
    for(const [x,z,w] of [[-1.46,3.94,.287],[-1.14,4.12,.206],[-1.26,3.62,.186],
      [1.19,3.02,.163],[1.41,4.01,.181],[.958,3.76,.118]]) {
      const y=land.surface(x,z)-.024;
      const gold=x<0,base=gold?0x977238:0x3e5730,tip=gold?0xe1b35e:0x9e9d49;
      for(let j=0;j<14;j++) {
        const a=j*2.399963+z,t=j/14;
        const rise=w*(.81+1.19*t+rand(-.127,.193));
        const length=w*(1.06-.49*t)*rand(.71,1.17);
        const dye=glaze(base,tip,rand(.09,.83));
        leaflet(leaves,[x,y,z],a,length,rise,w*rand(.136,.236),dye,rand(.63,1.24),.537);
      }
    }
    studio.mount(caps,cap,'Vermilion cups by the road',32,true);
    studio.mount(stems,stalk,'Broken veils and scales',32,false);
    studio.mount(gills,veil,'Gills of the vermilion cups',32,false);
    studio.mount(leaves,'leaf','Hanging garden of the lacquer caps',38,false);
  }
  const sprouts = [[], [], []];
  function ringOfCaps(x, z, size, count) {
    for (let i = 0; i < count; i++) {
      const a = rnd(0,TAU), w = i === 0 ? 0 : rnd(0.38,1.5)*size;
      const px = x + Math.sin(a)*w, pz = z + Math.cos(a)*w;
      if (px<0 && pz < -51.4) continue;
      if (pathMargin(px,-pz) < -0.31) continue;
      const s = size * (i === 0 ? 1 : rnd(0.14,0.69));
      const k = rnd(0,3)|0;
      sprouts[k].push([px, land.surface(px,pz)-0.022, pz, a, s, s*rnd(0.73,1.22), s, rnd(0.71,1.39)]);
    }
  }
  for (let i = 0; i < 73; i++) {
    const t = rnd(-8, 62), d = roadWidth(t) + rnd(-0.05,3.33);
    ringOfCaps(roadX(t)+(rnd()<0.5 ? -d : d), -t, rnd(0.19,0.85), rnd(2,8)|0);
  }
  for (const [x,z,h] of [[2.36,0.14,0.81],[3.1,-3.9,0.37],[-2.8,0.87,0.75],[-3.33,-3.61,0.69],[2.5,3.7,0.51]]) {
    ringOfCaps(x,z,h,10);
  }
  const bed=buttonBed(land),colonies=[];
  for (let i = 0; i < 3; i++) {
    const caps = new Carving(), stems = new Carving();
    grow(caps, stems, {
      x:0,y:0,z:0,h:[0.63,0.87,1.04][i],r:[0.55,0.41,0.61][i],lean:0.17,fore:-0.11,bowl:[0.67,0.31,0.59][i],
      tilt:0.11, shade:1.18, seed:152*i, detail:0
    });
    const places=[];
    for(const p of sprouts[i]) {
      const [x,,z,,r]=p,t=-z;
      // The mare boards on the outer bank. Preserve a worn passage
      // through the two bends for riders taking a straight approach.
      if(t>11&&t<20&&x>-.79&&x<1.83+.83*r)p[0]=1.83+.83*r;
      else if(t>=20&&t<48&&Math.abs(x-.21)<.58+.86*r)
        p[0]=.21+Math.sign(x-roadX(t))*(.58+.86*r);
      bed.seed(p,caps,places);
    }
    colonies.push({caps,stems,places});
  }
  state.buttonBed={
    support:bed.support,
    finish(){
      bed.plant();
      for(const {caps,stems,places} of colonies) {
        studio.scatter(caps,places,cap,'Button caps',26,24);
        studio.scatter(stems,places,stalk,'Button stems',26,24);
      }
      delete state.buttonBed;
    }
  };
}
