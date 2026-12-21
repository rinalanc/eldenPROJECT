import {PI,TAU,random,hash,mix} from '../land.js'
import {lancet,band,needle,slit} from '../city-mason.js'
import {block,place,settle,crocket,C,hoop} from './drowned-fabric.js'
import {dormer,slipped} from './drowned-slates.js'

const {sin,cos,abs,max,min,ceil}=Math
const salt=0x648479,smoke=0x394344,brown=0x775646

// The corner-to-corner oblique roofs are solid at water level. Lay a
// sequence of overlapping collision strips across the actual footprint
// instead of fencing off the open water inside the bounding rectangle.
function groundPlan(nav,x,z,w,d,yaw,top) {
  const c=cos(yaw),s=sin(yaw)
  const corners=[[w,d],[w,-d],[-w,-d],[-w,d]].map(([a,b])=>[(a*c+b*s)*.5,(b*c-a*s)*.5])
  const depth=abs(s)*w+abs(c)*d
  const rows=abs(s*c)<.043?1:ceil(depth/.71),pitch=depth/rows
  const span=v=>{
    let low=99,high=-99
    for(let j=0;j<4;j++){
      const [x0,z0]=corners[j],[x1,z1]=corners[(j+1)%4]
      if(abs(z1-z0)<1e-5||v<min(z0,z1)||v>max(z0,z1))continue
      const u=mix(x0,x1,(v-z0)/(z1-z0))
      low=min(u,low);high=max(u,high)
    }
    return [low,high]
  }
  for(let i=0;i<rows;i++){
    const t=(i-rows*.5+.5)*pitch
    const [a,b]=span(t-pitch*.437),[u,v]=span(t+pitch*.437)
    const lo=min(a,u),hi=max(b,v)
    nav.block(x+(lo+hi)*.5,z+t,hi-lo+.024,pitch+.002,top,.382)
  }
}

// The last dry panes have been patched with smaller pieces of amber
// bottle glass. A pair of leaning mullions throws the tracery into relief.
export function light(q,x,y,z,w,h,lit,style=1){
  lancet(q,x,y,z,w,h,lit,style,C.break,style>1)
  if(!lit)return
  const r=.403*w,k=h-w*.888
  if(k<.243)return
  const d=z+.038
  q.trim.rod([x-r,y+.068,d],[x-r,y+k,d],.041*w,C.shade,4)
  q.trim.rod([x+r,y+.068,d],[x+r,y+k,d],.041*w,C.shade,4)
  q.trim.rod([x-r,y+k,d],[x+r,y+k,d],.031*w,C.pitch,5)
  // Thin lead came continues into the pointed head of the light.
  const node=[x,y+k+.303*w,d+.006]
  for(const sign of [-1,1]){
    q.trim.rod([x+sign*.91*r,y+k,d],node,.019*w,C.iron,4)
    q.trim.rod([x+sign*.542*r,y+k+.432*w,d],node,.014*w,C.iron,4)
  }
  q.trim.rod(node,[x,y+h-.136*w,d],.019*w,C.iron,4,.012*w)
  const n=max(2,Math.round(k/(r*1.531)))
  for(let i=0;i<n;i++){
    const v=y+.063*w+i*(k-.063*w)/n,u=y+(i+1)*k/n
    const py=(v+u)*.5
    q.glass.triangle([x,v,d],[x-r,py,d],[x,u,d],
      i%2?0xd49c58:0xb95538,.67+.391*hash(i,Math.round(x*41)))
    for(const s of [-1,1]){
      q.trim.rod([x,v,d+.015],[x+s*r,py,d+.015],.017*w,C.pitch,4)
      q.trim.rod([x,u,d+.015],[x+s*r,py,d+.015],.017*w,C.pitch,4)
    }
  }
}

