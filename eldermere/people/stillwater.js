import { Etch, TAU, joint, circle, range, damp } from './etch.js'
import { keeperGrip } from './keeper-grip.js'
import { keeperRunoff, keySplash } from './keeper-runoff.js'

const {sin,cos,abs,PI}=Math
const copper=0xb05146, rose=0xbf594d, knuckle=0xdb806b, nail=0xc17b69, red=0x713427
const brass=0xb98238, bright=0xf1c36f, shade=0x715028, jewel=0x327a5a

function nailPlate(b,x,y,z,w,h,tilt,turn) {
  // Run the grain from the cuticle to the free edge. A radial UV disc
  // used to concentrate every stroke at a single point in the centre.
  const start=b.uv.length
  function point(s,t,d=0) {
    const u=w*s*Math.sqrt(1-.768*t**4)*(1-.083*t)
    const v=h*(t*(1-.106*s**4)+.051*s*s-.031*s)
    const depth=.0058-.011*s*s-.007*t*t+d
    const dx=u*cos(tilt)-v*sin(tilt),dy=v*cos(tilt)+u*sin(tilt)
    return [x+dx*cos(turn)+depth*sin(turn),y+dy,z+depth*cos(turn)-dx*sin(turn)]
  }
  b.surface(nail,12,10,(u,v)=>{
    const s=2*u-1,t=2*v-1
    // A slight curl at the cuticle and a cloudy half moon beneath it.
    const bed=t-.33*s*s
    const moon=range(bed,.38,.78),lip=range(t,.72,.96)
    const shine=range(s,-.7,-.32)*range(s,.07,-.2)
    return [...point(s,t,.0013*lip-.0011*moon),.693+.278*moon+.403*shine-.24*lip]
  },false)
  for(let k=start;k<b.uv.length;k+=2)b.uv[k]+=8
  b.line(red,[-1,-.71,-.33,.07,.51,.81,1].map(s=>[...point(s,.926,.0002),1-.64*s*s]),.0021,4,11)
  b.line(0xedac80,[-.83,-.46,.03,.54,.91].map(s=>[...point(s,-.87,.0012),1-.79*s*s]),.0022,4,9)
}

// Compress the knuckle furrows in the same swept sections as the pads.
// The darker underside and small flush on either side of each crease
// turn with the knuckle when the fingers open.
function pads(b,first,sides,rows,folds) {
  for(let j=0;j<=rows;j++){
    const v=j/rows,k=first/2*3+3*j*sides
    let x=0,y=0,z=0
    for(let i=k;i<k+3*sides;i+=3){
      x+=b.p[i]/sides
      y+=b.p[i+1]/sides
      z+=b.p[i+2]/sides
    }
    for(let i=k;i<k+3*sides;i+=3){
      const u=(i-k)/(3*sides),dx=b.p[i]-x,dy=b.p[i+1]-y,dz=b.p[i+2]-z
      const under=range(dy,.009,-.048)
      let press=0,ridge=0
      for(const fold of folds){
        const trough=v-fold+.013*sin(TAU*u+.37)+.006*cos(2*TAU*u)
        press+=Math.exp(-1627*trough*trough)
        ridge+=Math.exp(-1574*(abs(trough)-.049)**2)
      }
      const relief=.026*ridge-(.057+.035*under)*press
      b.p[i]+=relief*dx
      b.p[i+1]+=relief*dy
      b.p[i+2]+=relief*dz
      const light=(1+.22*ridge-.392*press)*(1-.462*under)
      b.c[i]*=light
      b.c[i+1]*=light*(1-.17*press)
      b.c[i+2]*=light*(1+.12*ridge)
    }
  }
}

