import * as THREE from 'three';
import {Carving, glaze} from './carve.js';
import {worldTexture} from './valley.js';
import {leaflet,rounded,veteran} from './heartwood.js';
import {TAU, PI, mix, smooth, random, roadX, pathMargin, hartNotch, hermitPass} from './land.js';

export function blade(out, p, a, length, drop, w, color, shade, bend = 0.08, folded=false) {
  if(folded)return leaflet(out,p,a,length,drop,w,color,shade,bend);
  const [x,y,z] = p, dx = Math.sin(a), dz = Math.cos(a);
  const xx = x+dx*length*0.46, zz = z+dz*length*0.46;
  const yy = y + drop*0.46 + bend*length;
  out.quad([x,y,z,0.39], [xx+dz*w,yy,zz-dx*w,0.92],
    [x+dx*length,y+drop,z+dz*length,1.15], [xx-dz*w,yy+w*0.46,zz+dx*w,0.81], color, shade);
}
export function trail(out, x,y,z, length, rnd, pigment = 0x909745, size = 1, folded = false) {
  const points = [], turns = Math.max(3, Math.ceil(length / (0.165*size)));
  const angle = rnd(0,TAU);
  for (let j = 0; j <= turns; j++) {
    const t = j / turns, w = size*(0.16 + t*0.035);
    const curl = folded ? w*smooth(0,.32,t) : w;
    const px = x + curl*Math.sin(angle+t*6.32), pz = z + curl*Math.cos(angle+t*5.35);
    const py = y - t*length;
    if (folded || !(j%3) || j === turns) points.push([px,py,pz,0.021*size*(1-t*0.82)]);
    const a = angle + j*2.5;
    if(folded) {
      const u=1.14-.54*t, span=w*rnd(.87,1.79)*u, drop=-w*rnd(.39,1.53);
      const light=rnd(.46,1.32),gold=smooth(.29,1.03,t+.38*Math.sin(a));
      const hue=glaze(pigment,0xc89a4e,.42*gold);
      leaflet(out,[px,py,pz],a,span,drop,.43*w*u,hue,light,.52);
      if(j%3===1)leaflet(out,[px,py,pz],a+2.31,.7*span,drop*.71,.32*w*u,hue,light*.79,.42);
    }else blade(out, [px,py,pz], a, w*rnd(0.8,1.7), -w*rnd(0.6,1.9), 0.61*w, pigment, rnd(0.37,1.24), 0.71);
  }
  out.tube(points, 0x6e6535, 3);
}

function crownSpray(rnd, distant = false) {
  const leaves = new Carving();
  for (let k = 0; k < 5; k++) {
    const a = 1.256*k+rnd(-0.5,0.5), ox = Math.sin(a), oz = Math.cos(a);
    const slope = rnd(-0.44,0.39);
    leaves.rod([0,0,0],[ox*.92,slope*.92,oz*.92],0.019,0x483e25,3,0.002);
    for (let j = 0; j < 7; j++) {
      const t = 0.2 + j*0.112;
      const p = [ox*t, slope*t, oz*t];
      const b = a + (j%2 ? -1 : 1)*rnd(0.61,1.76);
      const green = glaze(0x57622c, 0xa4a64a, rnd());
      const l=rnd(.25,.46),drop=rnd(-.42,.11),w=rnd(.071,.162),lum=rnd(.6,1.14);
      if(distant)blade(leaves,p,b,l,drop,w*.79,green,lum,.36);
      else leaflet(leaves,p,b,l,drop,w,green,lum,.36,true);
    }
  }
  return leaves;
}

