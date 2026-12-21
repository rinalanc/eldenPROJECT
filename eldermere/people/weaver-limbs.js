import * as THREE from 'three'
import { hinge } from './bestiary-rig.js'
import { TAU, vec, range, mix, clamp } from './etch.js'

const { sin, cos, min, max } = Math
export const peat=0x23281e, pine=0x344531, fur=0x52674b, reed=0x778960, flax=0xa4b986, chitin=0x121812
const pile=[peat,pine,fur,fur,reed,flax]

// A narrow leaf of hair, sunk at the root, bent at the light-catching elbow
// and tapering away. The final vertex has no width. Its normal belongs to
// the same combing as the shaft, even at a grazing angle.
const across=vec()
export function seta(b,color,p,n,dir,length,rise,width,value=1,fall=.015) {
  const w=across.crossVectors(dir,n).normalize().multiplyScalar(width)
  b.surface(color,1,2,(u,v)=>{
    const d=v*length, k=(2*u-1)*(v===0?.72:v===1?.015:1)
    const h=v===0?-rise*.22:v===1?rise*.82:rise
    return [p.x+dir.x*d+n.x*h+k*w.x,p.y+dir.y*d+n.y*h+k*w.y-fall*v*v,
      p.z+dir.z*d+n.z*h+k*w.z,value*(v===0?.43:v===1?.74:1.16)]
  },false)
}

// The resting anchors were picked on the uneven top and front faces of
// the bridge at z=-86. Each row runs from the sternum to a hooked claw.
const nest=[
  [
    [[-.78,-.03,1.13],[-1.73,.025,1.86],[-3.49,-3.97,4.19],[-3.87,-7.28,5.17],[-4.343,-8.82,4.88],[-4.5,-9.45,4.38]],
    [[-1,.076,.71],[-1.89,.13,.85],[-4.21,.88,1.63],[-6.22,.04,2.64],[-7.54,-3.87,4.23],[-7,-8.156,4]],
    [[-.97,.23,.14],[-1.57,.69,.27],[-4.06,5.1,.09],[-6.87,2.26,.58],[-7.48,-.77,.75],[-7,-2.657,.5]],
    [[-.82,.18,-.49],[-1.23,1.15,-.81],[-3.83,7.85,-1.49],[-6.21,6.34,-1.82],[-6.72,1.08,-2.79],[-6.5,-1.275,-3.5]]
  ],[
    [[.78,-.03,1.13],[1.53,-.083,1.71],[2.77,-4.71,4.73],[3.45,-6.97,5.17],[3.962,-7.65,4.75],[4,-8.07,4]],
    [[1,.076,.71],[1.74,.177,.93],[4.61,2.68,1.43],[6.13,1.18,2.47],[7.12,-1.42,2.01],[7.5,-3.39,1.25]],
    [[.97,.23,.14],[1.38,.71,.21],[3.04,5.79,.08],[5.57,5.64,.16],[6.74,1.08,.74],[6.25,-2.108,.5]],
    [[.82,.18,-.49],[1,1,-.76],[1.49,7.396,-1.61],[3.14,7.454,-2.29],[4.95,1.093,-3.72],[5.5,-1.635,-4]]
  ]
]

