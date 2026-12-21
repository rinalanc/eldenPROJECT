import * as THREE from 'three'
import {C,Carving,glaze,bead,ring,cord,fair,tau,ease,carving} from './whale-cut.js'
import {lamp} from './whale-lanterns.js'

const {sin,cos,PI}=Math
const bronze=0xa07044,brass=0xe2a65a,ivory=0xf0d49a,oxblood=0x7e2f26,ebony=0x302527
const hemp=0x95724a,iron=0x493837,oak=0x68422d,tar=0x372d2b,green=0x236261

function trumpet(b,lit){
  const p=fair([
    [.55,1.302,-.413,.048],[.52,1.289,-.29,.046],[.422,1.253,-.167,.052],
    [.151,1.144,-.093,.071],[-.154,1.112,-.071,.131],[-.47,1.211,-.057,.17],
    [-.653,1.381,-.03,.201],[-.773,1.623,-.006,.24],[-.85,1.91,.044,.36]
  ],48)
  const rings=Array.from(p,()=>[])
  b.tube(p,ivory,22,1,(q,a,j,i)=>{
    rings[j].push([(q[0]-p[j][0])/p[j][3],(q[1]-p[j][1])/p[j][3],(q[2]-p[j][2])/p[j][3]])
    const t=j/48
    q[3]=.846+.056*cos(6*a)+.083*sin(28*a+4*t)+.06*sin(12*a+10*t)
    q[5]=t
    q[6]=t<.29?bronze:glaze(0xe1d7b7,ivory,.71+.26*sin(a*3+t*6))
    return q
  })
  function wall(b,rows,dye){
    b.surface(dye,22,rows.length-1,(u,v,i,j)=>{
      const [k,d,h=0,tone=1]=rows[j]
      const a=p[k],r=rings[k][i],w=a[3]+d
      return [a[0]+r[0]*w-.26*h,a[1]+r[1]*w+.95*h,a[2]+r[2]*w+.166*h,tone,u,v]
    })
  }
  const bore=[]
  for(let j=48;j>=31;j--)bore.push([j,-.031,0,.06+.56*ease(39,48,j)])
  wall(b,bore,0x51251c)
  for(const j of [0,3,5,7,9,16,18,27,32,39,46,47]){
    wall(b,[[j,.006],[j,.014,.006],[j+1,.014,-.003],[j+1,.006]],j>40?bronze:j%3?brass:green)
  }
  wall(b,[[48,.013],[48,.022,.014],[48,.019,.025],[48,-.028,.026],[48,-.034,.013],[48,-.031]],brass)
  const [u,v,h,w]=p[0]
  ring(b,[u,v,h],w,w,.005,.012,brass,5,13)
  for(let k=0;k<7;k++){
    const angle=tau*(k+.61)/7
    const fillet=[]
    for(let j=17;j<=46;j+=2){
      const [x,y,z,w]=p[j],a=p[j-1],q=p[j+1],t=Math.atan2(q[1]-a[1],q[0]-a[0])
      const d=angle+.11*sin(j*.67+k*.029)
      fillet.push([x-w*sin(t)*sin(d),y+w*cos(t)*sin(d),z+w*cos(d),.009])
    }
    b.tube(fillet,bronze,4)
  }
  for(const j of [46,6]){
    const [x,y,z,w]=p[j]
    for(let i=0;i<22;i+=j===46?1:3){
      const [u,v,h]=rings[j][i],d=w+.016
      const a=[x+d*u,y+d*v,z+d*h],r=j===46?.021:.012
      bead(b,a,r,r,r,brass,5,3)
    }
  }
  wall(lit,[[32,-.033],[32,-p[32][3]+.003,0,.12]],0xf4ac5a)
}

