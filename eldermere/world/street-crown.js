import {PI,random,hash,mix,glaze,iron,pitch,oak,brass,lime,batch,stamp,panel,sill} from './street-bench.js'
import {bay} from './street-front.js'
const {sin,cos,min,max,round}=Math
export const umber=0x977d63, russet=0x8b6253, dust=0x9a8e71, ash=0x827b67, shale=0x484340

// A quiet join in the masonry, dark and deeply undercut. On the taller
// houses the courses above overhang on block corbels as in the high town.
export function course(b,x,y,z,w,tint=lime,spread=.185,rich=false,wallWidth=0){
  // A wrapped cornice ends on the diagonal through the actual corner.
  // The underside is visible from the lane, including on the upper floors.
  if(wallWidth){
    const section=(level,depth,light)=>{
      const edge=(u,v)=>[x+v*(wallWidth*.5+u-.0035),y+level,z+u,light*(u>0?1:.61)]
      return [edge(depth,-1),edge(depth,1),edge(-.046,1),edge(-.046,-1)]
    }
    const inner=spread*.812+.0195,outer=spread*.952+.03
    const foot=section(-.1255,inner,.482),lip=section(-.013,inner,.646)
    const crown=section(.089,outer,.961),nose=section(.003,outer,.717)
    b.trim.wall(foot,lip,tint,1,false)
    b.trim.quad(lip[0],lip[1],nose[1],nose[0],tint,.74)
    b.trim.wall(nose,crown,tint,1,false)
    b.trim.face(crown,tint)
    b.trim.face(foot,tint,.81,true)
  }else{
    sill(b.trim,x,y-.062,z+spread*.312,w,.127,spread+.039,tint,.646)
    sill(b.trim,x,y+.038,z+spread*.452,w+.091,.102,spread+.06,tint,.961)
  }
  if(!rich)return
  const n=max(2,round(w/.784))
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    const k=hash(j,n)
    const W=min(.332,.342*w/n),h=.312+.167*k
    const q=y-.068
    b.trim.wall([[u-W*.37,q-h,z-.051,.366],[u-W*.37,q-h,z+.071,.551],
      [u+W*.37,q-h,z+.071,.689],[u+W*.37,q-h,z-.051,.354]],
      [[u-W*.5,q,z-.032,.36],[u-W*.5,q,z+spread-.013,.888],
      [u+W*.5,q,z+spread-.013,.839],[u+W*.5,q,z-.032,.37]],tint,.679+k*.367,false)
  }
}
export function needle(b,x,y,z,h=.656){
  b.metal.turn(x,z,[[y-.127,.056],[y+.103*h,.071],[y+.491*h,.039],[y+h,.004]],iron,6)
  if(h>.64)b.gilt.turn(x,z,[[y+.151*h,.029],[y+.262*h,.067],[y+.373*h,.041]],brass,6)
}
function chimney(b,x,y,z,w,h,n){
  const d=w*.847,cap=y+h
  b.wall.box(x,cap-h*.5,z,w,h,d,ash,.771)
  for(const [dy,r,s] of [[-.61,.106,.092],[-.219,.097,.05],[-.073,.148,.19]]){
    b.trim.box(x,cap+dy,z,w+s,r,d+s,umber,.887)
  }
  b.metal.box(x,cap+.012,z,w*.777,.046,d*.78,pitch,.598)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*w*.474
    b.trim.turn(u,z,[[cap-.057,.174],[cap+.073,.147],[cap+.361,.12],[cap+.365,.093],[cap+.214,.093,.2]],0x795347,7)
  }
}
export function cap(b,x,y,z,w,d,h,tint,seed=1,steep=true){
  const p=(u,v,t)=>[x+u*w,y+t*h,z+v*d,.716+.172*t]
  const a=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const dr=(hash(seed,131)-.5)*.12
  for(let i=0;i<4;i++){
    const q=a[i],r=a[(i+1)%4]
    const pt=(v,t)=>p(v[0]*(1-t)+dr*t,v[1]*(1-t),t)
    b.peak.surface(tint,1,6,(u,v,k,j)=>{
      const t=1-Math.pow(1-j/7,1.42)
      const edge=[mix(q[0],r[0],u),mix(q[1],r[1],u)]
      return [...pt(edge,t),4.125+(i+u)*.25,1-t]
    })
    // One vertex at the finial. The two edges meet here exactly.
    const tip=b.peak.point([...pt(q,1),4.125+i*.25,0],tint)
    b.peak.f.push(tip-2,tip-1,tip)
    b.metal.rod(pt(q,0),pt(q,1),.031,iron,4,.008)
    if(steep){
      for(let j=1;j<=3;j++){
        const point=pt([mix(q[0],r[0],j*.25),mix(q[1],r[1],j*.25)],0)
        b.metal.rod(point,pt(q,1),.016,glaze(tint,0x956141,.407),4,.003)
      }
    }
  }
  b.trim.box(x,y-.076,z,w*2,.181,d*2,dust,.92)
  needle(b,x+dr*w,y+h-.048,z,steep?.826:.427)
}
// A stone-faced garret interrupts the rolled hip of a house. Both
// valleys terminate on the pitch of the host roof. The sill is partly
// buried in the slate so the little room also reads from directly above.
function garret(b,x,y,z,heading,slope,scale,style,seed){
  const d=batch()
  const double=style==='pair'
  const slot=style==='vent'
  const low=style==='low'
  const r=double?.897:slot?.561:.738
  const level=slot?.863:low?.971:1.267
  const peak=level+.721
  const crown=(hash(seed,34)-.618)*.216
  const stone=glaze(0x706552,ash,.833*hash(seed,73))
  const count=double?2:1
  const color=glaze(shale,0x514a37,.369*hash(84,seed))
  const width=double?.183:slot?.224:.301
  const rise=double?.299:slot?.076:.331
  const spring=level-rise-.371
  for(let j=0;j<count;j++){
    const u=j===0?-r:0,v=j+1===count?r:0,mid=(u+v)*.5
    bay(d,d.wall,u,v,-.255,level,.0,
      {x:mid,r:width,spring,rise,rim:slot?.071:.105,bottom:.178,depth:.177,
        lit:style==='lit'&&j===0,trim:ash},stone,slot||double?0:1)
    if(slot||style==='lit')for(let k=0;k<3;k++){
      const a=.24+spring*.311*k
      d.oak.quad([mid-width,a,-.021],[mid+width,a,-.021],
        [mid+width,a+.076,-.079],[mid-width,a+.076,-.079],0x50412d,.677)
    }
  }
  d.trim.box(0,.051,.037,2*r+.179,.137,.359,dust,.837)
  if(slot||low){
    // The low roof climbs back more slowly than the main hip. Its
    // back edge is buried in the slate. A bent flashing seals the join.
    const end=1.411*level/slope+.126
    const rise=.338*level
    const top=(s,t)=>[(r+.115)*s,level+rise*t+.034*s,.171-end*t]
    for(const sign of [-1,1]){
      const x=sign*r,front=top(sign,0),rear=top(sign,1)
      d.wall.triangle([x,level+.022,0],[x,-.292,0],[x,level+rise,-end],stone,.692)
      d.oak.rod(front,rear,.066,oak,5,.043)
      d.trim.box(x-sign*.102,level-.079,.027,.246,.148,.194,ash,.876)
    }
    d.tile.quad(top(-1,0),top(1,0),top(1,1),top(-1,1),color,.724)
    d.metal.rod(top(-1,0),top(1,0),.063,iron,5,.052)
    d.metal.rod(top(-.173,-.017),top(-.173,1),.025,iron,4,.02)
    stamp(b,d,x,y,z,heading,scale)
    return
  }
  d.wall.triangle([-r,level,0],[r,level,0],[crown,peak,0,.631],stone)
  const tip=[crown,peak+.051,.151],back=[crown*.817,peak+.017,-peak/slope-.212]
  for(const s of [-1,1]){
    const p=s*r
    const near=[p+s*.126,level-.041,.153]
    const far=[p+s*.126,level-.087,-level/slope-.168]
    d.wall.triangle([p,level,.001],[p,-.386,.001,.48],[p,level,-(level+.413)/slope],stone,.849)
    d.tile.quad(near,far,back,tip,color,s<0?.731:.925)
    d.metal.rod(far,back,.031,iron,4,.026)
    d.metal.rod(near,far,.046,0x433b32,5)
    d.trim.rod([p+s*.039,level-.021,.089],[crown,peak-.047,.089],.079,dust,5,.068)
    d.metal.rod(near,tip,.034,iron,5,.039)
    d.trim.box(p-s*.081,level-.044,.013,.236,.127,.251,ash,.921)
  }
  d.metal.rod(tip,back,.061,0x3b372c,5,.038)
  if(double||style==='lit')needle(d,crown,peak+.014,.123,.277)
  stamp(b,d,x,y,z,heading,scale)
}

