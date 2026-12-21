import * as THREE from 'three'
import {Carving,glaze} from '../carve.js'
import {random,smooth,TAU,noise} from '../land.js'

const {sin,cos,abs,PI,hypot,min}=Math
const bed=0x353532,lichen=0x646547,sage=0x68816a
const pale=0x9c906e,warm=0x877154,gold=0xad7833

// The broad stones come out of one inclined bed. Overlapping their
// lower hems leaves dark shelves for the small silver plants.
function shelf(out,x,y,z,r,h,rand,n=9){
  const lean=rand(0,TAU),pitch=rand(.046,.16),thin=rand(.62,.974)
  const tone=glaze(bed,warm,rand(.12,.737))
  const cap=glaze(sage,lichen,rand(.24,.9))
  const ribs=[]
  for(let i=0;i<n;i++){
    const a=TAU*(i+rand(-.18,.18))/n
    const fade=rand(.771,1.075)
    const R=r*rand(.826,1.067)
    const tip=cos(a-lean)*pitch
    const x0=R*sin(a),z0=R*cos(a)*thin
    const point=(k,m,i)=>[x+x0*k+.116*m*r,y+m*h,z+z0*k+.054*m*r,fade*i]
    ribs.push([point(.921,-.328,.347),point(1,.29+.54*tip,.54),
     point(.937,.706+tip,.849),point(.761,.964+tip,1.024),point(.731,1+tip,1.159)])
  }
  const top=[x+.156*r,y+h*.974,z+.057*r,.756]
  for(let i=0;i<n;i++){
    const p=ribs[i],q=ribs[(i+1)%n]
    for(let j=0;j<4;j++)out.quad(p[j],q[j],q[j+1],p[j+1],
      j===3?cap:tone,rand(.779,1.107)*(j===2?.846:1))
    out.triangle(p[4],q[4],top,cap,rand(.896,1.027))
  }
}
function cutRock(out,x,y,z,r,h,rand){
  const base=[],top=[],m=5
  const tint=glaze(sage,pale,rand(0,.86))
  for(let i=0;i<m;i++){
    const a=TAU*i/m+.035
    const u=r*sin(a)*rand(.77,1.04),v=r*cos(a)*rand(.637,1.05)
    base.push([x+u,y-.047,z+v,.444])
    top.push([x+u*.81+.157*r,y+h*rand(.614,1.12),z+v*.731,.829])
  }
  out.wall(base,top,tint,rand(.563,.937))
}

// Narrow blades of pennywort spill from the broken edges. The stems
// follow the lip at first, then fall clear of the carved stone.
function pendants(rock,start,length,lean,rand){
  const [x,y,z]=start,stem=[]
  const pitch=rand(.1,.271),leaf=glaze(0x284332,0x837d34,rand(.09,.91))
  const count=Math.ceil(length*4.5)
  for(let j=0;j<=count;j++){
    const t=j/count
    const X=x+lean*t+.084*sin(t*8)
    const Y=y-length*t
    const Z=z-pitch*sin(t*PI)-.108*t
    stem.push([X,Y,Z,.032-.023*t,.421+rand(.079,.58)])
    if(!j)continue
    for(const side of [-1,1]){
      const k=rand(.083,.213)*(1.21-.73*t)
      const rise=rand(-.142,.081)
      const reach=k*side
      const root=[X,Y,Z,.56]
      const tip=[X+reach,Y+rise,Z-.13,.994]
      const rib=[X+reach*.63,Y+rise*.5,Z-.117,1.173]
      const P=[X+reach*.38,Y+rise*.386+.079,Z-.066,.726]
      const Q=[X+reach*.446,Y+rise*.466-.046,Z-.064,.943]
      // Triangulate each half through its own shoulder. Cutting both
      // along root to tip draws the same central triangle twice.
      rock.quad(P,tip,rib,root,leaf)
      rock.quad(Q,root,rib,tip,leaf,.671)
    }
  }
  rock.tube(stem,0x61512f,4)
}

