import * as THREE from 'three'
import {Carving,glaze,ring} from './carve.js'
import {PI,TAU,random,hash,mix} from './land.js'
export {glaze,PI,TAU,random,hash,mix}
export const iron=0x34292a, pitch=0x291f21, oak=0x593b2e, lime=0xb29777
export const masonry=0x8a7863, gilt=0xca9855, brass=0x956433
const brushes={
  wall:'cityAshlar',trim:'cityStone',tile:'cityRoof',peak:'citySpire',
  oak:'cityOak',metal:'cityIron',gilt:'cityBrass',glass:'cityGlass',wax:'cityLamp',
  wet:'cityWet',setts:'cityPavers',leaf:'leaf',cloth:'cloth'
}
const labels={wall:'masonry',trim:'carved stone',tile:'slate',peak:'leadwork',
  oak:'joinery',metal:'wrought iron',gilt:'brasswork',glass:'glass',wax:'rushlights',
  wet:'rainwater',setts:'setts',leaf:'leaves',cloth:'cloth'}
const keys=Object.keys(brushes)
export function batch(){
  const b={}
  for(const id of keys)b[id]=new Carving()
  b.lamps=[]
  return b
}
export function stamp(b,a,x,y,z,turn=0,scale=1){
  for(const part of keys)if(a[part].count)b[part].append(a[part],x,y,z,turn,scale)
  if(a.lamps.length){
    const sin=Math.sin(turn),cos=Math.cos(turn)
    for(const [u,v,w,rot,size] of a.lamps)b.lamps.push([x+(u*cos+w*sin)*scale,y+v*scale,z+(w*cos-u*sin)*scale,rot+turn,scale*size])
  }
}
export function bake(state,b,name,range,cast=true){
  const {studio}=state
  for(const id of keys){
    const carving=b[id]
    if(!carving.count)continue
    const kind=brushes[id]
    const brush=kind.startsWith('city')?studio.material(kind,{kind,side:THREE.DoubleSide}):kind
    const solid=cast&&id!=='wax'&&id!=='glass'&&id!=='setts'&&id!=='wet'
    const far=id==='leaf'?47:id==='gilt'?63:range
    studio.mount(carving,brush,name+' · '+labels[id],Math.min(range,far),solid)
  }
}
// The front of each workshop is positive Z. Profiles are cut into that
// plane before the whole structure is turned to face its street.
export function panel(b,x0,x1,y0,y1,z,color,l=1,t=.8){
  if(x1-x0<.0001||y1-y0<.0001)return
  b.quad([x0,y0,z,l],[x1,y0,z,l],[x1,y1,z,t],[x0,y1,z,t],color)
}
export function beam(b,x0,y0,x1,y1,z,w,d,color=oak,l=1){
  const dx=x1-x0,dy=y1-y0,k=.5*w/Math.hypot(dx,dy),a=dy*k,f=dx*k
  const front=z+d*.5,back=z-d*.5
  const p=[x0-a,y0+f,front,.83,4,0],q=[x0+a,y0-f,front,.92,5,0]
  const r=[x1+a,y1-f,front,.9,5,1],s=[x1-a,y1+f,front,.74,4,1]
  b.quad(p,q,r,s,color,l)
  b.quad([x0-a,y0+f,back,.39],p,s,[x1-a,y1+f,back,.32],color,l)
  b.quad([x1+a,y1-f,back,.34],r,q,[x0+a,y0-f,back,.41],color,l)
}
export function sill(b,x,y,z,w,h,d,color=lime,l=1) {
  const u=w/2,v=d*.5
  b.quad([x-u,y-h*.5,z-v,.42],[x+u,y-h*.5,z-v,.42],
    [x+u,y-h*.5,z+v,.67],[x-u,y-h*.5,z+v,.67],color,l)
  b.quad([x-u,y-h*.5,z+v,.72],[x+u,y-h*.5,z+v,.72],
    [x+u,y+h*.5,z+v],[x-u,y+h*.5,z+v],color,l)
  b.quad([x-u,y+h*.5,z+v],[x+u,y+h*.5,z+v],
    [x+u,y+h*.5,z-v,.62],[x-u,y+h*.5,z-v,.62],color,l)
  for(const s of [-1,1]){
    const xx=x+s*u
    b.quad([xx,y-h*.5,z-v,.43],[xx,y-h*.5,z+v,.68],
      [xx,y+h*.5,z+v],[xx,y+h*.5,z-v,.58],color,l)
  }
}
// A round or equilateral pointed opening. A wider surround continues
// the same arch concentrically along the jamb and across the keystone.
export function curve(x,y,r,h,z,a,g=0){
  const u=Math.cos(a),v=Math.sin(a)
  if(h<=r+.0001)return [x+(r+g)*u,y+(h+g)*v,z]
  const b=(h*h-r*r)/(2*r)
  const q=Math.acos(b/(r+b))
  const k=(a<=PI*.5?a:PI-a)*q*2/PI
  return [x+Math.sign(u)*((r+b)*Math.cos(k)-b)+g*u,y+(r+b)*Math.sin(k)+v*g,z]
}
export function archedTop(u,r,h) {
  const b=Math.max(0,(h*h-r*r)/(2*r))
  return Math.sqrt(Math.max(0,(r+b)**2-(Math.abs(u)+b)**2))*Math.min(1,h/r)
}
export function archFace(b,x,y,z,r,spring,h,color,light=.78,n=12) {
  const points=[[x-r,y,z,light],[x+r,y,z,light]]
  for(let i=0;i<=n;i++)points.push([...curve(x,y+spring,r,h,z,i*PI/n),light*.611])
  b.face(points,color)
}
export function disk(b,x,y,z,r,h,color,n=12,l=1) {
  b.face(ring(n,a=>[x+r*Math.cos(a),y+h*Math.sin(a),z,.88+.117*Math.sin(a)]),color,l)
}
export function band(b,x,y,z,r,width,d,color,n=12,phase=0,fade=1){
  let a=phase
  for(let i=1;i<=n;i++){
    const t=phase+i*TAU/n
    const at=(u,h,z0)=>[x+Math.cos(u)*h,y+Math.sin(u)*h,z0,.82+.146*Math.sin(u)]
    const p=at(a,r,z),q=at(t,r,z),w=r-width
    b.quad(p,q,at(t,w,z),at(a,w,z),color,fade)
    if(d>0)b.quad(at(a,r,z-d),at(t,r,z-d),q,p,color,fade*.67)
    a=t
  }
}
export function strip(b,points,tint,shade=1){
  for(let i=1;i<points.length;i++)b.quad(points[i-1][0],points[i][0],points[i][1],points[i-1][1],tint,shade)
}

