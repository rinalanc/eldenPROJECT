import * as THREE from 'three'
import { TAU, vec, spline } from './etch.js'
import { knee, patella } from './penitent-body.js'

const { cos, sin, sqrt, PI }=Math
const claret=0x7a3328, rust=0xa24c37, rose=0xc06347, scar=0xb45035
const lip=0x582723, bone=0xc38d56
// The forearm crosses the body. Spread the fingers from the thumb
// towards the outer rim of the knee, and let the palm roll over it.
const heel=vec(.7045,.6074,.367).normalize()
export const span=vec(.658,-.752,-.052).projectOnPlane(heel).normalize()
export const reach=vec().crossVectors(heel,span)
const across=vec(.332,0,.943).normalize()
const turn=new THREE.Quaternion(),rot=new THREE.Quaternion(),tmp=vec()

// On the bearing hand, depth is measured from the kneecap. Build the
// palm and each phalanx on the same curved surface as the supporting leg.
function grip(w,a,d) {
  const r=sqrt(patella*patella-w*w)+d+.0015
  // The short metacarpals take less of the arc than the curled digits.
  const arc=a+.918,t=arc*(.657+.067*arc),u=cos(t)*r,f=sin(t)*r
  return [knee.x+span.x*w+heel.x*u+reach.x*f,
    knee.y+span.y*w+heel.y*u+reach.y*f,knee.z+span.z*w+heel.z*u+reach.z*f]
}
function hang(w,t,d) {
  const bow=.086*t+.019*sin(PI*t)
  return [-.087+bow+across.x*w+across.z*d,.882-.203*t,-1.154-.046*t+across.z*w-across.x*d]
}

export const restingWrist=vec(...grip(0,-.918,.059))
export const looseWrist=vec(...hang(0,0,0))

function palm(b,loose) {
  const at=loose?hang:grip
  const rows=loose?[
    [-.211,.042,.028,0],[-.016,.066,.059,0],[.181,.073,.059,-.009],
    [.534,.096,.052,-.016],[.787,.107,.043,-.015],[.986,.099,.034,-.011],[1.117,.075,.005,-.008]
  ]:[
    [-1.176,.044,.035,.064],[-.977,.072,.057,.061],[-.745,.081,.061,.064],
    [-.373,.099,.059,.061],[.016,.116,.052,.054],[.304,.116,.043,.046],
    [.473,.103,.026,.028],[.581,.066,.008,.011]
  ]
  b.surface(loose?0x923f2e:rust,22,16,(u,v)=>{
    const a=TAU*u,[t,width,height,h]=spline(rows,v),w=width*sin(a)
    const cord=sin(19*a+1.47*v)+.501*cos(a*13-4*v)
    return [...at(w,t,h+height*cos(a)*(1+.056*cord)),.791+.154*cos(a)+.106*cord]
  })
  const off=loose?1:-1
  const thumb=loose?[
    [.037,.117,-.012,.876],[.066,.36,-.021,1.191],[.091,.632,-.035,.991],
    [.128,.914,-.053,.818],[.146,1.181,-.089,.761],[.153,1.24,-.113,.451]
  ]:[
    [-.049,-.894,.043,.611],[-.074,-.596,.048,1.177],[-.108,-.427,.051,.961],
    [-.139,-.209,.051,.816],[-.151,.17,.041,.731],[-.157,.397,.029,.476]
  ]
  const along=([w,t,d,m])=>[...at(w,t,d),m]
  b.line(rust,thumb.map(along),.036,9,13)
  const [w,t,d]=thumb[4]
  b.oval(scar,...at(w,t,d),.027,.026,.028,7,5)
  b.line(bone,(loose?[[.158,1.136,-.082,.721],[.176,1.246,-.112,.614],
    [.169,1.413,-.145,.046]]:[[-.161,.183,.041,.774],[-.167,.451,.032,.757],[-.172,.789,.014,.028]]).map(along),.017,6,7)
  b.line(lip,[thumb[1],thumb[2],thumb[3],thumb[4]].map(([w,t,d],j)=>
    along([w-.015*off,t,d+.024,j===1||j===2?.83:.02])),.006,4,8)
  for(let i=0;i<4;i++) {
    const finger=(i-1.5)*(loose?.049:.055)
    const path=loose?[
      [finger*.437,-.121,.048,.014],[finger*.687,.137,.046,.969],
      [finger*.852,.537,.027,.729],[finger,.88,.024,.598],[finger,1,.021,.029]
    ]:[
      [finger*.439,-1.031,.097,.011],[finger*.691,-.787,.121,.816],
      [finger*.844,-.359,.109,.933],[finger,.059,.093,.817],[finger,.361,.07,.033]
    ]
    b.line(i%2?scar:rose,path.map(along),.009,5,10)
    b.line(claret,path.map(([w,t,d,m])=>along([w+.011,t,d-.003,m])),.005,4,9)
  }
}

