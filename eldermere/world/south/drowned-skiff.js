import {glaze} from '../carve.js'
import {TAU,random,smooth} from '../land.js'
import {block,settle} from './drowned-fabric.js'

// The ferryman's boat is snagged in the mud by its stern. The port gunwale
// has gone under, with the broken sawn ends of the ribs still showing.
const [X,Y,Z]=[-10.469,.819,295.916]
const yaw=1.936,roll=-.201,fall=-.113
const {sin,cos,abs,max}=Math
const oak=0x75442c,tar=0x352523,rub=0x986a40,iron=0x393433

function world(x,y,z){
  const u=x*cos(roll)-y*sin(roll),v=x*sin(roll)+y*cos(roll)
  const w=v*sin(fall)+z*cos(fall)
  return [X+u*cos(yaw)+w*sin(yaw),Y+v*cos(fall)-z*sin(fall),Z+w*cos(yaw)-u*sin(yaw)]
}
function frame(t){
  const w=.697*Math.pow(max(0,1-t*t),.691)*(1-.163*t)+.017
  return [w,.579+.289*t*t+.139*t*t*t]
}
function shell(t,v,s,d=0,l=1){
  const [w,h]=frame(t)
  return [s*(w*(.181+.821*Math.pow(v,.62))+d),.119*t*t+h*v,2.43*t+.071*v*t,l]
}

function strakes(body,rnd){
  const {oak:wood,trim}=body
  for(const side of [-1,1]){
    const rows=6,count=19
    for(let i=0;i<rows;i++){
      const low=i/rows,high=(i+1)/rows
      const tint=glaze(oak,rub,rnd(.133,.744))
      const planks=[]
      for(let j=0;j<=count;j++){
        const t=(j/count)*2-1
        const torn=side>0&&i>2&&j>0&&j<5
        const cut=torn?rnd(.014,.126):rnd(.001,.008)
        const face=shell(t,high-cut,side,.017,1.169)
        const bottom=shell(t,low,side,.034,.687)
        const seam=shell(t,low,side,-.019,.543)
        const back=shell(t,high-cut,side,-.011,.883)
        planks.push([bottom,face,back,seam])
        if(!j||torn&&j<i-1)continue
        const [a,b,c,d]=planks[j-1]
        wood.quad(a,b,face,bottom,i===5?tar:tint)
        wood.quad(b,c,back,face,i>=4?rub:tint)
        wood.quad(c,d,seam,back,tint,.657)
        if(i>2&&j%2===0&&!torn){
          const nail=shell(t,high-.047,side,.031)
          trim.rod(nail,shell(t,high-.047,side,.052),.019,iron,5,.011)
        }
      }
      if(i===5){
        const gunwale=planks.slice(side>0?4:0).map(([a,b])=>[...b.slice(0,3),.053])
        wood.tube(gunwale,rub,6,.918)
      }
    }
    for(let i=-4;i<=4;i++){
      const t=i*.193,cut=side>0&&i< -2
      const rib=[]
      for(let j=0;j<=5;j++){
        const p=shell(t,j*.192,side,-.039)
        rib.push([...p.slice(0,3),.046])
      }
      if(cut){
        const top=rib[5].slice()
        top[1]+=rnd(.119,.274);top[0]+=rnd(-.056,.103);top[3]=.016
        rib.push(top)
      }
      wood.tube(rib,rub,5,.843)
    }
    // The pale rubbing strake once continued all the way to the stern.
    const wire=[]
    for(let j=0;j<=18;j++)wire.push([...shell(j/10-.814,.793,side,.041).slice(0,3),.014])
    trim.tube(wire,0x998058,4)
  }
  for(const t of [-1,1]){
    const [w,h]=frame(t)
    wood.tube([[0,.024,2.184*t,.093],[0,.263,2.471*t,.086],
      [0,h+.133,2.526*t,.064],[0,h+.327,2.594*t,.027]],oak,7)
  }
  for(const t of [-.49,.119,.659]){
    const [w,h]=frame(t)
    wood.box(0,h*.738,2.482*t,1.704*w,.066,.342,rub,.844,.031)
    wood.box(0,h*.738-.057,2.482*t,1.549*w,.087,.124,tar,.847)
  }
  // The snapped loom of the oar crosses the middle thwart.
  wood.rod([-.653,.609,.789],[.724,.597,-.371],.033,rub,7,.048)
  wood.rod([-.635,.609,.774],[-.774,.612,.891],.053,oak,7,.044)
  trim.rod([.552,.539,-.318],[.757,.539,-.318],.024,iron,6)
  for(const u of [.578,.711]){
    trim.rod([u,.537,-.318],[u,.68,-.318],.018,iron,5,.022)
  }
  const blade=(t,v)=>[.701+t*.686,.584-.294*t+v*.028,-.36-.613*t+v*.083]
  wood.quad(blade(0,-.416),blade(.87,-1),blade(.98,1),blade(0,.321),rub,.917)
  wood.rod(blade(0,0),blade(.824,0),.047,oak,5,.014)
}

function coil(q){
  const rope=[]
  for(let i=0;i<=77;i++){
    const t=i/77,r=.091+.248*t,a=t*TAU*3.44
    const x=cos(a)*r,z=.286+sin(a)*r
    const h=.484+.006*cos(3.81*a)-.169*smooth(.139,.33,abs(z-.294))
    rope.push([x,h,z,.022])
  }
  q.trim.tube(rope,0x947347,5)
}

function lantern(q){
  const [x,y,z]=world(0,1.16,2.477)
  const arch=x+.374
  q.trim.rod(world(0,1.061,2.501),[x,y-.14,z],.061,iron,6,.046)
  q.oak.tube([[x,y-.326,z,.035],[x,y+.374,z,.029],[x+.114,y+.491,z,.028],
    [arch-.051,y+.438,z,.024],[arch+.096,y+.357,z,.021]],iron,6)
  q.oak.rod([arch,y+.392,z],[arch,y+.239,z],.011,iron,5)
  q.gilt.turn(arch,z,[[y+.109,.174,.744],[y+.126,.161,1.117],[y+.226,.076,.773],
    [y+.267,.044,.716],[y+.292,.008,.813]],0x95714b,8)
  q.trim.prism(arch,y-.264,z,.146,.162,.063,iron,8)
  q.wax.turn(arch,z,[[y-.21,.098,.691],[y-.161,.117,.849],[y+.05,.136,1.017],[y+.123,.126,.823]],
    0xec8d32,8)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    const b=a+TAU/6,lo=[arch+.127*sin(a),y-.241,z+.127*cos(a)]
    q.oak.rod(lo,[arch+.154*sin(a),y+.128,z+.154*cos(a)],.014,iron,4)
    q.trim.rod(lo,[arch+.154*sin(b),y+.128,z+.154*cos(b)],.008,iron,4)
  }
}

export function skiff({nav},q) {
  const body=block()
  strakes(body,random(548224))
  coil(body)
  settle(q,body,X,Y,Z,yaw,roll,fall)
  lantern(q)
  for(let i=-5;i<=5;i++){
    const t=i*.19,[w,h]=frame(t),[x,y,z]=world(0,h*.47,2.47*t)
    nav.trunk(x,z,w+.079,h+.517,.743)
  }
  const [x,y,z]=world(0,1.16,2.477)
  nav.trunk(x,z,.147,1.781,.8)
  nav.trunk(x+.374,z,.156,.862,y-.351)
}
