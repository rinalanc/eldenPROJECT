import { padGlyph } from './gamepad.js'
import { frond, plate } from './guide-plates.js'
import './guide.css'

const devices = ['keyboard', 'pad', 'touch']
const labels = ['Keyboard<span> &amp; mouse</span>', 'Controller', 'Touch']
const keys = (...codes) => codes.map(code => `<kbd>${code}</kbd>`).join('')
const plus = '<small>+</small>'
const or = '<small>or</small>'
const pair = '<small>/</small>'
const glyph = id => padGlyph(id) + (['rt','lt','rb','lb'].includes(id) ? `<small>${id.toUpperCase()}</small>` : '')

function bindings(device) {
  // The entries follow the same order on each page, even in the single
  // column layout. Use positions for face buttons on different controllers.
  if (device === 'pad') return [
    ['Travel', [
      ['Move & steer', glyph('ls')],
      ['Run or gallop', glyph('rt')],
      ['Trot', glyph('lt')],
      ['Canter', glyph('lb')],
    ]],
    ['On the road', [
      ['Interact', glyph('bottom')],
      ['Call or dismount Rowan', glyph('top')],
      ['Guide or stop', glyph('left')],
      ['Follow the owl', glyph('left')],
    ]],
    ['Camera', [
      ['Look around', glyph('rs')],
      ['Zoom in or out', glyph('zoom')],
    ]],
    ['Flight', [
      ['Fly or return', glyph('dright')],
      ['Long flight', glyph('rt')+plus+glyph('dright')],
      ['Climb / descend', glyph('rb')+pair+glyph('lb')],
      ['Glide / land', glyph('left')+pair+glyph('bottom')],
    ]],
    ['Menus', [
      ['Map', glyph('select')],
      ['Journal', glyph('dleft')],
      ['Pause', glyph('start')],
      ['Go back', glyph('right')],
    ]],
  ]
  if (device === 'touch') return [
    ['Travel', [
      ['Move & steer', 'Drag on the left'],
      ['Run or gallop', 'Drag farther'],
      ['Call Rowan', 'Call'],
      ['Dismount', 'Get off'],
    ]],
    ['On the road', [
      ['Interact', 'Tap a gold prompt'],
      ['Follow the road', 'Guide / Stop'],
      ['Follow the owl', 'Follow / Walk'],
      ['End inspection', 'Close / Return'],
    ]],
    ['Camera', [
      ['Look around', 'Drag on the right'],
      ['Zoom in or out', 'Pinch on the right'],
    ]],
    ['Flight', [
      ['Take flight', 'Tap the prompt'],
      ['Climb / descend', 'Hold Up / Down'],
      ['Land or glide', 'Land / Glide'],
      ['Leave the island', 'Home'],
    ]],
    ['Upper right', [
      ['Map', 'Folded chart'],
      ['Journal', 'Open book'],
      ['Sound', 'Bell'],
      ['Pause', 'Twin bars'],
    ]],
  ]
  return [
    ['Travel', [
      ['Move & steer', keys('W','A','S','D')],
      ['Run or gallop', keys('Shift')],
      ['Trot', keys('Z')],
      ['Canter', keys('X')],
    ]],
    ['On the road', [
      ['Interact', keys('E')],
      ['Call or dismount Rowan', keys('F')],
      ['Guide or stop', keys('R')],
      ['Follow the owl', keys('R')],
    ]],
    ['Camera', [
      ['Look around', 'Move the mouse'],
      ['Zoom in or out', 'Scroll wheel'],
      ['Hide or show display', keys('H')],
    ]],
    ['Flight', [
      ['Fly or return', keys('G')],
      ['Long flight', keys('Shift')+plus+keys('G')],
      ['Climb / descend', keys('Space')+pair+keys('C')],
      ['Glide / land', keys('R')+pair+keys('E')],
    ]],
    ['Menus', [
      ['Map', keys('M')+or+keys('N')],
      ['Journal', keys('J')],
      ['Toggle sound', keys('U')],
      ['Pause', keys('Esc')],
    ]],
  ]
}

const notes = {
  keyboard: 'Click to look around. You can also steer with the arrow keys.',
  pad: `In menus, ${glyph('dpad')} moves and ${glyph('bottom')} selects. Use ${glyph('rs')} to scroll.`,
  touch: 'Keep one thumb on each side to steer and look around at the same time.',
}

