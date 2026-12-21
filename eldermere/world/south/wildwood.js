import * as THREE from 'three'
import {firs,evergreen} from './wildwood-fir.js'
import {hardwoods,broadleaf} from './wildwood-oak.js'
import {survey} from './wildwood-stands.js'
import {edge,xmin} from './ground.js'

// Pack the same trees into one draw per species and viewing distance.
// Indices stay in planting order. When walking, most matrices are
// already in the right slot and need no further upload to the renderer.
function tier(studio,kind,material,trees,level){
  const shape=kind.drop?evergreen(kind,level):broadleaf(kind,level)
  const mesh=new THREE.InstancedMesh(shape.geometry(),material,trees.length)
  const numbers=new Int32Array(trees.length)
  for(let i=0;i<trees.length;i++){
    mesh.setMatrixAt(i,trees[i].matrix)
    mesh.setColorAt(i,trees[i].color)
    numbers[i]=i
  }
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
  mesh.computeBoundingBox()
  mesh.computeBoundingSphere()
  const distance=['skyline','grove','bark'][level]
  studio.add(mesh,'Southern wood · '+kind.name+' · '+distance,Infinity,level===2)
  return {mesh,numbers,dirty:false}
}

function grove(studio,kind,trees) {
  const material=kind.copper?
    studio.material('wildwood-copper',{kind:'leaf',side:THREE.DoubleSide,
      emissive:0x922e06,emissiveIntensity:.047}):
    !kind.drop&&!kind.mid?studio.material('wildwood-bark',{
      kind:'wood',side:THREE.DoubleSide,hatch:1.06}):studio.material('leaf')
  for(const p of trees){
    const {x,y,z,yaw,sx,sy,sz,h,light,warm}=p
    const s=Math.sin(yaw),c=Math.cos(yaw)
    p.matrix=new THREE.Matrix4().set(c*sx,0,s*sz,x,0,sy,0,y,-s*sx,0,c*sz,z,0,0,0,1)
    p.color=new THREE.Color().setRGB(light*(1+warm),light,light*(1-warm))
    const reach=Math.max(sx,sz)*kind.w*(kind.mid?1.52:1.24)
    p.bounds=new THREE.Sphere(new THREE.Vector3(x,y+h*.52,z),Math.hypot(h*.58,reach)+2.4)
    p.size=.46+.54*sy
    p.limit=(396+Math.max(y,0)+Math.max(0,h-8)*3)**2
    p.flex=kind.drop?.00495:kind.copper?.00316:kind.mid?.00179:.00333
    p.wave=x*.082-z*.111
    p.gust=x*.142+z*.162
    p.level=-1
  }
  const levels=[0,1,2].map(level=>tier(studio,kind,material,trees,level))
  const local=new THREE.Box3(),world=new THREE.Box3()
  for(const b of levels)local.union(b.mesh.geometry.boundingBox)
  for(const p of trees){
    world.copy(local).applyMatrix4(p.matrix)
    p.width=Math.max(p.x-world.min.x,world.max.x-p.x,p.z-world.min.z,world.max.z-p.z)+.42
    p.top=world.max.y+.42
  }
  return {trees,levels}
}

// Looking south from the old valley, the banks of the pass hide most
// of the forest. Test whole crowns against rows of the rendered terrain.
// At integer Z the surface between each pair of samples is linear.
function behindGate(p,eye,rows){
  const dx=p.x-eye.x,dz=p.z-eye.z,dy=p.top-eye.y,r=p.width
  for(let j=0;j<rows.length;j++){
    const {z,bank}=rows[j]
    if(z<eye.z+2||z>p.z-r-1)continue
    const a=(z-eye.z)/(dz+r),b=(z-eye.z)/(dz-r)
    const lo=Math.floor(eye.x+Math.min(a*(dx-r),b*(dx-r)))-xmin-1
    const hi=Math.ceil(eye.x+Math.max(a*(dx+r),b*(dx+r)))-xmin+1
    if(lo<0||hi>=bank.length)continue
    const top=eye.y+Math.max(a*dy,b*dy)+1.16
    let i=lo
    while(i<=hi&&bank[i]>top)i++
    if(i>hi)return true
  }
  return false
}

