import * as THREE from 'three';
import {Carving} from './carve.js';
import {bridgeY} from './stream.js';
import {smooth} from './land.js';

const {sin,cos}=Math;
const cream=0xfbd988,ochre=0xb76132,plum=0x58382a;

function wings(g,s){
  // Sew both wings along the trailing fold. The eyespot shares the
  // surrounding membrane, so its ring stays in place at grazing angles.
  const point=(x,y,z,q=1)=>[s*x,y,z,q];
  const tri=(a,b,c,dye)=>s>0?g.triangle(a,c,b,dye):g.triangle(a,b,c,dye);
  const panel=(a,b,c,d,dye)=>s>0?g.quad(a,d,c,b,dye):g.quad(a,b,c,d,dye);
  const edge=[point(.003,0,-.014,.56),point(.029,.006,-.044,1.347),
    point(.066,.009,-.058,1.461),point(.093,.004,-.053,1.192),
    point(.087,.003,-.021),point(.071,0,-.004,.91),point(.054,.003,.004),
    point(.031,.002,.01,.916),point(.004,-.001,.005,.633)];
  const eye=point(.053,.012,-.022,1.461);
  const ring=(r,y)=>edge.map(([x,,z])=>{
    const u=x-eye[0],v=z-eye[2],k=r/Math.hypot(u,v*1.16);
    return [eye[0]+u*k,y,eye[2]+v*k,1.054];
  });
  const iris=ring(.013,.01),pupil=ring(.006,.011);
  const stripe=edge.map((p,i)=>p.map((v,j)=>v*.783+iris[i][j]*.217));
  for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length;
    tri(eye,pupil[i],pupil[j],i<5?cream:0xc78134);
    panel(pupil[i],iris[i],iris[j],pupil[j],plum);
    panel(iris[i],stripe[i],stripe[j],iris[j],cream);
    panel(stripe[i],edge[i],edge[j],stripe[j],i<3?ochre:i===3?0xe99256:cream);
  }
  const back=[edge[8],edge[7],edge[6],point(.063,0,.016),
    point(.055,-.003,.031),point(.046,-.006,.043),point(.032,-.007,.049),
    point(.015,-.003,.044),point(.004,-.002,.019)];
  const fold=point(.03,.002,.022,1.384);
  const tip=point(.061,-.016,.083,1.281),vein=point(.041,-.003,.046);
  for(let i=0;i<back.length;i++){
    if(i===5){
      tri(fold,back[i],vein,0xf5b45e);
      tri(fold,vein,back[i+1],0xe7b461);
    }else tri(fold,back[i],back[(i+1)%back.length],i===4?ochre:0xe7b461);
  }
  tri(back[5],tip,vein,0xf5b45e);
  tri(vein,tip,back[6],ochre);
}

export function moths(c){
  const g=new Carving(),flights=[];
  for(const s of [-1,1])for(const end of [-1,1]){
    const x=-50+end*7.917,z=-120+s*1.754,y=bridgeY(x)+1.748;
    const b=new Carving();
    const start=g.count;
    wings(b,-1);
    const mid=start+b.count;
    wings(b,1);
    const body=start+b.count;
    b.tube([[0,.002,-.029,.003],[0,.003,-.017,.009],[0,0,.008,.008],
      [0,-.004,.038,.001]],0xb36831,5);
    for(const v of [-1,1]){
      b.rod([v*.003,.003,-.02],[v*.017,.017,-.043],.0016,plum,3,.0006);
    }
    g.append(b,x,y,z);
    flights.push({x,y,z,s,start,mid,body,last:g.count});
  }
  const mesh=c.studio.mount(g,'lantern','Moths at the four lamps',23,false);
  const {position,normal}=mesh.geometry.attributes;
  const rest=position.array.slice(),flat=normal.array.slice();
  mesh.geometry.boundingSphere.radius+=1.8;
  mesh.userData.noShadow=true;
  position.setUsage(THREE.DynamicDrawUsage);
  normal.setUsage(THREE.DynamicDrawUsage);
  const direction=new THREE.Euler(0,0,0,'YXZ'),basis=new THREE.Matrix4();
  // Bank along the tangent. Each wing moves about its own hinge, so
  // the body keeps a steady course even on a fast folding stroke.
  c.flows.push((dt,t,age,lit)=>{
    if(!mesh.visible)return;
    const bright=lit?1:smooth(3.84,5.26,age);
    for(let i=0;i<flights.length;i++){
      const {x,y,z,s,start,mid,body,last}=flights[i];
      const a=t*(1.73+.092*i)+i*2.53;
      const b=a*1.27+.35*sin(.2*a);
      const beat=.312+.801*sin(t*(29.2+i*2.61)+1.397*sin(a*.932));
      const tx=x+.441*cos(a)+.094*cos(2.36*a);
      const ty=y+.251+.274*sin(b+.061)+.159*cos(.623*a)+.019*sin(beat*2);
      const tz=z+s*(.827-.211*bright+.139*sin(a)+.039*cos(b));
      const size=[1.037,.748,.879,.933][i];
      for(let group=0;group<3;group++){
        const roll=group===0?-beat:group===1?beat:0;
        direction.set(.38*cos(b),Math.atan2(.441*sin(a)+.222*sin(2.36*a),-s*.139*cos(a)),roll+.207*cos(a));
        const r=basis.makeRotationFromEuler(direction).elements;
        const left=group===0?start:group===1?mid:body;
        const right=group===0?mid:group===1?body:last;
        for(let j=left;j<right;j++){
          const k=3*j,u=(rest[k]-x)*size,v=(rest[k+1]-y)*size,w=(rest[k+2]-z)*size;
          position.setXYZ(j,tx+r[0]*u+r[4]*v+r[8]*w,
            ty+r[1]*u+r[5]*v+r[9]*w,tz+r[2]*u+r[6]*v+r[10]*w);
          const p=flat[k],q=flat[k+1],h=flat[k+2];
          normal.setXYZ(j,r[0]*p+r[4]*q+r[8]*h,r[1]*p+r[5]*q+r[9]*h,r[2]*p+r[6]*q+r[10]*h);
        }
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  });
}
