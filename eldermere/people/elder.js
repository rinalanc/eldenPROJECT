import { Etch, TAU, joint, dice, circle, range, damp, mix, spline, shapes, vec } from './etch.js'
import { stole, compress, sunBrooch } from './vestment.js'
import { visage } from './portrait.js'
import { settleShade } from './traces.js'

const { PI, sin, cos, exp, abs, sqrt, pow }=Math
const wool=0x357556, pine=0x21493c, sage=0x4f895e, inner=0x162f28
const skin=0x923933, blush=0xb45442, ochre=0xbf843b, leather=0x724029, bronze=0x8b522e
const line=0x42221e, walnut=0x492f28, linen=0xd99873
const bell=x=>exp(-x*x)
const gather=(p,t=0)=>sin(p)+.324*sin(p*2+t)+.112*sin(3*p+.77*t)

// The engraver follows the seam along each panel. 2 = felt crown,
// 4 = cloth, 6 = curled hair, 8 = the skin of the knuckles.
function grain(b,offset,panel) {
  const first=b.uv.length
  panel()
  for(let i=first;i<b.uv.length;i+=2)b.uv[i]+=offset
}

// A fold in heavy wool carries some of its neighbouring pile with it.
// Round the small kinks in cloth space before pressing in the hands or
// sewing on the hem. Leave the large opposing turns of light and dark.
function pressPanel(b,first,width,rows,passes){
  const stride=width*3,n=(rows+1)*stride
  const scratch=new Float32Array(n)
  for(const field of [b.p,b.c]) {
    const softened=field===b.c
    const rounds=softened?2:passes
    for(let k=0;k<rounds;k++) {
      for(let y=0;y<=rows;y++)for(let x=0;x<stride;x++) {
        const j=y*stride+x,i=j+first
        const west=x<3?i-3+stride:i-3,east=x+3>=stride?i+3-stride:i+3
        const dx=field[west]+field[east]-2*field[i]
        const dy=y&&y<rows?field[i-stride]+field[i+stride]-2*field[i]:0
        scratch[j]=field[i]+.227*dx+.202*dy
      }
      for(let j=0;j<n;j++)field[j+first]=scratch[j]
    }
  }
}

