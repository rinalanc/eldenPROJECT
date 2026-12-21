import * as THREE from 'three'
import {Carving} from '../carve.js'
import {random,TAU,smooth} from '../land.js'

const {sin,cos,min}=Math
const vec=(x,y,z)=>new THREE.Vector3(x,y,z)
const core=vec(0,60,566), radius=9.18
// Tectonic plates on the whole sphere. Last three entries are offsets
// of their centres of gravity, in metres, before the moon is mended.
const places=[
  [.60,.12,-.92, 1.41,1.04,-.21],
  [-.45,.65,-.67,-1.47,2.42,-.56],
  [-.26,-.24,-.91,-.41,.28,-.86],
  [.34,-.91,-.62,.49,-.34,.22],
  [-.88,-.24,-.32,-.94,.11,.71],
  [-.74,.37,.76,-1.57,.95,.63],
  [.34,1,.32,1.26,2.86,.65],
  [.94,.1,.28,1.82,.58,.21],
  [.13,-.60,.8,-.11,-.26,1.96]
]
function facet(n,cells) {
  const others=cells.filter(p=>p!==n)
  const corners=[]
  const u=vec(0,1,0).cross(n).normalize()
  const v=n.clone().cross(u)
  for(let i=0;i<others.length;i++) for(let j=i+1;j<others.length;j++){
    const a=n.clone().sub(others[i]),b=n.clone().sub(others[j])
    const p=a.cross(b).normalize()
    if(p.dot(n)<0)p.negate()
    if(others.every(s=>p.dot(s)<=p.dot(n)+1e-6))corners.push(p)
  }
  const angle=p=>Math.atan2(p.dot(v),p.dot(u))
  corners.sort((a,b)=>angle(a)-angle(b))
  return corners
}
// Bending the coordinates before cleaving the shell gives each fracture
// two matching banks, even when the stones are seen edge-on from below.
function buckle(p){
  const {x,y,z}=p
  p.x+=.069*sin(y*4.7+z*3.2)+.021*sin(z*14.5-y*9.27)+.007*sin(31*y+13*z)+.004*cos(52*y-26*z)
  p.y+=.079*sin(z*6.3-x*2.1)+.024*cos(z*11.9+x*9.3)+.008*cos(26*x-23*z)+.005*sin(51*x+29*z)
  p.z+=.068*cos(x*5.1+y*3.1)+.017*cos(x*17.6+y*9.13)+.006*sin(33*x-19*y)+.003*sin(48*y+24*x)
  return p.normalize()
}
function rime(p) {
  const {x,y,z}=p
  return radius+.047*sin(22*x+8*y)*cos(24*z+13*y)+.024*sin(26*x-38*z+23*y)+.012*sin(74*y+29*z)
}
function plate(n,corners,steps,shores) {
  const shell=new Carving()
  const edge=[]
  const chalk=0xfff0cf
  const pos=vec(),dir=vec()
  const planes=corners.map((a,i)=>a.clone().cross(corners[(i+1)%corners.length]).normalize())
  for(let i=0;i<corners.length;i++){
    const a=corners[i],b=corners[(i+1)%corners.length]
    for(let row=0;row<=steps;row++){
      const count=steps-row, base=shell.count
      for(let k=0;k<=count;k++){
        dir.copy(a).multiplyScalar(count-k).addScaledVector(b,k).addScaledVector(n,row)
        // A width in metres rather than a row count keeps the repair
        // continuous at the junction of three differently sized plates.
        dir.normalize()
        let distance=1
        for(const plane of planes)distance=min(distance,Math.abs(dir.dot(plane)))
        buckle(dir)
        if(!row)edge.push(dir.clone())
        const height=rime(dir)
        pos.copy(core).addScaledVector(dir,height)
        const frost=min(1,row*.37)
        shell.vertex(pos.x,pos.y,pos.z,chalk,.821+.179*frost,distance*radius,1)
        if(k<count){
          shell.f.push(base+k,base+k+1,base+count+1+k)
          if(k+1<count)shell.f.push(base+k+1,base+count+2+k,base+count+1+k)
        }
      }
    }
    if(edge.at(-1).y>-.41)shores.push([edge.at(-steps-1),edge.at(-1)])
    edge.pop()
  }
  const stop=shell.count
  // Recess the walls into their own plate below a narrow bevel. Only
  // the two outer lips meet when the fragments close. There are no
  // coincident gold faces underneath the skin after the repair.
  const rows=[[1,1,.84,0],[.993,.933,1.17,.002],[.979,.808,.639,.006],
    [.94,.659,.76,.012],[.849,.507,.53,.021],[.615,.28,.46,.039],
    [.347,.137,.273,.061],[.033,-.09,.119,.117]]
  const wall=shell.count
  shell.surface(0xd0894a,edge.length,rows.length-1,(u,v,i,j)=>{
    const d=edge[i%edge.length]
    const [scale,depth,tone,inset]=rows[j]
    const scallop=sin(d.x*37+d.y*21-d.z*7+.87*j)+.5*sin(d.z*31+d.y*54+j)
    const lift=j===0?0:j===1?.011:j===2?.029:j===3?.061:j===7?.015:.143
    const r=scale*rime(d)+lift*scallop
    dir.copy(d).lerp(n,inset*(1+.206*scallop)).normalize()
    pos.copy(core).addScaledVector(dir,r)
    return [pos.x,pos.y,pos.z,tone*(1+scallop*.18),-(1-scale)*radius,depth]
  },true)
  const inner=wall+(rows.length-1)*(edge.length+1)
  pos.copy(core).addScaledVector(n,.123)
  const centre=shell.vertex(pos.x,pos.y,pos.z,0x291a19,.31,-radius,-.16)
  for(let i=0;i<edge.length;i++)shell.f.push(centre,inner+i+1,inner+i)
  const geo=shell.geometry()
  // Continuity across the separate fans of a single plate. The hard
  // edge facing into the fissure keeps its own geologic normals.
  const {position,normal}=geo.attributes
  for(let i=0;i<stop;i++){
    dir.fromBufferAttribute(position,i).sub(core).normalize()
    normal.setXYZ(i,dir.x,dir.y,dir.z)
  }
  return geo
}

