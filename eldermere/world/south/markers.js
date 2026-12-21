import {Carving} from '../carve.js'
import {path,zone} from './chart.js'
import {wayarms} from './markers-signs.js'
import {carveKeeper} from './markers-stone.js'

const {sin,cos,abs}=Math
// Bearings follow the first stretch of each branch, not a straight line to
// the distant monument. Angles start at south (+Z), positive towards +X.
// A fourth small seal on the ascending branch points towards the moon.
const stations=[
  {name:'The toll of a single tear',x:-7.99,z:91.37,yaw:2.581,figure:0,
    arms:[['king',-1.17],['willow',1.077],['drowned',-.128]]},
  {name:'Saint of the hollow ribs',x:-99.47,z:256.57,yaw:-1.041,figure:1,
    arms:[['king',-2.214],['drowned',1.247],['wyrm',-.211],['moon',.765]]},
  {name:'The widow of the sound',x:103.64,z:272.16,yaw:2.388,figure:2,
    arms:[['willow',1.875],['drowned',-1.775],['whale',.942],['moon',-1.026]]},
  {name:'The keeper of lost stars',x:-5.84,z:378.62,yaw:2.561,figure:3,
    arms:[['wyrm',-1.513],['whale',1.705],['moon',.282]]}
]

export function makePlace({land,studio,nav,camera}) {
  const glass=studio.material('markers-oil',{kind:'gold',side:2,hatch:.61,emissive:0xff8229,emissiveIntensity:.86})
  const vanes=[]
  for(const place of stations){
    const {x,z,yaw,figure,name}=place
    if(path(x,z)<6.92||zone(x,z).d<49||(nav.clear&&!nav.clear(x,z,1.41)))continue
    const y=land.heightAt(x,z)
    const parts={stone:new Carving(),gilt:new Carving(),light:new Carving(),arms:new Carving(),cloth:new Carving()}
    carveKeeper(parts,place)
    const {top,base,step}=wayarms(parts,place)
    function placeBatch(key,material,range,cast,label,turn=yaw){
      const shape=parts[key]
      if(!shape.count)return null
      const p=shape.p,c=cos(turn),s=sin(turn)
      for(let k=0;k<p.length;k+=3){
        const a=p[k],b=p[k+2]
        p[k]=x+a*c+b*s
        p[k+1]+=y
        p[k+2]=z+b*c-a*s
      }
      return studio.mount(shape,material,name+' · '+label,range,cast)
    }
    placeBatch('stone','stonework',169,true,'votive stone')
    placeBatch('gilt','gold',81,false,'pierced brass')
    placeBatch('light',glass,92,false,'oil light')
    const vane=placeBatch('arms','gold',157,true,'the roads',0)
    const tails=placeBatch('cloth','cloth',74,false,'pilgrim bands',0)
    nav.trunk(x,z,.948,4.061,y-1.15)
    nav.trunk(x,z,.403,top-2.74,y+2.74,true)
    for(const [i,[,a]] of place.arms.entries()){
      const level=base+step*i
      nav.trunk(x+1.46*sin(a),z+1.46*cos(a),.739,1.03,y+level-.474,true)
    }
    vanes.push({vane,tails,x,z,phase:figure*2.386+.721})
  }
  // The heavy iron fingers move only through the play in the collar.
  // A gust moves the loose ends through a slightly larger arc. Both turn
  // round the spindle, leaving the hems sewn to the upright in place.
  function turn(mesh,x,z,a){
    if(!mesh?.visible)return
    const c=cos(a),s=sin(a)
    mesh.matrix.makeRotationY(a).setPosition(x*(1-c)-z*s,0,z*(1-c)+x*s)
    mesh.matrixWorldNeedsUpdate=true
  }
  studio.flows.push((dt,t)=>{
    const eye=camera.position
    for(let i=0;i<vanes.length;i++){
      const {vane,tails,x,z,phase}=vanes[i]
      if(abs(eye.x-x)>54||abs(eye.z-z)>54)continue
      const gust=sin(.937*t+phase)+.26*sin(2.19*t+.71*phase)
      turn(vane,x,z,.012*gust)
      turn(tails,x,z,.081*gust+.019*sin(3.16*t+phase))
      glass.emissiveIntensity=.87+.066*cos(6.22*t+phase)+.041*sin(13.64*t+phase)
    }
  })
}
