import {smooth,mix,TAU,PI} from '../land.js'
import {ash,bronze,copper,iron,leaf,rust,seq,stroke,riven,bead,bell,sample} from './procession-chisel.js'
const {sin,cos}=Math

function arm(o,side,elbow,end,token) {
  const {knight,fallen,mass,border,gilt,stone,cloth}=o
  const [x,y,w]=elbow,[u,v,d]=end
  const sleeve=[
    [side*1.491,9.74,1.073,.697,.731,1.14],[side*2.299,9.439,1.31,1.17,.97,1.12],
    [side*2.619,8.792,1.47,fallen?.884:1.05,.781,1.08],
    [mix(side*2.619,x,.77),mix(8.792,y,.77),mix(1.476,w,.77),.939,.741,1.136],
    [x,y,w,fallen?.694:.843,.813,1.042]
  ]
  riven(mass,stone,cloth,sleeve,13,3)
  const line=[
    [x,y-.439,w-.297,.516,.527,1.114],[x,y,w,.927,.711,1.052],
    [mix(x,u,.214),mix(y,v,.214),mix(w,d,.214),.814,.861,1.223],
    [mix(x,u,.551),mix(y,v,.551),mix(w,d,.551),.711,.834,1.022],
    [mix(x,u,.791),mix(y,v,.791),mix(w,d,.791),.59,.916,1.08],[u,v,d,.446,.89,.92]
  ]
  riven(mass,knight?stone:cloth,iron,line,13,2)
  const cut=(t,l=1)=>{
    const [a,b,c,r]=sample(line,t)
    return [a,b,c,l*r,.911]
  }
  // A relief of turned cuffs, grooved on the side facing the road.
  border.tube([cut(.587,1.21),cut(.717,1.163),cut(.838,1.212),cut(.921,1.08)],knight?iron:stone,12)
  for(const t of [.59,.823,.877]){
    const row=[cut(t-.023,1.24),cut(t,1.32),cut(t+.039,1.232)]
    gilt.tube(row,t>.65?bronze:copper,11)
  }
  if(token){
    // Long descending sleeve, pulled in near the wrist. The hem doubles
    // back beneath the elbow and is cut on both faces.
    const drop=knight?2.383:fallen?1.674:4.207
    const hang=(u,k)=>{
      const a=.249+u*.619
      const [xx,yy,zz,r]=cut(a)
      const pull=drop*(1-.638*u+.202*sin(5.821*u))
      const fold=.121*sin(22.428*u-1.164*k)+.091*sin(18.27*u+1.463*k)
      return [xx+side*(r*.898+fold+.353*k),yy-pull*k,zz-k*(.741+.491*k),.688+fold-.174*k+.137*sin(16.811*u)]
    }
    mass.surface(cloth,18,9,hang,side<0)
    for(const t of [0,1]){
      const seam=seq(11,a=>[...hang(t,a).slice(0,3),.077-.031*a])
      border.tube(seam,stone,4)
    }
    gilt.tube(seq(21,a=>[...hang(a,.942).slice(0,3),.047]),bronze,4)
  }
}

function grip(o,side,p,scale=1) {
  const {mass,border,gilt}=o
  const [x,y,z]=p
  const where=(u,v,d)=>[x+u*side*scale,y+v*scale,z+d*scale]
  riven(mass,ash,iron,[
    [...where(.42,-.12,-1.153),.379,.73,1.021],[...where(.422,.017,-.741),.481,.859,1.13],
    [...where(.411,.065,-.362),.576,.821,1.013],[...where(.382,.014,-.057),.537,.856,.742],
    [...where(.313,0,.068),.231,.799,.929]
  ],10,2,.039)
  for(let j=0;j<4;j++){
    const v=.418-j*.268,l=1-.071*j
    const points=[
      [...where(.431,v,-.256),.178*l,.913],[...where(.479*l,v,.061),.184*l,.969],
      [...where(.319*l,v-.061,.337*l),.161*l,.847],[...where(-.031,v-.077,.391*l),.146*l,.871],
      [...where(-.278*l,v-.082,.273*l),.117*l,.683],[...where(-.32*l,v-.08,.127*l),.039*l,.621]
    ]
    stroke(border,points,ash,7,2)
    if(j%2===0)bead(gilt,where(.394*l,v-.044,.276*l),.081,.113,.073,bronze,6,4)
  }
  stroke(border,[
    [...where(.319,.226,-.582),.197,.91],[...where(-.128,.478,-.298),.213,.874],
    [...where(-.274,.563,.07),.191,.889],[...where(-.232,.487,.283),.169,.841],
    [...where(.024,.383,.384),.142,.679],[...where(.129,.279,.396),.046,.592]
  ],ash,8,2)
}