// A single original engraved relief map follows the stones in their
// unbroken coordinates. Position it on a meridian behind the sculpture.
function moonPaint(studio,answer,pads) {
  const map=new THREE.TextureLoader().load(new URL('./moon-basin.webp',import.meta.url).href)
  map.name='Seas and impact basins of the broken moon'
  map.wrapS=THREE.RepeatWrapping
  const m=studio.material('moon · chalk and beaten gold',{kind:'stone',map,side:THREE.DoubleSide,scale:.518,hatch:.82})
  const base=m.onBeforeCompile
  // Visible within the first few seconds of the long flight.
  m.userData.firstRide=true
  m.customProgramCacheKey=()=> 'eldermere-moon-basin-3'
  m.onBeforeCompile=(program,renderer)=>{
    base(program,renderer)
    program.uniforms.suture=answer
    // Use the moving blocks in world space. Test the broad shadows
    // once per vertex so the etched detail below them stays sharp.
    program.uniforms.padClosed={value:pads.closed}
    program.uniforms.padOpen={value:pads.open}
    const varying='varying vec3 basin;\nvarying float contactShade;\n'
    program.vertexShader=varying+`
      uniform vec4 suture;
      uniform vec4 padClosed[16],padOpen[16];
    `+program.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      basin=position-vec3(0.,60.,566.);
      vec3 pointOnMoon=(modelMatrix*vec4(position,1.)).xyz;
      float gap=2.;
      for(int i=0;i<16;i+=2){
        vec4 lo=mix(padClosed[i],padOpen[i],suture.x);
        vec4 hi=mix(padClosed[i+1],padOpen[i+1],suture.x);
        vec3 dir=hi.xyz-lo.xyz;
        vec3 delta=pointOnMoon-lo.xyz;
        float along=clamp(dot(delta,dir)/dot(dir,dir),0.,1.);
        gap=min(gap,length(delta-along*dir)-mix(lo.w,hi.w,along));
      }
      contactShade=1.-smoothstep(.06,1.65,gap);
    `)
    program.fragmentShader=varying+'uniform vec4 suture;\n'+program.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 lunar=normalize(basin);
        vec2 coord=vec2(.159154943*atan(lunar.x,-lunar.z),.318309886*asin(clamp(lunar.y,-1.,1.)))+.5;
        vec2 dx=dFdx(coord),dy=dFdy(coord);
        dx.x-=floor(dx.x+.5);
        dy.x-=floor(dy.x+.5);
        float lake=textureGrad(map,coord,dx,dy).r;
        // The broad seas carry the value pattern. The second impression
        // picks up only the lips and shadows of the smaller impact rings.
        float maria=textureGrad(map,coord,dx*4.1,dy*4.1).r;
        float rimLight=clamp(lake-maria,-.239,.256);
        float surface=clamp(.36*lake+.64*maria+1.29*rimLight,0.,1.);
        float face=smoothstep(.903,.999,vGouge.y);
        vec3 earth=mix(vec3(.028,.045,.058),vec3(.951,.858,.671),surface*surface);
        vec3 rock=mix(vec3(.029,.009,.004),earth,face);
        diffuseColor.rgb*=rock;
      `)
      .replace('#include <opaque_fragment>',`
        float sun=smoothstep(-.431,.794,dot(lunar,vec3(-.646,.711,-.268)));
        float cold=.058+.707*sun;
        float roll=smoothstep(.02,.38,abs(dot(normal,printView)));
        vec3 earthshine=mix(vec3(.011,.026,.039),vec3(.811,.805,.711),surface*surface);
        float dust=texture2D(inkPlate,lunar.xy*vec2(.43,.598)).a-.5;
        float flake=texture2D(inkPlate,(basin.xy+.533*basin.z)*.17).a-.5;
        // A rolling latitude anchored in the fragment's rest frame. Fade
        // each family out as soon as the lines approach one pixel apart.
        float arc=dot(lunar,vec3(.238,1.,-.213))+.041*maria+.017*dust;
        float pitch=length(vec2(dFdx(arc),dFdy(arc)));
        float cut=cos(arc*797.96453+.43*flake)*(1.-smoothstep(.178,.482,pitch*127.));
        float wash=cos(arc*395.84067-.27*dust)*(1.-smoothstep(.174,.461,pitch*63.));
        float pressure=.838+.124*cut+.071*wash+.129*flake;
        float front=clamp((1.+lunar.x*.38+lunar.y*.81-lunar.z*.27)*.39,0.,1.);
        float wave=smoothstep(front-.085,front+.11,suture.z);
        float shine=exp(-14.*abs(front-suture.z))*step(.01,suture.z);
        float width=.043+.039*abs(dust)+.028*flake+.032*suture.y;
        float aa=max(.0003,fwidth(vGouge.x)*.556);
        float dist=abs(vGouge.x);
        float seam=(1.-smoothstep(width-aa,width+aa,dist))*min(1.,1.53*width/aa);
        float soot=exp(-max(0.,dist-width)*12.2);
        // Riven basalt and two exposed seams below the polished bevel.
        float shelf=vGouge.y+.047*dust+.028*flake;
        float vein=abs(shelf-.759);
        float lode=(.154+.483*abs(flake))*exp(-57.*vein)+.093*exp(-71.*abs(vein-.187));
        float band=.5+.5*cos(97.*shelf+2.7*dust);
        float ledge=smoothstep(.006,.51,.24+flake+.366*dust);
        float wall=(1.-face)*smoothstep(.143,.883,vGouge.y);
        float fissure=wall*(.013+.104*ledge+.072*band*ledge+lode);
        float ember=seam*(.697+.287*wave)+wall*exp(-abs(shelf-.921)*19.)*.288;
        vec3 gilt=vec3(1.,.472,.092);
        vec3 rim=vec3(.16,.208,.225)*(1.-roll)*face*lake*(.73+.27*sun);
        vec3 day=earthshine*(cold+.223*suture.y+.118*shine)*pressure;
        outgoingLight=(outgoingLight*(.462+.313*sun)+day*face+rim)*(1.-.716*soot);
        outgoingLight*=1.-contactShade*vec3(.55,.6,.63);
        outgoingLight=mix(outgoingLight,gilt*(.553+.267*dust+.431*wave),min(1.,ember));
        outgoingLight+=gilt*(fissure+ember*(.817*suture.y+.525*shine));
        #include <opaque_fragment>
      `)
  }
  return m
}
function gravel(studio,shores,rand){
  const flint=new Carving()
  const m=studio.material('moon · outer flakes',{kind:'stone',side:THREE.DoubleSide,
    emissive:0xf4c76c,emissiveIntensity:.043})
  const ring=[]
  for(let i=0;i<6;i++){
    const a=TAU*(i+rand(-.19,.19))/6
    ring.push([sin(a)*rand(.59,1),rand(-.24,.23),cos(a)*rand(.61,.88)])
  }
  for(let i=0;i<6;i++){
    const a=ring[i],b=ring[(i+1)%6]
    flint.triangle(a,b,[.19,.79,.12],i===1?0xebba54:0xffedbd,rand(.57,1))
    flint.triangle(b,a,[-.19,-1.03,.33],i===3?0xd79545:0x927d60,rand(.44,.87))
  }
  const count=83,instances=new THREE.InstancedMesh(flint.geometry(),m,count)
  const transform=new THREE.Object3D()
  const drift=Array.from({length:count},(_,i)=>{
    const edge=shores[Math.floor(rand(0,shores.length))]
    const d=edge[0].clone().lerp(edge[1],rand(.09,.91)).normalize()
    const a=rand(.0,TAU),s=rand(.065,.64)
    return {d,a,s:s*s+.031,alt:rand(.09,.91),w:rand(.041,.223),
      orbit:rand(10.78,14.29),axis:rand(.73,1.32),toss:rand(.29,1.37)}
  })
  const point=vec()
  function place(time,gather){
    instances.visible=gather<.9999
    if(!instances.visible)return
    for(let i=0;i<count;i++){
      const p=drift[i],a=p.a+p.w*time
      const rest=1-smooth(.064*p.toss,.698+.235*p.axis,gather)
      const s=p.s*rest
      if(i<34){
        const angle=a+.461*p.alt
        point.set(sin(angle)*p.orbit,cos(angle)*p.orbit*.79+4.71,
          sin(angle*2)*2.18-1.54)
      }else{
        point.copy(p.d).multiplyScalar(10.35+.91*p.alt+.32*cos(a)).add(vecOffset.set(
          .97*sin(a*2),1.08*cos(a*2)+.74,-.41*sin(a*3)))
      }
      target.copy(p.d).multiplyScalar(9.04)
      point.lerp(target,1-rest)
      transform.position.copy(point).add(core)
      transform.scale.set(s*p.axis,s*(1.51-.54*p.alt),s*.72)
      transform.rotation.set(a+time*p.toss,.719*time*p.axis,a*.631)
      transform.updateMatrix()
      instances.setMatrixAt(i,transform.matrix)
    }
    instances.instanceMatrix.needsUpdate=true
  }
  const target=vec(),vecOffset=vec()
  place(0,0)
  instances.boundingBox=new THREE.Box3(vec(-15,43,549),vec(15,77,581))
  instances.boundingSphere=new THREE.Sphere(core.clone(),18)
  studio.add(instances,'Last Stair · debris above the impact seas',220,false)
  return (time,gather)=>{
    if(!instances.visible)return
    place(time,gather)
  }
}
export function brokenMoon({studio},pads){
  const answer={value:new THREE.Vector4()}
  const paint=moonPaint(studio,answer,pads)
  const cells=places.map(p=>vec(...p).normalize())
  const shores=[],rand=random(373122)
  const fragments=cells.map((n,i)=>{
    const shape=plate(n,facet(n,cells),24,shores)
    const mesh=new THREE.Mesh(shape,paint)
    studio.add(mesh,'Last Stair · lunar plate '+(i+1),539,false)
    const axis=vec(rand(-1,1),rand(-1,1),rand(-1,1)).normalize()
    const phase=rand(0,TAU),split=vec(...places[i].slice(3))
    return {mesh,n,split,axis,phase,torsion:rand(-.108,.11),pivot:core.clone().addScaledVector(n,5.8)}
  })
  const fragmentsInAir=gravel(studio,shores,rand)
  return (time,split,gather,pulse,wave)=>{
    answer.value.set(split,pulse,wave,gather)
    for(let j=0;j<fragments.length;j++){
      const {mesh,n,axis,phase,torsion,pivot}=fragments[j]
      const untouched=split*(1-split)
      const open=split+untouched*.36*cos(phase)
      const motion=open*(.096*sin(.461*time+phase)+.052*cos(.254*time+phase))
      mesh.quaternion.setFromAxisAngle(axis,open*torsion+.071*motion+.127*untouched)
      mesh.position.copy(pivot).applyQuaternion(mesh.quaternion).negate().add(pivot)
      mesh.position.addScaledVector(fragments[j].split,open).addScaledVector(n,motion)
      mesh.position.y+=motion*.56
      mesh.updateMatrix()
    }
    fragmentsInAir(time,gather)
  }
}
