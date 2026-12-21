import {batch,stamp,bake,PI,TAU,random,hash,mix,glaze,iron,pitch,oak,lime,brass,beam,disk,strip} from './street-bench.js'
import {ash,dust,shale,cap} from './street-crown.js'
import {tussock} from './street-roots.js'
import {canopy} from './street-drapery.js'
const {sin,cos,max,sqrt,round}=Math

// Black staves alternate with salt-bleached oak. Keep the hoops dark,
// like the cask and bottle beside the seated elder.
function cask(b,x,y,z,r,seed){
  const n=r>.423?17:13,h=2.47*r
  const at=(a,j,q,k=1)=>[x+r*q*cos(a),y+h*j,z+r*q*sin(a),k]
  const stave=[
    [0,.833,.393],[.163,.919,.783],[.496,1,.91],[.81,.93,.742],[1,.824,.945]
  ]
  for(let i=0;i<n;i++){
    const hue=glaze(0x483327,0x93714a,hash(seed,i))
    const a=TAU*i/n,t=a+TAU/n
    strip(b.oak,stave.map(([j,q,k])=>[at(a,j,q,k*.74),at(t,j,q,k*.935)]),hue)
    if(i%2===0)strip(b.oak,stave.map(([j,q,k])=>[at(a,j,q+.003,k),at(a+.018,j,q+.003,k)]),pitch)
  }
  for(const [v,f] of [[.032,.889],[.146,.959],[.648,1.01],[.827,.955],[.952,.89]]){
    b.metal.turn(x,z,[[y+h*v,r*f],[y+h*(v+.049),r*(f-.014)]],iron,n)
    for(let j=0;j<4;j++){
      const a=(j+.21)*PI*.5
      b.gilt.rod(at(a,v+.022,f),at(a,v+.022,f+.044),r*.021,brass,4,.015)
    }
  }
  b.oak.prism(x,y+h-.027,z,r*.82,r*.827,.026,oak,n,.713)
  for(let j=-2;j<=2;j++){
    const u=j*r*.254,v=r*.791,w=sqrt(v*v-u*u)
    b.metal.quad([x+u-.005,y+h,z-w],[x+u+.005,y+h,z-w],[x+u+.005,y+h,z+w],[x+u-.005,y+h,z+w],pitch,.774)
  }
  b.oak.turn(x,z,[[y+h-.041,r*.862],[y+h+.024,r*.832],[y+h+.024,r*.778],[y+h,r*.779]],0x926544,n)
}

// The low stones leave the rim of the rainwater visible. Keep the
// broken pottery inside the line of the cask and away from the lane.
function apron(b,x,y,z){
  const slab=[[-.22,.376],[-.109,.262],[.327,.244],[.481,.417],[.38,.571],
    [.16,.643],[.112,.581],[.033,.631],[-.109,.669],[-.213,.614]]
  const cut=(k,h,seed)=>slab.map(([u,v],i)=>[x+k*u,y+h+(seed?.021*(.5-hash(i,seed)):0),z+v*k])
  const rim=cut(1,.118,64),lid=cut(.99,.147)
  b.trim.wall(cut(1.015,-.061,881),rim,0x78573a,.738,false)
  b.trim.wall(rim,lid,0x97845b,.837,false)
  // The bite in the far edge is concave. Fan out from inside the slab.
  for(let i=0;i<lid.length;i++)
    b.trim.triangle([x+.11,y+.147,z+.438],lid[i],lid[(i+1)%lid.length],0x97845b,.818)
  const bottle=batch(),gold=0xad8950
  bottle.metal.turn(0,0,[[0,.071,.59],[.023,.079],[.291,.079],[.326,.068],
    [.362,.033],[.514,.024],[.516,.03],[.537,.031],[.541,.012],[.491,.011]],0x282123,12)
  bottle.gilt.turn(0,0,[[.033,.081],[.04,.081]],gold,12)
  bottle.gilt.turn(0,0,[[.379,.034],[.389,.034]],gold,12)
  // The curling edge of a worn wax seal and its small gilt impression.
  bottle.gilt.surface(gold,6,2,(u,v)=>{
    const a=(u-.5)*1.552
    return [.082*sin(a),.058+.208*v,.082*cos(a)]
  })
  bottle.metal.surface(0x463326,6,2,(u,v)=>{
    const a=(u-.5)*1.263
    return [.083*sin(a),.069+.184*v,.083*cos(a)]
  })
  disk(bottle.gilt,0,.193,.087,.039,.053,0xaf924e,10)
  disk(bottle.metal,0,.201,.089,.026,.037,0x402e26,10)
  for(let i=-1;i<=1;i+=2)beam(bottle.gilt,i*.028,.087,i*.028,.143,.086,.008,.005,gold)
  stamp(b,bottle,x+.174,y+.147,z+.477,-1.103,.96)
  // Partial arcs of fired clay and a smaller stopper at the lip.
  for(let j=0;j<5;j++){
    const u=x-.239+.071*j,v=z+.461+.074*sin(j*1.714)
    const h=y+(j===0?.041:.152)
    const rind=glaze(0x914933,0xc49960,hash(j,92))
    b.trim.surface(rind,5,2,(s,t)=>{
      const a=.746*j+s*1.77
      const r=.071+t*.013
      return [u+r*cos(a),h+.051*t+.014*sin(a*2),v+r*sin(a),.673+.277*t]
    })
  }
  b.oak.rod([x+.301,y+.173,z+.491],[x+.337,y+.173,z+.464],.023,0x927351,7)
  tussock(b,x-.251,y+.024,z+.241,.213,649,9)
  tussock(b,x+.36,y+.017,z+.286,.299,987,11)
}

