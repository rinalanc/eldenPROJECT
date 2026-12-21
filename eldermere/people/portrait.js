import {TAU, circle, dice, mix, range, spline} from './etch.js'
const {PI,sin,cos,abs,exp,pow}=Math
const soft=x=>exp(-x*x)
const lead=0x36211f, skin=0x9b473e, light=0xc87358

// A roll of felt, stretched thin at the brim and crushed just above the temples.
// The stitched edge turns over the notch at the right temple.
function hat(b) {
  const profile=[
    [-.002,.087,.2],[.005,.171,.21],[.002,.238,.3],[.003,.268,.49],
    [.009,.271,.84],[.014,.267,1],[.028,.228,1.07],[.068,.179,1.08],
    [.108,.149,1],[.14,.138,1.01],[.19,.117,1.02],[.22,.112,.94],
    [.251,.106,.81],[.291,.1,.99],[.397,.075,1.07],[.531,.05,1.09],
    [.612,.036,.93],[.68,.024,.9],[.737,.011,.74],[.759,.005,.74],[.768,.00045,.67]
  ]
  const cut=(u,t,extra=0)=>{
    const a=u*TAU,[y,r,tone]=spline(profile,t)
    const lip=range(r,.094,.262), tip=range(y,.235,.763)
    const fold=soft((y-.218-.01*cos(2*a)-.012*sin(3*a+.41))*125)
    const crest=soft((y-.201-.013*cos(2*a)-.01*sin(3*a+.41))*155)
    const finish=soft((a-2.69+.6*y)*4.3)*soft((y-.319)*5.71)
    const pressure=.6*sin(3*a+y*5.8)+.51*cos(4*a-.57-y*2.3)+.31*sin(7*a+5*y)
    const rad=r*(1+.037*pressure-.07*fold+.04*crest-.152*finish+.082*lip)+extra
    const rise=lip*(.009*sin(3*a+.6)-.013*cos(4*a)-.026*cos(a)-.046*sin(a)+.0033*sin(9*a)-.006*cos(a*2+.19))
    const value=tone*(.85+.14*pressure-.27*fold+.1*crest-.19*finish+.058*cos(y*113+.71*sin(3*a)))
    return [rad*sin(a)+.008*sin(9*y)-.032*tip,y*.949+rise+.003*cos(3*a+.8*y),
      rad*cos(a)*.952+.09*tip+.014*sin(6*y)+.007*range(y,.614,.768),value]
  }
  b.surface(0x447e59,78,69,(u,v)=>cut(u,v))
  const rim=(a,t,r)=>cut(a/TAU,t,r).slice(0,3)
  b.loop(0xc18b4c,circle(79,a=>rim(a,.204,.0016)),.0032,4,86)
  b.loop(0x745337,circle(70,a=>rim(a,.173,.001)),.002,4,75)
  const seam=a=>.474+.011*cos(a+.9)+.007*sin(3*a)
  for(const dy of [0,.032]) b.loop(0x28563d,circle(49,a=>rim(a,seam(a)+dy,.0017)),.0031,5,61)
  for(let i=0;i<60;i++) {
    const a=i*TAU/60
    b.line(i%4?0x7d7443:0x615742,[rim(a,seam(a)+.007,.001),rim(a+.059,seam(a)+.02,.0015)],.0018,3,2)
  }
}

