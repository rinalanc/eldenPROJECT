import {TAU, clamp, mix, range, spline, dice} from './etch.js'
import {Cut, grain, xyz, samples, bump, fold, lock, loopAt, sew} from './traveler-cut.js'

const {sin,cos,abs,sqrt,max,PI}=Math
const gold=0xdba457,brass=0xa47539


// Hand-blocked felt with a turned underside, a raised welt, two dents
// where the crown is pinched and a long travelling seam up the back.
function felt(b,elder) {
  const profile=[
    [.074,.07,.1],[.091,.129,.15],[.078,.165,.192],[.08,.177,.205],
    [.086,.18,.208],[.094,.174,.203],[.111,.158,.188],[.144,.137,.16],
    [.173,.123,.142],[.213,.113,.126],[.255,.102,.111],[.316,.082,.091],
    [.379,.063,.07],[.434,.049,.051],[.49,.033,.034],[.55,.014,.016],[.578,.0003,.0003]
  ]
  const at=(a,v,out=0)=>{
    let [y,rx,rz]=spline(profile,v)
    const brim=range(v,.532,.271)
    const cone=range(y,.176,.579)
    const pinch=range(y,.143,.213)*range(y,.515,.303)
    const roll=.019*sin(2*a+.71)+.012*cos(a+.15)-.012*sin(3*a-.26)+.006*sin(5*a+.14)
    const valley=sin(3*a+2*v-.4)-.54*cos(6*a+v)-.24*sin(8*a-v)
    const flutes=fold(8*a+1.72*sin(a+1.93*v)+.56*sin(15*v+1.1)+.34*sin(4*a-.26))
    const dent=bump(sin(a-.74+.32*v)*3.15)+.34*bump(sin(a+1.13-v*.37)*4)
    const radius=1+.034*valley+.026*flutes-.147*pinch*dent+.029*sin(a*4+v*22)*pinch
    const droop=.022*cos(a-.76)*brim-.013*brim*cos(2*a)+.004*sin(a*4+v*6)*(1-cone)
    const value=(.835+.189*flutes+.149*valley-.387*pinch*dent+.055*sin(14*a+.5*v))
      *(.236+.864*range(v,.219,.345))*(.89+.146*cone)
    return [((rx*radius+out)*sin(a)+.021*cone-.018*cone*cone+.006*pinch)*(elder?1.31:1),
      (.072+(y-.072)*(elder?1.61:1)-(elder?.073:0))+
        brim*roll+droop-.014*brim*range(cos(a),-.03,-.94)+.011*pinch*cos(a*2+1.8*v),
      ((rz*radius+out)*cos(a)+.052*cone*cone-.017*cone+.009*pinch)*(elder?1.31:1),max(.135,value)]
  }
  b.as(elder?grain.brim:grain.felt).surface(elder?0x417358:0x4d7b58,52,36,(u,v)=>at(TAU*u,v))
  loopAt(b,0x2e432c,a=>at(a,.23,.001),.0058,54)
  loopAt(b,0x9f894e,a=>at(a,.254,.005),.00271,67)
  const edge=(a,t,out=.0041)=>at(a,.443+.067*t+.013*sin(a-.94),out)
  b.as(grain.hide).surface(0x56351e,52,5,(u,v)=>edge(u*TAU,v))
  for(const v of [0,1])loopAt(b,v?0x926533:0xbb8b43,a=>edge(a,v,.0051),.0029,52)
  sew(b,(u,q)=>edge(u*TAU,.38+.075*q,.00535),0xe0af67,58,.00134)
  // The repair line splits at the damaged section, crossing back over
  // itself. Its path is evaluated on the crown so the thread stays put.
  const seam=(v,d)=>at(-.61+.47*v+.062*sin(v*8)+d,v,.00145)
  b.as(grain.felt).line(0x324f37,samples(18,t=>xyz(seam(.48+t*.478,0))),.0021,4,21)
  for(const s of [-1,1])
    sew(b,(v,q)=>seam(v,s*(.04+.029*q)),0xb19c63,11,.00138,.516,.884)
  const [x,y,z]=edge(-1.268,.54,.006)
  b.as(grain.brass).oval(brass,x,y,z,.006,.021,.018,8,5)
  b.oval(gold,x-.004,y+.002,z,.005,.014,.013,8,5)
  b.as(grain.stone).oval(0x8d271b,x-.009,y+.002,z,.004,.0082,.0074,8,4)
}

