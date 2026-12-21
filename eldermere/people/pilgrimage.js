import {vec,damp,delta,range,mix,clamp} from './etch.js'

// Third-person, with an offset shoulder and more air above the skyline.
// Entries are lateral offset, boom length, elevation, up-angle, lens,
// close angle, close lens and length of the response.
const compositions={
 king:[5.12,13.95,2.42,.205,49.8,.328,58,8.4],
 willow:[-5.55,18.26,3.01,.322,58.9,.36,63,13.6],
 drowned:[-4.12,13.3,3.22,.152,49.2,.219,54,9],
 wyrm:[-4.42,15.31,2.31,.254,51.4,.38,62,8.4],
 // Leave a strip of flowers beneath Rowan's hooves as the boat comes
 // into view. Keep the sky above him when it pitches up to answer.
 whale:[-4.9,14.55,2.46,.274,58.9,.364,69.8,14.2],
 moon:[7.84,13.96,1.49,.238,45.2,.406,62,9.1],
}
const {sin,cos,hypot,atan2,abs,max,min}=Math
export function approachLens(south,clearance) {
 const center=vec(),follow=vec(),aim=vec(),forward=vec(),screen=vec(),axis=vec()
 let mixIn=0,arm=0,fov=48,prior=null,held=false,answer=0
 function reset(){held=false;answer=0;mixIn=0;arm=0;prior=null}
 function look(){held=true}
 function cancel(){held=false}
 function compose(camera,target,p,seat,orbit,pitch,dt,snap,manual,zoom,drag,style,focus) {
   if(!south||p.z<60){reset();return}
   const c=south.zone(p.x,p.z)
   const framing=compositions[c.id], dx=p.x-c.x,dz=p.z-c.z
   const heading=atan2(dx,dz)
   const r=abs(delta(heading,orbit)),a=abs(delta(orbit,Math.PI))
   const active=south.activity()
   const calling=active.called===c.id&&active.time<framing[7]&&held
   if(!calling)held=false
   // Keep the last lift as a decaying weight. A player taking the reins
   // mid-answer must not jump from an overhead whale to the road.
   if(calling)answer=1
   else answer=active.called===c.id?max(0,answer-dt/.794):0
   const attention=range(answer,0,1)*range(active.time,0,.412)*range(active.time,framing[7],framing[7]-.81)
   const onRoad=range(dz,-78,-42)*range(dz,1,-11)*range(abs(dx),28,10)
   const centered=range(a,.99,.27)*range(r,1.24,.26)
   const weight=calling?range(r,2.1,.3):onRoad*centered*range(manual,1.86,.37)*range(Math.abs(zoom),4.5,.01)
   if(snap)mixIn=weight
   else mixIn=damp(mixIn,weight,calling?3.16:weight>mixIn?2.67:4.31,dt)
   if(mixIn<.001){arm=0;return}
   if(prior!==c.id)arm=0
   prior=c.id
   const tall=range(camera.aspect,1.4,.55)
   // The Cinder Spire and the Whale Road need room for a moving
   // silhouette on narrow phone screens. Ease the extra width out as
   // the creature closes the distance and the lens follows its face.
   const broad=c.id==='whale'||c.id==='wyrm'
   const paper=broad?range(camera.aspect,.888,.47):0
   const start=range(dz,-30,-10)
   const wings=paper*(1-attention*range(active.time,.5,2.9)*range(active.time,framing[7],framing[7]-2.74))
   const full=wings*range(camera.aspect,.78,.491)
   const facing=range(a,1.46,.12)
   const soul=c.id==='willow'?attention*range(active.time,5.6,9.44)*range(active.time,13.39,10.79):0
   const dxSide=framing[0]*(1-.56*tall)*mix(.82,1,start)*(1+.26*full)
   const span=framing[1]+zoom+start*.98+tall*1.7+2.3*wings-11.42*full-5.48*soul
   const y=framing[2]-.27*(1-seat)+.203*start+1.61*full
   const angle=orbit+delta(orbit,Math.PI)*.423*facing
   const side=dxSide+clamp(dx*.173,-1.03,1.03)
   const sx=sin(angle),cz=cos(angle)
   center.copy(p)
   center.y+=1.4+seat*.58
   follow.set(p.x+sx*span-cz*side,p.y+y,p.z+cz*span+sx*side)
   let dist=follow.distanceTo(center)
   let safe=min(dist,clearance(center,follow))
   if(snap||!arm)arm=safe
   arm=min(safe,damp(arm,safe,3.7,dt))
   // Avoid implausible shoulder sweeps when a tree pinches the route.
   const w=mixIn*range(arm,2.8,7.31)
   if(w<.001)return
   let bearing=angle+delta(angle,atan2(follow.x-c.x,follow.z-c.z-10))*(.71+.20*attention)+(c.id==='wyrm'?-.014:.009)*full
   const approach=mix(framing[3],framing[5],start)
   const overhead=c.id==='whale'?attention*range(active.time,1.22,5.8)*range(active.time,12.5,8.6):0
   // A portrait frame can hold the whole animal on the approach, but on
   // the near pass turn gently with the eye. The head is in world space.
   const turn=overhead*range(camera.aspect,1.21,.57)
   if(turn>0&&south.models.whale?.head){
     const head=south.models.whale.head
     const nose=atan2(follow.x-head.x,follow.z-head.z)
     bearing+=turn*.724*clamp(delta(bearing,nose),-.838,.838)
   }
   const elevation=approach+.027*tall-.098*full-.117*soul+.312*overhead+.121*turn
   forward.set(-sin(bearing)*cos(elevation),sin(elevation),-cos(bearing)*cos(elevation))
   follow.lerp(center,1-arm/dist)
   axis.subVectors(target,camera.position).normalize()
   screen.lerpVectors(camera.position,follow,w)
   const test=clearance(center,screen)
   if(test<screen.distanceTo(center))screen.lerp(center,1-test/screen.distanceTo(center))
   camera.position.copy(screen)
   aim.lerpVectors(axis,forward,w).normalize()
   target.copy(screen).addScaledVector(aim,8)
   const portrait=(c.id==='whale'?19.8:26.5)*wings+15.66*full
   fov=min(111.5,mix(framing[4],framing[6],start)+tall*14.2+portrait-7.8*soul)
   return {weight:w,fov}
 }
 return {reset,look,cancel,compose}
}
