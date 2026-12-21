import {Carving,glaze} from '../carve.js'
import {random,TAU,mix} from '../land.js'
import {rounded,leaflet} from '../heartwood.js'
import {onStem,step,trunk,twigs} from './wildwood-grain.js'

const {sin,cos,min}=Math

export const hardwoods=[
  {name:'Winter ash',seed:244,h:16.2,r:.574,w:5.73,bark:0x7a6652,lean:3.86,limbs:9},
  {name:'Lightning oak',seed:47,h:12.74,r:.833,w:6.77,bark:0x4c392a,lean:1.55,limbs:7},
  {name:'Oak of the mire',seed:815,h:16.48,r:.924,w:6.37,bark:0x60502e,lean:2.07,limbs:9,
    deep:0x263527,mid:0x53612e,high:0xaaa351},
  {name:'Vesper beech',seed:578,h:12.36,r:.485,w:5.42,bark:0x633e2b,lean:1.82,limbs:8,
    deep:0x631f15,mid:0xb94419,high:0xf89930,copper:true}
]

// Each terminal branch grows a group of overlapping crowns. The
// underside sags and breaks into sprays where daylight gets through.
function crown(out,kind,p,angle,size,seed,level) {
  const r=random(seed),skew=r(-.172,.227),width=r(.81,1.074)
  const s=sin(angle),c=cos(angle)
  const palette=[kind.deep,glaze(kind.deep,kind.mid,.37),kind.mid,glaze(kind.mid,kind.high,r(.18,.64))]
  const tone=r(.73,1.19)
  function edge(a,radius,y){
    const l=radius*(.84+.149*cos(a*3+seed)+.091*sin(a*7)+.089*cos(5*a+seed))
    const x=sin(a)*l*width,z=cos(a)*l,lift=y+.154*sin(3*a-seed)*radius+z*skew
    return [p[0]+size*(x*c+z*s),p[1]+size*lift,p[2]+size*(z*c-x*s)]
  }
  const n=level===0?6:level===1?9:12
  const banks=level===0?[[.017,-.513],[1.18,.007],[.002,.523]]:
    [[.012,-.387],[.696,-.253],[.911,-.043],[.759,.193],[.488,.404],[.001,.446]]
  out.surface(kind.mid,n,banks.length-1,(u,v,i,j)=>{
    const a=TAU*u+.4*v,[rad,lift]=banks[j],q=edge(a,rad,lift)
    const broken=.81+.129*sin(31*a+seed)+.195*cos(11*a+seed)
    q[3]=tone*(.57+v*.51)*broken
    q[6]=palette[Math.round(v*3)]
    return q
  })
  for(let i=0;i<9;i++){
    const k=random(seed+i*411+5)
    const a=seed+2.399963*i+k(-.26,.26),y=k(-.284,.24)
    const reach=k(.64,.916),girth=k(.242,.413)
    const shade=k(.62,1.203)*tone
    const pigment=glaze(kind.mid,kind.high,k(.024,.617))
    const center=edge(a,reach,y),direction=a+angle
    const ss=sin(direction),cc=cos(direction)
    const squash=k(.56,.879),bow=k(-.68,.12)
    function tuft(b,rad,up){
      const w=girth*size*(1+.092*cos(3*b-seed)+.137*sin(b*5+a))
      const x=sin(b)*w*rad,z=cos(b)*w*rad
      return [center[0]+x*cc+z*ss,center[1]+up*w*squash+z*bow,center[2]+z*cc-x*ss]
    }
    if(!level){
      const bottom=tuft(0,.41,-1.1),top=tuft(0,.32,.99)
      const left=tuft(-1,.99,-.01),right=tuft(1,1.02,.06),q=tuft(0,1.118,-.3)
      out.triangle(top,left,q,pigment,.946*shade)
      out.triangle(top,q,right,pigment,.923*shade)
      out.triangle(bottom,right,left,kind.mid,.624*shade)
      continue
    }
    const rows=level===1?[[.031,-1.076],[1.193,-.029],[.036,1.091]]:
      [[.024,-.864],[1.008,-.16],[.843,.449],[.009,1]]
    out.surface(kind.mid,level===1?4:6,rows.length-1,(u,v,j,t)=>{
      const b=TAU*u-.53*v,q=tuft(b,...rows[t])
      q[3]=shade*(.66+.517*v)*(.87+.24*cos(a*2+b*5))
      q[6]=v>.64?pigment:palette[Math.round(v*3)]
      return q
    })
    // Staggering the hanging leaves keeps a ragged contour in silhouette.
    for(let j=0;j<(level===1?2:5);j++){
      const b=k(-1.81,1.85),drop=k(-1.24,.87)
      const vein=tuft(b,.52,drop*.28),tip=tuft(b,level===1?1.46:1.272,drop)
      const side=tuft(b+k(.23,.66),1.132,drop-.176)
      const color=glaze(kind.mid,kind.high,k(.21,.81))
      const lit=shade*k(.67,1.42)
      out.triangle(vein,side,tip,color,lit)
      if(level===1)continue
      const h=min(.314,size*.15)*k(.78,1.29)
      const axis=direction+b
      const ridge=tuft(b-.275,1.16,drop+.146)
      out.triangle(vein,tip,ridge,pigment,lit*.54)
      out.triangle(side,tip,ridge,color,lit*1.31)
      leaflet(out,tip,axis,h,h*k(-1.26,.42),h*k(.18,.32),color,lit,.223,true)
      if(j<3)leaflet(out,ridge,axis+.47,h*.84,h*k(-1.16,.42),h*.23,pigment,lit*.83,.25,true)
      if(j>1)continue
      leaflet(out,side,axis-.74,h*.77,h*k(-.925,.08),h*.23,pigment,lit*.81,.27,true)
    }
  }
}

