import {hash,PI,TAU,random} from '../land.js'
import {archPoint} from '../masonry.js'
import {archway,lancet} from '../city-mason.js'
import {C,block,place,settle,hoop,shaft,crocket} from './drowned-fabric.js'

const {cos,sin}=Math
const X=-11.68,Z=307.57,tilt=-.156,face=PI-.173
const Y=6.287
const pigment=[0x26887c,0xb16924,0x476f83,0x962736,0xdbaa4d]

// Surviving tracery of the drowned transept. Each light is assembled
// like a stone window, with three smaller curved foils under a taller
// point. The outermost quadrant has come away, leaving naked stubs.
function petals(q) {
  for(const [i,r,w] of [[0,.643,.147],[1,1.046,.174],[2,1.264,.079]]){
    hoop(q.trim,0,Y,.152+i*.077,r,w,i===2?C.ivory:C.break,24,.67)
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12,b=a+PI/12
    const full=i<1||i>4
    const glass=i===0||i===5||i===7||i===9||i===10
    const ray=(phi,r,z=.19)=>[sin(phi)*r,Y+cos(phi)*r,z]
    const petal=(d,r,w=.093,f=.172)=>[r*sin(b)+d*cos(b),Y+r*cos(b)-d*sin(b),f,w]
    if(i!==3){
      const stem=(full||i===1)?4.568:i===2?2.53:1.83
      q.trim.rod(ray(a,1.113),ray(a,stem),.143,C.break,7,.097)
      q.trim.rod(ray(a,1.222,.33),ray(a,stem,.329),.046,C.ivory,5,.041)
    }
    if(full){
      for(const s of [-1,1]){
        const light=[petal(0,1.219,.089),petal(s*.322,1.787),petal(s*.502,2.552),
          petal(s*.511,2.806),petal(s*.333,3.029,.086),petal(s*.287,3.466,.107),
          petal(0,3.892,.073)]
        q.trim.tube(light,C.break,5)
        q.trim.tube([petal(.329*s,3.026,.061),petal(.584*s,3.343,.082),petal(.632*s,3.635,.087),
          petal(.531*s,3.934,.072),petal(0,4.401,.109)],C.ash,5)
        if(glass)for(let j=0;j<light.length-1;j++){
          if(i===7&&j>3||i===10&&j===2||i===0&&j>4)continue
          const l=light[j].slice(0,3),r=light[j+1].slice(0,3)
          const axis=p=>p[0]*sin(b)+(p[1]-Y)*cos(b)
          const pivot=d=>petal(0,d,0,.107).slice(0,3)
          const u=axis(l),v=axis(r)
          const mid=pivot((u+v)*.5),A=pivot(u),B=pivot(v)
          l[2]=r[2]=.107
          if(j>0)q.glass.triangle(l,A,mid,pigment[(i+2)%5],.74)
          if(j<5)q.glass.triangle(r,B,mid,pigment[(i+3)%5],.847)
          if(hash(i*17+s,j)>.234)q.glass.triangle(l,r,mid,pigment[(j+i)%5],.661)
          if(j>0||s>0)q.trim.rod(l,mid,.021,C.iron,4)
          if(j<5||s>0)q.trim.rod(r,mid,.021,C.iron,4)
        }
      }
      const c=ray(a,3.727)
      hoop(q.trim,c[0],c[1],.229,.339,.067,C.ivory,12)
    }else if(i===1||i===4) {
      q.trim.tube([petal(0,1.277),petal(-.31,1.883),petal(-.467,2.257,.069)],C.ash,5)
    }
    if(i%2===0){
      q.gilt.tube([ray(a-.419,.636,.21).concat(.063),ray(a,.363,.273).concat(.083),
        ray(a+.419,.636,.21).concat(.063)],C.gold,5)
    }
    if(i!==1&&i!==2){
      q.glass.triangle([0,Y,.225],ray(a,.613,.143),ray(a+PI/6,.613,.143),
        i%2?0x3d918e:0xbc6232,.784)
      q.trim.rod([0,Y,.223],ray(a,.654,.151),.026,C.iron,4,.03)
    }
  }
}

function wheel(q) {
  const p=(a,r,d,lum=1)=>[sin(a)*r,Y+cos(a)*r,d,lum]
  const rnd=random(7514)
  // Each voussoir has a shadowed undercut, two polished lips and a
  // recessed bevel, wrapping right through to the former choir.
  const n=48
  for(let i=15;i<51;i++){
    const a=TAU*i/n+.0019,b=TAU*(i+1)/n-.0016
    const r=rnd(-.039,.019)
    const side=(t,chipped=0)=>[
      p(t,4.53,-.559,.521),p(t,4.417,.034,.743),p(t,4.413,.263,.792),
      p(t,4.568,.373,1.347),p(t,4.687,.232,.733),
      p(t,4.812,.223,.842),p(t,4.904,.437+r,1.211),
      p(t,5.137+chipped,.437+r,.981),p(t,5.234+chipped,.279,.786),
      p(t,5.234+chipped,-.568,.814)
    ]
    const A=side(a,i===15?.287:r*.39),B=side(b,i===50?-.177:r)
    const light=rnd(.779,1.127)
    for(let k=0;k<A.length;k++){
      const j=(k+1)%A.length
      q.trim.quad(A[k],B[k],B[j],A[j],C.break,light)
    }
    q.trim.face(A,C.tuff,.617)
    q.trim.face(B,C.tuff,.688,true)
    if(i%4===0)q.trim.rod(p(a,4.797,.217),p(a,4.82,.479),.105,C.ivory,5,.067)
  }
  petals(q)
}

