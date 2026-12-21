import {Carving,glaze} from '../carve.js'
import {random,mix,smooth} from '../land.js'
import {onStem,step,trunk,twigs} from './wildwood-grain.js'

const {sin,cos,max,pow}=Math

export const firs=[
  {name:'Black fir',h:19,r:.407,w:4.12,seed:981,lean:.83,base:.274,n:52,drop:.675,
    bark:0x60412b,shadow:0x142e2a,light:0x556e46},
  {name:'Storm spruce',h:23,r:.453,w:4.49,seed:269,lean:2.75,base:.309,n:51,drop:.52,
    bark:0x624536,shadow:0x19332f,light:0x667c5b},
  {name:'Tarn larch',h:15,r:.346,w:4.77,seed:794,lean:1.37,base:.376,n:40,drop:.335,
    bark:0x724427,shadow:0x354423,light:0x9a9842}
]

// A bent spine with two unequal fans. The outer comb droops under
// gravity while the youngest shoots turn back up towards the light.
function bough(out,kind,p,angle,span,rise,light,seed,level) {
  const r=random(seed),s=sin(angle),c=cos(angle)
  const width=r(.283,.422),lip=r(.41,.78),sweep=r(-.231,.223)
  const a=r(.63,1.32),b=r(.69,1.23),drop=kind.drop*r(.68,1.06)
  const ridge=glaze(kind.shadow,kind.light,r(.138,.59))
  const margin=glaze(kind.shadow,kind.light,r(.45,.97))
  const shade=glaze(kind.shadow,0x101c1c,.24)
  function tip(t,side=0,tooth=0){
    const bow=sweep*t*t,w=side*(side<0?a:b)*width*pow(max(.001,sin(t*3.12)),.68)
    const along=t+tooth*(.125-.03*t),across=bow+w*(1+tooth*.086)
    const pitch=t*rise+(.018+.166*t)*t*t
    const arch=.036*sin(t*3.14)-drop*t*(.83+.17*t)
    return [p[0]+span*(s*along+c*across),
      p[1]+span*(pitch+arch-Math.abs(w)*lip-tooth*(.169+.203*drop)),
      p[2]+span*(c*along-s*across)]
  }
  function sheet(t,side,tooth,dye,v){
    const pos=tip(t,side,tooth)
    return out.vertex(...pos,dye,light*v,(side+1)*.5,t)
  }
  if(!level){
    // The broad silhouette of a bough survives across the valley.
    const root=sheet(.002,0,-.18,ridge,.63)
    const key=sheet(.461,0,-.171,ridge,.88)
    const end=sheet(1,0,.055,margin,.97)
    const dark=sheet(.439,.067,1.132,shade,.51)
    for(const side of [-1,1]){
      const low=sheet(.308,side*1.073,.551,shade,.72)
      const tip=sheet(.733,side,.645,margin,.76)
      out.f.push(root,key,low,low,key,tip,tip,key,end,low,tip,dark,dark,root,low)
    }
    return
  }
  const divisions=4
  let previous
  for(let j=0;j<=divisions;j++){
    const u=j/divisions,t=.013+u*.971
    const h=.69+t*.55
    const left=sheet(t,-1,j===divisions?.06:.064,shade,h*.69)
    const top=sheet(t,0,-.18,ridge,h)
    const right=sheet(t,.91,j===divisions?.06:.125,shade,h*.78)
    if(j){
      const [l,m,b]=previous
      out.f.push(l,left,top,l,top,m,m,top,b,b,top,right)
    }
    previous=[left,top,right]
  }
  // The inner shoots hang in the shade of older branches. Keep a
  // dark core behind the open, curling sprays on the outside.
  const bud=sheet(.028,0,-.22,ridge,.52)
  const heart=sheet(.329,.009,-.15,ridge,.67)
  const curtain=sheet(.451,.088,.916,shade,.46)
  for(const side of [-1,1]){
    const wing=sheet(.362,side*1.04,.424,shade,.49)
    out.f.push(bud,wing,curtain,heart,curtain,wing)
  }
  // Broken sweeps on the skyline. The same tips recur at each
  // distance, down to the needle sprays on the ends of the branch.
  const count=level===1?14:16
  for(let i=0;i<count;i++){
    const rr=random(seed+i*341)
    const side=i%2?1:-1
    const t=.178+((i*.381966+.13)%1)*.782
    const breadth=rr(.63,1.28),tooth=rr(.19,.974)
    const root=sheet(t-.203,side*.061,-.123,ridge,.53)
    const shoulder=sheet(t-.089,side*.84,.034,ridge,.69)
    const end=sheet(t,side*breadth,tooth,margin,rr(.46,1.02))
    out.f.push(root,shoulder,end)
    const lit=sheet(t+.062,side*.547,-.05,margin,rr(.76,1.21))
    out.f.push(root,end,lit)
    const under=sheet(t-.023,side*breadth*.78,tooth+.168,shade,.64)
    // The curl is free to swing down, but it must not double back into
    // the blade. Keep a perceptible fold about the shared outer edge.
    const [a0,a1,a2]=[3*root,3*shoulder,3*end],v=out.p
    const x=v[a0]-v[a1],y=v[a0+1]-v[a1+1],z=v[a0+2]-v[a1+2]
    const dx=v[a2]-v[a1],dy=v[a2+1]-v[a1+1],dz=v[a2+2]-v[a1+2]
    const nx=y*dz-z*dy,ny=z*dx-x*dz,nz=x*dy-y*dx
    const norm=Math.hypot(nx,ny,nz),k=under*3
    if(norm>1e-10){
      const dist=((v[k]-v[a1])*nx+(v[k+1]-v[a1+1])*ny+(v[k+2]-v[a1+2])*nz)/norm
      if(Math.abs(dist)<.014*span){
        const s=((dist<0?-1:1)*.014*span-dist)/norm
        v[k]+=nx*s;v[k+1]+=ny*s;v[k+2]+=nz*s
      }
    }
    out.f.push(shoulder,under,end)
    if(level===1)continue
    for(let k=0;k<3;k++){
      const u=t+(k-1)*.053,v=side*breadth*rr(.77,1.29)
      const mid=sheet(u-.109,v*.63,.021,ridge,.59)
      const tine=sheet(u,v,tooth*rr(.69,1.37),margin,rr(.87,1.39))
      const curl=sheet(u+.048,v*.871,tooth*.58,ridge,.85)
      out.f.push(mid,tine,curl)
    }
  }
  const girth=max(.014,span*.021)
  const rib=t=>[...tip(t,0,.05),girth*(1.03-t),.64+.26*t]
  out.tube([rib(0),rib(.43),rib(.79),rib(.972)],kind.bark,level===2?4:3)
  if(level===2&&span>1.13){
    for(const side of [-1,1]){
      const start=tip(.28,side*.04,.14)
      const end=tip(.63,side*.86,.42)
      out.rod(start,end,girth*.38,kind.bark,3,.002,.74)
    }
    // Ochre pendant cones sit below the heavier outside shoots.
    if(r()<.21){
      const q=tip(.72,.72,.51)
      out.turn(q[0],q[2],[[q[1]-.17,.01,.36],[q[1]-.134,.039,.94],
        [q[1]-.045,.041,.63],[q[1]+.048,.008,.35]],0xb56c32,5)
    }
  }
}

