import {PI,iron,batch,stamp,block,panel,sill,curve,strip,rubble,archFace,band,disk,brass,lime,hash,beam,glaze} from './street-bench.js'
import {bay,wicket} from './street-front.js'
import {ivy,root} from './street-roots.js'
import {course,ridge,dust,ash,umber,shale} from './street-crown.js'
import {spring} from './street-stair.js'
const {abs,max,sqrt,sin,cos}=Math

// Beaten wings of the town raven. Long flight feathers run along the
// springing, each with a high rib and a shadowed, scalloped trailing edge.
// The lower vanes on the rainy side have worn through to green copper.
function wings(b,y){
  for(const s of [-1,1]){
    const old=s<0
    const at=(x,h,z)=>[s*x,y+h,z]
    const socket=at(.276,.525,.159)
    const shoulder=at(.814,.778,.213)
    const elbow=at(1.463,.721,.134)
    const pigment=old?0x835b37:0xad7845
    b.gilt.triangle(socket,shoulder,at(.891,.471,.177),pigment,.784)
    b.gilt.triangle(shoulder,elbow,at(.891,.471,.177),pigment,.981)
    b.metal.tube([[...socket,.053],[...shoulder,.071],[...elbow,.039],
      [...at(2.046,.592,.112),.013]],0x74654a,6)
    for(let i=0;i<8;i++){
      if(old&&i===5)continue
      const t=i/7,k=hash(i,s)
      const p=.328+t*1.071
      const h=.521+.19*sin(1.919*t)
      const x=.648+t*1.826
      const v=.48-.134*t-.307*sin(PI*t)+.108*sin(2*PI*t)
      const lean=i===0?.133:i===7?-.091:0
      const d=.178+.009*i
      const root=at(p,h,d),a=at(.54*p+.46*x-.051,.43*h+.57*v-.052,d-.038)
      const tip=at(x+lean,v+.024*k-.024,d-.047)
      const c=at(.54*p+.46*x+.097,.43*h+.57*v+.034,d-.034)
      const spine=at(.49*p+.51*x,.47*h+.53*v,d+.038)
      const tint=glaze(0x637262,pigment,(old?.23:.524)+.238*k)
      const g=old&&i%3===0?b.metal:b.gilt
      g.quad(root,a,spine,c,tint,.629)
      g.triangle(a,spine,tip,tint,.871)
      g.triangle(c,spine,tip,tint,1.229)
    }
  }
  // A dark beak in profile on the keystone ties the wings together.
  const q=(x,h)=>[x,y+h,.279]
  b.metal.face([q(-.129,.439),q(-.073,.535),q(.013,.556),q(.092,.483),q(.016,.411),q(-.072,.329)],iron)
  b.metal.triangle(q(.092,.483),q(.159,.438),q(.016,.411),iron)
  disk(b.gilt,.018,y+.497,.285,.019,.018,0xf2bd6d,7)
}

