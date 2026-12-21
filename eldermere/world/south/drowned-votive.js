import {DoubleSide} from 'three'
import {Carving,glaze} from '../carve.js'
import {tread} from '../city-wear.js'
import {archivolt,band} from '../city-mason.js'
import {hash,random,PI,TAU} from '../land.js'
import {C,shaft,hoop} from './drowned-fabric.js'
import {halfRib} from './drowned-window.js'
import {centre,span,flagTop} from './drowned-tide.js'
import {skiff} from './drowned-skiff.js'

const {cos,sin,max,min,hypot}=Math
const alabaster=0xd6c7a9,edge=0xc79f64,pewter=0x49726a

function vigil(q,x,y,z,h,r,seed,burn=true) {
  const rnd=random(seed*111)
  const bias=r*rnd(-.274,.274),crown=y+h
  const color=glaze(0xb58557,0xefd392,rnd())
  const cup=(t,w,l)=>[y+h*t,r*w,l,bias*t]
  // The same wax cuts as the cathedral tapers, with an uneven melted
  // rim, a darker well around the wick and a lower, cooler burnt stump.
  const cups=[cup(-.03,1.211,.413),cup(.075,1.043,.786),cup(.393,.964,.941),
    cup(.846,.937,.924),cup(.936,1.024,1.079),cup(1,.989,1.213),
    cup(.974,.602,.747),cup(.944,.036,.419)]
  q.tallow.turn(x,z,cups,color,8,x>0?-PI*.5:PI*.5,(p,a,j)=>{
    const dent=.052*r*sin(3*a+seed)*sin(2.38*j)
    p[0]+=dent*sin(a);p[2]+=dent*cos(a)
    if(j>=3&&j<=6)p[1]+=(j===3?.43:1)*r*(.107*sin(3*a+seed)+.137*cos(2*a+seed))
    p[4]+=burn?20:24
    p[5]=min(1,max(0,(p[1]-y)/h))
    return p
  })
  const strand=PI+.739*sin(seed)
  if(h>.114)for(const a of [strand,strand+1.817+.63*cos(seed)]){
    const p=(f,w)=>[x+sin(a)*r+bias*f,y+f*h,z+cos(a)*r,w*r]
    const end=rnd(.196,.684)
    q.tallow.tube([p(.974,.263),p(.817,.174),p(end+.067,.112),
      p(end,.219),p(end-.046,.048)],alabaster,5,.916,v=>{
        v[4]+=burn?22:24
        v[5]=(v[1]-y)/h
        return v
      })
  }
  q.trim.rod([x+bias,crown-.009,z],[x+bias,crown+.029,z],.006,C.pitch,4,.003)
  if(!burn)return
  const spark=(.074+1.108*r)*(.92+.144*hash(seed,45)),lean=-.016+.013*sin(seed*1.097)
  q.wax.turn(x+bias,z,[[crown+.011,.057*r,.637],
    [crown+.029,.384*r,1.283],[crown+.042,.41*r,1.324,.038*r],
    [crown+spark*.526,.311*r,1.19,.114*r],[crown+spark*.773,.146*r,.971,.41*lean],
    [crown+spark,.001,.706,lean,.009*cos(seed)]],
    0xffc654,6,0,p=>{p[4]+=4;return p})
}

function bunch(q,x,y,z,qty,seed,size=1) {
  const r=random(779+seed)
  for(let i=0;i<qty;i++){
    const a=i*2.399+seed,radius=.126*Math.sqrt(i)*size
    const u=x+radius*cos(a),v=z+radius*sin(a)
    vigil(q,u,y,v,r(.084,.34)*size,r(.036,.061)*size,seed*177+i,i<2||r()>.327)
  }
}

// Sunk links take their own plane along the catenary. The next link is
// turned on edge before it passes through the eyes of its neighbours.
function cable(q,A,B,sag,step=.158) {
  const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2]
  const d=hypot(dx,dz)||.001
  const n=Math.ceil(hypot(dx,dy,dz,2*sag)/step)
  let u=dz/d,v=-dx/d
  if(d<.01){u=1;v=0}
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    const x=A[0]+dx*t,y=A[1]+dy*t-4*sag*t*(1-t),z=A[2]+dz*t
    const slope=dy-4*sag*(1-2*t),len=hypot(dx,slope,dz)
    const c=i%2===0?.993:.124,s=i%2===0?.113:.992
    const a=c*u+s*v*slope/len,b=s*d/len,e=c*v-s*u*slope/len
    const line=[]
    for(let j=0;j<=8;j++){
      const f=TAU*j/8
      const reach=cos(f)*(.573/n+.029/len),w=.051*sin(f)
      line.push([x+reach*dx+w*a,y+reach*slope+w*b,z+reach*dz+w*e,.0169])
    }
    q.gilt.tube(line,i%3===1?0x7a6b48:0x6e6652,4,.817)
  }
}

