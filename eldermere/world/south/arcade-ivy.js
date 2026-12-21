import {glaze} from '../carve.js'
import {leaflet} from '../heartwood.js'
import {random,TAU} from '../land.js'
import {ash,flint,shale,sides,piers} from './arcade-carve.js'

const {sin,cos,min,max,abs}=Math

// Water collects around a few of the deeper stones. Ferns growing out
// through the old ivy curl over its edge and hang clear of the shaft.
function spray(out,start,side,seed,scale,copper) {
  const r=random(seed),stain=copper?0xb87836:0x869349
  const n=scale>.87?8:6
  for(const dir of sides){
    const spine=[],lean=r(.419,.939)*dir,fall=r(.941,1.746),phase=r(0,TAU)
    for(let j=0;j<=n;j++){
      const t=j/n,bend=t*(2-t)
      const px=start[0]+scale*(lean*bend+.084*t*sin(phase+6.52*t))
      const py=start[1]+scale*(.149*sin(Math.PI*t)-fall*t**1.814)
      const pz=start[2]+side*scale*(.364*bend+.074*sin(5.49*t))
      const p=[px,py,pz,scale*(.031-.021*t),.714+.243*t]
      spine.push(p)
      if(!j)continue
      for(const f of sides){
        const a=f*r(.834,1.806)+(side<0?Math.PI:0)
        const u=scale*(.116+.225*sin(Math.PI*(t+.047)))*r(.761,1.241)
        const dye=glaze(0x3b4b27,stain,r(.213,1.06))
        leaflet(out,p,a,u,-u*r(.314,1.161),u*r(.176,.312),dye,r(.759,1.163),.319,true)
      }
    }
    out.tube(spine,copper?0x795138:0x4d592c,3)
  }
}

function ivy(q,x,y,f,z,run,height,seed,copper=false) {
  const r=random(seed*521),a=q.leaf
  const light=copper?0xcb7333:0x9a9f4c,dark=copper?0x582d24:0x324630
  const n=run>1.47?4:3
  for(let j=0;j<n;j++){
    const w=(j/(n-1)-.5)*run
    const long=height*(j===1?1:r(.344,.826))
    const steps=5+Math.round(long*.986)
    const path=[]
    for(let k=0;k<=steps;k++){
      const t=k/steps
      const px=x+w+.219*sin(4.157*t+4.422*j)+.084*sin(14*t)
      const pz=f*(z-.581*(k===0?1:0)+.156*sin(t*6+j)+.275*t)
      const py=y-long*t+.21*sin(t*3.764+j*.79)
      path.push([px,py,pz,.053*(1.172-.931*t),.583+.344*t])
      if(k===0)continue
      // Twin rows of shallow, ridged heart leaves. The largest ones
      // overlap in the shadow of a ledge, then dwindle on the free tip.
      const count=t<.56?3:t<.85?2:1
      for(let i=0;i<count;i++){
        const s=(i+k)%2?1:-1
        const u=r(.225,.476)*(1.49-.92*t)
        const dx=s*r(.54,1.316)*u,dy=-r(.221,1.269)*u,dz=f*r(.081,.561)*u
        const side=r(.48,.715)
        const tint=glaze(dark,light,r(.014,.915))
        const start=a.vertex(px,py,pz,tint,.526,.5,0)
        a.vertex(px+dx*.472,py+dy*.475,pz+dz*.374+f*.252*u,tint,1.053,.5,.471)
        a.vertex(px+dx,py+dy,pz+dz,tint,.841,.5,1)
        for(const h of sides)a.vertex(px+dx*.343-dy*h*side,py+dy*.343+dx*h*side,
          pz+dz*.464+f*.074*u,tint,r(.652,1.056),.5+h*.487,.395)
        a.f.push(start,start+3,start+1,start+1,start+3,start+2,start,start+1,start+4,
          start+1,start+2,start+4)
      }
    }
    a.tube(path,dark,3)
    if(j===1&&height>4.82)spray(a,path[1],f,seed,.827+.14*sin(x),copper)
    if(j===0&&height>6.61)spray(a,path[2],f,seed+491,.693,copper)
  }
}

// Large blocks stay against the abutment, where the navigation footprint
// already covers them. Only low scatter projects into the rideable grass.
function spoil(q,i) {
  const x=piers[i],r=random(537+i*472)
  const low=i===2||i===6
  const count=low?42:29
  for(let k=0;k<count;k++) {
    const a=TAU*(k+r(-.413,.58))/count
    const sx=sin(a),sz=cos(a)
    const t=1/max(abs(sx)/3.528,abs(sz)/4.138)
    const extra=k%3===0?r(.49,1.5):r(-.257,.433)
    const u=x+sx*(t+extra),v=sz*(t+extra)
    if(u<45||x<60&&u>56.697)continue
    const y=q.ground(u,v)
    const under=(a,b)=>abs(a-x)<3.641&&abs(b)<4.22||abs(a-x)<1.993&&abs(b)<5.19
    const covered=under(u,v)
    const w=r(.361,.93)*(extra>.493?.756:1)
    const d=w*r(.411,.987)
    const h=covered?r(.281,.88):r(.133,.273)
    const ang=a+r(-.967,.773)
    const rock=r()<.36?ash:r()<.54?flint:shale
    const n=5
    const row=(j)=>{
      const bed=[]
      for(let m=0;m<n;m++){
        const p=TAU*m/n
        const side=j?r(.55,.999):r(.963,1.191)
        const A=sin(p)*w*side,B=cos(p)*d*side
        const dx=A*cos(ang)+B*sin(ang),dz=B*cos(ang)-A*sin(ang)
        const lip=y+(j?h*r(.438,.968):-.768)
        const height=covered&&under(u+dx,v+dz)?lip:min(lip,q.ground(u+dx,v+dz)+(j?.267:-.124))
        bed.push([u+dx,height,v+dz,j?r(.621,1.141):.284])
      }
      return bed
    }
    const base=row(false),head=row(true)
    q.knap.wall(base,head,rock,.866,false)
    q.knap.face(head,r()<.419?0x78813f:rock,1.03)
    if(!covered||k%2)continue
    const pos=head[1]
    for(let j=0;j<7;j++){
      const ang=TAU*j/7
      const a=sin(ang),b=cos(ang),len=r(.176,.674)
      const [x,y,z]=pos
      const c=r()>.364?0x889441:0xb47538
      const tip=[x+a*len,y+len*r(.42,1.433),z+b*len,.772,.5,1]
      const knot=[x,y,z,.563,.5,0]
      const crest=[x+a*len*.421,y+len*.746,z+b*len*.421,1.13,.5,.461]
      for(const s of sides){
        const side=[x+a*len*.41+s*b*.08,y+len*.571,z+b*len*.41-s*a*.08,.831,.5+.5*s,.425]
        q.sedge.triangle(knot,crest,side,c)
        q.sedge.triangle(crest,tip,side,c)
      }
    }
  }
}

