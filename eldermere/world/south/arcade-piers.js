import {Carving} from '../carve.js'
import {random} from '../land.js'
import {sides,spring,axis,piers,ash,flint,chalk,ore,polygon,shrine} from './arcade-carve.js'

const {max,min,PI,sin}=Math

function ear(q,x,y,z,h,s,r) {
  // The flying shoulder supports the abacus on a steep slant. A second
  // arch of thinner ribs is visible underneath when looking up the face.
  const foot=[[x,y,z+s*1.13,.344,.64],[x,y+h*.345,z+s*.876,.301,.77],
    [x,y+h*.652,z+s*.528,.322,.94],[x,y+h*.861,z+s*.052,.365,.8],[x,y+h,z-s*.43,.412,1]]
  q.bone.tube(foot,ash,7,r(.78,.94))
  const thin=foot.map(([u,v,w,r,l])=>[u,v,w+s*(r-.021),r*.318,l])
  q.trim.tube(thin,chalk,5,1.04)
}

function plaques(q,x,front,edge,low,high) {
  const face={wall:new Carving(),trim:new Carving(),bone:new Carving(),gold:new Carving()}
  shrine(face,front,edge,low,high,x===piers[1]||x===piers[3]||x===piers[4])
  for(const s of sides){
    for(const name of Object.keys(face))q[name].append(face[name],x,0,0,s*PI*.5)
  }
}

function stalk(q,x,z,y,top,w,pale=false){
  const len=top-y,tone=pale?chalk:ash
  const rows=[[y,w*1.69,.55],[y+.22,w*1.49,.91],[y+.47,w*1.41,.75],
    [y+.526,w,.565],[y+.69,w*1.062,1]]
  // Turn the collars into the shaft itself. The old bands lay almost
  // flush on the taper and broke into stripes across the valley.
  for(let i=1;i<=2;i++){
    const j=y+len*i/3,r=w*(1.062-.098*(j-y-.69)/(len-1.53))
    rows.push([j-.079,r,.86],[j-.047,r+.017,.56,flint],[j-.012,r+.039,1.044,flint],
      [j+.026,r+.021,.74,flint],[j+.044,r,.91])
  }
  rows.push([top-.84,w*.964,.84],[top-.45,w*1.396,.71],[top-.206,w*1.83,1.12],[top,w*1.75,.67])
  q.bone.turn(x,z,rows.map(row=>row.slice(0,3)),tone,5,.265,(p,a,j)=>{
    p[6]=rows[j][3]??tone
    return p
  })
  // turn() has no end faces. Close the projecting ledge of each capital.
  const ring=Array.from({length:5},(_,i)=>{
    const a=.265+2*PI*i/5
    return [x+w*1.75*sin(a),top,z+w*1.75*Math.cos(a)]
  })
  q.bone.face(ring,tone,.81)
}

function ruin(q,x,y,r) {
  // A fractured crown is built up in narrowing courses. The chipped
  // blocks at the top can never project further than their bed stones.
  for(const s of sides){
    const n=7
    for(let i=0;i<n;i++){
      const px=x+(i-.5*(n-1))*.777
      const pz=s*(.82+r(.022,.096))
      const h=.61+r(.13,1.57)+.69*sin(1.54*i+s)
      const rock=r()<.66?flint:ash,k=r(.81,.95)
      polygon(q.wall,px,pz,[[y-.23,.4025,.935,.87*k,.135],[y+h-.23,.4025,.935,k,.135]],
        rock,{bottom:false,yaw:r(-.074,.071)})
      if(h>1.72){
        const root=y+h-.419,peak=y+h-.069+.5*r(.405,.677),start=q.bone.p.length
        q.bone.box(px+.127,(root+peak)*.5,pz,.75,peak-root,1.49,ash,.814,.106,r(-.236,.44))
        // The last loose stones lean on the broken bed below.
        for(let j=start;j<q.bone.p.length;j+=3)q.bone.p[j+1]+=(q.bone.p[j]-px)*s*.118
      }
    }
  }
}

