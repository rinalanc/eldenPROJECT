import {Carving,glaze} from '../carve.js'
import {random,TAU} from '../land.js'
import {seq,bead} from './procession-chisel.js'

const {abs,sin,cos,PI}=Math
// Pendant lilies on the path to the tree. The recurved ends and the
// weights of the six stamens are echoed by the lamps on the wain.
const beds=[
  [27.36,118.46,3.13,-2.91],[51.09,116.65,5.13,-.05],[69.16,134.98,4.32,-2.97],
  [77.65,119.09,3.2,-.44],[191.42,162.58,3.21,2.77],[206.12,189.38,3.98,1.32],
  [210.25,220.2,5.02,-2.36],[193.91,212.86,2.87,.57]
]
function lance(g,p,a,h,d,w,c){
 const s=sin(a),f=cos(a),phase=p[0]*.524+p[2]*.752+a*2.9
 const long=d>.54, a1=sin(phase)+.24*cos(a*3.11),rib=glaze(c,0xbdd177,.292)
 // A folded, twisting lance catches the thin sky edge. Angle the tip away
 // from the midrib so the leaves stay legible in profile and from below.
 g.surface(c,long?8:4,long?13:8,(u,v)=>{
   const across=2*u-1,e=abs(across),fold=sin(PI*v),turn=.096*a1+.521*sin(3.37*v+phase)*v
   const width=w*.734*fold**.823*(1.18-.381*v)*(1+.092*sin(v*15+phase)*across)
   const curl=sin(v*PI*.52),shift=a1*d*v*v*.168+d*.045*sin(v*6.1)*fold
   const b=width*across*cos(turn)+shift
   const tip=a1*w*v**6, length=d*(v*.84+.16*curl)-.044*d*e*e*fold
   const y=h*v+(.276*abs(h)+d*.431)*fold+tip+width*(sin(turn)*across-.341*e+.069*sin(v*19.21+phase)*e**3)
   const color=e===0?rib:e===1?glaze(c,0xb6a64b,.193):c
   const light=(.379+.844*v+.194*fold)*(.81+.055*cos(11.5*u)+.091*across+.081*cos(26.4*u+v*1.7))
   return [p[0]+s*length+f*b,p[1]+y,p[2]+f*length-s*b,light,u,v,color]
 })
}
function bell({leaves,petals,gold},p,r,a,color,rng){
 const [x,y,z]=p,bud=rng(.84,1.22),size=r*bud
 const stock=0x6c813d
 for(let j=0;j<6;j++){
   const theta=a+TAU*j/6,height=size*rng(1.21,1.55),spare=.89+.127*(j%2)
   const tint=glaze(color,0x8a1f17,.14+.1*cos(j*3.04))
   // Three inner and three outer petals separate at the bottom.
   petals.surface(tint,r>.182?8:5,r>.182?13:9,(u,v)=>{
     const e=(2*u-1),angle=theta+.68*e*(1-.41*v**4)
     const width=(.074+.878*sin(1.82*v*PI*.5)**.74+.184*sin(v*PI*2)+.257*v**8)*r
     const reach=width*spare*(.926+.086*cos(e*PI))-.017*r*sin(v*12.35)
     const low=height*v-.38*r*e*e*v**3
     const ridge=.043*cos(22*u)+.054*cos(10*u)
     const gold=glaze(tint,0xffda78,.044+.745*v**4+ridge)
     const tone=glaze(gold,0x64140c,.19*(1-v)**2+.078*sin(u*31.1+v*2.2+theta)**2)
     return [x+reach*sin(angle)+.213*r*v*sin(a),y-low,z+reach*cos(angle)+.213*r*v*cos(a),
       (.41+.62*sin(2.4*v)+.38*v)*(.81+.13*cos(11*u)+.07*cos(22*u)),u,v,tone]
   })
   const end=[x+.263*r*sin(theta)+.176*r*sin(a),y-size*rng(1.44,1.89),z+.263*r*cos(theta)+.176*r*cos(a)]
   if(r>.172){
     // Threads and anthers hang off centre as the bells nod.
     const mid=[x+.246*r*sin(theta),y-r*.86,z+.246*r*cos(theta)]
     gold.rod(p,mid,r*.018,0xeaa84c,4)
     gold.rod(mid,end,r*.019,0xffc54d,4)
   }else gold.rod(p,end,r*.021,0xffc54d,4)
   bead(gold,end,r*.074,r*.132,r*.074,0xffcf70,5,4)
   if(j%2===0)lance(leaves,p,theta,-.349*r,.62*r,.14*r,stock)
 }
 bead(leaves,[x,y+.036*r,z],.21*r,.136*r,.21*r,stock)
}
function rise(g,p,d,a,reach,rng){
 const [x,y,z]=p,k=rng(.221,.6),s=sin(a),c=cos(a)
 const stem=t=>{
   const len=reach*t*t*(1-.24*sin(t*5.5)),cross=k*sin(t*5.6)*d*.138
   return [x+len*s+cross*c,y+d*t,z+len*c-cross*s]
 }
 g.leaves.tube(seq(18,t=>[...stem(t),(.034-.021*t)*d,.41+t*.65]),0x556131,7)
 for(let j=0;j<12;j++){
   const t=.07+.036*j,b=a+j*2.37,h=d*(t-.05)*rng(.62,1.34)
   const color=glaze(0x33562e,0x88a340,rng(.16,.62))
   lance(g.leaves,stem(t),b,h,d*rng(.25,.423)*(1-t),d*rng(.043,.072),color)
 }
 const amount=d>3.44?6:3,glazeColor=glaze(0xb63415,0xff8c19,rng(.19,.61))
 for(let j=0;j<amount;j++){
   const t=.809+j*.178/amount,b=a+j*2.29,q=sin(b),v=cos(b)
   const [u,h,w]=stem(t),l=d*rng(.149,.213),m=rng(.05,.124)*d
   const arc=f=>[u+l*f*q,h+m*sin(2.671*f),w+l*f*v]
   g.leaves.tube(seq(8,f=>[...arc(f),d*(.012-.006*f),.86+.181*f]),0x697a35,5)
   bell(g,arc(1),d*rng(.063,.098),b,glazeColor,rng)
 }
 for(let j=0;j<9;j++){
   const h=d*rng(.044,.231),q=rng(.121,.26)*d
   lance(g.leaves,stem(.98+.022*rng()),a+2.37*j,h,q,.031*d,glaze(0x526a39,0xb9aa3d,rng(.06,.53)))
 }
}
export function makePlace({land,south,studio,camera,nav}){
 const gold=studio.material('lily-pollen',{kind:'gold',side:2,emissive:0xff812a,emissiveIntensity:.465})
 const silk=studio.material('lily-silk',{kind:'cloth',hatch:.864,side:2,emissive:0xff6612,emissiveIntensity:.058})
 const plants=[]
 for(let i=0;i<beds.length;i++){
   const [x,z,h,a]=beds[i],rng=random(2931+71*i),y=land.heightAt(x,z)
   const g={leaves:new Carving(),petals:new Carving(),gold:new Carving()}
   for(let j=0;j<5;j++){
     const b=j*2.395+a,l=j?rng(1.01,2.94):0
     const u=x+sin(b)*l,v=z+cos(b)*l,e=land.heightAt(u,v)
     const d=j?h*rng(.283,.667):h
     if(south.path(u,v)<3.69+d*.247||!nav.clear(u,v,.217))continue
     rise(g,[u,e-.093,v],d,a+rng(-.98,1.02),d*rng(.077,.185),rng)
     if(d>3.04)nav.trunk(u,v,.108,d*.56,e-.06)
   }
   const crops=[]
   for(const [patch,mat,label,cast] of [[g.leaves,'leaf','sword leaves',true],[g.petals,silk,'the little flames',true],[g.gold,gold,'pollen',false]]){
     const mesh=studio.mount(patch,mat,'Crown lilies · '+label,124+6*h,cast)
     if(mesh)crops.push(mesh)
   }
   plants.push({x,y,z,crops})
 }
 studio.flows.push((dt,t)=>{
   for(const {x,y,z,crops} of plants){
     const a=.019*sin(1.57*t-.24*z)+.011*sin(t*2.071+x*.61)
     const b=.014*sin(1.21*t+.21*x)
     for(const m of crops){
       if(!m.visible)continue
       m.matrix.set(1,a,0,-a*y, 0,1,0,0, 0,b,1,-b*y, 0,0,0,1)
       m.matrixWorldNeedsUpdate=true
     }
   }
 })
}
