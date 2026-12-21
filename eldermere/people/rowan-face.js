import {TAU, clamp, mix, range, spline, circle, dice, shapes} from './etch.js'
import {RowanMesh, section, blendRim, dye, hill, coat, hair, hide, leather, metal, glass,
  bay, ash, brown, copper, brass, gold, jade, black} from './rowan-tools.js'

const {sin,cos,abs,hypot,sign,PI,acos}=Math
// Width, bridge and jaw. Towards the muzzle the narrower bridge flares
// again over the incisor roots. The poll is the origin for all these cuts.
const skull=[
  [-.489,.002,-.368,-.361],[-.485,.043,-.413,-.321],
  [-.473,.073,-.449,-.299],[-.455,.086,-.466,-.278],
  [-.44,.094,-.472,-.266],[-.417,.099,-.474,-.265],
  [-.397,.104,-.469,-.266],[-.372,.107,-.458,-.26],
  [-.345,.101,-.441,-.254],[-.324,.094,-.426,-.241],
  [-.299,.09,-.412,-.225],[-.265,.086,-.394,-.205],
  [-.234,.087,-.378,-.184],[-.207,.09,-.363,-.136],
  [-.182,.098,-.349,-.079],[-.158,.112,-.334,-.018],
  [-.13,.126,-.319,.025],[-.092,.138,-.298,.065],
  [-.053,.142,-.275,.086],[-.024,.143,-.257,.092],
  [.009,.142,-.24,.089],[.037,.14,-.229,.085],
  [.069,.134,-.212,.078],[.104,.124,-.19,.066],
  [.13,.114,-.166,.047],[.153,.101,-.132,.027],
  [.169,.081,-.093,.009],[.18,.052,-.069,-.012],
  [.184,.001,-.044,-.042]
]
const lip=a=>-.45+.091*range(a,.062,2.167)
const hollow=0x1d161c
export const bitWidth=.113,bitY=-.366,bitZ=-.306
function face(y,a,d=0,sectionRow=section(skull,y)) {
  const [,w,front,back]=sectionRow
  const s=sin(a),c=cos(a),q=abs(a-PI)
  let z=mix(front,back,.5+.5*c)
  const jowl=hill(y,-.083,.09)*hill(c,.148,.56)
  const cheek=hill(y,-.108,.106)*hill(c,-.393-.16*range(y,-.09,-.207),.154)
  const hollow=hill(y,-.139,.091)*hill(c,-.138,.179)
  const socket=hill(y,.014,.032)*hill(z,-.165,.049)
  const bone=hill(y,.052+.185*(z+.165),.022)*hill(z,-.168,.067)
  const lid=hill(y,-.023+.16*(z+.165),.024)*hill(z,-.164,.05)
  const temple=hill(y,.084,.034)*hill(z,-.077,.049)
  const plane=hill(c,-.7,.32)*range(y,-.364,-.172)
  const nose=hill(y,-.175,.145)*hill(c,-.82,.118)
  const flange=hill(y,-.362,.039)*hill(q,.78,.464)
  const nostril=hill(y,-.373,.027)*hill(q,.789,.24)
  const muzzle=hill(y,-.425,.039)*hill(q,.512,.538)
  const line=hill(y,lip(q),.008)*range(q,2.18,1.72)
  const chin=hill(y,-.445,.027)*hill(q,2.37,.599)
  const form=.123*jowl+.104*cheek-.078*hollow+.144*bone-.07*socket
    +.092*lid-.085*temple+.116*plane+.066*nose
  const r=.006*flange-.012*nostril-.006*line+.003*muzzle+.003*chin+d
  const x=s*(w*(1+form)+r)
  z+=c*r
  const value=.957+.088*cheek+.106*jowl-.192*hollow-.331*socket+.227*bone
    +.103*lid-.147*temple+.127*nose-.152*flange-.438*nostril-.271*line+.104*muzzle
    +.041*cos(6*a+7*y)-.156*range(c,.38,1)
  return [x,y,z,value]
}
function sidePoint(s,y,z,pad=0){
  const row=section(skull,y),[,w,front,back]=row
  const c=clamp(2*(z-front)/(back-front)-1,-.993,.993)
  const a=s>0?acos(c):TAU-acos(c)
  return [face(y,a,0,row)[0]+s*pad,y,z]
}

