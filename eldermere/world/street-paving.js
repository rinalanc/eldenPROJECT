import {TAU,random,hash,glaze,lime,brass,pitch,batch,bake} from './street-bench.js'
import {noise} from './land.js'
import {tussock} from './street-roots.js'
const {sin,cos,min,max,abs,round}=Math
const dark=0x534c43,peat=0x5c584c

function puddle(part,x,z,w,d,y,rnd,tint){
  const n=22
  const at=a=>{
    const out=.82+.14*cos(4*a)+.08*sin(7*a)+rnd(-.054,.075)
    return [x+w*out*cos(a),y,z-d*out*sin(a),1,1,0]
  }
  let p=at(0)
  const start=p
  for(let j=1;j<=n;j++){
    const q=j===n?start:at(j*TAU/n)
    part.triangle([x,y,z,1,0,0],p,q,tint,.89+.084*cos(j*1.43))
    p=q
  }
}

// The ring remains level for the vigil. Its stone field is worn and
// patched, and only the very edges of its brass inlay catch the light.
function compass(b){
  const point=(a,r,y=8.046,v=1)=>[r*sin(a),y,-217.25+r*cos(a),v]
  const shade=0x836b51
  for(let j=0;j<72;j++){
    const a=j*TAU/72,q=(j+1)*TAU/72
    const p=q-.0046
    for(const [rad,depth,tint] of [[3.68,.11,shade],[3.79,.286,dark],[4.08,.057,brass]]){
      const o=rad+depth,light=.571+.447*hash(13+round(rad*7),j)
      b.trim.quad(point(a,rad),point(a,o),point(p,o),point(p,rad),tint,light)
    }
    // Small bosses are cut with a crown above the annulus. Even in a
    // grazing view no facet shares the plane of the darker sandstone.
    if(j%3===0){
      const v=[point(a,3.816,8.054),point(a+.029,3.92,8.053),
        point(a,4.045,8.052),point(a-.035,3.93,8.055)]
      const c=point(a,3.93,8.077)
      for(let i=0;i<4;i++)b.trim.triangle(c,v[i],v[(i+1)%4],0xbca36f,i<2?.94:.641)
    }
  }
  for(let j=0;j<16;j++){
    const a=j*TAU/16,r=j%2===0?j%4===0?3.56:2.846:1.846
    const p=point(a,.458,8.062),q=point(a,r)
    const left=point(a-.177,.846),right=point(a+.177,.846)
    const l=point(a-TAU/32,.457,8.051),t=point(a+TAU/32,.457,8.051)
    b.trim.triangle(p,left,q,0xb0915e,.856)
    b.trim.triangle(p,q,right,dark)
    b.trim.triangle(p,l,left,0x887555)
    b.trim.triangle(p,right,t,dark,.717)
    b.trim.triangle(point(a,0,8.079),l,p,brass,.821)
    b.trim.triangle(point(a,0,8.079),p,t,0x805d38,.727)
  }
}

function drain(b,x,z,y){
  const u=.196,v=.447
  b.metal.quad([x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],pitch,.393)
  for(let j=-4;j<=4;j++){
    const q=z+v*j*.224
    b.metal.box(x,y+.009,q,u*2-.031,.029,.036,0x6d5843,.835)
  }
  for(const t of [-1,1])b.metal.box(x+t*u,y+.014,z,.047,.04,v*2+.011,0x57483d)
}

// Long courses of broken, loosely fitted sandstone at the edge of the
// road. Their tops follow the real ground, including the cathedral ascent.
function verge(b,land,x,z,dx,dz,length,w,seed,bright=true){
  const rnd=random(seed)
  let t=0
  while(t<length-.046){
    const a=t+.019,c=min(length,t+rnd(.516,1.217))
    const width=w*rnd(.867,1.086)
    const shade=rnd(.624,.984)
    const height=bright?rnd(.058,.099):rnd(.04,.067)
    const point=(v,u,offset,gain)=>{
      const px=x+v*dx+u*dz,pz=z+v*dz-u*dx
      return [px,land.surface(px,pz)+height+offset,pz,gain]
    }
    const A=point(a,width,0,.91),B=point(a,-width,0,.87)
    const C=point(c,-width,.005,.78),D=point(c,width,.008,.933)
    const tint=glaze(peat,lime,rnd(.127,.719))
    b.trim.quad(A,B,C,D,tint,shade)
    for(const sign of [-1,1]){
      const q=sign>0?A:B,r=sign>0?D:C
      b.trim.quad(q,r,point(c,width*sign,-.079,.38),point(a,width*sign,-.079,.38),tint,shade*.727)
    }
    if(rnd()>.976&&w>.149)tussock(b,A[0],A[1]-.058,A[2],rnd(.107,.238),seed+round(t*2),6)
    t=c
  }
}

export function paving(state){
  const {land}=state,b=batch()
  const rnd=random(521158)
  for(let t=198;t<=264;t++)for(let x=-53;x<=53;x++){
    const y=land.surface(x,-t)+.019
    const mixed=noise(x*.134+14,t*.276)
    const f=max(0,min(1,(abs(x)-2.716)/2.551))
    const mossy=mixed*.437+.47*noise(x*.326,t*.371)
    const tint=glaze(glaze(0x9c8369,0x81725f,f),0x515542,mossy*.51)
    let shade=.624+.383*mixed
    const dist=min(abs(t-215.1),abs(t-218.991),abs(abs(x)-4.56))
    if(dist<.723)shade*=.736+.224*dist
    b.setts.vertex(x,y,-t,tint,shade,x*.2137,t*.2137)
  }
  b.setts.skin(0,106,66)
  for(const side of [-1,1]){
    for(const [t,len] of [[201.54,12.762],[221.631,11.41]])verge(b,land,4.656*side,-t,0,-1,len,.202,5217+32*t+side)
    verge(b,land,5.113*side,-214.843,side,0,44.231,.166,81174+side,false)
    verge(b,land,5.634*side,-219.046,side,0,43.96,.129,17401+side)
    for(const t of [207.61,213.41])drain(b,4.019*side,-t,8.045)
    for(let j=0;j<13;j++){
      const x=side*rnd(4.88,46.491)
      const z=-rnd(215.167,219.016)
      const w=rnd(.491,1.42)
      puddle(b.wet,x,z,w,rnd(.126,.357),8.046+j*.00057,rnd,0x5a5142)
    }
  }
  for(const [x,z,w,d] of [[2.51,-211.27,.674,.921],[-3.72,-208.91,.39,.846],[-1.13,-212.59,.921,.193],[3.381,-208.68,.541,1.094]]){
    puddle(b.wet,x,z,w,d,8.044,rnd,peat)
  }
  compass(b)
  bake(state,b,'Lower ward · worn setts',97,false)
}
