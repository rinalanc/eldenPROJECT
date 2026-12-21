import {PI,batch,stamp,hash,random,glaze,panel,block,rubble} from './street-bench.js'
import {stairGate} from './street-stair.js'
import {course,ridge,cap,ash,dust,shale,umber} from './street-crown.js'
import {ivy,tussock,root} from './street-roots.js'
import {bay} from './street-front.js'

// Water catches along the broken beds of stone. Keep each split
// close to its course, with a dark undercut and a ragged, paler lip.
function splitLip(b,x,y,z,w,seed){
  const rnd=random(73547+seed*61)
  const n=5+Math.floor(rnd(0,5))
  const rise=rnd(.021,.064),dip=rnd(-.039,.043)
  const chip=Math.floor(rnd(1,n))
  const tint=glaze(0x51412e,0x717439,rnd(.179,.92))
  let last
  for(let j=0;j<=n;j++){
    const k=j/n,g=j===0||j===n?.071:1
    const a=x+w*k
    const d=z+rnd(.007,.037)*g-(j===chip?.034:0)
    const h=y+dip*k+rnd(-.024,.029)*g
    const r=rise*g*rnd(.457,1.117)
    const points=[[a,h-r*1.438,z-.069,.347],[a,h-r*.778,d,.52],
      [a,h-r*.156,d+.021,.786],[a,h,d,.922],[a,h+.015,z-.144,.812]]
    if(last){
      for(let i=0;i<4;i++){
        const shade=i<2?0x554733:i===2?tint:0x82814a
        b.trim.quad(last[i],points[i],points[i+1],last[i+1],shade,rnd(.628,.978))
      }
    }
    last=points
  }
}

// A broken root of the ivy high on the return, with short side shoots
// in silhouette across the two lost courses above the gargoyle.
function spray(b,x,y,z,k,seed){
  const rnd=random(827+seed)
  const at=(i,sign)=>[x-k*(.39*i+.063*Math.sin(11*i)+sign*i*.091),
    y+k*i,z+k*.158*i,.031*k*(1.07-.951*i)]
  for(const sign of [0,1]){
    const stem=[]
    for(let i=0;i<12;i++){
      const q=i/11
      const a=at(q,sign)
      stem.push(a)
      if(i<3||i%2===sign)continue
      const p=i%3===1?1:-1
      const r=k*rnd(.086,.314)
      const twig=[[...a.slice(0,3),.017*k],[a[0]+p*r*.698,a[1]+r*.446,a[2]+.014,.012*k],
        [a[0]+p*r*.727,a[1]+r*.821,a[2]+.043,.008*k],
        [a[0]+p*r,a[1]+r*1.178,a[2]-.051,.004*k]]
      b.oak.tube(twig,0x59412c,4,.764)
      b.oak.rod(twig[1],[a[0]+p*r*1.172,a[1]+r*.528,a[2]+.117],.011*k,0x644831,4,.003*k)
    }
    b.oak.tube(stem,0x664733,4,.817)
  }
}