// Each ring spans the jaw, cheeks, temples and cranium in one surface.
// Sample by height as well as by angle so the rims of the eyes and mouth
// can be drawn on the very same skin as the underlying planes.
const skull=[
  [-.132,.015,.096,.01],[-.119,.044,.121,.044],[-.096,.067,.122,.073],
  [-.074,.081,.122,.089],[-.049,.087,.119,.106],[-.024,.093,.118,.114],
  [.002,.096,.118,.123],[.028,.095,.118,.126],[.055,.096,.114,.126],
  [.087,.096,.11,.113],[.123,.074,.084,.098],[.151,.037,.038,.061],[.159,.0001,-.005,.0051]
]
// Nose, cheekbones, eye sockets and jaw are carved out of the same skin.
// A set in the bridge pushes its crest to the right and the tip back to
// the left. The two sides of the face consequently take different light.
const ridge=[
  [-.057,0,.009,.001],[-.048,.006,.008,-.001],[-.044,.023,.0098,-.002],
  [-.04,.035,.014,-.003],[-.035,.04,.015,-.0039],[-.029,.041,.0145,-.003],
  [-.019,.037,.013,-.0014],[-.006,.033,.011,.0021],[.004,.03,.012,.0038],
  [.013,.018,.013,.0023],[.023,.011,.014,0],[.033,.006,.015,-.001],[.049,0,.019,0]
]
function section(table,y){
  let i=0
  while(i<table.length-2&&table[i+1][0]<y)i++
  const t=clamp((y-table[i][0])/(table[i+1][0]-table[i][0]))
  return spline(table,(i+t)/(table.length-1))
}
function skin(x,y,r=section(skull,y),nose=section(ridge,y)) {
  const [,rx,front,rear]=r
  const angle=sqrt(max(0,1-(x/rx)**2))
  const a=abs(x),s=Math.sign(x)
  const socket=bump((a-.036)/.026)*bump((y-.0125+x*.017)/.012)
  const frown=bump((a-.018)/.012)*bump((y-.028)/.015)
  const brow=bump((a-.038)/.034)*bump((y-.031-.005*sin(a*41-1.27)+.0026*s)/.0091)
  const furrow=bump((a-.0085+.037*(y-.05))/.0029)*bump((y-.042)/.013)
  const cheek=bump((a-.06)/.027)*bump((y+.006-.37*(a-.054))/.013)
  const gaunt=bump((a-.055)/.025)*bump((y+.039-.52*(a-.056))/.0147)
  const muzzle=bump(a/.034)*bump((y+.064)/.023)
  const shadow=bump((a-.028+.51*(y+.038))/.0038)*bump((y+.052)/.021)
  const wing=bump((a-.017)/.0089)*bump((y+.034-.0018*s)/.0078)
  const plane=bump((a-.026)/.003)*bump((y+.031)/.009)
  const pouch=bump((a-.039)/.02)*bump((y+.002-.34*(a-.047))/.0053)
  const bridge=nose[1]*Math.exp(-(((x-nose[3])/nose[2])**2)*.8)
  const lead=.5*(rear-front)-.5*(front+rear)*angle
  const weight=range(angle,.119,.386)
  const z=lead+weight*(.012*socket-.014*brow-.007*frown+.004*furrow-.014*cheek+
    .012*gaunt-.006*muzzle-bridge+.004*shadow-.026*wing+.003*plane-.0035*pouch)
  const light=(.803-.56*socket+.08*brow+.211*cheek-.234*gaunt-.31*shadow-.193*furrow-
    .167*plane-.065*wing-.058*pouch)*(.335+.665*range(y,.049,-.014))
  const blush=cheek+.5*wing+bridge*21
  return [x,y,z,max(.087,light),blush>.397?0xb66143:blush>.259?0xb26b4a:0xae7150]
}