function croft(q,seed,r,k,h,eave) {
  const rnd=random(49572+seed*311)
  const under=C.tuff,end=seed%3===2?0x8c6759:C.ash
  const slate=seed%3===0?brown:seed%3===1?smoke:salt
  const ridge=rnd(-.26,.31)
  const sag=rnd(.061,.182)
  q.wall.box(0,-2.851,0,r*2,5.721,k*2,under,rnd(.798,.969),.13)
  q.trim.box(0,-.219,0,r*2+.209,.256,k*2+.253,C.break,.891,.062)
  if(eave>2.31)q.trim.box(0,-1.947,0,r*2+.149,.145,k*2+.149,C.ash,.851,.071)
  const stations=[-k-.261,-k+.181,-k*.42,k*.21,k*.774,k+.279]
  for(const s of [-1,1]){
    const deck=(t,v,b=1)=>{
      const seam=sin(PI*v)
      const bend=1-(t/(k+.28))**2
      const px=s*(r+.326)*(1-v)+v*ridge
      const py=v*h-.118-.214*seam-sag*bend*(.56+.5*v)
      return [px,py,t,b,4+t/(2*k),v]
    }
    // Shingles hang a little below the rafter ends; unbroken rows run
    // into the water on the low side of each roof.
    const rows=[0,.071,.311,.654,1]
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i]
      for(let j=1;j<rows.length;j++){
        const lo=rows[j-1],hi=rows[j]
        const shade=rnd(.739,1.011)
        q.roof.quad(deck(a,lo,.853),deck(a,hi),deck(b,hi),deck(b,lo,.877),slate,shade)
      }
    }
    for(const t of [stations[0],stations.at(-1)]){
      q.trim.tube(rows.map(v=>[...deck(t,v).slice(0,3),.091+(1-v)*.051]),C.break,5,.783)
    }
    q.trim.tube(stations.map(t=>[...deck(t,0).slice(0,3),.156]),C.tarn,5)
    slipped(q,seed,s,k,deck,stations,rows)
    dormer(q,seed,s,k,deck)
    const f=block()
    f.wall.triangle([-r,0,0],[r,0,0],[ridge*s,h-.12,0],end,.972)
    f.trim.box(0,-.047,.055,2*r+.287,.174,.228,C.break,.876,.063)
    const glass=s>0&&seed%3!==0?0xf5ab43:false
    if(seed%3===0){
      const a=.258*r,v=h*.346
      hoop(f.trim,0,v,.133,a,.141,C.ivory,18)
      hoop(f.trim,0,v,.086,a*.8,.076,C.tarn,18)
      for(let i=0;i<8;i++){
        const q=i*PI/4
        const point=t=>[a*.83*sin(t),v+a*.83*cos(t),.033]
        f.trim.triangle([0,v,.024],point(q),point(q+PI/4),C.pitch,.437)
        f.trim.rod([0,v,.047],point(q),a*.043,C.ash,4)
      }
    }else {
      light(f,0,.241,.014,r*.313,h*.453,glass,1)
      if(seed%2===0)for(const sign of [-1,1])
        slit(f,sign*r*.332,.314,.039,r*.106,h*.217)
    }
    if(eave>1){
      for(const sign of [-1,1]){
        const x=sign*r*.476
        light(f,x,-2.901,.012,r*.311,2.261,seed%2===1&&s>0?0xffb158:false,1)
        f.trim.box(sign*(r-.134),-1.904,.092,.312,3.282,.364,C.ash,.736,.077)
      }
    }
    place(q,f,0,0,k*s,s>0?0:PI)
    const flank=block()
    if(eave>1.267){
      const count=ceil(k*.74)
      for(let i=0;i<count;i++){
        const u=k*(2*(i+.5)/count-1)
        lancet(flank,u,-2.773,.016,.764,2.064,seed%4===1&&i===1?0xc8853b:false,1,C.ash)
      }
      place(q,flank,r*s,0,0,s*PI*.5)
    }
  }
  q.trim.tube(stations.map(t=>[ridge,h-.094-sag*(1-(t/(k+.28))**2),t,.153]),brown,6)
  // An elbow of the collapsed hearth, with a chipped projecting course.
  const u=r*(seed%2?-.307:.429),v=k*rnd(-.67,.526),top=h*rnd(1.041,1.287)
  q.wall.box(u,top-h*.439,v,.787,h*.901,.818,0x766456,.883)
  q.trim.box(u,top-.226,v,.943,.197,1.03,C.break,.86,.063)
  q.trim.box(u,top+.017,v,.901,.134,.967,C.tuff,.916,.036)
  q.trim.box(u,top+.09,v,.548,.027,.512,C.pitch,.429)
}

