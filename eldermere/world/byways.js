import * as THREE from 'three';
import {Carving, glaze} from './carve.js';
import {TAU, PI, random, rampartHeight, mix, smooth} from './land.js';
import {arch, ash, finial, pendant, taper, cask} from './masonry.js';
import {workshop} from './abbey.js';
import {blade,trail} from './grove.js';
import {rock} from './undergrowth.js';
import {makeArmillary} from './armillary.js';
import {makeCloister} from './cloister.js';

function ramparts(state) {
  const {nav}=state;
  const build=workshop(state,'The sunset walk',85);
  const {wall,trim,flags,roof,gilt}=build;
  const rnd=random(14124);
  function flight(x,z,x1,z1,n) {
    const dx=(x1-x)/n,dz=(z1-z)/n;
    for(let k=0;k<n;k++) {
      const px=x+dx*(k+0.5),pz=z+dz*(k+0.5);
      const h=rampartHeight(px,-pz);
      const width=dx?Math.abs(dx):2.66, depth=dz?Math.abs(dz):2.66;
      wall.box(px,(h+7.89)/2,pz,width,h-7.91,depth,0x8a705d,rnd(0.76,0.94));
      trim.box(px,h+0.011,pz,width+0.012,0.106,depth+0.012,0xb7a07d,rnd(0.77,1.03));
      for (const sign of [-1,1]) {
        const bx=px+(dz?sign*1.27:0),bz=pz+(dx?sign*1.27:0);
        const w=dx?Math.abs(dx):0.29,d=dz?Math.abs(dz):0.29;
        // Project the bottom plinth over the cheek, keeping the upper joint flush.
        const lip=k===0?.014:0;
        trim.box(bx-Math.sign(dx)*lip*.5,h+0.29,bz-Math.sign(dz)*lip*.5,
          w+(dx?lip:0),0.81,d+(dz?lip:0),0x856f57,rnd(0.77,0.98));
        trim.box(bx,h+0.73,bz,w+0.026,0.11,d+0.026,0xb8a475,0.93,0.018);
        nav.block(bx,bz,w,d,h-7.16,7.9);
      }
    }
  }
  for (const [x,start] of [[-29,-18],[-45.5,-34]]) {
    flight(start,-213.6,x+1.32,-213.6,32);
    flight(x,-212.28,x,-207.62,19);
    wall.box(x,11.06,-213.6,2.65,6.41,2.65,0x947453);
    trim.box(x,14.31,-213.6,2.67,0.15,2.67,ash,1.04);
    for(const [dx,dz] of [[-1.19,-1.18],[-1.19,1.18],[1.19,-1.18]]) {
      trim.prism(x+dx,14.3,-213.6+dz,0.176,0.161,1.14,ash,6);
      finial(gilt,x+dx,15.33,-213.6+dz,0.61);
      nav.trunk(x+dx,-213.6+dz,0.17,1.66,14.28);
    }
  }
  wall.box(-37.25,12.83,-206.3,19.15,10.26,2.65,0x95735b);
  trim.box(-37.25,17.96,-206.3,19.20,0.098,2.69,0xaa9278);
  nav.block(-37.25,-206.3,19.15,2.65,9.99,7.92,true);
  for (let i=0;i<22;i++) {
    const x = -46.4+i*0.87;
    for (const k of [1,-1]) {
      if (k<0&&(x< -43.79 || x> -30.43)) continue;
      const z=-206.3+k*1.26;
      trim.box(x,18.27,z,0.85,0.67,0.345,0x84715e,0.96,0.027);
      trim.box(x,18.61,z,0.856,0.118,0.425,0xae946b,0.97,0.038);
      if(i%2===0) trim.box(x,18.89,z,0.64,0.44,0.322,0x84715e,0.89,0.035);
      nav.block(x,z,0.85,0.34,1.12,17.91);
    }
  }
  for(const x of [-43.29,-39.9,-33.1,-31.21]) {
    wall.box(x,13.2,-208.09,0.91,10.78,1.19,0x8b725b,0.96,0.12);
    taper(roof,x,18.53,-208.09,0.59,1.31,0x53433c,6);
    finial(gilt,x,19.81,-208.09,0.51);
    pendant(flags,x,17.37,-208.81,1.26,3.14);
    nav.block(x,-208.08,0.91,1.25,12.61,7.95);
  }
  for(let i=0;i<5;i++) {
    const x = -40.9+i*1.33;
    cask(roof,trim,x,8,-209.12,rnd(0.38,0.54),rnd(1.07,1.41));
    nav.trunk(x,-209.12,0.47,1.4,8);
  }
  build.finish();
}

