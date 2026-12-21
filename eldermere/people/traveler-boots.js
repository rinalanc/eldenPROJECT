import {TAU, range, spline, mix} from './etch.js'
import {Cut, grain, samples, xyz, signed, loopAt, bump, fold, sew} from './traveler-cut.js'

const {PI,cos,sin,max,abs}=Math
const burnish=0xa36135,heel=0x44261a,oak=0x734125,hide=0x865032,edge=0x522f1e
const stud=0xbb8241,sole=0x39241c,brass=0xd89e4e,thread=0xba935c

// A separate leg on either side of the saddle keeps the seams on the
// outside. Put the fullest part of each breech above the actual knee.
function wool(s,leg,calf) {
  const trousers=[
    [-.497,.033,.042,-.007,.46],[-.474,.071,.076,-.009,.69],
    [-.432,.083,.091,-.004,.85],[-.389,.082,.094,-.003,.91],
    [-.334,.088,.101,.007,.94],[-.274,.101,.122,.006,.98],
    [-.169,.108,.128,.005,.79],[-.074,.111,.131,.002,.66],
    [.017,.106,.126,.001,.54],[.072,.064,.088,.002,.42]
  ]
  const pants=(a,v,out=0)=>{
    const [y,rx,rz,z,gm]=spline(trousers,v)
    const crook=bump((y+.359)/.094)
    const drape=fold(6*a+.84*cos(2*a+.6)-.937*s*v-.87*sin(4.23*v))
    const crimp=fold(30*v+1.387*cos(a+.34*s)+.79*sin(3*a-.6)+.19*s)
    const roll=.691*drape+.241*sin(11*a+v*2)+.838*crook*crimp
    const r=.0113*roll+out
    return [(rx+r)*sin(a),y+.0068*roll*crook,z+(rz+r)*cos(a),max(.118,gm*(.80+.331*roll))]
  }
  leg.as(grain.pleat).surface(0x4a7146,29,23,(u,v)=>pants(TAU*u,v))
  const seam=samples(13,t=>xyz(pants(s*(1.39+.158*sin(t*3)),.129+.712*t,.001)))
  leg.as(grain.wool).line(0x273c29,seam,.0028,4,15)
  const gathers=[
    [-.187,.067,.077,.006,.58],[-.158,.085,.094,.011,.77],
    [-.139,.097,.114,.013,1],[-.115,.094,.107,.012,.93],
    [-.082,.087,.095,.009,.89],[-.037,.079,.089,0,.85],
    [.005,.078,.085,-.004,.74],[.042,.051,.057,-.003,.63]
  ]
  calf.as(grain.pleat).surface(0x466d44,29,21,(u,v)=>{
    const [y,rx,rz,z,w]=spline(gathers,v),a=TAU*u
    const fullness=range(v,.053,.272)*range(v,.922,.598)
    const f=fold(v*22+1.97*cos(a+.274*s)+.51*sin(a*3+v)+.41*s)
    const under=fold(7*a+.46*sin(2*a-.67)+v*2.38)
    const vfold=.61*under+.86*f*fullness+.272*sin(a*10-4*v)
    const r=(.0042+.0086*fullness)*vfold
    return [(rx+r)*sin(a),y+.0071*fullness*vfold,z+(rz+r)*cos(a),max(.123,w*(.813+.357*vfold))]
  })
}

function gaiter(s,b) {
  const bands=[
    [-.457,.051,.059,-.003,.53],[-.428,.058,.072,-.002,.77],
    [-.397,.063,.077,.003,.81],[-.364,.066,.078,.006,.94],
    [-.328,.067,.081,.009,1],[-.278,.075,.089,.013,.96],
    [-.231,.081,.099,.012,.91],[-.197,.084,.098,.01,.92],
    [-.174,.088,.098,.01,.85],[-.158,.087,.1,.009,.71],[-.166,.063,.081,.007,.45]
  ]
  const shaft=(a,v,out=0)=>{
    const [y,rx,rz,z,w]=spline(bands,v)
    const fold=bump((v-.312)/.164)
    const heel=.63*sin(31*v+3.37*sin(a-.34*s))+.47*sin(46*v+1.41*cos(2*a+.1*s))
    const body=.31*sin(5*a+.68*v)+fold*heel+.17*cos(3*a-2.84*v)
    const r=.006*body+out
    return [(rx+r)*sin(a),y+.0033*fold*heel+.009*s*sin(a)*range(v,.596,.893),z+(rz+r)*cos(a),
      max(.143,w*(.813+.271*body+.11*sin(2*a+.13)))]
  }
  b.as(grain.hide).surface(hide,24,20,(u,v)=>shaft(TAU*u,v))
  // A narrow stiffener under the stitching runs down the Achilles.
  b.surface(0x643822,5,14,(u,v)=>shaft((u-.54)*.527+.05*sin(PI*v),.054+.823*v,.0029),false)
  for(const d of [-1,1])
    sew(b,(t,q)=>shaft(d*.174+.056*sin(t*PI)+.017*q,t,.0048),thread,14,.00142,.113,.751)
  const cuff=(a,t,out=0)=>shaft(a,.78+.104*t+.023*sin(a-.6),.0064+out)
  b.surface(burnish,26,4,(u,v)=>cuff(u*TAU,v))
  for(const v of [0,1])loopAt(b,v?0xba8249:edge,a=>cuff(a,v),.0047,27)
  // Two lap straps tighten over the calf. A round-ended bronze buckle
  // rests on the outside where the other stirrup cannot catch it.
  for(let i=0;i<2;i++){
    const band=(a,v,h=0)=>shaft(a,.49+i*.144+.069*v+.058*s*sin(a+i*.382),.0054+h)
    b.as(grain.hide).surface(i?edge:oak,25,3,(u,v)=>band(TAU*u,v))
    loopAt(b,i?0x945131:heel,a=>band(a,.96),.0028,27)
    const side=s*1.362
    const clasp=[[-.18,-.08],[-.195,.99],[-.043,1.314],[.128,1.284],[.198,.8],[.173,-.19],[.04,-.36],[-.117,-.296]]
    b.as(grain.brass).loop(brass,clasp.map(([a,t])=>xyz(band(side+a,t,.004))),.0032,5,11)
    b.line(stud,[-.215,.012,.132].map(a=>xyz(band(side+a,.5,.0076))),.0035,4,5)
    const [x,y,z]=band(side-.279*s,.5,.0041)
    b.oval(stud,x,y,z,.0048,.0052,.0046,6,4)
  }
}

