import * as THREE from 'three'
import { seeded } from './nib.js'

// Two banks in the gap above the forest. Work in milliradians on the
// same dome as the moon. The front of each billow hides the one behind,
// including its lit rim. Smaller curls grow on the exposed surface.
export function makeThunderheads(seed) {
  const W=800, H=1024
  const rand=seeded(seed)
  const data=new Uint8Array(4*W*H)
  const depth=new Float32Array(W*H)
  const {floor,ceil,min,max,sin,cos,sqrt}=Math

  // Save direct light, pressure at the limb, elevation and a curved
  // stroke coordinate. The shader can move and recut the cloud without
  // evaluating the full hierarchy of lobes on each frame.
  function roll(x,y,z,w,h,strength,tier=2,parent=1) {
    const sign=y>390?-1:1
    const slope=(rand()-.64)*.47
    const x0=(x+240)*2, y0=(y-112)*2
    const left=max(0,floor(x0-w*2)),right=min(W-1,ceil(x0+w*2))
    const bottom=max(0,floor(y0-2*h-w)),top=min(H-1,ceil(y0+2*h+w))
    const thick=.48*(w+h)
    const scatter=tier===2 ? 0 : tier===1 ? .138 : .265
    for(let j=bottom;j<=top;j++)for(let i=left;i<=right;i++) {
      const u=(i-x0)*.5/w
      const v=((j-y0)*.5-u*w*slope)/h
      const q=1-u*u-v*v
      if(q<=0)continue
      const face=sqrt(q)
      const d=z+thick*face, at=i+j*W
      if(depth[at]>=d)continue
      depth[at]=d
      const n=.47*u+.883*v*sign
      const exposure=max(0,n+.058*face)
      const light=exposure*(.39+.61*parent-scatter)+scatter*parent
      // A grazing light catches the thin, translucent rim first.
      const edge=max(0,1-1.57*face)
      data[at*4]=min(255,strength*255*light)
      data[at*4+1]=min(255,strength*255*edge*max(0,.087+light))
      data[at*4+2]=min(255,d*1.46)
      data[at*4+3]=min(255,max(0,126+thick*2.31*(n-.41*face)))
    }
    if(tier===0)return
    const count=tier===2?10:5
    for(let i=0;i<count;i++) {
      const a=6.2831853*(i+rand()*.94)/count
      const r=.58+.343*rand()
      const u=r*cos(a), v=r*sin(a)
      const scale=.147+.225*rand()
      const surface=sqrt(1-r*r)
      const location=z+thick*(surface-scale*(.36+.58*rand()))
      const light=min(1,max(.0,.32+.48*u+.938*v*sign))
      roll(x+w*u,y+h*v+w*u*slope,location,w*scale,h*scale*(.76+.49*rand()),
           strength*(.79+.35*rand()),tier-1,light)
    }
  }
  // The column rises to the left of the moon. Smaller heads along the
  // slope turn towards it, and a low, nearly black bank cuts across them.
  roll(-142,204,13,56,48,.61)
  roll(-107,237,16,38,39,.94)
  roll(-131,283,26,12,13,.8)
  roll(-114,267,24,22,20,.93)
  roll(-95,256,24,24,30,1)
  roll(-84,264,33,10,12,1)
  roll(-64,231,19,13,19,.91)
  roll(-46,214,13,21,17,.84)
  roll(-15,200,11,23,20,.95)
  roll(14,183,11,31,18,.69)
  roll(45,172,8,27,14,.61)
  roll(73,159,9,19,14,.41)
  roll(-131,253,49,22,15,.65)
  roll(-103,246,55,17,17,1)
  roll(-93,223,61,24,29,1)
  roll(-143,231,57,24,26,.69)
  roll(-121,227,74,21,20,.92)
  roll(-68,209,51,17,18,.84)
  roll(-43,204,51,20,18,.84)
  roll(-25,193,56,26,21,.85)
  roll(-101,200,87,18,23,1)
  roll(-126,193,94,36,43,.81)
  roll(-109,194,108,27,24,.83)
  roll(-82,181,91,17,19,.59)
  roll(-57,182,74,17,18,.91)
  roll(-31,172,79,26,28,.82)
  roll(-6,186,74,23,22,.96)
  roll(16,175,63,22,21,.61)
  roll(-131,169,125,23,34,.32)
  roll(-102,150,126,25,28,.26)
  roll(-56,149,103,29,34,.37)
  // Last reflected light on the underside of the upper deck.
  roll(-188,451,9,28,21,.29)
  roll(-156,458,17,32,28,.47)
  roll(-136,452,33,31,24,.72)
  roll(-111,464,31,21,23,.57)
  roll(-89,486,26,26,32,.58)
  roll(-77,478,41,22,22,.93)
  roll(-55,494,44,19,23,.34)
  roll(25,535,7,27,25,.32)
  roll(48,529,13,18,23,.49)
  roll(72,542,19,25,18,.37)
  roll(94,530,29,18,14,.69)

  // Trace towards the light on the front surface. Keep narrow valleys
  // between swells dark, with a little scattered light on their lips.
  for(let j=16;j<H-16;j++)for(let i=0;i<W-9;i++) {
    const at=i+j*W
    const d=depth[at]
    if(!d)continue
    const up=j<558?W:-W
    const ridge=max((depth[at+2*up+1]-d)*.88,(depth[at+6*up+3]-d)*.3,
                    (depth[at+16*up+8]-d)*.112)
    const visible=1-min(.83,max(0,ridge-.24)*.81)
    data[at*4]*=visible
    data[at*4+1]*=.53+.47*visible
  }
  const map=new THREE.DataTexture(data,W,H)
  map.name='Thunderheads above the forest'
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// An elevation map of overlapping lobes. Each visible point stores cover,
// sun exposure, relief and the bright edge of the fold. Sample it at two
// distances with independent motion and finer, evolving wind distortion.
export function makeCloudRelief(seed) {
  const rand=seeded(seed)
  const W=3072, H=480, turn=Math.PI*2
  const resolution=W/turn
  const depth=new Float32Array(W*H)
  const data=new Uint8Array(W*H*4)
  const {floor,ceil,min,max,sin,cos,sqrt}=Math

  function puff(x,y,z,width,height,tilt) {
    x=x*resolution
    y=y*resolution+38
    const rx=width*resolution, ry=height*resolution
    const rz=.84*ry
    const lo=floor(x-rx),hi=ceil(x+rx)
    const bottom=max(0,floor(y-ry-rx*Math.abs(tilt)))
    const top=min(H-1,ceil(y+ry+rx*Math.abs(tilt)))
    for(let j=bottom;j<=top;j++)for(let i=lo;i<=hi;i++) {
      const u=(i-x)/rx, v=(j-y-(i-x)*tilt)/ry
      const h=1-u*u-v*v
      if(h<=0)continue
      const at=(i+W)%W+W*j
      const facing=sqrt(h)
      const level=z*resolution+facing*rz
      if(depth[at]>=level)continue
      depth[at]=level
      const idx=4*at
      const sun=max(0,.304*u+.937*v+.138*facing)
      data[idx]=255
      data[idx+1]=min(255,255*sun)
      data[idx+2]=min(255,level*5.4)
      data[idx+3]=min(255,255*max(0,1-facing*1.72)*(.28+.72*sun))
    }
  }
  function bank(x,y,span,rise,slope,n) {
    const phase=rand()*turn
    const contrast=rand()*.39+.61
    for(let j=0;j<n;j++) {
      const t=(j+rand()*.8)/n
      const h=rise*(.31+.69*sin(Math.PI*t))*(.59+.53*rand())
      const r=h*(1.17+.89*rand())
      const px=x+span*t
      const py=y+slope*span*t+rise*(.31*sin(t*9+phase)+.45*(rand()-.5))
      const depth=.012+contrast*h*rand()
      puff(px,py,depth,r,h,slope)
      // Foreshortened curls buckle across the outer surface. A second
      // tier catches a thin thread of sun above the main bank.
      for(let k=0;k<9;k++) {
        const a=turn*(k+.96*rand())/9
        const scale=.21+.38*rand()
        const rx=px+.831*r*cos(a)
        const ry=py+.7*h*sin(a)+slope*(rx-px)
        puff(rx,ry,depth+h*(.14+rand()*.58),r*scale,h*scale,slope*.76)
        for(let m=0;m<3;m++) {
          const delta=(m-1+rand()-.5)*.72
          const scale2=scale*(.22+.46*rand())
          puff(rx+r*scale*delta,ry+h*scale*(.31+rand()*.49)+delta*slope*r*scale,
               depth+h*(.31+.38*rand()),r*scale2,h*scale2,slope)
        }
      }
    }
  }

  // Sloping bands curl back into the long horizontal light above the pass.
  bank(-.31,.49,.47,.051,-.394,16)
  bank(-.2,.329,.239,.021,-.19,10)
  bank(.083,.645,.221,.03,-.33,9)
  bank(.301,.52,.053,.011,-.42,4)
  bank(.361,.545,.203,.026,-.19,10)
  bank(.524,.491,.358,.039,-.322,13)
  bank(.63,.382,.235,.024,-.20,8)
  bank(.386,.254,.377,.023,.07,14)
  bank(.26,.304,.097,.011,-.34,6)
  for(let i=0;i<47;i++) {
    const x=.88+(turn-1.36)*rand()
    const width=.094+.35*rand()
    bank(x,.23+.50*rand(),width,(.015+rand()*.05)*(.72+.99*width),
         -.36+rand()*.55,5+floor(rand()*12))
  }
  for(let i=0;i<19;i++) {
    bank(turn*rand(),.668+.153*rand(),.133+.38*rand(),.041+.017*rand(),-.23+.211*rand(),9)
    bank(turn*rand(),.129+.062*rand(),.081+.21*rand(),.009+.015*rand(),-.07+.081*rand(),7)
  }
  bank(.273,.286,.186,.015,-.148,10)
  bank(.384,.392,.143,.014,-.229,6)
  bank(.641,.362,.166,.013,-.103,8)
  bank(.424,.212,.217,.011,-.052,8)
  bank(.386,.23,.094,.008,-.094,7)
  bank(.48,.561,.117,.018,-.279,5)
  // Occlusion where one curl crosses another in the low evening light.
  for(let y=0;y<H-17;y++)for(let x=0;x<W;x++) {
    const i=y*W+x
    if(!depth[i])continue
    const slope=max(0,
      (depth[(y+3)*W+(x+1)%W]-depth[i])/3,
      (depth[(y+7)*W+(x+2)%W]-depth[i])/7,
      (depth[(y+16)*W+(x+5)%W]-depth[i])/16)
    data[4*i+1]*=1-min(.78,max(0,slope-.152)*1.12)
  }
  const map=new THREE.DataTexture(data,W,H)
  map.name='Wind and light on the cloud banks'
  map.wrapS=THREE.RepeatWrapping
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
