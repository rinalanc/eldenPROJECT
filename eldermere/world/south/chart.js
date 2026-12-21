// Survey of the southern road. Positive world Z runs away from the old gate.
// The fine traces serve the travel map, field texture, planting and bridle paths.
const {max,min,sqrt,hypot,abs,sin,cos,floor}=Math
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const lerp=(a,b,t)=>a+(b-a)*t
export function ease(a,b,x){let v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
export const courts=[
 ['king','The Weeping King',-154,3,184,'Offer a tear',.26],
 ['willow','The Lantern Tree',154,10,184,'Release the lights',.30],
 ['drowned','The Sunken See',0,1,302,'Ring the drowned bell',.258],
 ['wyrm','The Cinder Spire',-160,18,414,'Wake the wyrm',.354],
 ['whale','The Whale Road',160,11,414,'Sing to the deep',.37],
 ['moon','The Last Stair',0,42,552,'Mend the moon',.35]
].map(([id,title,x,y,z,verb,pitch])=>({id,title,x,y,z,verb,pitch}))
export const sites=Object.fromEntries(courts.map(c=>[c.id,c]))
export function zone(x,z) {
 let best=Infinity,k
 for(let i=0;i<courts.length;i++){const p=courts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<best){best=d;k=p}}
 return {id:k.id,x:k.x,y:k.y,z:k.z,d:sqrt(best)}
}
const bends={
 gate:[[0,0],[0,16],[0,41],[0,57],[0,76],[0,96]],
 midway:[[0,96],[-3,129],[5,160],[4,181],[-6,210],[1,238],[0,258],[0,274]],
 king:[[0,96],[-25,105],[-62,104],[-88,118],[-99,144],[-117,155],[-128,156],[-154,156]],
 willow:[[0,96],[26,110],[54,125],[78,129],[105,149],[117,155],[128,156],[154,156]],
 tears:[[-154,156],[-180,156],[-198,157],[-212,185],[-200,216],[-167,237],[-132,244],[-104,263]],
 saints:[[154,156],[180,156],[202,158],[218,182],[207,211],[175,234],[137,252],[104,263]],
 brim:[[-104,263],[-76,271],[-47,267],[-26,274],[0,274],[26,274],[57,269],[78,259],[104,263]],
 cinders:[[-104,263],[-112,290],[-139,314],[-135,346],[-119,365],[-122,380],[-134,386],[-160,386]],
 argent:[[104,263],[126,282],[128,313],[103,349],[112,376],[134,386],[160,386]],
 bracken:[[-104,263],[-70,301],[-54,343],[-35,370],[0,371],[33,369],[66,346],[63,316],[77,282],[104,263]],
 highroad:[[0,371],[7,404],[-6,444],[-1,478],[0,506],[0,524]],
 ember:[[-160,386],[-186,386],[-205,399],[-205,431],[-185,457],[-137,472],[-104,501],[-66,526],[-26,524],[0,524]],
 ivory:[[160,386],[186,386],[212,403],[208,437],[180,457],[134,462],[112,494],[75,505],[43,520],[26,524],[0,524]]
}
// Keep sharp fork junctions fixed and soften intervening turns.
function trace(p) {
 const out=[]
 for(let i=0;i<p.length-1;i++) {
  const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)]
  const n=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/1.48)
  for(let j=0;j<n;j++){
   let t=j/n,k=t*t*(3-2*t),v=t*(1-t)
   out.push([0,1].map(l=>lerp(b[l],c[l],k)+.405*v*((1-t)*(c[l]-a[l])-t*(d[l]-b[l]))))
  }
 }
 out.push(p.at(-1).slice())
 return out
}
export const roads=Object.fromEntries(Object.entries(bends).map(([id,list])=>[id,trace(list)]))
const grid=new Map(), cell=24, index=(x,z)=>floor(x/cell)*256+floor(z/cell)
for(const road of Object.values(roads)) {
 for(let i=1;i<road.length;i++) {
  const [x,z]=road[i-1],dx=road[i][0]-x,dz=road[i][1]-z
  const seg={x,z,dx,dz,q:1/(dx*dx+dz*dz)}
  const id=index(x,z)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const key=id+a*256+b
   if(!grid.has(key))grid.set(key,[])
   grid.get(key).push(seg)
  }
 }
}
// A value of 20 is already on open heath. Distances below that are exact.
export function path(x,z){
 const local=grid.get(index(x,z))
 let best=400
 if(local)for(let i=0;i<local.length;i++){
   const s=local[i],u=x-s.x,v=z-s.z,t=clamp((u*s.dx+v*s.dz)*s.q)
   const dx=u-s.dx*t,dz=v-s.dz*t
   best=min(best,dx*dx+dz*dz)
 }
 return sqrt(best)
}
export function breadth(z){
 return 8+242*ease(18,114,z)+4*sin(z*.086)+3*cos(z*.151)-92*ease(450,607,z)
}
export function depth(x){return 598-7.6*cos(x*.069)+4*sin(x*.043)-16*ease(104,193,abs(x))}
export function rim(x,z){return min(breadth(z)-abs(x),depth(x)-z)}
export function inside(x,z){return z>=11&&rim(x,z)>1.4}
export function mask(x,z){return ease(10,19,z)*ease(23,10,abs(x))}
