import {Carving} from '../carve.js'
import {mix,random,TAU,smooth} from '../land.js'

const {sin,cos,atan2,abs,pow,max,PI}=Math
const sides=[-1,1]
const bone=0xc5b191,age=0x91866b,flint=0x5a574c,ash=0x796e5f
const deep=0x201c1a,brass=0xb47d42,stain=0x586456,iron=0x3e362d,black=0x171616

// There is no living keeper of the road. Each effigy holds a small copy
// of the toll bell. Carve the figures in a local frame facing +Z, then
// incline each toward the road and sink its footing into its own hillside.
export function cutPilgrims({grade,stump,keep,veil,metal,fine,amber,wall,rib}){
  const rnd=random(413746)
  for(const f of sides)for(const s of sides){
    const x=s*(7.05+(s===f?.08:-.08)),z=f*(3.21+.1*s)
    const h=grade(x,z)
    const foot=max(h+.81,grade(s*5.87,z)+1.41)
    const yaw=atan2(-s*(f===1?.686:.54),f*.849)+rnd(-.073,.08)
    const k=(f===-1?1.065:.953)*(s>0?.971:1.018)
    const cut=new Carving(),edge=new Carving(),gilt=new Carving(),wire=new Carving(),fire=new Carving()
    const pale=f>0?0xa38f6e:0xc1b090
    // Stacked octagonal stone with a deep undercut at the plinth.
    const plinth=new Carving()
    plinth.turn(0,0,[[-2.43,1.438,.31],[-.74,1.35,.68],[-.62,1.32,.88],
      [-.553,1.141,.52],[-.361,1.14,.61],[-.238,1.26],[ -.159,1.355,.73],
      [-.051,1.35,.95],[.012,1.273,1.11],[.018,.01,.8]],ash,9,.341)
    wall.append(plinth,x,foot,z,yaw)
    stump(x,foot-2.43,z,1.35,2.58+5.35*k)
    for(const a of [-.72,0,.72]){
      const tx=x+1.24*sin(yaw+a),tz=z+1.24*cos(yaw+a)
      rib.turn(tx,tz,[[foot-1.31,.254,.38],[foot-.72,.194,.87],[foot-.68,.24,1.13],[foot-.58,.18],[foot-.53,.108]],age,8,.2)
    }
    // Skirt folds are cut all the way through the profile. The high knee
    // pulls its own set of ridges diagonally across the shin.
    const stand=s*f
    const robe=[[.015,.983,.49],[.066,.949,.93],[.181,.849,.85],
      [.416,.777,.74],[1.046,.724,.91],[1.522,.655,.96],[2.117,.581,.8],
      [2.59,.574,.73],[2.916,.594,.84],[3.347,.694,1],[3.737,.811,.91],
      [4.02,.639,.69],[4.188,.19,.33]]
    const pleat=(a,j)=>{
      const [y,r,v]=robe[j]
      const p=a+.151*stand*sin(y*1.27)+.111*sin(a*4-y*.85)
      const peak=sin(p*11+.42*sin(p*5))*.68+.32*cos(p*7+.63*y)
      const high=pow(max(0,cos(a-stand*.521)),18)*smooth(.18,1.33,y)*smooth(2.47,1.517,y)
      const low=.122*cos(5*p)*smooth(.596,0,y)
      const shade=v*(.832+.259*peak+.109*cos(p*4))
      const radius=r+.116*peak+.077*cos(p*4)+.113*high+low
      return [sin(a)*radius+.067*stand*sin(y*2.291),y+low*.22,
        cos(a)*radius*.772+.121*high-.026*y,shade]
    }
    cut.surface(ash,42,robe.length-1,(u,v,i,j)=>pleat(u*TAU,j))
    for(let i=0;i<9;i++){
      const a=i*TAU/9+.08
      const points=[]
      for(let j=1;j<8;j++){
        const p=pleat(a+.158*sin(j*.613)*stand,j)
        points.push([p[0],p[1],p[2],.039-.017*sin(j*.71)])
      }
      edge.tube(points,i%3===1?age:flint,4,1)
    }
    // The cope falls over the shoulders and opens below the crossed arms.
    const cloak=[[1.046,.91,.61],[1.589,.914,.81],[2.232,.84,.76],
      [2.872,.91,.91],[3.318,1.049,.93],[3.748,1.136,1.02],
      [3.939,1.041,.86],[4.097,.679,.79],[4.162,.369,.62]]
    cut.surface(age,35,cloak.length-1,(u,v,i,j)=>{
      const [y,r,value]=cloak[j]
      const split=mix(.101,1.139,smooth(4.08,1.34,y))
      const a=mix(split,TAU-split,u)
      const n=cos(a*13+.61*y)+.36*sin(a*8-y)
      const t=.931+.089*n
      return [r*t*sin(a),y-(.193+.105*sin(a*7))*smooth(2.2,1.151,y),
        r*.622*cos(a)*t-.061,value*t*(.93+.191*n)]
    })
    // A single hanging lantern between the forearms. Dark cut-outs and
    // turned collars frame the luminous resin. The loop is in the palms.
    const lampX=.109*stand,lampZ=1.307,low=1.185+.073*s
    const lamp=(y,r,v=1)=>[y+low,r,v]
    gilt.turn(lampX,lampZ,[lamp(-.194,.014),lamp(-.139,.091),lamp(-.055,.126),
      lamp(.061,.313,.81),lamp(.115,.379,1.09),lamp(.203,.367),lamp(.216,.201,.47)],stain,8,.3927)
    gilt.turn(lampX,lampZ,[lamp(.93,.372,.64),lamp(.996,.454),lamp(1.065,.379),
      lamp(1.224,.22,.89),lamp(1.411,.147),lamp(1.45,.044,.46)],stain,8,.3927)
    fire.turn(lampX,lampZ,[lamp(.178,.226,.46),lamp(.289,.287,.74),
      lamp(.637,.303,1.14),lamp(.76,.308,1.01),lamp(.947,.281,.56),
      lamp(.992,.148,.37)],0xffba52,8,.3927,(p,a,j)=>{
        p[3]*=.89+.26*sin(3*a+j*.19)
        return p
      })
    for(let i=0;i<8;i++){
      const a=TAU*(i+.5)/8,pt=(y,r,q)=>[lampX+r*sin(a),low+y,lampZ+r*cos(a),q]
      gilt.tube([pt(.183,.324,.046),pt(.33,.341,.026),pt(.82,.35,.021),pt(.983,.343,.049)],iron,5)
      for(const d of sides)wire.tube([pt(.552,.346,.015),pt(.801,.349,.023),
        [lampX+.344*sin(a+.394*d),low+.922,lampZ+.344*cos(a+.394*d),.014]],brass,4)
    }
    for(const [y,r] of [[.145,.377],[1.023,.43],[1.246,.22]]){
      const p=[]
      for(let i=0;i<=8;i++)p.push([lampX+r*sin(TAU*(i+.5)/8),low+y,lampZ+r*cos(TAU*(i+.5)/8),.028])
      wire.tube(p,brass,5)
    }
    const hook=[]
    for(let i=0;i<=15;i++)hook.push([lampX+.205*sin(TAU*i/15),low+1.571+.251*cos(TAU*i/15),lampZ,.046])
    gilt.tube(hook,brass,6)

    // A cast-iron stay runs to the lamp from the carved hem. It keeps
    // the lamp readable in profile as the rider passes under the bell.
    gilt.tube([[0,.817,.526,.088],[lampX,.998,.828,.067],[lampX,low-.108,1.054,.045],
      [lampX,low-.112,1.291,.051],[lampX,low-.031,1.311,.069]],iron,7)
    wire.tube([[lampX,low+.204,1.204,.031],[lampX,low+.211,.951,.036],
      [lampX,low+.146,.82,.035],[lampX,low-.062,.816,.024],
      [lampX,low-.084,.925,.011]],brass,6)
    // Stone gauntlets curve around the lifting eye. The wide lower edges
    // of both sleeves are caught at the elbows in heavy triangular folds.
    for(const a of sides){
      const palm=lampX+a*.184,high=low+1.714+(a===stand?.052:-.051)
      const arm=[[a*.703,3.763,.091,.399,.81],[a*.916,3.543,.207,.382,.97],[a*.924,3.077,.327,.356,.87],
        [a*.87,2.711,.558,.361,.84],[a*.761,2.611,.736,.338,.68],
        [a*.629,2.766,.936,.307,.88],[mix(a*.52,palm,.35),high-.141,1.069,.339,.92],
        [mix(a*.489,palm,.432),high-.099,1.143,.341,1],[mix(a*.484,palm,.477),high-.082,1.161,.139,.42]]
      cut.tube(arm,age,16,1,(p,ang,j)=>{
        const g=1+.144*sin(ang*5+j*.434)
        for(let v=0;v<3;v++)p[v]=arm[j][v]+(p[v]-arm[j][v])*g
        p[3]*=g
        return p
      })
      cut.tube([[mix(a*.531,palm,.343),high-.12,1.071,.149],[palm+a*.064,high-.04,1.216,.116],
        [palm,high,1.3,.147],[palm-a*.084,high+.047,1.309,.139]],pale,9)
      for(let n=0;n<4;n++){
        const u=palm+a*(n*.052-.092),lift=high+.096-.022*abs(n-1)
        edge.tube([[u,lift,1.283,.038],[u-a*.036,lift+.043,1.365,.044],
          [u-a*.085,lift-.017,1.44,.042],[u-a*.139,lift-.119,1.419,.031],
          [u-a*.146,lift-.17,1.392,.004]],bone,5)
      }
      edge.tube([[palm+a*.126,high-.066,1.243,.056],[palm+a*.047,high-.077,1.37,.063],
        [palm-a*.057,high-.099,1.391,.038],[palm-a*.114,high-.041,1.419,.01]],age,6)
      for(let j=0;j<3;j++){
        const d=.074*j
        const ps=[[a*(.973-d),3.34,.519,.09],[a*(1.115-d),2.82,.522,.08],
          [a*(.862-d),2.133+.11*j,.591,.069],[a*(.682-d),1.825+.212*j,.488,.038],[a*.627,1.717+.154*j,.398,.004]]
        edge.tube(ps,j===0?age:ash,5)
      }
    }
    // Deep cowl with a rolled, scalloped opening. The inner silhouette
    // remains in shadow behind a long beaked ivory mask.
    const hood=[[3.426,.91,.84,-.05,.577],[3.785,.893,.92,0,.638],[4.031,.79,.81,.013,.685],
      [4.284,.686,1,.076,.651],[4.671,.629,1,.113,.666],[4.987,.561,.92,.122,.673],
      [5.175,.365,.93,.063,.589],[5.274,.186,.87,-.061,.391],[5.326,.011,.86,-.221,.024]]
    const cow=(a,j)=>{
      const [y,r,v,d,zr]=hood[j]
      const folds=.098*sin(a*10+y*2)+.081*cos(a*4-y*.51)
      return [(r*(1+folds))*sin(a),y+.083*cos(a*3)*smooth(4.73,3.44,y),
        d+(1+.63*folds)*zr*cos(a),v*(.91+1.4*folds)]
    }
    const openings=[.196,.454,.619,.811,.847,.717,.328,.041,0]
    cut.surface(ash,30,hood.length-1,(u,v,i,j)=>cow(mix(openings[j],TAU-openings[j],u),j))
    for(const a of sides){
      const trim=hood.map((_,j)=>{
        const [x,y,z]=cow(a*openings[j],j)
        return [x,y,z,.054+.019*sin(.684*j)]
      })
      cut.tube(trim,pale,7)
      for(let i=0;i<3;i++)edge.tube([[a*(.793-.061*i),4.03,.368,.049],
        [a*(.62-.058*i),3.712,.528,.063],[a*.241,3.462+.082*i,.672,.047],
        [a*-.197,3.353+.082*i,.601,.008]],i===0?age:flint,5)
    }
    cut.turn(0,.263,[[3.568,.11,.44],[3.94,.419,.52],[4.44,.505,.62],[4.826,.478,.47],[5.121,.262,.47],[5.183,.01]],deep,14)
    const lift=f>0?.017:-.052
    // Different masks survive on the moor side. The front pair have an
    // aquiline ridge and fangs. Behind, the jaw is long and sealed.
    const face=new Carving()
    face.turn(0,0,[[3.856,.051,.51,0,.718,.113],[3.963,.179,.74,0,.737,.162],
      [4.174,.207,.91,0,.721,.211],[4.311,.291,.81,0,.694,.183],
      [4.397,.337,.97,0,.674,.227],[4.587,.313,.71,0,.632,.206],
      [4.741,.372,1.02,0,.601,.258],[4.893,.296,.93,0,.559,.238],
      [4.991,.041,.71,0,.523,.131]],pale,18,.02,(p,a,j)=>{
        p[2]+=.043*cos(3*a+.201)*smooth(4.93,4.11,p[1])
        p[3]*=.913+.116*cos(6*a)
        return p
      })
    for(const a of sides){
      const points=[[a*.019,4.657,.859,.044],[a*.12,4.716,.886,.065],
        [a*.267,4.79,.782,.062],[a*.384,4.924,.724,.008]]
      face.tube(points,bone,6)
      // Slanted sockets and their knife-thin lower ledges.
      face.surface(black,10,3,(u,v)=>{
        const k=sin(PI*u),b=mix(.032,.329,u)
        return [a*b,4.566+.136*u+(.148*v-.085)*k,.926-.183*pow(u,1.77)-.028*k*sin(v*PI),.57]
      },a<0)
      face.tube([[a*.042,4.549,.924,.027],[a*.141,4.501,.903,.047],
        [a*.263,4.538,.831,.041],[a*.343,4.676,.719,.012]],age,5)
      face.tube([[a*.317,4.508,.723,.087],[a*.304,4.383,.829,.071],
        [a*.202,4.231,.896,.059],[a*.154,3.987,.885,.032],[a*.112,3.839,.851,.004]],bone,6)
      if(f<0)for(let i=0;i<3;i++)face.tube([[a*(.081+i*.047),4.153,.932,.027],
        [a*(.067+i*.051),4.054,.976,.033],[a*(.053+i*.048),3.912+.055*i,.941,.001]],bone,5)
    }
    face.tube([[0,4.841,.797,.026],[0,4.681,.891,.073],[0,4.433,.956,.104],
      [0,4.321,1.057,.117],[0,4.17,f<0?1.181:1.099,.081],[0,4.018,f<0?1.153:1.084,.025],
      [0,3.941,f<0?1.094:1.035,.002]],bone,8)
    face.tube([[0,4.103,.954,.016],[-.026,3.963,.933,.076],[-.01,3.814,.888,.019]],flint,6)
    cut.append(face,0,lift,0,.059*stand)
    // The beaten-brass nimbus is scarred, with rays missing on the
    // downhill side and antler-like stone ears emerging behind the hood.
    for(const [r,w] of [[.925,.071],[1.035,.022]]){
      const path=[]
      for(let i=0;i<=24;i++){
        const a=mix(-1.913,1.916,i/24)
        path.push([r*sin(a),4.574+r*cos(a),-.114,w])
      }
      gilt.tube(path,stain,6)
    }
    for(let i=-7;i<=7;i++){
      if((s*f<0&&i===-3)||(f>0&&i===4))continue
      const a=.211*i,pt=(r,w)=>[r*sin(a),4.574+r*cos(a),-.107,w]
      gilt.tube([pt(.871,.023),pt(.992,.064),pt(1.114,.038),pt(i%2?.03+rnd(1.31,1.59):1.246,.001)],i%2===0?stain:brass,5)
    }
    for(const a of sides){
      const h=stand===a?1:.743
      const points=[[a*.381,4.511,.169,.169],[a*.679,4.663,.156,.166],[a*.879,4.889,.143,.124],
        [a*.946,5.121,.068,.097],[a*.831,5.413,-.003,.069],[a*.801,4.66+h*.95,-.055,.009]]
      cut.tube(points,flint,8)
      edge.tube([[a*.771,4.764,.139,.091],[a*1.051,4.846,.162,.066],
        [a*1.179,5.08,.122,.047],[a*1.129,5.361,.093,.003]],age,6)
    }
    // Warm bounce from the lantern is confined to the underside of the
    // projecting hands and lee of the robe. The hood stays deeply shaded.
    for(const part of [cut,edge]){
      const {p,c}=part
      for(let j=0;j<p.length;j+=3){
        const x=p[j]-lampX,y=p[j+1]-low-.55,z=p[j+2]-lampZ
        const w=.0137/((.16+x*x+y*y+.73*z*z)**2)
        c[j]+=w
        c[j+1]+=.321*w
        c[j+2]+=.079*w
      }
    }
    for(const [where,what] of [[keep,cut],[veil,edge],[metal,gilt],[fine,wire],[amber,fire]])
      where.append(what,x,foot,z,yaw,k)
  }

  // The only faces visible from under the arch are the two hounds on
  // its inner piers. A blind socket and an open jaw form deep relief.
  for(const s of sides){
    const head=new Carving(),lines=new Carving(),ironwork=new Carving()
    const form=[[1.266,.021,.72],[1.396,.258,.83],[1.52,.361,.88],[1.886,.31,.71],
      [2.22,.489,.93],[2.77,.627,.98],[3.128,.497,1.11],[3.481,.28,.87],[3.781,.019,.98]]
    head.turn(0,-.156,form,flint,15,.15,(p,a,j)=>{
      p[2]=(p[2]+.156)*.286-.089
      p[3]*=.84+.132*cos(a*5)
      return p
    })
    for(const f of sides){
      const path=form.map(([y,r])=>[f*r,y,.036,.048])
      head.tube(path,age,7)
      head.tube(path.map(([u,y,z])=>[u*.851,y-.026,z+.028,.023]),deep,5)
      // Upright ears and crown of turned horns.
      head.tube([[f*.191,2.86,.076,.112],[f*.337,3.018,.113,.163],
        [f*.398,3.211,.144,.134],[f*.426,3.394,.077,.053],[f*.412,3.469,.026,.004]],age,8)
      lines.tube([[f*.274,3.04,.219,.029],[f*.36,3.115,.254,.06],
        [f*.401,3.331,.163,.009]],deep,6)
      head.tube([[f*.312,2.917,.031,.154],[f*.517,3.067,.103,.137],
        [f*.641,3.284,.122,.113],[f*.666,3.543,.119,.071],
        [f*.59,3.76,.082,.042],[f*.413,3.893,.094,.003]],ash,8)
      lines.tube([[f*.581,3.164,.119,.056],[f*.751,3.297,.111,.04],
        [f*.826,3.496,.049,.004]],age,6)
      for(let i=0;i<4;i++){
        const v=.213*i
        const fan=[[f*(.191+.141*v),2.949-.231*i,.086,.14-.01*i],
          [f*(.42+.041*v),2.884-.201*i,.203,.122],
          [f*(.56-.036*i),2.787-.193*i,.163,.069],
          [f*(.594-.058*i),2.511-.124*i,.113,.009]]
        head.tube(fan,i%2===0?ash:age,7)
        lines.tube(fan.map(([x,y,z,r])=>[x*.93,y+.024,z+.84*r,r*.263]),age,5)
      }
      ironwork.tube([[f*.016,1.437,.081,.029],[f*.163,1.513,.109,.029],
        [f*.261,1.715,.091,.022],[f*.168,1.857,.126,.022],
        [f*.057,1.841,.15,.019],[f*.101,1.759,.164,.004]],brass,5)
    }
    head.turn(0,.119,[[1.984,.083,.65],[2.071,.15,.84],[2.211,.221,.82],
      [2.482,.26,.76],[2.614,.327,.86],[2.821,.359,.93],[3.037,.312,.94],[3.132,.211],[3.257,.061]],ash,16,.02,
      (p,a)=>{p[2]=.121+(p[2]-.119)*.629;p[3]*=.9+.094*sin(4*a);return p})
    head.turn(0,.303,[[2.032,.037,.51],[2.133,.199,.58],[2.389,.224,.51],[2.519,.062,.71]],deep,12,0,
      p=>{p[2]=.208+(p[2]-.303)*.419;return p})
    head.tube([[0,2.693,.237,.134],[0,2.618,.309,.15],[0,2.537,.409,.142],
      [0,2.466,.441,.097],[0,2.429,.439,.016]],age,9)
    head.tube([[-.113,2.527,.46,.021],[0,2.46,.493,.088],[.113,2.527,.46,.022]],deep,7)
    head.tube([[-.217,2.281,.179,.048],[-.142,2.076,.267,.069],
      [0,2.031,.327,.079],[.142,2.076,.267,.069],[.217,2.281,.179,.048]],age,8)
    for(const f of sides){
      head.tube([[f*.016,2.746,.278,.062],[f*.114,2.806,.302,.087],
        [f*.224,2.877,.276,.071],[f*.383,2.914,.167,.009]],age,7)
      lines.tube([[f*.058,2.667,.341,.019],[f*.154,2.681,.331,.043],
        [f*.262,2.753,.261,.004]],black,7)
      ironwork.tube([[f*.151,2.71,.366,.014],[f*.151,2.667,.37,.011],
        [f*.151,2.642,.369,.001]],brass,5)
      head.tube([[f*.286,2.72,.156,.051],[f*.239,2.607,.247,.109],
        [f*.169,2.493,.326,.073],[f*.151,2.426,.403,.076],
        [f*.046,2.417,.439,.057]],age,7)
      for(let i=0;i<3;i++){
        const a=f*(.064+i*.048)
        lines.tube([[a,2.426,.451-i*.023,.023],[a,2.373,.458-i*.021,.025],
          [a*.79,2.319-.06*i,.417-i*.023,.001]],bone,5)
        lines.tube([[a,2.018+.021*i,.368,.032],[a*.954,2.127+.052*i,.348,.003]],age,6)
      }
      lines.tube([[f*.078,2.039,.303,.059],[f*.121,1.926,.257,.042],
        [f*.07,1.751,.176,.002]],ash,5)
    }
    const yaw=-s*PI*.5
    keep.append(head,s*5.726,0,0,yaw)
    veil.append(lines,s*5.726,0,0,yaw)
    fine.append(ironwork,s*5.726,0,0,yaw)
    stump(s*5.681,1.264,0,.522,2.649)
  }
}
