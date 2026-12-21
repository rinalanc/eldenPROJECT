import { clamp, range, shapes, vec } from './etch.js'

const {sin,cos,abs,sqrt,exp,min,max}=Math

// Exact damped spring step for a fixed target over dt. This keeps the
// loose leather and bell responsive even when a frame takes a little longer.
export function spring(rate,damping) {
  let speed=0,value=0
  const loss=damping*rate,omega=rate*sqrt(1-damping*damping)
  return (target,dt)=>{
    if(!dt)return value=speed=0
    const x=value-target,decay=exp(-loss*dt)
    const c=decay*cos(omega*dt),s=decay*sin(omega*dt)/omega
    value=target+c*x+s*(speed+loss*x)
    speed=c*speed-s*(rate*rate*x+loss*speed)
    return value
  }
}

// The ash crook is free to slide in the two loops, with a little play
// about their centre. The bell hangs from the smaller fork, so its socket
// follows the same transform while the bell swings independently.
export function ferrule([start,end],load,bell) {
  const shaft=vec(-.486,1,0),rest=bell.position.clone()
  const wood=fn=>(x,y,z,i)=>i>=start&&i<end?fn(x,y,z):[0,0,0]
  // During a left-side vault the passing boot sweeps directly across
  // the normal line of the crook. Pivot the pole over the shoulder and
  // lift it through its ties until the far heel clears the saddle.
  const vaultAxis=vec(-.284,0,-.188).normalize()
  const pivot=vec(.035,0,.187),up=vec(0,0,1),side=vec(1,0,0)
  const vaultDelta=p=>p.clone().sub(pivot).applyAxisAngle(vaultAxis,.591).add(pivot).sub(p)
  const seatDelta=p=>p.clone().sub(pivot).applyAxisAngle(up,.592).applyAxisAngle(side,-.012).add(pivot).sub(p)
  const hook=vaultDelta(rest),fan=seatDelta(rest)
  // The little loops flex with the pole. Their stitched ends stay on
  // the bag. Leave space between the high end of the crook and the hood.
  const tied=(turn,depth)=>(x,y,z,i)=>{
    const w=i>=start&&i<end?1:
      range(z,.127,.206)*range(abs(y),.166,.117)*range(abs(x+.486*y-.035),.118,.061)
    if(!w)return [0,0,0]
    const d=turn(vec(x,y,z))
    return [w*d.x,w*d.y,w*(d.z+depth)]
  }
  const shoulderClearance=.057
  hook.z+=shoulderClearance
  const line=shaft.clone().add(pivot),seated=seatDelta(line),crossing=vaultDelta(line)
  const pole=vec()
  const fields=shapes(load,
    wood(()=>[-.486,1,0]),
    tied(seatDelta,0),
    wood((x,y)=>[-y,x-.035,0]),
    wood((x,y,z)=>[0,.187-z,y]),
    tied(vaultDelta,shoulderClearance),
    wood((x,y)=>[0,y,0]),
    wood(()=>[1,0,0]),
    wood(()=>[0,0,1]))
  // Sample the lip of the metal ferrule, including its leading edge when
  // stepping down. The point lowest in world space changes with the pack.
  const points=load.geometry.attributes.position
  const tip=vec(),axis=vec(),east=vec(),fore=vec(),last=vec(),now=vec(),base=vec(),prev=vec()
  const contact=[],indices=new Set()
  for(let k=0;k<=8;k++){
    const a=k*Math.PI*.25,r=k===8?0:.82
    let best=Infinity,index=start
    for(let j=start;j<end;j++){
      const h=points.getY(j)+r*(cos(a)*points.getX(j)+sin(a)*points.getZ(j))
      if(h<best){index=j;best=h}
    }
    if(!indices.has(index)){
      indices.add(index)
      contact.push(vec().fromBufferAttribute(points,index))
    }
  }
  const roll=spring(17.6,.61),pitch=spring(19.2,.58)
  const swing=spring(12.9,.43),nod=spring(14.6,.41)
  let lift=0,fall=0
  return (dt,ground,riding,effort,saddle)=>{
    const q=saddle?.progress||0
    // The free leg goes behind the rider on the left approach. Lift
    // first, fan out over the rump, then settle beside the saddle.
    const crossingLeft=saddle?.busy&&saddle.side<0&&!saddle.flight
    const vault=fields[4]=crossingLeft?.675*range(q,.29,.59)*range(q,.995,.709):0
    const fanOut=fields[1]=crossingLeft?range(q,.544,.949)*(.698-.038*range(q,.85,1)):.66*riding
    const slide=.056*vault+(crossingLeft?.107*range(q,.504,.717)*range(q,.989,.768):0)
    // Preserve the shaft length during the turn. Translate along the
    // new line of the shaft so both leather loops stay threaded.
    pole.copy(shaft).addScaledVector(seated,fanOut).addScaledVector(crossing,vault)
    const rise=fields[5]=sqrt(max(0,shaft.lengthSq()-pole.x*pole.x-pole.z*pole.z))-pole.y
    pole.y+=rise
    fields[6]=slide*(pole.x-shaft.x*pole.y)
    fields[7]=slide*pole.z
    const loose=(1-riding)*(1-effort)
    load.updateWorldMatrix(true,false)
    const matrix=load.matrixWorld
    east.setFromMatrixColumn(matrix,0).normalize()
    fore.setFromMatrixColumn(matrix,2).normalize()
    base.setFromMatrixPosition(matrix)
    axis.copy(shaft).applyMatrix4(matrix).sub(base)
    now.copy(axis).normalize()
    const reset=!dt||base.distanceToSquared(prev)>1.31
    if(reset){lift=fall=0;last.copy(now)}
    last.sub(now).multiplyScalar(1/max(.006,dt))
    const across=clamp(last.dot(east),-2.8,2.8)
    const along=clamp(last.dot(fore),-2.8,2.8)
    const step=reset?0:dt
    const tilt=fields[2]=loose*roll(-.029*across-.078*east.y,step)
    const flex=fields[3]=loose*pitch(.029*along+.054*fore.y,step)
    if(loose>.01&&ground){
      const wx=reset?0:clamp((base.x-prev.x)/dt,-5,5)
      const wz=reset?0:clamp((base.z-prev.z)/dt,-5,5)
      // Let the shaft settle under its own weight. Looking just ahead
      // eases the tip over a stair before the pack reaches its high point.
      fall=min(.61,fall+step*2.97)
      lift=max(0,lift-step*fall)
      for(let iteration=0;iteration<3;iteration++){
        let height=0
        for(const p of contact){
          tip.set(p.x-tilt*p.y,p.y+tilt*(p.x-.035)+flex*(.187-p.z),p.z+flex*p.y)
          tip.applyMatrix4(matrix).addScaledVector(axis,lift)
          height=max(height,ground(tip.x,tip.z)+.047-tip.y)
        }
        const ahead=ground(tip.x+wx*.067,tip.z+wz*.067)+.049-tip.y
        if(iteration===0&&ahead>.032)height=max(height,ahead*(1-exp(-step*16)))
        if(height<.0001)break
        lift=min(.384,lift+height/max(.43,axis.y))
        fall=0
      }
    } else lift=fall=0
    fields[0]=lift*loose+slide*pole.y
    bell.position.set(rest.x-tilt*rest.y,
      rest.y+tilt*(rest.x-.035)+flex*(.187-rest.z)+rise*rest.y,
      rest.z+flex*rest.y).addScaledVector(shaft,lift*loose).addScaledVector(pole,slide)
      .addScaledVector(hook,vault).addScaledVector(fan,fanOut)
    bell.rotation.z+=swing(-.69*east.y+.119*across,step)
    bell.rotation.x+=nod(.73*fore.y-.106*along,step)
    prev.copy(base)
    last.copy(now)
  }
}

