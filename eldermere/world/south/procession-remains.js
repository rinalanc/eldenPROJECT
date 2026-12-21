import {glaze} from '../carve.js'
import {TAU,noise,random,smooth} from '../land.js'
import {blade} from '../grove.js'
import {bronze,iron,copper,seq,bead} from './procession-chisel.js'
const {sin,cos,max,min,abs}=Math

// Pigment is lost first at the low hems and where seams cross a joint
// in the stone. The marks live on the carving and carry no frame cost.
export function erode(layers,i) {
  for(const name in layers){
    const {p,c}=layers[name]
    const fill=name==='mass'||name==='border',metal=name==='gilt'
    for(let j=0;j<p.length;j+=3){
      const x=p[j],y=p[j+1],z=p[j+2]
      const hearth=noise(x*.477-z*.239,y*.363+.091*z,115+i)
      const grain=noise(x*2.602+z*.812,y*2.136,517)
      const stain=smooth(.37,.838,hearth+.253*(grain-.5))
      const wet=smooth(i===2?8.381:4.527,i===2?3.737:.027,y+.471*z+.483*grain)
      const fissure=x+.73*z+.647*y-4.632+.453*sin(y*1.59)+.266*grain
      const seam=1-smooth(.011,.127,abs(fissure))
      const chip=(.051+.067*wet)*(grain-.482)
      p[j]+=chip*.711
      p[j+1]+=chip*.524
      p[j+2]-=chip*.582
      if(fill){
        const age=1+.191*(grain-.376)-.221*stain-.451*seam-.144*wet
        c[j]*=age*(1-.214*wet)
        c[j+1]*=age*(1+.246*wet+.092*stain)
        c[j+2]*=age*(1-.269*wet)
      } else if(metal){
        c[j]*=1.127-.592*stain
        c[j+1]*=1.144-.344*stain
        c[j+2]*=1.127+.411*stain
      }
    }
  }
}

// Individual courses have tipped in different directions. The bottom
// of each follows the cut in the hill, even on the steepest upper bank.
function flags(o,soil,r,entries){
  const {mass,chase,block}=o
  for(const [x,w,d,b,h,yaw] of entries){
    const sn=sin(yaw),cs=cos(yaw),base=soil(x,w),q=r(-.139,.133),f=r(-.13,.15)
    const shape=[
      [-.93,.71],[-.643,1],[.84,.956],[1,.633],[.972,-.631],[.677,-.963],[-.77,-1],[-.999,-.682]
    ]
    const dye=glaze(0x534632,0x856c4e,r(.131,.914))
    const top=shape.map(([u,v])=>{
      const a=u*d+r(-.131,.106),k=v*b+r(-.094,.107)
      const px=x+a*cs+k*sn,pz=w+k*cs-a*sn
      const y=max(soil(px,pz)+.011,base+h+a*q+k*f+r(-.092,.074))
      const moss=smooth(.19,.86,noise(px*.23,pz*.31,17))*.689
      return [px,y,pz,r(.617,1.217),0,0,glaze(dye,0x697133,moss)]
    })
    const cornice=top.map(([a,y,b])=>[x+(a-x)*1.09,y-.077,w+(b-w)*1.086,r(.573,.913)])
    const inner=cornice.map(([a,y,b])=>[x+(a-x)*.95,y-.157,w+(b-w)*.97,r(.432,.742)])
    const bottom=inner.map(([a,y,b])=>[a,min(y-.142,soil(a,b)-.231),b,.442])
    mass.wall(bottom,inner,dye,.817,false)
    mass.wall(inner,cornice,iron,.821,false)
    mass.wall(cornice,top,dye,.946,false)
    mass.face(top,dye)
    if(h>.335){
      const span=min(d,b)*.93
      block(x,w,span,base+h+.18,base-.113)
      if(d>b*1.467)for(const k of [-1,1]){
        block(x+k*.6*d*cs,w-k*.6*d*sn,span*.716,base+h,base-.14)
      }
    }
    // Crooked patches of hart's-tongue fern emerge in open joints.
    for(const k of [1,5]){
      const [x,y,z]=top[k],t=r()
      if(t<.433)continue
      for(let i=0;i<9;i++){
        const a=r(0,TAU),dy=r(.127,.393)
        blade(chase,[x,y-.061,z],a,r(.167,.488),dy,dy*r(.136,.357),0x6f7a39,r(.472,.824),.387)
      }
    }
  }
}

function relic(o,soil) {
  const {gilt,border}=o
  const gleam=(u,v,d=0)=>{
    const a=-1.211+u*2.47
    const x=-2.931-.714*cos(a)+.169*v
    const z=1.376+3.279*sin(a)+.27*v
    const y=soil(x,z)-1.436+3.762*cos(a)+.071*sin(3.72*a)+v
    return [x+d,y,z]
  }
  border.tube(seq(19,t=>[...gleam(t,0),.217+.05*sin(18*t)]),iron,8)
  for(const j of [-1,1]){
    gilt.tube(seq(22,t=>[...gleam(t,j*.147,-.127),.064]),bronze,5)
  }
  for(let i=0;i<8;i++){
    const t=.051+.129*i
    const p=gleam(t,0,-.174)
    bead(gilt,p,.141,.187,.162,i%3?copper:bronze,5,4)
  }
}

export function remains(o) {
  const {state,place,knight,fallen}=o
  const origin=place(0,0,0)[1],scale=place(0,1,0)[1]-origin
  const soil=(a,b)=>{
    const [x,,z]=place(a,0,b)
    return (state.land.heightAt(x,z)-origin)/scale
  }
  const r=random(fallen?382819:knight?1402:651)
  if(fallen){
    flags(o,soil,r,[
      [-2.881,2.067,1.151,1.791,1.648,-.473],[-3.71,.037,.914,1.779,1.239,.091],
      [-3.21,-1.749,1.391,1.038,.728,-.871],[-4.472,-2.914,1.311,.741,.436,.336],
      [-1.793,3.041,1.088,.814,.775,1.03],[.634,4.883,1.911,1.022,.314,.143],
      [-1.893,4.626,1.177,.827,.642,.084],[-.898,5.836,1.141,.974,.42,.317],
      [-.381,6.95,.88,.816,.351,-.153],
      [2.732,2.193,1.168,1.918,.764,-.271],[3.191,-.041,1.241,1.323,.988,-.548]
    ])
    relic(o,soil)
  }else if(knight){
    flags(o,soil,r,[
      [2.617,3.369,1.319,.917,.266,1.272],[3.337,.271,.917,1.312,.716,-.361],
      [4.083,-1.917,1.439,.671,.624,1.417],[4.924,-.251,.91,.71,.278,.318],
      [-1.814,3.281,1.334,.921,.336,-.041],[-1.662,-3.317,1.994,1.124,.864,1.146],
      [3.141,-4.36,1.486,1.131,.891,-.394],[1.128,-5.862,1.716,.877,.308,-.484]
    ])
  }else{
    flags(o,soil,r,[
      [-2.57,6.84,2.089,1.14,.531,-.126],[-4.036,5.042,1.361,.946,.704,1.479],
      [-4.613,2.161,1.748,.831,.417,1.64],[-3.771,-.27,1.438,.823,.864,.731],
      [-4.47,-2.352,1.461,.91,.398,.944],[.861,3.297,1.768,1.318,.627,.26],
      [2.197,3.861,.71,.776,.44,.937],[-.273,5.497,1.264,.617,.326,-.489]
    ])
  }
}
