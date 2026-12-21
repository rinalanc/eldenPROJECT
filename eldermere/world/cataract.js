import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {TAU,random,smooth} from './land.js';
import {strata} from './slate.js';
import {shoulder} from './brushwood.js';
import {blade,trail} from './grove.js';
import {springBrow} from './pool-shelf.js';

const {sin,cos,sqrt}=Math;

// A stream rolling over a rounded lip thins as it accelerates. Give
// neighbouring strands similar launch velocities so they stay together
// until the very last part of the drop. V is elapsed time in free fall.
function drape(curtain,rows,r,x,y,z,bottom,width,yaw,reach,strength) {
  const ox=sin(yaw),oz=cos(yaw),h=y-bottom+.033;
  const duration=sqrt(2*h/9.81);
  const broken=smooth(1.7,13,h)*smooth(.31,1.24,width);
  const n=Math.max(2,Math.round(2+width*6));
  const sections=Math.min(32,Math.round(16+sqrt(h)*2));
  const seed=r(0,TAU),step=width/n;
  for(let j=0;j<n;j++){
    const u=(j+.5)/n-.5,a=seed+.637*j;
    const phase=r(0,TAU),gap=r(.51,1.14);
    const drift=.063*sin(6.31*u+seed)+.029*cos(4.47*a);
    const factor=.986+.069*sin(a*2.641)+r(-.021,.027);
    const colour=glaze(0x658777,0xe1d798,r(.13,.94));
    const flux=strength*r(.68,1.23);
    curtain.surface(colour,2,sections,(v,t,i)=>{
      const fall=Math.max(0,t*1.083-.083);
      const air=smooth(.18,1,fall);
      const fan=1+broken*(.393+.671*air);
      const thickness=(v-.5)*gap*step*(1-.41*smooth(.017,.49,t)+.32*air)*fan;
      const fluting=(.0029+.0075*air)*sin(fall*18.34+phase)+.0041*cos(t*8.67+1.41*a);
      const side=u*width+thickness+drift*air*Math.min(width,.53+broken)+fluting*(1+2.41*broken*air);
      const d=reach*(1.73*fall-.73*fall*fall)*factor+Math.min(0,t-.077)*2.43;
      const lobe=.007*cos(phase+4.5*t)+.0037*sin(8.4*a+21.69*t);
      const px=x+ox*d+oz*side;
      const py=y-h*fall*fall+lobe;
      const pz=z+oz*d-ox*side;
      if(i===0)rows.push({offset:curtain.p.length,ox,oz,phase,
        time:duration*fall,sway:(.0043+(.0147+.047*broken)*air)*smooth(.03,.29,t)});
      return [px,py,pz,flux*(.86+.114*sin(5.4*t+phase)+.17*air),
        phase+.687*step*v+(broken>.21?8:0),duration*fall+.061*sin(a)];
    });
  }
  if(h<6)return;
  // Little curls of foam around the foot of the long curtains. Keep
  // the gaps between them open so the engraved surface shows through.
  for(let i=0;i<n*4;i++) {
    const u=r(-.591,.591)*width,d=r(-.29,.56),seed=r(0,TAU);
    const span=r(.156,.688),rise=r(.019,.097),depth=r(.044,.149);
    curtain.surface(0x729172,7,2,(a,b)=>{
      const across=u+(a-.5)*span;
      const plump=sin(a*Math.PI);
      const toward=reach+d+depth*(plump+b-.5)+.049*sin(8.62*a+seed);
      const y=bottom+.026+.013*sin(seed)+rise*plump*sin(b*Math.PI);
      return [x+ox*toward+oz*across,y,z+oz*toward-ox*across,.78,
        -5+across/width,toward-reach];
    });
  }
}

// Propagate a small variation in launch direction down a ribbon.
// The displacement is shared by every vertex in the same cross-section.
function animateCurtain(studio,camera,mesh,rows,x,z) {
  const pos=mesh.geometry.attributes.position,at=pos.array,rest=at.slice();
  pos.setUsage(THREE.DynamicDrawUsage);
  let active=false;
  studio.flows.push((_,time)=>{
    if(!mesh.visible)return;
    const dx=x-camera.position.x,dz=z-camera.position.z;
    const factor=1-smooth(28**2,57**2,dx*dx+dz*dz);
    if(!factor&&!active)return;
    active=factor>0;
    for(const row of rows){
      const t=time-row.time,a=row.phase;
      const pulse=.671*sin(12.474*t+a)+.31*sin(21.381*t+1.836*a);
      const distance=.49*cos(8.74*t+3.871*a);
      const shift=row.sway*factor;
      const u=shift*(row.oz*pulse+row.ox*distance);
      const v=shift*(row.oz*distance-row.ox*pulse);
      for(let i=row.offset;i<row.offset+9;i+=3){
        at[i]=rest[i]+u;
        at[i+2]=rest[i+2]+v;
      }
    }
    pos.needsUpdate=true;
  });
}

