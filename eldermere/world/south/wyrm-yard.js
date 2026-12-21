import { Carving, TAU, glaze, range, mix, dice, clamp } from './wyrm-etch.js'
import { coals } from './wyrm-hearth.js'

const {abs,sin,cos,PI,min,max,hypot}=Math
const iron=0x30292a, clinker=0x4c3834, pearl=0xd5b891, ash=0x83756a, peat=0x403635
const clear=(x,z,r)=>(abs(x)<3.13+r&&z< -8.74+r)||z< -24.522+r||hypot(x,z)+r>41||
  hypot(x+4.65,z+6.081)<1.35+r
function rough(b,rand,work,x,z,r,h,tint,angle,block=true) {
  const y=work.floor(x,z),d=.518+.497*rand()
  const n=r>.81?7:r>.24?5:4
  const s=sin(angle),c=cos(angle)
  const dx=(rand()-.5)*.363*r,dz=(rand()-.5)*.242*r
  const base=[],top=[]
  for(let j=0;j<n;j++){
    const a=TAU*(j+.216*rand())/n,u=cos(a)*r,v=sin(a)*r*d
    const m=u*c+v*s,l=v*c-u*s
    const k=.629+.284*rand()
    base.push([x+m,y-.181*h,z+l,.473])
    top.push([x+dx+m*k,y+h*(.743+.47*rand()-.211*cos(a)),z+dz+l*k,.866+.249*rand()])
  }
  b.wall(base,top,tint,.676+.434*rand())
  if(block&&h>.253)work.stone(x,z,r*(.49+.482*d),h+.311)
}

// The walled court opened to the north. Only the foot of each vault
// survives. A little of the mortar still clings to its shattered arches.
function bay(b,work,x,z,yaw,width,spring,left,right,shade,rand) {
  const s=sin(yaw),c=cos(yaw)
  const P=(u,y,d=0,v=1)=>[x+u*c+d*s,y,z+d*c-u*s,v]
  const scale=clamp(width/4.42,.767,1.226)
  for(const sign of [-1,1]){
    const count=sign===-1?left:right
    const foot=width+.592*scale
    const [X,,Z]=P(sign*foot,0)
    const h=count>0?spring:spring*-count
    const pigment=glaze(clinker,pearl,shade)
    const breaks=Math.ceil(h/.644)
    const dh=h/breaks
    for(let i=0;i<breaks;i++) {
      const y=(i+.5)*dh
      const shift=.07*sin(i*1.176)
      const w=scale*(i%5===0?1.811:1.621)
      const col=glaze(peat,pigment,.187+.551*range(i,0,breaks)+.176*rand())
      b.box(X+shift,y,Z,w,dh-.009,w*1.16,col,.722+.312*rand(),.14,yaw)
    }
    for(let i=-1;i<=1;i++) {
      const [U,,V]=P(sign*foot+i*.476*scale,0,-scale*.982)
      const top=h-(i===0?.016:rand()*.348)
      const k=i===0?.267:.18
      b.turn(U,V,[[-.293,k*1.47,.58],[.473,k*1.41,.681],[.623,k,.921],
        [top-.361,k,.737],[top-.142,k*1.438,.922],[top,k*1.277,1.089],
        [top+.174*rand(),.014,1.192]],pigment,6,yaw+.312)
    }
    b.box(X,h-.167,Z,2.28*scale,.276,2.35*scale,pigment,.947,.137,yaw)
    work.stone(X,Z,1.273*scale,h+.281)
    if(count<=0)continue
    const curve=(u,v,d=0)=>P(sign*(width*(1-u*u)+v*1.4*scale),
      spring+width*(1.287*u-.147*u*u)+.911*v*scale,d*scale)
    for(let i=0;i<count;i++) {
      const t=i/10,q=(i+.978)/10
      const face=d=>[curve(t,0,d),curve(q,0,d),curve(q,1,d),curve(t,1,d)]
      const col=glaze(peat,pigment,.581+.394*rand())
      b.wall(face(-.88),face(.871),col,.794+.211*rand())
      const [u,v,w]=curve(t,.5)
      work.stone(u,w,.922*scale,1.273*scale,v-.4,true)
      if(i===count-1){
        const tip=curve(q+.088,.856,-.569)
        b.triangle(curve(t,.848,-.82),curve(q,.01,-.827),tip,pigment,.829)
        b.triangle(curve(q,.01,-.827),curve(q,.973,.391),tip,ash,.663)
      }
    }
    for(let j=0;j<3;j++){
      const path=Array.from({length:count+1},(_,i)=>[...curve(i/10,.144+j*.289,-.898).slice(0,3),j===1?.122:.083])
      b.tube(path,j===1?pearl:pigment,5,shade+.343)
    }
    for(let i=0;i<3;i++){
      const k=i*.261+.271
      const [u,,v]=P(sign*foot,0,k)
      rough(b,rand,work,u,v,1.29+rand(),.444+rand(),peat,yaw+.066*i,false)
    }
  }
}
function tinder(b,x,z,h,a,rand,work) {
  const h1=work.floor(x,z)
  const joints=Array.from({length:7},(_,j)=>{
    const k=j/6
    return [x+h*(k*k*sin(a)*.421+sin(1.38*j)*.048),h1+k*h,z+k*h*cos(a)*.263,
      h*(1-.911*k)*(.036+.029*rand())]
  })
  b.tube(joints,0x30211f,6)
  work.stone(x,z,h*.051,h+.309)
  for(let i=1;i<6;i++) {
    const [x,y,z]=joints[i]
    const t=a+2.173*i
    const l=h*(.141+.237*rand())
    const point=(u,v,w)=>[x+sin(t)*u*l,y+v*l,z+cos(t)*u*l,h*w]
    b.tube([point(0,0,.028),point(.376,.197,.022),point(.631,.117,.019),
      point(.918,.263,.012),point(1.087,.719,.002)],peat,5)
    if(i%2)b.tube([point(.631,.117,.011),point(.731,.371,.009),point(.612,.656,.001)],iron,4)
  }
}