function roseLedge(q) {
  const ran=random(9256)
  q.wall.box(0,.791,-.221,11.289,1.214,1.35,C.tuff,.913,.067)
  for(let j=0;j<11;j++){
    const u=j-5,z=ran(-.141,.09)
    q.trim.box(u,1.392+ran(-.03,.031),z,.988,.312,1.416,C.break,ran(.871,1.04),.093)
  }
  // The triangular spandrels sustain the wheel along the bottom, but
  // the tall inner lancets have fallen into the water on the right.
  for(const s of [-1,1]){
    const x=5.173*s,h=s<0?13.563:5.017
    shaft(q,x,-.029,.146,h,.756,true,s>0)
    if(s<0){
      crocket(q,x,h+.107,-.028,.785,4.786)
      lancet(q,x,7.886,.761,.487,2.62,false,1,C.ivory)
      q.wall.box(-4.337,8.963,-.333,.826,6.342,.867,C.tuff)
      for(let i=0;i<6;i++){
        q.wall.box(-3.891+i*.514,11.671-i*.146,-.267+.038*sin(i*4.87),
          .503,1.917-i*.186,.801,C.ash,ran(.71,.982),.031)
      }
    }
    q.trim.box(x,2.111,-.036,1.87,.286,1.686,C.break,.831,.083)
    for(let i=0;i<9;i++){
      const t=PI*.5*i/9,u=PI*.5*(i+1)/9
      const at=(v,d,y)=>[s*sin(v)*5.033,y??(Y-cos(v)*5.03),d]
      for(const d of [.147,-.637])
        q.wall.quad(at(t,d,1.253),at(u,d,1.253),at(u,d),at(t,d),C.tuff,ran(.747,1.086))
    }
    shaft(q,3.814*s,.234,1.166,1.916,.351,true)
  }
}

// The remains of a rib vault have torn through the nave. A whole
// crossing survives at the back and can still be ridden through.
export function halfRib(q,x,y,z,r,rise,t,side,width=.86) {
  const rnd=random((x*711+y*334)|0)
  const cross=(f,w,d,lit=.88)=>{
    const [u,v]=archPoint(r+w,rise+w*1.11,f)
    return [x+side*u,y+v,z+d,lit]
  }
  const n=Math.ceil(12*t)
  for(let j=0;j<n;j++){
    const a=j*t/n,b=(j+1)*t/n
    const w=width*rnd(.94,1.037)
    const rock=s=>[cross(s,0,-w*.68,.576),cross(s,0,w*.366,.764),cross(s,w*.114,w*.5,1.12),
      cross(s,w*.389,w*.542,.878),cross(s,w*.457,w*.739,1.17),cross(s,w,w*.673,.937),cross(s,w,-w*.68,.709)]
    const A=rock(a+.0008),B=rock(b-.0007)
    for(let k=0;k<A.length;k++){
      const i=(k+1)%A.length
      q.trim.quad(A[k],B[k],B[i],A[i],C.break,rnd(.819,1.031))
    }
    q.trim.face(A,C.ash,.619)
    q.trim.face(B,C.ash,.681)
  }
}

export function transept(state,q){
  const {nav}=state
  const p=block()
  wheel(p)
  roseLedge(p)
  settle(q,p,X,.468,Z,face,tilt,-.051)
  // The low plinth and the two piers are tilted as one mass. Short
  // overlapping boxes follow the rake, with room to turn at both ends.
  for(let i=-3;i<=3;i++){
    const t=i*1.557
    nav.block(X+t,Z+.173*t,1.886,1.596,i>2?15.942:10.18,.412)
  }
  nav.trunk(-17.164,306.768,1.075,5.751,.327)
  nav.trunk(-6.756,308.791,1.065,15.741,.327)
  const aisle=block()
  archway(aisle,{y:.539,z:.573,width:9.374,r:3.846,spring:4.601,rise:4.869,
    top:10.36,depth:1.149,thick:.436,n:10,color:C.tuff,edge:C.break})
  for(const s of [-1,1]){
    const u=s*4.354
    shaft(aisle,u,.579,.16,4.961,.46,true)
    shaft(aisle,u,-.625,.379,4.783,.462)
    shaft(aisle,u,.071,5.178,6.183,.428,true,s>0)
    if(s<0)crocket(aisle,u,11.322,.071,.544,4.61)
    for(let j=0;j<4;j++){
      const x=(j+.5)*1.081*s
      if(s>0&&j>1)continue
      aisle.trim.box(x,10.935,.003,1.063,.27,1.339,C.ivory,.967,.025)
      lancet(aisle,x,9.144,.603,.596,1.293,false,1,C.break)
    }
  }
  halfRib(aisle,8.963,5.16,0,3.935,5.11,.537,-1)
  place(q,aisle,-16.561,0,319.489,PI*.5)
  for(const s of [-1,1])nav.block(-16.561,319.489+s*4.354,2.019,1.064,s===1?15.41:10.843,.354)
  nav.block(-16.561,319.489,1.471,7.617,6.114,5.1,true)
  nav.block(-16.561,313.351,1.434,3.71,4.533,5.1,true)
}
