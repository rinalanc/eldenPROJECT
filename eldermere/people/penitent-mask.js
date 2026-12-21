import { Etch, TAU, vec, range, dice, spline, shapes } from './etch.js'

const { PI, sin, cos, exp, abs, max }=Math
const claret=0x7a3328, rust=0x9e4835, rose=0xc06347, scar=0xbd5d3b
const pit=0x301918, lip=0x673129, ivory=0xd2a266, bone=0xb57343
const knot=x=>exp(-x*x)

// Follow the long sweep under tension. Each annual ridge grows obliquely
// around the horn, interrupting the shorter splits that run along its length.
function horn(b,s) {
  const near=s>0
  const keys=near?[
    [.135,.149,-.012,.121],[.249,.267,-.126,.141],[.318,.309,-.324,.108],
    [.386,.324,-.527,.084],[.452,.336,-.733,.063],[.505,.395,-.873,.044],
    [.528,.463,-.915,.029],[.511,.54,-.913,.016],[.464,.616,-.851,.001]
  ]:[
    [.136,.161,-.008,.118],[.247,.27,-.034,.134],[.317,.322,-.092,.105],
    [.425,.364,-.174,.081],[.524,.401,-.238,.059],[.589,.494,-.269,.043],
    [.616,.61,-.271,.029],[.579,.706,-.234,.016],[.488,.797,-.143,.001]
  ]
  const axis=vec(),lateral=vec(),top=vec(),up=vec(0,1,0)
  const steps=near?181:151,band=TAU*(near?30:25)
  const frames=Array.from({length:steps+1},(_,j)=>{
    const t=j/steps,[x,y,z,w]=spline(keys,t)
    const a=spline(keys,t-.001),c=spline(keys,t+.001)
    axis.set(s*(c[0]-a[0]),c[1]-a[1],c[2]-a[2]).normalize()
    // Project the previous cross section to avoid rolling the grooves
    // sideways where the tapered end curves back toward the forehead.
    if(j===0)lateral.crossVectors(axis,up).normalize()
    else lateral.addScaledVector(axis,-axis.dot(lateral)).normalize()
    top.crossVectors(axis,lateral)
    return {x:s*x,y,z,w,e:lateral.clone(),f:top.clone()}
  })
  const first=b.uv.length
  b.surface((u,v,p)=>{
    if(v>.937)return 0xe1bc85
    if(p[4]>.61)return v<.186?pit:0x632a21
    if(p[5]>.53)return v<.161?scar:v>.778?0xde8f55:0xcd8f46
    return v<.151?claret:v>.717?0xad543e:0xaf5336
  },23,steps,(u,t,i,j)=>{
    const a=TAU*u,{x,y,z,w,e,f}=frames[j]
    // Growth bands are undercut on the forward edge. The sheath
    // twists very slightly along a rib before smoothing out at the tip.
    const phase=band*(t-.029*sin(PI*t))+.79*cos(a+.463*t)-.421*cos(3*a+9*t)+.147*sin(7*a-17*t)+.337*sin(36*t)
    const furrow=knot((1-cos(phase))*2.46)
    const crest=knot((1-cos(phase+1.417))*2.296)
    const grain=sin(7*a+6*t)+.367*cos(11*a+10*t)
    const cut=range(t,.023,.163)*range(t,1,.862)
    const amp=1+cut*(.095*crest+.027*grain-.059*furrow)
    const r=w*amp,k=r*cos(a),l=r*.934*sin(a)
    const value=(.854+.304*crest+.147*grain-.344*furrow)*(.656+.39*range(t,.053,.421))
    return [x+e.x*k+f.x*l,y+e.y*k+f.y*l,z+e.z*k+f.z*l,max(.152,value),furrow,crest]
  },false)
  for(let i=first;i<b.uv.length;i+=2) {
    const a=TAU*b.uv[i],t=b.uv[i+1]
    b.uv[i+1]+=.016*sin(a+.711)+.004*cos(3*a+9*t)+.001*sin(7*a-17*t)
  }
  b.line(claret,[[s*.169,.124,.058,1],[s*.246,.174,.093,.902],[s*.271,.25,.127,.494],[s*.281,.316,.146,.015]],.071,13,14)
  // Low ridges of ossified skin wrap around each root.
  for(let i=0;i<4;i++) {
    const f=i*.021
    b.line(i%2?rust:claret,[[s*(.057+f),.136,-.214,.063],[s*(.124+f),.174,-.214+.31*f,.893],
      [s*(.184+f),.218,-.155+.61*f,.78],[s*(.231+f),.214,-.06+f,.11]],.018,6,10)
  }
}

