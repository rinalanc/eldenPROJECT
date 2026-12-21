import * as THREE from 'three'
import {TAU,mix} from '../land.js'

const {sin,cos,PI}=Math
const vec=(...args)=>new THREE.Vector3(...args)
const gold=0xe5ac54,foil=0xffdc88,copper=0x9f5727,lead=0x382416,patina=0x57735c
const amber=0xdd3916,turquoise=0x2caca1,agate=0x4b5ea3

// The last sector reuses the first set of vertices. A split along the
// view-facing meridian would leave an unbroken line in the highlights.
function revolve(out,color,sides,rows,point,flip=false){
  const start=out.count
  for(let j=0;j<=rows;j++)for(let i=0;i<sides;i++){
    const u=i/sides,v=j/rows
    const p=point(u,v,i,j)
    // Project the chased strokes across the metal. The close of the
    // loop cannot compress a whole turn of engraving into one facet.
    p[4]=.5+sin(TAU*u)/TAU
    out.point(p,color,1,u,v)
    if(!j)continue
    const a=start+(j-1)*sides+i,b=a+sides
    const c=start+(j-1)*sides+(i+1)%sides,d=c+sides
    if(flip)out.f.push(a,b,c,b,d,c)
    else out.f.push(a,c,b,b,c,d)
  }
}

