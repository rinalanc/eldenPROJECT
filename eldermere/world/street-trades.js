import {PI,iron,brass,oak,gilt,lime,pitch,band,disk,beam,sill,glaze} from './street-bench.js'
import {bay,shutters} from './street-front.js'

const {sin,cos}=Math

// Bell founder's hatch on the last return before the covered bridge.
// Two handbells hang inside the lit recess. The third has been turned
// mouth down on the sill beside a folded leather apron.
export function foundry(b,a,c,bottom,h,low,tint,seed){
  const x=(a+c)*.5,y=low+1.217,r=.538,spring=1.173,stone=0x9d8263
  bay(b,b.wall,a,c,bottom,h,0,{x,bottom:y,r,spring,rise:.633,depth:.116,
    trim:stone,rim:.165,lit:true,style:1,hood:true,seed},tint,2)
  shutters(b,x,y+.023,.071,r,spring,.441,0x594733)
  const ring=(u,v,z,k)=>{
    b.gilt.turn(u,z,[[v,.115*k,.531],[v+.022*k,.119*k],[v+.059*k,.081*k],
      [v+.191*k,.059*k],[v+.219*k,.039*k],[v+.224*k,.015*k]],0xb97d40,9)
    band(b.gilt,u,v+.249*k,z,.044*k,.017*k,.016,gilt,8)
    b.metal.turn(u,z,[[v+.054*k,.087*k],[v+.071*k,.083*k]],iron,9)
  }
  const rail=.104
  b.oak.rod([x-r-.033,y+spring,rail],[x+r+.033,y+spring,rail],.04,oak,6)
  for(const s of [-1,1]){
    const u=x+s*.208,k=s>0?1.094:.814,v=y+(s>0?.371:.637)
    b.oak.rod([u,y+spring,rail],[u,v+.274*k,rail],.012,0x8c7047,5)
    ring(u,v,rail,k)
    b.gilt.rod([u,v+.026,rail],[u,v-.039,rail],.014,brass,5,.025)
  }
  sill(b.oak,x,y-.027,.063,1.283,.078,.397,0x70452b)
  ring(x-.091,y+.011,.108,1.117)
  const fold=(u,v)=>{
    const w=.018*sin(16*u+v*.79)
    if(v<=.5)return [x+.097+.337*u,y+.018+w*.31,.063+.417*v,.73+.291*cos(16*u)]
    return [x+.097+.337*u,y+.018+w*.31-(v-.5)*(.839-.316*u),.2715+w,.62+.331*cos(16*u+.681)]
  }
  b.oak.surface(0x9c4827,12,4,fold)
}

// The candle seller's high iron bracket carries a double-sided
// astrolabe. The hanging points line up with two holes in the rim.
function astrolabe(b,x,y){
  const z=.93,r=.492
  const wrought=b.metal
  const roll=(dx,radius,width,n,tint)=>b.gilt.surface(tint,n,5,(u,v)=>{
    const a=u*PI*2,p=v*PI*2
    const d=radius+width*cos(p)
    return [x+dx+width*sin(p),y+d*sin(a),z+d*cos(a)]
  })
  for(const s of [-1,1]){
    const k=y+.912+.313*s
    sill(wrought,x,k,.104,.246,.219,.219,iron)
    wrought.rod([x,k,.182],[x,y+.956,1.361],.046,iron,6,.029)
    for(const v of [-1,1])disk(b.gilt,x+.076*v,k,.221,.026,.026,brass,6)
    const a=z+s*.24
    wrought.rod([x,y+.407,a],[x,y+.967,a],.016,iron,5)
    roll(.028*s,r,.029,36,brass)
  }
  const loop=[[x-.026,y+.956,1.322,.022]]
  for(let j=0;j<=30;j++){
    const t=j/30,angle=2.47*PI*t
    const radius=.166*(1.-.739*t)
    loop.push([x-.034,y+.962-radius*sin(angle),1.36+radius*cos(angle),.021])
  }
  wrought.tube(loop,iron,5)
  // Forged rays, folded down the middle. Thin crescents of sky are
  // left between them. The four cardinal points pass through the rim.
  const ray=(a,r,d=0)=>[x+d,y+r*sin(a),z+r*cos(a)]
  for(let j=0;j<16;j++){
    const a=j*PI/8,reach=j%2?.331:j%4?.494:.601
    const A=ray(a-.142,.171),B=ray(a+.142,.171)
    const tip=ray(a+(j%2?.089:0),reach)
    for(const s of [-1,1]){
      const fold=ray(a+.031,.244,s*.052)
      b.gilt.triangle(A,fold,tip,gilt,.734)
      b.gilt.triangle(B,tip,fold,0xe9b04e,1.06)
      b.gilt.triangle(A,B,fold,brass)
    }
  }
  wrought.rod([x-.048,y,z],[x+.048,y,z],.196,iron,24)
  for(const s of [-1,1]){
    const q=d=>x+s*d
    const plate=Array.from({length:24},(_,j)=>ray(j*PI/12,.196,s*.048))
    wrought.face(plate,0x273635,.691,s<0)
    roll(.057*s,.185,.018,24,gilt)
    // A pierced moon is left around a dark field of blue enamel.
    b.gilt.surface(0xe6b664,14,1,(u,v)=>{
      const a=u*2-1,k=cos(1.47*a)
      const w=.082+.071*v
      return [q(.069),y+.147*sin(1.47*a),z+s*(.054-w*k),.78+.38*k]
    })
    const tip=(a,d)=>[q(.073),y+.029+d*sin(a),z+s*(.074+d*cos(a))]
    for(let j=0;j<4;j++){
      const a=j*PI/2
      b.gilt.quad(tip(a-.74,.022),tip(a,j%2?.078:.056),tip(a+.74,.022),tip(a,0),gilt)
    }
  }
}

