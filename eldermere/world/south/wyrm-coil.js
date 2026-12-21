import {THREE,Etch,TAU,vec,origin,clamp,range,mix,spline,dice,spur,engrave,
  crimson,madder,plum,claret,oldGold,ivory,dust} from './wyrm-etch.js'

const {sin,cos,abs,PI,min,max,floor}=Math
// Centre, breadth, depth and the dorsal direction. The belly bears against
// the stone on the rising turn. The shoulders roll outward into the flight
// muscles before the throat turns down toward the rider.
const spine=[
  [18.24,2.89,7.34,.029,.018,.23,1,0],
  [18.11,1.74,5.19,.24,.29,.48,1,-.12],
  [16.64,.56,2.81,.451,.439,.51,.84,-.36],
  [13.69,.613,.75,.587,.566,.28,.88,-.43],
  [9.28,.801,-1.046,.822,.804,.08,.879,-.45],
  [4.52,.973,-1.962,1.13,.961,-.17,.836,-.475],
  [-.859,1.23,-1.749,1.28,1.174,-.681,.763,-.314],
  [-5.332,1.528,2.556,1.41,1.379,-.89,.425,-.271],
  [-5.947,2.16,10.103,1.476,1.466,-.91,.384,.136],
  [-2.419,3.34,15.871,1.531,1.487,-.733,.311,.61],
  [3.281,4.48,17.719,1.747,1.65,.046,.28,1],
  [8.37,5.497,15.997,1.98,1.94,.626,.22,.71],
  [10.09,6.82,11.028,2.151,2.286,.982,.118,.255],
  [9.297,8.487,6.441,2.022,2.249,.631,.314,-.617],
  [6.314,10.354,3.918,1.827,1.944,.184,.478,-.881],
  [2.573,11.728,3.604,2.192,2.137,.082,.71,-.713],
  [-.513,12.717,4.923,2.76,2.667,.185,.825,-.656],
  [-3.226,13.741,5.441,2.264,2.141,.171,.917,-.481],
  [-6.271,14.693,4.812,1.603,1.684,-.046,1,-.254],
  [-9.114,14.382,3.361,1.399,1.563,-.423,.889,-.227],
  [-11.407,12.853,1.54,1.28,1.42,-.911,.34,-.57],
  [-11.77,10.354,.109,1.144,1.221,-.617,.534,-1],
  [-10.718,8.497,-.834,1.027,1.135,-.051,.724,-.747],
  [-9.011,8.036,-1.341,.879,.983,.084,.921,-.345],
  [-7.029,8.136,-1.797,.837,.822,.022,1,0]
]
export const snout=vec(...spine.at(-1))
const last=spine.length-1
const cap=s=>clamp(s,0,last)
const at=s=>spline(spine,cap(s)/last)
function section(s) {
  const [x,y,z,a,b,u,v,w]=at(s)
  const axis=vec(...at(s+.007)).sub(vec(...at(s-.007))).normalize()
  const side=vec().crossVectors(axis,vec(u,v,w)).normalize()
  const up=vec().crossVectors(side,axis)
  return {x,y,z,a,b,axis,side,up}
}
const cache=Array.from({length:last*32+1},(_,j)=>section(j/32))
function skin(s,a,depth=0) {
  const j=cap(s)*32,k=floor(j),p=cache[k],q=cache[min(k+1,cache.length-1)]
  const u=sin(a),v=cos(a),f=j-k
  const ripples=.03*cos(7*a+.41*s)+.022*sin(4*a-.83*s)+.012*sin(13*a+.711*s)
  const r=1+ripples*range(s,.66,4.31)
  const h=(p.a*r+depth)*u,d=(p.b*r+depth)*v
  const H=(q.a*r+depth)*u,D=(q.b*r+depth)*v
  return [
    mix(p.x+h*p.side.x+d*p.up.x,q.x+H*q.side.x+D*q.up.x,f),
    mix(p.y+h*p.side.y+d*p.up.y,q.y+H*q.side.y+D*q.up.y,f),
    mix(p.z+h*p.side.z+d*p.up.z,q.z+H*q.side.z+D*q.up.z,f)
  ]
}
// The shield's own UVs run across its raised centre and down to the
// free edge. Use them for the growth lines, so the tiny cuts stay on
// their parent scale as the two neighbouring vertebrae turn.
function mailInk(work) {
  const material=work.brush('scales','stone',.862,1.16)
  return engrave(material,'scales',`
    vec2 q=vGouge;
    float side=2.*q.x-1.;
    float tooth=texture2D(inkPlate,vPlate.xz*.017+.006*vPlate.y).a-.5;
    float sweep=.011*sin(8.7*q.y+.123*vPlate.x)+.018*tooth;
    float rib=abs(side+sweep);
    float stepSize=max(.001,fwidth(q.y)+.38*fwidth(side));
    float detail=1.-smoothstep(.037,.124,stepSize);
    float curve=q.y+.116*side*side+.081*rib+.66*sweep;
    float lines=carve(curve,.26,.234,.33*tooth);
    float lip=1.-smoothstep(.013,.026+stepSize,abs(q.y-.925+sweep));
    float keel=1.-smoothstep(.006,.038+stepSize,rib);
    float crest=smoothstep(.27,.72,q.y)*(1.-smoothstep(.763,.998,rib));
    float light=smoothstep(.009,.283,outgoingLight.r);
    float chip=smoothstep(-.273,.16,tooth+.089*sin(side*21.+.871*vPlate.y));
    float copper=(lip*.83+keel*.74)*(.26+.74*chip)*(.26+.74*light);
    outgoingLight*=vec3(.974,.964,.831)*(1.-detail*(.217*lines+.183*smoothstep(.66,.998,rib)));
    outgoingLight+=vec3(.416,.149,.046)*detail*crest*(copper+.146*(1.-lines)*light);
    // From the approach the thin lines merge. Catch the red of the
    // sunset on the broad upper facet, above the shadow of the tail.
    float farLight=smoothstep(10.,29.,inkDistance)*smoothstep(20.7,24.6,vInkWorld.y);
    float sky=dot(normal*mat3(viewMatrix),vec3(-.374,.843,-.386));
    float glint=smoothstep(-.276,.78,sky+.283*tooth);
    float lacquer=(.192+.808*crest)*(.222+.778*glint)*(.628+.189*light+.52*tooth);
    outgoingLight+=vec3(.266,.022,.012)*farLight*lacquer;
  `)
}
function skinning() {
  const geometry=new Etch(),vertebrae=[]
  function bind(s) {
    while(vertebrae.length<geometry.p.length/3)vertebrae.push(cap(s))
  }
  function mount(work,title,distance,paint=work.hide) {
    const mesh=work.mount(geometry,paint,title,distance,true,origin,THREE.SkinnedMesh)
    const bones=spine.map((_,j)=>{
      const b=new THREE.Bone()
      b.name='Cinder spine '+j
      return b
    })
    const n=geometry.p.length/3
    const ids=new Uint16Array(n*4),mass=new Float32Array(n*4)
    for(let j=0;j<n;j++){
      const s=vertebrae[j],k=min(floor(s),last-1)
      ids[4*j]=k;ids[4*j+1]=k+1
      mass[4*j]=1-(s-k);mass[4*j+1]=s-k
    }
    mesh.geometry.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4))
    mesh.geometry.setAttribute('skinWeight',new THREE.BufferAttribute(mass,4))
    mesh.add(...bones)
    mesh.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4())
    mesh.boundingSphere=mesh.geometry.boundingSphere.clone()
    mesh.boundingSphere.radius+=6.1
    return bones
  }
  return {geometry,bind,mount,vertebrae}
}