// Small pleats follow the skin over a bent joint. Sample the swept
// phalanx directly so the lipped edges and cuts follow the pads when
// the fingers open, including the shallow arcs back toward the nail.
function wrinkles(b,first,n,m,folds,seed) {
  const start=first/2*3
  const at=(u,v)=>{
    const fi=(u-Math.floor(u))*n,i=Math.floor(fi),fj=v*m,j=Math.floor(fj)
    const k=start+3*(i+j*n), l=start+3*((i+1)%n+j*n)
    return [0,1,2].map(c=>{
      const near=b.p[k+c]+(fi-i)*(b.p[l+c]-b.p[k+c])
      const far=b.p[k+c+n*3]+(fi-i)*(b.p[l+c+n*3]-b.p[k+c+n*3])
      return near+(fj-j)*(far-near)
    })
  }
  for(let j=0;j<folds.length;j++){
    const v=folds[j]
    let axis=0,max=-Infinity
    for(let i=0;i<n;i++){
      const [x,y,z]=at(i/n,v),score=.105*x+.241*y+z
      if(score>max){max=score;axis=i/n}
    }
    const phase=seed*.617+.375*j
    for(let k=-2;k<=2;k++) {
      const spread=.147+.027*sin(k*2.77+phase)-.028*abs(k)
      const path=[]
      for(let i=0;i<=9;i++){
        const s=i/9*2-1,u=axis+spread*s+.016*sin(phase-k)
        const line=v+.0093*k+.018*s*s+.005*sin(4.13*s+phase+k*.367)+.003*sin(8.4*s+k)
        const [x,y,z]=at(u,line)
        path.push([x,y,z+.00049,Math.max(.019,cos(s*PI*.5)**.67)])
      }
      b.line(k===0?0x602522:k%2?0xea8c5e:0x833229,path,
        k===0?.00263:k%2?.0022:.00163,4,10)
    }
  }
}