function skull(b) {
  const rows=[
    [-.242,.038,.034,-.191],[-.218,.142,.107,-.138],[-.165,.172,.13,-.113],
    [-.098,.195,.142,-.092],[-.052,.213,.163,-.069],[.014,.219,.186,-.033],
    [.09,.224,.209,-.013],[.157,.202,.209,.01],[.241,.173,.184,.01],
    [.298,.091,.087,.032],[.327,.019,.016,.037]
  ]
  b.loft(rust,rows,61,42,(p,a,v)=>{
    const x=abs(p[0]),y=p[1],face=range(-cos(a),.004,.988)
    const socket=knot((x-.117)*14.6)*knot((y-.012)*23)
    const cheek=knot((x-.156)*16)*knot((y+.054)*18)
    const hollow=knot((x-.158)*29)*knot((y+.115)*27)
    const brow=knot((x-.106)*13.5)*knot((y-.096)*29)
    const temple=knot((y-.047)*12)*range(x,.145,.218)
    const split=knot(x*51)*knot((y-.131)*14)
    const ridge=sin(9*a+3.471*v)+.376*sin(17*a-4.02*v)+.291*cos(21*a-2.72*v)
    p[0]*=1-.047*temple+.058*cheek-.037*hollow+.014*ridge
    p[2]+=face*(.041*socket-.052*cheek-.05*brow+.016*split+.017*hollow)+.004*ridge*cos(a)
    p[3]=max(.14,.581+.091*ridge+.176*cheek+.127*brow-.341*socket-.131*temple-.173*hollow)
    return p
  })
  // A short occipital muscle turns with the head and nests into the end
  // of the neck, so the jaw remains attached even during a deep nod.
  b.oval(claret,0,-.063,.003,.148,.129,.119,17,10,-.115)
  b.loft(claret,[[-.191,.081,.056,-.24],[-.141,.103,.094,-.237],
    [-.109,.091,.112,-.211],[-.071,.094,.096,-.197],[-.042,.087,.078,-.192],
    [.013,.053,.069,-.182],[.078,.019,.029,-.148]],17,12)
  // A long septum with a small hooked end, flared nostrils and a deep
  // trough on either side where the muzzle meets the lean cheek.
  b.loft(rust,[[-.164,.014,.022,-.351],[-.147,.047,.037,-.358],[-.124,.056,.044,-.347],
    [-.102,.049,.047,-.318],[-.062,.044,.056,-.284],[-.026,.034,.048,-.261],
    [.017,.037,.047,-.226],[.089,.033,.026,-.213],[.143,.014,.021,-.183]
  ],23,19,(p,a,v)=>{
    const bridge=range(-cos(a),.32,.97)
    p[2]-=.006*bridge*sin(v*PI)
    p[3]=.983+.162*sin(3*a+.17)-.237*(1-bridge)
    return p
  })
  b.loft(claret,[[-.25,.031,.026,-.334],[-.24,.113,.047,-.315],
    [-.201,.14,.087,-.276],[-.152,.101,.106,-.24],[-.099,.063,.073,-.19]
  ],35,18,(p,a,v)=>{
    const cleft=knot(74*p[0])*range(-cos(a),.06,.96)
    p[2]+=.011*cleft+.004*sin(9*a-2.71*v)
    p[3]=.626+.121*sin(8*a+v)-.228*cleft
    return p
  })
  b.oval(pit,0,-.258,-.263,.151,.036,.104,19,9,-.069)
  for(const s of [-1,1]) {
    horn(b,s)
    b.line(rust,[[.018*s,.091,-.197,.014],[.058*s,.072,-.232,.786],
      [.124*s,.082,-.236,.983],[.181*s,.107,-.191,.768],[.218*s,.141,-.104,.537],
      [.204*s,.207,-.023,.037]],.046,11,18,false,.777)
    for(let j=0;j<5;j++) {
      const f=j*.012
      b.line(j%3===2?claret:scar,[[.009*s,.111+f,-.214,.048],[.058*s,.076+f,-.261+.619*f,.81],
        [.117*s,.072+f,-.271+.714*f,.964],[.179*s,.102+f,-.229+.488*f,.54],
        [.224*s,.144+f,-.124,.038]],.009,5,10)
    }
    b.line(scar,[[.021*s,.112,-.231,.016],[.047*s,.012,-.25,.689],[.056*s,-.061,-.301,.862],
      [.068*s,-.094,-.321,.041]],.012,6,8)
    b.oval(rust,.062*s,-.136,-.332,.053,.034,.044,14,9,-.264,.322*s)
    b.oval(pit,.075*s,-.144,-.354,.032,.018,.025,14,7,.314,.518*s)
    b.line(rose,[[s*.03,-.127,-.385,.18],[s*.061,-.114,-.368,.831],[s*.093,-.119,-.353,.81],
      [s*.103,-.143,-.331,.094]],.013,6,9)
    b.line(claret,[[.054*s,-.024,-.242,.027],[.139*s,-.034,-.217,.924],
      [.192*s,-.02,-.158,.881],[.204*s,.016,-.065,.332],[.19*s,-.114,-.045,.03]],.039,9,13)
    b.line(scar,[[.053*s,-.029,-.262,.016],[.126*s,-.048,-.244,.923],
      [.173*s,-.036,-.212,.867],[.212*s,-.017,-.131,.838],[.203*s,.002,-.081,.023]],.009,5,12)
    b.line(rust,[[s*.21,-.05,-.129,.022],[s*.164,-.081,-.191,.821],
      [s*.132,-.149,-.254,.693],[s*.109,-.217,-.309,.209]],.04,9,13,false,.634)
    // The masseter wraps back below the ear. A soft, shallow fold at
    // its edge separates the cheek from the hinge of the lower jaw.
    b.oval(claret,.147*s,-.124,-.099,.064,.094,.091,16,12,-.314,.197*s)
    b.line(scar,[[s*.148,-.173,-.183,.058],[s*.19,-.151,-.137,.636],
      [s*.208,-.103,-.089,.834],[s*.219,-.056,-.052,.298],
      [s*.211,-.033,-.012,.022]],.013,6,14)
    b.line(lip,[[s*.158,-.193,-.183,.058],[s*.204,-.165,-.114,.657],
      [s*.21,-.128,-.049,.73],[s*.197,-.069,-.027,.018]],.014,6,12)
    b.line(pit,[[s*.071,-.148,-.36,.023],[s*.109,-.182,-.337,.982],
      [s*.122,-.231,-.321,.914],[s*.147,-.254,-.271,.104]],.008,5,8)
    for(let i=0;i<6;i++) {
      const f=i*.0087
      b.line(i%2?claret:rose,[[s*(.046+f),-.092,-.292+f,.013],[s*(.083+f),-.137,-.321+f,.814],
        [s*(.106+f*.946),-.183,-.342+.973*f,.926],[s*(.113+f*.711),-.224,-.329+.869*f,.114]],.011,5,10)
    }
    for(let i=0;i<4;i++) {
      const f=i*.016
      b.line(i%2===0?scar:lip,[[s*.187,-.042,-.168,.031],[s*.172,-.105,-.185+.86*f,.856],
        [s*.154,-.166,-.218+.52*f,.762],[s*.154,-.219,-.217+.735*f,.065]],.008,5,9)
    }
    b.line(lip,[[0,-.236,-.364,.937],[s*.047,-.233,-.361,.874],[s*.098,-.24,-.341,.83],
      [s*.132,-.236,-.305,.574],[s*.151,-.227,-.248,.104]],.016,6,11)
    b.line(rose,[[s*.003,-.221,-.366,.042],[s*.052,-.226,-.371,.947],[s*.098,-.232,-.349,.61],
      [s*.136,-.233,-.312,.013]],.007,4,9)
    // Worn enamel, with one longer canine on the left.
    for(let i=0;i<6;i++) {
      const x=.013+.021*i,z=-.356+.00193*i*i
      const length=(i===3?s>0?.058:.049:.021+.005*sin(3*i))+.005
      b.line(i===3?ivory:bone,[[s*x,-.232,z,.862],[s*x,-.248,z-.009,1],
        [s*(x+.002),-.24-length*.78,z-.008,.69],[s*(x+.004),-.24-length,z-.004,i===3?.02:.381]],.0101,7,7)
    }
  }
}

