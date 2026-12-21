import { stream } from './wyrm-breath.js'
import { THREE, Carving, TAU, vec, range, dice, forge, oldGold } from './wyrm-etch.js'

const {cos,sin,PI,max}=Math
export const coals=[[-4.65,.684,-6.081,1.163],[-12.877,.143,-1.275,.526],
  [2.946,.116,-3.657,.303],[13.71,.127,-3.618,.432],[18.674,.092,6.926,.587],[-14.53,.129,7.18,.571]]
const centre=vec(...coals[0])

// A broken censer lies on a plinth of basalt. The scalloped rim catches
// the breath and remains alight when the rider turns away.
function censer(work) {
  const b=new Carving(),metal=new Carving()
  const [x,y,z]=coals[0]
  const rand=dice(11323),slag=0x4b3631,bronze=0xae713f
  b.turn(x,z,[[-.27,1.329,.359],[.148,1.351,.511],[.21,1.217,.937],
    [.257,.953,.91],[.286,.941,.613],[.349,.582,.962]],0x695242,12,.27)
  metal.turn(x,z,[[.209,.771,.612],[.328,.757,.533],[.369,.583,.849],[.399,.611,.717],[.462,.846,.778],
    [.597,1.321,.676],[.723,1.386,1],[.752,1.324,1.189],[.798,1.391,.961],
    [.833,1.311,1.171],[.822,1.243,1.128],[.618,1.137,.767],[.488,.261,.334]],bronze,24,.163)
  for(let j=0;j<19;j++) {
    const a=j*TAU/19
    const u=sin(a),v=cos(a)
    const path=[[.983,.477,.057],[1.257,.548,.071],[1.428,.723,.109],
      [1.459,.923,.057],[1.394,1.139,.009]]
    metal.tube(path.map(([r,h,w])=>[x+r*u,h+.081*cos(2*j),z+r*v,w]),j%3?0x82422e:oldGold,5)
    if(j%3===1) {
      metal.tube([[x+1.321*u,.737,z+1.321*v,.047],[x+1.163*u,.396,z+1.163*v,.077],
        [x+.916*u,.261,z+.916*v,.027]],forge,5)
    }
  }
  for(const [x,y,z,r] of coals) {
    for(let j=0;j<23;j++){
      const size=.089+rand()*.268
      const a=j*2.399,d=r*rand(),h=size*(.412+.577*rand())
      b.box(x+cos(a)*d,y-h*.23,z+sin(a)*d,size*1.66,h,size,
        j%2?slag:0x2e2727,.613+.728*rand(),.049,a)
    }
    b.turn(x,z,[[y-.123,r*.94,.463],[y-.037,r*.973,.872],[y+.02,r*.807,1.493],[y+.01,.001,.983]],0x752c21,12)
  }
  work.mount(b,work.limestone,'Charred coals',97)
  work.mount(metal,work.brass,'Scalloped censer',105)
  work.stone(x,z,1.363,1.348)
}

