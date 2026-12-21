import { Etch, TAU, clamp, range, spline, dice } from './etch.js'
import { tuft, ivory, pale, milk, warm, fawn, ash, dusk, dark, coal } from './hart-fibres.js'

const {sin,cos,abs,pow,max,exp,PI}=Math
const amber=0x805029, irisEdge=0x482614
const knot=x=>exp(-x*x)
export const faceScale=1.066

// Horizontal sections [fore and aft, half width, bridge, jaw]. The
// nasal bone, cheek, lower jaw and chin are one continuous surface.
// A faint crease is drawn into the lip itself rather than splitting it.
const skull=[
  [-1.59,.063,-.564,-.73],[-1.45,.193,-.476,-.823],[-1.31,.213,-.421,-.854],
  [-1.17,.213,-.352,-.817],[-1.03,.237,-.261,-.771],[-.89,.279,-.154,-.724],
  [-.75,.342,.002,-.693],[-.61,.417,.176,-.678],[-.47,.469,.309,-.666],
  [-.33,.494,.402,-.635],[-.19,.49,.461,-.597],[-.05,.464,.485,-.529],
  [.09,.419,.448,-.444],[.23,.327,.332,-.375],[.37,.127,.112,-.259],
  [.421,.021,-.064,-.134]
]
const station=z=>clamp((z+1.59)/(.14*(skull.length-1)))
function surface(a,v,h=0) {
  const [z,w,hi,lo]=spline(skull,v),sa=sin(a),c=cos(a)
  const side=pow(abs(sa),3),y=.5*(hi+lo+c*(hi-lo))
  const socket=knot((z+.54)*6.15)*knot((y+.066)*7.393)*side
  const cheek=knot((z+.397)*4.6)*knot((y+.254)*8.13)*side
  const jaw=knot((z+.207)*3.7)*knot((y+.368)*9.661)*side
  const brow=knot((z+.486)*5.384)*knot((y-.089)*11.792)*side
  const bridge=range(c,.731,.994)*range(z,-1.49,-1.14)*range(z,-.262,-.571)
  const velvet=sin(9*a+1.53*v)+.31*cos(14*a-3.322*v)
  const grain=.008*velvet
  const crest=bridge*(.022*knot(sa*5.24)+grain*.352)
  const nose=range(z,-.949,-1.201)
  const rim=knot((y+.724)*65)*range(z,-1.151,-1.387)*side
  const width=w*(1+grain+.054*cheek+.102*jaw-.084*socket+.073*brow+
    nose*(.076-.063*c)-.034*rim)
  const light=.905+.118*c+.033*velvet-.331*socket+.056*brow-.102*cheek+
    .091*jaw-.092*rim-.297*range(z,-1.312,-1.489)
  return [-sa*(width+h),y+crest+c*h,z,light]
}

// Follow the face exactly on either side of the nose and eye.
function cheek(s,z,y,h=0) {
  const v=station(z),[, ,hi,lo]=spline(skull,v)
  const a=-s*Math.acos(clamp((y*2-hi-lo)/(hi-lo),-.999,.999))
  const p=surface(a,v)
  return [p[0]+s*h,p[1],p[2]]
}

function face(b,rand) {
  b.surface((u,v,p)=>{
    if(p[2]<-1.454+.061*sin(TAU*u)**2)return p[1]<-.757?warm:fawn
    if(p[1]<-.729&&p[2]<-1.13)return pale
    if(abs(p[0])<.136&&p[2]<-.043&&cos(TAU*u)>.597)return pale
    return ivory
  },52,54,(u,v)=>surface(u*TAU,v))
  for(const s of [-1,1]){
    // Shallow planes down the sides of the nasal bridge and the fine
    // parting in the forehead hair between the coronets.
    for(let i=0;i<3;i++) {
      const a=-s*(.389+.129*i)
      const path=Array.from({length:17},(_,j)=>{
        const t=j/16,p=surface(a-s*.173*sin(PI*t),.097+t*.587,-.005)
        return [...p.slice(0,3),.042+sin(PI*t)]
      })
      b.line(i===1?warm:pale,path,i===0?.018:.015,5,19)
    }
    for(let j=0;j<76;j++){
      const v=.175+.646*rand(),a=-s*(.113+rand()*1.17)
      const p=surface(a,v),q=surface(a-s*.176*rand(),v+.044+.049*rand())
      if(v>.353&&v<.696&&cos(a)<.59)continue
      tuft(b,j%11===0?warm:j%3===0?milk:pale,p,
        [q[0]-p[0],q[1]-p[1],q[2]-p[2]],[-sin(a),cos(a),-.238],
        .007+.011*rand(),.009+.007*rand(),.015*(rand()-.5))
    }
    for(let i=0;i<3;i++) {
      const path=Array.from({length:13},(_,j)=>{
        const t=j/12,y=-.251-.027*i+.118*t-.032*sin(PI*t)
        return [...cheek(s,-.734+.669*t,y,-.006),.037+sin(PI*t)]
      })
      b.line(i===1?warm:pale,path,.014,5,13)
    }
    for(let j=0;j<76;j++){
      const a=-s*(1.932+rand()*.746),v=.426+.323*rand()
      const p=surface(a,v),q=surface(a+.168*s,v+.052+.059*rand())
      const n=[-sin(a),cos(a),.108]
      tuft(b,j%7===0?warm:j%3?pale:ivory,p,[q[0]-p[0],q[1]-p[1]-.038,q[2]-p[2]],
        n,.013+.014*rand(),.017+.025*rand(),s*(.014-.032*rand()),.917)
    }
  }
}