// Circumference from the centre of the back seam over each knee.
// Across a seated knee the fall of the cloth turns a full right angle.
// Let each part hang to a different length before draping back to the waist.
function skirt(b) {
  // Three cuts through the mass of the fabric. A section goes from the
  // tucked hem to the pull at the kneecap to the back turn of the thigh.
  // The notch in the middle is suspended, unlike the two outside flutes.
  const sections=[
    // x,y,z at hem        x,y,z at knee     x,y,z on thigh          spill
    [0,.047,-.191,          0,.442,-.137,      0,.59,.153,              .21],
    [.242,.037,-.231,      .21,.447,-.112,    .244,.589,.105,          .31],
    [.399,.039,-.262,      .324,.482,-.129,   .302,.607,-.021,         .41],
    [.465,.041,-.396,      .409,.541,-.206,   .337,.64,-.136,          .59],
    [.438,.029,-.469,      .418,.578,-.304,   .344,.642,-.222,         .81],
    [.441,.038,-.591,      .417,.632,-.404,   .371,.671,-.301,         .89],
    [.408,.057,-.666,      .399,.643,-.464,   .348,.679,-.341,         .77],
    [.346,.074,-.714,      .363,.661,-.514,   .319,.685,-.401,        1.14],
    [.301,.087,-.758,      .332,.676,-.543,   .287,.695,-.443,        1.32],
    [.211,.102,-.78,       .294,.681,-.555,   .253,.697,-.488,         .96],
    [.138,.081,-.761,      .236,.651,-.553,   .216,.687,-.467,         .95],
    [.081,.055,-.738,      .183,.617,-.533,   .16,.655,-.442,          .71],
    [.051,.061,-.668,      .142,.573,-.501,   .12,.628,-.409,          .53],
    [.043,.081,-.602,      .119,.516,-.484,   .094,.587,-.381,         .38],
    [-.031,.041,-.612,      .049,.465,-.457,   .045,.548,-.321,         .51],
    [-.087,.044,-.596,     -.037,.429,-.433,  -.022,.527,-.316,         .43],
    [-.134,.054,-.607,     -.091,.457,-.46,   -.071,.552,-.353,         .71],
    [-.226,.064,-.606,     -.146,.50,-.486,   -.131,.587,-.365,         .83],
    [-.312,.091,-.625,     -.213,.563,-.518,  -.197,.634,-.396,         .74],
    [-.367,.104,-.647,     -.265,.612,-.536,  -.248,.649,-.413,         .81],
    [-.449,.128,-.652,     -.316,.621,-.521,  -.291,.651,-.414,         .91],
    [-.495,.126,-.621,     -.369,.606,-.492,  -.325,.636,-.358,         .67],
    [-.524,.128,-.549,     -.396,.548,-.379,  -.346,.612,-.307,         .86],
    [-.466,.103,-.425,     -.41,.525,-.287,   -.322,.603,-.223,         .7],
    [-.44,.069,-.361,      -.394,.498,-.219,  -.304,.599,-.169,         .59],
    [-.391,.041,-.267,     -.333,.45,-.221,   -.282,.561,-.018,         .53],
    [-.308,.02,-.214,      -.241,.442,-.141,  -.218,.59,.102,           .34]
  ]
  const first=b.p.length
  const n=224
  const columns=Array.from({length:n},(_,i)=>spline(sections,i/n,true))
  grain(b,4,()=>b.surface(wool,n,72,(u,v,i)=>{
    const [ax,ay,az,bx,by,bz,cx,cy,cz,exposure]=columns[i]
    const g=range(v,.047,.73)
    const turn=range(v,.633,.864)
    const lap=range(v,.826,1)
    const a=u*TAU,edge=range(v,.396,.011)
    const near=bell((u-.291)*8.21)
    const far=bell((u-.762)*12.67)
    const low=range(v,.472,.04)
    // One edge of the pooled fold follows the lifted instep, then
    // plunges under the loose outer panel as it reaches the ground.
    const ankle=bell((u-.252)*10.51)
    const bias=.181+.064*cos(a*4.14+.73)+.026*sin(a*8.8)
    const lace=.214-7.77*(u-.258)**2-.043*range(u,.285,.364)+.046*Math.tanh((u-.253)*23)
    const breakLine=(v-mix(bias,lace,ankle))*38
    const roll=bell(breakLine)+.603*bell(breakLine+2.7)-.722*bell(breakLine+1.31)
    const under=bell(breakLine+.93)
    const lining=bell(breakLine+2.91)*bell((u-.258)*16)
    // Narrow ridges near a knee broaden and then twist over the instep.
    const fan=13*a+1.46*sin(3*a-.91)+.67*sin(7*a+.34)+.714*sin(4*a+3.14*v)
      +2.46*v*sin(a*2-1.03)+low*(2.19*sin(3*a-.44)+.39*sin(8*a))
    const wing=range(v,.054,.287)*(1-range(v,.641,.844))
    const crease=bell((u-.416+.024*v)*18)*wing
    const tuck=gather(39*u-7.63*v+7.2*v*v+.617,.7)
    const fold=gather(fan,.29)+.37*cos(21*a-2.4*v)+.29*sin(9*a+4.24*v)+1.156*tuck*crease
    const relief=(1-.681*turn)*(1-.227*near)
    const x=mix(mix(ax,bx,g),cx,turn)+.041*sin(a*3-1.22)*sin(PI*g)+.021*fold*relief*sin(a)+.046*roll*near+.018*crease*tuck
    const z=mix(mix(az,bz,g),cz,turn)+.041*turn*(1-turn)
      -.054*roll*(near+.54*far)-.032*fold*relief+.015*low*sin(a*4.06)-.036*(near+.67*far)*edge-.033*tuck*crease
    const y=mix(ay,by,g)+.021*v+.007*fold*edge+.009*roll*(near+.6*far)+.012*turn*fold
    const slant=mix(y,cy,turn)-.079*bell((u-.552)*10.41)*range(v,.42,.71)
    // Deep side panel under the elbow. A pocket of reflected light
    // runs obliquely over the shin and down through the opposite leg.
    const seam=u-.224-.118*(v-.472)+.006*sin(21*v)
    const nearCut=range(u,.041,.142)*range(seam,.014,-.008)
    const crest=range(seam,-.037,.022)*range(seam,.157,.063)*range(v,.911,.66)
    const inner=bell((seam-.107)*76)
    const litFar=range(u,.54,.603)*range(u,.799,.682)
    const turnFar=bell((u-.642-.11*(v-.478))*53)
    const dip=range(v,.031,.343)*range(v,.9,.51)
    const winglet=crest*(.32*gather(131*seam+.37*sin(v*13))+.63*inner)
    const flare=winglet+litFar*(.39*sin(a*18+2.9*v)+turnFar)
    const dark=.583*nearCut*range(v,.84,.621)+.29*under*ankle
    const value=exposure*(.664+.173*fold+.131*roll-.293*under)*(.854+.146*range(v,.002,.305))
    const toe=range(v,.38,.167)*range(u,.07,.228)*range(u,.413,.223)
    const tone=value*(1-.83*dark)*(1+.481*crest+.723*litFar+.128*flare)*(1-.117*toe)
    // Narrow flutes run down the shins from the two points of tension
    // beneath the wrists. They spread and roll diagonally over each boot.
    const drop=range(v,.91,.53)
    const sweep=range(v,.44,.097)
    const bend=sin(v*PI)*.013-.041*sweep
    const pinch=(u-.269+bend)*(1+.31*v)
    const highCrease=(bell(pinch*44)-.8*bell((pinch-.028)*86))*near
    const shin=sin(153*pinch+4.7*v)+.679*sin(96*pinch+2*v+.22)
    const tension=(.48+.52*drop)*(1-.7*sweep)
    const flutes=shin*tension*near+.7*highCrease*drop
    const flareToe=bell((v-.203+sin(11.9*u-4.58)*.058)*28)*near
    const knee=range(v,.836,.693)*range(v,.33,.44)
    const split=range(v,.36,.16)*bell((u-.389+.074*v)*18)
    const rollOut=sin(a*16+6.77*v+sin(4*a)-1.356)*(.22+.78*knee)
    const weight=1+.171*rollOut+.142*flutes+.292*flareToe-.281*split
    const fabric=1+.085*gather(44*a-3*v+3*sin(3*a)+2*sin(4*v))+.036*cos(83*a+4*v)
    // The weight on the near knee closes two flutes into one. Let the
    // closed fold fan out again where it meets the top of the boot.
    const path=u-.324+.079*v-.016*cos(5.68*v)
    const splitFold=bell((path-.054*sweep)*43)-.83*bell((path+.023+.016*sweep)*62)
    const press=bell((u-.297)*16)*bell((v-.742)*12)
    const pull=range(v,.756,.541)*range(v,.081,.236)*splitFold
    const lift=.002*rollOut+.004*flutes+.008*pull
    // The fold opens over the foot. The broad side of the fold catches
    // the window, with a dark return just above the turned edge.
    const cuff=bell((u-.264)*9.3)*range(v,.42,.092)
    const arch=bell((u-.302)*21.41)
    const slip=bell((v-.21+.058*arch+.013*sin(21*u))*22)
    const kick=far*range(v,.68,.065)
    const pocket=range(u,.066,.152)*range(u,.289,.221)*range(v,.872,.63)
    const hem=range(v,.307,.052)
    const ankleShade=bell((u-.232+.077*v)*13)*hem
    const valley=bell((u-.518-.042*v)*8.76)*range(v,.911,.655)
    const shine=bell((u-.301+.009*sin(PI*v))*18)*range(v,.063,.438)
    const felt=(1-.532*pocket-.51*valley-.181*hem-.27*ankleShade)*(1+.171*shine)
    return [mix(x,x*.767,lap)+.007*flare*dip+.906*lift*sin(a)+.012*flareToe+.018*cuff*slip-.039*kick,
      Math.max(.012,mix(slant,.635,lap)+.004*rollOut+.011*split+.024*cuff*arch),
      mix(z,-.129,lap)-.009*flare*dip+lift*cos(a)-.007*flutes-.024*flareToe+.015*split-.011*pull-.018*kick,
      Math.max(.027,(tone*weight*fabric*(1.024+.278*pull-.344*press)+.26*lining+.174*cuff*slip)*felt)]
  }))
  compress(b,first,'skirt')
  pressPanel(b,first,n,72,7)
  // The crushed nap in the lee of the elbow and between the two
  // knees holds the darkest ink, right down to the turned edge.
  for(let i=first;i<b.p.length;i+=3){
    const u=b.uv[i/3*2]-4,v=b.uv[i/3*2+1]
    const side=range(u,.03,.142)*range(u,.263,.203)
    const seat=range(v,.711,.491)*bell((u-.511)*7.891)
    const shadow=(1-.54*side-.47*seat)*(.638+.362*range(v,.017,.387))
    const lift=bell((u-.311+.049*v)*22)*bell((v-.684)*6.024)
    for(let k=0;k<3;k++)b.c[i+k]*=shadow*(1+.362*lift)
  }
  pooledHem(b,first,n)
  for(const side of [-1,1]){
    const near=side===1
    const boot=new Etch()
    boot.loft(walnut,[[.003,.076,.177],[.018,.085,.185],[.032,.081,.179]],22,5)
    boot.loft(leather,[[.021,.079,.178],[.041,.084,.179],[.079,.078,.16],[.108,.063,.104,.032],
      [.157,.073,.082,.052],[.231,.086,.077,.077]],26,12,(p,a,v)=>{
        p[0]*=1+.043*sin(22*v+1.1*sin(a))
        p[1]+=.019*range(-cos(a),.3,1)*v
        p[3]=.598+.21*sin(a*2+.27)+.178*sin(17*v+.85*sin(3*a))
        return p
      })
    for(let i=0;i<boot.c.length;i++)boot.c[i]*=2.632
    boot.loop(0x4a251c,circle(24,a=>[.083*sin(a),.028,.18*cos(a)]),.0043)
    const g=near?.215:.871
    b.add(boot,(x,y,z)=>{
      const toe=range(z,-.072,-.187)
      x*=1-.32*toe
      z-=.033*toe
      return [x*cos(g)+sin(g)*z+(near?.193:-.404),y*(near?.895:.779)+.009*toe*toe,
        (near?-.737:-.599)+cos(g)*z-sin(g)*x+.153*range(y,.052,.174)]
    })
  }
}

