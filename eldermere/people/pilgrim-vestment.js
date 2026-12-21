import {TAU, range, clamp, vec, spline, dice, circle} from './etch.js'
import {Cut, grain, xyz, samples, signed, bump, fold, loopAt, sew, thong} from './traveler-cut.js'

const {sin,cos,PI,max,abs}=Math
const pine=0x335f46, moss=0x496944, deep=0x131f1a
const hide=0x693b25, dark=0x3a2218, gold=0xc39956
const old=0xc29959, rust=0x805624, stone=0x387154

// The thread is laid on the same chart as the underlying panel. The
// corners of the leaves sink back into the cloth instead of floating over
// the engraved folds. Tension and wear are different on the two sides.
function fringe(b,at,n,seeds,w=1){
  const rand=dice(7628)
  const hem=(a,v,d=0)=>at(a,v*.081*w,d)
  b.as(grain.wool).surface(0x3e4d31,n,3,(u,v)=>hem(TAU*u,v,.0028))
  loopAt(b,deep,a=>hem(a,0,.0016),.0044,n)
  loopAt(b,old,a=>hem(a,.815,.0048),.00271,n)
  sew(b,(t,q)=>hem(t*TAU,.405+.076*q,.0051),0xbaa46e,n+7,.00182)
  if(seeds){
    const wave=a=>.125+.025*sin(a*14+.39)
    const stems=circle(n+14,a=>xyz(at(a,wave(a),.0053)))
    b.as(grain.flax).loop(0xc79c51,stems,.00259,3,n+14)
    for(let j=0;j<28;j++){
      const a=(j+.37)*TAU/28
      if(rand()<.108)continue
      const sign=j%2?1:-1
      for(const s of [-1,1]){
        const hue=rand()>.77?0xe6bf74:0xb79758
        b.surface(hue,2,4,(u,v)=>{
          const w=sin(PI*v)
          const q=sign*(.057*v+.023*(2*u-1)*w)
          return at(a+s*q,wave(a)+.088*v,.0051+.0039*sin(u*PI)*w)
        },false)
      }
    }
  }
  b.as(grain.flax)
  for(let j=0;j<n*1.16;j++){
    const a=rand()*TAU
    if(rand()<.38)continue
    const [x,y,z]=at(a,0,.0018)
    const len=.004+.022*rand()**1.52
    const drift=(rand()-.5)*.011
    b.line(rand()<.27?0xae9256:0x55613b,[[x,y+.002,z,.74],[x+drift*.3,y-len*.47,z-.001,.94],
      [x+drift,y-len,z+.002,.02]],.0037,3,3)
  }
}

function doublet(b) {
  const rows=[
    [-.044,.162,.122,.01,.58],[.015,.186,.132,.009,.75],[.064,.168,.128,.009,.68],
    [.106,.173,.132,.007,.68],[.134,.187,.137,.006,.92],[.191,.178,.128,.003,.91],
    [.272,.192,.135,.001,.81],[.362,.214,.145,.005,.66],[.429,.214,.134,.012,.59],
    [.489,.181,.112,.009,.41],[.516,.082,.08,.006,.34]
  ]
  const cut=(a,v,d=0)=>{
    const [y,rx,rz,z,t]=spline(rows,v)
    const tension=bump((y-.149)/.044)
    const flank=.49+.51*abs(sin(a))
    const f=fold(9*a+.86*cos(4*a+.617)+1.17*sin(4*v+2*a))*.76+
      .3*sin(14*a-2*v)+tension*fold(37*v+2.81*cos(a-.47))*.69
    const r=f*.0098*flank+d
    return [(rx+r)*sin(a),y+.004*f+sin(a-.76)*.007,z+(rz+r)*cos(a),max(.137,t*(.88+.329*f))]
  }
  b.as(grain.pleat).surface(0x32503b,46,21,(u,v)=>cut(u*TAU,v))
  for(const s of [-1,1]){
    const seam=(v,q=0)=>cut(PI+s*(.551-.073*sin(6*v)+.014*q),v,.0021)
    b.as(grain.wool).line(deep,samples(15,t=>xyz(seam(t))),.0021,4,15)
    sew(b,(v,j)=>seam(v,2.79+j),0x817349,15,.00147,.146,.796)
  }
  b.as(grain.wool).surface(deep,5,13,(u,v)=>cut(PI+(u-.5)*.163,.067+v*.742,.0033),false)
  for(let j=0;j<8;j++){
    const v=.189+.072*j
    const path=samples(4,t=>xyz(cut(PI+(t-.5)*.17,v+.004*cos(6*t+j),.006)))
    b.as(grain.flax).line(0x9a7740,path,.00256,4,5)
    const [x,y,z]=path[j%2?4:0]
    b.as(grain.brass).oval(rust,x,y,z,.004,.005,.0043,6,4)
  }
}