function jaw(b,rand) {
  for(const s of [-1,1]){
    const line=Array.from({length:14},(_,i)=>{
      const t=i/13
      return [...cheek(s,-1.492+.322*t,-.736+.015*t-.009*sin(PI*t),.001),
        .012+.737*pow(sin(t*PI),.673)]
    })
    b.line(0x634535,line,.011,5,14)
    for(let i=0;i<12;i++) {
      const y=-.609-.084*rand(),z=-1.425+.237*rand()
      const [x,,pz]=cheek(s,z,y)
      b.oval(i%3?warm:ash,x,y,pz,.007,.007,.011,5,3)
      b.line(i%3?pale:ash,[[x-s*.011,y,pz,.688],[x+s*.045,y-.008,pz-.017,.793],
        [x+s*(.089+.045*rand()),y-.016-.043*rand(),pz-.047-.061*rand(),.013]],.0042,3,4)
    }
  }
}

function nose(b) {
  const pad=[
    [-.797,.042,.039,-1.532],[-.776,.123,.075,-1.534],[-.731,.176,.112,-1.523],
    [-.668,.204,.138,-1.514],[-.609,.214,.133,-1.509],[-.563,.199,.111,-1.504],
    [-.521,.142,.086,-1.497],[-.493,.073,.043,-1.479],[-.484,.016,.016,-1.463]
  ]
  const start=b.p.length
  b.loft(0x44302a,pad,36,21,(p,a,v)=>{
    const split=range(-cos(a),.766,.998)*knot(52*p[0])
    const hollow=range(-cos(a),.163,.693)*knot((abs(p[0])-.131)*27)*knot((p[1]+.605)*24)
    p[2]+=.011*split+.021*hollow+.002*cos(7*a+3*v)
    p[3]=.686+.392*v+.092*cos(8*a-3.7*v)-.334*hollow
    return p
  })
  b.line(0x634738,[[-.167,-.712,-1.564,.022],[-.09,-.756,-1.606,.793],
    [0,-.767,-1.621,1],[.09,-.756,-1.606,.793],[.167,-.712,-1.564,.022]],.014,9,14)
  // The wet edge is the actual surface from which ripples originate.
  // Bind the contact to the lowest vertex at the grazing pitch.
  let lip=start/3,minimum=Infinity
  for(let j=start;j<b.p.length;j+=3) {
    const height=.777*b.p[j+1]+.629*b.p[j+2]
    if(height<minimum){minimum=height;lip=j/3}
  }
  b.line(coal,[[0,-.511,-1.572,.046],[0,-.599,-1.636,.849],
    [0,-.667,-1.647,.931],[0,-.763,-1.618,.016]],.008,5,11)
  for(const s of [-1,1]) {
    b.line(coal,[[.202*s,-.625,-1.549,.109],[.17*s,-.589,-1.583,.779],
      [.115*s,-.601,-1.609,1],[.083*s,-.632,-1.632,.496],[.066*s,-.663,-1.64,.021]],
      .038,9,12,false,.72,[0,1,0])
    b.line(dusk,[[.068*s,-.636,-1.639,.127],[.098*s,-.585,-1.619,.774],
      [.145*s,-.558,-1.597,.846],[.188*s,-.582,-1.564,1],[.207*s,-.631,-1.527,.073]],.02,7,12)
    b.line(0xd4b394,[[.114*s,-.565,-1.616,.016],[.15*s,-.555,-1.603,.786],
      [.181*s,-.574,-1.585,.022]],.0067,5,7)
    b.line(0x8f6747,[[.073*s,-.653,-1.634,.031],[.124*s,-.634,-1.618,.935],
      [.169*s,-.617,-1.587,.842],[.197*s,-.612,-1.554,.121]],.013,5,9)
  }
  return lip
}

