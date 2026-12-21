import {batch,stamp,PI,random,hash,mix,glaze,panel,sill,block,rubble} from './street-bench.js'
import {bay,shutters,hitch,wicket} from './street-front.js'
import {course,chamber,ridge,ash,dust,shale,umber} from './street-crown.js'
import {ivy,tussock,root} from './street-roots.js'
import {tradeFront,foundry} from './street-trades.js'
import {ruin} from './street-ruin.js'
import {quoins,cellar,wallTie} from './street-bond.js'
import {counter,merchantDoor} from './street-court.js'
const {sin,cos,min,max,abs,round,floor}=Math

// Stone gathered at a corner, first as a heavy batter, then in
// progressively shallower shoulders up to the spring of the roof.
function shoulder(b,u,t,z,h,w,d,tint,seed,rich){
  const tiers=rich?3:2
  for(let i=0;i<tiers;i++){
    const y=mix(t,h,i/tiers),end=mix(t,h,(i+1)/tiers)
    const width=w*(1-.52*i/tiers)
    const depth=d*(1-.617*i/tiers)
    const A=width*.5
    b.wall.box(u,(end+y)*.5,z+depth*.434,width,end-y+.016,depth,tint,.829)
    const Y=end-.151
    b.trim.wall([[u-A-.051,Y,z-.044],[u-A-.051,Y,z+depth+.018],
      [u+A+.041,Y,z+depth+.018],[u+A+.041,Y,z-.044]],
      [[u-A+.094,end+.057,z-.044],[u-A+.094,end+.057,z+depth*.543],
      [u+A-.094,end+.057,z+depth*.543],[u+A-.094,end+.057,z-.044]],dust,.938)
    sill(b.trim,u,Y-.043,z+depth*.5,width+.143,.117,depth+.095,tint)
    if(rich&&i===0){
      const k=round((Y-y)/.357)
      for(let j=0;j<k;j++){
        const a=mix(y,Y,j/k),dy=(Y-y)/k
        block(b.trim,u,a,z+depth+.024,width+.035,dy+.024,.129,glaze(tint,dust,.35),seed+j,.731+.36*hash(j,seed))
      }
    }
  }
}

