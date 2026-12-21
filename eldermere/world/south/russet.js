import {Carving,glaze} from '../carve.js'
import {PI,TAU,clamp,random} from '../land.js'
import {sculptCap} from '../pileus.js'
import {leaflet,skinPoint} from '../heartwood.js'
import {deadfall} from './russet-bank.js'

const {sin,cos,hypot,min,max}=Math

// Two old fruiting bodies lean over the turn and the crest, facing in
// opposite directions. The low tents around them follow descending
// terraces of root stock. Coordinates are surveyed on the actual slopes.
// Foot x,z, rise to rim, width radius, lean x,z, dome, pitch, face, light.
const tents=[
  [-218.3,208.3,2.96,2.34, .91,-.32,.439,.23,-2.95,.88],
  [-218.9,212.1,5.64,3.08, .63,-.36,.718,.12,2.32,.79],
  [-214.1,210.8,1.83,1.27, .43,-.07,.773,.17,-2.41,1.21],
  [-214.6,220.6,7.46,4.61,1.59,-1.47,.441,.21,-2.7,1.04],
  [-210.5,218.5,2.83,1.42, .33,-.15,.32,-.08,-2.95,.84],
  [-207.5,222.3,3.49,2.02,-.17,-.08,.464,.18,1.86,.91],
  [-205.4,225.6,14.22,8.38,2.2,-4.5,.578,.302,.95,1.17],
  [-205.9,229.1,8.5,2.02,-2.4,-.81,.854,.074,-2.91,1.22],
  [-202.6,228.3,4.17,2.73, .37,-.68,.367,.24,1.13,1.07],
  [-198.7,235.5,5.94,3.88, .19,-.46,.53,.176,.63,.76],

  [-185.7,244.6,6.28,6.18,1.3,-1.93,.392,.173,-2.42,1.08],
  [-183.9,239.5,3.65,2.02, .58,-.39,.495,.15,-2.24,1.16],
  [-180.1,241.4,2.39,1.52, .08,-.38,.794,.12,2.25,.92],
  [-176.7,247.8,3.91,3.43,-.69,-1.2,.575,.089,-2.3,.75],

  [-158.6,251.6,3.23,2.31, .12,-.39,.372,-.14,1.85,.91],
  [-156.6,252.4,7.2,4.44,1.43,-.61,.364,.127,-1.96,1.04],
  [-151.6,250.1,4.63,1.63, .47,-.58,.801,.132,-1.57,1.21],
  [-149.3,249.9,2.52,1.79,-.23,-.16,.477,.26,-2.01,.97],
  [-144.8,250.4,13.89,9.16,1.87,-4.67,.468,.323,-1.99,1.12],
  [-142.2,250.1,5.43,2.23, .49,-.39,.646,.16,1.48,.91],
  [-139.2,252.8,2.92,2.96, .81,-.26,.366,.21,1.95,1.09],
  [-136.3,255.9,7.3,3.64, .79,-.49,.387,.24,1.18,.79],

  [-138.7,233.4,2.19,1.45,-.57,.34,.428,.23,-1.36,.91],
  [-136.1,233.4,6.16,1.46,-.93,.76,.853,.07,-1.25,1.12],
  [-130.1,232.1,7.64,5.14,1.21,1.03,.43,.18,-1.54,1.08],
  [-127.1,235.3,3.29,2.27,-.15,.27,.438,.16,.78,.87],
  [-122.6,233.7,4.95,2.84,1.39,.61,.398,.18,.87,.78]
]

// The older bells collect moss on the sheltered edge. Sample the actual
// fluted surface at the attachment and keep the tails off the bridle path.
function beard({leaves,gills},first,south,r,rnd){
  for(let i=0;i<5;i++){
    const u=rnd(),base=skinPoint(gills,first,144,7,u,.917)
    if(south.path(base[0],base[2])<6.72)continue
    for(let j=0;j<4;j++){
      const [x,y,z]=skinPoint(gills,first,144,7,u+rnd(-.013,.013),rnd(.894,.997))
      if(south.path(x,z)<6.4||south.zone(x,z).d<50.92)continue
      const h=r*rnd(.093,.286),path=[]
      for(let k=0;k<=5;k++){
        const t=k/5
        path.push([x+.21*t*sin(7*t+u*TAU),y-h*t,z+.17*t*cos(6*t),.042*(1.01-t),.48+.51*t])
      }
      leaves.tube(path,0x83803f,3)
      for(let k=0;k<6;k++){
        const width=rnd(.17,.37)
        leaflet(leaves,path[k%5],rnd(0,TAU),width,-.92*width,width*.156,
          glaze(0x606337,0xd0b363,rnd()),rnd(.54,1.11),.23,true)
      }
    }
  }
}

