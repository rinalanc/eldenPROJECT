import { vec, range } from './etch.js'
import { Articulation, hinge } from './bestiary-rig.js'
import { muscle } from './penitent-body.js'
import { fingers, restingWrist, looseWrist } from './penitent-hands.js'

const { sin, cos, exp }=Math
const claret=0x753227, rust=0xa44a35, rose=0xc7664a, scar=0xbb553a
const knot=x=>exp(-x*x)

const shoulder=vec(.429,1.651,-.133),elbow=vec(.476,1.009,-.514)
const farShoulder=vec(-.444,1.616,-.146),farElbow=vec(-.603,1.147,-.696)

function upperArm(b,loose) {
  const s=loose?-1:1
  const deltoid=muscle(b,loose?claret:rust,loose?[
    [-.296,1.787,-.043,.053,.081,.731],[-.386,1.743,-.065,.177,.173,.893],
    [-.45,1.643,-.111,.198,.201,.937],[-.493,1.534,-.214,.191,.188,.857],
    [-.521,1.43,-.335,.148,.161,.716],[-.547,1.351,-.442,.144,.169,.769],
    [-.575,1.267,-.542,.127,.157,.737],[-.595,1.196,-.623,.104,.122,.646],
    [-.603,1.147,-.696,.113,.117,.669],[-.601,1.094,-.766,.074,.089,.599],
    [-.589,1.067,-.79,.001,.001,.497]
  ]:[
    [.269,1.826,.018,.052,.087,.707],[.353,1.799,-.018,.162,.211,.901],
    [.423,1.736,-.084,.214,.243,.983],[.473,1.634,-.143,.231,.244,.993],
    [.496,1.521,-.208,.197,.212,.862],[.523,1.407,-.288,.165,.183,.832],
    [.549,1.291,-.372,.177,.199,.918],[.541,1.153,-.454,.15,.156,.807],
    [.476,1.009,-.514,.143,.151,.737],[.438,.945,-.529,.104,.112,.59],
    [.419,.919,-.532,.008,.008,.409]
  ],[s,0,0],(a,v)=>{
    a*=s
    const shoulder=knot((v-.248)*5.39)
    const bicep=knot((v-.531)*7.148)
    const knotting=cos(3*a+1.628)+.446*sin(6*a-10.64*v)
    const cord=sin(5*a-6.42*v)+.63*cos(7*a+6.54*v)
    const tricep=knot((v-.435-.119*sin(a))*6.14)*sin(a)
    const hollow=knot((v-.37+.044*sin(a))*18.6)
    const notch=knot((v-.704+.023*cos(a))*19.41)
    const cap=knot((v-.311+.143*cos(a+.93))*14.2)
    const join=knot((v-.431-.067*sin(2*a))*13.1)
    return [.037*knotting*shoulder+.032*cord+.073*tricep-.106*bicep*sin(a)-.039*hollow
      -.04*notch+.034*cap-.023*join,
      .924+.081*knotting*shoulder+.097*cord+.086*bicep+.071*cos(a)-.179*hollow
      -.201*notch+.074*cap-.058*join]
  },27,34)
  deltoid(rose,[[s*.167,.071,.036],[s*.033,.157,.731],[-s*.311,.275,.961],
    [-s*.411,.342,.711],[-s*.727,.458,.037]],.022,6,15,-.01)
  deltoid(claret,[[s*.627,.126,.012],[s*.86,.214,.84],[s*.79,.307,.942],
    [s*.304,.382,.613],[s*.223,.449,.044]],.023,6,15,-.011)
  deltoid(claret,[[-s*.946,.215,.012],[-s*.824,.272,.621],[-s*.623,.337,.867],
    [-s*.497,.368,.691],[-s*.306,.426,.397],[-s*.151,.471,.01]],.016,6,19,-.01)
  deltoid(scar,[[-s*1.119,.334,.03],[-s*1.128,.458,.789],[-s*1.21,.535,.922],
    [-s*1.02,.612,.801],[-s*1.176,.726,.015]],.037,7,16,-.021)
  deltoid(rust,[[s*.639,.342,.01],[s*.806,.473,.894],[s*.768,.576,.914],
    [s*.434,.682,.713],[s*.211,.759,.042]],.041,7,16,-.018)
  deltoid(rose,[[-s*.074,.318,.011],[-s*.189,.4,.66],[-s*.046,.495,.752],
    [-s*.271,.582,1],[-s*.211,.617,.704],[-s*.453,.684,.823],[-s*.311,.763,.064]],.009,5,22,-.002)
  for(let j=0;j<3;j++){
    const v=.691+.041*j
    deltoid(j%2?rust:claret,[[-s*1.13,v-.036,.034],[-s*.611,v,.79],
      [-s*.154,v-.009,.891],[s*.521,v+.009,.611],[s*.747,v+.036,.013]],.011,5,11,-.005)
  }
}

