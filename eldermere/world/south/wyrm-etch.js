import * as THREE from 'three'
import { Etch, TAU, vec, clamp, range, spline, mix, dice } from '../../people/etch.js'
import { Carving, glaze } from '../carve.js'

export { THREE, Etch, TAU, vec, clamp, range, spline, mix, dice, Carving, glaze }
export const origin=vec(-160,18,414)
export const crimson=0xba2732, madder=0x8b1927, fire=0xf45a36, plum=0x591224
export const claret=0x461622, forge=0x311b23, coal=0x21141a, dust=0x825448
export const oldGold=0xcb8542, straw=0xffcd7b, ivory=0xefd9a2, heat=0xff8724

// Each plate has its own UV chart. Cut into the lit ink, before the
// valley's fog and final paper. Both pinions share one such program.
export function engrave(material,name,cuts) {
  if(!material.userData.copperplate||material.userData.cinderCuts)return material
  const etch=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.onBeforeCompile=program=>{
    etch(program)
    program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',
      '{\n'+cuts+'\n}\n#include <opaque_fragment>')
  }
  material.customProgramCacheKey=()=>key+'-cinder-'+name
  material.userData.cinderCuts=true
  return material
}

// Culling tiles are measured in world space. Keep the geometry in the local
// frame of the sculpture so its engraving stays attached when the pose turns.
export function sculpture({studio,nav,land,camera}) {
  const brush=(key,kind,hatch,scale,options={})=>studio.material('wyrm-'+key,
    {kind,side:THREE.DoubleSide,hatch,scale,...options})
  const hide=brush('lacquer','stone',.836,1.243)
  const membrane=brush('silk','cloth',.813,1.147)
  const limestone=brush('chalk','stone',.937,1.142)
  const brass=studio.material('gold')
  const ember=studio.material('wyrm-embers',new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,toneMapped:false
  }))
  function mount(b,mat,name,range=128,shadow=true,center=origin,Constructor=THREE.Mesh) {
    // A fan or a curved web can converge to a single point. Omit
    // collapsed faces at those poles while retaining each UV chart.
    if(b instanceof Etch) {
      const p=b.p,idx=b.i
      const same=(a,c)=>Math.abs(p[a]-p[c])+Math.abs(p[a+1]-p[c+1])+Math.abs(p[a+2]-p[c+2])<1e-8
      let stop=0
      for(let k=0;k<idx.length;k+=3){
        const a=3*idx[k],c=3*idx[k+1],d=3*idx[k+2]
        if(same(a,c)||same(a,d)||same(c,d))continue
        idx[stop++]=idx[k];idx[stop++]=idx[k+1];idx[stop++]=idx[k+2]
      }
      idx.length=stop
    }
    const g=b.geometry()
    if(!g.boundingBox)g.computeBoundingBox()
    const box=g.boundingBox
    g.boundingBox=box.clone().translate(center)
    const mesh=new Constructor(g,mat)
    mesh.position.copy(center)
    studio.add(mesh,'Cinder Spire · '+name,range,shadow)
    g.boundingBox=box
    return mesh
  }
  const stone=(x,z,r,h,y=-.3,pass=false)=>nav.trunk(origin.x+x,origin.z+z,r,h,y+origin.y,pass)
  const floor=(x,z)=>land.heightAt(origin.x+x,origin.z+z)-origin.y
  const light=camera?.parent?.userData?.southernLamps?.wyrm
  return {mount,stone,floor,camera,hide,membrane,limestone,brass,ember,brush,studio,light}
}

