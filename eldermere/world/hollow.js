import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {worldTexture} from './valley.js';
import {PI, TAU, random, noise, mix, smooth, caveX, caveWidth, lakeRadius, pathMargin, hartNotch, hermitPass} from './land.js';
import {shoulder} from './brushwood.js';
import {rock} from './undergrowth.js';
import {trail, blade} from './grove.js';
import {arch, taper, lancet} from './masonry.js';
import {workshop} from './abbey.js';
import {strata} from './slate.js';
import {makeReliquary} from './reliquary.js';
import {hollowVein} from './hollow-vein.js';

function lilyPad(shape,rnd,x,z,r,flower) {
  const a = rnd(0,TAU);
  const y = -1.978;
  const p=t=>[x+r*Math.sin(a+t*6.02),y+t*0.009,z+r*Math.cos(a+t*6.02)];
  for (let j=0;j<12;j++) {
    shape.triangle([x,y,z,0.54],p(j/12),p((j+1)/12),0x7a924e,rnd(0.71,1.11));
  }
  if (flower) {
    for (let j=0;j<9;j++) blade(shape,[x,y,z],j*2.396,r*0.49,rnd(0.091,0.25),r*0.14,0xf3c587,1.2,-0.15);
    shape.prism(x,y,z,r*0.14,r*0.21,0.118,0xeab55a,7);
  }
}

// One ancient oak has fallen from the north shore and lodged in the
// stones above the cataract. Its roots still bind the two banks.
function oakAboveTheFalls(studio,nav,lichen) {
  const wood=new Carving(),rnd=random(86658);
  const axis=[
    [59.49,0.93,-137.92,1.58],[60.17,3.61,-136.63,1.274],
    [60.83,4.21,-135.21,1.544],[61.26,4.77,-134.32,1.4],
    [61.72,4.76,-133.17,1.19],[61.76,5.24,-131.42,1.42],
    [61.43,5.06,-130.43,1.361],[61.22,4.61,-129.37,1.09],
    [60.79,3.59,-128.42,0.942],[60.62,1.38,-127.11,0.87]
  ];
  wood.tube(axis,0x62422f,15,0.78,(p,a,i)=>{
    const w=1+0.119*Math.cos(7*a+i*0.51)+0.079*Math.sin(4*a-i*0.441);
    for(let j=0;j<3;j++)p[j]=mix(axis[i][j],p[j],w);
    return p;
  });
  nav.block(61.21,-132.38,3.219,7.415,3.31,3.39,true);
  for(let k=0;k<14;k++) {
    const strand=[];
    for(let j=0;j<axis.length-1;j++){
      const a=axis[j],b=axis[j+1];
      for(let s=0;s<3;s++){
        const f=s/3,theta=k*0.519+j*0.653+0.586*Math.sin((j+f)*1.73+k);
        const r=mix(a[3],b[3],f)*0.991;
        const x=mix(a[0],b[0],f)-Math.sin(theta)*r;
        const y=mix(a[1],b[1],f)+Math.cos(theta)*r;
        const z=mix(a[2],b[2],f);
        strand.push([x,y,z,rnd(0.062,0.192)]);
        if (y>5.47&&s===0&&k%3===0) {
          const twist=rnd(-0.43,0.69),tx=x+twist,tz=z+rnd(-1.16,0.99);
          wood.tube([[x,y,z,0.389],[tx,y+1.35,tz,0.182],[tx+twist,y+1.712,tz+0.641,0.049]],0x533829,7);
        }
        if(x<61.37&&y>3.34&&rnd()<0.18) {
          trail(lichen,x,y,z,rnd(0.49,1.99),rnd,k%2?0x7a8746:0x89733d,rnd(0.59,0.93));
        }
      }
    }
    wood.tube(strand,k%4===0?0x806b38:0x77503a,5,0.813);
  }
  // A torn limb below the lintel breaks the last shaft of evening sky.
  const arm=[
    [60.58,.953,-135.912,.41],[59.62,2.018,-134.236,.374],
    [59.89,2.381,-133.867,.247],[59.92,2.827,-133.272,.19],
    [60.23,3.053,-132.647,.132],[60.32,3.61,-132.402,.047]
  ];
  wood.tube(arm,0x463528,8,.72);
  for(let i=0;i<19;i++) {
    const p=arm[2+i%3],w=rnd(.367,1.278),s=rnd(-.366,.335);
    const a=[p[0]+s,p[1]+.123,p[2]+w*.23,.038];
    const b=[p[0]+s*1.56,p[1]+w*.364,p[2]+w*.472,.026];
    const c=[b[0]+s*.21,b[1]+.163,b[2]+w*.517,.014];
    wood.tube([[p[0],p[1],p[2],.072],a,b,c],0x442c1b,4,.82);
    if(i%3===1)trail(lichen,c[0],c[1],c[2],rnd(.156,.617),rnd,0x81893f,.718);
  }
  // The fallen trunk is hollow underneath. Keep the underside and its
  // hanging roots in shade, with a few lit ridges on the outer rim.
  for(let j=0;j<wood.p.length;j+=3) {
    const x=wood.p[j],y=wood.p[j+1],z=wood.p[j+2];
    const notch=smooth(4.72,.92,Math.abs(z+132.44));
    const brow=smooth(4.64,6.31,y+.37*Math.sin(4.53*x+z));
    const grain=noise(x*2.37+z*.93,y*1.633,730);
    const cradle=smooth(5.31,1.94,Math.abs(z+132.54))*smooth(4.17,1.93,y);
    const light=(.378+.474*brow+.229*grain)*(1-.58*notch)*(1-.543*cradle);
    wood.c[j]*=light;wood.c[j+1]*=light*.921;wood.c[j+2]*=light;
  }
  studio.mount(wood,'bark','Oak above the falls',74,true);
}

