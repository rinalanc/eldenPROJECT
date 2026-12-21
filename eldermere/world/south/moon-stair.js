import * as THREE from 'three'
import {Carving,glaze} from '../carve.js'
import {TAU,random,smooth,mix} from '../land.js'
import {jewel} from './moon-metal.js'
import {anchorChains} from './moon-chain.js'
import {moonGarden} from './moon-garden.js'

const {sin,cos,min,max,abs,PI,floor}=Math
const vec=(...p)=>new THREE.Vector3(...p)
const slate=0x4e5349,honey=0xa48056,edge=0xb19873,tarn=0x657462,dark=0x34372f
const brass=0xbf8438,leaf=0xf1cb7e
const ground=42,width=4.2,front=545,crown=559.4,floorY=47.04,end=569
const rise=z=>42+min(5.04,max(0,(z-front)*.35))

// Each tread is cut in blocks with a darker joint and a chipped bullnose.
// The continuous support runs through the centres, not over the front lips.
function causeway(out,gold,rand){
  const color=()=>glaze(slate,edge,rand(.14,.84))
  const wear=random(43809)
  function paving(a,b,y,z,l,h,tone,tread){
    const stone=color(), roof=rand(.016,.031)
    const seam=rand(.004,.012)
    a+=seam;b-=seam
    const cap=y+rand(-.005,.006),crop=rand(.012,.045)
    const chip=tread&&rand()<.334
    const centre=chip?rand(.17,.83):wear(.34,.66)
    const span=chip?rand(.061,.153):.23
    const depth=chip?rand(.034,.113):.012
    const stations=chip?[0,centre-span,centre,centre+span,1]:[0,centre,1]
    const rings=stations.map(f=>{
      // The nose is bruised more deeply at the site of a blow. The
      // actual edge recedes there, with a broken facet under the lip.
      const cut=f===centre?depth:0
      const x=mix(a,b,f),inset=f===0?crop:f===1?-roof:0
      const crown=cap-(inset?.009:0)
      const high=crown-cut*.14-.009*(1-smooth(.1,2.36,abs(x)))
      const nose=z+.003+cut, end=z+l
      const ink=inset?.711:1.073
      const section=[[x,crown,end,ink*.88],[x+inset,high,nose+roof,ink],
        [x,high-roof,nose,cut>.03?.749:1.243]]
      if(tread)section.push([x,cap-.069,nose+.009,.739],[x,cap-.094,nose+.027,.329])
      section.push([x,y-h,z+.011,.598],[x,y-h,end,.388])
      return section
    })
    out.face(rings[0],stone,tone*.641)
    out.face(rings.at(-1),stone,tone*.697,true)
    for(let i=1;i<rings.length;i++){
      const p=rings[i-1],q=rings[i]
      for(let j=0;j<p.length;j++){
        const k=(j+1)%p.length
        out.quad(p[j],q[j],q[k],p[k],stone,tone*(j===1?1.267:j===0?1.121:1))
      }
    }
  }
  // A broken, double avenue of approach flags. The transverse bridle
  // road remains completely clear on both sides of the court.
  for(let j=0;j<17;j++){
    const z=530.07+j*.876
    const start=j<4
    const w=2.493+rand(-.214,.391)+.348*smooth(7,16,j)
    for(const sign of [-1,1]){
      const mid=rand(1.11,1.83)
      if(!start||rand()<.71)paving(sign<0?-mid:.039,sign<0?-.039:mid,
        ground+.024,z+.013,.826,.094,rand(.69,.983))
      if(!start||rand()<.52)paving(sign<0?-w:mid+.041,sign<0?-mid-.043:w,
        ground+.023,z+rand(.0,.052),.811,.095,rand(.61,.941))
    }
  }
  for(let j=0;j<32;j++){
    const z=front+.45*j
    const y=rise(z+.225)
    const columns=j%2?5:4
    let a=-width
    for(let i=0;i<columns;i++){
      const b=i===columns-1?width:mix(-width,width,(i+1)/columns)+rand(-.371,.342)
      const path=abs((b+a)*.5)
      paving(a,b,y,z,.491,.228,rand(.861,1.189)*mix(1.18,.704,smooth(1.1,4,path)),true)
      a=b
    }
    // Deep-set straps secure the outer blocks at the quarter landings.
    if(j%4===2)for(const sign of [-1,1]){
      const x=sign*3.178
      const bands=[[-.084,.143,.183,.413],[-.098,-.021,.151,.677],
        [-.054,-.029,.202,.847],[-.009,-.024,.203,.987],[.019,.009,.191,1.23],
        [.023,.136,.106,.904],[.018,.228,.05,.657],[-.035,.237,.046,.513]]
      const strip=s=>bands.map(([dy,dz,w,k])=>[x+s*w,y+dy,z+dz,k])
      gold.wall(strip(-1),strip(1),brass,.911)
      gold.prism(x,y+.008,z+.07,.063,.044,.037,leaf,7,.884)
    }
  }
  for(let j=0;j<9;j++){
    const a=crown+j*1.067
    const tiles=j%2?6:5
    let x=-width
    for(let i=0;i<tiles;i++){
      const b=i===tiles-1?width:mix(-width,width,(i+1)/tiles)+rand(-.213,.331)
      paving(x,b,floorY,a,1.059,.241,rand(.51,.747),false)
      x=b
    }
  }
}
function shelf(out,rand){
  const thickness=.42
  // Fill the joints with one continuous bed of mortar. The dressed
  // blocks below it step back too far for the outermost chips.
  const course=(z,y)=>[[-width,y,z],[width,y,z]]
  const foot=course(front,ground-.099),lip=course(crown,floorY-.099)
  const deck=course(crown+.153,floorY-.048),tail=course(end,floorY-.048)
  out.quad(foot[0],lip[0],lip[1],foot[1],dark,.573)
  out.quad(lip[0],deck[0],deck[1],lip[1],dark,.576)
  out.quad(deck[0],tail[0],tail[1],deck[1],dark,.611)
  // Broken joints run underneath a single sloping coping. The long
  // courses are real solids, closed even at the foot of the stair.
  for(let row=0;row<12;row++){
    const z0=front+(row/12)*14.4
    const top=ground+(row+1)*thickness
    let z=z0+.352
    while(z<end){
      const span=min(end-z,rand(1.27,2.64))
      const stone=glaze(slate,honey,rand(.08,.651))
      const first=out.p.length
      out.box(0,top-thickness*.5,z+.5*span,9.218+rand(-.023,.037),
        thickness-.003,span-.005,stone,rand(.616,.931),.018)
      for(let i=first;i<out.p.length;i+=3){
        out.p[i+1]=min(out.p[i+1],rise(out.p[i+2])-.108)
      }
      z+=span
    }
  }
}
function pier(stone,gilt,wax,side,z,large,lit,rand){
  const x=side*4.527,y=rise(z),w=large?1.19:.906
  const h=large?1.89:1.596
  const d=large?1.13:.91
  stone.box(x,y+.033,z,w+.21,.433,d+.172,dark,.934,.079)
  stone.box(x,y+.32,z,w,.157,d,tarn,1.137,.033)
  stone.box(x,y+.49*h,z,w*.791,h-.549,d*.803,tarn,rand(.716,.937),.115)
  stone.box(x,y+h-.29,z,w*.903,.172,d*.934,honey,.892,.094)
  stone.box(x,y+h-.114,z,w+.073,.189,d+.068,tarn,.833,.07)
  stone.box(x,y+h-.017,z,w-.06,.113,d-.04,edge,.853,.069)
  for(const sign of [-1,1]){
    const inset=z+sign*.421*d
    stone.box(x,y+.502*h,inset,w*.19,h-.711,d*.041,edge,.918,.017)
    stone.box(x,y+.502*h,inset,w*.053,h-.741,d*.058,slate,.763,.014)
  }
  if(!large){
    stone.turn(x,z,[[y+h,.329,.676],[y+h+.144,.213,1.08],
      [y+h+.271,.149,.86],[y+h+.42,.011,1.1]],edge,8,PI/8)
    return
  }
  const Y=y+h
  stone.turn(x,z,[[Y-.087,.48,.71],[Y+.13,.34,1.1],[Y+.234,.22,.916],
    [Y+.31,.27,.772],[Y+.332,.37,.988],[Y+.43,.379,.89],
    [Y+.512,.239,.779],[Y+.535,.067,1.06]],slate,10,PI/10)
  if(!lit)return
  gilt.turn(x,z,[[Y+.376,.307,.68],[Y+.41,.384,.934],[Y+.497,.34,1.01],
    [Y+.58,.173,.691]],brass,10)
  const yy=Y+.56
  wax.turn(x,z,[[yy-.071,.091,.58],[yy+.199,.239,.891],[yy+.47,.12,1.16],
    [yy+.71,.031,1.211]],0xffc066,8)
  for(let i=0;i<4;i++){
    const a=TAU*(i+.5)/4
    const points=[]
    for(let j=0;j<=6;j++){
      const k=j/6
      const r=.182*(1-k)+.236*sin(PI*k)
      points.push([x+sin(a)*r,yy+k*.84-.06,z+cos(a)*r,.028+.024*(1-k)])
    }
    gilt.tube(points,brass,5)
  }
  gilt.turn(x,z,[[yy+.665,.023,.77],[yy+.74,.146,.93],[yy+.829,.103,1.03],
    [yy+.893,.141,.74],[yy+1.193,.013,1.09]],leaf,7)
}
function balustrade(state,stone,gilt,wax,rand){
  const {studio,nav}=state
  const rail=(shape,steps,profile,project,tint)=>{
    shape.surface(tint,profile.length-1,steps,(u,v,i)=>{
      const [q,h,shade]=profile[i]
      return [...project(q,h,v),shade]
    })
  }
  const coping=[[-.216,1.063,.64],[-.276,1.131,.76],[-.263,1.211,.87],[-.196,1.254,.67],
    [-.278,1.267,1.06],[-.329,1.323,1.16],[-.281,1.404,.78],[-.193,1.443,.931],
    [.196,1.443,1.033],[.266,1.402,1.172],[.337,1.325,.713],[.281,1.267,.73],
    [.201,1.254,.864],[.266,1.211,1.08],[.28,1.13,.816],[.213,1.063,.62],[-.216,1.063,.57]]
  const base=[[-.441,-.604,.48],[-.433,.043,.646],[-.427,.083,.849],[-.373,.127,.693],
    [-.391,.181,.924],[-.289,.22,.78],[.313,.22,.92],[.364,.174,.814],
    [.354,.091,.812],[.396,.04,.923],[.428,-.604,.72],[-.441,-.604,.528]]
  const cross=coping.slice(0,-1).map(([x,y])=>new THREE.Vector2(x,y))
  const fracture=THREE.ShapeUtils.triangulateShape(cross,[])
  function broken(project,at,sign){
    // A sheared length of coping. Return the moulding into a rough,
    // pale core and cut the face through the full depth of the profile.
    const edgePoints=[]
    const join=(u,v,i,j)=>{
      const [x,y,shade]=coping[i]
      const chip=.065*sin(17*x+31*y)+.043*cos(27*x-18*y)
      const depth=at+sign*(.43*x-.49*(y-1.25)+chip)
      const along=j===0?(sign>0?0:4.8):j===1?depth-sign*.084:depth
      const k=j===2?.874:1
      const p=project(x*k,1.254+(y-1.254)*k,along/4.8)
      if(j===2)edgePoints.push([...p,.879+chip*2.41])
      return [...p,shade*(j===2?.76:1)]
    }
    stone.surface(edge,coping.length-1,2,join,sign<0)
    for(const [i,j,k] of fracture)stone.triangle(edgePoints[i],edgePoints[j],edgePoints[k],honey)
  }
  const spindle=new Carving(),place=[]
  spindle.turn(0,0,[[.151,.213,.66],[.267,.244,.816],[.301,.217,.973],
    [.34,.194,.73],[.41,.218,.828],[.501,.16,.857],[.571,.127,.76],
    [.633,.107,.826],[.694,.126,.94],[.767,.163,.79],[.81,.136,.712],
    [.934,.106,.877],[1.012,.177,.948],[1.061,.23,.815],[1.149,.233,.678]],tarn,9,.214)
  for(let j=0;j<5;j++) {
    const first=front+4.8*j
    for(const side of [-1,1]){
      const p=(q,h,v)=>[side*(4.55+q),rise(first+4.8*v)+h,first+4.8*v]
      const breach=side===1&&j===3||side===-1&&j===1
      if(breach){
        broken(p,1.743,1)
        broken(p,3.036,-1)
      }else rail(stone,5,coping,p,edge)
      rail(stone,5,base,p,slate)
      // The retaining blocks also stop a camera from entering the stair.
      nav.block(side*4.52,first+2.4,.884,4.861,rise(first+4.8)-ground+1.747,41.804)
      for(let i=0;i<6;i++){
        const z=first+.763+i*.661
        if(!(breach&&(i===2||i===3))){
          place.push([side*4.55,rise(z),z,rand(0,1),1,1,1,rand(.78,1.12)])
        }else{
          const h=rise(z),stop=i===2?.427:.616
          stone.turn(side*4.55,z,[[h+.113,.225,.615],[h+.267,.252,.795],
            [h+.338,.189,.729],[h+stop,.152,.93],[h+stop+.009,.013,.874]],
            tarn,9,.214,(p,a,b)=>{
              if(b===3)p[1]+=.051*sin(3*a)+.024*cos(a)
              return p
            })
        }
      }
    }
  }
  const back=(q,h,v)=>[mix(-4.55,4.55,v),floorY+h,end+q]
  rail(stone,9,coping,back,edge);rail(stone,9,base,back,slate)
  for(let i=0;i<12;i++)place.push([mix(-3.75,3.75,i/11),floorY,end,rand(0,1),1,1,1,rand(.778,1.13)])
  for(const side of [-1,1]){
    for(let j=0;j<=5;j++){
      const z=front+4.8*j, large=j===0||j===3||j===5
      pier(stone,gilt,wax,side,z,large,j!==3&&!(side>0&&j===5),rand)
      nav.block(side*4.527,z,large?1.214:.947,large?1.189:.93,
        large?3.73:2.119,rise(z)-.211)
    }
  }
  nav.block(0,end,9.22,.791,6.492,41.967)
  studio.scatter(spindle,place,'stonework','Last Stair · turned balusters',128,650,true)
}