const span=['Coxa','Femur','Tibia','Metatarsus','Tarsus']
const widths=[.302,.327,.282,.218,.154]
const T=vec(),E=vec(),N=vec(),P=vec(),normal=vec(),tangent=vec(),up=vec(0,0,1)
function segment(b,start,end,part,pair,rand,coat,prev) {
  T.subVectors(end,start)
  const length=T.length()
  T.divideScalar(length)
  E.crossVectors(T,up).normalize()
  N.crossVectors(E,T)
  const radius=widths[part]*(pair===0?.943:1-.029*pair)*(part===1&&pair>1?1.08:1)
  const shade=pair===0?.566:.762
  const seed=rand()*TAU, barb=part===4, stretch=part===1&&pair>1
  const bow=(.052+.091*rand())*min(1,length*.32)*(start.x*E.x<0?-1:1)
  // Width varies sharply across a dark flexible joint, then picks up
  // again over the patella. A slight camber runs along the loaded shaft.
  function shell(a,t) {
    const crest=sin(a*5+seed+t*3.33)+.49*sin(a*8-t*5.91)
    const pad=range(t,-.048,.123)*(1-.46*range(t,.831,1.062))
    const knee=range(t,.627,.945)
    const muscle=part===1?.088*sin(Math.PI*range(t,.024,.706)):0
    const f=barb?1.07-.48*t:1+.034*sin(5.47*t+seed)+.13*knee+muscle-.146*t
    const r=radius*(.613+.371*pad)*f*(1+.046*crest)
    const wave=t*(1-t)*4
    const bend=(bow+.018*sin(t*8.33+seed))*wave
    const k=(.071*sin(4.75*t+seed)+.037)*wave
    const x=cos(a),y=sin(a)
    normal.copy(E).multiplyScalar(x).addScaledVector(N,y)
    P.copy(start).addScaledVector(T,t*length).addScaledVector(E,r*x+bend)
      .addScaledVector(N,r*y*.937+k)
    return (.256+.514*pad+.103*knee+.204*crest)*(1-.603*range(t,.962,.991))
  }
  const rows=part===0?7:stretch?21:barb?10:14, n=barb?11:16
  const first=b.uv.length
  b.surface(fur,n,rows,(u,v)=>{
    const a=u*TAU
    const value=shell(a,v)
    const lit=clamp(.51+.47*normal.y-.34*normal.x,.081,1)
    return [P.x,P.y,P.z,max(.092,value)*(.491+.423*lit)*shade]
  },false,false,true)
  for(let k=first;k<b.uv.length;k+=2) {
    const a=b.uv[k]*TAU,v=b.uv[k+1]
    b.uv[k]+=.015*sin(a*3+v*4.71+seed)+.006*sin(v*14.3+.74*sin(a*7))+.003*cos(v*24.71+seed+1.49*sin(a*4))
  }
  const joint=part===0?radius*.943:radius*.872
  if(part!==2)b.oval(peat,start.x,start.y,start.z,joint,joint,joint,9,6)
  coat.follow(b)
  coat.shaft(shell,radius,length,part,pair,P,normal)
  if(part===2) {
    // A rounded chitin shield bridges the abrupt turn of the knee.
    const cap=radius*1.108
    b.oval(pine,start.x,start.y,start.z,cap,cap*.987,cap*.953,13,9)
    coat.knee(prev,start,T,cap)
    for(let j=0;j<4;j++) {
      const theta=j*1.088+.361
      const row=[]
      for(let i=0;i<5;i++){
        const k=i/4, q=(.146+.937*k)*Math.PI
        P.copy(start).addScaledVector(T,-cap*cos(q)).addScaledVector(N,cap*.962*cos(theta)*sin(q))
          .addScaledVector(E,cap*1.007*sin(theta)*sin(q))
        row.push([P.x,P.y,P.z,.03+sin(k*Math.PI)])
      }
      b.line(j%3?fur:reed,row,.024,4,6)
    }
  }
  // Broad, overlapping locks pick out the long arcs between the joints.
  // Each follows the cambered shell, with one raised edge facing the light.
  if(part>0&&!barb) {
    const count=length>4?8:5
    for(let i=0;i<count;i++) {
      const a=seed+2.4*i,start=.023+.549*rand(),end=min(.978,start+(.86+rand()*1.17)/length)
      const sweep=.29*(rand()-.5),width=.128+.113*rand()
      shell(a,start)
      const lit=clamp(.47+.49*normal.y-.31*normal.x)
      const tint=lit>.69&&i%3===0&&pair!==0?flax:lit>.48?reed:i%2?fur:pine
      b.surface(tint,2,5,(u,v)=>{
        const curve=sin(Math.PI*v),edge=2*u-1
        const theta=a+sweep*v+.078*curve+edge*width*(.066+.934*curve)
        shell(theta,mix(start,end,v))
        P.addScaledVector(normal,(-.016+.061*curve)*(1-.57*edge*edge))
        return [P.x,P.y,P.z,shade*(.59+.35*lit)*(.42+.58*curve)*(1-.27*edge)]
      },false,false,true)
    }
  }
  // The short coverts lie close to the cuticle. The upper strands bend
  // and separate in groups, with only occasional long sensory bristles.
  const groups=Math.ceil(length*(barb?6:7))+3
  for(let i=0;i<groups;i++) {
    const a=rand()*TAU,t=.012+rand()*.891,long=rand()<.154
    const len=(long?.676:.383)+rand()*.18, sway=(rand()-.5)*.189
    const hue=rand()
    const count=long?1:2+Math.floor(rand()*3)
    for(let j=0;j<count;j++){
      const theta=a+.127*j+.054*rand(),u=t+.053*rand()
      shell(theta,u)
      const bright=clamp(.49+normal.y*.41-normal.x*.128+.261*rand())
      const index=clamp(Math.floor(hue*3.72+bright*2.91+rand()-.7),0,5)
      const h=long?.148+rand()*.099:.041+.088*rand()
      tangent.copy(T).addScaledVector(E,-sin(theta)*sway).addScaledVector(N,cos(theta)*sway)
      seta(b,pile[index],P,normal,tangent,min(len*(.76+.42*rand()),length*(1-u)+.062),
        h,long?.009:.012+.014*rand(),shade*(.59+.297*bright)*(1-.324*barb))
    }
  }
  if(barb) {
    // Two combs close around the edge of the stone.
    for(const side of [-1,1]) {
      const claw=[[-.24, .083,.052,1],[-.053,.072,.036,.91],[.043,.047,.004,.57],[.099,.018,-.063,.014]]
      function at([t,a,h,r]){
        const p=P.copy(end).addScaledVector(T,t).addScaledVector(E,a*side).addScaledVector(N,h)
        return [p.x,p.y,p.z,r]
      }
      b.line(peat,claw.map(at),.057,7,7)
      b.line(reed,claw.map(([t,a,h,r])=>at([t,a+.028*r,h+.042*r,r])),.011,4,6)
    }
  }
}

