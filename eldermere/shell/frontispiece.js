import './frontispiece.css'

const sky = new URL('./front/watching-sky.webp', import.meta.url).href
const titleActions = [
  ['map','World map'], ['settings','Settings'], ['controls','Controls'], ['credits','Credits']
]
const pauseActions = [
  ['resume','Resume'], ['map','Map'], ['journal','Journal'],
  ['settings','Settings'], ['controls','Controls'], ['title','Return to title']
]

function drawing(name, viewBox, lines) {
  return `<svg class="${name}" aria-hidden="true" focusable="false" viewBox="${viewBox}"
    fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"
    stroke-linecap="round">${lines}</svg>`
}

const turn = (count, path) => Array.from({length:count}, (_,i) =>
  `<g transform="rotate(${i*360/count})">${path}</g>`).join('')
const mirror = path => path + `<g transform="scale(-1 1)">${path}</g>`
const star = '<path fill="currentColor" stroke="none" d="M0-12C1-2 2-1 8 0C2 1 1 2 0 12C-1 2-2 1-8 0C-2-1-1-2 0-12Z"/>'

// The centre of the dial coincides with the eye in The Watching Sky.
// Each division is cut as a pair of fine tapered marks.
const halo = drawing('fp-dial','-100 -100 200 200',`
  <g stroke-width=".57">
    <circle r="101.3"/><circle r="104.3" opacity=".65"/>
    <circle r="110.6" opacity=".47" stroke-dasharray="1 3.343"/>
    <g class="fp-trace">
      ${turn(32,'<path d="M0-105.7v-6.1m3.4 5.9.1-2.1m-7 2.1-.1-2.1"/>')}
      ${turn(8,'<path d="m0-104.3-2.1-7.3L0-121l2.1 9.4Z" fill="currentColor" stroke="none"/><circle cy="-124" r=".8"/>')}
    </g>
    ${mirror(`<path d="M23-112C76-103 105-66 114-22M23 112C76 103 105 66 114 22" opacity=".72"/>
      <path d="M71-88Q110-62 114-27Q106-61 71-88M71 88Q110 62 114 27Q106 61 71 88Z" opacity=".55" fill="currentColor"/>
      <g class="fp-flare">
        <path d="M108 0h52m-42 0q14-2 21-8l-7 8 7 8q-7-6-21-8Z"/>
        <path d="m148 0 5-2 12 2-12 2Z" fill="currentColor"/><circle cx="171" r="1"/>
      </g>
      <path d="M111-12Q120 0 111 12M118-17Q127-11 122-7M118 17Q127 11 122 7"/>
      <circle cx="126" r="2.35"/>`)}
    <g class="fp-north" transform="translate(0 -124)">${star}</g>
    <g transform="translate(0 109) scale(.56)">${star}</g>
  </g>`)

const seal = drawing('fp-seal','-98 -56 196 112',`
  ${mirror(`<path d="M0 28Q39 28 75 0Q39-28 0-28M0-23Q36-24 69 0Q36 24 0 23"/>
    <path d="M75 0h20M78 0l5-3 6 3-6 3ZM19-33l5-13-1 14M19 33l5 13-1-14M36-28l5-8m-5 64 5 8M54-20l5-5M54 20l5 5"/>
    <path d="M-1-23Q33-21 62-2Q26-20-1-19Z" fill="currentColor"/>
    <circle cx="48" cy="-27" r="1.25"/><circle cx="48" cy="27" r="1.25"/>`)}
  <circle r="22.5"/><circle r="18.5" stroke-dasharray="1 2.23"/>
  <g class="fp-trace">${turn(16,'<path d="m0-16 1.2 6L0-12l-1.2 2Z" fill="currentColor" stroke="none"/>')}</g>
  <g transform="translate(0 -41)">${star}</g>
  <g transform="translate(0 41)">${star}</g>
  <circle r="7" fill="currentColor"/><circle cx="4" cy="-4" r="2" fill="var(--ink,#111816)" stroke="none"/>`)

