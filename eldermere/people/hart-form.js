import { Etch, TAU, joint, shapes, spline, dice, vec, clamp, range, mix, damp } from './etch.js'
import { ivory, pale, milk, warm, fawn, ash, dark, coal } from './hart-fibres.js'
import { features, ear, faceScale } from './hart-mask.js'
import { flanks, ruff, feather } from './hart-coat.js'
import { settleShade } from './traces.js'

const {sin,cos,abs,pow,PI,max,exp}=Math
const impulse=x=>exp(-x*x)

function brush(b) {
  // A short white scut lying against the rump. The dark fold underneath
  // separates the fan from the paler hairs around the haunch.
  const rows=[
    [-1.016,.014,.023,.817,.196],[-.876,.113,.088,.771,.173],
    [-.681,.194,.147,.733,.143],[-.429,.223,.154,.669,.093],
    [-.192,.209,.168,.506,.041],[-.034,.167,.137,.278,.003],
    [.056,.132,.149,.099,0],[.103,.046,.061,-.018,0]
  ]
  b.loft((u,v)=>cos(u*TAU)<-.47?ash:v<.38?milk:pale,rows,16,15,(p,a,v)=>{
    p[3]=.91+.089*cos(a)+.063*sin(7*a+1.79*v)
    return p
  })
  const rand=dice(2381)
  for(let j=0;j<13;j++) {
    const a=(j/12-.5)*4.26,t=.031+.173*rand()
    const path=Array.from({length:9},(_,i)=>{
      const u=i/8,[y,w,d,z,x]=spline(rows,.837*(1-u)+t*u)
      const q=a-.137*sin(u*PI)*sin(a)
      return [x+w*sin(q),y-.091*u*u,z+d*cos(q),.021+sin(PI*u)]
    })
    b.line(j%4===0?ivory:j%2?milk:pale,path,.028+.017*rand(),5,11,false,.64)
  }
}

function pastern(b,x,z,s) {
  // Two polished toes meet only at the heel. A dark hairline splits the
  // ivory coronet, with a pair of dewclaws just above the fetlock.
  for(const k of [-1,1]){
    const center=x+k*.088
    b.loft(dark,[[-.006,.088,.19,-.051],[.033,.099,.201,-.051],[.088,.094,.182,-.044],
      [.152,.088,.163,-.026],[.219,.074,.131,-.011],[.247,.037,.094,.009]],
      14,10,(p,a,v)=>{
        p[0]+=center+k*.028*range(-p[2],.018,.286)
        p[2]+=z
        p[3]=.658+.538*v+.143*sin(4*a)
        return p
      })
    b.line(coal,[[center,.439,z+.137,.371],[center,.396,z+.174,1],
      [center+k*.014,.318,z+.238,.02]],.048,7,7)
  }
  b.line(fawn,[[x+s*.081,.271,z+.119,.018],[x+s*.147,.223,z+.036,.839],
    [x+s*.159,.182,z-.091,.86],[x+s*.105,.161,z-.171,.019]],.017,5,8)
}