function revolve(studio,shape,brush,name,x,y,z,range=100) {
  const moved = new Carving();
  moved.append(shape,x,y,z);
  const mesh=studio.mount(moved,brush,name,range,false);
  mesh.geometry.translate(-x,-y,-z);
  mesh.position.set(x,y,z);
  mesh.updateMatrix();
  return mesh;
}
function celestial(state) {
  const {studio,nav,land} = state, build = workshop(state,'The lost observatory',107);
  const {wall,trim,gilt,roof}=build;
  const ox=-25,oz=-143,y=1.14,cy=y+3.67;
  const rnd=random(3531), ivy=new Carving();
  const gold=0xe0b65f;
  trim.prism(ox,y,oz,4.12,4.06,0.082,0xa38460,24);
  for (const [dy,r0,r1,h] of [[0.076,1.76,1.75,0.12],[0.19,1.53,1.45,0.15],[0.31,0.89,0.63,0.68],[0.97,0.83,0.98,0.21]]) {
    trim.prism(ox,y+dy,oz,r0,r1,h,0x918067,12,0.94,PI/12);
  }
  for (let j=0;j<32;j++) {
    const a=TAU*j/32;
    const p=(rad,off=0)=>[ox+rad*Math.sin(a+off),y+0.088,oz+rad*Math.cos(a+off)];
    const r=j%4 ? 2.56 : 3.74;
    gilt.triangle(p(1.78,-0.09),p(1.78),p(r),gold);
    trim.triangle(p(1.78),p(1.78,0.09),p(r),0x66462e);
  }
  const loops=[];
  for (let k=0;k<4;k++) {
    const ring = new Carving(), r=2.56-k*0.33;
    const base=k===0?0xc09043:k===1?0xccb873:0x98b2a0;
    const w= k===0 ? 0.132 : 0.066;
    const point=(angle,radius,t)=>[radius*Math.sin(angle),radius*Math.cos(angle),t];
    ring.surface(base,80,8,(u,v)=>{
      const a=TAU*u,b=TAU*v;
      return [...point(a,r+w*0.42*Math.cos(b),w*Math.sin(b)),0.84+0.14*Math.cos(a*18)];
    });
    if(k<3) {
      for(let i=0;i<72;i++) {
        const a=TAU*i/72;
        const len = i%6===0?0.23:i%2===0?0.114:0.061;
        ring.rod(point(a,r-w*0.37,0),point(a,r-len,0),0.017,gold,4);
        if(i%6===0) {
          ring.tube([point(a-0.043,r+w*0.31,0).concat(0.023),point(a,r+0.18,0).concat(0.029),point(a+0.043,r+w*0.31,0).concat(0.021)],gold,4);
        }
      }
    }
    loops.push(revolve(studio,ring,'gold','A dial of the far stars',ox,cy,oz));
  }
  const orb=new Carving(),rays=new Carving();
  orb.turn(0,0,Array.from({length:15},(_,i)=>{
    const p=i*PI/14;
    return [-0.54*Math.cos(p),0.54*Math.sin(p),1.44];
  }),0xf2be62,24);
  for(let k=0;k<16;k++) {
    const a=k*TAU/16;
    const point=(d)=>[0.76*d*Math.cos(a),d*Math.sin(a),-0.65*d*Math.cos(a)];
    rays.rod(point(0.47),point(k%2?0.89:1.22),0.102,gold,5,0.003);
  }
  const supports=[];
  for(const s of [-1,1]) {
    const x=ox+s*1.94,z=oz-s*1.71;
    const stem=new Carving();
    stem.prism(0,0,0,0.26,0.185,3.58,0x887665,8);
    stem.prism(0,3.45,0,0.31,0.39,0.19,ash,8);
    finial(stem,0,3.67,0,0.81);
    supports.push(revolve(studio,stem,'stonework','Pillar of the western dial',x,y,z));
    nav.trunk(x,z,0.34,4.65,y);
  }
  nav.trunk(ox,oz,1.77,6.61,y);
  nav.obstacle(ox,oz,2.63,5.51,y+0.88);
  arch(wall,{x:-29.63,y:0.76,z:-147.16,r:2.49,spring:3.72,rise:2.97,depth:1.6,b:0.68,yaw:0.84,sections:12,color:0x84735c});
  for (let i=0;i<7;i++) {
    const p=0.82+i*0.462;
    const x=ox-7.41*Math.sin(p),z=oz+7.41*Math.cos(p);
    const h=rnd(0.83,4.28)*(i===5?.467:1), ground=land.surface(x,z)-0.28-(i===6?1.91:0);
    wall.prism(x,ground,z,0.49,0.44,h,0x807462,8);
    trim.prism(x,ground+h-0.24,z,0.56,0.59,0.21,0xb0a483,8);
    nav.trunk(x,z,0.53,h,ground);
    for (let j=0;j<3;j++) trail(ivy,x+rnd(0,0.41),ground+h,z+rnd(0.01,0.33),h*rnd(0.42,1),rnd,0x75894c,0.65);
  }
  for (let i=0;i<38;i++) {
    const a=TAU*i/38,r=rnd(5.71,7.81);
    const x=ox+r*Math.sin(a),z=oz+r*Math.cos(a);
    if (x>ox+1.73) continue;
    const w=rnd(0.24,0.91);
    rock(roof,rnd,x,land.surface(x,z)-0.04,z,w,w*rnd(0.46,1.33),w*0.76,0x8f785c,6,true);
    if(w>0.57)nav.obstacle(x,z,w*0.89,w*1.27,land.surface(x,z)-0.05);
  }
  for (const side of [-1,1]) nav.trunk(-29.63+side*1.9,-147.16-side*2.11,0.55,4.32,0.76);
  studio.mount(ivy,'leaf','The astronomer’s curtains',64,false);
  build.finish();
  makeCloister(state);
  return makeArmillary(state,loops,[
    revolve(studio,orb,'lantern','The copper sun',ox,cy,oz),
    revolve(studio,rays,'gold','Sixteen rays',ox,cy,oz)
  ],supports);
}