// The doubled centre facet catches a glint on either side of the keel.
// Each root is buried beneath the adjacent row and the lower edge turns
// out, revealing a narrow shadow as the coil compresses.
function mail(layer,rand) {
  const {geometry:b,vertebrae}=layer
  for(let j=0;j<105;j++){
    const s=1.72+(last-1.96)*(j+.43)/104
    const cols=s<5?8:s>17?12:10
    for(let k=0;k<cols;k++){
      const a=-2.237+4.474*(k+.36+.277*(j%2))/cols
      const half=2.484/cols,depth=.074+.068*rand()
      const phase=.026*(rand()-.5),cant=.032*sin(7.481*s+3.2*k)
      const tone=rand()<.264?madder:rand()<.143?0xc8422e:0xaf2830
      const bright=(.826+rand()*.241)*(.88+.132*cos(a))
      b.surface(tone,4,2,(u,v)=>{
        const f=u*2-1
        const ridge=1-f*f,bow=4*v*(1-v)
        const axis=s+.127-.308*v+f*f*(.098*v-.021)+phase+cant*f*v
        vertebrae.push(cap(axis))
        const lift=-.045+.042*v+.037*bow+depth*(.19+.81*ridge)*(.183+.891*v)
        const p=skin(axis,a+f*half*(1-.419*v*v)+.42*cant*bow,lift)
        p.push((.317+.521*ridge+.352*v+.124*bow-.103*f+.034*rand())*bright)
        return p
      },false,false,true)
      // Mirror the diagonals around the keel. Both flanks can then
      // taper to a point without folding back on the tightest turns.
      const first=b.i.length-48
      for(const q of [first,first+6,first+24,first+30]){
        b.i[q+1]=b.i[q+4]
        b.i[q+3]=b.i[q+2]
      }
    }
  }
}

