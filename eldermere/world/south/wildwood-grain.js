import {glaze} from '../carve.js'
import {random,TAU,mix} from '../land.js'
import {rounded} from '../heartwood.js'

const {sin,cos,max,min,abs}=Math

// All sizes are in metres. The main boughs, burls and strips of bark
// share a centre line so that a crooked trunk keeps its attachments.
export function onStem(stem,y) {
  let i=1
  while(i<stem.length-1&&stem[i][1]<y)i++
  const a=stem[i-1],b=stem[i],u=(y-a[1])/(b[1]-a[1])
  return [mix(a[0],b[0],u),y,mix(a[2],b[2],u),mix(a[3],b[3],u)]
}

export function step(p,angle,reach,rise,width=0,tone=1) {
  return [p[0]+sin(angle)*reach,p[1]+rise,p[2]+cos(angle)*reach,width,tone]
}

function knot(out,stem,y,angle,seed,r) {
  const p=onStem(stem,y),size=p[3],s=sin(angle),c=cos(angle)
  const w=r(.17,.32)*size,h=r(.38,.78)*size
  const rings=[[.03,.88,.07],[.5,.95,.17],[.67,1.04,.27],[.82,1.15,.86],
    [.96,1.18,1.27],[1.18,1.086,.76],[1.43,.91,.52]]
  out.surface(0x927458,12,rings.length-1,(u,v,i,j)=>{
    const [rad,t,light]=rings[j],a=TAU*u
    const grain=1+.13*sin(3*a+seed)+.09*sin(a*5)
    const yy=y+sin(a)*rad*h*grain,b=onStem(stem,yy),cross=cos(a)*rad*w*.91
    const offset=t*b[3]+.105*cross
    return [b[0]+s*offset+c*cross,yy,b[2]+c*offset-s*cross,light*(.74+.28*sin(a))]
  })
}

// Split shelf fungi grow in a shallow spiral on the wet side. The
// ochre lip projects beyond a dark band of older growth underneath.
function shelves(out,stem,y,angle,r) {
  for(let k=0;k<4;k++){
    const p=onStem(stem,y+.124*k),a=angle+.32*sin(1.77*k)
    const w=r(.119,.255)*(1-.136*k),b=step(p,a,p[3]*.84,0)
    const rows=[[.17,.31,.63],[.66,.295,.84],[1,.15,1.13],[.998,.077,.83],[.58,-.025,.41],[.04,-.31,.21]]
    out.surface(0xba7041,9,5,(u,v,i,j)=>{
      const [reach,lift,tone]=rows[j],phi=(u-.5)*3.68
      const tip=w*reach*(1+.091*sin(phi*4+1.23*k))
      const q=step(b,a+phi,tip,w*(lift+.063*sin(3*phi)-.14*abs(phi)))
      q[3]=tone
      if(j===2)q[6]=0xeab461
      return q
    })
  }
}

function root(out,stem,bearing,r,radius,level,bark) {
  const x=sin(bearing),z=cos(bearing),bend=r(-.36,.36)*radius
  // The last whorl plunges into the bank, including on the downhill
  // side. The swollen shoulder stays visible even on level ground.
  const scale=r(2.09,2.91)*radius,lift=r(1.65,3.64)*radius
  const shape=[[0,lift,.24,.49],[.17,lift*.43,.41,.65],[.34,.33*radius,.52,1.08],
    [.55,-.07*radius,.42,.89],[.79,-1.31*radius,.28,.54],[1,-4.11*radius,.09,.37]]
  const path=shape.map(([u,y,w,tone],i)=>{
    const a=onStem(stem,max(0,y)),side=bend*sin(u*4.28)
    const len=scale*u+a[3]*(i===0?.757:.454)
    return [a[0]+x*len+z*side,y,a[2]+z*len-x*side,w*radius,tone,.78]
  })
  out.tube(level===2?rounded(path,2):path,bark,level===2?7:4)
  if(level===2){
    const ridge=path.slice(1,5).map(([a,b,c,w,t],i)=>[a,b+w*.74,c,w*(i===3?.036:.138),t])
    out.tube(rounded(ridge,2),0x868446,4)
  }
}

export function trunk(out,stem,level,seed,bark) {
  const r=random(seed),n=level===0?5:level===1?10:23
  const line=level===2?rounded(stem,2):stem
  const last=stem.at(-1)[1],radius=onStem(stem,1.5)[3]
  const twist=(y,a)=>a+.113*y+.154*sin(.84*y+seed)+.061*sin(3*a+.8*y)
  const flutes=(y,a)=>.99+.075*sin(5*a+.41*y+seed)+.106*cos(3*a-.55*y)+.031*cos(11*a-.16*y)
  out.surface(bark,n,line.length-1,(u,v,i,j)=>{
    const p=line[j],y=p[1],a=TAU*u,t=twist(y,a),w=p[3]*flutes(y,a)
    const q=step(p,t,w,0)
    const lit=.87+.22*sin(t*2)+.109*sin(a*5+y*.21)
    q[3]=p[4]*lit*(1-.33*abs(cos(a*7+y*.13)))
    q[4]=u*2
    q[5]=y*.3
    q[6]=glaze(bark,0x778041,.48*max(0,cos(t+1.3)-.42*y))
    return q
  })
  if(!level)return
  const whorl=r(0,TAU),roots=radius>.6?9:6
  for(let i=0;i<roots;i++)root(out,stem,whorl+TAU*(i+r(-.22,.22))/roots,r,radius,level,bark)
  if(level<2)return
  // Follow gravity down the long flutes. Dark cracks and narrow
  // raised lips carry the engraving beyond the shader's cross-hatching.
  for(let i=0;i<42;i++){
    const angle=r(0,TAU),y0=r(-.25,5.2),h=r(1.47,5.5)
    const width=r(.017,.064),amount=r(.45,1.51),cut=sin(i*1.7)<-.41
    const dye=cut?0x24231e:glaze(bark,0xb9a167,r(.11,.36))
    out.surface(dye,2,8,(u,v)=>{
      const y=min(last-.45,y0+h*v),p=onStem(stem,y)
      const axis=angle+.094*sin(v*4.7+seed+i)+.057*cos(12*v+i*.71)
      const w=width*(.009+sin(v*3.14)),a=axis+(u-.5)*2*w
      const rad=p[3]*(flutes(y,a)+(.042+(u===.5?.052:0))*sin(3.14*v))
      const pt=step(p,twist(y,a),rad,0)
      pt[3]=(u===.5?1:.49)*amount*(y<.4?.48:1)
      return pt
    })
  }
  for(let i=0;i<3;i++)knot(out,stem,1.48+i*1.52+r(-.46,.22),whorl+2.39*i,seed+i,r)
  if(seed%3!==1)shelves(out,stem,r(.55,1.55),whorl+1.54,r)
}

// Secondary sprays and broken shoots. Twig tips point down in shelter,
// up on the weather side, giving each bough a distinct silhouette.
export function twigs(out,p,angle,len,bend,wood,r,level) {
  const tangent=r(-.65,.65)
  const mid=step(p,angle,len*.48,len*bend*.42,len*.039,.96)
  const end=step(mid,angle+tangent,len*.5,len*bend*.63,len*.005,1.25)
  out.tube([[p[0],p[1],p[2],len*.057,.67],mid,end],wood,3)
  if(level>1){
    const prong=step(mid,angle-tangent-1.06,len*.38,(bend*.36+.18)*len)
    out.rod(mid,prong,len*.024,wood,3,.001,1.15)
  }
}