// Mould-blown bottles lean slightly at the lip. A curved rectangle
// of old leaf wraps around the shoulder of the tall narrow flasks.
function phial(b,x,y,z,size,tone,rnd,liquor=0){
  const stamp=rnd(),bulb=stamp<.248,tall=stamp>.674
  const r=(tall?.063:bulb?.081:.076)*size,h=(bulb?.253:tall?.371:.328)*size
  const sill=bulb?.413:tall?.617:.536
  const neck=bulb?.577:tall?.341:.408
  const lip=neck+.079,lean=(stamp-.5)*r*.209
  const crest=bulb?.701:tall?.798:.765
  const light=glaze(0x7e5131,0xc09b5b,stamp)
  const gold=stamp>.772?0xb7904e:0x977242
  const cork=stamp>.579?0x76362a:0x7c603d
  const axes=stamp*3.369
  const side=bulb?9:10
  const rows=[[0,bulb?.602:.862,.406,0],[.097,bulb?.773:1,.782,0],
    [sill,1,1,0],[mix(sill,crest,.514),bulb?.868:.787,.814,.548],
    [crest,neck,.936,.831],[.924,neck*.983,.79,1],
    [.938,lip,1.178,1],[1,lip,.938,1],[1,.653*neck,.414,1]]
  const profile=rows.map(([t,q,k,m])=>[y+t*h,r*q,k,lean*m])
  if(liquor){
    // The liquid line and coloured belly replace a section of the
    // flask wall. The upper shoulder and the heel stay in dark glass.
    b.metal.turn(x,z,profile.slice(0,2),tone,side,axes)
    const level=y+h*(.124+sill*.562)
    b.glass.turn(x,z,[[profile[1][0],profile[1][1],.48],
      [level-.009*size,r,.824],[level,r*1.017,1.14],
      [level+.007*size,r,.52],[profile[2][0],r,.416]],liquor,side,axes,
      ([X,Y,Z,k],a)=>[X,Y,Z,k*(.799+.446*max(0,cos(a-1.6))**6+.133*cos(2*a))])
    b.metal.turn(x,z,profile.slice(2),tone,side,axes)
    b.gilt.turn(x+lean,z,[[y+.864*h,r*(neck+.024)],[y+.908*h,r*(neck+.039)]],gold,side,axes)
  }else b.metal.turn(x,z,profile,tone,side,axes)
  b.oak.prism(x+lean,y+h-.001,z,r*neck*.787,r*neck*.841,h*.057,cork,7,.923,axes)
  for(let j=0;j<2;j++){
    const a=axes+TAU*(j?4:0)/side
    const path=rows.slice(1,6).map(([t,q,k,m],i)=>[
      x+lean*m+r*q*sin(a),y+h*t,z+r*q*cos(a),r*(i===1?.028:.016),k
    ])
    b.gilt.tube(path,light,3,.886)
  }
  if(!liquor&&stamp>.908){
    b.gilt.turn(x+lean,z,[[y+.844*h,r*neck],[y+.889*h,r*neck]],brass,9,axes)
  }
  if(stamp>.677&&stamp<.89){
    const along=a=>.473*sin(axes*3.27)+a
    const point=(a,t,q)=>[x+r*q*sin(along(a)),y+h*t,z+r*q*cos(along(a))]
    const inset=(half,lo,hi,q,color,piece)=>piece.surface(color,5,1,(u,v)=>[
      ...point((u-.5)*2*half,mix(lo,hi,v),q),.73+u*.319])
    inset(.676,.152,sill-.041,1.017,gold,b.gilt)
    inset(.612,.177,sill-.06,1.042,tone,b.metal)
    const bars=stamp>.835?1:3
    for(let i=0;i<bars;i++){
      const t=.211+.041*i
      inset(i===2?.208:.413,t,t+.017,1.065,light,b.gilt)
    }
    const y0=sill-.174
    b.gilt.tube(Array.from({length:11},(_,i)=>{
      const a=i*TAU/10
      return [...point(.321*cos(a),y0+(bars===1?.093:.061)*sin(a),1.061),r*.03]
    }),gold,3)
    b.gilt.turn(x+lean,z,[[y+.926*h,r*lip],[y+.94*h,r*(lip+.012)]],brass,8,axes)
  }
}
// The dipped tapers have a curved lip around the wick. Molten wax
// descends on the lee side and congeals partway down the shaft.
function candle(b,x,y,z,h,r,burning,seed){
  const tint=glaze(0x997b4c,0xd4b971,hash(seed,57))
  const depth=burning?1:.802
  const rnd=random(seed*91+36)
  const crown=rnd(.41,.88),bias=rnd(-.248,.269)
  const hollow=burning?.313:.142,spill=burning?1:.695
  const phase=rnd(.22,1.02)
  const n=burning?12:9
  const wax=(s,t,k,q,a=1,offset=burning?20:24)=>[x+r*(s*sin(k)+bias*t),y+h*t,z+r*s*cos(k),a*depth,offset+(q<0?q+1:q>1?q-1:q),max(0,t)]
  const rim=k=>1-.011-.024*sin(3*k+phase)-.018*cos(5*k-phase)
  const tray=burning&&seed%3===1
  if(tray){
    // Folded iron with the edge rolled out to catch the drips.
    b.metal.turn(x,z,[[y-.006,r*.817],[y+.013,r*1.052],[y+.036,r*1.337],
      [y+.039,r*1.376],[y+.03,r*.926]],0x554439,10)
    b.gilt.turn(x,z,[[y+.034,r*1.382],[y+.04,r*1.384]],0xa58743,10)
  }
  b.trim.surface(tint,n,6,(u,v,i,j)=>{
    const a=TAU*u
    const nick=.015*sin(3*a+phase)+.018*cos(7*a)
    const spillway=spill*(.52+.47*cos(4*a+phase))
    const top=rim(a)
    const profile=[
      [tray?.991:1.063+.139*cos(3*a+phase),tray?.077:-.019,.497],
      [1.013+nick,.169,.716],[1+nick,.713,.904],
      [.993+.049*spillway,top-.039,1.166],
      [.954+.043*spillway,top,1.122],[.746,top-.012*spillway,1.203],
      [.015,1-hollow*r/h,.639]
    ]
    const [s,t,k]=profile[j]
    return wax(s,t,a,u,k)
  })
  // Curved raised spill edges retain the engraving's longitudinal grain.
  for(let i=0;i<(burning?3:1);i++){
    const a=phase+TAU*i/3
    const width=rnd(.177,.286),length=(i===0?crown:rnd(.15,.491))*spill
    const shade=glaze(tint,0xffdf8d,rnd(.031,.278))
    b.trim.surface(shade,3,4,(u,v,j,k)=>{
      const m=[.983,.755,.202,.06,0][k]
      const w=width*[1.217,.643,.534,.731,.144][k]
      const theta=a+(u*2-1)*w+.051*sin(5.8*v)
      const relief=sin(PI*u)*[.068,.156,.157,.206,.108][k]
      return wax(.962+relief+.046*sin(PI*u),rim(a)-.013-length*(1-m),theta,theta/TAU,.944+.306*sin(PI*u),22)
    },true)
  }
  if(seed%5===0&&h>.194){
    // Two loops of cord hold an old brass seal against the wax.
    for(let k=0;k<2;k++){
      const loop=[]
      for(let j=0;j<=12;j++){
        const a=TAU*j/12
        loop.push([...wax(1.086,.331+.025*sin(a+.8*k)+.032*k,a,j/12).slice(0,3),.0038])
      }
      b.oak.tube(loop,0x774429,4)
    }
    const [a,c,d]=wax(1.123,.287,.028,0)
    b.oak.rod([a,c,d],[a+.003,y+h*.373,d],.0042,0x6a4024,5)
    disk(b.gilt,a,c,d+.002,.014,.018,brass,7)
    disk(b.metal,a,c,d+.003,.008,.011,0x784730,6)
  }
  if(burning&&!tray){
    const color=glaze(tint,0xa07b46,.389)
    const n=11
    b.trim.surface(color,n,1,(u,v,i)=>{
      const a=TAU*u,s=1.027+.462*hash(i%n,seed)
      return [x+r*(v===1?s:.888)*sin(a),y+(.019-.016*v),z+r*(v===1?s:.888)*cos(a),.537+.343*v,20+u,.083]
    },true)
  }
  const u=x+bias*r,top=y+h
  const end=burning?.025:.012
  b.metal.rod([u,top-.026,z],[u+.006,top+end,z-.004],.0056,0x342922,4,.004)
  if(!burning)return
  // Mark just the flame tips. Stems and wicks stay still in the draught.
  const bend=.013*sin(seed)
  const ht=rnd(.098,.155)
  const flame=(color,x0,z0,k)=>b.wax.surface(color,8,5,(s,t,i,j)=>{
    const a=TAU*s
    const h0=[.051,.227,.371,.566,.781,1][j]
    const w=[.009,.027,.029,.021,.009,.001][j]*k
    return [u+x0+w*sin(a)+bend*h0*h0,top+.011+ht*k*h0,z+z0+w*cos(a),1.051+.236*h0,4+s,k*h0]
  })
  flame(0xffb331,0,0,1)
  flame(0xffef99,.007,.011,.724)
}
// Darken the wood directly under the candles without floating shadow
// patches. Only divide boards touched by the wax or its iron saucer.
function plank(b,x,y,z,w,h,d,tint,k,bases) {
  const near=bases?.filter(c=>Math.abs(c.x-x)<w*.5+c.r+.09&&Math.abs(c.z-z)<d*.5+c.r+.09)
  if(!near?.length){
    b.box(x,y,z,w,h,d,tint,k)
    return
  }
  const face=h0=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[x+i*w*.5,y+h0,z+j*d*.5,h0>0?1:.87])
  const bottom=face(-h*.5)
  b.wall(bottom,face(h*.5),tint,k,false)
  b.face(bottom,tint,k*.66,true)
  b.surface(tint,Math.ceil(w/.039),Math.ceil(d/.039),(u,v)=>{
    const px=x+(u-.5)*w,pz=z+(.5-v)*d
    let shade=k
    for(const c of near){
      const t=max(0,Math.hypot(px-c.x,pz-c.z+.01)-c.r*.84)
      shade*=1-.778*max(0,1-t/.091)**2
    }
    return [px,y+h*.5,pz,shade]
  })
}
function hoard(b,x,y,z,w,h,d,seed,bases){
  b.oak.box(x,y+(h-.051)*.5,z,w-.082,h-.051,d-.041,0x382920,.543)
  const n=max(2,round(w/.193))
  for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5
    const tint=glaze(0x3a2d26,0x815538,hash(i,seed))
    const v=y+h+.016*hash(seed,i)
    beam(b.oak,x+u*w,y,x+u*w,v-.032,z+d*.5,w/n-.013,.037,tint)
    plank(b.oak,x+u*w,v-.022,z,w/n-.008,.036,d,tint,.861,bases)
  }
  for(const sign of [-1,1]){
    const a=x+sign*w*.443
    // The iron straps return beneath the counter lid, clear of its top.
    for(const s of [-1,1])b.metal.box(a,y+h*.5-.006,z+s*(d*.5+.024),.034,h-.031,.029,iron)
    for(const t of [.118,.858])disk(b.gilt,a,y+t*h,z+d*.5+.047,.013,.013,brass,5,.792)
  }
}
function table(b,seed,kind,front){
  const rnd=random(seed)
  const top=.887
  const width=3.046
  hoard(b,0,.183,0,2.811,.576,.89,seed)
  for(const s of [-1,1]){
    const x=s*1.381
    for(const z of [-.466,.466]){
      b.oak.box(x,.293,z,.13,1.162,.137,oak)
      b.oak.rod([x-s*.539,.709,z],[x,.235,z],.052,oak,5)
    }
  }
  const boards=Array.from({length:6},()=>[glaze(0x4c352b,0x7b5433,rnd()),rnd(.81,1.03)])
  const bases=[]
  b.oak.box(0,top-.158,0,width-.085,.14,1.072,oak,.827)
  if(kind<2){
    canopy(b,seed,kind===0,front)
    rnd() // Retain the surveyed spacing of the candle bases and bottles.
  }
  if(kind===0){
    const shelf=[]
    for(let i=0;i<21;i++){
      const x=i<10?-1.286+.158*i:-1.371+(i-10)*.247
      const z=i<10?-.149:rnd(.212,.387)
      const plankIndex=Math.floor(9*((x+.531)/1.678+.5))
      const y=top+(i<10?.306+.016*hash(seed+113,plankIndex):-.001)
      const r=rnd(.038,.065)
      const lit=i%4===1||i===6
      const base=(lit&&(seed+i)%3===1)?r*1.337:r
      const row=i<10?shelf:bases
      row.push({x,z,r:base})
      candle(b,x,y,z,rnd(.132,.414),r,lit,i+seed)
    }
    hoard(b,-.531,top,-.189,1.678,.31,.501,seed+113,shelf)
    phial(b,1.066,top,-.173,1.186,0x2c2621,rnd)
    phial(b,1.264,top,-.122,.986,0x2c2924,rnd)
  }else if(kind===1){
    hoard(b,.763,top,-.198,1.192,.289,.464,seed+39)
    const tonics=[0,0x975128,0x8d913c,0,0x718865,0,0xb34d2b,0,0x6d817a,
      0x904430,0,0xb57728,0x73a087,0x8b3628]
    for(let i=0;i<14;i++){
      const x=i<9?-1.37+.304*i:.261+(i-9)*.23
      const boardIndex=Math.floor(6*((x-.763)/1.192+.5))
      const y=top+(i<9?-.001:.285+.016*hash(seed+39,boardIndex)),z=i<9?rnd(.174,.391):-.179
      const size=rnd(.733,1.334)
      if(i===3||i===7&&seed%2){rnd();continue}
      if(i<9)bases.push({x,z,r:.058*size})
      phial(b,x,y,z,size,i%3===0?0x313d2b:0x2c2624,rnd,front?tonics[i]:tonics[13-i])
    }
    cask(b,-.833,top,-.237,.238,seed)
  }else if(kind===2){
    hoard(b,-.407,top,-.02,1.876,.242,.858,seed+11)
    hoard(b,.897,top,-.111,.726,.39,.584,seed+77)
    for(let i=0;i<5;i++){
      const x=-1.211+.34*i
      const n=Math.floor(10*((x+.407)/1.876+.5))
      phial(b,x,top+.238+.016*hash(seed+11,n),rnd(-.169,.226),rnd(.791,1.47),0x313028,rnd)
    }
    tussock(b,.828,top+.39,-.097,.413,seed)
  }else{
    cask(b,.934,top,.023,.314,seed+13)
    cask(b,-1.012,top,.001,.371,seed+125)
    hoard(b,-.024,top,-.142,.803,.364,.676,seed*4)
  }
  boards.forEach(([tint,k],i)=>plank(b.oak,0,top-.052,(i-2.5)*.188,width,.102,.183,tint,k,bases))
}

