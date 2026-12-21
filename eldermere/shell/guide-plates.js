// Linework for the three plates in the controls book. The brass and ink
// colours come from the page so the marks also work in high contrast.
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
const reflect = drawing => `${drawing}<g transform="translate(360 0) scale(-1 1)">${drawing}</g>`
const star = (x,y,size) => `<path transform="translate(${x} ${y}) scale(${size})"
  fill="currentColor" stroke="none" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10Z"/>`

export const frond = `<svg viewBox="0 0 170 32" aria-hidden="true" fill="none" stroke="currentColor">
  <path d="M2 16H145M42 16C72 16 82 5 105 9S132 26 143 17M88 16Q109 27 128 20"/>
  <path fill="currentColor" stroke="none" d="M59 15Q47 9 41 13Q45 16 59 15M78 12Q67 5 60 8Q66 13 78 12M96 8Q88 0 78 3Q85 9 96 8M115 11Q111 2 99 3Q104 9 115 11M108 21Q95 29 85 25Q90 21 108 21M82 17Q68 26 57 21Q68 17 82 17M143 16Q140 8 129 9Q133 16 143 16"/>
  <path d="M144 16L153 9 162 16 153 23Z"/>
  ${star(153,16,.6)}${star(24,16,.5)}<circle cx="167" cy="16" r="1.4"/>
</svg>`

const sky = `
  <g fill="none" opacity=".53" stroke-width=".9">
    <circle cx="180" cy="114" r="94"/>
    <circle cx="180" cy="114" r="101" stroke-dasharray="1 5.6"/>
    ${repeat(48,i=>`<path d="M180 19V${i%6===0?5:14}" transform="rotate(${i*7.5} 180 114)"/>`)}
    ${reflect('<path d="M10 114H50M27 65Q65 93 99 93M47 40L82 71M36 177L81 148M64 186L103 153"/>')}
  </g>
  ${reflect(star(26,114,.78)+star(48,54,.89)+star(85,33,.53)+star(25,151,.52)+star(97,192,.61))}
  ${star(180,14,1.1)}${star(180,215,.82)}`

const stick = `<circle r="22" class="gb-ink"/><circle r="18"/><circle r="14.5" fill="none" stroke-dasharray="1 2"/>
  <path d="M-15 -3Q-12 -15 0 -15M-10 14L-6 10M-7 16L-3 12M-3 16L1 12M2 16L6 11M7 14L11 10"/>`
const pad = `
  ${reflect(`<path class="gb-ink" d="M68 57L69 38Q74 24 107 30L114 50M61 61L65 45Q78 33 114 40L122 49"/>
    <path fill="none" d="M75 39Q78 32 101 33M71 47Q86 40 109 42"/>`)}
  <path class="gb-ink" stroke-width="2" d="M90 44Q116 44 139 51H221Q244 44 270 44C309 44 318 109 321 151C323 184 304 200 288 186L246 145Q230 151 212 141H148Q130 151 114 145L72 186C56 200 37 184 39 151C42 109 51 44 90 44Z"/>
  ${reflect(`<g fill="none">
    <path d="M179 56H135Q74 39 65 65C41 105 33 216 74 178L111 140"/>
    <path d="M101 136C88 144 73 171 56 177Q47 178 49 154L58 105M64 143L59 168Q76 157 82 140"/>
    <path stroke-width=".75" d="M61 117L50 134M66 122L49 146M70 124L49 153M74 126L52 157M79 126L54 162M83 128L64 155M88 128L70 153M94 126L77 149M99 126L83 147"/>
    <circle cx="95" cy="91" r="36"/><path d="M69 80A28 28 0 0 1 122 86"/>
    <path d="M147 137L179 137M151 132L179 132M161 126H179M164 121H179M166 116H179"/>
    <path d="M122 66H140L146 73H129Z"/><circle cx="137" cy="119" r="26"/>
    <g transform="translate(137 119)">${stick}</g>
  </g>`)}
  <path class="gb-ink" d="M87 67H103V83H119V99H103V115H87V99H71V83H87Z"/>
  <path d="M89 78L95 72 101 78M89 104L95 110 101 104M82 86L77 91 82 96M108 86L113 91 108 96"/>
  ${repeat(4,i=>`<g transform="rotate(${i*90} 265 91)"><circle cx="265" cy="73" r="9.3"/>
    <path d="M258 73Q258 66 266 66M268 78L271 75"/></g>`)}
  <path d="M163 72L180 63 197 72V93L180 105 163 93Z"/>
  <path d="M165 84Q180 68 195 84Q180 100 165 84Z"/><circle cx="180" cy="84" r="5"/>
  ${star(180,84,.7)}${star(180,172,.81)}
  <path d="M139 165Q171 184 180 155Q189 184 221 165M158 186L180 178 202 186"/>
`