function cypress(rnd) {
  const tree = new Carving();
  tree.tube([[0,-0.32,0,0.29],[0,1.06,0,0.21],[-0.18,5.21,-0.01,0.13],[0,7.93,0.1,0.03]],0x66513b,8);
  for (let i=0;i<17;i++) {
    const t=i/16, r=1.04*(1-t**1.7)+0.11;
    const a=i*2.39,h=1.4+5.99*t;
    const x=r*0.34*Math.sin(a),z=r*0.31*Math.cos(a);
    tree.turn(x,z,[[h-0.39,r*0.73,0.52],[h,r,0.77],[h+0.83,r*0.73,0.83],[h+1.95,r*0.06,1.27]],
      glaze(0x35563c,0x718043,rnd()),7,a,(p,a)=>{p[1]+=0.19*Math.cos(5*a);return p;});
  }
  return tree;
}
function ramblingRose(rnd,tint) {
  const bush=new Carving();
  for(let k=0;k<5;k++) {
    const a=TAU*k/5, h=rnd(0.46,0.91), r=rnd(0.24,0.61);
    const dx=r*Math.sin(a),dz=r*Math.cos(a);
    bush.tube([[0,0,0,0.025],[dx*0.56,h*0.57,dz*0.38,0.014],[dx,h,dz,0.009]],0x75834a,3);
    for(let j=1;j<=5;j++) {
      const f = j*0.16, p=[dx*f,h*f,dz*f];
      blade(bush,p,a+j*2.39,0.226,0.11,0.088,0x537447,rnd(0.68,1.39));
      blade(bush,p,a-j*2.39,0.195,-0.07,0.069,0x6c894b,rnd(0.55,1.04));
    }
    const cx=dx,cz=dz;
    for(let j=0;j<10;j++) {
      const b=j*2.399,w=j<5 ? 0.143 : 0.099;
      const pt=(q,f,u,v)=>[cx+Math.sin(q)*w*f,h+w*u,cz+Math.cos(q)*w*f,v];
      bush.quad(pt(b,0,0,0.36),pt(b-0.72,0.78,0.51,0.93),pt(b,1,0.76,1.32),pt(b+0.72,0.78,0.59,1.05),tint);
    }
    bush.prism(cx,h,cz,0.051,0.031,0.091,0xefbd63,5);
  }
  return bush;
}