function sprout({land,nav,south},plates,entry,seed) {
  const [x,z,h,r,lean,fore,bowl,tilt,face,shade]=entry
  const {caps,gills,stems}=plates,rnd=random(seed)
  const y=land.heightAt(x,z),rim=y+h,ox=x+lean,oz=z+fore
  const detail=r>7?3:r>2.36?2:r>.59?1:0
  const sx=sin(face),sz=cos(face),twist=rnd(0,TAU)
  const squash=rnd(.823,.989),asymmetric=rnd(-.151,.148)
  const neck=r*min(.177,.071+.039*h/r)
  const sides=[5,8,13,22][detail],joints=[3,6,11,17][detail]
  const dye=glaze(0x592127,0xc44331,rnd(.14,.69)),stem=[]
  const root=min(.21*h,1.39*neck+.042)
  // The tall ones rise straight out of the bank before reaching across
  // the ride. Leave the first few metres stout, tapered and nearly upright.
  for(let i=0;i<=joints;i++) {
    const t=i/joints,f=detail===3?t**3*(1+2.84*(1-t)*t**3):t*t*(2-t)
    const curl=h*.117*t*sin(PI*t)
    const px=x+lean*f+curl*cos(twist+3.19*t),pz=z+fore*f+curl*sin(twist+3.19*t)
    const width=neck*(.552+1.09*(1-t)**4+.83*t**7+.054*sin(13*t+twist))
    const py=y+t*(h+.061*r)-root*(1-t)
    stem.push([px,py,pz,width,.14+.57*sin(PI*t)])
  }
  stems.tube(stem,dye,sides,shade,(p,a,j)=>{
    const q=stem[j],flute=cos(5*a+.57*j+twist)+.54*sin(8*a+.31*j)
    const k=1+.083*flute
    p[0]=q[0]+(p[0]-q[0])*k
    p[2]=q[2]+(p[2]-q[2])*k
    p[3]*=.84+.26*flute
    return p
  })
  if(detail>=2) {
    // The annulus has split and rolled back on itself below the gills.
    const j=Math.floor(joints*(detail===3?.85:.73)),[u,v,w]=stem[j]
    const slope=k=>(stem[j+1][k]-stem[j-1][k])/(stem[j+1][1]-stem[j-1][1])
    const dx=slope(0),dz=slope(2)
    const profile=[[-.83,1.39,.42],[-.87,1.72,.65],[-.51,1.41,.83],[-.18,.91,.49],[.33,.38,.38]]
    stems.turn(u,w,profile.map(([t,f,c])=>[v+t*neck,f*neck,c]),0xcc6c4d,
      detail===3?38:22,twist,(p,a,k)=>{
        const roll=.24*(4-k),flap=sin(a*9+twist)+.583*cos(a*4)
        const split=max(0,4.21*(sin(3*a-twist)-.81))
        const f=1+roll*(flap*.14-split*.51)
        const across=(p[0]-u)*dx+(p[2]-w)*dz
        p[0]=u+(p[0]-u)*f+dx*(p[1]-v)
        p[2]=w+(p[2]-w)*f+dz*(p[1]-v)
        p[1]+=neck*roll*(.31*flap+.69*split+.29*sin(2*a))
        p[1]-=.33*across
        p[3]*=shade*(.731+.21*flap)
        return p
      })
  }
  const first=gills.count
  sculptCap(caps,gills,stems,{ox,oz,rim,r,sx,sz,squash,asymmetric,bowl,tilt,seed,detail,
    twist,shade,vermilion:true,highLip:detail===3,reaching:bowl>.78,
    shaggy:bowl>.74&&bowl<.8?rnd:null})
  if(detail===3)beard(plates,first,south,r,rnd)
  if(h<.52)return
  nav.trunk(x,z,neck*1.32,h+.32,y-.24)
  for(let j=1;j<joints;j+=2){
    const [px,py,pz,w]=stem[j]
    if(hypot(px-x,pz-z)+w<neck*1.27)continue
    const rise=stem[j+1][1]-py
    nav.trunk(px,pz,w*1.11,rise*2.15,py-rise*1.06,py-rise*1.06>y+3.37)
  }
  nav.parasol(ox,oz,r*1.046,rim+r*(bowl+.09),(u,v)=>{
    const dx=u-ox,dz=v-oz,t=clamp((hypot(dx,dz/squash)/r-.07)/.93)
    return rim-tilt*(dx*sx+dz*sz)-r*(.12*sin(t*PI)+.055*(1-t)+.037)
  })
}

export function makePlace(state) {
  const plates={caps:new Carving(),gills:new Carving(),stems:new Carving(),leaves:new Carving()}
  tents.forEach((q,i)=>sprout(state,plates,q,460195+73*i))
  deadfall(state,plates.leaves,(entry,seed)=>sprout(state,plates,entry,seed))
  const {studio}=state
  studio.mount(plates.caps,'cap','Russet wood · scarlet tents',398,true)
  studio.mount(plates.stems,'stalk','Russet wood · shedding veils',398,true)
  studio.mount(plates.gills,'veil','Russet wood · folded lamellae',398,false)
}