function leg(parent,mat,s,fore) {
  const b=new Etch()
  // Planted positions coincide with the four obstacles at Hartwater.
  const x=fore?(s===1?.86:-.89):(s===1?.78:-.81)
  const z=fore?(s===1?-1.92:-2.31):(s===1?2.31:1.98)
  const shoulder=fore?-1.973:2.376
  // Radius in the plane of the two cannon tendons is a little greater
  // than across them. The elbow tucks back under the shoulder. At the
  // rear it is the hock, not the stifle, that projects beyond the rump.
  const high=fore?[
    [1.178,.099,.124,.024],[1.472,.102,.129,.012],[1.693,.127,.146,-.018],
    [1.816,.164,.183,-.049],[1.953,.154,.185,-.026],[2.111,.144,.174,.037],
    [2.347,.163,.229,.147],[2.599,.217,.316,.229],[2.841,.27,.37,.291],
    [3.081,.295,.437,.241],[3.368,.35,.541,.08],[3.677,.399,.631,-.059],
    [4.017,.417,.689,-.047],[4.317,.39,.676,.056],[4.71,.321,.571,.249],
    [5.026,.182,.331,.359],[5.286,.017,.036,.437]
  ]:[
    [1.188,.104,.136,.245],[1.41,.117,.151,.328],[1.594,.149,.188,.407],
    [1.718,.181,.241,.485],[1.831,.177,.247,.445],[1.993,.163,.237,.313],
    [2.201,.209,.307,.112],[2.443,.279,.447,-.137],[2.689,.332,.517,-.342],
    [2.929,.368,.568,-.418],[3.222,.409,.64,-.347],[3.495,.439,.703,-.169],
    [3.82,.45,.793,-.074],[4.131,.434,.787,-.026],[4.387,.399,.71,-.01],
    [4.714,.312,.573,-.04],[4.968,.196,.409,-.081],[5.111,.027,.068,-.127]
  ]
  const bones=[
    [.151,.137,.131,-.012],[.222,.15,.155,.018],[.307,.125,.129,.051],
    [.408,.123,.148,.092],[.471,.145,.163,.116],[.537,.137,.147,.11],
    [.613,.109,.127,.083],[.736,.094,.116,fore?.058:.103],[.936,.091,.111,fore?.042:.176],...high]
  const axis=(y,dz)=>{
    const flank=fore?.695+.079*impulse((y-4.12)*1.85)-.169*range(y,4.477,5.141):
      .672-.199*range(y,4.005,5.049)
    return [x+(s*flank-x)*range(y,1.067,4.379),z+(shoulder-z)*range(y,.751,3.647)+dz]
  }
  const sections=bones.map(([y,w,h,dz])=>{
    const [cx,cz]=axis(y,dz)
    return [y,w,h,cz,cx]
  })
  b.loft((u,v,p)=>p[1]<.552+.057*sin(TAU*4*u)?ash:p[1]<.831?warm:ivory,sections,20,52,(p,a,v)=>{
    const h=p[1],c=cos(a),out=sin(a)*s
    const tendon=impulse((c-.528)*7.141)*range(h,.448,.79)*range(h,2.631,1.467)
    const triceps=impulse((c-.461+.31*sin(5.46*v))*3.882)*range(h,2.399,3.449)
    const contact=range(h,2.68,3.322)*range(out,.721,-.013)
    p[0]+=(.021*triceps-.014*tendon)*sin(a)
    p[3]=.898+.072*sin(3*a+2*v)+.044*cos(8*a-.81*v)+.05*v+
      .042*triceps-.123*tendon-.134*contact
    return p
  })
  feather(b,sections,s,7203+121*s+(fore?69:0))
  pastern(b,x,z,s)
  const shapeLine=(start,end,side,depth,radius,tint,n=10)=>{
    const path=Array.from({length:n},(_,j)=>{
      const u=j/(n-1),[y,w,h,cz,cx]=spline(sections,start+(end-start)*u)
      return [cx+w*s*side, y,cz+h*depth,.023+.946*pow(sin(u*PI),.6)]
    })
    b.line(tint,path,radius,6,n*2,false,.716,[0,0,1])
  }
  shapeLine(.229,.688,.793,.55,.024,pale)
  shapeLine(.338,.72,.69,-.689,.021,warm)
  shapeLine(.524,.882,.94,.339,.044,fore?pale:ivory)
  shapeLine(.637,.968,.904,-.412,.051,pale)
  if(fore) {
    shapeLine(.562,.763,.285,.96,.021,ash)
    shapeLine(.723,.975,.993,-.012,.039,warm)
  } else {
    shapeLine(.537,.769,.384,.932,.041,ash)
    shapeLine(.584,.918,.799,.546,.061,warm)
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8,dx=.117*cos(a),dz=.123*sin(a)
    b.line(j%2?pale:warm,[[x+dx,.593,z+.071+dz,.11],[x+1.208*dx,.48,z+.101+1.18*dz,.839],
      [x+dx,.414,z+.088+1.226*dz,.559],[x+1.182*dx,.353,z+.12+1.133*dz,.011]],.027,5,6)
  }
  const mesh=b.mount(parent,mat,fore?'The long foreleg':'The gathered haunch')
  const weights=shapes(mesh,
    (x,y,z)=>[0,range(y,.478,4.134),0],
    (x,y,z)=>[0,0,range(y,.526,4.006)],
    (x,y,z)=>[range(y,.367,4.178),0,0],
    (x,y,z)=>{
      const knee=range(y,.36,1.811)*range(y,3.737,1.983)
      return [s*.053*knee,0,(fore?-.176:.144)*knee]
    },
    (X,y,Z)=>{
      const foot=range(y,2.713,.312),knee=range(y,.61,1.927)*range(y,3.662,2.053)
      return [s*.09*foot,.292*foot+(z-Z)*.357*range(y,.66,.196),(.231*foot-.454*knee)]
    })
  return {s,fore,weights}
}

