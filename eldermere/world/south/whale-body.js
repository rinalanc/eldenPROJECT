import * as THREE from 'three'
import {Carving,capped,glaze,clamp,ease,lerp,section,tau,binding,skin,mobile} from './whale-cut.js'

const {abs,cos,sin,PI,max,pow}=Math
const half=PI*.5

// The reference line of each transverse section follows the closed mouth.
// x, dorsal ridge, mandibular line, ventral ridge, beam (half width).
const body=[
  [-21.37,.12,.10,.08,.014],[-21.16,.59,.14,-.22,.47],
  [-20.48,.77,.11,-.54,.86],[-19.41,.81,.04,-.68,1.03],
  [-17.58,1.06,-.12,-1.03,.91],[-15.41,1.44,-.23,-1.51,1.08],
  [-13.63,1.97,-.30,-1.77,1.46],[-11.6,2.7,-.31,-2.09,2.06],
  [-9.67,3.09,-.3,-2.41,2.62],[-7.44,3.41,-.25,-2.88,3.39],
  [-4.4,3.98,-.17,-3.57,4.15],[-1.2,4.35,-.13,-4.11,4.71],
  [1.38,4.39,-.14,-4.46,5.01],[3.71,4.22,-.21,-4.61,5.09],
  [5.9,3.83,-.46,-4.54,5.05],[7.22,3.54,-.81,-4.32,4.91],
  [8.66,3.26,-.92,-4.03,4.64],[10.9,3.04,-.36,-3.46,4.16],
  [13.19,2.99,.43,-2.97,3.65],[14.95,2.81,.88,-2.42,3.18],
  [16.03,2.56,1.17,-1.91,2.74],[16.85,2.26,1.29,-1.18,2.18],
  [17.37,1.98,1.35,-.34,1.66],[17.64,1.66,1.36,.36,1.19],
  [17.79,1.49,1.34,.92,.73],[17.846,1.294,1.289,1.284,.007]
]
function mould(row,a,offset=0){
  const [x,top,lip,belly,r]=row
  const c=cos(a),s=sin(a),lat=abs(s)
  const d=c>=0?top-lip:lip-belly
  const snout=ease(3,11,x)*ease(17.75,15,x),neck=ease(-17,-8,x)*ease(13,6,x)
  // Flatten the bonnet, give the mandible a wide lip and carry the keel
  // of the tail stalk up into the curved ridge of the back.
  let y=lip+c*(d+offset),w=r
  y+=snout*(c>0?.77:.28)*c*s*s
  y+=.119*neck*cos(2*a)*c*(1-lat)
  w*=1+snout*clamp(-c*6)*(.063-.086*c*c)-.034*neck*c
  w+=.049*neck*sin(5*a+.49*x)+.023*neck*sin(15*a+x*.91)
  const inset=ease(6.2,8.4,x)*ease(17.83,17.3,x)
  w+=inset*(.081*Math.exp(-825*(c-.048)**2)-.099*Math.exp(-650*c*c))
  w-=.127*ease(-13.5,-17,x)*ease(-20.4,-19.38,x)*c*c
  return [x,y,s*(w+offset)]
}
export function hide(x,a,offset=0){return mould(section(body,x),a,offset)}
const teal=0x1b526d,pearl=0xd7eae2,chalk=0xfff2cc,smoke=0x6ea2b3

