import { ease } from './chart.js'
import { flightBatch } from './murmuration-feathers.js'

const { atan2, cos, exp, hypot, max, min, PI, sin }=Math
const circle=2*PI
function steer(a,b,t){return a+atan2(sin(b-a),cos(b-a))*t}

export function makePlace({land,studio,south}) {
  let seed=79851
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const close=flightBatch(studio,24,true)
  const distant=flightBatch(studio,38,false)
  const p=south.player

  // Little groups feeding on the exposed shoulders of the road.
  // Coordinates are on the clay, well outside each monument's clearing.
  function roost(x,z,bearing,n) {
    const flock=[]
    for(let i=0;i<n;i++){
      const side=(i%2===0?1:-1)*(.94+rand()*1.13)
      const step=(i-(n-1)/2)*.88+.31*rand()
      const px=x+sin(bearing)*step+cos(bearing)*side
      const pz=z+cos(bearing)*step-sin(bearing)*side
      const size=.96+.34*rand()
      flock.push({
        x:px,y:land.heightAt(px,pz)+.152*size,z:pz,size,
        facing:circle*rand(),delay:.169+.47*rand(),lag:rand()*circle,
        swerve:Math.sign(side),radius:18+8*rand(),height:14.5+6.7*rand(),
        start:0,rate:3.81+.82*rand(),span:14.6+3.4*rand(),wobble:.084+.204*rand()
      })
    }
    return {x,z,flock,age:-1,laps:1,returning:false}
  }
  const roosts=[roost(.15,86,0,7),roost(-66,105,-1.28,5),
    roost(.25,232,.15,6),roost(5.4,412,-.28,5)]
  let lastX,lastZ

  function flushBirds(nest,dt,time,speed) {
    const dx=nest.x-p.x,dz=nest.z-p.z,d=hypot(dx,dz)
    if(d>106){nest.age=-1;return}
    if(nest.age<0&&d<8.1+min(5,speed*.62)) {
      nest.age=0
      nest.laps=1
      nest.returning=false
      const direction=atan2(dx,dz)
      for(const b of nest.flock){
        b.start=direction+b.swerve*b.wobble+(rand()-.5)*.153
      }
    }
    if(nest.age>=0) {
      nest.age+=dt
      // Allow another circuit above a waiting rider. Once committed
      // to the descent, a late reversal must not move the birds back
      // up to cruising altitude in one frame.
      if(!nest.returning&&nest.age>14.6*nest.laps-6){
        if(d<22)nest.laps++
        else nest.returning=true
      }
      if(nest.age>18*nest.laps+1.5)nest.age=-1
    }
    if(nest.age<0&&d>58)return
    for(const b of nest.flock) {
      const brake=.413
      const t=nest.age-b.delay,end=b.span*nest.laps+2*brake-t
      const peck=sin(time*2.39+b.lag)+.51*sin(time*4.37-b.lag)
      const face=b.facing+.21*sin(time*1.8+b.lag)+.35*ease(.78,.86,sin(time*.69-b.lag))
      const fade=ease(106,76,d)
      if(t<0||end<=0) {
        const alert=nest.age<0||end<=0?0:ease(-b.delay,0,t)
        const feed=(1-alert)*ease(.6,1.31,peck)
        const yaw=steer(face,b.start,alert)
        close.place(b.x,b.y,b.z,b.size*ease(58,44,d),yaw,.014*sin(time*2.21+b.lag)+.164*alert,0,
          .019,alert*alert*.54,1,feed)
        continue
      }
      // Ease the airspeed only at the two ends. A frightened bird
      // kicks clear of the stones, climbs, then rolls into its turn.
      const arc=circle*(t-brake*(1-exp(-t/brake)+exp(-end/brake)))/b.span
      const forward=b.radius*sin(arc)
      const cross=b.swerve*b.radius*(1-cos(arc))
      const x=b.x+forward*sin(b.start)+cross*cos(b.start)
      const z=b.z+forward*cos(b.start)-cross*sin(b.start)
      const rise=1-exp(-.232*t),landed=ease(0,5.6,end)
      const beat=1-ease(1.79,3.12,t)*ease(1.1,3.9,end)*ease(-.08,.64,sin(2.27*t+b.lag))
      const flap=t*b.rate+.58*(1-exp(-1.87*t))
      const spread=(.54+.46*ease(0,.14,t))*ease(0,.39,end)
      const lift=rise*landed
      const sweep=sin(t*.917+b.lag)
      const height=b.y+lift*(b.height+1.43*sweep)+.041*cos(circle*flap)*beat*spread
      const y=max(height,south.surface(x,z)+.152*b.size+lift*1.79)
      const turn=b.start+b.swerve*(arc-circle*nest.laps)
      const yaw=end>.66?turn:steer(b.start,face,ease(.66,0,end))+turn-b.start
      const thrust=.164+.257*ease(0,.115,t)
      const pitch=(thrust*exp(-.83*t)+.067*sweep)*landed-.21*ease(0,2,end)*(1-landed)+.26*ease(.93,0,end)*spread
      const bank=-b.swerve*(.35+.175*sin(1.02*t+b.lag))*ease(.34,1.37,t)*ease(.42,2.11,end)
      close.place(x,y,z,b.size*fade,yaw,pitch,bank,flap,spread,beat)
    }
  }

  // A second flight crosses the skyline only once per approach. Its
  // course is fixed in the landscape, so it can be followed or outrun.
  const sweeps=[
    [0,62,0,1,33,18],[-103,265,-.29,-1,26,23],
    [107,271,.12,1,23,22],[1,365,.012,-1,29,25]
  ].map(([x,z,heading,side,count,height])=>({
    x,z,heading,side,count,y:land.heightAt(x,z)+height,ready:true
  }))
  const company=Array.from({length:38},(_,i)=>({
    seed:rand()*circle,phi:i*2.39996,r:.21+.79*rand(),pace:3.83+.67*rand(),
    drift:.31*rand(),size:.88+.41*rand(),slip:rand()-.5
  }))
  let crossing=null,age=0,flight=0
  function flock(dt,time,speed) {
    for(const s of sweeps){
      const r=hypot(s.x-p.x,s.z-p.z)
      if(r>126)s.ready=true
      if(s.ready&&!crossing&&r<19&&p.z>47){
        s.ready=false
        crossing=s
        age=0
        flight=0
      }
    }
    if(!crossing)return
    const {x,y,z,side,count,heading}=crossing
    age+=dt
    const distance=hypot(x-p.x,z-p.z)
    if(age>14.3||distance>116){crossing=null;return}
    // The first loud hoofbeats send the distant party up from a more
    // sheltered line of trees. Choose the line before they clear the wood.
    if(age<.71) {flight=max(flight,ease(2,5.1,speed));return}
    const fade=ease(.71,1.47,age)*ease(14.3,11.67,age)*ease(116,88,distance)
    const sn=sin(heading),cs=cos(heading)
    // The bend travels down the column. Different lengths of time
    // following it keep the wingbeats independent of the larger roll.
    for(let i=0;i<count;i++){
      const b=company[i],lane=(i+.5)/count-.5
      const t=age-5.08+lane*2.53+b.drift+.46*flight
      const curl=b.phi+.956*t
      const spread=b.r*(2.52+1.19*cos(.97*t+b.drift))
      const across=side*(15.12*t+4.17*sin(.69*t))+b.slip*3.19
      const ahead=74+22*flight+4.37*t+5.16*sin(.724*t)+spread*cos(curl)+8.61*b.slip
      const bend=.906*t+1.19*lane
      const rise=3.21*sin(bend)+spread*sin(curl)+.42*sin(b.seed+t*1.38)
      const rate=b.pace*time+.071*sin(3.161*time+b.seed)+b.seed
      const beat=.066+.934*ease(-.36,.61,sin(2.47*time+b.seed+.61*lane))
      const vx=side*(15.12+2.88*cos(.69*t))
      const vz=4.37+3.74*cos(.724*t)-.956*spread*sin(curl)
      const pitch=atan2(2.9*cos(bend)+.956*spread*cos(curl),hypot(vx,vz))
      const bank=side*(.47*sin(t*.91)+.18*sin(curl)+.23*b.slip)
      distant.place(x+cs*across+sn*ahead,y+rise-.94*flight,z+cs*ahead-sn*across,
        b.size*1.36*fade,heading+atan2(vx,vz),pitch,bank,rate,1,beat)
    }
  }
  function reset() {
    crossing=null
    lastX=lastZ=undefined
    for(const s of sweeps)s.ready=true
    for(const nest of roosts)nest.age=-1
    close.flush()
    distant.flush()
  }
  studio.flows.push((dt,time)=>{
    if(p.z>30){
      const speed=lastX==null||dt<.0001?0:hypot(p.x-lastX,p.z-lastZ)/dt
      for(const nest of roosts)flushBirds(nest,dt,time,speed)
      flock(dt,time,speed)
    } else if(crossing||lastZ>30)reset()
    lastX=p.x
    lastZ=p.z
    close.flush()
    distant.flush()
  })
  return {reset}
}
