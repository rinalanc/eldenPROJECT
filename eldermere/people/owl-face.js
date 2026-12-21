import {FeatherMesh} from './owl-mesh.js'
import {clamp,range,mix,spline,circle,TAU,joint,dice} from './etch.js'

const {abs,cos,sin,exp,pow,PI,max,min,hypot}=Math
const half=[
 [0,.103],[.018,.124],[.049,.136],[.081,.134],[.118,.118],[.143,.087],[.154,.05],
 [.153,.004],[.145,-.032],[.130,-.067],[.107,-.094],[.074,-.118],
 [.039,-.134],[.012,-.143],[0,-.145]
]
function boundary(u){
  const [x,y]=spline(half,u>.5?2*(1-u):2*u)
  return [u>.5?-x:x,y]
}
function sink(x,y){
  const a=(abs(x)-.064)*31.61,b=(y-.025)*32.26
  return exp(-(a*a+b*b)*.826)
}
// The dish is concave toward each eye and folded over the bill, with
// the tawny ruff curled forward at its edge.
function dish(x,y){
  return -.161+.055*(x/.171)**2+.042*(y/.168)**2-.026*exp(-((x/.023)**2))+.013*sink(x,y)
}
function* ivoryMask(b,r){
  b.surface((u,v,[x,y])=>{
    const q=sink(x,y)
    return q>.49?0x673b1f:q>.266?0xab7750:q>.117?0xd8b989:v<.89?0xf7e9c9:0xeace9e
  },104,25,(u,v)=>{
    const [a,d]=boundary(u)
    const w=.001+v*.999
    const x=a*w,y=d*w
    const tuft=sin(u*TAU*47+sin(7*u)*4.7)*.00059*w
    const z=dish(x,y)+tuft-.0045*range(w,.72,.97)
    const q=.91-.142*sink(x,y)+.069*cos(53*u)*sin(32*u+w*3)-.218*range(w,.93,1)+.052*r()
    return [x,y,z,q]
  },true,false,true)
  yield
  // Several narrow turns in the disk rim rather than one unbroken band.
  const profile=[[.984,-.0033,1],[.997,-.006,1],[1.003,-.0056,.85],[1.016,-.0066,1],
    [1.035,-.0031,.98],[1.048,-.0002,.83],[1.071,.008,.944],[1.104,.026,.871],[1.09,.071,.648]]
  b.surface((u,v)=>v<.123?0xeec89a:v<.344?0x512c1e:v<.526?0xc18850:v<.751?0x83502f:0xaa7650,108,15,
    (u,v)=>{
      const [x,y]=boundary(u)
      const [radius,dz,value]=spline(profile,v)
      return [x*radius,y*radius,dish(x,y)+dz+.00092*sin(TAU*u*31),value*(.68+.295*r())]
    },true,false,true)
  // Individual pale hairs grow away from the two focal points in the ruff,
  // changing course at the heart-shaped boundary and at the bridge.
  for(let j=0;j<614;j++){
    if((j&127)===0)yield
    const u=r(),[ex,ey]=boundary(u),side=ex>=0?1:-1
    const atEdge=j<197
    const t=atEdge?.813+.151*r():.183+.623*r()
    const dx=ex-.064*side,dy=ey-.024
    const h=hypot(dx,dy),a=dx/h,c=dy/h
    const len=min(h*(1.016-t),(atEdge?.023:.013)+.021*r()),width=.00018+.00147*r()**2
    const x0=ex-dx*(1-t),y0=ey-dy*(1-t)
    const p=r()
    const col=atEdge?(p<.14?0x593626:p<.5?0xbb875f:0xffefcf):t<.371?(p<.34?0xa47857:0xf7dfb7):
      p<.171?0xb4956e:p<.374?0xdec79d:0xfff4d4
    b.surface(col,2,3,(u,v)=>{
      const k=len*v
      const w=(u*2-1)*width*(.051+.96*sin(PI*pow(v,.815)))
      const x=x0+k*a+w*c,y=y0+k*c-w*a
      const q=dish(x,y)-.0006-.0051*t*t-(1-abs(2*u-1))*.0012+.008*v**7
      return [x,y,q,.89+.164*v]
    },false,false,true)
  }
  yield
  // Broken lines around each eye turn into the pale ruff at the rim.
  // Their short, tapering ends follow the two concave facial discs.
  const brush=dice(1463249)
  for(let i=0;i<420;i++){
    const s=i%2?1:-1,a=TAU*(i/2+brush())/210
    const x=.064*s,y=.025
    const width=.000179+.000531*brush()**2
    const reach=.026+brush()*.022
    const tip=reach+.004+.024*brush()**1.17
    const curve=s*(.064+.058*brush())
    const hue=brush()<.36?0x704530:brush()<.5?0xb8845a:0xe1bb84
    b.surface(hue,1,3,(u,v)=>{
      const d=mix(reach,tip,v),t=a+curve*v
      const w=(2*u-1)*width*(.061+.94*sin(PI*pow(v,.671)))
      const px=x+cos(t)*d+w*sin(t),py=y+sin(t)*d-w*cos(t)
      const z=dish(px,py)-.00107-.00193*sin(v*PI)+.00152*v**7
      return [px,py,z,.721+.236*v]
    },false,false,true)
  }
  for(let i=0;i<84;i++){
    const u=i/84,[x,y]=boundary(u),k=1.026+.047*r()
    b.line(i%3?0xb88153:0xf9deaf,[
      [x*.991,y*.99,dish(x,y)-.004,.17],[x*1.037,y*1.04,dish(x,y)-.006,.92],[x*k,y*k,dish(x,y)+.003,.018]
    ],.00075+.000981*r(),3,3)
  }
}
function* calvarium(b,r) {
  function at(u,v,lift=0){
    const q=u-Math.floor(u),[x,y]=boundary(q),a=TAU*q
    const sx=sin(a),sy=cos(a)
    const xs=.183*sx,ys=.172*sy
    const plate=range(v,0,.348)
    const k=.5*PI*range(v,.182,1)
    const xx=mix(x*1.09,xs,plate)*cos(k),yy=mix(y*1.073,ys-.004,plate)*cos(k)
    const zz=mix(dish(x,y)+.006,.003,range(v,0,.378))+.185*sin(k)
    return [xx+sx*lift*cos(k),yy+sy*lift*cos(k),zz+lift*sin(k)]
  }
  b.surface((u,v,[x,y])=>y<-.097?0xe4c8a0:y<-.04?0xbe8854:v<.213?0xb5753e:0x965e3a,87,29,(u,v)=>{
    return [...at(u,v),.73+.243*r()+.08*sin(6*TAU*u+5*v)]
  },true,false,true)
  // Pearl flecks on the nape have an inky border on the trailing edge.
  for(let i=0;i<478;i++){
    if(i%56===0)yield
    const a=r(),t=r()**.93*.849
    const h=.048+.108*r(),w=.0017+.0063*r(),j=.009*(r()-.5)
    const c=r()
    const hue=c<.2?0x5a3b2c:c<.616?0xd8a578:c<.878?0xab7041:0xeac58f
    const pale=r()<.61
    b.surface(hue,2,4,(u,v)=>{
      const blade=.079+.915*pow(max(.001,sin(v*PI)),.647)
      const pos=at(a+(u-.5)*w*blade+j*v,t+h*v,.00058+.00231*blade*(1-abs(2*u-1)))
      return [...pos,(pos[1]<-.064?1.58:1)*(.57+.315*v)]
    },false,false,true)
    if(i%2===0){
      const u=a+j*.75, v=t+h*.75
      const [x,y,z]=at(u,v,.0021)
      const k=.0016+.00175*r()
      b.oval(0x50392d,x,y,z,k,k*.948,k*.928,5,4)
      if(pale)b.oval(0xf9dca2,...at(u,v-.002,.0039),k*.613,k*.597,k*.571,5,4)
    }
  }
}
function beak(b){
  // Pale bristles lap over the bridge of the bill. The dark mandible
  // is visible below the nostrils and tucked into the facial disk above.
  b.line(0x4d321f,[[0,-.017,-.155,.069],[0,-.039,-.181,.697],[0,-.054,-.197,.97],
    [0,-.074,-.199,.684],[0,-.096,-.208,.31],[0,-.112,-.203,.038]],.0156,15,17,false,.861)
  b.loft((u,v)=>v>.632?0xce9658:v>.274?0xf5cf87:0xd09551,
    [[-.113,.00071,.0007,-.203],[-.101,.0025,.0031,-.212],[-.084,.00567,.00547,-.2179],
      [-.067,.00855,.00634,-.217],[-.053,.0119,.00887,-.21],[-.042,.01224,.00931,-.202],
      [-.034,.0101,.00957,-.195],[-.021,.00537,.00891,-.177],[-.011,.0013,.007,-.168]],17,21)
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const root=(.004+i*.002)*side
      const top=-.00073*i-((i*7)%3)*.002
      const stop=-.034-i*.00249
      b.line(i%4===0?0xd9b77e:0xf6e9ca,[[root,top,-.16,.034],
        [root*.71,top-.017,-.181+.0007*i,.912],
        [root*.36+side*.008,stop+.007,-.199+.00087*i,.74],
        [root*.51+side*.008,stop,-.197+.00067*i,.172]],.00252,4,5)
    }
    b.oval(0x5b3924,.0073*side,-.043,-.2099,.0021,.00387,.00146,8,6,-.423,.214*side)
    b.line(0xf4d28e,[[.006*side,-.036,-.205,.081],[.009*side,-.04,-.209,.816],
      [.0115*side,-.046,-.21,.113]],.00116,4,5)
  }
  b.line(0xffdfab,[[.001,-.047,-.214,.045],[.002,-.056,-.22,1],
    [.002,-.075,-.225,.691],[.001,-.093,-.219,.067]],.00134,4,6)
}
function eye(head,materials,s,r){
  const anchor=joint(head,'Ruff and eyelid',s*.064,.025,-.149)
  anchor.rotation.y=-s*.236
  const socket=new FeatherMesh(),pupil=new FeatherMesh()
  for(let i=0;i<27;i++){
    const theta=(i/27)*TAU
    const a=cos(theta),d=sin(theta),x=.024*a,y=.022*d,k=.033+.021*r()
    socket.line(i%4===1?0x553525:0xa77144,[[x,y,-.007,.94],[x*1.14,y*1.14,-.004,.88],
      [a*k,d*k,-.008,.033]],.00163,3,4)
  }
  socket.oval(0x543226,0,.001,.002,.0318,.0306,.015,19,13)
  socket.loop(0x674536,circle(22,a=>[.031*sin(a),.029*cos(a),-.0071]),.0029,5,27)
  socket.mount(anchor,materials.plume,'Cinnamon sockets')
  const aperture=joint(anchor,'Palpebral opening',0,-.004,-.006)
  pupil.oval(0x2c1d19,0,.004,0,.0291,.0268,.0129,29,16)
  pupil.oval(0x150f11,0,.0051,-.0047,.0259,.024,.0124,28,14)
  pupil.oval(0x080709,-s*.0017,.0051,-.0074,.0194,.0192,.0126,20,12)
  pupil.line(0xa1683e,[[-.017,-.011,-.009,.054],[-.006,-.017,-.011,.862],
    [.004,-.0176,-.011,.671],[.017,-.01,-.007,.039]],.00173,4,9)
  pupil.oval(0xfaf1ce,-.006,.0144,-.0187,.00567,.0044,.0017,9,6,.094,.56)
  pupil.oval(0xffefb5,.003,.0158,-.0184,.00265,.00237,.00117,6,5)
  pupil.oval(0xae8064,.013,-.0044,-.0143,.00144,.00121,.0012,6,4)
  pupil.mount(aperture,materials.brass,'Reflected candles',false)
  const upper=joint(anchor,'Upper lid',0,-.002,-.008)
  const lids=new FeatherMesh()
  lids.line(0x271815,[[.041*s,.020,.002,.039],[.029*s,.017,-.001,.834],
    [.014*s,.023,-.006,.932],[.004*s,.025,-.008,1],[-.01*s,.022,-.006,.757],
    [-.02*s,.016,-.005,.406],[-.029*s,.003,-.001,.109]],.00369,5,12)
  lids.line(0xc78c5a,[[.037*s,.019,.002,.039],[.023*s,.023,-.004,.561],
    [.009*s,.029,-.002,.862],[-.007*s,.029,-.002,.774],[-.02*s,.019,-.005,.146]],.0028,4,7)
  lids.mount(upper,materials.plume,'Dark upper lash',false)
  return (blink,squint)=>{
    aperture.scale.y=clamp(1-blink*.982-.176*squint,.036,1.062)
    upper.position.y=-.002-.0263*blink-.006*squint
    upper.scale.y=1-.253*blink
    upper.rotation.z=s*.144*squint
  }
}

