import {Carving,glaze} from '../carve.js'
import {random,noise,TAU} from '../land.js'
import {ease,roads,zone,path,courts} from './chart.js'
const {sin,cos,abs,max,min,floor,atan2,hypot}=Math

// What remains of the first causeway. It was paved crosswise and
// quarried differently on each bank, with repairs of grey water stone.
// Each fragment is individually bedded against the triangles of the moor.
const palettes={
  king:[0x44362a,0x897966,0xb2a582],
  willow:[0x413322,0x94714a,0xc5a472],
  drowned:[0x303631,0x767d74,0x9f9274],
  wyrm:[0x282022,0x653e35,0x987261],
  whale:[0x36302b,0x676d62,0xb1a892],
  moon:[0x2b2e31,0x716b62,0xa4a39b]
}
const earth={king:0x9e8667,willow:0xae804a,drowned:0x968677,wyrm:0x9e6d51,whale:0x948374,moon:0x928471}
export function makeSetts({south,studio}) {
 const ground=south.surface,r=random(8284),packs=new Map()
 function batch(x,z){
   const index=floor(x/51)*512+floor(z/51)
   if(!packs.has(index))packs.set(index,new Carving())
   return packs.get(index)
 }
 function piece(x,z,angle,w,d,h,ink,cut=false,votive=false){
   const shape=batch(x,z),n=shape.count
   const c=cos(angle),s=sin(angle)
   const k=cut?7:5
   const hue=r(cut?.82:.68,cut?1.082:.98)
   // The crown of an old sett takes a thin wash of the road's earth.
   // Black basalt ink on orange clay reads as square holes in motion.
   const dust=cut?earth[zone(x,z).id]:null
   const tint=cut?glaze(ink,dust,.46+.32*noise(x*.36,z*.47,135)):ink
   const middle=cut?glaze(ink,dust,.24+.32*noise(x*.63,z*.78,662)):ink
   // Stones polished by passing hooves lie almost flush down the middle.
   h*=.197+(votive?0:.57*ease(1.55,3.78,path(x,z)))
   const flat=cut?.746:.72
   const crown=ground(x,z)
   const offsets=cut?[[-.84,-.77],[-1,.42],[-.45,.98],[.61,.872],[1,.28],[.73,-.76],[-.176,-1]]:null
   for(let i=0;i<k;i++) {
      const a=i*TAU/k
      const u=(cut?offsets[i][0]:cos(a))*w*r(.81,1.04)
      const v=(cut?offsets[i][1]:-sin(a))*d*r(.88,1.063)
      const dx=c*u+s*v,dz=c*v-s*u
      const top=r(cut?.47:.57,1.15)
      const q=ground(x+dx,z+dz)
      const l=n+i*2,j=n+((i+1)%k)*2
      shape.vertex(x+dx,q-.014,z+dz,tint,(cut?.645:.28)*hue,0,0)
      // Only portions of the face still stand proud of the silt.
      const sink=cut?.017*ease(.386,.772,noise((x+dx)*3.88,(z+dz)*3.12,861)):0
      shape.vertex(x+dx*flat,ground(x+dx*flat,z+dz*flat)+h*top-sink,z+dz*flat,tint,hue*(cut?.86+.295*top:.91*top),x+dx,z+dz)
      shape.f.push(l,j,l+1,l+1,j,j+1,l+1,j+1,n+2*k)
   }
   shape.vertex(x,crown+h*r(.93,1.09),z,middle,hue,x,z)
 }
 function causeway(route,x,z,yaw,density,pal,offset=0){
   const c=cos(yaw),s=sin(yaw)
   const height=ground(x,z)
   for(let j=-3;j<=3;j++){
     if(r()>density*(1-.08*abs(j)))continue
     const u=(j+offset)*.649+r(-.092,.096),v=r(-.084,.094)
     const a=x+c*u+s*v,b=z-s*u+c*v
     if(abs(height-ground(a,b))>.36)continue
     const ink=glaze(pal[0],r()<.25?pal[2]:pal[1],r(.46,.82))
     piece(a,b,yaw+r(-.252,.275),r(.25,.35),r(.212,.29),r(.019,.06),ink,true,route==='votive')
   }
 }
 for(const [route,list] of Object.entries(roads)) {
   const grand=route==='highroad'||route==='midway'||route==='brim'
   for(let i=0;i<list.length-1;i++) {
     const [x,z]=list[i],[u,v]=list[i+1],y=ground(x,z)
     if(z<56)continue
     const yaw=atan2(u-x,v-z),c=cos(yaw),s=sin(yaw)
     const near=zone(x,z),pal=palettes[near.id]
     if(near.d<29&&near.id==='drowned'&&abs(x)<2.1)continue
     const moss=noise(x*.093,z*.091,973)
     const base=ease(grand?.36:.683,.965,moss)
     if(base>.028&&near.d>35&&hypot(x-u,z-v)>.91){
       const den=base*(grand?.861:.68)
       causeway(route,x,z,yaw,den,pal)
       causeway(route,x+(u-x)*.447,z+(v-z)*.447,yaw,den*.91,pal,.374)
     }
     const fragments=floor(.81+3.2*noise(x*.31,z*.31,1178))
     for(let j=0;j<fragments;j++){
       const edge=r()<.71
       const off=(edge?r(1.57,3.25):r(-.68,1.03))*(r()<.5?1:-1)
       const drift=r(-.8,.811)
       const a=x+c*off+s*drift,b=z-s*off+c*drift
       const dist=path(a,b)
       if(dist<1.7&&edge||abs(ground(a,b)-y)>.63)continue
       const group=floor(r(1,5)),theme=glaze(pal[0],r()<.38?pal[2]:pal[1],r(.27,.96))
       for(let t=0;t<group;t++){
         const radius=t?r(.029,.086):r(.043,edge?.206:.118)
         const h=min(edge?.12:.035,radius*r(.3,.76))
         piece(a+r(-.32,.32),b+r(-.28,.29),yaw+r(-1.64,1.64),radius,radius*r(.58,.97),h,theme)
       }
     }
   }
 }
 // Approach flags stop short of the threshold so that the actual court
 // paving and steps can take over without coincident surfaces.
 for(const site of courts) {
   if(site.id==='drowned'||site.id==='moon')continue
   const pal=palettes[site.id]
   for(let i=0;i<19;i++)causeway('votive',site.x,site.z-27.28+.59*i,0,r(.13,.72)*(1-i/25),pal,i%2*.31)
 }
 // Road metalling between the two flanking lights. Layer old paired
 // bands by the arch and let them break up towards the two approaches.
 for(let i=0;i<62;i++){
   const z=17.36+i*.578,age=ease(15,29,z)*ease(54,46,z)
   const ridge=ease(5.4,.8,abs(41-z))
   const strength=(.23+.41*noise(116,z*.209,304))*(.27+.73*age)+.58*ridge
   causeway('gate',.114*sin(z*.66),z,.043*sin(.77*z),strength,palettes.king,(i%2)*.33-.165)
   for(let n=0;n<5;n++){
      const x=r()<.38?r(-2.48,2.48):r(2.1,3.76)*(r()<.5?1:-1)
      const w=r(.033,.157)
      piece(x,z+r(-.26,.26),r(-.88,1.3),w,w*r(.56,1.0),w*r(.34,.68),glaze(0x483d2d,0xb6a78b,r()))
   }
 }
 const stones=[]
 for(const body of packs.values()){
   const mesh=studio.mount(body,'stonework','Old road, scattered rut stones',43,false)
   if(mesh?.geometry)stones.push(mesh.geometry)
 }
 south.gripY=shoeLevel(stones,south.heightAt)
}