function palm(b) {
  // Wrist, thenar and the fleshy heel of the hand. The thumb crosses
  // the top of the bent first finger.
  const arm=b.uv.length
  b.line(copper,[[.62,-.462,-.126,1.32],[.507,-.086,-.078,1.19],[.349,.194,-.044,1.09],
    [.263,.349,-.042,.976],[.212,.46,-.044,.911],[.144,.563,-.051,.958],
    [.121,.674,-.093,.846],[.077,.793,-.123,.167]],.167,38,46,false,.936)
  // Tendons rise from the forearm itself. Widen one into the fleshy
  // root of the thumb, letting the other die away at the wrist creases.
  for(let i=arm;i<b.uv.length;i+=2){
    const j=i/2*3, x=b.p[j], y=b.p[j+1], z=b.p[j+2]
    const m=range(y,.13,.257)*range(y,.679,.473)*range(z,-.034,.069)
    const t=x+.56*y-.481
    const radial=Math.exp(-1071*(t-.026)**2)
    const ulnar=Math.exp(-1917*(t+.052-.014*sin(12*y))**2)
    b.p[j+2]+=m*(.0117*radial+.0066*ulnar)
    const crease=range(y,.292,.366)*range(y,.58,.498)
    b.uv[i+1]+=m*(.012*radial+.005*ulnar)+crease*.008*sin(23*t+2.3)
    const light=1+m*(.29*radial+.219*ulnar+.102*cos(36*t)-.014)
    for(let c=0;c<3;c++)b.c[j+c]*=light
  }
  wrinkles(b,arm,38,46,[.509,.571],16)
  b.loft(copper,[[.445,.042,.052,-.079,.064,.71],[.518,.133,.096,-.103,.036,.76],
    [.593,.216,.106,-.131,.018,.86],[.769,.212,.107,-.134,.018,1],[.941,.196,.104,-.127,.018,1],
    [1.031,.131,.071,-.122,-.033,1],[1.067,.003,.004,-.116,-.076,.86]
  ],38,41,(p,a,v,row)=>{
    // Set the wrapped texture seam on the back of the hand and hollow
    // the palm around the shaft. A gap remains when the key comes free.
    p[0]=2*row[4]-p[0]
    p[2]=2*row[3]-p[2]
    a+=PI
    const inside=range(cos(a),.31,.964)
    const head=.922+.181*p[0]-.361*p[0]**2
    const heart=.766-.314*p[0]+.418*p[0]**2
    const life=.069+.544*(p[1]-.809)**2
    const fold=Math.exp(-6654*(p[1]-head)**2)+Math.exp(-7091*(p[1]-heart)**2)
      +Math.exp(-6555*(p[0]-life)**2)
    const mound=range(p[0],.042,.146)*range(p[1],.478,.658)*range(p[1],1.051,.746)
    p[2]+=.149*mound*range(cos(a),-.41,.628)-inside*(.049+.008*fold)
    p[0]+=.061*mound
    p[3]*=1-.37*inside*fold
    // Fan the metacarpals out from the wrist. Scoop the web between
    // thumb and forefinger so the silhouette also reads in an open pose.
    const across=range(p[0],.229,-.166)
    const fan=(p[1]-.566-.073*across)/(.126*(.37+.63*across))
    const tendon=(.5+.5*cos(TAU*fan))**2
    const heel=range(p[1],.514,.639)*range(p[1],1.068,.962)
    const ridge=heel*range(cos(a),-.34,-.889)*range(across,.047,.483)
    p[2]-=ridge*((.008+.017*across)*tendon+.0047*sin(p[0]*14.6))
    p[0]-=.013*ridge*tendon*across
    p[3]*=1.+ridge*(.381*tendon-.128)
    p[1]-=range(p[1],.739,1.069)*(.028+.172*range(p[0],-.124,.176))
    return p
  })
  // The thumb rolls over the index, flattening slightly at the pad.
  const thumb=b.uv.length
  b.line((u,v)=>v<.48?copper:rose,[
    [.151,.661,-.021,.761],[.192,.804,.041,1.31],[.192,.901,.105,1.144],
    [.165,.989,.169,.954],[.125,1.035,.205,1.048],[.081,1.054,.224,.928],
    [.035,1.051,.239,.887],[.003,1.047,.246,.954],[-.038,1.038,.248,.811],
    [-.065,1.026,.234,.514],[-.071,1.021,.225,.173]
  ],.076,20,47,false,.863,[0,1,0])
  const thumbFolds=[.296,.545]
  pads(b,thumb,20,47,thumbFolds)
  for(let j=thumb;j<b.uv.length;j+=2)b.uv[j]+=6
  wrinkles(b,thumb,20,47,thumbFolds,9)
  nailPlate(b,-.012,1.045,.314,.032,.035,-1.409,-.185)
  for(let k=0;k<3;k++){
    const x=.061+.009*k
    b.line(k===2?knuckle:copper,[[x+.016,1.002,.252,.04],[x,1.027,.292,.69],
      [x-.002,1.057,.301,.921],[x+.009,1.083,.263,.016]],k===2?.0039:.0032,4,7)
  }
  const digits=b.uv.length
  const rig=[{finger:-1,first:thumb/2,end:digits/2,sides:20,rows:47}]
  // The fingers curl around the shaft. Each phalanx has a small swell,
  // a narrowing at the fold and a distinct flattened tip.
  for(let i=0;i<4;i++) {
    const y=[1.004,.878,.757,.644][i],x=[.021,.037,.011,-.022][i]
    const r=[.072,.074,.067,.057][i],fall=[.048,.036,.026,.009][i]
    const base=[-.156,-.19,-.197,-.195][i],cap=[.168,.178,.173,.154][i]
    const finger=[
      [-.083,y-.043,-.136,.864],[base+.022,y-.013,-.092,1.12],
      [base-.008,y+.004,-.032,1.103],[base-.011,y+.013,.041,.988],
      [base+.003,y+.022,.096,1.089],[base+.029,y+.021,.136,1.166],
      [base+.058,y+.016,cap-.008,.931],[-.089+.004*i,y+.008,cap,1.005],
      [-.047+.25*x,y,cap+.008,.981],[-.027+.52*x,y-.014,cap+.012,1.065],
      [.001+.77*x,y-fall*.55,cap+.009,.928],[.037+x,y-fall*.731,cap-.003,.958],
      [.065+x,y-fall*.92,cap-.025,.977],[.078+x,y-fall,cap-.054,.83],
      [.081+x,y-fall-.003,cap-.079,.515],[.078+x,y-fall-.001,cap-.089,.086]
    ]
    const first=b.uv.length
    b.line((u,v)=>v>.91?copper:v<.301?copper:v>.531&&v<.673?knuckle:rose,
      finger,r,18,49,false,.895,[0,1,0])
    const folds=[.331,.594,.743]
    pads(b,first,18,49,folds)
    for(let j=first;j<b.uv.length;j+=2)b.uv[j]+=4
    wrinkles(b,first,18,49,folds,i)
    const cx=base+.022,cy=y+.024,front=.132+.986*r
    b.oval(knuckle,cx,cy+.014,.141,.047,.044,.041,11,7,-.224,.108)
    nailPlate(b,.071+x+.666*r,y-fall*.91,cap-.015+.393*r,.024-.0015*i,.029-.002*i,1.183+.05*i,1.017)
    for(let k=0;k<3;k++){
      const xx=base+.041+.007*k
      b.line(k===2?knuckle:copper,[[xx+.006,cy-.037,front-.019,.03],[xx-.005,cy-.018,front+.002,.816],
        [xx-.009,cy+.008,front+.003,.694],[xx,cy+.032,front-.016,.027]],.0031,4,7)
      const v=-.033+.54*x+.008*k,z=cap+.011+.937*r
      b.line(k===2?knuckle:copper,[[v+.001,y-.037,z-.018,.014],[v-.006,y-.019,z+.001,.946],
        [v-.001,y+.009,z,.836],[v+.009,y+.024,z-.009,.016]],.0023,4,7)
    }
    rig.push({finger:i,first:first/2,end:b.uv.length/2,sides:18,rows:49})
  }
  // Bring the pads back around the shank in a staggered grip. The
  // flattened, opposing thumb takes the strain over the forefinger.
  for(let i=0;i<b.p.length;i+=3) {
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2],p=i/3*2
    const side=range(y,.47,.817)
    const d=p>=digits
    b.p[i]+=side*(-.028-.126*z)+.014*range(y,.5,.341)
    if(d) {
      b.p[i+1]-=(x+.033)*(.141+.058*range(y,.901,.632))+.012
      b.p[i+2]+=.087*x-.009
    } else if(p>=thumb) {
      b.p[i]+=.036*range(z,.13,.21)
      b.p[i+1]+=.044*range(y,.84,1.02)
    } else b.p[i+2]+=.041*x*side
  }
  return rig
}

