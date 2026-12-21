import { Etch, TAU, vec, mix, spline, range, dice, circle } from './etch.js'

const { sin, cos, exp, abs, max }=Math
const claret=0x7a3328, rust=0x9e4835, rose=0xc06347, scar=0xb6533b
const pit=0x3b201e, lip=0x602b24, amber=0x896042, hem=0x6d4832
const hide=0x422d22, horn=0x31221c
const knot=x=>exp(-x*x)
export const knee=vec(-.206,1.243,-.837),patella=.187

// A ridge or hollow in the flesh follows a path of [angle, length, weight]
// over the same section as the underlying muscle.
export function trace(b,at) {
  return (color,keys,r,n=5,m=keys.length*2,offset=0)=>{
    const line=Array.from({length:m+1},(_,i)=>{
      const [a,v,w]=spline(keys,i/m),[x,y,z]=at(a,v,offset)
      return [x,y,z,w]
    })
    b.line(color,line,r,n,m)
  }
}

// Each section specifies the centre, two independent radii and the amount
// of reflected light. Parallel transport keeps the fibres running lengthwise.
export function muscle(b,color,keys,axis,relief,n=19,m=23) {
  const t=vec(),e=vec(...axis),f=vec()
  const rows=Array.from({length:m+1},(_,i)=>{
    const v=i/m,a=spline(keys,v-.001),c=spline(keys,v+.001)
    t.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()
    e.addScaledVector(t,-t.dot(e)).normalize()
    f.crossVectors(t,e)
    return [...spline(keys,v),e.x,e.y,e.z,f.x,f.y,f.z]
  })
  const at=(a,v,h=0)=>{
    const [x,y,z,rx,ry,L,ex,ey,ez,fx,fy,fz]=spline(rows,v)
    const [d,shade]=relief(a,v)
    const p=(max(.001,rx)*(1+d)+h)*cos(a),q=(max(.001,ry)*(1+d)+h)*sin(a)
    return [x+p*ex+q*fx,y+p*ey+q*fy,z+p*ez+q*fz,L*shade]
  }
  b.surface(color,n,m,(u,v)=>at(u*TAU,v))
  return trace(b,at)
}

