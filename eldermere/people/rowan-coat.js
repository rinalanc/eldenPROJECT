import {TAU, clamp, mix, range, spline, dice} from './etch.js'
import {shoeLeg} from './farrier.js'
import {RowanMesh, section, dye, hill, coat, horn, metal, leather, hair, bay, ash, brass, brown} from './rowan-tools.js'

const {sin,cos,abs,PI,exp,max}=Math
// Along the spine, from pectorals to dock. Width, height of back, keel.
// A shallow saddle behind the withers and an uphill line under the loin.
const ribs=[
  [-.992,.008,1.179,1.15],[-.974,.095,1.29,1.018],[-.947,.155,1.362,.94],
  [-.905,.203,1.421,.894],[-.84,.253,1.487,.845],[-.766,.288,1.531,.817],
  [-.686,.311,1.559,.792],[-.606,.324,1.578,.773],[-.529,.335,1.576,.759],
  [-.45,.346,1.554,.747],[-.377,.35,1.524,.735],[-.293,.357,1.492,.723],
  [-.201,.365,1.472,.718],[-.103,.372,1.459,.719],[.002,.374,1.455,.732],
  [.103,.367,1.461,.754],[.193,.351,1.479,.784],[.275,.333,1.509,.817],
  [.354,.329,1.532,.845],[.438,.343,1.549,.855],[.521,.361,1.558,.855],
  [.604,.369,1.559,.853],[.688,.358,1.545,.86],[.767,.33,1.519,.869],
  [.836,.278,1.48,.899],[.891,.208,1.422,.945],[.931,.142,1.351,.991],
  [.952,.081,1.286,1.053],[.961,.008,1.172,1.156]
]
const rounds=32

