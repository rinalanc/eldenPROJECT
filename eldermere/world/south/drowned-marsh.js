import {Carving,glaze} from '../carve.js'
import {trail} from '../grove.js'
import {TAU,PI,random,hash,noise,smooth} from '../land.js'
import {C} from './drowned-fabric.js'
import {shorePoint,shingle,highWater,tenor} from './drowned-tide.js'

const {cos,sin,abs}=Math

// A shallow rim of black mud holds the water at the spring tide line.
// The walking height follows the same rising and falling cross section.
function silt(g) {
  const profile=[.925,.953,.968,.982,.993,1.016,1.038,1.059,1.082]
  g.surface(0x454c46,234,profile.length-1,(u,v,i,j)=>{
    const t=profile[j]
    const [x,z]=shorePoint(TAU*u,t)
    const wear=noise(.34*x,z*.369,124)
    const stone=glaze(0x484a38,0x7f7557,wear)
    const height=1+shingle(t)+.014*(wear-.5)-(j===0||j===profile.length-1?.041:0)
    const shade=.622+.469*hash(i%234,j)
    // A narrow polished strip between the last green foam and the
    // gravel. Its upper edge breaks up where the bank has crumbled.
    const wet=smooth(.966,.981,t)*smooth(1.001,.982,t)
    const silt=glaze(0x2b4b46,stone,smooth(.958,1.046,t))
    return [x,height,z,shade,u,v,glaze(silt,0x94ac7f,wet*(.13+.624*wear))]
  },true)
}

// Slate has a broad fissile cap and a sloping heel, allowing low broken
// blocks to pass into gravel without exposing a regular polygonal base.
function slab(g,x,y,z,a,r,h,rnd) {
  const n=h<.14?5:7
  const low=[],rim=[],cap=[]
  const stain=glaze(0x3d514b,0x78725b,rnd())
  const split=glaze(stain,C.ivory,rnd(.16,.367))
  const scale=rnd(.46,.973)
  for(let j=0;j<n;j++){
    const t=j*TAU/n+rnd(-.179,.173),size=r*rnd(.831,1.109)
    const u=sin(t)*size,v=cos(t)*size*scale
    const p=(w,l,b)=>[x+w*(cos(a)*u+sin(a)*v),y+h*(l+.259*sin(t)),z+w*(cos(a)*v-sin(a)*u),b]
    low.push(p(1,-.786,.497))
    rim.push(p(rnd(.808,1.019),rnd(.24,.617),.698))
    cap.push(p(rnd(.616,.872),rnd(.777,.942),rnd(.867,1.256)))
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    g.quad(low[i],low[j],rim[j],rim[i],stain,.823)
    g.quad(rim[i],rim[j],cap[j],cap[i],split,.834)
  }
  g.face(cap,stain,1.09)
}

function stones({nav},g) {
  const r=random(592811)
  for(let i=0;i<61;i++){
    const a=r(0,TAU),radius=r(.985,1.035)
    const [cx,cz]=shorePoint(a,radius)
    if(abs(cx)<4.427&&cz<307||cz>326&&abs(cx-tenor[0])<2.934)continue
    const scale=(cz<299?.971:.729)*r(.642,1.183)
    const size=scale*r(.132,.929)
    const height=.486*size
    const base=1+shingle(radius)
    slab(g,cx,base,cz,-a,size,height,r)
    if(height>.184)nav.trunk(cx,cz,.814*size,height+.149,base-.097)
    for(let j=0;j<4;j++){
      const b=a+r(-.048,.049),t=radius+r(-.029,.038)
      const [x,z]=shorePoint(b,t)
      if(abs(x)<3.668&&z<310||z>326&&abs(x-tenor[0])<2.131)continue
      const w=r(.074,.339)*scale
      slab(g,x,1+shingle(t),z,a+r(-.61,.571),w,w*.396,r)
    }
  }
  for(const [x,z] of [[-3.916,284.61],[-3.222,288.44],[-4.203,292.76],[4.249,282.54],
    [4.274,284.814],[3.77,289.67],[7.81,291.17],[2.074,308.74],[-5.81,290.63]]){
    for(let i=0;i<10;i++){
      const a=r(0,TAU),d=r(.33,1.51)
      const u=x+d*sin(a),v=z+d*cos(a)
      if(abs(u)<2.77&&z<299)continue
      const w=r(.117,.461)
      slab(g,u,z<287?1.049:1.027,v,a,w,w*.317,r)
    }
  }
}