// The spine rises almost vertically from the hips before turning forwards.
// The section plane follows the resting inclination of each vertebra.
function back(b) {
  const vertebrae=[
    [.429,.307,.273,.174,-.034,.52,.012],
    [.678,.351,.314,.177,-.021,.62,.014],
    [.823,.345,.311,.181,-.006,.73,.019],
    [.991,.36,.325,.181,.001,.81,.066],
    [1.198,.401,.394,.161,.003,.91,.114],
    [1.419,.452,.436,.115,.006,.94,.183],
    [1.584,.463,.425,.075,.006,.98,.262],
    [1.732,.412,.367,.008,.001,1.01,.416],
    [1.853,.316,.313,-.087,-.011,1.052,.639],
    [1.947,.264,.277,-.219,-.016,1.061,.948],
    [2.023,.214,.253,-.362,-.013,.972,1.135],
    [2.091,.183,.214,-.511,-.008,.874,1.256],
    [2.135,.157,.182,-.629,-.002,.752,1.34],
    [2.152,.151,.164,-.764,0,.615,1.391]
  ]
  function at(a,v,h=0) {
    const [y,w,d,z,x,L,pitch]=spline(vertebrae,v)
    const s=sin(a),c=cos(a),side=abs(s)
    const spine=range(c,.667,1),front=range(c,-.387,-.978)
    const blade=knot((v-.439+.107*c)*8.61)
    const rear=knot((c-.532-.083*s)*4.61)*blade
    const centre=knot((side-.294)*6.49)-.67*knot(side*9.32)
    const waist=knot((v-.201)*11.66)
    const nape=knot((v-.79)*7.79)
    // Three broad slips under the shoulder blade. Their fans overlap
    // towards the spine and disappear into a single soft flank.
    const flank=side*side*range(c,-.49,.16)
    const sweep=v+.061*c-.011*s+.017*sin(2*a)
    const ribs=flank*(.91*knot((sweep-.371)*29)+.61*knot((sweep-.309-.011*c)*31)
      +.34*knot((sweep-.264-.014*c)*36)-.57*knot((sweep-.332)*34))
    const compress=waist*(.59*sin(78*v-1.7*s+.76*c)+.27*cos(95*v+3.1*s))
    const ridge=sin(6*a-5.2*v)+.527*cos(13*a+7.08*v)
    const taper=sin(8*a+8.21*v)+.442*cos(17*a-11.79*v)
    const chest=knot((v-.441-.037*c)*12.328)*front
    const pectoral=(1-1.71*knot(s*7.91))*chest
    const throat=front*nape
    const strain=sin(13.3*a+4.73*v)*nape
    const k=1+.131*rear+.071*spine*centre+.035*ribs+.019*ridge
      +.021*taper+.032*strain+.127*pectoral+.021*compress
    const lift=spine*blade*.069+rear*.033+.014*spine*sin(92.7*v)
    const r=c*(d*k+h+lift+.043*knot((v-.626)*13)*spine)
    const light=L*(.847+.114*ridge+.048*taper+.076*ribs+.097*centre*spine
      +.117*rear+.088*strain+.096*pectoral-.283*throat+.092*c)
    return [x+s*(w*k+h),y+sin(pitch)*r,z+cos(pitch)*r,max(.212,light)]
  }
  b.surface(rust,47,61,(u,v)=>at(u*TAU,v))
  const crest=trace(b,at)
  const rand=dice(90551)
  for(const s of [-1,1]) {
    b.line(claret,[[s*.138,1.551,-.141,.092],[s*.128,1.755,-.289,.918],
      [s*.118,1.881,-.481,1],[s*.105,1.972,-.651,.983],
      [s*.091,2.043,-.749,.813],[s*.079,2.091,-.805,.226]],.079,9,17,false,.848)
    b.line(rust,[[s*.164,1.616,-.203,.046],[s*.184,1.766,-.338,.591],
      [s*.16,1.868,-.502,.846],[s*.136,1.953,-.698,1],
      [s*.141,2.047,-.773,.031]],.018,6,14)
    // Shoulder blades narrow into a cord below the ear.
    crest(claret,[[s*.19,.187,.03],[s*.243,.311,.41],[s*.237,.514,1],[s*.367,.671,.77],[s*.28,.837,.04]],.024,7,28,-.007)
    crest(scar,[[s*.439,.352,.02],[s*.605,.477,.97],[s*.481,.601,.857],[s*.56,.772,.21],[s*.415,.88,.04]],.043,7,26,-.012)
    crest(claret,[[s*.823,.31,.027],[s*.928,.431,.891],[s*.961,.484,.774],[s*.863,.596,.02]],.028,6,16,-.006)
    crest(rust,[[s*1.033,.422,.033],[s*1.178,.517,.89],[s*1.313,.606,.92],[s*1.262,.751,.572],[s*1.114,.842,.021]],.067,8,23,-.034)
    crest(rose,[[s*1.972,.473,.077],[s*1.757,.551,.877],[s*1.735,.611,1],[s*1.883,.76,.539],[s*1.759,.907,.03]],.034,7,24,-.014)
    crest(lip,[[s*2.88,.459,.09],[s*2.628,.551,.813],[s*2.316,.699,.93],[s*2.168,.773,.668],[s*1.856,.908,.042]],.022,6,24,-.008)
    crest(scar,[[s*2.92,.415,.041],[s*2.574,.473,.652],[s*2.153,.504,.932],[s*1.97,.535,.284],[s*1.881,.591,.03]],.029,6,14,-.012)
    for(let j=0;j<4;j++) {
      const v=.149+.026*j+.007*sin(j*1.92)
      crest(j%2?claret:rust,[[s*(.311+.072*j),v+.031,.014],[s*.737,v+.009,.679],
        [s*1.138,v,.797],[s*1.386,v-.011-.003*j,.379],[s*(1.892-.086*j),v-.029,.02]],.013,5,13,-.006)
    }
    for(let j=0;j<9;j++){
      const v=.565+.029*j,w=.741+.217*rand()
      crest(j%3?claret:scar,[[s*w,v,.018],[s*(w+.276),v+.011,.906],
        [s*(w+.59),v-.027,.728],[s*(w+.841),v-.065,.026]],.008+rand()*.009,4,8,-.003)
    }
    // Fine broken tufts run down the nape, pointing back from the crown.
    for(let j=0;j<59;j++) {
      const a=s*(.087+.741*rand()),v=.548+rand()*.324
      const height=.013+.032*rand(),length=.008+.024*rand(),curve=(rand()-.5)*.182
      const w=.00174+.00372*rand()
      b.surface(j%5===0?scar:j%2?lip:claret,1,3,(u,t)=>{
        const dx=(2*u-1)*w*(1-t*t)*3.81
        const h=t===0?-.006:height*(1.5*t-.773*t*t)
        return at(a+dx+curve*t,v-length*t,h)
      },false)
    }
    for(let j=0;j<38;j++) {
      const v=.577+rand()*.265,a=s*(rand()*.74+.079)
      const [x,y,z]=at(a,v,-.003)
      const r=.018+.031*rand()
      b.oval(j%5===0?scar:j%3?claret:rust,x,y,z,r*.84,r*.683,r,6,4,-.42)
    }
  }
  for(let j=0;j<13;j++) {
    const t=j/12,v=mix(.354,.847,t)
    const [x,y,z]=at(.04*sin(j*1.49),v,-.009)
    const r=.065-.029*t
    b.oval(j%3===0?claret:rust,x,y,z,r*.791,r,r*.951,8,5,-.51)
    if(j>5) {
      const l=.061+rand()*.056
      b.line(j%3?lip:scar,[[x,y,z,1],[x+.007,y+.021,z+.042,.616],
        [x-.005,y+.034,z+l,.014]],.021,6,5)
    }
  }
}

