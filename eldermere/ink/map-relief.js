import {roadX,random,noise} from '../world/land.js'
import {millRoad} from '../world/stream.js'
import {compass} from './map-cuts.js'
import {north,point,round,xy,routeLine} from './map-sites.js'
import {southernPlate} from './map-plate.js'

const path=(name,d)=>'<path class="'+name+'" d="'+d+'"/>'
const q=(x,y)=>xy([x,y])
const move=(x,y)=>'M'+q(x,y)
const stroke=(x,y)=>'l'+q(x,y)

// Each ridge is a single cut from the valley floor to the summit.
// Broken secondary strokes all fall on the lee side of the same crest.
function hills(r) {
  let faces='',shadow=''
  const folds=[
    [15,185,23,6,7,1.55],[5,248,26,8,12,1.31],[32,324,20,-3,6,1.1],
    [154,81,23,1,6,.89],[670,37,27,0,8,.84],[892,81,8,29,8,1.52],
    [540,244,26,-4,10,.88],[664,283,28,-5,10,1.06],[800,317,24,11,6,.84],
    [824,543,27,8,8,1.45],[686,598,32,7,10,1.58],[741,657,30,5,7,1.18],
    [0,502,24,5,9,1.36],[7,563,31,-3,6,1.6],[177,598,22,-6,6,.93],
    [75,702,21,-3,8,.83],[165,754,26,-4,7,.79],[628,710,26,2,8,1.1]
  ]
  for(const [a,b,dx,dy,n,s] of folds)for(let i=0;i<n;i++) {
    const x=a+i*dx+r(-6,6),y=b+i*dy+r(-14,14)
    const w=s*r(15,33),h=s*r(18,56),l=w*r(-.42,.31)
    const top=[x+l,y-h]
    faces+=move(x-w,y)+stroke(.28*w,-h*.17)+stroke(.34*w,-h*.48)+'L'+xy(top)+
      stroke(w*.26,h*.21)+stroke(w*.07,h*.22)+'L'+q(x+.77*w,y-h*.17)+' '+q(x+w,y)+'Z'
    shadow+=move(...top)+stroke(-l*.51-.12*w,.3*h)+stroke(.21*w,.22*h)+stroke(-w*.19,.31*h)
    for(let j=2;j<15;j++) {
      const t=j/16,d=.34+.48*t
      if(j%5===2)continue
      shadow+=move(x+l*(1-t)+w*(.022+.16*t)+r(-.6,.63),y-h*(1-t))+stroke((w-l)*t*d*.92,t*h*r(.11,.27))
    }
    for(let j=1;j<5;j++)shadow+=move(x-w*j*.16,y-r(0,2))+stroke(-w*.16,r(-2,1))
  }
  return path('north-fell',faces)+path('north-hatch',shadow)
}

function wood(r){
  let leaf='',bark='',gold='',marks=''
  for(let y=18;y<730;y+=8.6)for(let x=22;x<954;x+=10.4){
    const u=x+r(-6,7),v=y+r(-4,4)
    const o=noise(u*.008,v*.009,552)
    if(o<.36&&r()>.21)marks+=move(u,v)+stroke(r(1,4),r(-1.2,.4))
    if(u<130&&v<146||u>278&&u<703&&v<243||u>542&&u<805&&v>290&&v<426)continue
    if(v<480&&o<.57||v>480&&o<.42||r()>.45||Math.abs(u-482)<23)continue
    if(north.some(p=>Math.abs(u-p.u)<46&&Math.abs(v-p.v-6)<33))continue
    const w=r(3.6,7.8),h=r(8,17)
    if(v>465&&r()<.67){
      leaf+=move(u,v-2)+'q'+q(-w,-h*.04)+' '+q(-w*.72,-h*.48)+'q'+q(w*.01,-h*.47)+' '+q(w*.77,-h*.52)+'q'+q(w*.6,-1)+' '+q(w*.79,h*.44)+'q'+q(w*.35,h*.37)+' '+q(-w*.84,h*.56)
      bark+=move(u,v)+stroke(-1,-h*.62)+move(u,v-3)+stroke(.49*w,-.3*h)
      if(r()<.55)gold+=move(u-w*.68,v-h*.45)+stroke(.25*w,-.31*h)
    } else {
      leaf+=move(u,v-h)+stroke(w*.73,h*.51)+stroke(-w*.31,0)+stroke(.54*w,h*.31)+stroke(-w*1.77,1)+stroke(.58*w,-h*.36)+stroke(-w*.43,.1*w)+'Z'
      bark+=move(u,v)+stroke(.33,-.69*h)
    }
  }
  return path('north-marks',marks)+path('north-wood',leaf)+path('north-timber',bark)+path('north-red',gold)
}

