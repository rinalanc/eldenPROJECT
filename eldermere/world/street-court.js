import {PI,TAU,hash,glaze,iron,oak,brass,lime,disk,band,sill,beam} from './street-bench.js'
import {bay,shutters} from './street-front.js'

const paleOak=0x8f6243,weathered=0x625338,pewter=0x817b64
const {sin,cos}=Math

// The scale hangs from a pierced rosette. The chains run down to
// separate pans so the arm and the weights read in silhouette.
function balance(b,x,y,z) {
  const arm=b.gilt,frame=b.metal
  const green=0x896d41
  // The diagonal and the hook both return to the central mullion.
  frame.box(x,y+.387,-.209,.079,.326,.064,iron)
  frame.rod([x,y+.476,-.226],[x,y+.476,z+.091],.026,iron,5)
  frame.rod([x,y+.286,-.219],[x,y+.476,z-.081],.018,iron,5)
  frame.rod([x,y+.465,z],[x,y+.053,z],.012,green,5)
  band(arm,x,y+.282,z+.019,.103,.026,.029,brass,13)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    disk(arm,x+.06*cos(a),y+.282+.06*sin(a),z+.022,.029,.031,brass,6)
  }
  arm.rod([x-.432,y+.064,z],[x+.432,y+.009,z],.019,brass,6)
  disk(arm,x,y+.038,z+.026,.062,.085,brass,8)
  disk(frame,x,y+.038,z+.034,.026,.029,iron,6)
  for(const s of [-1,1]){
    const u=x+s*.38,v=y+.038-s*.025
    const h=v-.423
    for(let j=0;j<3;j++){
      const a=TAU*j/3
      frame.rod([u,v,z],[u+.149*sin(a),h,z+.149*cos(a)],.006,pewter,3)
    }
    arm.turn(u,z,[[h-.062,.012,.55],[h-.037,.117,.83],[h,.157],[h+.018,.159],
      [h+.022,.141,.72],[h-.032,.051,.38]],green,9)
    disk(arm,u,v,z+.014,.03,.038,brass,7)
  }
}

// An oak pentice mortised into the stone just below the first floor.
// The little gaps under the unequal slates stay dark at every angle.
function pentice(b,x,y,half,seed) {
  const projection=.537
  for(const s of [-1,1]){
    const u=x+s*(half-.36)
    b.oak.box(u,y-.261,.091,.111,.63,.172,weathered)
    b.oak.rod([u,y-.537,.127],[u,y-.193,projection-.051],.063,paleOak,4,.052)
    b.oak.rod([u,y-.031,-.017],[u,y-.187,projection],.086,oak,4)
    disk(b.metal,u,y-.216,projection+.017,.038,.019,brass,6)
  }
  b.oak.box(x,y-.173,projection-.036,half*2+.057,.116,.121,oak,.918)
  const pieces=Math.round(2*half/.293)
  const run=half*2/pieces
  for(let i=0;i<pieces;i++){
    const k=hash(i,seed),u=x-half+i*run
    const a=u+.003,c=u+run-.003
    const face=projection+.046+.046*k,drop=y-.139-.015*k
    const tint=glaze(0x584237,0x606055,k)
    b.tile.quad([a,drop,face],[c,drop,face],[c,y+.057,-.013],[a,y+.057,-.013],tint)
    b.tile.quad([a,drop-.046,face],[c,drop-.046,face],
      [c,drop,face],[a,drop,face],tint,.669)
  }
  b.metal.box(x,y+.05,.021,2*half+.093,.057,.097,weathered)
}

// Two of the deeper ground-floor rooms still have a selling hatch. The
// sill, planks and hinges stay within the depth of the existing plinth.
export function counter(b,a,c,base,h,low,tint,seed,scales) {
  const x=(a+c)*.5,r=scales?.736:.594,y=low+1.141
  const head=Math.min(1.041,h-y-1.147)
  const edge=glaze(tint,0xbca27e,.42)
  bay(b,b.wall,a,c,base,h,0,{x,bottom:y,r,spring:head,rise:r*.83,trim:edge,
    rim:.154,depth:.296,lit:true,style:2,seed,hood:true},tint,1)
  // A willow fan at the head of the opening carries the curved lead.
  for(let i=1;i<8;i++){
    const a=i*PI/8
    const p=[x+r*cos(a),y+head+.83*r*sin(a),-.26]
    b.metal.rod([x,y+head,-.26],p,.014,iron,4,.012)
  }
  shutters(b,x,y+.012,.046,r,head,r*.881,weathered)
  const shelf=b.oak
  sill(shelf,x,y-.041,.039,2*r+.579,.112,.432,paleOak)
  for(const s of [-1,1]){
    const u=x+s*(r+.026)
    shelf.rod([u,y-.356,.031],[u,y-.073,.214],.058,oak,4)
    b.trim.box(u,y-.244,.057,.196,.341,.17,edge,.851,.023)
    b.metal.rod([u,y-.042,.167],[u,y-.042,.273],.023,iron,6)
  }
  if(scales){
    pentice(b,x,Math.min(h-.32,y+head+1.097),r+.642,seed)
    balance(b,x,y+.62,.184)
  }else{
    // Small apothecary bottles behind a short iron rail.
    for(let i=0;i<6;i++){
      const u=x-.466+i*.173,v=y+.018
      const ht=.17+.156*hash(seed,i)
      const glass=glaze(0x314639,0x643e29,hash(i,seed))
      b.metal.turn(u,.104,[[v,.057],[v+ht*.59,.068],[v+ht*.74,.029],
        [v+ht*.96,.026],[v+ht,.033]],glass,7)
      b.gilt.prism(u,v+ht,.104,.026,.028,.027,brass,5)
    }
    beam(b.metal,x-r,y+.113,x+r,y+.113,.217,.024,.033,iron)
    for(const s of [-1,1])b.metal.rod([x+r*s,y,.219],[x+r*s,y+.129,.219],.022,iron,5)
  }
}

export function merchantDoor(b,x,y,r,seed) {
  pentice(b,x,y,r+.562,seed)
  for(const s of [-1,1]){
    const u=x+s*(r+.477)
    const crest=y-.43
    const color=glaze(lime,0x8f7359,hash(seed,s))
    sill(b.trim,u,crest,.026,.17,.428,.19,color,.716)
    sill(b.trim,u,crest+.224,.029,.232,.097,.248,color,.914)
    disk(b.gilt,u,crest-.113,.126,.037,.039,brass,7)
  }
}