// Bury the finest tendrils under the trampled clay at the forest entrance.
function trampled(x,z) {
  return z<1.18||Math.abs(x)>1.67?0:.18*smooth(1.18,2.78,z)*smooth(1.67,.672,Math.abs(x));
}
// Where a large root pulls away from the trunk the vertical flutes
// continue down over its shoulder and slowly fan out along the ground.
function buttress(out,root,body,r,angle,phase,color) {
  const strong=1+.17*Math.sin(phase);
  const ridge=[];
  for(let j=3;j>=2;j--) {
    const [x,y,z,w]=body[j],a=angle+.14*Math.sin(phase+j*.91);
    const reach=w*(j===3?.74:.86),width=r*(j===3?.05:.146)*strong;
    ridge.push([x+Math.sin(a)*reach,y,z+Math.cos(a)*reach,width,.73]);
  }
  const [x,y,z]=body[1],p=root[3],q=ridge[1];
  ridge.push([mix(x,p[0],.737),mix(y,q[1],.37),mix(z,p[2],.737),r*.182*strong,.811]);
  for(let i=3;i<=6;i++) {
    const [x,y,z,w]=root[i],weight=(7-i)/4;
    ridge.push([x,y+w*(.88+.43*weight),z,w*(.06+.91*weight),.63+.23*weight]);
  }
  const arc=rounded(ridge,2);
  const bark=glaze(color,0x99754d,.39);
  out.tube(arc,bark,8,1,(p,a,j)=>{
    const c=arc[j],t=j/(arc.length-1);
    const crease=Math.cos(a*4+.61*Math.sin(phase+t*7.22))+.43*Math.sin(a*3-t*4.1);
    for(let k=0;k<3;k++)p[k]=mix(c[k],p[k],1+.13*crease);
    p[3]*=.97+.41*crease;
    p[5]*=.34;
    p[6]=glaze(bark,0x546235,smooth(.19,.94,t+.088*crease)*.88);
    return p;
  });
}
function roots(out, detail, x,z,r, rnd, land, count, color,nav,aside,body) {
  const foot = land.surface(x,z);
  for (let k = 0; k < count; k++) {
    const a = TAU*k/count + rnd(-0.19,0.19);
    const length = r*rnd(2.1,4.7), twist = rnd(0.35, 1.3), phase = rnd(0,TAU);
    const steps = count > 6 ? 11 : 6, path = [];
    const size = rnd(0.19,0.4)*r;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, u = t**1.43;
      const dist = r*0.57 + length*u;
      const angle = a + 0.26*Math.cos(t*6.5+phase)*twist;
      let px = x + dist*Math.sin(angle);
      const pz = z + dist*Math.cos(angle);
      if(aside&&px<4.36)px=mix(4.36,px,.274);
      const limit = smooth(-1.1,0.56,pathMargin(px,-pz));
      const ground = land.surface(px,pz);
      const rise = Math.max(0,foot - ground) * (1-u) + (1-t)**5 * 1.57*r;
      const radius = size * (1-t)**1.13 * (0.95 + 0.23*Math.sin(t*13+phase));
      const py = ground + (rise + (0.48+0.31*Math.sin(t*16))*radius)*limit - radius*(1-limit)*0.86-trampled(px,pz);
      path.push([px,py,pz,Math.max(0.008,radius),0.61+rnd(0,0.25),1.27]);
      if(dist>1.14*r&&py+radius*1.26-ground>0.563&&pathMargin(px,-pz)>radius) {
        nav.obstacle(px,pz,radius*1.04,Math.max(0.19,radius*2.41),py-radius*1.17);
      }
      const prev=path[j-1];
      if(prev && (px-prev[0])**2+(pz-prev[2])**2>0.379) {
        const mx=(px+prev[0])*0.5,my=(py+prev[1])*0.5,mz=(pz+prev[2])*0.5,mr=(radius+prev[3])*0.5;
        if(my+mr*1.26-land.surface(mx,mz)>0.563&&pathMargin(mx,-mz)>mr) {
          nav.obstacle(mx,mz,mr*1.06,Math.max(0.19,mr*2.41),my-mr*1.17);
        }
      }
    }
    const near=z > -8.6;
    const old=count>6;
    if(old)buttress(detail,path,body,r,a+.26*Math.cos(phase+1.21)*twist,phase,color);
    if(near) {
      const roundedRoot=rounded(path,2);
      out.tube(roundedRoot,color,11,1,(q,b,j)=>{
        const p=roundedRoot[j],f=Math.sin(b*5+Math.sin(j*.31)+phase)+0.51*Math.cos(j*.49+b*3);
        for(let i=0;i<3;i++)q[i]=mix(p[i],q[i],1+0.111*f);
        q[3]*=1+.22*f;
        q[5]*=.34;
        q[6]=glaze(color,0x535c37,smooth(-.15,.74,(q[1]-p[1])/p[3]+.29*f)*.7);
        return q;
      });
      const s=k%2?-1:1;
      const tendon=roundedRoot.slice(2).map(([px,py,pz,rr],i)=>{
        const b=s*0.71+Math.sin(i*.465+phase)*0.23;
        const t=0.88*rr*Math.sin(b);
        return [px+t*Math.cos(a),py+0.96*rr*Math.cos(b),pz-t*Math.sin(a),0.087*rr+0.003];
      });
      detail.tube(tendon,s<0?0x716541:0x644733,3,0.77);
    } else out.tube(old?rounded(path,2):path,color,old?8:5,1,(q,b,j)=>{
      q[3]*=.93+.22*Math.sin(b*4+.34*j);
      q[5]*=.34;
      return q;
    });
    if (count < 7) continue;
    const ridge = path.map(([px,py,pz,rr],j) => [
      px+rr*0.38*Math.sin(j*0.64), py+rr*1.12, pz+rr*0.37*Math.cos(j*0.75), rr*0.13+0.001
    ]);
    detail.tube(near?rounded(ridge,2):ridge,0x798044,3,0.76);
    if (k % 2) {
      const p = path[5], side = a + rnd(-1.05,1.05);
      const strand = [[p[0],p[1],p[2],size*0.36]];
      for (let j = 1; j < 6; j++) {
        const b = side + 0.19*Math.sin(j);
        const px = p[0]+0.37*r*j*Math.sin(b), pz = p[2]+0.37*r*j*Math.cos(b);
        strand.push([px,land.surface(px,pz)+0.011-trampled(px,pz),pz,size*0.36*(1-j/5)]);
      }
      detail.tube(near?rounded(strand,2):strand, color, near?6:4, 0.71);
    }
  }
}

