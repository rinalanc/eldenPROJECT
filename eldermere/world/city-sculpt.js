import {PI,TAU,hash} from './land.js'
import {glaze} from './carve.js'
import {archPoint} from './masonry.js'
import {pigment as C} from './city-fabric.js'

// Stiff-leaf carving. Opposite lobes fold towards a thin raised rib,
// then curl over the stone behind. Some tips have snapped away.
function stiffLeaf(g,x,y,z,dx,dy,width,depth,tint,seed){
  const size=Math.hypot(dx,dy)
  const px=dy/size*width,py=-dx/size*width
  const damaged=hash(747,seed)<.21
  const rows=[[0,.267,0],[.324,.633,.284],[.577,.437,.56],[.747,1,.765],
    [.881,.719,1.012],damaged?[.964,.496,1.119]:[.802,.115,1.264]]
  const start=g.count
  for(let j=0;j<rows.length;j++){
    const [u,w,d]=rows[j]
    const a=x+dx*u,b=y+dy*u
    const drag=.126*(hash(seed,j)-.5)*width*w
    const edge=depth*d
    const tip=j===rows.length-1
    const tone=tip?(damaged?.61:.79):.95
    g.vertex(a-w*px,b-w*py,z+edge-width*.32*w,tint,.64*tone,4.03,u*size)
    g.vertex(a+drag,b+drag,z+edge+width*.31*w,tint,1.32*tone,4.47,u*size)
    g.vertex(a+w*px,b+w*py,z+edge-width*.34*w,tint,.83*tone,4.95,u*size)
  }
  g.skin(start,2,rows.length-1)
}

function springer(g,x,seed){
  // Two low dark necks under the capital, with a thin band of leaves
  // between them and the projecting abacus.
  for(let i=-1;i<=1;i++){
    const u=x+.342*i
    g.turn(u,.507,[[2.49,.171,.731],[2.532,.193,.868],[2.57,.176,1.027],
      [2.583,.164,.484],[2.608,.187,.747],[2.721,.194,.846],
      [2.944,.248,.713],[2.975,.266,1.139]],C.ash,9)
    for(const s of [-1,1]){
      const tint=glaze(C.cliff,C.chalk,hash(i+7,seed+s))
      stiffLeaf(g,u+.039*s,2.599,.664,.143*s,.398,.091,.252,tint,seed+41*i+s)
    }
    stiffLeaf(g,u,2.639,.664,.021,.441,.103,.288,C.ash,seed-17*i)
  }
  for(let j=-3;j<=3;j++){
    const u=x+j*.168
    const exposed=hash(seed+71,j)>.18
    const hue=exposed?C.chalk:C.cliff
    const p=[u,3.149,exposed?.909:.831]
    const q=[[u-.081,3.143,.801],[u,3.036,.798],[u+.081,3.143,.801],[u,3.252,.799]]
    for(let k=0;k<4;k++)g.triangle(q[k],q[(k+1)%4],p,hue,k<2?.729:1)
  }
}

