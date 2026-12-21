import {glaze} from './carve.js'
import {TAU,mix,random} from './land.js'

const {sin,cos,floor,min,max}=Math

// Interpolate through the surveyed forks. The large branches still
// enter at their original centres and the roots meet the old shoreline.
function spline(path,t) {
  const i=min(floor(t),path.length-2),v=t-i
  const a=path[max(i-1,0)],b=path[i],c=path[i+1],d=path[min(i+2,path.length-1)]
  return b.map((y,k)=>y+.5*v*((c[k]-a[k])+v*((2*a[k]-5*y+4*c[k]-d[k])+
    v*(3*(y-c[k])+d[k]-a[k]))))
}

function oldCut(out,surface,axis,t,width,height,phase,depth) {
  // A raised collar of cambium folds over a dark pruning scar. The
  // broken pale edge follows the grain instead of a circular band.
  const rows=[[1.14,-.054,.545,0x67412a],[.916,.027,.817,0x7e4c2f],
    [.773,.054,1.117,0x97603c],[.573,.043,.724,0x694027],
    [.427,.026,.553,0x41291c],[.049,.018,.324,0x271e18]]
  out.surface(0x835331,14,rows.length-1,(u,v,i,j)=>{
    const [r,h,q,col]=rows[j]
    const a=u*TAU+phase
    const f=r*(1+.127*sin(3*a+v)+.052*cos(7*a))
    const dx=cos(a)*width*f,dy=sin(a)*height*f
    const p=surface(axis+dx+.166*dy,t+dy,h*depth)
    return [...p,q*(.879+.181*cos(a+.917)),u,v,col]
  })
}

// The fruit model includes a crooked stem. Join its tip to a spur
// after applying the same rotation and scale as the instanced apple.
export function appleSpur(ctx,branch,fruit,leaf=true){
  // Train the fruit on the outermost spur back over the orchard.
  // Keep a gap between the apple and the head of the sluice gate.
  if(fruit[0]<-58.42&&fruit[0]>-59.55&&fruit[2]>-115.4&&fruit[2]<-113.876&&fruit[1]<4.58){
    fruit[0]+=.244
    fruit[1]+=.31
  }
  const [x,y,z,a,s]=fruit
  const p=[x+s*(.093*cos(a)-.014*sin(a)),y+.145*s,z-s*(.014*cos(a)+.093*sin(a))]
  const mid=branch.slice(0,3).map((v,i)=>mix(v,p[i],.627))
  mid[1]+=.061*s
  ctx.wood.tube([[...branch.slice(0,3),.023*s],[...mid,.017*s],[...p,.008*s]],0x60391c,4)
  if(leaf)ctx.sprigs.push([...mid,a,.439*s])
}

// Lower limbs carry the crop on short, curved spurs. Their tips clear
// the nearest path and leave the waterwheel visible between the trees.
export function orchardArms(ctx,base,t){
  const [x,y,z]=base
  const plans=t===101.39?(x<-50?
    [[2.44,1.62,2.53,.172],[1.75,.95,-.34,.099]]:
    [[-1.92,1.541,-.39,.175],[-2.52,1.876,1.79,.157]]):
    t===124.595?[[2.036,1.39,.61,.156],[.48,1.051,1.483,.084]]:
    t===104.69?[[-1.527,.792,.013,.129]]:
    t===116.87?[[-1.71,1.89,-1.206,.144]]:
    t===151.675?[[1.476,1.61,.782,.137]]:
    t===151.398?[[-1.247,1.226,1.384,.118]]:[]
  const rnd=random(Math.round(t*14817+x*714))
  for(const [u,h,v,r] of plans){
    const point=a=>[x+u*a+.113*sin(a*7.37),
      y+h*(a+.127*sin(5.12*a))+.051*sin(a*9.34),
      z+v*a+.237*sin(a*5.42)]
    const path=Array.from({length:9},(_,i)=>[...point(i/8),r*(1-.911*i/8)])
    ctx.wood.tube(path,0x714328,6)
    for(let i=3;i<=8;i++){
      const q=path[i],a=i*2.27+rnd(-.189,.117),l=rnd(.193,.461)
      const p=[q[0]+l*sin(a),q[1]+rnd(-.104,.274),q[2]+l*cos(a)]
      ctx.wood.rod(q,p,r*.233,0x78421c,4,.012)
      ctx.sprigs.push([...p,a-Math.PI/2,rnd(.527,.911)])
      if(i===6||i===8){
        const radius=rnd(.336,.617)
        ctx.leaves.push([p[0],p[1]+.156,p[2],a,radius,radius*.702,radius,1.196])
      }
      if(i===5||i===8||i===3&&u<0){
        const k=rnd(.751,1.096),f=[p[0]+.093*sin(a),p[1]-.158,
          p[2]-.132*cos(a),a+.501,k,k,k,rnd(1.097,1.597)]
        ctx.apples.push(f)
        appleSpur(ctx,p,f,false)
      }
    }
  }
}

