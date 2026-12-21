import {wax} from './lamp-ink.js'
import {earthenPass} from './soil.js'
import {makeSetts} from './setts.js'
import {Box3,BufferAttribute,BufferGeometry,Float32BufferAttribute,Sphere,Vector3} from 'three'
import {Carving,glaze} from '../carve.js'
import {hash,noise} from '../land.js'
import {ease,clamp,courts} from './chart.js'
import {edge,xmin,extent,length} from './ground.js'
const {min,abs,hypot,sin}=Math
const tones=[
 [0x323b30,0x78804d,0x9c8c68],[0x4b3924,0xb09137,0xc1925d],
 [0x253d3b,0x636f5a,0x988567],[0x392828,0x7d3824,0x916352],
 [0x293e45,0x82906d,0xa38966],[0x37404e,0x72868a,0x9d9483]
]
export function makeMoor({studio,south}) {
 const g=studio.material('south-earth',{kind:'ground',map:studio.material('ground').map,hatch:.568,scale:2.38})
 // Shade two wheel ruts in metric space. Each triangle interpolates
 // distance to the same route used by the guide. A torn edge and
 // islands of regrowth keep the road from reading as a painted ribbon.
 const cut=g.onBeforeCompile
 g.onBeforeCompile=(p,...rest)=>{
   cut(p,...rest)
   p.vertexShader='attribute vec2 bridle; varying vec2 vTrack;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTrack=bridle;')
   p.fragmentShader=p.fragmentShader.replace('float style=inkStyle.x*','float style=mix(.94,inkStyle.x,smoothstep(16.,42.,vInkWorld.z))*')
   p.fragmentShader='varying vec2 vTrack;\n'+p.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float landSmall=texture2D(map,vMapUv*vec2(2.37,1.61)+.233).r-.831;
     float landLarge=texture2D(map,vMapUv*.162).g-.839;
     float landDry=clamp(.54+1.53*landSmall+.936*landLarge,0.,1.);
     float track=vTrack.x+.172*landSmall+.634*landLarge;
     float seam=abs(track-1.136+.124*landLarge+.051*landSmall);
     float wear=(1.-smoothstep(.086,.402,seam))*vTrack.y;
     float grass=(1.-smoothstep(.23,.97,track))*(.67-1.32*landLarge)*vTrack.y;
     diffuseColor.rgb*=mix(vec3(1.), vec3(.51,.787,.464),clamp(grass,0.,.89));
     diffuseColor.rgb*=vec3(1.)-vec3(.34,.29,.276)*wear*(1.-.69*landDry);
     diffuseColor.rgb*=1.+(.243*landSmall+.48*landLarge)*smoothstep(16.,24.,vInkWorld.z);
     diffuseColor.rgb+=vec3(.053,.043,.026)*vTrack.y*(1.-smoothstep(.012,.083,abs(seam-.349)))*landDry;
   `)
   wax(p,'turf')
 }
 g.customProgramCacheKey=()=> 'eldermere-heath-4'
 const name='Peat banks of the Long South'
 if(south.tiles){
   for(const tile of south.tiles){
     const shape={count:tile.position.length/3,geometry:()=>restore(tile)}
     const mesh=studio.mount(shape,g,name,Infinity,false)
     mesh.geometry.setAttribute('bridle',new BufferAttribute(tile.bridle,2))
   }
   delete south.tiles
 }else{
   for(const {body,normal,tracks} of terrain(south.grid)){
     const mesh=studio.mount(body,g,name,Infinity,false)
     mesh.geometry.attributes.normal.array.set(normal)
     mesh.geometry.setAttribute('bridle',new Float32BufferAttribute(tracks,2))
   }
 }
 // The sett index captures the live ground function, including supports
 // that will be registered later by the flooded town and the moon stair.
 makeSetts({south,studio})
}

// Only plain numbers and typed arrays cross the worker boundary. Bounds
// come from the very same geometry pass as the synchronous fallback.
export function surveyMoor(grid) {
 const tiles=[]
 for(const {body,normal,tracks} of terrain(grid)){
   const g=body.geometry(),a=g.attributes
   a.normal.array.set(normal)
   tiles.push({
     position:a.position.array,color:a.color.array,uv:a.uv.array,normal:a.normal.array,
     index:g.index.array,bridle:new Float32Array(tracks),
     low:g.boundingBox.min.toArray(),high:g.boundingBox.max.toArray(),
     centre:g.boundingSphere.center.toArray(),radius:g.boundingSphere.radius
   })
 }
 return tiles
}

function restore(tile) {
 const g=new BufferGeometry()
 g.setAttribute('position',new BufferAttribute(tile.position,3))
 g.setAttribute('color',new BufferAttribute(tile.color,3))
 g.setAttribute('uv',new BufferAttribute(tile.uv,2))
 g.setIndex(new BufferAttribute(tile.index,1))
 g.setAttribute('normal',new BufferAttribute(tile.normal,3))
 g.boundingBox=new Box3(new Vector3().fromArray(tile.low),new Vector3().fromArray(tile.high))
 g.boundingSphere=new Sphere(new Vector3().fromArray(tile.centre),tile.radius)
 return g
}

function* terrain({heights:h,ranges,owner,paths,stride}) {
 // Area weighted vertex normals from one height field also agree at the
 // outer edge of each tile. The surface function interpolates the same
 // diagonal, including the steep shoulders where the old dirt path turns.
 for(let j=0;j<length;j+=78) for(let i=0;i<extent;i+=72) {
   const body=new Carving(),normal=[],tracks=[]
   const w=min(extent-i,72),l=min(length-j,78)
   for(let r=0;r<=l;r++) for(let k=0;k<=w;k++) {
     const a=i+k,b=j+r,x=xmin+a,z=edge+b,n=a+stride*b,y=h[n]
     const nx=(h[a>0?n-1:n]-h[a<extent?n+1:n])*.5
     const nz=(h[b>0?n-stride:n]-h[b<length?n+stride:n])*.5
     const slope=hypot(nx,nz),scale=1/Math.sqrt(1+slope*slope)
     normal.push(nx*scale,scale,nz*scale)
     const q=noise(x*.174,z*.151,219),s=noise(x*.048,z*.052,84)
     const fleck=noise(x*.59,z*.65,119),f=hash(x,z,128)
     const [lo,hi,clay]=tones[owner[n]]
     const weight=ease(116,39,ranges[n])*.97
     const v=courts[owner[n]],az=z-v.z
     const d=min(paths[n],hypot(x-v.x,az-clamp(az,-28,-14)))
     tracks.push(d,ease(18,47,z)*ease(24,43,ranges[n])*(.69+.31*sin(x*.36+z*.15)))
     const broken=clamp(s*.47+q*.31+.28*fleck)
     const t=ease(16,54,z)
     let grass=glaze(0x263c2a,0xa09752,broken)
     if(weight>0)grass=glaze(grass,glaze(lo,hi,clamp(.84*broken+.12*q)),weight)
     const grit=glaze(0x443b34,0x93867c,q)
     const spoil=glaze(grass,grit,ease(.34,1.02,slope)*.93)
     const margin=d+q*.8+f*.37-.58
     const track=ease(3.89,1.88,margin)
     const soil=glaze(clay,0xa16b4c,1-weight)
     const fade=ease(.11,1.9,d)
     const weather=glaze(soil,0x3a2e25,.154*s+.28*q+.09*fade)
     const dye=glaze(spoil,weather,track)
     const value=(.66+.39*fleck+.23*f+.15*q+.094*track)*(.7+.3*t)*(1-.25*ease(.41,1.53,slope))
     if(z<45&&abs(x)<25) {
       const [paint,burn]=earthenPass(x,z,dye,value)
       body.vertex(x,y,z,paint,burn,x*.31,-z*.31)
     }else body.vertex(x,y,z,dye,value,x*.31,-z*.31)
   }
   body.skin(0,w,l,true)
   yield {body,normal,tracks}
 }
}
