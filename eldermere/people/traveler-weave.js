import {TAU, range, spline} from './etch.js'
import {Cut, grain, fold, bump, loopAt, xyz, sew, thong, samples} from './traveler-cut.js'

const {sin,cos,abs,max,PI}=Math
const fir=0x355839, yew=0x294130, moss=0x4d7455, leaf=0x527959, loden=0x386249
const hide=0x743c24, suede=0x98582e,cord=0xb69152, bronze=0xaa7336,gold=0xe4ae55
const calico=0x988955

// Set the gathers in the unposed cloth. The same surface function gives
// us the seam, cut edge, lining and thread, so all share the drape weights.
function binding(b,at,v=0,w=.037,n=48,c=fir,sewn=true){
  b.as(grain.wool).surface(c,n,3,(u,t)=>at(u*TAU,v+w*t,.0026))
  loopAt(b,yew,a=>at(a,v,.0027),.0046,n)
  if(sewn)sew(b,(t,d)=>at(t*TAU,v+w*(.73+d*.104),.00385),calico,n+3,.00144)
}
function seam(b,at,curve,n=18,r=.00225) {
  const path=samples(n,v=>xyz(at(curve(v),v,.0018)))
  b.as(grain.wool).line(0x283e2d,path,r,4,n)
  sew(b,(v,j)=>at(curve(v)+.032+.008*j,v,.003),0x95825a,n+2,.00162,.065,.966)
}

function doublet(b) {
  const rows=[
    [-.083,.168,.132,.012,.32],[.006,.191,.139,.01,.72],[.09,.179,.126,.004,.58],
    [.126,.2,.145,.007,.81],[.214,.189,.143,.006,.99],[.31,.219,.154,.002,1],
    [.388,.234,.161,.002,.78],[.457,.22,.148,.009,.59],[.527,.194,.121,.014,.68],
    [.576,.088,.089,0,.48]
  ]
  const at=(a,v,h=0)=>{
    const [y,rx,rz,z,w]=spline(rows,v)
    const hold=bump((y-.126)/.08)
    const pleat=fold(10*a+.67*sin(4*a+.5*v)+1.12*sin(2*a-2.4*v)-1.13*v)
    const tuck=fold(33*v+sin(3*a)-1.37*sin(2*a-5*v))
    const f=.81*pleat+.22*sin(17*a+.82*sin(v*7-2*a))+.62*tuck*hold
    const d=1+.07*f
    return [(rx*d+h)*sin(a),y+.007*hold*tuck+.009*sin(3*a+v*4),z+(rz*d+h)*cos(a),
      max(.18,w*(.81+.37*f)*(.72+.28*range(cos(a),.93,-.17)))]
  }
  b.as(grain.pleat).surface(loden,46,24,(u,v)=>at(TAU*u,v))
  // The fastening is pulled slightly to one side by the pack.
  b.as(grain.wool).surface(0x2c5339,6,12,(u,v)=>at(PI+.127*(u-.37)+.096*v,.176+.49*v,.0038),false)
  for(let j=0;j<3;j++){
    const [x,y,z]=at(PI+.026+.054*j,.367+j*.078,.006)
    b.as(grain.brass).oval(j===0?bronze:gold,x,y,z,.0076,.0081,.0054,7,4)
  }
}