function profile(b){
  const n=48
  function cut(from,to,rows,tile){
    const stations=Array.from({length:rows+1},(_,i)=>section(skull,mix(from,to,i/rows)))
    b.cut(tile).surface((u,v,[x,y,z])=>{
      if(y<-.299){
        const shade=range(y,-.425,-.303)+.14*cos(14*u)*range(y,-.456,-.387)
        return dye(0x473231,0x6b422f,shade)
      }
      const h=.37*hill(y,-.155,.118)+.33*range(y,.058,.157)
      return dye(bay,0x7d412e,h)
    },n,rows,(u,v,i,j)=>face(stations[j][0],u*TAU,0,stations[j]))
  }
  cut(-.489,-.309,19,hide)
  const join=b.count
  cut(-.309,.184,37,coat)
  // A small irregular star narrows into a broken stripe down the nasal
  // plane. Make it part of the face instead of a white cord laid over it.
  const blaze=[
    [-.256,.009,-.037],[-.23,.087,-.03],[-.197,.119,-.054],
    [-.171,.062,-.043],[-.135,.077,-.012],[-.083,.091,.009],
    [-.052,.134,.027],[-.033,.18,.031],[-.004,.286,.047],
    [.027,.267,.009],[.052,.216,.02],[.077,.297,-.015],
    [.092,.174,.002],[.109,.034,.022]
  ]
  b.cut(coat).surface(0xf0cf97,6,35,(u,v)=>{
    const [y,span,x]=spline(blaze,v)
    const a=PI+x+span*(2*u-1)*(.83+.082*sin(48*v+5*u)+.041*cos(52*v-11*u))
    const p=face(y,a,.0021)
    p[3]*=.632+.263*sin(PI*u)+.064*cos(7*u+12*v)
    return p
  },false)
  return {join,n}
}

// The dark almond and its lids share a curve. The closing morph carries
// iris, glint, upper lashes and the wet edge of the lower lid together.
const canthus=z=>.011+.135*(z+.167)
function eye(b,s){
  const fold=(u,v,out=0)=>{
    const z=mix(-.2,-.133,u),r=Math.sin(PI*u)
    const y=canthus(z)+mix(-.013,.017,v)*r**.762
    return sidePoint(s,y,z,.001+.0037*r+.0076*r*sin(PI*v)+out)
  }
  const ridge=Array.from({length:10},(_,i)=>{
    const t=i/9,z=mix(-.217,-.116,t),r=sin(PI*t)
    const y=canthus(z)+.037*r+.002
    return [...sidePoint(s,y,z,-.003),.025+.935*r]
  })
  b.cut(coat).line(0x9a5334,ridge,.0063,5,12)
  const start=b.count
  // Keep iris, pupil and amber rim on one convex surface.
  b.cut(glass).surface((u,v,[x,y,z])=>{
    const q=(z+.169)/.0193,h=(y-canthus(z)-.001)/.0147
    const pupil=range(hypot(q*1.17,h*1.98),.856,1.107)
    const gleam=range(hypot(q,h),1.083,.83)*range(v,.891,.113)
    return dye(0x110f14,0xe69b53,pupil*gleam)
  },23,12,(u,v)=>fold(u,v),false)
  for(const [u,v,r] of [[.343,.631,.00419],[.579,.267,.00193]]){
    const [x,y,z]=fold(u,v,.0015)
    b.oval(u<.5?0xffdfac:0xb37647,x,y,z,r*.667,r*.818,r,8,5)
  }
  const pupil=b.count
  for(const v of [0,1]){
    const edge=Array.from({length:9},(_,i)=>{
      const t=i/8
      return [...fold(t,v,.002),.17+.883*sin(PI*t)]
    })
    b.cut(hide).line(v?0x23181a:0x613a2a,edge,v?.0055:.0036,5,12)
    if(!v){
      const wet=edge.slice(1,8).map(([x,y,z],i)=>[x+.002*s,y-.0003,z,.047+.88*sin(PI*i/6)])
      b.cut(glass).line(0xd89353,wet,.0017,4,9)
    }
    if(v){
      b.line(0x693623,edge.map(([x,y,z,r])=>[x-s*.001,y+.006*r,z,r]),.0042,5,12)
      for(let k=0;k<5;k++){
        const [x,y,z]=fold(.35+.11*k,1,.002)
        b.cut(hair).line(hollow,[[x,y,z],[x+s*.006,y+.001,z+.001],[x+s*.009,y+.004,z+.005,.03]],.00133,3,3)
      }
    }
  }
  return [start,b.count,pupil]
}

