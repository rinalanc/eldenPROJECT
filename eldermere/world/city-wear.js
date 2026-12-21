import {random, mix} from './land.js'
import {glaze} from './carve.js'

// A single stair stone, running uphill towards -Z. The two ends follow
// the turn of the road. Wear only lowers the nose, leaving the back
// of the tread at walking height. Each edge chips in a different place.
export function tread(out,a,b,y,z,depth,height,tint,seed,light=1,drift=0,wear=1) {
  const rnd=random(seed+25731)
  const width=b-a, apron=Math.min(.066,height*.33)
  const k=rnd(.22,.78), nick=Math.min(.11/width,.093)
  const bite=rnd(.015,.091)*wear
  const nose=rnd(.009,.027), tilt=rnd(-.009,.009)
  // Narrow coping blocks and the long causeway use fewer stations.
  // Keep the middle three at the actual break for a sharp chipped edge.
  const plain=wear<.73||width<.642
  const stations=plain?[0,k-nick,k,k+nick,1]:[0,.061,k-nick,k,k+nick,.935,1]
  const chipped=rnd()<.38
  const skin=glaze(tint,0xcbb383,rnd(.11,.47))
  const base=out.count
  const n=plain?5:6
  for(let j=0;j<stations.length;j++) {
    const f=stations[j],x=mix(a,b,f)
    const flank=j===0||j===stations.length-1
    const notch=f===k?1:f===k-nick?.32:f===k+nick?.19:0
    const chip=flank?rnd(.36,.88):notch
    const loss=bite*chip
    const recede=loss+nose+rnd(-.009,.009)
    const drop=rnd(.002,.007)+.011*f*(1-f)*wear+Math.min(.028,.37*loss)
    const top=y+tilt*(f-.5)-drop
    const lamp=light*rnd(.89,1.06)*(1-.28*chip)
    const p=(h,d,l,c=tint)=>out.vertex(x+drift*d/depth,h,z-d,c,l*lamp)
    p(y-height,.048+.39*loss,.23)
    if(!plain)p(top-apron-.013,.037+.43*loss,.49)
    p(top-apron,.008+.78*recede,.73)
    p(top-.014,recede,chipped&&notch===1?.59:.97,skin)
    p(top,recede+.023+.17*loss,1.17,skin)
    p(y-.003,depth,.66)
    if(j===0)continue
    const start=base+n*(j-1)
    for(let i=start;i<start+n-1;i++){
      out.f.push(i,i+n,i+1,i+1,i+n,i+n+1)
    }
  }
  // Close the joints as well as the front. The deep returns matter when
  // looking back down the long causeway from the top of a parapet.
  for(const end of [0,stations.length-1]){
    const u=base+end*n
    const v=out.vertex((end?b:a)+drift,y-height,z-depth,tint,.23*light)
    for(let j=u;j<u+n-1;j++){
      if(end)out.f.push(j,j+1,v)
      else out.f.push(j+1,j,v)
    }
  }
}