// A single chart over the trunk, shoulders, neck and limbs. At each
// shoulder the strokes run over the blade and down into the forearm.
// Across the rump they sweep around the thigh without a change of chart.
export function coatFlow(geometry,first,count,offset=[0,0,0],relief=1) {
  const {position:p,uv,color}=geometry.attributes
  for(let k=first;k<first+count;k++){
    const x=p.getX(k)+offset[0],y=p.getY(k)+offset[1],z=p.getZ(k)+offset[2]
    const side=Math.sign(x),r=abs(x)
    const front=hill(z,-.694,.267)*hill(y,1.122,.304)
    const rear=hill(z,.638,.381)*hill(y,1.024,.273)
    const sweep=.086*sin(4.89*y+1.386*z+.68*x)+.024*sin(7.23*z-6.45*y)
    // Wrap the gluteals around a tilted axis. A planar chart would
    // form a closed whorl at the outermost point of the hip.
    const lower=range(y,.919,.563)
    const radial=mix(.047+Math.hypot(x,.033),.042+abs(r-.218),lower)
    const hock=.659+.049*hill(y,.501,.106)-.103*hill(y,.836,.159)
    const axis=mix(hock,.619+.386*(y-1.187),range(y,.74,1.074))
    const roll=Math.atan2(z-axis,radial)
    const skirt=.714+mix(.378,.123,lower)*roll+.032*sin(8.22*y+1.812*roll)+.029*rear
    const knee=Math.atan2(z+.597-.073*hill(y,.805,.151),radial)
    const shank=-.571+mix(.311,.123,lower)*knee+.021*sin(10.64*y+2.13*knee)
    // Carry the stroke around the breast and either side of the windpipe.
    // As the poll rises, the axis follows the curve of the cervical spine.
    const riseY=y-1.137
    const throatAxis=-.622-.368*(riseY+Math.hypot(riseY,.154))+.068*hill(y,.771,.156)
    const turn=Math.atan2(z-throatAxis,.077+r)
    const breast=-.622+.377*turn+.031*sin(7.81*y+1.625*turn)-.015*front
    const barrel=.109+z-.022*r+.42*sweep
    const sides=mix(barrel,skirt,range(z,.008,.636))
    const flow=mix(sides,mix(shank,breast,range(y,.638,.995)),range(-z,-.047,.493))
    uv.setXY(k,.517+.241*flow,.113+.374*y+.043*sin(3.17*z+3.1*y))
    if(!relief)continue
    const outer=range(r,.054,.277)
    const blade=z+.694-.749*(y-1.17)
    const scapula=hill(y,1.191,.223)*hill(blade,0,.061)
    const cut=hill(y,1.149,.168)*hill(blade,.082,.037)
    const triceps=hill(y,1.079,.146)*hill(z,-.535,.092)
    const elbow=hill(z,-.564,.127)*hill(y,.949+.39*(z+.619),.032)
    const cheek=hill(z,-.903,.076)*hill(y,1.125,.147)
    const V=hill(y,1.174,.16)*range(-z,.919,.981)
    const thigh=z-.68+.544*(y-1.11)
    const ham=hill(y,1.122,.217)*hill(thigh,.046,.115)
    const channel=hill(y,1.064,.211)*hill(thigh,-.105,.055)
    const stifle=hill(y,.966,.113)*hill(z,.498,.091)
    const cord=hill(y,1.589,.231)*hill(z,-.814-.69*(y-1.336),.046)
    const throat=hill(y,1.552,.171)*hill(z,-.876-.712*(y-1.336),.041)
    const rise=(1.12*scapula+.77*triceps+.611*cheek+.82*ham+.867*stifle)*outer+.774*cord
    const dip=(.752*cut+.589*elbow+.828*channel)*outer+.706*throat
    const xx=side*relief*(.013*rise-.012*dip)
    const zz=V*(.007*hill(r,0,.043)-.011*hill(r,.102,.068))
    p.setXYZ(k,x+xx-offset[0],y-offset[1],z+zz*relief-offset[2])
    const d=1+relief*(.316*rise-.412*dip-.164*V*hill(r,0,.071))
    color.setXYZ(k,color.getX(k)*d,color.getY(k)*d,color.getZ(k)*d)
  }
  geometry.computeVertexNormals()
}
function croup(x,y,z){
  const rump=range(z,.265,.612)*range(z,1.005,.763)
  return Math.sign(x)*.052*rump*hill(y,1.412,.128)*range(abs(x),.026,.163)
}
function profile(row,a) {
  const [z,w,high,low]=row
  const c=cos(a),s=sin(a),l=abs(s),back=range(z,.23,.53)
  const channels=hill(z,.588,.267)*range(c,.55,.94)
  const flank=hill(z,.318,.132)*hill(c,-.198,.352)
  const shoulder=hill(z,-.691,.211)*hill(c,.12,.65)
  const spring=(.5+.5*c)
  const x=s*w*(1+.047*c+.021*shoulder-.071*flank+.029*back*hill(c,.539,.337))
  const y=mix(low,high,spring)-.025*channels*exp(-29*l*l)+.012*back*hill(l,.47,.25)*max(c,0)
  const value=.88+.29*c+.09*l-.24*flank-.14*hill(c,-1,.34)+.11*shoulder
  return [x+croup(x,y,z),y,z,value]
}
export function rib(z,a) {
  return profile(section(ribs,z),a)
}
const coatColor=(u,v,[x,y,z])=>dye(0x5a3028,bay,.24+.72*range(y,.77,1.29)+.14*hill(z,-.687,.19))
const vertex=(row,j)=>row*rounds+(j+rounds)%rounds

// A socket is a shared contour in the trunk. The arm, thigh and neck grow
// from these five openings. There are no intersecting ellipsoids for hips.
function socket(left,right,from,to,side) {
  const edge=[],beyond=[]
  function sample(i,j,di,dj){
    edge.push(vertex(i,j*side))
    beyond.push(vertex(i+di,(j+dj)*side))
  }
  for(let j=to;j>from;j--)sample(right,j,1,0)
  for(let k=right;k>left;k--)sample(k,from,0,-1)
  for(let j=from;j<to;j++)sample(left,j,-1,0)
  for(let k=left;k<right;k++)sample(k,to,0,1)
  return {edge,beyond,angle:k=>TAU*(k-.5*(to-from))/edge.length}
}

