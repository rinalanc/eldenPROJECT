import {cuts} from './map-cuts.js'
import {northernCuts} from './map-north.js'
import {north,south,destinations} from './map-sites.js'
import {relief} from './map-relief.js'

const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
export const icons={
 list:glyph('M4 5H6M4 12H6M4 19H6M10 5H21M10 12H21M10 19H21'),
 close:glyph('M5 5L19 19M5 19L19 5'),
 locate:glyph('M12 2V7M12 17V22M2 12H7M17 12H22M4 12A8 8 0 1 1 20 12A8 8 0 1 1 4 12M10 12L12 9L14 12L12 15Z'),
 minus:glyph('M5 12H19'),plus:glyph('M5 12H19M12 5V19'),
 prev:glyph('M15 5L8 12L15 19'),next:glyph('M9 5L16 12L9 19'),
 feather:glyph('M2 20L18 6M5 17Q4 4 22 3L20 10L15 11L18 12Q15 18 5 17'),
 ride:glyph('M4 21L8 14L7 9L10 6L7 4H14L16 1L18 7L22 13L20 16L14 13L11 21M13 6Q1 7 3 17M16 9H17'),
 travel:glyph('M2 12H21M13 5L21 12L13 19M3 8H8M3 16H8')
}
const marker=place=>`<button type="button" class="atlas-stop ${place.region}" data-port="${place.id}" aria-label="${place.title}" aria-pressed="false" tabindex="-1" style="left:${place.u}px;top:${place.v}px">
  <span class="atl-glyph">
    <svg class="atl-cut" viewBox="-58 -47 116 94" aria-hidden="true">${northernCuts[place.id]??cuts[place.id]}</svg>
    <svg class="atl-corners" viewBox="-58 -47 116 94" aria-hidden="true"><path d="M-49-14L-49-32L-32-38M49-14L49-32L32-38M-49 13L-49 28L-36 31M49 13L49 28L36 31"/></svg>
  </span>
  <span class="atl-name">${place.title.replace(/^The /,'')}</span>
</button>`
const list=(name,sites)=>`<div class="atl-leaf"><h3>${name}</h3>${sites.map((p,i)=>`<button data-site-link="${p.id}" type="button"><small>${String(i+1).padStart(2,'0')}</small>${p.title}<i></i></button>`).join('')}</div>`

export function frame(world) {
  return `<div class="atl-volume">
    <div class="atl-bar">
      <div class="atl-title"><span class="atl-star">✦</span> Eldermere</div>
      <div class="atl-tabs" role="tablist" aria-label="Map region">
        <button role="tab" type="button" data-region="north" aria-controls="atl-chart" aria-selected="true">North</button>
        <button role="tab" type="button" data-region="south" aria-controls="atl-chart" aria-selected="false">South</button>
      </div>
      <button type="button" id="back-list" aria-controls="atl-register" aria-expanded="false">${icons.list}Index</button>
      <button type="button" id="close-map" aria-label="Close map">${icons.close}</button>
    </div>
    <div class="atl-chart" id="atl-chart" role="tabpanel" aria-label="Destinations">
      <div class="atl-glass">
        <div class="atl-sheet">
          ${relief(world)}
          ${destinations.map(marker).join('')}
          <span class="atl-needle" id="pin" role="img" aria-label="Your position"><svg viewBox="-18 -22 36 44" aria-hidden="true"><path d="M0-19L12 12L0 7L-12 12Z"/><path d="M0-19V7L-12 12Z"/></svg></span>
        </div>
      </div>
      <div class="atl-tools">
        <button type="button" id="atl-locate" aria-label="Find my position" title="Find my position">${icons.locate}</button>
        <button type="button" id="atl-minus" aria-label="Zoom out" title="Zoom out (−)">${icons.minus}</button>
        <button type="button" id="atl-plus" aria-label="Zoom in" title="Zoom in (+)">${icons.plus}</button>
      </div>
      <div class="atl-index" id="atl-register" hidden>
       ${list('The Northern Road',north)}${list('The Southern Road',south)}
      </div>
    </div>
    <div class="atl-info">
      <div class="atl-heading"><span id="atl-leaf-name"></span><span id="unlocked"></span></div>
      <figure class="atl-photo">
        <span class="plate-mini" aria-hidden="true" hidden></span>
        <img id="picture" alt="" draggable="false"/>
        <span class="atl-frame" aria-hidden="true"></span>
      </figure>
      <div class="atl-caption" aria-live="polite" aria-atomic="true">
        <div id="smallprint"></div>
        <div class="atl-step">
          <button type="button" id="atl-prev" aria-label="Previous destination">${icons.prev}</button>
          <h2 id="nameplate"></h2>
          <button type="button" id="atl-next" aria-label="Next destination">${icons.next}</button>
        </div>
        <p id="inscription"></p>
      </div>
      <div class="atl-travel">
        <button type="button" id="passage">Fast travel ${icons.travel}</button>
        <button type="button" id="journey">Ride here</button>
      </div>
      <div class="atl-excursions">
        <button type="button" id="circuit">${icons.ride}<span></span></button>
        <button type="button" id="fly-over">${icons.feather}<span>Fly the circuit</span></button>
      </div>
    </div>
  </div>`
}