const rule = drawing('fp-rule','-226 -14 452 28',`
  ${mirror(`<path d="M10 0h202M17 3h35l29-3M31-3h57l46 3" opacity=".73"/>
    <path d="M10 0c8-1 13-3 16-7-1 4-3 6-8 7 11 0 15 1 22 6-10-4-20-4-30-6Z" fill="currentColor" stroke="none"/>
    <path d="M194 0l9-2 13 2-13 2Z" fill="currentColor"/><circle cx="222" r="1.3"/>
    <path d="M44-7c13 6 22-1 27 7Q60-3 44-7" fill="currentColor"/>`)}
  ${star}`)

const wing = drawing('fp-wing','0 0 90 26',`
  <path d="M2 13h76M22 10h16l18 3M13 16h29l21-3" opacity=".76"/>
  <path d="M29 13Q53 12 64 5L56 13Q63 18 69 21Q52 15 29 13Z"/>
  <path d="m69 13 8-2 3-10 2 10 8 2-8 2-2 10-3-10Z" fill="currentColor" stroke="none"/>
  <circle cx="10" cy="13" r="1.8" fill="currentColor"/>`)

const corner = drawing('fp-corner','0 0 150 150',`
  <path d="M3 147V3H147M8 103V8H103M14 42V14H42" opacity=".71"/>
  ${[1,-1].map(k=>`<g transform="${k===1?'':'matrix(0 1 1 0 0 0)'}">
    <path d="m8 8 21 28Q10 24 10 49q2-19 19-13Q8 47 15 79q-8-29 4-40"/>
    <path d="M8 89q0-25 13-36-13 18-9 42l-4 12-3-9Z" fill="currentColor"/>
    <path d="M3 84q0 28 7 37-6 1-7 22"/>
    <path d="M18 43q9-4 15-4l-8 5-4 13Z" fill="currentColor"/>
    <circle cx="3" cy="145" r="2"/><circle cx="23" cy="66" r="1.25"/>
  </g>`).join('')}
  <g transform="translate(32 32) rotate(45)">${star}</g>
  <path d="m18 18 18 18M42 42l8 8m4 4 2 2"/>`)

function makeMotes() {
  return Array.from({length:21}, (_,i) =>
    `<i style="left:${(i*37+13)%99}%;top:${(i*i*13+i*7+21)%85+11}%;animation-delay:-${(i*2.87)%17}s;animation-duration:${9+i%8}s"></i>`
  ).join('')
}

