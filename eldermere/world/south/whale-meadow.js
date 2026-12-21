import * as THREE from 'three'
import {Carving,C,random,tau,ease,lerp,glaze,point} from './whale-cut.js'
import {path} from './chart.js'
import {banks} from './whale-windrows.js'

const {sin,cos,PI,abs,hypot,min}=Math
const lichen=0x526445,lance=0x88a063,shade=0x253e41,straw=0xe5c580

function blade(b,foot,a,w,l,h,c,arch=.058){
  const s=sin(a),t=cos(a)
  const pt=(x,y,z)=>[foot[0]+x*t+s*z,foot[1]+y,foot[2]+t*z-x*s]
  const p=pt(-.47*w,0,0),q=pt(.47*w,0,0)
  const u=pt(-w,h*.66+arch,l*.43),v=pt(w,h*.59+arch,l*.476),end=pt(-w*.7,h,l)
  b.quad([...p,.32],[...q,.41],[...v,.95],[...u,.744],c)
  b.triangle([...u,.744],[...v,1],[...end,1.33],c)
}
function grass(fine){
  const b=new Carving(),rand=random(791)
  // The centre and the tip stay put when each bent leaf resolves into
  // a single far triangle. Long outside blades curl back to the turf.
  for(let i=0;i<(fine?11:7);i++){
    const a=i*2.399+rand(-.27,.27),s=sin(a),c=cos(a)
    const x=rand(-.19,.19),z=rand(-.126,.126)
    const h=rand(.21,.527),l=rand(.105,.421),w=rand(.017,.037)
    const curl=rand(.059,.141),drift=rand(-.135,.016)
    const dye=glaze(0x365049,0x95a15d,rand(.073,.91))
    const at=(t,k,width,lum)=>{
      const offset=width*k+drift*t*t,reach=l*t*t
      return [x+offset*c+reach*s,-.06+h*t+curl*sin(PI*t),z+reach*c-offset*s,lum,.5+.451*k,.012+t*.976]
    }
    const root=fine?w*.78:w*1.43
    const a0=at(0,-1,root,.22),a1=at(0,1,root,.28),tip=at(1,0,0,1.03)
    if(!fine||i>=9){b.triangle(a0,a1,tip,dye);continue}
    const k=b.count
    b.point(a0,dye);b.point(a1,dye)
    b.point(at(.476,-1,w,.614),dye);b.point(at(.476,1,w,.745),dye)
    b.point(at(.783,-1,w*.739,.914),dye);b.point(at(.783,1,w*.739,.82),dye)
    b.point(tip,dye)
    b.skin(k,1,2)
    b.f.push(k+4,k+5,k+6)
  }
  return b
}
function stem(b,p,q,r,h=.009){
  b.quad([p[0]-h,p[1],p[2],.39],[p[0]+h,p[1],p[2],.46],
    [q[0]+h,q[1],q[2]], [q[0]-h,q[1],q[2]],lance)
  b.quad([q[0]-h,q[1],q[2]],[q[0]+h,q[1],q[2]],
    [r[0]+h*.7,r[1],r[2],1.33],[r[0]-h*.7,r[1],r[2]],lance)
}
// A spiralling spire of blue harebells. At the path's edge several
// flowers pass close to the moving lens. Face the cups in different
// directions so the underside and the hollow are both visible there.
function lavender(){
  const b=new Carving()
  const axis=t=>[.126*t*t+.019*t,.95*t-.062,-.056*sin(t*PI*1.23)]
  b.surface(lance,4,5,(u,t)=>{
    const x=axis(t),a=u*tau,h=.0096-.0057*t
    return [x[0]+sin(a)*h,x[1],x[2]+h*cos(a),(.39+.49*t)*(1.+.23*cos(a))]
  })
  // Curved, folded basal leaves, fading into the grass at the root.
  for(let j=0;j<5;j++){
    const a=j*2.407+.77,s=sin(a),c=cos(a),foot=axis(j*.061+.073)
    const l=.294-.026*j,h=.243+.094*sin(1.71*j)
    b.surface(j%2?lichen:lance,2,3,(u,t)=>{
      const v=2*u-1,w=.029*v*sin((t*.893+.099)*PI)
      const r=l*t-.018*v*t*t,y=h*t+.106*sin(PI*t)-.016*abs(v)
      return [foot[0]+r*s+w*c,foot[1]+y,foot[2]+r*c-w*s,(.42+.62*t)*(.73+.28*u)]
    })
  }
  const dye=[0x323656,0x3a4f92,0x586abd,0x7a8ad4,0xb2bdec]
  const cut=[0,.184,.473,.833,1]
  const radius=[.082,.33,.629,.805,1.05]
  for(let j=0;j<7;j++){
    const f=j/6,a=j*2.399+.369,s=sin(a),c=cos(a)
    const o=axis(.516+.48*f)
    const tilt=1.17-f*.66+.227*sin(3.94*j+.32)
    const w=.061-.011*f-.019*f*f*f,l=.139-.031*f-.016*f*f
    const A=sin(tilt),B=cos(tilt)
    const form=(u,v,i,h)=>{
      const theta=tau*u+.28*sin(j*1.11)+.17*v
      const lobe=cos(5*u*tau),tip=h===4
      const k=1+(.055+.086*v)*lobe+.077*cos(theta+.954*j)
      const z=cut[h]+(tip?.132*lobe+.073*sin(theta*2+.51*j):0)
      const r=radius[h]*k*w
      const arc=r*sin(theta)
      const lip=r*cos(theta)
      // Turn the five petal tips back and darken the rib at the join.
      const out=l*z*A+lip*B+.019*sin(z*2.72)
      const y=l*z*B-lip*A+.024*sin(3.119*z)
      const value=(.647+.059*f+.231*lobe+.207*sin(theta+1.994*j))*(h===4?.965:1)
      return [o[0]+out*s+arc*c,o[1]+y,o[2]+out*c-arc*s,value,u,v,dye[h]]
    }
    // A bell only needs the full five fluted petals along its lip.
    // Stitch the smaller rings to it without collapsing any vertices.
    let start=0,count=0
    for(const h of [0,2,3,4]){
      const n=h===0?5:h===4?15:10,next=b.count
      for(let i=0;i<=n;i++)b.point(form(i/n,h*.25,i,h),shade)
      if(h){
        let i=0,k=0
        while(i<count||k<n){
          const u=start+i,v=next+k
          if((i+1)*n<=(k+1)*count){b.f.push(u,v,u+1);i++}
          else{b.f.push(u,v,v+1);k++}
        }
      }
      start=next;count=n
    }
    // A bud closes over the final whorl, above the older open flowers.
    if(j===6){
      const p=point(o,.002,-.01,-.003)
      b.surface(0x998bd5,6,2,(u,t)=>{
        const r=.007+.022*sin(PI*t)
        return [p[0]+.033*t+r*sin(tau*u),p[1]+.104*t,p[2]+.019*t+r*cos(tau*u),
        .51+.415*t+.138*sin(3*tau*u),u,t,t<.23?0x75864f:0x929dd6]
      })
    }
    // Warm filaments sit below the rim. The throat remains in shadow.
    const center=[o[0]+l*s*A*.506,o[1]+l*B*.54+.018,o[2]+l*c*A*.506]
    for(let m=0;m<3;m++){
      const ray=2.094*m+.2*j,h=sin(ray)*.014
      const outer=.79+.043*cos(ray)
      const end=[o[0]+l*s*A*outer+c*h,o[1]+l*B*outer+.013+.014*cos(ray),o[2]+l*c*A*outer-s*h]
      b.triangle([...center,.5],point(end,-c*.006,.003,s*.006),point(end,c*.006,-.003,-s*.006),straw)
    }
    b.triangle(o,point(o,-.018*c+.031*s,.016,.018*s+.031*c),
      point(o,.081*s,-.019,.081*c),0x75936d,.85)
  }
  return b
}
function cup(){
  const b=new Carving()
  const p=[.031,.643,-.061],q=[.086,.362,-.091]
  stem(b,[0,-.046,0],q,p,.011)
  blade(b,[.047,.193,-.049],4.363,.023,.167,.141,lichen,.032)
  blade(b,[.038,.13,-.029],2.179,.03,.131,.18,lance,.021)
  // Overlapping red petals lean toward the light. Serrate each hem in
  // a different place to keep the edge soft against a dark hull.
  for(let i=0;i<4;i++){
    const a=tau*i/4+.167
    const dye=i%2?0xf04c3b:0xd22d35
    b.surface(dye,3,2,(u,v,k,j)=>{
      const s=(u-.5)*2.162
      const t=a+s*(.757+.236*v)-.174*(1-v)
      const r=.017+.127*v+.015*sin(PI*v)-.021*s*s*v
      const fall=.013*sin(i+u*9)*v+.012*s*v+.017*cos(a-.43)
      const y=-.052+.018*v+.102*v*v+fall-.023*s*s*v
      return [p[0]+r*sin(t),p[1]+y,p[2]+r*cos(t),.248+.881*v,u,v,j?dye:0x581e35]
    })
    const c=cos(a),s=sin(a)
    b.triangle([p[0],p[1]-.051,p[2],.59],point(p,c*.057,-.007,s*.057),point(p,s*.057,.009,-c*.057),0x391729)
    b.triangle(point(p,c*.027,-.011,s*.027),point(p,c*.049,.031,s*.049),point(p,s*.026,.012,-c*.019),0xeeaf45)
  }
  return b
}
function star(){
  const b=new Carving()
  const q=[-.037,.263,.013],p=[-.108,.546,.069]
  stem(b,[0,-.045,0],q,p)
  blade(b,[-.006,.061,0],.817,.023,.136,.272,lance,.041)
  for(let i=0;i<2;i++){
    const x=-.108+i*.208,y=.546-i*.156,z=.069-.171*i
    if(i)b.quad(q,point(q,.019,.004,.003),[x+.012,y,z],[x,y,z],straw)
    const core=[x,y-.028,z,.537],shade=i?0xffe598:0xffce5e
    for(let k=0;k<6;k++){
      const a=tau*k/6+1.714*i,s=sin(a),c=cos(a)
      const tip=[x+.103*s,y+.053+.048*s,z+.103*c,1.487]
      const petal=[x+.062*s,y+.014+.024*s,z+.062*c]
      b.triangle(core,point(petal,-.04*c,0,.04*s),tip,shade)
      b.triangle(core,point(petal,.043*c,.012,-.043*s),tip,i?0xfff1c7:0xffc05a)
    }
  }
  return b
}