// A shallow relief instead of a tube. Keep directional cut marks along
// the whiskers even when a lock is only one or two pixels wide on screen.
function blade(b,color,points,width,depth,count=2){
  const [ex,ey,ez]=width,[nx,ny,nz]=depth
  b.surface(color,count,points.length-1,(u,v,i,j)=>{
    const [x,y,z,w]=points[j]
    const sx=(2*u-1)*w,r=(1-(2*u-1)**2)*w
    const k=.62+.32*sin(u*PI)+.136*sin(v*PI)
    return [x+ex*sx+nx*r,y+ey*sx+ny*r,z+ez*sx+nz*r,k]
  },false)
}

function weather(b,s,rnd) {
  // A sagging lower lid with an uneven bag, two crow's feet, a deep furrow
  // beneath the cheek and a few pale marks scratched across the brow.
  const cuts=[
    [[.021,.004],[.028,-.003],[.042,-.0064],[.058,.001]],
    [[.023,.001],[.028,-.0055],[.043,-.009],[.053,-.006]],
    [[.05,.002],[.058,.006],[.065,.007],[.076,.002]],
    [[.054,.012],[.061,.014],[.074,.014],[.077,.016]],
    [[.056,.015],[.062,.018],[.073,.023],[.076,.022]],
    [[.053,.007],[.061,.003],[.068,-.001],[.071,-.003]],
    [[.018,-.023],[.024,-.029],[.026,-.038],[.036,-.053]],
    [[.025,-.035],[.032,-.042],[.04,-.058],[.046,-.073]],
    [[.044,-.035],[.053,-.028],[.065,-.024],[.076,-.014]],
    [[.014,.027],[.01,.035],[.01,.046],[.015,.055]],
    [[.018,.058],[.032,.059],[.048,.061],[.064,.059]]
  ]
  for(let j=0;j<cuts.length;j++){
    const w=j===0||j===7?.00088:.00047
    const slant=(rnd()-.5)*.175
    for(const k of [0,1]){
      if(k&&j>7)continue
      const pts=samples(7,v=>{
        const [a,h]=spline(cuts[j],v),x=s*a,y=h-s*.0015+.011*slant-.0022*k
        return [x,y,skin(x,y)[2]-.0011,w*(.063+.937*sin(v*PI))]
      })
      blade(b,k?0xab795e:0x754433,pts,[.27*s,.91,0],[0,0,-.39])
    }
  }
  // Freckled sun-tanned planes and short stiff stubble above the beard.
  for(let j=0;j<96;j++){
    const x=s*(.024+.052*rnd())
    const h=j<29?-.01-rnd()*.012:-.018-rnd()*.036
    const y=h-.58*(.058-abs(x))
    const w=.0004+.0007*rnd()
    const len=j<29?.0019:.0018+rnd()*.0049
    const points=samples(2,v=>{
      const a=x+s*(.0011+.319*len)*v,py=y-v*len
      return [a,py,skin(a,py)[2]-.0014,w*(v===0?.23:v>.8?.01:1)]
    })
    blade(b,j<29?0x7b452b:j%7===0?0xab9068:0x523629,points,[1,0,s*.48],[0,0,-.32],1)
  }
}

