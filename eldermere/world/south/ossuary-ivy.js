import { Fossil,TAU,dice,spline } from './ossuary-bone.js'
import { path } from './chart.js'

const {sin,cos,min,max}=Math
const ivy=[0x62662e,0x969042,0x726329,0x7a803c,0x9c6531,0xc48838]
const autumn=[0x913719,0xbb5023,0xb03f11,0xdb812f,0x7e2e15,0x7d481e]

// An angular leaf, folded about the vein. The lateral lobes catch the light
// above the tightly curled last leaf in each spray.
function leaf(b,color,[x,y,z],a,size,pitch){
  const ca=cos(a),sa=sin(a),c=cos(pitch),s=sin(pitch)
  const off=b.count
  const section=[[.42,0,.079],[0,0,0],[.15,-.42,-.04],[.27,-.27,-.08],[.51,-.39,-.09],
    [.55,-.21,-.06],[1,0,-.093],[.54,.20,-.05],[.49,.36,-.09],[.24,.26,-.09],[.12,.43,-.06]]
  const r=((color>>16)/255)**2.2,g=((color>>8&255)/255)**2.2,l=((color&255)/255)**2.2
  for(const [u,v,q] of section){
    const f=size*(u*c-q*s),h=size*(u*s+q*c-u*u*.18)
    b.p.push(x+f*ca-v*size*sa,y+h,z+f*sa+v*size*ca)
    b.uv.push(v+.5,u)
    const m=.49+.58*u+q*4
    b.c.push(r*m,g*m,l*m)
  }
  for(let i=1;i<=10;i++)b.i.push(off,off+(i%10)+1,off+i)
}

export function creepers(work){
  const {land,studio}=work
  const stem=new Fossil(),leaves=new Fossil(),random=dice(34677)
  const [bark,twig]=[0x654527,0x533518]
  const pick=colors=>colors[Math.floor(random()*colors.length)]
  let index=0
  function growth(p,to,length,side){
    const [x,y,z]=to(...p)
    const [ax,,az]=to(p[0]+side,p[1],p[2])
    const yaw=Math.atan2(az-z,ax-x)
    const high=path(x,z)<7.83
    if(high&&y-land.heightAt(x,z)>9)length=min(length,y-land.heightAt(x,z)-10.22)
    if(length<.47)return
    index++
    const colors=index%4===2?autumn:ivy
    const a=yaw+(random()-.5)*1.8
    const reach=(d,v,h,w=1)=>[x+d*cos(a)-sin(a)*v,y+h,z+d*sin(a)+v*cos(a),w]
    // The anchor starts inside the bone and creeps out through the crack.
    const main=[reach(-.21,0,.18,1.09),reach(.17,-.11,.21,.81),reach(.29,.07,-.17,.79),
      reach(.58,.16,-length*.37,.69),reach(.28,.31,-length*.62,.52),
      reach(.37,.21,-length*.91,.29),reach(.49,.29,-length,.016)]
    stem.line(bark,main,.059,5,9)
    for(let i=0;i<3;i++){
      const start=i?.21+.156*random():0
      const [u,v,w]=spline(main,start)
      const k=(i===1?1:-1)*(.37+.58*random()),h=length*(.29+.3*random())
      const pts=i?[[u,v,w,1],[u-k*sin(a),v+.061,w+k*cos(a),.7],
        [u-k*1.31*sin(a),v-h*.35,w+k*1.31*cos(a),.54],
        [u-k*1.16*sin(a),v-h*.94,w+k*1.16*cos(a),.15],[u-k*sin(a),v-h,w+k*cos(a),.036]]:main
      if(i)stem.line(twig,pts,.036,4,5)
      const limit=i?6:11
      for(let j=0;j<limit;j++){
        const t=(j+random()*.84)/limit
        const q=spline(pts,t)
        const direction=a+(j%2===0?1:-1)*(1.04+random()*1.59)
        const scale=(.31+.52*random())*(1-.56*t)
        leaf(leaves,pick(colors),q,direction,scale,.46-random()*.91-.61*t)
        if(!(j%3))leaf(leaves,pick(colors),q,direction+1.31,scale*.69,.57-random()*.73)
      }
    }
    for(let j=0;j<7;j++){
      const q=reach(random()*.16,(random()-.5)*.44,.21*random())
      leaf(leaves,pick(colors),q,yaw+(random()-.5)*4.41,.43+.46*random(),.44+random())
    }
  }
  function rosette([x,,z],r,colors){
    const y=land.heightAt(x,z)-.046
    if(path(x,z)<6.92)return
    for(let j=0;j<16;j++){
      const a=random()*TAU
      const size=r*(.48+random()*.58),height=random()*1.22+.14
      leaf(leaves,pick(colors),[x,y,z],a,size,height)
    }
  }
  function finish(){
    for(const [x,z] of [[-131.2,322.84],[-130.98,325.69],[-131.29,327.41],[-131.39,330.74],[-130.72,333.56],
      [-113.5,301.76],[-115.69,303.27],[-116.96,305.38],[-123.5,310.04],[-127.44,314.34],
      [-119.1,283.7],[-123.31,287.73],[-130.11,292.6],[-136.41,296.81],[-143.51,302.8]]){
      rosette([x,0,z],.54+.71*random(),random()<.23?autumn:ivy)
      rosette([x+.73*random(),0,z+.87*random()],.35+.54*random(),ivy)
    }
    studio.mount(stem,'wood','Great Bones · The climbing briar',105,false)
    studio.mount(leaves,'leaf','Great Bones · Briar and dock',95,false)
  }
  return {growth,finish}
}
