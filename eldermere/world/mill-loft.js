import * as THREE from 'three'
import {Carving,glaze} from './carve.js'
import {PI,TAU,random,hash} from './land.js'
import {halo} from './mill-stock.js'
import {timber,oak,peat,tawny,edge,lead,brass} from './joinery.js'

const {cos,sin,max,min,abs}=Math
const walnut=0x51301f

function rivet(g,x,y,z,r,tint=brass) {
  const cap=z+r*.46
  g.rod([x,y,z-r*.52],[x,y,cap],r,tint,6,r*.776,.81)
  g.face(Array.from({length:6},(_,i)=>[x+r*.776*cos(i*PI/3),y+r*.776*sin(i*PI/3),cap]),tint)
}

// Unequal planks turn together on their pintles. The left shutter
// folds flat against the wall to clear the headgate on the race.
function shutter(out,s) {
  const g=new Carving()
  const rnd=random(3816+s)
  const w=.169
  for(let i=0;i<4;i++){
    const x=(i+.5)*w*s,h=rnd(1.269,1.317)
    const stain=glaze(0x395343,0x7a4829,rnd(.11,.662))
    g.box(x,.026,.011,w-.004,h,.064,stain,rnd(.66,1.127),.011)
    for(let j=0;j<3;j++){
      const u=x+rnd(-.066,.061),v=rnd(-.611,.217)
      const dy=rnd(.098,.391)
      const tint=j?0x291e1a:0x977142
      g.triangle([u,v,.046],[u+rnd(.006,.018),v+dy*.361,.047],
        [u+.007,v+dy,.046],tint,.699)
    }
  }
  timber(g,[.096*s,-.436,.049],[.578*s,.471,.049],.065,oak,.049,.811)
  for(const y of [-.424,.453]){
    g.box(.334*s,y,.067,.668,.103,.057,walnut)
    const iron=0x312e26
    timber(g,[-.044*s,y,.11],[.52*s,y,.11],.062,iron,.027)
    for(const u of [.14,.339,.53])rivet(g,u*s,y,.126,u>.52?.037:.021,0xb5814a)
    g.prism(0,y-.081,.109,.032,.031,.147,iron,6)
  }
  out.append(g,s*.981,0,.251,s*(s>0?-.531:-.043))
}

// Small lozenges of old glass. Keep a dark margin behind the leading,
// and lay the cames across the face as two courses of fine iron rods.
function lattice({thin:g,fire},s){
  const x=s*.403,half=.346,h=.594
  const dx=half/3,dy=h/4,grid=dy*2,aspect=dx/dy
  const tint=s<0?0xffbe54:0xff913f
  // Blown glass is thin in the middle and darkens under the lead.
  // Divide half and quarter quarries at the frame along their centres.
  const corners=[[-1,0],[0,-1],[1,0],[0,1]]
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){
    if((i+j)%2===0)continue
    const age=hash(i+31*s,j+11)
    const colour=glaze(tint,age<.427?0xa15932:0xffcb63,.073+.282*age)
    const flux=.933+.376*age-.633*abs(dy*j+.117)-.087*abs(i)
    const p=(u,v,k)=>[x+(i+u)*dx,(j+v)*dy,.163+k*.009,flux*k]
    const center=p(0,0,1.248)
    const points=corners.map(([u,v])=>{
      if(abs(i+u)>3||abs(j+v)>4)return null
      return p(u,v,.883-.151*v+.046*u)
    })
    for(let k=0;k<4;k++){
      const a=points[k],b=points[(k+1)%4]
      if(a&&b)fire.triangle(center,a,b,colour)
    }
  }
  // Deep planted frame with a second bead, projecting into the
  // daylight beyond the dark arris of the surrounding oak.
  for(const sign of [-1,1]) {
    g.box(x+sign*(half+.024),0,.145,.047,h*2+.073,.132,oak,.83,.011)
    g.box(x+sign*half,0,.202,.027,h*2,.051,edge,.827,.012)
    g.box(x,sign*h,.146,half*2+.097,.092,.141,walnut,.94,.023)
    for(let k=-3;k<=3;k++){
      const offset=k*grid
      const a=max(-half,(-h-offset)*aspect),b=min(half,(h-offset)*aspect)
      if(b<a+.014)continue
      const t=u=>[x+sign*u,u/aspect+offset,.194+sign*.004]
      g.rod(t(a),t(b),.011,lead,4,.01,.851)
    }
  }
  for(const v of [-.311,.289])g.box(x,v,.212,.699,.026,.021,lead,.838)
}

function pitcher(g,x,y,z) {
  g.turn(x,z,[[y,.076,.62],[y+.028,.081],[y+.116,.119],[y+.187,.099],
    [y+.224,.054],[y+.273,.053],[y+.296,.069],[y+.314,.064],
    [y+.314,.051,.637],[y+.277,.047,.326]],0xb96037,11)
  g.tube([[x-.044,y+.256,z,.019],[x-.119,y+.271,z,.02],
    [x-.177,y+.216,z,.017],[x-.163,y+.151,z,.019],[x-.107,y+.125,z,.014]],tawny,6)
  halo(g,x,y+.179,z,.109,.011,edge,'y',12)
}

