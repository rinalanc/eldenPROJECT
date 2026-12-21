import {Carving,glaze} from '../carve.js'
import {random,TAU,mix,smooth} from '../land.js'

const {sin,cos,PI,max}=Math
const sides=[-1,1]
const bone=0xd2be99,old=0x9d8b70,silt=0x574a3e,tarn=0x4e624f,dark=0x27231d
const green=0x637354,bronze=0x85613a,brass=0xcd933d,glint=0xf1c572

function lamp({stone,gilt,light},f) {
  const x=f%2===0?.049:-.033,z=.763,y=1.358
  const ring=(v,r,b=1)=>[y+v,r,b]
  // A tiny pierced lantern. The four lancets leave plenty of open space
  // around the flame. The folded cap glows from underneath the rim.
  gilt.turn(x,z,[ring(-.211,.066),ring(-.167,.111),ring(-.122,.125,.61),
    ring(-.104,.115),ring(-.047,.199,.761),ring(.024,.224),ring(.057,.214,.84),
    ring(.041,.131,.376),ring(.02,.009,.493)],tarn,12,.14)
  gilt.turn(x,z,[ring(.019,.222,.6),ring(.035,.234,.757),ring(.061,.225),ring(.065,.211,.866)],brass,12,.14)
  gilt.turn(x,z,[ring(.362,.009,.916),ring(.344,.191,.831),ring(.329,.257,1.056),
    ring(.377,.244,.74),ring(.441,.126,.82),ring(.506,.069),
    ring(.537,.087),ring(.566,.034),ring(.587,.003)],bronze,12,.137)
  for(let i=0;i<4;i++){
    const a=.25*PI+PI*.5*i
    const pt=(v,r,w,b=0)=>[x+r*sin(a+b),y+v,z+r*cos(a+b),w]
    gilt.tube([pt(.037,.21,.017),pt(.139,.206,.014),pt(.32,.213,.013),pt(.349,.233,.029)],brass,6)
    gilt.tube([pt(-.124,.084,.011),pt(-.053,.192,.013),pt(.019,.214,.011)],bronze,5)
    for(const k of sides){
      const q=(v,b,w)=>pt(v,.204,w,k*b)
      gilt.tube([q(.114,0,.014),q(.224,.132,.014),q(.277,.511,.012),q(.326,PI*.25,.013)],tarn,5)
      if(k===1)gilt.tube([q(.326,PI*.25,.014),q(.247,PI*.25,.008),q(.204,PI*.25,.001)],glint,5)
      const b=k*PI*.125
      gilt.tube([pt(.333,.254,.006,b),pt(.37,.249,.014,b),
        pt(.451,.126,.011,b),pt(.517,.068,.008,b)],k===1?tarn:brass,5)
    }
  }
  gilt.turn(x,z,[ring(-.329,.004),ring(-.261,.051),ring(-.191,.037),ring(-.155,.094)],brass,8)
  for(let j=0;j<3;j++){
    const a=TAU*j/3
    const pt=(v,r,u,w)=>[x+sin(a)*r+u,y+v,z+cos(a)*r,w]
    light.tube([pt(.028,.027,0,.027),pt(.089,.038,0,.042),pt(.139,.032,.006,.036),
      pt(.174,.031,.012,.019),pt(.203+.047*cos(2.7*j),.027,-.017,.002)],j%2?0xffad34:0xffcd66,6)
  }
  light.turn(x,z,[ring(.037,.051),ring(.139,.052),[y+.177,.029,1,.016],
    [y+.239,.023,.83,.007],[y+.286,.001,.761,-.021]],0xffeda3,7)
  stone.turn(x,z-.184,[ring(-.572,.049,.63),ring(-.24,.154,.8),ring(-.137,.179,.83),
    ring(-.107,.112,.68)],silt,8)
}

