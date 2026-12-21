// The field book records actions in the world. A bookmark can show the
// end of a scene, so neither the selected view nor its pose is an award.
export const chronicleKey = 'eldermere.chronicle.v1'
const title = 'The answering bells'
const intro = 'Somewhere under the hill a bell is waiting. Follow the voices of both valleys. When seventeen pages are filled, ask the cathedral to answer.'
const ending = 'The bell beneath the hill answers the high bells. In the long silence after, I hear the whale again. Both valleys have a place in my book.'

const pages = [
  ['wizard','The old magus',
    'Find the old man by the red arch on the forest road. Stop beside him and speak.',
    'The magus sent me to the bridge. He knew someone there who could pick out my bell among a thousand others.'],
  ['bridge','The weaver listens',
    'Ring the little bell near the first span of the bridge.',
    'A single leg rose from the web and pointed out the road to Stillwater.'],
  ['mill','A stream of lanterns',
    'Cross the timber bridge west of the overlook. Open the sluice beside the mill.',
    'The wheel turned. Six neighbours brought paper moths to the water, each with a little fire at its heart.'],
  ['armillary','The brass valley',
    'Turn the crank at the armillary and look between the rings.',
    'A gold thread marked my place among the little hills. Even the smallest turn of the road was there.'],
  ['hart','The white hart',
    'Bow to the white hart at the smaller pool west of Stillwater.',
    'The hart lowered a whole cathedral to the pool. I could see the ripples go through its windows.'],
  ['lake','The crown key',
    'Take the crown key from the great hand rising out of Stillwater.',
    'The great hand stayed open after I lifted the key. A little crown swung against the strap of my pack.'],
  ['hermit','The penitent',
    'Bow to the horned pilgrim on the far shore of Stillwater.',
    'There are two ways down here. One leads to an iron gate, the other to a library beneath the hill.'],
  ['library','The last page',
    'Ring the brass bell, follow the owl across the pages and turn the leaf at the far lectern.',
    'The last page put out a green shoot. Under the owl’s gaze the whole tree turned to gold.'],
  ['vault','The gate of three leaves',
    'Carry the crown key into the Hollow and turn it in the gate on the right.',
    'The key turned five clicks. The gate rose and a cold draught came up from the chamber beyond.'],
  ['treasury','A bell beneath the hill',
    'Pass through the open gate in the Hollow and listen beside the buried bell.',
    'A note came up through the soles of my boots. High over the city, another bell answered.'],
  ['glasswing','The high choir',
    'Ride the Glasswing to the island. Walk up to the doors and ring the bells.',
    'The doors parted above the clouds. The stars drew a figure in the opening.'],
  ['king','The Weeping King',
    'Approach the pool below the stone king and offer a tear.',
    'I gave the king one tear. From high above me a second fell into the pool.'],
  ['willow','The Lantern Tree',
    'Stand before the great willow and release the lights.',
    'I watched the lights leave the willow. For a moment the branches held only the dark.'],
  ['drowned','The Sunken See',
    'Follow the causeway to the drowned parish and ring the bell.',
    'The bell sounded across the marsh. One by one the chapel windows answered in gold.'],
  ['wyrm','The Cinder Spire',
    'Go to the foot of the spire and wake the wyrm.',
    'A breath stirred the embers under the spire. Above the hearth the great head moved.'],
  ['whale','The Whale Road',
    'Stand in the court below the whale and sing to the deep.',
    'At my call the whale turned over the meadow. The little lights on its back travelled with it.'],
  ['moon','The Last Stair',
    'Take the high road south to the last stair. Stand below the broken moon and mend it.',
    'The hands drew together. For the first time I could follow the rim of the moon all the way round.'],
  ['cathedral','A peal over Eldermere',
    'Bring the voices of both valleys to the cathedral. Sound its bells after the other pages are filled.',
    'From the cathedral steps I heard the buried bell again. This time the sound came from both valleys.']
]
const southern = ['king','willow','drowned','wyrm','whale','moon']
const quest = {wizard:'spoken',bridge:'rang',lake:'key',hermit:'prayer',vault:'open',treasury:'treasure',cathedral:'bells'}
const sites = {treasury:'vault'}
const entries = pages.map(([id,title,hint,text])=>({
  id, title, hint, text, site:sites[id] || id, region:southern.includes(id) ? 'South' : 'North'
}))
const ids = new Set(entries.map(e=>e.id))
const finale = 'cathedral'