function growingTree(out, clumps, rnd, x,y,z, r,h, detail, bare, tilt=0, tendons, vines) {
  const phase = rnd(0,TAU), side = Math.sign(x) || 1;
  const ox = rnd(-0.09,0.09)*h + tilt, oz = rnd(-0.12,0.12)*h;
  const pigment = glaze(0x624636,0x857054,rnd());
  const n = detail === 2 ? 16 : detail ? 10 : 6;
  // Lift the grown crown on the outside of the bend. The feet and lower
  // bole keep their collision positions while the red sky remains open.
  const reach=detail && z< -19 && z> -51 ? Math.max(0,(8-z)*.226-Math.abs(x)) : 0;
  // The two old crowns turn into the light west of the gate. Leave
  // all exposed roots, lower branch axes and walking clearance in place.
  const crown=x===-8.6&&z===-59.5?5.23:x===-9.47&&z===-66.53?4.91:0;
  const body = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = x + ox*t + r*.42*(Math.sin(phase)-Math.sin(phase+t*8.5)) + side*reach*smooth(.233,.791,t)-crown*smooth(.42,.98,t);
    const pz = z + oz*t + r*0.52*(Math.cos(phase)-Math.cos(phase+t*7));
    const width = r*(0.84 + 0.74*(1-t)**13 + 0.09*Math.sin(t*13) - 0.77*t**1.63);
    const crownDrop=x===-9.47&&z===-66.53?3.9*smooth(.32,.98,t):0;
    body.push([px,y+h*t-(1-t)**5*r*0.74-crownDrop,pz,width,0.58+0.39*t]);
  }
  if(detail===2)veteran(out,tendons,vines,rounded(body),pigment,phase,rnd);
  else out.tube(body,pigment, detail ? 13 : 6, 1, (p,a,j)=>{
    const axis = body[j], wave = Math.sin(7*a+phase+0.39*j) + 0.7*Math.cos(3*a+phase-j*0.28);
    const width = 1 + (0.07 + 0.054*(1-j/n)) * wave;
    p[0] = mix(axis[0],p[0],width);
    p[2] = mix(axis[2],p[2],width);
    p[3] *= 1 + wave * 0.21;
    p[5] *= 0.34;
    return p;
  });
  if(bare && detail) {
    const [u,v,w,d]=body[n];
    for(const sign of [-1,1]) {
      const b=phase+sign*1.31,len=r*(sign>0 ? 1.94 : 1.43);
      const dx=Math.sin(b)*len,dz=Math.cos(b)*len;
      const twig=[[u,v-.63*d,w,d*.86],[u+dx*.18,v+.27*len,w+dz*.14,d*.69],
        [u+dx*.54,v+.46*len,w+dz*.46,d*.38],[u+dx*.73,v+.78*len,w+dz*.89,d*.23],
        [u+dx,v+len,w+dz,d*.018]];
      out.tube(twig,pigment,6);
      out.tube([twig[2].slice(0,3).concat(d*.22),[u+dx*.41,v+.96*len,w+dz*.47,d*.14],
        [u+dx*.49,v+1.18*len,w+dz*.73,.001]],pigment,4);
    }
  }
  function limb(p, a, size, width, depth, slope, trunk) {
    const run = Math.sin(a)*size, rise = size*slope, across = Math.cos(a)*size;
    const kink = rnd(-0.24,0.24), points = [];
    for (let j = 0; j <= 3; j++) {
      const t = j / 3, u = Math.sin(PI*t);
      let px = p[0] + run*t + across*u*kink;
      const py = p[1] + rise*t + size*u*0.14*Math.sin(phase+3*t);
      const pz = p[2] + across*t - run*u*kink;
      // Leave a lancet of sky between the high crowns above the pilgrim.
      // Instanced trees are built at local zero, before planting. Bending
      // those local coordinates towards the road detaches their forks.
      if(detail && j && pz>-57 && pz<7) {
        const light=smooth(-57,-49,pz)*smooth(.123,.216,py/(8-pz));
        // Ease into the clearing from the stem. A hard cut at the
        // edge of the grove can pull a whole fork sideways in one joint.
        const gap=Math.max(0,(8-pz)*.205-px*side),arc=size*t*.94;
        px+=side*light*arc*Math.tanh(gap/arc);
      }
      points.push([px,py,pz,width*(1 - (depth ? 0.56 : 0.96)*t), 0.8+t*0.18]);
    }
    out.tube(detail===2&&trunk?rounded(points):points,pigment,trunk ? 7 : (depth ? 5 : 3));
    const tip = points[3];
    if(bare&&!depth&&detail) {
      // Slender, broken tips crown the otherwise bare winter oaks.
      // Their placement is independent of the broad summer leaf scatter.
      const b=a+.64*Math.sin(phase+a*9),span=size*.48;
      for(const s of [-1,1]) {
        const [u,v,w,d]=points[s<0?2:3],q=b+s*.87;
        const dx=Math.sin(q)*span,dz=Math.cos(q)*span;
        const rise=span*(1.13+.57*Math.sin(q*7));
        const radius=Math.min(width*.17,d*.86);
        out.tube([[u,v,w,radius],[u+dx*.32,v+rise*.46,w+dz*.68,radius*.68],
          [u+dx*.84,v+rise*.61,w+dz*.83,radius*.32],[u+dx,v+rise,w+dz,.001]],pigment,3);
      }
    }
    if(!detail) {
      const i=Math.cos(a*7)<0?1:2;
      const [u,v,w,r]=points[i],b=a+(i===1?1:-1)*(1.04+.26*Math.sin(phase+a*8));
      const len=size*(i===1?.54:.49),dx=Math.sin(b)*len,dz=Math.cos(b)*len;
      out.tube([[u,v,w,r*.49],[u+dx*.63,v+len*.37,w+dz*.63,r*.28],
        [u+dx,v+len*(.95+.173*Math.cos(a*5)),w+dz,r*.026]],pigment,3);
    }
    if (!depth) {
      if (clumps && (!bare || rnd()<0.13)) {
        const scale = rnd(0.66,1.48)*(bare ? 0.53 : 1);
        clumps.push([tip[0],tip[1],tip[2],rnd(0,TAU),scale,scale*rnd(0.69,1.28),scale,rnd(0.57,1.03)]);
      }
      return;
    }
    const fork = rnd(0.5,1.13);
    limb(tip,a+fork,size*rnd(0.58,0.82),width*0.54,depth-1,rnd(0.41,1.44),false);
    limb(points[2],a-fork*1.17,size*rnd(0.59,0.87),width*0.38,depth-1,rnd(0.15,1.03),false);
  }
  const arms = detail === 2 ? 8 : detail ? 6 : 4;
  for (let i = 0; i < arms; i++) {
    const t = mix(0.35,0.95,i / (arms-1));
    const p = body[Math.round(t*n)];
    limb(p,phase+i*2.396,h*rnd(.13,.21)*(detail?1:1.19),p[3]*.43,detail,rnd(.31,1.03),detail>0);
  }
  return body;
}