function visage(b,hair) {
  const rows=samples(48,v=>{
    const t=2*v-1
    const y=.003+(t<0?.119:.139)*(.657*t+.343*t*t*t)
    return [y,section(skull,y),section(ridge,y)]
  })
  b.as(grain.skin).surface((u,v,p)=>p[4],58,48,(u,v,i,j)=>{
    const [y,r,n]=rows[j]
    const f=2*u-1,a=(.646*f+.871*f*f*f)
    return skin(r[1]*sin(a),y,r,n)
  },false)
  b.surface(0x93563a,16,14,(u,v)=>{
    const a=(u-.5)*3.37,y=mix(-.123,.141,v)
    const [,rx,f,r]=section(skull,y)
    return [rx*sin(a),y,.5*(r-f)+.5*(f+r)*cos(a),.65]
  },false)
  const rnd=dice(223)
  for(const s of [-1,1]){
    b.as(grain.skin)
    b.surface(0x381e18,2,9,(u,v)=>{
      const x=s*(.007+.013*v)-.0025,y=-.042+.0039*sin(PI*v)+s*.001+.0036*(u-.5)*sin(PI*v)
      return [x,y,skin(x,y)[2]-.00131]
    },false)
    weather(b,s,rnd)
    // Narrow, deeply shaded eyes. Build the iris on the same curvature
    // as the sclera, then draw hooded lids from that curve to the socket.
    const eye=(u,v)=>{
      const x=s*(.0176+.038*u)
      const h=sin(PI*u)**.87
      const y=.0112+.0037*u+h*mix(-.0047,.0046-.00072*s,v)-.003*u*u-.0012*s
      const [, ,z]=skin(x,y)
      const value=(.48+.33*h-.226*v)*(.8+.2*(s>0?1:0))
      return [x,y,z-.0019-.0064*h*(.87+.13*sin(PI*v)),value]
    }
    b.as(grain.stone).surface(0xad9272,13,5,eye,false)
    b.surface((u,v)=>v<.58?0x171211:v>.92?0x221e14:0x626242,15,6,(u,v)=>{
      const a=u*TAU,r=v*.0051
      const ux=.461+s*.048+sin(a)*r/.038
      const vy=.559+cos(a)*r/.0095
      const [x,y,z]=eye(ux,vy)
      return [x,y,z-.0012*(1-.5*v),.66-.21*cos(a)]
    })
    const [ix,iy,iz]=eye(.44+.027*s,.703)
    b.oval(0xffe9b9,ix,iy,iz-.0016,.00094,.00084,.00066,5,3)
    for(const edge of [0,1]){
      b.as(grain.skin).surface(edge?0x925238:0xae6647,13,5,(u,v)=>{
        const [x,y,z]=eye(u,edge)
        const h=sin(PI*u)
        const py=y+(edge?.016:-.009)*v*(.053+.947*h)
        const out=.0056*sin(PI*v)*h
        const zz=mix(z-.0013,skin(x,py)[2]+.0011,v)-out
        return [x,py,zz,.394+.274*sin(PI*v)+.156*v]
      },false)
      const line=samples(10,u=>{
        const [x,y,z]=eye(u,edge)
        return [x,y,z-.00136,.00023+(edge?.00192:.00102)*sin(u*PI)]
      })
      blade(b,edge?0x291611:0x66331f,line,[0,1,0],[0,0,-.5])
    }
    // The inner ends of the eyebrows bear down on either side of the
    // bridge. Fine, erratic hairs break up their lower silhouette.
    const brow=t=>{
      const x=s*(.008+.067*t)
      const y=.0245+.011*sin(PI*t-.39)-.001*t-.0028*s
      const width=(.0078-.0056*t)*(.312+.74*sin(t*PI)**.6)
      return [x,y,skin(x,y)[2]-.0024,width]
    }
    b.as(grain.lock)
    blade(b,hair[0],samples(15,brow),[0,1,0],[0,0,-.88],4)
    for(let j=0;j<25;j++){
      const t0=j/29,dy=(rnd()-.52)*.0071
      const size=.00067+.00085*rnd()
      const pts=samples(4,v=>{
        const [x,q,z,w]=brow(t0+.136*v)
        const y=q+dy-.0025+.006*v
        return [x,y,z-.71*w-.002*sin(v*PI),size*(.093+.907*sin(PI*v))]
      })
      blade(b,j%9?hair[j%3]:0x857763,pts,[0,1,0],[0,0,-.421])
    }
    b.as(grain.skin).oval(0x995038,s*.094,.004,-.006,.014,.036,.021,9,7)
    const ear=samples(11,t=>{
      const v=t*TAU
      return [s*(.1+.01*sin(v)),.011+.035*sin(v),-.009+.02*cos(v),.004+.002*sin(v)]
    })
    lock(b,0xc37d55,ear,[1,0,0],.79,14,6)
    b.oval(0x773727,s*.105,.002,-.011,.004,.013,.01,7,5)
  }
  // A thin, slightly crooked mouth recedes into the two sides of the fork.
  b.as(grain.skin).surface(0x814333,18,6,(u,v)=>{
    const x=(u-.5)*.06,y=-.0715+.007*(v-.455)+x*.061-.002*cos(6*u)
    return [x,y,skin(x,y)[2]-.0034*sin(v*PI)*sin(u*PI),.594+.19*v]
  },false)
  blade(b,0x34201a,samples(13,t=>{
    const x=(t-.5)*.062,y=-.0689+x*.061-.002*cos(6*t)
    return [x,y,skin(x,y)[2]-.003,.002*sin(PI*t)]
  }),[0,1,0],[0,0,-.47])
}