// The overfold continues beneath the hem and spreads across the instep.
// Sample the actual edge after pressing so the upper row stays sewn in.
// Across this turn the grain follows the rolled cloth, not the shin.
function pooledHem(b,first,n) {
  const from=Math.round(.136*n),to=Math.round(.391*n)
  const start=b.uv.length
  // The turn is heavier than the unsupported edge. Fold an average of
  // the adjacent flutes into one continuous roll across the instep.
  const roll=Array.from({length:to-from+1},(_,j)=>{
    let x=0,y=0,z=0
    for(let t=-7;t<=7;t++){
      const i=first+3*(from+j+t),w=(8-abs(t))/64
      x+=b.p[i]*w;y+=b.p[i+1]*w;z+=b.p[i+2]*w
    }
    return [x,y,z]
  })
  b.surface(wool,13,to-from,(u,v,i,j)=>{
    const k=first+3*(from+j)
    const ends=.027+.973*range(v,0,.19)*range(v,1,.834)
    const blend=range(u,.958,.682)*ends
    const x=mix(b.p[k],roll[j][0],blend)
    const y=mix(b.p[k+1],roll[j][1],blend)
    const z=mix(b.p[k+2],roll[j][2],blend)
    const bias=u-.079*sin(v*4.97)+.047*cos(v*9.33)
    const rim=bell((bias-.68)*8.5)
    const bottom=bell((bias-.302)*8.7)
    const cut=bell((bias-.47)*11)
    const boot=range(v,.31,.852)
    const pressed=.018*rim+.013*bottom-.011*cut
    const out=(.027+.016*boot+pressed)*range(u,1,.72)-.006*range(u,.89,1)
    const light=.492+.363*rim+.222*bottom-.284*cut+.067*sin(18.2*v+2.4*u)
    const ground=.008+.046*boot+.003*sin(13*v)
    return [x+ends*out*(.97-.37*v),mix(y,mix(ground,y+.009,u)+.004*rim,ends),
      z-ends*out*(.6+.36*v),light*(.31+.69*ends)*(.34+.66*range(u,.008,.21))]
  },false,false,true)
  for(let i=start;i<b.uv.length;i+=2)b.uv[i]=4.02+.287*b.uv[i]+.009*sin(8.1*b.uv[i+1])
}

function shoulders(b) {
  function folds(p,a,v){
    const broad=sin(6*a+.48*cos(2*a)-1.16*v)
    const g=1.03*gather(11*a-.724*v+sin(3*a+.57*v)+.54*broad,1.03)
        +.27*sin(17*a+.7*cos(a*4)+2.98*v)+.43*broad
    const cross=bell((a-2.19)*1.25)*(.88*cos(30*v+sin(a*7)+3.29*a)+.36*sin(a*21+v*23))
    p[0]*=1+.073*g+.028*cross
    p[2]+=(.026*g+.013*cross)*cos(a)
    p[1]+=.007*sin(7*a-.73*v)+.008*sin(4*a-2.1*v)
    p[3]*=Math.max(.087,.616+.366*g+.123*cross)*(1+.618*bell((a/TAU-.4)*7)*range(v,.348,.61))
    return p
  }
  function chest(p,a,v) {
    folds(p,a,v)
    const [x,y,z]=p
    const reach=range(-z,.064,.186)*range(y,.593,.745)*range(y,1.242,1.097)
    // Pressed at the belt, the folds widen up towards the collar.
    const t=abs(x-.038)-.132-.102*(y-.776)+.014*sin(11*y+2*a)
    const fluting=bell(28*t)-.93*bell(48*(t-.043))+.59*bell(39*(t-.087))
    p[2]-=reach*(.029+.026*fluting)
    const shade=bell((x-.074)*7.9)*range(y,.728,1.013)
    p[3]*=1+reach*(.54*fluting-.48*shade+.093*cos(116*t))
    return p
  }
  grain(b,4,()=>b.loft(wool,[
    [.441,.31,.275,.015,0,.34],[.487,.324,.271,.021,0,.46],[.598,.302,.246,.039,0,.56],
    [.674,.287,.239,.014,0,.71],[.75,.282,.23,.003,0,.83],[.919,.281,.231,-.02,0,.94],
    [1.104,.298,.239,-.031,.009,.978],[1.185,.274,.178,-.05,.012,.88],
    [1.228,.155,.139,-.131,.019,.67],[1.251,.104,.108,-.09,.021,.45]
  ],88,38,chest))
  // A short yoke lies loose over the far shoulder. Its edge is turned
  // under, with the ridges going from the hood to the outside of the arm.
  const shoulder=b.p.length
  stole(b)
  // Pull the yoke onto the shoulder. Transform the turned seam and the
  // individual threads together with it, including the undersurface.
  for(let i=shoulder;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2]
    const front=range(-z,.07,.275),loose=range(y,1.25,.917)
    const drape=abs(x)+.72*(y-1.01)+.23*z-.311
    const pleat=bell(19*drape)-.98*bell(26*(drape+.074))
    const weight=front*loose
    const turn=range(-z,.096,.217)*range(abs(x),.477,.313)*range(y,1.229,1.044)
    // One corner of the yoke rides over the upper arm. The other
    // catches behind it and falls in a long oblique crease.
    const seam=z+.076+.406*(y-.918)+.008*sin(13*y)
    const cap=range(x,.319,.472)*range(y,1.169,.901)
    const raised=bell(16.27*seam),cut=bell(27.31*(seam-.076))
    const drift=cap*(.029*raised-.023*cut)
    b.p[i]+=-.036*turn*Math.sign(x)*range(abs(x),.068,.229)+drift
    b.p[i+1]+=weight*(.111+.019*pleat)-.012*loose+.043*cap*(raised-.47*cut)
    b.p[i+2]+=weight*(.042-.021*pleat)+.047*turn-.617*drift
    const dye=(1+front*(.32*pleat-.174)-.24*loose*range(-z,.077,.145))*(1-.43*turn)*(1+cap*(.191*raised-.473*cut))
    for(let j=0;j<3;j++)b.c[i+j]*=dye
  }
  // Three deep wrinkles of the cowl. An attached hood falls to the back.
  grain(b,4,()=>{
    b.loft(pine,[[.956,.08,.09,.15],[1.03,.209,.181,.178],[1.217,.193,.147,.157],
      [1.272,.128,.092,.206],[1.294,.01,.05,.227]],27,13,folds)
    for(let j=0;j<3;j++){
      const r=.262-.044*j
      const cowl=circle(32,a=>{
        const pull=bell((a-2.09)*1.77)
        const rear=bell((a-1.127)*2.34)
        const lip=pull*(.026+.013*cos(5*a+.914*j))
        const shoulder=bell((a-1.48)*1.39)
        const weight=(.012+.027*j)*shoulder+.012*pull
        return [.024+(r+lip)*sin(a),
          1.181+.041*j-.065*cos(2*a)+.022*sin(3*a-.64*j)-.038*range(-cos(a),0,1)
            -.033*pull+.029*rear+.016*sin(4*a+.641*j)-weight-.018*shoulder,
          r*.79*cos(a)-.039+.067*range(cos(a),-.15,-.97)-.047*pull+.009*j*shoulder]
      })
      b.loop([pine,wool,pine][j],cowl,.047-j*.005,9,42)
    }
  })
  // Twin brass chains and an old, faceted reliquary.
  const firstLink=b.p.length/3
  for(const s of [-1,1]) {
    const chain=[[s*.107+.035,1.158,-.266],[s*.108+.045,1.057,-.296],[s*.078+.072,.947,-.298],[s*.044+.087,.876,-.3],[.104,.816,-.302]]
    b.line(0x442c21,chain,.0038,5,13)
    b.line(0x765133,chain.map(([x,y,z])=>[x+.027*s,y-.051,z-.022]),.0027,5,17)
    for(let j=0;j<17;j++) {
      const [x,y,z]=spline(chain,j/17)
      const tilt=j%2===0?.98:.079
      b.loop(j%3===0?bronze:0xba823e,circle(7,a=>[x+.009*cos(a)*cos(tilt),y+.014*sin(a),z-.005+.009*cos(a)*sin(tilt)]),.0029,3,8)
      b.oval(j%2?0xaf793b:ochre,x+s*.022,y-.051,z-.016,.005,.009,.006,6,5)
    }
  }
  const jewel=b.p.length
  b.oval(bronze,.013,.818,-.311,.042,.055,.027,11,6)
  b.oval(0x542a1f,.012,.819,-.336,.024,.039,.012,9,5)
  b.line(ochre,[[.003,.877,-.326],[.01,.848,-.355],[.012,.811,-.356],[.01,.772,-.336]],.006)
  b.oval(ochre,.01,.758,-.329,.016,.019,.016,8,4)
  b.oval(bronze,.011,.725,-.333,.014,.031,.014,9,5)
  for(let i=0;i<5;i++){
    const x=.012+.014*(i-2),y=.757-.028*cos(i*PI)
    b.line(0xeca848,[[x,.811,-.349,.5],[x+.007,.775,-.351,.823],[x,y-.023,-.351,.15]],.007,5,7)
    b.oval(i%2?ochre:0xe8ae58,x,y-.024,-.353,.009,.021,.01,6,5)
  }
  for(let j=jewel;j<b.p.length;j+=3){
    b.p[j]+=.097;b.p[j+1]-=.017
    for(let k=0;k<3;k++)b.c[j+k]*=1.348
  }
  sunBrooch(b)
  return firstLink
}

