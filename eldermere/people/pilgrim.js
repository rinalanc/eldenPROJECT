import { traveler } from './traveler.js'
import { shapes, range, clamp } from './etch.js'
import { handbell } from './traveler-creel.js'
import { Cut } from './traveler-cut.js'
import { basket, straps, legParts, contactBoot } from './pilgrim-wallet.js'
import { cloak, overSkirt, sleeveParts, shoulderFit } from './pilgrim-vestment.js'
import { face } from './pilgrim-votive.js'

const habit={
  sleeveParts, overSkirt, legParts, basket, handbell, straps,
  headName:'The votive hood',packName:'The pilgrim’s wallet',width:1.003,carry:.194
}

// When a bound skin supplies the costume, keep a vertex at each hidden
// pivot for the motion channels. There are no drawn faces. The contact
// boots, grip poses and all carried pieces use the original geometry.
function pivot(cut=new Cut()){
  cut.p.push(0,0,0)
  cut.c.push(1,1,1)
  cut.uv.push(0,0)
  return cut
}
const fitted={
  ...habit,
  face:pivot,
  cloak:b=>{pivot(b);return [0,0,0,0]},
  sleeveParts:()=>({upper:pivot(),cuff:pivot()}),
  overSkirt:()=>pivot(),
  legParts:s=>({thigh:pivot(),shin:pivot(),boot:contactBoot(s)})
}

export function pilgrim(parent,mat,pivotsOnly=false) {
  let tail=[0,0],edge=[0,0,0,0]
  const hero=traveler(parent,mat,pivotsOnly?fitted:{
    ...habit,
    face:b=>(tail=face(b)),
    cloak:b=>(edge=cloak(b))
  })
  const vest=hero.root.getObjectByName('Traveling cloak')
  const arms=vest.parent.children.filter(o=>o.name==='Sleeve')
  const drape=shoulderFit(vest,arms,edge)
  if(!pivotsOnly)hero.root.traverse(piece=>{
    if(piece.name!=='Chamois glove'&&piece.name!=='Wrist binding')return
    const tint=piece.geometry.attributes.color.array
    for(let i=0;i<tint.length;i+=3){
      tint[i]*=.48
      tint[i+1]*=.43
      tint[i+2]*=.46
    }
  })
  // Only the loose hood end follows the wind. Borrow the forces already
  // integrated for the two coat panels. The metal eye and seam move as one.
  const hem=hero.root.getObjectByName('Vented skirts').morphTargetInfluences
  const [start,end]=tail
  const fold=(y,i)=>i<start||i>=end?0:range(y,.145,-.223)
  const weights=shapes(hero.head,
    (x,y,z,i)=>{const w=fold(y,i)
      return [.071*w,.018*w,-.016*w]},
    (x,y,z,i)=>{const w=fold(y,i)
      return [.011*w,.043*w*w,.091*w]},
    (x,y,z,i)=>{const w=fold(y,i)
      return [.012*w,.011*w,-.029*w]})
  const pose=hero.pose
  hero.pose=function(...args){
    pose(...args)
    drape()
    weights[0]=clamp(.72*hem[3]-.174*hem[0]+.087*hem[5],-1,1)
    weights[1]=clamp(.53*hem[4]+.72*hem[1]+.14*hem[2],-.076,1.16)
    weights[2]=clamp(.61*hem[5]-.136*hem[3],-1,1)
  }
  return hero
}