// Keep the little ripples, piping and folded edge together. These fields
// are baked once in tailoring space and animated entirely on the GPU.
export function hemDrape(mesh) {
  const thigh=s=>(x,y,z)=>{
    const w=range(y,.038,-.195)*range(z,.074,-.103)*range(s*x,-.08,.132)
    return [s*.019*w,.053*w,-.118*w]
  }
  return shapes(mesh,
    (x,y,z)=>[.024*range(y,.04,-.18),0,-x*range(y,.064,-.218)*.48],
    (x,y,z)=>[0,.027*range(y,.066,-.163),(.098+.28*z)*range(y,.042,-.189)],
    (x,y,z)=>{
      const w=range(y,.083,-.244)
      const flank=range(abs(x),.059,.267)
      return [x*w*.584,w*(.157-.124*flank+.014*sin(26*x)),w*(.056+z*.307)]
    },
    (x,y,z)=>{
      const w=range(y,.048,-.221)**1.41
      return [w*(.067+.094*z),w*x*.099,-.169*w*x]
    },
    (x,y,z)=>{
      const w=range(y,.003,-.237)**1.31, c=cos(x*26+z*12)
      return [w*x*.074,w*(.027+.011*c),w*(.048+.101*z+.011*c)]
    },
    (x,y,z)=>{
      const edge=range(y,-.076,-.236)
      const curl=.013*edge*sin(x*31+z*16+y*13)
      return [x*curl,edge*.011*sin(x*21+z*15)+curl,curl]
    },thigh(-1),thigh(1)
  )
}