function ears(b) {
  for(const s of [-1,1]) {
    // A thin scalloped pinna with a rolled outer helix and a dark cup.
    const rows=[[.141,-.046,.035,.048],[.214,-.032,.065,.084],
      [.259,.009,.11,.089],[.297,.066,.157,.061],
      [.335,.121,.198,.03],[.386,.176,.231,.004]]
    function pin(u,t,back=false) {
      const [x,y,z,w]=spline(rows,t),v=2*u-1
      const relief=.051*(.96-v*v)*sin(PI*t)
      return [s*(x-.012*v+relief*(back?-.66:-.718)),y+w*v,
        z+.048*v*range(t,0,.873)+relief*(back?1.06:.67)+(back?.022:-.009)*(1-t),.398+.483*v*v+.151*t]
    }
    for(const back of [false,true])b.surface((u,t)=>back?claret:t>.74?rust:abs(u-.5)<.33?lip:claret,12,19,
      (u,t)=>pin(u,t,back),false,false,(s>0)!==back)
    for(const f of [.016,.983,.247]) {
      const helix=Array.from({length:13},(_,i)=>{
        const t=i/12
        const [x,y,z]=pin(f,t)
        return [x,y,z,.862*(1-t)+.277*sin(PI*t)]
      })
      b.line(f===.247?rust:scar,helix,f===.247?.011:.017,6,16)
    }
  }
}

