import * as THREE from 'three'
import {Carving,C,tau,clamp,ease,mobile} from './whale-cut.js'

const {sin,cos,abs}=Math
function floret(bell){
  const b=new Carving()
  const tip=bell?[.121,.902,.038]:[.031,.651,-.061]
  for(let s of [-1,1])b.triangle([-.017,-.053,s*.017,.32],[.021,-.053,-s*.019,.41],tip,0x829461)
  if(bell){
    for(let j=0;j<5;j++){
      const a=2.399*j+.369,s=sin(a),c=cos(a),f=j/4
      const x=.051+.074*f,y=.457+.411*f,z=-.046+.083*f,w=.137-.067*f
      const base=[x,y-.029,z,.295],p=[x+w*(s-.498*c),y+.048,z+w*(c+.47*s),.795]
      const q=[x+w*(s+.485*c),y+.044,z+w*(c-.48*s),.692]
      const lip=[x+w*.646*s,y+.121,z+w*.678*c,1.13]
      b.triangle(base,p,lip,0xffffff)
      b.triangle(base,lip,q,0xe1e6fa)
    }
  }else{
    const at=i=>{
      const a=tau*i/8,r=i%2?.116:.145
      return [.031+sin(a)*r,.678+.028*sin(a*3+.16),-.061+r*cos(a),i%2?1.162:.882]
    }
    for(let i=0;i<8;i++)b.triangle([.031,.583,-.061,.213],at(i),at(i+1),0xffeddc)
  }
  return b
}
function pool(studio,shape,mat,count,name){
  const m=new THREE.InstancedMesh(shape.geometry(),mat,count)
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage)
  m.boundingBox=new THREE.Box3(new THREE.Vector3(C.x-42,C.y-.13,C.z-42),new THREE.Vector3(C.x+42,C.y+2,C.z+42))
  m.boundingSphere=m.boundingBox.getBoundingSphere(new THREE.Sphere())
  m.count=0
  studio.add(m,'Whale Road · '+name,79,false)
  return m
}

function update(m){
  if(!m.count)return
  m.instanceMatrix.clearUpdateRanges()
  m.instanceMatrix.addUpdateRange(0,m.count*16)
  m.instanceMatrix.needsUpdate=true
  m.instanceColor.clearUpdateRanges()
  m.instanceColor.addUpdateRange(0,m.count*3)
  m.instanceColor.needsUpdate=true
}

