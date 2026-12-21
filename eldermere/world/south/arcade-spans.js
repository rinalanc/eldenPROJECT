import {random} from '../land.js'
import {sides,piers,spring,rise,cornice,ash,flint,shale,chalk,ore,gilt,
  cut,polygon,curve} from './arcade-carve.js'
import {voussoir,soffit,pendant} from './arcade-vault.js'

const {min,max,PI,sin,cos,abs,sqrt}=Math
const thickness=2.23

// Neighbouring blocks share the joint. Only the short exposed step between
// their faces is visible, so there is no pair of coincident end walls.
function joint(q,[ax,ay],[bx,by],[lo,hi],[nextLo,nextHi],color,k) {
  for(const [a,b] of [[lo,nextLo],[nextHi,hi]]){
    if(abs(a-b)<.0001)continue
    q.quad([ax,ay,a],[bx,by,a],[bx,by,b],[ax,ay,b],color,k)
  }
}

function light(q,x,w,b,h,flower) {
  const {wall,bone,trim}=q
  const r=w*(flower?.362:.34),y=h-r*1.38-.408
  for(const s of sides){
    const edge=x+s*r,outer=x+s*w*.5,d=1.508
    for(const f of sides){
      wall.quad([edge,b,f*d,.87],[outer,b,f*d,.87],[outer,h,f*d],[edge,h,f*d],ash,.776)
    }
    wall.quad([edge,b,-d],[edge,y,-d],[edge,y,d],[edge,b,d],ash,.776)
    const line=[[edge,b,1.501,.126,.74]]
    let previous
    for(let i=0;i<=8;i++){
      const [u,v]=curve(r,r*1.38,i/8),a=x+s*u
      line.push([a,y+v,1.51,.135,.973])
      if(previous)cut(wall,[previous,[a,y+v],[a,h],[previous[0],h]],3.016,ash,.9,0,[0])
      previous=[a,y+v]
    }
    // From the road below, the edge on the far side of the hole is
    // visible against the sky. Cut both faces of each little window.
    for(const f of sides){
      const z=f*1.538
      bone.tube(line.map(([u,v,z,r])=>[u,v,f*z,r]),chalk,5,.963)
      if(flower) {
        // Two side cusps with a smaller leaf above the point.
        const u=x+s*r
        // The cusp springs from its own capital on the existing jamb.
        // A second vertical rod would nearly coincide with the jamb.
        trim.tube([[u,y-.21,z,.116,.864],
          [u-s*r*.218,y+r*.302,z,.121],[u-s*r*.535,y+r*.487,z,.047],
          [u-s*r*.352,y+r*.634,z,.096],[u-s*r*.344,y+r*.896,z,.099],
          [x,y+r*1.208,z,.088]],ash,5)
        trim.prism(u,y-.317,z,.132,.216,.312,ash,6)
      }
    }
  }
  bone.box(x,b+.012,0,w-.048,.232,3.329,ash,.902,.035)
}

function spandrel(q,x,s,w,extent,outer,fallen) {
  const r=random(407+117*x+s)
  if(extent<1){
    // A crumbling diagonal, rather than a sliced vertical end. Stop the
    // older bed courses above this particular surviving arc.
    const n=11
    let flank=cornice+.095,last
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const [a,y]=outer(extent*u),[b,f]=outer(extent*v)
      const h=max(f+.069,cornice+.25-(cornice-outer(extent)[1])*v**2.81+r(-.861,.726))
      const lip=max(y+.123,flank+r(-.365,.361))
      const depth=3.015+r(-.22,.21),k=r(.85,1.087),ends=[-depth*.5,depth*.5]
      const start=last?flank:lip
      cut(q.wall,[[a,y-.157],[b,f-.157],[b,h],[a,start]],depth,flint,k,0,
        i===n-1?[1,2]:[2])
      if(last)joint(q.wall,[a,y-.157],[a,start],last,ends,flint,k)
      last=ends
      if(i>4&&i<10) {
        const shoulder=lip+r(.125,.483)
        // Set the broken block back from the stepped return below it.
        cut(q.bone,[[a+.051*s,start-.223],[b-.043*s,h-.227],[b-.081*s,h+r(.223,.941)],[a+.036*s,shoulder]],
          2.21,ash,r(.69,.887),r(-.241,.239))
      }
      flank=h
    }
    return
  }
  const R=((rise+1.994)**2+(w/2)**2)/w
  const low=d=>spring+sqrt(max(0,d*(2*R-d)))-.207
  for(const [u,v,y,flower] of [[0,4.872,26.13,true],[4.872,8.146,29.58,false],
    [8.146,w*.5,cornice,false]]){
    let a=u,prevTop=cornice
    for(let k=1;k<=7;k++){
      const b=u+(v-u)*(k/7)**(u===0?2:1)
      const top=fallen&&u>8?max(low(b)+.162,y-.17-.532*sin(k*.563)**2):y
      cut(q.wall,[[x+s*a,low(a)],[x+s*b,low(b)],[x+s*b,top],[x+s*a,top]],
        3.016,ash,.857+.041*sin(k*.487),0,u>8?[2]:[])
      if(fallen&&u>8&&abs(prevTop-top)>.0001){
        const p=x+s*a
        q.wall.quad([p,top,-1.508],[p,prevTop,-1.508],[p,prevTop,1.508],[p,top,1.508],ash,.782)
      }
      prevTop=top
      a=b
    }
    if(u<8)light(q,x+s*(u+v)*.5,v-u,y,cornice,flower)
  }
}