function censer(q,x,y,z,h,r,seed){
  const a=PI/6
  const yoke=y+h
  band(q.trim,x,y,z,r*1.16,.177,C.break,.942,6)
  band(q.trim,x,y+.162,z,r*.693,h-.57,C.tuff,.921,6,r*.954)
  const lip=(t,w,b)=>[yoke+t,r*w,b]
  q.trim.turn(x,z,[lip(-.448,.832,.547),lip(-.419,1.064,.943),
    lip(-.362,1.076,1.133),lip(-.347,.963,.617),lip(-.226,1.39,.93),
    lip(-.186,1.573,1.147),lip(-.145,1.579,1.076),lip(-.121,1.457,.724),
    lip(-.093,1.38,.531)],C.break,6,a)
  q.gilt.turn(x,z,[lip(-.129,1.41,.613),lip(-.102,1.633,.981),
    lip(-.067,1.637,.924),lip(-.053,1.532,.74),lip(-.015,1.584,.861),
    lip(.017,1.563,1.114),lip(.023,1.399,.897),lip(-.024,1.312,.561)],pewter,6,a)
  q.trim.prism(x,yoke-.102,z,r*1.442,r*1.376,.102,0x6f5239,6,.624,a)
  bunch(q,x,y+h,z,seed%3+3,seed,.916)
  for(let i=0;i<6;i++){
    const t=TAU*i/6+a
    q.trim.rod([x+.98*r*sin(t),y+.119,z+.98*r*cos(t)],
      [x+.818*r*sin(t),y+h-.344,z+.818*r*cos(t)],.037,C.break,4,.029)
    // Gilt leaves fold over the six angles of the cup.
    const leaf=(u,v,w)=>[x+u*r*sin(t),yoke+v,z+u*r*cos(t),w]
    q.gilt.tube([leaf(1.026,-.387,.023),leaf(1.25,-.307,.024),
      leaf(1.533,-.257,.047),leaf(1.643,-.209,.029),leaf(1.551,-.144,.009)],
      edge,5,.821)
  }
}

function shrine({nav},q) {
  const x=-3.203,z=294.678,base=1.797
  q.trim.box(x,1.209,z,1.809,.452,1.367,C.ash,.832,.093)
  q.trim.box(x,1.514,z,1.47,.239,1.112,C.tuff,.686,.086)
  q.trim.box(x,1.666,z,1.672,.178,1.327,C.break,.873,.047)
  q.trim.box(x,1.756,z,1.801,.095,1.426,C.ivory,1.064,.073)
  nav.block(x,z,1.794,1.429,3.271,.863)
  nav.trunk(x+.092,z-1.161,.079,.752,.968)
  for(const side of [-1,1]){
    const u=x+side*.626
    shaft(q,u,z+.099,base,1.062,.146,true)
    q.trim.prism(u,base+1.051,z+.099,.17,.141,.218,C.ivory,6)
    q.gilt.turn(u,z+.099,[[2.994,.148],[3.126,.083],[3.185,.113],[3.572,.015]],C.gold,6)
    bunch(q,u,base,z-.381,side<0?4:5,427+side,.892)
    bunch(q,u-.031*side,base,z+.462,3,731+side,.744)
  }
  const spring=base+.966
  archivolt(q.trim,x,spring,z-.051,.528,0,.842,
    [[-.021,.309,.643],[.022,-.187,.827],[.074,-.211,1.12],
     [.139,-.13,.743],[.206,-.243,1.123],[.252,-.201,.989],[.237,.323,.721],[0,.313,.468]],C.break,9)
  archivolt(q.gilt,x,spring,z-.256,.563,0,.872,[[0,.074,.943],[.037,-.037,1.177],[.047,.028,.841]],edge,9)
  hoop(q.gilt,x,3.71,z-.041,.169,.043,edge,12)
  q.gilt.prism(x,3.784,z-.043,.043,.011,.252,C.gold,6)
  // A small silent bell has been pierced by a strand of chain; the
  // answering bell is still hanging intact far above it.
  q.gilt.turn(x,z+.036,[[1.986,.306,.72],[2.027,.342,1.12],[2.099,.268,1.135],
    [2.146,.231,.816],[2.553,.168,1.031],[2.611,.197,.926],[2.736,.09,1.176],[2.783,.051,.883]],pewter,15)
  q.gilt.prism(x,2.012,z+.036,.347,.344,.036,C.gold,16)
  q.gilt.prism(x,2.559,z+.036,.197,.186,.038,edge,16)
  q.gilt.rod([x,2.718,z+.036],[x,3.609,z+.036],.032,C.iron,5)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    const p=(r,h)=>[x+r*sin(a),h,z+.036+r*cos(a)]
    q.gilt.rod(p(.264,2.063),p(.184,2.597),.013,edge,4)
    q.gilt.rod(p(.231,2.132),p(.361,2.039),.023,edge,4)
  }
  hoop(q.gilt,x,1.948,z-.227,.097,.023,C.gold,12)
  cable(q,[x,1.944,z-.301],[x+.023,1.878,z-.798],.017,.092)
  cable(q,[x+.023,1.878,z-.798],[x+.182,.953,z-1.463],.076,.117)
  for(let k=0;k<7;k++){
    const u=x+(k-3)*.185
    vigil(q,u,base,z-.604,.076+.153*hash(k,9263),.043,k+235)
  }
  for(let i=0;i<8;i++){
    const u=x+.196*(i-3.5)
    q.trim.tube([[u-.087,1.371,z-.68,.033],[u-.088,1.252,z-.709,.029],
      [u,1.159,z-.742,.019],[u+.086,1.256,z-.709,.027],[u+.081,1.371,z-.684,.033]],edge,5)
    q.trim.rod([u,1.351,z-.679],[u,1.219,z-.719],.038,edge,5,.009)
  }
}

