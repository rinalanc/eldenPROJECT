import * as THREE from 'three';
import {PI,TAU,mix,random,smooth} from './land.js';

const nx=18,ny=22,count=19;

// A loose route is written in the air. The two coordinates on the paper
// are across and along the footpath. As each sheet relaxes they converge
// on the same arc-length sample used to carry the pilgrim's feet.
function sheet(path,index,material,root,track) {
  const rand=random(607+719*index);
  const step=(path.last-path.first)/count;
  const d=path.first+step*(index+.5),p=path.sample(d);
  const g=new THREE.BufferGeometry(),ids=[];
  const N=(nx+1)*(ny+1),uv=new Float32Array(N*2),vertices=new Float32Array(N*3);
  const rest=new Float32Array(N*3),swing=new Float32Array(N*3),tint=new Float32Array(N*3);
  const rect=[0,3,1,2,3,2,0,1,3,1,0,2][index%12];
  const tilt=rand(-.123,.114),lateral=rand(-.089,.094);
  const span=rand(1.013,1.17),length=step+rand(.167,.293);
  const phase=rand(0,TAU),direction=rand()>.5?1:-1;
  let k=0;
  for(let j=0;j<=ny;j++) {
    const v=j/ny,reach=(v-.5)*length;
    const q=path.sample(d+reach);
    const flatUv=(.023+.954*v+(rect>1?0:1))*.5;
    for(let i=0;i<=nx;i++,k++) {
      const u=i/nx,side=u*2-1;
      const dogear=side**6,ruffle=side**4;
      const w=span*side+tilt*reach+lateral;
      const chip=rand(-.011,.009)*(dogear+(2*v-1)**10);
      // Raised corners and ragged edges keep the leaves distinct where
      // they overlap, while the central walking strip remains level.
      const cross=w+chip;
      const slip=-tilt*cross*.42+chip;
      rest[k*3]=q.x-q.dz*cross+q.dx*slip;
      rest[k*3+2]=q.z+q.dx*cross+q.dz*slip;
      // Keep the loose curl along the free sides, but tuck each trailing
      // corner below the overlapping leaf. The middle stays underfoot.
      const tuck=1-smooth(.047,.376,Math.min(v,1-v));
      const curl=.043+.105*Math.cos(v*4.06+phase+side*.8);
      rest[k*3+1]=q.y+.009-.019*(v-.5)+chip*(.78-.596*tuck)
        +ruffle*mix(curl,.056-.109*v,tuck)+.034*dogear*(1-.736*tuck);
      swing[k*3]=(u-.5)*2.004;
      swing[k*3+1]=side*side*.29+.104*Math.sin(4*v+phase);
      swing[k*3+2]=(v-.5)*2.164;
      uv[k*2]=(.016+.968*u+(rect%2))*.5;uv[k*2+1]=flatUv;
      const tone=.97-.05*v-.16*dogear+.031*Math.sin(u*7+v*5+phase);
      tint[k*3]=tone;tint[k*3+1]=tone*.942;tint[k*3+2]=tone*.699;
      if(i<nx&&j<ny){const t=k+nx+1;ids.push(k,k+1,t,t,k+1,t+1);}
    }
  }
  const pos=new THREE.BufferAttribute(vertices,3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',pos);
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.BufferAttribute(tint,3));
  g.setIndex(ids);
  const mesh=track(new THREE.Mesh(g,material));
  mesh.name='Leaf '+(index+1)+' · The Way of Paper';
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.visible=false;
  root.add(mesh);
  const bearing=Math.atan2(p.dz,p.dx),start=.89+Math.sqrt(index)*.47;
  const source=rand(4.75,8.8),fall=rand(6.2,12.08),rise=rand(.32,.66);
  const center=new THREE.Vector3();
  let fixed=false;
  function pose(time,progress,unbound) {
    if(!unbound||time<start&&progress<d-5.6){
      mesh.visible=false;fixed=false;return;
    }
    mesh.visible=true;
    if(fixed)return;
    const nearness=smooth(d-5.51,d-1.49,progress);
    const arrival=Math.max(nearness,smooth(start,start+1.19,time));
    const seat=index===0?arrival:nearness;
    const wave=time*(1.65+.31*Math.sin(phase))+phase;
    const remaining=1-arrival,drift=1-seat;
    const angle=bearing+remaining*direction*4.691+drift*.241*Math.sin(.57*wave);
    const c=Math.cos(angle),s=Math.sin(angle);
    const cx=p.x+remaining*(2.26+source*Math.cos(phase+arrival*2.22))+.037*drift*Math.sin(wave);
    const cz=p.z+remaining*direction*(source+1.462*Math.sin(phase+arrival*2.44));
    const cy=p.y-fall*remaining+Math.sin(PI*arrival)*1.158+rise*Math.sin(wave)*drift;
    const pitch=remaining*(.6*Math.sin(phase+arrival*4.64)+1.08)+.36*Math.cos(wave);
    const cp=Math.cos(pitch),sp=Math.sin(pitch);
    const roll=direction*(remaining*2.04+Math.sin(wave*1.17)*.314);
    const ca=Math.cos(roll),sa=Math.sin(roll);
    center.set(mix(cx,p.x,seat),mix(cy,p.y,seat),mix(cz,p.z,seat));
    for(let n=0;n<N;n++){
      const h=n*3,u=swing[h],v=swing[h+2];
      const bend=swing[h+1]+.127*Math.sin(v*2.62+u-.813*wave);
      const w=ca*u-sa*bend,y=sa*u+ca*bend;
      const a=cp*v-sp*y,b=sp*v+cp*y;
      const x=cx+a*c-w*s,z=cz+a*s+w*c;
      vertices[h]=mix(x,rest[h],seat);
      vertices[h+1]=mix(cy+b,rest[h+1],seat);
      vertices[h+2]=mix(z,rest[h+2],seat);
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
    if(!g.boundingSphere)g.boundingSphere=new THREE.Sphere();
    g.boundingSphere.center.copy(center);g.boundingSphere.radius=2.46;
    fixed=seat>=1;
  }
  return {mesh,center,d,pose,get settled(){return fixed;}};
}

export function writeBridge({root,ink,path,atlas,track,schedule}) {
  const style=ink({kind:'libraryPaper',map:atlas?.bridge,side:THREE.DoubleSide,vertexColors:true,hatch:.753});
  const leaves=[];
  for(let i=0;i<count;i++)schedule(()=>leaves.push(sheet(path,i,style,root,track)));
  let reach=path.bell;
  function update(state,open) {
    const complete=state.arrival>=0||state.turnage>=0;
    if(!open)reach=path.bell;
    else reach=Math.max(reach,state.progress??0,complete?path.length:0);
    const time=complete?30:state.intro;
    for(const leaf of leaves)leaf.pose(time,reach,open);
  }
  return {leaves,update};
}
