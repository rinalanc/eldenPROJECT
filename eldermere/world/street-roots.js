import {random,glaze} from './street-bench.js'
import {shoot} from './city-climber.js'
const {sin,cos}=Math
const greens=[0x6d7235,0x827a3f,0x485434,0x727e43,0x3e5835,0x726131]
const hide=0x44342a
function leaf(b,x,y,z,dx,dy,dz,width,shade,tint,flip){
  const d=1/(Math.hypot(dx,dy)||1)
  const u=-dy*d*width,v=dx*d*width
  const first=b.count
  const point=(a,c,w,q)=>b.vertex(x+a*dx+c*u,y+a*dy+c*v,z+a*dz+w,tint,shade*q,1-(c+1)*.5,a)
  point(0,0,0,.43)
  point(.36,flip?.93:.816,width*.187,.815)
  point(.396,0,width*.673,1.161)
  point(.46,-1,-width*.211,.569)
  point(1,0,width*.017,.942)
  const k=first
  b.f.push(k,k+2,k+1,k,k+3,k+2,k+2,k+4,k+1,k+2,k+3,k+4)
}

export function tussock(b,x,y,z,size,seed,n=16){
  const rnd=random(seed+8415)
  const tint=greens[Math.floor(rnd(0,6))]
  for(let i=0;i<n;i++){
    const a=i*2.421,v=rnd(.661,1.241)*size
    leaf(b.leaf,x+.024*cos(a),y,z+.032*sin(a),cos(a)*v*.689,v*rnd(.215,.934),sin(a)*v*.569,v*rnd(.061,.19),rnd(.637,1.339),tint,i%2)
  }
}

// Curved woody roots stay attached to coping edges. The smallest side
// stems carry individual drooping leaves, darker where they turn back.
export function ivy(b,x,y,z,h,side,seed,bulk=1){
  const rnd=random(617+seed*27)
  const offset=rnd(.15,5.89)
  const stem=[]
  const n=Math.max(6,Math.round(6*h))
  let next=1,dir=side
  for(let j=0;j<=n;j++){
    const u=j/n
    const width=(.017+.071*(1-u))*bulk
    const p=x+side*(.184*sin(u*11+offset)+.086*sin(u*19)+u*.146)*bulk
    const t=y+h*u,depth=z+(.084+.075*cos(u*13+offset))*bulk
    stem.push([p,t,depth,width,rnd(.561,1.073)])
    if(j<next&&j<n)continue
    next=j+Math.floor(rnd(1.03,3.961))
    if(rnd()>.224)dir*=-1
    const tint=glaze(greens[Math.floor(rnd(0,6))],0x1c482f,.257)
    shoot(b.leaf,b.leaf,[p,t,depth],dir*rnd(.182,.596)*bulk,
      rnd(-.304,.282)*bulk,rnd(.072,.221)*bulk,bulk*1.127,rnd,tint)
  }
  b.oak.tube(stem,hide,6,.978)
  for(const dir of [-1,1]){
    const hair=stem.map(([x,y,z,r],i)=>[x+r*dir*cos(i*.57),y,z+r*dir*sin(i*.57),r*.264])
    b.leaf.tube(hair,dir===1?0x624727:0x2d321e,4,.712)
  }
}
export function root(b,x,y,z,width,direction,seed){
  const rnd=random(seed+37)
  const n=6+Math.floor(rnd(0,5))
  for(let j=0;j<n;j++){
    const h=rnd(.187,.714),z0=rnd(.018,.16)
    const l=width*rnd(.337,1.02)*(j%3===2?-.61:1)*direction
    const rad=rnd(.023,.124)
    b.oak.tube([[x+.054*sin(j*2.398),y+h,z-.021+.019*cos(j*2.398),.18*rad],[x+l*.094,y+h*.32,z+z0,rad],
      [x+l*.291,y+.052,z+z0+.073,rad*.893],[x+l*.657,y+.041,z+z0+.084,rad*.561],
      [x+l*.982,y+.022,z+z0+.256,rad*.166]],0x563e2b,5,.74)
  }
  tussock(b,x,y,z+.204,.439,seed+1)
  tussock(b,x+.418*direction,y,z+.29,.277,seed+13)
}

// Split pinnae and fine twisted secondary roots grow out of the
// joints between the buttresses. Their outlines survive at boot height.
export function frond(b,x,y,z,size,seed){
  const roll=random(seed)
  for(let j=0;j<7;j++){
    const angle=j*2.39996,w=cos(angle),d=sin(angle),length=roll(.67,1.04)*size
    const reach=length*roll(.649,.861),initial=roll(.426,.957)
    const tone=glaze(0x48623a,0x899442,roll(.016,.851))
    const stem=[]
    for(let i=0;i<=8;i++){
      const v=i/8,a=reach*(.17*v+.822*v*v)
      const u=x+w*a+length*.036*sin(angle+v*6),t=y+v*length*initial-.516*length*v*v,p=z+d*a
      stem.push([u,t,p,.006*size*(1-v*.8),v*.53+.613])
      if(!i)continue
      for(const sign of [-1,1]){
        const span=length*(1.2-v)
        const w0=reach*(.083+.017*v)
        leaf(b.leaf,u,t,p,w*w0+d*sign*span*.184,
          length*(.084-.085*v)-.096*span,d*w0-w*sign*span*.178,
          span*.043,.612+.389*v,tone,sign>0)
      }
    }
    b.leaf.tube(stem,tone,3,.83)
  }
}

export function twist(b,x,y,z,scale,seed,side=1){
  const rnd=random(seed)
  const stems=[]
  // Each root threads behind the next at a different radius.
  for(let j=0;j<3;j++){
    const a=j*2.094395
    const roll=rnd(1.07,1.393)
    const line=[]
    for(let k=0;k<=23;k++){
      const u=k/23
      const twist=u*11.48+a
      const dx=(.144*sin(7*u+.919)+.084*cos(13.5*u)+.066*cos(twist))*(1-.24*u)
      const dz=(.053*sin(twist)+.025*cos(17*u))*(1-.357*u)
      line.push([x+scale*dx*side,y+scale*u*2.517,z+scale*dz,(.049-.037*u)*scale*roll,
        .741+.211*cos(twist+1.6)])
    }
    b.oak.tube(line,glaze(0x493123,0x8c5f3d,rnd(.113,.819)),5)
    stems.push(line)
  }
  for(let j=0;j<10;j++){
    const point=stems[j%3][j*2+2]
    const [u,v,q]=point
    const sign=(j%2===0?side:-side)
    const reach=scale*rnd(.216,.383)*sign
    const tint=greens[3+j%2]
    const branch=[[u,v,q,.022*scale,.563],[u+reach*.56,v+.147*scale,q+.076*scale,.013*scale,.771],
      [u+reach,v+.215*scale,q+.059*scale,.006*scale,1.032]]
    b.oak.tube(branch,0x62412d,4)
    for(let k=0;k<17;k++){
      const f=rnd(.087,1.1)
      const h=scale*rnd(.109,.276)
      const x=u+reach*f,y=v+scale*f*.232,z=q+.026+scale*f*.064
      const dx=sign*h*rnd(-.377,.73),dy=-h*rnd(.36,.99),dz=h*rnd(.171,.539)
      leaf(b.leaf,x,y,z,dx,dy,dz,h*rnd(.211,.37),rnd(.678,1.132),tint,k%2)
      if(k%4===0)b.leaf.rod([x,y,z+.007],[x+.832*dx,y+.823*dy,z+.818*dz],.005,0x97823e,3,.002)
    }
  }
}
