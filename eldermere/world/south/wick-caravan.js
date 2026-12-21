import {Carving,glaze} from '../carve.js'
import {TAU,random} from '../land.js'
import {bead,stroke,seq} from './procession-chisel.js'

const {PI,sin,cos,abs}=Math
import {lot as site,bearing as angle,lampStock} from './lamp-ink.js'
const brass=0xb87a32,gilt=0xffc366,brake=0x432f24,red=0x872124,coal=0x242321,bronze=0x8b622f
const blue=0x22504c,oak=0x794530,berry=0x602321,plum=0x331823
// A covered lamp-seller's caravan with clouted wheels and missing shafts.
// The wain faces back up the pass. Its lanterns grow on the bank nearby.
function axle({casework:g,bright:w},s){
 const x=1.52*s,h=.762
 g.rod([x,h,-1.4],[x,h,1.4],.106,coal,9)
 for(const f of [-1,1]){
   const r=(a,d,dz=0)=>[x+d*cos(a),h+d*sin(a),f*(1.132+dz)]
   const ring=(m,d,dz,width,dye)=>m.tube(seq(40,t=>[...r(TAU*t,d,dz),width]),dye,6)
   ring(g,.686,.013,.084,oak)
   ring(g,.756,.013,.037,coal)
   ring(w,.694,.092,.016,brass)
   ring(w,.616,.016,.019,bronze)
   for(let j=0;j<13;j++){
     const a=TAU*j/13+s*.13
     g.rod(r(a,.098),r(a,.674),.044,brake,6,.027)
     w.rod(r(a,.211),r(a,.314),.046,brass,6,.033)
     w.rod(r(a,.568),r(a,.644),.036,red,5,.06)
     bead(w,r(a,.682,.09),.026,.026,.024,gilt,5,3)
   }
   const hub=(d,z1,z2,dye,width=d)=>w.tube([[x,h,f*z1,d],[x,h,f*z2,width]],dye,12)
   hub(.167,.94,1.23,brake,.15)
   hub(.151,1.212,1.276,brass)
   hub(.139,1.259,1.32,red,.094)
   bead(w,r(0,0,.196),.106,.106,.095,gilt)
   g.box(x,.903,.592*f,.238,.213,.209,brake,.81,.016)
 }
}
function lantern({bright:w,glow:l},x,h,z,r){
  const levels=[[-1.45,0,.4],[-1.137,.319,.6],[-1.06,.798,1.21],[-.951,.754,1.34],[-.841,.667,1],[.68,.81,.62],
    [.763,.957,1.07],[.923,.814,.81],[1.15,.41,.64],[1.21,.285,.83],[1.50,.07,.98]]
  w.turn(x,z,levels.slice(0,5).map(([a,b,c])=>[h+a*r,b*r,c]),brass,8)
  w.turn(x,z,levels.slice(5).map(([a,b,c])=>[h+a*r,b*r,c]),brass,8)
  l.turn(x,z,[[h-.938*r,r*.62,.63],[h-.526*r,r*.734,1.33],[h+.789*r,r*.816,.88]],0xffc361,8)
  for(let j=0;j<8;j++){
    const a=j*TAU/8,b=.673*r,d=.831*r
    w.rod([x+b*sin(a),h-.926*r,z+b*cos(a)],[x+d*sin(a),h+.785*r,z+d*cos(a)],.072*r,bronze,4,.062*r)
  }
  w.tube(seq(13,t=>[x+.312*r*cos(TAU*t),h+r*(1.704+.323*sin(TAU*t)),z,.048*r]),gilt,4)
}
// Small lancets, with brass leading round a warm core of coloured glass.
function window({casework:g,bright:w,pane:l},x,s,h,r,peak){
  const z=s*.926
  const arch=(t,k,dz)=>{
    const b=sin(t*PI)
    return [x-r*k*cos(t*PI),h+k*peak*b*(.79+.212*b**8),z+s*dz]
  }
  l.quad([x-r,h,z],[x-r,1.913,z],[x+r,1.913,z],[x+r,h,z],0xef7542)
  for(let i=0;i<16;i++)l.triangle([x,h,z],arch(i/16,1,0),arch((i+1)/16,1,0),i%2?0xb84420:0xe7742c)
  for(const [width,d,clr] of [[1.13,.058,brass],[.96,.031,coal],[.833,.013,gilt]]){
    w.tube(seq(16,t=>[...arch(t,width,.043),d]),clr,6)
    for(const f of [-1,1])w.rod(arch(f<0?0:1,width,.043),[x+r*f*width,1.901,z+s*.043],d,clr,6)
  }
  w.rod([x,1.904,z+s*.023],[x,h+peak,z+s*.023],.021,brake,5)
  for(const f of [-1,1]){
    for(let j=0;j<3;j++){
      const y=1.913+(h-1.913)*j/3,d=(h-1.913)/3
      w.tube([[x,y,z+s*.023,.015],[x+f*r*.8,y+d*.5,z+s*.023,.016],[x,y+d,z+s*.023,.015]],brake,4)
    }
    stroke(w,[[x,h,z+s*.043,.016],[x+f*r*.432,h+.04,z+s*.043,.02],
      [x+f*r*.442,h+.171,z+s*.043,.013],[x,h+peak*.76,z+s*.043,.011]],bronze,5,3)
  }
  g.box(x,1.898,z+s*.042,2.44*r,.109,.153,blue,1,.022)
  w.box(x,1.943,z+s*.091,2.57*r,.034,.117,gilt,1,.017)
}
function body(p){
 const {casework:g,bright:w}=p
 const rng=random(1327)
 axle(p,-1);axle(p,1)
 for(const s of [-1,1]){
   g.box(0,.997,.602*s,4.86,.209,.212,brake,.82,.024)
   // Broken at the yoke. The longer shaft has slumped into the verge.
   const end=s===1?3.13:3.46
   g.tube([[1.751,1.12,.643*s,.093],[2.44,.762,.58*s,.078],[end,s===1?.612:.072,.41*s,.056]],oak,7)
   w.rod([2.52,s===1?.754:.69,.55*s],[2.607,s===1?.724:.64,.54*s],.092,brass,7)
 }
 for(let j=0;j<11;j++){
   g.box(0,1.131,(j-5)*.166,4.786,.152,.164,oak,rng(.67,1.02),.006)
 }
 for(const s of [-1,1]){
   g.box(0,2.206,.817*s,3.976,2.14,.196,berry,.83,.026)
   for(let j=-10;j<=10;j++){
     const x=.19*j
     g.box(x,1.563,.924*s,.188,.715,.063,j%2?blue:0x224540,rng(.7,1.16),.012)
     if(j%2===0)bead(w,[x,1.687,.967*s],.043,.081,.02,brass,6,4)
   }
   for(const [y,h,d,tone] of [[1.169,.117,.13,bronze],[1.345,.059,.121,red],[1.815,.051,.097,brass],
     [3.12,.081,.067,blue],[3.223,.125,.121,bronze]])w.box(0,y,.943*s,4.232,h,d,tone,1,.024)
   for(let j=-2;j<=2;j++)window(p,.72*j,s,2.545,.265,j===0?.502:.409)
   for(const f of [-1,1]){
     const x=1.946*f,z=.921*s
     g.turn(x,z,[[1.179,.126],[1.392,.095],[1.421,.081],[2.69,.087],[2.76,.124],[2.964,.086],[3.283,.179]],blue,8)
     for(const y of [1.34,2.4,2.827,3.082])w.prism(x,y,z,.118,.13,.067,brass,8)
     w.tube(seq(28,t=>[x+.091*sin(TAU*t*3),1.383+1.311*t,z+.091*cos(TAU*t*3),.019]),bronze,4)
     stroke(w,[[x,2.95,z,.044],[x+.364*f,3.12,z+.047*s,.035],[x+.467*f,3.02,z+.115*s,.029],
       [x+.467*f,2.856,z+.118*s,.023]],brass,7,3)
     lantern(p,x+.467*f,2.453,z+.118*s,.207)
   }
 }
}

