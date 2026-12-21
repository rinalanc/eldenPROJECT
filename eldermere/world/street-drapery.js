import {PI,TAU,hash,glaze,mix,oak,iron,brass} from './street-bench.js'
const {sin,cos,abs}=Math

const linen=0xd2a665, madder=0xa63226, indigo=0x386569, cord=0x946744

// All seams belong to the fabric itself. The two sides of every seam
// share an edge, even where the valance folds over the head rail.
function tent(b,seed,wax,front){
  const g=b.cloth
  const dye=wax?(front?madder:0x703027):(front?indigo:0x665039)
  const edge=wax?linen:0xb5ad7c
  const ripple=5*hash(seed,722)
  const lobes=wax?7:5,steps=8,count=lobes*steps
  const fabric=(u,v)=>{
    const x=2*u-1,z=mix(-.729,.735,v)
    const p=u*lobes*TAU+.27*sin(4.1*v+ripple)
    const fold=.021*cos(p)+.008*sin(p*2-.7*v)+.006*sin(42*u-ripple)
    const sag=(1-x*x)*(.048+.024*v)+.086*sin(v*PI)
    const light=.786+.173*cos(p+.713)+.086*sin(2*p-.631)
    return [1.604*x,2.803-.424*v-sag+fold,z,light,u,v]
  }
  for(let j=0;j<lobes;j++){
    const k=hash(seed,j)
    const pigment=glaze(dye,wax?0x4b1d21:0x252f2c,.076+.397*k)
    const width=wax?.095:.123
    const cloth=(u,v)=>fabric((j+u)/lobes,v)
    g.surface(j===1||j===lobes-1?edge:glaze(dye,edge,.262),1,6,(_,v,i)=>cloth(i/steps,v))
    g.surface(pigment,steps-1,6,(u,v)=>cloth((1+u*(steps-1))/steps,v))
    // Tattered linen below the last stitched welt. Each lobe has its
    // own cut and tension. The apothecary's corners are looped back up.
    const drop=(u,v)=>{
      const [x,y,z,l]=cloth(u,1)
      const belly=sin(PI*u)
      const hem=wax?(.118+.036*k)*belly**.83:.131*belly**1.85
      const length=width+hem+(front&&j===0?.036*belly:0)
      const lift=front?0:.051*sin(u*PI)**2
      return [x+.008*v*sin(x*8.69),y-v*(length-lift),z+v*(.024+.019*cos(x*10.3)),l*(1.21-.39*v),u,v]
    }
    const ribbon=(lo,hi,tint)=>g.surface(tint,steps,1,(u,v)=>drop(u,mix(lo,hi,v)),true)
    ribbon(0,.681,pigment)
    ribbon(.681,.814,edge)
    ribbon(.814,1,glaze(pigment,0x381b1f,.34))
    if(front&&((wax&&j%3===0)||(!wax&&j===2))){
      const [a,c,d]=drop(.5,1)
      b.gilt.turn(a,d,[[c-.012,.021],[c+.018,.018]],brass,6)
      b.cloth.turn(a,d,[[c-(wax?.071:.044),.032,.69],[c-.019,.009,.76],[c-.01,.014]],edge,6)
    }
  }
  // One side is reefed against a back upright. This gives a dark
  // return that the flame tips and dried poppy heads show up against.
  const sign=wax?-1:1
  const side=(u,v)=>{
    const [x,y,z]=fabric(sign>0?1:0,u)
    const fold=.049*sin(15.3*u+.94*v)+.013*sin(36.2*u)
    const tuck=1.434*(1-u)**2+.139+.074*sin(PI*u)
    return [mix(x,sign*(1.493+fold),v),y-v*tuck,z+v*(.176-.329*u),.731+.22*cos(15.3*u+.67),u,v]
  }
  g.surface(dye,12,4,(u,v)=>side(u,v*.93))
  g.surface(glaze(edge,dye,.244),12,1,(u,v)=>side(u,.93+.07*v))
}

// A brocade counter fall is pinned under the lip, with a deep central
// pleat. Keep the cloth clear of the raised wood grain and the legs.
function fall(b,seed,wax,front){
  const g=b.cloth
  const dye=wax?0x90271e:0x275658
  const tape=wax?0xdb9a46:0xb4a66b
  const center=wax?-.253:.519,half=wax?.857:.688
  const phase=seed*.85
  const panel=(u,v)=>{
    const x=2*u-1
    const phi=27*u+phase+.43*sin(4*v+phase)
    const folds=.029*sin(phi)+.013*sin(2*phi+.89)
    const drop=front?.337+.356*(1-abs(x)):.292+.211*(1-x*x)
    return [center+half*x+.021*v*sin(4*u),.862-v*(drop+.029*sin(3*phi*.34)),
      .582+(.307+.693*v)*folds,.926+.26*cos(phi-.55)-.13*v,u,v]
  }
  const edging=(lo,hi,pigment)=>g.surface(pigment,24,1,(u,v)=>panel(u,mix(lo,hi,v)),true)
  edging(0,.117,glaze(tape,dye,.28))
  edging(.117,.76,dye)
  edging(.76,.813,tape)
  edging(.813,.883,0x362727)
  edging(.883,.912,tape)
  edging(.912,1,dye)
  g.surface(dye,24,1,(u,v)=>{
    const [x,y,z]=panel(u,0)
    return [x,y+.021*v,z-.053*v,.707]
  })
  for(const u of [.079,.921]){
    const [x,y,z]=panel(u,.076)
    b.gilt.rod([x,y,z-.03],[x,y,z+.021],.021,brass,6,.014)
  }
}

