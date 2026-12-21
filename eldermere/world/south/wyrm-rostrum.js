import { TAU, range, mix, spur, plum, claret, madder, crimson, oldGold, ivory } from './wyrm-etch.js'

const {sin,cos,abs,max,PI}=Math

// Stations in metres from the atlas joint. The hooked premaxilla overhangs
// the dentary, with a broad arch behind the eye for the closing muscles.
// z, half breadth, floor, roof, local light.
const skull=[
  [-4.429,.004,-.468,-.46,.73],[-4.414,.069,-.467,-.355,.823],
  [-4.341,.181,-.41,-.228,.869],[-4.131,.332,-.326,-.038,.981],[-3.891,.477,-.264,.108,.916],
  [-3.566,.561,-.219,.173,.98],[-3.286,.598,-.238,.201,.935],
  [-2.95,.629,-.266,.248,.929],[-2.629,.668,-.269,.331,.864],
  [-2.241,.731,-.237,.522,.952],[-1.954,.844,-.218,.753,.993],
  [-1.639,.979,-.233,.957,.991],[-1.269,1.172,-.313,1.093,1.081],
  [-.843,1.319,-.469,1.166,1.041],[-.474,1.377,-.639,1.206,.941],
  [-.028,1.26,-.768,1.093,.873],[.46,1.102,-.784,.844,.749],
  [.923,.651,-.716,.413,.756],[1.213,.297,-.542,.171,.761],
  [1.363,.005,-.284,-.274,.778]]
const chin=[
  [-4.061,.004,-.414,-.406,.71],[-3.968,.192,-.533,-.34,.879],
  [-3.742,.341,-.629,-.297,1.078],[-3.452,.431,-.637,-.26,.883],
  [-3.147,.484,-.619,-.248,.978],[-2.699,.506,-.634,-.311,.939],
  [-2.224,.587,-.657,-.29,.816],[-1.676,.699,-.724,-.21,.883],
  [-1.236,.862,-.837,-.181,1.09],[-.638,1.041,-.954,-.155,.919],
  [-.093,1.116,-.947,-.136,.764],[.293,.891,-.732,-.269,.716],
  [.623,.223,-.573,-.326,.617],[.717,.004,-.442,-.434,.691]]

// Interpolate along the length, so small details sit on the same section
// as the skin regardless of the sampling density used for their meshes.
function section(z,lower){
  const keys=lower?chin:skull,top=keys.length-1
  let j=1
  while(j<top&&keys[j][0]<z)j++
  const b=keys[j-1],c=keys[j],a=keys[j-2]||b,d=keys[j+1]||c
  const width=c[0]-b[0],t=(z-b[0])/width
  const L=t*(1-t)**2*width/(c[0]-a[0]),R=t*t*(1-t)*width/(d[0]-b[0])
  return b.map((x,i)=>i?mix(x,c[i],t*t*(3-2*t))+L*(c[i]-a[i])-R*(d[i]-x):z)
}
function breadth(row,q,lower){
  const [z,w]=row
  const side=max(0,4*q*(1-q))**(lower?.337:.301)
  const orbit=lower?0:range(z,-2.24,-1.745)*range(z,-.75,-1.344)*
    range(q,.204,.462)*range(q,.867,.581)
  const slope=lower?.876+.209*q:1.153-.359*q
  return side*(w*slope-.108*orbit)
}
export function skinAt(s,z,q,offset=0,lower=false){
  const row=section(z,lower)
  return [s*(breadth(row,q,lower)+offset),mix(row[2],row[3],q),z]
}
export function cheekAt(s,z,y,offset=0){
  const row=section(z,false)
  return [s*(breadth(row,(y-row[2])/(row[3]-row[2]),false)+offset),y,z]
}
export function bridge(z){
  return section(z,false)[3]
}

// The paired plates on the bridge share a recessed midline. Each lip
// reaches over the root of the next plate, like the mail on the neck.
function shields(b,s){
  const bases=[-3.82,-3.451,-3.002,-2.537,-2.139,-1.669,-1.225,-.723]
  for(let j=0;j<bases.length;j++){
    const root=bases[j],span=(j===7?.538:bases[j+1]-root)*1.117
    const length=range(root,-3.38,-1.21)
    const first=b.uv.length
    b.surface((u,v,p)=>p[4],6,6,(u,v)=>{
      const crest=sin(PI*u),sweep=.176*sin(PI*v)
      const z=root+v*span+span*(.219-.593*v)*u*u
      const q=.986-(.154+.236*length)*(.055+.629*u+sweep)**1.68
      const [x,y]=skinAt(s,z,q)
      const rise=.041+.049*length
      const lip=range(v,.09,.679)*(1-range(v,.818,1))
      const depth=(rise*lip+.037)*crest-.032
      const tint=v>.816?0xe26433:j%3?0xbe3231:0xa32727
      return [x+s*.407*depth,y+depth,z,.732+.386*lip+.113*crest,tint]
    },false,false,s>0)
    for(let k=first;k<b.uv.length;k+=2)b.uv[k]+=4
  }
}