function poolBranch(wood,vines,body) {
  const rnd=random(951);
  const foot=body.reduce((a,b)=>Math.abs(a[1]-5.13)<Math.abs(b[1]-5.13)?a:b);
  const arm=[[...foot.slice(0,3),0.321],[37.88,4.92,-145.81,0.237],[37.42,5.18,-145.04,0.201],
    [36.67,5.25,-144.46,0.133],[36.19,5.72,-143.89,0.085],[35.37,5.86,-143.37,0.051],[34.67,6.32,-142.96,0.012]];
  wood.tube(rounded(arm),0x463c2e,8);
  for(let i=1;i<6;i++) {
    const [x,y,z,r]=arm[i];
    for(const s of [-1,1]) {
      const tip=[x+0.44*s,y+rnd(0.83,1.74),z+0.679,0.012];
      const twig=[[x,y,z,0.497*r],[x+0.26*s,y+0.451,z+0.14,0.291*r],[x+0.19*s,y+0.69,z+0.39,0.168*r],tip];
      wood.tube(twig,0x46392f,5);
      wood.tube([twig[1],[x+0.73*s,y+0.826,z+0.471,0.015],[x+0.93*s,y+1.181,z+0.664,0.007]],0x493b30,4);
    }
    if(i<4)trail(vines,x,y,z,rnd(0.397,0.799),rnd,0x819046,0.539);
  }
}

