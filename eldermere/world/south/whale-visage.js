import * as THREE from 'three'
import {Carving,carving,capped,ease,tau,random} from './whale-cut.js'
import {hide} from './whale-body.js'

const {abs,cos,sin,PI,min}=Math
const black=0x111822, umber=0x32363a, nacre=0xd6ddd7, blue=0x5b89a4
const vec=(...a)=>new THREE.Vector3(...a)

// Construct the local tangent plane on either side of the head. Barnacles
// sit flush against the changing curvature all the way around the chin.
function frame(x,a,s=1){
  const p=vec(...hide(x,a)),dx=vec(...hide(x+.02,a)).sub(p).normalize()
  const n=vec(...hide(x,a+.01)).sub(p).cross(dx).normalize()
  const dy=vec().crossVectors(n,dx).multiplyScalar(s)
  return (u,v,w)=>[
    p.x+u*dx.x+v*dy.x+w*n.x,p.y+u*dx.y+v*dy.y+w*n.y,p.z+u*dx.z+v*dy.z+w*n.z
  ]
}

function lips(b,s){
  // Carve the upper rim, dark crease and lower rim from a single strip.
  // They run out together at the chin without a stack of crossing tubes.
  const lip=[
    [-.147,-.063,blue],[-.115,.046,blue],[-.078,.114,0x94b6c3],
    [-.052,.146,0xb5d6d9],[-.033,.139,0x7b9ba9],[-.019,.177,umber],
    [-.008,.214,black],[.013,.227,black],[.033,.166,black],[.047,.114,umber],
    [.065,.166,0xafc9c9],[.083,.189,0xd5e5dd],[.109,.129,0x849eab],
    [.122,.087,0x607d89],[.157,-.056,blue]]
  capped(b,black,lip.length-1,49,(u,v,i,j)=>{
    const x=6.22+11.622*(1-(1-v)**1.36),[a,w,dye]=lip[i]
    const start=ease(0,.203,v),end=ease(1,.936,v)
    const angle=PI*.5+a*(.39+.61*start)*end
    const relief=(w*start*(1+.043*sin(x*2.7))-.033*(1-start))*end
    return [...hide(x,s*angle,relief),dye===black?.53:.96,u,v,dye]
  },s<0)
  // The turned-down corner of the mouth continues behind the eye.
  const fold=[]
  for(let j=0;j<=13;j++){
    const t=j/13
    fold.push([...hide(5.59+t*2.46,s*(1.609+.046*sin(t*PI)),.046),.087*sin(PI*t)**.6+.002])
  }
  b.tube(fold,umber,5)
}

function eye(b,glow,s,patches){
  const lid={start:b.p.length,closed:[]},sky={start:glow.p.length,closed:[]}
  patches.push({lid,sky})
  const at=frame(7.23,s*1.297,s)
  // Lay the blue rim, silver eyelid, amber iris and ink pupil in one
  // continuous section. A tiny patch of sky is caught on the wet lens.
  const lids=[
    [1.53,.95,-.24,0x95bac2],[1.12,.77,.009,0x7f9cb7],
    [.946,.603,.126,0x547e99],[.777,.533,.164,0x8ab5c3],
    [.646,.411,.165,0x303f50],[.604,.319,.237,0x142a34],
    [.496,.276,.26,black],[.407,.265,.273,0xa1733c],
    [.339,.242,.291,0xf6bc65],[.249,.212,.321,0xc37b39],
    [.218,.18,.33,0x17191d],[.062,.065,.359,0x121c25],[0,0,.363,black]
  ]
  capped(b,black,40,lids.length-1,(u,v,i,j)=>{
    const [rx,ry,rz,dye]=lids[j],a=tau*u,h=cos(a),k=sin(a)
    const lens=ease(5,9,j),sleeve=1-lens
    const x=rx*(h-.177)+.05
    const y=ry*(k*(1-sleeve*.22*abs(h))-.125*sleeve*h)-.032*lens
    const z=rz+(.027*k+.032*h)*ease(12,10,j)-.081*x*x
    const fold=ease(2,6,j),iris=ease(6,9,j)
    // Roll the lens up behind the lid. Give the tucked rings separate
    // depths, even when the blink reaches its completely closed pose.
    const xf=x-(.119*iris+.038*iris*rx*h),o=(xf+.19)/.59
    const arc=-.091-.051*o+.082*o*o+.028*k*ry
    const back=j<6?z+.098*fold:.361-.031*(j-6)-.029*xf*xf+.011*k*ease(12,8,j)
    lid.closed.push(...at(xf,y+(arc-y)*fold,back))
    return [...at(x,y,z),.89+.23*k+.094*sin(22*a),u,v,dye]
  },s<0)
  for(let k=0;k<3;k++){
    const path=[]
    for(let i=0;i<=15;i++){
      const f=i/15
      const x=-2.78+.53*k+(3.81-.43*k)*f
      const arc=(k?1:-1)*(.18+.53*sin(PI*f))*(1+k*.37)
      const a=s*(1.311-.212*arc+.05*sin(f*PI*2.1))
      path.push([...hide(7.26+x,a,.008),.003+(.067+.018*k)*sin(PI*f)])
    }
    b.tube(path,k===2?0x8ebdd1:0x466583,6)
  }
  for(const [x,y,r] of [[.16,.099,.081],[-.054,.138,.032],[.26,.028,.021]]){
    capped(glow,0xffd781,9,3,(u,v)=>{
      const a=tau*u
      sky.closed.push(...at(-.108+.043*(x+r*cos(a)*(1-v)),-.071+.033*(y+r*sin(a)*(1-v)),.325))
      return [...at(x+r*cos(a)*(1-v),y+r*sin(a)*(1-v),.365+.016*v),1.57]
    },s<0)
  }
}

