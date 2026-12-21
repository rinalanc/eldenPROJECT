import * as THREE from 'three'
import {Carving,carving,cord,ring,bead,random,ease,lerp,glaze,tau} from './whale-cut.js'
import {hide} from './whale-body.js'

const {abs,cos,sin,PI}=Math
const ebon=0x30282c,cedar=0x784437,wood=0x57322d,tar=0x302936,hemp=0x96704e
const slate=0x344753,rust=0x8a3427,jade=0x307270,ochre=0xb47840,brass=0xe3b367
const blush=0xc38964,white=0xd7bd92,light=0xffcd72
const dyes=[cedar,0x224342,0xa96143,0x835333,0x4d3c42,0x7d372e]
const roofs=[slate,0x254d5c,jade,rust,0x304454]

function gable(b,glow,x,y,z,w,h,d,rand,roof){
  const dye=dyes[Math.floor(rand(0,dyes.length))]
  const c=roof||roofs[Math.floor(rand(0,roofs.length))]
  const a=w*.5,r=rand(.74,1.31)*w,m=y+h
  b.box(x,y+h*.5,z,w,h,d,dye)
  for(const s of [-1,1]){
    const p=z+d*.5*s
    b.triangle([x-a,m,p],[x,m+r,p],[x+a,m,p],dye)
    const n=h>1.56?2:1
    for(let j=0;j<n;j++){
      const e=m-.47-j*.811
      for(const t of [-1,1]){
        const u=x+t*w*.205
        const width=w*.156,height=.391
        b.box(u,e,p,width+.093,height+.092,.053,tar)
        if(rand()>.22){
          glow.box(u,e,p+.032*s,width,height,.017,light,rand(.67,1.33))
          if(width>.219)b.box(u,e+.057,p+.049*s,width+.042,.034,.025,wood)
        }
      }
      if(j)b.box(x,e+.414,p,w-.026,.079,.081,wood)
    }
    if(w>1.08)glow.box(x,m+r*.26,p+.019*s,.148,.318,.06,light)
    b.rod([x-a,m-.08,p],[x,m+r,p],.038,brass,4)
    b.rod([x+a,m-.08,p],[x,m+r,p],.038,brass,4)
    for(const t of [-1,1])b.box(x+a*t,y+.5*h,p,.092,h+.057,.097,ebon)
    const corner=[x+s*(a+.149),m-.169]
    b.quad([x,m+r,z-d*.5-.134],[x,m+r,z+d*.5+.134],
      [corner[0],corner[1],z+d*.5+.134],[corner[0],corner[1],z-d*.5-.134],c)
    b.box(corner[0],corner[1],z,.105,.098,d+.3,ochre)
    if(rand()>.39)glow.box(x+a*s,m-.449,z,.049,.407,.213,light)
  }
  b.box(x,m+r,z,.112,.107,d+.41,ochre)
  if(rand()>.41){
    const u=x+.22*w,v=z+.17*d
    b.box(u,m+.61*r,v,.203,r+.34,.282,tar)
    b.box(u,m+1.11*r+.136,v,.285,.127,.361,cedar)
  }
}