// Corners of a course of stone. Their two clipped edges catch light
// along the sill without a field of parallel white bevels.
export function block(part,cx,bottom,z,w,h,d,tint,seed=0,intensity=1){
  const x=cx-w*.5,m=x+w,y=bottom+h,b=z-d
  const slope=(hash(seed,17)-.5)*.065
  const a=.017+.093*hash(seed,21)
  const g=.008+.036*hash(seed,13),u=z-a*.432
  const p=[x+a,bottom+.014,z,.757]
  const q=[m-g,bottom,z,.833]
  const r=[m-a*.526,y-g,z+slope,.968]
  const s=[x+g,y-.018,u,.93]
  const left=[x,bottom+.016,b,.441],right=[m,bottom,b,.513]
  const back=[x,y,b,.743],corner=[m,y-g*.5,b,.71]
  part.quad(p,q,r,s,tint,intensity)
  part.quad(r,q,right,corner,tint,.667*intensity)
  part.quad(left,p,s,back,tint,.516*intensity)
  part.quad(s,r,corner,back,tint,intensity)
  part.quad(p,left,right,q,tint,.48*intensity)
}
export function rubble(b,x0,x1,bottom,top,z,seed,stone=lime){
  const next=random(762+seed*34)
  let y=bottom,k=0
  while(y<top-.046){
    const h=Math.min(top-y,next(.273,.457))
    let x=x0
    while(x<x1-.014){
      const remaining=x1-x
      const d=remaining>1.03?next(.532,.838):remaining
      const t=next(.061,.179)
      block(b.trim,x+d*.5,y,z+t,d+.059,h+.036,t+.029,
        glaze(masonry,stone,next(.131,.96)),seed+53*k,next(.701,1.019))
      k++
      x+=d
    }
    y+=h
  }
}

export function jambUV(part,start,x,sign,w){
  for(let i=start;i<part.count;i++){
    const u=(part.p[i*3]-x)*sign/w
    part.uv[i*2]=4+Math.max(0,Math.min(1,u))
    part.uv[i*2+1]=part.p[i*3+1]
  }
}
