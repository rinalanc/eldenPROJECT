import {crag} from './rocks-cut.js'
import {noise,random,TAU} from '../land.js'
import {ease,clamp,lerp,zone,rim,path,depth,breadth,roads} from './chart.js'
const {abs,cos,sin,hypot,min,max,atan2,floor}=Math

// Two silhouettes, one cut into the horizon and one close enough to
// leave a notch in the bridle path. Keep the sky behind the moon clear.
export function makePlace({studio,south,land,nav}) {
 const earth=south.surface,stone=studio.material('schist')
 let r=random(24947)
 const skyline=[],tors=[],scarps=[],scree=[]
 function ridge(x,z,yaw,span,k){
   if(z<110||z>404&&abs(x)>105||abs(x)<71&&z>525)return
   // Silhouettes are concentrated in two shoulders, separated by a pass.
   // Keep them away from all four elevated creatures.
   const peak=ease(.28,.81,noise(x*.011,z*.017,118))
   if(peak<.31)return
   const lunar=z>496?ease(58,135,abs(x)):1
   const v=noise(x*.014,z*.014,345)
   const spire=9*ease(.15,.84,noise(x*.034,z*.034,77))
   const y=earth(x,z)-9.8
   const size=r(1.16,1.84)*span
   const h=lunar*k*(6+v*7+spire+r(-3.2,11))*peak
   if(h<8.6)return
   skyline.push([x,y,z,yaw+r(-.35,.35),size,h,size*r(.58,.82),r(.48,.94)])
 }
 for(const side of [-1,1]){
  for(let z=69;z<588;z+=r(7,16)) {
   const x=side*(breadth(z)+r(11,21))
   ridge(x,z,1.54,r(8,16),ease(55,158,z)*(.94-.47*ease(468,575,z)))
   if(z>140 && r()<.48)ridge(x+side*r(6,13),z+4,.07,r(6,11),.84)
  }
  for(let x=60;x<186;x+=r(5,14))ridge(x*side,depth(x*side)+r(11,20),.18,r(9,15),r(.65,1.12))
 }
 // Reset so that shelf shapes stay stable as the skyline changes.
 r=random(13714)
 function boulder(x,z,w,h,yaw,giant,tilt=.93) {
   const y=earth(x,z),maxR=w*1.28
   if(z<82||rim(x,z)<1.5||zone(x,z).d<45.1+maxR||path(x,z)<maxR+4.59||
      z>308-maxR&&z<324+maxR&&x>36)return
   // Windows onto the three distant encounters from the first col.
   const d=z-56,ax=abs(x)
   if(z<270&&ax<10+d*.084||z>343&&z<511&&ax<10+maxR)return
   if(z<380&&abs(ax-.443*d)<.073*d+maxR&&y+h>13+d*.021)return
   if(!nav.clear(x,z,w*1.1))return
   const b=giant?tors:scarps
   const cut=max(abs(earth(x+w,z)-y),abs(earth(x-w,z)-y),abs(earth(x,z+w)-y),abs(earth(x,z-w)-y))
   const scale=h+min(cut*.63,h*.39)
   const base=y-.062*scale-min(cut*.5,h*.27)
   b.push([x,base,z,yaw,w,scale,w*tilt,r(.778,1.26)])
   nav.trunk(x,z,w*1.135,scale*1.28+2+w*.84,base-w*.84-1)
   return true
 }
 // The outer banks lean over in a few places. Long gaps are left to
 // open the view across the moor and permit crossing on horseback.
 const hags=[
  [-33,77,3.8,6.3,5],[33,88,4.8,8.6,4],[-81,98,3.3,4.2,3],[-53,129,3,5.2,5],
  [63,101,2.94,5.8,5],[90,155,4.35,6.4,6],[-132,98,4.84,10.65,4],
  [-226,209,4.7,10.8,6],[-175,257,3.5,9.3,4],[-121,225,3.12,5.7,5],
  [-58,184,5.7,10.2,4],[35,215,4.26,7.4,5],[98,192,4.25,6.6,5],
  [204,144,2.4,3.8,5],[196,203,2.5,4.8,5],[161,265,4.9,10,5],
  [-186,310,6.4,18.55,6],[-107,317,4.45,11.45,6],[-84,353,4.13,7.6,6],
  [-172,355,3.3,7.8,3],[24,374,4.9,9.94,5],[94,346,2.93,5,3],
  [-224,416,4.58,16.4,5],[-182,470,4.2,12.75,5],[229,435,4.2,14.66,6],
  [87,424,7.33,17.1,5],[119,475,3.15,4.75,5],[-75,455,6.42,14.7,6],
  [-75,510,3.81,7.4,5],[68,525,5.43,12.9,3],[50,462,6.51,14.28,5],
  [200,473,2.8,5.96,5],[-20,433,3.4,8.81,4]
 ]
 for(const [x,z,size,height,n] of hags) {
   const yaw=r(-1.2,1.6)
   for(let i=0;i<n;i++) {
     const a=i*2.4+1.63*yaw,d=i?size*r(1.21,3.38):0,w=size*(i?r(.31,.91):1)
     boulder(x+cos(a)*d,z+sin(a)*d,w,height*(i?r(.28,.87):1),yaw+r(-.38,.28),true,r(.71,1.142))
   }
 }

 for(const course of Object.values(roads)) {
   for(let n=2;n<course.length-2;n+=floor(r(7,18))){
     const [x,z]=course[n],a=course[n+1],sense=r()<.5?-1:1
     const yaw=atan2(a[0]-x,a[1]-z)
     if(z<61||zone(x,z).d<46)continue
     const angle=yaw+1.5708*sense
     const reach=r(7,16),size=r(1.11,2.79)
     const u=x+sin(angle)*reach,v=z+cos(angle)*reach
     const amount=floor(r(2,5))
     for(let j=0;j<amount;j++){
       const sx=u+r(-2.72,2.72),sz=v+r(-2.72,2.72)
       const w=size*r(.38,1.14)
       boulder(sx,sz,w,w*r(.54,1.39),yaw,false,r(.74,1.05))
     }
     for(let j=0;j<r(5,14);j++){
       const theta=yaw+(.96+r(-1.97,.7))*sense
       const distance=r(4.16,10.52)
       const sx=x+sin(theta)*distance,sz=z+cos(theta)*distance
       if(zone(sx,sz).d<44||path(sx,sz)<3.78)continue
       const w=r(.2,.615),h=r(.17,.67)*w
       scree.push([sx,earth(sx,sz)-.071,sz,theta,w,h+.021,w*r(.66,1),r(.6,1.28)])
     }
   }
 }
 studio.scatter(crag(4,'ridge'),skyline,stone,'The split crown of the south',356,100,false)
 studio.scatter(crag(19,'tor'),tors,stone,'The tall stones of Riven Tor',321,130,true)
 studio.scatter(crag(39,'scar'),scarps,stone,'Shelves curving into the bracken',109,88,true)
 studio.scatter(crag(91,'scree'),scree,stone,'Talus at the verges',56,58,false)
 return {count:[skyline.length,tors.length,scarps.length,scree.length]}
}