// Little lozenges fly free of the water, with their long axes tangent
// to the arc and their width tapering on contact. Reuse one buffer.
function spray(studio,camera,foam,r,x,y,z,width,yaw,strength) {
  const splash=new Carving(),drops=[];
  const count=Math.round(27+47*sqrt(width));
  const ox=sin(yaw),oz=cos(yaw),scale=y<-8?1.61:1;
  for(let i=0;i<count;i++){
    const dx=r(-.48,.48)*width,dz=r(-.113,.113);
    const px=x+dx*oz+dz*ox,pz=z+dz*oz-dx*ox;
    const a=r(0,TAU),speed=r(.23,1.417);
    const launch=r(.609,2.731)*sqrt(scale),w=r(.0037,.0131)*scale;
    const period=2*launch/9.81;
    drops.push({px,pz,vx:sin(a)*speed+.213*ox,vz:cos(a)*speed+.213*oz,
      launch,w,period,phase:r(),shutter:r(.005,.024)});
    // Start with the full envelope so frustum and distance culling
    // continue to work as the drops follow their own trajectories.
    splash.quad([px-.65,y,pz],[px,y+.46,pz-.71],[px+.65,y,pz],[px,y,pz+.71],
      i%3?0xb7c59b:0xdac67b,r(.41,1.52)*strength);
  }
  const mesh=studio.mount(splash,foam,'Water beads over the foam',69,false);
  const attr=mesh.geometry.attributes.position;
  attr.setUsage(THREE.DynamicDrawUsage);
  const points=attr.array;
  studio.flows.push((_,time)=>{
    if(!mesh.visible)return;
    const vx=x-camera.position.x,vz=z-camera.position.z;
    const far=vx*vx+vz*vz;
    if(far>47*47){mesh.visible=false;return;}
    const distance=1/sqrt(.0001+far);
    let i=0;
    for(const drop of drops){
      const u=(time/drop.period+drop.phase)%1,t=u*drop.period;
      const height=t*(drop.launch-4.905*t);
      const px=drop.px+t*drop.vx,py=y+.002+height,pz=drop.pz+t*drop.vz;
      const body=drop.w*(.217+u*(1-u)*3.03);
      const dx=body*vz*distance,dz=-body*vx*distance;
      const vy=drop.launch-9.81*t,streak=drop.shutter*(vy<0?-1:1);
      const ax=drop.vx*streak,ay=vy*streak,az=drop.vz*streak;
      points[i++]=px-ax; points[i++]=py-ay-body; points[i++]=pz-az;
      points[i++]=px-dx; points[i++]=py; points[i++]=pz-dz;
      points[i++]=px+ax; points[i++]=py+ay+body; points[i++]=pz+az;
      points[i++]=px+dx; points[i++]=py; points[i++]=pz+dz;
    }
    attr.needsUpdate=true;
  });
}

// The stone spillway spans the entire bed of the brook. The flanks of
// this notch hide the ends of the water plane as it tips into the gorge.
function spillway(studio,r,x,y,z) {
  const stones=new Carving();
  stones.surface(0x70503c,44,14,(u,v)=>{
    const along=(u-.5)*8.716;
    const flaw=.091*sin(7.623*along+.27*sin(v*19.63))+.117*sin(4.9*along-2.13*v);
    const wet=smooth(.511,.987,v);
    return [x+along,y-9.787*(1-v)-.013,
      z+.057+(1-wet)*(.827+flaw+.522*cos(5.31*v)),
      .32+.357*v+.194*wet+.43*flaw];
  });
  for(const side of [-1,1]) {
    for(const [offset,rise,near,w,h,d] of [
      [4.279,-8.31,.294,1.266,8.749,1.943],
      [4.081,-3.831,.202,1.349,4.432,1.792],
      [4.297,-.64,-.813,1.143,1.055,1.628],
      [3.679,-.31,-.117,.832,.518,.619],
      [4.902,-1.014,-1.341,1.176,1.424,1.651],
      [3.392,-6.318,1.143,.818,1.531,1.216],
    ]){
      shoulder(stones,r,x+side*offset,y+rise,z+near,w,h,d,0x645044,0x888044,.82,.732);
    }
  }
  strata(studio,stones,'Wet stone at the end of the mill race',74,false);
}