function edgeSteps({nav},q) {
  const r=random(33561)
  // These short transverse flights led to two vanished side aisles.
  // Their masonry becomes a crumbling seat at the road's dry end.
  for(const s of [-1,1]){
    const start=s<0?284.048:281.935
    const rows=s<0?3:4
    for(let j=0;j<rows;j++){
      const y=1.183+.154*j,u=3.339+.286*j
      const z=start+j*.521
      const n=4-(j===rows-1?1:0)
      for(let i=0;i<n;i++){
        if(i===2&&s<0&&j===2)continue
        const a=s*(u+i*.811),b=a+s*.79
        tread(q.trim,min(a,b),max(a,b),y,z,.619,.221,C.ash,
          250+j*74+i,r(.74,.986),s*.016,r(.881,1.624))
      }
      q.trim.box(s*(u+n*.406),y-.247,z-.227,n*.807,.339,.509,C.tarn,.76)
      nav.block(s*(u+n*.406),z-.227,n*.811,.563,y-.876,.876)
    }
  }
  // Two ends of a processional rail hold the last of the funeral lights.
  for(const [x,z,h,id] of [[3.709,284.583,.991,1],[-3.668,287.316,1.206,6],
    [3.558,289.526,.826,7],[-2.983,298.47,1.079,9],[3.619,294.28,.673,8],
    [4.179,306.341,.829,4],[9.773,309.291,.921,2]]){
    censer(q,x,1.007,z,h,.241,id)
    nav.trunk(x,z,.326,h+.331,.988)
  }
  cable(q,[3.709,1.714,284.583],[3.558,1.558,289.526],.409,.192)
  nav.block(3.63,287.083,.238,4.639,.821,.973)
  // The higher lantern sockets have sheared with the ruined pier.
  shaft(q,7.47,291.569,.632,4.634,.607,true,true)
  halfRib(q,10.417,5.047,291.569,2.611,3.487,.572,-1,.596)
  nav.trunk(7.47,291.569,.758,5.19,.281)
  nav.block(8.111,291.569,2.113,1.124,3.519,4.954,true)
  shaft(q,-6.034,290.567,.603,1.917,.672,true,true)
  nav.trunk(-6.034,290.567,.766,2.34,.397)
  bunch(q,-6.036,2.557,290.567,7,979,1.104)
  cable(q,[-6.034,1.899,290.139],[-3.668,1.98,287.316],.561,.184)
  for(let i=1;i<=6;i++)
    nav.trunk(-6.034+2.366*i/7,290.139-2.823*i/7,.136,.919,.986)
}

function inset(q) {
  const r=random(4987)
  // Shell-shaped fragments of the old processional border. Only two
  // stretches are still intact, on the high flags beside the shrine.
  for(const side of [-1,1])for(const j of [5,6,7,11,13,14,15,33,34,36,39]){
    if(r()<.217)continue
    const z=278.364+j*.932
    const at=(t,u,h=.018)=>[centre(z+t)+side*(span(z+t)-u),flagTop(z+t)+h,z+t]
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const p=(k,w)=>at(.129+.676*k/7,.413+s*(.017+w+.144*sin(PI*k/7)))
      q.trim.quad(p(i,0),p(i,.024),p(i+1,.024),p(i+1,0),0x8c7046,.947)
    }
    q.trim.quad(at(.207,.413),at(.389,.492),at(.641,.413),at(.403,.337),edge,.937)
  }
}

export function votive(state,q) {
  q.wax=new Carving()
  q.tallow=new Carving()
  shrine(state,q)
  edgeSteps(state,q)
  inset(q)
  skiff(state,q)
  const {studio}=state
  const brush=studio.material('cityLamp',{kind:'cityLamp',side:DoubleSide})
  studio.mount(q.wax,brush,'The Sunken See · Vigil lights',94,false)
  const wax=studio.material('cityStone',{kind:'cityStone',side:DoubleSide})
  studio.mount(q.tallow,wax,'The Sunken See · Beeswax tapers',97,true)
}