function features({stone,gilt},f){
  const horn=f===1, shell=f===2, lunar=f===3
  const face=new Carving(),filigree=new Carving(),r=horn?.259:.208
  // Brow, temples and angular jaw are cut as a sequence of oval planes.
  // A forward inclination lets a walker see the eyes under the canopy.
  const head=[[1.945,.051,.64,.438,.083],[2.004,shell?.097:.114,.88,.456,.142],
    [2.107,.156,.76,.443,.174],[2.189,.178,.726,.454,.164],
    [2.241,r,.981,.413,.181],[2.326,r*.968,.74,.403,.193],[2.413,r,1,.374,.214],
    [2.553,r*.913,.989,.323,.203],[2.656,r*.702,.87,.282,.136],[2.704,.009,.491,.254,.071]]
  face.turn(0,0,head.map(([y,w,t,z,d])=>[y,w,t,0,z,d]),horn?bone:old,18,0,
    (p,a,j)=>{p[1]-=.047*cos(a);p[3]*=.891+.076*cos(6*a);return p})
  for(const s of sides){
    const x=s*r
    // A horned, hollow skull to the west. The others sleep with their
    // eyelids closed. Their gilt tears continue into the folds below.
    if(horn){
      face.surface(dark,8,3,(u,v)=>[s*(.028+.182*u),2.258+.063*u+.137*sin(PI*u)*(v-.5),
        .625-.103*u,.51],s<0)
      face.tube([[x*.802,2.305,.506,.051],[x,2.217,.506,.049],
        [x*.687,2.127,.539,.047],[x*.533,1.989,.607,.023],[x*.437,1.91,.58,.003]],bone,6)
      for(let k=0;k<3;k++)face.tube([[s*(.031+k*.029),2.079,.591,.016],
        [s*(.026+k*.028),2.021,.621,.017],[s*(.019+k*.032),1.968+.011*k,.608,.002]],bone,5)
    }else{
      face.tube([[s*.024,2.273,.598,.006],[s*.073,2.252,.597,.014],
        [s*.129,2.251,.565,.013],[x*.861,2.272,.506,.002]],dark,5)
      face.tube([[s*.023,2.277,.593,.007],[s*.079,2.279,.592,.027],
        [s*.14,2.276,.553,.019],[x*.891,2.281,.493,.001]],bone,6)
      filigree.tube([[s*.079,2.241,.599,.009],[s*.102,2.161,.584,.013],
        [s*.123,2.081,.559,.009],[s*.103,2.04,.56,.003]],shell?0x69b6a4:brass,5)
      face.tube([[x*.921,2.262,.472,.025],[x*.943,2.171,.466,.031],
        [x*.706,2.128,.514,.012]],bone,5)
    }
    face.tube([[s*.012,2.319,.595,shell?.011:.026],[s*.093,shell?2.322:2.344,.577,shell?.02:.041],
      [s*.157,2.334,.532,shell?.013:.033],[x,2.311,.459,.004]],horn?old:bone,6)
    face.tube([[s*.036,2.154,.638,.013],[s*.067,2.126,.612,.012],
      [s*.08,2.111,.591,.002]],silt,5)
  }
  if(horn){
    face.tube([[0,2.308,.58,.03],[0,2.189,.636,.058],[0,2.102,.632,.021]],dark,7)
  }else{
    face.tube([[0,2.387,.559,.026],[0,2.316,.588,shell?.021:.031],[0,2.179,shell?.636:.652,shell?.032:.046],
      [0,2.161,.647,.023],[0,2.142,.599,.009]],bone,7)
    face.tube([[-.074,2.055,.582,.005],[-.023,2.07,.626,.009],
      [.023,2.069,.626,.009],[.084,2.053,.582,.004]],dark,5)
    face.tube([[-.067,2.056,.585,.006],[0,2.048,.617,.018],[.064,2.054,.586,.004]],bone,5)
  }
  if(lunar)filigree.tube([[-.089,2.471,.558,.004],[-.073,2.401,.568,.017],
    [0,2.365,.606,.024],[.073,2.401,.568,.017],[.089,2.471,.558,.003]],glint,6)
  if(shell){
    // Pearls have slipped down the widow's brow. The outer ones hang
    // in the hair beside salt tracks cut into both cheeks.
    for(const s of sides){
      for(let j=0;j<3;j++){
        const a=.175+.049*j
        face.tube([[s*.123,2.449,.43,.037],[s*a,2.321,.448,.045],
          [s*(a+.043),2.134,.462,.04],[s*(a+.013),1.978,.48,.037],
          [s*(a+.069),1.799,.487,.031],[s*a,1.567,.481,.016],
          [s*(a-.033),1.413,.387,.003]],j%2?tarn:old,6)
      }
      filigree.tube([[0,2.394,.607,.011],[s*.107,2.439,.566,.012],
        [s*.213,2.433,.472,.013],[s*.239,2.347,.481,.009],
        [s*.229,2.195,.505,.007],[s*.248,2.06,.504,.004]],brass,5)
      for(let i=0;i<5;i++){
        const x=s*(.238+.009*cos(i*1.079)),y=2.352-i*.077
        filigree.turn(x,.5,[[y-.033,.003],[y,.023],[y+.024,.01]],i===4?brass:bone,7)
      }
    }
    filigree.turn(0,.603,[[2.339,.006],[2.379,.032],[2.417,.017],[2.439,.002]],0x83b4a8,7)
  }else if(lunar){
    // The keeper has a bronze band across his eyes and a divided beard.
    for(const s of sides){
      for(let i=0;i<5;i++){
        const x=s*(.019+i*.033),q=sin(i*2.29+s*.677)
        face.tube([[x,2.137+.016*i,.579-.013*i,.015],[x*.966,2.082+.008*i,.606-.016*i,.037],
          [x*1.152+.021*q,1.955,.568,.052],[x*1.471+.017*q,1.816+.025*q,.521,.043],
          [x*1.346,1.653+.027*i,.488,.022],[x*1.192,1.523+.058*i,.424,.002]],i%2?old:bone,7)
      }
      face.tube([[s*.003,2.117,.625,.024],[s*.073,2.108,.641,.032],
        [s*.129,2.057,.604,.041],[s*.16,1.961,.567,.027],[s*.199,1.914,.526,.002]],bone,7)
      filigree.tube([[0,2.257,.664,.021],[s*.049,2.274,.644,.039],[s*.092,2.288,.606,.051],
        [s*.163,2.316,.549,.039],[s*.224,2.396,.438,.004]],bronze,7)
      filigree.tube([[0,2.233,.675,.012],[s*.064,2.235,.654,.011],
        [s*.163,2.281,.563,.013],[s*.224,2.379,.44,.002]],glint,5)
      for(let i=0;i<3;i++){
        const x=s*(.061+.038*i),z=.649-.027*i,y=2.242+.017*i
        filigree.tube([[x,y,z,.004],[x,y-.032,z+.01,.013],
          [x,y-(i===1?.113:.074),z+.011,.001]],i%2?brass:bone,5)
      }
    }
  }else if(!horn){
    face.tube([[-.137,2.532,.471,.003],[-.081,2.434,.561,.009],
      [-.107,2.376,.558,.013],[-.071,2.33,.604,.011],[-.093,2.296,.607,.002]],silt,4)
  }
  const turn=[.081,-.058,-.102,.017][f]
  stone.append(face,0,.041,.071,turn,shell?.896:1,1,1)
  gilt.append(filigree,0,.041,.071,turn,shell?.896:1,1,1)
}

