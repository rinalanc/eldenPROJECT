import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { relay } from './relay.js'
import { makeSling } from './sling.js'

const file = new URL('../assets/votive.glb',import.meta.url).href
export function prepareVotive() {
  return new GLTFLoader().loadAsync(file).then(document=>{
    let skin
    document.scene.traverse(node=>{if(node.isSkinnedMesh)skin=node})
    if(!skin?.geometry.attributes.skinWeight||!skin.userData.points)
      throw new Error('The pilgrim was missing a bind landmark')
    return skin
  }).catch(e=>{console.warn('The original traveller will step in.',e);return null})
}

function chasuble(ink,source) {
  // Draw the engraved lines in the space of the cloth at rest. The model's
  // atlas is used only for dye and low-amplitude surface relief.
  const {map,normalMap}=source
  map.anisotropy=4
  normalMap.anisotropy=4
  const mat=ink({color:0xffffff,map,normalMap,normalScale:new THREE.Vector2(.56,.56),
    side:THREE.FrontSide,kind:'cloth',hatch:.884,scale:.98})
  mat.defines.ELDERMERE_FIXED_FELT=1
  const vigil=mat.userData.vigil=new THREE.Vector3()
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=(program,renderer)=>{
    compile(program,renderer)
    program.uniforms.votiveGaze={value:vigil}
    program.vertexShader=program.vertexShader.replace('vGouge = uv;',
      'vGouge = vec2(4.5+position.x*.98+position.z*.21,position.y*3.6);')
    program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>', /*glsl*/`
      #include <map_fragment>
      vec3 worn=diffuseColor.rgb;
      float lichen=smoothstep(-.018,.016,worn.g-worn.r);
      float gilding=smoothstep(.12,.35,worn.r)*smoothstep(.042,.17,worn.g-worn.b);
      vec3 green=worn*vec3(.76,2.49,1.86);
      vec3 umber=worn*vec3(1.59,1.33,1.14);
      vec3 pilgrimDye=mix(umber,green,lichen);
      diffuseColor.rgb=mix(pilgrimDye,worn*vec3(1.81,1.56,1.12),gilding);
    `).replace('#include <opaque_fragment>', /*glsl*/`
      // A cool forest bounce catches the shoulders. Keep carbon in the folds.
      float nap = smoothstep(.008,.056,worn.g);
      float seam = 1. - max(dot(normal,normalize(vViewPosition)),0.);
      vec3 inkBounce=vec3(.038,.11,.092)*lichen+vec3(.08,.047,.029)*(1.-lichen);
      float neckLight=smoothstep(2.68,4.92,vGouge.y);
      outgoingLight+=inkBounce*nap*(.14+.56*neckLight)*(.24+pow(seam,2.)*.71);
      outgoingLight+=vec3(.129,.074,.014)*gilding*pow(seam,1.3);
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey=()=> 'pilgrim-wool-02'
  mat.name='Verdigris and beaten gold'
  return mat
}

export function invest(hero,ink,skin) {
  if(!skin)return hero
  // The original skeleton still owns foot plants, balance, gestures and
  // stirrup and rein contact. Its pivots also carry the physical props.
  hero.root.getObjectByName('Spine').scale.x=1.113
  hero.pack.scale.x=.895
  const rig=relay(hero,{points:skin.userData.points})
  hero.root.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o===hero.pack||o===hero.bell||o.name==='Loose harness ends')return
    o.layers.disableAll()
    o.castShadow=false
    o.userData.pivotOnly=true
  })
  skin.removeFromParent()
  const imported=skin.material
  skin.material=chasuble(ink,imported)
  imported.dispose()
  skin.skeleton.dispose()
  skin.name='Pilgrim • the hollow sun'
  skin.castShadow=true
  skin.receiveShadow=true
  rig.bind(skin)
  const sway=makeSling(hero)
  const pose=hero.pose
  // Track the clasp in deformed cloth space. Bind once by position so
  // reordering the glTF vertices never changes the cathedral shot.
  const cloth=skin.geometry.attributes.position
  let anchor=-1,nearest=.009*.009
  for(let i=0;i<cloth.count;i++){
    const x=cloth.getX(i)+.0124,y=cloth.getY(i)-1.4056,z=cloth.getZ(i)+.15
    const d=x*x+y*y+z*z
    if(d<nearest){nearest=d;anchor=i}
  }
  const clasp=anchor<0?null:out=>skin.localToWorld(skin.getVertexPosition(anchor,out))
  hero.votive={skin,rig,clasp}
  hero.pose=(...args)=>{
    pose(...args)
    sway()
    rig.sample(args[1],args[3])
  }
  return hero
}