// Shoulder cloth cut on the bias. The two fronts rise to a high clasp,
// the diagonal scallops fall past the deltoid. Keep the deep shadow that
// separates this layer from the close-fitting elbow of the doublet.
function stole(b){
  const rows=[
    [.284,.349,.216,.011,.93],[.304,.348,.214,.011,.91],
    [.363,.336,.206,.012,.92],[.422,.322,.193,.016,.97],
    [.461,.295,.182,.013,.96],[.497,.256,.165,.012,.91],
    [.522,.216,.142,.011,.79],[.531,.152,.128,.016,.68],
    [.52,.097,.09,.019,.44]
  ]
  const at=(a,v,h=0)=>{
    const [y,rx,rz,z,gm]=spline(rows,v)
    const side=sin(a),back=cos(a),front=max(0,-back)
    const edge=range(v,.71,0)
    const bias=.78*sin(4*a+1.28*v)+.62*cos(2*a-3*v)
    const main=fold(9*a+bias+1.01*sin(2*v+.067)+.41*sin(3.6*v+6*a))
    const f=.76*main+.443*fold(5*a+.94*v+1.363*sin(2*a+v))+.239*sin(16*a+2.17*v)
    const r=(.0081+.0142*edge)*f+h+.019*side*side*bump((v-.451)/.239)+.019*edge*side**4
    const lift=.111*bump((a-PI)/.637)
    const jag=(.0054*sin(26*a)+.0065*sin(17*a+.361))*range(v,.129,0)
    const fall=lift-.026*side*side-.031*cos(5*a+.4)+.024*sin(3*a+.81)+.01*f
    const point=.035*bump((a-1.863)/.115)+.035*bump((a-4.35)/.088)
    const hem=y+edge*fall-.012*side+jag-edge*point
    return [(rx+r)*signed(side,.891),hem,
      z+(rz+r)*signed(back,.859)*(1+.183*edge*side*side)-.007*front,
      max(.111,gm*(.913+.499*f)*(1+.268*range(back,.136,.943)))]
  }
  b.as(grain.pleat).surface(moss,74,23,(u,v)=>at(u*TAU,v))
  b.as(grain.wool).surface(0x1b251c,74,3,(u,v)=>at(u*TAU,v*.15,-.007-v*.011),true,false,true)
  fringe(b,at,74,true,.657)
  for(const s of [-1,1]){
    const seam=(t,d=0)=>at(PI+s*(1.178+.128*t+.013*d),t,.0027)
    b.as(grain.wool).line(deep,samples(18,t=>xyz(seam(t))),.0023,4,21)
    sew(b,(t,d)=>seam(t,2+d*.711),0x938355,15,.00151,.15,.923)
  }
}