function crown({stone,gilt},f){
  const halo=(a,r,z,w)=>[sin(a)*r,2.277+cos(a)*r,z,w]
  // A scallop shell behind the eastern votive bursts into flutes. On the
  // other roads the silhouette is made by the cowl and its metal circlet.
  if(f===2){
    stone.surface(0x92a088,48,7,(u,v)=>{
      const a=mix(-1.958,1.958,u),r=.712*v
      const ridge=cos(13*TAU*u)
      return [sin(a)*r*(1+.044*ridge),2.09+cos(a)*r*(1+.068*ridge)+.16*v,
        .016+.051*ridge*v+.091*v*v,.779+.182*ridge]
    })
    for(let i=0;i<13;i++){
      const a=mix(-1.934,1.934,i/12)
      gilt.tube([halo(a,.102,.038,.016),halo(a,.353,.094,.021),
        halo(a,.733,.131,.017),halo(a,.804,.101,.002)],i%3===1?brass:tarn,5)
    }
  }else{
    for(const [r,w] of [[.551,.037],[.625,.014]]){
      const p=[]
      for(let i=0;i<=26;i++)p.push(halo(mix(-2.23,2.23,i/26),r,.017,w))
      gilt.tube(p,f===1?tarn:brass,6)
    }
    if(f===0)for(let i=-5;i<=5;i++){
      const a=.286*i
      gilt.tube([halo(a,.517,.016,.014),halo(a,.626,.038,.033),
        halo(a,i%2===0?.84:.716,.046,.002)],i%2===0?brass:bronze,6)
    }
    else for(const s of sides){
      const p=f===1?[[s*.241,2.411,.146,.127],[s*.421,2.483,.181,.132],
        [s*.589,2.428,.201,.101],[s*.679,2.288,.27,.083],[s*.636,2.111,.307,.061],
        [s*.511,2.13,.35,.031],[s*.475,2.184,.324,.004]]:
        [[s*.283,2.201,.114,.112],[s*.503,2.306,.177,.13],
        [s*.633,2.589,.171,.084],[s*.617,2.811,.099,.041],[s*.497,3.003,.023,.001]]
      stone.tube(p,f===1?bone:old,10)
      for(let i=1;i<p.length-1;i++){
        const [x,y,z,r]=p[i],q=p[i+1]
        gilt.rod([x,y,z],[mix(x,q[0],.169),mix(y,q[1],.169),mix(z,q[2],.169)],r*1.043,i%2?tarn:brass,8,r*.959)
      }
    }
  }
}