// A freestanding arch of the old outer wall. The upper hall on the
// left is gone. The remaining courses are supported at each end by the
// two return walls, leaving a narrow sightline into the bell court.
function breach(b,edge,tint,seed){
  const rnd=random(seed)
  const left=[-edge,-edge,-edge,-edge,-edge,-edge,-edge,-edge,-edge,-3.61,-2.76,-2.29,
    -1.997,-1.803,-1.615,-1.805,-1.832,-1.909,-1.812,-1.794,-1.708,-1.629,-1.546]
  const h=7.226
  for(let i=0;i<left.length;i++){
    const low=-.699+(h+.699)*i/left.length,step=(h+.699)/left.length
    const x=left[i],end=-1.366
    const depth=i<8?1.16:rnd(.448,.766)
    const mid=(x+end)*.5,d=end-x
    b.wall.box(mid,low+step*.5,-depth*.52-.049,d-.054,step-.003,depth,tint,.684)
    const n=Math.max(1,Math.round(d/.628))
    let a=x
    for(let k=0;k<n;k++){
      const q=k===n-1?end:x+d*(k+1)/n+rnd(-.12,.057)
      const top=rnd(.011,.079),w=q-a
      const color=glaze(tint,dust,rnd(.111,.407))
      block(b.trim,a+w*.5,low,top,w+.012,step+.021,k===0?depth+.079:.164,color,i*35+k,rnd(.651,.997))
      if(k===0||hash(seed+i,k)>.56){
        const value=hash(k+35,seed+i)
        const width=w*(.476+.741*value)
        splitLip(b,a+value*.064-.023,low+step-.027,top+.023,width,seed+i*6+k)
        if(value<.369)splitLip(b,a+.08,low+.028,top+.038,w*.614,seed+56*i+k)
      }
      if(i>8&&k===0){
        block(b.trim,a+w*.439,low+step-.044,top+.032,w*.687,.097,.216,dust,i*7,.848)
        if(i===10||i===14||i===18||i===21)tussock(b,a+.015,low+step,-.022,.219,seed+i,9)
      }
      a=q
    }
    if(i===10||i===15||i===18){
      const z=-depth+.071
      b.trim.box(mid,low+.015,z*.5,d+.252,.079,depth+.191,umber,.817)
    }
  }
  // A backing course closes the deep joint behind the outer arch ring.
  panel(b.wall,-1.511,-1.269,4.106,h,-.042,tint,.38,.51)
  spray(b,-2.052,3.229,-.104,.637,811)
  spray(b,-1.199,6.423,-.219,.802,733)
  // The torn left return supports a partial course of the old arch.
  for(let j=0;j<7;j++){
    const h=2.724+j*.347
    const width=.321+.173*hash(j,seed)
    block(b.trim,-1.47,h,-1.174,width,.381,1.943,tint,seed+j,.691)
  }
  for(let j=0;j<8;j++){
    const h0=rnd(.19,.391)
    block(b.trim,-1.036+.708*j,h-.062,.068,.688,h0,.938,glaze(tint,ash,rnd()),518+j)
  }
}
function spire(b,x,z,y,top,width){
  const w=width
  const crown=y+(top-y)*.512
  b.wall.box(x,(y+crown)*.5,z,w,crown-y,w,0x5b584e,.751)
  for(const s of [-1,1])for(const t of [-1,1]){
    b.trim.box(x+s*w*.5,crown-.794,z+t*w*.5,.107,1.812,.107,ash,.724)
  }
  for(const j of [0,1,2,3]){
    const f=batch()
    bay(f,f.wall,-w*.5,w*.5,0,1.537,.03,{x:0,bottom:.157,r:Math.min(.11,w*.218),spring:.762,sillDepth:.193,
      rise:.312,rim:.054,trim:ash},0x5b5949,1)
    const a=j*PI*.5
    stamp(b,f,x+Math.sin(a)*(w*.5+.026),crown-1.526,z+Math.cos(a)*(w*.5+.026),a)
  }
  for(const step of [-1.499,-1.631,-.147,-.021]){
    b.trim.box(x,crown+step,z,w+.171,.094,w+.171,ash,.636)
  }
  cap(b,x,crown,z,w*.583,w*.583,top-crown,0x383b38,235,true)
}
// Three surviving niches and the shoulder of the little chapel. The
// shallow reveals face west, so only their grazing edges catch light.
function chapel(b,seed){
  const green=0x777454,grey=0x605d49,stone=0x706350
  const arcade=batch(),g=arcade.trim
  g.box(0,.064,-.061,1.584,.879,.229,grey,.597)
  g.box(0,-.204,.111,1.537,.06,.133,green,.837)
  for(let j=0;j<3;j++){
    const u=(j-1)*.456
    bay(arcade,g,u-.228,u+.228,-.186,.435,.124,
      {x:u,bottom:-.114,r:.137,spring:.222,rise:.185,rim:.041,depth:.069,trim:green},grey,0)
  }
  for(const sign of [-1,1]){
    const x=sign*.721
    g.box(x,.081,.079,.093,.694,.202,stone,.837)
    g.box(x,.369,.092,.148,.059,.253,green,.712)
    g.prism(x,-.154,.176,.038,.038,.491,green,6,.813)
  }
  g.box(0,.407,.088,1.612,.079,.199,green,.681)
  g.box(0,.478,.065,1.708,.078,.255,stone,.837)
  g.box(0,-.273,.098,1.633,.094,.247,green,.885)
  g.box(0,-.36,.062,1.548,.072,.174,grey,.678)
  for(let j=0;j<2;j++){
    const y=.527+.267*j
    block(g,.007,y,.098,1.494,.26,.227,stone,seed+j,.659)
  }
  // Mark the inner cuts and the high masonry separately for the engraver.
  for(let i=0;i<g.count;i++)g.uv[i*2]=16+(g.uv[i*2]>=4?g.uv[i*2]-4:g.uv[i*2])
  stamp(b,arcade,-1.728,3.929,-2.162,-1.408)

  const f=b.trim,first=f.count
  f.box(-.869,4.735,-5.44,1.254,3.728,1.428,grey,.688)
  for(let row=0;row<5;row++){
    const y=5.036+.302*row
    const n=row%2?2:3
    for(let k=0;k<n;k++){
      const x=-1.471+1.202*(k+.5)/n
      block(f,x,y,-4.692,1.191/n,.309,.172,stone,row*3+k,.751+.23*hash(k,row))
    }
  }
  for(const y of [5.339,5.428,6.54]){
    f.box(-.896,y,-4.707,1.349,.049,.187,green,.837)
  }
  f.box(-.927,6.622,-5.371,1.411,.098,1.544,stone,.793)
  for(const x of [-1.451,-.412]){
    f.box(x,5.062,-4.688,.135,3.421,.211,green,.668)
    f.box(x,6.624,-4.673,.224,.312,.285,grey,.839)
  }
  for(let j=first;j<f.count;j++)f.uv[j*2]+=18
}
function bellCourt(b,w,d,seed){
  chapel(b,seed)
  const tint=0x6c6756
  const edge=w*.5
  // The southern edge of a former cloister, lower against the street.
  b.wall.box(-2.809,.927,-d*.5-.084,2.912,3.631,d-.268,tint,.817)
  b.wall.box(.951,.903,-d*.5-1.469,6.497,3.769,d-2.964,tint,.692)
  b.wall.box(-.427,.968,-d+.433,4.958,4.197,.836,tint,.726)
  for(let i=0;i<8;i++){
    const z=-1.232-i*.489,h=2.768+.197*i
    b.wall.box(-3.845,(h-.572)*.5,z,.83,h+.572,.485,tint,.786)
    b.trim.box(-3.882,h,z,.927,.118,.571,dust,.68)
  }
  // A faded two-storey house survives behind the torn wall at left.
  const x=-2.667,z=-d+1.748,r=1.595,h=7.349
  for(let i=0;i<4;i++){
    const face=batch()
    for(let j=0;j<3;j++){
      const u=(j-1)*r*2/3
      panel(face.wall,u-r/3,u+r/3,-.28,2.927,0,tint,.391,.76)
      bay(face,face.wall,u-r/3,u+r/3,2.927,h,0,{x:u,r:.173,spring:1.353,rise:.34,
        bottom:4.152,rim:.092,trim:ash},tint,0)
    }
    course(face,0,h,0,2*r+.031,ash,.131,false,2*r)
    course(face,0,2.807,0,2*r+.027,dust,.105,false,2*r)
    const a=i*PI*.5
    stamp(b,face,x+Math.sin(a)*r,0,z+Math.cos(a)*r,a)
  }
  ridge(b,x,h,z,2*r-.242,2*r-.311,1.661,shale,seed)
  // Two needles project in succession through the opening.
  spire(b,.146,-6.581,2.73,10.922,.504)
  spire(b,.753,-6.741,2.763,9.128,.303)
  b.wall.box(.019,3.967,-6.75,1.861,2.763,1.379,tint,.778)
  // Draw in the far wall of the vault so that its broken upper edge
  // remains thin at the left and deep on the east side.
  b.wall.box(.887,2.741,-3.346,4.569,6.41,.713,tint,.323)
  for(let i=0;i<5;i++){
    const x=-1.368+i*.898
    block(b.trim,x+.398,5.871,-2.977,.919,.247+.154*hash(i,seed),.721,tint,seed+i)
  }
  b.wall.box(3.469,3.471,-d*.5,1.572,7.817,d-.372,tint,.807)
  const east=batch()
  for(let i=0;i<4;i++){
    const x=-d*.5+(i+.5)*d*.25
    bay(east,east.wall,x-d*.125,x+d*.125,-1,7.195,.013,
      {x,bottom:3.591,spring:1.56,r:.295,rise:.541,trim:ash},tint,1)
  }
  course(east,0,7.197,.051,d,dust,.14,true)
  stamp(b,east,edge,0,-d*.5,PI*.5)
  ridge(b,3.464,7.302,-d*.5,1.571,d-.19,1.546,shale,seed+34)
  spire(b,3.524,-5.912,6.68,13.31,.943)
  ivy(b,-3.516,.157,-4.966,6.157,1,seed+51,.891)
  ivy(b,-3.537,.057,-.022,2.326,-1,seed+319,.839)
  ivy(b,-2.509,.579,-.034,2.119,1,seed+119,.489)
  root(b,-3.62,.021,.048,.782,-1,seed+37)
  rubble(b,-3.889,-1.648,.012,.358,.084,seed+328,dust)
}