// Ground checkpoints use the same walkable approaches as people.warp.
// The row for a southern court includes both its landing and its dais.
const landmarks = [
  ['start',0,0,6], ['wizard',0,-55,7], ['bridge',0,-80,17],
  ['lookout',0,-114,7], ['valley',7.82,-118.61,6],
  ['lake',39,-132,7], ['hart',33,-145,7], ['hart',20,-139,9],
  ['hermit',64.43,-129.83,7], ['cave',58,-149,9], ['vault',62,-163,12],
  ['raven',-5.3,-152,12], ['rampart',-36,-206.3,10], ['capital',0,-215,11],
  ['garden',26.4,-237.3,11], ['cathedral',0,-229,8], ['nave',0,-246,10],
  ['mill',-59.12,-115.86,9], ['armillary',-27.802,-140.902,10],
  ['glasswing',36.55,-255.63,8], ['gate',0,8.8,10], ['south',0,61,28],
  ['king',-154,165,25], ['willow',154,165,25], ['drowned',0,283,25],
  ['wyrm',-160,395,25], ['whale',160,395,25], ['moon',0,533,25]
]
const checkpoints = new Set(['library',...landmarks.map(l=>l[0])])
const aliases = new Map(Object.entries({
  traveller:'start', horse:'start', rowan:'capital', hart2:'hart', raven2:'raven',
  vesper:'nave', treasury:'vault', bell:'library', book:'library', codex:'library',
  shrine:'glasswing', choir:'glasswing', flight:'glasswing', southride:'gate', southflight:'glasswing'
}))
const siteFor = name => aliases.get(name) || name

function nearest(people) {
  if(people.library?.active)return 'library'
  if(people.flight?.state==='shrine')return 'glasswing'
  const {x,z}=people.position
  let found, best=Infinity
  for(const [id,a,b,r] of landmarks) {
    const d=(a-x)**2+(b-z)**2
    if(d<=r*r&&d<best){found=id;best=d}
  }
  return found
}

function localStore() {
  try { return globalThis.localStorage } catch { return null }
}

// Never deserialize poses, arbitrary scene names or partial unlocks. In
// particular the treasury is reachable only after the gate and crown key.
function decode(raw) {
  const blank = {done:new Set(), seen:new Set(), heard:false, site:'start', journey:null}
  if(!raw)return blank
  let save
  try { save=JSON.parse(raw) } catch { return blank }
  if(save?.version!==1||!Array.isArray(save.done)||!Array.isArray(save.seen))return blank
  const done=new Set(save.done.filter(id=>ids.has(id)))
  if(!done.has('lake'))done.delete('vault')
  if(!done.has('vault'))done.delete('treasury')
  if(done.size!==entries.length)done.delete(finale)
  const heard=save.heard===true||done.has(finale)
  const seen=new Set(save.seen.filter(id=>checkpoints.has(id)))
  for(const id of done)seen.add(siteFor(id))
  if(heard)seen.add(finale)
  const site=seen.has(save.site)?save.site:[...seen].pop()||'start'
  const journey=typeof save.journey==='string'&&/^[a-z0-9-]{1,36}$/.test(save.journey)?save.journey:null
  return {done,seen,site,heard,journey}
}

