import './journal.css'
import {showPlate} from '../ink/plate.js'
import {padGlyph} from './gamepad.js'

// Reuse the opening engravings. Only the plate on the open leaf is fetched.
const plates = import.meta.glob(['../ink/openings/*.webp','../ink/map-plates/*.webp'],{eager:true,query:'?url',import:'default'})
function illustration(key) {
  return plates['../ink/openings/'+key+'.webp'] || plates['../ink/map-plates/'+key+'.webp']
}

// Small woodcuts in the outer margin. A stroke in the register marks a
// completed leaf while the red pointer follows the reader's place.
const cuts = {
  wizard:'M2 21Q7 18 8 15L15 4L22 2L18 6L19 15Q21 19 26 21Q15 25 2 21ZM7 17Q13 20 20 17M11 12L13 10M11 21L15 21M6 5V11M3 8H9',
  bridge:'M2 20L5 11Q14 7 23 11L26 20H21C20 10 8 10 7 20H2ZM3 7V13M25 7V13M8 7V10M14 6V9M20 7V10M5 24Q7 22 11 24T17 24T23 24',
  mill:'M3 14A11 11 0 1 0 25 14A11 11 0 1 0 3 14ZM11 14A3 3 0 1 0 17 14A3 3 0 1 0 11 14ZM14 1V11M14 17V27M1 14H11M17 14H27M5 5L12 12M16 16L23 23M5 23L12 16M16 12L23 5',
  armillary:'M5 13A9 9 0 1 0 23 13A9 9 0 1 0 5 13ZM5 24L23 2M8 25H20M16 22L17 25M11 22L10 25M2 6C6 1 30 15 26 20S-2 11 2 6ZM6 18C19 24 26 10 17 4',
  hart:'M14 24L10 17L6 15L10 14L14 15L18 14L22 15L18 17ZM12 14Q1 11 4 4M16 14Q27 11 24 4M6 10L2 9M22 10L26 9M10 13L8 6L9 2M18 13L20 6L19 2M8 7L6 5M20 7L22 5M12 18H12.4M16 18H15.6',
  lake:'M2 17Q5 14 8 17T14 17T20 17T26 17M5 21Q8 19 11 21T17 21T23 21M10 25Q14 23 18 25M8 14A6 6 0 0 1 20 14M14 2V5M6 5L8 7M20 7L22 5M3 11H5M23 11H25',
  hermit:'M6 11L14 6L22 11L20 22H8ZM6 11H22M9 25H19M13 6C9 1 19 1 15 6M14 13C14 16 10 17 14 20Q18 19 14 13Z',
  library:'M3 5Q11 4 14 8Q17 4 25 5V21Q17 20 14 24Q11 20 3 21ZM14 8V24M6 9L11 10M6 13L11 14M22 9L17 10M22 13L17 14',
  vault:'M3 9A6 6 0 1 0 15 9A6 6 0 1 0 3 9ZM7 9A2 2 0 1 0 11 9A2 2 0 1 0 7 9ZM13 13L25 25M22 22L19 25M19 19L17 21',
  treasury:'M4 14Q4 8 8 8H20Q24 8 24 14V23H4ZM4 14H24M8 10V23M20 10V23M12 14V18H16V14M12 4L14 2L16 4M22 4H26M24 2V6',
  glasswing:'M14 24L14 12M11 7L14 12L17 7M13 14Q-1 -5 3 11Q4 16 12 17Q3 17 7 23Q10 26 13 18M15 14Q29 -5 25 11Q24 16 16 17Q25 17 21 23Q18 26 15 18M6 10L11 14M22 10L17 14',
  king:'M6 20L3 7L10 13L14 4L18 13L25 7L22 20ZM6 17H22M8 23H20M14 12V14M3 3V4M25 3V4',
  willow:'M12 24Q14 18 12 12L9 8M16 24Q14 16 19 9M3 17Q4 -1 14 5Q24 0 25 17M7 19Q6 6 14 5Q22 6 21 20M14 5V12M5 24Q14 21 23 24',
  drowned:'M5 18Q8 15 8 10A6 6 0 0 1 20 10Q20 15 23 18ZM12 4Q14 0 16 4M12 18A2 2 0 0 0 16 18M2 23Q5 21 8 23T14 23T20 23T26 23M11 11Q11 8 13 8',
  wyrm:'M3 24Q15 23 14 17Q14 14 10 14L4 13L9 9L10 6L15 7L21 3L19 8L24 7L21 12L25 14L22 16L24 19L20 19Q18 26 3 24ZM11 10L13 10M16 10Q21 15 17 19',
  whale:'M2 9Q10 4 15 15Q18 6 26 7L23 12Q20 16 17 16L16 21L12 21L11 16Q5 15 2 9ZM6 24Q9 22 12 24T18 24T24 24M14 3L15 6M18 5L20 3',
  moon:'M16 3A11 11 0 1 0 25 17Q14 22 11 13Q9 7 16 3ZM20 5L21 9L25 10L21 11L20 15L19 11L15 10L19 9Z',
  cathedral:'M3 24H25M4 24V11L7 4L10 11L14 7L18 11L21 4L24 11V24M10 11V24M18 11V24M13 24V20Q14 17 15 20V24M12 13A2 2 0 1 0 16 13A2 2 0 1 0 12 13M7 14V18M21 14V18M14 7V2M12 4H16',
}
const svg = (size,content,align='xMidYMid') => '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" preserveAspectRatio="'+align+' meet" viewBox="0 0 '+size+'">'+content+'</svg>'
const icon = path => svg('28 28','<path stroke-width="1.55" d="'+path+'"/>')
const arrow = icon('M2 14H26L15 8L18 14L15 20L26 14M1 11L5 14L1 17')
const eye = svg('54 46','<path stroke-width="1.5" d="M4 23Q27 1 50 23Q27 45 4 23Z"/><path d="M5 23Q27 8 49 23M9 28Q27 44 45 28M27 3v5m-8-2 2 4m-8-1 3 4m19-7-2 4m8-1-3 4"/><circle cx="27" cy="23" r="8.5"/><circle cx="27" cy="23" r="4" fill="currentColor"/><path d="m27 36 1.5 4L27 44l-1.5-4zM1 23h5m42 0h5"/>')
const leaf = '<path d="M3 15Q32 17 54 8T88 13M32 14Q36 4 42 6Q46 10 42 10M51 10Q55 19 64 18Q74 17 70 13Q67 11 66 14"/><path fill="currentColor" d="M10 15Q17 9 26 14Q19 15 10 15M21 16Q30 16 37 13Q32 19 21 16M45 10Q46 4 55 2Q51 8 45 10M57 9Q62 5 77 8Q65 12 57 9M74 10Q83 10 86 16Q78 16 74 10"/><circle cx="2" cy="15" r="1.3"/><circle cx="79" cy="6" r="1"/>'
const spray = svg('90 22',leaf)
const map = svg('32 32','<path stroke-width="1.65" d="M3 7l9-3 8 3 9-3v21l-9 3-8-3-9 3zM12 4v5m0 12v4M20 7v4m0 12v5M7 18l7-3 4-4 2 4 5-3m-4-1 4 1-1 4"/>')
const star = icon('M14 1L16 11L25 5L18 14L27 15L16 17L14 27L12 17L1 15L10 13L5 6L12 11ZM14 12L16 14L14 16L12 14Z')
const mark = icon('M4 15Q8 16 11 22Q15 13 25 5Q13 17 11 25Q9 19 4 15Z')
// The two Hollow entries approach through the same cave. Pick out its
// bronze bell in gold leaf, following the trefoil and lozenges in hollow.js.
const bell = svg('186 168',`
  <g transform="translate(93 0)">
    <g stroke-width=".85" opacity=".86">
      <circle cy="83" r="71" stroke-dasharray="1 3"/>
      <path d="M-88 83H88M-73 34L74 133M73 34L-74 133"/>
      ${Array.from({length:48},(_,n)=>'<path d="M0 12V'+(n%3?18:24)+'" transform="rotate('+n*7.5+' 0 83)"/>').join('')}
    </g>
    <g fill="#3b2619" stroke-width="1.5">
      <path d="M-6 0L-8 22Q-39 23-41 32L-39 44Q-42 88-58 113L-68 119L-67 128Q0 145 67 128L68 119L58 113Q42 88 39 44L41 32Q39 23 8 22L6 0"/>
      <path d="M-67 128Q0 116 67 128Q0 138-67 128Z" fill="#1b1a12"/>
      <path d="M-4 125L-5 137Q-16 147 0 154Q16 147 5 137L4 125Z"/>
      <path d="M-40 31Q0 24 40 31M-42 35Q0 28 42 35M-40 44Q0 37 40 44M-48 89Q0 83 48 89M-52 96Q0 90 52 96M-69 120Q0 110 69 120"/>
    </g>
    <g stroke-width=".8" fill="#c08638">
      <path d="M-39 39Q0 32 39 39M-47 86Q0 80 47 86M-50 93Q0 87 50 93M-65 123Q0 113 65 123M-7 142Q0 139 7 142" fill="none"/>
      ${Array.from({length:19},(_,i)=>{
        const k=Math.sin((i-9)*Math.PI/19)
        return '<path transform="translate('+53*k+' '+(104+k*k*3)+') scale('+Math.sqrt(1-k*k)+' 1)" d="M0 -7L3.5 0L0 7L-3.5 0Z"/>'
      }).join('')}
      ${[-1,1].map(sign=>'<path transform="scale('+sign+' 1)" d="M5 43L6 83M13 44L15 84M22 45L25 85M28 45L32 85M33 46L38 85M36 48L42 86M8 25L23 27M7 18L-7 18"/>').join('')}
    </g>
    <circle cy="63" r="23" fill="#512319" stroke-width="2"/>
    <circle cy="63" r="20.5"/>
    ${[0,120,240].map(a=>'<g transform="rotate('+a+' 0 63)"><circle cy="53" r="8.4" stroke-width="1.6"/><path fill="currentColor" d="M0 63L-1 59L0 48L1 59Z"/></g>').join('')}
  </g>`,'xMidYMin')