// Saturated shale goes almost black where it meets the pool. Rust
// survives in higher pockets and in the grain of the dry overhang.
function shorePatina({p,c}) {
  for(let j=0;j<p.length;j+=3) {
    const x=p[j],y=p[j+1],z=p[j+2];
    const seam=noise(.91*x+.64*z,y*4.23+.19*z,581);
    const bed=noise(.794*x-.57*y,.943*z,1124);
    const wet=smooth(-1.349,-1.96,y-.176*bed+.078*seam);
    const edge=smooth(.336,.867,seam)*smooth(.306,.673,bed);
    // A quiet patch of shade under the oak gives the openwork head of
    // the key room to read. Warm light still reaches the lower strata.
    const shadeOfOak=smooth(51.51,57.67,x)*smooth(6.46,1.63,Math.abs(z+132.53));
    const under=smooth(-1.73,.526,y+.414*(bed-.5));
    const jut=smooth(47.22,45.716,x)*smooth(-1.913,-.748,y)*smooth(-133.411,-134.26,z);
    const shade=(.291+.239*bed+.361*edge)*(1-.749*shadeOfOak*under)*(1-.496*jut);
    c[j]*=shade*(1-.526*wet);
    c[j+1]*=shade*(.696+.149*edge);
    c[j+2]*=shade*(.899+.317*wet);
  }
}