function skirt(b) {
  const folds=[[.003,.493,.404,.219],[.087,.552,.461,.186],[.214,.515,.439,.166],
    [.428,.474,.379,.164],[.568,.452,.359,.169],[.636,.413,.341,.174],
    [.708,.388,.336,.179],[.781,.366,.317,.179]]
  function hemline(a,v,h=0) {
    const [y,w,d,z]=spline(folds,v)
    const rib=sin(19*a+1.197*sin(3*a)+3*v)+.614*cos(a*37+v*3.4)
    const gather=sin(39*v+3*sin(a)+sin(3*a))+.598*sin(62*v-4*a)
    const q=mix(rib,gather,range(v,.237,.739))
    const bulge=.036*q
    return [sin(a)*(w+bulge+h),y+v*(.042*cos(a-.14)+.011*sin(4*a)),z+cos(a)*(d+bulge+h),.91+.24*q]
  }
  b.surface(hide,61,27,(u,v)=>hemline(u*TAU,v))
  for(let j=0;j<4;j++) {
    b.loop(j===3?amber:hem,circle(65,a=>{
      const v=.652+.089*j+.025*sin(3.1*a+.714*j)
      return hemline(a,v,.004).slice(0,3)
    }),j===3?.012:.023,6,76)
  }
  const rand=dice(515)
  for(let j=0;j<18;j++) {
    const a=.034+rand()*TAU
    b.line(j%4?hem:amber,[[a,.869,.03],[a-.028,.836,.91],[a-.013,.789,.87],[a+.014,.764,.12]]
       .map(([u,v,w])=>[...hemline(u,v,.018).slice(0,3),w]),.005,4,6)
  }
}

function clovenHoof(b,side,x,z) {
  // The small split at the wall continues into the coronet. Keep the
  // two hoofs on the ground even on the tucked leg.
  for(const s of [-1,1]) {
    b.loft(horn,[[.007,.071,.185,.084],[.026,.081,.193,.084],[.096,.084,.176,.072],
      [.151,.073,.128,.039],[.176,.057,.106,.018],[.215,.043,.079,0]],15,9,(p,a,v)=>{
      const cut=.017*sin(9*a+.8*v)+.043*sin(a*3)
      p[0]=x+s*(.074-.033*v)+side*p[0]*(1+cut)
      p[2]=z+side*(p[2]+.012*sin(3*a))
      p[3]=.662+.47*v+.119*cos(6*a+v)
      return p
    })
    b.line(hem,[[x+s*.015,.127,z+side*.221,.053],[x+s*.058,.114,z+side*.238,.651],
      [x+s*.122,.111,z+side*.194,.832],[x+s*.137,.102,z+side*.08,.04]],.007,4,7)
  }
}