export function trunk(b){
  const holes=new Set()
  function cut(left,right,from,to,side){
    for(let i=left;i<right;i++)for(let j=from;j<to;j++){
      holes.add(vertex(i,side<0?-j-1:j))
    }
    return socket(left,right,from,to,side)
  }
  const limbs=[true,false].flatMap(fore=>[-1,1].map(side=>{
    const patch=fore?cut(3,10,5,14,side):cut(17,25,3,14,side)
    return {...patch,side,fore}
  }))
  // The neck circle runs from -X across the back to +X, opposite to
  // the leg openings. The angle is adjusted for this different winding.
  const neck=cut(1,10,-4,4,1)
  neck.edge.reverse()
  neck.beyond.reverse()
  neck.angle=i=>TAU*(i+5)/neck.edge.length
  b.cut(coat).surface(coatColor,rounds,ribs.length-1,(u,v,i,j)=>profile(ribs[j],u*TAU),true,false,true)
  b.i=b.i.filter((index,i)=>!holes.has(Math.floor(i/6)))
  for(let j=1;j<rounds-1;j++){
    const start=rounds*(ribs.length-1)
    b.i.push(0,j,j+1,start,start+j+1,start+j)
  }
  return {limbs,neck,count:b.count}
}

const foreShape=[
  // height, transverse and sagittal radius, longitudinal and lateral shifts
  [.082,.059,.061,-.025,.001],[.11,.055,.056,-.016,.001],
  [.145,.045,.046,-.002,0],[.182,.044,.051,.012,0],
  [.208,.052,.062,.021,.001],[.229,.05,.06,.023,.001],
  [.256,.041,.048,.02,0],[.294,.034,.042,.015,0],
  [.348,.032,.041,.012,0],[.401,.033,.042,.012,0],
  [.434,.037,.046,.01,0],[.461,.044,.052,.008,0],
  [.482,.049,.061,.006,0],[.503,.054,.066,.005,-.001],
  [.53,.053,.069,.01,-.002],[.555,.047,.063,.013,-.002],
  [.588,.048,.064,.021,-.002],[.647,.062,.079,.034,0],
  [.708,.075,.093,.052,.002],[.772,.084,.109,.078,.002],
  [.831,.084,.121,.094,-.001],[.89,.099,.146,.078,-.005],
  [.947,.119,.17,.035,-.006],[1.013,.138,.196,-.009,-.009],
  [1.096,.151,.218,-.046,-.011],[1.184,.156,.232,-.059,-.014],
  [1.261,.153,.234,-.047,-.017],[1.346,.125,.221,-.014,-.028],
  [1.455,.09,.168,.04,-.052],[1.54,.037,.103,.056,-.117]
]
const hindShape=[
  ...foreShape.slice(0,7),
  [.297,.035,.044,.01,0],[.352,.033,.043,.016,0],
  [.397,.034,.045,.029,0],[.439,.039,.054,.044,0],
  [.472,.046,.066,.056,0],[.494,.052,.08,.064,.001],
  [.517,.056,.085,.067,.001],[.538,.054,.087,.061,0],
  [.559,.051,.082,.046,0],[.594,.054,.089,.026,-.002],
  [.64,.064,.113,.004,-.003],[.704,.08,.143,-.036,-.008],
  [.763,.097,.167,-.076,-.012],[.828,.111,.197,-.106,-.012],
  [.884,.123,.218,-.115,-.013],[.94,.134,.235,-.105,-.011],
  [1.008,.144,.257,-.068,-.006],[1.09,.156,.267,-.039,-.002],
  [1.177,.167,.26,-.021,-.001],[1.263,.165,.243,-.014,-.007],
  [1.342,.153,.216,-.01,-.017],[1.405,.137,.191,-.009,-.024],
  [1.467,.106,.157,-.015,-.041],[1.55,.061,.108,-.029,-.112]
]
const sock=0xe6be8d
function shadeLeg(white,y,a) {
  const r=range(y,.276+.016*sin(3*a),.674)
  if(white) {
    const lip=.299+.029*cos(2*a-.319)+.013*sin(5*a)+.008*cos(7*a)
    if(y<lip+.019)return dye(sock,ash,range(y,lip-.014,lip+.019))
  }
  return dye(ash,bay,.046+.936*r)
}