// A broken horizon from the old armillary. The deep relief around its
// outer rim catches narrow strips of sky between the last voussoirs.
function meridian(rock,trim,nav,rand,x,z,r,last,turn,sign){
  const count=Math.ceil(r*last/1.14),lip=.154*r
  const start=-.073
  const target=(a,d,k)=>{
    const b=(r+d*lip)*cos(a)-r
    const h=(r+d*lip)*sin(a)
    return [x+sign*(cos(turn)*b+sin(turn)*k*lip),42+h,z-sin(turn)*b+cos(turn)*k*lip]
  }
  for(let j=0;j<count;j++){
    const a=start+(last-start)*j/count+.0018,b=start+(last-start)*(j+1)/count-.0018
    const width=rand(.831,1.037),shade=rand(.701,1.061)
    const rows=[[-.65,-.61,.89],[-.62,-.74,.918],[-.527,-.792,.991],[-.468,-.66,.846],
      [-.421,-.6,.573],[-.29,-.672,.891],[.327,-.671,.753],[.413,-.59,.613],
      [.523,-.831,1.051],[.679,-.832,.91],[.829,-.592,.737],[.789,.481,.796],
      [.56,.671,.691],[-.587,.577,.791],[-.65,-.61,.89]]
    const shape=(t,k,i)=>{
      const [d,v,lum]=rows[i]
      const bevel=j===count-1?k*(rand(-.069,.061)-.148*abs(d)+.116*d):0
      const flake=sin(d*14.7+z*17.36+k*4.95+j*8.37)
      return [...target(t+bevel,d*width+.023*flake,v+.018*flake),lum*shade]
    }
    const atA=rows.map((_,i)=>shape(a,0,i))
    const atB=rows.map((_,i)=>shape(b,1,i))
    // Each voussoir has a recessed channel between two lips. A fan
    // from either corner would cross both recesses on the exposed ends.
    const tint=glaze(bed,warm,rand(.412,.654))
    rock.wall(atA.slice(0,-1),atB.slice(0,-1),tint,1,false)
    for(const ring of [atA,atB]){
      const t=ring===atA?a:b
      const plan=ring.slice(0,-1).map(p=>{
        const dx=(p[0]-x)*sign,dz=p[2]-z
        const radial=(dx*cos(turn)-dz*sin(turn))*cos(t)+(p[1]-42)*sin(t)
        return new THREE.Vector2(radial,dx*sin(turn)+dz*cos(turn))
      })
      for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(plan,[])){
        if(ring===atA)rock.triangle(ring[k],ring[j],ring[i],tint,.66)
        else rock.triangle(ring[i],ring[j],ring[k],tint)
      }
    }
    const m=(a+b)*.5
    const p=target(m,0,0)
    if(p[1]<45.93)nav.trunk(p[0],p[2],.69*lip+.247,p[1]-41.2,41.91)
    else nav.trunk(p[0],p[2],.81*lip+.42,2.61*lip,p[1]-1.24*lip,true)
    if(j%3!==2){
      const A=target(m,-.186,-.695),B=target(m,.208,-.695)
      trim.rod(A,B,.062*lip,gold,5,.049*lip)
    }
  }
  const green=random(17914+Math.round(183*r))
  const knots=r>6?17:6
  for(let j=0;j<knots;j++){
    const a=last*green(.317,.97)
    const p=target(a,.612,-.777)
    const h=min(p[1]-42.1,green(.883,3.163))
    const root=target(a,.631,-.429)
    if(h>.34){
      rock.rod(root,p,.044,0x3e5123,5,.031)
      pendants(rock,p,h,green(-.304,.332),green)
    }
    cutRock(rock,root[0],root[1],root[2],green(.091,.223),green(.109,.335),green)
  }
  for(let k=0;k<3;k++)cutRock(rock,x+rand(-.7,.7),42,z+rand(-1,1),rand(1.1,1.68),rand(.53,1.54),rand)
}