// A steep barrel of waxed cloth. Lower the broken stave just off centre,
// carry each pleat into the hem, then wrap it around the two corner posts.
function vault(p){
 const {casework:g,bright:w,silk:l}=p
 const roof=(u,v,offset=0)=>{
   const a=u*PI*.6,t=v*2-1
   const fold=.045*cos(t*PI*6+.04*sin(4*a))+.014*cos(t*PI*18+1.03*a)
   const r=1.16+offset+fold+.144*t**4-.233*Math.exp(-((t-.267)**2)*29)*cos(a)**2
   return [2.291*t,3.409+r*.887*cos(a),r*sin(a)]
 }
 // Rib lines sewn into the cloth.
 l.surface(red,42,76,(u,v)=>{
   const q=roof(2*u-1,v)
   return [...q,.896+.213*sin(33*u+4*v),u,v,glaze(berry,0xb53a24,.36+.21*sin(7*v+u*3.8))]
 })
 for(let j=0;j<=12;j++){
   const v=j/12
   w.tube(seq(36,t=>[...roof(t*2-1,v,.012),j%3?.024:.043]),j%3?brass:brake,6)
   if(j%3===0)w.tube(seq(34,t=>[...roof(2*t-1,v,.058),.016]),gilt,4)
 }
 for(const s of [-1,1]){
   const hem=(v,t)=>{
     const [x,y,z]=roof(s,v)
     return [x,y+.014-(.079+.193*abs(sin(PI*12*v)))*t,z+.07*s*t]
   }
   l.surface(blue,100,5,(v,t)=>[...hem(v,t),.81+.233*t])
   w.tube(seq(96,v=>[...hem(v,1),.021]),gilt,5)
   w.tube(seq(96,v=>[...hem(v,0),.041]),bronze,6)
   for(let j=0;j<12;j++){
     const [x,y,z]=hem((j+.5)/12,1)
     w.prism(x,y-.153,z,.036,.007,.169,gilt,6)
   }
   const x=2.001*s
   for(let i=-7;i<=7;i++){
     const z=i*.122,d=3.329+.919*Math.sqrt(1-(z/1.153)**2)
     g.box(x,(1.21+d)*.5,z,.117,d-1.21,.122,blue,.83+.149*cos(i*2),.009)
   }
   for(let j=-2;j<=2;j++)g.box(x+.084*s,2.096,j*.173,.062,1.791,.167,oak,.62+.13*sin(j*4),.008)
   for(const f of [-1,1]){
     w.box(x+.137*s,2.096,.467*f,.086,1.89,.081,brass,1,.023)
     w.box(x+.119*s,2.096+f*.819,0,.078,.109,1.061,red,1,.02)
     for(const off of [-1,1])bead(w,[x+.18*s,2.096+.819*f,.453*off],.04,.062,.075,gilt)
   }
   bead(w,[x+.149*s,1.956,.273],.077,.041,.049,gilt)
   for(const f of [-1,1]){
     // Painted door with a ward of beaten brass and two long strap hinges.
     const h=2.124+.554*f
     w.box(x+.133*s,h,-.292,.04,.053,.441,bronze,1,.009)
     for(const z of [-.452,-.251,-.099])bead(w,[x+.162*s,h,z],.017,.017,.017,gilt,5,4)
     stroke(w,[[x+.154*s,h-f*.014,-.228,.021],[x+.154*s,h+f*.035,.077,.018],
      [x+.154*s,h+f*.083,.197,.012],[x+.154*s,h+f*.096,.254,.002]],brass,4)
     stroke(w,[[x+.146*s,1.776,0,.017],[x+.146*s,2.124,.156*f,.021],[x+.146*s,2.458,0,.014]],bronze,5,3)
   }
   bead(w,[x+.152*s,2.102,0],.032,.104,.067,gilt)
   w.tube(seq(24,t=>[x+.186*s,1.896+.077*sin(TAU*t),.273+.071*cos(TAU*t),.017]),gilt,5)
   const rose=(a,r,d)=>[x+d*s,3.557+cos(a)*r,sin(a)*r]
   p.pane.face(seq(27,t=>rose(TAU*t,.459,.079)),0xdf642a)
   for(const r of [.456,.378,.146])w.tube(seq(28,t=>[...rose(TAU*t,r,.099),r>.44?.067:.021]),r===.378?brake:gilt,6)
   for(let j=0;j<10;j++){
     const a=j*TAU*.1
     w.tube(seq(8,t=>[...rose(a+t*TAU*.1,.157+.219*sin(t*PI),.101),.018]),brake,4)
   }
   bead(w,rose(0,0,.092),.085,.127,.127,gilt,7,6)
   const u=2.264*s
   w.turn(u,0,[[4.493,.173],[4.69,.094],[4.772,.104],[4.882,.034],[5.07,.021]],bronze,9)
   bead(w,[u,4.813,0],.109,.116,.103,gilt)
   w.tube(seq(25,t=>[u,5.28+.24*sin(TAU*t),.24*cos(TAU*t),.026]),gilt,6)
   w.rod([u,5.01,0],[u,5.596,0],.029,bronze,6,.016)
   w.rod([u,5.28,-.32],[u,5.28,.32],.018,bronze,6)
 }
 // A slack chain follows the low point in the roof, attached at two finials.
 const chain=t=>[2.24*(2*t-1),4.978-.49*sin(PI*t),.03*sin(3*PI*t)]
 w.tube(seq(28,t=>[...chain(t),.019]),bronze,5)
 for(let i=1;i<17;i++){
   const [x,y,z]=chain(i/17)
   bead(w,[x,y,z],.038,.048,.038,gilt,5,3)
 }
}

