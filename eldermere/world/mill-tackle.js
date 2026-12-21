import {glaze} from './carve.js'
import {TAU,PI,random} from './land.js'
import {timber,oak,tawny,peat,lead,brass,edge} from './joinery.js'
import {bentStock} from './mill-stock.js'
const {sin,cos}=Math
const wire=0x605342,rust=0x764c2c,cord=0xb28549

function tack(g,x,y,z,r,tint=0x967447) {
  const p=[x,y,z-.551*r]
  g.rod([x,y,z+.374*r],p,r,tint,6,.737*r)
  g.face(Array.from({length:6},(_,i)=>[x+.742*r*cos(i*PI/3),
    y+.742*r*sin(i*PI/3),p[2]]),tint,.849)
}

function bind(out,x,y,z,r,n,turns,tint){
  const line=[]
  for(let j=0;j<=n*turns;j++){
    const a=TAU*j/n
    line.push([x+sin(a)*r,y+j*.019/n,z+cos(a)*r,.012,.924+.106*sin(.421*j)])
  }
  out.tube(line,tint,4)
}

// Turned iron shoe and a splice below the lamp. Leave the axis of
// the grip and the full swept volume of the crank clear.
export function lampPost(frame,metal,sluice) {
  const x=sluice.x+.585,z=-116.35
  metal.turn(x,z,[[1.108,.137,.547],[1.179,.143,.69],[1.218,.128],
    [1.394,.116,.778],[1.417,.128],[1.439,.105,.731]],wire,7)
  for(const y of [1.223,1.397,2.631,2.951,3.064]){
    metal.prism(x,y,z,.121,.122,.035,lead,7)
    for(const a of [-1.977,-2.769,1.914]){
      const u=x+sin(a)*.117,v=z+cos(a)*.117
      metal.rod([u,y+.017,v],[u+.014*sin(a),y+.017,v+.014*cos(a)],.012,
        y<2?rust:brass,5,.008)
    }
  }
  bind(metal,x,2.534,z,.112,10,5,cord)
  bind(metal,x,1.449,z,.11,10,4,0x865b32)
  frame.tube([[x-.081,2.609,z-.091,.014],[x-.103,2.557,z-.091,.016],
    [x-.139,2.517,z-.063,.011],[x-.13,2.472,z-.061,.004]],tawny,4)
  const rng=random(6092)
  // Strips of sapwood exposed between the old cracks on the lee side.
  for(let j=0;j<13;j++){
    const a=-3.911+.281*j+rng(-.066,.061),y=rng(1.509,2.242)
    const t=rng(.079,.336)
    const at=(u,v,w)=>[x+sin(a+u)*w,y+v*t,z+cos(a+u)*w]
    frame.triangle(at(0,0,.106),at(.092,.297,.114),at(.037,1,.108),
      j%3?peat:0xb07b47,.852)
  }
  // Strap the tenon where it meets the suspended lantern bracket.
  for(const dx of [-.207,-.496]){
    metal.box(x+dx,3.012,z,.061,.122,.129,wire,.972,.01)
    tack(metal,x+dx,3.011,z-.068,.014,brass)
  }
  metal.prism(x,3.349,z,.037,.024,.064,rust,7)
  metal.turn(x,z,[[3.405,.031],[3.435,.061],[3.491,.025],[3.553,.001]],0xb57a34,7)
  const back=sluice.z-.249
  for(const v of [1.313,2.632,2.869]){
    const wide=v>2.81
    metal.box(x,v,back,wide?.341:.246,.061,wide?.349:.259,lead,.891,.032)
    for(const s of [-1,1])tack(metal,x+.063*s,v,back-(wide?.176:.131),.017)
  }
  metal.box(x,2.348,back-.123,.214,.39,.049,wire,.846,.018)
  for(const s of [-1,1])tack(metal,x+.069*s,2.221,back-.151,.021)
}

// Coil the line around a single cleat, with the free end tucked
// behind two smaller turns. The lower bend sags under its own weight.
function rope(out,x,y,z) {
  out.rod([x,y,z+.254],[x,y,z-.089],.029,wire,7,.033)
  out.rod([x,y,z-.077],[x,y+.059,z-.102],.033,rust,6,.019)
  for(let i=0;i<4;i++){
    const line=[]
    const depth=.038-.021*i,drop=.351+.018*i
    for(let j=0;j<=20;j++){
      const a=TAU*j/20,s=sin(a),q=cos(a)
      const width=.086+.009*i+.034*(1-q)
      line.push([x+s*width+.023*s*q,y+.043-drop*(1-q),
        z+depth+.026*s+.016*cos(a*3+i),.015,.963-.219*cos(2*a+.3*i)])
    }
    out.tube(line,i%2?cord:0x936533,5)
  }
  for(let j=0;j<3;j++){
    const band=Array.from({length:13},(_,i)=>{
      const a=TAU*i/12
      return [x+.129*sin(a),y-.101-j*.025,z-.077*cos(a),.014]
    })
    out.tube(band,0x896339,4)
  }
  out.tube([[x,y-.119,z-.066,.013],[x+.086,y-.205,z-.091,.012],
    [x+.079,y-.38,z-.051,.011],[x+.022,y-.423,z-.074,.007]],cord,5)
}

