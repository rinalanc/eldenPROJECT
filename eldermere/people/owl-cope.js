import {FeatherMesh} from './owl-mesh.js'
import {clamp,range,mix,spline,circle,TAU,joint,dice,shapes} from './etch.js'

const {abs,cos,sin,exp,pow,PI,max,min,hypot}=Math
const sea=0x11564b,moss=0x235945,dusk=0x183729,damson=0x803335
const gilt=0xd8a14b,honey=0xf3cd7f,dull=0x9a622b,umber=0x5f3921
const steps=[
  [.182,.032,.061,.064],[.204,.101,.106,.053],[.238,.142,.142,.052],
  [.306,.165,.185,.034],[.379,.184,.215,-.003],[.472,.195,.219,-.043],
  [.538,.194,.207,-.061],[.595,.182,.187,-.068],[.644,.169,.174,-.075],
  [.714,.148,.157,-.076],[.746,.089,.129,-.078],[.752,.013,.029,-.08]
]
// Shingled scapulars wrap over the curved mantle. Each overlaps its
// neighbors and lifts at the trailing end, including when the wings fold.
export function* scales(b,profile,seed,start,vmax,rings,rows,azimuth=1.264){
  const r=dice(seed)
  for(let j=0;j<rows;j++){
    if(j%2===0)yield
    const row=(vmax-start)/rows
    const y=start+j*row
    const d=2*azimuth/rings
    const count=rings+(j%2===0?1:0)
    for(let i=0;i<count;i++){
      const a=(i-(count-1)/2+.042*(.5-r()))*d
      const w=d*(.634+.111*r()),len=row*(2.291+.238*r())
      const ys=y+.271*row*(r()-.5)
      const c=r(),shade=c<.223?0x74462a:c<.447?0xb26f35:c<.708?0x99562b:0x704026
      const spot=r()
      const side=r()<.5?-1:1
      function vane(u,v,h=0){
        const t=2*u-1
        const k=.12+.941*pow(max(.001,sin(PI*v)),.644)
        const q=clamp(ys+len*(1-v)+.37*row*t*t*range(v,.52,.987),.008,.984)
        const [height,rx,rz,z=0]=spline(profile,q)
        const tilt=a+t*w*k-.111*d*v
        const lift=.0012+.0046*k+.0098*v-.0021*abs(t)+.00151*sin(PI*u)+h
        return [sin(tilt)*(rx+lift),height,z+cos(tilt)*(rz+lift),.586+.42*v]
      }
      b.surface((u,v)=>v>.936?0xe2b378:v>.756?0x603a26:shade,4,6,(u,v)=>vane(u,v),false,false,true)
      b.line(0xe9b774,[[...vane(.5,.361,.001),.125],[...vane(.5,.61,.001),.711],
        [...vane(.5,.926,.0008),.061]],.00183,3,4)
      if(spot<.68){
        const a=.5+side*.189,t=.491+r()*.196
        const sz=.0026+.0021*r()
        b.oval(0x402918,...vane(a,t,.0016),sz,sz*1.214,sz,5,4)
        b.oval(0xffebba,...vane(a,t-.014,.0038),sz*.623,sz*.669,sz*.676,5,4)
      }
    }
  }
}
export function* makeBreast(parent,materials){
  const b=new FeatherMesh(),r=dice(4460174)
  b.loft((u,v)=>abs(u-.5)<.253?0xefe0be:abs(u-.5)<.324?0xbc8959:0x9d6037,steps,44,35,(p,a,v)=>{
    p[3]=.692+.268*range(v,.067,.481)+.087*r()+.037*sin(a*21+6*v)
    return p
  })
  for(let i=0;i<292;i++){
    if(i%96===0)yield
    const a=PI+(r()-.5)*3.43,t=.084+r()*.753,sz=.077+.104*r(),w=.012+.087*r()
    const ps=[0,.25,.5,.75,1].map(q=>spline(steps,t+(1-q)*sz))
    const p=r(),c=p<.113?0xb58c66:p<.246?0xd5b390:p<.515?0xffefcd:0xf1d8ae
    const at=(u,v,i,j)=>{
      const [y,xr,zr,z]=ps[j]
      const f=sin(v*PI),x=a+w*(u-.5)*(.083+.948*f**.586)
      const h=.0013+.0041*f+.0012*sin(u*PI)
      return [(xr+h)*sin(x),y-.023*v*(1-f),z+(zr+h)*cos(x),.68+.28*range(v,.147,.652)]
    }
    b.surface(c,2,4,at,false,false,true)
    if(i%5===0&&t>.202){
      const [x,y,z]=at(.5,.75,0,3),ex=.0036+r()*.004,ey=.0062+.0062*r()
      b.line(0x673f2b,[[x,y+ey,z,.104],[x+.002,y,z-.002,.798],[x-.002,y-ey,z,.16]],ex,4,3)
    }
  }
  yield* scales(b,steps,51235,.074,.592,11,7)
  yield
  const chest=b.mount(parent,materials.plume,'Flecked breast')
  const breath=shapes(chest,(x,y,z)=>{
    const k=range(y,.211,.502)*range(y,.718,.603)
    return [x*.034*k,.0032*k,(z-.01)*.03*k]
  })
  return breath
}
function mantle(a,v,h=0){
  const n=abs(a)/PI
  const furrow=.009*sin(19*a+2.83*v)+.012*sin(9*a-.76*v)
  const outside=sin(a)**2,edge=cos(a)
  const radial=h+v*v*furrow
  const dx=.177+.123*pow(v,.81)+radial
  const dz=.178+.075*v+radial+.017*outside*v*v
  const x=dx*sin(a)
  const y=.666+.037*outside+.052*n-(.232-.031*outside-.035*n)*v
    +.041*v*range(n,.01,.26)+.0057*pow(v,3)*cos(19*a)-.023*edge*(1-v)**3
  const z=-.075+.034*v-dz*edge
  return [x,y,z]
}
const gap=v=>.087+.313*(.964-v/.634)**2+.128*range(v,.45,.97)
function edge(u,v,s,h=0){
  return mantle(s*mix(gap(v),PI,u),v,h)
}
function border(b,s,y,hue,width,h) {
  const line=[]
  for(let i=0;i<49;i++)line.push(edge(i/48,y,s,h))
  b.line(hue,line,width,5,62)
}
// Twisted cords finish in a paired spiral, couched to the folded edge.
function tendril(b,s,a,v,hand){
  const path=[]
  for(let i=0;i<20;i++){
    const q=i/19, angle=q*TAU*1.157
    const z=hand*(.072-.063*q),h=.089-.076*q
    const t=a+sin(angle)*z, y=v+h*cos(angle)
    path.push([...mantle(s*t,y,.0107),1.13-.823*q])
  }
  b.line(umber,path,.00258,4,23)
  b.line(honey,path.map((p,i)=>[p[0]+.0006*s,p[1]+.001,p[2]-.00085,p[3]]),.00173,4,23)
  b.oval(gilt,...mantle(s*a,v,.0125),.0028,.0031,.0028,6,4)
}
function sprig(b,s,base,sweep,y0,height,curl){
  const a=(q,o=0)=>s*(base+sweep*q+o)
  const v=q=>y0+height*q+curl*sin(PI*q)
  const pos=(q,o=0,j=0,h=.008)=>mantle(a(q,o),v(q)+j,h)
  b.line(0xb67e36,Array.from({length:9},(_,i)=>[...pos(i/8),1.12-i*.089]),.00245,4,11)
  for(let i=0;i<7;i++){
    const q=.119+i*.129,t=i%2?1:-1
    const da=.068+.079*(1-i*.113),dy=.117*(1-i*.061)*(i===6?.36:t)
    const side=Math.sign(sweep)
    const before=pos(q)
    b.line(gilt,[[...before,.916],[...pos(q,da*.53*side,dy*.287),.8],[...pos(q,da*side,dy*.82),.116]],.00167,4,4)
    b.surface(i%3?gilt:honey,2,5,(u,v)=>{
      const k=(2*u-1)*(.01+sin(v*PI)*.99)
      const x=side*(da*v-k*.023)
      const y=dy*(v**.831)+k*.024
      return [...pos(q,x,y,.009+.0024*sin(PI*u)*sin(PI*v)),.701+.264*u]
    },false,false,s<0)
    b.line(dull,[[...pos(q,0,0,.01),1],[...pos(q,.052*side,.41*dy,.011),.781],
      [...pos(q,.086*side,.753*dy,.011),.051]],.00114,3,4)
  }
}
export function* makeCope(parent,materials){
  const embroidery=new FeatherMesh(),velvet=new FeatherMesh(),chain=new FeatherMesh()
  for(const s of [-1,1]){
    velvet.surface((u,v)=>v<.063?moss:v<.112?dusk:v<.914?sea:v<.944?dusk:damson,87,22,(u,v)=>{
      const [x,y,z]=edge(u,v,s)
      return [x,y,z,.834+.123*sin(49*u+v*3)+.068*sin(19*u-v*2)]
    },false,false,s<0)
    border(velvet,s,0,sea,.0122,.0026)
    border(velvet,s,.126,dusk,.007,.0041)
    border(velvet,s,.886,dusk,.0065,.004)
    yield
    border(velvet,s,.956,0x9b4540,.0059,.0043)
    border(velvet,s,1,0x481f23,.0052,.0051)
    border(embroidery,s,.072,dull,.00169,.0054)
    border(embroidery,s,.924,dull,.00178,.0062)
    for(let i=0;i<4;i++){
      const x=i*.0073
      velvet.line([0x331a1d,damson,0x95443a,dusk][i],
        Array.from({length:14},(_,j)=>edge(x,j/13,s,.0067)),i===1?.00482:.0036,5,26)
    }
    yield
    for(let i=0;i<49;i++) {
      const q=(i+.262)/49
      embroidery.line(i%4?gilt:honey,[[...edge(q,.16,s,.006),.034],[...edge(q+.005,.132,s,.0149),.86],
        [...edge(q+.009,.103,s,.007),.174]],.0022,4,3)
      embroidery.line(dull,[edge(q,.927,s,.007),edge(q+.007,.963,s,.011)],.00161,3,2)
    }
    sprig(embroidery,s,.298,.539,.782,-.401,-.056)
    yield
    sprig(embroidery,s,.511,.692,.781,-.113,.013)
    sprig(embroidery,s,.549,.544,.676,-.361,-.032)
    tendril(embroidery,s,.693,.394,-1)
    tendril(embroidery,s,.949,.539,1)
    tendril(embroidery,s,.826,.776,-1)
    tendril(embroidery,s,1.271,.339,1)
    tendril(embroidery,s,1.571,.76,-1)
    sprig(embroidery,s,1.337,.826,.48,-.11,.064)
    sprig(embroidery,s,1.427,.611,.481,.263,.021)
    sprig(embroidery,s,2.242,.66,.658,-.257,.082)
    yield
    for(const [a,v] of [[.414,.684],[1.261,.486],[2.187,.619],[2.971,.429]]){
      for(let i=0;i<6;i++){
        const theta=TAU*i/6
        const arc=.061*cos(theta),dy=.078*sin(theta)
        embroidery.line(i%2?dull:honey,[[...mantle(s*a,v,.011),.447],
          [...mantle(s*(a+.589*arc),v+.681*dy,.012),1],
          [...mantle(s*(a+arc),v+dy,.01),.119]],.0053,5,4)
      }
      embroidery.oval(gilt,...mantle(s*a,v,.015),.008,.008,.008,7,4)
    }
    const [x,y,z]=mantle(s*.237,.439,.012)
    embroidery.oval(umber,x,y,z,.021,.021,.011,14,8)
    embroidery.loop(gilt,circle(16,a=>[x+.0162*cos(a),y+.0162*sin(a),z-.009]),.00325,5,19)
    embroidery.oval(honey,x,y,z-.011,.009,.009,.0064,11,6)
    embroidery.oval(0x774229,x,y,z-.018,.0046,.0046,.0027,9,5)
    if(s>0){
      for(let i=0;i<=8;i++) {
        const q=i/8
        chain.loop(i%2?gilt:0xb47831,circle(12,a=>[(2*q-1)*x+.00952*cos(a),
          y-.005-.013*sin(q*PI)+(i%2?.00582:.00214)*sin(a),z-.022-.012*sin(q*PI)+(i%2?.00142:.00542)*sin(a)]),.00293,5,13)
      }
    }
  }
  yield
  const wear=[velvet.mount(parent,materials.velvet,'Pine-green silk, edged in oxblood'),
    embroidery.mount(parent,materials.brass,'Hand-worked sprays of barley and rue')]
  chain.mount(parent,materials.brass,'Double brooch and nine brass rings')
  yield
  const shapesOn=wear.map(piece=>shapes(piece,
    (x,y,z)=>{
      const a=range(abs(x),.148,.283)*range(y,.713,.481)
      return [-x*.237*a,.192*a,.018*a]
    },(x,y,z)=>{
      const a=range(z,.012,.152)*range(y,.709,.485)
      return [.007*sin(x*29)*a,.046*a,.056*a]
    }))
  return (reach,air)=>{
    for(const m of shapesOn){m[0]=reach;m[1]=air}
  }
}