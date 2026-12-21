import { mountLibrary } from '../world/library.js'
import { mountLibrarian } from '../people/library.js'
import { makeFolioAtlas } from '../ink/folio.js'
import { makeLampblack } from './lampblack.js'
import { libraryCamera } from './camera.js'
import { makeOculus } from './oculus.js'
import { mountArbor } from './arbor.js'
import { shareRigs } from '../ink/link.js'

export { mixedScore } from '../people/library-audio.js'

// The room, its meshes, the painted folios and the lighting volume
// all wait until the traveller approaches the stairs or opens a bookmark.
export function mountReadingRoom(app,heavens,defer=false) {
  const {scene,camera,renderer,ui,audio,people,world}=app
  const plate=makeLampblack(app)
  const atlas=makeFolioAtlas()
  const details={...app,defer,ink:plate.ink,makeFolioAtlas:()=>atlas}
  const library=world.library=mountLibrary(details)
  const state=people.library=mountLibrarian(details)
  const lens=libraryCamera(camera,people,library,world)
  let arbor,shell,rigged=false,active=false
  // An approach on foot gives us several seconds on the stairs. Build
  // the gallery in short stages there. A direct visit skips the queue.
  function assemble(complete=false) {
    if(arbor)return true
    if(!rigged&&state.assemble(complete)){
      shareRigs(state.root)
      rigged=true
    }
    const ready=library.assemble(complete)
    if(!shell){
      plate.connect(library,atlas.front)
      shell=makeOculus({...app,heavens,people,library,plate})
      if(!complete)return false
    }
    if(!ready||!rigged)return false
    arbor=mountArbor({app,scene,camera,renderer,world,people,ui,audio,book:library.book,library})
    return true
  }
  if(!defer)assemble(true)
  return {
    state,library,assemble,ready:library.ready,
    roots:[library.root,state.root],
    get arbor(){return arbor},
    get assembled(){return !!arbor},
    reset(){
      arbor?.reset?.()
      lens.reset()
    },
    report(){
      return {
        active:!!state.active,age:state.age,intro:state.intro,arrival:state.arrival,depth:library.depth,inside:library.inside,
        assembled:!!arbor,progress:state.progress,near:state.near,guided:state.guided,turnage:state.turnage,closing:state.closing
      }
    },
    pose(dt,t,h){
      if(!state.active&&!active)return
      active=state.active
      lens.update(dt,t,h)
      arbor?.update(dt,t,state)
    },
    light(dt,t,region,focus){
      region.library=state
      region.libraryDepth=library.depth||0
      region.lens=lens.weight
      shell?.(dt,t,region,focus)
    }
  }
}
