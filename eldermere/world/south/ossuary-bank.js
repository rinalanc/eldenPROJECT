import { Fossil,bone,ash,honey,dice,TAU } from './ossuary-bone.js'
import { path } from './chart.js'

const {sin,cos,min}=Math
// Windward talus is pushed up against the stripped, western side of the
// ribcage. Softer hummocks seal the spine and settle in the hollow of the jaw.
const terraces=[
  [-14.1,-18.3,2.27,1.91],[-12.6,-14.96,2.07,1.21],[-11.14,-11.62,1.66,1.82],
  [-11.61,-9.14,1.89,2.23],[-11,-5.6,2.51,1.87],[-13.6,-2.47,2.82,1.32],
  [-14.15,1.73,3.47,2.34],[-10.2,3.87,1.74,1.06],[-11.39,9.16,2.43,1.83],
  [-12.78,12.27,2.96,2.68],[-12.91,16.19,3.01,1.57],[-15.39,22.14,2.69,2.22],
  [8.16,-23.3,1.84,.51],[9.2,-19.72,2.17,1.39],[8.92,-15.73,2.15,1.68],
  [8.51,-8.61,1.92,1.28],[8.68,-6.54,1.71,.63],[9.11,-1.75,2.53,1.53],
  [9.06,2.13,2.58,1.37],[10.02,6.91,2.79,1.66],[10.68,11.13,2.92,1.98]
]
const rubble=[0x504734,0x705944,0x69533f,0x5e5349,0x604e39,0x3e3c36]
const moss=[0x6f7041,0x7b7848,0x5b6440,0x53633b,0x716138]
const use=(values,random)=>values[Math.floor(values.length*random())]

export function bank(work){
  const {land,studio,nav}=work,random=dice(96150)
  const blocks=new Fossil(),slips=new Fossil()
  const world=(x,z)=>[-122.65+.62*x-.7846*z,299.25+.7846*x+.62*z]
  function stone(x,z,width,h,turn){
    const floor=land.heightAt(x,z)-.14
    const length=min(width,(path(x,z)-5.79)*.77)
    if(length<.27)return
    const radius=length*(.56+random()*.28)
    const g=sin(turn),c=cos(turn),lean=random()*.38-.21
    const sides=length>1?10:7,k=random()*TAU
    const color=use(rubble,random),herb=use(moss,random)
    const edges=Array.from({length:sides},()=>.74+.42*random())
    const crown=width>1?.98:.86
    const ring=[[.72,-.91,.41],[1,-.08,.57],[.91,.54,.73],[.69,crown,.83],[.31,1,.92],[.01,.92,.96]]
    blocks.surface((u,v)=>v>.71&&cos(u*TAU+k)>-.53?herb:color,sides,5,(u,v,i,j)=>{
      const [r,y,tone]=ring[j],a=TAU*u+k
      const w=edges[i]*r+.07*sin(a*2+v*4)
      const q=cos(a)*w*length+lean*y*length,t=sin(a)*w*radius
      const lift=y+.13*cos(a+k)+.09*sin(3*a+k)-.23*q/length
      return [x+c*q+g*t,floor+h*lift,z-g*q+c*t,tone*(.85+random()*.27)]
    },true,false,true)
    if(h>.42)nav.trunk(x,z,length*.902,h*1.31+.47,floor-.34)
  }
  function cascade(x,z,r,h,a){
    stone(x,z,r,h,a)
    const n=h>1.74?4:2
    for(let i=0;i<n;i++){
      const t=random()*TAU,w=.29+random()*.58
      const d=r*(.68+random()*.56)
      stone(x+cos(t)*d,z+sin(t)*d,r*w,h*w*(.63+random()*.43),a+random()-.5)
    }
  }
  for(const [x,z,r,h] of terraces)cascade(...world(x,z),r,h,.49+random()*.51)
  for(const [x,z,r,h] of [[-130.29,318.2,2.22,1.76],[-130.96,320.64,2.04,1.35],
    [-130.83,323.96,1.82,1.11],[-130.04,328.45,1.63,.73],[-129.95,331.89,1.41,.63],
    [-129.12,334.24,1.6,.88],[-124.3,331.81,2.61,1.23],[-120.33,324.64,3.51,2.06],
    [-118.42,321.73,2.71,2.11],[-120.32,318.68,2.53,1.34]])cascade(x,z,r,h,1.27+random()*.34)

  // Fallen rib ends rest on the bank. The snapped lips face the path,
  // revealing the same trabecular channel as the high breaks in the arch.
  for(const [x,z,dx,dz,r,bend] of [[-14.42,-20.33,2.68,3.21,.77,-.29],
    [-14.67,-2.48,4.93,1.24,.86,.33],[-13.42,5.57,4.89,1.45,.69,-.28],
    [-13.19,17.42,4.02,-1.39,.84,.28],[8.79,-12.41,-1.39,-2.8,.66,.44],
    [12.91,10.79,-4.73,3.2,.94,-.26]]){
    const line=[]
    for(let i=0;i<=5;i++){
      const t=i/5,s=sin(t*3.14)*bend
      const [u,v]=world(x+dx*t+dz*s,z+dz*t-dx*s)
      const y=land.heightAt(u,v)+r*(-.62+1.66*t+.31*sin(t*3.14))
      line.push([u,y,v,r*(.79+.18*random()+.19*t)])
      if(i)nav.trunk(u,v,r+.08,r*2.37,y-r)
    }
    bone(slips,line,14,10,{axis:[0,1,0],color:random()<.4?ash:honey,cut:.32,squash:1.19,snap:r*.56,seed:random()*TAU})
  }
  studio.mount(blocks,'stonework','Great Bones · The talus',183)
  // Fractures are younger and paler than the long-buried main column.
  const chalk=slips.c.slice()
  slips.weather(land)
  for(let i=0;i<slips.c.length;i++)slips.c[i]=.78*slips.c[i]+.17*chalk[i]
  studio.mount(slips,'stonework','Great Bones · Splinters in the grass',96)
}