// Two ravens flank the opening. Each is carved into the narrow wedge
// between the rose and the pointed arch. The fan of primary feathers
// sweeps up behind the shoulder and a shorter set turns down the tail.
function spandrel(g,s){
  const down=s<0
  const bronze=0xb68a4d,flint=0x4b5041,edge=0xc8af83,head=0x8a7d61
  const point=(x,y,z,l=1)=>[s*x,y,z,l,4+x*.38,y]
  const boss=(x,y,z,outline,col)=>{
    const crest=point(x,y,z,1.256)
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length]
      const qa=point(...a),qb=point(...b)
      g.triangle(qa,qb,crest,col,.997+.32*(a[1]-y))
      g.quad(point(a[0],a[1],-.038),point(b[0],b[1],-.038),qb,qa,flint,.617)
    }
  }
  const feather=(x,y,u,v,w,arc,d,col)=>{
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),a=dy/len,b=-dx/len
    const start=g.count
    for(let j=0;j<6;j++){
      const t=j/5,f=t*(1-t)*4
      const r=w*(.528+.672*f-.478*t),rise=arc*f
      const X=x+t*dx+a*rise,Y=y+t*dy+b*rise
      const z=d*(1-t)+.049*t+.092*f
      const p=(m,h,l)=>g.point(point(X+a*r*m,Y+b*r*m,z+h,l),col)
      p(-1,-.096,.531)
      p(-.146,.037,1.378)
      p(.117,.042,1.173)
      p(1,-.087,.736)
    }
    g.skin(start,3,5)
  }
  // Long feathers at slightly different pitches. A lost tip and the
  // differently folded secondary feathers distinguish the two carvings.
  for(let i=0;i<5;i++){
    const x=2.401+i*.291,y=9.547-.039*i-(down&&i===2?.168:0)
    const hue=glaze(0x737763,edge,.614-.099*i)
    feather(2.179+.092*i,8.431-.089*i,x,y,.14+.016*i,-.153,.301-.013*i,hue)
  }
  for(let i=0;i<4;i++)feather(2.298,8.077,3.49,6.27+i*.381,.158,-.068,
    .224+.021*i,i%2?0x838364:0x757c68)
  boss(2.239,8.311,.415,[[1.551,8.582,.12],[1.688,8.153,.085],[2.044,7.816,.076],
    [2.631,7.49,.108],[3.047,7.477,.154],[2.847,7.937,.121],[2.448,8.422,.263],
    [2.076,8.674,.169],[1.89,8.881,.133]],head)
  for(let i=0;i<5;i++){
    const x=3.614-.117*i,y=8.883-.301*i
    feather(2.096+.044*i,8.391-.081*i,x,y,.146,-.137,.384-.021*i,
      i%2?0xae966f:0x82856a)
  }
  // Hood, cheek, paired facets of the curved bill and the inset eye.
  boss(1.668,8.731,.494,[[1.298,8.697,.166],[1.406,8.531,.196],[1.73,8.395,.209],
    [1.978,8.531,.194],[2.046,8.827,.147],[1.871,9.024,.139],
    [1.592,9.071,.158],[1.383,8.943,.183]],0xa39373)
  boss(1.213,8.782,.437,[[.751,8.629,.173],[1.028,8.647,.146],[1.521,8.567,.273],
    [1.434,8.837,.291],[1.204,8.861,.203],[.936,8.811,.193]],bronze)
  for(let k=0;k<2;k++){
    const radius=k?.065:.123,h=k?.553:.49
    const lip=Array.from({length:9},(_,i)=>[s*(1.608+radius*Math.cos(TAU*i/9)),
      8.809+radius*Math.sin(TAU*i/9),h])
    g.wall(lip.map(([x,y])=>[x,y,k?.473:.236]),lip,k?bronze:0x352923,1,false)
    g.face(lip,k?C.chalk:0x2b2725,k?1.33:.673)
  }
}

// The worn dogtooth band follows the two centres of the pointed arch.
// The settings share their joints with the underlying archivolt.
export function foliatePortal(q){
  const g=q.trim
  for(const s of [-1,1]){
    spandrel(g,s)
    springer(g,s*3.233,7351+s)
    const at=(t,w,d,l=1)=>{
      const [x,y]=archPoint(2.733+w,4.408+w*1.107,t)
      return [s*x,3.191+y,d,l,4+w,6.22*t]
    }
    for(let j=1;j<17;j++){
      const k=hash(j+71,s)
      const t=(j+.5)/18
      const col=glaze(C.ash,C.chalk,k*.514)
      const head=at(t,.861,k<.134?.584:.716)
      const corner=[at(t-.023,.84,.526),at(t,.997,.326),
        at(t+.023,.84,.526),at(t,.701,.271)]
      for(let i=0;i<4;i++){
        const a=corner[i],c=corner[(i+1)%4]
        // The second and third edges lie ahead of the ridge. Mirroring
        // both pairs around the same midpoint folds two faces back on
        // themselves and leaves the forward flank of each tooth open.
        const mid=at(t+(i===0||i===3?-.012:.012),i<2?.935:.768,.537)
        g.triangle(a,mid,head,col,i%2?.83:.57)
        g.triangle(mid,c,head,col,i%2?1.121:.788)
      }
      if(k<.134)continue
      // Hairline joints in the inner roll catch the lamplight.
      const a=j/18,b=a+.0038
      g.quad(at(a,.184,.443),at(b,.184,.443),at(b,.264,.481),at(a,.264,.481),C.mortar,.721)
    }
  }
}