// A last, an outsole and a raised stacked heel. The lower perimeter
// supplies real contact samples to the terrain and stirrup solvers.
function cobble(s,b){
  const outline=(a,rx,fore,rear)=>{
    const f=(1-cos(a))*.5
    const arch=bump((f-.283)/.178)
    const w=.913+.169*f-.151*arch
    const z=mix(-fore,rear,.5+.5*signed(cos(a),.89))
    const x=rx*signed(sin(a),.746)*w+s*(.003-.011*f*f)+s*.003*arch
    return [x,z]
  }
  const bottom=a=>{
    const [x,z]=outline(a,.073,.211,.082)
    const toe=range(z,-.14,-.212),arch=bump((z+.01)/.057)
    return [x,-.1038+.016*toe+.0098*arch+.006*range(z,-.048,.033),z]
  }
  b.as(grain.hide).surface(sole,24,3,(u,v,i,j)=>{
    const [x,y,z]=bottom(TAU*u)
    const width=[.013,.955,1,.986][j]
    return [width*x,[y+.005,y,y+.005,-.068+.007*range(z,-.143,-.207)][j],-.064+(z+.064)*width,.61+.33*v]
  })
  b.surface(heel,16,3,(u,v,i,j)=>{
    const a=u*TAU,width=[.012,.932,1,.986][j]
    return [width*.057*signed(sin(a),.75),[-.114,-.115,-.1093,-.086][j],
      .033+.05*width*signed(cos(a),.669),.72+.24*v]
  })
  // Flat brass pegs, peened flush with the sole. Their perimeter gives
  // the same footprint even when the sole rolls out of the saddle iron.
  for(const side of [-1,1]){
    for(const [z,x] of [[.054,.033],[.008,.033],[-.088,.045],[-.126,.047],[-.159,.041],[-.182,.024]]) {
      const y=z>0?-.115:-.1038+.016*range(z,-.14,-.212)+.0098*bump((z+.01)/.057)
      b.as(grain.brass).surface(0x9d7346,5,1,(u,v)=>[side*x+.0056*sin(TAU*u)*v,y+.001*v,.006*cos(TAU*u)*v+z,.82-.24*v],true,false,true)
    }
  }
  const last=[
    [-.073,.07,.208,.078,.69],[-.063,.072,.207,.079,.91],[-.048,.072,.204,.078,1],
    [-.032,.068,.198,.078,.97],[-.017,.065,.163,.076,.94],
    [-.009,.064,.127,.074,.91],[.007,.062,.104,.074,.86],
    [.023,.061,.083,.071,.88],[.047,.057,.075,.068,.77],[.071,.047,.061,.062,.63]
  ]
  const vamp=(a,v,out=0)=>{
    const [y,rx,fore,rear,w]=spline(last,v)
    const toe=.012*range(cos(a),-.61,-.996)*range(v,.437,.07)
    const crease=bump((v-.58)/.213)*sin(33*v+.61*cos(a)+1.928*s*sin(a))
    const [x,z]=outline(a,rx+out,fore+out,rear+out)
    return [x,y+toe+.0029*crease,z+.007*crease,w*(.9+.144*crease+.116*cos(a-.3*s))]
  }
  b.as(grain.hide).surface(hide,26,18,(u,v)=>vamp(TAU*u,v))
  loopAt(b,edge,a=>vamp(a,.143,.0013),.0045,28)
  loopAt(b,burnish,a=>vamp(a,.125,.0032),.0033,28)
  sew(b,(t,d)=>vamp(t*TAU,.183+d*.011,.0026),thread,34,.00127)
  // The diagonal join between the vamp and quarters follows the actual
  // contour, rising in front of the ankle as the leather turns under.
  for(const side of [-1,1]){
    const seam=(q,d)=>vamp(PI+side*(1.218-.616*q+.16*sin(q*PI)+.03*d),.129+q*.72,.0019)
    b.as(grain.hide).line(0x5a2918,samples(13,t=>xyz(seam(t,0))),.0023,4,14)
    sew(b,(t,d)=>seam(t,2.1+.61*d),thread,13,.00138,.05,.852)
  }
}

export function legParts(s){
  const thigh=new Cut(),shin=new Cut(),boot=new Cut()
  wool(s,thigh,shin)
  gaiter(s,shin)
  cobble(s,boot)
  return {thigh,shin,boot}
}