function rushes(g,x,y,z,r,scale,flower) {
  const count=5+Math.floor(r()*5),seed=r(0,TAU)
  const hue=glaze(0x376755,0x95934a,r())
  for(let j=0;j<count;j++){
    const a=j*2.399+seed,dx=sin(a),dz=cos(a)
    const h=r(.439,.984)*scale,w=r(.027,.067)*scale
    const length=r(.173,.704)*scale,fold=r(.058,.432)*scale
    const pt=(t,v,width,light)=>{
      const u=length*t*(.574+.454*t)+.064
      const curl=fold*t*t
      return [x+dx*u+dz*width*w*v,y+h*t-curl+.022*(1-abs(v)),z+dz*u-dx*width*w*v,
        light,(v+1)*.5,t]
    }
    const l=pt(0,-1,.613,.393),b=pt(0,1,.613,.384),p=pt(.563,-1,1,.79)
    const m=pt(.573,0,1,1.367),q=pt(.583,1,1,.863),end=pt(1,0,.015,1.15)
    g.quad(l,b,q,m,hue,.867)
    g.triangle(l,m,p,hue)
    g.triangle(p,m,end,hue,1.086)
    g.triangle(m,q,end,hue)
  }
  if(flower){
    for(let j=0;j<2;j++){
      const a=seed+PI*j,h=r(.681,1.133)*scale
      const p=t=>[x+t*t*.184*cos(a),y+h*t,z+t*t*.166*sin(a)]
      g.rod(p(0),p(.887),.012*scale,hue,4,.008*scale)
      const turn=p(.876)
      const q=p(1)
      g.rod(turn,q,.029*scale,0x8f5731,5,.026*scale)
      g.rod(q,p(1.07),.017*scale,0xbe9358,4,.002)
    }
  }
}

// Shingle washed out from below the first flags, well below an ankle.
// The two fans break up the hard edge where the paved way meets the dirt.
function washout(stone,plants) {
  const r=random(31863)
  for(const [x,z,breadth] of [[2.918,278.977,.37],[3.561,280.62,.906],
    [-3.233,278.149,.494],[-2.927,280.033,.302],[-3.821,282.231,1.083],
    [-7.573,280.186,.636],[8.574,281.673,.612],[-12.516,280.934,.791]]){
    const n=Math.ceil(breadth*12)
    for(let i=0;i<n;i++){
      const a=i*2.399+r(-.378,.42)
      const d=breadth*Math.sqrt(i/n)
      const u=x+d*cos(a),v=z+d*sin(a)
      const w=(.072+.308*breadth)*r(.663,1.094)*(1-.76*i/n)
      if(abs(u)<2.52+1.12*w||v<277.1+1.12*w)continue
      slab(stone,u,.997,v,r(-.53,.691),w,.221*w,r)
    }
    for(let i=0;i<3;i++){
      const u=x+r(-.36,.49)*breadth,v=z+r(-.511,.486)*breadth
      const s=breadth*r(.369,.734)
      if(abs(u)<2.604+.78*s||v<277.19+.78*s)continue
      rushes(plants,u,.983,v,r,s,i===0&&breadth>.7)
    }
  }
}

function lily(g,x,y,z,w,a,r) {
  const tint=glaze(0x284837,0x839555,r())
  const petal=(t,d,b)=>{
    const angle=t+a
    const reach=w*d*(.959+.042*sin(5*t+a)+.03*cos(3*t-a))
    // The vein plate turns with the natural cleft in each pad.
    return [x+reach*sin(angle),y+d*.011+.014*d*sin(t*3+a),z+reach*cos(angle),b,
      .5+.49*d*sin(t),.5-.49*d*cos(t)]
  }
  const n=15
  for(let j=0;j<n;j++){
    const t=.163+(TAU-.324)*j/n
    const u=.163+(TAU-.324)*(j+1)/n
    g.triangle(petal(0,.007,.382),petal(u,1,.937+.194*sin(u+a)),petal(t,1,.937+.194*sin(t+a)),tint)
  }
}