function standard(b,m,lit){
  b.turn(0,0,[[-.14,.253,.34],[.078,.254,.56],[.138,.27,.67],[.186,.209],
    [.952,.196],[1.04,.228],[1.138,.169]],oak,9,.1)
  for(const h of [.198,.273,.917,.993])m.prism(0,h,0,.222,.223,.047,bronze,10)
  for(const s of [-1,1]){
    const x=s*.286,y=1.134+.037*s
    b.tube([[0,.531,.03,.093],[x*.87,.833,-.008,.076],[x,y-.081,-.036,.061]],oak,6)
    m.tube([[x,y+.074,-.19,.037],[x,y-.116,-.206,.041],[x,y-.17,-.117,.043],[x,y-.086,.027,.04],[x,y+.03,.058,.028]],brass,6)
  }
  const pole=fair([[.031,.14,.046,.091],[.219,.859,.203,.097],[.32,1.54,.112,.077],
    [.314,2.136,.041,.06],[.348,2.397,-.081,.053],[.519,2.522,-.27,.042],[.797,2.46,-.653,.027]],19)
  b.tube(pole,tar,7)
  m.tube([[.291,2.071,.059,.073],[.301,2.123,.049,.083],[.309,2.179,.03,.066]],brass,7)
  cord(m,[[.339,2.196,.023],[.561,2.37,-.289],[.788,2.39,-.611]],.025,bronze,5)
  ring(m,[.769,2.385,-.613],.054,.089,.73,.013,brass,5,9)
  lamp(m,lit,.769,1.95,-.613,.203)
  ring(m,[0,.634,-.211],.181,.181,0,.033,brass,6,18)
  bead(m,[0,.634,-.224],.156,.163,.038,green,12,6)
  for(let i=0;i<8;i++){
    const a=tau*i/8,t=i%2?.094:.149
    m.triangle([.028*sin(a),.634-.028*cos(a),-.271],[t*cos(a),.634+t*sin(a),-.254],
      [-.028*sin(a),.634+.028*cos(a),-.271],brass)
  }
  bead(lit,[0,.634,-.278],.034,.034,.017,0xf0be82,6,4)
  const rope=[]
  for(let i=0;i<=69;i++){
    const a=tau*i/23,r=.222+.013*sin(a*3)
    rope.push([sin(a)*r,.438-.156*i/69+.01*sin(a),cos(a)*r,.026])
  }
  b.tube(rope,hemp,5)
  cord(b,[[.19,.379,-.167],[.341,.207,-.26],[.383,.039,-.482],[.256,.025,-.61]],.024,hemp)
  const tail=fair([[-.131,.844,-.13],[-.332,.673,-.141],[-.267,.428,-.307],[-.404,.123,-.381]],10)
  b.surface(oxblood,4,10,(u,v,i,j)=>{
    const [x,y,z]=tail[j]
    return [x+(u-.5)*.196,y+.059*sin(u*PI)*v,z-.036*sin(8*u+6*v),1,u,v,i===0?bronze:oxblood]
  })
}

export function horn(state,court){
  const {studio,nav,camera}=state
  const x=-2.419,z=-7.237
  const pole=new Carving(),m=new Carving(),lit=new Carving()
  trumpet(m,lit)
  standard(pole,m,lit)
  const group=new THREE.Group()
  group.position.set(x,0,z)
  court.add(group)
  const glass=studio.material('whale-call',{kind:'gold',side:THREE.DoubleSide,hatch:.781,
    emissive:0xff9037,emissiveIntensity:.846})
  carving(studio,group,pole,studio.material('whale-keel'),'The last sounding post',68,true,6)
  carving(studio,group,m,'gold','The narwhal horn',52,true,6)
  carving(studio,group,lit,glass,'The answering lamp',67,false,6)
  nav.trunk(C.x+x,C.z+z,.4,2.395,C.y)
  nav.trunk(C.x+x-.694,C.z+z,.38,1.342,C.y+.827)
  nav.trunk(C.x-1.65,C.z-7.85,.213,.827,C.y+1.553)
  const lamp=camera.parent?.userData?.southernLamps?.whale
  if(lamp)lamp.position.set(C.x+x+.769,C.y+1.95,C.z+z-.613)
  return age=>{
    const flare=ease(0,.337,age)*ease(2.31,.573,age)+.73*ease(3.113,5.333,age)*ease(8.31,6.1,age)
    glass.emissiveIntensity=.846+.963*flare
    if(lamp)lamp.scale=1+1.34*flare
  }
}