// The spandrels and their compass flowers are shallow enough not
// to break into the roof course. Their recesses remain in deep ink.
function dressedSpan(face,r,side){
  const stone=face.trim
  // The fastener turns the two rows of cusps into the springing of a
  // single arch. A little tapered shield has lost part of its gilding.
  const rim=(w,y,d,k)=>[[-w,y,d,k],[w,y,d,k],[w,y,-.053,.45],[-w,y,-.053,.45]]
  stone.wall(rim(.172,r-.063,.169,.751),rim(.323,r+.757,.223,1.061),dust)
  sill(stone,0,r+.742,.096,.719,.109,.331,lime)
  band(stone,0,r+.447,.268,.202,.038,.088,lime,14)
  disk(face.metal,0,r+.447,.227,.163,.163,iron,14)
  if(side>0)wings(face,r)
  else for(let j=0;j<6;j++){
    const a=j*PI/3
    const ray=(d,w)=>[d*Math.cos(a)-w*sin(a),r+.447+d*sin(a)+w*Math.cos(a),.261]
    face.gilt.triangle(ray(.047,-.024),ray(.047,.024),ray(.143,0),j===2&&side<0?ash:brass)
  }
  if(side<0)disk(face.gilt,0,r+.447,.264,.046,.048,brass,8)
  for(const s of [-1,1]){
    const x=s*2.748,y=2.918
    disk(face.metal,x,y,.012,.388,.388,iron,20)
    band(stone,x,y,.079,.421,.084,.084,dust,24)
    band(stone,x,y,.125,.393,.031,.061,lime,24)
    band(stone,x,y,.056,.302,.033,.052,ash,24)
    for(let i=0;i<6;i++){
      const a=(i+.5)*PI/3,u=Math.cos(a),v=sin(a)
      band(stone,x+.182*u,y+.182*v,.098,.087,.029,.076,dust,10)
      disk(face.gilt,x+.18*u,y+.18*v,.033,.027,.027,brass,6)
    }
    disk(stone,x,y,.103,.089,.089,ash,10)
    disk(face.gilt,x,y,.109,.049,.049,brass,8)
    // Pinched, drooping acanthus at each end of the moulding.
    for(let i=-2;i<=2;i++){
      const u=(r+.322)*s+i*.104
      stone.tube([[u,-.441,.184,.029],[u,-.252,.213,.063],
        [u+i*.021,-.18,.28,.074],[u+i*.027,-.238,.32,.027]],dust,5)
    }
  }
  for(let i=1;i<34;i++){
    const a=i*PI/34
    if(i===17)continue
    const u=Math.cos(a),v=sin(a),q=r+.304
    // The crown is worn through in a few places on the colder side.
    if(side<0&&(i===8||i===10||i===27))continue
    const p=(d,t,h)=>[(q+d)*u-t*v,(q+d)*v+t*u,h]
    const c=p(0,0,.158)
    for(const k of [-1,1]){
      stone.face([p(k*.076,0,.093),p(0,-.119,.093),c],dust,.81)
      stone.face([p(k*.076,0,.093),c,p(0,.119,.093)],lime,.96)
    }
  }
}

// Two stone ribs tie the returns into the barrel vault. Each cut follows
// its radial bed. Breaking the bond here keeps the arch readable even on
// the shaded side beyond the lamp.
function vaultRibs(b,r){
  for(const sign of [-1,1]){
    const z=sign*.652
    const steps=[[-.157,.02,.44],[-.089,-.08,.93],[-.064,-.084,1.04],
      [.046,-.062,.72],[.083,-.101,1.13],[.136,.024,.63]]
    const ring=(j,k)=>{
      const a=PI*j/24
      const [d,t,v]=steps[k]
      return [(r+t)*Math.cos(a),(r+t)*sin(a),z+d,v,4.5+d*2.7,r*a]
    }
    for(let i=0;i<24;i++){
      const shade=.72+.29*hash(i,sign)
      for(let j=0;j<steps.length-1;j++){
        b.trim.quad(ring(i+.014,j),ring(i+.014,j+1),ring(i+1,j+1),ring(i+1,j),ash,shade)
      }
    }
    for(const s of [-1,1]){
      const x=s*(r+.054)
      b.trim.prism(x,-3.898,z,.146,.109,3.887,ash,7,.82)
      b.trim.box(x,-.054,z,.316,.129,.397,dust,.963,.03)
      b.trim.box(x,-.173,z,.256,.122,.311,ash,.664,.022)
    }
  }
}