// Rim light on the bridge of the nose, a sunken eye socket, high cheekbones,
// eyelids and wrinkles remain legible if the player passes under the brim.
function face(b) {
  b.loft(skin,[[-.156,.038,.059,-.041,0,.51],[-.102,.084,.085,-.03,0,.77],
    [-.069,.093,.103,-.015,0,.66],[-.046,.098,.11,-.012,0,.95],[-.035,.102,.114,-.009,0,.97],
    [-.017,.106,.113,-.005,0,.86],[.003,.101,.106,.001,0,.42],[.027,.104,.119,.005,0,.61],
    [.062,.11,.112,.005,0,.36],[.123,.058,.061,.018,0,.26],[.134,.014,.024]
  ],38,23,(p,a,v)=>{
    const side=abs(sin(a)),forward=range(-cos(a),.23,.81)
    p[2]+=.008*forward*soft((side-.54)*6)*soft((p[1]+.001)*92)
    p[3]*=.886+.121*sin(17*a+v)+.052*cos(72*v+sin(a*4))
    return p
  })
  b.loft(0xbc5d46,[[-.058,.006,.008,-.155,0,.76],[-.053,.017,.02,-.16,0,.89],
    [-.046,.024,.026,-.16,0,1.1],[-.031,.023,.032,-.156,0,1.12],
    [-.024,.019,.029,-.149],[-.005,.015,.027,-.133],[.016,.013,.021,-.114],[.046,.009,.016,-.093]],24,15)
  for(const s of [-1,1]){
    b.oval(skin,s*.024,-.043,-.14,.016,.013,.019,12,7,-.23)
    b.oval(lead,s*.022,-.051,-.151,.008,.003,.008,9,5,-.3)
    b.oval(0x874335,s*.104,-.018,-.002,.021,.043,.029,11,8)
    b.oval(0x331c19,s*.049,.002,-.099,.026,.009,.01,12,7,0,-.04*s)
    b.oval(0x967955,s*.05,.002,-.107,.011,.005,.003,9,5)
    b.oval(0x211a19,s*.05,.002,-.109,.004,.004,.002,6,5)
    b.oval(0xffcc8d,s*.05+.002,.003,-.111,.0011,.001,.001,5,4)
    for(let k=0;k<3;k++){
      const y=-.006-k*.006
      b.line(k===0?skin:0x763531,[[s*.024,y+.002,-.12,.03],[s*.046,y-.004,-.113,1],[s*.066,y,-.098,.74],[s*.092,y+.011,-.055,.02]],k===0?.004:.0016,4,9)
    }
    b.line(light,[[s*.03,-.038,-.139,.1],[s*.047,-.044,-.112,.63],[s*.067,-.074,-.094,.04]],.0046,5,7)
    b.line(0x683125,[[s*.031,-.035,-.139,.1],[s*.042,-.045,-.116,.59],[s*.069,-.081,-.088,.03]],.003,4,7)
    b.line(0x84694b,[[s*.016,.007,-.115,.45],[s*.046,.016,-.114,1],[s*.067,.019,-.102,.71],[s*.093,.009,-.084,.04]],.012,7,10)
  }
}
function whiskers(b) {
  const rnd=dice(983)
  const colors=[0x756244,0x958353,0x8a774f,0x675739,0x83714b,0x57472e]
  // The shadows of the locks join under the chin. Related groups share a bend,
  // then split into fine gold and charcoal filaments near the hem.
  b.loft(0x4b3d2b,[[-.441,.021,.022,-.229],[-.35,.071,.04,-.195],[-.267,.106,.054,-.177],
    [-.171,.118,.058,-.145],[-.126,.109,.084,-.11],[-.08,.084,.054,-.092],[-.051,.064,.023,-.08]],29,14)
  for(let j=0;j<22;j++){
    const a=(j/21-.5)*4.89, x=.112*sin(a), z=.12*cos(a)
    const len=.183+.102*rnd()
    b.line(colors[2+j%3],[[x*.81,.061,z*.92,.64],[x,.015,z,1],[x*1.102,-.063,z*1.05,.96],
      [x*1.163+.008,-.108,z*1.148,.88],[x*1.072+.016,-len*.77,z*1.117,.754],[x*1.145,-len,z*1.226,.067]],.024,6,13)
  }
  for(let j=0;j<27;j++) {
    const q=j/13-1, edge=q*q
    const phase=4.77*q+1.15*rnd(), pin=TAU*rnd(), wind=18+7*rnd()
    // A full beard breaks into several groups below the chin. The
    // shorter side locks turn in underneath the longer central pair.
    const height=.435-.063*edge+.039*rnd()+.017*sin(q*7.77)-.011*soft(q*6.33)
    const root=-.047+.041*edge-.017*rnd(),radius=.013+.01*rnd()
    const path=(u,branch)=>{
      const t=mix(-root,height,u),f=sin(PI*u)
      const bend=sin(11*u+2.4*q)+.31*cos(17.7*u+5.9*q)
      const drift=sin(u*wind+phase)+.42*sin(u*9+q*11)
      const fall=.926+.171*sin(3.66*u)-.293*range(u,.614,1)
      const light=1+.18*sin(wind*u+pin)
      const width=(.51+.49*range(u,0,.18))*light*pow(1-range(u,.649,1),.68)
      const split=branch*u*(.006+.006*cos(19*u+pin))+.0018*sin(58*u+pin)
      return [.121*q*fall+.021*u+.009*drift*(.39+.61*f)+.008*bend+split,
        -t+.003*sin(27*u+pin)+.008*branch*u,
        -.135+.08*edge-(.159-.019*edge)*range(u,0,.381)+.021*u+.011*cos(14*u+phase)
           +.0035*sin(39*u+pin)+.021*range(u,.611,1)-.34*split+.004*bend,
        width]
    }
    const points=Array.from({length:26},(_,i)=>path(i/25,0))
    b.line(colors[j%colors.length],points,radius,6,26,false,1.11)
    for(let k=0;k<3;k++){
      const branch=k-1,skip=(j+k)%3
      const strand=Array.from({length:24},(_,i)=>{
        const u=(i+skip)/(23+skip),[x,y,z,w]=path(u,branch)
        return [x+branch*radius*w*.616,y-.01*u*(1+branch*.916),z-(.98-.15*branch*branch)*radius*w-.001,Math.min(1,w*1.44)*(1-.91*u**3)]
      })
      if(k===1&&j%2===1){
        // Fine curls spring from inside the locks. One light thread
        // slips past the silhouette where the chin moves as he speaks.
        const wisp=Array.from({length:18},(_,i)=>{
          const u=i/17,[x,y,z,w]=path(.325+.675*u,branch)
          return [x+.026*u*sin(8.4*u+phase)+q*.012*u,y-.039*u,
            z-.011-.029*u+.014*u*sin(u*11.2+pin),(.114+.89*sin(Math.PI*u))*(1-u*.753)]
        })
        b.line(j%4===1?0xceb16c:0x998958,wisp,.00246,3,20)
      }
      b.line(k===0?0x3c3226:k===1?(j%2?0xab945e:0xb49f6c):0x917f55,strand,.0017+.00119*rnd(),3,24)
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const h=.0045*j
      b.line(j%2?0x9e8759:0x705b40,[[s*.002,-.062+h*.47,-.141,.74],
        [s*.027,-.078+h*.48,-.174,1],[s*.053,-.083+h*.37,-.174,.86],
        [s*.083,-.095+h*.67,-.169,.72],[s*.097,-.127+h,-.173,.5],[s*.089,-.166+h,-.197,.014]],.0097,5,14)
    }
  }
}

export function visage(b) {
  const layer=(k,draw)=>{
    const from=b.uv.length
    draw(b)
    for(let i=from;i<b.uv.length;i+=2)b.uv[i]+=k
  }
  layer(8,face)
  layer(6,whiskers)
  layer(2,hat)
}