// Cut a small cruck from the same stock as the main framing. Its bent
// knee supports the projection of the window rather than the plaster.
function bracket(out,x,y,z,sign){
  const path=[[0,0],[0,-.29],[.086,-.265],[.125,-.193],[.214,-.103],
    [.296,-.063],[.324,0]]
  const edge=k=>path.map(([v,h])=>[x+k*.065,y+h,z+v,.747+.293*v])
  out.wall(edge(-1),edge(1),oak,.947)
  timber(out,[x,y-.082,z+.212],[x+.167*sign,y+.043,z+.233],.059,walnut,.086)
}

function hood({wood,thin,tile}){
  const rnd=random(67123)
  wood.box(0,.739,.152,2.192,.176,.279,walnut,.907,.032)
  wood.box(0,.812,.217,2.267,.077,.341,tawny,.846,.029)
  const p=(u,v,k)=>[u,1.021-.19*v+k-.026*cos(3*u),-.073+.572*v]
  wood.quad(p(-1.204,0,0),p(1.204,0,0),p(1.204,1,0),p(-1.204,1,0),peat,.72)
  for(let j=0;j<14;j++){
    const u=(j-7)*.172,a=u+.004,b=u+.171
    const hue=glaze(0x573629,0x9f4d32,rnd())
    const lip=rnd(.971,1.119)
    const A=p(a,lip,.051),B=p(b,lip,.048)
    tile.quad(p(a,0,.022),p(b,0,.019),B,A,hue,.964)
    tile.quad(A,B,p(b,lip,-.012),p(a,lip,-.011),hue,.47)
  }
  // Hand-cut notches on the underside of the hood echo the teeth of
  // the sluice. A raised wheel picked out in old brass marks the centre.
  for(let i=-7;i<=7;i++){
    const x=i*.143
    if(abs(i)<2)continue
    const a=[x-.061,.777,.315],b=[x+.061,.777,.315]
    const c=[x,.656+.02*hash(i,51),.31],d=[x,.749,.386]
    thin.triangle(a,b,d,edge,.913)
    thin.triangle(a,d,c,oak,.767)
    thin.triangle(b,c,d,edge,.813)
  }
  halo(thin,0,.714,.33,.119,.019,edge,'z',13)
  for(let i=0;i<8;i++){
    const phi=i*TAU/8
    thin.rod([0,.714,.337],[sin(phi)*.12,.714+.12*cos(phi),.334],.013,brass,4)
  }
  rivet(thin,0,.714,.336,.044)
}

function taper({thin:g,fire},x,y,z){
  g.turn(x,z,[[y,.061],[y+.019,.092],[y+.039,.091],[y+.071,.033],
    [y+.116,.031],[y+.122,.061]],0xb07135,9)
  fire.prism(x,y+.116,z,.032,.029,.171,0xffc374,7,1.162)
  fire.turn(x,z,[[y+.279,.007],[y+.32,.033,2.316],[y+.381,.013,3.27,.016],
    [y+.408,.001,3.5,.008]],0xffe279,7)
}

export function loft(o,d,h) {
  const work={wood:new Carving(),thin:new Carving(),fire:new Carving(),tile:new Carving()}
  const {wood,thin}=work
  const y=(h+2.476)*.5,z=-d-.213
  wood.box(0,0,.006,1.839,1.416,.089,0x34241c,.493)
  for(const s of [-1,1]){
    lattice(work,s)
    wood.box(.864*s,0,.119,.171,1.41,.294,walnut,1,.034)
    wood.box(.945*s,0,.111,.058,1.437,.313,oak,.896,.024)
    for(const v of [-.573,.577])rivet(thin,.873*s,v,.269,.032,edge)
    bracket(wood,.783*s,-.763,.03,s)
    shutter(thin,s)
  }
  wood.box(0,0,.148,.093,1.357,.208,peat,1,.022)
  thin.box(0,0,.246,.039,1.327,.061,tawny,.777,.014)
  wood.box(0,-.697,.198,2.241,.112,.498,oak,.837,.027)
  wood.box(0,-.644,.278,2.164,.065,.423,edge,.793,.029)
  hood(work)
  pitcher(thin,.488,-.612,.351)
  taper(work,-.32,-.608,.35)
  thin.turn(-.565,.323,[[-.613,.054],[-.53,.068],[-.499,.061],[-.498,.052],[-.54,.048,.522]],0x914832,8)
  for(const key of Object.keys(work))o[key].append(work[key],0,y,z,PI)
  o.lamps.push(Object.assign(new THREE.Vector3(...o.P(0,y,z-.364)),
    {house:o.id,delay:o.delay,yaw:o.yaw+PI}))
}