const rest=s=>s>0?[.348,.708,-.392]:[-.327,.661,-.395]
function sleeve(b,s) {
  const [x,y,z]=rest(s)
  const rise=s===1?.022:-.013
  // Sections around the bent elbow share the same outer seam, while the
  // loose underside of the sleeve drapes vertically beneath the wrist.
  const bones=[
    [.216,1.131,.009,.068,.081,.01,0],[.297,1.085,.03,.117,.143,.014,.04],
    [.345,.989,.016,.118,.153,.016,.08],[.373,.856,.001,.133,.146,.025,.214],
    [.39,.772+rise,-.029,.132,.147,.091,.431],
    [.397,.701+rise,-.079,.133,.153,.169,.83],
    [.396,.684+rise,-.148,.129,.134,.17,1.228],
    [.395,.69+rise,-.201,.122,.107,.116,1.52],
    [.392,.687+rise,-.243,.116,.108,.092,1.67],
    [mix(.37,abs(x),.5),y,-.30,.104,.082,.053,1.611],
    [abs(x),y,z+.011,.109,.085,.028,1.615],
    [abs(x),y,z-.001,.101,.081,.017,1.61],
    [abs(x),y,z+.014,.076,.058,.009,1.58],
    [abs(x),y,z+.038,.012,.021,.004,1.57]]
  const first=b.p.length
  const n=64,rows=Array.from({length:n+1},(_,i)=>spline(bones,i/n))
  grain(b,4,()=>b.surface(wool,52,n,(u,v,i,j)=>{
    const [xx,yy,zz,rx,rz,drape,g]=rows[j],a=u*TAU
    const rad=cos(a), lat=sin(a)
    const fan=5*a-.87*sin(v*4.5)+sin(2*a+1.2)+.18*cos(10*v)
    const f=gather(fan)*.55+.31*sin(9*a-v*3)+.15*sin(17*a+1.91*v)
    const spill=range(v,.19,.43)*(1-range(v,.782,.941))
    const g2=(.64*gather(39*v+.87*cos(3*a)+1.54*lat-.25*cos(7*a))+.287*cos(63*v+1.3*sin(2*a)))*spill
    const ruck=sin(51*v+5.4*rad+sin(a*2-.5)+3.4*lat)+.376*cos(86*v-3*lat)
    const shadow=bell((v-.732-.034*lat-.014*cos(3*a))*64)
    // Two creases branch from the crook of the elbow and broaden
    // towards the outside seam, with one last pinch at the wrist.
    const bend=v-.562-.062*lat+.047*rad+.01*sin(3*a)
    const fold=bell((bend+.061)*22)-.86*bell((bend+.014)*31)
      +.71*bell((bend-.058-.026*rad)*29)-.69*bell((bend-.09-.028*rad)*37)
    const pinch=v-.724+.047*lat-.022*rad
    const compressed=g2*.34+.174*ruck*spill-.31*shadow+.864*fold+.641*bell(pinch*34)-.481*bell((pinch-.037)*44)
    const cuff=range(v,.685,.785)*range(v,.963,.869)
    const welt=bell((v-.78-.021*lat)*42)
    const radius=1+.093*f+.114*compressed+.052*welt
    // Follow the outside of the elbow from front to top. The inside
    // of the bend needs a shorter arc where the forearm meets the ribs.
    const elbow=bell((g-.874)*1.681)
    const width=rx*lat*radius, depth=rz*rad*radius*(1-.339*elbow*range(rad,-.11,.811))
    const slack=pow(.5-.5*rad,1.41)
    const back=range(v,.184,.513)*range(v,.804,.694)*range(rad,.279,-.514)
    const tuck=bell((v-.601-.037*lat+.044*rad)*27)
    const bias=v-.667+.038*lat-.052*rad
    const roll=(bell(bias*33)-.941*bell((bias-.037)*39))*range(lat,.079,.611)
    return [s*(xx+width-.012*cuff-.007*tuck+.022*roll),yy+depth*sin(g)-drape*slack+.004*f+.006*compressed+.013*roll,
      zz-depth*cos(g)+.005*f-.006*compressed*rad-(s>0?.021:.011)*cuff-.008*roll,
      (Math.max(.074,.713+.298*f+.361*compressed+.183*cuff+.128*welt))*(.736+.27*rad*sin(g))*(.25+.75*range(v,.959,.827))
        *(1-.46*back-.261*tuck+.316*roll)
        *(1-.51*bell((v-.188+.054*lat)*9)*range(s*lat,.08,.76))]
  },true,false,s<0))
  compress(b,first,'sleeve')
  pressPanel(b,first,52,n,4)
}