function seated(b) {
  const flank=(a,v)=>{
    const tendon=cos(3*a-2.24*v)+.571*sin(6*a-2.85*v)
    const fold=knot((v-.794)*17)
    return [.062*tendon-.043*fold,.84+.158*tendon-.2*fold]
  }
  const leg=muscle(b,rust,[
    [.266,.419,.223,.183,.158,.479],[.339,.391,.128,.229,.202,.694],
    [.416,.368,-.017,.228,.21,.754],[.466,.339,-.153,.214,.196,.718],
    [.522,.303,-.31,.194,.163,.803],[.549,.255,-.441,.158,.146,.767],
    [.563,.204,-.554,.159,.166,.769],[.581,.185,-.661,.132,.129,.708],
    [.577,.176,-.715,.076,.071,.536],[.577,.174,-.738,.001,.001,.293]
  ],[1,0,0],flank,23,27)
  leg(rust,[[-1.65,.104,.037],[-1.346,.212,.883],[-1.269,.321,.788],
    [-1.137,.447,.681],[-.974,.567,.12]],.037,7,16,-.022)
  leg(claret,[[-.498,.154,.021],[-.475,.254,.711],[-.367,.386,.855],
    [-.348,.451,.52],[-.264,.563,.035]],.018,5,17,-.012)
  leg(claret,[[.357,.116,.031],[.306,.282,.972],[.416,.442,.969],
    [.399,.544,.674],[.539,.737,.044]],.032,6,17,-.013)
  for(let j=0;j<3;j++) {
    const v=.596+.039*j
    leg(j===1?claret:rust,[[-1.957,v-.021,.041],[-1.427,v,.667],[-.969,v+.008,.913],
      [-.332,v+.004,.49],[.012,v-.014,.026]],.009,5,11,-.004)
  }
  muscle(b,lip,[
    [.562,.164,-.609,.132,.128,.523],[.549,.136,-.399,.129,.139,.692],
    [.488,.127,-.031,.149,.131,.767],[.472,.114,.189,.108,.105,.776],
    [.444,.123,.364,.086,.096,.758],[.436,.146,.513,.081,.093,.691]
  ],[1,0,0],flank)
  clovenHoof(b,1,.429,.512)
  muscle(b,claret,[
    [-.215,.397,.201,.159,.209,.47],[-.265,.512,-.029,.255,.218,.669],
    [-.292,.69,-.274,.237,.201,.613],[-.263,.913,-.521,.212,.186,.661],
    [-.224,1.117,-.698,.172,.168,.659],[knee.x,knee.y-.034,knee.z,.146,.148,.616],
    [knee.x,knee.y+.033,knee.z-.037,.087,.082,.67],[knee.x,knee.y+.076,knee.z-.061,.012,.014,.48]
  ],[-1,0,0],flank)
  const shin=muscle(b,lip,[
    [-.202,.165,-.994,.106,.124,.59],[-.202,.264,-.977,.089,.098,.632],
    [-.195,.464,-.958,.097,.095,.792],[-.218,.677,-.939,.133,.142,.741],
    [-.218,.854,-.908,.153,.159,.739],[-.213,1.004,-.883,.133,.141,.729],
    [-.215,1.118,-.861,.145,.141,.681],[knee.x,knee.y-.033,knee.z,.139,.123,.598]
  ],[1,0,0],flank,17,20)
  shin(claret,[[.99,.051,.052],[1.287,.293,.769],[1.537,.612,.82],[1.445,.904,.06]],.023,6,17,-.009)
  shin(pit,[[-.35,.117,.02],[-.47,.333,.724],[-.438,.521,.957],[-.653,.688,.563],[-.73,.842,.06]],.021,5,13,-.008)
  b.oval(lip,knee.x,knee.y,knee.z,patella,patella,patella,25,19)
  clovenHoof(b,-1,-.213,-1.007)
}

export function penitentBody(parent,mat) {
  const lower=new Etch(),torso=new Etch()
  seated(lower)
  skirt(lower)
  lower.mount(parent,mat,'Folded limbs')
  back(torso)
  return torso.mount(parent,mat,'The bent back')
}