const key = (x,y,letter) => `<g transform="translate(${x} ${y})">
  <path class="gb-ink" stroke-width="1.7" d="M1 39L5 5Q5 1 10 1H38Q43 1 43 5L47 39V45H1Z"/>
  <rect x="6" y="3" width="36" height="34" rx="5"/>
  <path d="M1 40L6 36M47 40L42 36M5 41H43M10 6H38" opacity=".73"/>
  <text x="24" y="29" fill="currentColor" stroke="none" text-anchor="middle" font-size="23" font-family="Cinzel Variable, Georgia, serif">${letter}</text>
</g>`

const keyboard = `
  ${key(94,62,'W')}${key(42,112,'A')}${key(94,112,'S')}${key(146,112,'D')}
  <path d="M46 101H85V65M55 96L80 71M55 86V96H65M150 65V101H189M155 71L180 96M180 86V96H170M48 164H185"/>
  <path class="gb-ink" stroke-width="2" d="M213 104Q213 61 251 61Q289 61 289 104V128Q289 168 251 168Q213 168 213 128Z"/>
  <path d="M216 104Q216 63 251 65Q286 63 286 104V128Q286 165 251 164Q216 165 216 128Z"/>
  <path d="M213 109Q251 101 289 109M251 62V105M251 61C251 29 211 51 211 24"/>
  <rect x="244" y="71" width="14" height="27" rx="7" class="gb-ink"/>
  ${repeat(5,i=>`<path d="M247 ${78+i*3}H255"/>`)}
  <path d="M220 99Q220 75 239 71M221 87L231 76M222 94L235 80M225 97L238 84M231 97L238 89M236 99L241 94"/>
  <path d="M221 117Q218 145 232 151M224 145L221 136M230 153L224 135M236 156L228 135M241 157L236 146M246 158L242 151M259 159Q279 155 281 134"/>
  ${star(251,124,1.04)}
  <path d="M117 53V33M111 39L117 33 123 39M301 89V131M294 96L301 89 308 96M294 124L301 131 308 124"/>
`

const touch = `
  <rect x="42" y="53" width="276" height="122" rx="17" stroke-width="2" class="gb-ink"/>
  <rect x="57" y="58" width="246" height="112" rx="7"/>
  <path d="M50 103V125M65 64H81M65 64V76M295 164H279M295 164V152M180 66V162" stroke-dasharray="2 3"/>
  <circle cx="310" cy="114" r="3"/><circle cx="118" cy="114" r="23" stroke-dasharray="2 3"/>
  <circle cx="118" cy="114" r="11"/><circle cx="118" cy="114" r="8"/>
  ${repeat(4,i=>`<path transform="rotate(${i*90} 118 114)" d="M118 98V74M112 80L118 74 124 80"/>`)}
  <path d="M202 122Q234 74 276 122Q234 159 202 122Z"/>
  <circle cx="239" cy="119" r="15"/><circle cx="239" cy="119" r="9"/>
  ${star(239,119,1.15)}
  <path d="M202 98Q240 67 276 98L274 88M276 98L265 99M276 138Q240 169 202 138L204 148M202 138L213 137"/>
`

export function plate(device) {
  const drawing = {keyboard,pad,touch}[device]
  return `<svg class="gb-plate" viewBox="0 0 360 228" aria-hidden="true" fill="none"
    stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4">
    ${sky}${drawing}
  </svg>`
}