function lotus(g,x,y,z,w,r) {
  for(let i=0;i<11;i++){
    const a=i*2.399
    const h=r(.53,.839)+.052*i,reach=1.14-.062*i
    const piece=(t,v,lum)=>{
      const arc=sin(PI*t)
      const d=t*reach*w,b=v*w*.297*arc
      return [x+sin(a)*d+cos(a)*b,y+w*(h*t*t+.18*arc*abs(v)),z+cos(a)*d-sin(a)*b,
        lum,.5+.49*v*arc,t]
    }
    const tint=glaze(0xd5c4aa,0xffcf5c,i*.081)
    const center=piece(0,0,.347),tip=piece(1,0,1.296)
    const keel=piece(.449,0,.754),crest=piece(.793,0,.947)
    for(const s of [-1,1]){
      const foot=piece(.449,s,1.038),ear=piece(.793,s,1.287)
      g.triangle(keel,center,foot,tint)
      g.quad(keel,foot,ear,crest,tint)
      g.triangle(crest,ear,tip,tint)
    }
  }
}

function aquatic(g){
  const r=random(54247)
  for(let i=0;i<40;i++){
    const a=r(0,TAU),v=r(.977,1.018)
    for(let j=0;j<3;j++){
      const t=v+r(-.024,.032)
      const [x,z]=shorePoint(a+r(-.031,.027),t)
      if(abs(x)<4.01&&z<303||z>326&&abs(x-tenor[0])<2.442)continue
      rushes(g,x,1+shingle(t)-.026,z,r,r(.537,1.322),j===0&&i%3!==0)
    }
  }
  for(const [x,z,size] of [[-3.94,283.04,1.16],[-5.558,287.834,.93],[4.751,283.41,1.249],
    [3.944,285.17,1.29],[7.236,291.11,1.041],[-3.939,295.461,.92],
    [2.472,309.347,1.346],[-2.57,312.48,1.062],[15.147,296.843,1.07],
    [-9.321,306.677,.822],[-16.384,302.341,.831],[3.654,288.713,.604]]){
    for(let i=0;i<5;i++){
      const u=x+r(-.527,.429),v=z+r(-.523,.726)
      if(abs(u)<3.367&&v<296)continue
      rushes(g,u,1.013,v,r,size*r(.714,1.102),i===1)
    }
  }
  for(const [x,z] of [[-5.174,295.492],[-6.46,297.16],[-12.353,302.141],[13.02,297.09],
    [4.423,293.073],[3.931,294.493],[.369,306.901],[11.363,305.813],[18.486,320.611]]){
    for(let i=0;i<12;i++){
      const a=i*2.399,t=.448*Math.sqrt(i)
      const u=x+t*cos(a),v=z+t*sin(a),level=highWater+.017+r(.004,.027)
      lily(g,u,level,v,r(.167,.361),a+r(-.73,.313),r)
      if(i===0||i===9)lotus(g,u,level+.012,v,r(.128,.231),r)
    }
  }
}

function hanging(g){
  const r=random(14168)
  const sprays=[
    [2.142,8.598,308.82,3.61],[2.593,8.497,309.185,1.32],[11.465,8.394,309.36,2.531],
    [12.037,8.387,309.29,3.141],[12.551,8.398,308.661,4.181],[12.971,8.435,309.003,1.536],
    [1.889,4.056,308.717,1.361],[16.871,9.479,311.851,3.194],
    [17.724,6.466,312.36,2.164],[-2.432,6.669,311.766,1.797],
    [-2.082,13.535,311.839,2.935],[7.534,5.16,291.137,2.613],
    [7.315,5.012,291.153,1.627],[6.943,5.16,291.342,3.216],
    [-6.031,2.52,290.13,1.481],[-4.067,1.804,294.418,.693],
    [-7.44,4.491,307.834,1.671],[-16.139,10.899,316.934,2.877]
  ]
  for(const [x,y,z,len] of sprays){
    const tint=glaze(0x566839,0x8b863b,r())
    trail(g,x,y,z,len,r,tint,r(.617,1.033),true)
  }
}

export function marsh(state,bank) {
  silt(bank.trim)
  stones(state,bank.trim)
  const plants=new Carving()
  washout(bank.trim,plants)
  aquatic(plants)
  hanging(plants)
  state.studio.mount(plants,'leaf','The Sunken See · Marsh lilies and hanging ivy',87,false)
}
