import {Carving,glaze} from '../carve.js'
import {random,smooth} from '../land.js'
import {sides,axis,ore,shale,gilt} from './arcade-carve.js'

const {sin,cos,abs,PI,hypot}=Math
const silk=0xc62426,night=0x75172a,piping=0xa4522a

export function colours({studio,camera},west,east,far) {
  const fabric=new Carving(),ears=[]
  function silkwork(q,x,y,f,width,length,phase,fly=false) {
    const rand=random(381+x*337)
    const n=fly?7:12,m=fly?22:17
    const z=fly?0:f*3.827
    if(!fly){
      q.bone.rod([x,y-.336,0],[x,y,z+.373*f],.138,shale,7,.106)
      for(const s of sides){
        const a=x+s*(.5*width+.232)
        q.gold.rod([x,y,z],[a,y,z],.095,ore,6,.079)
        q.gold.tube([[a-.089*s,y,z,.064],[a,y,z,.149],[a+s*.356,y,z,.012]],gilt,6)
        q.gold.tube([[x,y-.107,z-f*.595,.084],[x+s*.251*width,y,z-f*.443,.064],
          [a-s*.126,y,z,.044]],ore,5)
      }
    }
    const index=fabric.count
    const rip=Array.from({length:n+1},(_,i)=>rand(.02,.16)+((i+phase)%4<1?.148:0))
    fabric.surface(silk,n,m,(u,v,i,j)=>{
      const split=(fly?.153:.243)*sin(u*PI)**4
      const w=width*(u-.5)
      const dist=v*length*(1-(.026+split+rip[i])*v**5)
      const fold=sin(.87+u*12.3+dist*.677+phase)+.313*sin(.337+u*31.8-dist*.623)
      const shade=(.848+.175*fold)*(1-.267*v)
      const stroke=u*2-1
      const edge=abs(stroke)
      const t=(v-.268)*4.58
      const ring=hypot(stroke,t)
      const hem=(!fly&&(i===1||i===n-1))||j===1
      const gold=hem||(!fly&&((abs(ring-.519)<.085)||
        (abs(stroke)*2.83+abs(t)<.832)||(edge<.024&&t>.861&&t<1.973)))
      const c=gold?piping:glaze(night,silk,.52+.315*sin(phase+u*5.97-v*.474)+.125*fold)
      if(fly)return [x+dist,y-w-.095*dist+.216*sin(dist)*v,z+v*.425*sin(dist*.939),shade,u,v,c]
      return [x+w*(1-.115*v)+f*(.98+.353*cos(.74*dist+phase))*v,y-dist,
        z+f*(.109*width*fold+.124+.145*dist-.051*sin(dist*.737))*smooth(0,.26,v),shade,u,v,c]
    })
    // One long tear opens after the stitched border. Give the separated
    // threads a different cut on each flag, leaving all tips attached.
    const mouth=3+Math.floor(rand(0,n-5))
    const lastRow=fabric.f.length-n*6
    for(let j=0;j<4;j++)fabric.f.splice(lastRow+(mouth-j*n)*6,6)
    ears.push({start:index,end:fabric.count,x,phase,n,fly})
  }
  silkwork(west,79,20.88,-1,2.864,10.957,1)
  silkwork(west,79,17.67,1,1.837,6.39,3)
  silkwork(east,109,11.175,-1,1.718,5.651,2)
  silkwork(east,144,19.623,-1,2.627,11.228,3)
  silkwork(east,176,26.69,1,2.812,12.897,2)
  silkwork(far,208,16.614,-1,2.226,8.541,1)
  silkwork(east,176,50.01,1,2.149,10.821,0,true)
  for(let i=2;i<fabric.p.length;i+=3)fabric.p[i]+=axis
  const mesh=studio.mount(fabric,'cloth','The High Water · tatters of the red livery',374,false)
  const pos=mesh.geometry.attributes.position
  const p=pos.array,src=p.slice(),uv=mesh.geometry.attributes.uv.array
  mesh.geometry.boundingSphere.radius+=2
  studio.flows.push((dt,t)=>{
    const x=camera.position.x,z=camera.position.z-axis
    if(abs(z)>211||x< -145||x>422)return
    let dirty=false
    for(const a of ears) {
      if((a.x-x)**2+z*z>211**2)continue
      dirty=true
      const n=a.n+1
      let inc=0,draw=0
      for(let i=a.start;i<a.end;i++){
        const j=i*3,u=(i-a.start)%n
        if(u===0){
          const v=uv[2*i+1],turn=2.427*t+3.842*a.phase-5.36*v
          inc=v*(.571*sin(turn)+.233*sin(turn*1.728))
          draw=v*(.31*cos(turn)-.237*sin(.909*t)+.133*cos(.613*t))
        }
        p[j+(a.fly?1:0)]=src[j+(a.fly?1:0)]+inc*(.846+u*.031)
        p[j+2]=src[j+2]+draw*(.92+u*.03)
      }
    }
    if(dirty)pos.needsUpdate=true
  })
}