function hold(b,i) {
  const w=(i-1.5)*.058,small=i===3
  const end=[1.326,1.441,1.315,1.101][i]
  const r=[.028,.028,.0265,.023][i]
  const shift=[-.014,-.002,.009,.018][i]
  const keys=[
    [w*.944,.076,1.057],[w,.257,.964],[w,.364,1.111],
    [w+.131*shift,.49,.844],[w+.463*shift,.591*end,.76],
    [w+.523*shift,.685*end,.909],[w+.801*shift,.809*end,.673],
    [w+shift,.884*end,.763],[w+1.124*shift,end,.56],[w+1.164*shift,end+.042,.274]
  ]
  function at([x,t,k],h=0){
    const bridge=.031*Math.exp(-((t-.329)**2)/.069)
    return grip(x,t,k*r+.0024+h+bridge)
  }
  b.line(rust,keys.map(k=>[...at(k),k[2]]),r,8,21)
  for(const j of [2,5,7]){
    const p=keys[j],size=p[2]*r
    b.oval(j===2?scar:rust,...at(p,.007),size*1.1,size,size,7,5)
    b.line(j===2?rose:lip,[-1,-.4,.37,1].map(q=>
      [...at([p[0]+size*.83*q,p[1]+.027*q*q,p[2]],size*(.631+.376*(1-q*q))+.008),1.031-.87*q*q]),.0036,4,5)
  }
  const [x]=keys[8]
  b.line(bone,[[...at(keys[7],.016),.72],[...at(keys[8],.009),.889],
    [...grip(x+.003,end+.137,.018),.478],[...grip(x+.006,end+(small?.222:.269),.009),.011]],.015,7,8)
  return vec(...at(keys[1]))
}

function drop(b,i) {
  const w=(i-1.5)*.049
  const r=[.019,.023,.025,.024][i],L=[.959,1.143,1.284,1.162][i]
  const bend=[.471,.713,.854,.748][i]
  const keys=[[.914*w,.736,.008,.947],[w,.956,.011,1.178],
    [1.024*w,1.061,.014,.936],[1.089*w,1+.383*L,.017,.821],
    [1.093*w,1+.477*L,.007,.941],[1.171*w,1+.591*L,-.009,.829],
    [1.203*w,1+.725*L,-.059*bend,.719],[1.229*w,1+.794*L,-.084*bend,.798],
    [1.19*w,1+.866*L,-.121*bend,.673],[1.158*w,1+.926*L,-.152*bend,.481]]
  b.line(0x913e31,keys.map(([x,t,h,m])=>[...hang(x,t,h),m]),r,8,19)
  for(const j of [1,4,7]) {
    const [x,t,h,m]=keys[j],size=r*m
    b.oval(j===1?scar:rust,...hang(x,t,h),size,size*1.121,size,7,5)
    b.line(lip,[-1,-.4,.37,1].map(q=>
      [...hang(x+size*.876*q,t-.024+.031*q*q,h+size*(1.016-.357*q*q)),1.042-.913*q*q]),.0036,4,5)
  }
  const [x,t,d]=keys[8]
  b.line(bone,[[...hang(x,t,d+.017),.67],[...hang(x+.003,t+.136,d-.003),.814],
    [...hang(x+.011,t+.289,d-.023),.446],[...hang(x+.031,t+.404,d-.064),.012]],.015,7,8)
  return vec(...hang(w,.912,.008))
}

export function fingers(b,loose) {
  const side=loose?' L':' R'
  const axis=loose?across:span
  const wrist=loose?looseWrist:restingWrist
  const hand=b.plate('Wrist'+side)
  palm(b,loose)
  const digits=[]
  for(let i=0;i<4;i++) {
    const joint=b.plate('Finger '+(i+1)+side)
    const pivot=loose?drop(b,i):hold(b,i)
    digits.push({joint,pivot,offset:pivot.clone().sub(wrist)})
  }
  return (t,position,release,bend)=>{
    turn.setFromAxisAngle(axis,loose?.17*release+.031*sin(t*1.513):.087*release)
    hand.quaternion.copy(turn)
    hand.position.copy(position).sub(tmp.copy(wrist).applyQuaternion(turn))
    for(let i=0;i<4;i++){
      const {joint,pivot,offset}=digits[i]
      const f=loose?.059*sin(2.133*t+.411*i)+release*(.201-.038*i)-bend*(.217+.029*i):
        release*(.123+.049*i)+bend*(.084-.013*i)
      rot.setFromAxisAngle(axis,f)
      joint.quaternion.multiplyQuaternions(turn,rot)
      joint.position.copy(offset).applyQuaternion(turn).add(position)
        .sub(tmp.copy(pivot).applyQuaternion(joint.quaternion))
    }
  }
}
