import * as THREE from 'three'
import { projectDepth, shadowBasis } from './depth.js'

// A shallow raking light gives each carved opening its own shadow even
// from the far bank. The second view records the first surface above a
// point. Together they describe the exposure of sheltered masonry.
const vec=(...a)=>new THREE.Vector3(...a)
export function makeDusk() {
  const direction=vec(.824,.501,.362).normalize()
  const origin=vec(0,24,-200)
  const key=new THREE.Matrix4(), canopy=new THREE.Matrix4()
  const low=vec(-64,-6,-293), inverse=vec(1/128,1/60,1/162)
  const uniforms={
    cityRay:{value:direction},sunPlate:{value:key},skyPlate:{value:canopy},townRelief:{value:null},
    townTexel:{value:new THREE.Vector2()},
    wardLow:{value:low},wardScale:{value:inverse},streetLight:{value:null}
  }
  function paint(renderer,world){
    // Both side-by-side projections must fit the device texture limit.
    const side=Math.min(1792,Math.floor(renderer.capabilities.maxTextureSize*.5))
    uniforms.townTexel.value.set(.5/side,1/side)
    const depth=new THREE.DepthTexture(2*side,side,THREE.UnsignedShortType)
    depth.name='The shadows of the eastern towers'
    const plate=new THREE.WebGLRenderTarget(2*side,side,{
      format:THREE.RedFormat,depthTexture:depth,depthBuffer:true,stencilBuffer:false,
      minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false
    })
    const room=new THREE.Scene()
    const opaque=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false})
    const light=new THREE.OrthographicCamera(-109,109,68,-68,.01,280)
    projectDepth(light,renderer)
    const instances=[]
    world.group.updateWorldMatrix(true,true)
    world.group.traverse(o=>{
      if (o.material?.isMeshBasicMaterial && o.name.startsWith('Stained glass ·')) weatherGlass(o.material)
      const role=o.material?.userData?.city
      if(!role || role==='cityGlass'|| role==='cityLamp'|| !o.isMesh || o.material.transparent)return
      let m
      if (o.isInstancedMesh) {
        m=new THREE.InstancedMesh(o.geometry,opaque,o.count)
        m.instanceMatrix.array.set(o.instanceMatrix.array.subarray(0,16*o.count))
        instances.push(m)
      }else m=new THREE.Mesh(o.geometry,opaque)
      m.matrixAutoUpdate=m.frustumCulled=false
      m.matrix.copy(o.matrixWorld)
      room.add(m)
    })
    function record(axis,out,index) {
      light.position.copy(origin).addScaledVector(axis,130)
      light.lookAt(origin)
      light.updateMatrixWorld()
      shadowBasis(out,light)
      plate.viewport.set(index*side,0,side,side)
      renderer.setRenderTarget(plate)
      renderer.render(room,light)
    }
    const old=renderer.getRenderTarget(),clear=renderer.autoClear
    const shadows=renderer.shadowMap.enabled
    try{
      renderer.autoClear=false
      renderer.shadowMap.enabled=false
      renderer.setRenderTarget(plate)
      renderer.clear()
      record(direction,key,0)
      light.left=-72;light.right=72;light.top=91;light.bottom=-91
      light.updateProjectionMatrix()
      light.up.set(0,0,-1)
      record(vec(0,1,0),canopy,1)
    }finally{
      renderer.setRenderTarget(old)
      renderer.shadowMap.enabled=shadows
      renderer.autoClear=clear
      for(const m of instances)m.dispose()
      opaque.dispose()
      room.clear()
    }
    uniforms.townRelief.value=depth
    // The volume is sparse. Only the voxels inside a lamp's radius are
    // touched. Colours add with distance attenuation, including overlaps.
    const w=168,h=80,d=206, data=new Uint8Array(w*h*d*4)
    const pitch=vec(1/(inverse.x*w),1/(inverse.y*h),1/(inverse.z*d))
    const color=new THREE.Color()
    for(const lamp of world.cityLamps||[]){
      const pos=lamp.position||lamp
      const radius=lamp.radius||3.7
      if(!isFinite(pos.x+pos.y+pos.z)||radius<=0)continue
      color.set(lamp.color??0xffae52)
      const x=pos.x-low.x,y=pos.y-low.y,z=pos.z-low.z
      const x0=Math.max(0,Math.floor((x-radius)/pitch.x)),x1=Math.min(w,Math.ceil((x+radius)/pitch.x))
      const y0=Math.max(0,Math.floor((y-radius)/pitch.y)),y1=Math.min(h,Math.ceil((y+radius)/pitch.y))
      const z0=Math.max(0,Math.floor((z-radius)/pitch.z)),z1=Math.min(d,Math.ceil((z+radius)/pitch.z))
      const power=(lamp.power??1)*229
      for(let k=z0;k<z1;k++)for(let j=y0;j<y1;j++){
        const a=(j+.5)*pitch.y-y,b=(k+.5)*pitch.z-z
        let at=((k*h+j)*w+x0)*4
        for(let i=x0;i<x1;i++,at+=4){
          const u=(i+.5)*pitch.x-x
          const r2=u*u+a*a+b*b
          const fall=1-r2/(radius*radius)
          if(fall<=0)continue
          const v=power*fall*fall/(.67+.51*r2)
          data[at]=Math.min(255,data[at]+v*color.r+.5)
          data[at+1]=Math.min(255,data[at+1]+v*color.g+.5)
          data[at+2]=Math.min(255,data[at+2]+v*color.b+.5)
          data[at+3]=Math.min(255,data[at+3]+v+.5)
        }
      }
    }
    const field=new THREE.Data3DTexture(data,w,h,d)
    field.name='Lamps in the old town'
    field.minFilter=field.magFilter=THREE.LinearFilter
    field.needsUpdate=true
    uniforms.streetLight.value=field
    const dispose=world.dispose
    world.dispose=()=>{plate.dispose();field.dispose();dispose()}
  }
  return {uniforms,paint}
}

