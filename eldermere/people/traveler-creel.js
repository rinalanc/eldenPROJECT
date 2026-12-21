import {TAU, spline, mix, range, circle} from './etch.js'
import {Cut, grain, samples, bump, fold, loopAt, signed, xyz, thong, sew, shade} from './traveler-cut.js'

const {cos,sin,PI,abs,max}=Math
const reed=0xa16231,rush=0xbe8140,willow=0xc38e4e,dark=0x492818,hide=0x7c4427
const raw=0xc08141,brass=0xdf9d46,bronze=0x99612f, flax=0xc5a466

// Eighteen split willow stakes trapped between alternating courses of
// peeled cane. Each crossing bulges out on one side and tucks in on the
// other. The creel rests on a reinforced shoe of dark calfskin.
function osiers(b) {
  const count=13,stakes=18
  const body=(a,v,d=0)=>{
    const wave=.005*sin(4*a+3.13*v)+.004*sin(7*a+1.941*v)+.002*sin(13*a-.7*v)
    const foot=range(v,.217,0),rim=range(v,.68,.961)
    const arc=.012*sin(a-.92)+.007*cos(3*a+1.4*v)
    const pull=.011*bump((abs(sin(a))-.52)/.132)*(1-.47*foot)
    const rx=.176+.01*v+.009*sin(v*PI)-.027*foot-.013*rim
    const rz=.105+.016*v+.009*sin(v*PI)-.015*foot-.006*rim-pull
    const x=(rx+wave+d)*signed(sin(a),.786)
    const y=-.21+.348*v+arc-.006*wave
    const z=(rz+.733*wave+d)*signed(cos(a),.816)+.009*v
    return [x-.012*v,y,z,.68+.233*sin(3*a+v)+.117*cos(7*a)]
  }
  b.as(grain.ash).surface(0x562e18,30,10,(u,v)=>body(u*TAU,v,-.006))
  const tint=[0x9b592a,0xa9632e,0xab6b37,0x8f502d,0xb4723b]
  for(let j=0;j<count;j++){
    const width=.01245+.00112*cos(j*24.9)
    b.surface(tint[j%5],5,45,(u,v)=>{
      const a=v*TAU,f=u*TAU
      const arch=cos(a*stakes*.5+j*PI+.22*sin(3*a+1.8*j))
      const d=.002+.0068*arch+.00464*sin(f)
      const [x,y,z]=body(a,(j+.51)/count,d)
      return [x,y+width*cos(f)+.0018*sin(a*3+j*.72),z,
        (.777+.219*arch+.16*cos(f)+.09*sin(a*4+j))*(.65+.35*range(j,-.3,4))]
    },true,true)
  }
  for(let i=0;i<stakes;i++){
    const a=TAU*i/stakes
    const darkened=cos(a)<-.56
    const cane=(v,u)=>{
      const a0=a+.026*sin(5.6*v+a)+.003*cos(17*v+i)
      const ridge=-cos((v*count-.5+i)*PI)
      const f=TAU*u,d=.0024+.0077*ridge+.0048*sin(f)
      const [x,y,z]=body(a0+.056*cos(f),v,d)
      return [x,y,z,.736+.245*ridge+.186*sin(f)+.065*cos(13*a)]
    }
    b.as(grain.ash).surface(i%3===0?willow:rush,5,darkened?13:27,(u,v)=>cane(v,u))
  }
  const shoe=(a,v,d=0)=>{
    const [x,y,z]=body(a,.104*v,d+.012)
    const w=1-.092*range(v,.31,0)
    return [x*w,y-.007,z*w,.63+.33*v]
  }
  b.as(grain.hide).surface(0x683a21,32,5,(u,v)=>shoe(TAU*u,v))
  loopAt(b,reed,a=>shoe(a,.96),.0046,34)
  sew(b,(u,k)=>shoe(TAU*u,.76+.062*k,.0019),0xb18652,43,.00156)
  b.oval(dark,0,-.203,.001,.157,.026,.098,16,5)
  loopAt(b,dark,a=>body(a,.965,-.003),.0072,36)
}

