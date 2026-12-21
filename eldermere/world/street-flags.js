import {TAU,random,mix,glaze,batch,bake,block} from './street-bench.js'
import {noise} from './land.js'
import {tussock,twist,frond} from './street-roots.js'
import {relics} from './street-relics.js'
const {cos,sin,hypot,round}=Math
const soot=0x43372e,sand=0xa48c6e,green=0x6a6f47,slate=0x6e6b5c

// Half-plane clipping gives the old, tightly interlocked stones their
// own individual outlines without layering two exposed faces.
function trim(poly,p,q){
  const dx=q.x-p.x,dz=q.z-p.z,x=p.x+dx*.5,z=p.z+dz*.5
  const measure=a=>(a.x-x)*dx+(a.z-z)*dz
  let a=poly.at(-1),u=measure(a)
  const out=[]
  for(const c of poly){
    const v=measure(c)
    if((u>0)!==(v>0)){
      const f=u/(u-v)
      out.push({x:mix(a.x,c.x,f),z:mix(a.z,c.z,f)})
    }
    if(v<=0)out.push(c)
    a=c;u=v
  }
  return out
}

function flag(b,poly,y,color,rnd,worn){
  const face=b.trim
  const n=poly.length
  const x=poly.reduce((s,q)=>s+q.x,0)/n,z=poly.reduce((s,q)=>s+q.z,0)/n
  const edge=[],rim=[]
  const at=(v,h,l,u)=>[mix(x,v.x,u),y+h,mix(z,v.z,u),l]
  const lift=rnd(.013,.028)
  const shift=rnd(-.007,.007)
  const k=rnd(.848,1.118)
  const base=at({x,z},lift+.007,k,1)
  for(let i=0;i<n;i++){
    const v=poly[i],next=poly[(i+1)%n],before=poly[(i+n-1)%n]
    const p=rnd(.038,.211)
    const crack=(a,f)=>({x:mix(v.x,a.x,f),z:mix(v.z,a.z,f)})
    if(rnd()>.391&&hypot(next.x-v.x,next.z-v.z)>.161){
      edge.push(crack(before,p),crack(next,p*.725))
    }else edge.push(v)
  }
  const n0=face.count
  face.point(base,color)
  for(let i=0;i<edge.length;i++){
    const v=edge[i]
    const h=lift+shift*(v.x-x)
    const a=at(v,h,rnd(.67,.941),rnd(.829,.938)),c=at(v,-.006,.281,rnd(.939,.985))
    face.point(a,color)
    face.point(c,color)
    rim.push(a)
  }
  for(let i=0;i<edge.length;i++){
    const a=n0+1+2*i,c=n0+1+2*((i+1)%edge.length)
    face.f.push(n0,c,a,a,c,c+1,a,c+1,a+1)
  }
  if(worn&&rnd()>.716&&n>3){
    const a=rim[round(rnd(0,rim.length-1))]
    const q=at({x,z},lift+.007,.71,1)
    const bend=[mix(a[0],q[0],.339)+.021,mix(a[1],q[1],.339)+.005,mix(a[2],q[2],.339)-.026]
    face.triangle([a[0]-.009,a[1]+.002,a[2]],bend,[a[0]+.009,a[1]+.002,a[2]+.012],soot,.547)
    face.triangle([bend[0]-.009,bend[1],bend[2]],bend,[q[0],q[1]+.006,q[2]],soot,.413)
  }
}

function field(b,cx,cz,rx,rz,step,seed,base,amount=1){
  const rnd=random(seed+17)
  const depth=step*.693
  const left=-Math.ceil(rx/step),bottom=-Math.ceil(rz/depth)
  const cols=5-2*left,rows=5-2*bottom
  const sites=[]
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const x=cx+step*(left-2+j+rnd(-.416,.416)+(i%2===1?.174:-.174))
    const z=cz+depth*(bottom-2+i+rnd(-.286,.286))
    sites.push({x,z})
  }
  for(let i=2;i<rows-2;i++)for(let j=2;j<cols-2;j++){
    const p=sites[i*cols+j]
    const r=hypot((p.x-cx)/rx,(p.z-cz)/rz)
    if(r>rnd(.796,1.09)||rnd()>amount)continue
    const px=p.x,pz=p.z,s=step*1.381
    let poly=[{x:px-s,z:pz-s},{x:px+s,z:pz-s},{x:px+s,z:pz+s},{x:px-s,z:pz+s}]
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
      if(u===0&&v===0)continue
      const q=sites[(i+v)*cols+j+u]
      if((q.x-px)**2+(q.z-pz)**2>step*step*2.713)continue
      poly=trim(poly,p,q)
    }
    const t=noise(px*.531,pz*.712)
    const tone=glaze(glaze(soot,base,rnd(.417,1.011)),green,.423*t*t)
    flag(b,poly,8.021,tone,rnd,true)
    if(r>.722&&rnd()>.913){
      const v=poly[0]
      tussock(b,v.x,8.022,v.z,.146,seed+j*i,6)
    }
  }
}