// A shallow recess is cut into the back of each waystone. The profile
// narrows with the shoulders and leans forward beneath the stone cowl.
function reverse({stone,gilt},f,hue){
  const rnd=random(733+f*447)
  const rows=[[.499,.399],[.666,.421],[1.329,.437],[1.893,.421],[2.078,.372],
    [2.26,.226],[2.416,.121],[2.528,.016]]
  const back=(x,y)=>-.788+.112*x*x+.206*max(0,y-1.299)**2+.038*max(0,y-1.297)
  const key=(x,y,w=0,d=.014)=>[x,y,back(x,y)-d,w]
  // Recessed face, broken arris and two receding steps.
  stone.surface(glaze(silt,hue,.37),11,rows.length-1,(u,v,i,j)=>{
    const [y,w]=rows[j],x=w*(2*u-1)
    return [x,y,back(x,y),.69+.097*cos(27*u+3*v)+.13*cos(37*v+1.137*u)]
  },true)
  for(const s of sides){
    const edge=(j,t,d)=>{
      const [y,w]=rows[j]
      return key(s*(w+t*.082),y,1,d)
    }
    stone.surface(hue,4,rows.length-1,(u,v,i,j)=>{
      const d=[.007,.039,.026,-.045,-.301][i]+.018*cos(31*v+13*u)
      const p=edge(j,i===4?-1:u,d)
      p[3]=[.51,.93,1,.68,.43][i]*rnd(.739,1.121)
      return p
    },s===1)
    const ridge=rows.map((p,j)=>edge(j,-.146,.018))
    for(let j=1;j<ridge.length;j++)
      gilt.rod(ridge[j-1],ridge[j],rnd(.009,.019),j===3?tarn:bronze,5,rnd(.007,.017))
    for(let i=0;i<6;i++){
      const y=.632+i*.238
      const x=.394*s
      gilt.tube([key(x,y-.037,.003),key(x,y,.026),key(x,y+.049,.001)],i%2?tarn:brass,5)
    }
  }
  const trace=(pts,c,w=.016,d=.031)=>gilt.tube(pts.map(([x,y,r=w])=>key(x,y,r,d)),c,5)
  const orbit=(x,y,r,w,c,start=0,end=TAU)=>{
    const points=[]
    for(let i=0;i<=22;i++){
      const a=mix(start,end,i/22)
      points.push([x+r*sin(a),y+r*cos(a),rnd(.767,1.127)*w])
    }
    trace(points,c)
  }
  if(f===0){
    // The tear of the toll keeper descends from a lid of beaten gold.
    orbit(0,1.667,.284,.023,bronze,-2.47,2.49)
    orbit(0,1.667,.206,.017,brass,.029,5.581)
    for(let i=-6;i<=6;i++){
      const a=.317*i
      const point=(r,w)=>[r*sin(a),1.667+r*cos(a),w]
      trace([point(.215,.008),point(.268,.028),point(i%2?.323:.373,.001)],i%3?bronze:brass)
    }
    for(const s of sides){
      trace([[-.208,1.67,.005],[-.083,1.677+s*.057,.024],[.047,1.683+s*.067,.019],[.221,1.665,.002]],old)
      trace([[s*.336,1.471,.006],[s*.263,1.29,.024],[s*.218,1.021,.029],
        [s*.23,.891,.014],[s*.176,.799,.012],[s*.137,.838,.009],[s*.154,.889,.003]],bronze)
    }
    trace([[.01,1.729,.006],[.009,1.666,.059],[-.009,1.604,.006]],tarn)
    trace([[.014,1.406,.003],[-.039,1.134,.067],[-.019,1.017,.117],[.009,.944,.083],[.013,.924,.012]],0x6c9782,.021,.022)
    trace([[-.027,1.231,.002],[.009,1.04,.019],[.025,.972,.003]],bone,.01,.123)
  }else if(f===1){
    // A line of worn vertebrae and paired ribs, a few broken short.
    for(let i=0;i<9;i++){
      const y=2.143-i*.169
      const x=.037*cos(i*.816)
      const w=.074-.004*i
      stone.tube([key(x,y-.103,.029),key(x,y-.041,w),key(x,y+.008,.041),key(x,y+.082,w*.771)],old,7)
      for(const s of sides){
        const long=.182+.155*sin(i*.429)
        const a=key(x+s*long,y+.039,.031)
        const arch=[key(x,y+.01,w*.687),key(x+s*long*.661,y+.055,.042),a,
          key(x+s*long*.97,y-.027,.018),key(x+s*long*.649,y-.119,.003)]
        if((i===2||i===4)&&s===-1)arch.splice(3)
        stone.tube(arch,i%3?0xc4b295:bone,6,.883)
      }
    }
    orbit(.016,1.611,.173,.014,bronze,1.14,5.316)
    trace([[.021,1.694,.007],[.006,1.587,.048],[-.023,1.442,.009]],brass,.01,.081)
  }else if(f===2){
    // The wake beneath a fluke runs in three bands over the stone.
    for(const s of sides){
      trace([[0,1.226,.019],[s*.049,1.538,.054],[s*.136,1.678,.086],
        [s*.268,1.723,.068],[s*.307,1.838,.037],[s*.298,1.982,.004]],0x7da698)
      trace([[s*.009,1.571,.016],[s*.051,1.729,.033],[s*.233,1.859,.04],
        [s*.296,1.964,.002]],bone)
      for(let i=0;i<3;i++){
        const y=1.311-.198*i
        trace([[s*.014,y-.13,.012],[s*.156,y-.12,.023],[s*.253,y-.039,.031],
          [s*.307,y+.087,.024],[s*.269,y+.15,.017],[s*.199,y+.142,.016],
          [s*.168,y+.086,.018],[s*.193,y+.047,.002]],i===1?bronze:tarn)
      }
    }
    trace([[0,1.991,.006],[0,2.071,.059],[0,2.164,.005]],brass)
  }else{
    // The fractured orb over the stair and a trail of descending stars.
    orbit(0,1.683,.302,.014,bronze,-2.847,2.511)
    orbit(0,1.683,.236,.034,bone,.616,5.483)
    trace([[-.139,1.924,.003],[-.033,1.833,.017],[-.064,1.742,.029],
      [.021,1.637,.023],[-.038,1.478,.006]],brass)
    for(const [x,y,r] of [[0,2.142,.08],[-.119,1.18,.131],[.211,1.271,.071],[.072,.906,.084],[-.138,.754,.053]]){
      trace([[x-r,y,.001],[x,y,r*.31],[x+r,y,.002]],brass)
      trace([[x,y-1.291*r,.002],[x,y,r*.281],[x,y+1.296*r,.002]],bone)
    }
  }
}