// A former firebreak. The stair-stepped outer wall continues a short
// way above each slope, so its broken outline reads across the street.
function steppedEnd(b,x,y,z,e,h,skew,seed){
  const q=batch(),ledge=.547*h
  const stone=glaze(ash,umber,.187),old=0x6f6652
  const l=mix(-e,skew,.547),r=mix(e,skew,.547)
  q.wall.triangle([-e,-.082,0],[l,-.082,0],[l,ledge,0],old)
  q.wall.triangle([e,-.082,0],[r,-.082,0],[r,ledge,0],old)
  q.wall.triangle([l,ledge,0],[skew,h,0],[r,ledge,0],stone,.803)
  const panes=h>3.971?3:2
  for(let j=0;j<panes;j++){
    const a=mix(l,r,j/panes),c=mix(l,r,(j+1)/panes)
    const center=(a+c)*.5
    const rise=panes===3?.284:.361
    const crest=.792*ledge+(panes===3&&j===1?.246:0)
    bay(q,q.wall,a,c,-.082,ledge,0,
      {x:center,bottom:.336,r:panes===3?.163:.231,spring:crest-.336-rise,
        rise,trim:ash,rim:.093,depth:.176},old,panes===3?0:1)
  }
  const n=round(h/.571)
  for(const sign of [-1,1]){
    const start=sign*e
    for(let i=0;i<n;i++){
      const a=mix(start,skew,i/n),c=mix(start,skew,(i+1)/n)
      const k=hash(seed+i,90+sign)
      const y0=mix(-.086,h,i/n),v=(h+.086)/n
      const width=Math.abs(c-a),u=(a+c)*.5
      q.wall.box(u,y0+.551*v,-.174,width-.004,v+.137,.416,old,.681+.218*k)
      const atPeak=i===n-1
      q.trim.box(u+(atPeak?.036*sign:0),y0+v+.122,-.161,width+(atPeak?.057:.131),.121,.561,stone,.76+k*.235)
      if(i%3===1)q.trim.box(u+(atPeak?.023*sign:0),y0+v+.028,-.147,width+(atPeak?.037:.085),.059,.493,ash,.681)
    }
  }
  q.trim.box(skew,h+.154,-.171,.487,.147,.587,ash)
  q.trim.box(skew,h+.223,-.167,.307,.065,.391,old)
  course(q,0,.079,0,e*2+.161,stone,.168)
  stamp(b,q,x,y,z)
}
// The last, doubled course of slate overhangs the fascia. Dress the
// outer ends along the roof plane, including the splayed hips. A few
// stones slip or lose a corner. The exposed underside stays in shade.
function verge(b,a,q,r,p,tint,seed){
  const rnd=random(479*seed+437)
  const length=Math.hypot(a[0]-q[0],a[2]-q[2])
  const n=round(length/.413)
  const height=(r[1]+p[1])*.5-a[1]
  const patina=glaze(tint,0x80715c,.311)
  const edge=(u,v,w,k)=>{
    const pt=i=>mix(mix(a[i],q[i],u),mix(r[i],p[i],u),v/height)
    return [pt(0),pt(1)+w,pt(2),k]
  }
  let cut=.006
  for(let i=0;i<n;i++){
    const left=cut
    cut=i===n-1?.993:(i+1+rnd(-.16,.16))/n
    const right=cut-.009/length
    const slip=rnd()<.137
    if(slip&&rnd()<.254)continue
    const fall=slip?rnd(-.139,-.072):rnd(-.065,-.026)
    const bite=fall+rnd(-.012,.027)
    const hue=glaze(patina,0x526057,rnd(.011,.481))
    const light=rnd(.683,1.097)
    const s=edge(left,fall,.032,1.162),t=edge(right,bite,.032,.977)
    const v=edge(left,.233,.008,.759),u=edge(right,.233,.008,.713)
    b.tile.quad(s,t,u,v,hue,light)
    const low=edge(left,fall,-.016,.653),high=edge(right,bite,-.016,.45)
    b.trim.quad(low,high,t,s,hue,light*.787)
    b.trim.quad(edge(left,.013,-.017,.61),edge(right,.013,-.017,.51),
      high,low,tint,light*.657)
    if(slip){
      b.trim.triangle(low,s,v,tint,.746)
      b.trim.triangle(high,u,t,tint,.51)
    }
  }
}