function stocks(p){
 const {casework:g,bright:w}=p
 // Fluted amphorae in a wooden crate, a stack of smaller lights, a
 // knocked-over pot and a handful of copper offerings off the track.
 const r=random(9741)
 for(const [x,z,k] of [[-3.143,1.18,.86],[-3.038,.615,.552],[.16,1.74,.51],[.861,1.396,.628],[-.337,-1.457,.64]]){
   g.turn(x,z,[[-.012,.179,.31],[.08,.24,.61],[.31,.332,.94],[.518,.281,1],[.638,.116,.863],[.802,.108,.94],[.845,.137,.98],[.864,.09,.71],[.713,.079,.18]].map(([h,d,u])=>[h*k,d*k,u]),r()<.4?blue:0xa44826,11)
   for(const y of [.18,.431,.626,.804]){
     const h=y*k,r=(y<.21?.277:y<.6?.313:y<.75?.14:.134)*k
     w.prism(x,h,z,r,r,k*.031,brass,11)
   }
   for(const s of [-1,1])stroke(w,[[x+k*.14*s,k*.663,z,.027],[x+k*.319*s,k*.71,z,.019],
       [x+k*.37*s,k*.597,z,.026],[x+k*.292*s,k*.451,z,.024]],brass,5,3)
 }
 for(const [x,z,d] of [[0,1.211,1],[-2.93,-.294,.821]]){
   for(let j=-1;j<=1;j++){
     g.box(x,.129+(j+1)*.136,z+.351*d,1.17*d,.128,.059,oak,.82,.006)
     g.box(x,.129+(j+1)*.136,z-.351*d,1.17*d,.128,.059,brake,.82,.006)
     for(const s of [-1,1])g.box(x+s*.561*d,.129+(j+1)*.136,z,.068,.128,.636*d,brake,.86,.007)
   }
   for(const k of [-1,1])for(const s of [-1,1])g.box(x+s*.538*d,.239,z+.321*k*d,.061,.56,.075,brass,1,.011)
   g.box(x,.05,z,1.11*d,.172,.659*d,brake,.7,.016)
   for(let j=-1;j<=1;j++)lantern(p,x+j*.365*d,.441+.131*r(),z+.082*sin(3.57*j),.191*d)
 }
 for(const [x,z] of [[1.684,1.95],[-2.226,1.802],[-3.886,1.168],[-4.273,1.527],[.146,-1.63]])lantern(p,x,.254,z,.218)
 for(let i=0;i<12;i++){
   const x=r(-.88,1.58),z=r(1.746,2.42)
   w.prism(x,-.003,z,r(.031,.066),.039,.016,r()<.67?brass:gilt,8)
 }
}
export function makePlace({land,nav,studio}){
 const [x,z]=site,y=land.heightAt(x,z)
 const p={casework:new Carving(),bright:new Carving(),pane:new Carving(),glow:new Carving(),silk:new Carving()}
 body(p)
 vault(p)
 stocks(p)
 const glass=lampStock(studio,'glass','gold','pane')
 const wick=lampStock(studio,'light','gold','oil')
 const oak=lampStock(studio,'oak','stone','body')
 const trim=lampStock(studio,'brass','gold','body')
 for(const [shape,brush,n,d,cast] of [[p.casework,oak,'oak carriage',185,true],
      [p.bright,trim,'gilded wheel',136,false],[p.pane,glass,'the window',158,false],
      [p.glow,wick,'the watch',139,false],[p.silk,'cloth','the waxed tilt',185,true]]){
    const whole=new Carving()
    whole.append(shape,x,y,z,angle)
    const pos=whole.p
    for(let i=0;i<pos.length;i+=3){
       const ground=land.heightAt(pos[i],pos[i+2])
       pos[i+1]+=Math.min(1,Math.max(0,1.74-2*(pos[i+1]-y)))*(ground-y)
    }
    studio.mount(whole,brush,'The lamp-seller · '+n,d,cast)
 }
 const block=(a,b,r,h)=>{
    const u=x+a*cos(angle)+b*sin(angle),v=z+b*cos(angle)-a*sin(angle)
    nav.trunk(u,v,r,h+.16,y-.16)
 }
 for(const a of [-1.672,-.026,1.647])block(a,0,1.111,4.49)
 for(const a of [-1.494,1.517])for(const b of [-1,1])block(a,b*1.011,.457,1.576)
 block(-2.913,.143,.627,.853)
 block(2.922,0,.653,1.076)
 block(-.06,1.326,.526,.954)

}
