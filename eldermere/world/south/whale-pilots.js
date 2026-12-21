import * as THREE from 'three'
import {Carving,glaze,clamp,ease,section,tau,bead,binding,skin,mobile} from './whale-cut.js'

const {sin,cos,abs}=Math
const fin=[
 [0,.604,-.718,.169,.031],[.193,.571,-.667,.141,.039],
 [.327,.47,-.598,.091,.046],[.524,.361,-.483,.041,.052],
 [.711,.207,-.451,.034,.038],[1.06,-.089,-.519,.029,.041],
 [1.321,-.421,-.661,.021,.179],[1.477,-.779,-.807,.009,.263]]
const oldGold=0xe5bd7f,silver=0xe6ecd6,midnight=0x235473

function ray(b,k){
  const edge=k%3===1?oldGold:silver
  for(let s of [-1,1]){
    b.surface(midnight,9,10,(u,v)=>{
      const [z,a,d,w,h]=section(fin,1.477*v)
      const c=cos(tau*u),n=sin(tau*u),f=.5+.5*c
      const x=d+(a-d)*f
      const y=h+w*n+.126*v*c
      const pale=ease(.246,-.484,n)+.126*cos(u*11+3*v)
      const dye=glaze(midnight,edge,clamp(pale+.78*ease(.421,1,c)+.41*ease(.79,1,v)))
      return [x,y,s*z,.867+.19*c+.241*sin(v*23),4+u,v,dye]
    },s<0)
    b.tube([[.387,.103,s*.226,.089],[.537,.103,s*.199,.071],[.787,.198,s*.186,.058],[.998,.216,s*.271,.001]],silver,5)
    bead(b,[.492,.111,s*.244],.061,.047,.057,0x252635,5,3)
    for(let j=0;j<3;j++){
      const x=.353-.117*j
      b.triangle([x,-.092,.123*s],[x-.108,-.052,.34*s],[x-.047,-.089,.139*s],midnight)
    }
  }
  b.tube([[-.443,.031,0,.106],[-.901,.039,.021,.043],[-1.43,.118,.196,.031],
    [-1.688,.246,.208,.046],[-1.872,.31,.147,.006]],oldGold,5)
}

// These are rays of the lower air. The little ones take the lead in the
// dive, while a second group trails the watchfire above the tail.
const shoal=[
  [18.84,4.42,-4.18,.683],[21.76,3.719,-1.178,.824],
  [19.361,1.42,-6.26,.46],[22.378,6.84,1.714,.591],
  [16.27,5.65,3.677,.501],
  [-15.943,6.862,-3.479,.901],[-13.168,8.944,-7.392,.702],
  [-18.833,10.827,-4.416,.484],[-16.428,11.733,-8.367,.541]
]

export function pilots(studio,whale){
  const b=new Carving(),bones=[],ends=[]
  for(let i=0;i<shoal.length;i++){
    const core=new THREE.Bone(),a=new THREE.Bone(),c=new THREE.Bone()
    core.add(a,c)
    core.name='Manta '+(i+1)
    bones.push(a,core,c)
    ray(b,i)
    ends.push(b.count)
  }
  const g=b.geometry()
  binding(g,bones,(j,x,y,z)=>ends.findIndex(k=>j<k)*3+1+Math.sign(z)*ease(.214,1.106,abs(z)))
  const mat=studio.material('whale-pilots',{kind:'cloth',side:THREE.DoubleSide,hatch:.859,scale:.771,
    emissive:0x8fc2d2,emissiveIntensity:.088})
  const mesh=skin(g,mat,bones,33)
  mobile(studio,whale,mesh,'Pilots of the shoal',143,false,36)
  return (time,pass,turn)=>{
    for(let i=0;i<shoal.length;i++){
      const [x,y,z,size]=shoal[i],lead=i<5
      const root=bones[3*i+1],t=time*.437+pass+i*2.268
      const q=2.121*time+pass*1.4+i*2.47
      const glide=.541+.459*sin(t)
      const drop=turn*(lead?2.83:1.23)
      root.position.set(x+1.44*sin(t)+.5*cos(t*1.51),
        y+.814*cos(t*1.27)+.237*sin(q)-drop,
        z+1.789*sin(t*.74)-turn*(lead?2.23:-1.321))
      root.scale.setScalar(size)
      root.rotation.set(.587*sin(t*.83)+.133*sin(q-.56),-.171*cos(t*.75)+.076*sin(q)+.377*turn,
        -.193*sin(t*1.27)+.121*cos(q-1))
      const stroke=(.103+.693*glide)*cos(q)+.29
      bones[3*i].rotation.x=stroke
      bones[3*i+2].rotation.x=-stroke
    }
  }
}
