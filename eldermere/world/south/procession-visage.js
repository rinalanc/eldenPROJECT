import {PI,TAU,mix,smooth} from '../land.js'
import {seq,sample,bead,bronze,copper,leaf,iron,ash,coal,rust,bell,brokenLine} from './procession-chisel.js'
const {sin,cos,abs,max}=Math

const skull=[
 [-1.618,.021,.492,.079,.619],[-1.55,.317,.451,.377,.683],
 [-1.416,.559,.193,.79,.903],[-1.213,.821,.131,.789,.823],
 [-1.027,.994,.061,.909,.793],[-.863,1.098,.03,.968,.846],
 [-.758,1.116,.015,.977,.873],[-.637,1.134,.001,.99,.805],
 [-.486,1.172,-.014,.993,.878],[-.328,1.191,-.01,1.024,.876],
 [-.095,1.243,-.043,1.064,.845],[.181,1.239,-.078,1.086,.872],
 [.457,1.246,-.084,1.139,.861],[.762,1.213,-.141,1.233,.937],
 [1.047,1.156,-.189,1.209,.924],[1.391,.881,-.226,1.063,.88],
 [1.581,.568,-.21,.782,.79],[1.697,.063,-.284,.092,.651]
]
function features(o) {
  const {mass,border,gilt,chase,s,knight,stone,fallen}=o
  const bow=knight?.441:fallen?.814:.391,turn=knight?.307:fallen?-.187:-.346,lean=.096*s
  const lift=knight?11.687:11.531,reach=knight?2.496:fallen?2.636:2.869
  const place=(x,y,w)=>{
    const u=cos(lean)*x-sin(lean)*y,v=sin(lean)*x+cos(lean)*y
    const d=v*sin(bow)+w*cos(bow)
    return [.217*s+cos(turn)*u+sin(turn)*d,lift+v*cos(bow)-w*sin(bow),reach+cos(turn)*d-sin(turn)*u]
  }
  function point(a,f,add=0) {
    const [y,r,z,d,l]=sample(skull,f)
    const x=sin(a)*r*(knight?.977:.894),q=cos(a)
    const b=(u,v,w,h)=>bell((abs(x)-u)/w)*bell((y-v)/h)
    const nose=.261*b(.0,-.074,.132,.437)+.347*b(0,-.387,.179,.159)+.173*b(.193,-.413,.115,.087)
    const nostril=b(.144,-.484,.062,.046),cleft=b(.0,-.637,.068,.13)
    const cheek=.186*b(.638,-.238,.418,.29)-.123*b(.798,-.738,.21,.366)
    const orbit=b(.486,.099,.421,.17),brow=b(.443,.369,.534,.155)
    const mouth=-.863-.126*x*x+.037*bell((abs(x)-.113)/.067)
    const seam=bell((y-mouth)/.047)*bell(x/.424)
    const lip=.127*b(.093,mouth+.068,.233,.076)+.168*b(.037,mouth-.072,.281,.077)
    const chin=.199*b(.0,-1.328,.351,.246)-.066*b(.02,-1.144,.449,.131)
    const w=z+d*q+max(0,q)*(nose-.117*nostril+cheek-.093*orbit+.123*brow+chin+lip-.094*seam-.048*cleft)
    const tone=l*(1-.551*orbit-.592*seam-.713*nostril-.091*cleft)+.114*brow
    return [...place(x+add*sin(a),y,w+add*cos(a)),tone]
  }
  // Give the nose and the little hollow between the lips most of the
  // engraving. The nape is unfinished under the hood.
  mass.surface(ash,36,25,(u,v,i)=>{
    const a=i<=25?(i/25-.5)*PI+.241*sin(TAU*i/25):PI*(.5+(i-25)/11)
    return point(a,v)
  })
  const mouth=seq(14,t=>{
    const k=t*2-1,x=k*.421,y=-.862-.126*x*x
    return [...place(x,y,.977+.117*(1-k*k)),.017+.018*(1-k*k),.76]
  })
  chase.tube(mouth,coal,4)
  for(const a of [-.157,.157]){
    const [x,y,z]=place(a,-.481,1.279)
    bead(chase,[x,y,z],.073,.037,.059,coal,6,4)
  }
  if(knight||fallen)for(const u of [-1,1]){
    const rim=seq(18,t=>[...place(u*(1.135+.101*cos(TAU*t)),.025+.342*sin(TAU*t),-.066+.267*cos(TAU*t)),.108,.73+.174*sin(TAU*t)])
    border.tube(rim,stone,6)
    bead(border,place(1.167*u,.092,-.053),.149,.32,.198,stone)
    gilt.tube(seq(14,t=>[...place(1.187*u,-.567+.341*cos(TAU*t),-.013+.219*sin(TAU*t)),.048]),bronze,4)
  }
  // The judge's eyes were bound twice. The gold edge disappears into
  // a narrow cleft where the wrapping changes direction at the ear.
  for(let n=0;n<2;n++) {
    const band=(a,v,l=0)=>{
      const t=sin(a),k=cos(a),y=.008+.201*n+.148*t*(n?1:-1)+.391*(v-.5)+.034*sin(5.1*a+.141*n)
      const w=1.287-.097*(knight?0:1)+.044*n+.032*sin(PI*3*v)+.021*cos(5*a)+l
      const depth=1.219+.059*n+.041*cos(4*a)+.021*sin(12*v)+l
      return [...place(t*w,y,-.071+k*depth),.669+.134*sin(v*11.131)+.176*cos(a*2.314)]
    }
    border.surface(knight?rust:iron,32,5,(u,v)=>band(u*TAU,v))
    gilt.tube(seq(25,t=>[...band(TAU*t,n,.029).slice(0,3),.041,.871]),knight?bronze:copper,4)
  }
  if(knight) {
    for(let i=0;i<2;i++){
      const curve=(u,v)=>{
        const t=v-.5,swing=.69*sin(2.731*u+1.217*i)+.19*sin(12.47*u)
        return [...place(s*(.918+t*.213+1.16*u),.169-4.127*u**2+.542*swing+t*.477,-.926-2.917*u+.233*i+t*.227),.697+.231*swing]
      }
      mass.surface(rust,16,3,curve)
      gilt.tube(seq(16,t=>[...curve(t,1).slice(0,3),.034]),bronze,4)
    }
  }
  if(knight||fallen) {
    // Chiselled scalp with radiating scars and a worn votive disc.
    for(const u of [-1,1]){
      brokenLine(chase,(f,q)=>point(u*(.71+f*.247+q),.964-.234*f,.047),iron,.042,14,u+.131)
      brokenLine(chase,(f,q)=>point(u*(.511+f*.328+q),.551-.216*f,.034),iron,.03,11,u*.727)
    }
    bead(gilt,place(.0,.83,1.102),.169,.276,.061,bronze)
    if(fallen){
      // The circlet has gone. Ropes of hair still follow the nape out
      // from under the binding, then split and curl over the shoulder.
      for(let i=0;i<9;i++){
        const a=1.482+.407*i
        const path=seq(13,t=>{
          const b=a+.187*sin(i+t*7.4)
          const [x,y,z]=place(1.197*sin(b),1.089-.77*t,1.187*cos(b)-.246)
          return [x+.773*t*sin(b),y-.167-4.67*t*t,z-3.991*t,.193+.137*sin(PI*t),.891-.338*t]
        })
        border.tube(path,i%3?iron:o.cloth,6)
      }
    }
    return
  }
  // A real recess behind the pointed front of the hood. The inner
  // turned edge is dark, with a double stitched band on the outside.
  const course=[
    [-2.248,1.812,-.823,1.932,.503],[-1.929,1.912,-.747,1.529,.593],
    [-1.037,1.804,-.602,1.221,.657],[.289,1.67,-.513,1.368,.822],
    [1.021,1.552,-.347,1.601,.937],[1.586,1.264,-.323,1.586,.823],
    [1.924,.81,-.432,1.161,.814],[2.091,.074,-.814,.111,.677]
  ]
  const cloak=(u,v,d=0)=>{
    const [y,w,z,h,l]=sample(course,v)
    const k=smooth(.537,.946,v),span=.833*(1-k)+.051
    const a=span+u*(TAU-2*span)
    const q=.092*sin(7*a+v*3.4)+.062*cos(11*a-1.09*v)
    const ridge=.82*k*bell((v-.687)/.164)
    const x=(w+q+d)*sin(a)
    const jut=cos(a)*(h+q+.116+d)+ridge*(.13+.86*cos(a))
    return [...place(x,y+.127*sin(a*3.831)+.163*cos(a),z+jut),max(.183,l+q*1.41)]
  }
  mass.surface(o.cloth,29,16,(u,t)=>cloak(u,t))
  for(const end of [0,1]){
    border.surface(coal,3,13,(v,u)=>cloak(end,u,-.353*v))
    const ribbon=seq(18,t=>[...cloak(end,t,.049).slice(0,3),.141-.086*t,.761+.286*t])
    border.tube(ribbon,stone,7)
    for(const d of [.167,.029]){
      gilt.tube(seq(16,t=>[...cloak(end,t,d).slice(0,3),.042,.861]),d>.1?bronze:copper,4)
    }
  }
}
function aureole(o) {
  const {s,knight,gilt,border}=o
  const r=knight?2.54:2.982,ang=knight?-.651:.713
  const point=(a,k=0,d=0)=>{
    const u=(r+k)*sin(a),v=(r+k)*cos(a)
    return [u*cos(ang)+s*(.27+d),11.941+.979*v,1.386-s*u*sin(ang)-.153*v+.31*d]
  }
  const arc=knight?[-1.944,1.361]:[-2.214,1.891]
  const line=(t,k,d)=>point(mix(...arc,t),k,d)
  border.tube(seq(37,t=>[...line(t,0,0),.177+.065*sin(13.087*t),.717+.193*sin(6.87*t)]),iron,7)
  for(const k of [-.178,.17]){
    gilt.tube(seq(42,t=>[...line(t,k,.063),.051+.024*sin(13.16*t)]),bronze,4)
  }
  for(let j=-8;j<=8;j++){
    const a=j*PI/13
    if(a<arc[0]||a>arc[1]||j===-5||j===3)continue
    const h=j===0?1.163:j%2?.407:.767
    const spike=seq(5,t=>[...point(a+s*.091*t*t,h*t+.021,.034),.141*(1-t)+.11*bell((t-.381)/.156),.97])
    gilt.tube(spike,j%2?copper:bronze,6)
    bead(gilt,point(a,.0,.144),.118,.119,.097,leaf,6,4)
  }
}
export function visage(o) {
  features(o)
  if(!o.fallen)aureole(o)
}