function cover(b) {
  // The rolled top is higher on the left. The leather dips under the two
  // carrying straps, then wrinkles where its broad flap overlaps the cane.
  const profile=[
    [.061,.171,.125,.017,.58],[.075,.184,.132,.016,.986],
    [.099,.193,.133,.014,.93],[.131,.194,.13,.014,.99],
    [.164,.186,.121,.011,.88],[.192,.177,.106,.008,.896],
    [.215,.163,.086,.009,.97],[.23,.136,.056,.007,1],
    [.239,.093,.033,.003,1],[.242,.001,.002,.003,.81]
  ]
  const at=(a,v,h=0)=>{
    const [y,rx,rz,z,value]=spline(profile,v)
    const w=range(v,1,.762)
    const side=signed(sin(a),.731)
    const x=rx*side
    const tie=bump((abs(x)-.108)/.024)
    const pinch=bump((abs(x)-.136)/.036)
    const bend=.83*fold(a*5+.76*cos(2*a+v)+2.71*v)+.37*sin(a*12-2.81*v)
    const crimp=sin(23*v+1.23*sin(4*a)+.57*cos(8*a+v))*(.52+.68*pinch)
    const edge=.012*sin(a+1.89)+.015*cos(3*a+.9)+.007*sin(5*a-.711)-.008*tie
    const d=h+w*(.0075*bend+.005*crimp-.0061*tie)
    return [(rx+d)*side-.009+.005*v,
      y-.044*x+w*(.005*bend-.007*tie+edge*range(v,.622,0)+.0045*crimp),
      (rz+d)*signed(cos(a),.789)+z,
      max(.18,value*(.83+w*(.194*bend+.173*crimp-.211*tie)))]
  }
  b.as(grain.hide).surface(0xa46635,48,19,(u,v)=>at(TAU*u,v))
  loopAt(b,0x562816,a=>at(a,.031,.00176),.0067,48)
  loopAt(b,0xd59855,a=>at(a,.081,.002),.00245,48)
  sew(b,(u,d)=>at(TAU*u,.134+d*.008,.0034),0xd4af77,64,.00178)
  b.as(grain.hide)
  for(const s of [-1,1]){
    const x=s*.111
    const belt=[
      [x,.112,-.107,1],[x,.169,-.086,1],[x,.204,-.057,.99],
      [x,.24,.013,.966],[x,.222,.066,.972],[x,.179,.114,.96],
      [x,.137,.143,.95],[x,.103,.149,.97],[x,.075,.15,.89],
      [x,.059,.15,.78],[x,.044,.139,.2]
    ]
    const band=thong(b,belt,.021,.0057,hide,17,0x4c2e1d,0xc39961)
    const [bx,by,bz]=band(.02,.623)
    b.as(grain.brass).oval(brass,bx,by,bz,.0083,.0093,.0057,7,4)
    // A short doubled strip goes under the pack to the frame.
    const sling=[
      [x,.064,.118,.86],[x,.011,.126,.9],[x,-.058,.125,.95],
      [x,-.114,.114,1],[x,-.164,.101,.91],[x*.91,-.203,.075,.87],
      [x*.87,-.221,.021,.84],[x*.79,-.207,-.045,.91],[x*.768,-.176,-.071,.932]
    ]
    thong(b,sling,.0152,.00594,dark,14,0x945127)
  }
  // A little stitched leather loop for the crown key, clear of the
  // moving right strap and exactly on the existing acquisition mark.
  b.as(grain.hide).line(0x674027,[[.107,.002,.118],[.128,-.013,.139],[.153,-.028,.139],
    [.16,-.053,.124],[.15,-.074,.096]],.0091,6,9,false,.55)
  b.as(grain.brass).loop(0xca8934,circle(9,a=>[.142+.015*sin(a),-.044+.015*cos(a),.14]),.0034,4,12)
}

