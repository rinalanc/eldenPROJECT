import {Etch, TAU, circle, dice, mix, range, spline} from './etch.js'
const {sin,cos,abs,exp}=Math
const dip=x=>exp(-x*x)
const moss=0x487653,deep=0x163625,selvedge=0x38563a
const brass=0xa47540,thread=0x748154,ore=0x5c3930

// The upper mantle hangs from the old man's neck like a tipped umbrella.
// Project its hem over the bent elbow, then curl it under at the placket.
export function stole(target) {
  const b=new Etch()
  const profile=[
    [.907,.51,.294,.028,.12],[.907,.522,.307,.026,.61],[.916,.524,.312,.025,1.06],
    [.979,.499,.303,.023,1],[1.081,.448,.276,.013,.94],
    [1.145,.373,.262,.009,1],[1.187,.299,.239,-.021,.98],
    [1.217,.247,.195,-.061,.76],[1.243,.211,.169,-.098,.61],[1.285,.112,.102,-.108,.24]
  ]
  // Long diagonal gathers at the shoulder are broken by the tension
  // of the pinned seam. The wrinkle travels over the edge of the hem.
  const at=(u,v)=>{
    const a=u*TAU,front=range(cos(a),.1,-.97),side=sin(a)
    const [y,rx,rz,z,lit]=spline(profile,v)
    const loose=1-range(v,.21,.88)
    const mask=dip((a-2.459)*2.58)
    const fall=loose*(.141*front-.101*range(cos(a),.06,.91)+.027*sin(4*a+.95)+.024*cos(5*a+1.376)+.021*cos(6*a+.78)-.092*mask)
    const under=range(v,.19,0)
    const peak=sin(a*9-.59*v+.93*sin(3*a-1.072*v)+.94*sin(1.91*a))+.361*sin(15*a+1.037*v)+.19*sin(26*a-1.92*v)
    const flute=.735*peak+.35*cos(8*v+4*a)*front
    const pull=.063*flute*(1-.41*under)
    const tuck=dip((u-.316+.048*v)*38),ridge=dip((u-.295+.05*v)*61)
    const cascade=(u-.362+.053*v-.013*cos(6*v)-.006*sin(4*a-3.6*v))*52
    const ruck=.023*dip(cascade+.852)-.029*dip(cascade-.353)+.015*dip(cascade-1.45)-.013*dip(cascade-2.687)
    const crease=.024*ridge-.036*tuck+ruck*range(v,.81,.207)
    const crimp=.004*sin(23*a+v*.713)+.0025*sin(41*a+5.2*v)
    const sideFall=.024*sin(4*v+.6)*cos(2*a)
    const hang=loose*dip((u-.355+.012*v)*18.1)
    const pinch=u-.338+.052*v+.009*sin(4.4*v)
    const twist=dip((pinch+.016)*58)-.91*dip((pinch-.008)*83)+.54*dip((pinch-.037)*43)
    const turn=.014*twist*range(v,.84,.29)
    const x=.01+side*(rx*(1+pull)+crimp+crease+sideFall+turn)+.018*hang
    const h=y+fall+.011*peak+.006*cos(11*a+v)-.031*flute*loose*mask-.034*loose*dip((u-.29)*17)
          +.012*loose*sin(9*a-1.32)-.087*hang
    const out=z+cos(a)*(rz*(1+pull)+.91*crimp+crease+turn)-.039*mask-.032*hang
    const value=lit*(.873+.393*flute+.347*ridge-.57*tuck+11.4*ruck+9.4*turn+.181*hang)
    return [x,h,out,Math.max(.074,value)]
  }
  b.surface(moss,144,50,at)
  const seam=(a,t,r)=>{
    const [x,y,z]=at(a/TAU,t)
    return [x+r*sin(a),y,z+r*cos(a)]
  }
  // A double turned edge. The broken thread picks up a little light.
  b.loop(deep,circle(137,a=>seam(a,.022,.001)),.006,4,148)
  b.loop(selvedge,circle(137,a=>seam(a,.067,.002)),.0038,4,148)
  // A narrow turned-in border. Frayed green thread and a few bits
  // of the old gold still follow the cut of the outer hem.
  const braid=(a,v,t)=>seam(a,v,t)
  b.loop(0x172f27,circle(151,a=>braid(a,.112,.003)),.0056,5,157)
  b.loop(0x8f753f,circle(150,a=>braid(a,.104,.0061)),.00295,4,161)
  const rnd=dice(37983)
  for(let i=0;i<190;i++){
    const a=i*TAU/190
    if(rnd()<.15)continue
    const l=.012+.012*rnd()
    if(i%3===0){
      const ac=a+.023,r=.012
      b.line(i%4?0xa78245:0x5a4829,[seam(ac-r,.119,.0046),seam(ac,.156,.0049),seam(ac+r,.119,.0046)],.0025,4,5)
    }
    b.line(i%3?0x4f6242:thread,[seam(a,.085,.001),seam(a+l*.5,.091,.0024),seam(a+l,.098,.0002)],.0015,3,2)
  }
  for(let i=0;i<b.uv.length;i+=2)b.uv[i]+=4
  target.add(b,(x,y,z)=>[x,y,z])
}