export function roseSeat(q,y,z,r,gilt){
  // Small wedge-shaped stones meet the rose in twelve groups of four.
  // Bronze remains on the setting pins at the foot of each petal.
  const at=(a,t,v,l)=>[(r+t)*Math.sin(a),y+(r+t)*Math.cos(a),z+v,l,4+t,r*a]
  const g=q.trim
  for(let j=0;j<48;j++){
    const arc=TAU*j/48,next=arc+TAU/48
    const peak=.343+.057*hash(j,376)
    const hue=glaze(C.cliff,C.ash,.46+.43*hash(j,19))
    const A=at(arc+.002,.412,.192,.63),B=at(next-.002,.412,.192,.737)
    const D=at(arc+.002,.584,.219,.804),E=at(next-.002,.584,.219,.963)
    const P=at((arc+next)*.5,.486,peak,1.126)
    g.triangle(A,B,P,hue,.737)
    g.triangle(A,P,D,hue,.884)
    g.triangle(D,P,E,hue,1.068)
    g.triangle(P,B,E,hue,.912)
    if(j%4!==0)continue
    const a=at(arc,.497,.211),b=at(arc,.497,.364)
    g.rod(a,b,.147,C.clay,8,.126)
    g.face(Array.from({length:8},(_,i)=>[b[0]+.126*Math.cos(TAU*i/8),
      b[1]+.126*Math.sin(TAU*i/8),z+.364]),C.clay)
    gilt.rod(b,at(arc,.497,.391),.081,C.brass,7,.063)
    gilt.face(Array.from({length:7},(_,i)=>[b[0]+.065*Math.cos(TAU*i/7),
      b[1]+.065*Math.sin(TAU*i/7),z+.391]),C.brass)
  }
}

// The west curtain carries the same sign as the church. A few of the
// bronze rays are missing. Their empty seats and two pinholes remain.
export function brokenSeal({trim:g,gilt}){
  const {sin,cos}=Math
  const n=24
  const at=(a,r,z,l=1)=>[r*sin(a),r*cos(a),z,l]
  const disk=(out,x,y,z,r,tint,shade=1,m=n)=>
    out.face(Array.from({length:m},(_,j)=>[x+r*cos(TAU*j/m),y+r*sin(TAU*j/m),z]),tint,shade)
  const stone=0x937856,green=0x485138
  disk(g,0,0,.064,.982,0x352925,.53)
  for(let j=0;j<n;j++){
    const a=j*TAU/n,b=(j+1)*TAU/n
    const stain=hash(j,163)
    const tint=glaze(stone,C.olive,.77*stain)
    const chipped=j===5||j===14||j===19
    const p=chipped?.127:.23+.043*hash(j,619)
    const profile=[[.841,.057,.463],[.887,.169,.759],[.927,.174,1.133],
      [.948,.123,.626],[1.051,p,.868],[1.187,p+.013,1.112],[1.27,.064,.691],[1.286,-.01,.524]]
    for(let i=1;i<profile.length;i++){
      const f=t=>at(t,...profile[i-1]),h=t=>at(t,...profile[i])
      g.quad(f(a+.004),f(b-.004),h(b-.004),h(a+.004),tint,.746+.238*stain)
    }
    const phi=(a+b)*.5
    if(!chipped&&j%2){
      const point=at(phi,1.124,p+.076)
      const q=[at(a+.042,1.12,p),at(phi,1.044,p),
        at(b-.042,1.12,p),at(phi,1.187,p)]
      for(let i=0;i<4;i++)g.triangle(q[i],q[(i+1)%4],point,C.clay,.87+.213*(i%2))
    }
    const lost=j===2||j===11||j===12||j===18
    const metal=lost?g:gilt
    const hue=lost?0x171917:glaze(C.brass,green,.46*stain)
    const z=lost?.079:.141
    const end=j%2?.653:.806
    const ray=[at(a,.404,.085),at(phi,.34,.087),at(b,.404,.085),at(phi+.077,end,.093)]
    const peak=at(phi,.503,z)
    for(let i=0;i<4;i++)metal.triangle(ray[i],ray[(i+1)%4],peak,hue,i>1?.941:.551)
    if(lost||j%2)continue
    const [x,y]=at(phi,1.111,p)
    disk(gilt,x,y,p+.021,.05,hue,.868,7)
  }
  // The dark stone crosses the gold off centre. A raised crescent
  // remains visible from the street on either side of the dial.
  disk(gilt,0,0,.173,.401,0xb97d38)
  disk(g,-.11,.07,.182,.335,0x221b19,.566)
  for(const [r,z,c] of [[.393,.172,C.brass],[.933,.179,0x746340]]){
    const pts=Array.from({length:n+1},(_,j)=>[...at(TAU*j/n,r,z).slice(0,3),.022])
    gilt.tube(pts,c,5,.82)
  }
  for(const s of [-1,1]){
    const x=.831*s
    g.box(x,-1.652,.072,.309,.441,.233,C.cliff,.671,.021)
    stiffLeaf(g,x,-1.826,.147,-.087*s,.424,.122,.125,stone,41+s)
  }
  g.box(0,-1.393,.099,2.574,.158,.363,C.olive,.786,.039)
  g.box(0,-1.297,.09,2.783,.104,.393,stone,.931,.021)
}