function barrel(b,fine){
  const steps=fine?4:2
  const X=[]
  for(let i=1;i<body.length;i++){
    const l=body[i-1][0],h=body[i][0]
    const n=max(1,Math.ceil((h-l)*(fine?2.12:.78)))
    for(let j=0;j<n;j++)X.push(section(body,lerp(l,h,j/n)))
  }
  X.push(body.at(-1))
  const bands=22,top=fine?48:18,lower=fine?steps*bands:22,width=top+lower
  b.surface(0xffffff,width,X.length-1,(u,v,i,j)=>{
    const row=X[j],x=row[0]
    const f=(i-top*.5)/lower
    const turn=f<0?i*PI/top:f>1?(1.5+(i-lower-top*.5)/top)*PI:PI*(.5+f)
    const aft=ease(-16,-7,x),front=ease(-7,5,x)*ease(17.6,14.9,x)
    const under=max(0,-cos(turn))
    // Countershading follows the length of the animal. Keep even the
    // smallest flecks wider than a grid cell on the curved shoulder.
    const tide=turn+.084*sin(.28*x+2*turn)+.026*sin(5*turn-.41*x)
    const mottling=.84*sin(.61*x+1.1*cos(6*tide)+2*turn)+.46*sin(11*tide-.49*x)
    const scuff=sin(21*tide+1.84*x+.66*mottling)*cos(11*tide-1.21*x)
    const line=clamp(f)*bands
    // Every fourth sample is the valley of a throat pleat. Their ends
    // start and stop separately, so that they fork under the sternum.
    const fold=max(0,1-abs(2*(line-Math.round(line))))
    const deepen=ease(0,.284,under)*ease(-7.1+2.19*sin(line*2.1),1.19,x)*ease(17.66,15.98,x)
    const pleat=deepen*(fine?fold*fold:.375)
    const a=turn+deepen*(.028*sin(3*turn+.11*x)+.009*sin(8*turn-.17*x))+
      .0033*front*under*sin(11*turn+.82*x)
    const ash=ease(.14,.71,.26*cos(8*tide+x*.34)+.25*mottling+.16*scuff+.16)
    const scratch=.011*mottling+.007*scuff
    const p=mould(row,a,((fine?-.106*pleat:0)+scratch+.028*deepen)*ease(17.81,17,x)*ease(-21.26,-20,x))
    let dye=glaze(teal,smoke,clamp(.57-.31*cos(a)+ash*.42))
    const fringe=cos(tide)+.046*mottling+.052*scuff+.17*(1-aft)-.084*sin(x*.38)
    const bloom=ease(.37,-.14,fringe),lace=ease(.184,.02,abs(fringe-.31))
    dye=glaze(dye,pearl,.91*bloom+.36*lace)
    dye=glaze(dye,chalk,clamp(under*(.46+.42*front)+.14*ash))
    const ridge=ease(.10,.75,under)*deepen*sin(line*tau)
    const shade=(.87+.056*mottling+.077*scuff+.135*ash+.094*ridge)*(1-.72*pleat)
    return [...p,shade,4+(turn/tau)*1.31-.122+.021*sin(2*turn+x*.23),x*.042,dye]
  })
}

// Fin sections are [distance from the centre, leading edge, trailing
// edge, height of the chord, thickness]. The flukes are rolled toward
// their tips; the pectorals lean in the opposite direction.
const tail=[
 [0,-18.12,-22.33,.03,.63],[.57,-17.94,-23.43,.08,.69],
 [1.74,-17.69,-23.78,.21,.72],[3.38,-17.87,-23.82,.19,.70],
 [5.47,-18.72,-24.06,.11,.56],[7.68,-20.26,-24.67,.37,.41],
 [9.45,-22.19,-25.38,.93,.3],[10.7,-24.13,-25.92,1.69,.164],
 [11.39,-25.76,-26.39,2.37,.083],[11.61,-26.51,-26.56,2.72,.011]
]
const wing=[
 [3.52,5.7,1.38,-1.11,.72],[4.66,5.64,1.13,-1.17,.91],
 [5.79,5.38,.99,-1.31,.831],[7.12,4.78,.52,-1.62,.65],
 [8.54,4.13,-.62,-1.85,.52],[9.93,3.18,-2.02,-2.11,.427],
 [11.46,1.62,-3.24,-2.49,.39],[13.1,-.64,-4.44,-2.72,.306],
 [14.31,-2.53,-5.19,-2.63,.224],[15.22,-4.03,-5.64,-2.42,.171],
 [15.83,-5.22,-6.03,-2.16,.09],[16.22,-6.42,-6.42,-1.87,0]
]
function fin(b,s,fluke,fine) {
  const data=fluke?tail:wing, n=fine?(fluke?58:92):19, stations=[]
  const a=data[0][0],d=data.at(-1)[0]
  for(let j=0;j<=n;j++){
    const t=j/n
    stations.push(section(data,a+(d-a)*t*(1+.31*t*(1-t))))
  }
  capped(b,0x89bad6,fine?24:12,n,(u,t0,i,j)=>{
    const [z,fore,aft,up,h]=stations[j],t=cos(tau*u),k=sin(tau*u)
    const v=(z-a)/(d-a),q=t*.5+.5,tip=ease(.64,1,v),mid=ease(.04,.31,v)*ease(1,.74,v)
    const lead=pow(q,4),down=ease(-.22,-.83,k)
    let x=lerp(aft,fore,q)
    // Low, rounded tubercles diminish toward the wrist. The trailing
    // edge has a much quieter, longer rhythm than the front.
    const phase=9*v+.4*sin(6*v+.7*s)+.097*cos(19*v)
    const notch=pow(.5+.5*cos(phase*tau),1.29)*(.84+.16*cos(22*v+1.7*s))*mid
    const hem=pow(1-q,4),scallop=.5+.5*sin(31*v+1.62*cos(7*v))
    x+=fluke?.142*hem*mid*scallop:.29*lead*notch-.109*mid*hem*scallop
    // Roll with the width of the changing chord. At the very tip both
    // edges meet in one point even at the steepest part of the stroke.
    const roll=v*(.11+.181*tip)*ease(.01,2.43,fore-aft)
    const y=j===n?up:up+k*h*(.91+.293*t)+roll*(fluke?-1:1)*t+.061*lead*notch
    if(j===n)x=.5*(fore+aft)
    const noise=.47*sin(15*q+4*v+.83*sin(13*v))+.43*cos(21*q+8*v)+.37*sin(v*34+5*q)
    const streak=ease(.6,.82,cos(8*q+v*4))*ease(.09,.43,v)
    const speck=clamp(.24*noise+.21*down+.34*tip+.62*lead*notch+.57*hem+.22*streak)
    const dye=glaze(glaze(0x174970,0x64b2c8,down*.68+tip*.26),0xedf5de,speck)
    const value=.88+.097*noise+.23*notch*lead+.08*hem
    return [x,y,s*z,value,4+u*1.18-.09,v*.68,dye]
  },s<0)
}
function ridge(b,fine){
  const rows=[
    [2.18,-9.24,3.1,.62],[2.72,-9.71,2.63,.58],[3.11,-10.2,1.91,.45],
    [3.51,-10.87,1.32,.349],[4.16,-11.55,.92,.25],[4.67,-12.63,.49,.132],
    [4.78,-13.22,.08,.025]
  ]
  b.surface(0x476a85,fine?16:8,rows.length-1,(u,v,i,j)=>{
    const [y,x,w,d]=rows[j],m=sin(tau*u)
    return [x+w*m,y,d*cos(tau*u)*(.96+.35*m),.57+.46*v+.17*m,4+u,v]
  })
}

