import {Carving,glaze} from '../carve.js'
import {random,noise,smooth,hash} from '../land.js'
import {spruce} from '../upper-spruce.js'
import {edge,xmin} from './ground.js'
import {southernBounds} from './skyline.js'
import {rim} from './chart.js'

const {PI,sin,cos,abs,round,sqrt}=Math

// Dark wind-raked firs, in little islands of varying age. Each trunk
// has three banks of boughs meeting along its lean. They can be seen
// against the ground in a dive as well as in silhouette on the far slopes.
function fir(group,r,x,y,z,h) {
  const lean=r(-.127,.046)*h
  const azimuth=r(0,PI)
  const width=r(.149,.252)*h
  const pigment=glaze(0x1d3228,0x536a3d,r(.161,.74))
  const cast=r(.57,1.06)
  const axis=(v,light)=>group.vertex(x+lean*v,y+h*(v-.161),z,pigment,light*cast,.48,v-2)
  const foot=axis(-.081,.193),low=axis(.229,.37),mid=axis(.481,.538)
  const lower=axis(.847,.751),upper=axis(.952,.917),tip=axis(1.126,1.334)
  for(let spoke=0;spoke<4;spoke++) {
    const a=azimuth+spoke*PI*.5,c=width*cos(a),s=width*sin(a)
    function point(u,v,light) {
      return group.vertex(x+c*u+lean*v,y+h*(v-.161),z+s*u,pigment,light*cast,.5+.435*u,v-2)
    }
    const conic=r(.773,1.21),notch=r(-.074,.061)
    // Each tier has its own bearing. Sharing both a spine and
    // an azimuth made three blades overlap at exactly the same depth.
    const whorl=(u,v,light,offset)=>group.vertex(x+(c-s*offset)*u+lean*v,
      y+h*(v-.161),z+(s+c*offset)*u,pigment,light*cast,.5+.435*u,v-2)
    const base=point(conic,.23+notch,.413)
    const branch=whorl(.869,.464+notch,.671,.159+notch)
    const crown=whorl(.485,.679+notch,.901,-.185+notch)
    group.f.push(foot,base,lower,low,branch,upper,mid,crown,tip)
  }
}

export function* growWoods(live,bed,shoulder,stride,ink,plate) {
  const group=new Carving(),r=random(718574)
  const old=[spruce(0),spruce(1)]
  for(const c of old)for(let i=1;i<c.uv.length;i+=2)c.uv[i]-=2
  for(let j=0;j<182;j++) {
    const px=(j%2?-1:1)*r(89,278),pz=r(16.13,76.4)
    if(rim(px,pz)>-5)continue
    const h=r(2.91,10.1)
    const shade=noise(px*.037,pz*.042,568)
    const n=r(5,19)*(.16+shade)
    const width=r(4.13,21.6)
    for(let k=0;k<n;k++) {
      const angle=k*2.4,len=sqrt(k/n)*width
      const x=round(px+cos(angle)*len),z=round(pz+sin(angle)*len*.75)
      if(abs(x)<91||abs(x)>286||z<edge||rim(x,z)>-6)continue
      const y=shoulder[(z-edge)*stride+x-xmin]
      const size=h*r(.71,1.39)*(1.-.33*k/n)
      if(abs(x)<122||abs(x)<156&&hash(x,z,28)<.364) {
        const w=size*r(.764,1.046)
        group.append(old[k%2],x,y-.199*size,z,r(0,PI),w,size,w,r(.54,.86))
      }else fir(group,r,x,y,z,size)
    }
  }
  yield
  // Use barycentric coordinates on the real sloping face. The apron
  // grows coarser beyond the second crest and supports no more trees.
  const p=bed.p
  for(let i=0;i<bed.f.length;i+=3) {
    const a=bed.f[i],x=p[a*3],z=p[a*3+2]
    if(bed.uv[a*2+1]>126)break
    if(z<101||r()>.33)continue
    const shelter=noise(x*.043,z*.057,718)+.44*noise(x*.022,z*.017,8881)
    const k=smooth(.884,1.22,shelter)
    if(!k)continue
    const b=bed.f[i+1],c=bed.f[i+2]
    const count=r(.62,3.4)*k
    for(let j=0;j<count;j++){
      const u=r(),v=(1-u)*r()
      const at=axis=>p[a*3+axis]*(1-u-v)+p[b*3+axis]*u+p[c*3+axis]*v
      fir(group,r,at(0),at(1),at(2),r(4.9,12.7)*(.633+.498*k))
    }
  }
  // Feather the open glens with timber below the bare rock escarpment.
  // Keep the breaks in the tree line at the high salt pass and the spire.
  // No part of these crowns enters the free-flight or riding corridor.
  const next=random(903191)
  for(let j=0;j<470;j++){
    if(j%90===0)yield
    const z0=next(73,623), side=next()<.5?-1:1
    const lip=hover(z0)
    const x0=next(lip,Math.min(280,lip+87))*side
    const drift=next(-1.3,1.31), w=next(9,28),size=next(6.3,15)
    const n=next(8,29)
    for(let k=0;k<n;k++){
      const u=k*2.41,v=sqrt(k/n),h=v*w
      const x=round(x0+h*(.53*cos(u)+drift*.56*sin(u)))
      const z=round(z0+h*sin(u))
      if(abs(x)>286||z<71||z>=631||rim(x,z)>-5||abs(x)<hover(z))continue
      const a=noise(.043*x,.027*z,135),b=noise(.016*x,.015*z,74)
      const wheel=noise(.073*x,.06*z,7834)
      const mass=smooth(.393,.723,a*.43+b*.357+wheel*.213)
      const col=Math.max(smooth(33,7,abs(abs(x)-.444*(z-53)))*smooth(461,497,z),smooth(210,46,abs(x))*smooth(500,598,z))
      const idx=(z-edge)*stride+x-xmin,bank=z<106?shoulder:plate
      const y=bank[idx],slope=abs(y-bank[idx+1])+abs(y-bank[idx+stride])
      const limit=mass*smooth(4.56,1.26,slope)*(1-col*.94)
      if(next()>=limit)continue
      const ht=next(.77,1.18)*size*(1.-.411*v*v)*(.59+.543*limit)
      const top=next(),rich=abs(x)-hover(z)<12
      if(rich&&top>.55){
        const g=ht*next(.61,.951)
        group.append(old[k%2],x,y-.193*ht,z,next(0,PI),g,ht,g,next(.56,.93))
      }else fir(group,next,x,y,z,ht)
    }
  }
  function hover(z){
    const [a,b]=southernBounds(z+11)
    return Math.max(-a,b,Math.abs(southernBounds(z-11)[0]))+18
  }
  live.mount(group,ink,'The shadow of the firs')
}