function capelet(b){
  const spans=[
    [.307,.359,.218,.015,1],[.324,.358,.22,.015,.94],
    [.379,.347,.214,.014,.91],[.457,.308,.192,.013,.879],
    [.516,.258,.165,.017,.73],[.549,.203,.138,.014,.67],
    [.581,.142,.103,.012,.59],[.59,.093,.096,.01,.52]
  ]
  const at=(a,v,h=0)=>{
    const [y,rx,rz,z,weight]=spline(spans,v)
    const edge=range(v,.73,0)
    const side=abs(sin(a))
    const tension=.93*sin(2*a+1.3*v)+.64*cos(4*a-v)-.66*v
    const drape=fold(11*a+tension+.47*sin(4*v+1.6)+.48*sin(a*6))
    const short=fold(6*a+1.39*sin(2*a)-1.67*v)
    const crease=bump((v-.52-.046*cos(a*6))/.21)*sin(25*v+1.38*cos(3*a))
    const f=.68*drape+.497*short+.391*crease+.16*sin(19*a+v*6)
    const r=.0142*f*(.23+.77*edge)+h+.012*side*side*edge
    const tip=.04*side*side-.039*cos(a)-.014*sin(a*3-.3)+.015*sin(5*a+.9)+.008*f
    // Broad bias folds bridge the deltoids. A high point on the right
    // shoulder is caught and held down by the leather strap.
    const press=bump((a-1.43)/.64)*bump((v-.54)/.34)
    return [(rx+r)*sin(a)*(1+.063*edge*cos(a)**2),y+edge*tip+.004*crease-.013*press,
      z+(rz+r)*cos(a)*(1+.294*side*side*edge),max(.14,weight*(.854+.406*f-.19*press)) ]
  }
  b.as(grain.pleat).surface(moss,64,21,(u,v)=>at(TAU*u,v))
  // Turn the last inch under. The inside is deep pine, visible when the
  // shoulder lifts. Avoid a separate tubular roll along the silhouette.
  b.as(grain.wool).surface(yew,64,3,(u,v)=>{
    const p=at(TAU*u,.11*v,-.006-.011*v)
    p[3]*=.62
    return p
  },true,false,true)
  binding(b,at,0,.051,64,0x3b5b38)
  for(const sign of [-1,1])seam(b,at,v=>sign*(.872+.121*v+.097*sin(v*3.74)),18)
}

function cowl(b){
  // The rolled hood is a single folded tube turning back into the neck.
  // Its lower lip hangs in front, the upper one gathers under the hair.
  const rolls=[
    [.462,.143,.127,.012,.32],[.493,.187,.151,.018,.51],[.514,.202,.173,.023,.97],
    [.538,.193,.163,.025,.77],[.543,.169,.151,.027,.37],
    [.557,.192,.166,.032,.94],[.571,.19,.171,.031,1.14],
    [.588,.171,.149,.024,.48],[.601,.165,.143,.028,.36],
    [.607,.177,.151,.027,.97],[.624,.17,.151,.024,.89],
    [.636,.141,.131,.02,.83],[.632,.117,.109,.022,.41],[.573,.083,.09,.018,.27]
  ]
  const at=(a,v,out=0)=>{
    const [y,rx,rz,z,w]=spline(rolls,v)
    const right=sin(a),front=.5-.5*cos(a)
    const twist=a+.39*sin(4.17*v+.127)
    const f=.73*fold(4*a+3.61*v+.43*cos(6*a))+ .31*fold(7*a-3.6*v)
    const curl=1-.44*v
    const sag=-.049*cos(2*twist)*curl-.017*front+.019*right+.012*sin(3*a-4.21*v)+.005*f
    const r=.0088*f+.006*cos(a*2-4*v)+out
    return [(rx+r)*right,y+sag,z+(rz+r)*cos(a)-.045*front,
      max(.118,w*(.823+.221*f))]
  }
  b.as(grain.wool).surface(0x50794f,48,31,(u,v)=>at(TAU*u,v))
  loopAt(b,0x314f38,a=>at(a,.757,.0022),.0042)
}

function harness(b){
  // The strap leaves from beneath the belt and wraps over the shoulder.
  // Build it from front to back so its top surface always faces out.
  for(const s of [-1,1]){
    const rail=[
      [s*.178,.082,.096,.64],[s*.199,.174,.049,.76],[s*.193,.24,-.042,.78],
      [s*.186,.299,-.147,.67],[s*.185,.343,-.192,.75],[s*.178,.395,-.193,.895],
      [s*.18,.465,-.162,1],[s*.187,.506,-.118,1.04],[s*.193,.534,-.073,1.06],
      [s*.197,.55,-.019,1.03],[s*.196,.554,.04,1],[s*.178,.546,.106,.96],
      [s*.155,.533,.161,.95],[s*.122,.493,.201,.95],[s*.096,.451,.231,.91],[s*.086,.371,.235,.8]
    ]
    if(s<0)for(let i=8;i<14;i++){
      rail[i][1]-=.028*sin((i-8)/5*PI)
      rail[i][0]+=.011
    }
    const at=thong(b,rail,s>0?.034:.023,.0088,s>0?0xb57736:hide,30,0x4d301e,s>0?0xebbd69:cord,-.515*s)
    b.as(grain.brass)
    for(let i=0;i<4;i++){
      const [x,y,z]=at(0,.765+i*.049)
      b.oval(i===1?0x4d2c18:gold,x,y+.001,z+.001,.0048,.0055,.005,6,4)
    }
    // A dark faded line under the rivets and a thin keep above.
    const keep=samples(8,t=>xyz(at(1.14*(2*t-1),.385,1.13-.82*(2*t-1)**6)))
    b.as(grain.hide).line(suede,keep,.0067,5,9,false,.61,[0,1,0])
  }
}