function fingers(b,s) {
  const palm=new Etch()
  // A hand laid flat on the knee. Cross sections follow the knuckles
  // instead of turning around the Y axis at the base of the fingers.
  const hand=[
    [.042,.036,.021,.002],[.009,.042,.026,.003],[-.018,.047,.027,.006],
    [-.044,.051,.026,.011],[-.067,.054,.023,.014],[-.081,.052,.019,.015],
    [-.092,.042,.012,.013],[-.095,.028,.003,.012]]
  const sections=Array.from({length:17},(_,i)=>spline(hand,i/16))
  grain(palm,8,()=>{
    // The tendons fan from the wrist and draw the skin down into
    // three little hollows. Leave the bearing side against the cloth.
    palm.surface(skin,32,16,(u,v,i,j)=>{
      const [z,w,h,y]=sections[j],a=u*TAU
      const x=w*sin(a),back=range(cos(a),-.04,.79)
      const taper=.53+.47*range(v,.134,.747)
      const cord=-cos(x*TAU/(.024*taper)+.26*sin(8.2*v)+.083*sin(3*a))
      const bone=bell((z+.072-.173*x)*56)
      const ridges=back*cord*range(v,.079,.481)*range(v,.98,.702)
      const hollow=bell((x+.031)*73)*bell((z+.022)*44)
      const arch=back*range(v,.139,.577)*range(v,.943,.71)
      const crease=bell((z+.009-.26*x-.004*sin(x*91))*153)
      return [x+.003*arch*sin(a),y+h*cos(a)+.004*ridges+.005*back*bone-.003*hollow+.006*arch,
        z+.009*(x/w)**2*range(v,.311,.93),.409+.31*back+.26*ridges-.18*hollow+.171*bone-.16*crease]
    })
    // Sweep the engraved strokes across the back of the hand. Break
    // the circular bands as the web of the thumb turns into the palm.
    for(let i=0;i<palm.uv.length;i+=2){
      const a=TAU*palm.uv[i],v=palm.uv[i+1]
      palm.uv[i+1]=.521*v+.135*sin(a+.86*v)+.031*sin(4*a+4.81*v)
    }
    for(let i=0;i<4;i++) {
      const q=(i-1.5)*.024,flex=[.002,0,.005,.011][i]
      const ext=[.082,.094,.088,.074][i]
      const k=-.076+.005*(i-1.16)**2
      const path=[
        [q*.83,.014,-.044,.77],[q,.022-flex*.48,k+.007,1.211],[q*1.032,.024-flex*.57,k-.003,1.128],
        [q*1.101,.022-flex*.78,k-.264*ext,.899],[q*1.142,.017-flex,k-.427*ext,1.097],
        [q*1.211,.007-flex,k-.559*ext,.916],[q*1.246,-.006-flex,k-.666*ext,.829],
        [q*1.262,-.013-flex,k-.718*ext,.929],[q*1.28,-.027-flex,k-.806*ext,.758],
        [q*1.27,-.035-flex,k-.824*ext,.534],[q*1.241,-.038-flex,k-.821*ext,.038]
      ]
      const wide=[.0127,.0131,.0121,.0113][i]
      const rows=Array.from({length:21},(_,j)=>{
        const p=spline(path,j/20)
        if(s<0&&i<2)p[1]-=(i===0?.034:.029)*range(j,4,20)
        if(s>0&&i>0)p[1]-=(i===1?.006:i===2?.0015:.004)*range(j,6,20)
        p[1]+=(.0117-.0024*i)*bell((j-5.8)*.22)+(.004-.0005*i)*bell((j-10.1)*.47)
        p[0]+=(i-1.5)*.0026*bell((j-9)*.293)
        return p
      })
      // Bend the nail bed and joint wrinkles in the same normal plane
      // as the finger. The little finger curls a little further down.
      const at=(angle,j,h=0)=>{
        const [x,y,z,r]=rows[j],p=rows[Math.max(0,j-1)],n=rows[Math.min(20,j+1)]
        const dy=n[1]-p[1],dz=n[2]-p[2],len=Math.hypot(dy,dz)
        const d=cos(angle)*(wide*r+h)
        return [x+sin(angle)*wide*r*.922,y-d*dz/len,z+d*dy/len]
      }
      const start=palm.uv.length
      palm.surface(i===1?blush:skin,10,20,(u,v,k,j)=>{
        const a=TAU*u,top=cos(a)
        const weather=bell((j-8)*.76)+.66*bell((j-14)*.79)
        const upper=range(top,.03,.841)
        return [...at(a,j,upper*(.0023*weather+.0011*bell((j-4)*.61))),
          .563+.258*top+.219*weather-.251*abs(sin(a))+.047*sin(4*a+13*v)]
      })
      for(let k=start;k<palm.uv.length;k+=2){
        const a=TAU*palm.uv[k],v=palm.uv[k+1]
        palm.uv[k+1]=.65*v+.106*sin(a+v+.67*i)+.028*sin(2*a-5*v)
      }
      for(const j of [8,14]){
        const wrinkle=[-.98,-.47,0,.47,.98].map(a=>{
          const p=at(a,j,.0004+(j===8?.0022:.0014)*range(cos(a),.03,.841))
          p[2]+=.0017*a*a
          return [...p,1-.89*a*a]
        })
        palm.line(line,wrinkle,.00137,4,5)
      }
      const [x,y,z]=at(0,16,-.0016)
      palm.oval(linen,x,y,z,wide*.558,.0097,.0026,8,5,-.394)
    }
    palm.line(skin,[[-.022,.008,-.001,.7],[-.039,.001,-.034,1.19],[-.058,-.006,-.059,.89],
      [-.069,-.01,-.075,.86],[-.065,-.019,-.095,.65],[-.061,-.021,-.101,.15]],.019,8,12)
  })
  if(s<0) {
    palm.loop(ochre,circle(14,a=>[.013+.014*sin(a),.017+.014*cos(a),-.096]),.0031)
    palm.oval(0xc3873a,.013,.033,-.096,.009,.004,.008,8,4)
    // Reflection through X also reverses the winding of each triangle.
    for(let j=0;j<palm.i.length;j+=3){
      const v=palm.i[j+1]
      palm.i[j+1]=palm.i[j+2]
      palm.i[j+2]=v
    }
  }
  const [x,y,z]=rest(s)
  const yaw=s===1?.625:-.043
  b.add(palm,(ax,ay,az)=>[x+s*ax*cos(yaw)+az*sin(yaw),
    y+ay-ax*(s===1?.238:.357)+.012*range(az,.008,-.126),
    z-s*ax*sin(yaw)+az*cos(yaw)-.016])
}