// Drowned leather and a hand-peened clasp on the mail cuff.
// The thin, irregular metal flashes only on the upper edges.
function wrist(a,f,r) {
  return [.346+.846*sin(a)*r+.541*f,.197+.541*sin(a)*r-.846*f,-.05+r*cos(a)-.058*f]
}
function clasp(b,leather) {
  const place=(a,f,o=0)=>wrist(a,f,.243+o)
  // The welt belongs to the dark lining. Only the pin and frame take
  // the gilded finish. Stand the hide proud of the rolled edge beneath.
  leather.surface(0x5d3028,43,6,(u,v)=>[...place(u*TAU,.009+v*.065,.003+.002*sin(v*PI)),.78+.252*sin(TAU*u*13)],true,false,true)
  for (const f of [.011,.069])leather.loop(0x834c28,circle(43,a=>place(a,f,.007)),.0036,4,44)
  const center=.292,t=.041
  const frame=[[-.229,-.024],[-.198,-.043],[-.145,-.051],[.157,-.051],[.217,-.038],
    [.223,.027],[.201,.045],[.14,.052],[-.169,.052],[-.22,.038]]
  b.loop(brass,frame.map(([u,v])=>place(center+u,t+v,.011)),.0107,7,27)
  const first=b.c.length
  b.line(bright,[[-.213,-.034],[-.181,-.046],[-.112,-.053],[.077,-.052],[.196,-.046],[.221,-.031]]
    .map(([u,v])=>place(center+u,t+v,.021)),.0032,4,11)
  b.line(0xc28741,[[.216,0,.018],[.105,-.005,.028],[-.107,.006,.018],[-.249,.007,.022]]
    .map(([u,v,w])=>place(center+u,t+v,w)),.0061,6,7)
  for(let i=-7;i<=6;i++){
    if(Math.abs(i)<2)continue
    const [x,y,z]=place(center+.191*i,t,.006)
    b.oval(i%2===0?bright:shade,x,y,z,.0066,.0075,.0067,6,5)
  }
  const [x,y,z]=place(center+.179,t-.051,.022)
  b.oval(0xffdda1,x,y,z,.0051,.0051,.0051,7,5)
  for(let j=first;j<b.c.length;j++)b.c[j]*=1.19
}