// A hollow in the red rock catches the upper fall. Roll two narrow
// tongues of water over the lower sill, between tufts of hart's tongue.
const shelf=-.647;
function catchment(bank,leaves,curtain,rows,r) {
  const edge=a=>{
    const s=sin(a),c=cos(a);
    const scale=1+.045*cos(5*a-.33)+.041*sin(7*a)+.032*cos(12*a);
    const x=57.32-.961*c*scale,z=-129.4+1.181*s*scale;
    const front=smooth(.47,.89,c);
    const mouth=front*Math.max(
      1-smooth(.082,.197,Math.abs(s+.28)),1-smooth(.109,.206,Math.abs(s-.17)));
    // Leave a chipped tooth between the outlets. The water still clears
    // the two cuts, but the narrow shelf is broken across its centre.
    const tooth=front*(1-smooth(.039,.177,Math.abs(s+.058)));
    const rim=.107+.062*sin(8*a)+.033*cos(21*a)+.106*tooth;
    const y=shelf+rim*(1-mouth)-.036*mouth;
    return [x,y,z];
  };
  bank.surface(0x855036,62,9,(u,v)=>{
    const a=u*TAU,[x,y,z]=edge(a);
    const lip=smooth(.798,.98,v),w=1-lip;
    const cut=(.028+.11*w)*sin(22.74*v+sin(3.317*a)+.41*sin(8*a+4.63*v));
    const radius=v<.89?.985+cut+.122*(1-v):1-.046*smooth(.89,1,v);
    const h=v<.89?y-(.89-v)*1.914+.027*cos(12*a+7.23*v)*w:y;
    return [57.32+(x-57.32)*radius,h,-129.4+(z+129.4)*radius,
      .244+.418*v+.149*cos(7.3*v+sin(8*a))+.167*lip];
  },true);
  bank.surface(0x6e4935,62,2,(u,v)=>{
    const a=u*TAU,[x,y,z]=edge(a),rim=.954-.144*v;
    return [57.32+(x-57.32)*rim,y-.214*v*v,-129.4+(z+129.4)*rim,.813-.474*v];
  });
  // A negative U distinguishes the pool from the upright curtains
  // without requiring an additional mesh or a new material.
  // Share one centre point and close each ring by index. The trough's
  // chart is constant around the circumference, even across the join.
  const sides=62;
  const hub=curtain.vertex(57.32,shelf,-129.4,0x809172,.712,-1,0);
  for(let j=1;j<=2;j++)for(let i=0;i<sides;i++){
    const v=j*.5,rim=.942*v,[x,,z]=edge(i*TAU/sides);
    const a=curtain.vertex(57.32+(x-57.32)*rim,shelf,-129.4+(z+129.4)*rim,0x809172,.712,-1,v);
    const b=i===sides-1?a+1-sides:a+1;
    if(j>1)curtain.f.push(a-sides,b-sides,a);
    curtain.f.push(a,j===1?hub:b-sides,b);
  }
  for(const [sx,sy,sz,rx,ry,rz] of [
    [56.893,-1.643,-130.114,.629,.958,.443],
    [57.518,-1.73,-130.629,.829,1.182,.469],
    [58.08,-1.658,-130.3,.747,1.426,.654],
    [56.926,-1.627,-128.693,.498,1.133,.484],
    [56.441,-1.961,-129.423,.369,.731,.849],
  ])shoulder(bank,r,sx,sy,sz,rx,ry,rz,0x78432f,0xad663a,.739,.561);
  for(const u of [-.881,-.623,-.556,.628,.841,1.053]){
    const [x,y,z]=edge(u);
    trail(leaves,x-.014,y,z,r(.187,.703),r,0x827442,r(.267,.591));
    for(let i=0;i<9;i++){
      blade(leaves,[x,y-.021,z],i*2.4,r(.075,.203),r(.08,.214),
        r(.01,.027),glaze(0x717b37,0xbd8843,r()),r(.59,1.09),.34);
    }
  }
  for(const [a,width,reach,power] of [[-.284,.124,.475,.69],[.168,.191,.614,.812]]){
    const [x,,z]=edge(a);
    drape(curtain,rows,r,x+.018,shelf+.007,z,-2,width,-1.571+a*.518,reach,power);
  }
}