const folioSize = 6
const roman = ['','I','II','III','IV','V','VI','VII','VIII','IX']

export function makeJournal(root,{onBack,onMap,onTravel,chronicle}) {
  const element = document.createElement('div')
  element.className = 'ej'
  element.setAttribute('role','dialog')
  element.setAttribute('aria-label','Journey journal')
  element.setAttribute('aria-modal','true')
  element.tabIndex = -1
  element.hidden = true
  element.innerHTML = `
    <div class="ej-book">
      <div class="ej-head">
        <button class="ej-back ej-reverse" type="button">${arrow}Back</button>
        <div class="ej-name">Journey journal</div>
        <button class="ej-toggle" type="button">${icon(cuts.library)}<span>Contents</span></button>
        <div class="ej-count"></div>
      </div>
      <div class="ej-cover">
        <div class="ej-sheet ej-index" data-pad-scroll>
          <div class="ej-preface">
            <div class="ej-crest">${spray}${eye}${spray}</div>
            <div class="ej-story" role="heading" aria-level="1"></div>
            <div class="ej-intro"></div>
          </div>
          <div class="ej-rows" role="group" aria-label="Entries"></div>
          <div class="ej-ranges" role="group" aria-label="Leaf ranges"></div>
        </div>
        <div class="ej-sheet ej-leaf">
          <div class="ej-art">
            <div class="ej-print"><span class="plate-mini" aria-hidden="true" hidden></span><img alt="" draggable="false">${bell}</div>
            <div class="ej-ribbon" aria-hidden="true"></div>
            <div class="ej-seal" aria-hidden="true">${eye}</div>
          </div>
          <div class="ej-copy">
            <div class="ej-text" aria-live="polite" aria-atomic="true">
              <div class="ej-state"><span></span></div>
              <div class="ej-title" role="heading" aria-level="2"></div>
              <div class="ej-passage"></div>
            </div>
            <div class="ej-actions">
              <button type="button" class="ej-map">${map}Show on map</button>
              <button type="button" class="ej-travel">${star}<span></span></button>
            </div>
          </div>
          <div class="ej-turn">
            <button class="ej-prev ej-reverse" type="button" aria-label="Previous entry" aria-keyshortcuts="PageUp ArrowLeft">${arrow}${padGlyph('lb')}</button>
            <span></span>
            <button class="ej-next" type="button" aria-label="Next entry" aria-keyshortcuts="PageDown ArrowRight">${padGlyph('rb')}${arrow}</button>
          </div>
        </div>
      </div>
    </div>`
  root.append(element)

  const get = name => element.querySelector('.ej-'+name)
  const index = get('index'), leaf = get('leaf'), toggle = get('toggle')
  const previous = get('prev'), next = get('next'), image = get('print img')
  const selected = () => chronicle.entries[at]
  const find = id => chronicle.entries.findIndex(e=>e.id===id)
  const focus = el => el.focus({preventScroll:true})
  const current = (button,yes) => {
    if(yes) button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  let at = Math.max(0,find(chronicle.next?.id ?? 'cathedral'))
  let contents = false
  const narrow = matchMedia('(max-width: 760px), (max-height: 520px)')
  const rows = chronicle.entries.map((entry,i)=>{
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'ej-row'
    button.innerHTML = icon(cuts[entry.id])+'<span></span><span class="ej-rule"></span><span class="ej-check">'+mark+'</span><span class="ej-no">'+(i+1)+'</span>'
    button.querySelector('span').textContent = entry.title
    button.onclick = () => {
      contents = false
      show(i,true)
    }
    get('rows').append(button)
    return button
  })
  const ranges = Array.from({length:Math.ceil(rows.length/folioSize)},(_,i)=>{
    const start = i*folioSize
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = (start+1)+'–'+Math.min(start+folioSize,rows.length)+mark
    button.onclick = () => show(start)
    get('ranges').append(button)
    return button
  })
  get('story').textContent = chronicle.title
  get('back').onclick = onBack
  get('map').onclick = () => onMap(selected().site)
  get('travel').onclick = () => onTravel(selected().site)
  toggle.onclick = () => {
    contents = !contents
    layout(true)
  }

  function layout(moveFocus) {
    const compact = narrow.matches
    if(!compact) contents = false
    index.hidden = compact&&!contents
    leaf.hidden = compact&&contents
    toggle.hidden = !compact
    get('toggle span').textContent = contents ? 'Entry' : 'Contents'
    const target = index.hidden ? toggle : rows[at]
    element.querySelector('[data-pad-default]')?.removeAttribute('data-pad-default')
    target.setAttribute('data-pad-default','')
    if(moveFocus || !document.activeElement?.getClientRects().length) {
      focus(target)
      if(!index.hidden) target.scrollIntoView({block:'nearest'})
    }
  }
  function resize() {
    if(!element.hidden) layout(true)
  }
  narrow.addEventListener('change',resize)

  function show(i,moveFocus=false) {
    at = Math.min(rows.length-1,Math.max(0,i))
    const entry = selected(), group = Math.floor(at/folioSize)
    const {completed,total,finished,entries} = chronicle
    get('count').textContent = completed+' / '+total+' recorded'
    get('intro').textContent = finished ? chronicle.ending : chronicle.intro
    rows.forEach((row,n)=>{
      row.hidden = Math.floor(n/folioSize)!==group
      if(row.hidden)return
      const {title,done} = entries[n]
      row.classList.toggle('ej-done',done)
      row.setAttribute('aria-label',n+1+', '+title+', '+(done?'recorded':'clue'))
      current(row,n===at)
    })
    ranges.forEach((button,n)=>{
      const first = n*folioSize
      const complete = entries.slice(first,first+folioSize).every(e=>e.done)
      button.classList.toggle('ej-done',complete)
      button.setAttribute('aria-label','Entries '+button.textContent+(complete?', all recorded':''))
      current(button,n===group)
    })
    const number = at+1
    const subject = entry.site==='vault' ? 'cave' : entry.site
    showPlate(image,subject,illustration(subject))
    leaf.dataset.entry = entry.id
    leaf.classList.toggle('ej-done',entry.done)
    get('ribbon').textContent = (number>=10?'X':'')+roman[number%10]
    get('state span').textContent = entry.region+'  ·  '+(entry.done?'Recorded':entry.visited?'Visited':'A clue')
    get('title').textContent = entry.title
    get('passage').textContent = entry.done ? entry.text : entry.hint
    get('travel span').textContent = entry.visited||entry.done ? 'Revisit' : 'Travel here'
    get('turn > span').textContent = 'Leaf '+number+' of '+total
    previous.disabled = at===0
    next.disabled = at===rows.length-1
    layout(moveFocus)
    if(!leaf.hidden) leaf.scrollTop = 0
  }

  function step(delta) {
    const i = at+delta
    if(!rows[i]) return
    const active = document.activeElement
    const wasRow = active?.classList.contains('ej-row')
    const onTurn = active===previous || active===next
    show(i,wasRow)
    if(onTurn && active.disabled) focus(active===previous?next:previous)
  }
  previous.onclick = () => step(-1)
  next.onclick = () => step(1)
  element.addEventListener('padnavigate',e=>{
    if(e.detail!=='next' && e.detail!=='prev') return
    e.preventDefault()
    step(e.detail==='next'?1:-1)
  })
  element.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented) return
    if(e.key==='Tab') {
      const buttons = Array.from(element.querySelectorAll('button:enabled')).filter(b=>b.getClientRects().length)
      const first = buttons[0], last = buttons.at(-1)
      if(e.shiftKey?e.target===first:e.target===last) {
        e.preventDefault()
        focus(e.shiftKey?last:first)
      }
      return
    }
    const row = e.target.classList.contains('ej-row')
    if(e.key==='Home' || e.key==='End') show(e.key==='Home'?0:rows.length-1,true)
    else if(row && (e.key==='ArrowDown'||e.key==='ArrowUp')) show(rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1),true)
    else if(e.key==='ArrowLeft'||e.key==='PageUp') step(-1)
    else if(e.key==='ArrowRight'||e.key==='PageDown') step(1)
    else return
    e.preventDefault()
    e.stopPropagation()
  })

  // Horizontal turns only. Vertical gestures still scroll short displays.
  let gesture
  leaf.addEventListener('pointerdown',e=>{
    gesture = e.isPrimary && e.pointerType==='touch' && !e.target.closest('button') ? e : null
  })
  leaf.addEventListener('pointercancel',()=>{ gesture=null })
  leaf.addEventListener('pointerup',e=>{
    const start = gesture
    gesture = null
    if(!start||start.pointerId!==e.pointerId) return
    const dx = e.clientX-start.clientX
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(e.clientY-start.clientY)*1.6) step(dx<0?1:-1)
  })

  // A new memory takes precedence over the bookmark. Visiting a location
  // or looking at a plate alone never inscribes a page.
  const unsubscribe = chronicle.subscribe(event=>{
    if(event.type==='entry' && event.entry?.done) at = find(event.entry.id)
    if(event.type==='reset') at=0
    if(!element.hidden) show(at)
  })
  return {
    element,
    get visible(){ return !element.hidden },
    get site(){ return selected().site },
    open(id) {
      contents = false
      element.hidden = false
      index.scrollTop = 0
      const requested = find(id)
      show(requested<0 ? at : requested,true)
    },
    hide() { element.hidden = true; gesture = null },
    setDevice(device) { element.dataset.device = device },
    dispose() {
      unsubscribe()
      narrow.removeEventListener('change',resize)
      element.remove()
    },
  }
}
