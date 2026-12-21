import {Carving,glaze} from '../carve.js'
import {PI,TAU,random} from '../land.js'
import {leaflet,skinPoint} from '../heartwood.js'

const {cos,sin,hypot,min,max}=Math

// A duff bank and the ragged remnants of the trees that once stood
// above it. Every cut has its own aspect, split and length of standing wood.
const banks=[
  [-215.4,215.6,1.48,3.37,2.03],
  [-208.8,224.2,1.23,1.83,2.8],
  [-199.11,228.67,1.19,3.39,2.83],
  [-196.2,235.6,1.42,3.25,1.81],
  [-180.2,244.4,1.54,2.31,2.89],
  [-154,249.7,1.37,3.82,-1.29],
  [-148.9,248.65,.94,1.36,-1.35],
  [-141.6,249.01,.91,1.87,1.56],
  [-135.36,252.1,1.55,2.64,2.86],
  [-131.83,235.63,1.55,3.51,-.51]
]

function stock(wood,leaves,{nav,land,south},[x,z,r,h,face],rnd){
  const y=land.heightAt(x,z),first=wood.count,sides=24,twist=rnd(0,TAU)
  const heart=glaze(0x503424,0xb57d47,rnd(.14,.67))
  const bark=glaze(0x292020,0x815336,rnd(.13,.74))
  const moss=glaze(0x324627,0x9da459,rnd(.12,.56))
  const rims=Array.from({length:sides},()=>rnd(-.131,.224))
  const rows=[[-.32,1.21,.21],[.12,1.08,.46],[.337,.815,.71],[.67,.728,.79],
    [.965,.649,.81],[1,.562,1.04],[.89,.401,.55],[.54,.287,.14],[.46,0,.07]]
  wood.surface(bark,sides,rows.length-1,(u,v,i,j)=>{
    const [t,width,light]=rows[j],a=u*TAU+twist
    const ridge=sin(4*a+1.03*t)+.64*sin(9*a-t*.96)+rims[i%sides]*2
    const k=width*r*(.967+ridge*.104+.117*sin(2*a))
    const crest=width>0?max(0,1-1.19*(1-t)):0
    const cut=crest*(.31*sin(3*a+.46)+.147*sin(7*a)+rims[i%sides]-.11)
    const lean=r*t*(.29+.08*t)
    const lichen=sin(3*a-.91*t)+.54*sin(5*a)+.131*ridge
    const tint=j>3?heart:lichen>1.01-t?moss:bark
    return [x+sin(a)*k+lean*sin(face),y+(t+cut)*h,z+cos(a)*k+lean*cos(face),
      (.79+.19*ridge)*light,u*3.4,t*h,tint]
  })
  nav.trunk(x,z,r*1.092,h*1.27+.31,y-.31)
  // Each flange runs out into a crooked root that follows the soil.
  for(let i=0;i<6;i++){
    const a=TAU*(i+rnd(-.21,.21))/6,s=sin(a),c=cos(a),sweep=rnd(-.44,.44)
    const reach=r*rnd(1.69,3.14),path=[]
    for(let j=0;j<=5;j++){
      const t=j*.2,side=r*sweep*sin(PI*t),d=.4*r+t*(reach-.4*r)
      const px=x+s*d+c*side,pz=z+c*d-s*side
      const base=land.heightAt(px,pz),w=r*(.044+.343*(1-t)**1.28)
      if(south.path(px,pz)<5.66+w||south.zone(px,pz).d<50.1+w)break
      const py=base+(1-t)**3*h*.43+r*(.11*sin(t*8+twist)+.03-.19*t**5)
      path.push([px,py,pz,w,.31+.47*sin(t*PI),1.27])
    }
    if(path.length<3)continue
    const end=path.at(-1)
    end[1]=land.heightAt(end[0],end[2])-.19*r
    end[3]=.021*r
    wood.tube(path,i%2?bark:moss,6,1,(p,a)=>{
      p[3]*=.83+.49*cos(3*a+twist)
      return p
    })
    for(let j=1;j<path.length-1;j++){
      const [px,py,pz,w]=path[j]
      if(py+w*1.27-land.heightAt(px,pz)>.28&&hypot(px-x,pz-z)>r)
        nav.trunk(px,pz,w*1.14,w*2.65,py-w*1.31)
    }
  }
  // Tongues of hart's-tongue fern grow directly from fissures in the cut.
  for(let i=0;i<7;i++){
    const u=rnd(),v=rnd(.26,.67),p=skinPoint(wood,first,sides,rows.length-1,u,v)
    const n=rnd(5,10)|0
    for(let j=0;j<n;j++){
      const a=u*TAU+twist+rnd(-1.34,1.34)
      const length=r*rnd(.19,.43)
      leaflet(leaves,p,a,length,length*rnd(-1.66,.28),length*rnd(.093,.213),
        glaze(0x536537,0xc6c477,rnd(0,.68)),rnd(.53,1.17),.59,true)
    }
  }
}