function cuff(b) {
  // Turn the leather over the lining and tuck it against the wrist.
  // The buckle and links follow the same cross sections all the way round.
  const roll=[[.617,.258],[.362,.235],[.131,.219],[.08,.218],[.066,.243],
    [.023,.244],[.009,.241],[-.009,.229],[-.021,.209],[-.023,.181],[-.005,.151]]
  b.surface((u,v)=>v<.4?0x392024:0x613429,46,roll.length-1,(u,v,i,j)=>{
    const a=u*TAU,[f,r]=roll[j]
    return [...wrist(a,f+.0031*sin(a*7),r+.0018*sin(13*a+2*v)),.81+.19*sin(16*a+1.37*j)]
  })
  for(const i of [-1,1]){
    const braid=circle(124,a=>wrist(a,-.015+i*.0047*sin(31*a),.224+i*.0047*cos(31*a)))
    b.loop(i>0?0xa95336:0x773a29,braid,.0048,4,128)
  }
  // Stagger the links and tip adjacent rows in opposite directions.
  // The flared cuff has a little slack on the outside of the wrist.
  for(let j=0;j<20;j++) {
    for(let i=0;i<40;i++){
      const a=(i+j%2*.5)*TAU/40+.013*sin(i*2.41+j*.619)
      const f=.081+j*.0232+.0037*sin(i*4.73+j*2.53),s=sin(a),c=cos(a)
      const radius=.228+.051*f+.0047*sin(i*.434+j*1.17)
      const [x,y,z]=wrist(a,f,radius)
      if(y<-.121)continue
      const material=(i+2*j)%7===0?0xb8654c:j%2?0x8d4739:0x803d31
      const tilt=(j%2?1:-1)*.0084,front=c>-.082
      const start=b.c.length
      b.loop(material,circle(8,t=>{
        const w=.0186*sin(t),over=tilt*cos(t)+.0033*sin(t*2)
        return [x+.846*(w*c+over*s)-.0103*cos(t),
          y+.541*(w*c+over*s)+.0161*cos(t),z-w*s+over*c]
      }),.00397,front?4:3,front?8:6)
      // Submerged links retain a narrow, uneven flash on their turned
      // edge. Break it at the overlap with the row above.
      const gap=sin(i*4.777+j*3.43),wet=range(y,.194,-.063)
      for(let k=start;k<b.c.length;k+=3){
        const v=b.uv[k/3*2+1]
        const nick=range(cos(TAU*v+.47*gap+.62*s),-.17,.97)
        const glint=.35+.103*gap+nick*(.811+.238*gap+.271*wet)
        b.c[k]*=glint
        b.c[k+1]*=glint*(.87+.11*nick)
        b.c[k+2]*=glint*(1+.22*wet)
      }
    }
  }
}