function poles(b,front){
  const w=1.492
  for(const s of [-1,1]){
    const x=w*s
    b.oak.rod([x*.97,0,-.451],[x,2.723,-.579],.067,oak,6,.048)
    b.oak.rod([x,.777,.463],[x,2.339,.577],.063,oak,6,.048)
    b.oak.rod([x,2.298,.69],[x,2.742,-.661],.056,oak,5)
    b.oak.rod([x,1.951,-.521],[x,2.419,.121],.053,oak,5)
    b.oak.rod([x,1.868,.548],[s*1.194,2.281,.57],.039,oak,5)
    // Cross-bound lashings at the foot and the head of the brace.
    for(const [h,z] of [[1.855,.545],[2.122,.563]]){
      b.oak.turn(x,z,[[h-.039,.058],[h-.016,.067],[h+.036,.061]],cord,7)
    }
    if(front)b.gilt.turn(x,.545,[[1.839,.069],[1.857,.068]],brass,7)
  }
  b.oak.rod([-1.533,2.699,-.571],[1.544,2.691,-.57],.06,oak,7)
  b.oak.rod([-1.532,2.299,.57],[1.555,2.296,.57],.046,oak,6)
}

function rack(b,wax,front){
  // The candles hang in pairs from the same wick. Their ends are
  // broader where the last dip cooled. Only the tapers below are lit.
  const side=wax?1:-1,x0=front?.398:.742,h=2.111,z=.241
  const x1=1.479
  b.oak.rod([side*x0,h,z],[side*x1,h,z],.031,oak,7)
  for(const x of [x0+.047,x1-.061]){
    b.metal.rod([side*x,h,z],[side*x,2.417,.136],.012,iron,4)
    b.oak.rod([side*x,2.287,.566],[side*x,2.569,-.286],.031,oak,5)
  }
  if(wax){
    const pairs=front?4:2
    for(let i=0;i<pairs;i++){
      const x=x0+(x1-x0)*(i+.5)/pairs
      for(const s of [-1,1]){
        const a=x+s*.047,w=z+.027*sin(4*i+s)
        const low=h-.427-.088*sin(2.37*i)-.031*s
        const candle=i===2?0xa95832:glaze(0xcf9752,0xf4d986,.43+.29*s)
        const t=.013*sin(i-s)
        b.trim.turn(a,w,[[low,.004,.556,t],[low+.012,.037,.815,t],
          [low+.086,.034,.917,t*.86],[h-.149,.024],[h-.096,.013,.708]],candle,6,0,
          ([X,Y,Z,k,u,v])=>[X,Y,Z,k,24+u,v])
        b.oak.tube([[x,h+.029,z,.007],[a,h+.018,w,.007],[a,h-.101,w,.007]],cord,4)
      }
    }
    return
  }
  // Poppies drying head down. Keep their copper calyces apart from
  // the grey-green sage. The empty gap leaves a view of the jars.
  for(const [u,length,n] of front?[[.586,.461,5],[1.174,.609,8]]:[[1.063,.494,6]]){
    b.oak.rod([-u,h+.021,z],[-u,h-.144,z],.014,cord,5)
    for(let i=0;i<n;i++){
      const a=2.397*i+u,dx=sin(a),dz=cos(a)
      const v=i/n,t=.034+.143*v
      const x=-u+t*dx,y=h-length+.187*v*v,d=z+t*dz
      b.oak.tube([[-u+.058*dx,h-.022,z+.047*dz,.008],
        [-u,h-.109,z,.011],[x,y,d,.009]],0x908244,4)
      const p=[-u,h-.109,z,.571]
      const end=[x+.117*dx,y-.056,d+.117*dz,.913]
      const mid=[x+.046*dx,y+.083,d+.046*dz,1.051]
      for(const s of [-1,1]){
        const q=[mid[0]+s*.055*dz,y+.109,mid[2]-s*.055*dx,.731]
        b.leaf.quad(q,end,mid,p,s>0?0x8f9351:0x687344)
      }
      if(i%3===2)continue
      b.trim.turn(x,d,[[y-.109,.013,.767],[y-.084,.051],[y-.039,.054],
        [y+.01,.018,.826]],0xb4492d,6)
      b.gilt.turn(x,d,[[y-.119,.037],[y-.103,.015]],0xd09c53,5)
    }
    b.oak.turn(-u,z,[[h-.142,.024],[h-.102,.019],[h-.078,.028]],cord,7)
  }
}

export function canopy(b,seed,wax,front){
  poles(b,front)
  tent(b,seed,wax,front)
  fall(b,seed,wax,front)
  rack(b,wax,front)
}
