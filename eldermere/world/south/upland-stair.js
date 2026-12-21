import {Carving,glaze} from '../carve.js'
import {smooth,noise,hash,mix} from '../land.js'

// Uplifted schist at the ends of the survey. Each row is a transverse
// section through a scarp. The splits at its crown continue down into
// a staggered set of ledges on the exposed face.
const {sin,cos,abs,max}=Math
const section=[
  [-1,0,.303],[-.776,.198,.527],[-.576,.354,.764],[-.523,.373,.375],
  [-.461,.615,.806],[-.32,.675,.483],[-.193,.842,.751],
  [-.113,.966,.892],[0,1,1.053],[.225,.846,.837],[.63,.51,.652],[1,0,.398]
]

function fault(body,south,side,seed,offset,span,b,depth,scale,step,across) {
  const n=Math.ceil(span/step)
  const colour=glaze(0x364241,0x646255,hash(seed,13))
  body.surface(0xffffff,n,section.length-1,(u,v,i,j)=>{
    const [a,f,light]=section[j]
    const t=offset+span*u
    // Change dip along the outcrop. A displaced bed can be followed to
    // either side of the fracture even where the lip steps down abruptly.
    const direction=across?side:1
    const along=t+direction*a*depth*(.111+.174*sin(.076*t+seed))
    const h=hash(i,j,seed)
    const cleft=abs(2*noise(t*.178,a*.444,seed+197)-1)
    const gully=abs(2*noise(t*.047+.12*a,1.72,seed+201)-1)
    const vein=hash(i,173,seed)
    const tile=hash(Math.floor(i/3.71),j>5?78:67,seed)
    const chip=.28*vein+.25*h+.47*tile
    const bend=1.94*sin(t*.141+seed)+2.39*cos(t*.071)
    const at=b+a*depth+bend+(chip-.5)*1.891
    const x=side*(across?along:at),z=across?at:along
    const y=south.surface(x,z)
    const root=smooth(0,.081,u)*smooth(1,.867,u)
    const teeth=.535*(1.-cleft)+.673*(1.-gully)+.54*chip
    const cut=.19+noise(.055*t,a*.59,seed+301)
    const h0=south.surface(across?x:side*(b+bend),across?b+bend:z)
    const rise=mix(y-4.382,max(h0,y)+scale*(teeth-.435)*cut,f)
    const top=mix(y-4.382,rise,root)+f*root*(chip-.52)*2.83
    const gold=smooth(.68,.961,f)*smooth(.26,.872,cut+.24*h)
    const pigment=glaze(colour,0x8c927a,.58*gold)
    const value=light*(.468+.319*chip+.273*(1.-cleft)+.211*h)
    return [x,top,z,value,t*.11+.006*top,.091*top-.103*a*depth,pigment]
  },across?side>0:side<0)
}

export function finishUplands({studio,south}) {
  const stone=studio.material('schist')
  // Leave a full, uninterrupted cleft behind the fingers of the moon.
  const moon=new Carving()
  fault(moon,south,1,145,44,112,625,8.4,12.1,.791,true)
  fault(moon,south,-1,391,42,129,624,9.6,15.7,.836,true)
  fault(moon,south,-1,793,41,85,616,7.4,9.6,.663,true)
  fault(moon,south,1,777,58,88,612,7.1,8.4,.727,true)
  // The saddle behind the eastern hand falls away into a loose scree
  // fan. Two lower ledges continue the fractured crown down to the col.
  // Both lie outside the flight boundary and the climbable slopes.
  fault(moon,south,1,173,149,67,607,9.3,12.7,.686,true)
  fault(moon,south,1,599,158,39,590,6.2,7.1,.601,true)
  fault(moon,south,1,951,73,48,604,6.5,7.3,.842,true)
  fault(moon,south,1,122,203,47,624,8.3,10.3,.721,true)
  fault(moon,south,-1,373,133,71,615,9.5,13.4,.854,true)
  studio.mount(moon,stone,'Moonstone · exposed beds of slate',Infinity,false)
  // The high country on the outside of both roads. Leave the two
  // sightlines into the far glens untouched south of the aqueduct.
  for(const side of [-1,1]){
    const ridge=new Carving()
    fault(ridge,south,side,175+side,127+side*8,181,274,7.6,15,1.87,false)
    fault(ridge,south,side,771+side,267,114,276,6.6,11,1.46,false)
    studio.mount(ridge,stone,'Folded schist of the marches',Infinity,false)
  }
}