function gardenBreeze({studio,land,water},x,y,z) {
  const rnd=random(3275),stone=new Carving(),petal=new Carving(),green=new Carving();
  const colours=[0xb4233e,0xef4252,0xe29a79];
  // Old flags stagger where the path divides between the chapel and spring.
  const path=[[23.4,-234.89],[26.43,-237.34],[27.52,-239.87],[25.49,-241.63],
    [24.33,-244.18],[21.68,-244.26],[18.37,-244.21]];
  for(let j=1;j<path.length;j++) {
    const [x0,z0]=path[j-1],[x1,z1]=path[j],angle=Math.atan2(x1-x0,z1-z0);
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/0.57);
    for(let i=0;i<n;i++) {
      const f=(i+0.427)/n;
      for(let k=-1;k<=1;k++) {
        if(k!==0&&rnd()<0.236)continue;
        const q=k*0.65+rnd(-0.08,0.08);
        const px=mix(x0,x1,f)+Math.cos(angle)*q,pz=mix(z0,z1,f)-Math.sin(angle)*q;
        const py=land.surface(px,pz);
        const h=rnd(0.051,0.092);
        const hue=glaze(0x617061,0xc4a47b,rnd(0.21,0.73));
        stone.box(px,py+0.015,pz,rnd(0.472,0.612),h,rnd(0.388,0.503),hue,rnd(0.71,1.08),rnd(0.037,0.125),angle+rnd(-0.16,0.16));
        if(!k||rnd()<0.47) continue;
        const side=[px+Math.cos(angle)*k*0.31,py+0.021,pz-Math.sin(angle)*k*0.31];
        for(let q=0;q<8;q++)blade(green,side,q*TAU/8,0.16,rnd(0.073,0.268),0.034,0x788445,rnd(0.54,0.97));
      }
    }
  }
  for(let j=0;j<121;j++) {
    const a=rnd(0,TAU),r=rnd(5.23,10.91),px=x+r*Math.sin(a),pz=z+r*Math.cos(a);
    if(px>23.3 && px<29.53 && pz>-241.92)continue;
    const py=land.surface(px,pz);
    for(let k=0;k<11;k++) blade(green,[px,py+0.026,pz],rnd(0,TAU),rnd(0.164,0.579),rnd(0.072,0.45),rnd(0.031,0.087),k%2?0x729455:0x858944,rnd(0.61,1.18));
  }
  for(let i=0;i<452;i++) {
    const a=rnd(0,TAU),r=rnd(3.65,10.96);
    const px=x+r*Math.sin(a),pz=z+r*Math.cos(a),py=land.surface(px,pz)+0.043;
    const s=rnd(0.018,0.054),b=rnd(0,TAU);
    const q=(a,w,h)=>[px+s*w*Math.sin(a),py+h,pz+s*w*Math.cos(a)];
    green.quad(q(b,0.92,0),q(b+1.09,0.61,0.018),q(b+PI,0.97,0),q(b-1.09,0.65,0.008),colours[i%3],rnd(0.71,1.22));
  }
  petal.surface(0xffffff,4,4,(u,v)=>{
    const d=2*u-1,f=2*v-1;
    const width=Math.sqrt(Math.max(0,1-f*f*0.99))*(0.76+0.17*f);
    return [width*d,0.38*f*f+0.24*d*d+0.17*f*d,f,0.71+0.46*v];
  });
  const n=92,motion=[];
  const petals=new THREE.InstancedMesh(petal.geometry(),studio.material('leaf'),n);
  const m=new THREE.Object3D(),colour=new THREE.Color();
  for(let i=0;i<n;i++) {
    motion.push([rnd(0,TAU),rnd(4.1,10.72),rnd(0,1),rnd(0.081,0.24),rnd(0.028,0.078),rnd(2.7,6.88)]);
    petals.setColorAt(i,colour.set(colours[i%3]).multiplyScalar(rnd(1.03,1.83)));
  }
  function wind(t) {
    for(let i=0;i<n;i++) {
      const [a,r,phase,rate,w,h]=motion[i],f=(phase+t*rate)%1;
      const q=a+0.46*f+0.102*Math.sin(t*1.11+a);
      const px=x+Math.sin(q)*r+f*1.3,pz=z+Math.cos(q)*r;
      m.position.set(px,y+h*(1-f)+Math.sin(10*f+a)*0.241,pz);
      m.rotation.set(t*rate*13+a+Math.sin(f*15),a+f*8.51,rate*t*21+phase*5.68);
      m.scale.setScalar(w*smooth(0,0.192,f)*smooth(1,0.871,f));
      m.updateMatrix(); petals.setMatrixAt(i,m.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;
  }
  wind(0);
  petals.boundingBox=new THREE.Box3(new THREE.Vector3(x-13.2,y-0.1,z-12),new THREE.Vector3(x+13.2,y+7.13,z+12));
  petals.boundingSphere=petals.boundingBox.getBoundingSphere(new THREE.Sphere());
  studio.add(petals,'Rose petals in the draft',34,false);
  studio.mount(green,'leaf','Mallow and fallen petals',46,false);
  studio.mount(stone,'stonework','A path through the roses',61,true);
  studio.flows.push((_,t)=>{if(petals.visible)wind(t);});
  water.wakes(x,y+0.397,z,1.89,48);
}

function garden(state) {
  const {studio,land,nav}=state, rnd=random(85543);
  const garden=workshop(state,'Court of the drowned roses',82);
  const {wall,trim,gilt,glass,roof}=garden, leaves=new Carving();
  const x=29,z=-245.18,y=10.4;
  gardenBreeze(state,x,y,z);
  const trees=[],flowers=[[],[]];
  for (const [px,pz,scale] of [[18.49,-231.45,1.15],[20.54,-231.38,1.08],[20.15,-240.41,0.8],
    [18.97,-248.1,1.34],[19.34,-254.51,1.27],[23.63,-257.03,1.16],[26.824,-258.39,1.17],
    [34.58,-234.37,1.24],[39.35,-235.01,0.88],[40.31,-240.92,1.18],[39.13,-248.38,1.29]]) {
    const py=land.surface(px,pz);
    nav.trunk(px,pz,0.51*scale,8.72*scale,py);
    trees.push([px,py,pz,rnd(0,TAU),scale,scale*rnd(0.81,1.32),scale,rnd(0.84,1.21)]);
  }
  studio.scatter(cypress(rnd),trees,'leaf','Cypresses of the inner garden',96,90,true);
  for (let j=0;j<237;j++) {
    const a=rnd(0,TAU), r=rnd(4.8,10.97), px=x+r*Math.sin(a), pz=z+r*Math.cos(a);
    const archway = Math.abs(pz+244.17)<1.34 && px < x;
    const entrance = px<30 && pz>-241.6 && px>23;
    if(archway || entrance || (px>31 && pz< -249))continue;
    const py=land.surface(px,pz),s=rnd(0.4,1.32);
    flowers[rnd()<0.25?1:0].push([px,py,pz,a,s,s,s,rnd(0.78,1.24)]);
  }
  for(let k=0;k<2;k++) studio.scatter(ramblingRose(rnd,k?0xe8c387:0xd64644),flowers[k],'grass','Wild roses',45,91,false);
  arch(wall,{x:27.5,y:10.14,z:-253.66,r:2.59,spring:3.61,rise:3.55,b:0.54,color:0x869080,depth:1.12,sections:12});
  arch(wall,{x:19.37,y:10.29,z:-244.17,yaw:PI/2,r:1.83,spring:2.6,rise:2.73,b:0.52,
    color:0x81937b,depth:1.16,sections:10});
  for(const sign of [-1,1]) {
    nav.block(27.5+sign*2.86,-253.66,0.56,1.13,4.21,10.14);
    nav.block(19.37,-244.17+sign*2.1,1.17,0.54,3.31,10.14);
    for(let j=0;j<7;j++){
      const px=27.5+sign*(2.71+rnd(-0.2,0.32));
      trail(leaves,px,14.59+rnd(0,1.14),-253.05,rnd(0.7,3.82),rnd,0x8c9c57,rnd(0.61,1.13));
    }
  }
  for(let i=0;i<7;i++) {
    const px=37.92,pz=-235.21-i*2.16, h=rnd(1.33,4.61);
    wall.prism(px,y,pz,0.46,0.36,h,0x73816d,8);
    trim.prism(px,y+h-0.26,pz,0.52,0.54,0.29,0x99936e,8);
    nav.trunk(px,pz,0.48,h,y);
    trail(leaves,px-0.38,y+h,pz,h*0.81,rnd,0x6e8e49,0.64);
  }
  const spring=new Carving();
  for (let i=0;i<28;i++) {
    const a=i*TAU/28, dx=Math.sin(a),dz=Math.cos(a);
    const r=3.4;
    // Radial joints keep the inside corners from overlapping in
    // the basin. Leave a narrow shadow in the joint beneath the cap.
    const course=(bottom,top,depth,cut,dye,tone)=>{
      const ring=(level,bevel)=>{
        const sweep=TAU/56-(.006+bevel)/(r-depth)
        return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,d])=>{
          const angle=a+s*sweep,extent=r+d*(depth-bevel)
          return [x+Math.sin(angle)*extent,y+level,z+Math.cos(angle)*extent]
        })
      }
      const base=ring(bottom,0),lip=ring(top-cut,0),crest=ring(top,cut)
      trim.wall(base,lip,dye,tone,false);trim.wall(lip,crest,dye,tone*1.09,false)
      trim.face(crest,dye,tone);trim.face(base,dye,tone*.67,true)
    }
    course(.01,.442,.27,.026,0x89927c,rnd(.69,1.03))
    course(.432,.565,.32,.032,0xb2a581,rnd(.71,1.04))
    const p=(q,w)=>[x+w*Math.sin(q),y+0.39,z+w*Math.cos(q)];
    spring.triangle([x,y+0.39,z],p(a,3.3),p(a+TAU/28,3.3),0x468774);
    if(i%2) {
      const w=rnd(1.23,2.96);
      for (let j=0;j<7;j++) blade(leaves,p(a,w),j*TAU/7,0.157,rnd(0.075,0.19),0.091,0xf8c67e,1.03);
    }
    if(i%4===0) {
      const px=x+dx*3.64, pz=z+dz*3.64;
      trim.prism(px,y,pz,0.21,0.18,1.1,0x70856d,7);
      finial(gilt,px,y+1.05,pz,0.47);
    }
  }
  nav.trunk(x,z,3.76,0.62,y);
  nav.trunk(x,z,1.14,4.11,y,true);
  trim.turn(x,z,[[y,0.72],[y+0.52,0.68],[y+0.83,0.41],[y+1.89,0.28],
    [y+2.14,0.89],[y+2.26,1.18],[y+2.31,1.17],[y+2.19,0.31]],0x8a966c,19);
  for (let k=0;k<11;k++) {
    const a=TAU*k/11, line=[];
    for(let i=0;i<=8;i++) {
      const t=i/8, w=1.11+0.71*t;
      line.push([x+w*Math.sin(a),y+2.36-1.97*t*t,z+w*Math.cos(a),0.024*(1.04-0.28*t)]);
    }
    spring.tube(line,0xbad2ab,4,1.19);
  }
  const moon = new Carving();
  for(let i=0;i<28;i++) {
    const a=TAU*i/28;
    const arm=0.823+Math.cos(a)*0.08;
    moon.rod([Math.sin(a)*0.72,Math.cos(a)*0.72,0],[Math.sin(a)*arm,Math.cos(a)*arm,0],0.029,0xd3a854,5,0.012);
  }
  moon.surface(0xd9c17a,48,7,(u,v)=>{
    const a=u*TAU,b=v*TAU,w=0.69+0.053*Math.cos(b);
    return [Math.sin(a)*w,Math.cos(a)*w,0.054*Math.sin(b)];
  });
  const disc = revolve(studio,moon,'gold','Dial above the spring',x,y+3.27,z,67);
  glass.turn(x,z,Array.from({length:9},(_,k)=>[y+3.27-0.28*Math.cos(k*PI/8),0.28*Math.sin(k*PI/8)]),0xe9c68f,13);
  studio.flows.push((dt,t)=>{
    if(disc.visible) {
      disc.rotation.y=-0.39+Math.sin(t*0.42)*0.45;
      disc.rotation.z=0.15*t;
      disc.updateMatrix();
    }
  });
  studio.mount(spring,'water','Moonlit spring',74,false);
  studio.mount(leaves,'leaf','Vines beneath the arches',61,false);
  garden.finish();
}

export function makeByways(state) {
  const armillary=celestial(state);
  ramparts(state);
  garden(state);
  return armillary;
}
