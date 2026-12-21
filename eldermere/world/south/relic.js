import {Carving,glaze} from '../carve.js'
import {random,noise,TAU} from '../land.js'
import {crag} from './rocks-cut.js'
import {bead,stroke,seq,riven} from './procession-chisel.js'

const {sin,cos,abs,PI}=Math
const gilt=0xf8cb78,brass=0xb57531,tarnish=0x467167,oak=0x493023
const iron=0x433432,blade=0xacc4b3,lip=0xf2e3b8,rust=0x8a4128
const x=-60.6,z=95.75,yaw=1.29,lean=.227,rake=-.09
function tilt(p,q,w){
 const a=p*cos(lean)-q*sin(lean),h=p*sin(lean)+q*cos(lean)
 const b=h*sin(rake)+w*cos(rake)
 return [x+a*cos(yaw)+b*sin(yaw),h*cos(rake)-w*sin(rake),z+b*cos(yaw)-a*sin(yaw)]
}
// Every facet shares its edge with the next one. Carry the nicks across
// both sides of the blade, with a line of dark metal at the bottom of the fuller.
function forge(metal,wire){
 const sides=[0,.19,.24,.68,.93,1]
 const heights=[.126,.132,.19,.143,.064,.002]
 const tones=[iron,0x608580,blade,blade,lip]
 const width=v=>.54+.39*v+.03*sin(v*4.3)+.196*Math.max(0,v-.846)*6.5
 for(const f of [-1,1])for(const s of [-1,1]){
   for(let i=0;i<5;i++)metal.surface(tones[i],1,54,(u,t,j,k)=>{
     const q=i+j,a=sides[q],h=t*8.59,b=noise(h*.814,q*.21,124),fade=.24+.49*t+.34*b
     const chip=.046*(noise(h*3.7,s,21)-.53)+.151*Math.max(0,sin(h*8+s*5)-.82)*5
     const cut=a*(width(t)-.01*chip)-(q===5?chip:q===4?chip*.66:0)
     const stain=(.25+.43*(1-t))*Math.max(0,noise(h*1.91,q*.4+f,815)+.24*b-.419)*1.58
     return [s*cut,h,f*heights[q]*(1+.42*t),fade*(.95+.18*sin(9*h+q)),u,t*7,
       glaze(tones[i],rust,stain)]
   },f*s<0)
   wire.tube(seq(28,t=>[s*.218*width(t),8.59*t,f*.18*(1+.39*t),.027,.48+t*.54]),gilt,4)
   wire.tube(seq(16,t=>[s*(.034+.41*sin(PI*t)),7.83-1.62*t,f*.269,.049*(1-.56*t),1]),brass,5)
   // The lower point is an elongated reflection of the tear above.
   wire.tube(seq(12,t=>[s*.128*sin(PI*t),6.65-1.34*t,f*.234,.033*(1-.69*t)]),gilt,4)
 }
 for(const s of [-1,1]){
   for(let j=0;j<5;j++)bead(wire,[0,5.42-j*.48,s*.197],.047,.137-.016*j,.03,gilt,6,4)
 }
}
function hilt(m,w,jewel) {
 for(const s of [-1,1]){
   // Cast branches split from the guard and turn back into thorn points.
   const lift=t=>8.44-.76*t+.736*sin(PI*t)-.39*t*t
   m.surface(brass,14,38,(u,t,i)=>{
     const a=TAU*u,q=.28+.16*t+.29*Math.exp(-t*9)+.139*cos(4*PI*t)*t
     const h=(.83+.32*cos(t*6.18))*q*(1-Math.pow(t,8))
     const tarnishSpot=noise(t*4.28,i*.38,362)
     return [s*(t*3.93),lift(t)+h*cos(a),.864*h*sin(a),(.57+.47*tarnishSpot)*(.93+.21*cos(a)),
       t*3,u,glaze(brass,tarnish,Math.max(0,tarnishSpot-.48)*1.62)]
   },s<0)
   for(const f of [-1,1]) {
     stroke(w,[[0,8.13,f*.282,.11],[s*.88,8.527,f*.326,.089],[s*1.96,8.59,f*.243,.079],
       [s*3.15,8.06,f*.301,.066],[s*3.9,7.333,0,.008]],gilt,6)
     for(let j=0;j<4;j++){
       const k=1.16+j*.531,hi=lift(k/3.93)
       const l=1-j*.127
       stroke(w,[[s*k,hi,f*.169,.078*l],[s*(k+.39),hi+.29*l,f*.264,.134*l],
         [s*(k+.72),hi+.69*l,f*.13,.079*l],[s*(k+.91),hi+1.23*l,0,.008]],j%2?brass:gilt,7,3)
     }
     w.tube(seq(21,t=>[s*(.016+(.41+.365*t)*sin(t*PI)),9.141-1.71*t,f*.465,.092-.034*t]),gilt,8)
   }
 }
 for(const f of [-1,1]){
   // Open-cut cabochon. Keep the bezel dark so the facets read from a distance.
   const cut=(i,r,d)=>{
     const a=TAU*i/12,q=.557-.149*cos(a)
     return [q*sin(a)*r,8.276+.75*r*cos(a),f*d]
   }
   for(let i=0;i<12;i++) {
     const a=cut(i,1,.463),b=cut(i+1,1,.463),c=cut(i+.25,.69,.671),d=cut(i+1.25,.69,.671)
     const e=cut(i+.54,.44,.746),g=cut(i+1.54,.44,.746)
     const sparkle=[.7,2.03,1.25,.54,.25,.9,1.34,.41,.25,.7,.93,.6][i]
     w.quad(a,b,cut(i+1,1,.264),cut(i,1,.264),0x18515a,.73)
     jewel.triangle(a,b,c,0x33676a,sparkle)
     jewel.triangle(c,b,d,0x50958a,.45*sparkle)
     jewel.quad(c,d,g,e,0x8cebe1,sparkle)
     jewel.triangle(e,g,[.04,8.33,f*.791],0x7dccc8,.71*sparkle)
     if(i%3===0)bead(w,a,.075,.099,.104,gilt,7,5)
   }
   bead(jewel,[f*.116,8.481,f*.751],.073,.101,.047,0xfff5d5,7,5)
   bead(w,[0,7.317,.386*f],.098,.186,.108,gilt,7,6)
 }
 m.turn(0,0,[[7.24,.034,.61],[7.987,.72,.51],[8.512,.827,.794],[8.94,.642,.974],[9.28,.36,.61]],
   0x43453a,13,0,p=>[p[0],p[1],.626*p[2],p[3]])
 m.turn(0,0,[[8.85,.513,.46],[9.113,.457,.85],[9.273,.389,1],[9.63,.323,1],[10.672,.316,.87],
   [11.151,.361,.91],[11.463,.423,.661],[11.544,.351,.51]],0x662321,18)
 for(const [h,r] of [[9.14,.48],[9.32,.417],[10.314,.34],[11.24,.414],[11.386,.457],[11.574,.399]]){
    w.turn(0,0,[[h-.098,r*.831,.42],[h-.056,r,1.2],[h+.068,r,.86],[h+.126,r*.76,.51]],brass,16)
 }
 for(const s of [-1,1])w.tube(seq(74,t=>{
   const a=t*TAU*4*s,r=.324+.064*Math.pow(2*t-1,4)
   return [r*sin(a),9.266+1.994*t,r*cos(a),.031]
 }),s===1?0x502519:gilt,4)
 // Open ring pommel, the same stone repeated as an empty socket.
 for(const [r,d,c] of [[.555,.183,brass],[.75,.053,gilt],[.36,.049,gilt]]) {
   w.tube(seq(32,t=>[sin(TAU*t)*r,12.14+r*cos(TAU*t),0,d]),c,8)
 }
 for(let i=0;i<11;i++){
   const a=TAU*i/11,k=i===0?1.226:.92
   w.rod([.585*sin(a),12.14+.585*cos(a),0],[k*sin(a),12.14+k*cos(a),0],i?.085:.166,gilt,6,.006)
 }
}

