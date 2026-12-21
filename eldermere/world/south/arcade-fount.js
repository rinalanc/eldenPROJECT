import {random,TAU} from '../land.js'
import {sides,piers,spring,cornice,ash,flint,shale,chalk,tarn,ore,gilt,polygon,hoop,curve} from './arcade-carve.js'

const {PI,cos,sin}=Math
function lantern(q,x,y,z,r,h,split) {
  polygon(q.bone,x,z,[[y,r*.734,r*.734,.523],[y+h*.103,r,r,.91],
    [y+h*.16,r,r,1.132],[y+h*.18,r*.74,r*.74,.691]],ash)
  const top=split?.53:.96
  q.bone.turn(x,z,[[y+h*.14,r*.853,.793],[y+h*.374,r*.76,.876],
    [y+h*.43,r*.84,1.092],[y+h*.458,r*.749,.726],
    [y+h*top,r*(split?.461:.034),1.017]],split?flint:tarn,6,.384)
  if(!split)q.gold.prism(x,y+h*.829,z,r*.221,.012,h*.255,ore,6)
  for(const s of sides)for(let j=0;j<(split?1:3);j++){
    const a=.456+.131*j,d=(1-a)*1.597*r
    q.trim.tube([[x+s*d*.69,y+h*a,z,r*.149],[x+s*d*1.135,y+h*(a+.031),z,r*.195],
      [x+s*d*1.096,y+h*(a+.092),z,r*.061]],ash,5)
  }
}

function tower(q,x,scale,old) {
  const y=cornice+1.427,r=1.102*scale,h=4.16*scale
  const b=y+h
  polygon(q.wall,x,0,[[y-.381,r*1.472,r*1.472,.62],[y+.117,r*1.417,r*1.417,.71],
    [y+.34,r*1.253,r*1.253,1.184]],ash)
  for(const s of sides)for(const f of sides){
    const a=x+s*r,w=f*r
    q.bone.turn(a,w,[[y+.183,r*.427,.631],[y+.816,r*.368,.891],[y+.93,r*.218,1.039],
      [b-.488,r*.209,.843],[b-.121,r*.418,.986],[b,r*.381,.783]],ash,6)
    lantern(q,x+s*r*1.122,b-.342,f*r*1.117,.363*r,2.996*scale,old&&s*f>0)
  }
  // Sweep the full arch through one shared crown. Two independent
  // half-tubes flatten into each other on the plane of the apex.
  for(const s of sides)for(const across of [false,true]){
    const line=[]
    for(let k=-8;k<=8;k++){
      const [u,v]=curve(r,1.394*r,1-Math.abs(k)/8)
      const d=Math.sign(k)*u
      line.push([x+(across?d:s*r),b-1.285*r+v,across?s*r:d,r*.191])
    }
    q.bone.tube(line,chalk,6)
  }
  polygon(q.bone,x,0,[[b-.122,r*1.218,r*1.218,.634],[b+.12,r*1.461,r*1.461,.944],
    [b+.434,r*1.409,r*1.409,1.173]],ash)
  // Bronze baluster inside the open lantern. Its four pointed windows
  // break up the skyline before the last needle of green copper.
  q.gold.turn(x,0,[[y+h*.302,.017,.596],[y+h*.417,r*.411,.981],
    [y+h*.616,r*.325,.947],[y+h*.67,r*.511,.87],[y+h*.723,r*.263,.71],
    [b+.11,r*.12,.77]],ore,8)
  const t=old?6.4*scale:8.23*scale
  q.bone.turn(x,0,[[b+.32,r*1.354,.79],[b+.963,r*1.162,.836],
    [b+1.854,r*.813,1.062],[b+t*.67,r*.389,.884],[b+t,r*.062,.85]],tarn,8,.393)
  for(let i=0;i<8;i++){
    const a=TAU*i/8+.393
    const p=(d,u,v)=>[x+d*r*sin(a),b+u,d*r*cos(a),v]
    q.trim.tube([p(1.373,.278,.115),p(1.207,.98,.094),p(.846,1.833,.083),
      p(.389,t*.67,.063),p(.061,t,.047)],flint,5)
  }
  q.bone.prism(x,b+t-.21,0,.134,.017,2.13*scale,ore,6)
  hoop(q.gold,x,b+t+.467,0,.421*scale,.059,gilt)
  return b+t+1.728*scale
}

export function riser(q,i) {
  const x=piers[i],r=random(x*712)
  // The raised abutment passes through the coping and carries the
  // lantern floor. Keep its exposed ledge clear of the channel roof.
  const tip=cornice+(i===1||i===4?1.168:.872)
  polygon(q.wall,x,0,[[spring-.086,1.276,2.319,.631],[spring+.536,1.217,2.337,.77],
    [spring+1.261,1.141,2.481,.945],[spring+4.592,.982,2.396,.84],
    [spring+12.924,.746,2.039,.776],[cornice,.721,2.022,.88],
    [tip,1.033,2.016,.91]],ash)
  for(const f of sides){
    const z=f*2.02
    for(const t of sides){
      q.bone.tube([[x+t*.956,spring+.042,f*2.314,.209,.667],
        [x+t*.95,spring+4.324,f*2.291,.195,.93],[x+t*.666,spring+12.618,z,.16,.741],
        [x+t*.63,cornice-.678,z,.196,1.022]],ash,7)
    }
    polygon(q.bone,x,z,[[spring+1.786,1.292,.527,.698],[spring+1.957,1.412,.705,1.042],
      [spring+2.277,1.291,.586,1.09]],chalk)
    // Small rose above the runnel. Its bronze centre and mouldings lie
    // in a shallow socket so the stone shadow remains continuous.
    const y=spring+10.702
    q.bone.rod([x,y,f*1.795],[x,y,f*2.634],1.481,shale,12,1.322)
    q.bone.face(Array.from({length:12},(_,i)=>[x+1.335*cos(i*PI/6),y+1.335*sin(i*PI/6),f*2.627]),shale,.85)
    hoop(q.bone,x,y,f*2.63,1.34,.191,chalk)
    for(let n=0;n<6;n++){
      const a=n*PI/3
      hoop(q.trim,x+.61*sin(a),y+.61*cos(a),f*2.694,.325,.084,ash,.878,8)
    }
    q.gold.rod([x,y,f*2.098],[x,y,f*2.817],.442,ore,8,.217)
    q.bone.turn(x,z,[[spring+12.031,.532,.641],[spring+12.433,.721,.944],
      [spring+12.787,.766,.853],[cornice-1.045,.547,.82],[cornice-.364,.883,1.039]],ash,6)
    lantern(q,x,cornice-.706,z,.706,r(3.783,5.288),i===3||i===5&&f<0)
  }
  if(i===1||i===4)return tower(q,x,i===1?.921:1.243,i===1)
  if(i===3){
    q.wall.box(x,cornice+1.476,0,2.371,2.133,3.141,flint,.937,.27)
    for(const s of sides)for(const f of sides){
      lantern(q,x+s*.87,cornice+2.239,f*1.104,.639,r(3.09,6.059),s<0)
    }
  }
  if(i===0||i===5){
    for(const f of sides){
      const peak=tip+.59+r(1.129,2.463)*.5
      polygon(q.wall,x+f*.413,f*.741,[[cornice+.24,.7285,.9495,.758,.183],[peak,.7285,.9495,.871,.183]],
        flint,{bottom:false,yaw:.223})
    }
  }
  return tip
}