function stillwater({studio,land,water,nav}) {
  const rng=random(72113), shore=new Carving(), fronds=new Carving(), lichen=new Carving();
  water.plane(51.53,-2,-132,25.75,22.6,0x3b8468,'Stillwater',111,true);
  water.wakes(44.01,-2,-131.78,1.11);
  water.wakes(44.07,-2,-131.92,0.72);
  water.plane(23.3,-2,-139,16.64,17.51,0x387060,'Hartwater',92,true);
  for(const [px,pz] of [[33.69,-138.11],[34.08,-139.86],[37.98,-138.19],[38.31,-139.78]]) {
    nav.obstacle(px,pz,0.26,3.73,-1.93);
  }
  // A slanting rock shelf keeps the waterfall visible beyond the key.
  const ledges = [
    [60.16,-127.21,2.12,4.51,2.32],[60.72,-125.45,1.66,3.85,2.1],
    [59.21,-124.4,2.44,1.92,2.01],[57.46,-124.75,2.53,0.72,1.13],
    [59.77,-137.88,2.39,2.03,1.89],[56.12,-139.04,2.42,1.54,1.41],
    [52.82,-137.16,2.22,0.74,1.01],[49.59,-136.41,0.99,0.63,1.57],
    [48.13,-127.82,1.16,0.37,1.05],[47.32,-134.5,1.25,0.73,0.81],
    [44.65,-135.329,0.41,0.19,0.43],[43.68,-127.84,0.43,0.18,0.38]
  ];
  for (const [x,z,r,h,d] of ledges) {
    const color = glaze(0x774435,0x906450,rng());
    rock(shore,rng,x,-3.59,z,r,h+1.52,d,color,9,h>2.1);
    if(h>0.59) nav.obstacle(x,z,Math.max(r,d)*0.947,h+1.89,-3.59);
    for (let k=0;k<4;k++) {
      const a=rng(0,TAU), px=x+Math.sin(a)*r*0.83,pz=z+Math.cos(a)*d*0.83;
      const rise=h*rng(0.31,0.64);
      rock(shore,rng,px,-2.54,pz,r*rng(0.29,0.61),rise+0.52,d*0.39,color,7,h>2);
    }
  }
  // Broken seams of red ironstone reach out into the pool. The strip of
  // water between them leads the eye from the key to the distant cascade.
  const oxid=random(9926),erosion=random(6319);
  for (const [x,t,r,h,d,cut=0] of [
    [45.61,134.69,1.18,1.188,0.414],[46.91,134.23,0.571,0.46,0.393],
    [50.31,137.03,2.19,2.79,1.88],[52.61,136.44,2.32,2.23,1.37],
    [57.91,138.73,2.74,4.65,1.37],[59.63,135.36,2.1,3.69,1.561,.389],
    [50.18,128.14,1.42,0.92,0.95],[53.87,127.51,1.84,1.66,0.723]
  ]) {
    const first=shore.p.length,hue=glaze(0x9d4128,0xe18856,oxid());
    shoulder(shore,erosion,x,-2.893,-t,r,h+.781,d,hue,glaze(hue,0xb75133,.62),1.132,1.12);
    // Keep scatter on an independent sequence from the worn shoreline.
    rock(new Carving(),oxid,x,-3.51,-t,r,h+1.56,d,hue,9,false,-0.283*r);
    nav.obstacle(x,-t,Math.max(r,d)*0.977,h+1.73,-3.51);
    for(let i=0;i<7;i++) {
      const angle=oxid(0,TAU),px=x+Math.sin(angle)*r*0.83,pz=-t+Math.cos(angle)*d*0.86;
      const rise=h*oxid(0.21,0.87);
      rock(shore,oxid,px,-2.48,pz,r*oxid(0.21,0.71),rise+0.47,d*0.517,glaze(0x723025,0xf17948,oxid()),7,false,-0.14*r);
    }
    // Behind the near overhang, wear the two sharp peaks back towards
    // the dark shoulder of the oak. Leave the path above them intact.
    if(h>4)for(let j=first;j<shore.p.length;j+=3){
      const a=shore.p[j],b=shore.p[j+1],c=shore.p[j+2];
      const foot=smooth(.891,.809,lakeRadius(a,-c))*smooth(58.77,57.23,a);
      const fall=Math.max(0,b+.353)*(.331+.179*noise(a*1.32,c*.94,561));
      shore.p[j+1]-=foot*fall;
    }
    // Shave the submerged spur back on its pool side only. Keep the
    // exposed stones along the walking bank in their original places.
    if(cut)for(let j=first;j<shore.p.length;j+=3) {
      const z=shore.p[j+2],reach=lakeRadius(shore.p[j],-z);
      const submerged=smooth(.892,.752,reach);
      shore.p[j+2]-=Math.max(0,z+t)*cut*submerged;
      // Follow the bedding down to the water instead of leaving an
      // upright spur between the old root and the shore.
      const slope=smooth(-136.73,-133.94,z)*submerged;
      shore.p[j+1]-=Math.max(0,shore.p[j+1]+1.947)*.586*slope;
    }
  }
  rock(shore,rng,59.37,1.84,-128.17,1.97,0.62,2.03,0x95503b,10,true);
  shorePatina(shore);
  water.fall(57.711,2.271,-129.413,-2,.246,-PI*.541,.821,.894);
  water.fall(57.902,2.289,-128.978,-2,.119,-PI*.521,.763,.674);
  water.fall(57.808,2.287,-129.706,-2,.037,-PI*.529,.644,.694);
  water.wakes(56.917,-2,-129.283,.92);
  oakAboveTheFalls(studio,nav,lichen);
  for (let i=0;i<16;i++) {
    const px=rng(58.19,60.71), pz=rng(-129.62,-126.29);
    trail(lichen,px,rng(1.83,2.25),pz,rng(0.33,1.62),rng,0x74834d,0.67);
  }
  for (let j=0;j<205;j++) {
    const a=rng(0,TAU), f=rng(0.71,1.14);
    const x=52+11.65*f*Math.sin(a),z=-132+10.01*f*Math.cos(a);
    const py=land.surface(x,z), d=lakeRadius(x,-z);
    if (x<45.6 && Math.abs(z+132)<1.56) continue;
    if (py< -2.05 && d<0.96 && rng()<0.33) {
      lilyPad(fronds,rng,x,z,rng(0.095,0.35),rng()<0.19);
      continue;
    }
    if (d<0.86 || pathMargin(x,-z) < -0.72) continue;
    if (rng()<0.24) {
      const r=rng(0.16,0.74),h=r*rng(0.63,1.44),base=Math.max(-2.28,py-0.16);
      rock(shore,rng,x,base,z,r,h,0.69*r,0x8e5844,6,true);
      if(h>0.643 && pathMargin(x,-z)>0.61)nav.obstacle(x,z,r*0.8,h,base);
    }
    // Reeds in the hollow under the oak catch less sky than those
    // beside the falls. Keep their tips clear of the key's silhouette.
    const shade=smooth(59.3,62.4,x)*smooth(3.373,.97,Math.abs(z+132.36));
    const reed=glaze(0x8c984d,0x415542,shade);
    for(let k=0;k<7;k++) {
      const a=rng(0,TAU), height=rng(0.34,0.92);
      blade(fronds,[x+rng(-0.1,0.1),-2.19,z+rng(-0.1,0.1)],a,rng(0.12,0.29),height,
        rng(0.021,0.047),reed,rng(0.58,1.28)*(1-.43*shade),0.75);
    }
  }
  for (let k=0;k<75;k++) {
    const x=rng(34,80),t=rng(109,149);
    if((x<40.74 && t>124.63)||hartNotch(x,t)>0.29)continue;
    if (lakeRadius(x,t)<1.45 || pathMargin(x,t)<3 || Math.hypot(x-68,t-132)<7) continue;
    const y=land.surface(x,-t), w=rng(1.31,4.42)*(1-hermitPass(x,t)*0.87);
    const h=w*rng(0.56,1.93);
    rock(shore,rng,x,y-0.49,-t,w,h,w*0.73,0x756451,8,true);
    nav.trunk(x,-t,w*0.76,h,y-0.51);
  }
  strata(studio,shore,'Pools of russet stone',109,true);
  studio.mount(fronds,'leaf','Water lilies and reeds',64,false);
  studio.mount(lichen,'leaf','Lichen on the falls',63,false);
}