// Wool bunches on the inside of a bent elbow. The wider lower sleeve
// settles toward gravity and trails the turn of the forearm. Carry the
// braid and cuff binding with it while the hand remains on its target.
function sleeveDrape(arm) {
  const upper=arm.top.getObjectByName('Linen shoulder')
  const lower=arm.fore.getObjectByName('Deep cuff')
  const gather=shapes(upper,(x,y,z)=>{
    const w=range(y,-.133,-.27)*range(y,-.346,-.288)
    const pinch=range(z,.048,-.082)
    return [x*.069*w,w*pinch*(.024+.006*sin(y*57)),.009*w*pinch]
  })
  const ease=shapes(lower,
    (x,y,z)=>{
      const w=range(y,-.181,-.014)*range(y,.069,.013)
      const crease=range(z,.035,-.068)
      return [x*.069*w,-.019*w*crease,z*w*(.061-.153*crease)]
    },
    (x,y,z)=>{
      const w=range(y,-.006,-.253)
      return [0,-.052*w*z,.017*w]
    },
    (x,y,z)=>{
      const w=range(y,-.018,-.238)
      return [.013*w,.045*w*x,0]
    },
    (x,y,z)=>{
      const w=range(y,.003,-.241)
      return [0,.021*w,.004*w]
    })
  const sag=spring(19.7,.623),side=spring(21.4,.593),cuff=spring(26.6,.74)
  const down=vec(),pivot=vec(),above=vec()
  return (dt,active)=>{
    const q=arm.fore.quaternion
    const bend=range(2*(q.x*q.x+q.z*q.z),.035,1.42)
    const m=arm.fore.matrixWorld
    const lateral=pivot.setFromMatrixColumn(m,0).normalize().y
    const forward=down.setFromMatrixColumn(m,2).normalize().y
    const raised=above.setFromMatrixColumn(m,1).normalize().y
    gather[0]=ease[0]=bend
    ease[1]=sag(-forward,dt)
    ease[2]=side(-lateral,dt)
    ease[3]=cuff(range(raised,.94,-.33),dt)*(1-.78*active)
  }
}