function chin(b) {
  b.loft(claret,[[-.352,.047,.038,-.254],[-.329,.108,.059,-.261],[-.304,.147,.078,-.248],
    [-.271,.16,.099,-.208],[-.236,.167,.102,-.178],[-.201,.174,.104,-.137],
    [-.147,.178,.089,-.109],[-.117,.149,.056,-.1]],35,21,(p,a,v)=>{
      p[2]+=.006*cos(7*a+4*v)
      p[3]=.509+.156*cos(5*a-v)+.052*sin(13*a-2*v)
      return p
    })
  const rand=dice(1101)
  for(const s of [-1,1]){
    b.line(rust,[[s*.001,-.286,-.334,.876],[s*.063,-.28,-.338,.981],
      [s*.117,-.266,-.308,.636],[s*.147,-.238,-.261,.086]],.023,8,8)
    b.line(pit,[[s*.001,-.268,-.354,.986],[s*.079,-.271,-.348,.847],[s*.136,-.255,-.297,.115]],.008,5,8)
    b.line(scar,[[s*.001,-.292,-.354,.317],[s*.079,-.293,-.346,.932],[s*.139,-.26,-.289,.027]],.007,4,7)
    b.line(claret,[[s*.154,-.153,-.14,.007],[s*.144,-.241,-.199,.896],[s*.118,-.292,-.282,.637],
      [s*.041,-.324,-.316,.096]],.036,8,11)
    // Two unequal locks draw the jaw down to fine points. The hair
    // breaks into individual curled strands only below the lower lip.
    const L=s>0?.172:.131
    const root=s>0?.057:.042
    const lock=(t,offset=0)=>{
      const curl=sin(4.7*t+.338*s)
      return [s*(root+.022*curl+offset*(1-.476*t)),-.302-L*t,
        -.307-.023*sin(PI*t)+.044*t*t+.012*s+offset*.36]
    }
    b.line(lip,[[...lock(0),.84],[...lock(.179),1],[...lock(.457),.631],
      [...lock(.771),.231],[...lock(1),.018]],.038,9,15,false,.717)
    for(let i=0;i<9;i++) {
      const dx=(i-4)*.009,end=.583+.473*rand()
      const line=Array.from({length:7},(_,j)=>{
        const t=j/6,[x,y,z]=lock(t*end,dx)
        const k=1-t
        return [x+.008*sin(7.1*t+i)*t,y,z-(.017+.014*sin(i*1.387))*k-.016*k*t,
          .053+.941*k**.81]
      })
      b.line(i===3||i===7?scar:i%2?claret:pit,line,.006+.005*rand(),5,11)
    }
    for(let j=0;j<6;j++){
      const x=.139-.011*j,h=.03*rand()
      b.line(j%2?lip:claret,[[x*s,-.265,-.261-.009*j,.271],
        [s*(x-.01),-.304,-.287-.008*j,.94],[s*(x-.024),-.342-h,-.273-.007*j,.46],
        [s*(x-.028),-.368-h,-.263-.008*j,.014]],.014,5,10)
    }
  }
}