// Short sheets of folded lead lap over the ridge roll. A broad
// weathered cap at each hip protects the splice at the end.
function ridgeRoll(b,a,q,tint,seed){
  const n=max(2,round((q[2]-a[2])/.63))
  const top=t=>[a[0],mix(a[1],q[1],t),mix(a[2],q[2],t)]
  for(let k=0;k<=n;k++){
    const wide=k===0||k===n
    const t=(k+.5)/(n+1)
    const f=(wide?.36:.094)/(n+1)
    const cold=glaze(tint,0x787065,hash(seed,k+39)*.527)
    b.metal.rod(top(t-f),top(t+f),wide?.143:.124,cold,7,wide?.137:.132)
  }
}
// A weathered shoulder under a lead roof. The valleys are deliberately
// offset, leaving a different shape on each street corner.
export function ridge(b,x,y,z,w,d,h,tint,seed=4,rich=false,rooms,gable=false){
  const rnd=random(seed+3817)
  const e=w*.5+.22,k=d*.5+.25
  const skew=rnd(-.292,.274),ridgeZ=(.685+.313*rnd())*min(k-.609,max(.69,k-e*.468))
  const outer=(u,v)=>[x+e*u,y-.087,z+k*v,.958]
  const peak=v=>[x+skew,y+h+(v>0?-.064:.019),z+(gable&&v>0?k-.104:v*ridgeZ),.773]
  const ns=rich?8:3
  const edged=rich||gable||rooms?.length>1
  for(const s of [-1,1]){
    const a=outer(s,-1),q=outer(s,1),p=peak(1),r=peak(-1)
    b.tile.quad(a,q,p,r,tint)
    if(gable&&s>0)steppedEnd(b,x,y,z+k-.032,e,h-.064,skew,seed)
    else b.tile.triangle(outer(-1,s),outer(1,s),peak(s),tint,.873)
    if(edged){
      verge(b,a,q,r,p,tint,seed+11*s)
      if(!gable||s<0)verge(b,outer(-1,s),outer(1,s),peak(s),peak(s),tint,seed+17*s)
    }
    b.oak.box(x+s*(e-.096),y-.147,z,.199,.189,k*2,oak,.545)
    // Stand below the stone cornice at y-.223. This is the underside
    // that the player sees when looking up from the market.
    b.oak.box(x,y-.149,z+s*(k-.096),e*2-.382,.179,.198,oak,.628)
    for(const v of [-1,1])b.metal.rod(outer(v,s),peak(s),.069,iron,5,.056)
    for(let i=1;i<ns;i++){
      const t=i/ns
      const f=[a[0],a[1]-.012,mix(a[2],q[2],t)]
      const g=[p[0],mix(r[1],p[1],t)+.007,mix(r[2],p[2],t)]
      b.tile.rod(f,g,.024,glaze(tint,0x9f774e,.267),4,.011)
      if(rich){
        const a=outer(-1,s),q=outer(1,s)
        b.tile.rod([mix(a[0],q[0],t),a[1],a[2]],peak(s),.021,tint,4,.009)
      }
    }
    if(rich)needle(b,...peak(s).slice(0,3),.742)
  }
  b.wall.box(x,y-.117,z,w+.274,.33,d+.369,ash,.761)
  b.metal.rod(peak(-1),peak(1),.104,iron,7)
  if(edged)ridgeRoll(b,peak(-1),peak(1),tint,seed)
  if(rooms)for(const [side,u,scale,style] of rooms){
    const a=side*PI*.5
    const length=side%2?e:k
    const run=side%2?e-skew*sin(a):k-ridgeZ
    const slope=(h+.087-(side===0?.064:-.019))/run
    const setback=.382*scale
    const v=length-setback
    garret(b,x+u*cos(a)+v*sin(a),y-.087+setback*slope,z+v*cos(a)-u*sin(a),
      a,slope,scale,style,seed+side+round(9*u))
  }
  if(rich||rnd()>.36){
    const s=rnd()<.5?1:-1
    chimney(b,x+s*e*.451,y-.131,z+rnd(-.436,.31)*k,rich?.921:.775,h+.49,rich?2:1)
  }
}