function sword(o) {
  const {mass,gilt,border}=o
  // A long blade with one sharp missing bite. The point lies buried at
  // a different angle below it, leaving sky between the severed edges.
  const p=(u,y,v)=>[.697+.111*(8.417-y)+u,y,5.429+.104*(8.417-y)+v]
  border.tube([[...p(0,6.617,0),.231],[...p(0,9.296,0),.219]],iron,10)
  for(let i=0;i<8;i++){
    const h=6.72+.344*i
    gilt.tube([[...p(0,h,0),.26],[...p(0,h+.064,0),.268]],bronze,8)
  }
  const blade=(q,y,k)=>p(q,y,q*.119+k)
  const lip=[-1,-.467,-.227,0,.227,.467,1]
  for(let part=0;part<2;part++){
    const notch=[3.26,3.579,3.52,4.091,3.815,4.376,4.571]
    mass.surface(0xa7a896,12,6,(u,t,i,j)=>{
      const k=i<=6?i:12-i,side=i<=6?1:-1
      const breadth=(part?.39:.489)+.094*smooth(.681,1,t)
      const h=part?mix(-.662,notch[k]-1.077,t):mix(notch[k],6.582,t)
      const step=[0,.096,.111,.182,.111,.096,0][k]
      return [...blade(breadth*lip[k]+(part?.216*(1-t):0),h,step*side),.671+.278*(k%2)]
    })
    const a=part?.231:4.036,b=part?2.761:6.44
    gilt.rod(blade(part?.141:0,a,.182),blade(0,b,.182),.046,bronze,4)
  }
  for(const side of [-1,1]){
    const arc=seq(13,t=>{
      const u=side*(.096+2.091*t)
      return [...p(u,6.698+.297*sin(t*4.718)-.482*t*t,.176*u),.034+.26*(1-t)+.104*bell((t-.832)/.163),.929]
    })
    gilt.tube(arc,bronze,8)
    const tip=seq(11,t=>[...p(side*(.361+1.24*t),6.864+.433*sin(t*PI),.087),.137*(1-t)+.016])
    gilt.tube(tip,leaf,5)
  }
  bead(gilt,p(0,9.376,0),.43,.592,.424,bronze,10,6)
  bead(gilt,p(0,9.734,0),.287,.417,.274,copper)
  bead(gilt,p(0,6.678,0),.576,.591,.357,bronze)
  for(const d of [-.317,.317])bead(gilt,p(0,6.699,d),.261,.407,.121,rust,7,5)
}

function censer(o) {
  const {gilt}=o
  const p=(x,y,z)=>[-2.53+x+.092*(y-4.349),y,6.948+z-.163*(y-4.349)]
  // Three slack chains. Each bears one third of the load of an
  // onion-domed thurible, with dark seams between the repoussé ribs.
  gilt.tube(seq(19,t=>[...p(.404*sin(TAU*t),9.166+.697*cos(TAU*t),.164*sin(TAU*t)),.098]),bronze,6)
  for(let j=0;j<3;j++){
    const a=j*TAU/3+.32
    const line=t=>{
      const d=.191+.874*t+.102*sin(PI*t)
      return p(sin(a)*d,8.661-4.218*t,cos(a)*d)
    }
    gilt.tube(seq(9,t=>[...line(t),.079,.909]),bronze,5)
    for(let i=0;i<11;i++){
      const q=a+(i%2?.219:PI*.57)
      const pts=seq(7,t=>{
        const [x,y,z]=line((i+.497+.614*cos(TAU*t))/11)
        const u=.122*sin(TAU*t)
        return [x+u*sin(q),y,z+u*cos(q),.048,.973]
      })
      gilt.tube(pts,i%4?bronze:leaf,4)
    }
  }
  const bowl=[[2.531,.048,.722],[2.947,.259,.841],[3.11,.301,.871],[3.217,.531,.651],
    [3.489,.724,.771],[3.9,.993,.662],[4.071,1.171,.928],[4.277,1.178,.888],
    [4.403,1.064,.738],[4.644,.861,.916],[4.841,.681,.967],[5.067,.538,.711],
    [5.316,.311,.899],[5.589,.254,.829],[5.936,.041,.926]]
  gilt.surface(bronze,24,bowl.length-1,(u,t,i,j)=>{
    const [y,r,k]=bowl[j],a=TAU*u
    const z=r*(1+.063*cos(12*a))
    return [...p(z*sin(a),y,z*cos(a)),k*(.691+.233*cos(12*a)),u,t,j>8?iron:bronze]
  })
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    gilt.tube(bowl.slice(3,-1).map(([y,r])=>[...p(1.079*r*sin(a),y,1.079*r*cos(a)),.061,.934]),leaf,4)
  }
  for(const v of [5,7,9,11]){
    const [y,r]=bowl[v]
    gilt.tube(seq(22,t=>[...p(r*sin(TAU*t),y,r*cos(TAU*t)),.079]),v%4===1?bronze:leaf,5)
  }
}

export function offerings(o) {
  const {knight,fallen,s}=o
  if(fallen) {
    for(const k of [-1,1]){
      arm(o,k,[k*2.479,6.439,2.89],[k*.686,7.91,5.12],false)
      riven(o.mass,ash,iron,[
        [k*.626,7.738,5.047,.422,.641,1.116],[k*.426,8.339,5.231,.51,.877,.931],
        [k*.34,8.927,5.36,.409,.761,1.14]
      ],9,2)
      for(let i=0;i<4;i++){
        const d=5.037+.241*i
        stroke(o.border,[[k*.428,8.567,d,.164,.81],[k*.28,9.019,d+.12,.159,.907],
          [k*.197,9.536,d+.24,.149,.812],[k*.067,9.997-.094*i,d+.26,.076,.761]],ash,6,2)
      }
    }
    return
  }
  if(knight) {
    arm(o,s,[2.648,6.88,2.561],[1.26,8.282,4.529],true)
    arm(o,-s,[-2.313,6.816,2.032],[.31,7.373,4.396],false)
    grip(o,s,[.68,8.424,5.418])
    grip(o,-s,[.818,7.464,5.524],.923)
    sword(o)
  }else{
    arm(o,s,[-3.124,7.369,2.737],[-2.497,9.071,5.271],true)
    grip(o,s,[-2.079,9.189,6.173])
    arm(o,-s,[2.397,6.813,1.617],[.398,8.044,2.972],false)
    grip(o,-s,[.586,8.474,3.262],.884)
    censer(o)
  }
}
