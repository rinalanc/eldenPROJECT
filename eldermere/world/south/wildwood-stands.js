import {random,TAU} from '../land.js'

const {sin,cos,sqrt,abs,max,min,floor}=Math
const FIR=0,SPRUCE=1,LARCH=2,ASH=3,BLASTED=4,OAK=5,BEECH=6
const pine=[FIR,FIR,SPRUCE,FIR,LARCH,SPRUCE,ASH]
const high=[SPRUCE,SPRUCE,FIR,SPRUCE,LARCH,ASH]
const elder=[OAK,FIR,OAK,BLASTED,OAK,ASH,LARCH]
const gold=[BEECH,BEECH,LARCH,BEECH,BEECH,OAK,ASH]
const ash=[ASH,BLASTED,ASH,FIR,ASH,LARCH,BLASTED]
const storm=[BLASTED,ASH,ASH,BLASTED,SPRUCE]

// A wood edge is rarely a straight line. Each stand follows a ridge,
// hollow or stream. The long clear sweeps between them are open rides.
// x, z, half-spans, bearing, number of stems, population, stature
const stands=[
  [-21,43,7,16,.4,8,elder,1.04],[26,49,9,13,-.3,9,high,.92],
  [-39,65,15,19,.1,15,pine,.98],[38,69,9,24,.66,12,elder,.96],
  [72,84,15,39,1.36,23,pine,.98],[107,107,28,12,-.4,13,gold,.83],
  [-101,82,41,13,.3,21,high,1.13],[-147,115,43,18,-.32,24,elder,.96],
  [-205,130,24,19,.76,19,pine,.97],[201,121,31,24,.31,24,gold,1.04],

  [-18,122,8,21,.43,13,pine,.82],[19,148,11,33,.29,17,elder,.84],
  [-27,177,17,31,-.31,24,high,1.02],[63,173,23,29,.8,21,gold,.86],
  [-79,155,29,13,.82,17,ash,.98],[-86,207,12,37,.52,21,elder,1.08],
  [102,197,19,34,.21,15,gold,1.01],[55,225,18,25,.73,23,pine,.98],
  [22,239,13,29,.17,13,ash,.88],[-29,216,14,32,.48,22,ash,.76],
  [-189,243,48,23,-.33,28,pine,1.08],[181,237,39,21,-.7,24,gold,.96],
  [-232,184,14,38,.26,17,elder,.87],[235,187,13,47,.18,27,high,.92],
  [-229,290,17,33,.14,18,high,1.19],[211,283,31,50,1.03,41,pine,1.02],
  [149,271,34,17,.59,19,ash,.81],[-117,251,16,28,1.25,17,ash,.95],

  // Broken boughs by the flooded town, bare on the windward slopes.
  [-61,297,17,43,-.23,23,ash,1.03],[49,313,17,27,.38,19,ash,.91],
  [-31,351,26,12,.29,14,ash,.74],[96,343,14,36,.22,14,elder,.88],
  [-176,307,27,36,.12,21,storm,1.09],[186,324,42,22,.33,22,ash,.72],
  [-113,357,38,15,.84,14,storm,.97],[213,374,26,16,-.7,19,pine,.94],
  [-226,381,12,47,-.2,17,storm,.79],[-216,439,18,45,.16,14,storm,.97],
  [234,424,12,33,-.5,18,high,1.08],[-106,415,13,31,.17,9,storm,.69],
  [67,392,36,12,.91,11,ash,.87],[105,444,16,28,.42,20,high,.93],

  // The final ascent narrows between two ragged crests of spruce.
  [-43,407,27,14,.55,18,pine,.92],[34,432,13,33,.28,24,high,1.13],
  [-73,452,41,12,-.64,32,high,.91],[-31,475,12,26,-.36,18,pine,1.09],
  [51,475,19,27,1.22,24,pine,.94],[-150,493,35,20,.13,25,storm,.91],
  [153,483,37,18,.8,23,ash,.88],[-117,537,48,17,-.82,37,high,1.02],
  [97,529,39,21,-.39,23,high,.89],[132,572,43,9,-.23,21,pine,.98],
  [-53,565,17,38,.22,18,high,.87],[51,572,25,12,.43,17,ash,.77]
]

// Individually placed trees on the brows of the hills. Leave windows
// through to the flying whale, the central bell and the cinder spire.
const sentinels=[
  [-12.7,72,OAK,1.28,.14],[15.84,77.62,ASH,1.31,3.62],
  [-21,79,SPRUCE,1.1,.3],[22,84,LARCH,.92,2.31],
  [-12.7,109,FIR,1.03,.53],[14.4,117,BLASTED,.94,3.07],
  [21,138,FIR,1.27,1.23],[-23.8,164,ASH,1.39,2.79],
  [-63,119.4,BLASTED,1.11,.7],[-102,134,OAK,1.22,4.96],
  [43,129,BEECH,1.12,4.05],[83,125,BEECH,1.31,.5],
  [99.4,170.4,BEECH,.97,4.74],[-101,204,ASH,1.29,5.33],
  [25,257,ASH,1.09,2.06],[-81,268,BLASTED,.92,.73],
  [81,254,OAK,1.17,5.11],[-78,323,ASH,1.23,6.17],
  [-130,341,BLASTED,1.13,2.7],[95,331,LARCH,1.15,5.02],
  [19,386,SPRUCE,1.23,3.72],[-17,414,FIR,1.37,6.01],
  [21,470,ASH,1.42,2.72],[-53,494,SPRUCE,.94,.92]
]