function lowerArm(b,loose) {
  const fore=muscle(b,loose?claret:rust,loose?[
    [-.607,1.165,-.623,.074,.084,.474],[-.603,1.147,-.696,.107,.117,.624],
    [-.601,1.112,-.839,.129,.122,.826],[-.551,1.083,-.989,.119,.121,.858],
    [-.451,1.01,-1.097,.106,.108,.823],[-.323,.969,-1.158,.095,.1,.864],
    [-.213,.937,-1.165,.083,.087,.903],[-.131,.907,-1.153,.074,.082,.951],
    [looseWrist.x,looseWrist.y,looseWrist.z,.067,.066,.82],[-.064,.85,-1.145,.026,.023,.736]
  ]:[
    // The elbow turns gently into the ridge of the ulna. The wrist
    // leaves the plane of the elbow to clear the raised knee.
    [.556,.978,-.472,.074,.079,.553],[.476,1.009,-.514,.142,.155,.722],
    [.403,1.028,-.557,.149,.154,.904],[.319,1.064,-.596,.138,.138,.986],
    [.225,1.12,-.642,.128,.129,.954],[.144,1.19,-.678,.107,.111,.932],
    [.075,1.273,-.704,.089,.096,.896],[.014,1.353,-.728,.076,.077,.901],
    [restingWrist.x,restingWrist.y,restingWrist.z,.069,.073,.861],
    [-.062,1.419,-.762,.035,.04,.692]
  ],[0,0,-1],(a,v)=>{
    const flex=sin(4*a-2.47*v+.83)+.563*cos(7*a+1.048*v)
    const fibres=sin(11*a+1.86*v)
    const shaft=range(v,.18,.411)*(1-range(v,.701,.948))
    return [.058*flex+.038*shaft*fibres,.914+.134*flex+.109*shaft*fibres-.067*sin(a)]
  },23,28)
  fore(claret,[[.238,.169,.017],[.323,.272,.854],[.381,.38,.811],
    [.271,.526,.573],[.133,.711,.381],[-.017,.827,.021]],.017,6,15,-.011)
  fore(rust,[[-.593,.137,.028],[-.761,.269,.629],[-.873,.398,.937],
    [-.804,.507,.753],[-.991,.681,.274],[-.851,.719,.027]],.032,6,18,-.02)
  for(let j=0;j<4;j++) {
    const a=-1.72+.478*j
    fore(j%2?claret:rose,[[a-.336,.23,.017],[a-.147,.356,.559],
      [a+.063,.417,.841],[a+.03,.621,.869],[a+.189,.753,.677],
      [a+.114,.857,.371],[a+.19,.904,.02]],.009,5,17,-.003)
  }
  fore(rose,[[-.156,.23,.01],[-.284,.33,.763],[-.367,.478,.956],
    [-.491,.536,.733],[-.611,.651,.421],[-.57,.747,.021]],.008,5,15,-.001)
}

const tmp=vec()
function pose(bone,axis,origin,a,c) {
  bone.quaternion.setFromUnitVectors(axis,tmp.subVectors(c,a).normalize())
  bone.position.copy(a).sub(tmp.copy(origin).applyQuaternion(bone.quaternion))
}

function arm(b,loose) {
  const side=loose?' L':' R'
  const top=b.plate('Upper arm'+side)
  upperArm(b,loose)
  const lower=b.plate('Forearm'+side)
  lowerArm(b,loose)
  const hand=fingers(b,loose)
  const a=loose?farShoulder:shoulder,k=loose?farElbow:elbow,w=loose?looseWrist:restingWrist
  const from=a.clone(),bend=k.clone(),to=w.clone()
  const upperDir=k.clone().sub(a).normalize(),lowerDir=w.clone().sub(k).normalize()
  const lenA=k.distanceTo(a),lenB=w.distanceTo(k)
  const pole=upperDir.clone(),line=w.clone().sub(a).normalize()
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  return (t,body,lift,release,curl)=>{
    // Only the shoulder follows the breath. The load-bearing wrist stays
    // planted until the bow is complete. The loose hand opens a beat later.
    from.copy(a).multiply(body.scale).applyQuaternion(body.quaternion)
    to.copy(w)
    if(loose) {
      to.x+=.012*sin(t*1.177)+.043*lift
      to.y+=.007*cos(t*1.061)+.045*lift
      to.z+=.011*sin(t*1.384)-.057*lift
    }else{
      // Take the weight off the wrist before the palm turns forward.
      // The swept heel stays outside the kneecap during the release.
      to.x-=.014*lift*lift
      to.y+=.075*lift
      to.z-=.026*lift*lift
    }
    hinge(from,to,lenA,lenB,pole,bend)
    pose(top,upperDir,a,from,bend)
    pose(lower,lowerDir,k,bend,to)
    hand(t,to,release,curl)
  }
}

export function penitentArms(parent,mat) {
  const b=new Articulation()
  const supporting=arm(b,false),loose=arm(b,true)
  b.bind(parent,mat,'Meditation',.28)
  return (t,body,lift,release,curl)=>{
    supporting(t,body,lift,release,curl)
    loose(t,body,release,lift,curl)
  }
}
