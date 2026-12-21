import {PI,TAU} from '../land.js'
import {ash,bronze,copper,iron,leaf,rust,seq,stroke,bead,sample} from './procession-chisel.js'
const {sin,cos,abs}=Math

// Broken scalloped pauldrons on the votary with the sheared sword.
// The three lames overlap at successively steeper angles on each arm.
function lames(o) {
  const {mass,gilt}=o
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const cap=(a,v,offset=0)=>{
        const h=8.052+j*.579
        const c=cos(a),q=sin(a)
        const r=(1.172+.136*j)*(.988-(j===2?.766:.313)*v*v)
        const rib=.066*cos(10*a+v*.364)
        const width=r+rib+offset
        const y=h+v*1.044+.281*cos(2*a+.51)*(1-v)+q*.162+.058*rib
        const dye=.581+.461*v+.046*cos(3*a)+.117*cos(10*a)
        return [s*(2.391+width*q-.094*j),y,1.368+width*c,dye]
      }
      mass.surface(j===2?0x435047:0x49524c,24,5,(u,v)=>cap(TAU*u,v),s<0)
      const trim=seq(22,t=>[...cap(TAU*t,.021,.04).slice(0,3),.069])
      gilt.tube(trim,bronze,5)
      if(j===2){
        for(let i=0;i<11;i++){
          const p=cap(i*TAU/11,.197,.063)
          bead(gilt,p,.091,.096,.086,i%3?bronze:copper,5,3)
        }
        for(let i=0;i<5;i++) {
          const ridge=seq(7,t=>[...cap(i*PI/5,.311+.642*t,.027).slice(0,3),.049*(1-.61*t)])
          gilt.tube(ridge,leaf,4)
        }
      }
    }
  }
}

function cowl(o) {
  const {mass,border,gilt,stone,cloth,fallen,knight}=o
  const profile=[
    [8.221,1.168,2.041,1.783,.711],[8.431,1.084,2.339,1.971,.877],
    [9.127,1.181,2.476,1.933,.793],[9.718,1.199,2.513,1.727,1.084],
    [10.141,1.297,2.369,1.647,.871],[10.497,1.411,1.883,1.418,.951],
    [10.741,1.628,1.579,1.317,.829],[10.988,1.774,1.13,1.121,.651]
  ]
  const mantel=(a,t,d=0)=>{
    const [y,w,x,z,b]=sample(profile,t)
    const k=fallen?1:.648
    const hoop=sin(11*t+2.65*sin(a))*.116+cos(19*t+.909*cos(3*a))*.158
    const sag=cos(a)*cos(a)-.61
    const contour=fallen?-.629:.223
    const rise=sag*(t-.977)*1.513+.931*sin(a)*(1-t)*contour+.162*cos(3*a+.43*t)
    const rib=k*hoop+.107*sin(7*a+t*5.91)+.613*d
    const gain=fallen?.428*(1-t):-.096
    return [(x+rib+gain)*sin(a),y+rise,w+(z+rib)*cos(a),b+.361*hoop+.66*rib]
  }
  const color=knight?0x443820:fallen?cloth:0x515839
  mass.surface(color,34,13,(u,f)=>mantel(TAU*u,f))
  for(const f of [.011,.213,.578,.82]){
    const edge=seq(29,t=>[...mantel(TAU*t,f,.082).slice(0,3),.066+.031*cos(TAU*t)])
    if(f<.214)gilt.tube(edge,f<.1?bronze:iron,4)
    else border.tube(edge,cloth,4)
  }
  if(fallen){
    // The surviving hem hangs free of the broken stone waist.
    const web=(u,t)=>{
      const a=PI*.426+PI*1.132*u+.832*t*t
      const q=.243*sin(9*a+t*3.661)+.126*sin(18*a-t)
      const y=10.131-t*(6.927+1.431*sin(9.731*u)+.297*cos(24*u))
      const x=(2.75+q+.55*t)*sin(a)
      const z=1.251+(2.071+q+.407*t)*cos(a)-2.28*t
      return [x,y,z,.79+.861*q-.317*t]
    }
    mass.surface(cloth,37,14,web,true)
    for(const k of [.061,.279,.91]){
      const edge=seq(34,t=>[...web(t,k).slice(0,3),.054,.814])
      border.tube(edge,k>.5?iron:stone,4)
    }
    for(const u of [0,1]){
      gilt.tube(seq(15,t=>[...web(u,t).slice(0,3),.082-.051*t]),copper,4)
    }
  }
}

function prayers(o) {
  const {gilt,border}=o
  // A string of votives catches in the blind woman's fingers.
  const loop=t=>{
    const u=2*t-1
    return [.489*u+.159*sin(t*TAU),6.029+3.044*u*u,5.683+.131*cos(t*PI)+.172*sin(u*3.831)]
  }
  border.tube(seq(28,t=>[...loop(t),.049]),iron,4)
  for(let i=0;i<25;i++){
    const f=.5*(1+Math.sign(i-12)*Math.sqrt(abs(i-12)/12)),p=loop(f)
    const r=i%4===0?.148:.109
    bead(gilt,p,r,r*1.21,r,i%4===0?leaf:copper,5,3)
  }
  gilt.tube(seq(15,t=>[.186*sin(TAU*t),5.699+.341*cos(TAU*t),5.674,.056]),bronze,4)
  bead(gilt,[0,5.682,5.674],.139,.259,.097,rust)
  for(const k of [-1,1]){
    const thumb=[[k*.341,8.129,5.278,.241],[k*.592,8.311,5.687,.222],
      [k*.391,8.726,5.769,.174],[k*.171,8.814,5.808,.158],[k*.068,8.88,5.766,.021]]
    stroke(border,thumb,ash,7,2)
  }
}

function gorget(o) {
  const {gilt,border,knight}=o
  for(const k of [-1,1]){
    const arc=seq(19,t=>{
      const a=t*1.567
      return [k*2.26*sin(a),7.727+1.841*t*t,1.333+1.793*cos(a),.083,.913]
    })
    gilt.tube(arc,bronze,5)
    const thread=arc.map(([x,y,z])=>[x,y+.183,z-.095,.053,.732])
    border.tube(thread,copper,4)
  }
  bead(gilt,[0,7.676,2.987],.59,.692,.163,iron,10,6)
  gilt.tube(seq(17,t=>[.497*sin(TAU*t),7.654+.601*cos(TAU*t),3.121,.087]),bronze,4)
  bead(gilt,[0,7.67,3.164],.281,.426,.151,knight?rust:copper)
}

export function emblems(o){
  cowl(o)
  if(o.knight)lames(o)
  if(o.fallen)prayers(o)
  else gorget(o)
}
