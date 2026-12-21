import {TAU, spline, range, mix, clamp} from './etch.js'
import {grain, fold, bump, samples, xyz, sew, loopAt, signed} from './traveler-cut.js'

const {PI,abs,cos,sin,sqrt,max}=Math
const bronze=0x966638,brass=0xc99d56,gilt=0xedc57c,oxide=0x496354
const felt=0x346247,black=0x0b100e, thread=0xb2945d

// The face is a hollow repoussé shell, not a painted human head. The two
// halves stop at different heights to leave real openings under the brows.
function offering(b) {
  const profile=[
    [-.124,.006,.121,.099],[-.117,.033,.133,.086],[-.098,.052,.134,.072],
    [-.079,.066,.132,.058],[-.042,.077,.129,.043],[-.014,.084,.13,.036],
    [.023,.084,.127,.035],[.058,.083,.125,.039],[.082,.073,.116,.052],
    [.102,.044,.105,.063],[.109,.002,.094,.077]
  ]
  function ring(y){
    let i=0
    while(i<profile.length-2&&profile[i+1][0]<y)i++
    return spline(profile,(i+clamp((y-profile[i][0])/(profile[i+1][0]-profile[i][0])))/(profile.length-1))
  }
  function plate(x,y,d=0){
    const [,rx,front,temple]=ring(y)
    const a=abs(x),q=x/rx,w=sqrt(max(0,1-q*q))
    const brow=bump((a-.041)/.033)*bump((y-.028-.013*sin((a-.008)*46))/.0081)
    const socket=bump((a-.04)/.027)*bump((y-.011+.067*a)/.016)
    const bone=bump((a-.058)/.023)*bump((y+.017-.374*(a-.056))/.013)
    const hollow=bump((a-.055)/.019)*bump((y+.047-.487*(a-.043))/.017)
    const ridge=bump(x/.0107)*range(y,.067,.018)*range(y,-.042,-.028)
    const tip=bump((y+.035)/.0073)*bump(a/.0148)
    const wing=bump((a-.014)/.0066)*bump((y+.036)/.0052)
    const nose=.011*ridge+.017*ridge*range(y,.029,-.028)+.011*tip+.015*wing
    const lip=bump(a/.027)*bump((y+.066)/.021)
    const cut=bump((a-.022+.36*(y+.034))/.0033)*bump((y+.052)/.019)
    const jaw=bump((y+.102)/.016)*bump(x/.026)
    const bruise=sin(96*x+61*y)*sin(213*x-128*y)+.69*sin(x*235+y*181)
    const z=-temple-(front-temple)*w-.013*brow+.014*socket-.013*bone+.012*hollow
      -nose-.007*lip+.0027*cut-.005*jaw+.00073*bruise
    const value=.84+.216*brow-.529*socket+.19*bone-.354*hollow-.31*cut+.152*ridge+.126*bruise
    return [x,y,z-d,max(.058,value)*(.53+.47*w)*(.45+.55*range(y,.091,.014))]
  }
  const eye=(u,s,q)=>{
    const a=.014+.052*u,x=s*a
    const y=.0093-.004*u+.0014*s+.0014*sin(PI*u)
    const h=sin(PI*clamp(u))**.79
    return plate(x,y+q*(q>0?.0097:.0072)*h)
  }
  const edge=(x,q)=>{
    const u=clamp((abs(x)-.014)/.052)
    return eye(u,Math.sign(x)||1,q)[1]
  }
  const metal=(u,v,[x,y])=>{
    const t=.72*sin(x*97-y*54)+.65*sin(311*x+91*y)*sin(73*y-28*x)+.19*cos(193*x)
    return t<-.991?oxide:t<-.74?0x76643e:t<.1?bronze:t>.986?0xb49055:0xa77d44
  }
  b.as(grain.brass)
  for(const s of [-1,1]){
    const n=s>0?19:27
    b.surface(metal,42,n,(u,v)=>{
      const q=u*2-1
      const y0=edge(q*.084,s)
      const y=mix(y0,s>0?.109:-.124,v)
      return plate(q*ring(y)[1],y)
    },false,false,s<0)
  }
  for(const s of [-1,1]){
    for(const q of [-1,1]){
      const rail=samples(13,t=>{
        const [x,y,z]=eye(t,s,q)
        return [x,y,z-.0012,.37+.73*sin(PI*t)]
      })
      b.as(grain.brass).line(q>0?0x76502a:0xc59858,rail,q>0?.0031:.0021,5,16)
    }
    const arch=samples(13,t=>{
      const x=s*(.007+.065*t),y=.029+.011*sin(t*3.36)-.0043*t
      return [...xyz(plate(x,y,.0016)),.11+.96*sin(PI*t)]
    })
    b.line(0xcea668,arch,.00213,4,14)
    const nostril=samples(7,t=>{
      const x=s*(.0068+.0117*t)
      return [...xyz(plate(x,-.042+.0021*sin(t*PI),.00131)),.15+.85*sin(PI*t)]
    })
    b.as(grain.hide).line(0x2d2118,nostril,.0018,4,8)
    // Traces of green corrosion descending from the hollow lower lid.
    for(let i=0;i<3;i++){
      const line=samples(8,t=>{
        const x=s*(.043+.0063*i+.003*sin(4*t+i)-.006*t)
        const y=-.004-.005*i-(.025+.009*sin(i*5.8+s))*t
        return [...xyz(plate(x,y,.00134)),.1+.9*sin(PI*t)]
      })
      b.as(grain.brass).line(i===1?0x4d684d:0x715330,line,.00124,3,9)
    }
    for(let j=0;j<5;j++){
      const y=.054-.032*j,[,radius]=ring(y)
      const [x,,z]=plate(s*radius*.921,y,.0019)
      b.oval(j%2?0x74643e:brass,x,y,z,.0032,.0031,.0031,6,4)
    }
  }
  // The mouth is formed by two shallow ridges in the metal. Leave a
  // thin, asymmetric line of black between them.
  for(const k of [1,-1,0]){
    const path=samples(15,t=>{
      const x=(2*t-1)*.029
      const y=-.07+.004*sin(PI*t)-.0015*bump(x/.0047)+k*.0029*sin(t*PI)
      return [...xyz(plate(x,y,k?.0021:.0031)),.062+.96*sin(PI*t)**.71]
    })
    b.as(k?grain.brass:grain.hide).line(k>0?0x8e592a:k<0?0xd7a959:0x211a11,path,k?.0032:.0015,5,16)
  }
  const mark=samples(11,v=>{
    const [x,y,z]=plate(.00091,.047+.052*v,.0016)
    return [x,y,z,.12+.88*sin(PI*v)]
  })
  b.as(grain.brass).line(gilt,mark,.00164,4,11)
  // A split in the beaten sheet has been closed with three staples.
  // The crack follows the cheekbone instead of crossing the eye opening.
  const crack=(v,k=0)=>{
    const x=-.056+.011*v+.003*sin(13.75*v)+.0014*cos(29*v)+k
    return [...xyz(plate(x,-.014-.063*v,.0018)),.116+.943*sin(v*PI)]
  }
  b.as(grain.hide).line(0x312017,samples(18,v=>crack(v)),.00132,3,18)
  for(const t of [.342,.496,.682]){
    const bridge=samples(5,u=>{
      const [x,y,z]=crack(t+.019*(u-.5),.0097*(u-.5))
      return [x,y,z-.0016*sin(PI*u),.6+.4*sin(PI*u)]
    })
    b.as(grain.brass).line(t>.55?bronze:brass,bridge,.00151,4,5)
  }
  // The lining behind the eye openings must stay dark in all districts.
  b.as(grain.wool).oval(0x080a09,0,.002,-.023,.087,.127,.079,22,14)
}