// A thin broken crown clings to the foot of each jet. Three droplets
// lift free, each carrying one phase across all its vertices so the
// water shader can throw them clear without stretching the silhouette.
function splash(water,x,y,z,jet){
  const phase=.23+.772*hash(jet,659)
  for(let k=0;k<6;k++){
    const span=TAU/6
    const a=span*(k+.5)
    const reach=.017+.013*hash(k+38,jet)
    const height=.02+.031*hash(jet,714+k)
    const spread=.274+.191*hash(183+jet,k)
    const lean=.077*sin(3*jet-1.53*k)
    water.surface(0xdfd1a4,3,2,(u,t)=>{
      const angle=a+lean*t+(u*2-1)*spread*(1-.948*t)
      const q=.017+reach*t
      const r=q-.004*sin(PI*t)
      return [x+r*sin(angle+phase),y-.002+height*t,z+r*cos(angle+phase),
        .702+.445*t,34+angle/TAU,t]
    })
  }
  for(let k=0;k<3;k++){
    const theta=phase+TAU*(2*k+.52)/6
    const s=sin(theta),c=cos(theta),id=jet*3+k
    const height=.016+.007*hash(id,365)
    const radius=.005+.0021*hash(id,771)
    water.surface(0xf7e7bb,5,3,(u,t,i,j)=>{
      const angle=u*TAU
      const d=.041+.008*(t-.5)
      const r=radius*[.061,1,.738,.028][j]
      return [x+s*d+r*sin(angle),y+height*t,z+c*d+r*cos(angle),
        .843+.336*t,32+theta/TAU,t]
    })
  }
}

