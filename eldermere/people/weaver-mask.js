import * as THREE from 'three'
import { Etch, TAU, vec, range, clamp, spline, shapes } from './etch.js'
import { peat, pine, fur, reed, flax, chitin, seta } from './weaver-limbs.js'

const { PI, sin, cos, sqrt, exp, abs, max }=Math
const stain=[peat,pine,pine,fur,fur,reed,flax]
const p=vec(),n=vec(),dir=vec(),tmp=vec(),axis=vec(),lat=vec(),pole=vec(0,0,1)
const gauss=x=>exp(-x*x)

// Four pairs of ocelli looking in different directions. The largest are
// set close under the swept brow, the others wrap around the temples.
const eyes=[[.184,.409,.166],[.433,.488,.097],[.699,.395,.081],[.624,.606,.067]]
function crown(a,h) {
  const band=sqrt(max(0,1-h*h)),s=sin(a),c=cos(a)
  const cheek=gauss(3.1*(h+.125))*gauss(2.8*(abs(s)-.515))*max(0,c)
  const dome=band*(1+.013*sin(8*a+3*h)+.007*cos(14*a-6*h)+.052*cheek)
  const ridge=gauss(11*s-.143*sin(9*h))*(.039+.061*gauss(h*2))*max(0,c)
  const dint=gauss(5.7*(h-.45))*gauss(1.77*s)*max(0,c)
  const x=1.524*dome*s*(1-.096*h)
  p.set(x,.637+1.628*h+.103*h*c*band-.073*cheek, .936+.22*h+1.493*c*dome+ridge-.102*dint)
  n.set(s*band,h-.116*c,c*band).normalize()
}

// Tapered relief follows the shield all the way around each cheek.
// The broad shadow under a lock and the off-centre, raised lip hold
// their shape in the wide view when the individual hairs disappear.
function lock(b,glass,side,a,h,span,drop,bow,width,rise,color,phase) {
  const first=b.uv.length
  b.surface(color,3,9,(u,v)=>{
    const edge=2*u-1,wind=sin(PI*v)
    const angle=a+span*v+.014*wind*sin(phase+v*7)
    const row=h+bow*wind-drop*v*(.37+.63*v)+.009*wind*cos(phase+v*8)
    crown(side*angle,row+edge*width*(.073+.927*wind))
    const peak=1-.82*abs(edge-.24)
    p.addScaledVector(n,-.017+wind*rise*(.46+.73*peak))
    return [p.x,p.y,p.z,(.76-.127*side)*(.44+.63*wind)*(.914+.48*edge)]
  },false,false,side>0)
  for(let i=first;i<b.uv.length;i+=2) {
    b.uv[i]=.16*phase+.093*b.uv[i]
    b.uv[i+1]*=.76
  }
  // A sliver of lacquer sits along the raised edge. Share the eye
  // reflections' mesh so the pale green cut stays clear in the shade.
  const light=(side<0?1.034:.723)*(.924+.19*sin(phase))
  glass.surface(color===fur?0x89a56e:0xb4d79d,2,9,(u,v,i,j)=>{
    const k=3*(first/2+j*4+2),wind=sin(PI*v)
    p.fromArray(b.p,k)
    n.set(p.x,p.y-.64,p.z-.96).normalize()
    p.lerp(tmp.fromArray(b.p,k+(i-1)*3),.421*(.282+.718*wind))
    p.addScaledVector(n,.013-.004*abs(i-1))
    return [p.x,p.y,p.z,light*(.15+.85*wind)*(.76+.24*(i===1))]
  },false,false,side>0)
  if(h<.4){
    const start=sin(phase)>0?1:3
    glass.surface(0x94b576,1,5,(u,v,i,j)=>{
      const k=3*(first/2+(start+j)*4+1),wind=sin(PI*v)
      p.fromArray(b.p,k)
      n.set(p.x,p.y-.64,p.z-.96).normalize()
      p.lerp(tmp.fromArray(b.p,k+3*(2*i-1)),.239*wind+.014)
      p.addScaledVector(n,.027*wind-.007)
      return [p.x,p.y,p.z,light*(.32+.511*wind)]
    },false,false,side>0)
  }
}