// A vein follows the broken seam.
// Render the facets independently, with a rind, inclusions and chipped tips.
function geode(gems,rim,stone,x,y,z,w,h,lean,small=false) {
  const rnd=random(x*7912+z*3461|0),sides=rnd()<0.43?5:6;
  const n=rnd(0,TAU),taper=rnd(0.53,0.819),rz=rnd(0.48,1.09),dz=rnd(-0.24,0.24)*h;
  const hue=glaze(0x357466,0xafd3af,rnd()),value=rnd(0.44,1.25);
  const point=(a,s,t)=>[x+s*w*Math.sin(a)+lean*t,y+t*h,z+s*rz*w*Math.cos(a)+dz*t];
  const top=point(n+0.37,0.177,1);
  const rimPoints=[];
  for(let k=0;k<sides;k++) {
    const a=n+TAU*k/sides;
    rimPoints.push([point(a,0.79,-0.187),point(a,1.03,0.22),
      point(a,rnd(0.71,1.186),taper+rnd(-0.173,0.097))]);
  }
  for(let k=0;k<sides;k++) {
    const [a,b,c]=rimPoints[k],[d,e,f]=rimPoints[(k+1)%sides],s=rnd(0.39,1.19)*value;
    const tint=glaze(hue,0x7ca6a8,rnd(0.06,0.34));
    const start=rnd(0,0.591),end=start+rnd(0.13,0.28);
    const uv=(p,v,u,q)=>p.concat(s*q,u,v);
    gems.quad(uv(a,0,start,0.23),uv(d,0,end,0.24),uv(e,0.245,end,1),uv(b,0.245,start,1),tint);
    gems.quad(uv(b,0.245,start,1),uv(e,0.245,end,1),uv(f,0.682,end,1.28),uv(c,0.682,start,1.14),tint);
    gems.triangle(uv(c,0.682,start,1),uv(f,0.682,end,1.17),uv(top,0.999,(start+end)*0.5,1.74),tint,1.414);
    if(!small && k%3===0) {
      rim.tube([b.concat(w*0.053),c.concat(w*0.037),top.concat(w*0.013)],0xcae5ba,3,s*1.26);
      const p=(v,a,b)=>a.map((f,i)=>mix(f,b[i],v));
      rim.rod(p(0.897,b,c),p(0.725,e,f),0.013*w,0xa6cba2,3);
    }
  }
  if (small) return;
  const lower=rnd(0.08,0.19);
  rock(stone,rnd,x,y-0.091,z,w*2.36,lower+0.113,w*1.94,0x465950,7);
  for(let i=0;i<4;i++) {
    const a=n+i*1.67,r=rnd(0.68,2.41)*w;
    geode(gems,rim,stone,x+r*Math.sin(a),y-0.034,z+r*Math.cos(a),
      w*rnd(0.119,0.464),h*rnd(0.085,0.381),w*rnd(0.2,1.3)*Math.sin(a),true);
  }
}