function branch(out,line,wood,level,thick){
  if(!level){
    out.tube(line,wood,3)
    return
  }
  const path=level===2&&thick?rounded(line,2):line
  out.tube(path,wood,thick?(level===2?8:5):level===2?5:3)
}

function limb(out,stem,kind,i,level){
  const seed=kind.seed*31+i*147
  const r=random(seed),wood=kind.bark,leafy=!!kind.mid
  const t=(i+r(.1,.9))/kind.limbs
  const y=kind.h*mix(.231,.86,t)
  const a=2.399963*i+kind.seed+r(-.29,.32)
  const length=kind.w*(1-.442*t)*r(.72,1.29)*(1+.074*kind.lean*sin(a))
  const incline=r(-.061,.249)+.59*t
  const bend=r(-1.06,1.1),girth=kind.r*(.521-.293*t)*r(.72,1.13)
  const pos=onStem(stem,y),base=[pos[0],y,pos[2],girth,.66]
  const q=step(base,a,length*.21,length*(incline*.23+.147),girth*.761,.832)
  const knot=step(q,a+bend*.27,length*.247,length*(incline*.24-.034),girth*.675,.968)
  const spur=step(knot,a-bend*.198,length*.139,length*(incline*.16+.092),girth*.395,.937)
  const fork=step(spur,a+bend*.453,length*.209,length*incline*.25,girth*.283,1.24)
  const end=step(fork,a+bend,length*.229,length*(incline*.18+.116),girth*.056,1.04)
  fork[0]+=.147*kind.lean
  end[0]+=.238*kind.lean
  branch(out,[base,q,knot,spur,fork,end],wood,level,true)

  if(leafy)crown(out,kind,end,a+bend,r(.365,.548)*kind.w,seed+41,level)
  const fronds=leafy?3:4
  for(let j=0;j<fronds;j++){
    const k=random(seed+533*j+31)
    const p=[knot,spur,fork,q][j],w=p[3]*k(.356,.655)
    const s=j%2?1:-1,phi=a+s*k(.534,1.44)
    const span=length*k(.28,.54)
    const height=span*(j===3?k(-.64,.62):k(.31,1.39))
    const origin=[p[0],p[1],p[2],w,.821]
    const mid=step(p,phi,span*.413,height*.37,w*.677,1.07)
    const rider=step(mid,phi+s*.437,span*.252,height*.424,w*.36,.88)
    const tip=step(rider,phi-s*.277,span*.313,height*.26,w*.031,1.161)
    rider[0]+=.107*kind.lean
    tip[0]+=.246*kind.lean
    if(!level&&!leafy){
      const stroke=[origin,mid,rider,tip]
      for(let n=0;n<2;n++){
        const a=n===0?phi:phi+1.57,dx=cos(a),dz=-sin(a),dy=n===0?0:.8
        out.surface(wood,1,3,(u,v,m,j)=>{
          const [x,y,z,r,tone]=stroke[j],d=(u-.5)*r*2
          return [x+dx*d,y+dy*d,z+dz*d,tone]
        })
      }
    }
    else if(level)branch(out,[origin,mid,rider,tip],wood,level,false)
    else if(j===0||j===2&&i%2===1)out.tube([origin,mid,tip],wood,3)
    if(leafy&&(j===0||j===2&&i%2===1)){
      crown(out,kind,tip,phi,kind.w*k(.235,.372),seed+j*97,level)
    }
    if(!level)continue
    twigs(out,rider,phi+s*.85,span*k(.287,.563),k(-.32,.75),wood,k,level)
    if(!leafy||level===2){
      twigs(out,tip,phi-s*.78,span*.339,k(.24,1.45),wood,k,level)
      twigs(out,mid,phi-s*.94,span*.267,k(-1.26,.34),wood,k,level)
    }
    if(level===2&&!leafy){
      const reach=step(tip,phi+.65,.064,span*.163,w*.088)
      out.rod(tip,reach,w*.149,wood,4,.004)
      twigs(out,reach,phi,span*.285,1.493,wood,k,level)
      twigs(out,mid,phi+1.31,span*.436,1.018,wood,k,level)
    }
  }
  if(level===2){
    // Moss follows the upper side of the older, horizontal limbs.
    const seam=[q,knot,spur,fork].map(([x,y,z,r],j)=>[x,y+r*.891,z,r*(j===3?.091:.241),.823])
    out.tube(rounded(seam,2),leafy?0x7e7b37:0x78704b,5)
    for(let k=0;k<6;k++){
      const b=seam[k%3],phi=a+k*2.41
      leaflet(out,b,phi,.247,.146,.062,0x909244,.85,.33,true)
    }
  }
}

export function broadleaf(kind,level){
  const out=new Carving(),{seed,h,lean,bark,r}=kind
  const bend=seed%2?1:-1
  const stem=[
    [-.02,-r*1.78,.013,r*1.72,.27],[0,.026,0,r*1.46,.58],
    [-.127*bend,.091*h,-.112,r*1.051,.86],[.172*bend,.167*h,-.224,r,1.097],
    [.063*lean+.363*bend,.271*h,-.081,.88*r,1.17],[.173*lean+.217*bend,.392*h,.18,.81*r,.843],
    [.414*lean-.158*bend,.493*h,.411,.611*r,.876],[.383*lean-.27*bend,.629*h,.483,.594*r,.93],
    [.62*lean+.211*bend,.714*h,.061,.367*r,1.118],[.73*lean,.837*h,.302,.25*r,.92],
    [.91*lean,.896*h,.102,.134*r,1.008],[lean,h,-.274,.012*r,1.09]
  ]
  trunk(out,stem,level,seed,bark)
  for(let i=0;i<kind.limbs;i++)limb(out,stem,kind,i,level)
  if(kind.mid)crown(out,kind,stem.at(-1),.886,kind.w*.459,seed*2,level)
  return out
}