// A convex visible slit under a pronounced brow. Draw the lids as moving
// overlapping surfaces, keeping the amber iris in the socket when it shuts.
function eye(s,u,v,depth=0) {
  const a=sin(u*PI),h=.034*a
  return [s*(.048+.159*u+.006*a),-.008+.039*u+h*v,
    -.239+.121*u*u-.046*a+v*v*.022*a-depth]
}
function sockets(b) {
  for(const s of [-1,1]){
    // Fold the eye socket back into the temple and bridge, including
    // the thin outer corner that's visible from across the face.
    b.surface(claret,36,6,(u,v)=>{
      const a=TAU*u,t=.5-.5*cos(a),p=eye(s,t,sin(a)>0?1:-1,.003)
      const k=v*(2-v)
      return [p[0]-s*cos(a)*.014*v-s*.039*t*t*v*v,p[1]+.04*sin(a)*k,
        p[2]+.088*v*v-.007*sin(PI*v),.387+.293*k+.14*sin(a)]
    })
    b.surface(pit,17,8,(u,v)=>eye(s,u,2*v-1),false,false,s>0)
    b.line(rust,[[.046*s,.013,-.23,.013],[.084*s,.041,-.246,.581],
      [.129*s,.057,-.226,.812],[.179*s,.063,-.181,.716],
      [.21*s,.051,-.102,.245],[.201*s,.043,-.066,.022]],.023,7,15)
    for(let i=0;i<3;i++) {
      b.line(i%2?pit:scar,Array.from({length:12},(_,j)=>{
        const u=j/11,[x,y,z]=eye(s,u,-1,.004)
        return [x,y-.011*i,z+.001*i,.033+sin(PI*u)]
      }),.007,5,12)
    }
    // Three wrinkles are pulled out from the corner of the eye.
    for(let i=0;i<3;i++)b.line(i%2?lip:rust,[[.173*s,.028,-.203,.033],
      [.192*s,.031+.007*i,-.176,.947],[.213*s,.061+.012*i,-.119,.087]],.006,4,6)
  }
}

function iris(b) {
  for(const s of [-1,1]) {
    b.surface((u,v)=>v>.743?0x673824:0xd49649,17,6,(u,v)=>{
      const a=TAU*u
      return [...eye(s,.541+.102*v*cos(a),-.11+.597*v*sin(a),.002),.861+.344*cos(9*a)]
    })
    b.surface(0x24151a,11,4,(u,v)=>{
      const a=TAU*u
      return eye(s,.541+.036*v*cos(a),-.115+.518*v*sin(a),.004)
    })
    b.oval(0xffecac,...eye(s,.493,.144,.008),.0057,.0049,.0049,7,5)
  }
}

export function penitentMask(parent,mat) {
  const shell=new Etch(),soft=new Etch()
  skull(shell)
  sockets(shell)
  const skullMesh=shell.mount(parent,mat,'Patience of stone')
  skullMesh.rotation.order='YXZ'
  ears(soft)
  const jaw=soft.p.length/3
  chin(soft)
  const pupil=soft.p.length/3
  iris(soft)
  const lid=soft.p.length/3
  const close=[]
  for(const s of [-1,1]) {
    soft.surface(claret,19,7,(u,v)=>{
      const p=eye(s,u,.517+1.03*v,.013)
      const q=eye(s,u,-1.061+2.61*v,.016)
      const k=sin(PI*u)*(1-v)
      p[2]-=.011*k
      q[2]-=.008*k
      close.push([q[0]-p[0],q[1]-p[1],q[2]-p[2]])
      return p
    },false,false,s>0)
  }
  const speech=soft.mount(skullMesh,mat,'The penitent speaks')
  const expression=shapes(speech,
    (x,y,z,i)=>{
      const drop=i>=jaw&&i<pupil?range(y,-.175,-.271)*range(z,-.128,-.286):0
      return [0,-.034*drop,.014*drop]
    },
    (x,y,z,i)=>{
      const twitch=i<jaw?range(z,.065,.283)*range(abs(x),.187,.381):0
      return [Math.sign(x)*.038*twitch,-.082*twitch,-.052*twitch]
    },
    (x,y,z,i)=>i>=lid?close[i-lid]:[0,0,0],
    (x,y,z,i)=>i>=pupil&&i<lid?[.009,0,.007*Math.sign(x)]:[0,0,0],
    (x,y,z,i)=>i>=pupil&&i<lid?[0,.009,-.001]:[0,0,0],
    (x,y,z,i)=>{
      const fringe=i<pupil&&i>=jaw?range(y,-.321,-.493):0
      return [.011*fringe,.004*fringe,-.018*fringe]
    })
  return {skull:skullMesh,expression}
}