function caveShell({studio,land,nav}) {
  const stone = new Carving(), high = new Carving(), vines = new Carving(), gems = new Carving();
  const rim = new Carving(),floorLight = new Carving(),rng=random(3215);
  const rnd = random(3102);
  function ceiling(u,t) {
    const w=caveWidth(t), a=u*PI;
    const ripple=noise(u*12,t*0.52,764);
    const f = w*(0.952+0.106*ripple);
    const y=-0.43+Math.sin(a)*(Math.min(7.86,w*1.21)+0.73*ripple);
    return [caveX(t)+f*Math.cos(a),y,-t,0.49+0.56*ripple];
  }
  for (let i=0;i<32;i++) {
    const t0=149.5+i, t1=t0+1, west=caveX(t0);
    for (let j=0;j<20;j++) {
      if (j<6 && t0>156 && t0<169) continue;
      const a = j/20, b=(j+1)/20;
      const p=ceiling(a,t0), q=ceiling(b,t0), r=ceiling(b,t1), s=ceiling(a,t1);
      const tint = glaze(0x343b35,0x756b55,rnd());
      stone.quad(p,q,r,s,tint,rnd(0.71,1.02));
      if (j===0 || j===19) {
        const a=j===0?p:q,b=j===0?s:r;
        stone.quad(a,b,[b[0],-2.64,b[2]],[a[0],-2.64,a[2]],tint);
      }
      if (i===0 || i===31) {
        const front = i===0 ? p : s, next = i===0 ? q : r;
        const yo=10.1+2.57*noise(j*0.27,t0);
        stone.quad(front,next,[next[0],yo,next[2]],[front[0],yo,front[2]],0x705c49);
      }
    }
    const h=ceiling(0.5,t0)[1];
    nav.block(west,-t0,caveWidth(t0)*1.28,1.17,6,h-0.31,true);
    if (!(i%2)) {
      rock(high,rnd,west,h+2.01,-t0,7.51,rnd(3.83,7.21),4.81,0x645547,9,true);
    }
    for (const sign of [-1,1]) {
      if (sign>0 && t0>156 && t0<169) continue;
      const w=caveWidth(t0);
      const x=west+sign*w;
      const offset=rnd(0.12,0.95);
      rock(stone,rnd,x,-2.12,-t0,offset,rnd(1.11,4.23),rnd(0.57,1.45),0x606453,7);
      nav.obstacle(x,-t0,Math.max(0.49,offset*0.89),3.7,-2.13);
      for (let k=0;k<3;k++) {
        const a = sign>0 ? rnd(0.04,0.38):rnd(0.62,0.96);
        const [xx,yy,zz] = ceiling(a,t0+rnd(0,0.96));
        const r = rnd(0.09,0.46), g = rnd(0.36,2.1);
        stone.turn(xx,zz,[[yy-g,0.009,0.63,sign*0.19],[yy-g*0.46,r*0.46],[yy+0.13,r],[yy+0.49,r*0.84]],0x756c54,6);
      }
      if (rnd()<0.38) {
        const radius=rnd(0.067,0.24);
        for (let j=0;j<5;j++) {
          const xx=x-sign*rnd(0.74,1.62),zz=-t0+rnd(-0.6,0.5),y=land.surface(xx,zz);
          const h=rnd(0.33,1.31),dx=rnd(-0.4,0.4);
          geode(gems,rim,stone,xx,y,zz,radius*rng(0.42,1.04),h*rng(0.47,1.38),dx);
          if(h>0.62) nav.obstacle(xx+dx*0.57,zz,radius,h*1.08,y);
          if (j===0) {
            const dist=rng(0.82,1.93);
            floorLight.surface(0x31d4a4,11,11,(u,v)=>{
              const a=2*u-1,b=2*v-1;
              const xx0=xx+dist*a,zz0=zz+dist*b;
              const c=1-smooth(0.03,0.93,Math.hypot(a,b));
              const ground=land.surface(xx0,zz0);
              const lum=c*c*(0.49+0.75*noise(xx0*5,zz0*5))*smooth(0.41,0.09,Math.abs(ground-y));
              return [xx0,ground+0.028,zz0,lum];
            });
          }
        }
      }
    }
  }
  for (const [t,side] of [[149.5,1],[181.5,-1]]) {
    const cx=caveX(t);
    for (let j=0;j<16;j++) {
      const a = PI*(j+0.5)/16, r=rnd(0.86,1.67);
      const x=cx+6.31*Math.cos(a), y=-1.71+7.85*Math.sin(a);
      rock(high,rnd,x,y,-t+0.16*side,r,rnd(1.32,4.87),r*1.37,0x6a6454,8,true);
      if(y<2.32) nav.obstacle(x,-t+0.16*side,r*1.37,5.43,y-1.21);
      trail(vines,x,y+r*0.66,-t+1.27*side,rnd(0.61,2.38),rnd,0x6c834d,rnd(0.58,0.87));
    }
    for (let j=0;j<30;j++) {
      const x=cx+(j%2?1:-1)*rnd(7.15,12.36);
      const z=-t+rnd(-2.63,2.14);
      const r=rnd(0.81,3.07);
      if (pathMargin(x,-z)<r) continue;
      rock(high,rnd,x,land.surface(x,z)-0.41,z,r,rnd(2.2,8.2),r*1.18,0x635a4b,7,true);
      nav.obstacle(x,z,r*1.15,6.4,land.surface(x,z)-0.67);
    }
  }
  // The last slab at the northern mouth projects beyond its foundation.
  nav.obstacle(52.03,-182.47,0.996,3.61,-1.96);
  hollowVein({land,stone,gems,rim,floorLight,ceiling});
  strata(studio,stone,'Folds of the underhill',85,true);
  strata(studio,high,'The upper crag',131,true);
  studio.mount(vines,'leaf','Veil of the hollow',73,false);
  const mica=worldTexture('mica');
  studio.mount(gems,studio.material('quartz',{kind:'gold',map:mica,side:THREE.DoubleSide,
    emissive:0x338775,emissiveMap:mica,emissiveIntensity:0.37,hatch:0.83}),'Sea-green quartz',53,false);
  studio.mount(rim,studio.material('crystalEdges',{kind:'gold',emissive:0xa1d8b1,emissiveIntensity:0.318}),'Reflections in the crystal',46,false);
  const glow=studio.material('Mineral glow',new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
    depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,opacity:0.097}));
  glow.forceSinglePass=true;
  studio.mount(floorLight,glow,'Prismatic light',44,false).userData.noShadow=true;
  studio.flows.push((dt,t)=>{glow.opacity=0.093+0.011*Math.sin(t*1.53);});
}