function bind(g){
 const r=random(28671)
 for(const f of [-1,1]){
   const k=f<0?.307:1.453
   const at=t=>{const a=t*7.99+k,q=.73+.26*t;return [q*sin(a),t*6.7,.467*cos(a)]}
   riven(g,oak,0x667344,seq(18,t=>[...at(t),.113-.102*t]),7,1)
   for(let j=0;j<17;j++){
     const t=.25+.71*j/17,[x,y,z]=at(t)
     const s=Math.sign(x),v=r(-.25,.43),d=r(-.166,.14),q=r(.24,.72)
     g.rod([x,y,z],[x+s*q*.41,y+q*.4,z+d],.038,oak,4,.006)
     for(let a=-1;a<=1;a+=2){
       const c=glaze(0x556532,0xa79246,r(.08,.655))
       const p=[x+s*q*.21,y+q*.2,z+d*.5],w1=[p[0]+s*q*.41,p[1]+v,p[2]+a*q*.3]
       g.quad(p,[x+s*q*.2,y-.091+v*.5,z+.05],w1,[x+s*q*.14,y+.244+v*.5,z+d],c)
     }
   }
 }
}
function favours(studio,land){
 const r=random(4414)
 const leaves=new Carving(),knives=new Carving(),scree=new Carving()
 const heap=crag(781,'tor')
 const rock=crag(792,'scree')
 scree.append(heap,x,land.heightAt(x,z)-.09,z,1.94,2.09,2.32,2.4,.907)
 for(let i=0;i<14;i++){
    const a=i*2.4,d=r(1.72,3.83),s=r(.24,.77)
    const u=x+sin(a)*d,v=z+cos(a)*d
    scree.append(rock,u,land.heightAt(u,v)-.122,v,a,s,s*r(.6,1.12),s*r(.61,1.35),r(.62,1.24))
 }
 studio.mount(scree,'stonework','The King’s blade · broken quartz',186,true)
 for(let i=0;i<124;i++){
    const a=r(0,TAU),d=1.79+Math.sqrt(r(.01,1))*(3.1+sin(5*a))
    const u=x+1.12*sin(a)*d,v=z+cos(a)*d,b=land.heightAt(u,v)-.073
    if(i<14&&d>2.77){
      const sy=r(.72,1.51),dx=r(-.36,.386),dz=r(-.39,.41)
      const tone=r()<.5?iron:0x796246
      const point=(t,l=0)=>[u+t*dx+l*cos(a),b+t*sy,v+t*dz+l*sin(a)]
      knives.rod(point(-.06),point(.67),.021,0x968975,5,.051)
      knives.rod(point(.667,-.162),point(.667,.162),.022,tone,5,.023)
      knives.rod(point(.67),point(.902),.029,oak,5)
      bead(knives,point(.891),.047,.072,.046,brass)
    }
    const w=r(.22,.52),h=r(.24,.64)
    for(let j=0;j<7;j++){
      const t=j*2.4+a,e=sin(t),o=cos(t),len=w*r(.57,1.03)
      leaves.quad([u,b,v,.28],[u+e*len*.64+o*.051,b+.267,v+o*len*.64-e*.051],
        [u+e*len,b+.22+.14*o,v+o*len,1.16],[u+e*len*.64-o*.051,b+.248,v+o*len*.64+e*.051],
        glaze(0x374724,0xa5b16b,r(.12,.41)))
    }
    const cx=u+.18*sin(a),cz=v+.24*cos(a)
    leaves.rod([u,b,v],[cx,b+h,cz],.013,0x4d582e,3,.008)
    const color=glaze(0x80aab2,0xfff6c4,r(.26,1))
    for(let j=0;j<5;j++){
      const t=j*TAU/5+a,e=sin(t),o=cos(t),l=r(.062,.121)
      leaves.quad([cx,b+h,cz,.63],[cx+l*.61*(e+o),b+h+.019,cz+l*.61*(o-e)],
       [cx+l*e,b+h+l*.53,cz+l*o,1.2],[cx+l*.61*(e-o),b+h+.026,cz+l*.61*(o+e)],color,1.2)
    }
 }
 studio.mount(leaves,'leaf','The King’s blade · crown of anemones',92,false)
 studio.mount(knives,'gold','The King’s blade · tokens of fealty',83,true)
}
function standard(studio,y){
 const cloth=new Carving()
 const N=34,K=11
 function point(t,u){
   // Split tails, lost stitches and a pale selvage in the rolled edge.
   const q=t*(1-.221*(1-abs(2*u-1))+.019*sin(121*u))
   const a=-2.347-.51*u-.66*sin(5.573*q)-1.71*q-.92*u*q
   const h=8.675-5.27*q+.114*sin(u*7.8+q*9.1)
   const d=.092+.13*cos(9.38*u-q*15.1)+.54*sin(8.22*q)+.25*q
   const bright=1.28+.39*cos(10.13*u-10.7*q)
   return [...tilt(a,h,d),bright,u,q]
 }
 cloth.surface(0xa22627,K,N,(u,t,i,j)=>{
   const p=point(t,u)
   const c=i===1||i===K-1||j===N-2?brass:glaze(0x86212b,0xc23629,.4+.18*sin(j*.8+i*.53))
   return [p[0],p[1]+y,p[2],p[3],p[4],p[5],c]
 })
 const mesh=studio.mount(cloth,'cloth','The King’s blade · wind in the sash',153,false)
 const pos=mesh.geometry.attributes.position,rest=pos.array.slice()
 studio.flows.push((dt,t)=>{
   if(!mesh.visible)return
   for(let i=0;i<pos.count;i++){
     const v=cloth.uv[2*i+1],u=cloth.uv[2*i]
     const dy=sin(9*v-2.49*t+.56*u),f=v*v
     pos.array[3*i]=rest[3*i]+(.51*dy+.22*sin(15*v-5.13*t))*f
     pos.array[3*i+1]=rest[3*i+1]+.128*f*sin(13.6*v-3.2*t+.71*u)
     pos.array[3*i+2]=rest[3*i+2]+.378*f*cos(7*v-2.04*t+.54*u)
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
 })
}
export function makePlace({land,studio,nav}){
 const y=land.heightAt(x,z)
 const metal=new Carving(),detail=new Carving(),jewel=new Carving(),briars=new Carving()
 forge(metal,detail)
 hilt(metal,detail,jewel)
 bind(briars)
 favours(studio,land)
 standard(studio,y)
 const core=studio.material('sword-gem',{kind:'gold',side:2,hatch:.739,emissive:0x21676a,emissiveIntensity:.582})
 for(const [batch,brush,label,range,cast] of [[metal,'gold','the broken edge',264,true],[detail,'gold','pierced copper',257,true],
      [jewel,core,'the first tear',208,false],[briars,'leaf','thorn',90,false]]){
   const p=batch.p
   for(let i=0;i<p.length;i+=3){
     const [a,b,c]=tilt(p[i],p[i+1],p[i+2])
     p[i]=a;p[i+1]=y+b;p[i+2]=c
   }
   studio.mount(batch,brush,'The King’s blade · '+label,range,cast)
 }
 nav.trunk(x,z,2.15,3.64,y-1)
 for(let h=1.6;h<13;h+=1.25){
    const [a,b,c]=tilt(0,h,0)
    nav.trunk(a,c,.763,1.595,y+b-.611,true)
 }
 for(const f of [-1,1])for(let j=1;j<=4;j++){
    const [a,b,c]=tilt(f*.849*j,8.636-j*.179,0)
    nav.trunk(a,c,.55,1.84,y+b-.898,true)
 }
}