export function makeFrontispiece(root,onAction) {
  const element = document.createElement('section')
  element.className = 'frontispiece'
  element.setAttribute('role','dialog')
  element.setAttribute('aria-modal','true')
  element.hidden = true
  element.innerHTML = `
    <div class="fp-sky" aria-hidden="true">
      <img alt="" fetchpriority="high" draggable="false" decoding="async">
      <div class="fp-cloud"></div>
      ${halo}
      <div class="fp-motes">${makeMotes()}</div>
    </div>
    <div class="fp-vignette" aria-hidden="true"></div>
    <div class="fp-tooling" aria-hidden="true">${corner.repeat(4)}</div>
    <div class="fp-sheet">
      ${seal}
      <h1></h1>
      ${rule}
      <div class="fp-actions">
        <div class="fp-quill" aria-hidden="true">${wing}${wing}</div>
        <div class="fp-list"></div>
      </div>
      <div class="fp-opening" hidden>
        <span role="status" aria-live="polite" aria-atomic="true"></span>
        ${drawing('fp-eclipse','-72 -15 144 30',`
          ${mirror('<path d="M13 0Q39 5 71-2M26 0l9-3 6 1M49-6l3 4-4-1Z" stroke-width=".8"/>')}
          <g transform="translate(-36 1.5) scale(.48)">${star}</g>
          <g>${star}</g>
          <g transform="translate(36 1.5) scale(.48)">${star}</g>
        `)}
      </div>
    </div>`
  root.append(element)
  const find = selector => element.querySelector(selector)
  const image = find('.fp-sky img'), heading = find('h1'), list = find('.fp-list')
  const actions = find('.fp-actions'), quill = find('.fp-quill')
  const opening = find('.fp-opening'), status = find('[role="status"]')
  image.addEventListener('load', () => element.classList.add('fp-ready'), {once:true})
  image.addEventListener('error', () => element.classList.add('fp-unprinted'), {once:true})
  image.src = sky
  let current, buttons = [], mode = null
  // The two ornaments follow the typeset edges, even when a font finishes
  // loading or the menu folds into columns on a short landscape screen.
  function position() {
    if (!current || element.hidden || actions.hidden) return
    const x = current.offsetLeft + current.offsetWidth / 2
    const y = current.offsetTop + current.offsetHeight / 2
    quill.style.transform = `translate3d(${x}px,${y}px,0)`
    quill.style.setProperty('--fp-side',`${current.firstElementChild.offsetWidth / 2}px`)
  }
  const observe = new ResizeObserver(position)
  function select(button, focus) {
    if (!button) return
    if (button !== current) {
      current?.removeAttribute('data-pad-default')
      current = button
      current.setAttribute('data-pad-default','')
      observe.disconnect()
      observe.observe(list)
      observe.observe(current.firstElementChild)
      position()
    }
    if (focus && document.activeElement !== button) button.focus({preventScroll:true})
  }
  function enter(state) {
    if (element.parentElement !== root) root.append(element)
    element.hidden = false
    element.dataset.state = mode = state
    element.setAttribute('aria-label',state==='pause' ? 'Pause menu' : 'Eldermere')
    heading.setAttribute('aria-label',state==='pause' ? 'Paused' : 'Eldermere')
    heading.innerHTML = state==='pause' ? 'Paused' : 'Eldermer<span>e</span>'
  }
  function show(state='title',{hasSave=false,focus}={}) {
    enter(state)
    opening.hidden = true
    actions.hidden = false
    const rows = state==='pause' ? pauseActions : hasSave
      ? [['continue','Continue'],...titleActions,['new','New journey']]
      : [['begin','Begin journey'],...titleActions]
    buttons = rows.map(([action,label]) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.action = action
      button.append(document.createElement('span'))
      button.firstElementChild.textContent = label
      return button
    })
    list.replaceChildren(...buttons)
    list.classList.toggle('fp-preamble',rows.length===5)
    actions.classList.remove('fp-set')
    select(buttons.find(b => b.dataset.action===focus) ?? buttons[0], true)
    // Commit the opening position before the first animated change.
    quill.getBoundingClientRect()
    actions.classList.add('fp-set')
  }
  function loading(message='Opening the world…') {
    if (mode!=='loading') {
      enter('loading')
      observe.disconnect()
      actions.hidden = true
      opening.hidden = false
      current = null
    }
    if (message !== status.textContent) status.textContent = message
  }
  function hide() {
    observe.disconnect()
    element.hidden = true
    mode = null
    current = null
  }
  function move(key) {
    const index = buttons.indexOf(current)
    const count = buttons.length
    if (index<0 || actions.hidden) return
    let next
    if (key==='Home') next = 0
    else if (key==='End') next = count-1
    else if (key==='ArrowLeft' || key==='ArrowRight') next = index + (key==='ArrowLeft' ? -1 : 1)
    else if (key==='ArrowUp' || key==='ArrowDown') {
      const step = key==='ArrowUp' ? -1 : 1
      const paired = buttons[1].offsetTop===buttons[2].offsetTop || buttons[0].offsetTop===buttons[1].offsetTop
      next = index+step
      if (paired && (count===6 || index!==0)) {
        next = index + 2*step
        if (count===5 && (next<=0 || next>=count)) next = 0
      }
    } else return
    select(buttons[(next+count)%count], true)
    return true
  }
  list.addEventListener('focusin', e => select(e.target.closest('button'), false))
  list.addEventListener('pointermove', e => {
    if (e.pointerType!=='touch') select(e.target.closest('button'), true)
  })
  list.addEventListener('click', e => {
    const button = e.target.closest('button')
    if (!button || !mode || actions.hidden) return
    select(button, true)
    onAction(button.dataset.action)
  })
  list.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    if (move(e.key)) e.preventDefault()
    else if (e.key==='Tab') {
      e.preventDefault()
      move(e.shiftKey?'ArrowLeft':'ArrowRight')
    } else if (e.repeat && (e.key==='Enter'||e.key===' ')) e.preventDefault()
  })
  element.addEventListener('pointerdown', e => {
    if (!e.target.closest('button') && e.pointerType==='mouse') e.preventDefault()
  })
  return {
    element, show, hide, loading,
    get mode(){ return mode },
    get visible(){ return !element.hidden },
    destroy(){ hide(); element.remove() }
  }
}
