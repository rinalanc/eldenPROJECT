import { joint, range, damp, clamp } from './etch.js'
import { settleShade } from './traces.js'
import { penitentMask } from './penitent-mask.js'
import { knee, patella, penitentBody } from './penitent-body.js'
import { penitentArms } from './penitent-arms.js'
import { span, reach as palmAxis } from './penitent-hands.js'

const {sin,cos,abs,PI,pow,exp}=Math
const bell=x=>exp(-x*x)

// Work in the bind pose, so that each crease crosses its raised strands
// without slipping off them when the arm moves. Only the flesh is scored.
// The horn sheaths, nails, teeth and eyes keep their own palettes.
function hide(c,i,strength,light){
  const r=c.getX(i),g=c.getY(i),b=c.getZ(i)
  const hot=range(light,.26,.94)
  const tone=Math.max(.104,strength)
  c.setXYZ(i,r*tone*(1.09+.117*hot),g*tone*(.764+.318*hot),b*tone*(.937+.047*hot))
}

function shoulders(torso) {
  const g=torso.geometry
  const {position:p,color:c,uv,normal:n}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const side=abs(x),outer=range(side,.065,.306)
    const back=range(z,-.263,.141)
    const blade=y-1.587-.43*z+.066*sin(5.38*z)
    const scapula=outer*back*(bell((blade-.017)*7.6)-.86*bell((blade+.128)*15))
    const hip=bell((y-.93-.123*z)*5.73)*outer
    const tuck=hip*(.69*bell((y-.97-.169*z)*24)-bell((y-.91-.166*z)*38))
    const hollow=bell((y-1.43)*3.39)*bell((z+.029)*5.53)*outer
    // Two cords diverge below the mastoid. Set a deep line between
    // them, broadening into the pit just behind the clavicle.
    const throat=range(-z,.176,.493)*range(y,1.719,1.946)
    const cord=y-1.697+.473*z+.047*sin(5.73*z)+.14*side
    const pull=throat*(bell((cord-.051)*27)-.96*bell((cord+.003)*39))
    const arch=bell((y-2.018+.422*z)*7.14)*range(-z,.029,.298)
    const knot=arch*(.51*sin(55*z-24*x)+.39*cos(67*x+41*z))
    const grain=sin(24*x+12*y-19*z)*sin(35*z+7*y)+.28*cos(37*y+28*x)
    const flank=outer*back*bell((y-1.214)*3.27)
    const sweep=y-1.34+.277*z+.042*sin(9.1*z)
    const slip=flank*(bell((sweep-.065)*9.2)-.54*bell((sweep+.042)*16.3))
    const crease=.022*scapula+.008*tuck-.018*hollow+.009*pull+.006*knot+.014*slip
    p.setX(i,x+Math.sign(x)*crease*outer)
    p.setY(i,y+.006*knot+.011*arch)
    uv.setY(i,uv.getY(i)+.011*grain+.007*pull)
    const behind=range(y,1.431,.589)*range(z,.347,-.128)
    const light=.24+.52*arch+.34*scapula+.27*knot+.091*grain
    const press=1-.623*hollow-.451*behind
    const crown=range(y,1.39,2.067)*range(n.getY(i)+.41*n.getZ(i)+.133*grain,-.14,.776)
    const rim=range(z,.04,.429)*range(y,.717,1.212)*range(y,1.946,1.551)
    const patina=.37+.196*crown+.215*rim+.092*slip+.081*grain+.044*sin(44*z-7*x+38*y)
    const tone=(.742+.34*scapula+.31*tuck+.37*pull+.31*arch+.21*knot+.107*grain)*press*patina
    hide(c,i,tone,light)
  }
  g.computeVertexNormals()
  g.computeBoundingSphere()
}