function lorgnette(head,materials){
  const frame=joint(head,'Reading glasses',0,-.04,-.212)
  const b=new FeatherMesh()
  b.line(0xc58c3d,[[-.023,.004,-.001],[-.018,.009,-.008],[-.01,.014,-.011],
    [0,.015,-.013],[.01,.014,-.011],[.018,.009,-.008],[.023,.004,-.001]],.00361,8,18)
  for(const s of [-1,1]){
    const contour=(a,w=1)=>{
      const x=.0369*cos(a)
      return [(.061+x*w)*s,.0246*sin(a)*w+.064*x,.003+.241*x]
    }
    b.loop(0x281b17,circle(26,a=>contour(a)),.0042,7,31)
    b.loop((u,v)=>sin(v*TAU)>.23?0xffdc89:0xb27a33,
      circle(36,a=>{const q=contour(a);q[2]-=.0027;return q}),.00234,6,39)
    b.line(0xffe7af,[contour(.97),contour(2.147),contour(2.613)].map(([x,y,z],i)=>[x,y,z-.0051,i===1?.894:.01]),.00132,3,8)
    b.line(0xae722f,[[s*.096,.006,.012],[s*.105,.005,.018],[s*.108,.009,.032],[s*.121,.017,.067],
      [s*.137,.021,.104],[s*.147,.024,.124,.417]],.0026,6,12)
    b.oval(0xeac475,s*.103,.006,.015,.0067,.0043,.0043,8,5)
    b.oval(0x754025,s*.104,.006,.0112,.00235,.00224,.0016,7,4)
  }
  b.mount(frame,materials.brass,'Beaten wire and tiny hinges',false)
  return frame
}
export function* makeFace(head,materials) {
  const b=new FeatherMesh(),r=dice(395330)
  yield* calvarium(b,r)
  yield* ivoryMask(b,r)
  yield
  beak(b)
  b.mount(head,materials.plume,'Heart of ivory down')
  yield
  const spectacles=lorgnette(head,materials)
  const left=eye(head,materials,-1,r)
  yield
  const right=eye(head,materials,1,r)
  return (blink,curious,inertia,t,offer=0)=>{
    left(blink,curious)
    right(blink*(1-.025*curious),curious*.67)
    spectacles.position.y=-.04+.0034*sin(t*2.1)-.005*inertia
    spectacles.rotation.x=.022-.071*inertia
    spectacles.rotation.z=.024+.027*curious+.048*offer
  }
}