// Break the smooth edge of the helmet with a shallow fringe. Long
// strands wrap over the temples and grow past the ends of the ribs.
function fringe(b,coat) {
  coat.follow(b)
  const rand=coat.rand
  for(const s of [-1,1])for(let j=0;j<41;j++){
    const top=j<12
    const a=top?.08+.73*rand():.427+.943*rand()
    const h=top?.73+.221*rand():.283-.857*rand()
    const sweep=(top?.41:.28)+.37*rand(),curl=.05+.057*rand()
    const fall=top?.133+.167*rand():.185+.117*rand()
    const width=.009+.009*rand(),light=(s<0?.92:.61)*(.681+.47*rand())
    coat.surface(j%3?0x96b776:0xbac68d,1,6,(u,v)=>{
      const edge=2*u-1,bow=sin(PI*v)
      const angle=s*(a+sweep*v+.021*bow*sin(6*v+j))
      const y=h-fall*v+.032*bow+edge*width*(.108+.892*bow)
      crown(angle,y)
      p.addScaledVector(n,-.021+curl*bow+.096*v)
      return [p.x,p.y,p.z,light*(.34+.642*bow)]
    },false,false,s>0)
  }
}

function brow(b,glass,rand) {
  // The pile parts along the sagittal line. Its grain sweeps out from
  // the eyes in two fans, turning down at the edges of the shield.
  const first=b.uv.length
  b.surface(fur,64,32,(u,v)=>{
    const a=TAU*(u-.5),h=sin(PI*(v-.5))
    crown(a,h)
    const glint=range(n.y,-.41,.66)
    const dark=gauss(5.87*(h-.447))*gauss(1.28*sin(a))*max(0,cos(a))
    const ridge=gauss(12*p.x-.17*sin(9*h))*max(0,n.z)
    const tuft=sin(6*a+8*h)+.76*sin(13*a-h*5.39)+.57*sin(24*a+4*h)
    const light=.948-.228*n.x+.103*n.y
    return [p.x,p.y,p.z,max(.136,.67+.39*glint-.72*dark+.79*ridge+.174*tuft)*light]
  },false)
  for(let i=first;i<b.uv.length;i+=2) {
    const k=i/2*3,x=b.p[k],y=b.p[k+1],z=b.p[k+2]
    const q=sqrt(x*x+.034)
    b.uv[i]=.249*y+.076*q+.144*q*q+.061*z+.011*sin(z*5.43+x*4.41-y*.971)
      +.019*sin(4*y+q*5.18)+.005*sin(9.14*y+8.45*q)
  }
  for(let i=0;i<913;i++) {
    const a=rand()*TAU,h=rand()*1.93-.965
    crown(a,h)
    const place=abs(sin(a))
    const part=sin(a)<0?-1:1
    if(n.z>.44&&place<.82&&h>.265&&h<.691)continue
    const score=clamp(.39+.229*n.y-.125*n.x+.43*rand())
    dir.set(.81*part*(1-.67*place),-.193-.751*place-.156*rand(),-.31)
    dir.addScaledVector(n,-dir.dot(n)).normalize()
    seta(b,stain[Math.floor(score*6.99)],p,n,dir,.132+.265*rand(),.027+.047*rand(),.012+.016*rand(),.592+.588*score)
  }
  for(const s of [-1,1]) {
    for(let j=0;j<7;j++) {
      const u=j/6
      lock(b,glass,s,.038+.031*rand(),.576+.296*u+.013*s,.469+.972*u,.164+.114*u,
        .052+.031*rand(),.038+.008*rand(),.104,j%3?reed:flax,1.34*j+s)
    }
    // The pale tips of the clypeus stand clear of the dark jaw sockets.
    for(let j=0;j<6;j++) {
      const x=.058+.106*j
      const y=-.478+.014*j+.011*sin(2.11*j+s)
      const z=2.396-.014*j-.006*j*j
      const keys=[[s*x,y+.393,z-.193,.083],[s*x*.977,y+.243,z-.012,.728],
        [s*x*1.056,y+.078,z+.068,.914],[s*x*1.115,y,z+.092,.188]]
      b.line(j%4===3?fur:reed,keys,.051,6,8,false,.69)
      glass.surface(0xb0d6a4,2,8,(u,v)=>{
        const [x,y,z,r]=spline(keys,v)
        const edge=abs(2*u-1)
        return [x+(2*u-1)*r*.039,y,z+r*(.046-.013*edge),(.978-.063*j)*(.17+.83*sin(PI*v))*(1-.29*edge)]
      },false,false,true)
    }
    for(let j=0;j<13;j++) {
      const h=.261-.054*j+.018*rand(),spread=(.692+.423*rand())*(1-.281*range(j,6,12))
      const tint=j%4===0?fur:j%3===1?flax:reed
      lock(b,glass,s,.014+.043*rand(),h,spread,.251+.146*rand(),.033+.024*rand(),
        .036+.015*rand(),.092+.045*rand(),tint,2.3*j+.71*s)
    }
    // Short green spines fill the parting between the sweeping cheek locks.
    for(let j=0;j<9;j++){
      glass.surface(j%3===0?0x839d68:0xadcd8c,1,5,(u,v)=>{
        const wind=sin(PI*v)
        const spread=.012+(.081+.012*j)*v*v+.013*sin(3*v+j*.71)
        const a=s*(spread+(2*u-1)*(.001+.012*wind))
        crown(a,.297-j*.066-.247*v+.011*s)
        p.addScaledVector(n,-.016+.117*wind)
        return [p.x,p.y,p.z,(.618-.124*s)*(.15+.85*wind)]
      },false,false,s>0)
    }
    // A broken, crooked parting fans into the low edge of the shield.
    for(let j=0;j<7;j++) {
      const x=.004+.008*j
      const h=.272+.106*rand()
      const glint=j===1||j===4
      const path=[]
      for(let k=0;k<=7;k++) {
        const t=k/7
        const u=j===1?.073+.49*t+.042*s:j===4?.402+.572*t:t
        const spread=x*(.482+5.61*u*u)+.016*sin(9*u+.65*j)
        crown(s*spread+.023*sin(7*u+.51),h-(h+.497)*u)
        p.addScaledVector(n,-.011+.091*sin(PI*t))
        path.push([p.x,p.y,p.z,.027+.862*sin(PI*t)])
      }
      if(glint)glass.line(j===1?0x8baa7a:0x9abb7d,path,.021,5,8)
      else b.line(j%3===0?flax:j%2?reed:pine,path,.012+.008*rand(),4,8)
    }
  }
}

