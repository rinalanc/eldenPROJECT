import { TAU, dice, range, mix, claret, plum, madder, crimson } from './wyrm-etch.js'
import { cheekAt } from './wyrm-rostrum.js'

const {cos,sin,abs,max,PI}=Math
const centre=-1.584
const seam=z=>.346+.32*(z-centre)+.092*(z-centre)**2
const almond=t=>max(0,1-t*t)**.743

// The blink retracts the cornea behind the orbital rim. The folds of
// the eyelids travel a much shorter distance at the corners of the eye.
export function closeLens(x,y,z){
  const side=Math.sign(x),v=seam(z)-.013
  return [cheekAt(side,z,v,.017)[0]-x,.962*(v-y),0]
}
export function orbit(b,gold,s,closed){
  const at=(z,y,d)=>cheekAt(s,z,y+seam(z),d)
  const rand=dice(61338+83*s)
  // A deep, nearly black socket leaves a rim around the small lit lens.
  b.surface((u,v,p)=>p[4],26,5,(u,v,i,j)=>{
    const a=u*TAU,l=cos(a),k=sin(a),r=.017+v
    const z=centre+.429*l*r
    const height=(k>0?.164:.207)*k*(1-.24*abs(l))*r
    const depth=[.049,.048,.052,.06,.073,-.022][j]
    return [...at(z,height,depth),.914-.19*k,j<4?0x150d17:j===4?0x391626:plum]
  },true,false,s>0)

  // Lay the slit, the radial fibres of the iris and its limbus on one
  // curved surface. This keeps a dark pupil even in the firelight.
  const cols=[-1,-.924,-.831,-.738,-.65,-.526,-.435,-.317,-.26,-.225,
    -.163,-.09,-.008,.041,.077,.16,.248,.32,.47,.563,.662,.764,.893,1]
  gold.surface((u,v,p)=>p[4],cols.length-1,12,(u,v,i)=>{
    const t=cols[i],k=v*2-1,slit=t+.09
    const x=t-.854*slit*k*k*range(abs(slit),.461,.153)
    const width=.269,z=centre+width*x
    const y=.111*almond(x)*k-.009
    const edge=x*x+.87*k*k
    const d=.086+.053*(1-.62*edge)
    const shade=(.832+.237*rand()+.106*sin(29*t-4*v))*(1-.512*range(k,.24,.98))*
      (1-.801*range(edge,.514,1.08))
    const tint=abs(slit)<.146?0x170b0c:edge>.869?0x7d2214:
      abs(slit)<.339?0xffc055:k>0?0xcd5916:0xf19726
    return [...at(z,y,d),shade,tint]
  },false,false,s<0)
  for(const [u,y,r] of [[-.092,.021,.022],[-.128,.043,.008]]){
    gold.surface(0xffe7a8,9,2,(q,v)=>{
      const z=centre+u+.891*cos(q*TAU)*r*v
      return [...at(z,y+sin(q*TAU)*r*v,.149+.006*(1-v)),1.046]
    })
  }

  for(const sign of [-1,1]){
    const top=sign>0,first=b.p.length/3
    b.surface((u,v,p)=>p[4],18,5,(u,v,i,j)=>{
      const f=2*u-1,z=centre+.406*f,arc=almond(f)
      const r=top?.102:.119
      const bulge=sin(v*PI)
      const y=sign*((r+.145*v)*arc+.076*v)-.009
      const d=.017+.107*arc+.089*bulge*arc-.187*v**3
      const p=at(z,y,d)
      const goal=at(z,y-(.013+sign*r)*arc*(1-v)**1.54,d+.015*(1-v)*arc)
      closed.set(first+19*j+i,goal.map((x,j)=>x-p[j]))
      const tint=j===0?claret:j===1?(top?0x91232a:0xc46135):j===2?crimson:madder
      return [...p,.969-.12*bulge+.223*arc,tint]
    },false,false,s*sign>0)
  }
}