function shell(b,lower){
  const keys=lower?chin:skull,rows=(keys.length-1)*3
  const profiles=Array.from({length:rows+1},(_,j)=>{
    const n=Math.min(Math.floor(j/3),keys.length-2)
    return section(mix(keys[n][0],keys[n+1][0],j/3-n),lower)
  })
  b.surface((u,v,p)=>p[4],lower?24:32,rows,(u,v,i,j)=>{
    const row=profiles[j],[z,,l,h,light]=row
    const a=u*TAU,c=cos(a),q=(1+c)*.5
    const x=breadth(row,q,lower)*(u<.5?1:-1)
    const y=mix(l,h,q)
    const groove=sin(5*a+.98*z)*sin(9*a-2.1*z)
    const tone=light*(.798+.221*c+.058*groove)
    const tint=lower?q>.92?0x571822:q<.16?0x9d5038:0x932132:
      q<.059?0x511522:q<.24?madder:q>.91?0xa9272d:crimson
    return [x,y,z,tone,tint]
  },true,false,true)
}

function nostril(b,s){
  // A slit along the lateral wall. The upper edge has a thin rolled
  // cartilage lip. There is no round bore on the front of the nose.
  const layers=[[0,.042,0x120e16],[.82,.039,0x180f17],[1,.052,0x451421],
    [1.27,.077,0x9e292c],[1.76,.051,0xb7332a],[2.17,-.021,0x711d29]]
  b.surface((u,v,p)=>p[4],20,layers.length-1,(u,v,i,j)=>{
    const [r,d,col]=layers[j],a=u*TAU
    const x=j===0?0:cos(a)*(.128+.113*r),f=sin(a)
    const z=-3.689+x
    const q=.583+x*.232+.157*f*r*(.88-.24*cos(a))
    return [...skinAt(s,z,q,d),(.821+.153*f+.09*cos(a))*((j<=1)?.51:1),col]
  },true,false,s>0)
}

// Radii at the roots follow the width of the bone. The upper sabres
// sit outside the dentary, while the smaller lower teeth close inside.
function teeth(b,s,lower){
  const sizes=lower?[
    [-3.819,.194,.049],[-3.566,.316,.072],[-3.279,.178,.056],
    [-2.993,.262,.062],[-2.716,.193,.043],[-2.45,.24,.067],
    [-2.163,.274,.064],[-1.894,.173,.047],[-1.606,.178,.05]]:[
    [-4.015,.207,.05],[-3.791,.304,.067],[-3.511,.182,.048],
    [-3.293,.687,.134],[-2.968,.316,.072],[-2.703,.179,.053],
    [-2.411,.458,.091],[-2.156,.279,.069],[-1.901,.22,.053],[-1.641,.179,.049]]
  const gum=[]
  for(const [z,len,r] of sizes){
    const row=section(z,lower),direction=lower?1:-1
    const x=row[1]*(lower?.553:.697)*s,y=lower?row[3]:row[2]
    const fang=len>.38
    gum.push([x,y,z,.67+r*3])
    const at=(t,dx,dz,scale)=>[x+dx*r*s,y+len*t*direction,z+dz*len,scale]
    spur(b,[at(-.33,-.23,-.03,.786),at(.09,.11,-.012,1),
      at(.58,.462,.039,.581),at(.884,.414,.182,.223),
      at(1,.187,.34,.008)],r,0x966143,ivory,fang?9:6,fang?10:5,.837,.033)
  }
  b.line(0x73222a,gum,.083,6,18,false,.803)
}

function ridge(b,s,lower){
  const lo=lower?-3.994:-4.261,hi=lower?-.491:-.718
  const colour=lower?[plum,0xb35635,oldGold,0x862732,claret]:
    [claret,0x8c1f2a,0xc04132,0xba2632,madder]
  b.surface((u,v,p)=>p[4],4,28,(u,v,i)=>{
    const z=mix(lo,hi,v),ease=sin(PI*v)**.593
    const q=lower?.371+.371*u+.046*cos(v*12):.031+.271*u+.035*sin(9*v)
    const depth=(.027+.079*sin(PI*u))*ease-.061*abs(2*u-1)
    return [...skinAt(s,z,q,depth,lower),.799+.211*v+.184*sin(9*v),colour[i]]
  },false,false,s<0)
}

export function rostrum(b,jaw){
  shell(b,false);shell(jaw,true)
  for(const s of [-1,1]){
    nostril(b,s)
    shields(b,s)
    ridge(b,s,false);ridge(jaw,s,true)
    teeth(b,s,false);teeth(jaw,s,true)
    for(let j=0;j<7;j++){
      const z=-3.47+.269*j,q=.256+.032*sin(j*2.239)
      b.line(j%3?0x9b1923:0xce452f,[
        [...skinAt(s,z,q,.018),.361],[...skinAt(s,z+.094,q+.068,.054),1],
        [...skinAt(s,z+.176,q+.168,.03),.651],[...skinAt(s,z+.293,q+.216,.002),.05]],
        .059+.006*j,5,5,false,.596)
    }
    for(let j=0;j<4;j++){
      const z=-1.604+j*.373,[x,y]=skinAt(1,z,.331,.011,true)
      spur(jaw,[[s*(x-.119),y+.074,z,.696],[s*x,y,z+.173,1],
        [s*(x+.131),y-.151,z+.451,.451],[s*(x+.119),y-.182-.042*j,z+.767+.096*j,.019]],
        .149,plum,j===1?oldGold:0xb3452c,7,7)
    }
  }
}