// A gem is stepped into a bezel, with independent table and pavilion
// facets. The ink is deepest against the opening beneath the setting.
export function jewel(out,p,n,v,rx,ry,tint,large=false){
  const w=v.clone().cross(n).normalize(),s=n.clone().cross(w)
  const shape=(a,u,h,light)=>{
    const x=p.clone().addScaledVector(w,cos(a)*rx*u)
             .addScaledVector(s,sin(a)*ry*u).addScaledVector(n,h*rx)
    return [x.x,x.y,x.z,light]
  }
  const bands=large?
    [[-.471,.883,.36,lead],[-.061,1.039,.58,copper],[.046,1.024,1.146,foil],
     [.119,.921,1,gold],[.13,.857,.46,lead],[.115,.791,.59,copper],
     [.249,.739,1.204,foil],[.26,.679,.754,gold],[.181,.549,.39,lead]]:
    [[-.418,.849,.39],[.036,1.022,.87],[.129,.86,1.52],
     [.226,.771,.573],[.259,.683,1.13],[.165,.514,.47]]
  const sides=large?16:10
  revolve(out,gold,sides,bands.length-1,(u,v,i,j)=>{
    const [h,r,b,metal]=bands[j]
    return [...shape(TAU*u,r,h,b*(i%2?.83:1)),u,v,metal]
  })
  for(let j=0;j<sides;j++){
    const a=TAU*j/sides,b=TAU*(j+1)/sides
    const edge=shape(a,.623,.187,.287),rise=shape(b,.623,.187,.649)
    const cut=shape(a,.37,.517,.873)
    const low=shape(b,.37,.517,1.274)
    const flash=.91+.647*cos(a-2.34)
    out.triangle(edge,rise,cut,tint,flash*(j%2?.697:1.36))
    out.triangle(rise,low,cut,tint,flash*(j%2?1.621:.84))
    const centre=shape(0,0,.551,1.278)
    if(large&&j===5){
      const tip=shape(a+.143,.189,.547)
      out.triangle(cut,low,tip,0xffefce,1.19)
      out.triangle(cut,tip,centre,tint,.96)
      out.triangle(tip,low,centre,tint,.82)
    }else out.triangle(cut,low,centre,tint,.96+.463*cos(a+.41))
    if(large&&j%4===2){
      out.tube([shape(a,.894,.029,rx*.081),shape(a,.723,.287,rx*.067),
        shape(a,.553,.342,rx*.046),shape(a,.487,.302,rx*.03)],foil,6)
    }
  }
}
function signet(bronze,cut,finger,t,half,angle,tint,simple=false){
  const metal=simple?copper:gold
  const trim=simple?
    [[-1,-.127,.241,lead],[-.919,.123,.797,copper],[-.748,.156,1.197,foil],
     [-.537,.097,.423,lead],[0,.152,1.06,copper],[.537,.097,.478,lead],
     [.748,.157,1.133,gold],[.911,.112,.939,gold],[1,-.123,.369,lead]]:
    [[-1,-.123,.23],[-.952,.072,.62],[-.87,.143,1.34],[-.69,.141,1.059],[-.56,.086,.419],
     [-.421,.126,.67],[0,.172,1],[.421,.126,.67],[.57,.083,.379],
     [.71,.153,1.23],[.886,.143,1.111],[.968,.047,.45],[1,-.123,.21]]
  const profiles=trim.map(([dy])=>finger(t+half*dy))
  revolve(bronze,metal,32,trim.length-1,(u,v,i,j)=>{
    const [,r,b,tone]=trim[j]
    const a=TAU*u
    const flute=.5+.5*cos(12*a)
    const edge=simple&&j===4?.044*flute:0
    const {stone}=profiles[j].at(a,r+edge)
    return [stone.x,stone.y,stone.z,b*(.718+.388*flute),u,v,tone]
  },true)
  if(simple)return
  const joint=finger(t)
  const face=joint.d.clone().multiplyScalar(cos(angle)).addScaledVector(joint.w,sin(angle))
  const {stone}=joint.at(angle,.177)
  const radius=.556*joint.width
  jewel(bronze,stone,face,joint.n,radius,radius*1.26,tint,true)
  for(const sign of [-1,1]){
    const theta=angle+sign*.837
    const {stone:centre}=joint.at(theta,.173)
    const out=joint.d.clone().multiplyScalar(cos(theta)).addScaledVector(joint.w,sin(theta))
    jewel(cut,centre,out,joint.n,.216,.246,patina)
  }
}
// A soft taper around the arm keeps the fluted cuffs flush with the stone.
function cuff(sections,a,y,extra=0){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const p=sections[i-1],q=sections[i],t=(y-p[0])/(q[0]-p[0])
  const c=j=>mix(p[j],q[j],t)
  const x=c(1),z=c(2),angle=c(5)
  const w=(c(3)+extra)*sin(a)
  const d=(c(4)+extra)*cos(a)
  return vec(x+w*cos(angle)+d*sin(angle),y,z+w*sin(angle)-d*cos(angle))
}
function bracer({bronze,cut,sections,side}){
  const rim=[
    [43.031,-.254,.214,lead],[43.103,.263,.416,copper],
    [43.167,.39,.879,copper],[43.261,.47,1.32,foil],
    [43.392,.44,.62,copper],[43.41,.313,.495,lead],[43.561,.313,1.11,gold],
    [43.64,.333,1.027,copper],[43.717,.262,.518,lead],[44.16,.289,.798,patina],
    [44.611,.241,.878,patina],[45.02,.261,.696,lead],
    [45.136,.343,.897,gold],[45.238,.376,1.21,foil],[45.33,.18,.491,copper],
    [45.452,.291,1.11,gold],[45.531,.317,1.241,foil],[45.72,.223,.822,copper],
    [45.799,.103,.498,lead],[45.838,-.212,.314,lead]
  ]
  revolve(bronze,gold,72,rim.length-1,(u,v,i,j)=>{
    const [height,extra,b,tint]=rim[j]
    const a=TAU*u
    const edge=.053*sin(a*7+.413)+.134*cos(a+.34)
    const r=cuff(sections,a,height+edge,extra+.038*cos(a*18))
    return [r.x,r.y,r.z,b*(i%2?.834:1),u,v,tint]
  },true)
  for(let k=0;k<2;k++){
    const path=[]
    const start=TAU*16.5/18
    for(let j=0;j<=144;j++){
      const a=start+.097+(TAU-.194)*j/144
      const braid=sin(9*a+k*PI)
      const sink=.264*Math.max(0,1-Math.min(j,144-j)/4)
      const b=cuff(sections,a,44.381+.498*braid+.134*cos(a+.34),.394+.091*cos(9*a+k*PI)-sink)
      path.push([b.x,b.y,b.z,.089,.881+.287*braid])
    }
    cut.tube(path,k?gold:foil,7)
  }
  for(let i=1;i<18;i+=3){
    const a=TAU*(i+.5)/18
    const hold=cuff(sections,a,44.394+.134*cos(a+.34),.332)
    const along=cuff(sections,a,hold.y+.26,.332).sub(cuff(sections,a,hold.y-.26,.332)).normalize()
    const across=cuff(sections,a+.11,hold.y,.332).sub(cuff(sections,a-.11,hold.y,.332))
    const norm=along.clone().cross(across).normalize()
    const front=i===16
    const size=front?.964:.358
    const stone=front?(side>0?turquoise:amber):agate
    jewel(front?bronze:cut,hold,norm,along,size,size*(front?1.239:1.178),stone,front)
  }
  for(let j=0;j<2;j++){
    const band=[]
    for(let i=0;i<=48;i++){
      const a=TAU*i/48
      const b=cuff(sections,a,46.157+j*.242+.137*cos(a)-.059*j*sin(2*a),.134)
      band.push([b.x,b.y,b.z,j?.096:.151,i%2?.805:1])
    }
    bronze.tube(band,j?copper:gold,6)
  }
}
export function engrave(args){
  const {bronze,cut,digits,side}=args
  bracer(args)
  if(side>0){
    signet(bronze,cut,digits[1],.295,.068,-.743,turquoise)
    signet(bronze,cut,digits[3],.344,.086,-.36,amber)
    signet(bronze,cut,digits[3],.208,.024,.024,0,true)
    signet(bronze,cut,digits[0],.367,.047,-.13,0,true)
  }else{
    signet(bronze,cut,digits[0],.329,.074,-.055,agate)
    signet(bronze,cut,digits[2],.274,.071,-.562,amber)
    signet(bronze,cut,digits[1],.339,.034,-.126,0,true)
    signet(bronze,cut,digits[4],.282,.06,.01,0,true)
  }
}