// The slit sleeve is caught against the outside of the knee. Below the
// elbow its two edges hang in scalloped returns, climbing steeply to the
// hand. A second, smaller pair of returns falls into the gap in the lap.
function returns(b) {
  const sleeve=[
    [[.451,.751,.021],[.491,.667,-.033],[.472,.595,-.019],[.414,.569,-.051]],
    [[.474,.738,-.039],[.528,.606,-.078],[.513,.498,-.046],[.454,.481,-.097]],
    [[.485,.708,-.102],[.549,.568,-.128],[.575,.473,-.143],[.483,.421,-.148]],
    [[.477,.712,-.189],[.521,.576,-.246],[.587,.473,-.263],[.489,.394,-.254]],
    [[.444,.708,-.237],[.503,.626,-.342],[.542,.512,-.363],[.454,.437,-.361]],
    [[.418,.701,-.301],[.469,.658,-.387],[.489,.594,-.411],[.396,.543,-.423]],
    [[.376,.691,-.352],[.427,.667,-.414],[.424,.643,-.448],[.359,.609,-.471]],
    [[.35,.691,-.397],[.373,.687,-.463],[.373,.676,-.482],[.338,.648,-.492]]
  ]
  const plunge=[
    [[.198,.688,-.461],[.16,.657,-.48],[.113,.604,-.494],[.069,.559,-.479]],
    [[.183,.688,-.513],[.144,.622,-.531],[.094,.588,-.522],[.054,.543,-.503]],
    [[.16,.654,-.534],[.117,.589,-.551],[.077,.538,-.541],[.047,.495,-.537]],
    [[.143,.605,-.551],[.094,.542,-.55],[.048,.486,-.541],[.024,.443,-.524]],
    [[.137,.563,-.559],[.081,.493,-.548],[.028,.452,-.536],[.01,.41,-.507]],
    [[.127,.53,-.554],[.067,.472,-.53],[.013,.429,-.51],[-.02,.403,-.494]]
  ]
  // The wool sags between the two knees. Each flared fold starts
  // beneath one hand, hangs toward the lap and climbs to the other hand.
  const lap=[
    [.248,.688,-.518,.079],[.198,.671,-.569,.136],[.151,.607,-.584,.218],
    [.097,.559,-.577,.275],[.046,.511,-.559,.307],[-.01,.469,-.541,.296],
    [-.052,.495,-.503,.261],[-.1,.552,-.486,.192],[-.149,.612,-.494,.151],
    [-.19,.645,-.503,.105],[-.268,.65,-.481,.048]]
  const line=Array.from({length:37},(_,i)=>spline(lap,i/36))
  grain(b,4,()=>b.surface(wool,32,36,(u,v,i,j)=>{
    const [x,y,z,span]=line[j],hang=sin(PI*v)**.587
    const sag=range(u,.072,.918)
    const f=5.1*PI*u+.693*cos(5.25*v-.371)+.214*sin(11.5*v)+.357*cos(8.5*v+u*3.53)
    const lip=gather(f,.739)
    const edge=.036*lip*hang+.047*range(v,.065,.536)*range(v,.721,.534)
    const taper=.69+.31*hang
    const crease=range(u,.069,.31)*range(u,.96,.818)
    return [x-.024*sag+.009*lip,y+.035*hang-span*sag-.01*lip,
      z-edge*crease-.032*hang*sag+.046*(1-crease),
      Math.max(.063,(.727+.454*lip)*taper*(.47+.51*crease))]
  },false,false,true))
  for(const cuts of [sleeve,plunge]){
    const hanging=cuts===sleeve
    const first=b.uv.length
    const spans=Array.from({length:26},(_,i)=>cuts.map(row=>spline(row,i/25)))
    grain(b,4,()=>b.surface(hanging?pine:wool,25,26,(u,v,i)=>{
      const [x,y,z]=spline(spans[i],v)
      const ripple=gather((hanging?3.31:4.81)*PI*u+1.19*sin(v*4.67+.31),.5)
      const amount=sin(PI*v)**.623
      const edge=range(u,.821,.977)
      const arc=v-.589+.192*u+.038*cos(3.74*u)
      const fold=bell(arc*6.471)-.896*bell((arc-.142)*11.13)
      const slit=hanging?range(u,.023,.341)*range(u,.987,.736)*fold:0
      const lift=.024*ripple*amount+.039*slit
      const cut=hanging?range(u,.29,.678)*range(v,.968,.526):.481
      return [x+(hanging?lift:-.163*lift),y+.014*edge*sin(12.7*v)-.005*ripple-.047*slit,
        z-lift*(hanging?.39:.654),(.624+.176*ripple+.151*slit)*(.81-.14*edge)*(.56+.44*amount)*(1-.674*cut)]
    },false))
    if(hanging)for(let i=first;i<b.uv.length;i+=2){
      const u=b.uv[i]-4,v=b.uv[i+1]
      b.uv[i]=4.028+.843*v+.083*u-.092*u*sin(v*PI)
      b.uv[i+1]=1-u
    }
  }
}

// Compress the wool where the hand touches it. Apply the same change
// to the folded returns as to the underlying skirt to keep them together.
function handprints(b,first){
  for(let i=first;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2]
    if(y<.53||z>-.314||b.uv[i/3*2]<4)continue
    const near=x>0
    const wrist=bell((abs(x)-(near?.35:.336))*38)*bell((z+.402)*29)
    const tip=bell((abs(x)-(near?.277:.336))*41)*bell((z+(near?.536:.553))*33)
    const outer=near?bell((x-.31)*44)*bell((z+.531)*41):0
    const hold=range(y,near?.561:.531,near?.657:.606)
    const dent=near?.028*tip+.013*outer+.0102*wrist:.007*tip+.0024*wrist
    b.p[i+1]-=dent*hold
    const tone=1-hold*(near?.31*tip+.29*outer+.37*wrist:.084*tip+.16*wrist)
    for(let k=0;k<3;k++)b.c[i+k]*=tone
  }
}