// Heavy lead and thin brush strokes soften the coloured glass seen
// through the long air of the street. From the nave the panes retain
// their full translucency, including the moving flare of the bells.
function weatherGlass(material) {
  if(material.userData.enamel)return
  material.userData.enamel=true
  material.customProgramCacheKey=()=> 'eldermere-burnished-glass'
  material.onBeforeCompile=program=>{
    program.vertexShader='varying vec3 vJewel;\n'+program.vertexShader.replace('#include <project_vertex>', `
      vJewel=(modelMatrix*vec4(transformed,1.)).xyz;
      #include <project_vertex>
    `)
    program.fragmentShader='varying vec3 vJewel;\n'+program.fragmentShader.replace('#include <opaque_fragment>', `
      float aisle=1.-smoothstep(5.1,11.3,abs(cameraPosition.x));
      aisle*=smoothstep(216.3,224.1,-cameraPosition.z);
      float distanceToGlass=distance(cameraPosition,vJewel);
      float windowAir=smoothstep(7.,49.,distanceToGlass);
      float lead=1.-aisle;
      vec3 pane=outgoingLight;
      float sparkle=dot(pane,vec3(.29,.574,.136));
      float verdigris=smoothstep(.007,.143,pane.b-pane.r*.796);
      float ember=smoothstep(.073,.387,pane.r);
      vec3 colour=mix(vec3(.762,.397,.229),vec3(.301,.557,.396),verdigris);
      vec3 silver=vec3(.887,.753,.48)*smoothstep(.19,.87,sparkle);
      vec3 enamel=colour*sparkle*1.05+.146*pane+silver*.361;
      float groove=vJewel.y+.181*vJewel.x+.054*vJewel.z;
      float frequency=clamp(log2(.38/max(.001,fwidth(groove))),0.,8.);
      float u=groove*exp2(floor(frequency));
      vec2 pair=abs(fract(vec2(1.,2.)*u+.068*ember)-.5)*2.;
      vec2 cuts=smoothstep(.18+.31*ember,.55+.31*ember,pair);
      float hatch=mix(cuts.x,cuts.y,smoothstep(.097,.903,fract(frequency)));
      float printLight=1.-hatch*(.657-.193*windowAir);
      float tarnish=(1.-.473*windowAir)*(.527+.46*ember);
      vec3 aged=enamel*printLight*tarnish;
      outgoingLight=mix(pane,aged,lead);
      #include <opaque_fragment>
    `)
  }
}