export function footing(q,nav,i) {
  const x=piers[i],r=random(2301+i*531),broken=i===2||i===6
  let low=Infinity,high=-Infinity
  for(let a=-3.6;a<=3.6;a+=.6)for(let b=-4.5;b<=4.5;b+=.6){
    const y=q.ground(x+a,b)
    low=min(low,y);high=max(high,y)
  }
  const b=high+.26,cap=i===2?11.16:i===6?15.74:spring
  // The foundation descends right through the downhill side of the
  // ridge. Use a second, narrower footprint for the two deep buttresses.
  nav.block(x,axis,7.282,8.44,cap-low+1.12,low-.85)
  nav.block(x,axis,3.986,10.38,cap-low+1.12,low-.85)
  const joint={bottom:false,top:false}
  const bed=[b-.032,3.416,3.979,.734,.947],sill=[b+.651,2.807,3.294,.68]
  const head=[cap-.961,2.14,2.379,.752]
  polygon(q.wall,x,0,[[low-1.13,3.656,4.26,.47,1.027],
    [b-.18,3.511,4.161,.858,1.064],bed],flint,joint)
  polygon(q.bone,x,0,[bed,[b+.261,3.51,4,.88],
    [b+.489,3.201,3.733,1.193],[b+.651,3,3.37,.69],sill],ash,joint)
  polygon(q.wall,x,0,[sill,[b+.96,2.804,3.13,.827],
    [b+1.12,2.373,2.656,1.01],[b+1.48,2.14,2.379,.754],head],ash,
    {...joint,panels:(...dims)=>plaques(q,x,...dims)})
  polygon(q.bone,x,0,[head,[cap-.947,2.195,2.429,.51],[cap-.81,2.35,2.561,.99],
    [cap-.65,2.74,2.77,.81],[cap-.42,2.78,2.754,.587],
    [cap-.21,2.952,2.913,1.213],[cap+.034,3.035,2.923,.998]],chalk,{bottom:false})
  for(const s of sides){
    const h=b+1.012
    polygon(q.wall,x,3.012*s,[[low-1.18,1.876,2.227,.51,.71],
      [b+.179,1.846,2.188,.78,.673],[h,1.464,1.752,.96,.47],
      [h+.311,1.17,1.707,.81,.393],[h+2.045,1.18,1.391,.88,.34],
      [h+2.39,.949,1.107,1,.256]],flint)
    polygon(q.bone,x,4.01*s,[[h+.043,1.448,.76,.68],[h+.112,1.49,.823,.85],
      [h+.278,1.278,.678,1.18]],ash)
    polygon(q.wall,x,2.53*s,[[h+1.96,.902,1.334,.69],[h+2.432,.864,1.274,.87],
      [cap-.734,.739,.55,.75],[cap-.303,.722,.498,.86]],ash)
    polygon(q.bone,x,3.601*s,[[h+2.028,1.189,.817,.65],[h+2.21,1.222,.851,.77],
      [h+2.47,1.048,.632,1.114],[h+2.78,.789,.263,.84]],chalk)
    for(const t of sides){
      ear(q,x+t*.745,h+2.34,s*2.878,cap-h-2.59,s,r)
      stalk(q,x+t*1.768,s*2.09,b+1.11,cap-.802,.337)
      stalk(q,x+t*2.133,s*1.363,b+1.185,cap-.763,.217,true)
      stalk(q,x+t*1.117,s*2.323,b+.848,cap-.655,.235,true)
    }
    for(let j=-2;j<=2;j++){
      const u=x+j*.84
      // One neck links the two parts of the corbel. The two old lids
      // faced each other a few millimetres apart on the same line.
      const first=q.trim.count
      q.trim.turn(u,s*2.538,[[cap-.928,.139,.61],[cap-.538,.263,.875],
        [cap-.494,.163,.738,0,.054*s],[cap-.261,.077,1.023,0,.054*s]],
        ash,5,0,(p,a,j)=>{if(j>1)p[6]=chalk;return p})
      for(let j=1;j<4;j++)q.trim.f.push(first,first+j+1,first+j)
    }
    const y=h+2.27
    q.bone.tube([[x,y,s*4.103,.324,.712],[x,y+.82,s*3.98,.266,1.083],
      [x,cap-.696,s*3.105,.209,.755],[x,cap-.206,s*2.861,.314,1.034]],ash,7)
    // Slender brass keys straddle the projected corbel.
    q.gold.tube([[x,y-.39,s*4.328,.06,.65],[x,y+.045,s*4.446,.154,.99],
      [x,y+.486,s*4.361,.071,.926],[x,y+.78,s*4.196,.026,1.03]],ore,6)
  }
  if(broken)ruin(q,x,cap,r)
  return {x,b,cap}
}