function canopy(b,x,y,z,r,h,c,n){
  b.turn(x,z,[[y,r,1],[y+.098*h,r*1.06,1],[y+.24*h,r*.74,.76],
    [y+.62*h,r*.31,.95],[y+h,.026,1.39]],c,n)
  for(let i=0;i<n;i+=2){
    const a=i*tau/n,s=sin(a)*r,t=cos(a)*r
    b.tube([[x+s*1.06,y+.098*h,z+t*1.06,.043],[x+s*.74,y+.24*h,z+t*.74,.028],
      [x+s*.31,y+.62*h,z+t*.31,.023],[x+s*.023,y+.986*h,z+t*.023,.012]],ochre,4)
  }
  b.turn(x,z,[[y+h-.15,.024],[y+h,.091],[y+h+.09,.107],[y+h+.21,.05],[y+h+.49,.004]],brass,6)
}
function tower(b,glow,x,y,z,w,h,roof,capital=false){
  const n=capital?10:7,t=y+h
  b.turn(x,z,[[y,w*1.19,.63],[y+.411,w,.79],[t-.4,w*.83,.9],[t-.224,w,1],[t-.132,w*1.12,1]],wood,n)
  for(const j of [y+.52,t-.122])b.prism(x,j,z,1.16*w,1.17*w,.137,ochre,n)
  for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n,s=sin(a),c=cos(a)
    const u=x+w*.86*s,v=z+w*.86*c
    if(i%3!==1)glow.box(u,t-.776,v,w*.193,.613,w*.114,light,.72,0,a)
    if(capital){
      b.rod([x+s*w*.973,t-.09,z+c*w*.973],[x+s*w*1.38,t+.21,z+c*w*1.38],.065,tar,5)
      b.rod([x+s*w*1.38,t+.21,z+c*w*1.38],[x+s*w*1.38,t+.673,z+c*w*1.38],.033,brass,5)
    }
  }
  const f=capital?1.62:.821,r=w*.86
  glow.turn(x,z,[[t-.047,r*.705,.9],[t+f*.5,r*.921,1.2],[t+f,r*.77,1]],light,n)
  for(let i=0;i<n;i++){
    const a=tau*i/n
    b.rod([x+r*sin(a),t,z+r*cos(a)],[x+r*sin(a),t+f,z+r*cos(a)],r*.106,ebon,5)
  }
  b.prism(x,t+f-.126,z,w,w*1.188,.14,brass,n)
  if(capital){
    b.turn(x,z,[[t+.01,1.17*w],[t+.19,1.45*w],[t+.256,1.409*w]],tar,n)
    ring(b,[x,t+f+4.89,z],.494,.494,0,.069,brass,5,18)
    ring(b,[x,t+f+4.89,z],.553,.553,PI*.5,.042,brass,4,16)
    b.rod([x,t+f+4.07,z],[x,t+f+5.81,z],.042,brass)
    glow.prism(x,t+f+4.71,z,.14,.092,.357,light,6)
  }
  canopy(b,x,t+f,z,w*1.32,capital?4.05:w*2.83,roof,capital?10:8)
}

function flag(b,p,len,fall,dye,angle=0) {
  b.surface(dye,10,3,(u,v)=>{
    const wave=.18*sin(u*9.27+v)*u
    return [p[0]-len*u+.22*len*ease(.71,1,u)*sin(PI*v),
      p[1]-fall*(v+.42*sin(PI*u)+.124*sin(12*u))-.073*u,
      p[2]+len*(wave+u*angle),.91+.17*sin(9.27*u+v),u,v,ease(.61,1,v)>.7?ochre:dye]
  })
}

const planks=[
  [-10.39,.095,5.87],[-9.6,1.45,5.18],[-8.29,2.86,4.99],
  [-6.61,3.81,4.76],[-4.69,4.4,4.62],[-1,4.81,4.57],
  [2.71,4.68,4.54],[4.87,3.88,4.6],[6.83,2.239,4.823],[8.29,.09,5.49]]

// Mount ports, knees and lantern spars on the same ruled hull surface,
// including where the gunwale narrows sharply at the stern.
export function rail(x,s){
  const j=planks.findIndex(row=>row[0]>=x)
  const [a,w,y]=planks[j-1],[b,r,h]=planks[j]
  const f=(x-a)/(b-a)
  return [x,lerp(y,h,f),s*lerp(w,r,f)]
}

function port(b,glow,x,s,lit){
  const rim=[],glass=[]
  for(let i=0;i<9;i++){
    const a=i*tau/9
    const at=(size,d)=>{
      const [u,y,z]=rail(x+size*.148*sin(a),s)
      const drop=.35-size*.174*cos(a)
      return [u,y-drop,z*(1-.04*drop/.68)+s*d]
    }
    rim.push(at(1.19,-.019))
    glass.push(at(.84,.061))
  }
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length
    b.quad(rim[i],rim[j],glass[j],glass[i],ochre,.96+.24*cos(i*tau/9))
  }
  ;(lit?glow:b).face(glass,lit?0xffac55:0x152226,lit?.93:.58)
}