// Dress the finished head before recording the speaking and wind poses.
// A pressed crown, a low brim and a break at the cheek all share the
// underlying motion of the face. Chart numbers match portrait.js.
function age(b){
  visage(b)
  // The side locks curl from under the cheek into the long beard.
  // Give each pair a common root but a separate break at the tips.
  const random=dice(4769)
  grain(b,6,()=>{
    for(const s of [-1,1])for(let j=0;j<11;j++){
      const t=j/10,phase=TAU*random(),length=.294+.083*random()+.046*t
      const curl=13+5*random(),r=.011+.005*random()
      const locks=Array.from({length:21},(_,k)=>{
        const v=k/20,flow=sin(PI*v),drop=range(v,.287,.931)
        const a=sin(curl*v+phase)+.31*cos(29*v+phase)
        const x=.098+.028*flow+.019*t+.006*a-.062*drop*(.64+.36*t)
        const z=-.043-.091*t-.123*range(v,.054,.68)-.043*drop+.006*cos(17*v+phase)
        const thrust=.03+.946*sqrt(flow)+.107*sin(v*22+phase)*flow
        return [s*x,-.019-length*v,z,thrust]
      })
      b.line([0x88734b,0x6c573a,0xa18c62,0x89764e][j%4],locks,r,5,20)
      // Fine light and dark filaments remain attached to the same
      // tapering lock when the jaw opens and the ends lift in the wind.
      for(const side of [-1,1]){
        const wisp=locks.map(([x,y,z,w],k)=>{
          const v=k/20,wind=sin(v*24+phase+side*.49)
          return [x+s*(.87*r*w+.0026*wind),y-.017*v*v,
            z+side*r*.57*w+.0031*wind,w*(1-.784*v)]
        })
        b.line(side<0?0xb69f67:0x55432d,wisp,.0029,3,20)
      }
    }
  })
  for(let i=0;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2],chart=b.uv[i/3*2]
    let tone=1
    if(chart<4){
      const top=range(y,.144,.737),edge=range(x*x+z*z,.022,.061)
      const belly=bell((y-.28)*5)
      const dent=bell((y-.147-.013*sin(x*23))*52)*range(-z,.052,.148)
      // A brim pressed up at the near temple opens a narrow gap above
      // the hood. Its other end droops under the weight of the binding.
      const near=range(x,.051,.189)*range(z,-.228,.038)
      const far=range(-x,.086,.242)*range(-z,.009,.157)
      const front=range(-z,.128,.222)
      const pinch=y-.217+.041*x+.009*cos(19*z+2.74*x)
      const fold=bell((pinch+.026)*49)-.781*bell((pinch+.003)*77)
      const binding=range(x*x+z*z,.056,.081)
      const roll=.013*sin(17*x+4*z+.3)-.009*cos(22*z-3*x)
      const width=1-.044*belly-.041*edge-.036*dent+.027*fold+.027*binding
      b.p[i]=x*width+.029*top-.019*edge-.014*edge*far+.006*bell((y-.49)*7.651)
      b.p[i+1]=y*(1+.045*top-.26*edge)+edge*(.006-.047*x-.049*z+.029*near-.033*far+.034*front)
        +binding*(.003+.81*roll-.024*far-.009*near)
      b.p[i+2]=z*width+.02*top-.03*edge-.009*edge*near
      const seam=b.c[i]>b.c[i+1]
      const coral=range(x+.843*z,.052,.179)*(.74+.26*binding)
      tone=seam?1.57:1-.246*dent-.12*bell((y-.226+.009*cos(27*x))*98)+.058*edge+.095*fold
      if(!seam){
        b.c[i]*=.856+coral*.842
        b.c[i+1]*=.956-.163*coral
        b.c[i+2]*=1.074-.124*coral
      }
    }else if(chart<8){
      // Broad locks curl together, with a differently coloured glint
      // on the outer hairs. Reduce the gold beneath the overhanging lip.
      const side=range(abs(x),.052,.124),tip=range(-y,.091,.448)
      const lock=sin(86*x-11*y+.91*cos(36*y))+.36*sin(143*x+16*y)
      const cheek=bell((y+.141)*10)*side
      const lip=bell((y+.092)*67)*bell(x*14)*range(-z,.13,.191)
      const wave=sin(48*x-21*y+.8*cos(33*y))
      b.p[i]+=.0034*lock*(tip+cheek)+.0036*Math.sign(x)*cheek+.117*tip*x+.009*tip+.003*tip*wave
      b.p[i+1]+=tip*(.014+.003*lock)
      b.p[i+2]+=.022*range(-z,.17,.293)-.006*cheek*lock+.003*tip+.004*wave*tip
      const chin=bell((y+.243)*6.831)*range(-z,.099,.221)
      tone=(1.294+.169*lock+.096*wave+.213*chin)*(1-.53*lip)*(.529+.471*range(-y,.017,.095))*(1-.204*range(z,-.139,-.054))
      b.c[i+1]*=1.038
      b.c[i+2]*=1.286
    }else{
      const nose=range(-z,.107,.17)*range(-y,.006,.034)
      tone=.576+.43*range(-y,.019,.059)+.27*nose
    }
    for(let k=0;k<3;k++)b.c[i+k]*=tone
  }
}

function bless(wool) {
  const [x,y,z]=rest(-1)
  // The invitation rotates the hand about its own long axis. A weaker twist
  // turns through the hanging cuff while the elbow stays against the ribs.
  const twist=(x,z)=>range(-z,.26,.391)*range(-x,.095,.24)
  const a=vec(.18,0,-.98367).normalize(),r=vec(),l=vec()
  return shapes(wool,
    (x,y,z)=>{
      const f=range(z,-.112,-.371)*range(-x,.115,.237)
      return [.054*f,(.193-.56*Math.min(z+.392,0))*f,-.104*f]
    },
    (px,py,pz)=>{
      r.set(px-x,py-y,pz-z)
      return l.crossVectors(a,r).multiplyScalar(twist(px,pz)).toArray()
    },
    (px,py,pz)=>{
      r.set(px-x,py-y,pz-z)
      return l.copy(a).multiplyScalar(a.dot(r)).sub(r).multiplyScalar(twist(px,pz)).toArray()
    })
}