function lenses(b,glass,parent,material) {
  const shine=[]
  for(const s of [-1,1])for(const [a,h,r] of eyes) {
    crown(s*a,h)
    p.addScaledVector(n,r*.124)
    const {x,y,z}=p
    b.oval(chitin,x,y,z-.034,r*1.37,r*1.16,r*.873,15,9,0,-s*.34)
    const lid=[]
    for(let i=0;i<=8;i++){
      const a=i*PI/8
      lid.push([x+r*1.314*cos(a),y+r*(.819*sin(a)+.064+s*.289*cos(a)),z+r*(.429+.294*sin(a)-.177*s*cos(a)),.037+sin(a)])
    }
    b.line(pine,lid,r*.263,7,14)
    // Match the curved reflection of the opening in the trees, leaving
    // most of the lens black. Tiny glints move separately from the eye.
    glass.surface((u,v)=>{
      const reflection=v+.028*sin(u*TAU*5)+.063*cos(TAU*(u+.127*s))
      return reflection>.788?0x513531:reflection>.629?0x242b24:reflection<.214?0x272d22:0x0b100e
    },21,14,(u,v)=>{
      const az=TAU*u,el=PI*(v-.5)
      return [x+r*sin(az)*cos(el),y+r*sin(el),z+r*cos(az)*cos(el),.63+.25*sin(az)]
    })
    const rim=[[-.81,.264],[-.593,.538],[-.393,.625],[-.172,.653],[.086,.632]]
    glass.line(0x566343,rim.map(([u,v],i)=>[x+r*u,y+r*v,z+r*sqrt(1-u*u-v*v),.016+sin(i*PI/4)]),.049*r,4,7)
    const start=glass.p.length/3
    const dx=-.272-.091*a*s,dy=.183+.28*a
    const dz=sqrt(1-dx*dx-dy*dy)
    const glint=a<.3?1.21:1
    glass.oval(0xc9e6ae,x+r*dx,y+r*dy,z+r*dz,r*.226*glint,r*.177*glint,r*.092,9,5,-.14,.47)
    glass.oval(0xd2cc88,x+r*.112,y+r*.344,z+r*.934,r*.047,r*.052,r*.037,5,4)
    shine.push({start,end:glass.p.length/3,x,y,z,r})
  }
  const dome=glass.mount(parent,material,'Dew on polished eyes',false)
  const data=[]
  for(const {start,end,x,y,z,r} of shine)for(let i=start;i<end;i++){
    data[i]=[glass.p[i*3]-x,glass.p[i*3+1]-y,glass.p[i*3+2]-z,r]
  }
  const gleam=shapes(dome,(x,y,z,i)=>data[i]?[data[i][2],0,-data[i][0]]:[0,0,0],
    (x,y,z,i)=>data[i]?[0,data[i][2],-data[i][1]]:[0,0,0],
    (x,y,z,i)=>{
      if(!data[i])return [0,0,0]
      const [dx,dy,dz,r]=data[i]
      return [dx+.215*r,dy-.295*r,dz-.867*r]
    })
  return (frame,tilt,turn,listen)=>{
    dome.position.copy(frame.position)
    dome.quaternion.copy(frame.quaternion)
    gleam[0]=-.5*turn
    gleam[1]=.42*tilt-.126
    gleam[2]=.334*listen
  }
}