function nose(b,s){
  const start=b.count
  const wing=(a,r)=>{
    const y=-.372+r*(.029*sin(a)-.003*cos(a))
    const w=.805+r*(.213*cos(a)*(1-.19*sin(a))+.088*sin(a))
    const h=.003+.0068*hill(r,1.058,.204)*(.749+.472*sin(a))-.011*range(r,1.139,1.49)
    return face(y,PI-s*w,h)
  }
  b.cut(hide).surface((u,v)=>v<.56?0x170f16:v<.69?0x352125:v<.826?0x694132:0x54332b,
    22,8,(u,v)=>{
      const a=u*TAU,p=wing(a,v*1.488)
      p[3]*=.647+.487*range(v,.41,.827)+.177*sin(a)
      return p
    })
  const edge=Array.from({length:11},(_,i)=>{
    const t=i/10,a=-.74+t*3.972
    const p=wing(a,1.125)
    return [p[0],p[1],p[2],.014+.794*sin(PI*t)]
  })
  b.cut(hide).line(0xad7051,edge,.0039,4,12)
  return [start,b.count]
}

function lips(b,s) {
  const seam=Array.from({length:14},(_,i)=>{
    const t=i/13,q=2.107*t
    const p=face(lip(q),PI-s*q,.0053)
    return [p[0],p[1],p[2],.694+.171*sin(t*PI)+.19*t]
  })
  b.cut(hide).line(0x21161b,seam,.0044,5,20)
  b.cut(hide).line(0x785040,seam.slice(0,9).map(([x,y,z,r],i)=>
    [x*1.021,y-.0071,z-.004,r*range(i,8,5)]),.0036,5,12)
  const rand=dice(6032+11*s)
  for(let i=0;i<15;i++){
    const q=.214+.086*i
    const y=lip(q)+.013+.018*rand()
    const [x,py,z]=face(y,PI-s*q,.001)
    const k=.013+.024*rand(),dy=.005+.017*rand()
    b.cut(hair).line(i%3?0x755041:0x3e2723,[[x,y,z,.66],
      [x+s*k*.47,y-dy*.45,z-k*.47,.42],[x+s*k*.76,y-dy,z-k,.018]],.00136,3,2)
  }
}

