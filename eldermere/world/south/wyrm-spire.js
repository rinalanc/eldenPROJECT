import { Carving, glaze, TAU, range, mix, dice } from './wyrm-etch.js'
const {sin,cos,PI,max,min,abs}=Math
const chalk=0xe2cfac, cream=0xf8e9c1, grey=0x817c74, soot=0x413836
const brass=0xbc8547, copper=0x9a5c36,black=0x281f21

// The lower courses are fire stained. Towards the fracture the exposed
// heart of each stone is pale, framed by ancient bands of darker limestone.
export function spire(work) {
  const b=new Carving(),w=new Carving(),g=new Carving(),rand=dice(4187)
  const X=3,Z=11,N=10
  const point=(a,y,r,value=1)=>[X+sin(a)*r,y,Z+cos(a)*r,value]
  const chalkAt=y=>glaze(grey,chalk,.144+.756*range(y,1,21)+.119*rand())
  function course(y,r,depth,h,n,offset=0) {
    for(let i=0;i<n;i++){
      const a=TAU*(i+offset)/n+.0027,c=a+TAU/n-.0054
      const smoke=(.134+.193*cos(3*a+.17*y)+.064*sin(13*a-.643*y))*range(y,16,2)
      const v=(.743+.336*rand())*(1-smoke),k=rand()*.031
      const stone=chalkAt(y)
      const q=r-.058*rand()
      // A chipped arris separates each deep mortar bed from the next
      // block. The front, bevel and top meet at one edge on either side.
      const top=y+h-.014,chip=.049+1.594*k
      const left=point(a,top-chip-k,q),right=point(c,top-.072,q)
      const rimA=point(a,top-k,q-chip,.99),rimB=point(c,top,q-.056)
      b.quad(point(a,y,q,.513),point(c,y,q,.594),right,left,stone,v)
      b.quad(left,right,rimB,rimA,stone,1.247*v)
      b.quad(rimA,rimB,point(c,y+h,q-depth,.48),point(a,y+h,q-depth,.54),stone,.74*v)
      if(y>17.28)b.quad(point(a,y,r-depth),point(c,y,r-depth),point(c,y+h,r-depth),point(a,y+h,r-depth),stone,.46*v)
    }
  }
  function bead(center,r,width) {
    b.turn(X,Z,[
      [center-width*.69,r-.571,.41],[center-width*.55,r-.106,.772],[center-width*.32,r,.921],
      [center+width*.12,r,.913],[center+width*.26,r-.067,1.167],[center+width*.38,r-.181,.681],
      [center+width*.463,r-.074,.941],[center+width*.531,r-.117,1.084],[center+width*.689,r-.552,1.174]
    ],chalk,30)
  }
  // The core is rounder than the twenty-sided ashlar. Keep it behind
  // the centres of even the most deeply weathered blocks at the foot.
  b.turn(X,Z,[[-.76,4.824,.271],[2.4,4.689,.364],[4.183,4.107,.43],[10.713,4.02,.416],
    [13.74,3.68,.49],[17.419,3.492,.478],[18.39,3.486,.519]],soot,30)
  for(let i=0;i<29;i++){
    const y=i*.626
    const r=4.993-.647*range(y,1.861,4.321)-.663*range(y,9,17.7)
    course(y,r,.433,.625,20,i%2*.5)
  }
  for(const [y,r,h] of [[.413,5.283,.866],[2.541,5.199,.743],[5.836,4.617,.666],
    [10.873,4.481,.661],[13.832,4.186,.493],[17.437,4.279,.87],[18.117,4.071,.383]])bead(y,r,h)
  work.stone(X,Z,4.924,19.32)
  work.stone(X,Z,3.672,17,17,true)

  // A pointed lancet is cut from a pair of vertical jambs and an arch of
  // voussoirs. Omit whole stones where the north corner has fallen in.
  const crown=[26.23,29.357,31.334,29.961,27.79,25.301,24.57,20.84,19.71,21.476]
  for(let i=0;i<N;i++){
    const a=TAU*(i+.5)/N,c=cos(a),s=sin(a),r=3.497,high=crown[i]
    const P=(x,y,d=0,v=1)=>[X+s*(d+r)+x*c,y,Z+c*(d+r)-x*s,v]
    // Adjacent bays turn through 36 degrees. Mitre the inner ends of
    // their stones on a radial joint, including the fractured caps.
    const slope=Math.tan(PI/N)
    const joint=(x,y,d,v)=>P(Math.sign(x)*min(abs(x),(r+d)*slope-.014),y,d,v)
    const brick=(x,y,d,width,h,depth,col,light)=>{
      const l=x-width*.5,u=x+width*.5,front=d+depth*.5,back=d-depth*.5
      const bed=(level,v)=>[joint(l,level,front,v),joint(u,level,front,v),
        joint(u,level,back,v),joint(l,level,back,v)]
      b.wall(bed(y,.637),bed(y+h,1),col,light)
    }
    const end=crown[(i+1)%N]
    for(let k=0;k<9;k++){
      const y=18.12+k*.842
      for(const sign of [-1,1]) {
        if(y+.437>high)continue
        const dark=rand()
        brick(sign*.915,y+.011,-.367,.489,.816,.874,chalkAt(y),.678+.374*dark)
      }
    }
    for(const sign of [-1,1]){
      const finish=min(high,25.784)
      // Put a ridge of the hexagonal moulding forward on every bay.
      const [x,,z]=P(sign*.657,0,.134)
      b.turn(x,z,[[18.114,.192,.661],[18.874,.142,.946],[finish-.192,.121,.668],[finish,.189,1]],cream,6,a)
      if(high<23)continue
      const keystone=(u,v,d)=>P(sign*(.683*(1-u*u)+.403*v),23.42+2.38*u+.371*v,d,.753+.231*v)
      for(let j=0;j<7;j++) {
        const t=j/7,u=(j+1)/7-.011
        if(23.42+2.38*u>high)continue
        const p=[keystone(t,0,-.492),keystone(u,0,-.492),keystone(u,1,-.492),keystone(t,1,-.492)]
        const q=[keystone(t,0,.188),keystone(u,0,.188),keystone(u,1,.188),keystone(t,1,.188)]
        b.wall(p,q,chalkAt(high),.746+.299*rand())
      }
      if(high>25.7)w.tube(Array.from({length:9},(_,k)=>[...keystone(k/8,.366,.257).slice(0,3),.086]),cream,6)
      if(high>24.37)w.tube(Array.from({length:9},(_,k)=>{
        const t=k*PI/8
        return [...P(sign*(.393+.305*cos(t)),22.347+.89*sin(t),-.136).slice(0,3),.078]
      }),grey,6)
    }
    if(high>24.37){
      const [x,,z]=P(0,0,-.136)
      w.turn(x,z,[[18.19,.173,.521],[18.61,.117,.842],[22.211,.103,.629],[22.386,.153,1.044]],chalk,6)
    }
    for(let k=0;k<7;k++){
      const y=25.31+.636*k
      if(y>high)break
      const m=k%2?2:3
      for(let j=0;j<m;j++){
        const q=2.281/m,cut=y+.896>high
        if(cut&&rand()<.34)continue
        const h=cut?.289+rand()*.733:.609
        // The first course sits on the jambs. Recess both faces of
        // the infill behind the carved arch until it clears the point.
        const d=k<2?-.149+rand()*.024:-.216+rand()*.159
        const depth=k<2?.475:.725
        const u=q*j-1.141,l=q-.026
        if(cut) {
          // A split may cross two courses. Leave a bed for the next
          // stone and reserve the raised chip for an exposed top.
          const covered=k<6&&y+.636<=high
          const T=[.318,.671,1.331,.841+rand()*.556].map(t=>y+(covered?min(.609,h*t):h*t))
          const D=offset=>d+depth*offset/.725
          const bottom=[joint(u,y,D(.375),.682),joint(u+l,y,D(.375),.728),
            joint(u+l,y,D(-.398),.683),joint(u,y,D(-.398),.654)]
          const top=[joint(u+.091,T[3],D(.411)),joint(u+l-.093,T[2],D(.338)),
            joint(u+l-.054,T[1],D(-.346)),joint(u+.183,T[0],D(-.472))]
          b.wall(bottom,top,chalkAt(high),.687+.281*rand())
          if(!covered)b.triangle(top[0],top[1],joint(u+.341,y+h*1.39,D(.19)),cream)
        }else{
          const bed=k?y:25.71
          brick(u+q*.5,bed,d,l,y+h-bed,depth,chalkAt(high),.584+.473*rand())
        }
      }
    }
    // Narrow buttresses set just outside the curl of the tail.
    const angle=TAU*(i+1)/N,height=max(high,end)
    const [x,,z]=point(angle,0,4.326)
    b.turn(x,z,[
      [-.518,1.087,.451],[.276,1.13,.663],[.419,1.043,.916],[1.106,.954,.728],
      [1.265,.833,1.087],[4.731,.798,.84],[5.313,.622,1.194],[10.614,.588,.74],
      [10.742,.731,1.157],[11.076,.62,.963],[13.815,.384,.921],[15.42,.211,.788]
    ],glaze(grey,chalk,.623),8,angle)
    work.stone(x,z,1.008,13.6)
    const [U,,V]=point(angle,0,3.872)
    const h=height+.211+rand()*.921
    // The shaft tapers from a carved foot to a projecting capital.
    // Darker return faces keep each pier distinct from the inner jambs.
    b.turn(U,V,[[13.84,.312,.626],[16.914,.339,.761],[17.438,.496,.617],[17.881,.611,1.046],
      [18.217,.477,.691],[18.551,.457,.625],[18.734,.512,1.063],[18.903,.395,.816],
      [h-1.097,.331,.697],[h-.939,.445,.579],[h-.772,.496,1.057],
      [h-.529,.373,.764],[h,.291,1.052],[h+.063,.006,1.174]],chalk,8,angle,
    (p,v,j,k)=>{
      if(j>=12)p[1]+=.182*cos(v+angle)
      p[3]*=(k%2?.91:1.069)*(.714+.286*max(0,cos(v-angle)))
      return p
    })
    if(i===1||i===3||i===0){
      const peak=h+(i===1?5.474:i===3?2.416:1.14)
      b.turn(U,V,[[h-.977,.641,.682],[h-.872,.698,1.043],[h-.393,.58,.882],
        [h-.287,.674,1.083],[h-.138,.562,.941],[peak-.496,.174,.921],[peak,.039,1.116]],cream,7,angle)
      for(let k=0;k<7;k++) {
        const f=k/7,sz=.679-.417*f,y=mix(h-.1,peak-.319,f)
        if(k%2===0)w.turn(U,V,[[y-.104,sz-.106,.589],[y,sz,1.091],[y+.166,sz-.173,.94]],chalk,7,angle)
      }
    }
    // The broken staves still carry their lead straps. A single line
    // of traceries ties each bronze foil into its surviving lancet.
    const shaft=height-18.78
    for(let j=0;j<3;j++) {
      const y=18.813+shaft*(.181+.296*j)
      if(y>height-.836)continue
      w.turn(U,V,[[y-.174,.323,.43],[y-.067,.449,.627],
        [y+.071,.441,.817],[y+.114,.471,1.248],[y+.172,.329,.737]],j===1?0x62544b:0xab956f,8,angle)
    }
    if(high>24.371) {
      for(let j=0;j<2;j++){
        // A radial section meets itself exactly at the rose's seam.
        const width=j?.031:.048
        ;(j?g:w).surface(j?brass:grey,5,20,(u,v)=>{
          const q=TAU*v,r=(j?.237+.117*cos(4*q):.477)+width*cos(TAU*u)
          return P(r*cos(q),23.869+r*sin(q),-.056-width*sin(TAU*u))
        })
      }
      const strut=(u,y,v,h)=>{
        const [x,,z]=P(u,y,-.056),[T,,D]=P(v,h,-.056)
        w.tube([[x,y,z,.089],[T,h,D,.039]],grey,5)
      }
      strut(-.632,23.381,-.411,23.719)
      strut(.632,23.381,.411,23.719)
      strut(0,23.917,.558,23.917)
      strut(0,23.917,-.558,23.917)
      if(high>25.421)strut(0,24.348,0,25.549)
    }
    // The split follows the mortar faces. Dark strokes widen where two
    // courses have parted, then narrow to the width of a burin cut.
    if(high>26.6) {
      const scarp=Array.from({length:8},(_,k)=>{
        const t=k/7,u=.52-.553*t+.134*sin(k*2.33+i)
        const level=mix(25.88,min(29.45,high),t)
        const [x,y,z]=P(u,level,mix(.109,.227,range(level,26.32,26.74)))
        return [x,y,z,.019+.064*t]
      })
      w.tube(scarp,soot,4)
    }
  }
  // A scorched bell, suspended in the split crown.
  const bellY=18.144
  b.turn(X,Z,[[bellY,.103,.421],[18.322,2.913,.417],[18.996,2.857,.568]],black,14)
  g.turn(X,Z,[[19.034,1.73,.548],[19.177,1.861,.883],[19.337,1.78,1.189],
    [19.738,1.412,.654],[20.481,1.121,.881],[21.681,.919,.929],
    [22.21,.641,.784],[22.351,.139,.411],[24.133,.111,.336]],copper,19)
  // The yoke spans the two intact corner piers, not the open windows.
  const yaw=-PI*.3
  g.box(X,24.14,Z,7.673,.467,.484,0x543626,.784,.041,yaw)
  for(const s of [-1,1]){
    const c=cos(yaw)*s,v=-sin(yaw)*s
    for(const u of [.691,2.173,3.115]){
      g.box(X+c*u,24.14,Z+v*u,.147,.562,.569,brass,.772,.013,yaw)
    }
    g.tube([[X+c*.516,22.13,Z+v*.516,.121],[X+c*.849,22.477,Z+v*.849,.126],
      [X+c*1.143,23.39,Z+v*1.143,.082],[X+c*2.144,24.1,Z+v*2.144,.124]],copper,6)
  }
  for(const [y,r] of [[19.336,1.82],[19.562,1.618],[20.067,1.345],[21.236,1.064],[21.537,1.021]]) {
    g.turn(X,Z,[[y-.103,r-.158,.54],[y,r+.087,1.169],[y+.103,r-.171,.611]],brass,17)
  }
  g.turn(X,Z,[[18.482,.071,.44],[18.681,.323,.779],[18.917,.296,1.033],[19.562,.112,.786]],copper,9)
  work.mount(b,work.limestone,'The fractured campanile',520)
  work.mount(w,work.limestone,'The lancet windows',142)
  work.mount(g,work.brass,'Mute bell',186)
}