function limbs(arms,lower) {
  const g=arms.geometry
  const {position:p,color:c,uv,normal:n,skinIndex,skinWeight}=g.attributes
  const parts=arms.skeleton.bones.map(b=>({
    near:b.name.endsWith(' R'),upper:b.name.startsWith('Upper'),fore:b.name.startsWith('Forearm')
  }))
  const wristIndex=arms.skeleton.bones.findIndex(b=>b.name==='Wrist R')
  for(let i=0;i<p.count;i++){
    const part=parts[skinIndex.getX(i)],{near,upper,fore}=part
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const noise=sin(26*y-33*z+6*x)*cos(34*x+14*y+27*z)
    const speck=cos(53*y+24*z-27*x)*sin(33*y+51*x+14*z)
    const up=range(n.getY(i)+.19*n.getZ(i)+.14*noise,-.224,.778)
    if(upper){
      // Deltoid rolls round the upper arm to a single point. The
      // oblique break below it opens out over the long triceps head.
      const head=y-1.548-.261*z+.044*sin(8*z+.61)
      const outside=range(abs(x),.394,.607)
      const round=bell((head-.183)*5.7)
      const cleft=bell((head+.012)*21.3)
      const bicep=bell((y-1.317)*7.7)*range(-z,.108,.386)
      const elbow=y-1.093-.312*(z+.501)
      const fold=bell((elbow+.013)*32)-.854*bell((elbow-.021)*36)
      const roll=.023*round-.017*cleft+.022*bicep+.005*fold
      p.setX(i,x+Math.sign(x)*outside*roll)
      p.setY(i,y+.016*round*range(y,1.612,1.885))
      uv.setY(i,uv.getY(i)+.017*noise+.028*round+.013*fold)
      const raised=.73*round+.49*bicep+.287*noise
      const olecranon=bell((y-1.069)*10.1)
      const shade=near?.223+.102*outside+.177*up+.15*olecranon:.281
      const tone=.707+.247*round-.321*cleft+.126*bicep+.135*fold+.163*noise+.147*speck
      hide(c,i,shade*tone,raised)
    }else if(fore){
      const crook=bell((y-1.057)*14.2)
      const shaft=bell((y-1.246)*6.4)
      const joint=y+.695*x-1.413
      const groove=bell((joint+.022)*29)-.93*bell((joint-.031)*42)
      const tendon=shaft*groove
      const side=range(-z,.472,.672)
      if(near){
        const bulge=.084*shaft*(joint+.034)*range(x,-.026,.148)
        const reach=.476-x+.646*(y-1.009)
        p.setXYZ(i,x+.69*bulge,y+bulge,z-.008*side*tendon)
        // The planted wrist is the end of the IK chain. Blend the
        // shifted forearm into it so breathing never drags the hand.
        const w=range(reach,.297,.699)
        skinIndex.setY(i,wristIndex)
        skinWeight.setXY(i,1-w,w)
        // The pad at the end of the radius flattens on the kneecap.
        // Keep the solid part of the wrist tangent through the bow.
        const dx=p.getX(i)-knee.x,dy=p.getY(i)-knee.y,dz=p.getZ(i)-knee.z
        const dist=Math.hypot(dx,dy,dz)
        if(dist<patella+.0017){
          const k=(patella+.0017)/dist
          p.setXYZ(i,knee.x+dx*k,knee.y+dy*k,knee.z+dz*k)
        }
      }
      uv.setY(i,uv.getY(i)+.016*noise-.016*tendon)
      const far=range(x,-.409,-.154)
      const shadow=near?.219+.049*side+.186*up+.155*crook:.29+.551*far
      hide(c,i,shadow*(.926-.081*crook+.12*tendon+.167*noise+.138*speck),.433+.22*noise+.226*tendon)
    }else{
      if(near){
        const dx=x-knee.x,dy=y-knee.y,dz=z-knee.z
        const r=Math.hypot(dx,dy,dz)
        // A shallow pad on the heel and the row of metacarpals. All
        // load-bearing surfaces and finger pivots stay in their bind pose.
        const unit=span.x*dx+span.y*dy+span.z*dz
        const along=palmAxis.x*dx+palmAxis.y*dy+palmAxis.z*dz
        const weight=range(r-patella,.043,.094)*range(dy,.014,.157)
        const roll=.94-.23*cos(unit*2*PI/.058)
        const crest=bell((along-.213)*13.7)+.57*bell((along-.071)*18)
        const pad=Math.min(.0033,Math.max(0,r-patella-.0006))*range(r-patella,.017,.005)
        const lift=(weight*(.004+.016*crest*roll)-pad)/r
        p.setXYZ(i,x+dx*lift,y+dy*lift,z+dz*lift)
      }else{
        // Curl the hanging digits into the palm by different amounts.
        // Fade the drift out above the first row of knuckles.
        const pull=range(z,-1.08,-1.265)
        const hang=range(y,.827,.494)*range(-z,1.014,1.1)
        p.setXYZ(i,x-hang*(.033+.049*pull),y+.037*hang*hang*pull,z+.021*hang)
      }
      if(c.getY(i)>.149)continue
      const base=near?range(y,1.325,1.548):range(y,.514,.881)
      const fold=near?bell((y-1.478+.33*(z+.704))*63):bell((y-.746-.079*x)*56)
      const knuckle=near?.23+.172*base:.262+.079*base
      hide(c,i,knuckle+.114*up-.097*fold+.08*noise+.066*speck,.31+.312*base+.197*noise)
    }
  }
  g.computeVertexNormals()
  g.computeBoundingSphere()
  // Weight gathers across the top of the tucked knee. Leave the
  // kneecap under the bearing hand unchanged so its grip stays flush.
  const {position:q,color:d,uv:chart,normal:norm}=lower.geometry.attributes
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),y=q.getY(i),z=q.getZ(i)
    if(d.getY(i)>.286*d.getX(i)){
      // The heavy wraps sit in the shade of the bent spine.
      const selvage=range(y,.42,.788)*range(z,-.212,.313)
      hide(d,i,.376+.286*selvage,.252)
    }else if(x<-.02&&z<-.301){
      const cover=range(y,1.076,1.435)*range(z,-1.016,-.778)
      const shadow=range(-z,.317,.643)
      const knee=bell((y-1.317)*14.77)
      hide(d,i,1-shadow*(.398+.307*cover-.137*knee),.317)
    }else if(x>.13&&z<.37&&y<.676){
      const high=range(y,.175,.472)
      const skin=range(x,.182,.361)*range(-z,-.306,-.019)
      const ridge=y-.431-.278*z
      const roll=bell((ridge-.058)*18)-.841*bell((ridge+.012)*27)
      const seam=bell((z+.498+.164*(x-.53))*17)
      const wear=sin(17*x-43*y-24*z)*cos(12*x+24*y-15*z)
      const turn=high*skin
      q.setY(i,y+turn*(.064+.011*roll-.007*seam))
      chart.setY(i,chart.getY(i)+turn*(.021*wear+.01*roll))
      const lit=range(norm.getY(i)+.16*wear,-.06,.811)
      const cap=bell((y-.237)*9.2)*range(-z,.387,.639)
      hide(d,i,.281+.121*high+turn*(.174*lit+.077*roll-.063*seam+.108*wear)+.157*cap,.612*high+.19*wear)
    }
  }
  lower.geometry.computeVertexNormals()
  lower.geometry.computeBoundingSphere()
}