export function half(q,i,j,extent=1,fallen=false) {
  const x=piers[i],w=abs(piers[j]-x),s=j>i?1:-1
  const r=random(x*67+53*j)
  const at=(offset,t)=>{
    const [u,v]=curve(w*.5-thickness+offset,rise+offset*1.994/thickness,t)
    return [x+s*(w*.5-u),spring+v]
  }
  spandrel(q,x,s,w,extent,t=>at(thickness,t),fallen)
  // Differing bed joints keep each ring in compression. They end on a
  // different wedge at a break so the ribs stick out of the damaged skin.
  const layers=[[0,.472,3.582,18,ash],[.421,1.57,4.028,24,flint],
    [1.506,thickness,4.36,20,chalk]]
  for(let l=0;l<3;l++){
    const [a,b,depth,n,pigment]=layers[l]
    const count=extent===1?n:Math.ceil(extent*n)+(l===1&&s>0?1:0)
    let last
    for(let k=0;k<count;k++){
      const t=k/n,u=(k+1)/n
      const chipped=extent<1&&k===count-1
      const lo=k===count-1&&extent<1?a+r(.022,.215):a
      const hi=chipped?b-r(.028,.167):b
      const tone=r(.78,1.099)*(l===0?.825:1)
      const width=depth+r(-.08,.072),shift=r(-.023,.023)
      // Meet the opposite half flush beneath the keystone.
      const join=extent===1&&k===count-1
      const d=join?depth:width,z=join?0:shift
      const bevel=l===1 ? .068 : .043
      const ends=[z-d*.5+bevel,z+d*.5-bevel]
      const p=at(a,t),v=at(b,t)
      if(last)joint(q.bone,p,v,last,ends,pigment,tone)
      // The next course covers the outer return except at the breach.
      // Carve the underside in place of the innermost return.
      const edges=[]
      if(l===2||extent<1&&k>=count-2)edges.push(1)
      if(chipped)edges.push(2)
      if(l>0)edges.push(3)
      voussoir(q.bone,[p,v,at(hi,u),at(lo,u)],ends,bevel,pigment,tone,edges,x+k*4.371+l*1.81)
      if(!l)soffit(q.bone,at,t,u,ends,chipped,lo,tone)
      last=ends
    }
    if(extent<1){
      // The missing haunch split along the radial mortar joints. The
      // open ends show the different depths of five stones in each ring.
      const end=count/n,step=(depth-.14)/5
      for(let k=0;k<5;k++){
        const z=(k-2)*step
        const lo=a+r(.061,.113),hi=b-r(.067,.154)
        const t=end+r(.006,.085)*(k===3?1.36:.86)
        // The broad middle bed shears inwards. The thin rims break
        // outwards, keeping the exposed chips clear of the radial faces.
        const ridge=l===1 ? hi-.104 : hi+.039
        const gorge=l===2 ? lo+.168 : lo+.092
        cut(q.wall,[at(lo,end-.027),at(hi,end-.028),at(ridge,t-.011),
          at(gorge,t+.023)],step*.954,flint,r(.81,1.108),z)
        if(k%2===0){
          const mid=.5*(lo+hi)
          cut(q.bone,[at(lo,t-.03),at(mid,t-.024),at(mid,t+.021),at(lo+.043,t+.052)],
            step*.739,ash,r(.653,1.026),z)
        }
      }
    }
  }
  for(const f of sides) {
    for(const [off,z,d,pigment] of [[.151,1.817,.141,chalk],[.646,2.056,.119,shale],
      [1.437,2.116,.149,ash],[2.05,2.177,.164,chalk]]){
      const path=[]
      const n=Math.round(extent*17)
      for(let k=0;k<=n;k++){
        const t=extent*k/n,[a,b]=at(off,t)
        path.push([a,b,f*z,d,.92+.09*sin(t*39+x)])
      }
      q.trim.tube(path,pigment,off<.2?5:4)
    }
    const n=Math.floor(extent*12)
    for(let k=0;k<n;k++){
      const t=(k+.41)/12,[a,b]=at(1.01,t)
      const [u,v]=at(1.344,t),[d,e]=at(.689,t)
      const [h,l]=at(1.032,t-.017),[m,o]=at(1.032,t+.017)
      // A pointed lozenge between the rolls, repeated like fish scales.
      q.gold.quad([u,v,f*2.164],[h,l,f*2.143],[d,e,f*2.169],[m,o,f*2.142],ore,r(.7,1.08))
      q.bone.rod([a,b,f*1.883],[a,b,f*2.181],.256,shale,6,.124)
    }
    for(let k=1;k<=extent*6;k++) {
      const line=[]
      for(let h=0;h<=6;h++){
        const t=(k-1+h/6)/6
        const [a,b]=at(.104-.427*sin(PI*h/6),t)
        line.push([a,b,f*1.639,h===0||h===6?.169:.102])
      }
      q.trim.tube(line,chalk,4,.995)
    }
  }
}