function fruitingWood(ctx,path){
  const p=path[5],q=path[6]
  const forks=[
    [p,[-56.763,3.319,-116.922,.091],[-56.521,3.587,-116.988,.064],
      [-56.316,3.801,-117.164,.046],[-56.144,3.917,-117.058,.032],[-55.854,4.014,-117.106,.009]],
    [q,[-57.023,3.841,-116.93,.081],[-57.238,4.021,-116.723,.061],
      [-57.527,4.144,-116.601,.039],[-57.626,4.173,-116.523,.017],[-57.791,4.05,-116.47,.006]]
  ]
  for(let k=0;k<2;k++){
    const limb=forks[k]
    limb[0]=[...limb[0].slice(0,3),.137]
    ctx.wood.tube(limb,0x714931,7)
    for(let i=2;i<6;i++)ctx.sprigs.push([...limb[i].slice(0,3),i*2.3,.673-i*.047])
    for(let i=0;i<=k;i++){
      const [x,y,z]=limb[3+i]
      const size=.88-.21*i
      const apple=[x-.067,y-.132-i*.109,z+.071*i,i*.867,size,size,size,.971]
      ctx.apples.push(apple)
      appleSpur(ctx,limb[3+i],apple,false)
    }
  }
}

export function appleTrunk(ctx,path,seed,near) {
  const {wood}=ctx
  const rnd=random(seed)
  const phase=rnd(0,TAU)
  const shape=(a,t)=>.091*sin(5*a+.642*t+phase)+.066*cos(8*a-.422*t)+.043*sin(13*a+1.139*t)
  const at=(a,t,relief=0)=>{
    const [x,y,z,r]=spline(path,t)
    const ridge=r*(1+shape(a,t))+relief
    return [x+sin(a)*ridge,y,z+cos(a)*ridge]
  }
  wood.surface(0x6b432c,near?24:14,near?40:24,(u,v)=>{
    const t=v*(path.length-1),a=TAU*u
    const p=at(a,t)
    const d=shape(a,t)
    const hue=glaze(0x48291d,0x815033,.521+.311*sin(6*a+.67*t))
    return [...p,.864+.757*d,u,v*6,hue]
  })
  // Long strips of lifting bark come free at different heights.
  const count=near?21:10
  for(let i=0;i<count;i++){
    const az=i*TAU/count+rnd(-.096,.143)
    const start=rnd(.67,3.454),end=rnd(4.381,7.126)
    const span=rnd(.066,.176)
    const col=glaze(0x654026,0x9b6039,rnd(.031,.887))
    const profile=[[-1,-.02,.394],[-.206,.026,.773],[.363,.031,1.237],[1,-.012,.542]]
    wood.surface(col,3,near?14:7,(u,v,j)=>{
      const [offset,r,light]=profile[j]
      const t=mix(start,end,v)
      const width=.19+.811*sin(v*Math.PI)
      const a=az+offset*span*width+.137*sin(t*1.864+az)+.187*cos(3.94*v+az*2)
      const p=at(a,t,r*width+.006*sin(6.873*t+az))
      return [...p,light*(.818+.229*sin(7*v+az)),u,3*v]
    })
  }
  if(near){
    fruitingWood(ctx,path)
    oldCut(wood,at,-2.414,4.251,.447,.368,.87,1.06)
    oldCut(wood,at,-1.713,2.922,.202,.196,.071,.756)
    oldCut(wood,at,.682,4.73,.446,.281,.07,.916)
    oldCut(wood,at,2.823,4.912,.306,.263,.291,.81)
  }
}