// Fine cut ridges down the long fold at the knee and the rolled edges of the
// two sleeves. Altering the vertex colours as well as positions separates the
// folds even in shadow. Keep the surface continuous across a wrapped seam.
export function compress(b,first,type) {
  for(let j=first;j<b.p.length;j+=3) {
    const i=j/3*2, x=b.p[j],y=b.p[j+1],z=b.p[j+2]
    const u=b.uv[i]-4,v=b.uv[i+1],a=TAU*u
    let value=1
    if(type==='skirt') {
      const toe=range(v,.41,.03), waist=range(v,.824,.622)
      const front=dip((u-.337)*7.2)+.82*dip((u-.714)*9.21)
      const falls=range(v,.81,.563)
      const segment=u+.077*sin(v*2.77+a*2.3)+.011*sin(4*a+v*8)
      const twist=a+.338*sin(a*2-1.142)*v+.312*sin(a*3-.74)*toe
      const narrow=22*twist+.89*cos(9*a+1.541*v)
      const groove=.51*sin(narrow)+.377*sin(narrow*1.74)+.396*cos(11*twist+.34)
      const gash=dip((u-.287-.053*v+.016*sin(v*7))*57)
      const ridge=dip((u-.321-.039*v+.016*sin(v*7))*51)
      const load=range(v,.06,.244)*waist-.18*toe
      const lift=front*load*(.009*groove-.023*gash+.019*ridge)
      b.p[j]+=lift*sin(a)
      b.p[j+2]+=lift*cos(a)
      value=(1+.347*groove*falls-.544*gash+.217*ridge)*(1+.096*sin(68*a+3*cos(a*4.1+v*11.1)))
      const sinuous=20*(a+.246*v+.123*cos(v*3.4+2.77*a))+.492*sin(11*segment)
      const liftKnee=dip((u-.274+.044*v)*13)*range(v,.864,.716)*range(v,.12,.27)
      const scar=liftKnee*(.81*cos(sinuous)+.56*sin(sinuous*1.917+2.58))
      b.p[j]+=.006*scar*sin(a)
      b.p[j+2]+=.009*scar*cos(a)
      value*=(.931+.131*front+.089*sin(47*segment))*(1+.308*scar)
      // Retain a little green in the pile. Compress only the brightest
      // folds to avoid a hard, polished stripe down the length of a knee.
      const amount=.041+.82*b.c[j+1]*Math.max(.08,value)
      const panel=range(u,.037,.126)*range(u-.063*v,.221,.15)*falls
      const knee=dip((u-.267)*26)*dip((v-.54)*5.42)
      const wash=amount/(1+2.12*amount)+.016*front*falls
      value=wash*(1-.62*panel-.232*knee)/b.c[j+1]
    } else {
      const flare=.083*sin(4*a+v*3.88)+.073*cos(3*a-v*5.47)
      const w=range(v,.1,.31)*(1-range(v,.843,.913))
      const ridge=sin(38*v+3.428*sin(a+v)+flare*2.14+2.52*cos(a*3+1.025))
      value=1+w*(.29*ridge+.201*sin(13*a+v*2.881)+.25*sin(4*a-2*v))
      value*=.779+.271*range(v,.491,.026)+.152*range(v,.44,.881)
      const wave=dip((v-.771-.009*sin(a*3))*76)
      value*=1+.272*wave
      b.p[j]+=.007*Math.sign(x)*ridge*w*sin(a)
      b.p[j+1]+=.004*ridge*w*cos(a)
    }
    for(let k=0;k<3;k++) b.c[j+k]*=Math.max(.107,value)
  }
}

// A pierced brass sun with a chrysoprase centre, keyed to the little
// armillary the Magus lifts when spoken to. All parts share the robe's sway.
export function sunBrooch(b) {
  const x=.098,y=.816,z=-.376
  const at=(a,r,d=0)=>[x+r*sin(a),y+r*cos(a),z+d]
  for(const r of [.026,.044,.051])b.loop(r===.044?ore:brass,circle(24,a=>at(a,r)),r===.044?.0045:.0029,5,26)
  b.oval(0x234638,x,y,z-.008,.024,.028,.018,12,8)
  b.oval(0xb1c288,x+.006,y+.009,z-.025,.0054,.0039,.0021,6,4)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    b.line(i%3?brass:0xe09f52,[at(a-.124,.026,-.002),at(a,.043,-.005),at(a,.058+.008*(i%2),-.004),at(a+.124,.026,-.002)],.0027,4,7)
  }
}