function mask(skull) {
  const {position:p,color:c,normal:n}=skull.geometry.attributes
  for(let i=0;i<p.count;i++){
    const x=abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
    // The upper bevels of the rings catch warm light. The brown
    // growth lines already cut into each sheath stay deep inside.
    if(y>.183&&x>.141){
      const r=c.getX(i),g=c.getY(i),b=c.getZ(i)
      const up=range(n.getY(i),-.352,.817)
      const crest=range(g/r,.207,.331)
      const root=range(y,.178,.326)
      const gleam=crest*(.397+.69*up)
      const tone=.354+.193*up+.643*gleam+.122*root
      c.setXYZ(i,r*tone*1.359,g*tone*(.68+.249*up),b*tone*1.013)
      continue
    }
    const eye=bell((x-.126)*14.3)*bell((y-.016)*33)*range(-z,.122,.231)
    const lip=bell((y+.226)*83)*range(-z,.244,.351)
    const brow=bell((y-.082-.332*(x-.121))*64)*range(-z,.073,.197)
    const cheek=bell((y+.074-.428*(x-.109))*43)*range(x,.036,.154)
    const cut=bell((x-.112+.187*(y+.15))*67)*range(-y,.092,.157)
    const nose=range(-z,.29,.378)*range(-y,.218,.131)
    if(c.getY(i)>.154)continue
    const light=.29+.378*brow+.314*nose+.237*cheek
    hide(c,i,.527+.481*brow+.462*cheek+.386*lip+.308*nose-.298*eye-.273*cut,light)
  }
}