function store(b,{seed,w,bottom,h,base,tint,doorAt=null,axis=false,rank=1,sealed=false,exchange=false,bells=false}){
  const rnd=random(seed*1781+86)
  const edge=w*.5,near=rank>0
  const span=rank===2||doorAt!=null
  const alcoves=doorAt!=null?2:span?3:2
  const doorside=doorAt!=null?Math.sign(doorAt):0
  const lip=rnd(.117,.216)
  const cuts=doorAt!=null?[-edge,doorAt*.145,edge]:Array.from({length:alcoves+1},(_,i)=>mix(-edge,edge,i/alcoves))
  const ledge=glaze(tint,dust,rnd(.29,.677))
  const blind=doorAt==null&&rnd()<.38
  for(let i=0;i<alcoves;i++){
    const a=cuts[i],c=cuts[i+1],x=(a+c)*.5
    const isDoor=doorAt!=null&&doorAt>a&&doorAt<c
    if((exchange||sealed)&&i===0){
      counter(b,a,c,bottom,h,base(x),tint,seed,exchange)
      b.lamps.push([c+.063,base(c)+3.502,.063,.057,.601])
    }else if(sealed&&i===1){
      hitch(b,a,c,bottom,h,base(x)+.052,tint,ledge,seed)
      merchantDoor(b,x,base(x)+3.511,.931,seed)
    }else if(isDoor){
      const low=base(doorAt)+.037
      const r=rank===2?rnd(.759,.942):.692
      const height=min(h-.57-low,rank===2?3.29:2.872)
      const rise=rank===2||rnd()>.47?r:r*1.484
      const spring=height-rise
      const rim=rank===2?.354:.227
      bay(b,b.wall,a,c,bottom,h,0,{gate:true,x:doorAt,bottom:low,r,rise,spring,trim:ledge,rim,seed,hood:true,
        depth:rank===2?.44:.292,wood:glaze(0x412d26,0x62483a,rnd(.019,.54))},tint,rank)
      if(rank>0){
        const y=low+.037
        sill(b.trim,doorAt,y,.049,r*2+.652,.159,.584,ash,.838)
        for(const s of [-1,1]){
          const u=doorAt+s*(r+rim*.733)
          const v=base(u)
          block(b.trim,u,v-.164,.231,.384,y-v+.482,.334,ledge,seed+s,.841)
        }
        if(rank===2){
          const u=doorAt-doorside*(r+.724)
          b.lamps.push([u,low+3.877,.113,doorside*-.171,.821])
          if(rnd()>.4)tussock(b,doorAt+doorside*(r+.373),low,.242,.292,seed+57)
        }
      }
    }else if(blind&&i===0||rank===0&&rnd()<.23){
      panel(b.wall,a,c,bottom,h,0,tint,.613,.755)
      const low=base(x)
      if(rank>0){
        rubble(b,a+.17,c-.11,low-.175,low+rnd(.4,.713),0,seed+i,ledge)
      }
      if(hash(seed,11+i)>.25&&h-low>1.72)cellar(b,x,low+(near?.867:.483),
        .639+.334*hash(seed+i,61),ledge,seed+i*37)
    }else{
      const tall=h-base(x)
      const narrow=rnd()<.384
      const r=narrow?rnd(.136,.224):rnd(.318,.518)
      const u=x+(doorAt==null?rnd(-.269,.269):0)
      const y=base(u)+min(tall*.459,rnd(.88,1.576))
      const rise=narrow?r*1.27:rnd(.34,.71)
      const spring=min(h-.396-y-rise,narrow?1.351:1.026)
      if(spring<.32){
        panel(b.wall,a,c,bottom,h,0,tint,.63,.824)
        continue
      }
      const lit=!narrow&&near&&rnd()<.268
      if(bells&&i===0){
        foundry(b,a,c,bottom,h,base(x),tint,seed)
        continue
      }
      bay(b,b.wall,a,c,bottom,h,0,{x:u,bottom:y,r,spring,rise,lit,trim:ledge,seed:seed+i,hood:rank>1,
        rim:narrow?.091:.152,style:rank>1&&!narrow?1:0},tint,rank)
      if(rank>0&&lit&&r>.379)shutters(b,u,y,.041,r,spring,r*.83,0x4d392d)
      if(rank>0){
        const n=base(u)
        rubble(b,a+.14,c-.092,n-.147,min(n+.444,y-.197),0,seed+i,ledger(seed,i,ledge))
      }
    }
  }
  if(near){
    const x=(doorAt==null?(rnd()>.5?-1:1):-doorside)*(edge-.499)
    const y=base(x)
    if(axis||rank>1){
      shoulder(b,x,y-.343,.022,h+.118,.839,.296,ledge,seed,true)
      ivy(b,x+.153,y+.03,.284,h-y-.146,x>0?-1:1,seed,.816)
      root(b,x,y+.025,.311,.76,1,seed+493)
    }else if(rnd()>.269)shoulder(b,x,y-.121,.011,h+.073,.742,.261,tint,seed,false)
    if(rank>1){
      const u=-x,v=base(u)
      shoulder(b,u,v-.173,.017,h+.382,.781,.263,ledge,seed+137,false)
      if(rnd()>.391)ivy(b,u-.301,v,.248,h-v+.773,x>0?-1:1,seed+37,.784)
    }
  }
  course(b,0,h-.051,0,w+.064,ledge,lip,rank>1&&seed%2===1,w)
}
function ledger(seed,i,tint){return glaze(tint,ash,hash(seed,i)*.538)}