function wrap(b){
  // Two returns on the same strip of wool bunch under the chin. The
  // upper edge stops beneath the mask as the hood turns independently.
  const rows=[
    [.411,.166,.123,.014,.29],[.432,.208,.169,.017,.51],
    [.454,.221,.176,.022,.97],[.47,.212,.171,.021,.86],
    [.485,.19,.152,.021,.37],[.497,.205,.17,.016,.89],
    [.514,.195,.171,.012,1.03],[.521,.181,.142,.013,.58],
    [.531,.16,.135,.017,.43],[.549,.166,.143,.012,.92],
    [.557,.151,.132,.016,.89],[.542,.111,.109,.021,.31],
    [.509,.083,.076,.012,.18]
  ]
  const scarf=(a,v,h=0)=>{
    const [y,rx,rz,z,w]=spline(rows,v)
    const front=range(cos(a),.22,-.848)
    const foldOver=.743*fold(4*a+.636*sin(3*a)+4.17*v)+.323*sin(9*a-2.173*v)
    const roll=.008*sin(3*a-.57)+.008*cos(6*a-.981*v)
    const sag=-.024*cos(2*a-.198+v*.49)-.022*front+.016*sin(a-5*v)+.005*foldOver
    const r=.0124*foldOver+h+.039*range(v,.05,.197)*range(v,.934,.651)
    return [(rx+r)*sin(a),y+sag+roll,z+(rz+r)*cos(a)-.064*front,
      max(.132,w*(.798+.329*foldOver)*(1+.19*cos(a)))]
  }
  b.as(grain.wool).surface(0x50673e,53,28,(u,v)=>scarf(u*TAU,v))
  loopAt(b,0x252f21,a=>scarf(a,.774,.0036),.0035,47)
}

function clasp(b){
  // Gilt sun with alternating straight and flame-shaped rays around an
  // inset green cabochon. The smaller motif recurs on the wallet flap.
  const y=.413,z=-.269
  b.as(grain.brass)
  for(let i=0;i<14;i++){
    const a=i*TAU/14,wide=i%2===0
    const ray=samples(6,v=>{
      const turn=a+(wide?.061*sin(v*TAU):-.043*v)
      const r=.024+(wide?.042:.029)*v
      return [.003+r*sin(turn),y+r*cos(turn),z+.0045*v*v,(1-.996*v)*(.71+.43*sin(v*PI))]
    })
    b.line(wide?gold:rust,ray,.0053,5,7,false,.64,[cos(a),-sin(a),0])
  }
  b.oval(0x806137,.003,y,z,.037,.037,.009,15,7)
  for(const r of [.032,.026])loopAt(b,r<.03?0xc4974e:0xeabe6d,a=>[.003+r*sin(a),y+r*cos(a),z-.007],.0029,21)
  b.as(grain.stone).oval(stone,.003,y,z-.007,.022,.022,.009,13,6)
}

function purse(b){
  const top=.083
  const band=(a,v,h=0)=>{
    const r=.0027*cos(4*a+1.847*v)+h
    return [(.192+r)*sin(a),top+.048*(v-.5)+.013*sin(a-.582)+.0025*sin(4*a),
      .005+(.151+r)*cos(a),.834+.128*cos(6*a+v)]
  }
  b.as(grain.hide).surface(0x5f3724,47,5,(u,v)=>band(u*TAU,v))
  for(const s of [0,1])loopAt(b,dark,a=>band(a,s),.0049,47)
  sew(b,(u,d)=>band(TAU*u,.76+.043*d,.0011),0x966338,55,.00152)
  b.as(grain.brass)
  b.loop(gold,[[.039,.115,-.149],[.042,.089,-.153],[.038,.064,-.149],
    [.004,.061,-.154],[-.031,.065,-.148],[-.034,.092,-.147],
    [-.031,.117,-.148],[.004,.119,-.153]],.0052,6,17)
  b.line(0x9f6936,[[.04,.089,-.154],[.002,.088,-.162],[-.038,.09,-.152]],.0042,5,6)
  // A small worn purse lies against the right hip beneath the baldric.
  const skin=(a,v,out=0)=>{
    const w=.91-.186*cos(PI*v*2)
    const press=.004*sin(6*a+.27*sin(v*4))+.002*sin(4*a+v*1.71)
    const x=(.06*w+out+press)*signed(sin(a),.68)
    const z=(.042*w+out+press)*signed(cos(a),.648)
    return [.182+x*.71-z*.72,-.056+v*.126+.006*sin(2*a)+.007*sin(a),-.152+z*.71+x*.72,
      (.83+.139*cos(3*a-v)+.113*sin(9*a+6*v))*(.661+.349*range(v,0,.24))]
  }
  b.as(grain.hide).surface(hide,21,10,(u,v)=>skin(TAU*u,v))
  for(const v of [0,1])loopAt(b,dark,a=>skin(a,v),.0046,23)
  b.as(grain.hide).oval(dark,.183,-.05,-.138,.047,.016,.041,11,5)
  b.surface(0x865029,21,5,(u,v)=>skin(TAU*u,.611+.462*v,.0054))
  loopAt(b,0xab7846,a=>skin(a,.62,.0063),.0029,24)
  const latch=samples(9,t=>xyz(skin(PI-.778,.228+.764*t,.011)))
  b.line(dark,latch,.011,6,11,false,.43,[.71,0,.71])
  const [x,y,z]=latch[3]
  b.as(grain.brass).oval(gold,x,y,z,.0079,.0076,.006,7,4)
}