export function evergreen(kind,level){
  const out=new Carving(),r=random(kind.seed)
  const {h,r:radius,w,lean,n}=kind
  const stem=[]
  for(const [t,k,shade] of [[-.083,1.58,.19],[.004,1.41,.34],[.054,1.13,.79],
    [.14,1,.94],[.29,.82,1.11],[.48,.68,.92],[.64,.53,.84],[.81,.28,.77],
    [.92,.139,.93],[1,.008,1.18]]){
    const drift=t*t
    stem.push([lean*drift+.153*t*sin(t*13.12),t*h,.21*t*sin(15*t+kind.seed),radius*k,shade])
  }
  trunk(out,stem,level,kind.seed,kind.bark)
  for(let k=0;k<14;k++){
    const y=r(2.97,kind.base*h+.54),p=onStem(stem,y)
    const a=2.39996*k+kind.seed,l=r(.48,1.56)
    const q=step(p,a,l,r(-.71,.51),.024),tone=r(.54,1.15)
    if(!level)continue
    out.rod(p,q,.071,kind.bark,4,.015,tone)
    if(level===2){
      const twig=random(kind.seed+k)
      twigs(out,q,a,l*twig(.26,.59),twig(-.67,.21),kind.bark,twig,level)
    }
  }
  const shoot=random(kind.seed+295)
  for(let k=0;k<n;k++){
    const t=(k+shoot(.067,.914))/n
    const y=h*mix(kind.base,.996,t)
    const p=onStem(stem,y)
    const phi=2.399963*k+shoot(-.28,.28)+kind.seed
    const wind=1+.087*lean*sin(phi)
    const reach=w*wind*(.794+.316*smooth(0,.214,t))*pow(1-t,.584)
    const span=max(.233,reach*shoot(.651,1.16))
    const rise=.121+.118*t+shoot(-.17,.18)
    const value=shoot(.643,1.072)*(.761+.518*t)
    bough(out,kind,p,phi,span,rise,value,kind.seed*99+k*461,level)
  }
  return out
}