export function hermit(parent,mat,site) {
  const root=joint(parent,'The horned penitent',site.x,site.y,site.z)
  root.rotation.y=PI*.87
  root.position.z-=.655
  settleShade(root,[
    [.023,.024,.202,.806,.661,1.116],[.457,.026,.419,.245,.56,.916],
    [.523,.029,-.224,.343,.641,1.073,-.23],[.576,.024,-.565,.253,.298,.889],
    [-.213,.018,-1.073,.222,.342,1.008]
  ])
  const body=penitentBody(root,mat)
  const arms=penitentArms(root,mat)
  const {skull,expression}=penitentMask(root,mat)
  shoulders(body)
  limbs(root.getObjectByName('Meditation'),root.getObjectByName('Folded limbs'))
  mask(skull)
  let lift=0,release=0
  let attention=0,turn=-.09,gaze=0,voice=0,age=10,previous=0
  function update(t,dt,player,answer=0) {
    const dx=player.x-site.x,dz=player.z-site.z,d=Math.hypot(dx,dz)
    root.visible=d<62
    if(!root.visible)return
    if(answer>.001&&(previous<=.001||previous-answer>.37))age=0
    age+=dt
    previous=answer
    const target=Math.atan2(-dx-.311,-dz+.062)-root.rotation.y
    const bearing=Math.atan2(sin(target),cos(target))
    const visible=range(abs(bearing),2.194,1.09)
    attention=damp(attention,range(d,7.3,2.77)*visible,2.79,dt)
    voice=damp(voice,answer,8.937,dt)
    gaze=damp(gaze,clamp(bearing,-.782,.782),11.713,dt)
    turn=damp(turn,-.091+attention*clamp(.56*(gaze+.091),-.284,.279),2.16+voice*2.413,dt)
    const bow=range(age,.059,.44)*(1-range(age,.471,1.068))
    const breath=.015*sin(t*1.216)+.004*cos(t*2.17+.4)
    body.scale.set(1+.281*breath,1+.469*breath,1+.317*breath)
    body.rotation.x=-.0112*bow+.0054*voice
    lift=damp(lift,range(age,.536,1.174)*(1-range(age,1.907,3.231)),7.671,dt)
    release=damp(release,range(age,.627,1.391)*(1-range(age,1.856,2.944)),7.1,dt)
    arms(t,body,lift,release,bow)
    skull.position.set(0,2.189-.016*bow+.014*voice,-.781)
      .multiply(body.scale).applyQuaternion(body.quaternion)
    skull.rotation.x=-.127+.022*sin(t*.852)+voice*(.132-.027*sin(3.78*t))-.127*bow
    skull.rotation.y=turn+.012*sin(.714*t)
    skull.rotation.z=.014*sin(t*.796)+.031*voice
    const blink=pow(Math.max(0,cos(1.249*t+.48*sin(t*.811)-2.137)),157)
    expression[0]=voice*range(age,.338,.73)*clamp(.427+.321*sin(13.771*t)+.174*sin(20.49*t))
    expression[1]=pow(Math.max(0,cos(1.65*t)),31)*.612+.371*bow
    expression[2]=clamp(Math.max(blink,.141*(1-attention)+.954*bow))
    expression[3]=clamp((turn-gaze)*2.41,-1,1)*attention
    expression[4]=-.814+.553*attention+.15*voice-.11*bow
    expression[5]=.41*sin(1.913*t)+.113*cos(t*2.78)+.719*bow-.273*voice
  }
  return {root,update}
}
