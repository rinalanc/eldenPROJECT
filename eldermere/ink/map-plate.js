import {roads,path,zone,rim} from '../world/south/chart.js'
import {random,noise} from '../world/land.js'
import {compass} from './map-cuts.js'
import {southLeft,southTop,southScale} from './map-sites.js'

const f=n=>Math.round(n*10)/10
const projectX=x=>371+1.097*x, projectZ=z=>56+z*.987
export const where=(x,z)=>f(projectX(x))+' '+f(projectZ(z))
export const line=data=>data?.length?'M'+data.map(p=>where(p.x??p[0],p.z??p[1])).join('L'):''
const point=(x,y)=>f(x)+' '+f(y)

// The mountains are cut one at a time, with short east-face strokes
// rather than a repeated stamp. Long deep valleys separate the groups.
function teeth(random,x,z,k) {
 const u=projectX(x),v=projectZ(z)
 const w=random(11,21)*k,h=random(10,31)*k,d=random(-.46,.41)*w
 const y=random(.33,.76),q=(a,b)=>point(a+u,b+v)
 let outline='M'+q(-w,0)+'L'+q(-w*.45,-h*.357)+' '+q(d*.62-.15*w,-h*y)+' '+q(d,-h)+' '+q(d+.213*w,-.63*h)+' '+q(w*.64,-h*.272)+' '+q(w,0)
 const shadow='M'+q(d,-h)+'l'+point(-.09*w,.35*h)+' '+point(.16*w,.22*h)+' '+point(-.075*w,.16*h)+' '+point(.24*w,.25*h)
 let pen=''
 for(let i=1;i<8;i++){
   const a=i/9
   pen+='M'+q(d*(1-a)+.107*w*a+(i%3)*.29,-h*(1-a))+'l'+point(w*.68*a,h*.268*a)
 }
 return [outline,shadow+pen]
}

function country(){
 const r=random(3151), heights=[], woods=[]
 let hatch='',wash='',bars=''
 // Shore hatch, survey marks and stipple below the primary keyline.
 for(let z=-22;z<=617;z+=5.27) for(let x=-301;x<305;x+=8.72) {
   const a=x+r(-3,3),b=z+r(-1.4,1.4),border=rim(a,b)
   const u=projectX(a),v=projectZ(b)
   if(border<0&&r()<.76){
     const w=r(.3,7.3)
     if(v>24&&v<646)wash+='M'+point(u,v)+'l'+point(w,-.81)
   }else if(b>17&&path(a,b)>5&&r()<.39){
     const w=r(1,5.84)
     hatch+='M'+point(u,v)+'q'+point(.31*w,-1.39)+' '+point(w,r(-1.12,.98))
   }
 }
 for(let y=82;y<615;y+=r(8,14)) for(const s of [-1,1]){
    let x=s*(y>475?261-(y-475)*.58:Math.min(267,40+(y-56)*2.03))
    const p=x+r(-12,12)
    if(path(p,y)>16&&zone(p,y).d>62&&Math.abs(p)<286) heights.push(teeth(r,p,y,r(.84,1.87)))
 }
 for(const [x,z,t] of [[-173,79,1],[168,81,1.13],[-73,329,.85],[73,355,.74],
    [-63,429,.69],[79,447,.7],[-137,568,1],[129,580,1.06],[0,603,.78]]){
   for(let i=-2;i<4;i++)heights.push(teeth(r,x+i*17*t,z+r(-9,14),t*r(.64,1.16)))
 }
 for(let i=0;i<720;i++){
   const a=r(-245,245),b=r(28,586),d=zone(a,b).d
   if(d<52||rim(a,b)<3||path(a,b)<12||b<55&&Math.abs(a)<73||noise(a*.023,b*.026,36)<.451)continue
   const g=r(6,15),w=.298*g
   const u=projectX(a),v=projectZ(b),p=(x,y)=>point(u+x,v+y)
   woods.push('M'+p(0,0)+'v-4m0 2L'+p(-w,-1)+'l'+point(.55*w,-g*.33)+'H'+f(u-w*.84)+'L'+p(-.28*w,-g*.66)+'h'+f(-.39*w)+'L'+p(0,-g)+' '+p(.83*w,-g*.51)+'h'+f(-.39*w)+'L'+p(w,-1)+' '+p(0,-2)+'Z')
 }
 // Keep the foreground ridges over the rear hatching without assigning
 // a separate DOM group and two paths to every distant peak.
 let mountains=''
 for(let i=0;i<heights.length;i+=8){
   const row=heights.slice(i,i+8)
   mountains+='<path class="tooth" d="'+row.map(c=>c[0]).join('')+'"/><path class="tooth-pen" d="'+row.map(c=>c[1]).join('')+'"/>'
 }
 const list=Object.values(roads).map(data=>line(data.filter((p,i)=>i%3===0||p===data.at(-1)))).join('')
 // Offset ticks echo the copper drypoint in the landscape.
 for(let x=35;x<710;x+=9)bars+='M'+x+' 15v'+((x-35)%45?2.5:6)+'M'+x+' 656v-'+((x-35)%45?2.5:6)
 for(let y=26;y<650;y+=9)bars+='M16 '+y+'h'+((y-26)%45?2.5:6)+'M726 '+y+'h-'+((y-26)%45?2.5:6)
 return '<g aria-hidden="true" clip-path="url(#wold)"><path class="sea" d="'+wash+'"/><path class="stipple" d="'+hatch+'"/>'+
   mountains+'<path class="little-wood" d="'+woods.join('')+'"/><g class="map-roads"><path class="road-cut" d="'+list+'"/><path class="road-gilding" d="'+list+'"/></g>'+
   '<path class="ticks" d="'+bars+'"/>'+compass()+
   '<g class="measures" transform="translate(567 87)"><path d="M0 0h110M0-4v8m55-8v8m55-8v8M0 2h55"/><text x="55" y="-10">100 m</text></g></g>'
}

// The original southern engraving retains its projection beneath the
// continuous chart. Labels and travel routes are shared by both leaves.
export function southernPlate(){
 return '<g transform="translate('+southLeft+' '+southTop+') scale('+southScale+')">'+
   '<defs><clipPath id="wold"><rect x="16" y="16" width="710" height="640"/></clipPath></defs>'+
   '<rect class="platen" x="15" y="15" width="712" height="642"/>'+country()+'</g>'
}
