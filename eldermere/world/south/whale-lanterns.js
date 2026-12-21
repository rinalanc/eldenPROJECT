import * as THREE from 'three'
import {Carving,carving,cord,ring,bead,binding,skin,mobile,tau,glaze} from './whale-cut.js'
import {rail} from './whale-borough.js'

const {cos,sin,PI}=Math
const iron=0x41383a,metal=0x9c683b,brass=0xeca95b,cedar=0x64413a,saffron=0xffb952

// Seven blown panes between bronze ribs. The answering lamp by the
// sounding post uses the same workshop's crown and copper finial.
export function lamp(b,glass,x,y,z,r) {
  const turn=(rows,dye)=>b.turn(x,z,rows.map(([h,w,l=1])=>[y+r*h,r*w,l]),dye,14)
  turn([[-1.818,.089],[-1.59,.16],[-1.417,.298],[-1.332,.446],[-1.14,.486],[-.909,.754]],iron)
  turn([[-1.44,.269],[-1.349,.47],[-1.267,.463]],metal)
  turn([[-1.062,.59],[-.979,.732],[-.906,.789],[-.83,.708]],brass)
  const panes=[[-.973,.574,.15],[-.816,.719,.42],[-.533,.86,.72],
    [-.248,.931,1],[.073,.91,.91],[.489,.763,.74],[.827,.56,.29]]
  glass.surface(saffron,14,panes.length-1,(u,v,i,j)=>{
    const [h,w,hot]=panes[j],a=u*tau,swell=i%2?1:.979
    return [x+sin(a)*r*w*swell,y+r*h,z+cos(a)*r*w*swell,
      (.56+.77*hot)*(.967+.089*sin(3*a)+.117*(i%2)),u,v,glaze(0xcd4422,0xffda78,hot)]
  })
  turn([[.671,.612],[.763,.878],[.901,.842],[1.012,.569],[1.18,.359],[1.406,.221]],iron)
  turn([[.741,.844],[.817,.913],[.909,.855],[.946,.691]],brass)
  turn([[-.304,.891],[-.235,.983],[-.16,.915]],metal)
  turn([[1.273,.276],[1.354,.333],[1.44,.264],[1.588,.126],[1.86,.082]],metal)
  for(let j=0;j<7;j++){
    const a=tau*j/7,s=sin(a)*r,c=cos(a)*r
    b.tube([[x+.666*s,y-.981*r,z+.666*c,.061*r],
      [x+.88*s,y-.55*r,z+.88*c,.053*r],
      [x+.949*s,y-.241*r,z+.949*c,.081*r],
      [x+.913*s,y+.105*r,z+.913*c,.056*r],
      [x+.772*s,y+.492*r,z+.772*c,.053*r],
      [x+.63*s,y+.815*r,z+.63*c,.071*r]],metal,5)
    b.tube([[x+.827*s,y+.863*r,z+.827*c,.059*r],
      [x+.47*s,y+1.103*r,z+.47*c,.048*r],
      [x+.241*s,y+1.374*r,z+.241*c,.035*r]],metal,4)
  }
  ring(b,[x,y+1.86*r,z],r*.181,r*.252,0,.079*r,metal,5,11)
  bead(b,[x,y-r*1.765,z],.159*r,.203*r,.159*r,brass,8,5)
}

export function lights(studio,whale,gold,point){
  const booms=new Carving(),links=new Carving(),glass=new Carving(),bones=[],pivots=[]
  const bounds=[],panes=[]
  const lamps=[
    [-5.31,4.41,-5.838,10.367,.69],
    [-8.372,4.68,-4.92,9.133,.398],
    [-2.484,4.272,-5.781,9.29,.453],
    [-6.437,4.41,5.61,10.258,.581],
    [-3.283,4.366,5.86,8.391,.389]
  ]
  for(let i=0;i<lamps.length;i++){
    const [x,y,z,h,r]=lamps[i],s=Math.sign(z),end=[x,y,z]
    const [,hull,beam]=rail(x,s)
    const a=[x,hull-.09,beam-.31*s],b=[x-.082,hull-1.04,.806*beam]
    const mast=[x+.09,hull+1.81,.936*beam]
    booms.rod(a,end,.151,cedar,7,.099)
    booms.tube([[...b,.146],[x,hull-.865,.975*beam,.136],
      [x,y-.35,z-.46*s,.094],[...end,.066]],cedar,7)
    booms.rod(b,mast,.132,cedar,6,.059)
    booms.rod([x+.084,hull+1.687,.936*beam],mast,.101,brass,7,.092)
    cord(booms,[mast,end],.033,metal,5,.097)
    ring(booms,end,.166,.185,0,.051,brass,5,11)
    const gap=h-2.007*r
    const count=i===0?29:13
    const part=gap/count
    // Run a single suspension cable through the links. It sits inside
    // the swivel eyes and keeps the whole drop continuous in profile.
    links.rod(end,[x,y-gap-.213*r,z],.049,0xc39a67,6,.046)
    for(let k=0;k<count;k++){
      const yy=y-(k+.51)*part
      const edge=i===0||k<2||k>=count-3
      if(edge)ring(links,[x,yy,z],.113,.61*part,(k%2)*PI*.5+.41,.047,k%4?0xbf8650:brass,4,8)
      else {
        links.rod([x,yy+.093*part,z],[x,yy-.091*part,z],.078,brass,6)
      }
    }
    lamp(links,glass,x,y-h,z,r)
    const bone=new THREE.Bone()
    bone.name='Lantern '+(i+1)
    bone.position.set(x,y,z)
    bones.push(bone)
    pivots.push(bone.position.clone())
    bounds.push(links.count)
    panes.push(glass.count)
  }
  const brasswork=studio.material('whale-cord',{kind:'gold',side:THREE.DoubleSide,hatch:.956})
  carving(studio,whale,booms,brasswork,'Davit arms',147)
  for(const [shape,ends,material,name] of [[links,bounds,brasswork,'Bell chains'],[glass,panes,gold,'Amber storm lamps']]){
    const g=shape.geometry()
    binding(g,bones,i=>ends.findIndex(limit=>i<limit))
    mobile(studio,whale,skin(g,material,bones,3),name,164)
  }
  return (time,pass,turn)=>{
    for(let i=0;i<bones.length;i++){
      const yoke=bones[i],beat=1.35*time-.579*i+pass
      yoke.rotation.set(-whale.rotation.x+.069*sin(beat)-.12*turn,
        .64*sin(.73*beat),-whale.rotation.z-.16*turn+.051*sin(beat-.21))
    }
    point.set(0,-lamps[0][3],0).applyQuaternion(bones[0].quaternion).add(pivots[0])
  }
}