function cistern(state,b,x,y,z,sign){
  const count=10,start=PI/count
  b.trim.prism(x,y-.266,z,2.47,2.396,.537,ash,count,.629,start)
  b.trim.prism(x,y+.226,z,2.371,2.317,.122,dust,count,.978,start)
  b.wall.prism(x,y+.342,z,2.127,2.132,.477,ash,count,.777,start)
  const v=(a,r,h)=>[x+r*sin(a),y+h,z+r*cos(a)]
  // Draw the still surface before the moving rings and the falling
  // streams. U identifies the three sections in one translucent mesh.
  b.wet.face(Array.from({length:count},(_,i)=>{
    const a=start+i*TAU/count
    return [...v(a,2.019,.843),.729,30.5+.5*sin(a),.5+.5*cos(a)]
  }),0x4b5846)
  for(let j=0;j<count;j++){
    const a=start+j*TAU/count,da=TAU/count
    for(let k=0;k<2;k++){
      const f=k*.5+.004,t=f+.491
      const aa=v(a,2.251,0),cc=v(a+da,2.251,0)
      const point=(u,r,h)=>[x+(mix(aa[0],cc[0],u)-x)*r,y+h,z+(mix(aa[2],cc[2],u)-z)*r]
      const g=.985+.029*hash(j,62+k)
      b.trim.wall([point(f,.879,.768),point(t,.879,.768),point(t,1,.768),point(f,1,.768)],
        [point(f,.84,g),point(t,.84,g),point(t,1.018,g),point(f,1.018,g)],dust,.77+.253*hash(j,k))
    }
    if(j%3===0){
      const a0=v(a,2.287,.311)
      tussock(b,...a0,.278,119+71*j)
    }
  }
  if(sign>0){
    b.trim.turn(x,z,[[y+.808,.632,.581],[y+1.121,.513,.672],[y+1.163,.612],
      [y+1.279,.621],[y+1.361,.392],[y+3.17,.334],[y+3.262,.462],[y+3.331,.445]],ash,8,PI/8)
    b.trim.box(x,y+3.469,z,1.01,.274,1.039,lime,.816)
    cap(b,x,y+3.604,z,.529,.527,1.063,shale,7171,false)
    for(let j=0;j<4;j++){
      const a=j*PI*.5
      b.gilt.rod(v(a,.302,2.457),v(a,.54,2.401),.061,brass,6,.091)
      b.metal.rod(v(a,.541,2.401),v(a,.545,2.4),.062,pitch,7)
      const reach=.317+.226*hash(j,976)
      const [u,,w]=v(a,.545+reach,.843)
      for(let k=0;k<2;k++){
        const width=k?.017:.022
        b.wet.surface(0xc5c899,24,2,(p,t)=>{
          const s=TAU*p,r=(k?.218:.101)+width*(2*t-1)
          const crown=sin(PI*t)
          return [u+r*sin(s),y+.849+.008*crown,w+r*cos(s),.683+.372*crown,28+p,t]
        },true)
      }
      splash(b.wet,u,y+.843,w,j)
      // Spacing a section for each equal interval of time preserves
      // acceleration and keeps the glint travelling with the water.
      const arc=[]
      for(let i=0;i<=12;i++) {
        const t=i/12
        arc.push([...v(a,.545+reach*t,2.4-.142*t-1.415*t*t),.034-.016*t,.89+.42*sin(t*PI)])
      }
      b.wet.tube(arc,0xc4c9a7,7,1,([x,y,z,k,s],angle,i)=>[x,y,z,k,26+s,i/12])
    }
  }else{
    const wall=b.wall,trim=b.trim
    for(const s of [-1,1]){
      const q=x+1.866*s
      wall.box(q,y+1.748,z,.649,2.468,.824,ash)
      trim.box(q,y+2.837,z,.801,.178,.941,dust)
      trim.box(q,y+1.184,z,.742,.272,.917,dust)
    }
    for(let j=0;j<17;j++){
      const angle=u=>(j+u)*PI/17
      const p=(u,r,d)=>[x+cos(angle(u))*r,y+2.922+sin(angle(u))*r*.712,z+d]
      trim.wall([p(.016,1.538,-.374),p(.985,1.538,-.374),p(.985,2.188,-.374),p(.016,2.188,-.374)],
        [p(.016,1.538,.374),p(.985,1.538,.374),p(.985,2.188,.374),p(.016,2.188,.374)],ash,.746+.24*hash(j,939))
    }
    b.oak.rod([x-1.829,y+2.592,z],[x+1.836,y+2.592,z],.126,oak,9)
    b.oak.rod([x-.253,y+2.592,z],[x+.233,y+2.592,z],.203,0x795234,11)
    const rope=[]
    for(let j=0;j<=48;j++){
      const a=j*TAU/7
      rope.push([x-.22+j*.0088,y+2.592+.194*cos(a),z+.194*sin(a),.032])
    }
    b.oak.tube(rope,0x8d734b,4)
    b.oak.rod([x+.174,y+2.598,z+.187],[x+.159,y+1.233,z+.182],.024,0xa48d67,5)
    b.metal.tube([[x-.092,y+1.229,z+.181,.021],[x+.159,y+1.497,z+.182,.021],
      [x+.441,y+1.23,z+.186,.021]],iron,5)
    b.oak.turn(x+.17,z+.186,[[y+.841,.228],[y+1.231,.266],[y+1.23,.233],[y+.86,.194]],oak,11)
    b.metal.turn(x+.17,z+.186,[[y+1.144,.263],[y+1.192,.271]],iron,11)
  }
  state.nav.trunk(x,z,2.31,4.79,y)
}