function knee(b,x,s){
  const [u,y,z]=rail(x,s)
  const path=[
    [u,y+.13,z,.083,1.18],[u,y-.28,z+s*.067,.095,1],
    [u,y-.667,z*.983+s*.103,.13,.93],[u,y-.87,z*.942+s*.058,.109,.94],
    [u-.04,y-1.136,z*.83,.095,.85],[u-.11,y-1.4,z*.568,.089,.67],
    [u-.15,y-1.66,z*.239,.063,.56]]
  b.tube(path,0xa46846,6)
  b.rod([u,y-.579,z+s*.039],[u,y-.73,z+s*.028],.152,brass,7,.136)
}

function decks(b,detail,glow){
  for(const s of [-1,1]){
    for(let j=0;j<planks.length-1;j++){
      const [x,w,y]=planks[j],[a,r,h]=planks[j+1]
      const p=[x,y,s*w],q=[a,h,s*r]
      b.quad(p,q,[a,h,0],[x,y,0],hemp)
      const stain=glaze(0x824733,0x9c5f3e,.46+.4*cos(5*j))
      const layers=[[0,1,1,stain],[.68,.96,.72,0x476063],[.91,.921,1,stain],
        [1.14,.801,.82,wood],[1.36,.562,.75,0x433137],[1.61,0,.45]]
      b.surface(stain,1,layers.length-1,(u,v,i,k)=>{
        const [d,beam,l,dye]=layers[k]
        return [i?a:x,(i?h:y)-d,s*beam*(i?r:w),l,u,v,dye||tar]
      },s>0)
      b.rod(p,q,.112,ochre,6)
      b.rod([x,y-.68,.96*s*w],[a,h-.68,.96*s*r],.069,brass,6)
      detail.rod([x,y-1.14,.801*s*w],[a,h-1.14,.801*s*r],.056,ochre,5)
      if(j<planks.length-2){
        detail.rod(q,[a,h+.41,s*r],.049,wood,5)
        detail.rod([x,y+.41,s*w],[a,h+.41,s*r],.029,brass,4)
      }
      if(j>0&&j<planks.length-2){
        const spans=a-x>3?2:1
        for(let k=0;k<spans;k++){
          const u=lerp(x,a,k/spans),v=lerp(x,a,(k+1)/spans)
          knee(b,u,s)
          const count=v-u>1.44?2:1
          for(let i=0;i<count;i++)port(b,glow,lerp(u,v,(i+1)/(count+1)),s,(j+2*k+i+(s+1))%3!==1)
        }
      }
    }
    b.tube([[-8.41,4.96,2.61*s,.163],[-9.92,5.31,1.78*s,.128],
      [-11.15,6.03,1.19*s,.103],[-11.86,7.17,1.07*s,.026]],ochre,6)
    cord(detail,[[-10.98,6.057,s*1.14],[-4.8,9.42,s*2.379]],.027,hemp,4,.47)
    for(const x of [-4.22,-1.07]){
      // Embroidered bearing straps wrap around the shoulder, leaving
      // the wrist of each pectoral free of the hanging lights.
      b.surface(rust,4,18,(u,v,i)=>{
        const a=s*(.531+1.28*v)
        const p=hide(x+(u-.5)*.46+.25*v,a,.093)
        return [...p,.836+.107*sin(15*v),u,v,i===0||i===4?brass:rust]
      },s<0)
      const p=hide(x+.21,s*1.789,.161)
      ring(detail,p,.26,.247,0,.059,brass,5,12)
      bead(detail,p,.139,.155,.093,0x3ba5bb,7,4)
    }
    // A bellyband takes the load at the rear. The rolled cord in front
    // is slack, so the two metal keepers can move a little as she turns.
    b.surface(cedar,4,24,(u,v,i)=>{
      const p=hide(-4.016+(u-.5)*.346+.19*sin(v*PI),s*lerp(1.806,PI,v),.161)
      return [...p,.746+.117*cos(v*54),u,v,i===0||i===4?ochre:wood]
    },s<0)
    for(let k=0;k<2;k++){
      const line=[]
      for(let j=0;j<=16;j++){
        const t=j/16
        const p=hide(lerp(-4.003,-.856,t),s*(1.808+(.166+.086*k)*sin(PI*t)),.204+.033*sin(t*PI))
        line.push([...p,k?.032:.046])
      }
      detail.tube(line,k?brass:hemp,5)
    }
    for(let j=0;j<5;j++){
      const v=j/4
      const p=hide(lerp(-3.629,-1.234,v),s*(1.837+.229*sin(PI*(v*.79+.105))),.204)
      bead(detail,p,.067,.108,.071,brass,6,4)
    }
  }
}