function carapace(layer,rand) {
  const {geometry:b,vertebrae}=layer
  b.surface((u,v)=>cos(TAU*u)<-.681?dust:cos(TAU*u)<-.39?plum:madder,26,last*6,(u,v)=>{
    const a=u*TAU,s=v*last
    vertebrae.push(s)
    return [...skin(s,a),.747+.153*cos(a)+.155*cos(a*5-.6*s)+.123*sin(11*a+1.879*s)]
  })
  // Transverse scutes fold over each other as the inner radius tightens.
  for(let j=0;j<81;j++){
    const s=1.22+(last-1.22)*(j+.55)/81
    b.surface(j%6===3?0xd57746:0xb96539,8,3,(u,v)=>{
      const f=2*u-1,axis=s+.191*(2*v-1)+.082*f*f,a=PI+f*.867
      vertebrae.push(cap(axis))
      const p=skin(axis,a,-.043+.129*(1-v*v)+.054*(1-f*f))
      return [...p,(.572+.439*(1-abs(f)))*(.879+.311*(1-v)+.12*rand())]
    },false)
  }
  // Bent vanes grow from the centre keel, nowhere else. Their tips change
  // from coal through old horn to a thin line the colour of the tower.
  for(let j=0;j<79;j++) {
    const s=.557+(last-.776)*(j+.37)/79,base=skin(s,0,-.147)
    const p=cache[Math.round(s*32)]
    const h=(.218+.384*p.b+.471*range(s,16.8,19.24))*(1+.29*rand())*(j%2?.789:1.036)
    const point=(height,back,w)=>[base[0]+h*(p.up.x*height-p.axis.x*back),
      base[1]+h*(p.up.y*height-p.axis.y*back),base[2]+h*(p.up.z*height-p.axis.z*back),w]
    const keys=[point(-.093,-.023,.443),point(.107,.012,1),point(.483,.131,.683),
      point(.811,.359,.307),point(1,.573,.013)]
    spur(b,keys,.213*h,claret,j%4===2?oldGold:ivory,6,6,.66)
    layer.bind(s)
  }
  // Large, swept leaf at the free end of the tail.
  for(const side of [-1,1]){
    b.surface(crimson,5,8,(u,v)=>{
      const s=2.23*v
      const p=skin(s,side*1.761,(.174+.826*abs(sin(PI*v)))*u*(1.882-1.71*v))
      vertebrae.push(s)
      return [p[0],p[1]+.181*sin(PI*u),p[2],.813+.221*cos(3*u+5*v)]
    },false)
  }
}

export function coil(work) {
  const rand=dice(21945)
  const hide=skinning(),scales=skinning()
  carapace(hide,rand)
  mail(scales,rand)
  const axial=hide.mount(work,'The great coil',515)
  const scalesRig=scales.mount(work,'Lamellar scales',116,mailInk(work))
  const rest=spine.map(p=>vec(...p)),body=rest.map(v=>v.clone())
  const low=[
    [-6.019,14.311,4.46],[-8.961,13.76,2.884],[-11.258,11.926,1.361],[-11.897,9.532,-.321],
    [-10.837,7.922,-2.042],[-9.217,6.821,-3.217],[-7.332,6.231,-4.243]
  ].map(q=>vec(...q))
  const lengths=rest.map((p,i)=>i?p.distanceTo(rest[i-1]):0)
  const delta=vec(),turn=new THREE.Quaternion(),rigid=new THREE.Quaternion()
  const start=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.18,-1.082,.087,'YXZ')).invert()
  const fix=(a,b,d)=>{
    delta.subVectors(body[b],body[a]).setLength(d)
    body[b].copy(body[a]).add(delta)
  }
  // Movement cannot slide any of the weight-bearing coils on the masonry.
  for(let j=0;j<96;j++) {
    const s=last*(j+.5)/96
    const [x,y,z,r]=at(s)
    if(y-r>3.2){
      if(j%3===1)work.stone(x,z,r*.794,2*r,y-r,true)
    }else work.stone(x,z,max(.23,r*.975),y+r+.25)
  }
  return (time,breath,lift,bow,head,orientation)=>{
    for(let i=0;i<last;i++){
      const p=body[i].copy(rest[i])
      const sweep=range(i,3.8,0)
      p.x+=sweep*.594*sin(time*.786-.414*i)
      p.y+=sweep*.283*cos(time*.87-.474*i)
      const chest=range(i,13.3,16)*range(i,20.7,16.5)
      p.y+=chest*(breath*.094+.412*lift)
      p.z-=chest*(breath*.076+.167*lift)
      if(i>=18) {
        p.lerp(low[i-18],bow)
        const tip=range(i,18,23)
        p.x+=tip*.122*sin(.706*time)*(1-.74*bow)
        p.y+=tip*(.154*breath+.879*lift)
      }
    }
    body[last].copy(head)
    for(let j=0;j<5;j++) {
      for(let i=last;i>18;i--)fix(i,i-1,lengths[i])
      for(let i=17;i<last-1;i++)fix(i,i+1,lengths[i+1])
    }
    rigid.copy(orientation).multiply(start)
    for(let i=0;i<=last;i++) {
      const a=axial[i],b=scalesRig[i]
      const dir=delta.subVectors(body[min(last,i+1)],body[max(0,i-1)]).normalize()
      turn.setFromUnitVectors(cache[32*i].axis,dir)
      turn.slerp(rigid,range(i,22,24))
      a.quaternion.copy(turn)
      const volume=range(i,13,16)*range(i,19,16)*(.029*breath+.047*lift)
      a.scale.setScalar(1+volume)
      a.position.copy(body[i]).sub(delta.copy(rest[i]).multiply(a.scale).applyQuaternion(turn))
      b.position.copy(a.position);b.quaternion.copy(turn);b.scale.copy(a.scale)
    }
  }
}