const group = ([title,rows]) => `
  <div class="gb-group">
    <h3>${title}</h3>
    <dl>${rows.map(([action,key]) => `<div><dt>${action}</dt><dd>${key}</dd></div>`).join('')}</dl>
  </div>`

function page(device) {
  const [travel,road,camera,flight,menus] = bindings(device)
  return `<div role="tabpanel" class="gb-page" id="gb-${device}" aria-labelledby="gb-tab-${device}" hidden>
    <div class="gb-column">${group(travel)}${group(road)}</div>
    <div class="gb-middle">
      ${plate(device)}
      <div>${group(camera)}<p>${notes[device]}</p></div>
    </div>
    <div class="gb-column">${group(flight)}${group(menus)}</div>
  </div>`
}

const credits = `
  <div class="gb-credits" hidden>
    <div class="gb-frontispiece">
      <div><img alt="" width="310" height="412"></div>
      <strong>Eldermere</strong>
      <span>Visual inspiration</span>
      <b>Thaddeus Viel</b>
    </div>
    <div class="gb-roll">
      <h3>Art &amp; sculpture</h3>
      <p>The engraving style and visual motifs draw on the work of Thaddeus Viel.</p>
      <p>Studies made with Nano Banana via fal informed the glass and celestial dial. Meshy&nbsp;7.5 helped turn concept art into the Raven Gate, the Vesper Pilgrim, the traveller and Rowan, with further modelling in Blender.</p>
      <h3>Movement</h3>
      <p>Motion studies from Adobe Mixamo and the Carnegie Mellon University Graphics Lab Motion Capture Database. Bruce Hahne converted sequences 35_02 and 09_01 to BVH.</p>
      <p class="gb-fine">The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p>
      <h3>Sound</h3>
      <p>Rowan’s hooves and voice draw on <i>Horses</i> by G4F SFX from the Sonniss GameAudioGDC archive. Discover Oregon recorded the ravens, and Charlie Atanasyan’s Faunethic supplied the sound of the market.</p>
      <p>Footsteps, leather, cloth and foliage by Tovusound, PMSFX, The Sound Pack Tree, Joshua Reinhardt, TheWorkRoom Audio Post and Soundrangers.</p>
      <h3>Field recordings</h3>
      <p>CC0 recordings from Freesound by T.I.B, patchytherat, Craig Smith, EricsSoundschmiede, bruno.auzet, o_ciz, borjin, peridactyloptrix, WavJunction.com, oldbean3, Filmscore, jc144940, dan.pugsley, Kalomina, AGC66, Kodack, unfa, JWS24, magnuswaker, Vrymaa, BogumilaMerc, tombinambur, phonoflora and hz37.</p>
      <p><i>Park Ambiences</i> by Thimras, from OpenGameArt.</p>
      <h3>Engine &amp; type</h3>
      <p>Three.js &nbsp;·&nbsp; Cinzel and IM Fell English via Fontsource</p>
      <div class="gb-end" aria-hidden="true">${frond}${frond}</div>
    </div>
  </div>`