export function borough(studio,whale,glow){
  const b=new Carving(),detail=new Carving(),rand=random(117)
  decks(b,detail,glow)
  for(const [x,z,w,h,d] of [
    [-7.74,-.79,1.25,1.45,1.89],[-6.306,-1.44,1.467,1.074,1.755],
    [-3.26,-3.03,1.361,1.45,1.72],[-1.58,-3.07,1.551,2.033,1.68],
    [-.097,-3.12,1.286,1.07,1.87],[2.79,-2.74,1.286,2.187,1.79],
    [4.42,-2.049,1.53,1.5,1.81],[5.84,-.85,1.17,1.24,1.41],
    [-6.27,1.34,2.27,2.611,2.091],[-3.86,2.12,1.967,1.97,2.11],
    [-1.89,2.74,1.53,2.93,1.86],[.069,2.56,2.03,2.163,2.25],
    [2.623,2.71,1.283,1.37,1.9],[4.009,2.07,1.29,1.965,1.869],
    [5.437,1.17,1.311,1.41,1.89],[2.407,.021,2.22,2.703,2.374],
    [-3.176,-.43,2.127,2.44,2.026]
  ])gable(b,glow,x,4.401+.039*sin(3.1*z)+ease(4,8,abs(x))*.42,z,w,h,d,rand)
  tower(b,glow,-.625,4.483,-.25,1.472,4.411,jade,true)
  tower(b,glow,-4.784,4.48,-2.371,.858,3.693,slate)
  tower(b,glow,-8.47,4.86,.766,.764,2.077,rust)
  tower(b,glow,1.37,4.36,-3.278,.71,2.513,rust)
  tower(b,glow,5.318,4.57,.291,.667,3.23,jade)
  tower(b,glow,1.848,4.36,2.83,.657,3.011,slate)
  for(const [x,z,h,d] of [[-8.61,-1.3,9.59,1],[4.27,.76,11.17,-1],[-3.39,2,12.91,1]]){
    b.rod([x,4.71,z],[x,h+.276,z],.087,cedar,6,.036)
    b.rod([x-.963,h-1.06,z],[x+.963,h-1.06,z],.064,brass,5,.038)
    cord(detail,[[x,h-.11,z],[x+d*.753,5.03,z*.19]],.019,hemp,4,.379)
    cord(detail,[[x,h-.562,z],[-.625,11.217,-.25]],.032,hemp,4,.563)
    flag(detail,[x,h,z],2.417,.688,rust)
  }
  flag(detail,[-.625,15.781,-.25],3.497,.813,0x973226,.177)
  const mat=studio.material('whale-keel',{kind:'wood',side:THREE.DoubleSide,hatch:.971})
  const trim=studio.material('whale-cord',{kind:'gold',side:THREE.DoubleSide,hatch:.956})
  carving(studio,whale,b,mat,'Harbour of the returning boats',299)
  carving(studio,whale,detail,trim,'Vanes, shrouds and ratlines',108)
}
