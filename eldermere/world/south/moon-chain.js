import * as THREE from 'three'
import {Carving} from '../carve.js'
import {TAU,random,smooth} from '../land.js'
import {jewel} from './moon-metal.js'

const vec=(...v)=>new THREE.Vector3(...v)
const {sin,cos,PI}=Math
const gold=0xc59655,bronze=0x996b36,iron=0x413029
const grey=0x716350,green=0x51594d,lichen=0x879269
const vertical=vec(0,1,0)

// The last rib meets the first at the same angle, including the far
// side of the stock. A tube with two cut ends leaves a sliver of sky.
function forging(out,ring,axis,wide,color){
  const first=out.count,sides=8
  for(let j=0;j<ring.length;j++){
    const [centre,n,lum]=ring[j]
    for(let i=0;i<sides;i++){
      const a=TAU*i/sides
      const p=centre.clone().addScaledVector(n,wide*cos(a)).addScaledVector(axis,wide*sin(a))
      out.vertex(p.x,p.y,p.z,color,lum*(.828+.228*cos(a+.43)))
      const x=first+j*sides,y=first+(j+1)%ring.length*sides,k=(i+1)%sides
      out.f.push(x+i,y+i,x+k,x+k,y+i,y+k)
    }
  }
}
function clasp(gilt,centre,direction,axis,r,wide,color){
  const ring=[]
  const normal=direction.clone().cross(axis).normalize()
  const up=normal.clone().cross(direction)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    const n=direction.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
    ring.push([centre.clone().addScaledVector(n,r),n,i%3?1:.81])
  }
  forging(gilt,ring,normal,wide,color)
}
function staple(stone,gilt,place,direction,axis,main,rand){
  const {x,z,y}=place
  const stake=y-.626,h=stake-42
  const sections=[
    [-.14,1.24,.471],[.021,1.23,.66],[.086,1.19,.794],[.13,1.14,.91],[.178,1.14,.94],
    [.223,.947,.743],[.261,.829,.631],[.313,.768,.88],[.681,.591,.827],[.748,.644,.841],
    [.793,.741,1.03],[.874,.801,.838],[.901,.629,.664],[.999,.53,.94],[1.015,.408,.841],[1.011,.001,.875],
  ].map(([d,r,a])=>[42+d*h,r*(main?1:.81),a])
  stone.turn(x,z,sections,green,10,PI*.13,(p,a,j,i)=>{
    p[3]*=.931+.132*cos(5*a)
    p[1]+=.064*sin(2*a)*cos(a-.21)
    return p
  })
  for(let i=0;i<5;i++){
    const a=TAU*(i+.554)/5
    const r=main?.684:.554
    const p=vec(x+r*sin(a),42+.51*h,z+r*cos(a))
    const n=vec(sin(a),.089,cos(a)).normalize()
    jewel(gilt,p,n,vertical,.126,.23,i===2?0x348474:bronze)
  }
  // Set the iron on the back of the eye, leaving the opening clear
  // where the last moving link passes through.
  const top=place.clone().addScaledVector(direction,.424)
  const stem=vec(x,y-.882,z).addScaledVector(direction,.419)
  gilt.rod(stem.toArray(),top.toArray(),.122,bronze,9,.108)
  clasp(gilt,place,direction,axis,.396,.091,gold)
  for(let i=0;i<7;i++){
    const a=TAU*(i+rand(-.19,.23))/7,r=rand(1.01,1.316)
    const b=x+sin(a)*r,c=z+cos(a)*r
    stone.turn(b,c,[[41.946,.37,.34],[42.16,.338,.62],
      [rand(42.221,42.561),.067,.89,.161*sin(a),.127*cos(a)]],
      i%2?grey:lichen,6,rand(0,.67))
  }
}
// A heavy oval with round ends, forged from the same stock as the eyes
// on the wrists. Individual instances alternate through the two planes.
function stock(){
  const mesh=new Carving(),ring=[]
  for(const sign of [1,-1])for(let i=0;i<=8;i++){
    const a=PI*i/8
    const n=vec(sign*cos(a),sign*sin(a),0)
    const p=vec(0,sign*.193,0).addScaledVector(n,.272)
    ring.push([p,n,i===4?1.23:.914])
  }
  forging(mesh,ring,vec(0,0,1),.078,0xc79560)
  return mesh.geometry()
}
function span(a,b,sag,side){
  const along=vec().subVectors(b,a).normalize()
  const lateral=along.clone().cross(vertical).normalize()
  const course=u=>a.clone().lerp(b,u).addScaledVector(vertical,-4*u*(1-u)*sag)
  const nodes=[0],lengths=[0]
  let previous=a,length=0
  for(let i=1;i<=48;i++){
    const p=course(i/48)
    length+=p.distanceTo(previous)
    nodes.push(i/48)
    lengths.push(length)
    previous=p
  }
  const count=Math.round((length-.59)/.687)
  const parts=[]
  for(let i=0;i<=count;i++){
    const d=.296+(length-.592)*i/count
    let j=1
    while(lengths[j]<d)j++
    const u=nodes[j-1]+(d-lengths[j-1])/(lengths[j]-lengths[j-1])/48
    const origin=course(u),tangent=b.clone().sub(a)
    tangent.y-=sag*4*(1-2*u)
    tangent.normalize()
    const normal=lateral.clone().cross(tangent)
    const roll=PI*.5*i+sin(7*u)*.37+side*.302
    const x=lateral.clone().multiplyScalar(cos(roll)).addScaledVector(normal,sin(roll))
    const z=x.clone().cross(tangent)
    const frame=new THREE.Matrix4().makeBasis(x,tangent,z)
    parts.push({frame,origin,u,lateral})
  }
  return parts
}
export function anchorChains({nav,studio},stone,gilt){
  const rand=random(728713)
  const pieces=[]
  for(const side of [-1,1])for(const rear of [false,true]){
    const offset=side>0?0:1.238
    const start=rear?vec(side*11.674,45.767,560.688+offset):vec(side*12.93,45.301,557.953+offset)
    const end=rear?vec(side*17.3,44.224,573.659+offset):vec(side*20.42,44.497,547.721+offset)
    const links=span(start,end,rear?1.783:1.418,side)
    const first=links[0].frame
    const tangent=vec().setFromMatrixColumn(first,1)
    // The wrist slopes out from its centre. Raise the socket through
    // the chased surface and seat the first link clear of the cuff.
    const seat=rear?.569:side>0?.642:.463
    const eye=start.clone().addScaledVector(tangent,seat)
    const back=eye.clone().addScaledVector(tangent,-1.757)
    const shoulder=eye.clone().addScaledVector(tangent,-.434)
    gilt.rod(back.toArray(),shoulder.toArray(),.297,iron,10,.173)
    const ferrule=(offset,r,l)=>[...eye.clone().addScaledVector(tangent,offset).toArray(),r,l]
    gilt.tube([ferrule(-.859,.24,.517),ferrule(-.792,.372,.661),
      ferrule(-.708,.384,1.025),ferrule(-.652,.293,.729),ferrule(-.583,.191,.493)],gold,12)
    clasp(gilt,eye,tangent,vec().setFromMatrixColumn(first,2),.41,.114,bronze)
    // The rear spans have an extra half-turn. Set each anchor eye
    // across its own last link, at the slope of the weight it carries.
    const last=links.at(-1).frame
    staple(stone,gilt,end,vec().setFromMatrixColumn(last,1),vec().setFromMatrixColumn(last,2),!rear,rand)
    nav.trunk(end.x,end.z,1.211,2.961,41.86)
    pieces.push(...links)
    for(let i=0;i<links.length;i++){
      const p=links[i].origin
      nav.trunk(p.x,p.z,.426,.812,p.y-.422)
      // Keep the collision curve and wave phase intact. Take up the
      // small amount of slack evenly along the existing catenary.
      p.addScaledVector(vec().setFromMatrixColumn(links[i].frame,1),seat*(1-i/(links.length-1)))
    }
  }
  const paint=studio.material('moon · chain bronze',{kind:'gold',hatch:.888,side:THREE.DoubleSide})
  const mesh=new THREE.InstancedMesh(stock(),paint,pieces.length)
  const wash=new THREE.Color()
  for(let i=0;i<pieces.length;i++){
    const tone=rand(.511,.911)
    wash.setRGB(tone,.773*tone,.549*tone)
    mesh.setColorAt(i,wash)
  }
  const point=vec()
  function set(t){
    for(let i=0;i<pieces.length;i++){
      const {frame,origin,u,lateral}=pieces[i]
      point.copy(origin)
      if(t>0){
        // The shock runs from cuff to stake. Hold the two fixed eyes
        // while a single damped wave passes through the hanging links.
        const v=t-.44*u
        const wave=smooth(.0,.127,v)*(1-smooth(.16,1.28,v))*sin(u*PI)
        point.addScaledVector(lateral,.133*wave*sin(v*13.8))
        point.y+=.183*wave*cos(v*18.031)
      }
      mesh.setMatrixAt(i,frame.setPosition(point))
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  set(0)
  mesh.computeBoundingBox();mesh.computeBoundingSphere()
  mesh.boundingBox.expandByScalar(.225)
  mesh.boundingSphere.radius+=.225
  studio.add(mesh,'Last Stair · four chains and anchor irons',166,true)
  let moving=false
  return age=>{
    const tremble=age>.377&&age<2.125
    if(tremble||moving)set(tremble?age-.377:0)
    moving=tremble
  }
}
