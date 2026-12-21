import {Carving} from '../carve.js'
import {mix,random,smooth,noise,TAU} from '../land.js'
import {archPoint} from '../masonry.js'
import {cutPilgrims} from './threshold-keepers.js'
import {overgrow} from './threshold-thorn.js'
import {bindBanks} from './threshold-bank.js'

const {sin,cos,hypot,min,abs,PI}=Math
const sides=[-1,1]
const limestone=0xb19b78, ash=0x9c8975, wet=0x746a56, soot=0x403931
const bronze=0x70593a, rim=0xc7944d, green=0x557565
const spring=8.21, span=5.86, rise=8.34
// All the masonry is laid out from the centre of the threshold. Translate
// the arrays just once, before the studio gathers bounds and projects ink.
export function makePlace({studio,land,nav,dress,camera}) {
  const z0=41, y0=land.heightAt(0,z0)
  const grade=(x,z)=>land.heightAt(x,z0+z)-y0
  const block=(x,y,z,w,h,d,pass=false)=>nav.block(x,z0+z,w,d,h,y0+y,pass)
  const stump=(x,y,z,r,h,pass=false)=>nav.trunk(x,z0+z,r,h,y0+y,pass)
  const marks={}
  const batch=(key,what,brush,range,cast=true)=>{
    marks[key]={shape:new Carving(),what,brush,range,cast}
    return marks[key].shape
  }
  const kit={
    grade,block,stump,curve,
    wall:batch('wall','the pierced gateway','ashlar',445),
    rib:batch('moulding','reeded archivolts','stonework',198),
    chip:batch('chip','eroded crocket leaves','stonework',89,false),
    keep:batch('keep','the four penitents','stonework',221),
    veil:batch('veil','stone shrouds','stonework',91,false),
    metal:batch('copper','the cracked bell','gold',253),
    fine:batch('fine','the reliquary cages','gold',91,false),
    amber:batch('amber','watch lights','threshold-glass',157,false),
    bole:batch('bole','the blackthorn','wood',263),
    knot:batch('knot','a hundred years of briars','wood',91,false),
    moss:batch('moss','spleenwort and wall rue','leaf',123,false),
    weed:batch('weed','unfurling croziers','grass',49,false)
  }
  const lights=studio.material('threshold-glass',{kind:'gold',hatch:.58,emissive:0xff922a,emissiveIntensity:.68,side:2})
  if(camera)studio.flows.push((_,t)=>{
    if(abs(camera.position.z-z0)<77&&abs(camera.position.x)<68)
      lights.emissiveIntensity=.7+.075*sin(t*3.79)+.046*cos(t*7.1+.39)+.023*sin(t*12.4)
  })
  build(kit)
  cutPilgrims(kit)
  overgrow(kit)
  bindBanks(kit,z0)
  for(const {shape,brush,what,range,cast} of Object.values(marks)){
    if(!shape.count)continue
    const p=shape.p,c=shape.c
    const stone=brush==='stonework'||brush==='ashlar'
    const bank=shape===kit.chip||shape===kit.knot||shape===kit.weed
    let reach=0
    for(let i=0;i<p.length;i+=3){
      if(stone){
        // Rain and copper leave vertical green runs below the carved lips.
        // Work in local coordinates to keep the stain across mortar seams.
        const x=p[i],y=p[i+1],z=p[i+2]
        const low=smooth(3.3,.08,y)
        const drip=smooth(.48,.881,noise(x*3.02+z*2.16,y*.298+z*.53,411))
        const moss=drip*(.33+.43*low)+low*.18
        c[i]*=1-.68*moss
        c[i+1]*=1-.17*moss
        c[i+2]*=1-.3*moss
      }
      if(bank)reach=Math.max(reach,p[i]**2+p[i+1]**2+(p[i+2]-2)**2)
      p[i+1]+=y0;p[i+2]+=z0
    }
    const name='The Toll of Thorns · '+what
    if(brush==='ashlar')dress(shape,name,range,cast,.215)
    else{
      const mesh=studio.mount(shape,brush,name,range,cast)
      // These long, low beds share a buffer with smaller details high on
      // the arch. Centre the enclosing sphere near the soil and retain
      // the farthest vertex plus twice the maximum blade displacement.
      if(bank&&mesh?.geometry?.boundingSphere){
        const sphere=mesh.geometry.boundingSphere
        sphere.center.set(0,y0,z0+2)
        sphere.radius=Math.sqrt(reach)+.18
      }
    }
  }
}