function handTools(f,metal,x,y,z) {
  f.box(x,y,z,.876,.111,.098,oak,1,.014)
  for(const s of [-1,1]){
    tack(metal,x+.385*s,y,z-.054,.02,lead)
    f.rod([x+.185*s,y,z-.016],[x+.185*s,y+.016,z-.159],.018,edge,6,.023)
  }
  // A woodworker’s mallet with a wedged, slightly tapered handle.
  const u=x+.185
  f.rod([u,y+.024,z-.083],[u-.084,y-.588,z-.113],.026,tawny,7,.031)
  timber(f,[u-.161,y-.531,z-.1],[u+.038,y-.56,z-.105],.111,0xa37546,.128)
  for(const s of [-1,1])f.box(u-.061+.065*s,y-.546-.013*s,z-.107,.023,.127,.146,wire,.753,.007)
  // A worn, broad peel for lifting grain. Keep its blade on the
  // shadow side of the landing and wholly behind the existing beam.
  const v=x-.184
  f.rod([v,y+.023,z-.109],[v-.022,y-.592,z-.094],.026,edge,6,.023)
  const edgeAt=(h,r,d)=>[[v-r-.023,h,z-.1-d],[v+r-.023,h,z-.1-d],
    [v+r-.023,h,z-.1+d],[v-r-.023,h,z-.1+d]]
  const top=edgeAt(y-.421,.027,.017),neck=edgeAt(y-.513,.105,.023),tip=edgeAt(y-.756,.133,.009)
  f.wall(top,neck,tawny,1,false)
  f.wall(neck,tip,0x97693a,1,false)
  f.face(top,tawny)
  f.face(tip,oak,.71,true)
  for(const s of [-1,1])tack(metal,v-.023+s*.064,y-.568,z-.124,.026)
}

export function raceTools(f,metal,race,y,end){
  handTools(f,metal,-59.519,2.127,-113.321)
  rope(metal,-60.089,2.398,-113.909)
  f.box(-60.089,2.451,-113.658,.146,.241,.707,oak,.681,.021)
  const rnd=random(1318)
  const z=race-.814
  // Behind the narrow rail, oak liners close the gap between the
  // lower board and the water line. The inner faces stay in shade.
  for(const s of [-1,1]){
    const x=end-s*.65,r=race+s*.487
    timber(f,[-67,y(-67)+.189,r],[x,y(-56)+.189,r],.451,0x503428,.079,.723)
  }
  for(const x of [-65.06,-62.45,-60.48,-58.43]){
    const h=y(x)
    // Bent straps hug the thick lower board and turn back in
    // towards the much narrower rail along the rim of the trough.
    const bend=[[-.271,.093],[-.071,.057],[.074,-.019],[.241,-.017],
      [.334,.135],[.386,.166],[.456,.166],[.464,.311],[.369,.311]]
    bentStock(metal,bend.map(([u,v])=>[x,h+u,z+v]),.026,.129,wire,.841,true)
    tack(metal,x,h+.151,z-.035,.027)
    tack(metal,x,h+.421,z+.151,.021)
    for(const v of [1.284,h-.257]){
      metal.box(x,v,race-.504,.191,.103,.191,wire,.771,.031)
      tack(metal,x,v,race-.607,.029,0x998057)
    }
    for(const s of [-1,1])tack(metal,x+.543*s,h-.421,race-.595,.031,0x97613a)
  }
  // Splayed, dark grain checks score the front board at its wet edge.
  for(let i=0;i<48;i++){
    const x=-64.64+(i%16)*.461+rnd(-.036,.056),w=rnd(.099,.347)
    const offset=.1+.035*Math.floor(i/16)+rnd(-.003,.006)
    const at=(u,v)=>[x+u,y(x+u)+offset+v,z-.002]
    const shade=glaze(0x39221c,tawny,rnd(.036,.677))
    f.triangle(at(0,0),at(w*.347,rnd(.008,.026)),at(w,.007),shade)
  }
}