export function market(state){
  const {land,nav}=state
  const b=batch()
  for(const sign of [-1,1]){
    let j=0
    for(const [px,t] of [[5.88,211.29],[5.74,226.46],[16.8,221.1],[19.8,221.34]]){
      const x=sign*px,z=-t,y=land.surface(x,z)
      const stand=batch(),seed=(52*sign+21*j+53277)|0
      const kind=j<2?(sign>0?1-j:j):j
      table(stand,seed,kind,j===0)
      const a=-sign*PI*.5
      stamp(b,stand,x,y,z,a)
      if(kind===0)state.cityLamps.push({x:x-sign*.187,y:y+1.336,z:z+.023,radius:3.07,color:0xffac5a,power:.937})
      nav.block(x,z,1.27,3.12,2.93,y-.15)
      // The scalloped eave projects beyond the posts. Keep a tilted
      // camera off that edge while leaving the walking lane untouched.
      if(kind<2)nav.block(x-.031*sign,z,1.596,3.264,.907,y+1.966,true)
      j++
    }
    for(const [px,t,r] of [[6.31,208.79,.49],[6.1,209.61,.35],[12.5,215.66,.5],[24.61,219.87,.43]]){
      const x=px*sign,z=-t,y=land.surface(x,z)
      cask(b,x,y,z,r,round(px*36))
      if(px===24.61&&sign>0)apron(b,x,y,z)
      if(px===12.5){
        const rnd=random(7119+(sign+1)*23)
        phial(b,x+.078,y+2.47*r,z-.213,.927,0x281f21,rnd)
        phial(b,x-.492,y+.047,z+.227,1.117,0x313229,rnd)
      }
      nav.trunk(x,z,r,r*2.47+(px===12.5?.363:0),y)
    }
    const x=23.33*sign,z=-223.03
    cistern(state,b,x,land.surface(x,z),z,sign)
  }
  bake(state,b,'Cisterns and vendors',66)
}
