import { Etch, TAU, joint, shapes, range, circle, mix } from './etch.js'

const {sin,cos,abs,PI}=Math
const gold=0xe4aa49,tin=0xb78441,lace=0xe5cb95,leather=0x7f422a,boot=0x502d22,coal=0x361e1c
const stone=0x21161b,reed=0x938653

// Six households of the western Rill. The same vegetable dyes reappear
// in the trimmings of the children and the clothes of their elders.
const dyes=[
  // skin, shade, cheek, hair, streaks, coat, cuffs, cap, jerkin, hose
  [0xe4ad77,0xb66e43,0xce7953,0xb3a085,0xf0d699,0x366e5e,0x91a372,0xa5482a,0x9c6139,0x4d423b],
  [0xf0bc86,0xb46d45,0xdd8155,0x993d1a,0xd16b32,0xd39035,0xf5d695,0x426e53,0x813721,0x5c4939],
  [0xc08257,0x874123,0xa45239,0x53251e,0x9a5938,0x7f394e,0xc07464,0x925345,0x564755,0x484641],
  [0x99562f,0x64301e,0x823a29,0x2f201c,0x62351d,0x945130,0xac9368,0x456568,0x443936,0x4e5242],
  [0xe1a473,0xbb683c,0xd97b4f,0x9d652e,0xe1a449,0x567c86,0x87b4a9,0xcd8737,0x7b4826,0x655342],
  [0xdda572,0xab6746,0xbe6b48,0xb6a684,0xf5e6c3,0x803a28,0xd8975c,0xc4ba90,0x3f6256,0x67574a]
]
function trim(b,col,r,y,w,z=0,ratio=.94,n=16) {
  b.loop(col,circle(n,a=>[r*sin(a),y,z+ratio*r*cos(a)]),w,5,n)
}