const scratch=vec(),offset=vec()
// Redirect the signalling leg in three stages, without changing the
// length of any segment. The small joints fold up last and unfold first.
const pivot=vec(),rotation=new THREE.Quaternion(),roll=new THREE.Euler(0,0,0,'ZXY')
function curl(points,k,x,y,z) {
  pivot.copy(points[k])
  rotation.setFromEuler(roll.set(x,y,z))
  for(let i=k+1;i<points.length;i++)points[i].sub(pivot).applyQuaternion(rotation).add(pivot)
}
function rig(b,knots,s,j,rand,coat) {
  const rest=knots.map(p=>vec(...p)),points=rest.map(p=>p.clone())
  const bones=[],lengths=[],dirs=[]
  for(let k=0;k<5;k++) {
    const bone=b.plate(span[k]+' '+(j+1)+(s<0?' L':' R'))
    bones.push(bone)
    segment(b,rest[k],rest[k+1],k,j,rand,coat,rest[k-1])
    lengths.push(rest[k].distanceTo(rest[k+1]))
    dirs.push(rest[k+1].clone().sub(rest[k]).normalize())
  }
  const pole=(a,b,c)=>{
    const v=rest[b].clone().sub(rest[a]),unit=rest[c].clone().sub(rest[a]).normalize()
    return v.addScaledVector(unit,-unit.dot(v)).normalize()
  }
  const femur=pole(1,2,3),shin=pole(1,3,5),toe=pole(3,4,5)
  const [coxa,a,bone,c,d]=lengths
  const near=rest[1].distanceTo(rest[3]),far=rest[3].distanceTo(rest[5])
  const span0=rest[1].distanceTo(rest[5])
  const base=dirs[0].clone().multiplyScalar(coxa)
  const root=points[0],hip=points[1],knee=points[2],wrist=points[3],ankle=points[4],foot=points[5]
  // Two nested triangles give each chain five rigid plates and a fixed
  // point of support. Share a change of reach between the two long levers
  // according to the spare arc in each pair of segments.
  return (frame,t,sense,lift,fold)=>{
    const weight=range(j,0,3)
    const ripple=sin(1.223*t+2.331*j+s)+.47*sin(.789*t-j*1.471+s)
    const flex=(.012+.018*weight)*ripple+.023*sense*cos(j*1.28+s)
    root.copy(rest[0]).applyQuaternion(frame.quaternion).add(frame.position)
    rotation.identity().slerp(frame.quaternion,.43-.21*weight)
    hip.copy(base).applyQuaternion(rotation)
    hip.y+=flex
    hip.setLength(coxa).add(root)
    foot.copy(rest[5])
    const reach=hip.distanceTo(foot)
    const ext=clamp((reach-span0)/max(.001,a+bone+c+d-span0))
    const A=mix(near,a+bone-.00006,ext),B=mix(far,c+d-.00006,ext)
    const bank=flex*(.521+.23*weight)
    offset.copy(shin)
    offset.y+=bank
    offset.z+=s*bank
    hinge(hip,foot,A,B,offset,wrist)
    offset.copy(femur)
    offset.z+=bank
    hinge(hip,wrist,a,bone,offset,knee)
    hinge(wrist,foot,c,d,toe,ankle)
    if(j===0&&s>0&&lift+fold>.00001) {
      curl(points,1,-.298*lift,-.021*lift,.028*lift)
      curl(points,2,-.689*lift,.013*lift,.103*lift)
      curl(points,3,.093*fold,-.05*fold,-.714*fold)
      curl(points,4,.151*fold,-.056*fold,-.547*fold)
    }
    for(let k=0;k<5;k++) {
      const bone=bones[k]
      bone.quaternion.setFromUnitVectors(dirs[k],scratch.subVectors(points[k+1],points[k]).normalize())
      bone.position.copy(points[k]).sub(scratch.copy(rest[k]).applyQuaternion(bone.quaternion))
    }
  }
}

export function legs(b,rand,coat) {
  const move=[]
  for(let i=0;i<2;i++)for(let j=0;j<4;j++)move.push(rig(b,nest[i][j],i?1:-1,j,rand,coat))
  return (frame,t,sense,lift,fold)=>{
    for(const contact of move)contact(frame,t,sense,lift,fold)
  }
}