// A broken tide line of pale lavender just beyond the verge, then drifts
// of scarlet and yellow in the hollows. The heath beyond uses the same
// family of flowers but grows in much smaller, lower clumps.
export function meadow({studio,land,camera}){
  const rand=random(820991)
  const groups=[[],[],[],[]]
  const clearance=(x,z)=>{
    if(hypot(x,z)>41.86)return 0
    const road=path(C.x+x,C.z+z)
    const trail=z< -8.94?abs(x):hypot(x,z+8.94)
    const track=abs(x+.426*sin(.173*z)+.217*cos(.41*z))
    const side=abs((x+21.282)*.9001+(z-4.33)*.4357)
    const length=(x+21.282)*.4357-(z-4.33)*.9001
    const branch=1-ease(3.17,6.11,length)*ease(37,31,length)*ease(2.34,1.17,side)
    return ease(2.95,3.81,road)*ease(3.046,4.673,trail)*branch*
      (1-ease(-12,-8,z)*ease(41,34,z)*ease(2.87,1.619,track))
  }
  function plant(id,x,z,h,w,col){
    const a=rand(0,tau)
    const edge=min(abs(z+28),z< -8.94?abs(x):hypot(x,z+8.94))
    const shoulder=.39+.61*ease(3.09,5.56,edge+.469*cos(.92*z+1.42*x))
    const wash=sin(.322*x+.739*z+.83*sin(.147*x))*.5+.5
    const height=h*(.961+.143*sin(x*.63+z*.416))*shoulder*(id?1:.84+.19*wash)
    groups[id].push([C.x+x,land.heightAt(C.x+x,C.z+z)+.004,C.z+z,a,w*(.74+.26*shoulder),height,w,
      col*(id?.941+.092*wash:.715+.205*wash)])
  }
  for(let i=0;i<12711;i++){
    const x=rand(-42,42),z=rand(-42,42)
    if(rand()>=clearance(x,z))continue
    const tide=.57*sin(z*.313+1.706*sin(.176*x))+.44*sin(.697*z+.561*x)+.19*cos(1.277*z-.322*x)
    const h=rand(.771,1.37)*(1+.321*tide)
    plant(0,x,z,h,rand(.93,1.826),rand(.55,1.019)+.194*tide)
  }
  for(let j=0;j<1996;j++){
    const x=rand(-41.74,41.74),z=rand(-41.74,41.74)
    if(rand()>=clearance(x,z))continue
    const wash=z+.391*x+2.773*sin(.181*x+.09*z)+.792*sin(.413*x-z*.184)
    const tide=sin(wash*.421)+.626*cos(x*.254-z*.217)+.393*sin(x*.81+.396*z)
    const f=tide+rand(-.46,.46)
    const id=f<-.58?2:f>.81?3:1
    const count=rand(2,7)+abs(tide)*1.38
    const sector=rand(0,tau),tone=rand(.659,1.339)
    for(let k=0;k<count;k++){
      const d=rand(.161,1.293),a=sector+k*2.399
      const u=x+1.128*sin(a)*d,v=z+.583*cos(a)*d
      if(rand()>=clearance(u,v))continue
      const h=rand(.641,1.25)*(id===1?.991:1.097)*(1+.16*tide)
      plant(id,u,v,h,rand(.727,1.421),tone*rand(.769,1.249))
    }
  }
  return banks(studio,camera,groups,[grass(true),lavender(),cup(),star()],grass(false))
}
