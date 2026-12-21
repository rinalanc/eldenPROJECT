import {TAU,hash,random,glaze,mix,batch,stamp,block} from './street-bench.js'

const {sin,cos,abs}=Math
const shadow=0x2e2423,bone=0xb99968,lichen=0x818441
const warmer=0xa9763f,slate=0x645242,grass=0xc3934b

// Mark bone (8–9), coarse lichen (10–11), and straw (12–13)
// for their different engraved lines within a single stone mesh.
function patina(shape,first,offset){
  for(let i=first;i<shape.count;i++)shape.uv[i*2]+=offset
}

// The bones in the dust beside the old staircase. The vault narrows
// behind two separately modelled orbits. Each has its own brow, deep
// shadowed cavity, cheekbone and return toward the temples.
function skull(b,x,y,z,size,angle,tilt,roll,seed){
  const rnd=random(seed),m=batch(),ivory=m.trim,dark=m.metal
  const stack=[
    [.078,.127,-.09,.211,.44],[.172,.241,-.068,.247,.54],
    [.213,.298,-.094,.293,.619],[.322,.397,-.133,.367,.63],
    [.465,.431,-.164,.391,.695],[.551,.443,-.155,.415,.797],
    [.641,.471,-.111,.494,.901],[.713,.477,-.094,.513,.976],
    [.847,.441,-.096,.491,.943],[.933,.351,-.079,.437,.914],
    [1.017,.248,-.073,.29,.896],[1.086,.13,-.071,.157,.918],
    [1.104,.008,-.07,.011,.88]
  ]
  const n=19
  const dome=(u,i)=>{
    const [v,w,center,d,h]=stack[i],a=u*TAU
    return [w*sin(a)+.011*sin(i),v+.007*sin(a*3),center+d*cos(a),h*(.941+.089*cos(a*3+i*.53))]
  }
  ivory.surface(bone,n,stack.length-1,(u,v)=>dome(u,Math.round(v*(stack.length-1))))
  const sutures=[]
  for(let i=0;i<12;i++){
    const j=11-i*.37,l=Math.floor(j)
    const u=(seed%2===1?1:-1)*(.037+.018*i+rnd(-.009,.006))
    const a=dome(u,l),b=dome(u,l+1)
    sutures.push([mix(a[0],b[0],j-l)*1.018,mix(a[1],b[1],j-l)+.006,mix(a[2],b[2],j-l)+.006,.006])
  }
  if(seed%3)ivory.tube(sutures,0x7e5138,3,.65)
  for(const s of [-1,1]){
    const outline=[]
    const arch=(i,r,h,t,shade)=>{
      const a=i*TAU/14
      const wave=cos(a),cross=sin(a)
      const w=Math.sign(wave)*abs(wave)**.814
      const c=Math.sign(cross)*abs(cross)**.823
      return [s*(.213+w*r),.475+c*h-.019*w,.392-.062*w+.049*c+t,shade]
    }
    for(let i=0;i<14;i++){
      const g=[arch(i,.207,.212,-.046,.657),arch(i,.178,.176,.021,.933),arch(i,.151,.145,.024,.816),arch(i,.132,.129,-.018,.367)]
      const k=[arch(i+1,.207,.212,-.046,.637),arch(i+1,.178,.176,.021,1.087),arch(i+1,.151,.145,.024,.83),arch(i+1,.132,.129,-.018,.353)]
      for(let v=1;v<g.length;v++)ivory.quad(g[v-1],k[v-1],k[v],g[v],bone)
      outline.push(g[3])
    }
    for(let i=0;i<14;i++)dark.triangle(outline[i],outline[(i+1)%14],[.227*s,.437,.263],shadow,.39)
    ivory.tube([[.064*s,.638,.386,.054],[.145*s,.689,.398,.063],
      [.253*s,.686,.386,.058],[.352*s,.643,.324,.063],[.403*s,.578,.226,.046],
      [.432*s,.513,.019,.016]],bone,6)
    ivory.tube([[.104*s,.302,.438,.052],[.19*s,.286,.347,.047],
      [.33*s,.318,.319,.066],[.391*s,.362,.286,.057],
      [.446*s,.376,.174,.035],[.452*s,.417,-.06,.032]],bone,6,.807)
    ivory.tube([[.129*s,.105,.334,.034],[.181*s,.187,.358,.068],[.243*s,.257,.323,.046]],bone,6,.723)
    ivory.quad([.216*s,.127,-.011],[.32*s,.331,.149],[.241*s,.274,.308],[.185*s,.131,.237],0x714732,.758)
    ivory.tube([[.056*s,.602,.438,.045],[.045*s,.441,.484,.037],
      [.082*s,.342,.467,.023],[.122*s,.238,.412,.042]],bone,6)
  }
  // Tapered upper jaw and worn, incomplete teeth.
  ivory.surface(bone,12,3,(u,v)=>{
    const a=(u-.5)*3.748,layer=Math.round(3*v)
    const w=[.201,.232,.246,.246][layer],h=[.077,.129,.225,.316][layer]
    const k=[.493,.509,.447,.393][layer]
    return [w*sin(a),h+.021*abs(sin(a)),k*cos(a),.576+.112*layer]
  })
  dark.face([[0,.434,.511],[-.04,.408,.509],[-.102,.256,.494],[-.061,.203,.502],
    [-.014,.229,.509],[.042,.205,.505],[.102,.246,.486],[.048,.397,.51]],shadow,.41)
  for(let j=-5;j<=5;j++){
    if(j===-3&&seed%2===1||rnd()<.083)continue
    const a=j*.272,v=.066+.011*sin(j*3),u=.181*sin(a)
    const z=.495*cos(a)
    ivory.box(u,v,z,.041+.011*cos(a),rnd(.089,.134),.059,bone,.638+rnd(.03,.209),.006,a)
  }
  // Pitch and cant are applied around the base of the jaw so the teeth
  // can settle into a seam without lifting the rest of the cranium.
  for(const part of [ivory,dark]){
    const a=part.p
    for(let j=0;j<a.length;j+=3){
      const p=a[j],q=a[j+1],r=a[j+2]
      const h=q*cos(tilt)-r*sin(tilt)
      a[j]=p*cos(roll)-h*sin(roll)
      a[j+1]=p*sin(roll)+h*cos(roll)
      a[j+2]=r*cos(tilt)+q*sin(tilt)
    }
  }
  patina(ivory,0,8)
  stamp(b,m,x,y,z,angle,size)
}

