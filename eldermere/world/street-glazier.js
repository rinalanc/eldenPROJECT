import {hash,glaze,curve,PI,iron,sill,band,disk} from './street-bench.js'

// Cut individual quarries from a diamond grid, including the half panes
// against the frame. Thin slivers of lead show through the joints.
export function quarries(b,x,y,z,r,spring,lit,seed) {
  const cols=r>.43?4:r>.283?3:2
  const rows=Math.max(2,Math.round(spring/(r*2.8/cols)))
  const a=r/cols,h=.5*spring/rows
  const grain=hash(seed,317)
  const tint=lit?glaze(0xd59041,0xce7943,grain):glaze(0x495648,0x74573c,grain)
  const inset=lit?0xf0cb70:0x73836a
  const face=b.glass
  // The central lozenge carries a slightly warmer stain. A few damaged
  // lights are covered by vellum or lost entirely in the upper storeys.
  for(let j=0;j<=rows*2;j++)for(let i=j%2;i<=2*cols;i+=2){
    const u=x-r+i*a,v=y+h*j
    const m=hash(seed+3*i,71+j),q=hash(seed+11*j,i+57)
    if(!lit&&q<.084)continue
    const depth=z+.007+.003*m
    const panel=[]
    if(j>0)panel.push([u,v-h+.013,depth,.73])
    if(i<2*cols)panel.push([u+a-.009,v,depth,.817])
    if(j<rows*2)panel.push([u,v+h-.013,depth,1])
    if(i>0)panel.push([u-a+.009,v,depth,.932])
    if(panel.length===2)panel.push([u,v,depth,.756])
    const pigment=glaze(tint,inset,m>.91?.81:m*.39)
    const lustre=lit?.58+.57*q:.498+.552*q
    face.face(panel,pigment,lustre)
  }
}

// A hood with a projecting drip, returned over a pair of small carved
// stops at the spring line. The shadow runs right around each reveal.
export function labelMould(b,x,y,z,r,h,rim,tint,rank,seed) {
  const n=rank>1?14:10
  const label=b.trim
  const lip=rank>1?.206:.148
  const ring=rim+(rank>1?.009:-.012)
  const key=glaze(tint,0xc9b58a,.32)
  const section=(i,t,d,l)=>{
    const [X,Y,Z]=curve(x,y,r,h,z+d,i*PI/n,ring+t)
    return [X,Y,Z,l,4.3+t*1.87,(r+h)*i*PI/(n*2)]
  }
  for(let j=0;j<n;j++) {
    const shade=.744+.339*hash(seed,j)
    const a=section(j,.005,lip-.024,.72),c=section(j+1,.005,lip-.024,.68)
    const p=section(j,.068,lip,1),q=section(j+1,.068,lip,1)
    label.quad(a,p,q,c,key,shade)
    label.quad(p,section(j,.129,-.011,.64),section(j+1,.129,-.011,.61),q,tint,shade)
    label.quad(c,section(j+1,-.011,.047,.48),section(j,-.011,.047,.46),a,tint,shade)
  }
  for(const sign of [-1,1]){
    const u=x+sign*(r+rim+.04)
    sill(label,u,y-.067,z+.062,.194,.136,lip+.038,key,.894)
    if(rank>1){
      disk(b.metal,u,y-.08,z+.189,.043,.044,iron,9)
      band(label,u,y-.08,z+.212,.057,.019,.025,tint,8)
    }
  }
}
