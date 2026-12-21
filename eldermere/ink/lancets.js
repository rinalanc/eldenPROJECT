import * as THREE from 'three'

// These large, intricately coloured lancets are shared by the direct
// light and the spill on the masonry. Start the image fetch with the
// first plate and upload while the scenery is still being assembled.
// An upload on the road itself can hold a WebGL thread for many frames.
const panes = {
  roost: new URL('../assets/skyglass.jpg',import.meta.url).href,
  abbey: new URL('../assets/lancets.jpg',import.meta.url).href,
  hart: new URL('../assets/hart-glass.jpg',import.meta.url).href
}
const glass = new Map()
export function stainedGlass(place) {
  if (!glass.has(place)) {
    let map
    const ready = new Promise((resolve,reject)=>{
      map=new THREE.TextureLoader().load(panes[place],resolve,undefined,reject)
    })
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    map.addEventListener('dispose',()=>glass.delete(place))
    glass.set(place,{map,ready})
  }
  return glass.get(place)
}

export function prepareGlass(renderer) {
  for(const place of Object.keys(panes)) {
    const {ready}=stainedGlass(place)
    ready.then(map=>renderer.initTexture(map)).catch(()=>{})
  }
}