export function mantle(cloak,[start,end,leatherStart,leatherEnd],root,body,head,load,bell,hem,straps) {
  // Keep the collar, belt and brooch pinned while the low edge and
  // back end of the harness respond to independent loads.
  const carry=load.position.z
  const sector=fn=>(x,y,z,i)=>{
    const cape=i>=start&&i<end,strap=i>=leatherStart&&i<leatherEnd
    if(!cape&&!strap)return [0,0,0]
    const attached=strap?range(y,.272,.344)*range(z,.236,.135):1
    return fn(x,y,z,range(y,.57,.368)*attached)
  }
  const raise=s=>sector((x,y,z,fall)=>{
    const edge=range(x*s,.098,.293)*fall
    return [s*.041*edge,.105*edge,-z*edge*.107]
  })
  const harness=fn=>(x,y,z,i)=>i<leatherStart||i>=leatherEnd?[0,0,0]:fn(x,y,z,range(y,.551,.379)*range(z,.112,.224))
  const fold=shapes(cloak,raise(-1),raise(1),
    sector((x,y,z,fall)=>[.034*fall,.051*x*fall,-.084*x*fall]),
    sector((x,y,z,fall)=>{
      const w=fall*(.77+.23*sin(31*x+23*z))
      return [.076*x*w,.019*w,.032*w]
    }),
    harness((x,y,z,w)=>[.021*w,.004*w,-.008*w]),
    harness((x,y,z,w)=>[0,.026*w,.006*w]),
    sector((x,y,z,fall)=>{
      const w=fall*fall
      return [.01*x*w,.012*sin(x*32+z*19)*w,.012*cos(x*23+z*35)*w]
    }))
  const tugField=s=>(x,y,z)=>{
    const u=range(y,.101,s<0?-.311:-.208)
    const w=x*s>0?u*u:0
    return [.127*w,w*(.026*s+.014*sin(y*23)),.026*w*s]
  }
  const tabs=shapes(straps,tugField(-1),tugField(1),
    (x,y,z)=>{
      const w=range(y,.092,x<0?-.311:-.208)
      return [0,.063*w*w,.13*w]
    })
  const slant=spring(9.1,.697),drag=spring(13.4,.61)
  const satchel=spring(10.31,.644),settle=spring(15.74,.467),breeze=spring(18.2,.518)
  const left=spring(11.3,.418),right=spring(14.2,.413),stream=spring(12.7,.493)
  const foldOver=spring(18.4,.707),tail=spring(16.5,.482)
  const hips=spring(17.1,.76),breather=spring(4.9,.94)
  const twist=spring(12.8,.722),bounce=spring(21.7,.61)
  let prior=0,elapsed=0,interval=0,sleeves=null
  function update(t,dt,gait,phase,speed,walk,run,seat,busy,air,ride,lean) {
    interval=dt
    const free=(1-seat)*(1-busy)
    const mounted=air?0:seat*(1-busy)
    const gallop=mounted*range(speed,1.28,9.1),beat=mounted*ride.impact
    if(!dt)elapsed=0
    else elapsed+=dt
    const force=clamp(dt?(speed-prior)/dt*.056:0,-1,1)
    prior=speed
    const drift=sin(1.74*t+root.position.x*.211-root.position.z*.39)
    const gust=sin(3.489*t+drift*.69)*.113+drift*.215
    const local=cos(root.rotation.y-.93)*gust*range(elapsed,.24,1.62)
    const curve=clamp(gait.turn*.218+mounted*lean,-1,1)
    const cross=slant(local+.118*walk*sin(phase)+curve*.947+beat*.167,dt)
    const drive=drag(force*.79+.17*walk*(run+1)+.19*walk*cos(phase*2)+gait.grade*.32+gallop*.78,dt)
    const tug=satchel(curve-.39*walk*sin(phase)+beat*.272,dt)
    const landing=settle(gait.landing+.496*force+.669*beat,dt)
    const flutter=breeze(local+.582*walk*sin(phase*2-.53)+curve*.33+beat*.54,dt)
    const wind=air?air.wind*seat:gallop
    const effort=breather(run*walk+.23*walk+.63*gallop,dt)
    // The pack is suspended below the shoulder yoke. It responds to
    // the change in torso pose with a short delay, independently of the
    // longer straps. Impact is driven by the solved shoe contacts.
    const rise=gait.form.lift*free
    const float=clamp(hips(rise,dt)-rise,-.044,.044)
    const lag=twist(gait.form.yaw*free,dt)-gait.form.yaw*free
    const kick=bounce(gait.landing*free+beat*.43,dt)
    const swing=curve+.435*walk*sin(phase+.23)+beat*.373+local*.66
    tabs[0]=left(swing+flutter*.26+.093*sin(t*3.1),dt)
    tabs[1]=right(swing-.388*flutter-.129*sin(t*3.9),dt)
    tabs[2]=clamp(stream(wind*.73+drive*.26+force*.37+.143*walk+.184*landing,dt),-.071,1.11)
    fold[4]=tug
    fold[5]=clamp((load.position.y-.216+float*.29)*34-landing*.812,-1.14,1.14)
    fold[6]=tail(flutter+local*.26+beat*.41+wind*.181*sin(t*19.8),dt)
    // The long edge trails a turn, then leads briefly when stopping.
    hem[0]+=.351*foldOver(gait.form.pelvis*5.9+beat*.54,dt)
    hem[3]=cross*(1-.36*seat)+.76*lag
    hem[4]=(drive+.222*landing)*(1-.432*seat)
    hem[5]=flutter
    fold[2]=cross*.647+flutter*.162
    fold[3]=drive+.28*landing+.171*walk
    const weight=free*(.015+.014*walk+.014*effort+.022*gait.arrival)
    const breath=effort*sin(t*3.78+.339*sin(1.28*t))
    body.rotation.x-=.232*gait.grade*free+.036*drive+weight+.011*breath*free
    body.rotation.z+=.018*cross
    body.position.y+=.004*breath-.012*landing
    head.rotation.x+=.136*gait.grade*free+.026*drive+.015*landing+.71*weight+.006*breath
    head.rotation.z-=.041*tug

    load.position.x=.021*tug+.041*lag
    load.position.y+=.34*float-.022*landing
    load.position.z=carry+.01*kick+.008*drive
    load.rotation.z-=.062*tug+.04*gait.arrival
    load.rotation.x+=.038*drive
    load.rotation.y+=.061*tug+.285*lag
    bell.rotation.z+=.227*tug+.097*flutter
    bell.rotation.x+=.238*landing-.196*drive
    if(air) {
      // Wind catches the cape before the heavy basket answers. On the
      // recovery stroke it lifts the hem clear of the saddle again.
      const pressure=air.wind*seat,beat=air.beat*pressure
      const eddy=sin(t*12.9+sin(3.24*t))*.53+sin(t*6.61+.23)*.47
      const side=pressure*(1.22*air.bank+.165*eddy)
      fold[2]+=.59*side
      fold[3]+=pressure*(.86+.426*eddy)+.26*beat
      hem[3]+=side*.491
      hem[4]+=pressure*(.529+.2*eddy)-.329*beat
      hem[5]+=pressure*(.854*eddy+air.bank)
      load.rotation.y+=.099*side
      load.rotation.z+=.174*side
      load.rotation.x+=.087*pressure-.058*beat
      bell.rotation.z-=.253*side
      bell.rotation.x-=.316*pressure-.077*beat
      head.rotation.z+=.118*side
      head.rotation.x-=.039*beat
    }
  }
  function shoulders(motion,arms,legs,seat) {
    sleeves??=arms.map(sleeveDrape)
    for(let i=0;i<2;i++){
      arms[i].fore.updateWorldMatrix(true,false)
      sleeves[i](interval,motion.reach[i])
      const reach=range(abs(arms[i].top.rotation.x),.185,1.23)
      fold[i]=Math.max(motion.reach[i],reach*.46)
      hem[6+i]=range(-legs[i].shin.position.z,.046,.343)*(1-seat)
    }
  }
  return {update,shoulders}
}