function river(){
  const water='M61 25C65 66 148 77 159 120S121 208 232 226Q277 228 266 249C253 281 283 298 263 324S301 384 268 411Q250 445 280 462T291 521C250 545 300 561 270 594Q226 656 284 729'
 const lake='M645 354Q659 333 677 345Q717 337 735 360Q721 387 690 395Q668 392 650 400Q636 381 645 354ZM550 344Q571 318 600 338L605 354Q592 377 572 372Q541 370 550 344Z'
 const ravine='M4 466Q99 453 141 478L189 459L232 474Q289 463 326 480Q403 455 463 468L507 457Q575 474 676 471L736 480Q807 476 846 457L959 471'
 return path('north-contour',water+'M207 338Q224 375 270 403M214 343Q230 376 271 398M164 469L219 476L265 469M738 438L797 442L885 424')+
  path('north-lake',lake)+path('north-wave','M654 361h37m3 0h12m-48 6h17m10 1h30m-54 7h14m3-1h24m-29 9h14M558 350h18m5 1h12m-34 5h29m-20 6h13')+
  path('north-cutbank',water)+path('north-stream',water)+path('north-wave',water)+
  path('north-gorge',ravine)+path('north-hatch',ravine)
}

function streets(r){
 let houses='',lane=''
 for(let i=0;i<135;i++){
   const u=r(265,682),v=r(27,214)
   if(Math.abs(u-482)<21||v>198&&Math.abs(u-482)>165)continue
   const w=r(4,13),h=r(4,10)
   houses+=move(u,v)+'v-'+round(h)+stroke(w*.5,-w*.39)+stroke(w*.5,w*.39)+'v'+round(h)+'Z'
   lane+=move(u,v-h)+'h'+round(w)+move(u+w*.3,v)+'v-'+round(h*.63)
 }
  const wall='M225 144L267 123L278 78L291 76L304 50L349 48L364 35L424 41L457 24L562 27L588 46L617 42L688 78L681 110L704 118L699 170L638 194L624 190L595 212L493 224M471 224L423 215L370 218L359 208L317 208L287 172L274 175L225 144'
  const towers=[[268,123],[297,66],[446,35],[591,45],[686,76],[691,125],[698,169],[629,194],[593,211],[493,224],[471,224],[364,213],[314,206],[282,173]]
    .map(([x,y])=>move(x-6,y+5)+'v-12h-2v-5h4v2h4v-2h4v2h4v-2h3v5h-2V'+round(y+5)+'Zh10m-10-10h12m-8 6v-3').join('')
  return path('north-boundary',wall.replace('M471','L471'))+path('north-blocks',houses)+path('north-hatch',lane)+path('north-wall',wall)+
    path('north-parapet',wall)+path('north-caps',towers)
}

function roads(world){
 const route=Array.from({length:64},(_,i)=>[roadX(4*i),-4*i])
 const line=routeLine(route)
 const side=world?.sideRoads
 const chain=list=>routeLine(list?.filter((p,i)=>i%4===0||p===list.at(-1)))
 const pathMill=routeLine(millRoad.map(([x,t])=>[x,-t]))
 const sideLines=side?Object.values(side).map(chain).join('')+chain(world.branch):
   pathMill+'M468 317Q343 298 390 354L482 388M482 378L583 378L660 392L747 379L719 323L645 248L460 316M482 161L592 121M482 189L332 197'
  const bound=routeLine([[0,0],[0,16]])
 const symbols=north.map(p=>{
   const [x,y]=point(p.x,p.z)
   return path('north-lead',move(p.u,p.v)+'L'+q(x,y))+path('north-post',move(x-4,y)+'l4-5 4 5-4 5Z')
 }).join('')
 return path('north-passage','M742 364Q801 370 866 368')+
   path('road-cut',line+bound+sideLines)+path('north-branch',sideLines)+path('road-gilding',line+bound)+
   path('north-crossing','M472 445V489M491 445V489M470 446H494M470 488H494')+symbols
}

function rules(){
 let bars=''
 for(let x=30;x<=937;x+=10)bars+=move(x,18)+'v'+(x%50?3:7)+move(x,720)+'v-'+(x%50?3:7)
 for(let y=30;y<713;y+=10)bars+=move(18,y)+'h'+(y%50?3:7)+move(946,y)+'h-'+(y%50?3:7)
 return '<rect class="platen" x="18" y="18" width="928" height="702"/>'+path('ticks',bars)+compass()+
   '<g class="measures" transform="translate(65 646)">'+path('scale','M0 0H102.5M0-4v8M51-4v8M102.5-4v8M0 2h51')+'<text x="51" y="-9">25 m</text></g>'
}

export function relief(world){
 const r=random(867453)
 return '<svg class="survey" viewBox="0 0 964 1460" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+
  '<defs><clipPath id="atlas-land"><rect x="18" y="18" width="928" height="702"/></clipPath></defs>'+
  '<g clip-path="url(#atlas-land)">'+hills(r)+wood(r)+river()+streets(r)+'</g>'+
  rules()+southernPlate()+roads(world)+
  '<path class="road-route"/><path class="flight-route"/></svg>'
}