export function makeGuide(root, {onBack} = {}) {
  const element = document.createElement('section')
  element.id = 'guidebook'
  element.hidden = true
  element.setAttribute('role','dialog')
  element.setAttribute('aria-modal','true')
  element.setAttribute('aria-labelledby','gb-title')
  element.innerHTML = `<div class="gb-frame">
    <div class="gb-mast">${frond}<h2 id="gb-title">Controls</h2>${frond}</div>
    <div role="tablist" aria-label="Controls for">
      ${devices.map((device,i) => `<button role="tab" type="button" id="gb-tab-${device}"
        aria-controls="gb-${device}" aria-selected="false" tabindex="-1">${labels[i]}</button>`).join('')}
    </div>
    <div class="gb-sheet" data-pad-scroll tabindex="0" role="region">
      ${devices.map(page).join('')}${credits}
    </div>
    <div class="gb-foot">
      <button class="gb-back" type="button">
        <svg aria-hidden="true" viewBox="0 0 32 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M31 8H2L11 1M2 8L11 15M21 8L25 4 29 8 25 12Z"/>
        </svg>Back
      </button>
      <span class="gb-hint"></span>
    </div>
  </div>`
  root.append(element)
  const get = selector => element.querySelector(selector)
  const tabs = [...element.querySelectorAll('[role=tab]')]
  const panels = [...element.querySelectorAll('[role=tabpanel]')]
  const tablist = get('[role=tablist]'), sheet = get('.gb-sheet')
  const back = get('.gb-back'), roll = get('.gb-credits'), hint = get('.gb-hint')
  let active = 0, device = 'keyboard', origin

  function select(index) {
    active = (index + tabs.length) % tabs.length
    tabs.forEach((tab,i) => {
      const selected = active === i && !tablist.hidden
      tab.setAttribute('aria-selected', String(selected))
      tab.tabIndex = selected ? 0 : -1
      tab.toggleAttribute('data-pad-default', selected)
      panels[i].hidden = !selected
    })
    sheet.setAttribute('aria-labelledby',tablist.hidden ? 'gb-title' : tabs[active].id)
    sheet.scrollTop = 0
    const target = tablist.hidden ? back : tabs[active]
    target.focus({preventScroll:true})
  }

  function setDevice(next) {
    // A controller can be used to consult the keyboard page, and vice versa.
    device = devices.includes(next) ? next : 'keyboard'
    const controls = !tablist.hidden
    const key = device + (controls ? '-controls' : '-credits')
    if (hint.dataset.mode === key) return
    element.dataset.device = device
    hint.dataset.mode = key
    const hints = {
      pad: (controls ? glyph('lb')+glyph('rb')+' Tabs' : '') + glyph('rs')+' Scroll',
      keyboard: (controls ? keys('←','→')+' Tabs' : keys('↑','↓')+' Scroll') + keys('Esc')+' Back',
      touch: '<span class="gb-swipe">Swipe to scroll</span>',
    }
    hint.innerHTML = hints[device]
  }
  function open(mode, next = device) {
    if (element.hidden) origin = document.activeElement
    const isCredits = mode === 'credits'
    get('#gb-title').textContent = isCredits ? 'Credits' : 'Controls'
    tablist.hidden = isCredits
    roll.hidden = !isCredits
    back.toggleAttribute('data-pad-default',isCredits)
    const portrait = roll.querySelector('img')
    if (isCredits && !portrait.hasAttribute('src')) {
      portrait.src = new URL('../ink/panel/traveller.webp', import.meta.url).href
    }
    setDevice(next)
    element.hidden = false
    select(devices.indexOf(device))
  }
  function hide() {
    element.hidden = true
    if (origin?.isConnected && !origin.closest('[hidden], [inert]')) origin.focus({preventScroll:true})
    origin = null
  }
  back.addEventListener('click',onBack || hide)
  tabs.forEach((tab,i) => tab.addEventListener('click',() => select(i)))

  const observer = new ResizeObserver(() => {
    if (!element.hidden) hint.toggleAttribute('data-scroll',sheet.scrollHeight > sheet.clientHeight)
  })
  for (const item of [sheet,roll,...panels]) observer.observe(item)

  element.addEventListener('padnavigate', e => {
    if (tablist.hidden && (e.detail === 'up' || e.detail === 'down')) {
      sheet.scrollTop += e.detail === 'up' ? -64 : 64
    } else if (tabs.includes(e.target) && (e.detail === 'left' || e.detail === 'right')) {
      select(active + (e.detail === 'left' ? -1 : 1))
    } else if (tabs.includes(e.target) && e.detail === 'down') {
      back.focus({preventScroll:true})
    } else if (!tablist.hidden && e.target === back && e.detail === 'up') {
      tabs[active].focus({preventScroll:true})
    } else return // Shoulder tabs and confirm are shared with the other menus.
    e.preventDefault()
  })

  element.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return
    const atTab = tabs.includes(e.target)
    if (e.key === 'Tab') {
      const stops = tablist.hidden ? [sheet,back] : [tabs[active],sheet,back]
      const i = stops.indexOf(e.target)
      stops[(i + stops.length + (e.shiftKey ? -1 : 1)) % stops.length].focus({preventScroll:true})
    } else if (!tablist.hidden && (e.key==='ArrowLeft' || e.key==='ArrowRight')) {
      select(active + (e.key==='ArrowRight' ? 1 : -1))
    } else if (atTab && (e.key==='Home' || e.key==='End')) {
      select(e.key==='Home' ? 0 : tabs.length-1)
    } else {
      const step = {ArrowDown:48, ArrowUp:-48, PageDown:sheet.clientHeight*.85,
        PageUp:-sheet.clientHeight*.85, Home:-sheet.scrollHeight, End:sheet.scrollHeight}[e.key]
      if (typeof step !== 'number') return // Escape belongs to the shell.
      sheet.scrollTop += step
    }
    e.preventDefault()
  })
  return {element,open,hide,setDevice}
}