// A stock of hollow brush-like hairs grows down the outside of each palp.
function comb(b,keys,radius,rand,count,coat) {
  for(let i=0;i<count;i++) {
    const v=.041+rand()*.802,a=rand()*TAU
    const [x,y,z,r]=spline(keys,v)
    axis.set(...spline(keys,v+.009)).sub(tmp.set(x,y,z)).normalize()
    lat.crossVectors(axis,pole).normalize()
    n.crossVectors(lat,axis).multiplyScalar(cos(a)).addScaledVector(lat,sin(a))
    p.set(x,y,z).addScaledVector(n,r*radius*.92)
    dir.copy(axis).addScaledVector(lat,.18*(rand()-.5)).normalize()
    const score=clamp(.286+.214*n.y-.129*n.x+.528*rand())
    seta(b,stain[Math.floor(score*6.99)],p,n,dir,.164+rand()*.246,.039+.072*rand(),.009+rand()*.014,.7+.5*score)
  }
  coat.follow(b)
  for(let j=0;j<15;j++){
    const a=(j-7)*.237,tip=.052+.084*coat.rand(),width=.06+.058*coat.rand()
    const light=(.46+.49*coat.rand())*(radius>.2?.481:1)
    coat.surface(j%3?0x95b276:0xb7c48e,1,6,(u,v)=>{
      const t=.062+.9*v,wind=sin(PI*v)
      const [x,y,z,r]=spline(keys,t)
      axis.set(...spline(keys,t+.009)).sub(tmp.set(x,y,z)).normalize()
      lat.crossVectors(axis,pole).normalize()
      const angle=a+.212*sin(a)*wind+width*(2*u-1)*(.031+.969*wind)
      n.crossVectors(lat,axis).multiplyScalar(cos(angle)).addScaledVector(lat,sin(angle))
      p.set(x,y,z).addScaledVector(n,r*radius-.019+.061*wind+tip*v)
      p.y-=tip*v*v
      return [p.x,p.y,p.z,light*(.188+.812*wind)]
    },false)
  }
}
const hinge=new THREE.Quaternion(),rotation=new THREE.Euler(0,0,0,'YXZ')
function lever(b,name,anchor) {
  const bone=b.plate(name)
  const center=vec(...anchor)
  return (parent,x,y,z)=>{
    hinge.setFromEuler(rotation.set(x,y,z))
    bone.quaternion.copy(parent.quaternion).multiply(hinge)
    bone.position.copy(parent.position).add(tmp.copy(center).applyQuaternion(parent.quaternion))
      .sub(tmp.copy(center).applyQuaternion(bone.quaternion))
    return bone
  }
}
function palp(b,s,rand,coat) {
  const base=[s*.734,-.142,1.703],elbow=[s*.864,-.881,2.596]
  const root=lever(b,'Pedipalp',base)
  b.line(pine,[[...base,.911],[s*.923,-.379,2.15,1.03],[...elbow,.683]],.219,13,11)
  b.oval(peat,...elbow,.152,.181,.191,10,8)
  const toe=lever(b,'Sensing brush',elbow)
  const tuft=[[...elbow,.732],[s*.912,-.994,2.731,1],[s*.869,-1.238,2.822,.912],
    [s*.789,-1.512,2.901,.66],[s*.742,-1.635,2.927,.452]]
  b.line(fur,tuft,.184,13,12)
  comb(b,tuft,.184,rand,93,coat)
  b.line(peat,[[s*.765,-1.518,2.889,1],[s*.693,-1.781,2.921,.67],[s*.617,-1.938,2.831,.048]],.086,8,8)
  const jaw=[s*.341,-.252,1.883],socket=[s*.351,-.891,2.401]
  const jawBone=lever(b,'Chelicera',jaw)
  const stem=[[...jaw,.921],[s*.298,-.426,2.121,1.066],[s*.319,-.683,2.32,.98],[...socket,.769]]
  b.line(peat,stem,.239,17,11)
  comb(b,stem,.239,rand,68,coat)
  const tooth=lever(b,'Curved fang',socket)
  b.line(chitin,[[...socket,.87],[s*.371,-1.047,2.49,.96],[s*.327,-1.263,2.566,.637],
    [s*.212,-1.397,2.639,.297],[s*.063,-1.498,2.662,.009]],.151,13,14)
  b.line(0xb6bd77,[[s*.376,-.946,2.571,.016],[s*.363,-1.057,2.636,.931],[s*.311,-1.258,2.656,.611],
    [s*.212,-1.397,2.676,.31],[s*.077,-1.49,2.664,.013]],.025,5,11)
  return (head,t,watch,shake,call)=>{
    const tremor=.031*sin(3.7*t+2.67*s)+.078*shake*sin(14*t+1.37*s)
    const examine=.59*tremor+watch*.167+call*.159
    const feeler=root(head,-examine+.029*sin(1.43*t+2*s),s*(.56*examine+tremor),s*examine*.437)
    toe(feeler,-.382*call+.11*tremor,s*.237*shake,s*(.277*watch+.831*call-1.07*tremor))
    const mandible=jawBone(head,-.088*call-.6*tremor,s*.084*call,s*(.023*watch+.076*call))
    tooth(mandible,.217*call+.033*watch,s*.121*watch,s*(.17*watch+.532*call-.381*tremor))
  }
}