function curve(s,d,t) {
  const [x,y]=archPoint(span+d,rise+d*1.18,t)
  return [s*x,y+spring]
}

function build({wall,rib,chip,metal,fine,grade,block,stump}) {
  const rnd=random(19293)
  // Worn voussoirs. The recessed arrises are continuous around all four
  // corners, even where the bed joint tilts through a change of section.
  function hewn(out,xy,z,d,stone,shade=1,wear=.041){
    const back=z-.5*d,face=z+.5*d
    const path=[]
    for(let i=0;i<4;i++){
      const a=xy[i],b=xy[(i+1)%4]
      const p=min(.2,wear/hypot(a[0]-b[0],a[1]-b[1]))
      for(const f of [p*rnd(.52,1.59),1-p*rnd(.49,1.76)])
        path.push([mix(a[0],b[0],f),mix(a[1],b[1],f)])
    }
    const lum=shade*rnd(.81,1.084)
    const lines=path.map(([x,y])=>[x,y,back+wear,rnd(.71,.88)])
    const top=path.map(([x,y])=>[x,y,face-wear,rnd(.78,.99)])
    out.wall(lines,top,stone,lum,false)
    for(const f of sides){
      const lip=f>0?top:lines
      const bed=path.map(([x,y],i)=>{
        const a=path[(i+7)%8],b=path[(i+1)%8]
        const dx=b[0]-a[0],dy=b[1]-a[1],k=wear*rnd(.5,1.51)/hypot(dx,dy)
        return [x-dy*k,y+dx*k,(f>0?face:back)+rnd(-.28,.28)*wear,rnd(.84,1.14)]
      })
      if(f>0)out.wall(lip,bed,stone,lum,false)
      else out.wall(bed,lip,stone,lum,false)
      out.face(bed,stone,lum,f<0)
    }
  }
  function ashlar(x,y,z,w,h,d,tone=ash,lum=1,u=.043){
    const a=x-w*.5,b=x+w*.5
    hewn(wall,[[a,y],[b,y],[b,y+h],[a,y+h]],z,d,tone,lum,u)
  }
  function annulet(x,y,z,r,k=1){
    rib.turn(x,z,[[y-.23*k,r*.85,.64],[y-.102*k,r,.99],[y-.052*k,r,.79],
      [y-.037*k,r*.87,.48],[y+.011*k,r*.87,.63],[y+.04*k,r*1.12,.92],
      [y+.13*k,r*1.12,1.08],[y+.19*k,r*.72,.62]],limestone,9,.12)
  }
  for(const s of sides){
    // Compound piers. A deeply cut corner remains exposed on the
    // approach, below the two processions of blind arches.
    const x=s*7.39
    for(let i=0;i<11;i++){
      const y=-.69+i*.797
      const t=rnd(-.42,.42)
      for(const q of sides){
        const w=1.59+t*q
        ashlar(x+q*(1.594-w*.5),y,0,w,.793,rnd(4.13,4.25),i<3?wet:ash,.94)
      }
    }
    for(const [y,h,w,d,c] of [[-.54,1.31,4.11,5.17,wet],[.77,.23,3.85,4.93,ash],[1,.27,3.69,4.8,limestone],
      [7.55,.23,3.58,4.48,wet],[7.78,.14,3.68,4.63,limestone],[7.93,.29,4.12,4.92,ash]])
      ashlar(x,y,0,w,h,d,c)
    block(x,-.82,0,4,10.2,5.06)
    for(const f of sides){
      for(const [u,v,r] of [[5.82,.52,.282],[5.96,1.46,.184],[6.07,1.87,.338],[6.55,2.1,.188],
        [7,2.09,.249],[8.27,2.14,.24],[8.67,1.95,.218]]){
        const a=s*u,b=f*v
        rib.turn(a,b,[[.86,r*1.23,.56],[1.41,r*1.33,.84],[1.6,r,.72],
          [3.91,r*1.012,.82],[6.94,r*.901,1],[7.34,r*1.26,.73],[7.82,r*1.42,.81]],rnd()<.5?wet:ash,9,.31)
        annulet(a,1.55,b,r*1.29,.83)
        annulet(a,7.48,b,r*1.35)
        for(let n=0;n<3;n++){
          const h=2.8+1.49*n+rnd(-.16,.16)
          chip.turn(a,b,[[h-.021,r*.989,.76],[h,r*1.016,.38],[h+.043,r*.983,.85]],soot,7)
        }
      }
    }
    // The vault is three courses thick, with a deep shadow line behind
    // each raised rib. No horizontal lintel across the view of the moor.
    for(let j=0;j<3;j++){
      const a=[0,.71,1.69,2.61][j],b=[.71,1.69,2.61][j]
      const n=[16,19,21][j]
      for(let i=0;i<n;i++){
        if(j===2&&s===1&&(i===11||i===12||i===13))continue
        const l=i/n,h=(i+1)/n
        const jag=j===2&&s===1&&i>9&&i<16?.46:0
        const pts=[curve(s,a,l),curve(s,b-jag*rnd(0,1),l),curve(s,b-jag*rnd(0,1),h),curve(s,a,h)]
        hewn(wall,s>0?pts:pts.reverse(),0,[3.06,3.76,4.23][j]+rnd(-.098,.132),
          j===1?wet:j===2?ash:limestone,j===1?.85:1,rnd(.028,.065))
      }
    }
    for(const f of sides)for(const [d,z,r,c] of [
      [.01,.46,.131,ash],[.044,1.44,.168,limestone],[.49,1.58,.079,limestone],
      [.84,1.89,.184,ash],[1.57,1.91,.082,wet],[1.74,2.102,.112,limestone],
      [2.36,2.17,.208,ash],[2.641,2.047,.073,wet]]){
      const runs=d>1.71&&s===1?[[0,12],[20,28]]:[[0,28]]
      for(const [a,b] of runs){
        const path=[]
        for(let i=a;i<=b;i++)path.push([...curve(s,d,i/28),z*f,r*rnd(.967,1.047),rnd(.88,1.12)])
        rib.tube(path,c,r>.14?8:6,1)
      }
    }
    // A raised foliate frieze alternating dark cuts and pale buds.
    for(const f of sides)for(let i=0;i<19;i++){
      if(s>0&&i>8&&i<14)continue
      const t=(i+.52)/19
      const at=(d,dt,z,r)=>[...curve(s,d,t+dt/19),z*f,r]
      chip.tube([at(1.95,-.44,2.11,.035),at(2.17,-.11,2.27,.087),at(1.98,.26,2.22,.086),at(2.13,.46,2.195,.002)],limestone,5,.98)
      chip.tube([at(2.06,-.01,2.184,.066),at(2.272,.154,2.185,.044),at(2.31,.279,2.128,.002)],ash,4,.86)
    }
    block(s*4.5,spring+2.1,0,2.96,6.3,4.36,true)
    // The outer courses fall away to a root-filled flying buttress.
    for(const f of sides){
      const anchor=13.39*s
      const h=grade(anchor,.47*f)
      const top=13.9+(s>0?-.31:1.23)
      const base=h-2.26
      for(let i=0;i<6;i++){
        const y=mix(base,top,i/6),w=mix(2.24,1.33,i/6)
        ashlar(anchor,y,f*.944,w,(top-base)/6,1.878,i<3?wet:ash)
      }
      // Two coping stones meet over the buttress. The old upper faces
      // overlapped across a 14 cm band visible during the flight.
      ashlar(anchor,top,f*.972,1.78,.306,1.932,limestone)
      block(anchor,base,.95*f,2.12,top-base+.37,1.9)
      const flying=(t,o)=>{
        const a=t*PI*.473
        return [s*(8.21+5.43*sin(a)),13.86-4.8*(1-cos(a))+1.38*o]
      }
      for(let j=0;j<11;j++){
        if(f===-1&&s<0&&j>3&&j<9)continue
        const t=j/11,k=(j+1)/11
        const q=[flying(t,0),flying(k,0),flying(k,1),flying(t,1)]
        hewn(wall,s>0?q:q.reverse(),f*1.11,1.15,j%3?ash:wet,.97)
      }
      for(const o of [.06,.85]){
        const p=[]
        for(let i=0;i<=17;i++){
          if(f===-1&&s<0&&i>6)break
          p.push([...flying(i/17,o),f*1.7,.143])
        }
        rib.tube(p,o>.5?wet:limestone,7)
      }
      // Slender remnants either side of the original cusp.
      const height=(s<0?14.96:15.6)+(f===-1?(s<0?-.28:.93):0)
      for(let i=0;i<8;i++){
        const t=i/8,y=mix(spring,height,t)
        ashlar(s*(8.66-.21*t),y,f*1.34,1.49-.35*t,(height-spring)/8,1.81,i>6?wet:ash,.9)
      }
      if(height>15.45){
        ashlar(s*8.45,height,f*1.34,1.414,.31,2.042,limestone)
        rib.turn(s*8.45,f*1.34,[[height+.27,.703,.69],[height+.86,.643],[height+1,.714,.68],[height+1.28,.493],
          [height+4.8,.089,.96,-.13*s],[height+5.05,.016,.63,-.13*s]],wet,7,.23)
        annulet(s*8.45,height+.94,f*1.34,.643,.8)
      }
      for(const [a,w] of [[7.86,.16],[8.91,.119]]){
        const h=height+(a>8?-.82:.21)
        rib.turn(s*a,f*2.177,[[spring,w*1.56,.67],[spring+.4,w],[h-.28,w*.852],[h,w*1.55,.77],[h+.24,w,.9],[h+.44,.02]],limestone,7,.317)
      }
      block(s*8.45,spring,f*1.29,1.53,height-spring,1.92,true)
      block(s*11.38,grade(11.38*s,f*1.24)+4.1,f*1.24,4.3,5.8,1.35,true)
    }
    // Recessed webbing behind the two lateral arches.
    for(let j=0;j<4;j++){
      const t=j*.082,a=curve(s,2.16,t),b=curve(s,2.16,t+.082)
      const q=[a,[s*8.54,a[1]],[s*8.54,b[1]],b]
      hewn(wall,s>0?q:q.reverse(),0,2.749,wet,.84,.027)
    }
  }
  block(0,spring+5.146,0,6.1,8.9,4.42,true)
  // The keystone grips the openwork oculus, under which a toll bell once
  // marked the last inhabited road.
  const tip=spring+rise
  hewn(wall,[[-.38,tip-.43],[.38,tip-.43],[.84,tip+3.46],[-.84,tip+3.46]],0,4.66,ash,1.07,.116)
  const wheel=tip+5.03
  for(const f of sides){
    const c=f*.347
    const arc=(a,r,d,b)=>[sin(a)*r,wheel+cos(a)*r,c+f*d,b]
    for(const [rad,w,d] of [[2.06,.223,0],[1.749,.084,.132],[.521,.146,.006]]){
      const line=[]
      for(let i=rad>1?12:0;i<=(rad>1?51:47);i++)line.push(arc(i*TAU/47,rad,d,w))
      rib.tube(line,rad>1.8?ash:limestone,8)
    }
    if(f>0)for(let i=0;i<10;i++){
      if(i===1||i===2)continue
      const a=TAU*i/10
      for(const s of sides)rib.tube([arc(a,.47,-.32,.108),arc(a+.19*s,1.01,-.271,.098),
        arc(a+.232*s,1.42,-.268,.093),arc(a,1.81,-.193,.107)],wet,6)
      metal.rod(arc(a,.49,-.341),arc(a,1.74,-.313),.039,bronze,5,.061)
    }
    for(const s of sides){
      const pts=[[s*.18,tip+.13,c,.226],[s*1.46,tip+2.09,c,.243],
        [s*2.197,tip+2.96,c,.192],[s*2.198,tip+4.03,c,.125],[s*1.887,tip+4.67,c,.046]]
      rib.tube(pts,ash,8)
    }
  }
  for(const [r,n] of [[2.09,38],[.544,16]]){
    const t=r>1?1.61:0,k=r>1?TAU+.535:TAU
    rib.surface(wet,n,1,(u,v)=>[r*sin(mix(t,k,u)),wheel+r*cos(mix(t,k,u)),(v-.5)*.71])
    rib.surface(ash,n,1,(u,v)=>[(r-.16)*sin(mix(t,k,u)),wheel+(r-.16)*cos(mix(t,k,u)),(v-.5)*.71],true)
  }
  const y=tip-4.52
  metal.turn(0,0,[[y+.96,.344,.24],[y+.33,.577,.28],[y,.951,.35],
    [y,1.06,.88],[y+.088,1.051],[y+.192,.957,.64],[y+.27,.877,.92],
    [y+.624,.663],[y+1.43,.529],[y+1.612,.494],[y+1.764,.334],[y+1.821,.117]],
    green,24,.05,(p,a,j)=>{p[3]*=.86+.1*sin(8*a+1)+.075*cos(a*5+j*.38);return p})
  for(const [a,r,w] of [[.078,1.03,.057],[.31,.86,.04],[1.367,.54,.029],[1.504,.518,.02]]){
    const ps=[]
    for(let i=0;i<=24;i++)ps.push([r*cos(TAU*i/24),y+a,r*sin(TAU*i/24),w])
    fine.tube(ps,rim,5)
  }
  metal.turn(0,0,[[y-.413,.009],[y-.321,.145],[y-.212,.173],[y-.079,.068],[y+1.078,.079]],bronze)
  metal.rod([0,y+1.69,0],[0,tip-.25,0],.132,bronze,9)
  for(let j=0;j<5;j++){
    const v=y+1.82+j*.455
    const path=[]
    for(let i=0;i<=12;i++){
      const a=TAU*i/12,p=.236*sin(a)
      path.push([j%2?p:0,v+.367*cos(a),j%2?0:p,.068])
    }
    metal.tube(path,j%2?bronze:rim,6)
  }
  // The maker's sun is repeated on the skirt in chased metal. A deep
  // hairline follows the flare of the casting to the lip.
  for(let i=0;i<14;i++){
    const a=(i+.5)*TAU/14
    const polar=(d,h,r,w)=>[r*sin(a+d),y+h,r*cos(a+d),w]
    for(const f of sides){
      const path=[polar(0,.392,.798,.011),polar(f*.116,.548,.723,.023),
        polar(f*.134,.711,.673,.02),polar(f*.071,.831,.652,.019),
        polar(0,.841,.646,.013)]
      fine.tube(path,i%2===0?bronze:rim,4)
    }
    fine.tube([polar(0,1.073,.602,.039),polar(0,1.139,.589,.051),
      polar(0,1.249,.566,.016)],rim,5)
  }
  for(const f of sides){
    const xy=(x,h,r,w)=>[x,y+h,f*r,w]
    fine.tube([xy(.23,.016,1.041,.021),xy(.281,.12,.965,.027),xy(.143,.26,.891,.019),
      xy(.121,.351,.827,.017),xy(.046,.517,.738,.013),xy(.107,.82,.658,.002)],soot,4)
    // A solar disc set into each face of the keystone.
    const middle=tip+1.201,z=f*2.326
    for(const [r,w] of [[.441,.066],[.293,.022]]){
      const p=[]
      for(let i=0;i<=18;i++)p.push([sin(i*TAU/18)*r,middle+cos(i*TAU/18)*r,z,.96*w])
      fine.tube(p,r<.4?bronze:rim,6)
    }
    for(let i=0;i<12;i++){
      const a=TAU*(i+.5)/12
      const q=(r,d,w)=>[sin(a+d)*r,middle+cos(a+d)*r,z+f*.031,w]
      fine.tube([q(.137,-.07,.021),q(.277,.12,.047),q(.456,.07,.029),q(.573,.019,.003)],green,5)
    }
  }
  stump(0,y-.44,0,1.022,5.4,true)
}
