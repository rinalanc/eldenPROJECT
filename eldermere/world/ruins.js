import * as THREE from 'three';
import {Carving, glaze} from './carve.js';
import {rock} from './undergrowth.js';
import {strata} from './slate.js';
import {trail, blade} from './grove.js';
import {PI, TAU, random, deckY, mix, smooth} from './land.js';
import {jade, arch, taper, finial} from './masonry.js';
import {highChoir} from './city-choir.js';
import {turnAtJamb} from './city-climber.js';
import {westReveal,chapelPaving} from './ruins-oriel.js';

import {oriel,threshold,vault} from './worn.js';
import {weaversArch,farThorns,hermitGate} from './vault-weather.js';

function ivy(stone,vines,rnd,x,y,z,length,width,count) {
  const close=x>-1.7&&x<0;
  for (let k=0;k<count;k++) {
    const a = rnd(-1,1)*width*0.43, start = y+rnd(-0.3,0.23);
    const h = length*rnd(0.31,1.08), f = rnd(0,TAU), points = [];
    const n = Math.ceil(h/0.12);
    for (let i=0;i<=n;i++) {
      const t = i/n, phase = f+t*6;
      const p = [x+a+width*(0.16*Math.sin(phase)+0.07*Math.cos(2*phase)), start-h*t,z+0.068*Math.cos(phase)];
      if (!(i%3) || i===n) points.push([...p,0.041*(1-t*0.84)]);
      const turn = (i%2 ? -1 : 1)*rnd(0.3,1.8);
      // Shorter leaf pairs on the inner jamb leave room for the lobed
      // shoots. Vary their angle where the strands cross the arch.
      const near=close&&p[1]<7.89;
      const curl=near?.693*Math.cos(3*t+phase)+.259*Math.sin(i*1.175):0;
      const size=near?.491+.136*Math.sin(i*1.637+phase*2.39):1;
      blade(vines,p,turn+curl,rnd(0.11,0.23)*size,rnd(-0.22,-0.07)*size,rnd(0.076,0.14)*size,
        glaze(0x436039,near?0x788143:0xb1b05a,rnd()),rnd(0.48,1.3)*(near?.79:1),0.4,near);
    }
    stone.tube(points,0x75572e,4);
  }
}
export function chapel(state) {
  const {studio,nav,dress,land}=state;
  const bricks = new Carving(), cut = new Carving(), vines = new Carving(), rnd = random(4289);
  const z = -57.52, y = 3.79;
  arch(bricks,{x:1.66,y,z,r:2.68,spring:3.2,rise:2.78,b:0.84,depth:1.51,color:0x9d7862,
    sections:14,layers:3,capWidth:7.9,capTop:7.32});
  arch(bricks,{x:-3.38,y,z,r:1.29,spring:2.087,rise:1.34,b:0.447,depth:.845,color:0xc17663,
    sections:25,impost:false,capWidth:3.51,capTop:5.53});
  // Lower outer ring on the small passage. Its return meets the blind
  // niche while the stone above the rider remains over three metres up.
  westReveal(cut);
  nav.block(-4.618,-56.881,.236,.633,2.377,3.79);
  nav.block(-2.204,-56.881,.242,.633,2.389,3.79);
  nav.parasol(-3.412,-56.873,1.117,7.43,x=>5.921+.957*Math.sqrt(Math.max(0,1-((x+3.412)/1.093)**2)));
  const crown = [5.3,6.6,7,7.4,7.5,7.7,8.5,8.2,8.8,8.4,7.7,7.98,7.51,6.3,5.2,3.71,3.19];
  for (let j=0;j<crown.length;j++) {
    const x = -5.25+j*0.79, base = x < -2.2 ? 5.42 : x < 5.65 ? 7.23 : 0;
    const h = crown[j];
    if (h <= base) continue;
    const count = Math.max(1,Math.ceil((h-base)/0.48));
    const gap = (h-base)/count;
    for (let i=0;i<count;i++) {
      bricks.box(x,y+base+gap*(i+0.5),z,0.784,gap*0.996,rnd(0.81,1.19),0x927c61,rnd(0.68,0.99),0.048);
    }
  }
  for (const [x,w,top] of [[-5.33,1.12,5.79],[-1.74,0.71,7.87],[5.24,1.06,6.65]]) {
    bricks.box(x,y+top*0.48,z,w,top,1.81,0x765a49,0.69,0.086);
    bricks.box(x,y+0.31,z,w+0.38,0.69,2.05,0x92795e,0.89,0.08);
    cut.box(x,y+top*0.98,z,w+0.23,0.24,1.97,0x806c51,0.96,0.042);
    const leafX=x===-1.74?x+1.169:x;
    const stem=cut.p.length,leaf=vines.p.length;
    ivy(cut,vines,rnd,leafX,y+top,z+0.97,top*0.99,w*1.15,6);
    // The short runners hang above the niche. A separate woody stem
    // takes root in the joint at the bottom of the pier.
    if (x<0) ivy(cut,vines,rnd,leafX-0.21,y+(x===-1.74?6.23:2.84),z+1.05,2.76,0.33,3);
    if(x===-1.74){
      turnAtJamb(cut,stem);
      turnAtJamb(vines,leaf);
    }
    nav.block(x,z,w,1.76,top,y);
  }
  nav.block(1.7,z,5.5,1.5,4.6,7.35,true);
  nav.block(-3.4,z,2.7,1.3,3.8,7.04,true);
  nav.parasol(-3.38,z,1.31,7.55,x=>6.03+Math.sqrt(Math.max(0,1.6641-(x+3.38)**2)));
  // The cloak is round. A wide flat box here caught Rowan's shoulder
  // square on, even when the rider was clear of the magus and his barrel.
  nav.trunk(-1.89,-56,.655,2.3,4);
  nav.trunk(-2.58,-55.93,.448,1.391,4);
  nav.block(6.3,z,2.7,1.44,4.2,3.8);
  for (let j=0;j<21;j++) {
    const x = rnd(-4.3,5.49), h = x < -2.21 ? 5.47 : 7.2;
    trail(vines,x,y+h,z+rnd(0.62,0.86),rnd(0.61,2.33),rnd,0x819051,rnd(0.53,0.89));
  }
  const wear=random(78318);
  for (let j=0;j<13;j++) {
    const pz = -54.34-j*0.43;
    for (let k=0;k<10;k++) {
      const px = -4.5+0.841*k+(j%2)*0.42;
      if (Math.abs(px)>3.1 && rnd() < 0.44) continue;
      const tone=rnd(.5,.95),bevel=rnd(.02,.095),yaw=rnd(-.019,.019);
      if(px<-.193 && px>-3.794 && pz>-56.692)chapelPaving(cut,wear,px,pz,tone,land.surface);
      else cut.box(px,land.surface(px,pz)-0.093,pz,0.829,0.21,0.412,0xa78b72,tone,bevel,yaw);
    }
  }
  for (let j=0;j<68;j++) {
    const x = (j%2 ? -1 : 1)*rnd(2.89,7.34), pz = z+rnd(-3.76,2.6);
    const r = rnd(0.12,0.94);
    if (x>-5.51 && x<0) continue;
    rock(cut,rnd,x,land.surface(x,pz)-0.052,pz,r,r*rnd(0.4,1.26),r*0.76,0x776855,5,true);
    if(r>0.57) nav.obstacle(x,pz,r*0.89,r*1.17);
  }
  oriel({bricks,cut,vines,nav});
  dress(bricks,'The broken cloister',102,true,0.236);
  studio.mount(cut,'stonework','Flags of the old chapel',67,true);
  studio.mount(vines,'leaf','Ivy in the cloister',58,false);
  highChoir(state);
}