// The upper store room projects a handspan from the wall. A dark
// chamfer passes across the base to the pair of wedge-shaped brackets.
function oriel(b,x,bottom,top,a,c,tint,seed){
  const half=.777,front=.268
  const low=bottom+.337,high=top-.403
  panel(b.wall,a,x-half,bottom,top,0,tint,.417,.711)
  panel(b.wall,x+half,c,bottom,top,0,tint,.417,.711)
  panel(b.wall,x-half,x+half,bottom,low,0,tint,.306,.563)
  panel(b.wall,x-half,x+half,high,top,0,tint,.431,.678)
  const color=glaze(ash,dust,hash(seed,133))
  const g=b.trim
  for(const s of [-1,1]){
    const u=x+s*half
    g.quad([u,low,0,.331],[u,low,front,.714],[u,high,front,.723],[u,high,0,.443],ash)
    const q=x+s*.496
    g.wall([[q-.079,low-.41,.045],[q+.082,low-.41,.045],[q+.079,low-.41,-.051],[q-.081,low-.41,-.051]],
      [[q-.148,low-.02,.296],[q+.136,low-.02,.296],[q+.136,low-.02,-.038],[q-.138,low-.02,-.038]],
      color,.834)
    const l=s<0?x-half:x
    bay(b,b.wall,l,l+half,low,high,front,{x:x+.356*s,bottom:low+.22,
      r:.174,spring:high-low-.812,rise:.322,trim:color,rim:.079},tint,0)
    g.prism(u-s*.061,low+.03,front+.023,.052,.057,high-low-.024,ash,5,.792)
  }
  g.box(x,low,.151,1.671,.126,.417,color,.914)
  g.box(x,high-.053,.152,1.686,.112,.413,color,.927)
  b.tile.quad([x-.894,high+.011,.389],[x+.894,high+.011,.389],
    [x+.816,high+.304,-.046],[x-.816,high+.304,-.046],shale)
  b.metal.rod([x-.885,high+.016,.383],[x+.885,high+.016,.383],.028,0x513e2b,4)
}
function gallery(b,w,y,h,tint,seed,rich,upper,kind,sealed){
  const rnd=random(seed*43+715)
  const edge=w*.5,step=h-y
  const room=rich&&step>2.27
  const n=upper?rnd()>.53?4:3:kind===2?2:3
  const paired=room&&!upper&&rnd()>.413
  const rise=upper?.328:rnd(.316,.656)
  const tall=!upper&&rnd()>.383
  const bottom=y+step*(upper?.353:tall?.221:.317)
  const spring=max(.331,min(h-.419-bottom-rise,tall?step*.476:step*.313))
  for(let j=0;j<n;j++){
    const a=mix(-edge,edge,j/n),c=mix(-edge,edge,(j+1)/n)
    const center=(a+c)*.5
    if(rnd()>(upper?.81:.861)&&(!room||j!==1)){
      if(kind===0&&hash(j+107,seed)>.344){
        const r=.091
        bay(b,b.wall,a,c,y,h,0,{x:center+.183,bottom:y+.384*step,
          r,spring:min(1.131,step*.311),rise:.154,trim:ash,rim:.077},tint,0)
      }else panel(b.wall,a,c,y,h,0,tint,.591,.861)
      continue
    }
    const pair=paired&&(j===1||n===2)
    const count=pair?2:1
    const r=upper?.224:pair?.239:tall?.351:rnd(.226,.4)
    const shape=tall?r*1.51:upper?.214:pair?r*1.204:rise
    const lit=room&&rnd()>(upper?.976:.83)||sealed&&j===1&&!upper
    if(kind===0&&j===1&&!upper&&step>2.369&&hash(seed,459)>.706&&!lit&&!pair){
      oriel(b,center,y,h,a,c,tint,seed)
      continue
    }
    for(let i=0;i<count;i++){
      const u=center+(i-(count-1)*.5)*.741
      const q=(i===0?a:center),p=i+1===count?c:center
      const glazeSeed=seed+j*31+i
      const glass=room||(!upper&&hash(glazeSeed,617)>.64)
      bay(b,b.wall,q,p,y,h,0,
        {x:u,bottom,r,rise:shape,spring,lit,trim:ledger(seed,j,dust),rim:upper?.102:.126,
          seed:glazeSeed,hood:room&&!pair&&!upper&&hash(seed,191)>.48},tint,glass?1:0)
      if(kind===0&&!pair&&hash(seed+j,426)>.634)
        wicket(b,u,bottom,r,spring,seed+j*53,!lit&&hash(j+seed,771)>.477)
    }
    if(pair){
      sill(b.trim,center,bottom-.157,.037,1.854,.134,.317,dust,.741)
      if(kind===1)for(const sign of [-1,1]){
        sill(b.trim,center+sign*.583,bottom-.346,.042,.209,.264,.196,umber,.773)
      }
    }
  }
  if(!upper)course(b,0,h-.021,0,w+.038,tint,.143,false,w)
}

