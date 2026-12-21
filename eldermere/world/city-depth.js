import * as THREE from 'three';

// Both curtains seal this cross-section apart from the opening between
// x=-2.851 and x=2.851. Leave extra clearance for the worn corners.
const plane=202.32, gap=3.28, side=52.51, sill=2.17, lip=16.24, rise=.064;
const steps=[0,.029,.041,.058,.084,.119,.169,.241,.344,.486,.698,1,1.465,2.1,3,4.5,7,11,17,26];

// We can skip a triangle behind the gate if all three of its points
// project into solid stone on one side of the arch. For points on either
// side, (|x|-gap)/distance is the largest incoming slope we can hide.
// Sorting indices once lets a single draw omit all obscured triangles.
function order(geometry,back) {
  const p=geometry.attributes.position.array,index=geometry.index.array;
  const angle=new Float32Array(p.length/3);
  for(let j=0,i=0;i<p.length;i+=3,j++){
    const x=p[i],y=p[i+1],z=p[i+2],d=back?-z-plane:z+plane;
    if(d<2.891||y<sill+d*rise||y>lip||Math.abs(x)>side||Math.abs(x)<gap)continue;
    angle[j]=(x-Math.sign(x)*gap)/d;
  }
  const bins=new Uint8Array(index.length/3),ends=new Uint32Array(steps.length);
  for(let i=0,j=0;i<index.length;i+=3,j++){
    const a=angle[index[i]],b=angle[index[i+1]],c=angle[index[i+2]];
    const slope=a>0?Math.min(a,b,c):-Math.max(a,b,c);
    let k=0;
    if(slope>=steps[1]){
      let right=steps.length;
      while(k+1<right){
        const mid=(k+right)>>>1;
        if(slope<steps[mid])right=mid;
        else k=mid;
      }
      bins[j]=k;
    }
    ends[k]+=3;
  }
  if(index.length-ends[0]<300)return null;
  // Preserve submission order within a band, including coplanar relief.
  let total=0;
  for(let k=0;k<steps.length;k++){
    const count=ends[k];ends[k]=total;total+=count;
  }
  const src=index.slice();
  for(let i=0,j=0;i<src.length;i+=3,j++){
    const k=bins[j],a=ends[k];
    index[a]=src[i];index[a+1]=src[i+1];index[a+2]=src[i+2];
    ends[k]=a+3;
  }
  geometry.index.needsUpdate=true;
  return ends;
}

// Each joined mesh is drawn as a single indexed run. A market stall,
// a roof or an entire house is usually consecutive in this order, so
// crop the ends to groups inside the lens. Never rearrange overlapping
// relief, duplicate index buffers, or subdivide the draw call.
const groupSize=192*3;
function spatialRuns(geometry) {
  const faces=geometry.index.array,xyz=geometry.attributes.position.array;
  if(faces.length<4*groupSize)return null;
  const bounds=new Float32Array(Math.ceil(faces.length/groupSize)*6);
  for(let first=0,n=0;first<faces.length;first+=groupSize){
    const last=Math.min(faces.length,first+groupSize);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=first;i<last;i++){
      const j=3*faces[i],x=xyz[j],y=xyz[j+1],z=xyz[j+2];
      if(x<x0)x0=x;
      if(x>x1)x1=x;
      if(y<y0)y0=y;
      if(y>y1)y1=y;
      if(z<z0)z0=z;
      if(z>z1)z1=z;
    }
    // The guard band is wider than moving foliage and engraved edges.
    bounds[n++]=x0-.73; bounds[n++]=y0-.73; bounds[n++]=z0-.73;
    bounds[n++]=x1+.73; bounds[n++]=y1+.73; bounds[n++]=z1+.73;
  }
  return bounds;
}

function outside(planes,b,i) {
  for(let k=0;k<6;k++) {
    const plane=planes[k],{x,y,z}=plane.normal;
    if(x*b[x<0?i:i+3]+y*b[y<0?i+1:i+4]+z*b[z<0?i+2:i+5]+plane.constant<0)return true;
  }
  return false;
}