// East side street. A single vault spans the break between two houses.
// It is high enough for riders, and open in both directions to the sky.
function walk(b){
  const vault=batch()
  const r=3.103,w=r+.832,top=4.019,h=2.877,d=1.197,tint=0x88705a
  for(const side of [-1,1]){
    const face=batch()
    spring(face,0,0,0,r,d,.443,0x9a785f,true)
    dressedSpan(face,r,side)
    const stripe=[]
    for(let j=0;j<=24;j++){
      const p=curve(0,0,r,r,0,j*PI/24)
      stripe.push([p,[p[0],top,0,.94]])
    }
    strip(face.wall,stripe,tint)
    for(const s of [-1,1]){
      const u=s*(r+.157)
      panel(face.wall,s>0?r:-w,s>0?w:-r,-.18,top,0,tint,.537,.902)
      course(face,s*(r+.351),-.083,.038,.961,umber,.226)
      block(face.trim,u,-.437,.126,.415,.384,.251,dust,77+s,.837)
      block(face.trim,s*(r+.214),-.717,.095,.347,.343,.176,ash,85+s,.713)
    }
    const width=2*w
    course(face,0,top,.005,width,ash,.124)
    for(let k=0;k<4;k++){
      const a=-w+width*k/4,c=a+width*.25
      const x=(a+c)*.5,lantern=k===1&&side===1
      const r=lantern?.391:k===3?.227:.294,low=top+(lantern?.56:.731)
      const height=lantern?.993:.837
      bay(face,face.wall,a,c,top,top+h,0,{x,r,spring:height,rise:lantern?.546:.383,bottom:low,
        lit:lantern,style:2,trim:umber,rim:.104,seed:441+k+side,hood:lantern},tint,1)
      if(side>0&&(k===0||k===3))wicket(face,x,low,r,height,k===0?67:81,k===3)
      if(lantern){
        sill(face.trim,x,low-.133,.071,1.289,.087,.337,ash)
        for(const s of [-1,1]){
          const a=x+s*.426
          beam(face.oak,a,low-.397,a,low-.128,.087,.093,.192,0x664532)
          face.oak.rod([a,low-.37,.118],[a,low-.151,.251],.051,0x855b33,5)
        }
      }
    }
    course(face,0,top+h-.091,.014,width,ash,.127,true)
    if(side>0){
      ivy(face,r+.246,-.536,.097,3.193,1,482,.724)
      ivy(face,-r-.296,1.611,.091,2.371,1,366,.591)
      ivy(face,-r+.244,1.748,.043,2.218,-1,489,.664)
      ivy(face,-r+.687,2.758,.043,1.21,1,128,.474)
      for(const s of [-1,1]){
        const k=s<0?.78:.61
        for(let j=0;j<4;j++){
          const x=s*(r-.02-.147*j),h=1.46+.457*j+.079*(j%2)
          face.oak.tube([[x,top-.012,.112,.023*k],[x+s*.271,h+1.371,.034,.032*k],
            [x+s*.147,h+.762,.104,.022*k],[x+s*.174,h+.34,.12,.017*k],[x,h,.182,.004]],0x44382a,4,.921)
        }
      }
    }
    stamp(vault,face,0,0,d*side,side>0?0:PI)
  }
  vaultRibs(vault,r)
  // A shaded lantern is visible only from inside and beyond the vault.
  // Its pool falls onto the left-hand wall beside the postern.
  vault.lamps.push([-r-.167,-.277,-d-.141,2.49,.61])
  for(const s of [-1,1]){
    const x=(r+.345)*s
    vault.wall.box(x,-1.079,0,.681,2.316,d*2-.048,umber,.676)
    vault.wall.box(x,-3.027,0,.698,1.965,d*2-.151,umber,.73)
    vault.trim.box(x,-.252,0,.884,.181,d*2+.127,ash,.746)
    for(const v of [-1,1]){
      sill(vault.trim,x,-2.21,d*v,.735,.196,.159,dust,.631)
      block(vault.trim,x,-3.814,d*v+.101,.764,.494,.241,ash,32+s,.66)
    }
    vault.trim.box(x,-2.252,0,.811,.178,d*2-.073,ash,.747)
    vault.trim.box(x,-.371,0,.832,.207,d*2-.023,dust,.819)
    for(const v of [-1,1]){
      const z=v*(d+.085)
      for(const dx of [-.179,0,.179]){
        const a=x+dx
        const radius=dx===0?.119:.084
        vault.trim.turn(a,z,[[-3.987,.128,.48],[-3.573,.139,.646],[-3.483,radius,.869],
          [-2.339,radius,.712],[-2.298,.123,.891],[-2.208,.131,.58],[-2.144,radius,.719],
          [-.617,radius,.948],[-.551,.121,.728],[-.496,.113,.942],[-.402,.169,.873]],ash,8)
      }
      sill(vault.trim,x,-.411,z,.859,.091,.292,dust)
      sill(vault.trim,x,-.084,z,.978,.079,.369,lime)
    }
    vault.trim.box(x,-.107,0,.95,.161,d*2-.072,dust,.963)
  }
  vault.metal.box(0,top+h+.046,0,2*w,.117,2.14*d,iron)
  const crest=batch()
  ridge(crest,0,0,0,d*2,w*2,1.469,shale,203)
  stamp(vault,crest,0,top+h,0,PI*.5)
  stamp(b,vault,35.25,12.05,-217.816,-PI*.5)
}
// The lamplighter has pieced a fan of coloured glass into the old belfry.
// Its orange light is visible under the arch, just behind the dark bell.
function fanlight(b,y,springY,r){
  const z=-.341
  archFace(b.metal,0,y,z-.029,r+.024,springY-y,r+.029,0x211d1c,.482,20)
  for(let j=0;j<5;j++){
    const u=.4*r
    const x=(j-2)*u
    for(let k=0;k<3;k++){
      const v=y+(springY-y)*k/3
      const pigment=j===0||j===4?0xb3592a:0xe29b43
      panel(b.glass,x-u*.46,x+u*.46,v+.012,v+(springY-y)/3-.009,z,pigment,
        .61+.23*hash(j,k),.95+.21*k)
    }
  }
  for(let j=0;j<9;j++){
    const a=PI*(j+.06)/9,d=PI*(j+.94)/9
    const at=(t,k)=>[k*cos(t),springY+k*sin(t),z,k<.13?.66:1.34]
    b.glass.quad(at(a,.07),at(a,r),at(d,r),at(d,.07),j%2?0xec9d3d:0xb5542b)
  }
  band(b.gilt,0,springY,z+.045,.324,.026,.037,brass,20)
}