// A tilted cap of old mortar over chipped flanks. Lichen follows the
// same plane as the stone and grows out onto each exposed lip.
function broken(b,x,y,z,width,height,depth,turn,seed,moss=.76){
  const rnd=random(seed*37+181)
  const tint=glaze(slate,warmer,rnd(.018,.427))
  const worn=z> -219.595
  const h=Math.min(y+height,worn?8.084:Infinity)
  const sx=rnd(-.124,.088)*(worn?.44:1),sz=rnd(-.193,.117)*(worn?.44:1)
  const at=(u,v,a,k)=>{
    const left=u*width*.5,right=v*depth*.5
    return [x+left*cos(turn)+right*sin(turn),a+sx*left+sz*right,z+right*cos(turn)-left*sin(turn),k]
  }
  const base=[],edge=[],rim=[]
  for(const [u,v] of [[-.746,-1],[.777,-1],[1,-.746],[1,.723],[.786,1],[-.719,1],[-1,.693],[-1,-.72]]){
    const p=u*rnd(.746,1.026),q=v*rnd(.768,1.096)
    const k=rnd(.746,.935)
    base.push(at(p*k,q*k,y-.046,.267))
    edge.push(at(p,q,h-rnd(.011,.214)*height,.687))
    rim.push(at(p*k,q*k,h,rnd(.839,1.041)))
  }
  for(let j=0;j<rim.length;j++){
    const k=(j+1)%rim.length
    b.trim.quad(base[j],base[k],edge[k],edge[j],tint,.754+.273*hash(seed,j))
    b.trim.quad(edge[j],edge[k],rim[k],rim[j],glaze(tint,lichen,moss*rnd(.041,.461)),.913)
  }
  const first=b.trim.count
  // Broken edges can turn back on themselves. Fan each patch from
  // inside its outline rather than crossing the chips with a chord.
  const cap=(center,points,color)=>{
    const g=b.trim,start=g.point(center,color)
    for(const p of points)g.point(p,color)
    for(let i=0;i<points.length;i++)g.f.push(start,start+1+i,start+1+(i+1)%points.length)
  }
  cap(at(0,0,h,1),rim,glaze(tint,lichen,moss*.423))
  const marks=[]
  for(let j=0;j<Math.round(11*moss);j++){
    const u=rnd(-.584,.584),v=rnd(-.581,.581)
    const r=rnd(.073,.236),spots=[]
    const size=Math.min(r,...marks.map(([x,z,s])=>.72*Math.hypot(u-x,v-z)-s-.016))
    const lift=h+.006
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      spots.push(at(u+cos(a)*size*rnd(.623,1.331),v+sin(a)*size*rnd(.886,1.257),lift,rnd(.661,1.127)))
    }
    const color=glaze(0x5a622c,0xb19c4c,rnd(.035,.747))
    if(size<.048)continue
    marks.push([u,v,size])
    cap(at(u,v,lift+.004,.98),spots,color)
  }
  patina(b.trim,first,10)
}