function well(b,x,z,seed){
  const rnd=random(seed)
  for(let i=0;i<34;i++){
    const a=i*TAU/34,q=a+TAU/34
    if(sin(a)<-.881&&x>0||sin(a)>.881&&x<0)continue
    const inner=2.285,outer=rnd(2.703,3.117)
    const pos=(v,r)=>({x:x+r*sin(v),z:z+r*cos(v)})
    const poly=[pos(a,outer),pos(q,outer),pos(q,inner),pos(a,inner)]
    // Behind the well the road is already rising. Let the broken ring
    // disappear into the incline instead of exposing the underside.
    if(poly.some(v=>v.z< -222.41))continue
    flag(b,poly,8.021,glaze(slate,sand,rnd(.132,.72)),rnd,false)
  }
}
// Keep the broken footing close to the old navigation silhouette.
// The wall on the far side of the stair was mended with mismatched offcuts.
function footings(b){
  const rnd=random(392375)
  for(const sign of [-1,1]){
    const u=12.242+sign*1.906
    for(let i=0;i<6;i++){
      const v=rnd(.026,.118)
      block(b.trim,u+sign*rnd(-.1,.18),8.041,-219.986+i*.045,.244,v,.227,glaze(soot,sand,rnd()),407+i,.921)
    }
    frond(b,u+sign*.079,8.07,-219.937,.584,812+sign)
  }
  twist(b,14.979,8.076,-220.656,1.044,889,-1)
  // A pale trail of lichen on the arch's windward side.
  for(let k=0;k<11;k++){
    const u=14.383-.081*cos(k*.728),y=8.194+k*.307
    if(rnd()>.238)tussock(b,u,y,-221.045,rnd(.09,.224),617+k,8)
  }
}

export function flags(state){
  const b=batch()
  field(b,12.06,-219.97,3.937,2.164,.624,5153,0x918364)
  field(b,35.25,-217.871,2.184,3.083,.758,1456,slate)
  field(b,49.78,-217.68,1.947,2.193,.762,1172,sand)
  for(const s of [-1,1]){
    const seed=931+s*48
    field(b,s*5.446,-209.763,1.96,4.436,.699,seed,0x8e7356)
    well(b,s*23.33,-223.03,seed+281)
  }
  // Repair patches under the arch, and the more widely scattered
  // stones in the rutted outer track. Keep the middle of each way open.
  for(const sign of [-1,1]){
    field(b,sign*24.716,-219.311,3.648,1.218,.694,4175+sign,slate,.893)
    field(b,sign*29.111,-215.721,3.011,1.226,.611,6143+sign,0x7c7b58,.872)
  }
  field(b,39.64,-218.92,3.061,1.237,.817,6348,slate,.82)
  field(b,41.702,-215.982,1.749,1.132,.691,6638,0x917b54,.929)
  footings(b)
  twist(b,-6.532,8.026,-214.027,.876,677)
  frond(b,-6.413,8.039,-214.161,.671,229)
  frond(b,6.439,8.079,-214.094,.492,638)
  frond(b,34.099,8.019,-220.976,.673,375)
  frond(b,34.131,8.036,-214.418,.698,638)
  frond(b,24.721,8.071,-220.308,.402,321)
  tussock(b,24.932,8.06,-220.166,.226,135)
  frond(b,50.575,8.069,-219.061,.504,396)
  frond(b,50.597,8.041,-216.167,.659,759)
  relics(b)
  bake(state,b,'Worn paving at the doors',44,false)
}