function crown(b,s){
  const at=frame(8.54,.138*s,s)
  const seam=[[1.24,.61,-.23],[.99,.51,.049],[.81,.383,.217],[.683,.241,.25],[.538,.171,.124],[.31,.082,.101],[.005,.001,.094]]
  b.surface(0x668ba7,18,seam.length-1,(u,v,i,j)=>{
    const [w,d,h]=seam[j],x=w*cos(u*tau),y=d*sin(u*tau)+x*.19
    return [...at(x,y,h),.8+.22*x,u,v,j>3?black:j===3?0xafced1:0x608297]
  },s<0)
}

function barnacles(b,s,rand){
  function shell(x,a,r,q=0){
    const at=frame(x,s*a,s)
    const rock=q===0
    const rows=rock?[
      [1.29,-.42,0x41576a],[1.1,.106,0x75929e],[.72,.59,0x9eb6b9],[.37,.817,0x7a919c],[.02,.768,0x52687b]
    ]:[
      [1.23,-.37,0x333637],[1.07,.17,0x67594b],[.72,.82,0xb4a585],[.39,.91,0xe6e3c5],[.09,.67,0x202b2e]
    ]
    const shift=rand(0,tau),tone=rand(.68,1.28)
    b.surface(black,rock?9:7,rows.length-1,(u,v,i,j)=>{
      const [d,h,dye]=rows[j],a=tau*u+shift
      const w=d*r*(1+.091*sin(3*a)+.042*sin(4*a))
      return [...at(1.13*w*cos(a)-.14*r*v,w*sin(a),h*r+.114*r*sin(a*3)),
        tone*(.86+.146*cos(a)+.107*sin(4*a)),u,v,dye]
    },s<0)
  }
  for(const [n,start,end,arc,rad] of [
    [9,9.4,17.34,1.389,.288],[6,9.83,16.52,.733,.246],[7,10.12,17.1,1.772,.196]
  ]){
    for(let k=0;k<n;k++){
      const f=k/(n-1)
      shell(start+f*(end-start)+rand(-.12,.12),arc+.068*sin(4*f)+rand(-.042,.042),rad*rand(.57,1.38))
    }
  }
  for(const [x,a,r] of [[16.16,2.12,.346],[14.07,1.957,.214],[17.22,1.766,.231],
                        [12.71,1.33,.176],[6.21,1.93,.213],[5.61,2.247,.239],[10.69,.654,.27]]){
    shell(x,a,r,1)
    const n=r>.23?7:4
    for(let k=0;k<n;k++){
      const t=tau*k/n+rand(-.21,.21),w=rand(1.41,2.19)*r
      shell(min(17.58,x+w*cos(t)),a+w*sin(t)*.327,r*rand(.29,.69),1)
    }
  }
  // Fine old scars under the cheek, and on the rim of the pectoral.
  for(let k=0;k<9;k++){
    const x=rand(3.2,13.72),a=rand(1.85,2.431)
    const m=rand(1.04,2.3),tilt=rand(.036,.217)
    const path=[]
    for(let i=0;i<=7;i++){
      const v=i/7
      path.push([...hide(x+v*m,s*(a+v*tilt+.016*sin(5*v)),.034),.005+.026*sin(PI*v)])
    }
    b.tube(path,k%3?nacre:blue,4)
  }
}

export function visage(studio,whale,glow){
  const face=new Carving(),shell=new Carving(),rand=random(17488),patches=[]
  for(const s of [-1,1]){
    lips(face,s)
    eye(face,glow,s,patches)
    crown(shell,s)
    barnacles(shell,s,rand)
  }
  const m=studio.material('whale-whelk',{kind:'stone',scale:.47,side:THREE.DoubleSide,hatch:.83})
  const skin=carving(studio,whale,face,m,'The old amber eye',181)
  carving(studio,whale,shell,m,'A treasury of shells',80)
  // Only the lids and their reflections move. Keep the painted iris
  // behind the rolled skin during the slow blink that answers the call.
  return glass=>{
    const strokes=[]
    for(const {lid,sky} of patches)for(const part of [lid,sky]){
      const attr=(part===lid?skin:glass).geometry.attributes.position
      attr.setUsage(THREE.DynamicDrawUsage)
      const {start,closed}=part
      const base=attr.array.slice(start,start+closed.length)
      const shift=base.map((v,j)=>closed[j]-v)
      strokes.push({attr,base,shift,start})
    }
    let last=0
    return (age,time)=>{
      const t=age<13.6?age:(time+.451*sin(time*.417))%13.39-8.03
      const blink=ease(.729,1.063,t)*ease(1.587,1.142,t)
      if(last===blink)return
      last=blink
      for(const {attr,start,base,shift} of strokes){
        for(let j=0;j<base.length;j++)attr.array[start+j]=base[j]+blink*shift[j]
        attr.needsUpdate=true
      }
    }
  }
}
