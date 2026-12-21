import {glaze} from '../carve.js'
import {PI,TAU,smooth,mix,noise} from '../land.js'
import {profile,riven,bead,seq,sample,bronze,copper,coal,iron,brokenLine} from './procession-chisel.js'

const {sin,cos,max}=Math

// One knee is drawn forward under the robe. The other leg folds back
// almost to the hem. The groin and the base of the ribcage are inset.
function knees(o) {
  const {s,mass,chase,gilt,cloth,stone,knight}=o
  for(const side of [-s,s]){
    const lift=side===s?(knight?4.94:4.318):1.064
    const ahead=side===s?3.116:2.632
    riven(mass,cloth,stone,[
      [side*.962,3.873,-.398,1.132,.57,.93],[side*1.21,3.467,.634,1.133,.69,1.2],
      [side*1.472,mix(3.42,lift,.566),1.684,1.029,.913,1.04],[side*1.531,lift,ahead-.273,1.16,.82,.931],
      [side*1.629,lift,ahead+.461,.826,.84,.83],[side*1.631,lift-.121,ahead+.92,.101,.677,.91]
    ],15,2,.066)
    riven(mass,stone,cloth,[
      [side*1.49,lift+.462,ahead,.46,.75,.97],[side*1.63,lift-.11,ahead,.971,.919,1.02],
      [side*1.61,lift*.67,side===s?3.347:1.52,.886,.72,1.014],
      [side*1.49,lift*.39,side===s?3.482:.17,.821,.836,1.09],
      [side*1.37,.497,side===s?3.74:-1.42,.641,.812,1.16],
      [side*1.391,-.449,side===s?3.954:-2.96,.632,.39,.969]
    ],13,2,.047)
    if(side!==s)continue
    // A creased fold of drapery spans the knee and grazes the ground.
    const fall=(u,v)=>{
      const a=mix(.74*PI,-.91*PI,u)+.171*sin(v*3.4)+.09*v
      const t=smooth(.0,.29,v),h=1.154*t+.077+.533*v*v
      const q=.076*sin(9*a+v*4.17)+.081*cos(5*a+v*2.71)
      const y=lift+1.047-(lift+1.356)*v+.356*sin(2*a)*v*v
      const w=ahead-.287+.757*v
      return [s*(1.49+sin(a)*(h+q)),y,w+cos(a)*(h+.126+q),.83+q-.26*v]
    }
    mass.surface(cloth,25,13,fall,s<0)
    for(const k of [.64,.724]) {
      const hem=seq(17,u=>[...fall(u,k+.071*cos(u*PI)).slice(0,3),.036])
      chase.tube(hem,stone,4)
    }
    if(knight) {
      const rim=seq(22,u=>{
        const a=TAU*u
        return [s*(2.581+.139*cos(a)),lift+.523*sin(a),ahead+.671*cos(a),.082]
      })
      gilt.tube(rim,bronze,5)
      bead(gilt,[s*2.631,lift,ahead],.273,.368,.381,copper)
    }
  }
}