// Nine vertebrae carry the travelling flex through the caudal peduncle.
// The two pectorals have a separate rolling stroke and a following wrist.
function spine(){
  const bones=[],drag=[],paddles=[]
  function bone(parent,x,y,z,name){
    const b=new THREE.Bone()
    b.name='Sky whale · '+name
    b.position.set(x,y,z)
    if(parent)parent.add(b)
    bones.push(b)
    return b
  }
  const root=bone(null,0,0,0,'Ribcage')
  for(let k=0;k<9;k++)drag.push(bone(drag[k-1]||root,k?-1.93:-6.1,0,0,'Tail '+k))
  for(const s of [-1,1]){
    const arm=[]
    for(let k=0;k<5;k++)arm.push(bone(arm[k-1]||root,k?0:3.1,k?0:-1.31,s*(k?2.58:4.45),'Pectoral '+s+':'+k))
    paddles.push(arm)
  }
  function swim(phase,stroke,turn){
    for(let j=0;j<drag.length;j++){
      const k=j/8,q=phase-2.32*k
      const bend=.057+.033*sin(PI*k)
      drag[j].rotation.set(.022*cos(q)-.022*turn,.027*sin(q*.55)-.083*turn*(1-.26*k),
        -.017+.016*k-.022*turn+stroke*bend*sin(q))
    }
    for(let i=0;i<2;i++){
      const s=2*i-1
      for(let j=0;j<5;j++){
        const q=phase*.7-j*.218+s*.266
        const rise=(j?.026:.114)+(j?.046:.149)*cos(q)*stroke+(1-turn)*(j?.031:.097)-.126*turn*(j?.12:1)
        paddles[i][j].rotation.set(s*rise-(j?.017:.117)*turn,
          s*(j?.016:.073)*sin(q+.74),(.028+.018*sin(q))*s*turn)
      }
    }
  }
  return {bones,swim}
}
export function leviathan(studio,whale) {
  const material=studio.material('whale-nacre',{kind:'cloth',hatch:.89,scale:.28,side:THREE.DoubleSide,
    emissive:0x789ebc,emissiveIntensity:.059})
  const rig=spine()
  let limits
  for(const fine of [true,false]){
    const shape=new Carving()
    barrel(shape,fine)
    for(const s of [-1,1])fin(shape,s,true,fine)
    ridge(shape,fine)
    const port=shape.count
    fin(shape,-1,false,fine)
    const starboard=shape.count
    fin(shape,1,false,fine)
    const g=shape.geometry()
    if(fine)limits=g.boundingBox
    else g.boundingBox=limits.clone()
    binding(g,rig.bones,(i,x,y,z)=>{
      if(i<port)return clamp((-x-4.96)/1.93,0,9)
      const a=clamp((abs(z)-4.44)/2.58,0,4)
      return (i<starboard?10:15)+a
    })
    const m=skin(g,material,rig.bones,10)
    if(fine)mobile(studio,whale,m,'The long pilgrim',116,true,18)
    else mobile(studio,whale,m,'A white flash above the hills',442,false,18,116)
  }
  return rig.swim
}