// Stretch the extensor over the front of the cannon. Behind it the two
// tendons resolve as narrow raised planes, dividing at the heel. Higher
// up, a broader bevel describes the elbow and the sweep of the haunch.
function limbPoint(leg,row,a) {
  const [y,w,d,z,shift]=row
  const {fore,side,x,root}=leg
  const c=cos(a),s=sin(a),outside=range(s,-.24,.55)
  const cannon=hill(y,.353,.117)
  const heel=hill(y,.213,.034)*hill(c,.91,.45)
  const carpus=hill(y,.514,.038)
  const groove=hill(c,.33,.22)*cannon
  const tendon=hill(c,.667,.189)*cannon
  const bone=hill(c,-.517,.297)*hill(y,.371,.178)
  const lower=hill(c,-.38+1.31*(y-.654),.323)*hill(y,.706,.172)
  const high=fore?hill(c,-.18+1.32*(y-1.051),.243)*hill(y,1.115,.202):
     hill(c,.26-1.114*(y-1.008),.234)*hill(y,1.036,.262)
  const front=hill(c,-.727,.352)*hill(y,fore?1.11:.967,.169)
  const rear=hill(c,.76,.242)*hill(y,fore?.858:1.123,fore?.096:.227)
  const peak=hill(c,1,.267)*hill(y,fore?.526:.539,.021)
  const depression=fore?hill(y,.922,.048)*hill(c,.52,.34):hill(y,1.104,.116)*hill(c,-.855,.26)
  const bevel=.089*bone-.129*groove+.091*tendon+.08*carpus*(c*c-.48)+.092*heel
  const grain=.83*lower+.79*front+.73*rear-.96*high-.79*depression
  const xx=x+side*(shift+w*s*(1+bevel+.072*grain*outside))
  const zz=root+z+d*c*(1+.118*heel+(fore?.117:.156)*peak+.059*rear+.035*front)
  const value=.72+.33*outside+.182*grain+.239*bone-.251*groove+.184*tendon+.159*peak
    +.046*carpus-.18*depression+.071*heel+.021*cos(9*a+8*y)
  return [xx+croup(xx,y,zz),y,zz,value]
}

// The first eleven samples are the actual points fitted to the ground by
// the gait solver. Keep these on the rigid hoof and all on a single plane.
function hoof(b,{x,root,white,fore,side},{edge,angle},coronet){
  const center=root-.056
  const wall=white?0x88634b:0x3e302e
  const rim=.007
  b.cut(metal).surface(0x72635c,11,1,(u,v)=>{
    const a=TAU*u
    return [x+(.074+.002*v)*sin(a),rim+.01*v,center+(.096+.002*v)*cos(a),.82+.32*v]
  })
  // Concave sole and the frog, framed by a worn horseshoe. The rear
  // branches end before reaching the bulbs of the heel.
  b.cut(horn).surface(0x322320,22,3,(u,v)=>{
    const a=u*TAU,r=.025+.975*v
    return [x+r*.074*sin(a),.012+.012*(1-r*r),center+r*.096*cos(a)]
  })
  b.cut(metal).surface(0x85746a,18,2,(u,v)=>{
    const a=.591+u*(TAU-1.182),r=.772+.228*v
    return [x+r*.073*sin(a),.011+.001*cos(v*TAU),center+r*.095*cos(a),.92+.34*sin(v*PI)]
  },false)
  for(const s of [-1,1]){
    b.cut(horn).line(0x533c33,[[x+.027*s,.014,center+.062,.82],
      [x+.017*s,.015,center+.028,1],[x,.016,center-.021,.09]],.011,5,4,false,.36)
  }
  // Keratin splays forward above the iron. The horn is slightly fluted,
  // with a curved coronet and two distinct bulbs above the heel.
  const sections=[
    [.015,.076,.098,-.055],[.022,.077,.098,-.054],
    [.044,.074,.089,-.045],[.067,.069,.077,-.034],
    [.078,.062,.066,-.027]
  ]
  b.cut(horn).surface(wall,edge.length,6,(u,v,i,j)=>{
    const a=angle(i),c=cos(a),s=sin(a)
    const heel=range(c,-.47,.89)
    const press=range(v,.1,.94)
    const stria=cos(6*a-.14)+.6*sin(9*a+.128)
    const split=hill(c,1,.102)
    const value=.785+.221*v+.091*stria+.126*cos(4*a)+.14*hill(v,.163,.13)
    if(j===6)return [...coronet(i).slice(0,3),.86*value]
    const [y,w,d,z]=spline(sections,j/5)
    return [x+side*w*s*(1-.064*heel+.017*stria),y-.014*heel*press,
      root+z+d*c-.008*split*press,value]
  },true,false,side<0)
  for(const s of [-1,1]){
    b.cut(coat).oval(white?0xb28460:0x382726,x+s*.025,.078,root+.007,.027,.019,.032,8,5)
    for(let k=0;k<3;k++) {
      const a=s*(1.32+k*.39)
      b.cut(metal).oval(0x7b685a,x+.075*sin(a),.03,root-.051+.095*cos(a),.003,.004,.005,5,3)
    }
  }
  // Short fetlock feather, lying over the rear tendon and breaking into
  // fine, slightly irregular ends instead of a single pointed hook.
  const rand=dice(fore?281:783)
  for(let i=-4;i<=4;i++){
    const r=.0094*i,f=1-abs(i)/5,z=root+.079-.013*(1-f)
    const low=.127+.034*(1-f)+.017*rand()
    const color=white?(i%3===1?0xc38c60:0xd5ad7d):(i%3?0x2c2020:0x4c332b)
    b.cut(hair).line(color,[
      [x+r*.67,.237,z-.023,.39],[x+r,.213,z+.003,.91],
      [x+r*1.12,.183,z+.008+f*.005,.77],
      [x+r*1.19+.003*rand(),low,z+.015+rand()*.01,.018]
    ],.0088,4,5,false,.64)
  }
}