function baldric(b){
  const rail=[
    [.172,.06,-.132,.8],[.139,.106,-.147,1],[.085,.153,-.15,1],
    [.025,.213,-.157,1],[-.053,.273,-.153,.97],[-.103,.328,-.128,.97],
    [-.159,.394,-.131,1],[-.164,.455,-.105,.87],[-.171,.508,-.056,1],
    [-.167,.51,.026,1.11],[-.164,.488,.116,1.16],[-.142,.461,.187,1.19],
    [-.116,.411,.225,1.18],[-.081,.343,.237,1.12],[-.046,.278,.242,1.16],[-.033,.244,.25,.89]
  ]
  const at=thong(b,rail,.023,.0066,0x744328,23,dark,0xb78c53,.341)
  // Fix the shoulder strap with a small, worn brass stud.
  const [sx,sy,sz]=at(0,.807,1.09)
  b.as(grain.brass).oval(0xab783b,sx,sy,sz+.0032,.011,.01,.0063,10,5)
  // A low return carries the wallet's weight even when the torso leans.
  thong(b,[[-.166,.131,.059,.884],[-.19,.123,.112,1],[-.195,.142,.171,.91],[-.168,.164,.212,.831],[-.112,.172,.225,.76]],.019,.0056,hide,10,dark)
  const clasp=[[-1.05,.221],[1,.221],[1.196,.256],[1.115,.284],[.81,.295],[-1,.297],[-1.233,.286],[-1.241,.248]]
  b.as(grain.brass).loop(0xc89149,clasp.map(([x,y])=>at(x,y,1.34)),.0041,5,15)
  for(const t of [.109,.143,.181,.253]){
    const [x,y,z]=at(0,t)
    b.as(grain.hide).oval(0x191613,x,y,z,.0036,.0037,.0019,5,4)
  }
}

export function cloak(b){
  doublet(b)
  purse(b)
  const start=b.p.length/3
  stole(b)
  const end=b.p.length/3
  wrap(b)
  clasp(b)
  const leatherStart=b.p.length/3
  baldric(b)
  return [start,end,leatherStart,b.p.length/3]
}