function abdomen(b,rand) {
  const tail=b.plate('Heart and spinnerets')
  function rear(a,h) {
    const band=sqrt(max(0,1-h*h)),x=sin(a)*band,z=cos(a)*band
    const tuft=1+.019*sin(a*9+h*6)+.008*sin(18*a-11*h)
    p.set(x*1.62*tuft*(1-.13*z),.539+1.611*h-.281*z,-1.49+2.006*z*tuft)
    n.set(x,h,z*.816+.18*h).normalize()
  }
  const first=b.uv.length
  b.surface(pine,56,28,(u,v)=>{
    rear(u*TAU,sin(PI*(v-.5)))
    const k=p.z+1.49,edge=abs(p.x)+.296*cos(k*5.73)+.131*cos(12*k)
    const rib=range(edge,.247,.446)*range(edge,.716,.541)
    const strip=gauss(p.x*14)
    return [p.x,p.y,p.z,.442+.287*n.y+.21*sin(12*abs(p.x)+5*k)+.934*rib+.711*strip]
  })
  for(let i=first;i<b.uv.length;i+=2) {
    const k=i/2*3,x=b.p[k],z=b.p[k+2]
    b.uv[i]+=.042*sin(z*3.183+x*.781)+.014*cos(6*x-z*4)
  }
  for(let i=0;i<701;i++) {
    rear(rand()*TAU,rand()*1.982-.991)
    dir.set(.43*n.x,-.631,-1)
    dir.addScaledVector(n,-n.dot(dir)).normalize()
    const score=clamp(.242+.233*n.y-.081*n.x+.53*rand())
    seta(b,stain[Math.floor(score*6.99)],p,n,dir,.17+.274*rand(),.046+.083*rand(),.012+.021*rand(),.71)
  }
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++){
      const y=.514+.196*j
      b.line(j%2?reed:fur,[[s*.016,2.156,-2.009+y,.051],[s*.33,2.116,-1.898+y,.95],
        [s*.712,1.972,-1.762+y,.553],[s*.942,1.759,-1.632+y,.012]],.039,5,8)
    }
    b.line(peat,[[s*.253,.241,-3.259,.907],[s*.376,-.067,-3.568,.997],[s*.419,-.341,-3.612,.33]],.137,9,7)
    b.line(pine,[[s*.096,.132,-3.259,.873],[s*.153,-.176,-3.44,.915],[s*.109,-.396,-3.47,.35]],.11,9,7)
  }
  return tail
}
export function mask(b,parent,material,rand,coat) {
  const tail=abdomen(b,rand)
  const head=b.plate('Eyes of the weaver')
  const glass=new Etch()
  brow(b,glass,rand)
  fringe(b,coat)
  const look=lenses(b,glass,parent,material)
  const left=palp(b,-1,rand,coat),right=palp(b,1,rand,coat)
  return {head,tail,details(t,pitch,yaw,sense,shake,call){
    look(head,pitch,yaw,call+.103*shake)
    left(head,t,sense,shake,call)
    right(head,t,sense,shake,call)
  }}
}