function bulb(rand){
  const plant=new Carving()
  // Sword leaves fold back on themselves, pale along the keel.
  for(let i=0;i<9;i++){
    const a=i*2.397,spread=rand(.243,.597),reach=rand(.24,.746)
    const u=sin(a),v=cos(a),w=rand(.039,.085)
    // The leaves turn in the wind along a fine pale keel. Use the same
    // number of random samples as the surrounding garden for repeatability.
    const tint=glaze(sage,lichen,.38+.25*sin(i*1.81))
    plant.surface(tint,2,5,(s,t)=>{
      const edge=2*s-1,turn=a+.42*t*sin(2.9*i+.31)
      const side=edge*w*.73*(.047+.953*sin(t*PI)**.687)
      const length=spread*(.023+.978*t**1.64)
      const tip=.138*reach*sin(a)*t**4
      const y=reach*(sin(1.914*t)-.232*t*t)+tip-.034-.358*abs(side)
      return [sin(turn)*length+cos(turn)*side,y,cos(turn)*length-sin(turn)*side,
        (.236+1.041*t+.214*sin(t*PI))*(edge===0?1.16:.822+.087*edge)]
    })
  }
  for(let j=0;j<2;j++){
    const x=j?.154:-.187,h=j?.663:.894
    const lean=[0,.397,.638,.773,.916,1]
    const stem=lean.map(t=>[x*t*t,h*t,.081*sin(t*2.31+j),.016-.011*t,.648+.523*t])
    plant.tube(stem,sage,3)
    for(let i=0;i<4;i++){
      const angle=i*2.453+j*1.53
      const E=stem[2+i],u=sin(angle),v=cos(angle)
      const z=E[2],x=E[0],y=E[1]
      const N=new THREE.Vector3(u,.726+i*.27,v).normalize()
      const A=new THREE.Vector3(v,0,-u)
      const B=N.clone().cross(A)
      const radius=.124-i*.011
      const p=(d,a,r,k)=>[x+N.x*d+(A.x*sin(a)+B.x*cos(a))*r,
          y+N.y*d+(A.y*sin(a)+B.y*cos(a))*r,
          z+N.z*d+(A.z*sin(a)+B.z*cos(a))*r,k]
      // Leave a warm hollow, a bent rib and a slightly translucent lip.
      // The smaller upper blooms have yet to unfold.
      if(i===3){
        const crown=p(.145,0,.006),bud=p(.084,0,0)
        plant.tube([[x,y,z,.009,.514],[...bud.slice(0,3),.033,1.023],[...crown.slice(0,3),.006,1.219]],0xd6d9b3,5)
        continue
      }
      for(let k=0;k<6;k++){
        const a=TAU*k/6+.26*i
        const tone=k%2?0xd5d6c5:0xeedab6
        plant.surface(tone,2,3,(s,t)=>{
           const e=s*2-1,edge=abs(e)
           const d=.012+.104*sin(t*1.677)-.037*t**4+.012*cos(a)*t+.011*edge*t
           const q=p(d,a+e*(.54-.24*t)*(.337+.663*sin(t*PI)**.38),
             radius*(.071+.92*t)*(.856+.144*sin(t*PI)),.477+.754*t-.156*(1-edge))
           q[6]=glaze(tone,0xfffbf1,t**1.2*(.79+.145*edge))
           return q
        })
      }
      plant.rod(p(.051,0,0),p(.123,.54,.014),.008,0xbe772b,4,.011)
    }
  }
  return plant
}
// The front bank is within a few strides of the camera. Give the
// corollas here folded white lobes with a dark midrib and rust anthers.
function asphodel(rand){
  const plant=new Carving()
  for(let i=0;i<11;i++){
    const a=2.392*i,reach=rand(.39,.781),w=rand(.028,.057)
    const width=rand(.23,.516)
    const light=i%3===1?0x546844:0x75865c
    plant.surface(light,4,9,(u,v)=>{
      const edge=u*2-1
      const spin=a+v*.49
      const length=width*(.041+.96*v*v)
      const side=w*sin(PI*v)**.7*edge*(1+.051*sin(19*v+a))
      const lift=reach*sin(1.45*v)-.154*v*v*v+.007*abs(edge)
      return [length*sin(spin)+side*cos(spin),lift-.061,length*cos(spin)-side*sin(spin),
              (.24+.93*v)*(u===.5?1.31:.85)]
    })
  }
  const stalk=t=>new THREE.Vector3(.136*t*t+.064*sin(3.1*t),t-.04,.134*t*t)
  const line=[]
  for(let i=0;i<=10;i++){
    const point=stalk(i*.108)
    line.push([...point.toArray(),.014-.00082*i,.582+.061*i])
  }
  plant.tube(line,0x7d8d46,4)
  for(let j=0;j<9;j++){
    const a=j*2.491+.54
    const stem=stalk(.587+.062*j)
    const n=new THREE.Vector3(sin(a),.296+j*.144,cos(a)).normalize()
    const w=new THREE.Vector3(cos(a),0,-sin(a))
    const d=n.clone().cross(w)
    const head=stem.clone().addScaledVector(n,rand(.057,.116))
    const open=j<6?rand(.082,.133):.027
    plant.rod(stem.toArray(),head.toArray(),.008,sage,3,.005)
    const p=(bearing,r,l,light,colour)=>{
      const v=head.clone().addScaledVector(w,r*cos(bearing)).addScaledVector(d,r*sin(bearing))
        .addScaledVector(n,l)
      return [v.x,v.y,v.z,light,0,0,colour]
    }
    if(j>=6){
      const k=head.clone().addScaledVector(n,.043)
      const tip=head.clone().addScaledVector(n,.086)
      plant.tube([[...head.toArray(),.012,.644],[...k.toArray(),.022,1.134],
        [...tip.toArray(),.006,1.04]],j>7?0x99944e:0xe2dca6,5)
      continue
    }
    for(let k=0;k<6;k++){
      const theta=k*TAU/6+rand(-.082,.082)
      const height=rand(.029,.067)
      plant.surface(0xfff5da,4,6,(u,v)=>{
        const radius=open*(.11+.91*v)
        const curve=height*1.21*sin(v*2.29)+.031*v*v+.006*sin(v*9+k*1.539)*v
          const delta=(u*2-1)*(.584-.233*v)*(.059+.941*sin(PI*v)**.431)
        const middle=u===.5
        return p(theta+delta,radius,curve+.012*abs(delta)+.009*sin(v*2.2+k),
          .614+.62*v,middle?0xd2c397:0xfff7de)
      })
      const seed=p(theta,.024,.076),tip=p(theta,.034,.088)
      plant.rod(seed,tip,.006,0xffbe4a,3,.004)
    }
  }
  return plant
}
function sedge(rand){
  const brush=new Carving()
  for(let i=0;i<16;i++){
    const a=i*2.374,l=rand(.166,.421),h=rand(.136,.481)
    const u=sin(a),v=cos(a)
    const c=i%4===1?0x9c9549:i%2?0x435b44:0x757940
    // A pair of long facets broke into bright diamonds near the camera.
    // Turn a tapering ribbon outwards from a dark base and thin it as it
    // goes over the crest, retaining some dry, broken outer culms.
    const arch=.103+.062*sin(4.348*i),bend=.211*sin(a*2.843)
    const ink=glaze(c,0x5d693b,.31)
    const width=(.0105+.0061*cos(i*2.17))*(1+.361*h)
    const spans=i%3===0?6:4
    const point=(s,t)=>{
      const side=2*s-1
      const twist=bend*t*t+.17*sin(t*3.83+i)*t
      const length=l*(.118+.912*t**1.568)
      const offset=side*width*(.94+.174*sin(t*3.76))*(1-.978*t**3)
      const q=length*sin(twist)+offset
      const y=(h+.034)*t-.061+arch*sin(t*PI)+.51*offset*sin(i+t*5.1)
      const luminance=(.223+1.038*t+.191*sin(t*PI))*(.891+.147*side)
      return [u*length+v*q,y,v*length-u*q,luminance]
    }
    // One apex per blade keeps the tip sharp on close passes and avoids
    // submitting an almost invisible second triangle in every instance.
    const start=brush.count
    for(let j=0;j<spans;j++)for(let s=0;s<2;s++)
      brush.point(point(s,j/spans),ink,1,s,j/spans)
    brush.skin(start,1,spans-1)
    const tip=brush.point(point(.5,1),ink,1,.5,1)
    brush.f.push(tip-2,tip-1,tip)
  }
  return brush
}
function plantPack(studio,name,plant,locations,range,wind){
  const dye=studio.material('moon · '+name,{kind:'leaf',side:THREE.DoubleSide,hatch:.821,wind})
  const mesh=new THREE.InstancedMesh(plant.geometry(),dye,locations.length)
  const transform=new THREE.Object3D(),tone=new THREE.Color()
  let i=0
  for(const [x,y,z,angle,s,h,warmth] of locations){
    // Keep the high blossoms to either side of the approach. Low plants
    // remain in front of the lens as the view opens onto the staircase.
    const nearLens=name==='white racemes'&&x>5.82&&x<8.37&&z<521
    const cx=nearLens?x+(x<7?-1.23:1.31):x
    transform.position.set(cx,y,z)
    transform.rotation.set(.061*sin(angle),angle,.093*cos(angle*3))
    transform.scale.set(s,nearLens?h*.872:h,s)
    transform.updateMatrix()
    tone.setRGB(warmth,warmth*1.007,warmth*.893)
    mesh.setMatrixAt(i,transform.matrix);mesh.setColorAt(i++,tone)
  }
  mesh.computeBoundingBox();mesh.computeBoundingSphere()
  studio.add(mesh,'Last Stair · '+name,range,false)
}

