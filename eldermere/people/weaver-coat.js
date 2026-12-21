import * as THREE from 'three'
import { Etch, vec, clamp, mix, dice, TAU } from './etch.js'

const { sin,cos,PI,max,min,ceil }=Math
const moss=[0x93ad74,0xafbf87,0x91ad76,0xb5c790,0x93b77c,0x899f70,0xa8be94]
const p=vec(),normal=vec(),incoming=vec(),joint=vec(),across=vec(),before=vec(),after=vec()

// The long pale guard hairs follow the same rigid plates as the dark
// undercoat. Keep them on a single skin so the joints never need a
// second set of animated transforms.
export class GuardHairs extends Etch {
  constructor() {
    super()
    this.ranges=[]
    this.rand=dice(18473)
  }
  follow(shell) {
    this.ranges.push([this.p.length/3,shell.plates.length-1])
  }
  bind(root,body,material) {
    const g=this.geometry(),n=g.attributes.position.count
    const index=new Uint16Array(n*4),weight=new Float32Array(n*4)
    this.ranges.forEach(([start,bone],i)=>{
      const limit=this.ranges[i+1]?.[0]??n
      for(let j=start;j<limit;j++){
        index[j*4]=bone
        weight[j*4]=1
      }
    })
    g.setAttribute('skinIndex',new THREE.BufferAttribute(index,4))
    g.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4))
    const hairs=new THREE.SkinnedMesh(g,material)
    hairs.name='Green guard hairs'
    hairs.bind(body.skeleton,body.bindMatrix)
    hairs.boundingSphere=body.boundingSphere.clone()
    root.add(hairs)
  }

  // Neighbouring strands share the sweep of the long muscle. The
  // irregular breaks and curled tips vary along its length.
  shaft(at,radius,length,part,pair,position,outward) {
    const rand=this.rand,phase=TAU*rand(),barb=part===4
    const rows=ceil(length/(barb?1.24:1.67))
    const lanes=part===0?8:barb?9:part===3?13:17
    for(let i=0;i<lanes;i++){
      const u=(i+.34*rand())/lanes
      const a=u<.7?PI*u/.7:PI*(1+(u-.7)/.3)
      const spacing=.041+.061*rand(),split=rand()*.41
      const tilt=.125*sin(a*3+phase)
      for(let j=0;j<rows;j++){
        const t0=max(.014,(j+split-.26*rand())/rows)
        const t1=min(.987,(j+split+.73+.29*rand())/rows)
        if(t1<=t0+.061)continue
        const arc=.044+.063*rand(),tip=.014+.087*rand()
        const phi=rand()*TAU
        const width=spacing*min(1,.38+3.8*radius)*(barb?1.24:1)
        const tint=moss[Math.floor(rand()*moss.length)]
        at(a,.5*(t0+t1))
        const high=clamp(.51+.42*outward.y-.36*outward.x+.191*(rand()-.5))
        const tone=(.154+.851*high)*(barb?.68:pair===0?.883:1)
        this.surface(tint,1,5,(x,v)=>{
          const t=mix(t0,t1,v),bow=sin(PI*v),edge=2*x-1
          const bend=tilt*sin(PI*t)+.046*sin(7.37*t+phase)+arc*bow*sin(4.82*v+phi)
          const w=width*(.034+.966*bow)*(1-.37*v)
          at(a+bend+edge*w,t)
          const raised=-.021+.061*bow+tip*v*v*v
          p.copy(position).addScaledVector(outward,raised)
          p.y-=.033*v*v
          const pressure=.753+.163*sin(7.41*v+phi)+.129*cos(12.37*t+phase)+.073*edge
          return [p.x,p.y,p.z,tone*pressure*(.34+.78*bow)]
        },false,false,true)
      }
    }
  }

  // A separate comb folds over the outside of the patella, following
  // the change in direction between the incoming and outgoing shafts.
  knee(prev,pivot,next,radius) {
    const rand=this.rand
    incoming.subVectors(pivot,prev).normalize()
    across.crossVectors(incoming,next).normalize()
    joint.subVectors(incoming,next).normalize()
    before.copy(joint).addScaledVector(incoming,-joint.dot(incoming)).normalize()
    after.copy(joint).addScaledVector(next,-joint.dot(next)).normalize()
    for(let j=0;j<15;j++){
      const theta=(j-7+.26*rand())*.312
      const width=.042+.042*rand(),sweep=.138*(rand()-.5)
      const tint=moss[j%moss.length]
      const long=.213+rand()*.182
      this.surface(tint,1,7,(u,v)=>{
        const bow=sin(PI*v),a=theta+sweep*v+width*(2*u-1)*(.089+.911*bow)
        normal.lerpVectors(before,after,v).normalize().multiplyScalar(cos(a)).addScaledVector(across,sin(a))
        p.copy(pivot).addScaledVector(normal,radius*(.803+.319*bow))
          .addScaledVector(incoming,-long*max(0,1-2*v)**2)
          .addScaledVector(next,long*max(0,2*v-1)**2)
        const light=clamp(.514+.43*normal.y-.367*normal.x,.192,.944)
        return [p.x,p.y,p.z,light*(.204+.728*bow)]
      },false,false,true)
    }
  }
}