function oldPaver(out,rnd,x,z,w,d,level,tint,brightness) {
  const points=[];
  for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
    const chip=rnd(0.008,0.071), chip2=rnd(0.014,0.045);
    const p=(u,v)=>{
      const px=x+u,pz=z+v;
      return [px,deckY(-pz)+level+rnd(-0.005,0.005),pz,rnd(0.891,1.04)];
    };
    if(a===b) points.push(p(a*w,b*(d-chip2)),p(a*(w-chip),b*d));
    else points.push(p(a*(w-chip),b*d),p(a*w,b*(d-chip2)));
  }
  out.face(points,tint,brightness,true);
  if(rnd()<0.162) {
    const side=rnd()>0.5?1:-1;
    const a=rnd(-0.56,0.56)*d,b=rnd(-0.38,0.38)*w;
    const p=(u,v,r)=>[x+u,deckY(-z-v)+level+0.008,z+v,r];
    out.tube([p(w*side,a,0.009),p(b*0.4+w*0.51*side,a-d*0.233,0.011),p(b,a+d*0.137,0.007),p(b*0.91,d*0.93,0.002)],0x392b29,3);
  }
}
function causeway({studio,nav,dress,camera,land}) {
  const rnd = random(46124), walls = new Carving(), flags = new Carving();
  const weather=random(9417);
  const rubble = new Carving(), moss = new Carving(), tunnel = new Carving();
  arch(walls,{y:-10.2,z:-86,yaw:PI/2,r:9.59,spring:2.08,rise:9.93,b:0.89,depth:5.93,sections:19,
    color:0x837764,layers:2,capTop:13.95,capWidth:28.35,impost:false});
  for (let k=0;k<56;k++) {
    const a = 72+k*0.5, b = a+0.5, ha = deckY(a), hb = deckY(b);
    for (const side of [-1,1]) {
      const edge = side*3.15;
      walls.quad([edge,3.56,-a],[edge,3.56,-b],[edge,hb,-b],[edge,ha,-a],0x746452);
      const x = side*3.03;
      const height = (ha+hb)/2, old = rnd();
      const rise = old < 0.12 ? 0.39 : 0.82;
      walls.box(x,height+rise*0.43,-a-0.25,0.54,rise+0.15,0.498,0x887965,rnd(0.68,0.98),0.037);
      flags.box(x,height+rise,-a-0.25,0.62,0.16,0.49,rnd()<0.54?0x6f734b:0x998665,rnd(0.6,1),0.027);
      if(weather()<0.58 && k%7) {
        const px=x-side*weather(0.081,0.283),py=height+rise+0.081,pz=-a-weather(0.051,0.431);
        for(let j=0;j<4;j++) {
          const r=weather(0.038,0.124);
          rock(moss,weather,px+weather(-0.093,0.093),py-0.021,pz+weather(-0.074,0.074),r,weather(0.031,0.082),r*0.92,0x768740,5,true);
        }
        for(let j=0;j<8;j++) blade(moss,[px,py,pz],j*2.395,weather(0.058,0.166),weather(0.032,0.262),0.026,
          j%3?0x939244:0x75844b,weather(0.57,1.23));
        if(k%3)trail(moss,x-side*0.324,py-0.03,pz,weather(0.18,0.51),weather,0x839448,0.312);
      }
      if (!(k%7)) {
        walls.box(x,height+0.55,-a-0.25,0.72,1.27,0.78,0x796f5c,0.83,0.063);
        flags.box(x,height+1.22,-a-0.25,0.9,0.19,0.94,0xa38f71,0.85,0.052);
        if (rnd() < 0.78) rock(rubble,rnd,x,height+1.27,-a-0.25,0.4,0.29,0.42,0x6e7945,6,true);
      }
      if (k%3===0) trail(moss,x+side*0.3,height+rise,-a,rnd(0.54,1.79),rnd,0x778045,0.69);
    }
    flags.quad([-3.11,ha-0.04,-a],[3.11,ha-0.04,-a],[3.11,hb-0.04,-b],[-3.11,hb-0.04,-b],0x392f25);
    const count = k%2 ? 7 : 6;
    for (let j=0;j<count;j++) {
      const x0 = -2.82+j*5.64/count+0.007, x1 = -2.82+(j+1)*5.64/count-0.007;
      const v = rnd(-0.007,0.011);
      const tone = glaze(0x703824,0xd6744e,rnd(0.09,0.71));
      oldPaver(flags,weather,(x0+x1)*0.5,-a-0.25,(x1-x0)*0.5,0.246,v,tone,rnd(0.68,1.04));
      if (j===count-1||j===0) {
        const x=j===0?x0+weather(0.112,0.368):x1-weather(0.112,0.368);
        const z=-a-weather(0.031,0.41),h=deckY(-z)+0.021;
        if(weather()<0.68) for(let k=0;k<8;k++){
          blade(moss,[x,h,z],weather(0,TAU),weather(0.052,0.223),weather(-0.013,0.124),weather(0.018,0.039),k%2?0x809345:0xb8a450,weather(0.69,1.17));
        }
        rock(rubble,weather,x,h-0.026,z,weather(0.04,0.123),weather(0.031,0.081),weather(0.054,0.106),0x897557,5);
      }
    }
  }
  for (const s of [-1,1]) nav.block(s*3.04,-86,0.56,27.86,3.9,3.6);
  // A short, unlit barrel vault carries the ledge where the weaver nests.
  arch(walls,{x:0,y:5.37,z:-85.51,r:3.707,spring:1.61,rise:4.029,b:.641,depth:2.46,
    sections:21,layers:2,color:0x796448,capTop:8.48,capWidth:12.3,impost:false,trim:false});
  // The dark backing course shows through the broken joints of the ring.
  arch(rubble,{x:0,y:5.37,z:-84.279,r:3.718,spring:1.61,rise:4.042,b:.427,depth:.328,
    sections:21,layers:1,color:0x5a4731,impost:false,trim:false});
  arch(walls,{x:0,y:4.42,z:-91.62,r:3.24,spring:3.32,rise:3.41,b:0.66,depth:1.87,
    sections:15,layers:2,color:0x695d4d,capTop:7.95,capWidth:11.66});
  for (const s of [-1,1]) {
    // Splay the reveal from the wider, weathered mouth to the original
    // barrel. The buried piers and the riding track keep their width.
    const bed=[ [3.713,-84.275],[5.96,-84.275],[5.96,-92.185],[3.2,-92.185],[3.2,-86.93] ];
    if(s<0)bed.reverse();
    const returnWall=y=>bed.map(([x,z])=>[x*s,y,z]);
    walls.wall(returnWall(-2.32),returnWall(11.08),0x514737,.514);
    walls.box(s*4.51,-6,-88.51,2.88,10.3,7.63,0x635142);
    nav.block(s*4.67,-88.21,2.83,8.51,15,-2);
    for (const [x,z,h,w] of [[5.73,-82.55,8.18,1.89],[6.44,-84.8,10.29,2.08],[6.72,-86.5,13.09,2.12],[6.58,-89.61,13.75,2.79]]) {
      for (let j=0;j<3;j++) {
        const y = -8.95 + j*(h+8.95)*0.322;
        rock(rubble,rnd,s*x,y,z,w*(1.13-0.11*j),(h+8.95)*0.388,w*0.94,0x494934,8,j===2,-s*0.23);
      }
    }
    for (let i=0;i<29;i++) {
      const x = s*rnd(3.15,7.66), z = rnd(-93.6,-81.9), size = rnd(0.27,1.32);
      const y = (z > -84.35 ? 6.72 : z < -87.98 ? 11.42 : 12.85) - 0.26*(Math.abs(x)-4);
      rock(rubble,rnd,x,y,z,size,size*rnd(0.42,1.4),size*0.79,0x58624a,6,true);
    }
    for (let i=0;i<17;i++) {
      const x = s*rnd(3.58,6.1);
      trail(moss,x,rnd(11.2,13.78),-84.13,rnd(0.74,3.29),rnd,0x738645,0.82);
    }
  }
  tunnel.surface(0x302c24,24,7,(u,v)=>{
    const a = PI*u, x = 3.24*Math.cos(a);
    return [x,mix(8.16,7.76,v)+3.59*Math.sin(a),-84.92-6.98*v,0.41+0.26*Math.cos(u*18+v*6.3)];
  });
  nav.block(0,-88.32,6.7,7.3,4.5,10.39,true);
  const shadow = new Carving();
  // Keep the receding keystone (z = -90.589) behind the shade. It used to
  // shine through the centre of the vault from the far end of the road.
  shadow.quad([-3.37,4,-90.35],[3.37,4,-90.35],[3.37,11.73,-90.35],[-3.37,11.73,-90.35],0x121113);
  const dusk = studio.material('dusk',new THREE.MeshBasicMaterial({color:0x080709,transparent:true,depthWrite:false,fog:false}));
  dusk.userData.firstRide=true;
  const haze = studio.mount(shadow,dusk,'Shadow within the vault',105,false);
  haze.userData.noShadow = true;
  studio.flows.push(()=>{
    dusk.opacity = smooth(-86.4,-71.4,camera.position.z) * smooth(29,4,camera.position.z);
    haze.visible = dusk.opacity>0.002;
  });
  for (let i=0;i<32;i++) {
    const x = rnd(-3.91,3.91), z = rnd(-91.12,-84.32), size = rnd(0.31,1.01);
    const y = z < -86.7 ? 11.87 : 13.66;
    rock(rubble,rnd,x,y,z,size,size*rnd(0.36,0.93),size,0x716349,7,true);
  }
  for (let i=0;i<43;i++) {
    const x = rnd(-6.05,6.05), size = rnd(0.32,1.11);
    rock(rubble,rnd,x,13.7,-84.56+rnd(-0.46,0.23),size,size*rnd(0.67,1.26),size*0.71,0x68714c,7,true);
    if (i%3===0) trail(moss,x,14.14,-83.95,rnd(0.31,1.27),rnd,0x617d43,0.79);
  }
  for (let i=0;i<30;i++) {
    const s = i%2 ? -1 : 1, x = s*rnd(3.8,14), z = rnd(-78,-70);
    const r = rnd(0.56,2.4);
    rock(rubble,rnd,x,3.78-(Math.abs(z)-70)*0.36,z,r,r*rnd(0.63,2.9),r,0x665844,6,true,s*0.21);
    nav.obstacle(x,z,r*0.88,r*2.79,2.85);
  }
  weaversArch(walls,rubble,tunnel,moss);
  dress(walls,'The seven-span bridge',122,true,0.176);
  studio.mount(flags,'stonework','Lichen on the coping',94,true);
  strata(studio,rubble,'The weaver’s ledges',112,true);
  studio.mount(moss,'leaf','Moss in the arch',76,false);
  studio.mount(tunnel,'stonework','The archway beneath the spider',95,true);
  winterWood(studio,nav,land);
}

