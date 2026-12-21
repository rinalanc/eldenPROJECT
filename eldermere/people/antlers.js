import * as THREE from 'three'
import { Etch, joint, circle, TAU, dice, spline, vec } from './etch.js'
import { createAntlerChapel } from '../world/antler.js'

const { sin, cos, PI, abs, pow }=Math
const rootBone=0x917246, bone=0xc4a875, bleached=0xead3a4
const bronze=0x805129, gold=0xd2a355, light=0xfce09f, umber=0x55361d
const ivy=[0x405832,0x73813e,0x666923,0x9b9a46]

// A branching beam opens out into a palm at the top. The striations follow
// the curvature of each tine all the way to its bleached tip.
function beam(b,s) {
  const mirror=keys=>keys.map(([x,y,z,r])=>[s*x,y,z,r])
  const branch=(r,keys,n=9,sections=14)=>{
    b.line((u,v)=> {
      const p=sin(TAU*u*6.13+v)
      return v>.83?bleached:p<-.671?rootBone:p>.26?bleached:bone
    },mirror(keys),r,n,sections)
  }
  branch(.169,[
    [.218,-.149,-.053,.81],[.259,.101,.021,1.12],[.378,.371,.131,1],
    [.576,.561,.209,.934],[.919,.74,.234,1.02],[1.389,.937,.145,.921],
    [1.841,1.21,.173,.94],[2.112,1.54,.368,.897],[2.288,1.994,.57,1.164],
    [2.376,2.398,.709,.984],[2.538,2.789,.781,1.334],[2.669,3.201,.874,.816]
  ],15,41)
  // Brown, pearled coronets above the ears.
  for(let i=0;i<4;i++) {
    const y=.047+i*.044,x=s*(.269+.013*i),r=.187+.013*sin(3*i)
    b.loop(i===2?rootBone:bone,circle(19,a=>[x+r*sin(a),y+.022*sin(5*a),.029+r*cos(a)]),.027,5,29)
    for(let j=0;j<13;j++) {
      const a=j*TAU/13+.04*i
      b.oval(j%3?rootBone:bleached,x+r*sin(a),y+.026*sin(5*a),.029+r*cos(a),.033,.042,.027,6,4)
    }
  }
  branch(.093,[[.307,.162,.004,.69],[.406,.241,-.262,1],[.458,.207,-.651,.817],
    [.527,.322,-1.007,.634],[.678,.63,-1.319,.417],[.82,.921,-1.425,.014]])
  branch(.061,[[.563,.43,-1.136,.96],[.493,.664,-1.194,.628],[.442,.828,-1.202,.017]],7,8)
  branch(.104,[[.757,.642,.219,1],[.822,.644,-.194,.874],[1.123,.615,-.567,.841],
    [1.393,.565,-.936,.743],[1.491,.642,-1.316,.538],[1.499,.921,-1.607,.315],[1.39,1.214,-1.726,.014]])
  branch(.069,[[1.337,.578,-.863,1],[1.581,.565,-1.072,.822],[1.867,.711,-1.297,.613],
    [2.014,.991,-1.411,.018]],8,9)
  branch(.117,[[1.544,1.015,.111,1.22],[1.871,1.134,-.291,.987],[2.168,1.112,-.637,.879],
    [2.578,1.206,-.968,.697],[2.783,1.498,-1.134,.486],[2.911,1.941,-1.294,.015]])
  branch(.083,[[2.183,1.086,-.647,1],[2.262,1.25,-.917,.751],[2.238,1.535,-1.132,.56],
    [2.122,1.874,-1.209,.017]],8,10)
  branch(.094,[[2.254,1.897,.543,1],[2.143,2.224,.148,.842],
    [2.053,2.431,-.076,.564],[2.051,2.761,-.253,.013]],8,11)

  const palm=[
    [2.337,.086,.091,.669,2.347],[2.594,.227,.13,.751,2.466],
    [2.848,.387,.163,.778,2.531],[3.134,.497,.176,.848,2.585],
    [3.427,.401,.132,.882,2.641],[3.674,.213,.096,.977,2.761],
    [4.047,.038,.045,1.018,2.831]
  ]
  b.loft((u,v)=>sin(22*PI*u+1.24*v)<-.56?rootBone:bone,palm,24,20,(p,a,v)=>{
    p[0]*=s
    p[1]+=.026*cos(2*a+v*.47)
    p[2]+=.041*sin(a*5+v*2)
    p[3]=.887+.089*sin(13*a)+.117*sin(4*a+2.12*v)
    return p
  })
  const shift=s>0?.226:-.177
  // Each high point is an individual fork. One antler is older and more
  // uneven than the other, the spaces between them frame the steeples.
  branch(.118,[[2.391,2.738,.734,1.35],[2.103,2.737,.431,1.028],
    [1.923,2.686,.069,.893],[1.601,2.76,-.299,.603],[1.421,3.079,-.572,.021]])
  branch(.077,[[1.938,2.693,.094,1],[1.819,2.934,.133,.831],
    [1.722,3.178,.11,.51],[1.56,3.287,.041,.014]],7,10)
  branch(.179,[[2.31,2.847,.756,.948],[2.151,3.141,.539,1.056],
    [1.838,3.408,.426,.761],[1.682,3.579,.296,.554],[1.609,3.818+shift,.103,.041]])
  branch(.169,[[2.357,2.982,.69,1],[2.306,3.396,.617,1.163],[2.113,3.769,.596,.755],
    [1.957,4.074,.514,.564],[1.724,4.414+shift,.381,.018]])
  branch(.152,[[2.524,3.086,.841,1.159],[2.591,3.54,.791,1.196],[2.554,3.878,.784,.866],
    [2.405,4.353,.832,.562],[2.39,4.622-shift,1.074,.018]])
  branch(.14,[[2.641,3.291,.897,1],[2.842,3.625,.978,1.091],[2.904,4,1.073,.611],
    [2.983,4.231+shift,1.28,.016]])
  branch(.147,[[2.709,3.031,.907,1.207],[3.014,3.164,1.093,1.071],[3.232,3.409,1.103,.979],
    [3.354,3.746,1.174,.65],[3.262,4.134-shift,1.231,.037]])
  branch(.132,[[2.876,2.937,.917,1.075],[3.201,2.994,1.008,1.014],
    [3.538,3.132,1.121,.838],[3.826,3.487+shift,1.164,.014]])
  if(s===-1)branch(.079,[[3.13,3.14,1.036,.912],[3.427,3.339,.812,.631],
    [3.554,3.614,.697,.012]],8,11)
  for(let i=0;i<7;i++){
    const u=(i-3)/3
    b.line(i%2?rootBone:bleached,mirror([[2.399+.171*u,2.556,.619,.088],[2.54+.372*u,2.944,.613,.951],
      [2.57+.413*u,3.183,.639,.974],[2.64+.418*u,3.395,.714,.679],
      [2.721+.586*u,3.763,.784,.091]]),.027,5,12)
  }
  // Boughs cross under the chapel floor and rest against its roots.
  branch(.134,[[.438,.411,.182,.984],[.483,.674,-.205,1.012],
    [.572,.829,-.629,.897],[.718,1.072,-.813,.96],[1.066,1.253,-.768,.088]])
  branch(.122,[[.93,.741,.171,1],[.667,.807,.488,.861],[.521,.934,.672,.89],
    [.068,1.107,.648,.536],[.009,1.222,.507,.133]])
  branch(.101,[[.196,.218,.023,1],[.063,.608,-.469,.921],[.153,.938,-.754,.697],
    [.342,1.268,-.693,.084]])
}

