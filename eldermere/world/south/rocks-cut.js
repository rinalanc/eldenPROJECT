import {Carving,glaze} from '../carve.js'
import {TAU,hash,random,noise} from '../land.js'
import {ease,clamp,lerp} from './chart.js'
const {abs,sin,cos,max,min,sqrt,sign,pow,hypot}=Math

// Bedded gneiss. A single fault carries across all of the courses and
// fissures stay in the same place while the exposed lip chips away.
// Longitude makes one full turn, with the steep shadow on the back cut.
function slab(seed,high,worn,far) {
 const r=random(seed), shape=new Carving()
 const axis=r(0,TAU),s=sin(axis),c=cos(axis),tilt=r(.09,.334),diag=r(.024,.175)
 const skew=r(.165,.39)*(high?1:.6),round=worn?.83:.597
 const crack=(t,b)=>ease(.12,.006,abs(sin(t*2.5+b)))
 const strata=far?[[0,-.65],[1.02,-.37],[.92,.18],[.7,.54],[.494,.78],[.264,.93],[.151,.97],[.004,1]]:
   high?[[0,-.75],[.99,-.63],[1,0],[.902,.19],[.781,.410],[.819,.429],[.65,.693],[.61,.715],[.496,.917],[.343,.968],[.175,.991],[0,1]]:
   [[0,-.92],[1.063,-.632],[1.04,.054],[1,.35],[.92,.479],[.833,.514],[.846,.572],[.763,.765],[.604,.904],[.539,.959],[.3,.995],[0,1]]
 const N=far?12:worn?13:18
 const key=r(.158,1.683),force=(far?.314:.055),age=r(.3,.745)
 const side=glaze(0x57546a,0x938066,age),moss=glaze(0x4b5430,0x6f6c3c,age)
 function bevel(u){return sign(u)*pow(abs(u),round)}
 shape.surface(0xffffff,N,strata.length-1,(u,v,i,j)=>{
   const [radius,h]=strata[j],k=i%N,l=hash(k,j,seed)
   const angle=k*TAU/N+.062*sin(5.4*h+key)+.043*l
   const ca=cos(angle),sa=sin(angle),x=bevel(ca),z=-bevel(sa)
   const cleft=.25*crack(angle,1.42+key)+.255*ease(.32,.02,abs(sin(angle*2-key)))
   const broken=hash(k,1,seed+8), wash=noise(k*.4+key,h*.8,seed)
   const a=1.045+.086*sin(3*angle+key)+.112*cos(5*angle)-.084*broken+.096*(l-.55)-cleft-.085*wash
   const w=radius*a*(.994-.074*(h-.42))
   const left=x*w, right=z*w*(1-.123*ca)
   const height=h+(tilt*left+right*diag)*(1.22-abs(h-.5)*.75)+radius*((l-.5)*force+(wash-.5)*.124)
   const light=(.67+.38*wash+.19*broken+.171*l-1.1*cleft)*(.427+.59*ease(-.18,.69,h))*(j===4?.786:1)
   // The lichen grows back from ledges. The quartz plate runs down the cut.
   const hue=glaze(side,moss,(high?.54:.858)*ease(.45,.92,h+.28*wash-.21*broken))
   const uvH=height*(high?2.3:.846),cap=ease(.72,.96,h)
   return [left*c+right*s+skew*h,height,-left*s+right*c+skew*.4*h,light,
     lerp(3.2*u,.58*left,cap),uvH+cap*.71*right,hue]
 })
 return shape
}

// Use the same local frame for a split buttress and its broken shelves.
// Even seen from the back, the fault at the summit continues into a scree.
export function crag(seed,mode) {
 const high=mode==='tor'||mode==='ridge',far=mode==='ridge',low=mode==='scree'
 const r=random(seed),c=slab(seed,high,low,far)
 if(low)return c
 const f=slab(seed+1,high,false,far),n=far?3:2
 for(let i=0;i<n;i++){
   const angle=TAU*(i+.218)/n+r(-.366,.38),d=r(.51,.764)
   const sx=r(.355,.572),sy=r(.351,high?.865:.67),sz=r(.294,.552)
   c.append(f,cos(angle)*d,-.092,sin(angle)*d,angle*.51+.31,sx,sy,sz,r(.647,1.051))
 }
 return c
}