export function survey({south,land,nav},species) {
  const plots=species.map(()=>[]),roots=new Map()
  const ground=land.heightAt
  function plant(x,z,id,scale,yaw,seed,hero=false) {
    const ax=abs(x)
    if(z<25||z>585||ax>255||z<64&&ax<=17||!south.inside(x,z))return
    const zone=south.zone(x,z)
    if(zone.z>z&&zone.z-z<103&&abs(x-zone.x)<12)return
    const kind=species[id],r=random(seed)
    const sx=scale*r(.88,1.1),sz=scale*r(.84,1.13),sy=scale*r(.88,1.14)
    const radius=kind.r*max(sx,sz)*1.26
    if(zone.d-radius<49.1)return
    const path=south.path(x,z)
    if(path<max(4.94+radius,(kind.mid?1.17:.88)*kind.w*max(sx,sz)+1.85))return
    const base=ground(x,z),h=sy*kind.h,reach=(kind.mid?1.27:1)*kind.w*max(sx,sz)
    // Leave the full width of the arcade open, including the top of
    // the arches and the breach through which the whale is visible.
    if(x>36&&abs(z-316)<7.2+reach)return
    if(abs(x+135)<11+reach&&z>307-reach&&z<343+reach)return
    if(z>60&&z<382&&!hero){
      const d=z-52
      if(ax<max(7,d*.071)+reach&&z<275)return
      if(abs(ax-.438*d)<d*.084+reach&&base+h*1.18>14+.014*d)return
    }
    if(z>354&&z<505&&ax<max(10,(z-348)*.076)+reach)return
    if(nav.clear&&!nav.clear(x,z,radius+.22))return
    const t=min(1,radius*1.3)
    const tilt=max(abs(ground(x+t,z)-base),abs(ground(x-t,z)-base),
      abs(ground(x,z+t)-base),abs(ground(x,z-t)-base))
    if(tilt>t*(hero?1.12:.75))return
    const y=base-.64*tilt*radius/t
    const index=floor(x/10)*256+floor(z/10),space=min(4.93,1.26+reach*.301)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const others=roots.get(index+256*i+j)
      if(others)for(const p of others){
        if((p.x-x)**2+(p.z-z)**2<(space+p.space)**2)return
      }
    }
    const light=r(.66,1.22),warm=r(-.185,.206)
    const tree={x,y,z,h,sx,sy,sz,yaw,space,light,warm,soil:base-y}
    if(!roots.has(index))roots.set(index,[])
    roots.get(index).push(tree)
    // The old clearing in front of the sword pilgrim. Reserve each
    // root's place in this grove so the neighbouring stands stay put.
    if(x< -112&&z>484&&z<502&&(
      ((x+133.4)/7.4)**2+((z-491)/3.4)**2<1||
      ((x+119.66)/3.3)**2+((z-496.87)/3.51)**2<1))return
    // A gap between two stands frames the moon and both wrists
    // when the kneeling effigies come into view on the western road.
    if(x< -40&&x> -61&&z>532&&z<546)return
    plots[id].push(tree)
    nav.trunk(x,z,radius,h+.26,y-.26)
    return true
  }
  sentinels.forEach(([x,z,id,s,a],i)=>{
    const seed=i*294+131
    if(plant(x,z,id,s,a,seed,true)||i>1)return
    // If a stone occupies one of the gateway banks, move along
    // the same line of sight so the view through the arch holds.
    for(const t of [1.075,.934,1.14,.86]){
      if(plant(x*t,52+(z-52)*t,id,s*t,a,seed,true))break
    }
  })
  stands.forEach(([x,z,w,d,angle,n,kinds,scale],i)=>{
    const seed=527+i*721,r=random(seed),s=sin(angle),c=cos(angle)
    for(let j=0;j<n;j++){
      const u=sqrt((j+r())/n),phi=2.399963*j+r(-.43,.43)+seed
      const a=sin(phi)*u*w,b=cos(phi)*u*d
      const type=kinds[floor(r()*kinds.length)]
      const size=scale*r(.75,1.13)*(1.17-.411*u*u)
      const yaw=type===ASH?r(-1.08,1.08):r(0,TAU)
      plant(x+a*c+b*s,z+b*c-a*s,type,size,yaw,seed+j*1823)
    }
  })
  return plots
}