function cropRuns(planes,b,g) {
  const range=g.drawRange;
  if(!range.count)return;
  const count=Math.min(g.index.count,range.count);
  let start=0,last=Math.floor((count-1)/groupSize);
  while(start<=last&&outside(planes,b,start*6))start++;
  if(start>last){range.count=0;return;}
  while(last>start&&outside(planes,b,last*6))last--;
  range.start=start*groupSize;
  range.count=Math.min(count,(last+1)*groupSize)-range.start;
}

export function townDepth({studio,camera}) {
  // The wall can be outside its display range at the far end of the
  // forest. Check its visibility on every draw before using the cut.
  const curtain=studio.group.getObjectByName('Upper ward of the raven · wall');
  const culling=new THREE.Frustum(),vp=new THREE.Matrix4();
  const world=new THREE.Matrix4(),projection=new THREE.Matrix4(),identity=new THREE.Matrix4();
  let gate=-1,back=false;
  function refresh(eye){
    world.copy(eye.matrixWorldInverse); projection.copy(eye.projectionMatrix);
    culling.setFromProjectionMatrix(vp.multiplyMatrices(projection,world),eye.coordinateSystem,eye.reversedDepth);
    const e=eye.matrixWorld.elements;
    const x=Math.abs(e[12]),y=e[13],d=plane+e[14];
    back=d>0;gate=-1;
    if(y<sill-Math.abs(d)*rise||y>lip||x>side||Math.abs(d)<.18)return;
    const slope=(x+gap)/Math.abs(d);
    while(gate+1<steps.length&&steps[gate+1]<slope)gate++;
  }

  for (const mesh of studio.group.children) {
    const g=mesh.geometry;
    if(!mesh.isMesh||!g?.index||mesh.matrixAutoUpdate||!mesh.matrix.equals(identity))continue;
    if(g.groups.length||g.drawRange.start||Number.isFinite(g.drawRange.count)||mesh.material.transparent)continue;
    if(mesh.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||
      mesh.onAfterRender!==THREE.Object3D.prototype.onAfterRender)continue;
    const b=mesh.isInstancedMesh?mesh.boundingBox:g.boundingBox;
    if(!b||b.max.z> -145||b.min.z< -278||b.min.x< -64||b.max.x>64)continue;
    if(g.index.count*(mesh.isInstancedMesh?mesh.count:1)<900)continue;
    let counts=null;
    const inner=b.max.z< -plane;
    if(!mesh.isInstancedMesh&&g.index.count>1259&&b.min.y<lip&&b.max.y>sill&&
      mesh.material.name!=='Valley · cloth'&&mesh.material.name!=='Valley · grass')
      counts=order(g,inner);
    // The far ground can be reshaped on takeoff. The original spatial
    // bounds must never be applied after any live vertex edit.
    const position=g.attributes.position,revision=position.version;
    const runs=!mesh.isInstancedMesh&&spatialRuns(g);
    const box=b.clone().expandByScalar(.45);
    // The renderer also passes the scene to other cameras for water and
    // shadow maps. Change the draw range only during the main lens draw.
    mesh.onBeforeRender=(_,scene,eye)=>{
      if(eye!==camera||!mesh.matrixWorld.equals(identity)||
        g.attributes.position!==position||position.version!==revision)return;
      if(!eye.matrixWorldInverse.equals(world)||!eye.projectionMatrix.equals(projection))refresh(eye);
      if(!culling.intersectsBox(box))g.drawRange.count=0;
      else if(counts&&inner===back&&gate>=0&&curtain?.visible)g.drawRange.count=counts[gate];
      if(runs)cropRuns(culling.planes,runs,g);
    };
    mesh.onAfterRender=()=>{g.drawRange.start=0;g.drawRange.count=Infinity;};
  }
}