function foundation(root,mat) {
  const rig=joint(root,'Withers and flank')
  const form=new Etch(),tail=new Etch()
  flanks(form)
  brush(tail)
  const body=form.mount(rig,mat,'A coat the colour of winter')
  body.position.y=-4.221
  const plume=tail.mount(rig,mat,'A white brush')
  plume.position.set(.032,.466,3.052)
  const breathe=shapes(body,(x,y,z)=>{
    const f=range(z,-2.71,-1.032)*range(z,1.939,.034)
    return [.041*x*f,.027*(y-4.221)*f,0]
  })
  const legs=[]
  for(const s of [-1,1])for(const fore of [true,false])legs.push(leg(root,mat,s,fore))
  return function pose(t,drink,answer,paw,breath) {
    const side=.053*sin(.613*t)+.153*paw
    const shift=-.148*drink+.073*paw
    const dip=-.137*drink+.024*breath+.012*answer
    rig.position.set(side,4.221+dip,shift)
    rig.rotation.x=-.068*drink+.011*answer+.0041*sin(t*.594)
    rig.rotation.z=-.021*sin(.613*t)-.024*paw
    breathe[0]=breath
    plume.rotation.set(-.044+.047*sin(t*.92),.131*cos(t*.91),.136*sin(t*1.212)+.36*pow(Math.max(0,cos(t*.825)),19)*sin(t*6))
    for(const {s,fore,weights} of legs) {
      weights[0]=dip+(fore?1.977:-2.376)*rig.rotation.x+s*.77*rig.rotation.z
      weights[1]=shift
      weights[2]=side
      weights[3]=(fore?.802:.099)*drink+.093*sin(t*.92+s)
      weights[4]=fore&&s===-1?paw:0
    }
  }
}