function lowRoofs({nav},q) {
  // Eaves, rather than foundations, are measured against the flood.
  // Different courses of the roof are still visible on opposite banks.
  const plots=[
    [18.67,299.81,.716,6.68,9.76,4.578,-.491,-.106,.093],
    [26.43,306.41,3.771,6.09,7.22,5.276,.173,.044,-.038],
    [28.98,315.21,1.734,6.17,6.64,4.008,1.164,.237,-.079],
    [14.03,328.82,2.386,5.87,7.13,4.863,.718,-.036,-.054],
    [2.682,332.97,1.694,3.438,5.714,3.876,-.117,.144,.037],
    [-3.567,333.15,3.051,6.994,6.714,5.19,-.172,-.031,-.062],
    [-23.62,316.09,.726,7.441,8.724,5.62,-.462,.184,-.166],
    [-24.94,305.74,2.643,5.446,7.632,3.979,.241,-.037,-.031],
    [-19.92,297.31,-.372,6.831,8.24,4.919,-1.16,.174,.083]
  ]
  for(const [i,plot] of plots.entries()){
    const [x,z,y,w,d,h,a,roll,fall]=plot
    const body=block(),yaw=PI+a
    croft(body,i,w*.5,d*.5,h,y)
    settle(q,body,x,y,z,yaw,roll,fall)
    const edge=y+.5*w*abs(sin(roll))+.5*d*abs(sin(fall))
    const width=w*(edge<1?max(.746,1-(1.014-edge)/h):1)+(y>3.42?.41:.65)
    groundPlan(nav,x,z,width,d+.627,yaw,y+h+.571)
    if(i===6)nav.trunk(-26.668,320.246,.321,3.422,.278)
  }
}

function spire({nav},q,x,z,r,h,roll,yaw,lean,whole){
  const tower=block()
  const n=8,k=PI/n,w=2*r*Math.tan(k)
  band(tower.wall,0,-.623,0,r,h+.623,C.tuff,.912,n,r*1.091)
  for(const [y,m] of [[1.641,.111],[1.986,.197],[h*.62,.184],[h-.414,.113],[h-.217,.229]]){
    band(tower.trim,0,y,0,r+.197,m,C.break,.967,n,r+.117)
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,p=block()
    const py=h*.638
    light(p,0,py,.013,.59*w,h*.273,i%5===1?0xed8752:false,1)
    slit(p,0,h*.314,.009,.24*w,h*.182)
    p.trim.box(w*.512,h*.48,.064,.191,h*1.008,.22,C.break,.817)
    p.trim.box(w*.518,h-.633,.112,.327,.453,.344,C.ivory,.773)
    // The windows and shafts share the inward batter of the masonry.
    for(const {p:points} of [p.trim,p.glass])for(let j=0;j<points.length;j+=3){
      points[j+2]+=.091*r*(1-(points[j+1]+.623)/(h+.623))
    }
    place(tower,p,r*sin(a),0,r*cos(a),a)
    if(i%2===0&&whole)crocket(tower,r*.924*sin(a),h,r*.924*cos(a),.231,h*.196)
  }
  if(whole)needle(tower,0,h,0,r+.342,h*.837,8,C.copper,2,lean)
  else {
    for(let i=0;i<n;i++){
      const a=TAU*i/n,b=TAU*(i+1)/n
      const p=(f,g)=>[sin(f)*r*(1-g),h+g*h*.818,cos(f)*r*(1-g)]
      const t=.176+.406*hash(i,19)
      tower.trim.rod(p(a,0),p(a,t),.14,brown,5,.074)
      if(i%3!==0)tower.roof.triangle(p(a,0),p(b,0),p(a,t),C.copper)
    }
  }
  settle(q,tower,x,0,z,yaw,roll,-.034)
  const a=-1.992*sin(roll),b=-.067*cos(roll)
  nav.trunk(x+a*cos(yaw)+b*sin(yaw),z+b*cos(yaw)-a*sin(yaw),r*1.161+.063,h+.713,0)
  nav.trunk(x-h*sin(roll)*cos(yaw),z+h*sin(roll)*sin(yaw),r+.334,h,h-.728,true)
}

export function parish(state,q) {
  lowRoofs(state,q)
  spire(state,q,21.72,316.37,2.174,10.41,-.127,.241,.573,true)
  spire(state,q,-11.33,328.41,2.071,9.46,.117,-.336,-.807,false)
  spire(state,q,-25.41,296.46,1.774,7.68,.088,.413,-.249,true)
}