// The deeper, scalloped cape needs the front and back of each shoulder
// to rise independently. Tailor the two existing lifts to the back and
// append two front folds. Keep the same weight array used by the harness.
export function shoulderFit(vest,arms,[start,end]){
  const geometry=vest.geometry
  const position=geometry.attributes.position
  const fields=geometry.morphAttributes.position
  const weights=vest.morphTargetInfluences
  const offset=fields.length
  for(let i=0;i<2;i++){
    const s=i*2-1
    const aft=fields[i],fore=aft.clone()
    fore.array.fill(0)
    fore.name=i?'Right front pleat':'Left front pleat'
    vest.morphTargetDictionary[fore.name]=fields.length
    fields.push(fore)
    weights.push(0)
    for(let j=start;j<end;j++){
      const x=s*position.getX(j),y=position.getY(j),z=position.getZ(j)
      const side=range(x,.054,.237)
      const loose=range(y,.531,.268)
      for(const f of [-1,1]){
        const leading=range(f*z,-.09,.09)
        const w=side*leading
        const dx=s*(.052-.024*range(f*z,.01,.16))*loose
        const dy=(.574-y)*.967*range(y,.541,.464)
        const dz=f*(.136*range(f*z,-.019,.137)+.011)*loose
        const shape=f>0?aft:fore
        shape.setXYZ(j,dx*w,dy*w,dz*w)
      }
    }
  }
  const axis=vec()
  return ()=>{
    for(let i=0;i<2;i++){
      axis.set(0,-1,0).applyQuaternion(arms[i].quaternion)
      const lateral=axis.x*(i*2-1)
      const base=.077+.423*range(lateral,.176,.952)+.213*range(lateral,.092,.316)
      const behind=.419*range(axis.z,.222,.977)+.473*range(axis.y,-.397,.11)*range(axis.z,.175,.759)
      const ahead=.463*range(-axis.z,.112,.979)+.694*range(axis.y,-.45,.11)*range(-axis.z,.187,.704)
      weights[i]=clamp(base+behind,0,1.131)
      weights[offset+i]=clamp(base+ahead,0,1.219)
    }
  }
}

export function sleeveParts(s){
  const upper=new Cut(),cuff=new Cut()
  const arms=[
    [-.337,.035,.049,.007,.37],[-.311,.062,.07,.009,.64],
    [-.281,.069,.079,.008,.78],[-.214,.081,.084,.009,.92],
    [-.149,.081,.091,.008,.94],[-.063,.079,.084,.001,.68],
    [.01,.067,.074,0,.53],[.053,.031,.041,.004,.31]
  ]
  const lower=[
    [-.266,.044,.048,.001,.35],[-.235,.054,.06,.005,.58],
    [-.191,.063,.065,.005,.73],[-.137,.068,.075,.006,.84],
    [-.081,.075,.083,.007,.93],[-.013,.074,.079,.008,.83],
    [.032,.062,.072,.007,.61],[.06,.034,.044,.006,.53]
  ]
  for(const part of [upper,cuff]){
    const arm=part===upper
    const at=(a,v,d=0)=>{
      const [y,rx,rz,z,w]=spline(arm?arms:lower,v)
      const tuck=bump((v-(arm?.294:.594))/.261)
      const down=.622*fold(a*6+.94*cos(a*2+v*2)-.93*s*v)+.23*cos(11*a-2.3*v)
      const roll=.808*fold(29*v+1.913*cos(a-.57*s)+.984*sin(2*a)+.38*s)+
        .31*sin(44*v-2.187*sin(a+s*.08))
      const f=down+tuck*roll
      const r=f*.00821+d-(arm?.0048*range(v,.154,.369):.011*range(v,.506,.241))
      return [(rx+r)*sin(a),y+.0068*tuck*f,z+(rz+r)*cos(a),max(.091,w*(.84+.351*f))]
    }
    part.as(grain.pleat).surface(0x34573e,27,21,(u,v)=>at(u*TAU,v))
    const joint=(t,d=0)=>at(s*(1.46+.11*sin(4.61*t)+d),t,.0021)
    part.as(grain.wool).line(deep,samples(17,v=>xyz(joint(v))),.00274,4,17)
    sew(part,(v,q)=>joint(v,q*.079),0x927d4d,arm?13:9,.0019,arm?.096:.341,arm?.721:.939)
  }
  const gauntlet=(a,v,h=0)=>{
    const r=.061+.014*v+.004*cos(PI*v*2)+.003*sin(4*a-1.61*v)+h
    const y=-.273+.109*v+.007*sin(a+.67*s)-.019*s*sin(a)*v
    return [r*sin(a),y,.001+1.067*r*cos(a),.823+.163*cos(a*5-2*v)]
  }
  cuff.as(grain.hide).surface(hide,23,8,(u,v)=>gauntlet(u*TAU,v))
  // Fold the glove leather under the lip all the way to the wrist.
  // It must stay closed when the sleeve rides upward on a bent arm.
  for(const v of [0,1]){
    cuff.as(grain.hide).surface(0x351f16,23,4,(u,t)=>{
      const [x,y,z]=gauntlet(u*TAU,v)
      const k=1-(v?.465:.639)*t
      return [x*k,y+(v?-.022:.015)*t,z*k,.76-.52*t]
    },true,false,!!v)
    loopAt(cuff,dark,a=>gauntlet(a,v),.0056,24)
  }
  sew(cuff,(v,q)=>gauntlet(v*TAU,.881+q*.021,.0019),0xb28658,22,.00136)
  const seam=samples(6,t=>xyz(gauntlet(s*1.416,t,.0034)))
  cuff.line(dark,seam,.0072,5,7,false,.43,[0,0,1])
  for(const t of [.236,.748]){
    const [x,y,z]=gauntlet(s*1.416,t,.0068)
    cuff.as(grain.brass).oval(rust,x,y,z,.0061,.0056,.0051,6,4)
  }
  return {upper,cuff}
}