export function soften(trunk,{edge,beyond},piece,start,step,offset=[0,0,0]){
  const count=edge.length,rows=13
  for(const field of ['position','color']){
    const shift=field==='position'?offset:[0,0,0]
    const source=trunk.attributes[field].array
    const target=piece.attributes[field].array
    const span=count*3
    let a=new Float32Array((rows+2)*span)
    for(let i=0;i<span;i++)a[i]=source[beyond[Math.floor(i/3)]*3+i%3]-shift[i%3]
    for(let j=0;j<=rows;j++){
      const root=3*start+j*step*span
      a.set(target.subarray(root,root+span),span*(j+1))
    }
    let b=a.slice()
    for(let n=0;n<16;n++){
      for(let j=1;j<=rows;j++)for(let i=0;i<span;i++){
        const k=j*span+i
        const cross=a[j*span+(i+3)%span]+a[j*span+(i+span-3)%span]
        const smooth=(cross+a[k+span]+a[k-span])*.25
        const rate=.782*range(j,rows,.5)*(j===1?.529:1)
        b[k]=mix(a[k],smooth,rate)
      }
      const swap=a
      a=b;b=swap
    }
    for(let j=0;j<rows;j++){
      target.set(a.subarray((j+1)*span,(j+2)*span),3*start+j*step*span)
    }
    for(let i=0;i<span;i++)source[edge[Math.floor(i/3)]*3+i%3]=a[span+i]+shift[i%3]
  }
}

// The two breast leathers share the arm mesh. Give each of their control
// points the weight of the muscle it crosses, fading into the sternum.
function collar(b,s){
  const path=[
    [.373,1.294,-.333],[.341,1.271,-.401],[.329,1.236,-.481],
    [.346,1.207,-.558],[.357,1.172,-.638],[.362,1.132,-.711],
    [.349,1.108,-.773],[.32,1.085,-.829],[.279,1.063,-.875],
    [.221,1.039,-.912],[.16,1.023,-.946],[.098,1.013,-.969],[.04,1.007,-.987]
  ].map(([x,y,z])=>[x*s,y,z])
  const guides=[[0,0],[9,20],[10,17],[11,16],[12,14],[14,13],[15,13],
    [17,14],[18,15],[20,18],[21,20],[0,0],[0,0]]
  const first=b.count
  const samples=[]
  function segment(t){
    for(let k=first+samples.length;k<b.count;k++)samples.push(t??b.uv[k*2+1])
  }
  b.belt(brown,path,.034,[0,1,0],25,.428)
  segment()
  for(const j of [-1,1]){
    const rim=path.map(([x,y,z],i)=>{
      const q=range(i,4,10)
      return [x+s*(1-q)*.008,y+.024*j,z-.008*q]
    })
    b.cut(leather).line(0xc1844a,rim,.0032,4,23)
    segment()
  }
  for(const i of [2,4,6,8,10]){
    const [x,y,z]=path[i],q=range(i,5,10)
    b.cut(metal).oval(brass,x+s*.012*(1-q),y,z-.013*q,.0087,.009,.0096,7,5)
    segment(i/12)
  }
  return (index,weight,base,span)=>{
    const keys=guides.map(([k,j])=>[k?weight.getX(base+j*span+k):0])
    for(let i=0;i<samples.length;i++){
      const k=first+i,w=clamp(spline(keys,samples[i])[0])
      index.setXYZW(k,4,5,0,0)
      weight.setXYZW(k,w,1-w,0,0)
    }
  }
}