// The grip is deliberately offset from the geometric middle. The ferrule
// stays at the point tracked by the terrain solver and the bell stays on
// the same branch as it slides through the two ties.
export function crook(b) {
  // Cut to the traveller's reach. A long field pole here appears to be
  // a third foot as it swings within a finger of the ground at toe-off.
  const shaft=[
    [.433,-.803,.182,.0118],[.397,-.715,.185,.0136],[.353,-.623,.174,.0126],
    [.302,-.532,.169,.0138],[.261,-.449,.175,.0148],[.213,-.356,.183,.0144],
    [.156,-.244,.189,.0159],[.104,-.142,.19,.0168],[.035,.002,.188,.0173],
    [-.034,.141,.188,.0175],[-.109,.297,.183,.0161],[-.186,.46,.176,.0178],
    [-.236,.569,.174,.0181],[-.274,.633,.185,.0187],[-.303,.713,.19,.0208],
    [-.356,.784,.184,.0165],[-.398,.862,.168,.0156],[-.439,.938,.167,.0133],
    [-.453,.965,.176,.0101],[-.462,.979,.18,.0067],[-.466,.988,.182,.0017]
  ]
  const cut=(a,t,d=0)=>{
    const [x,y,z,w]=spline(shaft,t)
    const twist=sin(5*a+10*t+.9*sin(22*t))+.68*sin(3*a-5*t+.71)
    const r=w*(1+.097*twist)+d
    return [x+.896*r*cos(a),y+.436*r*cos(a),z-r*sin(a),
      .866+.202*twist+.154*sin(2*a+8*t)+.098*cos(107*t)]
  }
  b.as(grain.ash).surface(0xa57844,12,55,(u,v)=>cut(TAU*u,v))
  for(const s of [-1,1]){
    const thread=samples(24,t=>xyz(cut(-1.604+s*.791+.43*sin(t*14+.541*s)+.171*sin(t*31),.018+t*.956,.0007)))
    b.line(s<0?0x72401e:0xe4ac62,thread,.00183,3,27)
  }
  // The split in the fork is hollow. The old branch has grown around a
  // dark knot with two narrow lips that meet again above the bell.
  b.as(grain.ash)
  const fork=[
    [-.249,.602,.183,.19],[-.253,.653,.192,.79],[-.253,.706,.194,.95],
    [-.289,.751,.19,.99],[-.347,.785,.181,.84],[-.389,.852,.177,.21]
  ]
  b.line(0xb27635,fork,.0119,7,15)
  b.line(0xe2af63,fork.map(([x,y,z,r])=>[x+.003,y,z+.0082,r]),.0039,4,11)
  b.line(0x87512a,[[-.264,.61,.184,.36],[-.305,.658,.192,.88],[-.347,.68,.189,.95],
    [-.36,.733,.19,1],[-.37,.82,.172,.56],[-.422,.908,.167,.04]],.0121,6,15)
  b.line(0xcd9143,[[-.29,.675,.19,.43],[-.322,.72,.21,.86],[-.354,.769,.199,.78],
    [-.382,.817,.19,.43],[-.419,.914,.169,.02]],.0098,6,11)
  const spine=(v,h=0)=>[-.255-.068*v,.615+.062*v,.196+h]
  b.as(grain.hide).line(dark,[spine(0),spine(.52,.012),spine(1,.013),[-.348,.674,.221],[-.36,.66,.222]],.0069,5,10)
  b.as(grain.brass).loop(brass,circle(10,a=>[-.356+.0087*sin(a),.667+.0087*cos(a),.221]),.0032,4,12)
  // A hand-wound hide grip and a metal ferrule with three turned rings.
  b.as(grain.hide).surface(0x643619,11,15,(u,v)=>{
    const p=cut(TAU*u,.24+.066*v,.0036+.0019*cos(51*v+TAU*u))
    p[3]*=.769+.167*cos(51*v+TAU*u)
    return p
  })
  for(const t of [.243,.256,.303,.017,.024]){
    b.as(grain.brass)
    loopAt(b,t===.256?bronze:brass,a=>cut(a,t,.004),.0026,13)
  }
  b.as(grain.brass).surface(0xba8546,11,6,(u,v)=>cut(u*TAU,.0005+.026*v,.0026))
  b.oval(0x775131,.433,-.803,.182,.014,.014,.014,9,5)
}

export function lashings(b) {
  for(const s of [-1,1]){
    const y=s*.091,x=.035-.488*y
    // Two hitch points on the slider. One passes through the flap, the
    // other holds on to the lower right corner of the creel.
    const mid=(u,v,d=0)=>{
      const f=2*u-1
      const a=.5*PI*f
      const across=.051*sin(a)+.015*f
      const h=mix(-.016,.016,v)
      return [x+.896*across-.436*h,y+.436*across+.896*h,
        (s>0?.127:.105)+(s>0?.09:.112)*cos(a)**1.293+d,
        .843+.26*cos(a)+.079*sin(5*v+1.29*u)]
    }
    b.as(grain.hide).surface(0x7d4320,13,5,(u,v)=>mid(u,v),false)
    for(const j of [-1,1]){
      const tie=j>0?1:0
      b.as(grain.flax).line(0xbe904d,samples(13,t=>xyz(mid(t,tie))),.0037,4,13)
      const [ax,ay,az]=mid(.5+.336*j,.5)
      b.as(grain.brass).oval(brass,ax,ay,az,.0059,.0058,.0039,7,4)
    }
  }
  b.as(grain.flax)
  const ties=[[-.092,-.046,.104],[-.081,-.028,.133],[-.051,-.014,.145],
    [.013,.024,.181],[.04,.028,.212],[.078,.054,.19],[.099,.069,.152],[.11,.084,.129]]
  b.line(flax,ties,.0056,5,17)
  b.line(0x85542d,ties.map(([x,y,z])=>[x+.004,y-.008,z-.001]),.0048,4,17)
}