function mane(b,hair,elder) {
  const rnd=dice(741)
  const colour=j=>j%15===0?0x9a8c78:j%7===0?0x7c6a57:hair[j%4]
  b.as(grain.lock)
  const fall=(a,v)=>{
    const w=.92+.091*sin(PI*v)+.047*sin(10*a+5*v)-.055*range(v,.593,.964)
    const bottom=(elder?-.227:-.139)+.086*range(abs(a),1,2.15)
    return [sin(a)*.107*w,mix(.119,bottom,v),.12*cos(a)*w+.014*v,.654+.122*sin(8*a-.72*v)]
  }
  b.surface(hair[0],29,12,(u,v)=>fall((u-.5)*4.61,v),false)
  // Under the brim the hair is flattened by the band. Below it, layered
  // locks escape the hood and catch the light at different angles.
  for(let j=0;j<62;j++){
    const a=(j/61-.5)*4.55,wavy=rnd()*TAU,phase=rnd()*TAU
    const fly=j%5===0
    const width=fly?.0029:.0057+.0072*rnd()
    const height=.906+.251*rnd()
    const source=(v,lift=0)=>{
      const t=v*height
      const turn=a+.071*sin(t*9.2+phase)+.097*sin(t*6-.51)+.032*t
      const [x,y,z]=fall(turn,t)
      const d=.011+.007*cos(t*9.157+wavy)+.015*range(v,.54,1)*sin(phase)+(fly?.009:0)+lift
      const w=width*(.71+.37*sin(v*PI))*(1-.986*range(v,.587,1))
      return [x+d*sin(turn),y,z+d*cos(turn)+.007*t,w]
    }
    const along=[cos(a),0,-sin(a)],out=[.72*sin(a),0,.72*cos(a)]
    blade(b,colour(j+1),samples(11,t=>source(t)),along,out,fly?1:3)
    if(j%3===0){
      const coil=samples(10,t=>{
        const [x,y,z,r]=source(.177+.865*t,.004)
        return [x+r*.287*cos(a),y,z-r*.287*sin(a),.00171*sin(PI*t)]
      })
      blade(b,colour(j+5),coil,along,out)
    }
  }
  for(const s of [-1,1]){
    // The fringe is brushed to one side and loosely tucked behind an ear.
    for(let j=0;j<9;j++){
      const x=.007*j,k=.002*rnd(),w=.004+.004*rnd()
      const path=[
        [s*x,.121,-.067,w],
        [s*(.019+x),.096,-.102+x*.52,w],
        [s*(.047+x*.69),.071,-.111+x*.627,.91*w],
        [s*(.065+x*.63),.057-.002*j,-.098+x*.57,.76*w],
        [s*(.069+.56*x),.036-3*k-.0042*j,-.084+x*.47,.0002]
      ]
      blade(b,colour(j),samples(7,t=>spline(path,t)),[1,0,.67*s],[.35*s,0,-.72])
    }
  }

  b.as(grain.lock).loft(hair[0],[
    [-.174,.039,.019,-.127],[-.142,.067,.043,-.108],[-.116,.077,.049,-.087],
    [-.085,.081,.044,-.068],[-.059,.084,.029,-.052],[-.031,.073,.022,-.034]
  ],18,9)
  const under=(q,t)=>{
    const w=abs(q),s=q>0?1:-1
    const y0=-.078+.091*range(w,.26,1)
    const y1=(elder?-.348:-.174)+w*w*(elder?.084:.038)+.01*cos(6.8*q)
    const lift=range(t,.13,.92)
    return [.092*q*(1-.381*lift)+.0031*sin(11*q+4*t),
      mix(y0,y1,t),-.124+.089*w*w-.059*t-.014*sin(PI*t)-.029*w*t+.007*t*s-(elder?.071:0)*lift,
      .681+.178*sin(12*q+t*8)]
  }
  b.surface(hair[0],25,12,(u,v)=>under(2*u-1,v),false)
  const count=elder?86:67
  for(let j=0;j<count;j++){
    const q=2*j/(count-1)-1,w=abs(q),s=q>0?1:-1,phase=rnd()*TAU
    const fly=j%4===0
    const amplitude=.003+.005*rnd()
    const width=fly?.0021:.0046+.004*rnd()
    const len=.894+.315*rnd()
    const center=(v,d=0)=>{
      const t=v*len
      const [x,y,z]=under(q,t)
      const dx=amplitude*sin(8*t+phase)*(.48+.52*v)+.006*range(v,.1,1)*s
      const dz=.0075+.0047*sin(phase+7.41*t)+.0012*cos(15*t-phase)+.0021*sin(t*18)
      const lift=fly?.016*range(v,.17,.836):0
      const r=width*(.12+.92*range(v,0,.202))*(1-.987*range(v,.513,1))
      return [x+dx+.69*lift*q,y-.004*cos(8*t+phase),z-dz-d-lift,r]
    }
    const along=[1,0,1.296*q],out=[.49*q,0,-.76]
    blade(b,colour(j+1),samples(11,t=>center(t)),along,out,fly?1:3)
    if(j%2===0){
      const edge=samples(9,t=>{
        const [x,y,z,r]=center(.153+.842*t,.0048)
        return [x+.377*r,y,z+q*r*.46,.00163*sin(PI*t)]
      })
      blade(b,colour(j+2),edge,along,out,1)
    }
  }
  for(const s of [-1,1]){
    // Short whiskers start in the stubble. Several curls travel all the
    // way from the sideburn through the thicker edge of the beard.
    for(let j=0;j<23;j++){
      const u=j/22,phase=rnd()*TAU,start=.037-.09*u
      const w=.00172+.0051*rnd()
      const path=[
        [s*(.086-.05*u),start,-.042-.082*u,.0004],
        [s*(.092-.037*u),mix(start,-.073,.4),-.058-.069*u,w],
        [s*(.093-.032*u),mix(start,-.112,.66),-.077-.063*u,.96*w],
        [s*(.089-.04*u),-.103-.032*u,-.094-.049*u,.76*w],
        [s*(.072-.042*u),-.141-.047*u,-.104-.074*u,.00011]
      ]
      const curl=samples(10,t=>{
        const p=spline(path,t)
        p[0]+=.006*sin(t*9+phase)
        p[2]+=.006*cos(t*11+phase)
        return p
      })
      blade(b,colour(j+2),curl,[.674,0,s],[.61*s,0,-.46])
    }
    for(let j=0;j<22;j++){
      const u=j/22,len=.7+.39*rnd(),phase=rnd()*TAU
      const width=.0015+.0022*rnd()
      const path=[
        [s*.001-.001,-.043-.011*u,-.13-.006*u,.0004],
        [s*.011-.001,-.045-.013*u,-.14-.003*u,width],
        [s*.033,-.049-.018*u,-.142-.004*u,.96*width],
        [s*.052,-.058-.024*u,-.14-.001*u,.83*width],
        [s*.062,-.073-.026*u,-.143-.002*u,.61*width],
        [s*(.071-u*.018),-.098-.016*u,-.15-.009*u,.00021]
      ]
      const curl=samples(9,t=>{
        const [x,y,z,w]=spline(path,t*len)
        return [x,y+.002*sin(t*8+phase),z+.003*cos(t*7+phase),w*(1-.989*range(t,.719,1))]
      })
      blade(b,colour(j+1),curl,[s*.31,1,-.14],[0,0,-.74])
    }
  }
}

// Keep the public builders usable with a plain Etch for costume studies.
function build(b,fn,elder){
  if(b instanceof Cut)fn(b,elder)
  else {
    const cut=new Cut()
    fn(cut,elder)
    b.add(cut,(x,y,z)=>[x,y,z])
  }
}
export function hat(b,elder=false){build(b,felt,elder)}
export function face(b,elder=false){
  build(b,part=>{
    const hair=elder?[0x726045,0x988461,0xb6a476,0x887250]:[0x291e18,0x523523,0x754c30,0x604431]
    visage(part,hair)
    mane(part,hair,elder)
    felt(part,elder)
  },elder)
}