// Curvature is shared by the globe, the horizontal pupil and the moving
// lid. Positive x faces the approaching rider on the near bank.
function orbit(s,u,w,h=0) {
  const a=sin(PI*clamp(u)),b=pow(max(0,a),.764)
  const x=.293+.171*u+a*(.125-.019*w*w)
  return [s*(x+h),-.111+.044*u+.09*b*w,-.731+.331*u]
}

function socket(s,a,t) {
  const u=.5-.5*cos(a),upper=sin(a)>0
  const [x,y,z]=orbit(s,u,upper?1:-1)
  const py=y+(upper?.143:.099)*sin(a)*t
  const pz=z-.08*cos(a)*t+.016*t*sin(a)
  const [edge]=cheek(s,pz,py,-.02)
  const roll=(upper?.021:.011)*sin(t*PI)
  const blend=t*t*(2-t)
  return [x+(edge-x)*blend+s*(roll-.004),py,pz]
}

function eye(b,s) {
  // The orbital rim grows from the skull and turns under the lower lid.
  b.surface((u,v)=>v<.182?dusk:v<.491?fawn:v<.763?warm:ivory,46,10,(u,v)=>{
    const a=TAU*u
    return [...socket(s,a,v),.713+.229*v+.126*sin(a)]
  },true,false,s>0)
  b.surface(coal,24,13,(u,v)=>orbit(s,u,2*v-1),false,false,s>0)
  for(let i=0;i<3;i++) {
    const path=Array.from({length:16},(_,j)=>{
      const t=j/15,a=PI*(t+.004),p=socket(s,TAU-a,.016+.177*i)
      return [p[0]+.004*s,p[1],p[2],.022+sin(PI*t)]
    })
    b.line(i===0?dark:i===1?pale:ash,path,i===1?.014:.011,6,18)
  }
  // The inner canthus extends into the brown lacrimal groove.
  b.line(dusk,[[...cheek(s,-.829,-.207),.021],[...cheek(s,-.786,-.157,.004),.587],
    [.284*s,-.11,-.734,.917],[.349*s,-.093,-.693,.063]],.024,7,12)
  for(let i=0;i<2;i++) {
    const path=Array.from({length:16},(_,j)=>{
      const t=j/15,a=PI*(t*.856+.087),p=socket(s,a,.541+.173*i)
      return [p[0]-.009*s,p[1],p[2],.037+sin(PI*t)]
    })
    b.line(i?warm:pale,path,i?.016:.03,7,19)
  }
}

function pupil(b,s) {
  b.surface((u,v)=>v>.86?irisEdge:amber,29,8,(u,v)=>{
    const a=TAU*u
    return [...orbit(s,.48+.242*v*cos(a),-.041+.914*v*sin(a),.003),
      .792+.148*sin(19*a)+.052*cos(39*a)-.234*sin(a)]
  },true,false,s<0)
  b.surface(0x170f11,19,6,(u,v)=>{
    const a=TAU*u
    return orbit(s,.482+.225*v*cos(a),.01+.426*v*sin(a),.006)
  },true,false,s<0)
  b.oval(0xfff2d5,...orbit(s,.389,.234,.009),.011,.015,.018,9,6,.176)
  b.oval(0xfad682,...orbit(s,.631,-.212,.008),.005,.005,.008,6,4)
}

function lid(b,s,shut) {
  const front=shut?-1.07:.918
  b.surface((u,v)=>v<.26?ash:v<.617?fawn:ivory,25,10,(u,v)=>{
    const a=sin(PI*u)
    const w=front+(1.614-front)*v
    const p=orbit(s,u,w,.007+.028*a*(1-v)+.024*a*sin(PI*v))
    p[1]+=.028*a*v*v
    return p
  },false,false,s>0)
  const at=u=>orbit(s,u,front,.007+.028*sin(PI*u))
  b.line(dark,Array.from({length:17},(_,j)=>
    [...at(j/16),.121+.861*sin(PI*j/16)]),.009,5,19)
  for(let j=0;j<17;j++){
    const u=.173+.697*j/16
    const [x,y,z]=at(u),wave=sin(2.17*j)
    const length=(.024+.029*u)*(.847+.289*wave)
    const lift=shut?-.593:.553
    b.line(j%4?dark:dusk,[[x-s*.01,y+.002,z,.712],[x+s*length*.39,
      y+length*lift*.36,z+.009,.871],[x+s*length,y+length*lift+.008*wave,z+.014+.022*u+.006*wave,.011]],.0054,3,5)
  }
}