// Both near trees lean out from the gorge, returning overhead. Use the
// same bend for each twig, liana and bark ridge so the grafts stay seated.
// The feet of the trees and the distant wood remain in place.
function leanOut(...parts) {
  for(const {p} of parts)for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2];
    if(z< -82||y<3.6||y>19.7)continue;
    const rise=smooth(3.6,9.28,y)*smooth(19.7,14.44,y);
    const near=smooth(-82,-76,z)*smooth(1.04,3.74,Math.abs(x));
    p[i]+=(x<0?-1.294:1.642)*rise*near;
  }
}

function winterWood(studio,nav,land) {
  const wood = new Carving(), leaves = new Carving(), rnd = random(32411);
  const twigs=new Carving();
  // Fine last year's shoots interrupt the straight lower courses.
  // Their separate seed leaves the heavy scaffold and route unchanged.
  const thorn=random(71256);
  function shoots(origin,direction,side,length,age) {
    const [x,y,z]=origin,w=age?.026:.011;
    const f=thorn(-.27,.27),turn=thorn(-.6,.6);
    const path=[[x,y,z,w]];
    let a=direction;
    for(let j=1;j<=5;j++){
      a+=turn*.34+thorn(-.31,.31);
      const [u,v,t]=path[j-1];
      const d=length*thorn(.139,.272);
      path.push([u+Math.sin(a)*d,v+Math.cos(a)*d,t+f*d,w*(1-j*.188)]);
    }
    twigs.tube(path,0x4e4133,3,.74);
    for(let j=2;j<5;j++){
      if(thorn()<.32)continue;
      const sign=(j%2?-1:1)*side;
      if(age)shoots(path[j],a+sign*thorn(.43,1.131),-side,length*thorn(.28,.57),age-1);
      else if(thorn()<.43)blade(leaves,path[j],thorn(0,TAU),thorn(.06,.18),thorn(-.16,.06),.037,0x867644,.68);
    }
  }
  function branch(p,angle,r,length,depth,side,near=p[2]>-83) {
    const [x,y,z] = p, sway = rnd(-0.19,0.19), bend = rnd(-0.36,0.36);
    // Wind has pruned the outer forks across the exposed gorge. The
    // sheltered hazels near the road can reach higher on either bank.
    if (!near && depth===2) length*=.38+.42*smooth(6.3,12.6,Math.abs(x));
    if (near && depth<3 && y>8 && side*angle<0) length*=.73;
    const points = [];
    for (let j=0;j<=4;j++) {
      const f=j/4, arc=angle+sway*f+0.061*Math.sin(f*8.6);
      const px=x+f*length*Math.sin(arc), py=y+f*length*Math.cos(arc), pz=z+bend*length*f;
      const gap=(pz>-85 && py<5.41+(-pz-60.58)*0.64) ? Math.max(3.25,(-pz-60.58)*0.305) : -36;
      let u=px*side<gap ? side*(gap+(gap-px*side)*0.24) : px;
      if(side<0) {
        if(near)u=Math.min(u,-1.69-0.437*(-pz-52.52));
        else u=Math.max(u,-1.48-0.172*(-pz-52.52));
      }
      if(near && py>8.2 && side>0) {
        // Curve the growing ends up around the edge of the clearing.
        const edge=Math.max(3.89,(-pz-59)*.254)*smooth(19.9,16.4,py);
        u+=Math.max(0,edge-u)*smooth(8.2,11,py)*f;
      }
      points.push([u,py,pz,r*(1-(depth ? .67 : .935)*f)]);
    }
    // Seat the smaller end inside the parent. The natural taper at the
    // joint is narrower than the sum of the daughter branch radii.
    const graft=points.map(q=>q.slice());
    if(p[3]) {
      const radius=Math.min(p[3],r);
      graft[0]=[p[0],p[1],p[2],radius*.79];
      graft.splice(1,0,[mix(p[0],points[1][0],.27),mix(p[1],points[1][1],.27),
        mix(p[2],points[1][2],.27),radius*.93]);
      graft[0][1]-=.31*radius;
    }
    wood.tube(graft,0x5b4935,depth>1?7:4,.82);
    if(depth>=1&&points[3][1]>7.84&&points[3][1]<18.4) {
      for(let j=2;j<=4;j++)if(thorn()<.74){
        const a=angle+(j%2?1:-1)*side*thorn(.38,1.42);
        shoots(points[j],a,side,thorn(.611,1.91),1);
      }
    }
    if(depth>=2) {
      for(let i=1;i<=4;i++) {
        const a=points[i-1],b=points[i];
        for(let j=1;j<=4;j++) {
          const x=mix(a[0],b[0],j/4),y=mix(a[1],b[1],j/4),z=mix(a[2],b[2],j/4);
          const above=y-land.surface(x,z);
          if(above<3.41 && above>-0.69)nav.obstacle(x,z,0.073+mix(a[3],b[3],j/4),1.14,y-0.57);
        }
      }
    }
    if (!depth) {
      for (let i=0;i<4;i++) {
        const a = rnd(0,TAU);
        blade(leaves,points[i+1],a,rnd(.091,.216),rnd(-.173,.162),rnd(.031,.066),0x687844,.76);
      }
      return;
    }
    branch(points[4],angle+rnd(-0.29,0.38),r*0.47,length*rnd(0.55,0.87),depth-1,side,near);
    branch(points[2],angle+rnd(-0.86,-0.38),r*0.42,length*rnd(0.52,0.77),depth-1,side,near);
    branch(points[3],angle+rnd(0.4,0.88),r*0.29,length*rnd(0.54,0.69),depth-1,side,near);
  }
  for (const side of [-1,1]) {
    for (const [x,y,z,r,h] of [[6.04,2.94,-72.2,0.56,8.2],[7.21,3.71,-78.5,0.57,10.3],[9.45,3.05,-80.1,0.47,9.43],
      [6.92,7.46,-87.75,0.31,7.1],[7.1,7.01,-90.3,0.31,10.21],[11.2,3.7,-100.85,0.56,13.11]]) {
      const px = side>0?x:z>-82 ? -x-8.47 : Math.max(-x,-1.48-0.172*(-z-52.52));
      const foot = z<-75 && z>-99 ? y-1.84 : y;
      branch([px,foot,z],rnd(-0.23,0.07)*side,r,h,3,side);
      nav.obstacle(px,z-0.23,r*1.25,h,foot);
      if (z<-75 && z>-99) {
        const chips = random(761+(x*159+z*371|0));
        rock(wood,chips,px,-9.61,z,2.36,foot+10.31,3.44,0x645b49,7,true);
      }
    }
  }
  leanOut(wood,twigs,leaves);
  farThorns(wood,leaves,nav,land.surface);
  studio.mount(wood,'wood','Hazel sentries',93,true);
  studio.mount(twigs,'wood','Spurs of the old hazels',47,false);
  studio.mount(leaves,'leaf','Last leaves in the gorge',78,false);
  blackthorn(studio,nav);
}