// Keep both levels on the same stalk, with a slightly different transition
// distance for each bloom. Repartition the buffers after a metre of travel.
export function banks(studio,camera,groups,forms,grass){
  const shadow={value:new THREE.Vector4()},pulse={value:0}
  const mat=studio.material('whale-bloom',{kind:'leaf',side:THREE.DoubleSide,wind:.067,hatch:.718})
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.skyWhale=shadow
    shader.uniforms.skyWhaleDepth=pulse
    shader.vertexShader='uniform vec4 skyWhale; uniform float skyWhaleDepth;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vec2 offsetWhale=instanceMatrix[3].xz-skyWhale.xy;
      vec2 underWhale=vec2(dot(offsetWhale,skyWhale.zw),dot(offsetWhale,vec2(-skyWhale.w,skyWhale.z)))*vec2(.049,.119);
      vColor.rgb*=1.-skyWhaleDepth*(1.-smoothstep(.05,1.,dot(underWhale,underWhale)));
    `)
  }
  mat.customProgramCacheKey=()=>'whale-shadow-1'
  const names=['Windrows','The lavender sea','Scarlet cups','Gold on the tide']
  const near=forms.map((shape,i)=>pool(studio,shape,mat,groups[i].length,names[i]))
  const far=[pool(studio,grass,mat,groups[0].length,'Grass on the rise'),
    pool(studio,floret(true),mat,groups[1].length,'Bells on the tide'),
    pool(studio,floret(false),mat,groups[2].length+groups[3].length,'A sea of flowers')]
  const meshes=[...near,...far]
  const hues=[0xffffff,0x899fde,0xde413b,0xf8db91].map(v=>new THREE.Color(v))
  const width=[1,1,1,1.084],height=[1,1,1,.807]
  for(let i=0;i<groups.length;i++){
    const entries=groups[i]
    for(let j=0;j<entries.length;j++){
      const a=entries[j],r=a[3]
      a[3]=cos(r);a.push(sin(r),((i===1?8.41:11.3)+5.14*((j*.618034)%1))**2)
    }
  }
  let oldX=0,oldZ=0
  function publish(){
    const {x,z}=camera.position
    if((x-oldX)**2+(z-oldZ)**2<1.01)return
    if(abs(x-C.x)>125||abs(z-C.z)>125)return
    oldX=x;oldZ=z
    for(let i=0;i<meshes.length;i++)meshes[i].count=0
    for(let i=0;i<groups.length;i++){
      const items=groups[i],lo=far[Math.min(i,2)],hi=near[i],col=hues[i]
      for(let j=0;j<items.length;j++){
        const a=items[j]
        const dx=a[0]-x,dz=a[2]-z,d=dx*dx+dz*dz
        const full=d<a[9],m=full?hi:lo,id=m.count++
        const p=m.instanceMatrix.array,f=m.instanceColor.array,r=id*16,k=id*3
        const w=a[4]*(full?1:width[i]),h=a[5]*(full?1:height[i]),v=a[7],wash=.925-.4*clamp((d-196)/1640)
        p[r]=a[3]*w;p[r+2]=-a[8]*w
        // Individual lean and colour stay fixed as a flower changes detail.
        const bell=i===1?1:0
        p[r+4]=(bell?.072:.101)*a[8]*h
        p[r+6]=(bell?.12*a[3]-.119:.1*a[3]-.059)*h
        p[r+5]=h;p[r+8]=a[8]*w;p[r+10]=a[3]*w
        p[r+12]=a[0];p[r+13]=a[1];p[r+14]=a[2];p[r+15]=1
        f[k]=full?v:v*col.r*wash;f[k+1]=full?v:v*col.g*wash;f[k+2]=full?v:v*col.b*wash
        if(bell){
          f[k]*=.938+.196*a[3]
          f[k+1]*=.967-.131*a[8]
          f[k+2]*=.949+.077*a[3]
        }
      }
    }
    for(let i=0;i<meshes.length;i++)update(meshes[i])
  }
  studio.flows.push(publish)

  // The directional shadow is local to the rider. A broader moving shade
  // follows the body across the flowers even when it is outside that map.
  const geometry=new THREE.BufferGeometry()
  const vertices=[],colours=[],indices=[]
  const segments=42,rings=8
  for(let j=0;j<=rings;j++)for(let i=0;i<segments;i++){
    const a=i*tau/segments,r=(j+.001)/rings,x=r*cos(a),z=r*sin(a)
    const index=vertices.length/3
    vertices.push(20.409*x,.018,8.41*z)
    colours.push(.009,.016,.021,1-ease(.05,1,x*x+z*z))
    if(j===rings)continue
    const next=i===segments-1?index-i:index+1
    indices.push(index,next,index+segments,next,next+segments,index+segments)
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,4))
  geometry.setIndex(indices)
  geometry.computeBoundingBox();geometry.computeBoundingSphere()
  const ink=studio.material('whale-shade',new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    polygonOffsetUnits:-1,fog:false,toneMapped:false}))
  const plane=new THREE.Mesh(geometry,ink)
  const hub=new THREE.Group();hub.position.set(C.x,C.y,C.z);studio.group.add(hub)
  mobile(studio,hub,plane,'The crossing shadow',109,false,16)
  return (whale,low)=>{
    const x=whale.position.x+.869,z=whale.position.z+.617,yaw=whale.rotation.y
    shadow.value.set(C.x+x,C.z+z,cos(yaw),-sin(yaw))
    pulse.value=.39+.361*low
    plane.position.set(x,0,z)
    plane.rotation.y=yaw
    ink.opacity=.416+.258*low
  }
}