// Coordinates are local to the joint under the ear. Carved noses, soft
// upper and lower lids, and little changes of mouth shape read at water level.
function portrait(a,m) {
  const b=new Etch(),i=a.i,{skin,shade,blush,hair,sheen,cap,coat,lining}=a.dye
  const young=i===1||i===4,bearded=i===0||i===3,aged=i===0||i===5
  const wide=bearded?1.115:aged?1.064:young?1.047:.98
  const head=a.head
  head.scale.setScalar(young?1.127:1)
  b.loft(skin,[
    [-.076,.021,.021,-.058],[-.071,.039,.037,-.051],[-.051,.061,.055,-.036],
    [-.023,.067,.076,-.014],[.008,.079,.092,-.002],[.033,.08,.089,.003],
    [.058,.081,.088,.003],[.086,.079,.09,.009],[.112,.072,.079,.016],
    [.134,.051,.054,.02],[.145,.008,.011,.018]
  ],20,21,([x,y,z],u)=>{
    const front=range(z,-.024,-.085)
    const bridge=range(abs(x),.022,.004)
    return [x*wide,y,z-front*(.005+bridge*.004)+.008*front*(1-bridge)*range(abs(y-.028),.032,0),
      (.81+.19*range(y,-.062,.044))*(1-.18*front*range(abs(y-.03),.025,.004))]
  })
  const nose=young?.69:aged?1.041:.93
  for(const s of [-1,1]) {
    b.oval(blush,s*.077*wide,.016,.001,.017,.031,.021,8,6,-.18,-.12*s)
    b.oval(shade,s*.086*wide,.017,-.007,.01,.017,.014,7,4)
    if(!bearded&&i!==4)b.oval(gold,s*.08*wide,-.011,-.01,.007,.011,.007,7,5)
    b.oval(skin,s*.044*wide,-.005,-.038,.022,.024,.031,10,6)
    b.oval(blush,s*.013,-.008,-.089,.011,.007,.011,7,4)
    b.oval(coal,s*.011,-.013,-.098,.004,.0026,.003,6,4)
    if(aged) {
      for(const j of [0,1]) b.line(shade,[[s*.05,.018-j*.004,-.074,.09],[s*.063,.018-j*.006,-.06,.82],
        [s*.071,.02-j*.01,-.043,.16]],.0016,3,4)
      b.line(shade,[[s*.024,-.014,-.089,.26],[s*.035,-.023,-.079,1],[s*.042,-.04,-.068,.17]],.0022,4,4)
    } else if(young)for(const j of [0,1,2,3]) {
      b.oval(shade,s*(.031+j*.0072)*wide,.003+.003*cos(j*3),-.088+.0045*j,.0017,.0017,.0017,4,3)
    }
  }
  b.loft(skin,[[-.016,.003,.004,-.095],[-.011,.014*nose,.02*nose,-.096],[.001,.015*nose,.022*nose,-.094],
    [.023,.011*nose,.013,-.087],[.053,.018,.013,-.08]],11,9)
  const lids=b.p.length/3
  for(const s of [-1,1]) {
    const x=s*.035*wide
    b.oval(0xf1d397,x,.025,-.077,.019,.0085,.009,10,6,0,s*.085)
    b.oval(stone,x-.002*s,.024,-.0849,.0078,.008,.004,8,6)
    b.oval(0xffeebb,x-.0042,.026,-.088,.0021,.0021,.0021,5,3)
    b.line(coal,[[s*.013,.022,-.087,.2],[s*.025,.032,-.086,1],[s*.04,.033,-.082,1.2],
      [s*.054,.027,-.073,.94],[s*.06,.025,-.065,.19]],.0028,5,7)
    b.line(shade,[[s*.014,.019,-.088,.2],[s*.028,.015,-.086,1],[s*.041,.016,-.08,.91],
      [s*.057,.023,-.068,.16]],.0022,4,6)
  }
  const brows=b.p.length/3
  for(const s of [-1,1]) {
    b.line(hair,[[s*.013,.049,-.088,.33],[s*.026,.052,-.085,1],[s*.046,.049,-.077,.92],[s*.064,.042,-.057,.14]],
      bearded?.0075:.005,6,7)
  }
  const lips=b.p.length/3
  b.oval(blush,0,-.038,-.092,.024,.008,.007,12,5)
  b.line(shade,[[-.029,-.033,-.084,.03],[-.014,-.031,-.093,.86],[0,-.032,-.095,.92],
    [.013,-.031,-.094,.8],[.029,-.033,-.084,.04]],.0041,5,8)
  b.line(coal,[[-.031,-.032,-.083,.11],[-.018,-.035,-.093,.8],[0,-.036,-.099,1],
    [.018,-.035,-.093,.8],[.032,-.031,-.083,.11]],.0021,5,9)
  const locks=b.p.length/3
  b.oval(hair,0,.057,.041,.088*wide,.11,.083,13,9)
  for(const s of [-1,1]) {
    b.oval(hair,s*.066*wide,.076,.006,.026,.072,.067,10,7,-.22,.24*s)
    for(let k=0;k<3;k++) {
      b.line(k===1?sheen:hair,[[s*(.029+k*.009),.124,-.05,.74],[s*(.057+k*.006)*wide,.078,-.054+.009*k,1.13],
        [s*(.067+.007*k)*wide,.045,-.05+.015*k,.95],[s*.076*wide,.012,-.041+.009*k,.6],
        [s*(.071+.006*k)*wide,-.014-k*.006,-.038,.04]],k===1?.007:.014,6,8)
    }
  }
  for(let j=-2;j<=2;j++) {
    const x=j*.026
    b.line(j===2?sheen:hair,[[x-.036,.126,-.04,1],[x-.026,.1,-.067,1.2],
      [x,.077,-.076+.004*j*j,.95],[x+.014,.064+.006*sin(3.71*j),-.082+.006*j*j,.031]],.013,6,7)
  }
  if(bearded) {
    const h=i===0?.154:.086
    b.loft(hair,[[-h,.008,.02,-.083],[-h*.83,.042,.041,-.068],[-.063,.068,.061,-.047],
      [-.039,.072,.053,-.041],[-.023,.063,.035,-.04]],15,9)
    for(let k=-4;k<=4;k++) {
      const x=k*.014
      b.line(k%3===1?sheen:hair,[[x,-.046,-.093+.002*k*k,.67],[x*1.03,-.066,-.104+.0019*k*k,1.17],
        [x*.825+.008,-.7*h-.02,-.117+.0021*k*k,.84],[x*.63,-h+.004*k*k,-.094+.003*k*k,.043]],.01,5,6)
    }
    for(const s of [-1,1]) {
      b.line(hair,[[s*.079*wide,.04,-.008,.3],[s*.072*wide,-.019,-.036,.98],
        [s*.049,-.062,-.069,1.21],[s*.021,-h*.8,-.084,.35]],.024,7,7)
      b.line(sheen,[[.002*s,-.023,-.101,.41],[s*.017,-.024,-.104,.94],[s*.035,-.032,-.096,.99],
        [s*.056,-.042,-.076,.9],[s*.071,-.039,-.079,.08]],.011,6,8)
    }
  }
  if(i===0||i===4||i===3) {
    // Squashed felt, a soft folded rim and a single pheasant feather.
    b.loft(cap,[[.073,.092*wide,.098,.014],[.084,.117*wide,.126,.009],[.104,.121*wide,.118,.005],
      [.133,.112,.117,.007],[.159,.106,.102,.014,-.019],[.186,.086,.072,.026,-.037],
      [.191,.039,.044,.026,-.084],[.178,.001,.001,.025,-.127]],20,16,
      ([x,y,z],u,v)=>[x,y+x*.112+.0031*sin(7*u+v),z,1+.119*sin(10*u-v)])
    b.loop(lining,circle(20,u=>[.108*wide*sin(u),.079+sin(u)*.012,.012+.119*cos(u)]),.012,7,21)
    b.loop(tin,circle(20,u=>[.121*wide*sin(u),.091+sin(u)*.013,.012+.126*cos(u)]),.0039,5,21)
    if(i!==0) {
      b.line(i===4?lace:0xbc804c,[[-.097,.095,-.049,.04],[-.119,.127,-.061,.8],
        [-.136,.17,-.034,1],[-.128,.226,.013,.851],[-.111,.247,.034,.012]],.023,6,10,false,.22,[0,0,1])
      b.line(lace,[[-.097,.09,-.048],[-.122,.132,-.061],[-.143,.173,-.031],[-.127,.214,.02]],.0029,4,6)
    }
  } else {
    // The kerchief is open at the throat. Its point tucks behind the neck.
    const face=(u,v)=>{
      const a=(2*u-1)*(2.189-.37*v),c=cos(a),s=sin(a)
      return [s*(.106+.011*cos(3*v)+.018*v),.111-.202*v-.038*v*v*c,.018+c*(.115-.016*v),1-.082*cos(9*a)]
    }
    b.surface(cap,21,9,face,false)
    b.loft(cap,[[.086,.097,.109,.009],[.133,.111,.116,.024],[.159,.094,.122,.034],
      [.177,.074,.102,.052],[.189,.002,.002,.048]],20,10,
      ([x,y,z],u)=>[x,y+.004*sin(5*u),z,.964+.094*sin(9*u)])
    for(const s of [-1,1]) {
      const x=s*.078
      b.line(lining,[[x*.62,.123,-.083,.71],[x,.089,-.064,1],[x*1.22,.018,-.045,1],
        [x*1.31,-.058,-.034,.88],[x*1.16,-.111,-.008,.031]],.016,7,9)
      if(i===1)for(let j=0;j<3;j++) {
        b.line(j===1?sheen:hair,Array.from({length:12},(_,k)=>{
          const a=2.094*j+1.42*k
          return [s*(.08+.008*sin(a)+.002*k),.018-k*.0153,-.055+.008*cos(a)-k*.002,k===11?.32:1]
        }),.011,5,14)
      }
      if(i===1)b.oval(coat,x*1.25,-.124,-.074,.023,.009,.022,8,4)
    }
    b.line(lace,[[-.083,.1,-.062],[0,.115,-.098],[.083,.1,-.062]],.009,6,8)
    b.oval(lining,0,.113,.153,.074,.06,.05,10,8)
  }
  const f=b.mount(head,m.cloth,'A face in candlelight')
  a.expression=shapes(f,
    (x,y,z,j)=>j>=lids&&j<brows?[0,(.022-y)*.912,.001]:[0,0,0],
    (x,y,z,j)=>j>=lips&&j<locks?[x*.104,.005*range(abs(x),.007,.03),.002]:[0,0,0],
    (x,y,z,j)=>j>=brows&&j<lips?[0,.0064+.0018*sin(x*54),0]:[0,0,0])
}