function bracken(leaves,x,y,z,size,rnd) {
  const phase=rnd(0,TAU),dye=glaze(0x455e32,0xc1b066,rnd(.05,.57))
  for(let i=0;i<6;i++){
    const a=phase+2.4*i,s=sin(a),c=cos(a)
    const len=size*rnd(.68,1.2)*(1-.052*i),rise=size*(.23+.122*i)
    const light=rnd(.58,1.23)
    const at=t=>[x+s*t*len,y+t*rise+.37*len*sin(PI*t),z+c*t*len]
    // Root both pinnae at the centre of the same rachis section. Even a
    // steeply recurved blade stays attached when seen against the sky.
    const first=leaves.count
    for(const t of [0,.264,.457,.642,.827,1]){
      const p=at(t),radius=size*(.014-.012*t)
      for(const d of [-1,1])leaves.vertex(p[0]+c*d*radius,p[1],p[2]-s*d*radius,
        dye,light*(.23+t*.89),(1+d)*.5,t)
    }
    leaves.skin(first,1,5)
    for(const t of [.264,.457,.642,.827])for(const d of [-1,1]) {
      const width=len*(.168-.071*t),p=at(t)
      const point=(off,run,dy,u,v)=>[p[0]+c*width*d*off+s*len*run,p[1]+width*dy,
        p[2]-s*width*d*off+c*len*run,.76+.52*v,u,v]
      leaves.quad(point(0,0,0,.5,0),point(.76,-.026,.22,0,.51),
        point(1.28,.146+.029*d,.14,.5,1),point(.29,.094,.43,1,.49),dye,light*(.37+t*.89))
    }
  }
  for(let i=0;i<5;i++)leaflet(leaves,[x,y,z],phase+2.4*i,size*rnd(.23,.71),
    size*rnd(.11,.65),size*rnd(.035,.121),dye,rnd(.39,.85),.36,true)
}

export function deadfall(state,leaves,button) {
  const {studio,nav,land,south}=state,wood=new Carving()
  const rnd=random(48139)
  for(const q of banks)stock(wood,leaves,state,q,rnd)
  const beds=[]
  for(const [x,z,r,,face] of banks) {
    for(let j=0;j<7;j++){
      const a=face+rnd(-1.74,1.74),u=x+r*1.47*sin(a),v=z+r*1.47*cos(a)
      const size=rnd(.73,1.65)
      if(south.path(u,v)<5.6+size*1.19||south.zone(u,v).d<50.1+size*1.19)continue
      bracken(leaves,u,land.heightAt(u,v)-.049,v,size,rnd)
    }
    for(let j=0;j<17;j++) {
      const a=face+rnd(-1.53,1.53),d=r*rnd(1.03,2.53)
      const u=x+sin(a)*d,v=z+cos(a)*d
      const w=rnd(.17,.54),h=w*rnd(1.23,2.41)
      if(south.path(u,v)<5.55+1.39*w||south.zone(u,v).d<50.1+w*1.39||!nav.clear(u,v,w*.86))continue
      if(beds.some(([bx,bz,bw])=>hypot(bx-u,bz-v)<(w+bw)*1.14))continue
      beds.push([u,v,w])
      button([u,v,h,w,.19*w*sin(a),.21*w*cos(a),rnd(.381,.74),rnd(-.11,.26),a,rnd(.73,1.36)],56191+beds.length*173)
      if(beds.length%6===0)break
    }
  }
  studio.mount(wood,'bark','Russet wood · cleft bole and root plates',249,true)
  studio.mount(leaves,'leaf','Russet wood · bracken and tongues',159,false)
}