function select(grove,camera,frustum,rows){
  const {trees,levels}=grove
  for(const b of levels)b.mesh.count=0
  for(let i=0;i<trees.length;i++){
    const p=trees[i],d2=p.bounds.center.distanceToSquared(camera.position)
    if(d2>p.limit||d2>21**2&&!frustum.intersectsSphere(p.bounds)||
       rows&&d2>43**2&&behindGate(p,camera.position,rows)){
      p.level=-1
      continue
    }
    const t=d2/(p.size*p.size)
    // Camera sway on a standing horse must not toggle the same
    // sprays of needles on every breath. Change back a few metres later.
    const near=p.level===2?31:28,mid=p.level>0?91:83
    p.level=t<near*near?2:t<mid*mid?1:0
    const b=levels[p.level]
    const k=b.mesh.count++
    if(b.numbers[k]===i)continue
    b.mesh.setMatrixAt(k,p.matrix)
    b.mesh.setColorAt(k,p.color)
    b.numbers[k]=i
    b.dirty=true
  }
}

// A long gust crosses the glades, followed by a smaller crosswind.
// Anchor the shear at the soil line of each actual bank. Both close
// levels sample the same wave and are at rest before the skyline swap.
function rustle(batch,trees,eye,time){
  const {mesh,numbers}=batch,a=mesh.instanceMatrix.array
  let moving=false
  for(let k=0;k<mesh.count;k++){
    const p=trees[numbers[k]],index=k*16
    const d2=p.bounds.center.distanceToSquared(eye)/(p.size*p.size)
    if(d2>=71**2&&!a[index+4]&&!a[index+6])continue
    const t=Math.min(1,Math.max(0,(71**2-d2)/(71**2-33**2)))
    const flex=p.flex*t*t*(3-2*t)
    const u=flex*Math.sin(p.wave+.871*time),v=flex*Math.sin(p.gust+1.627*time)
    const x=.74*u+.26*v,z=.32*u-.219*v
    a[index+4]=p.sy*x
    a[index+6]=p.sy*z
    a[index+12]=p.x-p.soil*x
    a[index+14]=p.z-p.soil*z
    moving=true
  }
  return moving
}

export function makePlace(state) {
  const {studio,camera}=state,kinds=[...firs,...hardwoods]
  const plots=survey(state,kinds),wood=[]
  plots.forEach((trees,i)=>{if(trees.length)wood.push(grove(studio,kinds[i],trees))})
  const grid=state.south.grid
  const pass=grid?.heights&&[33,41,52,66].map(z=>{
    const row=(z-edge)*grid.stride
    return {z,bank:grid.heights.subarray(row,row+grid.stride)}
  })
  const last=new THREE.Vector3(Infinity,0,0),rotation=new THREE.Quaternion()
  const clip=new THREE.Matrix4(),frustum=new THREE.Frustum()
  let width=0,height=0
  studio.flows.push((dt,time=0)=>{
    const projection=camera.projectionMatrix.elements
    if(last.distanceToSquared(camera.position)>.34**2||
       Math.abs(rotation.dot(camera.quaternion))<.999989||
       width!==projection[0]||height!==projection[5]){
      width=projection[0]
      height=projection[5]
      last.copy(camera.position)
      rotation.copy(camera.quaternion)
      clip.compose(last,rotation,camera.scale).invert().premultiply(camera.projectionMatrix)
      frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
      for(const stand of wood)select(stand,camera,frustum,last.z<64?pass:null)
    }
    for(const {trees,levels} of wood)for(let i=0;i<levels.length;i++){
      const b=levels[i],mesh=b.mesh
      mesh.visible=mesh.count>0
      const moving=i>0&&rustle(b,trees,camera.position,time)
      if(moving||b.dirty)mesh.instanceMatrix.needsUpdate=true
      if(b.dirty)mesh.instanceColor.needsUpdate=true
      b.dirty=false
    }
  })
  return {wood,reset(){
    last.x=Infinity
    for(const stand of wood)for(const tree of stand.trees)tree.level=-1
  }}
}