const back=[
  [-1.797,0,-1.682,4.197,4.953,.466],[.084,.17,-1.558,3.871,4.411,.698],
  [.861,.269,-1.202,3.578,4.092,.7],[2.947,.078,-.912,2.942,3.059,.746],
  [4.914,-.03,-.574,2.681,2.361,.871],[6.719,-.156,-.173,2.559,2.025,.817],
  [8.438,-.081,.327,2.806,1.923,.867],[9.378,.073,.953,3.207,1.763,.948],
  [10.06,.193,1.251,2.786,1.471,.91],[10.489,.212,1.485,1.707,1.361,.742],
  [10.826,.096,1.745,1.323,1.272,.688]
]
function train(o) {
  const {mass,chase,gilt,border,s,cloth,stone,knight}=o
  const spread=knight?.79:1
  const p=(u,v,offset=0)=>{
    const [y,q,w,h,d,f]=sample(back,v)
    const arc=(.25+.763*smooth(.11,.837,v))*(knight?.81:1)
    const angle=mix(.49*PI-arc,1.51*PI+arc,u)+.117*sin(v*3.165)*s
    const width=1+.118*sin(2*PI*v+angle*.9)
    const sweep=s*spread*(1-v)**2
    const twist=.16*sin(3.118*v+.412*angle)+.14*sweep+.163*width
    const a=angle+twist
    // Narrow descending channels alternate with wide plane changes.
    // At the shoulder they turn into the forward fall of the mantle.
    const furrow=sin(11*a-1.731*v)+.47*sin(17*a+.43)+.381*sin(21*a+v*3.403)
    const field=.37*sin(4*a+v*1.782)+.28*cos(7*a+.691*v)
    const k=(.218*furrow+field*.58)*(.951-.653*smooth(.53,.98,v))
    const l=offset+k
    const x=s*q+sin(angle)*(h+l)+.551*sweep
    const z=w+cos(angle)*(d+l)-.433*sweep*s+field*(1-v)
    const sag=.416*sin(angle*3+.49)*smooth(.64,.16,v)+.147*cos(angle*4.61+.187)
    const tint=noise(x*.331+z*.359,y*.317,916)
    const grain=.76+.221*tint+.337*furrow+.241*field
    const pigment=glaze(cloth,stone,.77*smooth(.413,.889,tint))
    return [x,y+sag,z,f*max(.258,grain),u,v,pigment]
  }
  mass.surface(cloth,51,24,(u,v)=>p(u,v))
  for(const a of [0,1]){
    const trim=seq(23,t=>[...p(a,t,.018).slice(0,3),.093+.023*cos(12*t),.91])
    border.tube(trim,stone,6)
    const line=seq(22,t=>[...p(.013+.974*a,t,.036).slice(0,3),.039,.916])
    gilt.tube(line,knight?bronze:copper,4)
  }
  for(const u of [.123,.247,.458,.614,.797,.918]){
    const line=seq(15,t=>[...p(u+.011*sin(6.13*t),.019+.811*t,.019).slice(0,3),.047*(1-.601*t),.913])
    chase.tube(line,stone,4)
  }
  // A chipped stole crosses the back between two shoulder clasps.
  for(const h of [.736,.86]){
    for(const v of [0,1]) {
      const line=seq(32,t=>{
        const u=.058+.884*t,k=h-.162*sin(PI*t)+.017*v
        return [...p(u,k,.062).slice(0,3),v?.063:.052,.95]
      })
      ;(v?gilt:chase).tube(line,v?bronze:coal,4)
    }
  }
  for(const k of [.229,.637,.717]){
    brokenLine(chase,(f,q)=>p(k+.087*f+.19*q,.19+k*.69-.231*f,.026),coal,.047,14,k*21)
  }
}

export function vestments(o) {
  const {mass,stone,cloth,gilt,fallen,s}=o
  if(!fallen)knees(o)
  const bust=[
    [-.904,0,-.65,2.844,2.314,.627],[1.661,0,-.618,2.523,2.119,.659],
    [3.19,0,-.39,2.241,1.894,.731],[4.329,0,-.171,2.035,1.555,.85],
    [5.288,0,.057,1.75,1.391,.71],[6.298,0,.279,1.49,1.253,.681],
    [7.238,0,.526,1.673,1.217,.831],[8.357,0,.808,2.093,1.416,.97],
    [9.397,0,1.113,2.476,1.372,.92],[9.913,0,1.321,2.117,1.238,.837],
    [10.349,0,1.49,1.19,.917,.556],[11.59,0,2.336,1.04,.974,.713]
  ]
  profile(mass,fallen?cloth:stone,29,21,bust,([x,y,z,b],a,t)=>{
    const k=.071*sin(11*a+3.14*t)+.05*cos(7*a+11*t)
    return [x+.74*k*sin(a),y,z+k*cos(a),b+.88*k]
  })
  if(!fallen)train(o)
  for(let i=0;i<3;i++){
    const seam=seq(23,t=>{
      const a=t*TAU
      return [1.67*sin(a),6.25+.132*i+.29*cos(a)+.311*s*sin(a),.29+1.43*cos(a),.086,.726+.244*cos(a)]
    })
    gilt.tube(seam,i?iron:bronze,4)
  }
}
