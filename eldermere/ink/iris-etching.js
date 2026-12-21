import * as THREE from 'three'
import { seeded } from './nib.js'

// Unroll the iris from the pupillary edge to the limbus. One wrap is a
// full turn. Joining each branch to an existing junction leaves open
// crypts between pairs of cords. The three channels keep the raised body,
// edge of the cut and finer radial comb separate under changing light.
export function makeIris(seed) {
  const rnd = seeded(seed)
  const burr = seeded(seed+841)
  const sheet = document.createElement('canvas')
  const W = sheet.width = 2048, H = sheet.height = 512
  const g = sheet.getContext('2d', {alpha:false})
  g.fillStyle='#000'
  g.fillRect(0,0,W,H)
  g.globalCompositeOperation='lighter'
  g.lineCap=g.lineJoin='round'
  const {sin,cos,PI}=Math
  const turn=2*PI/W
  const count=57
  const step=W/count
  const stations=[-.158,.18,.485,.761,1.104]
  const pressure=[.56,.92,.75,.75]
  const rings=stations.map((h,k)=>Array.from({length:count},(_,i)=>({
    x:(i+.35*(k%2)+.84*(rnd()-.5))*step,
    y:H*(h+.245*(rnd()-.5))
  })))
  const node=(ring,index)=>{
    const {x,y}=ring[(index+count)%count]
    return {x:index<0?x-W:index>=count?x+W:x,y}
  }
  function trace(path,w,color,shift=0) {
    g.lineWidth=w
    g.strokeStyle=color
    for(const offset of path[0][0]<112?[0,W]:path[0][0]>W-112?[0,-W]:[0]) {
      g.beginPath()
      for(const [x,y] of path)g.lineTo(x+offset+shift,y)
      g.stroke()
    }
  }
  // A fold belongs to the whole sheet. Intersecting cords, their cut
  // edges and the returning hooks share a junction even across the seam.
  function fold(x,y) {
    const a=x*turn
    const bend=sin(9*a-y*.014)
    return x+(4.38+1.92*bend)*sin(18*a+y*.033+.86*bend)
             +1.91*sin(31*a-y*.057+.53*sin(7*a+y*.047))
  }
  function branch(a,b,tension,reach,phase,warp) {
    const path=[]
    const n=6+Math.floor((b.y-a.y)*.17)
    for(let j=0;j<=n;j++) {
      const t=j/n
      const y=a.y+t*(b.y-a.y)
      const seam=sin(PI*t)
      const x=a.x+t*t*(3-2*t)*(b.x-a.x)+seam*(reach+tension*sin(6*t+phase))
      path.push([fold(x,y)+warp*seam*(rnd()-.5),y])
    }
    return path
  }
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<count;i++) {
    const a=rings[k][i]
    const intensity=(.44+.77*rnd())*(.91+.173*sin(8*PI*i/count+1.37)-.131*cos(a.x*turn))
    const paths=k===0||rnd()>.32?2:1
    const first=rnd()<.32?1:0
    for(let q=0;q<paths;q++) {
      const side=(q+first)%2
      const b=node(rings[k+1],i+side*(k%2?1:-1))
      const phase=rnd()*PI*2
      const reach=(rnd()-.5)*(k===0?11:29)
      const tension=(k===0?3.1:6.3)*rnd()
      const path=branch(a,b,tension,reach,phase,2.34)
      const width=(.46+1.17*rnd())*(q ? .72 : 1)*pressure[k]
      g.globalAlpha=Math.min(1,intensity*(.74+.31*rnd()))
      trace(path,13*width,'#280001')
      trace(path,5.8*width,'#782606')
      trace(path,(2+1.87*rnd())*width,'#38aa19',1.77*width)
      if(rnd()<.65)trace(path,1.8*width,'#145f15',-3.72*width)
      if(rnd()>.28) {
        const clone=branch(a,b,tension*1.83,reach+(rnd()-.5)*28,phase+.96,1.97)
        trace(clone,2*width,'#295411')
      }
      // Split only part of a raised cord. The narrow far edge turns
      // behind the root, leaving a long dark, asymmetric crypt inside.
      if(k>=1&&q===0&&burr()<.77) {
        const spread=(burr()<.5?-1:1)*step*(.22+.46*burr())
        const lean=burr()-.5
        const lip=path.map(([x,y],j)=>{
          const t=j/(path.length-1)
          const cut=sin(PI*t)*(1+lean*(2*t-1))
          return [x+cut*(spread+1.27*sin(15*t+phase)),y+cut*8*lean]
        })
        trace(lip,5.6*width,'#4d0806')
        trace(lip,(1.62+.94*burr())*width,'#348c42',-1.23*width)
      }
    }
  }
  // Two families of hairpins curl back from the limbus. Some enclose a
  // second, shorter turn. The tips should die away at different radii.
  for(let i=0;i<count;i++) {
    if(rnd()<.083)continue
    const a=rings[3][i],b=node(rings[3],i+1)
    const tip=Math.max(a.y+21,b.y+21,H*(.881+.128*rnd()))
    const curl=(rnd()-.5)*34,twirl=1.7+2.2*rnd()
    const turns=burr()<.48?2:1
    for(let k=0;k<turns;k++) {
      const path=[]
      const height=tip-k*(17+32*burr())
      const swing=curl+(burr()-.5)*14*k
      for(let j=0;j<=28;j++) {
        const t=j/28,w=4*t*(1-t),root=a.y+t*(b.y-a.y)
        const x=a.x+t*(b.x-a.x)+w*(swing+twirl*sin(9*t+2.31*i)+k*12*(.5-t))
        const y=root+w*(height-root)
        path.push([fold(x,y)+w*(burr()-.5)*1.84,y])
      }
      g.globalAlpha=(.56+.44*burr())*(k ? .81 : 1)
      trace(path,k?4.6:6.8,'#600c07')
      trace(path,1.42+burr()*1.15,'#31a338',1.37)
      if(burr()<.77)trace(path,1.65,'#081f9c',-2.41)
    }
  }
  // Shorter ochre filaments turn beneath the largest green hooks.
  // They have their own spacing, so each dark pocket wears differently.
  const ribs=count*2+7
  for(let i=0;i<ribs;i++) {
    const x=W*(i+burr()*.77)/ribs,reach=6+12*burr()
    const bottom=.46+.21*burr(),top=.858+.15*burr()
    const curl=31*(burr()-.5),path=[]
    for(let j=0;j<=28;j++) {
      const t=j/28,w=sin(PI*t)
      const y=H*(bottom+.1*t+w*(top-bottom-.05))
      const u=x+t*reach+w*(curl+2.1*sin(13*t+i))
      path.push([fold(u,y)+burr()-.5,y])
    }
    g.globalAlpha=.34+.45*burr()
    trace(path,3.7,'#380416')
    trace(path,1.3+burr()*.83,'#24675c',.82)
  }
  // Fine strands disappear under the broad fibers then emerge closer
  // to the pupil. Vary their lengths so contraction never reveals a ring.
  for(let i=0;i<1387;i++) {
    const x=W*rnd(), y0=-.23+.93*rnd()**2, reach=rnd()*11.5
    const y1=Math.min(1.04,y0+.13+.59*rnd())
    const len=y1-y0
    const phase=rnd()*PI*2
    g.globalAlpha=(.36+.64*rnd())*(y0<.2 ? .78 : 1)
    const path=[]
    for(let j=0;j<=24;j++) {
      const t=j/24, h=y0+len*t
      const drift=reach*sin(h*10.6+phase)+5.2*sin(x*.046019+h*14.7)
      path.push([x+drift+2.81*sin(x*.107379-h*31.1)+.91*(rnd()-.5),h*H])
    }
    trace(path,.77+rnd()*1.61,rnd()<.23?'#0314c6':'#001781')
  }
  const texture=new THREE.CanvasTexture(sheet)
  texture.name='Radial fibers of the sleepless eye'
  texture.flipY=false
  texture.wrapS=THREE.RepeatWrapping
  texture.anisotropy=4
  return texture
}
