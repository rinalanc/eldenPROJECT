import {Carving,glaze} from './carve.js'
import {random,PI,TAU} from './land.js'
import {halo} from './mill-stock.js'
import {oak,peat,tawny} from './joinery.js'

const {sin,cos}=Math
const linen=0xb99a68,hemp=0x936235,grain=0xe2b868

// The bottom of a full sack bears down over the board. Gather the
// upper folds under two turns of cord, letting the mouth flare out.
function sack(g,x,z,h,r,open,seed) {
  const rnd=random(6837+seed)
  const phase=rnd(.4,4.8)
  const warp=(a,t)=>.037*sin(5*a+t*4)+.021*sin(9*a-3*t)
  const rows=[[0,.53,.316],[.026,.892,.503],[.128,.96,.833],[.291,1.017,1.083],
    [.447,.933,.897],[.603,.964,1.187]]
  if(open)rows.push([.804,.867,.94],[.841,.973,.69],[.907,.962,1.09],
    [.97,.861,1.13],[.946,.742,.861],[.827,.714,.519])
  else rows.push([.66,.814,.97],[.778,.561,1.121],[.838,.215,.58],
    [.87,.231,.753],[.92,.406,1.026],[1,.467,1.173],[.993,.366,.66],[.91,.037,.242])
  const base=1.289
  const cloth=glaze(linen,0x85653d,rnd(.057,.391))
  const point=(i,a)=>{
    const [t,rho,k]=rows[i]
    const fold=warp(a,t)+(.013+.074*t*t)*cos(7*a-3*t+phase)
    const radius=r*rho*(1+fold)
    const dx=t*t*r*(open?.127:-.239),dz=sin(3.71*t)*r*.076
    const y=base+h*t+(.233*t**3+.041)*r*fold*5
    return [dx+radius*sin(a),y,dz+.89*radius*cos(a),k*(1+1.674*fold)]
  }
  const pile=new Carving()
  const ang=phase-PI
  pile.surface(cloth,22,rows.length-1,(u,v,i,j)=>{
    const a=TAU*u+ang
    const [px,py,pz,q]=point(j,a)
    const stripe=i===6||i===7||i===9
    const colour=stripe?glaze(cloth,0x763626,i===7?.78:.443):cloth
    return [px,py,pz,q,u,v,colour]
  })
  const line=rows.slice(0,open?8:9).map((row,i)=>{
    const [a,y,b]=point(i,1.043)
    return [1.003*a,y,1.003*b,.009]
  })
  pile.tube(line,0x957247,4)
  if(!open){
    const y=base+.85*h,u=-.173*r
    for(const v of [-.013,.012])halo(pile,u,y+v,0,r*.231,.016,hemp,'y',13)
    for(const s of [-1,1])pile.tube([[u,y,.061,.013],
      [u+s*.077,y-.018,.094,.012],[u+s*.119,y-.091,.132,.009],
      [u+s*.091,y-.218,.204,.008]],hemp,5)
    pile.rod([u,y,.043],[u-.017,y,.097],.035,hemp,6,.022)
  }else{
    // A packed mound of grist and the rim of a shallow wooden scoop.
    const y=base+h*.88
    pile.turn(.029,0,[[y-.053,r*.797,.66],[y-.016,r*.736,.938],
      [y+.029,r*.593,1.16],[y+.079,r*.231,1.214],[y+.078,.001,1.151]],grain,18)
    for(let i=0;i<87;i++){
      const a=rnd(0,TAU),d=rnd(.063,.71)
      const u=.029+r*d*sin(a),v=r*d*cos(a)
      const hi=y+.097-.156*d*d
      pile.rod([u,hi,v],[u+.014,hi+.001,v+.019],rnd(.004,.009),
        i%2?0xf2d38c:0xbc7931,3,.003)
    }
    const spoon=new Carving()
    spoon.turn(0,0,[[-.096,.017,.53],[-.043,.104,.89],[0,.127],[.014,.124],
      [.012,.108,.639],[-.026,.084,.431],[-.05,.012,.41]],tawny,11)
    spoon.rod([.064,-.032,0],[.282,.197,.012],.023,oak,7,.035)
    spoon.rod([.262,.173,.011],[.299,.216,.012],.036,tawny,7,.021)
    pile.append(spoon,.049,y+.088,-.045,.311,.794)
  }
  g.append(pile,x,0,z)
}

function grainTable(wood,stone){
  for(const x of [-.473,.473]){
    wood.box(x,1.204,0,.107,.126,.617,peat,.873,.018)
    wood.box(x,1.184,0,.174,.066,.66,oak,.81,.024)
  }
  for(let i=-1;i<=1;i++)wood.box(0,1.272,i*.204,1.381,.064,.194,
    i===1?tawny:oak,.983,.011,.006*i)
  sack(stone,-.316,0,.566,.309,true,86)
  sack(stone,.253,-.007,.859,.312,false,456)
  const rnd=random(527)
  // A narrow fan of spilt grain on the last plank.
  for(let i=0;i<44;i++){
    const x=-.277+(i%11)*.041+rnd(-.011,.008)
    const v=.133+Math.floor(i/11)*.047+rnd(-.011,.011)
    wood.rod([x,1.309,v],[x+.009,1.31,v+.017],.005,grain,3,.003)
  }
}

export function grist(frame,stones){
  const wood=new Carving(),stone=new Carving()
  grainTable(wood,stone)
  frame.append(wood,-61.467,0,-113.651,PI)
  stones.append(stone,-61.467,0,-113.651,PI)
}