// The ward is a key to the side chamber. The crown is the repeated symbol
// of the threshold, echoed by a three-lobed, openwork bow.
export function crownKey(b) {
  b.loft(brass,[[-.095,.038,.038],[-.047,.074,.074],[.068,.074,.074],[.093,.081,.081],[.146,.079,.079],[.205,.067,.067],
    [.475,.072,.072],[.533,.081,.081],[.557,.071,.071],[1.268,.067,.067],[1.296,.092,.092],
    [1.338,.079,.079],[1.412,.067,.067],[1.583,.079,.079],[1.627,.113,.113],[1.659,.101,.101],[1.693,.071,.071]
  ],22,42,(p,a)=>{
    p[3]=.871+.261*cos(8*a)
    return p
  })
  for(const y of [.108,.481,.525,1.239,1.29,1.335,1.571,1.611,1.653]){
    const r=y>1.6?.118:.086
    b.loop(bright,circle(12,a=>[r*sin(a),y,r*cos(a)]),.012,5,18)
  }
  // Cast, stepped wards set well clear of the water.
  for (const [y,x] of [[.174,-.21],[.261,-.157],[.366,-.214],[.448,-.271]]) {
    b.line(brass,[[0,y,0],[x*.78,y,0],[x,y,0]],.047,6,5,false,1.124,[0,1,0])
    b.oval(bright,x,y,0,.021,.042,.048,7,6)
  }
  const crown=b.p.length
  b.loop(brass,circle(27,a=>[.279*sin(a),1.923+.288*cos(a),0]),.047,9,40)
  b.loop(bright,circle(24,a=>[.271*sin(a),1.923+.289*cos(a),.047]),.013,5,36)
  b.loop(shade,circle(24,a=>[.212*sin(a),1.923+.219*cos(a),0]),.018,5,30)
  for(let i=0;i<18;i++) {
    const a=i*TAU/18
    b.oval(i%3?brass:bright,.282*sin(a),1.923+.281*cos(a),.041,.024,.023,.023,7,5)
  }
  for(let i=0;i<3;i++) {
    const a=i*TAU/3
    b.loop(brass,circle(14,t=>[.113*sin(a)+.106*sin(t),1.923+.112*cos(a)+.107*cos(t),
      .007+.004*(i-1)+.0047*sin(2*t+a)]),.022,6,18)
  }
  b.oval(bright,0,1.925,.02,.079,.08,.043,11,7)
  b.oval(jewel,0,1.925,.047,.055,.059,.033,10,6)
  for(const s of [-1,1]) {
    b.line(brass,[[.02*s,2.194,0,.92],[.127*s,2.153,0,.91],[.196*s,2.187,0,.704],
      [.236*s,2.282,0,.68],[.224*s,2.333,0,.16]],.044,8,11)
    b.line(bright,[[.121*s,2.189,.004,.6],[.095*s,2.264,.004,1],[.035*s,2.312,.004,.91],[0,2.387,.004,.06]],.027,7,9)
    b.oval(bright,s*.228,2.336,0,.03,.037,.029,7,5)
    b.line(brass,[[s*.068,1.315,0,1],[s*.106,1.378,0,.81],[s*.082,1.487,0,.74],[s*.073,1.574,0,.83]],.023,6,7)
  }
  b.line(bright,[[0,2.188,0,.76],[0,2.277,0,.91],[0,2.357,0,.72],[0,2.411,0,.07]],.039,8,8)
  slenderKey(b,crown)
}

function slenderKey(b,crown) {
  // Carry the trefoil in a smaller head. Retain both end stops for the key
  // that later turns in the vault, and the three lobes of that very lock.
  for(let j=0;j<b.p.length;j+=3){
    const y=b.p[j+1]
    const head=j>=crown&&y>1.565
    const f=head?.59:1-.238*range(y,1.203,1.414)-.13*range(y,.44,.094)
    b.p[j]*=f
    b.p[j+2]*=f
    b.p[j+1]=head?2.411+(y-2.411)*.59:y+.311*range(y,1.344,1.692)
    for(let c=0;c<3;c++)b.c[j+c]*=head?.85:.741
  }
  for(const s of [-1,1]){
    b.line(brass,[[s*.053,1.222,0,.93],[s*.087,1.283,0,.79],[s*.112,1.328,0,.97],
      [s*.126,1.399,0,.67],[s*.099,1.443,0,.449],[s*.073,1.424,0,.302],[s*.089,1.408,.003,.21]],.019,6,17)
    for(let i=0;i<3;i++){
      const a=i/3*TAU
      // Two distinct leaves in each lobe, turned down into the bow at
      // the tips. Reflecting the whole trefoil doubles the same faces.
      b.loop(i===0?bright:brass,circle(13,t=>{
        const angle=a+.337*s+.276*sin(t)
        return [(.103+.043*cos(t))*sin(angle),2.114+(.105+.042*cos(t))*cos(angle),
          .02+.001*s-.01*cos(t)]
      }),.0057,4,18)
    }
    b.line(bright,[[.057*s,1.29,.066,.73],[.053*s,1.42,.046,.88],[.064*s,1.729,.028,.73],
      [.067*s,1.91,.014,.07]],.0048,4,13)
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24, r=i%2?.167:.181
    b.oval(i%3===0?bright:brass,r*sin(a),2.124+r*cos(a),.023,.009,.009,.012,6,4)
  }
}