function garland(b,base,end,j,rand) {
  const path=Array.from({length:9},(_,i)=>{
    const t=i/8,v=sin(t*PI)
    return [base[0]+(end[0]-base[0])*t+.073*v*sin(j+9*t),
      base[1]+(end[1]-base[1])*t-.061*v,base[2]+(end[2]-base[2])*t+.043*v*cos(j+12*t)]
  })
  b.line(ivy[j%4],path,.014+rand()*.007,4,13)
  const count=6+Math.floor(7*rand())
  for(let i=0;i<count;i++) {
    const t=(i+.34)/count,p=spline(path,t)
    const l=.063+.077*rand(),a=rand()*TAU,s=.3+.67*rand()
    b.surface(ivy[(j+i)%4],2,4,(u,v)=>{
      const w=(2*u-1)*.357*l*sin(v*PI)
      return [p[0]+l*s*v*cos(a)+w*sin(a),p[1]-v*l+.017*sin(v*PI)-.22*abs(w),
        p[2]+l*s*v*sin(a)-w*cos(a),.651+.321*v+.24*sin(PI*u)]
    },false)
  }
}

function moss(b,s,rand) {
  const knots=[
    [[2.381,2.527,.681],[1.588,2.797,-.21]],[[2.462,2.601,.587],[2.307,2.199,.28]],
    [[2.716,2.932,.887],[3.28,3.074,1.121]],[[1.918,1.182,-.473],[2.349,1.15,-.81]],
    [[.981,.634,-.542],[1.48,.604,-1.172]],[[.942,1.118,.347],[1.643,1.146,-.05]]
  ]
  for(const [a,c] of knots) {
    const A=[a[0]*s,a[1],a[2]],C=[c[0]*s,c[1],c[2]]
    garland(b,A,C,Math.floor(rand()*7),rand)
    for(let i=0;i<6;i++) {
      const [x,y,z]=spline([A,C],rand())
      b.oval(ivy[i%4],x,y+.036*rand(),z,.119,.057+.053*rand(),.092,6,4)
      const length=.148+.72*pow(rand(),2)
      garland(b,[x,y,z],[x+.147*(rand()-.5),y-length,z-.07],i,rand)
    }
  }
}