function doublet(a,m) {
  const b=new Etch(),{skin,coat,lining,cap,jerkin}=a.dye,i=a.i
  const stout=i===0||i===5,child=i===1||i===4,w=stout?1.118:child?.961:1
  b.loft(jerkin,[[-.065,.17,.13],[.043,.159,.118],[.132,.141,.111],[.264,.153,.125],
    [.368,.182,.131],[.422,.201,.118],[.473,.195,.093],[.504,.11,.073],[.532,.07,.061]],21,15,
    ([x,y,z],u,v)=>[w*x,y,z*w,.898+.096*cos(13*u+v)])
  b.loft(skin,[[.448,.08,.072],[.529,.064,.066],[.587,.059,.062,-.007],[.635,.071,.076,-.019]],12,7)
  for(const s of [-1,1]) {
    // Folded opening of the jerkin against a quilted waistcoat.
    b.line(coat,[[s*.072,.057,-.09*w,.55],[s*.086,.201,-.108*w,.85],
      [s*.118,.35,-.101*w,1.41],[s*.147,.451,-.057*w,1.48],[s*.112,.478,.026,.57]],.048,8,8,false,.623)
    b.line(lining,[[s*.054,.064,-.107*w,.073],[s*.061,.211,-.122*w,.671],
      [s*.078,.344,-.133*w,1],[s*.11,.442,-.099*w,.76]],.009,5,8)
    if(!stout)for(let j=0;j<4;j++) {
      b.line(tin,[[s*.033,.129+j*.046,-.118*w],[0,.147+j*.046,-.128*w],
        [-s*.033,.167+j*.046,-.121*w]],.0042,4,3)
    }
  }
  b.loft(i===2?lace:coat,[[.302,.131,.109,-.011],[.338,.167,.127,-.012],[.409,.223,.146,-.014],
    [.457,.257,.141],[.508,.189,.107],[.527,.112,.092]],25,11,
    ([x,y,z],u,v)=>[x*w,y+.014*sin(3*u)+.023*cos(u)*(1-v),z*w,.932+.146*cos(12*u+v)])
  b.loop(lining,circle(22,u=>[.224*sin(u)*w,.409+.014*sin(3*u)+.012*cos(u),w*(.153*cos(u)-.014)]),.009,5,25)
  b.loop(i===5?lace:lining,circle(17,u=>[.109*sin(u)*w,.531+.006*cos(8*u),.094*cos(u)]),.021,6,19)
  b.oval(tin,.061,.401,-.155*w,.039,.04,.01,11,6)
  b.oval(i===0?cap:gold,.061,.402,-.165*w,.024,.024,.008,9,5)
  b.loft(leather,[[.044,.17,.13],[.061,.175,.131],[.105,.161,.122],[.11,.144,.117]],18,5,
    ([x,y,z])=>[x*w,y-.054*x,z*w])
  for(const y of [.056,.102])b.loop(boot,circle(16,u=>[w*.169*sin(u),y-.009*sin(u),w*.129*cos(u)]),.0043,4,16)
  b.loop(tin,[[-.034,.056,-.136*w],[.031,.055,-.136*w],[.031,.103,-.136*w],[-.034,.103,-.136*w]],.007,4,8)
  b.oval(i===2?lining:leather,-.164*w,-.036,-.056,.064,.097,.048,11,8,-.03,-.23)
  b.oval(boot,-.17*w,.011,-.061,.066,.045,.051,9,7)
  b.oval(tin,-.18*w,-.016,-.107,.011,.011,.008,6,5)
  b.mount(a.spine,m.cloth,'Wool and stays')

  // The hem is attached to the pelvis and changes cut as the wearer
  // settles onto the right knee. Give each boot a pocket of slack.
  const k=new Etch(),long=i===1||i===2||i===5,apron=i===0||i===5
  a.long=long
  const drop=long?.677:.338
  const seam=(u,v)=>{
    const q=u*TAU,s=sin(q),c=cos(q)
    const fold=cos(13*q+.41*v)+.38*cos(8*q-1.61*v)
    const width=.169*w+(.137+.021*fold)*(1-v)*(long?1.13:.91)
    return [s*width,mix(-drop,.072,v)+.011*cos(5*q)*(1-v),
      c*(width*(.846-.091*v))-.014*(1-v),.78+.166*fold+.121*v]
  }
  k.surface(coat,38,10,seam)
  for(const v of [.021,.057])k.loop(v<.03?lining:tin,circle(36,u=>seam(u/TAU,v).slice(0,3)),v<.03?.009:.003,4,37)
  if(apron||i===2) {
    k.surface(i===0?0xc2ac81:i===5?lace:lining,14,8,(u,v)=>{
      const [x,y,z,val]=seam(.5+.241*(u-.5),v*.898+.074)
      return [x,y+.039*abs(2*u-1)**5,z-.017,val]
    },false)
  }
  const cloth=k.mount(a.skirt,m.cloth,'Gathered hem')
  a.hems=shapes(cloth,(x,y,z)=>{
    const low=range(y,.057,-drop),front=range(z,.16,-.176)
    return [x*low*.168+.118*low,low*(drop-.327+.029*front)+low*.114*range(z,.07,.226),
      -low*front*(.061+.081*range(x,-.16,.135))+.126*low*(1-front)+.107*range(z,.076,.199)*range(y,.014,-.241)]
  },(x,y,z)=>[0,.011*range(y,.07,-drop)*sin(17*x),.13*range(y,.06,-drop)*sin(9*x)],
    (x,y,z)=>[x*.086*range(y,.066,-.132),0,z*.319*range(y,.067,-.148)])
}