function waist(b){
  const at=(a,v,h=0)=>{
    const shift=.014*sin(a-.84)+.009*cos(2*a)
    const d=.0051*sin(3*a-.84)+.003*cos(7*a+v*1.36)
    return [(.212+d+h)*sin(a),.062+v*.061+shift,(.154+d+h)*cos(a)+.004,.896+.121*cos(7*a-.7*v)]
  }
  b.as(grain.hide).surface(hide,45,5,(u,v)=>at(u*TAU,v))
  for(const v of [0,1])loopAt(b,0x452817,a=>at(a,v),.0066)
  sew(b,(t,q)=>at(TAU*t,.221+.033*q,.0019),0xc68d56,65,.00155)
  b.as(grain.brass)
  const buckle=[[.049,.121,-.155],[.056,.096,-.156],[.048,.064,-.155],
    [.004,.062,-.162],[-.037,.065,-.155],[-.047,.094,-.152],[-.038,.121,-.155],[.007,.125,-.16]]
  b.loop(gold,buckle,.0069,6,20)
  b.line(bronze,[[.04,.09,-.162],[.012,.094,-.171],[-.045,.091,-.163]],.0052,5,7)
  b.oval(gold,.052,.094,-.161,.009,.011,.006,7,5)
  for(const side of [-1,1]) {
    const cordPath=[[side*.119,.472,-.169],[side*.137,.44,-.194],[side*.106,.392,-.215],
      [side*.076,.33,-.226],[side*.041,.302,-.224],[.007,.28,-.213]]
    b.as(grain.flax).line(0xbd8f43,cordPath,.0043,5,13)
    for(let k=2;k<5;k++){
      const [x,y,z]=cordPath[k]
      b.as(grain.brass).oval(gold,x,y,z,.0067,.0079,.0067,6,4)
    }
  }
  b.as(grain.brass).loop(gold,[[.007,.304,-.211],[-.002,.285,-.215],[.007,.272,-.211],[.016,.285,-.215]],.0033,4,12)
  b.oval(bronze,.007,.252,-.215,.034,.038,.009,15,7)
  b.loop(gold,Array.from({length:14},(_,i)=>[.007+.028*sin(TAU*i/14),.252+.032*cos(TAU*i/14),-.222]),.0036,4,18)
  b.as(grain.stone).oval(0x90251c,.007,.251,-.223,.016,.022,.008,9,6)
  b.as(grain.brass).oval(gold,.007,.207,-.214,.006,.011,.005,6,4)
}

export function cloak(b){
  doublet(b)
  const start=b.p.length/3
  capelet(b)
  const end=b.p.length/3
  cowl(b)
  const leatherStart=b.p.length/3
  harness(b)
  const leatherEnd=b.p.length/3
  waist(b)
  return [start,end,leatherStart,leatherEnd]
}