export function features(b) {
  const rand=dice(3511)
  face(b,rand)
  jaw(b,rand)
  const nostril=b.p.length/3
  const lip=nose(b)
  const socket=b.p.length/3
  for(const s of [-1,1])eye(b,s)
  const iris=b.p.length/3
  for(const s of [-1,1])pupil(b,s)
  const first=b.p.length/3,poses=[new Etch(),new Etch()]
  for(const s of [-1,1]){
    lid(poses[0],s,false)
    lid(poses[1],s,true)
  }
  b.add(poses[0],(x,y,z)=>[x,y,z])
  const delta=poses[1].p.map((x,i)=>x-poses[0].p[i])
  const blink=(x,y,z,i)=>{
    if(i<first)return [0,0,0]
    const k=(i-first)*3
    return [delta[k],delta[k+1],delta[k+2]]
  }
  const swallow=(x,y,z,i)=>{
    if(i<nostril) {
      const h=range(z,-.527,-1.243)*range(y,-.526,-.829)
      return [0,-.023*h,.016*h]
    }
    const lip=i<socket?range(y,-.653,-.79):0
    return [0,-.015*lip,.011*lip]
  }
  const flare=(x,y,z,i)=>{
    const nose=i>=nostril&&i<socket?range(y,-.762,-.634)*range(z,-1.483,-1.561):0
    return [.079*x*nose,.008*nose,-.003*nose]
  }
  const glance=(x,y,z,i)=>i>=iris&&i<first?[Math.sign(x)*.0021,.003,-.009*Math.sign(x)]:[0,0,0]
  return {lip,blink,swallow,flare,glance}
}


// A folded rim, recessed aureate bowl and tufts of white down. Both
// surfaces meet at the same rolled edge even as the whole ear swivels.
export function ear(b,s) {
  const outline=[
    [.003,.086,.024,.086],[.118,.134,.052,.123],[.261,.185,.087,.154],
    [.426,.202,.147,.157],[.617,.165,.231,.127],[.766,.089,.315,.069],
    [.877,.003,.394,.006]
  ]
  const rand=dice(s>0?19:431)
  function at(w,t,rear=false) {
    const [x,h,y,d]=spline(outline,t)
    const a=Math.sqrt(max(0,1-w*w)),q=range(t,.009,.473)
    const wrap=w+h*.112*sin(t*5.7+w)*a
    const shell=rear?d*a*.945:-d*a*(1.383-1.265*a*q)+.009*sin(3.16*w+4*t)*a
    const tuck=.049*w*sin(4.73*t)
    return [s*(x-.354*h*wrap),y+h*wrap,.349*x+shell+tuck]
  }
  b.surface(ivory,18,20,(u,v)=>{
    const w=2*u-1
    return [...at(w,v,true),.926+.127*w+.09*sin(9*w+5*v)]
  },false,false,s>0)
  b.surface((u,v)=>{
    const edge=abs(2*u-1)
    if(edge>.83)return pale
    if(edge>.641)return warm
    return v<.497?dusk:fawn
  },21,21,(u,v)=>{
    const w=2*u-1
    return [...at(w,v),.699+.121*w+.068*sin(7*w+4*v)+.141*v]
  },false,false,s<0)
  for(const edge of [-1,1]) {
    const path=Array.from({length:15},(_,j)=>{
      const t=j/14
      const [x,y,z]=at(.937*edge,t)
      return [x,y,z-.009,.047+.942*pow(sin(PI*t),.66)]
    })
    b.line(edge<0?ivory:pale,path,.022,7,21)
    const inner=Array.from({length:11},(_,j)=>{
      const t=.094+j*.067
      const [x,y,z]=at(edge*(.46+.13*sin(3.925*t)),t)
      return [x,y,z-.007,.022+.941*sin(PI*j/10)]
    })
    b.line(edge<0?warm:ivory,inner,.019,6,15)
    for(let i=0;i<24;i++){
      const t=.1+.731*rand(),w=edge*(.861+.126*rand())
      const p=at(w,t),q=at(w,t+.061+.041*rand())
      tuft(b,i%3?pale:milk,p,[q[0]-p[0],q[1]-p[1]+edge*.018,q[2]-p[2]],
        [s*.21,edge,-.69],.008+.009*rand(),.018+.016*rand(),.009*rand())
    }
  }
  for(let i=0;i<46;i++){
    const t=.073+.482*rand(),w=rand()*1.379-.677
    const p=at(w,t)
    const q=at(w*.83,t+.108+.179*rand())
    const color=i%7===0?milk:i%3?ivory:warm
    tuft(b,color,p,[q[0]-p[0],q[1]-p[1],q[2]-p[2]-.021],
      [s*.23,.213*w,-1],.008+.014*rand(),.016+.025*rand(),(rand()-.5)*.019,.92)
  }
}