// Two long, independent panels flare over the irons, each with a short
// undercoat. A high front vent clears the knee at the top of a stride.
export function overSkirt(){
  const b=new Cut()
  b.as(grain.pleat).surface(0x24392d,34,10,(u,v)=>{
    const a=u*TAU,r=1+.057*fold(9*a+1.7*v)
    return [(.214-.036*v)*sin(a)*r,-.137+.222*v+.036*cos(2*a)*(1-v),
      .017+(.167-.036*v)*cos(a)*r,.526+.137*sin(9*a+.83*v)]
  })
  const rows=[
    [-.331,.253,.197,.035,.73],[-.289,.246,.194,.032,.94],
    [-.208,.237,.188,.028,.98],[-.12,.22,.175,.018,.87],[-.036,.206,.161,.011,.78],
    [.038,.191,.146,.008,.61],[.096,.167,.129,.005,.45]
  ]
  for(const s of [-1,1]){
    const panel=(u,v,d=0)=>{
      const [y,rx,rz,z,w]=spline(rows,v)
      const edge=range(v,.798,.014),front=range(u,.53,.987)
      const split=.231*range(u,.267,.008)+.397*range(u,.631,1)
      const a=s*(u*PI+edge*split*(1-2*u))+.011-.081*edge
      const wave=fold(11*a+1.47*sin(3*a-.89*v)+.832*cos(5.12*v)+s*.301)
      const f=.764*wave+.438*fold(5*a+.69*sin(4*v+a)-v)+.217*sin(19*a+v)
      const r=.0147*f*(.46+.54*edge)+d
      const rear=range(u,.4,0)
      const height=.137*front+.048*rear+.029*sin(4*a+.21)+.0091*f+.021*sin(8*a)-.025*s
      return [(rx+r)*sin(a),y+edge*height,z+(rz+r)*cos(a)+edge*(.016*rear-.049*front),
        max(.089,w*(.877+.489*f)*(1+.199*rear))]
    }
    b.as(grain.pleat).surface(pine,36,18,(u,v)=>panel(u,v),false,false,s<0)
    b.as(grain.wool).surface(0x121e19,36,2,(u,v)=>panel(u,.111*v,-.0086),false,false,s>0)
    const edge=samples(39,t=>xyz(panel(t,0,.0019)))
    b.as(grain.wool).line(deep,edge,.0049,4,39)
    b.as(grain.flax).line(0xac8e55,samples(36,t=>xyz(panel(t,.058,.0031))),.00292,4,36)
    sew(b,(t,q)=>panel(t,.027+.006*q,.0037),0x9c8050,35,.00152)
    for(const j of [0,.396,1]){
      const line=samples(16,t=>xyz(panel(j,t,.002)))
      b.as(grain.wool).line(j===.396?0x1b2921:deep,line,.0031,4,16)
      sew(b,(v,q)=>panel(j+(j>.51?-.011:.011)+q*.0039,v,.0034),0xb79759,18,.00201,.08,.884)
    }
  }
  return b
}