// Two old trunks on the rim and a thinner wood across the gap frame a
// pocket of red sky. Side boughs stay outside the weaver's silhouette.
function blackthorn(studio,nav){
  const bark=new Carving(),leaf=new Carving(),rnd=random(56924);
  const twigs=new Carving();
  const bud=random(61272);
  // A few last bunches of haws and the crooked, winter-thin spurs on
  // the near forks break the skyline without closing the gap below.
  function spur(origin,a,size,depth){
    const path=[],drift=bud(-.24,.24);
    let [x,y,z]=origin;
    const w=size*(depth ? .023 : .016);
    for(let j=0;j<=5;j++) {
      if(j) {
        a+=bud(-.31,.27);
        const step=size*bud(.134,.24);
        x+=step*Math.sin(a);y+=step*Math.cos(a);z+=step*drift;
      }
      path.push([x,y,z,w*(1-j*.187)]);
      if(depth || j<2 || bud()>.47)continue;
      const theta=bud(-1.1,1.7);
      for(let k=0;k<3;k++) {
        blade(leaf,[x,y,z],theta+k*2.37,bud(.054,.147),bud(-.097,.133),
          bud(.017,.04),k===2?0x914233:0x776032,bud(.47,.93));
      }
    }
    twigs.tube(path,0x4b392a,3);
    if(depth)for(let j=2;j<=5;j++){
      const angle=a*.71+(j%2?1:-1)*bud(.45,1);
      spur(path[j],angle,size*bud(.41,.78),depth-1);
    }
  }
  function split(origin,angle,length,r,depth,side,drift){
    const [x,y,z]=origin,path=[],kink=rnd(-0.27,0.27),n=depth>1?5:3;
    for(let i=0;i<=n;i++){
      const t=i/n,a=angle+kink*t+0.091*Math.sin(7.71*t+angle*7);
      const py=y+length*Math.cos(a)*t,pz=z+drift*length*t;
      let px=x+length*Math.sin(a)*t;
      if(pz> -85) {
        const cut=smooth(0.66,0.5,(py-6.61)/(-pz-58.34));
        px=side*Math.max(px*side,3.84*cut);
      }
      // Prune low forks on the far bank back beyond the stone coping.
      if(pz< -92)px+=side*Math.max(0,3.68-px*side)*smooth(12,8,py);
      if(side<0)px=Math.max(px,-1.61-0.173*(-pz-52.53));
      path.push([px,py,pz,r*(1-(depth?0.61:0.951)*t),0.623+0.194*Math.cos(4*a)]);
    }
    if(origin[3]){
      path[0]=[x,y-.17*r,z,Math.min(r,origin[3]*.78),.73];
    }
    bark.tube(path,depth>1?0x483d34:0x352e2a,depth>1?6:3);
    if(z>-82 && y>11.9 && depth===1){
      for(let j=1;j<=n;j++) {
        const [u,v]=path[j];
        if(v<16.4 && Math.abs(u)<3.86)continue;
        const inward=j%2===1 && v>16.6;
        spur(path[j],side*(inward?-1:1)*bud(.16,1.23),bud(.42,1.49),1);
      }
    }
    if(!depth){
      if(rnd()<0.68)for(let j=0;j<4;j++) {
        const p=path[rnd(1,n+0.99)|0];
        blade(leaf,p,rnd(0,TAU),rnd(0.07,0.153),rnd(0.06,0.21),rnd(0.047,0.112),0x687748,rnd(0.453,1.011),0.223);
      }
      return;
    }
    const dx=rnd()<0.5?-1:1;
    split(path[n],angle*0.84+rnd(-0.21,0.26),length*rnd(0.51,0.81),r*0.493,depth-1,side,drift+rnd(-0.19,0.19));
    split(path[n-1],angle+dx*rnd(0.39,0.87),length*rnd(0.412,0.693),r*0.42,depth-1,side,rnd(-0.38,0.47));
    if(depth>1)split(path[2],angle-dx*rnd(0.33,0.78),length*rnd(0.426,0.628),r*0.39,depth-1,side,rnd(-0.43,0.38));
  }
  for(const side of [-1,1]){
    const trunk=[],phase=rnd(0,TAU),z=side>0?-75.54:-74.91;
    for(let i=0;i<=23;i++) {
      const t=i/23,dx=0.41*Math.sin(phase+t*7.6)+0.227*Math.cos(phase+t*13);
      const px=side*(5.17+dx-0.832*t),py=1.19+21.2*t;
      const pz=z+0.33*Math.cos(t*9.4+phase)+t*0.91;
      trunk.push([px,py,pz,1.201*(1-0.92*t)*(1+0.078*Math.cos(t*21)),0.773]);
    }
    bark.tube(trunk,side<0?0x655338:0x806140,31,1,(p,a,j)=>{
      const q=trunk[j],fold=Math.cos(a*7+j*.31+.41*Math.sin(j*.69+a*2));
      const burl=Math.sin(4*a-j*.42)+.44*Math.sin(11*a+j*.23);
      const f=1+.099*fold+.067*burl;
      for(let i=0;i<3;i++)p[i]=mix(q[i],p[i],f);
      p[3]*=1+.38*fold+.19*burl;
      p[5]*=.37;
      return p;
    });
    // The tips of the two trees almost meet above the arch. A dying
    // branch matures first along its outer edge. Follow these ridges
    // with bare winter spurs, leaving the valley between the knees clear.
    {
      const bud=random(side>0?36822:500278);
      const [x,y,z,r]=trunk[side<0?15:16];
      const arm=(p,a,length,width,n)=>{
        let [u,v,w]=p;
        const pts=[[u,v,w,width]];
        for(let k=1;k<7;k++){
          const q=k/6,dir=a+bud(-.255,.19)-q*.25;
          u-=side*Math.sin(dir)*length/6;
          v+=Math.cos(dir)*length/6;
          w+=length*bud(-.041,.038);
          pts.push([u,v,w,width*(1-q*(n?.637:.95))]);
        }
        (n?bark:twigs).tube(pts,n?0x4a3a2f:0x382f28,n?7:3,.86);
        if(n){
          for(const k of [2,4,5,6]){
            const dir=k===6?a-.07:k===5?a+.83:k===2?a+bud(-.53,.17):a-.76;
            arm(pts[k],dir,length*(k===6?.733:k===5?.331:.46),width*(k===6?.42:.232),n-1);
          }
        }else{
          for(let i=1;i<=6;i++){
            if(bud()>.79)continue;
            const al=a+(i%2?-1:1)*bud(.42,1.32);
            const [x,y,z,r]=pts[i],tw=length*bud(.153,.401);
            const dx=-side*Math.sin(al)*tw,dy=Math.cos(al)*tw;
            twigs.tube([pts[i],[x+.46*dx,y+.53*dy,z+.041,r*.62],[x+dx,y+dy,z+.07,.0026]],0x352a25,3);
            if(bud()>.58)for(let j=0;j<3;j++)
              blade(leaf,[x+dx,y+dy,z+.07],al+2.37*j,bud(.1,.25),bud(-.17,.071),.056,j===1?0x814a2f:0x746238,bud(.47,.93));
          }
        }
      }
      arm([x,y,z],side<0?.701:.91,side<0?3.61:3.25,r*.585,2);
      arm([x,y+1.02,z],side<0?.91:.63,2.94,r*.442,2);
    }
    const [tx,ty,tz]=trunk[0];
    bark.tube([[tx-0.31*side,-10.42,tz,1.72],[tx,ty,tz,1.32]],0x564332,11);
    nav.obstacle(tx,tz,1.247,21.34,ty);
    for(let i=0;i<9;i++){
      const a=i*TAU/9,rind=[];
      for(let k=0;k<16;k++){
        const [x,y,z,r]=trunk[k],v=a+0.315*Math.sin(k*0.39+i);
        rind.push([x+r*Math.sin(v),y,z+r*Math.cos(v),0.068*r]);
      }
      bark.tube(rind,i%3?0x594735:0x6f6f42,4);
    }
    for(let i=0;i<7;i++){
      const j=7+i*2;
      split(trunk[j],side*(i%2?-0.793:0.523),rnd(2.141,3.557),trunk[j][3]*0.397,2,side,rnd(-0.46,0.364));
    }
    for(let i=0;i<7;i++) {
      const x=side>0 ? 6.41+i*0.841 : -5.83-(i*3%5)*0.412,pz=-87.1-1.62*i;
      const base=i<3?7.14:2.12;
      const a=rnd(-0.19,0.123)*side,h=rnd(7.18,11.71),r=rnd(0.287,0.573);
      bark.tube([[x+side*0.33,-11.74,pz,1.73*r],[x,base,pz,r]],0x483d34,7);
      const shelter=smooth(5.9,11.4,Math.abs(x));
      split([x,base,pz],a+.078*side,h*(.54+.33*shelter),r,3,side,-0.12);
      nav.obstacle(x,pz,0.552,18.04,-1.91);
    }
    for(let i=0;i<4;i++)trail(leaf,trunk[7+i][0]-side*0.371,trunk[7+i][1],z+0.4,rnd(0.71,2.31),rnd,0x738343,0.612,true);
    // Independent tangles preserve the positions of the distant boughs.
    const vine=random(side>0?56481:81143);
    for(let k=0;k<4;k++) {
      const stem=[],start=vine(-0.7,0.79)+1.61*k;
      for(let i=0;i<=44;i++) {
        const j=Math.floor(i/2),[x,y,z,r]=trunk[j];
        const a=start+0.213*i+0.613*Math.sin(i*0.577+k*0.879);
        const sw=1.044*r+0.086*(1-i/47);
        const p=[mix(x,trunk[j+1][0],(i%2)/2)+sw*Math.sin(a),y+0.46*(i%2),
          mix(z,trunk[j+1][2],(i%2)/2)+sw*Math.cos(a)];
        stem.push([...p,(1-i/49)*(k%2?0.087:0.164)]);
        if(i<6||Math.cos(a)<-0.3)continue;
        for(let j=0;j<4;j++)blade(leaf,p,a+vine(-1.47,1.47),vine(.143,.361),vine(-.26,.143),
          vine(.036,.084),j===1?0x9d823c:0x8b8949,vine(.6,1.23),.43,true);
        if(i%6===0)trail(leaf,...p,vine(0.55,1.84),vine,0x81934b,0.72,true);
      }
      bark.tube(stem,k%2?0x765332:0x777247,6);
    }
    for(let i=0;i<2;i++) {
      const [x,y,z,r]=trunk[5+i*6];
      const dir=side*(i?1:-1);
      const fork=[[x,y,z,r*0.69],[x+dir*0.74,y+1.42,z+0.39,r*0.513],
        [x+dir*1.22,y+1.86,z+0.68,r*0.314],[x+dir*1.49,y+2.92,z+0.3,r*0.209],
        [x+dir*2.038,y+3.76,z+0.04,r*0.08]];
      bark.tube(fork,0x6a5438,9);
      if(i===1 && side<0) {
        const [u,v,w,d]=fork[4];
        const stem=[[u,v,w,d],[u-.49,v+.33,w+.07,d*.84],
          [u-.84,v+.79,w+.27,d*.62],[u-1.94,v+1.08,w+.17,d*.39],
          [u-2.33,v+1.59,w+.16,d*.07]];
        twigs.tube(stem,0x4d3d2e,5);
        for(let j=1;j<stem.length;j++)spur(stem[j],j%2 ? -1.13 : -.16,1.39+.21*j,1);
      }
      const p=fork[2];
      for(let j=0;j<4;j++)trail(leaf,p[0]+vine(-0.24,0.21),p[1]+0.099,p[2],vine(0.51,1.71),vine,0x878747,0.817,true);
    }
  }
  leanOut(bark,twigs,leaf);
  studio.mount(bark,'bark','Blackthorn deep in the hollow',90,true);
  studio.mount(twigs,'bark','Winter shoots',44,false);
  studio.mount(leaf,'leaf','Last gold of the blackthorn',70,false);
}

