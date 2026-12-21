import { clamp, range, shapes, vec } from './etch.js'
import { fitHood, cowlSeams } from './pilgrim-cowl.js'
import { spring } from './drape.js'
import { shoulderStrap } from './pilgrim-wallet.js'

const { abs, sin, cos, hypot, max } = Math

// Cut the bound cloth once, before skinning. Keep the scan's seam
// duplicates coincident and its UVs, wrist, boots, mask and clasp intact.
// The hood, veil and turned edge stay with the original moving skin.
function tailoring(x,y,z,out) {
  const side=abs(x)
  if(y<.766){
    // Riding breeches gather above the boot. Ease the sides with the
    // calf, holding both ankles fixed for the stirrup and tread solver.
    const block=range(y,.185,.286)*range(y,.766,.682)
    const knee=range(y,.336,.462)*range(y,.739,.555)
    const back=range(z,-.084,.047)
    const mid=.154-.067*range(y,.214,.812)
    const tuck=sin(64*y+17*z+4*x)+.47*cos(39*y-11*x+6*z)
    const roll=.007*block*range(y,.424,.538)*range(y,.718,.569)
    const gain=block*(.174+.051*knee+.048*tuck)
    return out.set(x+Math.sign(x)*(side-mid)*gain,
      y+roll*(.29+back)*tuck, z+(z-.039+.039*range(y,.276,.563))*gain+roll*back)
  }
  if(y>1.526)return fitHood(x,y,z,out)
  // The mantle can stand out from the shoulder, but the sleeves turn
  // about the elbows. Fade the sideways flare over the bend, retaining
  // the round folds in depth. The right hinge sits 16 mm farther out
  // in this scan, so that sleeve needs a little more room on the right.
  const upper=range(y,1.041,1.235)*range(y,1.526,1.414)
  const shoulder=upper*range(side,.079,.268)
  const elbow=range(y,1.038,1.143)*range(y,1.317,1.196)*range(side,.257,.342)
  const pleat=sin(33*x+2.3*y+8*z)+.43*cos(51*x-11*y+12*z)
  const turn=range(z,-.116,.078)
  const cap=shoulder*(.052+.01*pleat+.012*turn)+.022*elbow
  const skirt=range(y,.766,.886)*range(y,1.314,1.028)*range(side,.314,.193)
  const fold=skirt*(.143+.041*pleat)
  const sleeve=range(side,.142,.218)*range(y,1.011,1.098)*range(y,1.389,1.228)
  // The belt draws the flaps in under a passing cuff. Keep the
  // weight at the hem, and tuck the side with the purse a bit more.
  const belt=range(side,.088,.194)*range(y,.796,.92)*range(y,1.166,1.035)
  const flare=1-(x<0?.93:.688)*sleeve
  // The back corner hangs over the arm. Carry less padding here so
  // it rolls off the shoulder when the elbow swings behind the body.
  const fall=range(z,.044,.139)*range(side,.144,.245)*range(y,1.224,1.32)*range(y,1.468,1.369)
  return out.set(x+(Math.sign(x)*cap+x*fold*(1-(x<0?.48:.64)*belt))*flare,
    y+shoulder*(.013+.004*pleat-.011*fall)-.017*skirt*turn,
    z+shoulder*(.142*z*(1-fall)+.005*pleat)+elbow*(z-.032)*.216+fold*z*.547)
}

function fitCloth(geometry) {
  const {position:p,normal:n}=geometry.attributes
  const settleHood=cowlSeams(geometry)
  const at=vec(),a=vec(),b=vec(),c=vec(),up=vec(),cross=vec()
  // Transform the authored normals by the cofactor of the local change.
  // Rebuilding them per UV island would leave a split along the seams.
  const d=.00032
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(y<=.185||y<1.038&&abs(x)>.314)continue
    tailoring(x,y,z,at)
    if(x===at.x&&y===at.y&&z===at.z)continue
    tailoring(x+d,y,z,a).sub(at)
    tailoring(x,y+d,z,b).sub(at)
    tailoring(x,y,z+d,c).sub(at)
    up.crossVectors(b,c).multiplyScalar(n.getX(i))
      .addScaledVector(cross.crossVectors(c,a),n.getY(i))
      .addScaledVector(cross.crossVectors(a,b),n.getZ(i)).normalize()
    n.setXYZ(i,up.x,up.y,up.z)
    p.setXYZ(i,at.x,at.y,at.z)
  }
  settleHood?.()
  p.needsUpdate=n.needsUpdate=true
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
}