function ear(b,s){
  const start=b.count
  const keys=[
    [.111,.029,.032,.003,.064],[.147,.035,.044,.001,.078],
    [.179,.033,.039,-.004,.087],[.208,.039,.036,-.008,.096],
    [.241,.044,.035,-.011,.104],[.274,.039,.029,-.016,.111],
    [.303,.027,.021,-.026,.114],[.325,.014,.011,-.034,.113],
    [.338,.001,.002,-.041,.111]
  ]
  const earPoint=(a,v)=>{
    const [y,w,d,z,x]=spline(keys,v)
    const c=cos(a),q=sin(a)
    const cup=range(c,-.12,-.86)*range(v,.197,.433)*range(v,.974,.68)
    const rim=hill(c,-.39,.305)*range(v,.199,.441)*range(v,1,.78)
    const xx=w*q*(1+.048*rim),zz=d*c+.032*cup
    return [s*(x+.925*xx-.379*zz),y-.006*(s+1)*v,z+.379*xx+.925*zz+.009*s*v,
      .826+.218*v-.441*cup+.28*rim]
  }
  b.cut(hide).surface((u,v)=>{
    const c=cos(u*TAU)
    return c<-.53&&v>.292&&v<.886?0x472625:c<-.226&&v>.34&&v<.87?0xb3754b:
      dye(bay,ash,range(v,.592,.98))
  },18,16,(u,v)=>earPoint(TAU*u,v),true,false,s<0)
  for(const sign of [-1,1]){
    const path=Array.from({length:8},(_,i)=>{
      const t=i/7,v=.24+.68*t
      const [x,y,z]=earPoint(PI+sign*(1.03+.143*sin(PI*t)),v)
      return [x,y,z-.001,.037+.871*sin(PI*t)]
    })
    b.cut(hair).line(sign<0?0xad7148:0x875034,path,.0049,5,11)
  }
  for(let i=0;i<6;i++){
    const [x,y,z]=earPoint(PI-.63+i*.21,.391+.031*sin(i*7))
    b.line(i%2?0x9a6345:0x57342b,[[x,y,z,.44],[x-s*.003,y+.016,z-.004,.85],
      [x-s*.007,y+.029+.012*cos(i*4),z-.007,.02]],.0027,3,4)
  }
  return [start,b.count]
}

function bridle(b) {
  for(const s of [-1,1]){
    const path=[[.078*s,.158,.013],...[
      [.121,-.036],[.079,-.065],[.033,-.081],[-.032,-.093],
      [-.082,-.108],[-.142,-.153],[-.196,-.198],[-.263,-.247],
      [-.318,-.286],[-.337,-.297]
    ].map(([y,z])=>sidePoint(s,y,z,.009))]
    b.belt(brown,path,.0166,[0,0,1],23,.377)
    b.cut(leather).line(0xd69958,path.map(([x,y,z])=>[x+.009*s,y+.001,z+.008]),.0022,4,19)
    // A pierced brass keeper behind the orbital shelf and a second check strap.
    const keeper=[[.058,-.057],[.051,-.096],[.016,-.101],[.019,-.061]]
      .map(([y,z])=>sidePoint(s,y,z,.0188))
    b.cut(metal).loop(brass,keeper,.0035,5,12)
    b.line(copper,[sidePoint(s,.056,-.076,.019),sidePoint(s,.016,-.083,.021)],.0025,4,5)
    const [x,y,z]=sidePoint(s,-.039,-.096,.014)
    b.stud(x,y,z,.018,copper).stud(x+s*.007,y,z,.012,gold)
    b.belt(0x4f2c1e,[[s*.106,.121,.001],[s*.152,.027,.026],
      [s*.171,-.067,.039],[s*.184,-.136,.012],[s*.176,-.19,-.039],
      [s*.117,-.214,-.108],[s*.059,-.223,-.139],[0,-.228,-.147]],.014,[0,0,1],22)
    b.cut(metal).loop(brass,circle(12,a=>[s*bitWidth,bitY+.041*cos(a),bitZ+.041*sin(a)]),.0062,6,19)
    // A short swivel through the bit ring meets the corner of the mouth.
    b.cut(metal).line(copper,[[s*.081,-.385,-.333],[s*.106,-.373,-.338],
      [s*.114,bitY-.002,bitZ-.037]],.0064,6,6)
    b.stud(s*.117,bitY-.002,bitZ-.036,.0089)
    b.belt(brown,[[s*.113,-.338,-.294],[s*.118,-.323,-.29],[s*.109,-.304,-.276]],.011)
    b.stud(s*.119,-.328,-.29,.005)
  }
  // The cavesson and browband follow actual facial sections, with a
  // raised edge, a shallow centre and a thin line of worn stitching.
  function band(top){
    const sample=(u,w,extra)=>{
      const a=top?PI+(u-.5)*3.881:TAU*u
      const c=cos(a)
      const y=(top?.103-.034*abs(2*u-1)**.484+.023*c:-.307-.036*c)+w*(top?.013:.018)
      const p=face(y,a,.008+.005*(1-w*w)+extra)
      return [p[0],p[1],p[2],.761+.212*sin(PI*(w+1)*.5)]
    }
    b.cut(leather).surface(top?0x63301f:0x42241b,36,4,(u,v)=>sample(u,2*v-1,0),!top)
    for(const f of [-1,1]){
      const path=Array.from({length:top?17:26},(_,i)=>{
        const p=sample(i/(top?16:26),f*.893,.0016)
        return p.slice(0,3)
      })
      b.cut(top?metal:leather).line(top?brass:0xd79458,path,top?.0032:.0031,4,top?21:32,!top)
    }
    for(const i of (top?[-5,-4,-3,-2,-1,0,1,2,3,4,5]:[-3,-2,-1,0,1,2,3])){
      const u=.5+i*(top?.061:.079)
      const [x,y,z]=sample(u,0,.002)
      const r=top&&!i?.0158:top?.0041:.0038
      b.cut(metal).oval(top&&!i?gold:brass,x,y,z,r,r,r*.74,7,5)
      if(top&&!i)b.cut(glass).oval(jade,x,y,z-.009,.009,.009,.005,8,5)
    }
  }
  band(false)
  band(true)
}

