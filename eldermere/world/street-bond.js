import {random,glaze,hash,PI,iron,oak,lime,beam,disk,curve,archFace,sill} from './street-bench.js'

// Long-and-short work at the house corners. Each return is the end
// of the *same* stone on the next wall. A split corner knocks some of
// the arris away, keeping the alternating bond visible against the sky.
export function quoins(trim,parcel,level,eaves) {
  const {w,d,y,seed,rich,tint,z,turn}=parcel
  const course=.312
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=w*.5*sx,v=d*.5*sz
    const rnd=random(1717+22*seed+336*sx+21*sz)
    const lane=Math.abs(z+v*Math.cos(turn)-x*Math.sin(turn)+217.8)<4.5
    if(!rich&&!lane&&rnd()<.55)continue
    const start=Math.floor((level(x,v)+y-.066)/course)
    const end=Math.floor((eaves+y-.12)/course)
    const hue=glaze(tint,lime,rnd(.22,.51))
    for(let i=start;i<end;i++) {
      if(!rich&&rnd()<.081)continue
      const high=i*course-y
      const q=rnd(.041,.079)
      const chipped=rnd()<.176
      const cut=chipped?rnd(.081,.143):rnd(.029,.057)
      const split=chipped?.41:.87
      const long=rnd(.433,.623),short=rnd(.193,.297)
      const a=i%2?long:short,c=i%2?short:long
      const u=rnd(.011,.026)
      const point=(r,s,h,l)=>[x+sx*r,high+h,v+sz*s,l]
      const edge=(h,p,k,t)=>[
        point(-a,-.028,h,.41*k),
        point(-a+u,p,h,.81*k),
        point(p-cut*t,p,h,.97*k),
        point(p,p-cut*t,h,1.02*k),
        point(p,-c+u,h,.92*k),
        point(-.029,-c,h,.42*k)
      ]
      const foot=edge(rnd(.004,.012),q-.014,.635,split)
      const cap=edge(course-rnd(.013,.031),q,1.09,1)
      const tone=glaze(hue,0x7d7961,rnd(.011,.46))
      const light=rnd(.757,1.072)
      // Well above eye height, bury the shorter ends in the masonry.
      // Retain the bevel at the projecting corner for the silhouette.
      const highCourse=i-start>14&&!chipped
      if(highCourse){
        for(const row of [foot,cap]) {
          row.splice(1,1)
          row.splice(3,1)
        }
      }
      for(let k=0;k<foot.length-1;k++){
        const bevel=k===(highCourse?1:2)
        trim.quad(foot[k],foot[k+1],cap[k+1],cap[k],tone,light*(bevel?1.19:1))
      }
      trim.face(cap,tone,light*1.139)
      trim.face(foot,tone,light*.49,true)
    }
  }
}

// An iron wall tie fixes the end of a floor joist. The eye lies over
// the pin and the two long flattened ends are let into the stone.
export function wallTie(b,x,y,seed) {
  const lean=(hash(349,seed)-.5)*.24
  const rust=glaze(iron,0x8b6841,hash(451,seed)*.6)
  const width=.074
  for(const s of [-1,1]){
    const u=x+s*(.164+lean),v=y+s*.423
    beam(b.metal,x,y,u,v,.082,width,.078,rust)
    disk(b.metal,u,v,.126,.047,.057,rust,7)
    disk(b.metal,u,v,.13,.014,.019,iron,6)
  }
  b.metal.prism(x,y-.086,.111,.051,.049,.194,iron,7)
  b.metal.rod([x,y,.01],[x,y,.189],.064,iron,8,.039)
  disk(b.metal,x,y,.191,.037,.043,0x8d7657,7)
}

// Small barred cellar openings. Their flat weather boards sit behind
// the grating, at a slight pitch to let rain drain back outside.
export function cellar(b,x,y,w,tint,seed) {
  const r=w*.5, h=.339
  const lip=glaze(tint,0xb59672,.48)
  archFace(b.metal,x,y,.017,r,h,.101,0x201c1a,.5,8)
  for(let i=0;i<4;i++){
    const v=y+i*h/4
    b.oak.quad([x-r,v,.053,.83],[x+r,v,.053,.71],[x+r,v+.071,.021,.41],
      [x-r,v+.071,.021,.34],oak)
  }
  for(let i=-2;i<=2;i++){
    const u=x+r*i*.361,v=u+.02*(hash(seed,i)-.5)
    b.metal.rod([u,y-.014,.074],[v,y+h+.089,.079],.019,iron,5)
  }
  for(const s of [-1,1])sill(b.trim,x+s*(r+.05),y+h*.5,.042,.116,h+.09,.161,tint)
  sill(b.trim,x,y-.047,.041,w+.319,.096,.19,lip)
  for(let i=0;i<7;i++){
    const arc=(j,k,l)=>curve(x,y+h,r,.104,.112+l,PI*(i+j)/7,k)
    const shade=.69+.38*hash(seed,i+71)
    b.trim.quad(arc(.033,0,0),arc(.033,.13,0),arc(.98,.13,0),arc(.98,0,0),lip,shade)
    b.trim.quad(arc(.033,.13,0),arc(.033,.13,-.127),arc(.98,.13,-.127),arc(.98,.13,0),lip,shade*.84)
  }
}