// A second, quieter runnel gathers in a notch behind the lip. These
// mineral shelves end inside the existing bank, away from the door.
function ledge(studio,curtain,rows,r) {
  const bank=new Carving(),leaves=new Carving();
  for(const [x,y,z,w,h,d] of [
    [59.14,.15,-129.24,1.183,2.116,1.32],
    [58.62,1.739,-129.421,.946,.42,1.197],
    [58.59,2.036,-129.364,1.062,.206,1.341],
    [58.939,2.132,-128.178,.853,.356,.83],
    [59.553,2.251,-128.018,.776,1.266,.798],
    [59.316,3.214,-128.196,.77,.298,.663],
    [59.662,3.302,-128.398,.689,.413,.772],
    [58.014,-1.76,-128.226,.516,.891,.66],
    [57.021,-2.204,-130.251,.542,.367,.351],
    [56.163,-2.24,-128.671,.368,.357,.508]
  ]){
    shoulder(bank,r,x,y,z,w,h,d,0x7c4936,0xb76738,.794,.716);
  }
  const lip=(u,v)=>{
    const z=-130.027+1.496*u;
    const x=57.683-.132*cos(4.43*u)+.048*cos(19.36*u);
    return [x+.812*v,2.21+.029*sin(7.226*u)+.064*v,z];
  };
  bank.surface(0x965236,22,6,(u,v)=>{
    const [x,y,z]=lip(u,0);
    return [x+.324*(1-v)**3+.028*sin(v*12.19+u*6.04),y-(1-v)*.392,z,.319+.66*v];
  });
  bank.surface(0xae693d,22,3,(u,v)=>[...lip(u,v),.842]);
  for(let i=0;i<21;i++){
    const u=i/20;
    const [x,y,z]=lip(u,r(0,.151));
    if(Math.abs(z+129.42)<.181||Math.abs(z+128.978)<.092||Math.abs(z+129.706)<.053)continue;
    if(i%3)trail(leaves,x-.016,y,z,r(.119,.692),r,0x93823e,r(.22,.47));
    for(let j=0;j<7;j++){
      blade(leaves,[x,y-.012,z],j*2.4,r(.036,.138),r(.054,.167),r(.011,.026),
        glaze(0x73843d,0xdd8a4d,r()),r(.51,.913),.27);
    }
  }
  catchment(bank,leaves,curtain,rows,r);
  const overhang=bank.p.length;
  springBrow(bank,leaves);
  // Scour a recess under the receiving pool. Leave its rim and the
  // two runnels fixed. The sheltered wall behind the falling water
  // is damp and dark, with iron deposits on the projecting shelves.
  for(let j=0;j<bank.p.length;j+=3) {
    const x=bank.p[j],y=bank.p[j+1],z=bank.p[j+2];
    const strike=sin(7.27*y+.72*z+.31*sin(3.71*x));
    const split=cos(3.18*z+.643*x+.657*strike);
    const lip=smooth(.32,.88,strike)*(.68+.29*split);
    const wash=smooth(-.792,-1.451,y)*smooth(59.316,57.57,x);
    bank.p[j]+=wash*(.347+.142*strike+.063*split);
    bank.p[j+2]-=(z+129.4)*wash*(.172+.043*split);
    const spray=smooth(57.187,56.313,x)*smooth(.244,.037,Math.abs(y-shelf-.058));
    const facing=j>=overhang?1.334+.642*lip+.289*split:1;
    const light=(.392+.126*split+.321*lip+.148*smooth(1.705,2.245,y))*facing+
      .421*spray*(.66+.34*split);
    bank.c[j]*=light*(1-.47*wash);
    bank.c[j+1]*=light*(.811+.114*lip);
    bank.c[j+2]*=light*(.921+.139*wash);
  }
  strata(studio,bank,'Runnels in the lip of Stillwater',69,true);
  studio.mount(leaves,'leaf','Liverwort on the wet rock',52,false);
  drape(curtain,rows,r,58.791,3.453,-128.261,2.183,.111,-1.73,.555,.597);
}

export function cataracts(studio,camera,falls,foam,wakes) {
  return function fall(x,y,z,bottom,width,yaw,reach=1.45,strength=1) {
    const curtain=new Carving(),rows=[],r=random((x*83629-z*90147)|0);
    const lake=x>57&&x<58&&z>-130&&z<-128;
    if(lake&&width>.2)ledge(studio,curtain,rows,r);
    if(y===.48&&bottom<-8&&width>5) {
      // Clear the projecting rock band 2 m downstream before descent.
      reach=4.181;
      width=6.179;
      spillway(studio,r,x,y,z);
    }
    const end=lake?shelf:bottom;
    drape(curtain,rows,r,x,y,z,end,width,yaw,reach,strength);
    const sheet=studio.mount(curtain,falls,'Grey-green cataract',138,false);
    animateCurtain(studio,camera,sheet,rows,x,z);
    if(lake&&width<.2)return;
    const px=x+sin(yaw)*reach,pz=z+cos(yaw)*reach;
    spray(studio,camera,foam,r,px,end,pz,lake?.837:width,yaw,lake?1.43*strength:strength);
    if(lake)spray(studio,camera,foam,r,55.834,bottom,-129.481,.73,yaw,.89*strength);
    else wakes(px,bottom,pz,width*.813,75,yaw);
  };
}
