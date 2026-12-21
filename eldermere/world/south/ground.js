import {noise,hash} from '../land.js'
import {ease,clamp,lerp,rim,inside,path,zone,courts,roads} from './chart.js'
const {sin,cos,abs,hypot,min,max,floor,exp}=Math
export const edge=16,xmin=-288,extent=576,length=624
const stride=extent+1
function folds(x,z) {
  // The spine rises from the red clay of the gateway, drops onto a shelf
  // by the flooded town, then lifts in two broad sweeps to the lunar stair.
  const broad=7-6*ease(143,281,z)+13*ease(300,422,z)+28*ease(180,48,hypot(x,z-552))
  const rot=sin(x*.016-z*.013)
  return broad+3.8*rot+1.96*sin(z*.043+x*.019)+4.4*(noise(.018*x,.015*z,711)-.4)
}
export function cut(x,z,y) {
  if(z<7.65||abs(x)>20)return y
  const w=lerp(5.3,8.4,ease(13,20,z))
  const bank=ease(2.6,14,abs(x))
  return lerp(y, 1.5*ease(9,20,z)+bank*(2.4+3.8*noise(x*.19,z*.19,813)),
    ease(7.65,14.15,z)*ease(w+8,w,abs(x)))
}
function surveyGrid(old) {
 const heights=new Float32Array(stride*(length+1))
 const paths=new Float32Array(heights.length)
 const ranges=new Float32Array(heights.length)
 const owner=new Uint8Array(heights.length)
 for(let j=0;j<=length;j++){
  const z=j+edge
  for(let i=0;i<=extent;i++){
    const x=i+xmin,n=i+j*stride,r=rim(x,z)
    const d=path(x,z)
    paths[n]=d
    let sq=Infinity,k=0
    for(let t=0;t<courts.length;t++){
      const c=courts[t],v=(c.x-x)**2+(c.z-z)**2
      if(v<sq){sq=v;k=t}
    }
    const near=ranges[n]=Math.sqrt(sq),c=courts[k]
    owner[n]=k
    if(near<=42.3) {heights[n]=c.y;continue}
    const a=noise(x*.02,z*.021,271),b=noise(x*.071,z*.063,391)
    const layer=noise(x*.14,z*.15,273)-.51, fleck=noise(x*.47,z*.47,61)-.5
    let h=folds(x,z)
    const chute=lerp(1.5,6.4,ease(20,42,z))+6.3*ease(41,67,z)-4.9*ease(68,102,z)
    const portal=ease(98,58,z)*ease(36,11,abs(x))
    h=lerp(h,chute,portal)
    // The road is pressed into the moor. A very low crown remains between
    // the two cart tracks, with the base ramp smooth for a galloping horse.
    const hags=(a-.36)*7.2+(b-.38)*3.4+.7*layer+.32*fleck
    const scoop=ease(27,9,hypot(x-105,z-289))
    const scar=4.7*ease(.32,.96,noise(x*.027,z*.031,1121))*ease(9,23,d)*(1-.94*scoop)
    const shoulder=ease(2.8,17,d)
    h+=shoulder*((1-.8*scoop)*hags+scar)+.153*layer*ease(2,6,d)+.096*fleck*ease(2,4,d)
    h+=.031*fleck+.038*ease(2.7,0,d)
    h+=portal*ease(4.3,17,abs(x))*(5.7+4.1*b)
    const bowl=ease(391,460,z)*ease(590,516,z)*ease(151,228,x)
    const sky=(1-.91*ease(62,28,abs(x+3))*ease(589,606,z))*(1-.39*bowl)
    const wall=ease(16,-10,r)*sky
    const far=ease(-5,-35,r)*sky
    h+=wall*(6.7+7.8*a+3.3*b+4*layer)*ease(20,51,z)+
       far*(12+23*noise(x*.038,z*.037,1147)+8*b+2*fleck)
    // The clefts beyond the two side valleys line up with the saddle
    // above the gate. The whale and wyrm can be seen against the sky,
    // beyond the playable wall, while staying high on either flank.
    const col=ease(452,509,z)*ease(68,24,abs(abs(x)-.444*(z-53)))*ease(14,-7,r)
    h=lerp(h,7+12*a+3.4*b,col)
    h=lerp(c.y,h,ease(42.3,90,near))
    if(z<44)h=lerp(old(x,16),h,ease(16,20+17*ease(3,21,abs(x)),z))
    heights[n]=h
  }
 }
 return {heights,ranges,owner,paths,stride}
}

export function makeMarchLand(old,grid=surveyGrid(old)) {
 const {heights}=grid
 const supports=[]
 function surface(x,z) {
   const i=clamp(floor(x-xmin),0,extent-1),j=clamp(floor(z-edge),0,length-1)
   const n=i+j*stride,fx=clamp(x-xmin-i),fz=clamp(z-edge-j)
   const y=heights
   return fx+fz<=1? y[n]*(1-fx-fz)+y[n+1]*fx+y[n+stride]*fz :
    y[n+stride+1]*(fx+fz-1)+y[n+1]*(1-fz)+y[n+stride]*(1-fx)
 }
 function heightAt(x,z) {
   const h=surface(x,z)
   for(const f of supports){const v=f(x,z,h);if(v!=null)return v}
   return h
 }
 return {surface, heightAt, support:f=>supports.push(f),path,zone,inside,roads,grid}
}