export function ruin(state,ward,{x,z,w,d,tint,seed}){
  // Keep the plinth on the same surveyed level as the road rather
  // than using the rising ground at the rear of the building.
  const b=batch(),y=8,front=z+w*.5,edge=d*.5,nav=state.nav
  stairGate(b,{w:d,base:0,h:7.226,center:.605,r:1.971,springY:4.042,tint,seed})
  breach(b,edge,tint,seed)
  bellCourt(b,d,w,seed)
  stamp(ward,b,x,y,front)
  state.cityLamps.push({x:7.99,y:10.62,z:-219.68,radius:3.94,color:0xff6548,power:.87})
  nav.block(x,z,d+.58,w+.48,15.12,y-.41)
  nav.block(x+.732,front+.716,4.32,1.419,1.224,y-.102)
  nav.block(x+edge-.479,front+.297,1.034,.741,5.394,y-.101)
  nav.block(x+edge-.617,front+.267,1.369,.861,8.215,y-.101,true)
  nav.block(7.838,-220.626,.853,1.018,1.219,7.91)
  nav.block(9.15,-220.22,1.88,1.3,3.297,7.967)
  nav.block(9.15,-220.22,2.144,1.482,2.701,8.567,true)
  nav.block(13.487,-220.423,.935,1.116,1.625,7.971,true)
}