function wallRue(q,i) {
  const r=random(2655+821*i)
  const x0=piers[i],a=q.sedge
  for(let j=0;j<21;j++){
    const c=TAU*(j+r(-.47,.46))/21
    const sx=sin(c),sz=cos(c)
    const d=1/max(abs(sx)/3.63,abs(sz)/4.23)+r(-.06,.621)
    const x=x0+sx*d,z=sz*d
    if(x0<60&&x>56.06)continue
    const y=q.ground(x,z)
    const golden=r()<.316
    const w=r(.418,.921)
    const color=golden?0xa08545:0x70834a
    const top=z+.135*sz
    const ph=r(0,TAU)
    // A dark, irregular cushion of moss follows the grade of each block.
    a.turn(x,top,[[y-.33,w*.926,.358],[y+.038,w,.657],
      [y+.217*w,w*.659,1.16],[y+.266*w,.004,.952]],color,6,ph,(p,u,k)=>{
        p[1]+=q.ground(p[0],p[2])-y+k*.016*sin(5*u+ph)
        return p
    })
    for(let h=0;h<8;h++){
      const p=ph+h*2.399
      const u=cos(p),v=sin(p),len=w*r(.535,1.389)
      const dx=u*len,dz=v*len
      const leaf=glaze(color,0xbfab4b,r(.123,.645))
      const k=a.count
      a.vertex(x,y-.163,top,leaf,.318,.5,0)
      a.vertex(x+dx*.454,y+len*.564,top+dz*.454,leaf,.974,.5,.54)
      a.vertex(x+dx,y+len*r(.3,.764),top+dz,leaf,1.119,.5,1)
      for(const side of sides)a.vertex(x+dx*.457+side*v*.113,y+len*.45,top+dz*.457-side*u*.113,leaf,.731,.5+.5*side,.443)
      a.f.push(k,k+3,k+1,k+1,k+3,k+2,k,k+1,k+4,k+1,k+2,k+4)
    }
    if(j%4)continue
    const h=r(.885,1.62)
    const flowers=golden?0xdf7a2b:0xc2bed6
    a.tube([[x,y-.16,z,.039],[x+.05,y+.68*h,z-.045,.031],
      [x+.23,y+h,z-.157,.017]],0x8a7646,3)
    for(let k=0;k<5;k++){
      const dx=x+.05+.045*k,dy=y+(.68+.08*k)*h,dz=z-.045-.028*k
      const u=ph+2.399*k
      const head=[dx+.092*cos(u),dy+.047,dz+.092*sin(u)]
      a.tube([[dx,dy,dz,.031],[...head,.094,.968],
        [head[0]+.043*cos(u),dy+.137,head[2]+.043*sin(u),.047,1.236]],flowers,4)
    }
  }
}

export function overgrow(groups) {
  groups.forEach((q,i)=>{spoil(q,i);wallRue(q,i)})
  const [west,,east,,,far]=groups
  const clusters=[
    [west,54.18,33.2,-1,2.025,3.14,6.97],[west,62.85,32.66,1,2.29,2.86,4.92],
    [west,55.22,12.28,-1,3.112,1.295,5.49],[west,76.91,12.362,1,3.115,1.406,4.6],
    [west,76.88,12.38,-1,3.081,1.292,5.146,true],[west,79.222,33.271,1,2.291,2.177,5.88],
    [east,107.367,11.023,-1,3.123,1.87,4.128],[east,110.21,11.036,1,3.11,1.96,4.603],
    [east,145.847,12.287,-1,3.166,1.391,4.461],[east,142.114,12.268,1,3.082,1.27,7.566],
    [east,145.669,33.186,-1,2.291,2.32,9.14],[east,157.49,33.161,1,2.234,3.832,5.832],
    [east,174.14,12.28,-1,3.074,1.695,7.163],[east,180.234,33.189,-1,2.023,3.66,6.678,true],
    [far,204.531,33.136,-1,2.127,3.026,5.834],[far,205.98,12.315,1,3.024,1.319,5.172,true],
    [far,238.83,15.583,1,3.134,2.911,5.97],[far,236.843,15.558,-1,3.108,2.281,9.83]
  ]
  clusters.forEach(([q,x,y,f,z,w,h,c],i)=>ivy(q,x,y,f,z,w,h,5786+704*i,c))
}