export function stillwater(parent,mat,site,gold=mat) {
  const root=joint(parent,'The hand of Stillwater',site.x,site.y,site.z)
  root.rotation.y=-PI/2
  const sleeve=new Etch(), skin=new Etch(), filigree=new Etch(), strap=new Etch()
  const rig=palm(skin)
  cuff(sleeve)
  clasp(strap,sleeve)
  for(let k=0;k<sleeve.uv.length;k+=2)sleeve.uv[k]+=10
  crownKey(filigree)
  for(const piece of [skin,sleeve,strap])for(let i=0;i<piece.p.length;i+=3){
    const y=piece.p[i+1],v=range(y,.529,.057)
    piece.p[i]+=.278*v*(piece.p[i]-.417)+.083*v
    // Lift the grip to the shoulder of the key, keeping the lower
    // mail and the two points where the water parts in place.
    piece.p[i+1]+=.045*range(y,.018,.55)+.026*v+.115*range(y,.292,.01)*range(y,-.41,.221)
    piece.p[i+2]*=1+.184*v
  }
  const hand=skin.mount(root,mat,'The keeper beneath the water')
  const mail=sleeve.mount(root,mat,'A sleeve of drowned mail')
  strap.mount(mail,gold,'The small buckle')
  const key=filigree.mount(root,gold,'The crown key')
  const release=keeperGrip(hand,rig)
  // Height above the surface, contact with the shank, age and force
  // of the last displacement. A swell can outlive the object that made it.
  const churn=root.userData.churn=[-3,0,5,0]
  const runoff=keeperRunoff(root,key,churn)
  let rise=0
  function update(t,dt,player,offer=0) {
    const d=Math.hypot(player.x-site.x,player.z-site.z)
    root.visible=d<17.1||(d<23&&dt>0&&rise>.018)
    if(!root.visible) {
      rise=0
      churn[0]=-3
      churn[1]=0
      churn[2]=5
      churn[3]=0
      return
    }
    // Below the surface until the traveler arrives on this shore.
    const reach=range(d,16.58,8.02)
    rise=dt>0?damp(rise,reach,3.37,dt):reach
    const take=range(offer,.157,.862), sink=range(offer,.341,.978)
    const lift=-2.524*(1-rise)+.02*sin(1.423*t)-1.43*sink
    hand.position.y=mail.position.y=lift
    hand.rotation.z=mail.rotation.z=.033*sin(t*.917)
    release(offer)
    hand.rotation.x=mail.rotation.x=-.18*range(offer,.189,.428)*(1-.31*sink)
    hand.position.z=mail.position.z=-.237*hand.rotation.x
    key.visible=take<.999
    key.scale.setScalar(1-.988*take)
    key.rotation.y=.189*sin(t*.877)+TAU*take
    const arc=sin(PI*range(take,.107,.926))
    key.rotation.z=hand.rotation.z+.236*arc
    key.position.set((player.z-site.z)*take-.738*arc,
      lift*(1-take)+(player.y-site.y+1.44)*take+1.19*sin(PI*take)*range(take,0,.121),(site.x-player.x)*take)
    const immersed=range(key.position.y,.103,.021)*range(key.position.y,-2.411,-2.266)
    if(dt<=0){churn[2]=5;churn[3]=0}
    else if((lift>-.905&&churn[0]<=-.905)||(lift<-.805&&churn[0]>=-.805)){
      churn[2]=0
      churn[3]=lift>churn[0]?.71:1
    } else if(immersed<.41&&churn[1]>=.41&&take>.001){
      churn[2]=0
      churn[3]=keySplash
    } else churn[2]=Math.min(5,churn[2]+dt)
    churn[0]=lift
    churn[1]=immersed
    runoff(t,dt)
  }
  return {root,key,update}
}