function thatch(b,x,y,z,height,seed,count=19){
  const rnd=random(seed*993)
  for(let i=0;i<count;i++){
    const a=i*2.399,x0=x+.037*cos(a),z0=z+.046*sin(a)
    const h=height*rnd(.482,1.193)
    const spread=h*rnd(.106,.764)
    const drop=rnd(.217,1.068)
    const w=h*rnd(.016,.043)
    const tint=glaze(0x6d492c,grass,rnd(.17,1.043))
    const at=(u,s)=>[x0+spread*u*u*cos(a)+sin(a)*s*w*(1-u),
      y+h*(u*1.21-drop*u*u*u),z0+spread*u*u*sin(a)-cos(a)*s*w*(1-u),.39+.867*u]
    for(const [u,v] of [[0,.44],[.44,.817],[.817,1]]){
      if(v===1)b.trim.triangle(at(u,-1),at(u,1),at(1,0),tint)
      else b.trim.quad(at(u,-1),at(u,1),at(v,1),at(v,-1),tint)
    }
    if(i%4===1)b.trim.rod(at(.714,0),at(.948,0),w*.93,grass,4,w*.29)
  }
}


// At the lost end of the lower wall a block remains at the old sill
// level. The split through the top continues through its lower arris.
function leftStep(b){
  const g=b.trim
  block(g,7.836,7.934,-220.258,.713,.474,.961,0x706347,428,.736)
  block(g,7.856,8.32,-220.214,.682,.341,.914,0x5d523d,817,.864)
  block(g,7.849,8.626,-220.296,.724,.224,.874,0x776c49,477,.823)
  const plan=[[-.476,-.503],[.327,-.482],[.449,-.34],[.419,.069],
    [.387,.137],[.441,.184],[.395,.363],[.303,.41],[.146,.476],
    [.094,.491],[.017,.476],[-.124,.499],[-.389,.469],[-.434,.22]]
  const k=plan.length,deck=[],edge=[],hem=[],sill=[],heart=[7.838,9.041,-220.626,.937]
  for(let i=0;i<k;i++){
    const [x,z]=plan[i],loss=hash(i,93),shift=hash(i,321)
    const high=9.032+x*.021+z*.019
    deck.push([7.838+x*(.91+.049*loss),high-.028*shift,-220.626+z*.93,.83+.248*loss])
    edge.push([7.838+x,high-.033-.039*shift,-220.626+z,.633+.237*loss])
    hem.push([7.838+x*(1.008-.067*shift),high-.142-.024*loss,-220.626+z,.549])
    sill.push([7.838+.86*x,high-.183,-220.626+z*.89,.264])
  }
  for(let i=0;i<k;i++){
    const j=(i+1)%k
    g.quad(sill[i],sill[j],hem[j],hem[i],0x4d4f34)
    g.quad(hem[i],hem[j],edge[j],edge[i],0x827246,.721+.234*hash(i,76))
  }
  const first=g.count
  for(let i=0;i<k;i++){
    const j=(i+1)%k
    g.quad(edge[i],edge[j],deck[j],deck[i],0x6c7644)
    g.triangle(heart,deck[i],deck[j],0x718954)
  }
  const a=deck[4],t=[8.059,9.036,-220.569,.57]
  g.triangle([a[0],a[1]+.004,a[2]],t,[a[0],a[1]+.004,a[2]+.031],0x4f4931,.572)
  g.triangle(t,[t[0]-.04,t[1]-.001,t[2]-.016],[7.945,9.042,-220.462],0x303320,.551)
  patina(g,first,14)
  const stalks=g.count
  thatch(b,7.98,8.042,-220.05,.338,199,14)
  thatch(b,7.764,8.025,-220.089,.433,122,19)
  patina(g,stalks,12)
}

