import {ease,clamp} from './chart.js'
import {xmin,edge,length,extent} from './ground.js'
const {abs,min,max,round,sqrt,exp,cos,sin,PI}=Math

// Underpainting for the open country. The detailed shadow map covers
// the nearest 42 metres. Bake the broad shape of the dales, canopy and
// stone into the ground colour once, so a wood can hold its shadow well
// before the individual branches and moving leaves resolve above it.
export function underprint({south,nav,studio}) {
 const {heights:h,stride}=south.grid
 const bed=new Float32Array(h.length)
 const haze=new Float32Array(h.length)
 const shade=new Float32Array(h.length)
 const near=17,far=32
 function deposit(u,v,width,depth,power,bank){
    const x0=max(0,Math.floor(u-1.42*width)), x1=min(extent,Math.ceil(u+1.42*width))
    const z0=max(0,Math.floor(v-1.42*depth)), z1=min(length,Math.ceil(v+1.42*depth))
    for(let z=z0;z<=z1;z++){
      const dz=((z-v)/depth)**2
      for(let x=x0;x<=x1;x++){
        const d=dz+((x-u)/width)**2
        if(d>=1.99)continue
        const n=x+z*stride
        const opacity=power*(1-d*.5)**2
        bank[n]=max(bank[n],opacity)+min(bank[n],opacity)*.18
      }
    }
 }
 for(const b of nav.footprints?.()??[]){
   const u=b.x-xmin,v=b.z-edge
   if(u<0||v<0||u>extent||v>length||b.rx>21||b.rz>21)continue
   const floor=h[round(u)+round(v)*stride],height=b.hi-floor
   if(b.lo-floor>2.3||height<=.15||height>85)continue
   const mass=clamp(.21*height+.29)
   deposit(u,v,b.rx*1.27+.83,b.rz*1.25+.74,.57*mass,bed)
   const radius=max(b.rx,b.rz)
   const shrub=b.round&&radius<2.25&&height>4.5*radius
   const crown=shrub?min(height*.287,5.86):.45
   // Compass is shared with the raking key in light.js. Broader ink
   // bleeds away from each bole, fading gradually into the grass.
   const lean=min(10,height*.57)
   const reach=shrub?.348:.268
   for(const k of [.24,.624,1]){
     deposit(u+lean*k,v+lean*.65*k,.9+b.rx+crown*(.72+.43*k),.83+b.rz+crown*(.66+.46*k),reach*mass*(1.1-.25*k),haze)
   }
 }
 const offsets=[]
 for(let n=0;n<8;n++){
   const a=n*PI*.25
   for(const d of [3,11,26])offsets.push(round(d*cos(a))+round(d*sin(a))*stride)
 }
 for(let z=0;z<=length;z++)for(let x=0;x<=extent;x++){
   const i=z*stride+x
   let hollow=0,horizon=0
   if(x>=far&&x<=extent-far&&z>=far&&z<=length-far){
     const y=h[i]
     for(let j=0;j<offsets.length;j+=3){
       hollow+=max(0,(h[i+offsets[j]]-y)*.333,(h[i+offsets[j+1]]-y)*.091,(h[i+offsets[j+2]]-y)*.0384)
     }
     const hill=max((h[i-5-3*stride]-y)/6,(h[i-12-8*stride]-y)/14.42,
        (h[i-24-15*stride]-y)/28.3,(h[i-32-21*stride]-y)/38.28)
     horizon=.26*ease(.23,.932,hill)
   }
   const occultation=horizon+.6*min(.53,hollow*.11)+bed[i]+haze[i]
   shade[i]=1-clamp(occultation,0,.749)
 }
 for(const mesh of studio.group.children){
   if(mesh.name!=='Peat banks of the Long South'&&mesh.name!=='Old road, scattered rut stones')continue
   const g=mesh.geometry,p=g.attributes.position.array,c=g.attributes.color.array
   for(let j=0;j<p.length;j+=3){
     const u=p[j]-xmin,z=p[j+2]-edge
     const i=round(u)+round(z)*stride
     const d=1-((1-(shade[i]??1))*ease(16,20,z+edge))
     c[j]*=d
     c[j+1]*=.05+.95*d
     c[j+2]*=.154+.846*d
   }
   g.attributes.color.needsUpdate=true
 }
}