function engraving(out,x,y,z,r,width,color) {
  const path=[];
  for(let i=0;i<=24;i++) {
    const a=TAU*i/24;
    path.push([x,y+r*Math.cos(a),z+r*Math.sin(a),width]);
  }
  out.tube(path,color,6);
}

function shrine(state) {
  const {studio,nav} = state;
  const chamber=workshop(state,'The bell below',53);
  const {wall,trim,roof,glass,gilt}=chamber;
  const y=-1.96,z=-163;
  arch(wall,{x:65.3,y,z,yaw:-PI/2,r:2.04,spring:2.29,rise:2.73,b:0.69,color:0x7a8269,
    depth:1.18,sections:12,layers:3,capTop:9.56,capWidth:12.47});
  const barrier = nav.block(64.98,z,0.84,4.17,5.11,y,true);
  for (const side of [-1,1]) {
    const pz=z+4.88*side;
    nav.block(65.3,z+3.9*side,1.26,3.79,8.7,y);
    nav.block(71.73,pz,12.69,0.6,7.18,y);
    wall.box(71.69,y+3.31,pz,12.97,0.73*10,0.73,0x727659);
    for (let j=0;j<4;j++) {
      const px=66.59+3.17*j;
      nav.obstacle(px,pz-0.48*side,0.461,5.32,y);
      nav.obstacle(px,pz-1.07*side,0.294,1.26,y+1.624);
      trim.prism(px,y,pz-0.48*side,0.44,0.35,5.25,0x857e60,8);
      trim.prism(px,y+4.95,pz-0.48*side,0.55,0.51,0.35,0xc49d66,8);
      trim.prism(px,y,pz-0.48*side,0.56,0.51,0.42,0x9b8255,8);
      glass.turn(px,pz-1.07*side,[[y+1.75,0.21],[y+2.01,0.25],[y+2.56,0.21],[y+2.82,0.05]],0xd6ae5f);
      gilt.prism(px,y+1.64,pz-1.07*side,0.27,0.29,0.18,0xb88347,8);
      taper(gilt,px,y+2.54,pz-1.07*side,0.31,0.35,0xb88347,8);
      roof.rod([px,y+2.89,pz-1.07*side],[px,y+3.59,pz-0.26*side],0.042,0x70583e);
    }
    lancet(trim,77.09,y+0.81,z+side*2.82,-PI/2,1.26,4.4,false,ashTint,2);
    trim.prism(75.12,y,z+side*1.72,0.24,0.19,4.32,0xa89468,8);
    trim.prism(75.12,y+4.17,z+side*1.72,0.37,0.36,0.24,0xc5994d,8);
  }
  wall.box(77.58,y+3.33,z,0.91,7.16,9.96,0x75765f);
  wall.box(71.55,y+6.79,z,13.01,0.53,9.87,0x534f45);
  nav.block(77.58,z,0.93,10,7.3,y);
  nav.block(71.55,z,13.04,9.93,3.2,y+6.46,true);
  nav.block(75.21,z,2.18,4.37,4.78,y);
  for(let j=0;j<4;j++) trim.box(75.27,y+0.082+j*0.117,z,2.92-0.19*j,0.137,4.68-0.21*j,0x948466,0.96,0.05);
  trim.box(75.12,y+4.49,z,0.58,0.51,4.36,0x89603e,1,0.083);
  engraving(gilt,77.08,y+3.77,z,1.83,0.11,0xd6ad56);
  for(let k=0;k<20;k++) {
    const a=TAU*k/20;
    const p=(r)=>[77.06,y+3.77+Math.cos(a)*r,z+Math.sin(a)*r];
    gilt.rod(p(1.94),p(2.46),0.12,0xba8d49,4,0.027);
  }
  const door=makeReliquary(state,barrier);
  const bell=new Carving(), tongue=new Carving(), inlay=new Carving();
  const bronze=0xe5ae5d;
  bell.turn(0,0,[[-2.49,1.23,0.81],[-2.41,1.28,1.14],[-2.32,1.29,1.01],[-2.24,1.14,0.71],
    [-2.04,1.029,0.92],[-1.88,0.974,1.11],[-1.72,0.901,0.85],[-1.27,0.796,1.03],[-0.79,0.747,0.68],
    [-0.62,0.78,0.99],[-0.51,0.75,0.76],[-0.41,0.54,0.94],[-0.36,0.16,0.91],[-0.07,0.11,0.77]],
    bronze,32,0,(p,a,j)=>{p[3]*=0.87+0.154*Math.cos(16*a);return p;});
  bell.turn(0,0,[[-2.49,1.21,0.79],[-2.49,1.05,0.48],[-2.07,0.85,0.24],[-0.73,0.06,0.12]],0xad713a,32);
  for (const [dy,r] of [[-2.32,1.28],[-1.87,0.985],[-1.73,0.92],[-0.79,0.76],[-0.61,0.773]]) {
    bell.turn(0,0,[[dy-0.054,r],[dy,r+0.046],[dy+0.054,r]],0xecc277,32);
  }
  for (let k=0;k<20;k++) {
    const a=TAU*k/20;
    const p=(w,h)=>[-w*Math.cos(a),h,w*Math.sin(a)];
    bell.rod(p(0.85,-1.58),p(0.788,-0.98),0.041,0x714f31,4,0.039);
  }
  // The gold wire inlaid into the singing bronze turns with the bell.
  // Repeat the trefoil of the escutcheon in the centre of the waist.
  for(const [h,r,w] of [[-2.376,1.306,.024],[-1.888,1.035,.018],[-1.72,.963,.013],
    [-.794,.807,.014],[-.601,.824,.022]]) {
    inlay.turn(0,0,[[h-w,r,.38],[h,r+.012,.85],[h+w,r,.69]],0xfaab46,36);
  }
  for(let i=0;i<36;i++) {
    const a=TAU*i/36,p=(da,y,r)=>[-r*Math.cos(a+da),y,r*Math.sin(a+da)];
    const crown=p(0,-1.953,1.032),left=p(-.071,-2.093,1.089),right=p(.071,-2.093,1.089),base=p(0,-2.2,1.159);
    inlay.triangle(crown,left,right,0xe29a42,.74);
    inlay.triangle(base,left,right,0xd6772c,.51);
  }
  // A cast boss seats the planar trefoil on the curved waist. The
  // back edge runs into the bronze even at the sides of the badge.
  const boss=[[.411,.472,.5],[.447,.703,.47],[.443,.893,.77],
    [.426,.929,1.12],[.367,.926,.63],[.124,.931,.72],[0,.931,.71]];
  bell.surface(0xb4773d,32,boss.length-1,(u,v,i,j)=>{
    const [radius,depth,shade]=boss[j];
    return [-depth,-1.236+radius*Math.cos(TAU*u),radius*Math.sin(TAU*u),shade];
  });
  engraving(inlay,-.941,-1.236,0,.424,.019,0xb9702e);
  engraving(inlay,-.949,-1.236,0,.383,.012,0xe79f43);
  for(let j=0;j<3;j++) {
    const a=TAU*j/3;
    engraving(inlay,-.952,-1.23+.181*Math.cos(a),.181*Math.sin(a),.162,.023,0xfabd56);
    inlay.rod([-.951,-1.23,0],[-.95,-1.23+.291*Math.cos(a),.291*Math.sin(a)],.031,0xc98a31,5,.007);
  }
  tongue.prism(0,-2.6,0,0.061,0.051,2.13,0x563625,8);
  tongue.turn(0,0,[[-2.91,0.046],[-2.81,0.18],[-2.63,0.21],[-2.49,0.089]],0xa57239,13);
  const pivot=new THREE.Vector3(75.12,y+4.39,z);
  const hang=(shape,name,glass)=>{
    const m=studio.mount(shape,glass||studio.material('Singing bronze',{kind:'gold',side:THREE.DoubleSide,
      emissive:0xa74c19,emissiveIntensity:.068}),name,31,!glass);
    m.position.copy(pivot);
    m.updateMatrix();
    return m;
  };
  // Place the pivot in the wall's chunk. Rotation is applied after culling.
  const hangAt=(shape,name,glass)=>{
    const fixed=new Carving();
    fixed.append(shape,pivot.x,pivot.y,pivot.z);
    const mesh=hang(fixed,name,glass);
    mesh.geometry.translate(-pivot.x,-pivot.y,-pivot.z);
    return mesh;
  };
  const bronzeBell=hangAt(bell,'The lost bronze bell'), clapper=hangAt(tongue,'Iron clapper');
  const wire=hangAt(inlay,'The gilding on the bell',studio.material('Saffron and ruby glass'));
  wire.userData.noShadow=true;
  chamber.finish();
  let peal=100;
  studio.flows.push((dt)=>{
    if (peal<13) {
      peal+=dt;
      bronzeBell.rotation.x=0.4*Math.sin(3.72*peal)*Math.exp(-0.39*peal);
      wire.rotation.x=bronzeBell.rotation.x;
      // At the lip the difference in swing cannot exceed the angle
      // subtended by the bore minus the ball of the clapper.
      const lag=-.81*Math.sin(4.23*peal)*Math.exp(-.42*peal);
      clapper.rotation.x=bronzeBell.rotation.x+.32*Math.tanh(lag/.32);
      bronzeBell.updateMatrix(); wire.updateMatrix(); clapper.updateMatrix();
    }
  });
  return {
    ...door,
    ringBell(){peal=0;}
  };
}

const ashTint=0xab9974;
export function makeHollow(state) {
  stillwater(state);
  caveShell(state);
  return shrine(state);
}