// Only hooves need to read these few centimetres of relief. Keeping
// this separate from the road surface prevents a cobble from moving
// the whole horse, its passenger and the camera. Index the same GPU
// vertices once, then test only triangles in the current metre.
function shoeLevel(stones,soil) {
 const cells=new Map()
 for(let k=0;k<stones.length;k++){
   const g=stones[k],p=g.attributes.position.array,t=g.index.array
   for(let i=0;i<t.length;i+=3){
     const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
     const x0=floor(min(p[a],p[b],p[c])),x1=floor(max(p[a],p[b],p[c]))
     const z0=floor(min(p[a+2],p[b+2],p[c+2])),z1=floor(max(p[a+2],p[b+2],p[c+2]))
     for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
       const id=x*1024+z
       let l=cells.get(id)
       if(!l)cells.set(id,l=[])
       l.push(k,i)
     }
   }
 }
 return function height(x,z){
   let y=soil(x,z)
   const l=cells.get(floor(x)*1024+floor(z))
   if(!l)return y
   for(let j=0;j<l.length;j+=2){
     const g=stones[l[j]],i=l[j+1],p=g.attributes.position.array,t=g.index.array
     const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
     const xx=x-p[a],zz=z-p[a+2]
     const dx=p[b]-p[a],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ez=p[c+2]-p[a+2]
     const det=dx*ez-ex*dz
     if(abs(det)<1e-10)continue
     const u=(xx*ez-zz*ex)/det
     if(u<0||u>1)continue
     const v=(zz*dx-xx*dz)/det
     if(v>=0&&v+u<=1)y=max(y,p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v)
   }
   return y
 }
}
