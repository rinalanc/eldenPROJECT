import {makeUI} from './ink/ui.js'
import {createChronicle} from './shell/chronicle.js'

import {startSurvey} from './world/south/survey.js'

const canvas=document.getElementById('page')
const chronicle=createChronicle()
const ui=makeUI(chronicle)
const survey=startSurvey()
let stopped=false
function issue(message) {
  if(stopped)return
  stopped=true
  ui.stop()
  document.querySelector('#reason').textContent=message
  document.querySelector('#failure').hidden=false
  const retry=document.querySelector('#retry')
  retry.onclick=()=>location.reload()
  retry.focus()
}
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  issue('The graphics device stopped responding. Your saved pages are safe. Try again with a lower quality setting.')
})
// Keep the title and its controls independent of the renderer, including
// when a cold GPU is compiling its first programs.
let last=0
function menus(t){
  if(stopped||ui.ready)return
  ui.poll(last?Math.min(.1,(t-last)*.001):0)
  last=t
  requestAnimationFrame(menus)
}
requestAnimationFrame(menus)
const load=import('./main.js')
async function begin() {
  const {boot}=await load
  if(!stopped)await boot({ui,chronicle,canvas,survey})
}
begin().catch(err=>{
  console.error(err)
  issue(err?.message?.includes('WebGL') ?
    'Eldermere needs WebGL 2. Try a browser with hardware acceleration enabled.' :
    'The valley could not open. Check your connection and try again.')
})