// Circumference runs over the forehead, around the shoulders and back.
// Depth runs from the turned inner lining to the folded end of the hood.
// Rows are width, crown, chin, peak depth, ear depth, chin depth, shift,
// edge point and value. The final rows roll over the nape to one side.
const gores=[
  [.09,.102,-.166,-.069,-.012,-.059,0,.015,.16],
  [.104,.116,-.186,-.121,-.061,-.103,0,.023,.24],
  [.127,.095,-.19,-.184,-.104,-.166,0,.032,.37],
  [.131,.101,-.194,-.19,-.11,-.173,0,.035,.96],
  [.136,.112,-.193,-.18,-.099,-.16,0,.033,1.12],
  [.143,.157,-.189,-.143,-.067,-.117,-.002,.026,1],
  [.146,.203,-.179,-.076,-.017,-.075,-.003,.018,.96],
  [.144,.232,-.167,.005,.047,-.012,.001,.014,1],
  [.144,.237,-.16,.071,.107,.066,.023,.011,1],
  [.14,.221,-.153,.134,.144,.127,.042,.006,.91],
  [.116,.169,-.136,.179,.185,.169,.064,.003,.93],
  [.092,.105,-.103,.211,.208,.199,.076,.004,.81],
  [.069,.05,-.092,.242,.229,.215,.084,.003,.73],
  [.041,-.006,-.083,.253,.24,.222,.104,.002,.62],
  [.002,-.071,-.076,.246,.243,.239,.121,0,.46]
]
function hood(a,v,h=0){
  const [rx,high,low,zt,zm,zb,shift,peak,value]=spline(gores,v)
  const up=cos(a),side=sin(a),front=range(v,.523,.157)
  const gather=range(v,1,.69)
  const lower=range(up,.26,-.688)
  const height=mix(low,high,.5+.5*up)
  const z=mix(zm,up>0?zt:zb,abs(up)**1.384)
  const flap=.031*lower*front*bump((abs(side)-.66)/.33)
  const flutes=.64*fold(a*7+.78*sin(4*a+.31)-2.19*v+.438*cos(10*v+a))
    +.341*fold(11*a+.824*sin(3*a-.91)+4.37*v)
  const quirk=.377*sin(31*v+2.037*sin(a+.34)+.7*sin(2*a))*range(v,.366,.782)
  const d=(.0062+.0087*lower+.0038*front)*(flutes+quirk)*gather+h
  const arch=peak*bump(sin(a*.5)*7.22)
  return [shift+(rx+d+flap)*signed(side,.79)+.016*side*lower*front,
    height+up*d+arch+.014*side*front+.029*lower*side*gather,
    z-.29*arch+d*(.45-.74*front)+.013*lower*sin(4*a-.73)*gather,
    max(.062,value*(.833+.317*flutes+.312*quirk)*(1+.36*range(v,.468,.819))) ]
}

