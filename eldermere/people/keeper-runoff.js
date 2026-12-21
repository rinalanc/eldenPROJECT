import * as THREE from 'three'
import {vec,dice,range} from './etch.js'

const {sin,cos,sqrt,max}=Math
export const keySplash=.55

// One small dynamic mesh carries the water pulled out by the key, the
// beads shed on release and the ripples at their actual landing points.
export function keeperRunoff(root,key,churn) {
  // Five eight-section threads, thirty-one beads and up to twelve
  // nine-section crests, including the drip from the lowest ward.
  const capacity=192,geometry=new THREE.BufferGeometry()
  const positions=new THREE.BufferAttribute(new Float32Array(capacity*12),3)
  const colours=new THREE.BufferAttribute(new Float32Array(capacity*12),3)
  positions.setUsage(THREE.DynamicDrawUsage)
  colours.setUsage(THREE.DynamicDrawUsage)
  const index=[]
  for(let i=0;i<capacity*4;i+=4)index.push(i,i+1,i+2,i+2,i+3,i)
  geometry.setIndex(index)
  geometry.setAttribute('position',positions)
  geometry.setAttribute('color',colours)
  geometry.boundingSphere=new THREE.Sphere(vec(0,.45,0),3.1)
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  const mesh=new THREE.Mesh(geometry,material)
  root.add(mesh)
  mesh.name='Drops from the keeper’s fingers'
  mesh.visible=false
  const source=vec(),lastTip=vec(),initial=vec()
  const previousKey=new THREE.Matrix4()
  const random=dice(1399)
  const drops=Array.from({length:31},(_,i)=>({
    a:2.397*i,r:.036+.033*random(),delay:.011+.163*random(),
    size:.0032+.0059*random(),v:.337+1.536*random(),d:.239+.496*random(),
    glint:.376+.627*random(),p:vec()
  }))
  let n=0
  function vertex(x,y,z,v) {
    positions.setXYZ(n,x,y,z)
    colours.setXYZ(n++,v*.631,v*.692,v*.432)
  }
  function bead(x,y,z,w,h,lum) {
    vertex(x,y-h,z,.306*lum)
    vertex(x-w,y,z+w*.43,.193*lum)
    vertex(x,y+h,z,lum)
    vertex(x+w,y,z-w*.43,.716*lum)
  }
  function ring(x,z,age,seed) {
    if(age<0||age>.466)return
    const r=.013+age*.37,w=.0042*(1-range(age,.019,.466))
    const light=(.216+.109*sin(4.41*age+seed))*(1-range(age,.063,.466))
    const y=.0051+.00062*sin(35*seed)
    for(let k=0;k<9;k++){
      const a=seed+k*.27,b=a+.271
      const v=w*sin(k*.349),u=w*sin((k+1)*.349)
      vertex(x+(r+v)*cos(a),y,z+(r+v)*sin(a),light)
      vertex(x+(r+u)*cos(b),y,z+(r+u)*sin(b),light)
      vertex(x+(r-u)*cos(b),y,z+(r-u)*sin(b),light*.53)
      vertex(x+(r-v)*cos(a),y,z+(r-v)*sin(a),light*.53)
    }
  }
  function threads(age) {
    if(age>.217)return
    for(let i=0;i<5;i++){
      const a=i*2.396,release=.114+.022*i
      if(age>release)continue
      source.set(.054*cos(a),-.064,.054*sin(a)).applyMatrix4(key.matrix)
      if(source.y<.009)continue
      const span=age/release
      const drain=range(span,.312,.997)
      const w=(.0067+.0019*cos(a))*(1-drain)
      const y0=.002
      const rootX=initial.x+.071*cos(a),rootZ=initial.z+.083*sin(a)
      let x0=rootX,z0=rootZ,y=y0,r=1.36*w
      for(let j=1;j<=8;j++){
        const s=j/8,q=1-s
        const x=source.x*s+q*(rootX+.011*sin(9*s+13*age+a))
        const z=source.z*(.33*s+.67*s*s)+rootZ*(1-.33*s-.67*s*s)
        const h=y0+s*(source.y-y0)
        const width=w*(.671+1.82*q**4+.57*s**3+.129*sin(9*s+37.3*age+a))
        const glint=.571+.316*cos(15.2*s+27.41*age+a)
        vertex(x0-r,y,z0+r*.5,.218)
        vertex(x-width,h,z+width*.5,.218)
        vertex(x+width,h,z-width*.5,glint)
        vertex(x0+r,y,z0-r*.5,glint)
        x0=x;z0=z;y=h;r=width
      }
    }
  }

  let previous=5
  return function runoff(t,dt) {
    n=0
    const [height,held,age,force]=churn
    const detach=force===keySplash
    if(held>.95&&height>-.076) {
      // A bead accumulates on the lowest tooth before breaking loose.
      const f=(t+.73)%2.71
      if(f<.871){
        key.updateMatrix()
        source.set(-.184,.133,.002).applyMatrix4(key.matrix)
        const released=max(0,f-.251)
        const radius=.0087*range(f,0,.219)
        const fall=sqrt(max(0,source.y/4.905))
        if(released<fall){
          const y=source.y-4.905*released*released
          bead(source.x,y,source.z,radius,radius*1.43+.039*released,.687)
        }else ring(source.x,source.z,released-fall,.571)
      }
    }
    if(age<1.49&&force>0){
      const head=previous>age?-1:previous
      if(detach&&age<.26){
        key.updateMatrix()
        if(head<0)initial.set(0,-.061,0).applyMatrix4(key.matrix)
        threads(age)
      }
      for(let i=0;i<drops.length;i++){
        const d=drops[i],time=age-d.delay
        if(time<0)continue
        const ux=cos(d.a),uz=sin(d.a)
        if(head<d.delay){
          if(detach){
            d.p.set(d.r*ux,-.061,d.r*uz).applyMatrix4(key.matrix)
            // The key accelerates rapidly. Interpolate the attachment
            // point at the actual breakaway time within this frame.
            if(head>=0&&age>head){
              lastTip.set(d.r*ux,-.061,d.r*uz).applyMatrix4(previousKey)
              d.p.lerp(lastTip,time/(age-head))
            }
            d.p.y=max(.003,d.p.y)
          } else {
            d.p.set(.083+(.172+d.r)*ux,.005,-.019+(.196+d.r)*uz)
          }
        }
        const vx=d.d*ux,vz=d.d*uz+(detach?.43:0)
        const vy=d.v*(detach?.613:force)
        const duration=(vy+sqrt(vy*vy+19.62*d.p.y))/9.81
        if(time<duration) {
          const y=d.p.y+time*(vy-4.905*time)
          const r=d.size*(1-.36*range(time,0,duration))
          bead(d.p.x+time*vx,y,d.p.z+time*vz,r,r*1.28+.0037*Math.abs(vy-9.81*time),d.glint)
        } else if(i%3===0){
          ring(d.p.x+duration*vx,d.p.z+duration*vz,time-duration,d.a)
        }
      }
      if(detach&&age<.26)previousKey.copy(key.matrix)
    }
    previous=dt>0?age:5
    mesh.visible=n>0
    if(!n)return
    geometry.setDrawRange(0,n/4*6)
    for(const a of [positions,colours]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,n*3)
      a.needsUpdate=true
    }
  }
}