// Storage is optional. A denied read or a full quota leaves the book usable
// for this session. Nothing is written on startup or when opening a bookmark.
export function createChronicle({storage=localStore()}={}) {
  const listeners=new Set()
  let persistent=!!storage, warned=false
  function read() {
    try { return storage?.getItem(chronicleKey)??null }
    catch { persistent=false;return null }
  }
  let raw=read()
  let state=decode(raw), app=null, revision=0, cache=null
  let x=0,z=0,distance=0,turning=false

  function visited(name) {
    const id=siteFor(name)
    return state.seen.has(id)||id==='cave'&&state.seen.has('vault')||id==='gate'&&state.seen.has('south')
  }
  function discovered(id) {
    if(id==='cave')return state.done.has('treasury')
    return state.done.has(id)
  }
  function book() {
    if(!cache)cache=entries.map(e=>{
      const done=discovered(e.id)
      let hint=e.hint
      if(e.id===finale&&state.heard&&!done)
        hint='The cathedral has sounded once. Fill the other pages, then return to hear the answering peal.'
      if(e.id===finale&&!done&&state.done.size===entries.length-1)
        hint='All the voices are here. Return to the cathedral steps and sound the bells of Eldermere.'
      if(e.id==='treasury'&&!state.done.has('vault'))
        hint='The buried bell lies behind the gate in the Hollow. Turn the crown key there first.'
      return {...e,done,visited:visited(e.site),hint}
    })
    return cache
  }
  function entry(id) {
    if(id==='cave')id=state.done.has('vault')?'treasury':'vault'
    return book().find(e=>e.id===id)||null
  }
  function changed(type,id) {
    cache=null
    revision++
    const event={type,id,entry:entry(id),completed:state.done.size,total:entries.length,
      finished:state.done.has(finale)}
    for(const fn of listeners)fn(event)
  }
  function sessionOnly() {
    persistent=false
    if(warned)return
    warned=true
    changed('storage',null)
  }
  function save() {
    if(!persistent)return sessionOnly()
    try {
      // The embedded game can briefly coexist with a fullscreen copy.
      // Union their pages on disk, without injecting another frame's
      // quest into a live scene. A reset retires the old journey entirely.
      const latest=decode(storage.getItem(chronicleKey))
      if(state.journey&&state.journey!==latest.journey)return sessionOnly()
      state.journey??=latest.journey||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)
      for(const id of state.done)latest.done.add(id)
      for(const id of state.seen)latest.seen.add(id)
      const next=JSON.stringify({version:1,journey:state.journey,site:state.site,
        done:[...latest.done],seen:[...latest.seen],heard:state.heard||latest.heard})
      storage.setItem(chronicleKey,next)
      raw=next
    } catch { sessionOnly() }
  }
  function visit(site) {
    if(!checkpoints.has(site))return
    const fresh=!state.seen.has(site)
    if(!fresh&&state.site===site)return
    state.site=site
    state.seen.add(site)
    save()
    changed(fresh?'visit':'checkpoint',site)
  }
  function record(id) {
    if(!ids.has(id)||state.done.has(id))return false
    if(id==='vault'&&!state.done.has('lake')||id==='treasury'&&!state.done.has('vault'))return false
    const early=id===finale&&state.done.size<entries.length-1
    if(early&&state.heard)return false
    if(id===finale)state.heard=true
    if(!early)state.done.add(id)
    state.site=siteFor(id)
    state.seen.add(state.site)
    save()
    changed(early?'visit':'entry',id)
    return id===finale&&!early
  }

  // Called after story.interact. A locked gate also returns 'vault'. Only
  // the changed quest flag proves that the key actually turned in the lock.
  function action(id) {
    const p=app?.people
    if(!p||!Object.hasOwn(quest,id)||!p.quest?.[quest[id]])return false
    return record(id)
  }
  function arrive() {
    const p=app?.people
    x=p?.position?.x
    z=p?.position?.z
    distance=0
    turning=!!p?.library?.active&&p.library.turnage>=.368
  }
  function bind(game) {
    // A title may have been visible while the other frame made progress.
    if(!app&&persistent) {
      const current=read()
      if(persistent&&current!==raw) {
        state=decode(current)
        raw=current
        cache=null
        revision++
      }
    }
    app=game
    const {people:p,world:w}=game
    if(p.quest) {
      for(const [id,key] of Object.entries(quest)) {
        if(state.done.has(id)||id===finale&&state.heard)p.quest[key]=true
      }
    }
    if(state.done.has('vault'))w?.openVault?.()
    if(state.done.has('mill')&&p.mill) {
      p.mill.lit=true
      w?.mill?.pose?.(-1,true)
    }
    // Rehydrate the original Set. Moon, drowned parish and wyrm all read
    // it directly. Reset derives the joined moon without replaying a rite.
    if(w?.south?.done) {
      for(const id of southern)if(state.done.has(id))w.south.done.add(id)
      if(w.south.done.size)w.south.reset?.()
    }
    arrive()
    return api
  }
  function update(dt) {
    if(!app||!(dt>0)||app.ui?.paused)return
    const p=app.people,q=p.quest
    // The guided rides use the same real encounters as a manual approach.
    // A repeated final ring has to be explicit, never a stale 'bells' flag.
    for(const id in quest)if(q?.[quest[id]]&&(id!==finale||!state.heard))record(id)
    if(p.hart?.elapsed>=0)record('hart')
    if(p.mill?.lit||p.mill?.age>=1.4)record('mill')
    if(p.memory?.open)record('armillary')
    // A deliberate take-off has a safe return point even if the game is
    // closed in the air. A bookmarked flight skips the boarding action.
    if(p.flight?.state==='board')visit('glasswing')
    if(p.flight?.answer>=0)record('glasswing')
    // Match the leaf cue. Turning away before the page lifts cancels the
    // gesture. The codex portrait instead opens at 7.4 seconds.
    const page=!!p.library?.active&&p.library.turnage>=.368
    if(page&&!turning&&p.library.turnage<1&&p.library.closing<0)record('library')
    turning=page
    const rites=app.world?.south?.done
    if(rites)for(const id of southern)if(rites.has(id))record(id)

    // A portal, a flying moth or a preset can carry the player directly
    // above an unrelated court. Visits require actual travel on the ground.
    const pos=p.position
    if(!pos)return
    const d=Math.hypot(pos.x-x,pos.z-z)
    x=pos.x
    z=pos.z
    if(!Number.isFinite(d)||d>Math.max(1,dt*13)||p.flight?.active) {
      distance=0
      return
    }
    distance+=d
    if(distance>=1.25) {
      distance=0
      visit(nearest(p))
    }
  }
  function reset() {
    // Detach before the host reloads. A final frame of the old world must
    // not write its open gate or completed rites back into the empty slot.
    app=null
    state=decode(null)
    raw=null
    if(storage) {
      try { storage.removeItem(chronicleKey) } catch { persistent=false }
    }
    changed('reset',null)
  }
  function resume() {
    if(!app?.view||!state.seen.size)return false
    app.view(state.site)
    arrive()
    return true
  }

  const api={
    bind,update,arrive,action,reset,resume,visited,discovered,entry,title,intro,ending,
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    get entries(){return book()},
    get next(){return book().find(e=>!e.done)||null},
    get total(){return entries.length},
    get completed(){return state.done.size},
    get finished(){return state.done.has(finale)},
    get hasSave(){return state.seen.size>0},
    get resumeSite(){return state.site},
    get persistent(){return persistent},
    get revision(){return revision}
  }
  return api
}