// Every section of the sleeve has its own tension. The long folds from
// the shoulder turn diagonally across the elbow and bunch at the wrist.
export function sleeveParts(s) {
  const upper=new Cut(),cuff=new Cut()
  const high=[
    [-.348,.029,.044,.006,.3],[-.321,.076,.085,.009,.53],
    [-.286,.09,.096,.014,.77],[-.239,.093,.098,.008,.93],
    [-.164,.098,.103,.002,1],[-.094,.093,.097,0,.87],
    [-.035,.086,.092,0,.68],[.006,.073,.076,0,.45],[.046,.027,.049,0,.43]
  ]
  const low=[
    [-.243,.052,.05,.003,.23],[-.266,.067,.074,.005,.32],
    [-.272,.077,.082,.005,.73],[-.26,.083,.088,.005,.97],[-.253,.082,.088,.005,.88],
    [-.229,.071,.077,.004,.58],[-.212,.093,.096,.004,1.06],
    [-.17,.103,.104,.013,.99],[-.113,.098,.101,.009,.94],[-.054,.096,.103,.006,.92],
    [-.006,.092,.098,.009,.84],[.043,.072,.084,.007,.79],[.071,.036,.046,.004,.47]
  ]
  const shoulder=(a,v,h=0)=>{
    const [y,rx,rz,z,w]=spline(high,v)
    const f=fold(a*6+.72*cos(a*3+2*v)-.87*s*v+.67*sin(4.07*v+1.4*s))
    const flex=bump((v-.31)/.206)
    const band=fold(v*31+1.78*cos(a+.42*s)+.56*sin(3*a+2.3*v))
    const shaft=.74*f*(1-.39*flex)+.89*flex*band+.243*cos(10*a-v*3)
    const r=.0126*shaft+h
    return [(rx+r)*sin(a),y+.006*shaft+.011*s*sin(a)*flex,z+(rz+r)*cos(a),max(.142,w*(.81+.386*shaft))]
  }
  const lower=(a,v,h=0)=>{
    const [y,rx,rz,z,w]=spline(low,v)
    const grip=range(v,.26,.51)*range(v,.93,.781)
    const f=fold(5*a+1.29*s*v-.78*cos(a*2+2.8*v)+.414*sin(v*7.293))
    const fan=fold(30*v+2.42*cos(a-.72*s)+.67*sin(3*a+4.149*v)+.51*s)
    const crease=fold(50*v-3.14*cos(a-.182*s)+.81*sin(2*a+6*v))
    const roll=.653*f+.247*sin(11*a-1.8*v)+grip*(.821*fan+.366*crease)
    const r=(.0043+.0064*grip)*roll+h
    return [(rx+r)*sin(a),y+.0077*roll*grip+.011*range(v,.49,0)*sin(a+.62*s),
      z+(rz+r)*cos(a),max(.123,w*(.89+.339*roll))]
  }
  upper.as(grain.pleat).surface(leaf,34,23,(u,v)=>shoulder(u*TAU,v))
  cuff.as(grain.pleat).surface(leaf,36,29,(u,v)=>lower(u*TAU,v))
  binding(cuff,lower,.178,.116,34,0x365536)
  loopAt(cuff,0x8a7847,a=>lower(a,.277,.003),.0024,38)
  seam(upper,shoulder,v=>s*(1.055+.35*v+.09*sin(v*6)),21)
  seam(cuff,lower,v=>s*(1.113+.151*sin(v*5.793)),23)
  return {upper,cuff}
}

export function overSkirt(){
  const b=new Cut()
  const rows=[
    [-.212,.241,.17,.027,.85],[-.191,.242,.175,.03,.95],
    [-.131,.236,.179,.027,.99],[-.061,.22,.172,.019,.92],
    [.006,.213,.163,.013,.79],[.076,.192,.141,.004,.61],[.112,.159,.12,.002,.44]
  ]
  const skirt=(a,v,h=0)=>{
    const [y,rx,rz,z,w]=spline(rows,v)
    const edge=range(v,.78,0)
    const wave=fold(12*a+1.36*sin(3*a+1.13*v)+.518*cos(7*v)-1.14*v)
    const hang=.72*wave+.477*fold(6*a+.57*sin(2*a+.1)+.39*sin(5*v-.21))+.249*cos(17*a-1.57*v)
    const bias=1+.081*hang*(.46+.54*edge)
    const flare=.029*cos(2*a)-.023*cos(a)+.018*sin(a*3+.18)+.011*cos(5*a-.16)+.0061*wave
    const slit=bump(sin(a-.113)*8.6)*range(v,.491,.018)
    const r=h-.026*slit
    return [(rx*bias+r)*sin(a),y+edge*flare+.102*slit,z+(rz*bias+r+.031*edge*range(cos(a),-.471,-.948))*cos(a),
      max(.166,w*(.795+.385*hang-.261*slit))*(.8+.2*range(cos(a),.72,-.1))]
  }
  b.as(grain.pleat).surface(loden,64,21,(u,v)=>skirt(u*TAU,v))
  b.as(grain.wool).surface(yew,64,2,(u,v)=>skirt(u*TAU,.137*v,-.008-.016*v),true,false,true)
  binding(b,skirt,0,.064,64,0x355638)
  for(const s of [-1,1])seam(b,skirt,v=>s*(.821+.137*v+.033*sin(5*v)),18)
  // A small hand-darned panel, an inch above the low edge.
  const patch=(u,v)=>skirt(-.784+.27*u+.053*v,.113+.136*v+.038*u,.0042)
  b.as(grain.pleat).surface(0x52714a,8,5,patch,false)
  for(const u of [0,1])sew(b,(v,j)=>patch(u+.019*j,v),0xb79965,5,.00176)
  for(const v of [0,1])sew(b,(u,j)=>patch(u,v+.031*j),0xa9865b,6,.00185)
  return b
}
