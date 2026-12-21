import {Carving,C,glaze,random,fair,ring,bead,cord,tau} from './whale-cut.js'

const {sin,cos,min}=Math
const iron=0x423738,brass=0xbd8748,verdigris=0x44635f,hemp=0x977555,wood=0x614133

function post(b,m,x,z,h,r,seed) {
  const lean=.122*sin(seed)
  const bark=(p,a,j)=>{
    const k=j===6?0:.019*cos(6*a+j*.1)+.012*sin(8*a)
    p[0]+=lean*p[1]+k*cos(a)
    p[2]+=.069*p[1]+k*sin(a)
    if(j===5)p[1]+=.024*h*sin(a*3)
    p[3]*=1+.126*cos(11*a)
    return p
  }
  b.turn(x,z,[[-.116,r*1.21,.537],[.156,r*1.081,.649],[.54*h,r,.819],[.901*h,r*.938],[.961*h,r],[h,.921*r],[h+.047,.001]],wood,9,0,bark)
  const point=(t,d=0)=>[x+lean*t*h,t*h,z+.069*t*h,d]
  for(const t of [.672,.851])m.tube([point(t,r*1.059),point(t+.052,r*1.081)],iron,8)
  const p=point(.763)
  ring(m,[p[0],p[1],p[2]-r],r*.656,r*.71,.343,.031,brass,5,11)
  const wraps=[]
  for(let j=0;j<=48;j++){
    const a=tau*j/15,t=.457-.137*j/48,q=point(t)
    wraps.push([q[0]+(r+.035)*sin(a),q[1]+.017*cos(a),q[2]+(r+.035)*cos(a),.033])
  }
  b.tube(wraps,hemp,5)
  cord(b,[wraps[0],[x-.28,h*.229,z+.163],[x-.389,.053,z-.19],[x-.67,.011,z-.484]],.029,hemp,5,.021,9)
}

function hook(b,m,x,z) {
  const p=(u,v,r)=>[x+u,v,z+v*.211,r]
  const arm=fair([p(-.883,.757,.053),p(-.65,.342,.087),p(-.249,.097,.119),
    p(.02,.084,.142),p(.421,.183,.13),p(.651,.46,.09),p(.733,.84,.057)],13)
  m.tube(arm,iron,7)
  m.tube([p(.011,.036,.137),p(-.056,.433,.087),p(-.146,1.283,.083),p(-.228,1.817,.059)],iron,7)
  ring(m,[x-.214,1.966,z+.413],.163,.191,.073,.046,brass,5,12)
  b.rod([x-.754,1.613,z+.162],[x+.42,1.723,z+.54],.109,verdigris,6,.083)
  const loops=[]
  for(let j=0;j<3;j++){
    const t=j*.061
    loops.push([x-.278,1.736+t,z+.431],[x-.238,1.815+t,z+.537],[x-.134,1.809+t,z+.424],
      [x+.176,1.613+t,z+.335],[x+.67,1.241+t,z+.158],[x+.846,1.361+t,z+.336],[x+.827,1.396+t,z+.592],
      [x+.021,1.522+t,z+.528])
  }
  loops.push([x-.278,1.916,z+.431],[x-.202,1.844,z+.393])
  cord(b,loops,.027,hemp,5,0,61)
  for(const c of [[x-.754,1.613,z+.162],[x+.42,1.723,z+.54]])bead(m,c,.061,.103,.108,brass,7,4)
  for(const s of [-1,1]){
    const a=s===-1?arm[0]:arm.at(-1)
    b.triangle(a.slice(0,3),[a[0]+.23*s,a[1]-.216,a[2]+.018],
      [a[0]-.079*s,a[1]+.344,a[2]-.017],iron)
    b.triangle(a.slice(0,3),[a[0]-.187*s,a[1]-.087,a[2]+.037],
      [a[0]-.079*s,a[1]+.344,a[2]-.017],brass)
    m.tube([p(-.142,1.482+s*.134,.103),p(-.151,1.546+s*.134,.101)],brass,7)
  }
  const rope=[]
  for(let i=0;i<=34;i++){
    const a=i*tau/8.94
    rope.push([x-.171+.121*sin(a),.891+i*.014,z+.21+.12*cos(a),.024])
  }
  b.tube(rope,hemp,5)
}
function flint(b,x,z,r,h,rand,shimmer=false){
  const dye=shimmer?glaze(0x66554b,0xb6a786,rand(.09,.91)):glaze(0x3e3932,0x595950,rand())
  const n=5+Math.floor(rand(0,3)),s=rand(.44,.887),a=rand(0,tau)
  const u=sin(a),v=cos(a),edge=[]
  for(let j=0;j<n;j++){
    const q=tau*j/n+rand(-.16,.184),l=rand(.719,1.281)
    const g=l*r*cos(q),k=l*r*sin(q)*s
    edge.push([v*g-u*k,u*g+v*k,rand(.348,.816)])
  }
  for(let j=0;j<n;j++){
    const p=edge[j],q=edge[(j+1)%n]
    const a=[x+p[0],-.029,z+p[1],.291],c=[x+q[0],-.029,z+q[1],.294]
    const d=[x+.717*q[0],q[2]*h,z+.727*q[1],.967],e=[x+.717*p[0],p[2]*h,z+.727*p[1],1.04]
    b.quad(a,c,d,e,dye)
    b.triangle(e,d,[x+.051*r,h,z-.037*r,1.097],dye)
  }
}

export function strand({nav},plates){
  const b=new Carving(),m=new Carving(),d=new Carving(),rand=random(36485)
  for(const [x,z,h,r] of [[6.97,-16.382,1.637,.253],[9.161,-14.867,.993,.191],[-5.816,-17.061,1.155,.19],
    [-5.232,-15.176,.818,.181],[-12.13,1.741,1.382,.213],[13.147,-3.681,1.14,.221]]){
    post(b,m,x,z,h,r,rand(0,tau))
    nav.trunk(C.x+x,C.z+z,r+.127,h+.12,C.y)
  }
  hook(b,m,6.223,-16.651)
  nav.trunk(C.x+6.223,C.z-16.5,.892,2.13,C.y)
  // Rounded beach flints only fringe the riding surface. Their tops
  // never exceed the height of a patch of grass.
  for(let i=0;i<279;i++){
    const z=rand(-23.891,28.39),t=(z+23.891)/52.281,s=rand()>.5?1:-1
    const x=(z< -8.112?3.35:1.953-.293*sin(.173*z))*s+rand(-.427,.52)
    const r=rand(.042,.284)*(i%3?.616:1.33)
    flint(d,x,z,r,min(.093,r*.44),rand,i%12===0)
  }
  for(let i=0;i<87;i++){
    const a=rand(0,tau),r=rand(.26,1.472)
    flint(d,-2.426+sin(a)*r,-7.202+cos(a)*r*.731,rand(.039,.23),rand(.029,.106),rand,i%5===0)
  }
  // A few sprung boards and iron nails remain against the buried keel.
  for(let j=0;j<7;j++){
    const x=rand(13.87,15.391),z=rand(-8.69,-3.33)
    const p=[x,.017,z],q=[x+rand(1.15,1.86),rand(.12,.781),z+.59]
    b.rod(p,q,.146,wood,4,.108)
    d.rod([x+.171,.123,z+.083],[x+.187,.223,z+.087],.021,iron,5)
    nav.trunk(C.x+x+.56,C.z+z+.163,.76,.836,C.y)
  }
  plates.hull.append(b,C.x,C.y,C.z)
  plates.trim.append(m,C.x,C.y,C.z)
  plates.etch.append(d,C.x,C.y,C.z)
}
