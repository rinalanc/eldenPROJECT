import {PI,random,hash,mix,glaze,pitch,brass,curve,archFace,panel,sill,disk,band,strip,block,rubble,jambUV} from './street-bench.js'
import {door} from './street-front.js'
import {course,ash,dust} from './street-crown.js'
import {ivy,tussock,root} from './street-roots.js'
import {tread} from './city-wear.js'
const {sin,cos,round}=Math
const twilight=0x262426,pewter=0x6c7263

// The staircase is cut into the lower floor. The reader can see the
// door only by looking up through two deep round-headed openings.
export function spring(b,x,y,z,r,d,over,tint,dressed=false){
  const profile=dressed?[
    [0,-d,.217],[0,-.026,.461],[.047,.055,.729],[.109,.067,.961],
    [.121,.031,.479],[.179,.021,.735],[.208,.089,1],[over-.081,.094,.787],
    [over-.048,.126,.873],[over,.119,1],[over,-.013,.649]
  ]:[[0,-d,.173],[0,0,.674],[.047,.051,.681],[over,.043,.937],[over,-.021,.31]]
  const shape=b.trim,n=dressed?24:14
  const q=(i,j,tweak=0)=>{
    const [u,v,k]=profile[j]
    const a=(i+tweak)*PI/n
    return [x+(r+u)*cos(a),y+(r+u)*sin(a),z+v,k,4+u/over,(r+over*.5)*a]
  }
  for(let i=0;i<n;i++){
    const value=.77+.28*hash(i,n)
    for(let j=1;j<profile.length;j++){
      const seam=dressed&&i&&j>1&&j+1<profile.length?.013:0
      shape.quad(q(i,j-1,seam),q(i,j,seam),q(i+1,j),q(i+1,j-1),tint,value)
      if(seam)shape.quad(q(i,j-1),q(i,j),q(i,j,seam),q(i,j-1,seam),pitch,.68)
    }
  }
}
function threshold(b,x,z,springY,bottom,r,w,depth,tint,seed,rich){
  const rnd=random(seed*51+9)
  spring(b,x,springY,z,r,depth,w,tint,rich)
  for(const sign of [-1,1]){
    const u=x+sign*r
    const a=u+sign*w*.5,first=b.trim.count
    b.trim.quad([u,bottom,z-depth,.06],[u,springY,z-depth,.091],
      [u,springY,z,.52],[u,bottom,z,.536],tint)
    const n=round((springY-bottom)/.36)
    for(let i=0;i<n;i++){
      const t=i/n,h=(springY-bottom)/n,y=mix(bottom,springY,t)
      const d=rnd(.088,.141)
      block(b.trim,a,y,z+d,w+.012,h+.009,d+.026,tint,i+seed,rnd(.73,.961))
    }
    jambUV(b.trim,first,u,sign,w)
    if(rich){
      for(const [y,d,h,g] of [[springY-.076,.222,.135,.152],[springY-.202,.164,.069,.101],
        [springY-.39,.119,.31,.054],[springY-.584,.166,.064,.081]]){
        sill(b.trim,a,y,z+d*.5,w+g,h,d,tint,.973)
      }
      b.trim.prism(u+.057*sign,bottom,z+.061,.054,.054,springY-bottom-.415,tint,7,.879)
    }
  }
}

function key(b,x,y,z,width,h){
  const u=width*.5
  const base=[[x-u*.693,y,z+.165],[x+u*.693,y,z+.165],[x+u*.693,y,z-.203],[x-u*.693,y,z-.203]]
  const crest=[[x-u,y+h,z+.258],[x+u,y+h,z+.258],[x+u,y+h,z-.18],[x-u,y+h,z-.18]]
  b.trim.wall(base,crest,ash)
  sill(b.trim,x,y+h,z+.116,width+.158,.097,.396,pewter)
  const p=y+.58*h
  for(let n=0;n<2;n++)band(b.trim,x,p,z+.237+.024*n,u*(.77-.24*n),.032,.045,dust,12)
  for(let j=0;j<3;j++){
    const a=(.5+j*2/3)*PI
    disk(b.trim,x+.081*cos(a),p+.081*sin(a),z+.258,.065,.073,pewter,8)
  }
}