function front(house,{u,v,yaw,width:w,kind,side,seed,tint,base,rich,ex,first,eaves,sealed,bells}){
  const b=batch()
  const axis=side===0,flank=side===1||side===3
  const entrance=axis||rich&&side===3&&kind===1
  const rank=axis?(rich?2:1):((rich&&flank)||sealed?1:0)
  const dir=kind===1||kind===2?-1:1
  const doorAt=entrance?dir*w*(side===0?(ex?.309:.216):.126):null
  const floor=first
  const exchange=side===3&&kind===2
  store(b,{seed,w,bottom:-2.21,h:floor,base,tint,doorAt,axis,rank,sealed,exchange,bells})
  const last=eaves-floor
  const split=last>4.766
  const y=split?floor+last*.533:eaves
  gallery(b,w,floor,y,tint,seed+19,rank>0,false,kind,sealed)
  if(split)gallery(b,w,y,eaves,tint,seed+108,rank>0,true,kind)
  if(rich)course(b,0,eaves-.21,0,w+.041,ledger(seed,17,dust),.196,true,w)
  if(hash(seed,38)>.457&&(!axis||!kind)){
    for(const s of [-1,1])wallTie(b,s*(w*.5-.773),floor+.517,seed+s*17)
  }
  if(axis&&kind)tradeFront(b,kind,w,floor,y)
  stamp(house,b,u,0,v,yaw)
}

// Fenestration above the eaves. Front, right, back and left hips are
// numbered around each house in the direction of its door. Offsets
// keep the ventilation shafts clear of the chimney breasts.
function roofRooms(x,z){
  if(x===-11.03)return [[3,.231,.926,'low']]
  if(x===-11.51)return [[3,.563,.797,'single']]
  if(x===-23.42)return z< -246
    ?[[0,.739,.843,'vent'],[1,-.934,1.066,'lit']]
    :[[0,-.883,1.084,'pair'],[0,1.334,.713,'vent'],[1,-.533,.786,'low'],[2,.093,1.39,'single']]
  if(x===-35.25)return z< -232
    ?[[1,-.962,.863,'vent'],[1,.759,.894,'vent']]
    :[[0,.169,.868,'single'],[1,-.768,.725,'vent']]
  if(x===-47.08)return z< -246
    ?[[0,.967,1.037,'low']]
    :[[3,-.249,.857,'single'],[1,-1.668,.838,'low']]
  if(x===11.03)return [[2,-.524,.865,'pair']]
  if(x===23.42)return [[0,-.528,1.144,'single'],[3,-1.002,.918,'vent']]
  if(x===35.25)return z< -218
    ?[[2,-.639,1.113,'lit'],[3,.179,.732,'vent']]
    :[[2,.721,.826,'low']]
  if(x===47.08)return z< -246
    ?[[3,.676,.966,'low']]
    :z< -231?[[0,-.544,.994,'single'],[3,.344,.834,'vent']]
    :[[0,.82,.927,'single'],[1,.153,.791,'vent']]
}
function crown(b,w,d,h,rise,tint,kind,seed,rooms,gable,finish){
  const rnd=random(seed*67+781)
  const e=w*.5,k=d*.5
  const slate=glaze(0x373b3b,0x754d3d,rnd(.091,.753))
  const color=glaze(tint,ash,.187)
  if(kind===1){
    // A corner room projects over the spring of the porter’s door.
    ridge(b,0,h,0,w,d,rise*.674,slate,seed,true,rooms)
    chamber(b,e-1.481,h-.861,k-1.183,3.174,3.158,5.14,color,4,true)
    chamber(b,-e+1.212,h-.577,-k+1.087,2.459,2.87,1.85,color,83,false,'stair')
  }else if(kind===2){
    ridge(b,0,h,0,w,d,rise*.761,slate,seed,true,rooms)
    const x=-e+.899
    b.wall.box(x,h-1.25,-k+1.299,1.927,3.858,1.627,tint,.749)
    chamber(b,x,h-.182,-k+1.285,2.196,2.34,4.54,color,9,true)
    chamber(b,e-1.176,h-.41,-k+1.001,2.44,2.367,0,color,41)
  }else if(kind===3){
    // A crenellated south wall, dark lead above, a tall thin corner
    // pinion rising beside the arch on the approach from the gate.
    ridge(b,0,h,0,w-.613,d-.456,rise*.811,slate,seed,true,rooms)
    for(const s of [-1,1]){
      b.wall.box(0,h+.142,s*(k-.11),w-.043,.749,.436,tint)
      const n=9
      for(let i=0;i<n;i++){
        const x=(w-.658)*((i+.5)/n-.5)
        const a=.389+hash(i,seed)*.232
        b.wall.box(x,h+.517+a*.5,s*(k-.093),.554,a,.412,tint)
      }
    }
    chamber(b,-e+1.072,h-1.18,k-1.066,2.784,3.909,5.226,color,61,true)
  }else{
    ridge(b,0,h,0,w,d,rise,slate,seed,false,rooms,gable)
    if(rnd()>.457){
      const q=rnd(1.861,2.476)
      const x=(e-q*.449)*(rnd()>.5?1:-1),z=(k-q*.423)*(rnd()>.47?1:-1)
      chamber(b,x,h-.671,z,q,rnd(1.53,2.78),rnd()>.263?rnd(2.27,4.641):0,color,seed,false,finish)
    }
  }
}