// A shallow, swept copper eave. The terminal curls are a continuation
// of the lip itself, with narrow red-weathered seams down the slope.
function bellRoof(b,top){
  const point=(u,v)=>{
    const a=2*u-1
    const y=top+.353*(1-abs(a))**1.65+.037*(1-v)
    return [a*1.138,y+.064-.139*v,-.473+.916*v,.651+.257*v]
  }
  b.tile.surface(0x46574d,16,3,point)
  for(let j=0;j<=8;j++){
    const [x,y,z]=point(j/8,0)
    b.metal.rod([x,y,z],point(j/8,1),j===4?.041:.019,0x876041,5)
  }
  const lip=[]
  for(let i=0;i<=16;i++)lip.push([...point(i/16,1).slice(0,3),.042])
  b.gilt.tube(lip,0xa77643,6)
  for(const s of [-1,1]){
    const x=s*.903
    b.trim.wall([[x-.081,top-.71,.066],[x+.081,top-.71,.066],
      [x+.071,top-.71,-.174],[x-.071,top-.71,-.174]],
      [[x-.113,top-.112,.352],[x+.113,top-.112,.352],
      [x+.113,top-.112,-.193],[x-.113,top-.112,-.193]],ash,.81)
    b.gilt.tube([[1.051*s,top-.098,.444,.042],[1.173*s,top-.087,.444,.048],
      [1.24*s,top+.014,.442,.039],[1.209*s,top+.092,.441,.028],
      [1.138*s,top+.083,.439,.012]],brass,6)
    b.oak.rod([x,top-.417,.161],[x,top-.129,.429],.052,0x795136,6)
  }
  const peak=[0,top+.269,.442]
  b.gilt.rod(peak,[0,top+.448,.445],.073,brass,6,.014)
  b.metal.face([[-1.049,top-.079,.317],[1.049,top-.079,.317],
    [0,top+.18,.317]],iron)
}