export function hartForm(root,mat,waterLevel) {
  const move=foundation(root,mat)
  settleShade(root,[
    [.86,.012,-1.963,.363,.493,.946],[-.89,.012,-2.354,.389,.516,.717],
    [.78,.012,2.269,.364,.466,.945],[-.81,.012,1.942,.347,.478,.953],
    [0,.011,.091,1.487,3.083,.313]
  ])
  const neck=joint(root,'The arch of the neck')
  const head=joint(root,'The crown of the hart')
  const lip=joint(head,'Muzzle at the surface')
  const mane=new Etch(),skull=new Etch()
  const locks=ruff(mane),mask=features(skull)
  const throat=center=>(x,y,z)=>{
    const bulge=impulse((y-center)*2.416)*range(z,-.15,-.547)
    return [.051*x*bulge,-.012*bulge,-.067*bulge]
  }
  const hair=shapes(mane.mount(neck,mat,'The white ruff'),
    (x,y,z,i)=>{
      const tip=locks(i)
      return [.012*x*tip,.047*tip,-.027*tip]
    },
    (x,y,z,i)=>{
      const tip=locks(i)
      return [.024*tip*sin(x*11+2.8*y),.017*tip*sin(4*x+2.41*y),.027*tip]
    },
    (x,y,z)=>{
      const arc=sin(PI*clamp(y/3.956))**2
      return [0,.021*arc,(.094+.067*range(z,-.44,.64))*arc]
    },throat(3.253),throat(2.632),throat(2.047))
  const face=skull.mount(head,mat,'The eyes that hold the morning')
  face.scale.setScalar(faceScale)
  const contact=mask.lip
  const blink=shapes(face,mask.blink,mask.swallow,mask.flare,mask.glance)
  const ears=[-1,1].map(s=>{
    const b=new Etch()
    ear(b,s)
    const shell=b.mount(head,mat,'Turning ear')
    shell.position.set(s*.313,.024,.038).multiplyScalar(faceScale)
    shell.rotation.order='YXZ'
    return shell
  })
  const offset=vec(),dest=vec(),local=vec()
  let glance=0
  function pose(t,dt,player,drink,answer,paw,atSurface,elapsed=-1) {
    const up=1-drink
    // The ribcage fills during the rise. The nostrils open on the out
    // breath as the rack settles back under its load.
    const responding=range(elapsed,2.051,4.156)*range(elapsed,14.137,11.408)
    const lifted=1.371*(elapsed-4.57)
    const breath=mix(sin(t*1.012),sin(lifted),responding)
    const blow=max(0,mix(-cos(t*1.012),-cos(lifted),responding))
    const exhale=pow(blow,2.83)*range(drink,.937,.474)
    const settle=impulse((elapsed-6.476)*2.211)-.58*impulse((elapsed-7.143)*2.31)
    move(t,drink,answer,paw,breath)
    const swallow=pow(max(0,sin(t*3.17)),4)*atSurface
    const eyelids=pow(max(0,cos(1.74*t+.43*sin(1.03*t))),106)
    blink[0]=clamp(eyelids+.087*drink+.156*swallow+.293*impulse((elapsed-2.739)*5.14))
    blink[1]=.956*swallow+.244*exhale+.317*impulse((elapsed-3.92)*2.817)
    blink[2]=.241+.133*breath+.318*swallow+.62*exhale
    blink[3]=glance*.769
    face.getVertexPosition(contact,lip.position).multiplyScalar(faceScale)
    hair[0]=drink
    hair[1]=.53*sin(1.83*t)+.213*sin(2.41*t)-.346*answer-.26*exhale
    hair[2]=drink-.164*up+.074*breath
    // A swallow travels down the throat. The final one is still visible
    // just after lifting clear of the water.
    for(let i=0;i<3;i++) {
      const delay=.144*i
      const ripple=pow(max(0,sin((t-delay-.132)*3.17)),6)
      hair[3+i]=.87*ripple*atSurface+impulse((elapsed-3.96-delay)*4.38)
    }
    for(let i=0;i<2;i++) {
      const s=i===0?-1:1
      const twitch=pow(max(0,sin((1.27+i*.37)*t+.446*i)),29)
      const hear=impulse((elapsed-.49-i*.173)*4.67)
      const aim=.087*glance+.071*sin(.863*t+2*i)
      ears[i].rotation.set(-.034+.124*drink+.061*cos(t+i)-.105*hear,
        s*(-.214-.093*answer+.183*drink+aim-.217*twitch+.193*hear),
        s*(.024*up-.194*twitch-.108*drink+.127*hear),'YXZ')
    }
    local.subVectors(player,root.position)
    const direction=Math.atan2(-local.x*cos(root.rotation.y)+local.z*sin(root.rotation.y),
      -local.x*sin(root.rotation.y)-local.z*cos(root.rotation.y))
    const attention=clamp(direction,-.909,.909)*range(abs(direction),2.641,1.398)*range(local.length(),19,4)
    glance=damp(glance,attention,2.5,dt)
    const yaw=mix(.519*glance+.041*sin(.691*t),-.383+.021*sin(.729*t),drink)
    const nod=mix(-.155+.034*breath+.112*answer,-.681+.012*sin(1.611*t)-.017*swallow,drink)-.113*sin(drink*PI)+.027*settle
    head.rotation.set(nod,yaw,.028*sin(.671*t)+.058*glance*up,'YXZ')
    neck.position.set(.053*sin(.613*t)+.153*paw,4.582-.224*drink+.024*breath,-2.139-.178*drink+.073*paw)
    // Solve the grazing pose backwards from the actual lip. This keeps
    // the tip at the water through the jaw motion, breath and head sway.
    offset.copy(lip.position).applyQuaternion(head.quaternion)
    dest.set(.067*sin(t*.824),waterLevel-root.position.y-.019+.013*swallow,-5.82+.046*sin(.751*t))
    dest.sub(offset).sub(neck.position)
    const reach=mix(2.897+.041*breath+.067*answer,dest.length(),drink)+.342*sin(drink*PI)
    const low=Math.atan2(dest.y,Math.hypot(dest.x,dest.z))
    const incline=mix(.879+.026*cos(.78*t)+.059*answer+.012*settle,low,drink)
    const turn=mix(.201*glance+.031*sin(.664*t),Math.atan2(-dest.x,-dest.z),drink)
    neck.scale.y=reach/3.956
    neck.rotation.set(incline-PI*.5,turn,0,'YXZ')
    head.position.set(0,reach,0).applyQuaternion(neck.quaternion).add(neck.position)
    return exhale
  }
  return {neck,head,muzzle:lip,pose}
}