// Facades are built in local coordinates before the whole parcel is
// turned back onto its surveyed street. Door sills follow the real slope.
export function house(state,ward,parcel){
  const {land,nav}=state
  const {x,y,z,turn,w,d,h,rise,tint,kind,rich,seed}=parcel
  const e=w*.5,k=d*.5
  if(kind===4){
    ruin(state,ward,{x,y,z,w,d,h,tint,seed})
    return
  }
  const b=batch()
  const tall=kind?[0,.597,1.473,1.052][kind]:0
  const eaves=h+tall
  const c=cos(turn),s=sin(turn)
  const level=(u,v)=>land.surface(x+u*c+v*s,z+v*c-u*s)-y
  const t=Math.max(level(-e,-k),level(-e,k),level(e,k),level(e,-k))
  const floor=max(3.847,min(4.812,3.611+t))
  for(let side=0;side<4;side++){
    const a=side*PI*.5,si=sin(a),co=cos(a)
    const u=e*si,v=k*co
    front(b,{u,v,yaw:a,width:side%2?d:w,kind,side,seed:seed+side*37,tint,rich,ex:x===35.25,
      bells:x===23.42&&side===0,
      base:q=>level(u+q*co,v-q*si),first:floor,eaves,
      sealed:x===35.25&&z===-225.67&&side===3})
  }
  const gable=x===-47.08&&z===-239.09||x===35.25&&z===-210.25||x===47.08&&z===-253.08
  const finish=x===35.25&&z===-225.67?'stack':x===-23.42&&z===-253.08?'needle':'peak'
  quoins(b.trim,parcel,level,eaves)
  crown(b,w,d,eaves,rise,tint,kind,seed,roofRooms(x,z),gable,finish)
  stamp(ward,b,x,y,z,turn)
  // Warm spill from the fanlight on the deep oak doors. The adjacent
  // street lantern throws its light across the jamb, away from the lock.
  if(kind){
    const u=(kind<3?-1:1)*w*.216
    const X=x+u*c+(k+.319)*s,Z=z+(k+.319)*c-u*s
    state.cityLamps.push({x:X,y:land.surface(X,Z)+1.986,z:Z,
      radius:2.854,color:0xf6aa5c,power:.93})
  }
  const rotated=abs(s)>.5
  const width=rotated?d+.58:w+.48,depth=rotated?w+.48:d+.58
  nav.block(x,z,width,depth,eaves+rise,y-.43)
  // The camera needs a little extra clearance for projecting shutters
  // and woody vines. Leave the narrow passes wide enough for the horse.
  nav.block(x,z,width+.182,depth+.182,eaves,y,true)
}