function bellChamber(wall){
  const b=batch(),g=b.trim
  const y=5.287,r=.47,springY=6.162,top=7.057
  const stone=0x685f50,old=0x545146,oak=0x4b3728
  for(const side of [-1,1]){
    const x=.663*side
    b.wall.box(x,(top+y)*.5,-.232,.389,top-y,.623,stone,.823)
    const q=x-side*.117
    g.box(q,(springY+y)*.5,.124,.168,springY-y+.021,.139,old,.827)
    g.box(q,springY-.019,.149,.272,.118,.211,dust,.716)
    g.prism(q,y+.024,.191,.054,.054,springY-y-.094,stone,6,.863)
    // One support ends where the coping of the older wall is broken.
    const s=.621*side
    g.wall([[s-.084,y-.374,-.181],[s+.079,y-.374,-.183],
      [s+.094,y-.374,-.527],[s-.081,y-.374,-.527]],
      [[s-.124,y-.088,.169],[s+.123,y-.088,.169],
      [s+.124,y-.086,-.524],[s-.124,y-.086,-.524]],old,.773)
  }
  fanlight(b,y,springY,r)
  spring(b,0,springY,.092,r,.492,.193,stone)
  const head=[]
  for(let i=0;i<=14;i++){
    const p=curve(0,springY,r,r,.082,i*PI/14)
    head.push([p,[p[0],top,.082,.674]])
  }
  strip(b.wall,head,stone,.697)
  b.wall.box(0,6.847,-.258,.938,.416,.559,old,.708)
  course(b,0,top-.051,.071,1.866,old,.202)
  g.box(0,top-.019,-.161,1.903,.102,.852,stone,.752)
  g.box(0,y-.037,-.133,1.943,.154,.831,stone,.826)
  bellRoof(b,top)
  const z=.042
  b.oak.rod([-.522,6.213,z],[.527,6.219,z],.058,oak,7,.067)
  b.metal.prism(0,6.021,z,.046,.031,.174,iron,6)
  b.metal.turn(0,z,[[5.55,.309,.36],[5.618,.248,.468],[5.694,.196,.779],
    [5.783,.164,.936],[5.961,.139,.991],[6.018,.099],[6.039,.027]],0x6a5835,14)
  b.gilt.turn(0,z,[[5.542,.314],[5.579,.314],[5.627,.254]],0xb28241,14)
  b.gilt.turn(0,z,[[5.89,.161],[5.922,.155]],0xb09655,14)
  b.metal.rod([0,5.624,z],[0,5.481,z],.021,iron,5)
  b.gilt.prism(0,5.422,z,.047,.059,.086,0xb3864e,8)
  // A few split shutter boards still lean across one side.
  for(let j=0;j<4;j++){
    const h=5.398+.171*j
    const u=.402+.025*sin(2.33*j)
    b.oak.quad([u-.119,h,.131,.632],[.467,h+.012,.129],
      [.477,h+.181,.054,.712],[u-.093,h+.135,.078],oak,.831)
  }
  stamp(wall,b,-.075,0,0)
}

function postern(b){
  const wall=batch(),w=2.063,tint=0x86755e,r=.881
  const springY=2.541
  bay(wall,wall.wall,-w,w,-.215,4.539,.068,{x:0,r,spring:springY,rise:r,bottom:.136,gate:true,
    trim:ash,rim:.242,depth:.469,wood:0x463027},tint,2)
  for(const s of [-1,1]){
    const x=s*(w-.226)
    wall.wall.box(x,2.156,-.221,.513,4.661,.734,tint,.741)
    wall.wall.box(x,2.114,-.037,.583,4.286,.751,tint,.783)
    wall.trim.box(x,4.297,-.051,.642,.227,.822,dust,.833)
    rubble(wall,x-.296,x+.311,-.096,.781,.249,301+s,ash)
    root(wall,x,.044,.369,.794,-s,47+s)
    ivy(wall,x+.181*s,.121,.278,3.774,-s,237+s,.941)
    if(s<0)wall.lamps.push([x,3.341,.318,.06,.581])
  }
  course(wall,0,4.497,0,w*2+.137,dust,.279)
  wall.trim.box(0,4.473,-.17,4.233,.112,.724,ash,.712)
  for(let i=0;i<3;i++){
    const q=(i-1)*1.483
    const h=.613+.087*i
    wall.wall.box(q,4.53+h*.5,-.112,.681,h,.656,tint,.773)
    wall.trim.box(q,4.543+h,-.103,.731,.151,.714,dust,.877)
  }
  bellChamber(wall)
  stamp(b,wall,51.09,8,-217.68,-PI*.5)
}
export function link(state,b){
  walk(b)
  postern(b)
  state.cityLamps.push({x:50.76,y:9.92,z:-218.63,radius:3.36,color:0xff9a4d,power:.41})
  // The camera can turn underneath the arch or rise into its curve.
  const arc=state.nav.block(35.25,-217.816,2.974,6.79,9.758,11.621,true)
  // Catch the projecting capitals at both springers before tracing
  // the vault itself, even along a shallow diagonal through the arch.
  arc.underside=(_,z)=>11.714+sqrt(max(0,3.103**2-(abs(z+217.816)+.342)**2))
  state.nav.block(51.203,-217.68,1.111,4.31,5.294,7.966)
  state.nav.block(51.203,-217.68,1.293,4.61,7.547,8.019,true)
  for(const sign of [-1,1]){
    state.nav.block(35.25,-217.816+sign*3.448,2.461,.764,4.32,7.916)
  }
}