export function buildLeg(parent,mat,patch,torso) {
  const {fore,side,edge,angle}=patch
  const white=!fore&&side===1
  const x=.215*side,root=fore?-.605:.649
  const data={x,root,fore,side,white}
  const b=new RowanMesh()
  const keys=fore?foreShape:hindShape
  const coronet=i=>limbPoint(data,section(keys,.092-.014*range(cos(angle(i)),-.48,.89)),angle(i))
  hoof(b,data,patch,coronet)
  const count=edge.length,base=b.count
  const shin=26,top=21
  const arm=fore?.685:.665
  const profile=Array.from({length:shin+1},(_,j)=>section(keys,mix(.092,arm,j/shin)))
  const fixed=torso.geometry.attributes
  const rim=edge.map(k=>[fixed.position.getX(k),fixed.position.getY(k),fixed.position.getZ(k)])
  const pigment=(u,v,[px,y])=>shadeLeg(white,y,angle(Math.round(u*count)))
  b.cut(coat).surface(pigment,count,shin+top,(u,v,i,j)=>{
    const a=angle(i)
    if(!j)return coronet(i)
    if(j<=shin)return limbPoint(data,profile[j],a)
    const t=(j-shin)/top,p=rim[i]
    const y=mix(arm,p[1],t)
    const point=limbPoint(data,section(keys,y),a)
    const sideLight=range(sin(a),-.69,.74)
    const attach=range(t,.146+.37*sideLight,1)
    point[0]=mix(point[0],p[0],range(t,.16+.621*sideLight,1))
    point[2]=mix(point[2],p[2],attach)
    point[3]=mix(point[3],.912+.16*sideLight,attach)
    return point
  },true,false,side<0)
  const breast=fore?collar(b,side):null
  const geometry=b.geometry()
  const end=base+count*(shin+top)
  const color=geometry.attributes.color
  for(let i=0;i<count;i++){
    color.copyAt(end+i,fixed.color,edge[i])
  }
  soften(torso.geometry,patch,geometry,end,-1)
  patch.skin=geometry
  patch.base=base
  patch.start=end
  patch.length=(shin+top+1)*count
  const leg=shoeLeg(parent,mat,side,fore,geometry,x,root)
  // Elbow and fetlock can travel a long way in a gallop. The arm above
  // the elbow progressively hands its skin back to the fixed rib cage.
  const {skinIndex:index,skinWeight:weight}=geometry.attributes
  for(let j=1;j<=top;j++)for(let i=0;i<count;i++){
    const k=base+(shin+j)*count+i
    const exterior=range(sin(angle(i)),-.72,.751)
    const height=geometry.attributes.position.getY(k)
    const z=geometry.attributes.position.getZ(k)
    const crossing=range(fore?z:-z,-.683,-.455)
    const tether=range(j/top,.012+.209*exterior,1)
    const shoulder=range(height,.714+.029*exterior-.053*crossing,fore?1.212:1.279)
    const saddle=range(height,.631,.957)*crossing
    const sternum=fore?range(-z,.679,.872)*range(height,.696,.989):0
    const w=max(tether,.862*shoulder,.723*saddle,.824*sternum)
    const u=weight.getX(k),v=weight.getY(k)
    index.setZ(k,5)
    weight.setXYZ(k,u*(1-w),v*(1-w),w)
  }
  breast?.(index,weight,base+shin*count,count)
  return leg
}