// Old corners collect a low parapet above the attic. One keeps the
// square head of its spiral stair, the other a pair of crooked flues.
function terrace(b,h,w,color,seed,mode){
  const r=w*.5,stone=glaze(color,ash,.52)
  b.trim.box(0,h-.016,0,w+.16,.157,w+.166,ash,.684)
  b.metal.box(0,h+.056,0,w-.18,.044,w-.18,pitch,.515)
  for(let i=0;i<4;i++){
    const f=batch(),a=i*PI*.5
    const u=r-.091
    const side=i%2===1
    f.wall.box(0,h+.143,0,side?2*u-.285:w+.095,.322,.277,stone,.8)
    f.trim.box(0,h+.285,.032,side?2*u-.287:w+.225,.105,.343,ash,.876)
    const m=mode==='stair'?3:2
    for(let j=0;j<m;j++){
      const k=hash(j+37*i,seed)
      const dz=.281+.095*k
      const wide=w/(2*m+.6)
      const x=mix(-u,u,j/m)
      const width=wide*(j?.973:1.136)
      const tall=k>.919?.117:.36+.15*k
      f.wall.box(x,h+.305+tall*.5,.012,width,tall,dz,color,.725+.242*k)
      f.trim.box(x-.013,h+.324+tall,.031,width+.067,.099,dz+.081,stone,.826+.083*k,.032)
    }
    if(m===2){
      const x=.513*u
      f.trim.box(x,h+.236,.046,.229,.176,.383,ash,.884,.028)
    }
    stamp(b,f,sin(a)*u,0,cos(a)*u,a)
  }
  if(mode==='stair'){
    const half=.423
    const small=batch()
    for(let i=0;i<4;i++){
      const a=i*PI*.5
      const side=batch()
      bay(side,side.wall,-half,half,0,.739,0,{x:.019,bottom:.194,r:.093,
        spring:.288,rise:.144,rim:.049,trim:stone,depth:.144},color,0)
      stamp(small,side,half*sin(a),0,half*cos(a),a)
    }
    small.trim.box(0,.661,0,.968,.083,.966,stone,.894,.046)
    small.trim.box(0,.731,0,1.069,.068,1.061,ash,.973,.052)
    cap(small,0,.856,0,.524,.522,1.056,0x553c34,seed,false)
    stamp(b,small,-.427,h+.011,.327)
  }else{
    chimney(b,.164,h+.043,-.212,.765,1.797,2)
    b.trim.box(.16,h+.593,-.21,.916,.121,.833,dust,.814)
  }
}