export function moonGarden(state,trim){
  const {land,nav,studio}=state
  const rand=random(31977)
  const rock=new Carving(),shards=new Carving()
  const flowers=[],grass=[],corollas=[]
  const scatter=(field,x,z,h,scale)=>{
    const a=rand(0,TAU)
    const k=rand(.717,1.247)
    field.push([x,h,z,a,k*scale,scale*rand(.84,1.51),rand(.644,1.239)])
  }
  function crag(x,z,r,h,flower=true){
    const y=land.heightAt(x,z)
    shelf(rock,x,y,z,r,h,rand)
    nav.trunk(x,z,r*.894,h*1.16+.113,y-.071)
    if(flower)for(let i=0;i<3;i++){
      const a=rand(0,TAU),w=r*rand(.128,.558)
      scatter(i?grass:flowers,x+sin(a)*w,z+cos(a)*w*.62,y+h*.935,rand(.61,1.071))
    }
    for(let i=0;i<6;i++){
      const a=rand(0,TAU),w=r*rand(.775,1.308)
      const u=x+sin(a)*w,v=z+cos(a)*w*.771
      const size=rand(.176,.638)
      const lift=size*rand(.37,.819)
      cutRock(shards,u,y,v,size,lift,rand)
      if(lift>.206)nav.trunk(u,v,size*.878,lift+.096,y-.041)
      if(i%3===1)scatter(grass,u,v,y+lift*.79,rand(.796,1.181))
    }
  }
  for(const side of [-1,1]){
    const sh=side<0
    // Burial stones at the threshold, fallen masonry along the outer
    // flanks, a rough nest of rock at each wrist and a lower far bank.
    for(const [x,z,r,h] of [
      [sh?9.62:10.4,530.66,1.46,.599],[sh?11.8:12.41,532.08,2.17,1.037],
      [sh?7.04:9.03,534.2,1.412,.611],[sh?5.49:7.61,539.3,1.214,.447],
      [7.97,541.65,2.03,.659],[13.42,540.18,1.41,.436],
      [6.72,546.62,1.13,.784],[6.321,549.21,.911,.599],[6.81,551.17,1.29,.624],
      [7.08,554.137,1.376,.992],[8.647,555.528,1.418,.85],
      [11.12,553.729,1.534,.641],[13.87,554.283,2.047,.719],
      [15.18,557.18,1.711,.998],[12.91,560.716,1.419,.55],
      [8.26,561.68,1.704,.723],[7.36,568.68,2.07,1.31],
      [12.52,571.24,1.77,.879],[23.41,548.221,2.329,1.451],
      [25.91,546.31,1.934,.731],[19.71,544.62,1.489,.411],
      [25.14,561.24,3.044,1.78],[29.16,557.759,2.971,1.942],
      [31.62,560.041,2.369,1.693],[20.51,562.9,1.845,.898],
      [27.66,575.31,3.479,1.45],[22.39,578.2,2.972,1.134],
      [17.72,581.96,3.616,1.37],[9.66,577.96,2.703,.913],
      [3.34,573.19,2.486,.911],[19.58,534.03,2.24,1.33]
    ])crag(side*(x+rand(-.19,.19)),z+rand(-.35,.37),r,h*rand(.79,1.237))
    meridian(rock,trim,nav,rand,side*(sh?29.6:30.48),sh?556:560,sh?8.916:7.343,
      sh?1.741:1.52,sh?.362:-.139,side)
    meridian(rock,trim,nav,rand,side*(sh?12.39:13.7),sh?532.91:534.37,
      sh?3.601:4.36,sh?.729:.991,sh?.474:-.268,side)
    // Sparse, staggered patches leave standing room between the stones.
    for(let j=0;j<126;j++){
      const near=j<48
      const z=near?rand(528.7,549.17):rand(530.1,583)
      const t=z<=544?3.507:5.694
      const x=side*rand(t+.47,near?12.416:31.77)
      if(hypot(x,z-552)>38.53)continue
      const head=noise(x*.197,z*.143,344)
      for(let k=0;k<(near?7:5);k++){
        const a=rand(0,TAU),w=rand(.067,near?1.19:2.491)
        const u=x+sin(a)*w,v=z+cos(a)*w
        if(abs(u)<(v<544?3.34:5.41)||v<528.51||hypot(u,v-552)>40.69)continue
        const y=land.heightAt(u,v)
        const white=(k===0&&near)||(k<3&&head>.657)
        const size=white?rand(.621,1.123):rand(.931,1.776)
        scatter(white?flowers:grass,u,v,y-.021,size)
      }
    }
    for(let i=0;i<168;i++){
      const z=rand(528.21,568.6)
      const x=side*rand(z<543.8?3.26:5.646,z<545?11.64:22)
      cutRock(shards,x,42,z,rand(.041,.369),rand(.037,.154),rand)
    }
  }
  // Low, irregular planting on the near side of the transverse track.
  // Keep both sides of the crossing open to a horse taking a wide turn.
  for(const side of [-1,1]){
    const a=side>0?7.39:6.127
    for(let k=0;k<4;k++){
      const x=side*(a+k*2.46)
      const z=rand(517.76,518.81)
      crag(x,z,rand(.574,.953),rand(.293,.497),false)
      for(let j=0;j<33;j++){
        const u=x+rand(-1.153,1.224),v=z+rand(-1.617,.918)
        scatter(j%12===0?corollas:grass,u,v,land.heightAt(u,v)-.018,rand(.764,1.357))
      }
    }
  }
  studio.mount(rock,'stonework','Last Stair · collapsed meridians and scarp',205,true)
  studio.mount(shards,'stonework','Last Stair · the fallen stones',79,false)
  plantPack(studio,'asphodels',bulb(rand),flowers,85,.014)
  plantPack(studio,'white racemes',asphodel(rand),corollas,49,.021)
  plantPack(studio,'coastal sedge',sedge(rand),grass,71,.024)
}