function chime(parent,mat,x,y,z,length,r) {
  const b=new Etch()
  const cord=[[0,.061,0],[0,.011,0],[.011,-length*.45,-.013],[-.012,-length*.73,.009],[0,-length,0]]
  b.line(umber,cord,.014,5,12)
  b.line(gold,cord.map(([x,y,z])=>[x+.008,y,z-.009]),.006,4,10)
  for(const depth of [.067,length*.9]) {
    b.oval(gold,0,-depth,0,.028,.039,.028,7,5)
  }
  const bell=new Etch()
  bell.loop(gold,circle(13,a=>[.032*sin(a),-.019+.05*cos(a),0]),.014,6,19)
  bell.loft(bronze,[[-.311,.162,.162],[-.298,.168,.168],[-.282,.153,.153],[-.263,.127,.127],
    [-.227,.109,.109],[-.143,.097,.097],[-.111,.084,.084],[-.092,.066,.066],
    [-.087,.043,.043],[-.071,.029,.029],[-.056,.032,.032],[-.051,.008,.008]],17,17,
    (p,a)=>{p[3]=.92+.232*sin(8*a);return p})
  for(const [h,w] of [[-.299,.164],[-.271,.139],[-.161,.101],[-.134,.093],[-.087,.058]]) {
    bell.loop(gold,circle(18,a=>[w*sin(a),h,w*cos(a)]),.009,5,21)
  }
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    bell.oval(light,.109*sin(a),-.207,.109*cos(a),.011,.026,.011,5,4)
  }
  bell.oval(umber,0,-.309,0,.159,.012,.159,14,5)
  bell.oval(gold,0,-.332,0,.036,.048,.036,8,6)
  b.add(bell,(x,y,z)=>[r*x,r*y-length,r*z])
  const mesh=b.mount(parent,mat,'A travelling bell',false)
  mesh.position.set(x,y,z)
  const center=joint(mesh,'Tongue of the bell',0,-length-.199*r,0)
  return {mesh,center,length:length+.199*r,previous:vec(),speed:vec(),swing:vec(),velocity:vec(),active:false}
}

export function crown(head,materials,ink) {
  const rack=joint(head,'Branches of ivory',0,.297,-.044)
  rack.rotation.set(.434,-.094,0)
  const bones=new Etch(),green=new Etch(),rand=dice(98371)
  const bells=[]
  for(const s of [-1,1]) {
    beam(bones,s)
    moss(green,s,rand)
    bells.push(chime(rack,materials.bell||materials.gold,s*1.702,2.716,-.192,s>0?.716:.632,.975),
      chime(rack,materials.bell||materials.gold,s*2.561,1.224,-.965,s>0?.911:.701,.984),
      chime(rack,materials.bell||materials.gold,s*3.306,3.074,1.061,s>0?1.208:1.11,1.12))
  }
  bones.mount(rack,materials.ivory,'Where the branches divide')
  green.mount(rack,materials.cloth,'Thyme and ivy',false)
  const shrine=joint(rack,'The shrine in the antlers',0,1.197,.027)
  const chapel=createAntlerChapel(shrine,ink)
  const inverse=new THREE.Quaternion(),orientation=new THREE.Euler(0,0,0,'YXZ')
  const down=vec(0,-1,0),gravity=vec(),v=vec(),a=vec(),pt=vec()
  let last=-1
  function update(t,dt,drink,answer) {
    rack.getWorldQuaternion(inverse).invert()
    // A small residual roll lets the sanctuary move with its bearer while
    // its towers remain nearly plumb. The far gable turns toward the pool.
    const heading=head.parent.rotation.y+head.rotation.y-.418*drink
    orientation.set((head.rotation.x+.434)*.229+.016*sin(t*1.622),heading,.013*sin(t*.817)+.013*answer,'YXZ')
    shrine.quaternion.setFromEuler(orientation).premultiply(inverse)
    chapel.update(dt,t)
    // Each bell is a pendulum, excited by the acceleration of its own tine.
    // Its ringing dies away a little later than the animal's movement.
    for(const p of bells) {
      const {mesh,length,previous,speed,swing,velocity}=p
      pt.copy(mesh.position).applyMatrix4(rack.matrixWorld)
      if(!p.active||t-last>.183||dt<.0002) {
        p.active=true
        swing.set(0,0,0)
        speed.set(0,0,0)
        velocity.set(0,0,0)
      } else {
        v.subVectors(pt,previous).multiplyScalar(1/dt)
        a.subVectors(v,speed).multiplyScalar(1/dt).clampLength(0,6.8)
        speed.copy(v)
        a.y=0
        a.x+=.148*sin(t+length)
        a.z+=.121*cos(1.12*t-length)
        velocity.addScaledVector(swing,-9.81*dt/length).addScaledVector(a,-.831*dt/length)
        velocity.multiplyScalar(Math.exp(-1.137*dt))
        swing.addScaledVector(velocity,dt).clampLength(0,.729)
      }
      previous.copy(pt)
      gravity.copy(down).add(swing).normalize().applyQuaternion(inverse)
      mesh.quaternion.setFromUnitVectors(down,gravity)
    }
    last=t
  }
  return {rack,shrine,update,bells:bells.map(b=>b.center),ready:chapel.ready,dispose:chapel.dispose}
}