export function carveKeeper(parts,{figure:f}){
  const {stone}=parts,rnd=random(421+f*569)
  const hue=[0x787360,0x85765c,0x6c8075,0x9c9788][f]
  const drape=[0x595e4b,0x675547,0x446153,0x6e6861][f]
  // Long buried footing follows the sloping last ascent. Dress erosion
  // into the stone edges themselves. The posts have no floating plinth.
  const courses=[[-1.18,.91,.23],[.132,.878,.61],[.193,.839,.94],[.239,.751,.98],
    [.296,.693,.61],[.377,.668,.91],[.42,.764,.762],[.462,.791],[.522,.759,1.02],[.537,.028,.858]]
  stone.turn(0,0,courses,hue,11,.25,(p,a,j)=>{
    const worn=.98+.019*cos(3*a+j*.323)+.028*sin(7*a-j*.916)
    p[0]*=worn
    p[1]+=.011*sin(3*a+j)
    p[2]*=worn
    p[3]*=.813+.167*cos(a*5-.279*j)
    return p
  })
  for(let i=0;i<7;i++){
    const a=i*.938+f*.794
    const x=.763*sin(a),z=.817*cos(a),h=rnd(.104,.376),r=rnd(.124,.279)
    stone.turn(x,z,[[-.786,r*1.037,.4],[h*.397,r*1.175,.715],[h,r*.636,.88],[h+.016,.011,1]],
      i%3===0?green:hue,6,a,(p,t)=>{p[1]+=r*sin(t*2)*.219;return p})
  }
  stone.turn(0,-.147,[[.491,.61,.61],[.786,.561,.71],[1.452,.531,.86],
    [2.027,.434,.72],[2.401,.291,.74],[2.629,.201,.66],[2.751,.029,.891]],silt,9,.32)
  const cloak=[[.507,.724,.59],[.594,.688,.87],[.767,.624,.91],[1.112,.483,.78],
    [1.411,.493,.812],[1.666,.573,.916],[1.824,.606,1.01],[1.943,.469,.88],
    [2.046,.296,.77]]
  stone.turn(0,.03,cloak,drape,34,.03,(p,a,j)=>{
    const r=1+.121*cos(9*a+j*.24)+.071*sin(13*a+f*.94-j*.279)
    p[0]*=r
    p[2]*=r*.803
    p[1]-=.12*cos(a)*smooth(3,6,j)
    p[3]*=1.534*r-.537
    return p
  })
  const veil=[[1.508,.509,.78,.414],[1.794,.574,1.01,.492],[2.061,.419,.92,.499],
    [2.383,.373,.861,.498],[2.543,.326,.944,.489],[2.662,.241,.893,.406],
    [2.761,.116,.831,.322],[2.803,.021,.69,.067]]
  const splits=[.266,.501,.784,.896,.781,.413,.049,0]
  const fold=(a,j)=>{
    const [h,r,v,b]=veil[j]
    const g=1+.068*sin(a*8-.317*j)+.031*cos(a*3+j*.89)+f*.011
    return [sin(a)*r*g,h+.049*cos(a*3)*smooth(4,1,j)+.044*smooth(3,5,j),.209+cos(a)*b*g,v*(1.69*g-.733)]
  }
  stone.surface(hue,28,veil.length-1,(u,v,i,j)=>fold(mix(splits[j],TAU-splits[j],u),j))
  stone.turn(0,.269,[[1.681,.204],[2.051,.294],[2.438,.336],[2.654,.176]],dark,13)
  for(const s of sides){
    const edge=veil.map((v,j)=>{
      const p=fold(s*splits[j],j)
      return [p[0],p[1],p[2],.036]
    })
    stone.tube(edge,old,6)
    for(let i=0;i<3;i++){
      const a=s*(.197+i*.091)
      stone.tube([[a*.94,1.797,.473,.059],[a,1.581,.498,.057],
        [a*1.086,1.216,.447,.043],[a*1.032,.883,.391,.019],[a*.781,.626,.472,.003]],hue,5)
    }
    const x=f%2===0?.049:-.033
    const arm=[[s*.363,1.799,.203,.198],[s*.446,1.658,.281,.186],
      [s*.479,1.323,.383,.161],[s*.419,1.145,.479,.174],
      [s*.331,1.134,.604,.16],[s*.271,1.212,.657,.156],[s*.239,1.215,.678,.133]]
    stone.tube(arm,hue,12,.92,(p,a,j)=>{
      const fold=1+.11*cos(5*a-.516*j)
      for(let k=0;k<3;k++)p[k]=arm[j][k]+(p[k]-arm[j][k])*fold
      p[3]*=1.83*fold-.853
      return p
    })
    // Hands support the brazier, fingers wrapping onto the front rim.
    stone.tube([[s*.272,1.171,.624,.067],[x+s*.211,1.21,.702,.084],
      [x+s*.137,1.241,.797,.063],[x+s*.106,1.248,.825,.038]],old,8)
    for(let i=0;i<4;i++){
      const h=1.16+i*.037
      const gap=.043-.022*sin(PI*i/3)
      stone.tube([[x+s*.205,h,.747,.023],[x+s*.141,h+.018,.832,.024],
        [x+s*.081,h+.02,.891,.019],[x+s*gap,h+.008,.901,.014],[x+s*gap,h-.003,.895,.004]],i%2?old:bone,6)
    }
    stone.tube([[x+s*.239,1.191,.738,.036],[x+s*.187,1.24,.834,.031],
      [x+s*.134,1.303,.862,.026],[x+s*.112,1.316,.842,.011]],bone,7)
    for(let i=0;i<3;i++){
      const b=i*.037
      const vine=[[s*(.481+b),1.615,.398,.032],[s*(.463+b),1.337,.527,.041],
        [s*(.421+b),1.131,.546,.037],[s*(.369+b),.891,.391,.016],[s*.314,.701,.346,.002]]
      stone.tube(vine,i===2?green:hue,5)
    }
  }
  reverse(parts,f,hue)
  features(parts,f)
  crown(parts,f)
  lamp(parts,f)
  // Warm reflected light dies away before reaching the forehead.
  const {p,c}=stone
  for(let i=0;i<p.length;i+=3){
    const r=p[i]*p[i]+(p[i+1]-1.53)**2+(p[i+2]-.769)**2
    const w=.0041/((.104+r)**2)
    c[i]+=w;c[i+1]+=.318*w;c[i+2]+=.049*w
  }
}