// A continuous sheath of keratin with swept annuli. Growth slows near
// the tip, where the worn flutes converge to a smooth ivory point.
export function horn(b,path,radius,sides,rows,squash,exposed=false) {
  const first=b.p.length
  b.line(forge,path,radius,sides,rows,false,squash)
  const root=new THREE.Color(0x351f28),bone=new THREE.Color(0xb87847)
  const tip=new THREE.Color(ivory),colour=new THREE.Color()
  for(let j=0;j<=rows;j++){
    const t=j/rows,centre=spline(path,t),worn=range(t,.917,.523)
    for(let i=0;i<sides;i++){
      const a=TAU*i/sides,k=first+3*(j*sides+i)
      const ring=Math.cos(2.071*j+.722*Math.sin(a+.432)+.281*Math.cos(3*a+4*t))
      const ridge=Math.cos(a*5+t*2.371)
      const growth=1+worn*(.079*ring+.027*ridge)
      for(let q=0;q<3;q++)b.p[k+q]=centre[q]+(b.p[k+q]-centre[q])*growth
      colour.copy(root).lerp(bone,clamp(.103+.436*t+(.33+.381*ring)*worn))
        .lerp(tip,exposed?range(t,.279,.918)**1.21:range(t,.47,.994)**1.731)
      const edge=exposed?1+.892*range(t,.221,.682):1
      const value=edge*(.812+.236*Math.cos(a-.476)+.079*ridge)*(1+.346*ring*worn)
      b.c[k]=colour.r*value;b.c[k+1]=colour.g*value;b.c[k+2]=colour.b*value
    }
  }
}

// A hook has a flattened belly, broken growth rings and a short pale tip.
// The spine of each individual horn is supplied by its point of attachment.
export function spur(b,path,radius,base=forge,tip=ivory,sides=8,rows=12,squash=.77,grooves=.07) {
  const start=b.p.length/3
  b.line(base,path,radius,sides,rows,false,squash)
  const c=new THREE.Color(base),d=new THREE.Color(tip),rgb=new THREE.Color()
  for(let j=0;j<=rows;j++) {
    const t=j/rows,a=grooves*Math.sin(2.28*j+.17)*range(t,.91,.36)
    rgb.copy(c).lerp(d,range(t,.205,1)**1.7)
    for(let i=0;i<sides;i++){
      const k=3*(start+j*sides+i)
      const light=(.843+.19*Math.cos(TAU*i/sides-.7)+.13*Math.sin(3*TAU*i/sides-.51*t))*(1+2.65*a)
      b.c[k]=rgb.r*light;b.c[k+1]=rgb.g*light;b.c[k+2]=rgb.b*light
    }
  }
}

// A rib of muscle with a broad flexor surface. The two normal directions
// travel together instead of twisting when the line passes through vertical.
export function flesh(b,keys,tint,sides=13,rows=22,detail=1,bend=1) {
  const spine=Array.from({length:rows+1},(_,i)=>spline(keys,i/rows))
  const work=vec(),right=vec(0,0,-1),last=vec(),q=new THREE.Quaternion()
  const basis=spine.map((p,i)=>{
    const a=spine[Math.max(0,i-1)],c=spine[Math.min(rows,i+1)]
    work.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
    if(bend>1){
      // At a heavy flexed joint a broader secant carries some of the
      // twist, keeping neighbouring rings apart on the compressed side.
      const l=spine[Math.max(0,i-bend)],r=spine[Math.min(rows,i+bend)]
      work.x+=.5*(r[0]-l[0]);work.y+=.5*(r[1]-l[1]);work.z+=.5*(r[2]-l[2])
    }
    work.normalize()
    if(!i) {
      if(Math.abs(work.z)>.93)right.set(1,0,0)
      right.addScaledVector(work,-work.dot(right)).normalize()
    }else right.applyQuaternion(q.setFromUnitVectors(last,work))
    last.copy(work)
    return [right.clone(),vec().crossVectors(work,right)]
  })
  b.surface(tint,sides,rows,(u,t,i,j)=>{
    const [x,y,z,r,width=1,gain=1]=spine[j],a=u*TAU
    const [front,side]=basis[j]
    const bulge=.068*Math.sin(3*a+4*t)+.039*Math.cos(5*a-1.79*t)+.026*Math.sin(7*a+3.11*t)
    const w=r*(1+bulge*detail),c=w*Math.cos(a),s=w*width*Math.sin(a)
    return [x+c*front.x+s*side.x,y+c*front.y+s*side.y,z+c*front.z+s*side.z,
      gain*(.87+.171*Math.cos(a)+.063*Math.sin(a*4.71)+bulge*detail*.92)]
  })
}
