import {PI,random} from '../land.js'
import {archivolt,archFill} from '../city-mason.js'
import {block,place,C,hoop} from './drowned-fabric.js'

const {max,min,abs}=Math

// The projection into a particular roof facet uses the same diagonal as
// its two triangles. A loose slate can curl up at the toe while its nails
// and the darker lines of the battens stay seated in the intact courses.
function facet(deck,stations,rows,t,v) {
  let i=1,j=1
  while(i<stations.length-1&&stations[i]<t)i++
  while(j<rows.length-1&&rows[j]<v)j++
  const u=stations[i-1],b=stations[i],l=rows[j-1],h=rows[j]
  const x=(t-u)/(b-u),y=(v-l)/(h-l)
  const A=deck(u,l),C=deck(b,h),B=x<y?deck(u,h):deck(b,l)
  const a=1-max(x,y),k=abs(x-y),c=min(x,y)
  return [A[0]*a+B[0]*k+C[0]*c,A[1]*a+B[1]*k+C[1]*c,t]
}

export function slipped(q,seed,s,k,deck,stations,rows) {
  const r=random(1528+seed*61+s)
  const worn=seed===0||seed===8
  const count=worn?5:2
  const p=(t,v,d=0)=>{
    const [x,y]=facet(deck,stations,rows,t,v)
    return [x+s*d*.77,y+d*.64,t]
  }
  for(let i=0;i<count;i++){
    const t=r(-k+.93,k-.881),v=r(.223,.783)
    const width=r(.226,.328),h=r(.059,.072)
    const n=2+Math.floor(r()*3)
    // Small patches of sound oak push through where the lead has lifted.
    if((i+seed)%3===0){
      const left=t-width*n*.41
      for(let j=0;j<n;j++){
        const a=left+width*j
        q.trim.quad(p(a,v-h,.016),p(a+.213,v-h,.016),p(a+.209,v+h,.016),
          p(a,v+h,.016),C.pitch,.814)
        q.trim.rod(p(a,v-h,.021),p(a,v+h,.021),.024,C.oak,4)
      }
      q.trim.rod(p(left,v,.034),p(left+width*n,v,.034),.044,C.oak,4)
    }
    for(let j=0;j<n;j++){
      const a=t+(j-n*.5)*width,b=a+width*.933
      const top=v+h*r(.81,1.14)
      const low=v-r(.0,.051)
      const shift=r(-.063,.031),toe=r(.026,.104)
      const A=p(a+shift,low,toe),B=p(b+shift,low+.013,toe*.796)
      const D=p(b,top,.008),E=p(a,top,.009)
      const tint=r()<.513?C.shade:0x687366
      q.trim.quad(A,B,D,E,tint,r(.762,1.096))
      q.trim.quad(A,B,p(b+shift,low+.013,.002),p(a+shift,low,.002),C.pitch,.724)
      q.trim.triangle(A,E,p(a+shift,low,.002),C.tarn,.781)
      q.trim.triangle(B,D,p(b+shift,low,.003),C.shade,.537)
    }
  }
}

function opening(p,r,h,lit,broken) {
  const spring=h-r*1.417
  archFill(p.trim,0,.017,.019,r,spring,r*1.341,C.pitch,.361)
  if(lit)archFill(p.glass,0,.031,.039,r*.921,spring,r*1.172,0xc78837,.717)
  archivolt(p.trim,0,.017,.024,r,spring,r*1.341,
    [[-.013,.011,.492],[.043,.119,.753],[.088,.122,1.167],[.131,.034,.784]],C.ash,6)
  for(const i of [-2,-1,0,1,2]){
    const x=r*i*.287
    const top=h-r*(.141+.197*abs(i))
    if(broken&&i===-1)continue
    const y=broken&&i===1?spring*.46:top
    p.trim.rod([x,.03,.08],[x,y,.083],.024,C.iron,5,.017)
  }
  p.trim.rod([-r,spring*.636,.091],[r,spring*.636,.091],.027,C.iron,5)
  if(broken){
    p.oak.box(.09,.19,.11,r*1.691,.099,.043,C.oak,.416)
    p.oak.rod([-.546,.126,.152],[.193,spring+.132,.072],.049,C.oak,4,.037)
  }else{
    hoop(p.gilt,0,spring+.081,.117,r*.397,.023,C.gold,8)
  }
}

// Small salt-loft dormers break up the lowest slates. The tide has taken
// the shutters off the west one and reaches right up to its lower grille.
export function dormer(q,seed,s,k,deck) {
  const plots=[
    [0,1,-.562,.312,1.124],[0,1,.571,.283,.892],
    [1,-1,.077,.326,.862],[3,1,-.483,.243,.889],
    [5,-1,.426,.274,.967],[6,1,.497,.292,.974],
    [7,1,-.386,.31,.846],[8,1,.551,.431,1.07]
  ]
  for(const [id,side,offset,level,size] of plots){
    if(id!==seed||s!==side)continue
    const p=block(),t=k*offset
    const [x,y]=deck(t,level)
    const lit=id===0&&offset<0||id===7||id===3
    const broken=id===8||id===0&&offset>0
    // One cheek per side. Let it run back into the slates instead of
    // lying a second triangular cheek on the same masonry plane.
    const H=1.234,R=.683
    p.wall.box(0,.493,-.624,R*2,1.482,1.248,C.tuff,.814)
    p.wall.triangle([-R,H,0],[R,H,0],[.017,1.998,0],C.tuff,.961)
    p.trim.box(0,.031,.064,1.527,.137,.331,C.break,.849,.046)
    for(const d of [-1,1]){
      const u=d*(R+.161)
      p.trim.box(d*.577,.634,.079,.118,1.23,.232,C.break,.845,.033)
      p.trim.box(d*.577,1.155,.096,.19,.146,.277,C.ivory,.867,.038)
      p.roof.quad([u,1.147,.251],[u,1.147,-1.249],[.021,2.071,-1.821],[.021,2.071,.281],
        broken?C.tarn:0x774838,.967)
      p.trim.rod([u,1.147,.253],[.021,2.071,.283],.073,C.break,5,.062)
      p.trim.rod([u,1.143,.262],[u,1.143,-1.364],.059,C.shade,5)
    }
    p.trim.rod([.021,2.067,.303],[.021,2.067,-1.787],.089,C.break,5)
    opening(p,.379,1.347,lit,broken)
    if(lit){
      p.gilt.prism(.021,2.088,.137,.051,.027,.271,C.gold,6)
      p.gilt.prism(.021,2.343,.137,.063,.009,.199,C.gold,5)
    }
    place(q,p,x+s*.121,y,t,s*PI/2,size)
  }
}