function altar(stone,gilt,wax,nav){
  const z=565.712,t=floorY
  nav.trunk(0,z,1.84,1.36,t-.036)
  // A polished bronze ephemeris in a ring of dark hornstone. The inlaid
  // rays are shallow, so the marks resolve into one broad band from afar.
  stone.turn(0,z,[[t-.038,1.906,.441],[t+.113,1.907,.672],[t+.233,1.741,1.176],
    [t+.278,1.622,.699],[t+.328,1.608,.487],[t+.421,1.726,.809],
    [t+.502,1.641,1.096],[t+.534,1.506,.482],[t+.713,1.441,.757],
    [t+.814,1.583,.971],[t+.947,1.614,.814],[t+1.032,1.553,.915],
    [t+1.041,.001,.871]],0x786951,32,PI/32)
  gilt.turn(0,z,[[t+.117,1.872,.51],[t+.138,1.908,.898],
    [t+.175,1.857,1.036],[t+.187,1.773,.611]],brass,32,PI/32)
  for(let i=0;i<32;i+=2){
    const a=TAU*(i+.5)/32
    const r=1.488
    const stem=(h,k)=>[sin(a)*r,t+h,z+cos(a)*r,k]
    gilt.tube([stem(.473,.143),stem(.567,.109),stem(.681,.058),
      stem(.735,.088),stem(.802,.133)],i%4===0?leaf:brass,7)
  }
  const y=t+1.042
  gilt.turn(0,z,[[y-.218,1.551,.49],[y-.174,1.655,.862],[y-.131,1.664,1.124],
    [y-.117,1.617,.51],[y-.064,1.624,.635],[y-.039,1.647,1.061],
    [y+.021,1.567,.881],[y+.016,1.294,.745],[y+.047,1.253,1.091],
    [y+.024,1.214,.695],[y-.011,1.206,.434]],brass,52)
  stone.turn(0,z,[[y-.028,1.224,.724],[y+.013,1.199,.669],[y+.018,.382,.584]],
    0x254341,52)
  const sky=vec(0,1,0)
  for(let i=0;i<13;i++){
    const a=TAU*i/13
    const d=vec(sin(a),0,cos(a))
    const p=vec(0,y+.023,z).addScaledVector(d,1.414)
    jewel(gilt,p,sky,d,.153,.127,i===0?0x57bc9e:0xbc6434)
    const ray=(r,angle,h,k)=>[sin(a+angle)*r,y+h,z+cos(a+angle)*r,k]
    const R=ray(1.193,0,.023,.722),point=ray(i%3?.559:.418,0,.024,.769)
    const ridge=ray(1.017,0,.103,1.179)
    for(const s of [-1,1]){
      const corner=ray(1.068,.128*s,.02,.88)
      const buried=ray(1.066,.133*s,.005,.389)
      gilt.triangle(R,corner,ridge,brass,.89)
      gilt.triangle(corner,point,ridge,s>0?leaf:brass,s>0?.926:.704)
      gilt.triangle(corner,buried,point,brass,.716)
      gilt.triangle(corner,R,buried,brass,.668)
    }
  }
  gilt.turn(0,z,[[y-.013,.479,.63],[y+.064,.436,.944],[y+.082,.386,.629],
    [y+.147,.378,1.172],[y+.169,.326,.788],[y+.092,.272,.413]],leaf,26)
  wax.turn(0,z,[[y+.091,.337,.271],[y+.159,.329,.609],[y+.253,.279,.912],
    [y+.321,.177,1.022],[y+.353,.003,.981]],0xffdaa4,26)
  for(const r of [2.07,2.291]){
    gilt.turn(0,z,[[t-.028,r-.031,.439],[t+.021,r-.028,.791],
      [t+.035,r+.008,1.147],[t-.012,r+.041,.524]],brass,60)
  }
}
export function makeStair(state){
  const {studio,south,nav,dress}=state
  south.support((x,z)=>abs(x)<width&&z>front&&z<end?rise(z):null)
  const blocks=new Carving(),stone=new Carving(),gilt=new Carving(),wax=new Carving()
  const rand=random(77231)
  shelf(blocks,rand)
  causeway(blocks,gilt,rand)
  balustrade(state,stone,gilt,wax,rand)
  altar(stone,gilt,wax,nav)
  const chains=anchorChains(state,stone,gilt)
  moonGarden(state,gilt)
  // The rim above the altar and the backs of the fingers can interrupt
  // an upward camera boom without becoming barriers on the upper walk.
  nav.trunk(0,566,4.38,18.9,50.251,true)
  nav.trunk(0,566,7.13,16.9,51.297,true)
  nav.trunk(0,566,9.73,11.7,54.184,true)
  dress(blocks,'Last Stair · ashlar courses and processional way',275,true,.312)
  studio.mount(stone,'stonework','Last Stair · the balustrade and ephemeris',254,true)
  studio.mount(gilt,'gold','Last Stair · instruments in gilt bronze',115,true)
  const lamp=studio.material('moon · shrine glass',{kind:'gold',side:THREE.DoubleSide,
      emissive:0xffa34d,emissiveIntensity:.517,hatch:.723})
  studio.mount(wax,lamp,'Last Stair · pilot lights',206,false)
  return chains
}