// Dress the exposed cuts of the hill with overlapping shelves of
// mossy schist. The greater part of each stone remains buried in
// the bank. Keep the stair, the seat and the sky notch unobstructed.
function banks(land,cut,vines){
  const rng=random(91173);
  for(const side of [-1,1])for(let j=0;j<123;j++){
    const x=rng(65.76,69.39),z=side<0?rng(-137.54,-134.27):rng(-127.06,-125.43);
    const y=land.surface(x,z);
    const slope=land.surface(x+.156,z)-land.surface(x-.156,z);
    if(y< -1.75||y>5.32||slope<.23)continue;
    const r=rng(.123,.48),height=r*rng(.73,1.43);
    const tint=glaze(0x504437,0x819177,rng(.14,.87));
    // A dark rind projects down the slope below each shelf. Bury
    // its back in the bank so these read as seams, not loose stones.
    const apron=Math.max(height*1.53,rng(.31,.66));
    rock(cut,rng,x+.045,y-apron,z,r*.79,apron,r*1.71,glaze(tint,0x312b1e,.68),7,false,.048);
    rock(cut,rng,x+.073,y-height*.68,z,r*.685,height,r*1.31,tint,7,true);
    if(rng()<.47){
      const q=[x-r*.16,y+height*.14,z];
      const shade=glaze(0x546332,0x988041,rng());
      for(let k=0;k<7;k++)blade(vines,q,-PI*.5+rng(-1.44,1.44),
        r*rng(.23,.811),r*rng(-.32,.77),r*rng(.043,.129),shade,rng(.46,.92),.54);
      if(r>.22)trail(vines,x-r*.31,y+height*.17,z,rng(.386,1.06),rng,shade,.453);
    }
  }
}
function fissures(land,cut,vines){
  const rng=random(14363);
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const head=side<0?rng(-137.31,-134.63):rng(-126.72,-125.76);
    const phase=rng(0,TAU),root=[];
    const width=rng(.027,.119);
    for(let j=0;j<=25;j++){
      const f=j/25;
      const z=head+.179*Math.sin(f*7+phase)+.041*Math.sin(f*27);
      const x=68.63-2.184*f+.044*Math.sin(13*f+phase);
      const y=land.surface(x,z);
      const r=width*(1-f*.959);
      const u=x-.129-.047*Math.cos(21*f+phase);
      root.push([u,y,z,r]);
      if(j%3===2){
        cut.tube([[u,y,z,r*.69],[u-.038,y-.132,z+.058,r*.59],
          [x+.113,y-.173,z+.119,.004]],0x604d33,4);
        for(let k=0;k<5;k++)blade(vines,[u-.018,y,z],rng(-PI,0),rng(.068,.22),
          rng(-.14,.04),rng(.037,.064),0x657343,rng(.33,.72),.48);
      }
    }
    cut.tube(root,0x594633,7);
  }
}
function hermitage({studio,nav,dress,land}) {
  const rnd = random(31289), stone = new Carving(), cut = new Carving(), vines = new Carving();
  const x = 70.42, y = -0.19, z = -129.89;
  arch(stone,{x,y,z,yaw:-PI/2,r:1.39,spring:2.42,rise:1.504,b:0.572,depth:1.48,
    sections:16,layers:3,gate:false,capTop:5.58,capWidth:4.31,color:0x85a087});
  // Offset the ivy stream by two seed draws per garden interval.
  for(let i=0;i<18;i++)rnd();
  for (const s of [-1,1]) {
    const pz = z+s*2.3;
    stone.box(x,-1.01,pz,2.22,2.54,1.71,jade,0.8);
    stone.box(69.2,s<0?-0.89:-0.4,pz,3.38,s<0?2.67:3.38,0.85,jade,0.81,0.09);
    for (let j=0;j<4;j++) {
      const base=s<0?0.421:1.184,h=s<0?0.27+j*0.246:0.41+j*0.58;
      stone.box(67.48+j*0.78,base+h/2,pz,0.78,h,0.89,jade,0.96,0.07);
    }
    const r=s<0?0.625:1.54,h=s<0?4.189:6.31,tx=s<0?75.87:73,tz=s<0?-132.71:z+s*4.86;
    stone.prism(tx,-2,tz,r,r*0.85,h,0x758673,8);
    taper(cut,tx,h-2,tz,r,4.57,0x45403a);
    finial(cut,tx,h+2.54,tz,0.82);
    nav.obstacle(tx,tz,r,h+2.9,-2);
    if(s<0){
      stone.box(tx+0.71,-0.18,tz-0.566,3.78,3.86,2.14,jade,0.84,0.061);
      for(let j=0;j<2;j++){
        stone.prism(tx-1.02,-1.77,tz+(j?0.87:-0.82),0.24,0.226,3.69,jade,6);
        taper(cut,tx-1.02,1.91,tz+(j?0.87:-0.82),0.292,j?1.87:1.31,0x43463b,6);
      }
      nav.block(tx+0.71,tz-0.566,3.81,2.16,4.6,-1.89);
      for(const [off,w,height] of [[-1.582,0.426,4.31],[-0.578,0.254,5.78],[0.556,0.292,5.49]]) {
        stone.prism(tx+1.54,-1.73,tz+off,w,w*0.81,4.78,0x54655b,7);
        taper(cut,tx+1.54,3.05,tz+off,w*0.992,height-3.05,0x393835,7);
      }
      // Broken coping, a narrow pinnacle and the last thorn hedges outside
      // the arch retain a sliver of vermilion to the left of the hermit.
      const fringe=random(71591);
      for(let j=0;j<6;j++) {
        const dz=-136.53+j*0.483,top=4.97+0.14*Math.sin(2.115*j)-0.12*j;
        stone.box(80,top-2.88,dz,1.25,5.76,0.508,0x46554c,0.844,0.053);
        stone.box(80.014,top,dz,1.38,0.16,0.514,0x8e956f,0.869,0.031);
        for(let k=0;k<4;k++){
          const points=[[79.92,top-0.14,dz,0.033]];
          for(let l=0;l<5;l++){
            const [a,b,c,r]=points[l];
            points.push([a+fringe(-0.12,0.13),b+fringe(0.042,0.304),c+fringe(-0.157,0.162),r*0.672]);
            if(l>0)blade(vines,points[l],fringe(0,TAU),0.177,0.083,0.092,0x718245,0.73,0.49);
          }
          cut.tube(points,0x555343,4);
        }
      }
      nav.block(80,-135.25,1.43,3.11,7.74,-1.91);
    }
    for (let j=0;j<16;j++) {
      const w = rnd(0.1,0.73);
      const u=rnd(65.2,68.92),v=pz+rnd(-.66,.64);
      const clearance=Math.max(0,Math.hypot(u-66,v+132.655)-.924);
      const rad=Math.max(.012,Math.min(w,clearance*.76));
      rock(cut,rnd,u,-1.841,v,rad,rad*rnd(.64,1.69),rad*.9,0x768572,6,true);
    }
    for (let j=0;j<7;j++) trail(vines,69.69,5.29,pz-s*0.511+rnd(-0.33,0.35),rnd(1.25,3.48),rnd,0x718c55,0.81);
  }
  banks(land,cut,vines);
  fissures(land,cut,vines);
  const flight=cut.p.length;
  threshold(cut,vines);
  const passage=cut.p.length;
  vault(cut,stone,vines,nav);
  hermitGate(stone,cut,vines,flight,passage);
  // Keep a continuous seat for the solitary keeper, including the edges
  // of any stone chips that cross the cushion.
  for(let n=0;n<cut.p.length;n+=3) {
    if(cut.p[n+1]<-.308&&Math.hypot(cut.p[n]-66,cut.p[n+2]+132.655)<.924) {
      cut.p[n+1]=Math.min(cut.p[n+1],-1.776);
    }
  }
  nav.block(69.26,z,5.55,5.92,8.6,-1.81);
  nav.trunk(66,-132,0.58,2.5,-1.8);
  dress(stone,'The sealed house of echoes',95,true,0.256);
  studio.mount(cut,'stonework','Steps of the hermitage',89,true);
  studio.mount(vines,'leaf','The hermit’s garden',54,false);
}

export function makeRuins(state) {
  chapel(state);
  causeway(state);
  hermitage(state);
}