// The west house bears a field of pointed niches on the upper piers.
function niche(b,x,y,h){
  const r=.264,base=y+.61,head=y+h-.939
  if(head<base+.35)return
  const g=b.trim
  sill(g,x,base,.087,.774,.073,.297,lime)
  sill(g,x,base-.094,.068,.657,.121,.244,0x927764)
  sill(b.metal,x,(base+head)*.5,.023,.48,head-base,.058,pitch)
  for(const s of [-1,1]){
    const u=x+r*s
    g.turn(u,.114,[[base,.087],[base+.11,.052],[head-.118,.045],[head,.079]],lime,7)
    const cy=(base+head)*.5
    const a=x+.136*s
    // Hammer the lozenge in one strip. Separate bars overlap at the tips.
    b.gilt.quad([x,cy-.341,.129],[a,cy,.129],[a-s*.032,cy,.129],[x,cy-.266,.129],brass)
    b.gilt.quad([x,cy+.341,.129],[a,cy,.129],[a-s*.032,cy,.129],[x,cy+.266,.129],brass)
  }
  const edge=[]
  for(let i=-8;i<=8;i++){
    const k=1-Math.abs(i)/8
    edge.push([x+Math.sign(i)*r*(1-k*k),head+.498*k,.114,.057])
  }
  g.tube(edge,lime,6)
  const cy=(base+head)*.5
  disk(b.gilt,x,cy,.139,.063,.063,gilt,12)
  band(g,x,head+.133,.176,.132,.041,.127,lime,12)
}

// Use the surveyed wall bays. None of these project into headroom
// over the market, or require changing the canopy or street footprint.
export function tradeFront(b,kind,w,floor,top){
  const span=top-floor
  if(kind===1){
    astrolabe(b,-w*.161,floor)
    for(const s of [-1,1]){
      const x=s*w*.167
      beam(b.oak,x,floor,x,top,.076,.158,.156,oak)
      for(const a of [-1,1])beam(b.oak,x+.058*a,top-.581,x+.513*a,top,.073,.107,.131,oak)
    }
    sill(b.oak,0,top-.171,.069,w-.052,.196,.179,oak)
    // Pegs beneath the jetty, with a few missing on the wet side.
    for(let i=-9;i<=9;i++){
      if(i===-6||i===7||i===8)continue
      const x=w*i/20
      sill(b.oak,x,floor-.137,.114,.137,.162,.34,glaze(oak,lime,(i+10)%4*.046))
      disk(b.metal,x,floor-.137,.287,.034,.034,iron,6)
    }
  }else if(kind===2){
    niche(b,-w*.384,floor,span)
    niche(b,w*.383,floor,span)
  }else if(kind===3){
    // A pair of faded terracotta courses, indexed by the width of
    // this particular house. Diamond insets stand proud of the frieze.
    const clay=0xa9543e
    for(let j=-10;j<10;j++){
      const x=(j+.5)*w/20
      const y=floor+.198
      const tint=glaze(clay,oak,(.117*(j+11))%.54)
      sill(b.trim,x,y,.056,w/20-.012,.319,.157,tint)
      if(j===-8||j===6)continue
      const d=.157
      b.trim.quad([x-d,y,.148],[x,y+.127,.143],[x+d,y,.148],[x,y-.127,.143],lime)
      disk(b.metal,x,y,.154,.058,.058,pitch,8)
    }
    sill(b.trim,0,floor+.366,.086,w-.048,.081,.216,lime)
    for(const s of [-1,1])niche(b,s*w*.166,floor+.235,span-.235)
  }
}