function shelf(b) {
  const rnd=dice(303)
  // Ragged, projecting lip and receding plinth. Low points collect moss.
  for(let j=0;j<4;j++) {
    const x=-.456+.454*j
    const height=.426-.003*j
    b.loft([0x704f3b,0x78573e,0x8a6747,0x80604a][j],[
      [-.139,.258,.394],[.061,.227,.379],[.203,.215,.369],[.276,.224,.361],
      [.316,.237,.448],[.398,.242,.464],[height,.214,.429],[height,.005,.005]
    ],24,11,(p,a,v)=>{
      const r=1.02+.082*sin(a*3+4.21*v)+.028*rnd()
      p[0]=x+p[0]*r*pow(abs(sin(a))+.0005,-.609)
      p[1]+=(rnd()-.5)*(v>.825?.008:.027)
      p[2]=.088+p[2]*r*pow(abs(cos(a))+.0005,-.58)+.204*range(cos(a),-.12,-1)*range(p[0],.663,.369)
      p[3]=(.667+.263*rnd())*(v>.62?.99:.55)
      return p
    })
    for(let i=0;i<18;i++) {
      const len=.036+.114*rnd()
      const a=rnd()*.36-.18
      const s=.006+.017*rnd()
      b.line(i%2?0x5d6230:0x423e28,[[x+a,.348,-.373,.21],[x+a+.006,.3,-.368,1],
        [x+a+.013,.293-len,-.361,.047]],s,4,4)
    }
  }
  // Bottle and stopper, little brass label and a short tumbler on the edge.
  const bottle=new Etch()
  const dark=0x302828
  bottle.loft(dark,[[0,.05,.05],[.023,.057,.057],[.18,.053,.053],[.215,.041,.041],[.23,.023,.023],
    [.309,.017,.017],[.328,.022,.022],[.334,.021,.021],[.34,.009,.009]],16,16)
  for(const j of [.014,.206,.321])bottle.loop(bronze,circle(18,a=>{
    const r=j>.28?.021:j>.2?.044:.053
    return [r*sin(a),j,r*cos(a)]
  }),.0032,4,20)
  bottle.oval(0x613826,0,.343,0,.016,.016,.017,8,5)
  bottle.loop(ochre,[[.019,.046,-.056],[.039,.044,-.041],[.043,.141,-.042],
    [.02,.152,-.054],[-.002,.14,-.056],[.001,.045,-.056]],.0031,4,16)
  bottle.oval(ochre,.019,.124,-.055,.016,.017,.007,8,5)
  bottle.line(ochre,[[.016,.065,-.055],[.019,.096,-.054],[.021,.108,-.055]],.004)
  for(let j=0;j<4;j++){
    const x=.011*j
    bottle.line(0xf4b85d,[[x,.054,-.053],[x,.075,-.057],[x+.004,.108,-.051]],.0024,3,5)
  }
  for(const k of [0,.26])bottle.line(k?0xde9a59:0x8c5c3b,[[.055,.03,-.004,.27],[.054,.176,-.004,.93],[.021,.226,.002,.36],[.019,.306,.001,.07]].map(([x,y,z,w])=>[x*(1-k),y,z-k*.116,w]),.005,3,10)
  // Dripped wax still seals the mouth and picks up the sky through
  // the stone opening. A worn string ties a single brass leaf to it.
  bottle.loft(0x993629,[[.304,.018,.018],[.313,.024,.024],[.328,.022,.022],
    [.34,.019,.019],[.35,.018,.018],[.355,.002,.002]],19,9,(p,a,v)=>{
    p[1]-=.029*bell(3.56*(a-2.335))*range(v,.31,0)
    p[3]=.836+.32*cos(4*a+v)
    return p
  })
  bottle.line(0x93613d,[[.017,.297,-.009],[.022,.287,-.014],[.022,.268,-.018],[.019,.24,-.015]],.0023,4,6)
  bottle.oval(0xcc873e,.02,.247,-.017,.007,.015,.0048,7,5,-.38,.21)
  b.add(bottle,(x,y,z)=>[x*.89-z*.463+.887,y*1.087+.414,z*.89+x*.463-.253],1.42)
  b.loft(0x715539,[[.423,.024,.024,-.309,1.024],[.499,.027,.027,-.309,1.024],[.524,.029,.029,-.309,1.024],
      [.524,.021,.021,-.309,1.024],[.456,.02,.02,-.309,1.024]],12,7)
  // A tapered rim and a last thumb of wine, catching the warm light.
  b.loop(bronze,circle(18,a=>[1.024+.026*sin(a),.524,-.309+.026*cos(a)]),.0035,4,20)
  b.oval(0x692422,1.024,.49,-.309,.023,.003,.023,12,3)
  const barrel=new Etch()
  const radius=v=>.219+.038*sin(v*PI)
  barrel.surface(0x754532,51,15,(u,v)=>{
    const a=TAU*u, r=radius(v)+.004*sin(a*17)
    return [r*sin(a),.789*v,r*cos(a),.611+.14*cos(a*17)+.133*sin(a*7)]
  })
  for(let j=0;j<17;j++){
    const a=TAU*j/17
    barrel.line(walnut,Array.from({length:9},(_,i)=>{
      const r=radius(i/8)+.001
      return [r*sin(a),.789*i/8,r*cos(a)]
    }),.005,3,9)
  }
  for(const y of [.012,.209,.532,.699,.783]) {
    const band=y===.783?.012:.027,r=radius(y/.789)
    barrel.loft(0x3b3130,[[y-band,r,r],[y-band*.91,r+.009,r+.009],[y+band*.91,r+.009,r+.009],[y+band,r,r]],34,4)
    const rim=circle(41,a=>[(r+.0092)*sin(a),y+band*.81+.002*sin(a*3.17),(r+.0092)*cos(a)])
    barrel.loop(y===.012?walnut:0x90603f,rim,.0029,4,45)
    for(let j=0;j<9;j++){
      const a=TAU*(j+.5+(y*13)%1)/9
      barrel.oval(j%2?0x835337:0x865437,(r+.0086)*sin(a),y+.0017*cos(j*8),(r+.0086)*cos(a),.008,.008,.008,6,4)
    }
  }
  // Thin splits in the oak staves alternate between open cracks and
  // burnished ridges where the iron bands have rubbed against the wood.
  for(let j=0;j<49;j++){
    const theta=(j+.5)*TAU/49
    const lo=.054+.34*rnd(),hi=.427+.324*rnd()
    const edge=Array.from({length:12},(_,i)=>{
      const v=mix(lo,hi,i/11)
      const a=theta+.011*sin(6*v+theta)+.005*cos(v*17+theta)
      const r=radius(v)+.004*sin(a*17)+.0003
      return [r*sin(a),.789*v,r*cos(a),.035+.965*sin(i/11*PI)]
    })
    barrel.line(j%3?0x362621:0x986649,edge,.0029,3,12)
  }
  barrel.oval(0x593427,0,.769,0,.217,.016,.217,17,5)
  b.add(barrel,(x,y,z)=>[.469+x,y+.423,.418+z])
}

export function elder(parent,mat,site) {
  const root=joint(parent,'The old magus',site.x,site.y,site.z)
  root.rotation.y=-2.255
  settleShade(root,[
    [.19,.019,-.742,.181,.302,1.167,.163],[-.405,.019,-.61,.167,.266,1.1,.3],
    [.089,.019,-.419,.682,.495,.976],[-.405,.019,-.291,.464,.457,.813],
    [.497,.019,-.167,.879,.418,.769],[.871,.426,-.278,.111,.121,.832],
    [.421,.43,.433,.429,.381,.944]
  ])
  const stones=new Etch(),body=new Etch(),hood=new Etch(),arms=new Etch()
  shelf(stones)
  const fabric=stones.p.length
  skirt(stones)
  const firstLink=shoulders(body)
  age(hood)
  for(const side of [1,-1]) {
    sleeve(arms,side)
    fingers(arms,side)
  }
  returns(stones)
  handprints(stones,fabric)
  stones.mount(root,mat,'Travertine and rain barrel')
  const robe=body.mount(root,mat,'Robes of the valley')
  const clasp=shapes(robe,(x,y,z,i)=>{
    const drop=i<firstLink?0:range(y,1.081,.687)**1.61
    return [.014*drop,.004*drop,-.009*drop]
  })
  const head=hood.mount(root,mat,'The old man')
  head.position.set(-.002,1.367,-.126)
  head.rotation.order='YXZ'
  const beard=shapes(head,
    (x,y,z)=>{
      const f=range(-y,.047,.146)*range(-z,.08,.176)
      return [.003*f*sin(31*x),-.011*f,.007*f]
    },
    (x,y,z)=>{
      const f=range(-y,.123,.399)*range(-z,.047,.116)
      return [.016*f,.004*f,-.012*f]
    },
    (x,y,z)=>{
      const f=range(-y,.123,.383)*range(-z,.077,.191)
      return [.009*f*sin(52*x-12*y),.006*f*cos(31*x),-.006*f*sin(67*x+24*y)]
    })
  const gesture=bless(arms.mount(root,mat,'Hands on knees'))
  let attention=0
  function update(t,dt,player,answer=0) {
    const dx=player.x-site.x,dz=player.z-site.z,d=Math.hypot(dx,dz)
    root.visible=d<55
    if(!root.visible)return
    attention=damp(attention,range(d,9,2),2.47,dt)
    const breath=sin(t*1.506)+.173*sin(2.74*t+.64)
    robe.scale.y=1+.004*breath
    clasp[0]=.214*sin(1.617*t)+.113*sin(3.21*t+.033)+.371*answer*sin(4.33*t+.698)
    head.position.y=1.367+.005*breath
    head.rotation.x=-.112+.012*breath+.023*attention+answer*(-.078+.031*sin(3.76*t))
    head.rotation.z=.016*cos(t*.914)+.041*answer
    head.rotation.y=.156*answer+.027*sin(t*.742)-.422*attention*sin(.874-Math.atan2(dx,dz))
    beard[0]=answer*(.477+.336*sin(17.297*t)+.181*sin(26.362*t))
    beard[1]=.516*sin(t*1.276)+.353*sin(t*2.347)+.129*sin(t*4.427)
    beard[2]=.61*sin(3.764*t)+.24*cos(6.3*t)+.31*sin(2.71*t)
    gesture[0]=answer
    gesture[1]=sin(2.875*answer)
    gesture[2]=1-cos(2.875*answer)
  }
  return {root,update}
}