function stair(b,x,z,base,target,r,depth,seed){
  const n=11,step=(target-base)/n
  const rnd=random(seed+372)
  const start=z+1.199
  const run=(depth+1.199)/n
  for(let i=0;i<n;i++){
    const a=start-i*run
    const y=base+step*(i+1)
    const tint=glaze(ash,pewter,rnd(.089,.751))
    const f=1.071-.37*i/n
    const width=i<4?r+.01+(4-i)*.054:r+.038+(i%2?.012:-.009)
    const front=a+rnd(-.027,.021)
    const hue=.613+.186*f
    b.trim.box(x,y-step*.5-.071,a-run*.5-.047,width*2-.04,step+.041,run+.021,twilight,hue)
    let left=x-width
    const split=i<5?rnd(.241,.756):i%2?.503:.486
    for(const right of [x+width*(split*2-1),x+width]){
      const first=right<x+width
      const cap=glaze(tint,0x80946d,.46)
      const wear=i<3?(first?1.91:1.33):.57+.63*(1-i/n)
      tread(b.trim,left+.012,right-.009,y,front+.071,run+.146,step+.058,cap,
        seed+i*31+(first?1:0),f,0,wear)
      left=right
    }
  }
  for(const s of [-1,1]){
    const u=x+s*(r+.17)
    const y=base+.068
    for(let j=0;j<4;j++){
      const extra=(3-j)*.021,dx=(3-j)*.027
      const front=z+(s===1?.964:.312)*(1-.291*j)
      block(b.trim,u+s*dx,y+j*.19,front,.421+extra,.488-.022*j,.37,pewter,seed+59+j,.747)
    }
    root(b,u+s*.013,y,z+(s===1?.931:.326),.71,s,seed+731+s)
    tussock(b,u-s*.172,y+.083,z+(s===1?.828:.391),.337,seed+912+s)
  }
}

export function stairGate(b,{w,base=0,h,center=0,r=1.492,springY=4.471,seed=55,tint=ash}){
  const x=center,z=0,y=springY
  const thickness=1.071
  const springHeight=y+r
  const upper=h
  const edge=w*.5
  panel(b.wall,x+r,edge,-.764,h,z,tint,.592,.927)
  const steps=[]
  for(let i=0;i<=24;i++){
    const p=curve(x,y,r,r,z,PI*i/24)
    steps.push([p,[p[0],upper,z,.864]])
  }
  strip(b.wall,steps,tint,.851)
  threshold(b,x,z,y,base,r,.512,thickness,glaze(tint,pewter,.401),seed,true)
  key(b,x,springHeight-.123,z,.673,.78)
  const archZ=z-thickness
  threshold(b,x,archZ-.018,y-.051,base+.54,r-.178,.271,1.84,glaze(ash,pewter,.463),seed+7,false)
  archFace(b.metal,x,base-.71,archZ-1.83,r+.067,y-base+.742,r+.134,twilight,.237,12)
  for(const sign of [-1,1]){
    const left=sign>0?x+r-.178:x-r-.236
    panel(b.trim,left,left+.391,base,y+.053,archZ-.018,ash,.31,.41)
  }
  const target=base+1.934
  door(b,x,target,z-2.852,r-.207,1.708,1.091,0,0x252123,brass)
  stair(b,x,z,base,target,r,2.516,seed)
  {
    const s=1,u=edge-.51
    rubble(b,x+r+.474,edge,base-.086,base+.877,z,seed+11)
    const wy=base+1.118
    for(const [y0,y1,span,depth] of [[base-.085,wy,.94,.613],
      [wy,h*.527,.767,.493],[h*.527,h-.296,.623,.328]]){
      b.wall.box(u,(y0+y1)*.5,z+depth*.353,span,y1-y0+.016,depth,tint,.786)
      course(b,u,y1-.061,z+depth*.738,span+.018,dust,.202)
    }
    ivy(b,u-s*.201,base+.113,z+.481,h*.689,s,seed+137+s,.924)
    root(b,u,base+.014,z+.597,.96,-s,seed+119+s)
  }
  course(b,(x-r+edge)*.5,upper+.046,z,edge-x+r+.053,dust,.218)
}