export function basket(b){
  osiers(b)
  cover(b)
  lashings(b)
  const start=b.p.length/3
  shade(b,0,(x,y,z)=>{
    const tucked=range(z,.082,-.018)
    const under=range(y,.104,-.136)
    const shadow=bump((x+.486*y-.034)/.048)
    return (1-.422*tucked)*(1-.33*under)*(1-.258*shadow)
  })
  crook(b)
  return [start,b.p.length/3]
}

export function straps(load,mat){
  const b=new Cut()
  for(const s of [-1,1]){
    const len=s<0?.417:.314
    const rail=samples(10,v=>[
      s*(.111+.027*sin(v*2.91)+.021*v+.024*v*(s>0?1:-.23)),
      .106-len*v,.158+.008*sin(v*4.79)-.027*v+.022*v*v,
      (1-.19*v)*(1-.71*range(v,.915,1))
    ])
    const ribbon=thong(b,rail,.0181,.0049,s<0?0x7c4224:0x93562d,16,0x512a15,0xc79e5c)
    const front=(u,v,d=1)=>ribbon(u,v,d)
    b.as(grain.brass)
    const clasp=[[-1.24,.054],[-1.12,.005],[-.75,-.003],[.85,-.003],[1.193,.018],
      [1.278,.087],[.93,.119],[-.94,.119],[-1.282,.089]]
    b.loop(0xcb9243,clasp.map(([x,y])=>front(x,y,1.35)),.0041,5,17)
    b.line(brass,[front(.07,0,1.42),front(.08,.061,1.97),front(0,.122,1.62)],.0035,5,6)
    for(const v of [.209,.287,.366,.449]){
      const [x,y,z]=front(0,v)
      b.as(grain.hide).oval(0x251515,x,y,z,.0039,.0049,.0018,6,4)
    }
    const [x,y,z]=front(0,.935)
    b.as(grain.brass).oval(0xaa7238,x,y,z,.006,.007,.0037,7,4)
    b.line(bronze,[front(-1,.91),front(0,.911),front(1,.91)],.0033,4,4)
  }
  return b.mount(load,mat,'Loose harness ends')
}

export function handbell(load,mat){
  const b=new Cut()
  b.as(grain.brass)
  b.loop(0xcf9147,circle(9,a=>[.0093*sin(a),.0094*cos(a)-.008,.004*sin(a)]),.0033,5,13)
  const profile=[
    [-.071,.027,.027,0,0,.24],[-.079,.036,.036,0,0,.51],[-.078,.041,.041,0,0,.91],
    [-.073,.041,.041,0,0,1.09],[-.069,.036,.036,0,0,.83],[-.065,.034,.034,0,0,.91],
    [-.056,.03,.03,0,0,1],[-.039,.026,.026,0,0,.89],[-.031,.023,.023,0,0,.87],
    [-.025,.019,.019,0,0,.91],[-.021,.013,.013,0,0,1],[-.016,.006,.006,0,0,.77]
  ]
  b.loft(brass,profile,18,17,(p,a,v)=>{
    p[3]*=.879+.126*sin(7*a+.38*v)+.106*cos(2*a-1.26*v)
    return p
  })
  for(const [y,r] of [[-.068,.0359],[-.06,.0327],[-.034,.0247],[-.028,.0219]])
    loopAt(b,y<-.064?bronze:0xf1bf6d,a=>[r*sin(a),y,r*cos(a)],.0017,17)
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    const lozenge=[[0,-.036],[-.198,-.045],[0,-.056],[.198,-.045]]
    b.loop(0x995f29,lozenge.map(([d,y])=>[(.0263-.2*(y+.039))*sin(a+d),y,(.0263-.2*(y+.039))*cos(a+d)]),.00194,3,8)
  }
  b.as(grain.hide).oval(0x28180f,0,-.069,0,.03,.004,.03,11,4)
  b.as(grain.brass).oval(0xb57931,0,-.079,0,.011,.013,.011,8,5)
  const bell=b.mount(load,mat,'Bell of the western shore',false)
  bell.position.set(-.36,.665,.222)
  return bell
}