function limb(a,m,s) {
  const {jerkin,lining,coat,shade,skin,hose}=a.dye
  const u=new Etch(),l=new Etch(),hand=new Etch(),top=new Etch(),leg=new Etch(),foot=new Etch()
  const side=s<0?'Left':'Right'
  if(!a.long)top.loft(hose,[[-.474,.034,.04],[-.424,.062,.068],[-.341,.068,.074],[-.271,.081,.079],
    [-.139,.088,.083],[-.067,.078,.071],[-.012,.024,.029]],11,10)
  if(!a.long)leg.loft(hose,[[-.441,.044,.047],[-.347,.046,.052],[-.209,.069,.073],
    [-.066,.053,.058],[0,.061,.067],[.048,.034,.036]],10,10)
  if(a.long)leg.loft(hose,[[-.291,.045,.049],[-.214,.051,.056],[-.144,.054,.059],[s>0?-.031:-.096,.051,.052]],9,6)
  leg.loft(boot,[[-.441,.051,.057],[-.343,.053,.054],[-.303,.07,.06],
    [-.285,.058,.053],[-.235,.07,.068],[-.211,.063,.067],[-.208,.002,.002]],10,7)
  trim(leg,leather,.07,-.227,.012)
  foot.loft(leather,[[-.092,.066,.131,-.07],[-.07,.073,.138,-.071],
    [-.042,.065,.126,-.067],[-.014,.062,.076,-.019],[.033,.052,.051],[.05,.042,.049]],12,9)
  foot.loft(boot,[[-.097,.035,.097,-.074],[-.094,.071,.134,-.076],[-.081,.074,.138,-.076],[-.075,.066,.133,-.07]],12,5)
  foot.oval(boot,0,-.063,-.174,.056,.035,.063,8,6,.096)
  u.loft(coat,[[-.338,.039,.039],[-.303,.067,.065],[-.227,.084,.088],[-.176,.098,.094],
    [-.121,.089,.09],[-.057,.106,.097],[.001,.082,.094],[.052,.037,.043],[.059,.004,.005]],13,12,
    ([x,y,z],p,v)=>[x,y,z,.875+.164*sin(7*p+v)])
  trim(u,lining,.098,-.111,.011)
  trim(u,jerkin,.092,-.138,.006)
  l.loft(lining,[[-.289,.041,.04],[-.247,.056,.054],[-.143,.076,.072],[-.088,.067,.071],
    [-.025,.072,.078],[.023,.055,.059],[.048,.021,.027]],11,10)
  l.loft(jerkin,[[-.269,.049,.051],[-.254,.059,.06],[-.217,.071,.07],[-.178,.079,.078]],12,4)
  trim(l,tin,.065,-.241,.004)
  trim(l,tin,.077,-.192,.004)
  hand.oval(skin,0,0,-.034,.041,.024,.064,10,7)
  hand.oval(shade,0,-.009,-.046,.038,.02,.041,9,5)
  const hold=a.lamp&&s<0
  for(let k=0;k<4;k++) {
    const x=(k-1.5)*.019,L=[.073,.078,.072,.056][k]
    hand.line(skin,hold?[[x,0,-.052,.74],[x,.021,-.079,1],[x,.021,-.102,.92],
      [x,.003,-.118,.78],[x,-.019,-.104,.48]]:
      [[x,0,-.055,.68],[x,.001,-.077,1],[x,.006,-.066-L*.593,.91],
       [x,.017,-.065-L*.838,.74],[x,.022,-.066-L,.24]],.011,6,7)
  }
  hand.line(skin,[[-.019*s,.001,-.036,.81],[-.041*s,.009,-.051,1],
    [-.052*s,.034,-.068,.746],[-.041*s,.041,-.079,.32]],.016,6,6)
  const mesh=(b,title)=>b.mount(a.body,m.cloth,side+' '+title)
  return {s,thigh:a.long?joint(a.body,side+' knee pivot'):mesh(top,'thigh'),shin:mesh(leg,'stocking'),shoe:mesh(foot,'shoe'),
    upper:mesh(u,'upper sleeve'),fore:mesh(l,'cuff'),palm:mesh(hand,'hand')}
}

export function* garments(a,m) {
  const [skin,shade,blush,hair,sheen,coat,lining,cap,jerkin,hose]=dyes[a.i]
  a.dye={skin,shade,blush,hair,sheen,coat,lining,cap,jerkin,hose}
  a.spine=joint(a.body,'Jerkin')
  a.head=joint(a.spine,'Nape',0,.638,-.032)
  a.skirt=joint(a.body,'Smock')
  portrait(a,m)
  yield
  doublet(a,m)
  yield
  a.left=limb(a,m,-1)
  yield
  a.right=limb(a,m,1)
  yield
}