export function channel(q,a,b) {
  const y=cornice,r=random(57+a*177),n=Math.ceil((b-a)/1.436)
  const d=(b-a)/n
  q.wall.box((a+b)*.5,y+.283,0,b-a,.827,3.422,flint,.764)
  q.bone.box((a+b)*.5,y+.187,0,b-a+.127,.285,3.881,chalk,1,.041)
  for(const f of sides){
    const tide=r(0,6)
    for(let k=0;k<n;k++){
      const px=a+(k+.5)*d
      const wear=sin(k*.58+tide)+.62*sin(k*1.763)
      const edge=k===0||k===n-1
      const h=edge?r(.156,.342):max(.12,.985-r(.085,.73)*max(0,wear))
      // The coping grows out of the wall's last ring. Leave real joints
      // between stones, even where two neighbouring caps are level.
      const capped=h>.809,w=d*.5-.041,k0=r(.78,.97)
      const bed=[y+.648+h,w,.357,k0,.062]
      polygon(q.wall,px,f*1.46,[[y+.572,w,.357,.87*k0,.062],bed],ash,{top:!capped})
      if(capped){
        const c=r(.824,1.013)
        polygon(q.bone,px,f*1.46,[bed,[y+.691+h,w+.024,.46,.87*c,.061],
          [y+.8165+h,w+.024,.46,c,.061]],chalk,{bottom:false})
      }
      // Stone drains crossing the channel. The gaps in the row are the
      // sections of the conduit that have tipped over the edge.
      if(!edge&&k%2&&wear<1.068){
        polygon(q.bone,px,f*1.834,[[y-.643,.153,.163,.654],[y-.263,.214,.348,.854],
          [y+.146,.274,.384,1.094]],ash)
        if(h>.81&&wear<.383)q.bone.prism(px,y+1.327,f*1.464,.376,.309,.3+r(.338,.792),flint,5,.924)
      }
    }
  }
}

export function key(q,index) {
  const x=(piers[index]+piers[index+1])*.5,y=spring+rise
  for(const f of sides){
    cut(q.bone,[[x-.52,y-.453],[x+.52,y-.453],[x+1.016,y+2.392],[x-1.016,y+2.392]],
      .77,ash,1.063,f*2.077)
    for(const s of sides)q.trim.tube([[x,y-.39,f*2.469,.135],[x+s*.528,y+.644,f*2.49,.119],
      [x+s*.643,y+1.654,f*2.498,.116],[x+s*.952,y+2.162,f*2.507,.094]],chalk,6)
    q.gold.quad([x,y-.091,f*2.508],[x+.388,y+.806,f*2.508],[x,y+1.906,f*2.508],
      [x-.388,y+.806,f*2.508],gilt,.896)
  }
  pendant(q,x,y,index===0)
}