function movingInk(work,shape,material,name,reach,position,radius) {
  const m=work.mount(shape,material,name,reach,false)
  const g=m.geometry,p=g.attributes.position,c=g.attributes.color
  g.boundingSphere.set(position,radius)
  p.setUsage(THREE.DynamicDrawUsage);c.setUsage(THREE.DynamicDrawUsage)
  const flush=()=>{p.needsUpdate=true;c.needsUpdate=true}
  return {m,p,c,flush}
}
function reserve(b,n,k,x,y,z){
  const first=b.count
  b.surface(0xffffff,n,k,()=>[x,y,z])
  return first
}
function colour(c,k,heat,gain) {
  const gold=range(heat,.022,.814),white=range(heat,.77,1)
  c.setXYZ(k,gain*(.628+.634*gold+.641*white),gain*(.017+.327*gold*gold+.745*white),gain*(.003+.037*gold+.417*white))
}
// A few cuts travel with each flame. Their spacing follows its surface,
// softened by the projected width so distant sparks remain legible.
function fireInk(work) {
  const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,toneMapped:false})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 smokeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n smokeUV=uv;')
    shader.fragmentShader='varying vec2 smokeUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=6.2831853*smokeUV.x, v=smokeUV.y;
      float q=4.*u+4.73*v+1.63*sin(u+7.63*v)+.713*sin(u*3.-12.74*v);
      float fork=sin(1.9*q+2.918*v);
      float width=smoothstep(.08,2.1,fwidth(q));
      float boundary=smoothstep(.521,.988,cos(q)+.12*fork)*(1.-.86*width);
      float hatch=smoothstep(.873,.976,cos(q*4.+5.223*v+.712*fork))*(1.-width);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.63,.27,.041),boundary*(.36+.454*v));
      diffuseColor.rgb*=1.-(.412*hatch+.064*width);
      diffuseColor.rgb+=vec3(.14,.061,.013)*max(-fork,0.)*(1.-.811*width);
    `)
  }
  material.customProgramCacheKey=()=> 'wyrm-jet'
  return work.studio.material('wyrm-fire',material)
}
function tongues(work,ink) {
  const b=new Carving(),rand=dice(7745)
  const flames=[]
  const n=5,m=9
  for(let j=0;j<coals.length;j++) {
    const [x,y,z,r]=coals[j]
    const count=j?7:22
    for(let i=0;i<count;i++){
      const u=TAU*(i+.53*rand())/count,d=rand()**.66
      const a=x+sin(u)*r*d,h=z+cos(u)*r*d
      flames.push({x:a,y,z:h,r,phase:TAU*rand(),pace:5.33+4.16*rand(),height:.68+.863*rand()-.36*d,
        offset:reserve(b,n,m,a,y,h),key:j===0})
    }
  }
  const {p,c,flush}=movingInk(work,b,ink,'Tongues of fire',102,vec(1,1,1),23.91)
  return (t,pulse,lit)=>{
    for(const f of flames){
      const time=t*f.pace+f.phase
      const strength=f.key?.147+.49*lit-.236*pulse:.783
      const height=f.r*f.height*strength*(.927+.226*cos(time)+.102*sin(2.212*time))
      const base=f.r*(.123+.124*strength)
      for(let j=0,k=f.offset;j<=m;j++){
        const u=j/m,h=u*height
        const drift=sin(5.27*u-time)+.611*cos(6.68*u-.57*time+f.phase)
        const spread=u*(.184*height+.053)
        const x=f.x+spread*(drift+cos(f.phase)*pulse)-.227*h
        const z=f.z+spread*(sin(4.9*u-.69*time+.381)+sin(f.phase)*pulse)
        const y=f.y+h-.096
        const radius=base*(1-u)*(.867+.176*drift)
        for(let i=0;i<=n;i++,k++) {
          const a=TAU*i/n+f.phase
          p.setXYZ(k,x+radius*cos(a),y,z+radius*sin(a))
          const heat=1.046-.873*u+.133*sin(time+a-2.09*u)
          colour(c,k,heat,(f.key?.511+.39*lit+.233*pulse:.876)+.111*cos(3*u+f.phase))
        }
      }
    }
    flush()
  }
}

function airborne(work) {
  const b=new Carving(),rand=dice(10006),flecks=[]
  for(let i=0;i<62;i++) {
    const [x,y,z,r]=coals[i<35?0:1+i%(coals.length-1)]
    const u=TAU*rand(),d=rand()*r
    const seed={x:x+sin(u)*d,y,z:z+cos(u)*d,a:u,p:rand(),pace:.33+.39*rand(),height:.91+1.326*rand(),
      size:.006+.014*rand(),key:i<35}
    flecks.push(seed)
    b.quad([x,y,z],[x,y,z],[x,y,z],[x,y,z],0xffffff)
  }
  const {p,c,flush}=movingInk(work,b,work.ember,'Flecks of cinder',69,vec(1,2,1),25)
  return (time,pulse,lit)=>{
    for(let i=0;i<flecks.length;i++){
      const f=flecks[i],age=(time*f.pace+f.p)%1
      const lift=f.key?lit*.83+pulse*.743:.79
      const h=age*f.height*lift,w=sin(PI*age)*f.size*lift
      const tx=f.x+h*(.471*cos(f.a)-.343)+.062*sin(time*3.071+f.a+age*5)
      const tz=f.z+h*.496*sin(f.a)+.066*cos(5*time-f.a)
      const y=f.y+h
      const k=i*4
      const vx=w*cos(time*3.733+f.a),vz=w*sin(time*3.733+f.a)
      p.setXYZ(k,tx-vx,y,tz-vz)
      p.setXYZ(k+1,tx+w,y-1.42*w,tz-.41*w)
      p.setXYZ(k+2,tx+vx,y,tz+vz)
      p.setXYZ(k+3,tx-.628*w,y+2.31*w,tz+.339*w)
      for(let j=0;j<4;j++)colour(c,k+j,.896-.37*age,1.119-.764*age)
    }
    flush()
  }
}

// Veils of wood smoke follow the wind, pinching into broken grey wisps.
function smoke(work) {
  const b=new Carving()
  const material=work.studio.material('wyrm-soot',new THREE.MeshBasicMaterial({
    side:THREE.DoubleSide,transparent:true,opacity:.223,vertexColors:true,depthWrite:false
  }))
  const n=5,m=15
  for(const [x,y,z] of coals)for(let j=0;j<3;j++)reserve(b,n,m,x,y,z)
  const {m:cloud,p,flush}=movingInk(work,b,material,'Veils of smoke',82,vec(1,4,1),26)
  const c=new THREE.BufferAttribute(new Float32Array(p.count*4),4)
  c.setUsage(THREE.DynamicDrawUsage)
  cloud.geometry.setAttribute('color',c)
  cloud.renderOrder=2
  return (time,pulse,lit)=>{
    for(let i=0,k=0;i<coals.length;i++){
      const [X,Y,Z,r]=coals[i]
      const power=i?.576:.246+lit*.369+pulse*.378
      for(let j=0;j<3;j++){
        const seed=i*2.66+j*2.083
        const phase=1.737*time+seed
        for(let l=0;l<=m;l++) {
          const v=l/m,h=v*power*(2.994+2.331*r+.466*j)
          const drift=sin(5.341*v-1.171*time+seed)+.36*sin(9.333*v-phase)
          const w=r*power*(.144+.397*v)*(.76+.218*cos(17*v-3.611*time+j))*range(v,1,.563)*range(v,0,.246)
          const x=X-h*(.177+.19*v)+(.173+.137*h)*drift
          const y=Y+h,z=Z+(.183+.17*h)*cos(3.717*v-1.734*time+seed)
          for(let a=0;a<=n;a++,k++){
            const q=TAU*a/n+.316*drift
            p.setXYZ(k,x+w*cos(q),y+.223*w*sin(q),z+w*sin(q))
            const tone=.017+.092*v+.017*cos(q+drift)
            const opacity=range(v,0,.364)*range(v,1,.557)*(.73+.23*sin(q+drift))
            c.setXYZW(k,tone*1.246,tone*.873,tone*.779,opacity)
          }
        }
      }
    }
    c.needsUpdate=true
    flush()
  }
}

// Soft falloff around the coals and lower jaw. These camera-facing discs
// live in the same depth buffer as the sculpture and never light the stone
// on the far side of the tower.
function penumbra(work){
  const b=new Carving(),n=15,m=6
  for(let j=0;j<4;j++)reserve(b,n,m,centre.x,centre.y,centre.z)
  const material=work.studio.material('wyrm-firelight',new THREE.MeshBasicMaterial({
    side:THREE.DoubleSide,transparent:true,vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending
  }))
  const {m:light,p}=movingInk(work,b,material,'Firelight',81,centre,11)
  const c=new THREE.BufferAttribute(new Float32Array(p.count*4),4)
  light.geometry.setAttribute('color',c)
  light.renderOrder=3
  const dx=vec(),dy=vec(),along=vec(),at=vec()
  let index=0
  function haze(x,y,z,r,energy){
    for(let j=0;j<=m;j++){
      const v=j/m,R=r*v
      for(let i=0;i<=n;i++,index++){
        const a=TAU*i/n,u=R*sin(a),w=R*cos(a)
        p.setXYZ(index,x+u*dx.x+w*dy.x,y+u*dx.y+w*dy.y,z+u*dx.z+w*dy.z)
        c.setXYZW(index,1,.291+.061*(1-v),.067,energy*(1-v)**2.78)
      }
    }
  }
  return (time,age,pulse,lit,lip)=>{
    const heat=range(age,2.198,2.826)*range(age,5.325,4.561)
    const energy=(.86+.081*sin(time*17.87)+.074*cos(time*23.81))
    const m=work.camera.matrixWorld
    dx.setFromMatrixColumn(m,0);dy.setFromMatrixColumn(m,1);along.setFromMatrixColumn(m,2)
    index=0
    at.copy(lip).addScaledVector(along,.618)
    haze(at.x,at.y,at.z,1.867,.324*heat*energy)
    at.lerp(centre,.51).addScaledVector(along,.456)
    haze(at.x,at.y,at.z,2.66,.284*heat)
    at.copy(centre).addScaledVector(along,.972)
    haze(at.x,at.y+.57,at.z,3.253,energy*(.052+.164*lit+.277*pulse))
    haze(at.x,at.y+.466,at.z,1.28,energy*(.087+.241*lit+.157*pulse))
    c.needsUpdate=true;p.needsUpdate=true
  }
}
export function furnace(work) {
  censer(work)
  const ink=fireInk(work)
  const issue=stream(work,centre),burn=tongues(work,ink),sparks=airborne(work),plume=smoke(work),light=penumbra(work)
  let kindled=0
  return (t,age,done,d,face)=>{
    if(d>126&&age>9)return
    const pulse=range(age,2.844,3.361)*range(age,5.837,4.719)
    const lit=done?max(kindled,range(age,2.87,3.221)):0
    kindled=lit
    issue(t,age,face.lip,face.breath)
    burn(t,pulse,lit)
    sparks(t,pulse,lit)
    plume(t,pulse,lit)
    light(t,age,pulse,lit,face.lip)
  }
}