// The narrow shoulder under this lead roof carries two deep louvers.
// Its four ribs draw together well before the next ridge breaks the sky.
function thinSpire(b,h,w,top,color){
  const head=h+.874
  const half=w*.333
  b.trim.box(0,h+.037,0,w+.327,.187,w+.327,color,.718)
  for(let i=0;i<4;i++){
    const s=batch(),a=i*PI*.5
    for(const sign of [-1,1]){
      const x=sign*half*.5
      bay(s,s.wall,x-half*.5,x+half*.5,h+.089,head,.017,
        {x,bottom:h+.178,r:.117,spring:.358,rise:.163,trim:ash,rim:.041},color,0)
    }
    stamp(b,s,half*sin(a),0,half*cos(a),a)
  }
  b.trim.box(0,head-.01,0,2*half+.098,.17,2*half+.12,dust,.789)
  cap(b,0,head+.091,0,half+.218,half+.218,top-.926,0x37413c,131,false)
}
export function chamber(b,x,y,z,w,h,top,color,seed=1,rich=false,finish='peak'){
  const f=batch(),r=w*.5
  const spring=min(1.471,h*.455),low=max(.16,h-spring-.986)
  for(let i=0;i<4;i++){
    const side=batch()
    const n=rich&&w>2.91?2:1
    for(let j=0;j<n;j++){
      const q=w*((j+.5)/n-.5)
      if(hash(31*j+i,seed)>.884){
        panel(side.wall,q-r/n,q+r/n,-.046,h,0,color,.524,.804)
      }else{
        bay(side,side.wall,q-r/n,q+r/n,-.052,h,0,
          {x:q,bottom:low,r:min(.231,w*.11),spring,rise:.322,lit:false,rim:.083,trim:umber},color,0)
      }
    }
    course(side,0,h-.067,0,w+.196,ash,.227,true,w)
    course(side,0,.087,0,w+.146,dust,.162,false,w)
    const a=PI*.5*i
    stamp(f,side,sin(a)*r,0,cos(a)*r,a)
  }
  f.wall.box(0,-.198,0,w-.32,.476,w-.32,color,.666)
  if(finish==='stair'||finish==='stack'){
    terrace(f,h,w,color,seed,finish)
  }else if(finish==='needle'){
    thinSpire(f,h,w,top,color)
  }else if(top>.15){
    cap(f,0,h+.075,0,r+.271,r+.261,top,hash(seed,9)>.39?shale:0x644c41,seed,rich)
    if(rich&&seed%2===0)for(const u of [-1,1])for(const v of [-1,1]){
      const q=r*.932
      f.trim.box(q*u,h+.19,v*q,.324,.453,.331,color)
      cap(f,u*q,h+.416,v*q,.208,.205,top*.232,shale,seed+31,false)
    }
  }else{
    f.trim.box(0,h-.064,0,w+.121,.195,w+.121,ash,.633)
    for(const k of [-1,1]){
      for(let j=0;j<3;j++){
        const a=(j-1)*w*.421
        f.wall.box(a,h+.312,k*r,w*.188,.766,.339,color,.973)
        if(j===1)f.wall.box(k*r,h+.312,0,.334,.766,w*.186,color,.793)
      }
    }
  }
  stamp(b,f,x,y,z)
}