function coif(b){
  b.as(grain.wool).loft(black,[
    [-.198,.092,.103,.009],[-.144,.103,.111,.005],
    [-.046,.115,.107,.012],[.067,.114,.114,.011],[.126,.085,.089,.007],[.169,.018,.027,.018]
  ],26,16)
  // A close, pleated wimple bridges mask and outer cowl. The face stays
  // surrounded by dark negative space even during a steep turn or bow.
  b.as(grain.pleat).surface(0x11251d,36,9,(u,v)=>{
    const a=u*TAU,x=sin(a),y=cos(a)
    const px=(.086+.046*v)*x,py=.008+(.123+.058*v)*y
    return [px,py,-.078+.032*abs(x)-.025*range(y,-.52,-1)-.014*sin(v*6)*v,
      .35+.22*v+.098*sin(a*11+v)]
  })
  b.as(grain.pleat).surface(felt,58,37,(u,v)=>hood(TAU*u,v))
  const lip=3/(gores.length-1)
  b.as(grain.wool).surface(0x465f3e,58,4,(u,v)=>hood(TAU*u,lip-.017+.048*v,.0029))
  loopAt(b,0x162e22,a=>hood(a,lip-.011,.0026),.0046,61)
  loopAt(b,0x806839,a=>hood(a,lip+.026,.004),.00236,63)
  sew(b,(v,s)=>hood(v*TAU,lip+.013+s*.0035,.00494),thread,76,.00169)
  // Crest seam from peak to draped end, darned back across itself.
  const ridge=(t,a=0)=>hood(a+.029*sin(t*13),t,.0027)
  b.as(grain.wool).line(0x142d21,samples(30,v=>xyz(ridge(lip+.013+v*.74))),.0034,4,32)
  for(const q of [-1,1])
    sew(b,(t,d)=>ridge(t,.038*(q+d)),0xb6985a,22,.00156,.277,.884)
  // A narrow old fillet passes behind the hood and under the folded
  // cloth. The hammered edge is a continuous strip, never a floating rim.
  for(const s of [-1,1]){
    const track=[[1.05,.355],[1.09,.433],[1.187,.537],[1.223,.604],
      [1.163,.682],[1.031,.728],[.796,.764],[.41,.786],[0,.796]]
    const at=(t,k,d=.0051)=>{
      const [a,v]=spline(track,t)
      const back=range(t,.42,.99)
      const [x,y,z]=hood(s*(a-k*.055*(1-.69*back)),v-k*.013*back,d)
      return [x,y+.0041*k,z+.0053*back,.886+.167*sin(24*t)+.101*sin(39*t+.53*k)]
    }
    b.as(grain.brass).surface((u,v)=>v<.051||v>.965?bronze:0x96713e,5,23,(u,v)=>at(v,2*u-1),false)
    for(const k of [-1,1])b.line(k===1?0xab8849:0x684925,samples(24,t=>xyz(at(t,k,.005))),.00187,4,24)
    for(const t of [.144,.279,.417,.584,.73,.838]){
      const [x,y,z]=at(t,0,.006)
      b.oval(0xb39457,x,y,z,.0038,.0038,.0038,7,4)
    }
  }
  const [cx,cy,cz]=hood(0,.796,.0131)
  b.as(grain.brass).oval(0x8e6533,cx,cy,cz+.002,.029,.03,.01,12,6)
  loopAt(b,0xc89e5d,a=>[cx+.024*sin(a),cy+.026*cos(a),cz+.009],.00329,17)
  b.as(grain.stone).oval(0x3b6543,cx,cy,cz+.011,.015,.016,.007,9,5)
  const tailStart=b.p.length/3
  // A strip of folded wool laid diagonally into the right shoulder.
  // Its outer point vanishes below the wrap as the head turns.
  const trail=[
    [.007,.205,.035,.019,.021],[.081,.203,.096,.055,.043],
    [.139,.179,.157,.059,.046],[.18,.134,.176,.056,.042],
    [.197,.081,.211,.049,.037],[.213,.017,.226,.044,.037],
    [.225,-.047,.229,.035,.032],[.232,-.102,.246,.031,.028],
    [.224,-.157,.256,.023,.019],[.206,-.212,.253,.006,.007]
  ]
  const trailing=(a,v,h=0)=>{
    const [x,y,z,r,w]=spline(trail,v)
    const split=fold(3*a+2.36*sin(3.5*v)+v)+.43*cos(24*v+3.79*cos(a))
    const t=.207*split+1
    return [x+(r*t+h)*sin(a),y+.43*r*t*sin(a)*(1-v),z+(w*t+h)*cos(a),.712+.29*split]
  }
  b.as(grain.pleat).surface(0x376545,22,26,(u,v)=>trailing(u*TAU,v))
  const returnSeam=(v,k)=>trailing(-.24+.54*sin(v*5.94)+.076*k,v,.0029)
  b.as(grain.wool).line(0x182a1e,samples(21,v=>xyz(returnSeam(v,0))),.0029,4,23)
  sew(b,returnSeam,0xb79758,18,.00186,.133,.888)
  for(const q of [.804,.837,.927])
    loopAt(b.as(grain.brass),q===.837?0x685728:0xae8a48,a=>trailing(a,q,.0017),q===.927?.00417:.00362,18)
  const [tx,ty,tz]=trailing(0,1)
  b.as(grain.brass).oval(0x956d38,tx,ty,tz-.005,.0084,.013,.0084,8,5)
  const tailEnd=b.p.length/3
  // A chased pin joins each temple to the fillet.
  for(const s of [-1,1]){
    const [x,y,z]=hood(s*1.054,.356,.0074)
    b.as(grain.brass).oval(0x8e6a3a,x,y,z,.008,.025,.022,9,6)
    b.oval(0xb59554,x+s*.004,y,z-.004,.009,.017,.016,9,6)
    b.as(grain.stone).oval(0x314c3e,x+s*.009,y,z-.008,.007,.01,.009,8,5)
  }
  return [tailStart,tailEnd]
}

export function face(b){
  const trail=coif(b)
  const end=b.p.length
  offering(b)
  // Take the wool in above the jaw, keeping a wider opening and narrow
  // crest. Keep the rigid mask untouched.
  for(let i=0;i<end;i+=3){
    b.p[i]*=1-.103*range(b.p[i+1],-.111,.133)
    b.p[i+1]*=1-.082*range(b.p[i+1],.083,.218)
  }
  return trail
}