// Select the outer flaps in bind space. The scan is one continuous skin
// with many separate UV islands. Equal positions must receive exactly
// equal offsets, including along the embroidery and both sides of a seam.
export function pilgrimDrape(hero,mesh,limbs,index,gloves) {
  if(!mesh.userData.points||mesh.geometry.morphAttributes.position)return
  const cloth=name=>hero.root.getObjectByName(name)?.morphTargetInfluences
  const wool=cloth('Vented skirts'),yoke=cloth('Traveling cloak'),tabs=cloth('Loose harness ends')
  if(!wool||!yoke||!tabs)return
  const skirt=(x,y,z)=>range(y,.707,.74)*range(y,1.035,.799)*range(abs(x),.28,.242)*
    range(hypot(x/.211,(z-.016)/.146),.815,1.084)
  const cape=(x,y,z)=>range(y,1.226,1.274)*range(y,1.479,1.279)*
    range(hypot(x/.268,(z-.022)/.154),.833,1.052)*range(abs(x),.344,.297)*
    max(range(z,-.088,.039),range(abs(x),.049,.127))
  const tail=(x,y,z)=>range(x,-.086,-.162)*range(y,1.616,1.663)*range(y,1.796,1.71)*
    range(z,-.016,.017)*range(z,.091,.051)
  const sleeve=s=>(x,y,z)=>{
    const w=cape(x,y,z)*range(s*x,.061,.267)
    return [s*.014*w,.038*w,-w*(.011+.051*z)]
  }
  // The last two phalanges curl in after the knuckles turn. Work in
  // each glove's own bind frame so the left and right fingertips close
  // about the brass shaft even on this asymmetric scan.
  const {skinIndex,skinWeight}=mesh.geometry.attributes
  const close=i=>{
    const {Hand,Fingers,side}=limbs[i]
    const id=index[Fingers.name],inverse=Hand.bind.clone().invert()
    const p=vec(),d=vec()
    return (x,y,z,n)=>{
      if(y>.892||y<.728||x*side<.318)return [0,0,0]
      let w=0
      for(let j=0;j<4;j++)if(skinIndex.getComponent(n,j)===id)w+=skinWeight.getComponent(n,j)
      if(!w)return [0,0,0]
      p.set(x,y,z).sub(Hand.rest).applyQuaternion(inverse)
      const knuckle=.16-.146*abs(p.z)
      const bend=-side*1.067*range(-p.y,knuckle-.021,knuckle+.027)
      const a=sin(bend),b=cos(bend)-1
      d.set(p.x*b-(p.y+knuckle)*a,p.x*a+(p.y+knuckle)*b,0)
      return d.applyQuaternion(Hand.bind).multiplyScalar(w).toArray()
    }
  }
  const fold=shapes(mesh,
    (x,y,z)=>{
      const w=skirt(x,y,z)
      return [(.016+.067*z)*w,.033*x*w,-.096*x*w]
    },
    (x,y,z)=>{
      const w=skirt(x,y,z),rear=range(z,-.139,.131)
      const c=cape(x,y,z)*range(z,-.021,.167)
      return [x*(.05*w+.017*c),(.009+.013*rear)*w+.006*c,
        (-.012+.047*rear)*w+.009*c]
    },
    (x,y,z)=>{
      const w=skirt(x,y,z)+.61*cape(x,y,z),t=tail(x,y,z)
      const ripple=sin(x*32+z*18+y*11),curl=cos(x*23-z*28)
      return [.003*w*curl+.006*t,.007*w*ripple+.011*t,.011*w*curl+.017*t]
    },
    sleeve(-1),sleeve(1),
    (x,y,z)=>{
      const w=cape(x,y,z),t=tail(x,y,z)
      return [.019*w+.018*t,.025*x*w-.013*t,-.049*x*w+.009*t]
    },
    (x,y,z)=>{
      const bag=range(x,.086,.139)*range(x,.27,.211)*range(z,-.057,-.132)*
        range(y,.911,.967)*range(y,1.079,1.004)
      const bell=range(abs(x-.077),.054,.021)*range(z,-.128,-.166)*
        range(y,.933,.975)*range(y,1.067,1.004)
      return [.009*bag+.016*bell,.004*bag+.002*bell,-.007*bag-.005*bell]
    },
    (x,y,z)=>{
      // The diagonal baldric follows the hand. Pin both ends under the
      // brooch and belt and let the centre of the leather bow out a little.
      const band=range(abs(x-.715*(1.281-y)),.063,.019)*range(z,-.082,-.126)*
        range(y,1.073,1.196)*range(y,1.38,1.29)
      return [.005*band,-.012*band,-.014*band]
    },close(0),close(1),
    (x,y,z)=>{
      // The centre seam is weighted to both thighs. Gather its slack
      // against the seat as the legs open around the saddle.
      const w=range(abs(x),.093,.029)*range(y,.594,.712)*
        range(y,.897,.788)*range(abs(z-.012),.105,.041)
      return [.03*clamp(x/.031,-1,1)*w,.064*w,0]
    })
  fitCloth(mesh.geometry)
  const support=shoulderStrap(hero)
  const hood=spring(12.6,.491),purse=spring(16.7,.479),tug=spring(22.1,.72)
  return (dt,seat)=>{
    support()
    const air=.43*wool[3]+.57*yoke[2]
    fold[0]=clamp(.62*wool[0]+.91*wool[3],-1.18,1.18)
    fold[1]=clamp(.77*wool[1]+.63*wool[4]+.26*seat,-.19,1.12)
    fold[2]=clamp(.52*wool[5]+.64*yoke[6]+.27*yoke[3],-1.15,1.15)
    fold[3]=.43*yoke[0]+.57*(yoke[7]??yoke[0])
    fold[4]=.43*yoke[1]+.57*(yoke[8]??yoke[1])
    fold[5]=clamp(hood(air+.37*yoke[4]-.17*yoke[5],dt),-1.09,1.09)
    fold[6]=clamp(purse(.63*tabs[1]+.37*yoke[4]+.41*yoke[5],dt),-1.19,1.19)
    fold[7]=tug(hero.motion.strap??0,dt)
    for(let i=0;i<2;i++){
      const grip=gloves[i]?.morphTargetInfluences
      fold[8+i]=grip?clamp(.089+.92*range(grip[1],.373,.961)-.43*grip[0]):0
    }
    const ride=hero.motion.ride
    fold[10]=ride?.saddle?.flight?0:seat*range(ride?.progress??seat,.762,.906)
  }
}