function forelock(b){
  const rand=dice(56343)
  for(let i=-5;i<=5;i++){
    const t=i/5,r=.057*t
    const low=.046+.059*t*t+.033*rand()
    const path=[[r*.56,.163,-.008,.43],[r,.173+.011*rand(),-.08,.89],
      [r-.009,.151,-.141,.96],[r-.027,.119,-.183,.69],
      [r-.037,.088+.012*t*t,-.213+.017*t*t,.41],
      [r-.046+.019*rand(),low,-.223+.027*t*t,.014]]
    b.cut(hair).line(i%4?black:0x38201f,path,.018+.01*rand(),5,10,false,.47)
    b.line(i%3?0x402623:0x633730,path.map(([x,y,z,k])=>[x+.004,y+.007,z-.006,k]),.0039,4,8,false,.57)
  }
}

export function buildHead(parent,mat){
  const b=new RowanMesh()
  const {join,n}=profile(b)
  const sides=[-1,1].map(s=>({s,eye:eye(b,s),nose:nose(b,s),ear:ear(b,s)}))
  for(const s of [-1,1])lips(b,s)
  bridle(b)
  forelock(b)
  const mesh=b.mount(parent,mat,'Head and bridle')
  blendRim(mesh.geometry,Array.from({length:n},(_,i)=>join-n+i),mesh.geometry,join)
  const within=(i,[from,to])=>i>=from&&i<to
  const ears=({ear,s})=>(x,y,z,i)=>{
    if(!within(i,ear))return [0,0,0]
    const w=range(y,.114,.179),d=y-.129
    const a=.592*w
    return [.143*s*w*d,(cos(a)-1)*d-sin(a)*z,sin(a)*d+(cos(a)-1)*z]
  }
  return shapes(mesh,ears(sides[0]),ears(sides[1]),
    (x,y,z,i)=>{
      const s=x>0?1:-1
      if(!within(i,sides[s>0?1:0].eye))return [0,0,0]
      const closed=canthus(z)-.0052
      const dest=sidePoint(s,closed,z,.0052)[0]
      return [.943*(dest-x),.957*(closed-y),0]
    },
    (x,y,z,i)=>{
      const s=x>0?1:-1
      if(!within(i,sides[s>0?1:0].nose))return [0,0,0]
      return [.218*(x-.073*s)+.0016*s,.181*(y+.372),.168*(z+.426)-.001]
    },
    (x,y,z,i)=>{
      const [first,,pupil]=sides[x>0?1:0].eye
      if(i<first||i>=pupil)return [0,0,0]
      const eye=range(abs(z+.167),.034,.015)*range(abs(y-canthus(z)),.015,.006)
      return [.0007*eye*sign(x),.00141*eye,.0056*eye]
    })
}
