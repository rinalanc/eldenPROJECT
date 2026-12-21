import {courts} from '../world/south/chart.js'

// Both leaves share a binding at the Thorn Gate. The northern road is
// drawn at a larger scale to separate the city streets and the lake paths.
// East of the hermit the underground galleries fold into the margin.
export const sheet={width:964,height:1460,fold:730}
export const southScale=1.09
export const southTop=728
export const southLeft=sheet.width/2-371*southScale
export const southY=z=>southTop+(56+.987*z)*southScale
export function point(x,z) {
  if(z>=8)return [482+1.097*southScale*x,southY(z)]
  const u=482+(x>68?278.8+(x-68)*1.48:x*4.1)
  if(z<=0)return [u,653+2.21*z]
  return [u+(482+1.097*southScale*x-u)*z/8,653+(southY(8)-653)*z/8]
}
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const round=n=>Math.round(n*10)/10
export const xy=p=>p.map(round).join(' ')
export function routeLine(points) {
  return points?.length?'M'+points.map(p=>xy(point(p.x??p[0],p.z??p[1]))).join('L'):''
}

// Survey position, then the location of the hand-lettered vignette.
// Different subjects can have the same arrival, notably the rider and
// the Scarlet Wood. Give each its own label and lead both to the road.
const places=[
 ['start','The Scarlet Wood',0,0,387,631,'A red canopy closes over the old road. North lies the city. Behind you, a bell marks the way south.'],
 ['wizard','The Old Magus',.47,-54.21,573,556,'Stone steps lead to a window above the wood. Look past the old man to the spires in the distance.'],
 ['bridge','The Crossing',2.169,-70.53,401,516,'Under the great weaver, a little bell hangs by the road. Ring it before crossing the gorge.'],
 ['lookout','The Watching Eye',0,-114,365,416,'Follow the ridge past the last of the blackthorn. A single green eye watches the road to the city.'],
 ['valley','The Watchtower',7.82,-118.61,541,437,'From the watchtower, trace the paths that lead east to the lake and west to the mill.'],
 ['hart','The White Hart',33.52,-146.01,586,306,'The white hart keeps to the shallows. Approach the water slowly through the reeds.'],
 ['lake','The Stillwater',38.53,-132,681,418,'Still water lies between high banks. Follow the shore to the hermit’s steps.'],
 ['hermit','The Hermit',64.43,-129.83,821,396,'At the eastern edge of the lake, a narrow stair climbs to a doorway in the rock.'],
 ['cave','The Hollow',58,-147,746,282,'The far branch of the lakeside path turns into the mountain. Beyond the bend, a vault lies sealed.'],
 ['raven','The Raven Stair',-5.3,-152,427,293,'A raven keeps watch at the foot of the long stone stair to the city gates.'],
 ['rampart','The Ramparts',-36,-206.3,224,180,'Walk the western wall above the old road. The valley opens beyond the battlements.'],
 ['capital','The Old City',0,-215,390,166,'Pass through the gate into streets of ochre stone. The cathedral stands at the head of the road.'],
 ['garden','The Cloister Garden',26.4,-237.3,645,159,'An arch east of the cathedral opens onto the quiet paths of the cloister.'],
 ['cathedral','The Cathedral',0,-227,502,60,'Follow the high street to the cathedral steps and look up at the carved stonework.'],
 ['nave','The Nave',.137,-244,357,65,'Beneath the high vaults, a path of coloured light leads towards the choir.'],
 ['traveller','The Traveller',0,0,565,651,'Return on foot to the beginning of the road, beneath the scarlet leaves.'],
 ['rowan','Rowan',0,-215,532,203,'Meet Rowan inside the city gate. Ride north to the cathedral or turn back across the stair.'],
 ['mill','The Watermill',-59.12,-115.86,153,414,'Follow the sound of running water west. The stream turns a great wooden wheel.'],
 ['armillary','The Armillary',-27.802,-140.902,250,301,'Beyond the mill road, brass rings rise above the stone. Study the paths of the stars.'],
 ['glasswing','The Glasswing',36.55,-255.63,770,78,'The Glasswing waits above the eastern wall. Take to the air for the journey to the high abbey.'],
 ['library','The Long Library',139.2,-129.89,831,497,'Behind the hermit’s door, the shelves curve around a deep chamber. A narrow bridge leads to the book.']
]
export const north=places.map(([id,title,x,z,u,v,verse])=>({id,title,x,z,u,v,verse,region:'north'}))
const epigraphs={
 gate:'Under the roots of the Scarlet Wood, a bell hangs above an old road. Follow the hoofprints out into the red light.',
 king:'All that remains of a king and his country. At the pool beneath his crown, offer him a tear.',
 willow:'The souls of the lost hang from the willow. Draw near the lantern at its heart and set them free.',
 drowned:'Only the steeples remember the town. Ride the flooded causeway and sound the bell.',
 wyrm:'Follow the bones to the white spire. The last of the fire-drakes sleeps with one eye open.',
 whale:'The wrecks rest in a sea of blue flowers. Call to the village that sails above them.',
 moon:'Two hands hold what is left of the moon. Stand at the foot of the stair to make it whole.'
}
export const south=[{id:'gate',title:'The Thorn Gate',x:0,z:16},...courts].map(({id,title,x,z})=>({
  id,title,x,z:id==='gate'?8.8:z-28,u:point(x,z)[0],v:southY(z-(id==='gate'?6:15)),verse:epigraphs[id],region:'south'
}))
export const destinations=[...north,...south]
export const sites=new Map(destinations.map(p=>[p.id,p]))
const aliases=new Map(Object.entries({
 vault:'cave',treasury:'cave',book:'library',codex:'library',bell:'library',horse:'rowan',
 shrine:'glasswing',choir:'glasswing',flight:'glasswing',south:'gate',southride:'gate',southflight:'gate'
}))
export const byId=id=>sites.get(aliases.get(id)??id)
export const distance=(place,p)=>Math.hypot(place.x-p.x,place.z-p.z)
// A guided ride stops ten metres closer to a southern court than the
// arrival view. Both are inside the same entrance, including the gate.
export function here(place,p) {
  if(place.region==='north')return distance(place,p)<6
  if(place.id==='gate')return p.z>=7.9&&distance(place,p)<12
  return Math.hypot(place.x-p.x,clamp(p.z,place.z,place.z+28)-p.z)<7
}
export function position(people) {
  const flight=people.flight
  const p=flight?.active&&flight.root?.position||people.position
  return {x:p.x,z:p.z,heading:(flight?.active?flight.heading:people.heading)??0}
}
export function nearest(people,region) {
  const p=position(people)
  const leaf=region??(p.z>=7.9?'south':'north')
  if(leaf==='north'&&people.library?.active)return sites.get('library')
  const last=byId(people.arrival?.id)
  const list=leaf==='north'?north:south
  return list.reduce((a,b)=>{
    const d=distance(b,p)-distance(a,p)
    return d<0||d===0&&last===b?b:a
  })
}
export function status(app,place) {
  const id=place.id
  const complete=!!(app.chronicle?.discovered?.(id)||app.world?.south?.done?.has(id))
  const visited=complete||!!app.chronicle?.visited?.(id)
  return {visited,complete,label:complete?(place.region==='south'?'Awakened':'Completed'):visited?'Visited':'Unvisited'}
}
export function ride(app,place) {
  const p=app.people
  if(place.region!=='south'||p.position.z<7.9||p.flight?.active||p.library?.active)return null
  if(here(place,p.position))return null
  const stops=p.mapLine?.(place.id)
  if(!stops?.length)return null
  const points=[p.position,...stops]
  let length=0
  for(let i=1;i<points.length;i++)length+=distance(points[i-1],points[i])
  return {points,length:Math.round(length),resume:p.touring&&p.destination===place.id}
}