export function relics(b){
  leftStep(b)
  // These fragments are just within the first three treads. The short
  // growth to their left has no hard edge in the path of the traveller.
  broken(b,13.543,8.103,-220.478,1.081,.453,.906,-.167,4157)
  broken(b,13.617,8.432,-220.896,.746,.398,.708,.328,4418)
  broken(b,13.618,8.034,-219.942,.742,.263,.584,-.401,4223)
  skull(b,13.503,8.541,-220.504,.613,-1.708,.123,-.167,229)
  skull(b,13.573,8.797,-220.993,.418,-1.322,-.197,.341,152)
  skull(b,13.387,8.193,-219.964,.327,.608,.099,.418,133)
  for(const [x,y,z,dx,dy,dz,turn,seed] of [
    [14.083,8.08,-219.997,.652,.458,.537,-.296,940],
    [14.026,8.434,-220.19,.643,.307,.701,-.439,931],
    [13.919,8.015,-219.692,.48,.304,.45,-.266,306],
    [14.427,8.045,-220.603,.624,.284,.782,-.393,615],
    [13.294,8.031,-219.872,.446,.246,.373,-.493,472],
    [13.263,8.216,-219.811,.219,.221,.199,-.079,323],
    [12.889,8.017,-219.629,.43,.243,.315,.193,451],
    [11.776,8.031,-219.765,.657,.209,.412,-.075,855],
    [11.304,8.01,-219.566,.419,.117,.296,-.115,815],
    [12.732,8.014,-219.721,.413,.154,.361,.831,321],
    [12.441,8.014,-219.742,.514,.147,.368,-.283,879],
    [12.079,8.015,-219.528,.325,.101,.323,.659,911],
    [11.896,8.01,-219.387,.26,.087,.232,.638,967],
    [12.216,7.971,-218.799,.735,.147,.546,.421,613],
    [11.807,7.949,-218.464,.58,.162,.539,-.213,483],
    [11.409,7.952,-218.709,.518,.137,.399,.411,459],
    [11.212,7.963,-218.212,.619,.135,.378,-.27,86],
    [11.026,7.975,-218.526,.333,.125,.297,-.135,328],
    [10.821,7.928,-218.036,.624,.158,.44,.295,871],
    [10.503,7.973,-217.845,.286,.128,.285,.754,962],
    [10.133,7.978,-217.998,.242,.107,.228,.028,337],
    [8.304,8.029,-219.724,.773,.26,.523,.673,385],
    [8.597,8.034,-219.54,.491,.204,.346,-.672,465],
    [9.024,8.029,-219.558,.54,.13,.366,-.174,889]
  ])broken(b,x,y,z,dx,dy,dz,turn,seed)
  const first=b.trim.count
  for(const [x,y,z,h,seed] of [
    [13.788,8.494,-220.244,.338,374],[14.221,8.374,-219.999,.38,782],
    [13.163,8.191,-219.672,.34,853],[13.519,8.282,-219.774,.276,381],[13.441,8.103,-219.718,.26,412],
    [12.834,8.094,-219.658,.278,207],[12.565,8.067,-219.597,.193,624],
    [12.153,8.061,-219.438,.301,232],[11.801,8.032,-219.29,.124,601],
    [12.069,8.036,-218.519,.28,786],[11.991,8.041,-218.911,.309,321],
    [11.526,8.031,-218.497,.254,374],[11.21,8.039,-218.411,.166,103],
    [10.884,8.036,-218.209,.143,144],[10.443,8.027,-217.719,.134,478],
    [8.03,8.023,-219.682,.381,862],[8.526,8.074,-219.489,.288,676],
    [8.833,8.047,-219.439,.19,347],[10.199,8.183,-219.806,.24,341]
  ])thatch(b,x,y,z,h,seed)
  patina(b.trim,first,12)
}