const sentinels = [
  [-5.53, 2.85, 1.42, 17], [5.78, 2.41, 1.38, 16],
  [-6.9, -4.33, 1.32, 16], [6.97, -6.45, 1.04, 18],
  [-6.74,-14.83,1.23,15],[5.8,-12.73,1.03,16],
  [4.81,-21.61,0.96,16],[-5.23,-28.8,1.18,15],
  [10.42,-36.33,1.14,18],[-10.61,-36.3,1.01,14],
  [-10.59,-44.4,1.34,16],[10.96,-48.52,0.82,15],
  [-8.6,-59.5,1.3,21],[7.35,-57.51,1.25,19],
  [-9.47,-66.53,1.28,21],[5.65,-68.77,1.17,22],
  [-7.55,-103.31,1.17,17],[7.4,-106,1.31,14],
  [13.62,-118,1.04,13],[-6.904,-115.901,1.12,13],
  [38.71,-146.78,1,15,true],[43.43,-143.98,0.72,11],
  [68.71,-115.62,0.86,12],[64.42,-144.4,0.71,12],
  [-33.18,-157,1.3,16],[13.41,-161,0.89,14],[-10.7,-183,1.09,15]
];

export function makeGrove({studio,land,nav,buttonBed}) {
  const crossing=(x,t)=>x> -35.3&&x< -13.4&&t>149.4&&t<191.9;
  const rnd = random(19093);
  const bark = studio.material('bark', {kind:'wood', side:THREE.DoubleSide, map:worldTexture('bark'), hatch:1.11});
  const shoots = [], sprays = crownSpray(rnd), zones = new Map();
  for (const [x,z,r,h,overPool] of sentinels) {
    const key = Math.floor((z+9)/25)*8+Math.floor((x+18)/36);
    if (!zones.has(key)) zones.set(key,[new Carving(), new Carving(), new Carving()]);
    const [wood, vines, tendons] = zones.get(key);
    const y = land.surface(x,z);
    const hero = z > -18 || (z < -58 && z > -75);
    const bare = z < -51 && z > -110;
    const bend = (hero ? 0.41 : 0.08)*Math.sign(x);
    const body=growingTree(wood,shoots,rnd,x,y,z,r,h,hero ? 2 : 1,bare,bend,tendons,vines);
    if(overPool)poolBranch(wood,vines,body);
    roots(wood,tendons,x,z,r,rnd,land,hero ? 9 : 6,0x6e5c43,nav,x===5.65,body);
    if (!bare) for (let j = 0; j < (hero ? 9 : 4); j++) {
      const dx = -Math.sign(x) * rnd(0.47,1.85)*r;
      const py = y + rnd(0.25,0.57)*h;
      const pz = z+rnd(-0.56,0.95)*r;
      const base=body.reduce((a,b)=>Math.abs(a[1]-py+.46)<Math.abs(b[1]-py+.46)?a:b);
      const u=z< -19 && z> -51 ? base[0] : x;
      const arm=[[...base.slice(0,3),.131*r],[u+dx*.63,py+.11,mix(z,pz,.63),.076*r],[u+dx,py,pz,.029*r]];
      wood.tube(hero?rounded(arm):arm,0x70563a,hero?6:4);
      trail(vines,u+dx,py,pz,rnd(1.2,3.77),rnd,0x97a052,rnd(0.75,1.24),hero||z> -53);
    }
    // Along the ridge the trunks lean well away from the planting point.
    // Follow the carved sections with camera-only volumes, including the
    // swelling at the roots. Keep the original riding clearances intact.
    if(z< -93&&z> -128&&Math.abs(x)<20)for(let i=1;i<body.length;i++){
      const [ax,ay,az,ar]=body[i-1], [bx,by,bz,br]=body[i];
      const radius=Math.max(ar,br)*1.12+.5*Math.hypot(ax-bx,az-bz);
      nav.trunk(.5*(ax+bx),.5*(az+bz),radius,by-ay+.23,ay-.15,true);
    }
    nav.trunk(x,z,r*0.94,h,y-0.75);
    nav.obstacle(x,z,r*1.396,r*1.65,y-0.21);
  }
  for (const [wood, vines, tendons] of zones.values()) {
    buttonBed?.support(wood);
    buttonBed?.support(tendons);
    studio.mount(wood,bark,'Pilgrim oaks · roots and crown',106,true);
    studio.mount(vines,'leaf','Long liverwort and hanging vines',59,false);
    studio.mount(tendons,bark,'Flaring root spurs and bark shelves',38,false);
  }
  const rustle=studio.material('rustle',{kind:'leaf',wind:.026,hatch:.93,side:THREE.DoubleSide});
  studio.scatter(sprays,shoots,rustle,'Terminal sprays',50,36,false);
  const props = [[],[],[]], leaves = [];
  const planted = [];
  for (let i = 0; i < 1830; i++) {
    const t = rnd(-35,210), x = rnd(-87,92);
    const dx = Math.abs(x-roadX(t));
    if (t > 72 && t < 100 || t > 190 && Math.abs(x) < 62) continue;
    if (x > 29 && x < 76 && t > 115 && t < 186) continue;
    if (x > 10.4 && x < 41 && t>121.8 && t<154) continue;
    if (t < 71 && Math.abs(x) < Math.max(8.23, (t+8)*0.22) || dx < (t < 72 ? 6.7 : 13.2)) continue;
    if (t > 104 && x > 0 && x < 39 && t < 160 && rnd() < 0.78) continue;
    if (pathMargin(x,t) < 4 || !nav.clear(x,-t,1.4)) continue;
    if (Math.hypot(x+25,t-143)<9.5) continue;
    if (planted.some(([a,b]) => (a-x)**2 + (b-t)**2 < (t > 108 ? 31 : 11))) continue;
    const y = land.surface(x,-t) - 0.25;
    if (y < -5.2) continue;
    planted.push([x,t]);
    const cloister=t>91?smooth(0.15,0.079,Math.abs((x+1.6)/(t-52.5)+0.306))*smooth(157,123,t):0;
    const fringe=1-0.933*smooth(0.1,0.83,Math.max(hartNotch(x,t),cloister,hermitPass(x,t)));
    const w = rnd(0.68,1.44)*Math.sqrt(fringe), h = rnd(0.74,1.52)*(t>111 ? 0.73 : 1)*fringe;
    props[rnd(0,3)|0].push([x,y,-t,rnd(0,TAU),w,h,w,rnd(0.49,1.01)]);
    if(!crossing(x,t))nav.trunk(x,-t,0.69*w,14*h,y);
    if (t < 62 || t > 110) {
      leaves.push([x,y+11*h,-t,rnd(0,TAU),w*3.1,h*3.7,w*3.4,rnd(0.51,1)]);
    }
  }
  for (let j = 0; j < 3; j++) {
    const wood = new Carving();
    growingTree(wood,null,rnd,0,0,0,rnd(0.64,0.96),rnd(11.5,16),0,false);
    studio.scatter(wood,props[j].filter(p=>!clearRill(p[0],-p[2])&&!crossing(p[0],-p[2])),bark,'The dark wood',118,52,true);
  }
  const distant=crownSpray(random(19093),true);
  studio.scatter(distant,leaves.filter(p=>!clearRill(p[0],-p[2])&&!crossing(p[0],-p[2])),'leaf','Autumn canopy',114,48,false);
}
import {clearRill} from './stream.js';