export function yard(work) {
  const court=new Carving(),carved=new Carving(),dust=new Carving(),spark=new Carving()
  const rand=dice(61374)
  // Scorched, swept limestone paving. Keep the road surface level. The fine
  // undulations on the char are only a few millimetres above the ash plain.
  const X=.42,Z=5.89
  const ragged=(a,r)=>1+.051*cos(9*a+r*.389)+.034*sin(21*a)+.078*sin(3*a-.216)
  const sectors=86,rings=17
  // A single centre and a welded outer seam keep the ash smooth. Fold
  // the last handspan down into the soil rather than letting the worn
  // stone skim the terrain for the entire breadth of the outer course.
  for(let j=0;j<=rings;j++)for(let i=0;i<=sectors;i++){
    const u=i/sectors,v=j/rings
    const a=u*TAU,t=j===rings-1?.996:v,r=t*ragged(a,t)
    const x=X+25.87*r*sin(a),z=Z+20.416*r*cos(a)
    const q=.7+.277*rand()+.23*cos(a*5.17+11*v)
    const col=glaze(iron,0x786355,clamp(.141+.467*rand()+.131*cos(27*v+sin(6*a))))
    const wear=range(v,.739,1)
    const edge=glaze(col,0x492c25,wear)
    const height=.011+rand()*.003-.0031*wear*(.119+.886*rand())
    // Consume the full dye pattern before joining the seam so the same
    // paving stones and scattered rubble remain in their original places.
    if(i===sectors||(!j&&i))continue
    court.vertex(x,j===rings?-.063:height,z,edge,q,u,v)
    if(!j)continue
    const first=1+(j-1)*sectors
    const p=first+i,c=first+(i+1)%sectors
    if(j>1)court.f.push(p-sectors,p,c-sectors)
    court.f.push(p,c,j===1?0:c-sectors)
  }
  for(let j=0;j<14;j++) {
    const r=4.47+j*1.191,n=18+j*3
    const angle=rand()
    const P=(a,q,y,v)=>{
      const x=X+sin(a)*q,z=Z+cos(a)*q
      return [x,y,z,v]
    }
    for(let i=0;i<n;i++){
      const a=TAU*(i+angle)/n,c=a+TAU/n-.009
      const hue=.234+.421*rand()
      const missing=range(j,5,13)*.684+.079
      if(rand()<missing)continue
      const high=.029+rand()*.024
      const d=r+.078+rand()*.188
      const e=r+1.111-.091*rand()
      const value=.696+.32*rand(),color=glaze(peat,ash,hue)
      const x=X+sin(a)*(r+.59),z=Z+cos(a)*(r+.59)
      if(clear(x,z,.921)&&z<-8)continue
      const p=P(a,d,high,.891),q=P(c,d,high+.009,.883)
      const m=P(c,e,high+.013,1.141),l=P(a,e,high+.006,1.067)
      court.quad(p,q,m,l,color,value)
      court.quad(l,m,P(c,e,.009,.451),P(a,e,.009,.471),clinker,value)
    }
  }
  // The smashed nave frames the rider, without closing either approach.
  bay(carved,work,19.18,-1.721,-.14,4.019,5.117,-.573,7,.77,rand)
  bay(carved,work,-21.982,5.44,.71,4.21,4.232,4,-.346,.478,rand)
  bay(carved,work,13.167,17.944,.277,4.86,6.446,8,5,.567,rand)
  bay(carved,work,-9.543,22.537,-.579,4.43,4.84,-.663,6,.546,rand)
  // The leeward side of the court has two fallen jambs. The first
  // carries an interrupted chevron band, almost buried under the scoria.
  function jamb(x,z,yaw,height,radius){
    const s=sin(yaw),c=cos(yaw)
    const P=(u,v,w)=>[x+c*u+s*w+v*.241,v,z+c*w-s*u+v*.091]
    for(let j=0;j<4;j++) {
      const y=j*height*.25,H=(j+1)*height*.25
      const w=radius*(1-.052*j),d=w*.739
      const base=[P(-w,y,-d),P(w,y,-d),P(w,y,d),P(-w,y,d)]
      const high=[P(-w,H,-d),P(w,H,-d),P(w,H,d),P(-w,H,d)]
      for(let k=0;k<4;k++)high[k][1]-=j===3?min(.221,.116+.171*cos(k*2.431))*height:.016
      carved.wall(base,high,glaze(peat,ash,.364+.18*rand()),.64+.096*j)
    }
    for(const dir of [-1,1]){
      const band=Array.from({length:6},(_,k)=>{
        const t=k/5,h=height*t*.713,r=radius*(1-.142*t)
        return [...P(dir*r*.891,h,-r*.697),radius*.133*(1+.31*cos(t*5.21))]
      })
      carved.tube(band,ash,7,.791)
    }
    for(let j=0;j<3;j++){
      const h=height*(.094+j*.182),d=radius*(-.835+.046*j)
      const path=[P(-radius*.65,h,d),P(0,h+.162*height,d),P(radius*.65,h,d)]
      dust.tube(path.map(p=>[...p,radius*.066]),j===1?0x9f7141:ash,5,.72)
    }
    work.stone(x+.13*height,z+.047*height,radius*1.171,height+.142)
  }
  jamb(10.67,-16.96,-.391,2.867,1.114)
  jamb(-14.021,-17.317,.572,1.674,1.374)
  const clusters=[
    [10.71,-17.714,2.534],[-13.211,-17.962,3.027],[-9.102,-20.676,1.349],[13.374,-14.478,2.121],
    [21.9,-3.77,4.515],[13.57,-3.817,3.172],[10.841,-10.363,2.06],[-10.64,-9.703,1.961],
    [-17.84,2.004,4.61],[-22.06,7.31,3.87],[18.472,16.41,4.47],[-15.518,19.414,4.914],
    [-3.677,14.04,2.61],[2.12,17.207,1.865],[5.43,17.44,1.567],
    [2.271,3.16,1.178],[9.913,4.173,1.24],[-7.213,6.117,1.663],[-1.417,2.783,1.61]
  ]
  for(const [x,z,r] of clusters){
    for(let j=0;j<12;j++){
      const a=TAU*rand(),d=rand(),u=x+sin(a)*r*d,v=z+cos(a)*r*d
      const w=r*(.176+.487*(1-d))*(.523+rand()*.49)
      if(clear(u,v,w))continue
      const h=max(.041,w*(.248+.994*rand()))
      rough(carved,rand,work,u,v,w,h,glaze(iron,ash,rand()),a)
    }
  }
  // Chips collect at the foot of each block. Very small chips pose no
  // obstacle and fade with the other close detail.
  for(let j=0;j<438;j++) {
    const [x,z,r]=clusters[Math.floor(rand()*clusters.length)]
    const a=rand()*TAU,d=r*(.629+1.781*rand())
    const u=x+d*sin(a),v=z+d*cos(a),w=.054+.278*rand()
    if(clear(u,v,w))continue
    rough(dust,rand,work,u,v,w,.069+.132*rand(),glaze(iron,pearl,rand()*.724),a,false)
  }
  for(const [x,z,h,a] of [[24.51,-1.16,7.091,1.084],[15.27,-4.47,3.888,-1.38],
    [-18.349,1.27,6.811,-1.61],[-22.37,6.77,5.676,.16],[-8.8,-12.33,2.18,-1.287],
    [8.988,-11.996,2.713,.996],[3.96,23.721,7.541,2.89],[13.435,17.824,4.13,2.31]]){
    tinder(carved,x,z,h,a,rand,work)
  }
  // Hot fractures trace the oldest cracks in the radiating pavers.
  for(const [x,y,z,r] of coals) {
    for(let j=0;j<7;j++){
      const a=rand()*TAU,count=5+Math.floor(rand()*8)
      let left,right
      for(let k=0;k<count;k++) {
        const d=r*.626+k*.283,dev=.331*(rand()-.5)
        const u=x+sin(a)*d+cos(a)*dev,v=z+cos(a)*d-sin(a)*dev
        if(v< -9.18||abs(u)<1.588&&v< -5.86)break
        const w=.003+(.009+.047*rand())*(1-k/count)
        const C=k%3?0xd7461e:0xf68d29
        const L=[u-cos(a)*w,.064,v+sin(a)*w,.714+rand()*.35]
        const R=[u+cos(a)*w,.064,v-sin(a)*w,.471+rand()*.35]
        if(left&&rand()<.86)spark.quad(left,right,R,L,C,1-k/count)
        left=L;right=R
        if(rand()<.28)rough(dust,rand,work,u,v,.14,.199,iron,a,false)
      }
    }
  }
  work.mount(carved,work.limestone,'The fallen nave',182)
  work.mount(court,work.limestone,'A mosaic in ash',118,false)
  work.mount(dust,work.limestone,'Chips of stone',68,false)
  work.mount(spark,work.ember,'Hot seams in the paving',64,false)
}
