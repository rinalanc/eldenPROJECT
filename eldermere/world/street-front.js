import {PI,hash,mix,glaze,iron,pitch,oak,lime,masonry,gilt,brass,curve,archedTop,archFace,
  panel,beam,sill,disk,band,strip,jambUV,block} from './street-bench.js'
import {quarries,labelMould} from './street-glazier.js'
const {abs,sin,cos,max,min}=Math

// Section through a window, inwards from the brightest edge. The upper
// reveal is built in the same plane as the wall behind the moulding.
function cut(b,block,a,c,base,top,z,x,bottom,r,spring,h,n,color,trim,w,deep,rank){
  const middle=bottom+spring
  panel(block,a,x-r,base,top,z,color,.716,.48)
  panel(block,x+r,c,base,top,z,color,.716,.48)
  panel(block,x-r,x+r,base,bottom,z,color,.73,.46)
  const way=[]
  for(let i=0;i<=n;i++){
    const t=i*PI/n,v=curve(x,middle,r,h,z,t)
    way.push([v,[v[0],top,z,.47]])
  }
  strip(block,way,color,.883)
  // The dark inner splay is cut back a handbreadth.
  const face=b.trim
  const near=rank>1?.113:rank?.078:.031
  for(const sign of [-1,1]){
    const u=x+r*sign,m=x+sign*(r+w),first=face.count
    face.quad([u,bottom,z-deep,.18],[u,bottom,z+near,.69],
      [u,middle,z+near,.61],[u,middle,z-deep,.149],trim)
    face.quad([m,bottom,z+near,.68],[m,bottom,z-.013,.36],
      [m,middle,z-.013,.419],[m,middle,z+near,.657],trim)
    const rows=rank>1?max(2,Math.round(spring/.379)):1
    const shade=.798+.08*sign
    const depth=rank>1?.029:.01
    const plane=j=>z+near+.006*hash(j,x*11)
    for(let j=0;j<rows;j++){
      const low=bottom+spring*j/rows,cel=bottom+spring*(j+1)/rows
      const floor=low+(j?.016:0),p=plane(j)
      const k=shade*(.739+.37*hash(j,Math.round(x*7)+sign))
      const v=rank?u+sign*w*.319:u
      panel(face,min(v,m),max(v,m),floor,cel,p,trim,k,k*.874)
      if(rank){
        face.quad([v,floor,p],[v,cel,p],[u,cel,p-depth,.386],[u,floor,p-depth,.487],trim,k)
      }
      if(j){
        // Cut the joint into the reveal. Its two folds meet the actual
        // faces of the courses above and below at their different depths.
        const last=plane(j-1)
        face.quad([m,low,last],[m,floor,p],[v,floor,p,.5],[v,low,last,.75],0x483934)
        face.quad([v,low,last],[v,floor,p],[u,floor,p-depth,.4],[u,low,last-depth,.61],0x483934)
      }
    }
    jambUV(face,first,u,sign,w)
    if(rank>1){
      const px=m-sign*w*.5
      sill(face,px,bottom+.104,z+.083,w+.063,.227,.222,trim,.72)
      sill(face,px,middle-.052,z+.102,w+.069,.095,.25,trim,1.06)
      sill(face,px,middle-.14,z+.075,w+.026,.055,.231,trim,.68)
    }
  }
  const offset=max(0,(h*h-r*r)/(2*r))
  const length=offset?2*(r+offset)*Math.acos(offset/(r+offset)):PI*(r+h)*.5
  const depthAt=i=>near+(i===n/2&&rank>1?.022:.001)+.004*hash(i,x*214)
  for(let i=0;i<n;i++){
    const da=PI/n,from=da*i,to=from+da
    const section=(a,g,p)=>[...curve(x,middle,r,h,z+p,a,g),1,4+min(1,g/w),a*length/PI]
    const k=.742+.316*hash(i,Math.round(4*x))
    const p=depthAt(i),t=depthAt(i+1)
    const bevel=rank?w*.32:0, inset=rank?.023:0
    const f=section(from,bevel,p),q=section(to,bevel,t)
    const u=section(from,w,p),v=section(to,w,t)
    if(rank>1){
      const d=from+da*.076,h=mix(p,t,.076)
      const left=section(d,bevel,h),right=section(d,w,h)
      face.quad(f,u,right,left,0x483938,.479)
      face.quad(left,right,v,q,trim,k)
    }else face.quad(f,u,v,q,trim,k)
    face.quad(section(from,0,-deep),section(to,0,-deep),section(to,0,t-inset),section(from,0,p-inset),trim,k*.332)
    face.quad(u,section(from,w,-.018),section(to,w,-.018),v,trim,k*.637)
    if(rank)face.quad(f,q,section(to,0,t-inset),section(from,0,p-inset),trim,k*.552)
    if(rank>1){
      // A proud weather drip follows the exact edge of every course.
      face.quad(section(from,w-.014,p+.019),section(from,w+.033,p+.016),
        section(to,w+.033,t+.016),section(to,w-.014,t+.019),trim,k*1.24)
    }
  }
  if(rank>1){
    const y=middle+h+w
    face.quad([x-w*.33,y-w*.883,z+near+.049],[x+w*.33,y-w*.883,z+near+.049],
      [x+w*.54,y+.097,z+near+.076],[x-w*.54,y+.097,z+near+.076],lime)
    disk(b.metal,x,y-.041,z+near+.077,.033,.036,iron,6)
  }
}

// Iron strap ends sit against each door leaf. The outer pintle lies in
// a low socket and the stem tapers into two hammered scrolls.
function strapwork(b,x,y,z,r,v){
  const ironwork=b.metal
  for(const s of [-1,1]){
    const u=x+s*r*.962,end=x+s*r*.219
    const root=x+s*r*.743
    const green=glaze(0x54422e,0x666750,.49+.211*s)
    beam(ironwork,u,y,end,y,z,.076,.042,iron)
    const pin=x+s*r*.944
    ironwork.box(pin,y,z-.004,.147,.192,.073,iron,.872)
    ironwork.prism(pin,y-.116,z+.03,.033,.033,.232,green,7)
    for(const sign of [-1,1]){
      const a=sign*.136,start=x+s*r*.613
      const corners=[[u,y+sign*.042,z+.026,.747],[root,y+sign*.073,z+.032,.903],
        [end,y+sign*.026,z+.026,.879],[end+s*.016,y,z+.026,.773],[u,y,z+.026,.794]]
      ironwork.face(corners,green)
      ironwork.tube([[start,y,z+.032,.024],[start-s*.12,y+a*.78,z+.023,.022],
        [start-s*.18,y+a,z+.018,.02],[start-s*.211,y+a*.714,z+.024,.014],
        [start-s*.193,y+a*.52,z+.021,.006]],green,5)
      disk(ironwork,root,y+sign*.054,z+.038,.03,.033,iron,6)
      disk(b.gilt,root,y+sign*.054,z+.041,.011,.011,v,5,.816)
      const q=y+sign*.109
      ironwork.prism(pin,q-.014,z+.03,.039,.039,.028,0x8d7745,8)
    }
    for(const t of [.094,.421,.907]){
      const a=mix(u,end,t)
      ironwork.rod([a,y,z-.029],[a,y,z+.036],.018,iron,5,.021)
      disk(b.gilt,a,y,z+.038,.014,.015,v,6)
    }
    disk(ironwork,end,y,z+.033,.055,.056,green,8)
    disk(ironwork,end,y,z+.035,.031,.033,0x2b2523,7)
  }
}
export function door(b,x,y,z,r,spring,h,rank,wood,pull){
  const br=b.oak,ironwork=b.metal
  const n=rank?10:6
  archFace(ironwork,x,y,z-.012,r,spring,h,pitch,.355,12)
  const split=rank>1&&r>.628, transom=rank>1&&spring>2.02
  const p=transom?spring-.082:spring+.034
  if(transom) {
    archFace(b.glass,x,y+p,z-.002,r,spring-p,h,0xb67c3c,.581,16)
    for(let j=-6;j<=6;j++){
      const a=j*.155*r
      const d=archedTop(a,r,h)
      // The spokes meet the boss at separate mortises. Taper each
      // cheek toward the middle so there are no stacked fan blades.
      const cy=y+p+.123,dy=y+spring+d-cy,len=Math.hypot(a,dy)
      const end=(t,side,width,depth)=>[x+t*a+side*width*dy/len,cy+t*dy-side*width*a/len,z+depth]
      const foot=.101/len
      ironwork.quad(end(foot,-1,.005,.048),end(foot,1,.005,.048),end(1,1,.014,.048),end(1,-1,.014,.048),iron)
      for(const s of [-1,1])ironwork.quad(end(foot,s,.005,.048),end(1,s,.014,.048),
        end(1,s,.014,.016),end(foot,s,.005,.016),iron,.747)
    }
    disk(ironwork,x,y+p+.123,z+.055,.119,.119,iron)
    band(b.gilt,x,y+p+.128,z+.064,.105,.021,.013,brass)
    disk(b.gilt,x,y+p+.128,z+.073,.038,.043,brass,8)
    sill(br,x,y+p,z+.061,r*2.14,.131,.137,wood)
  }
  for(let i=0;i<n;i++){
    const a=r*(i*2/n-1)+.005,c=a+2*r/n-.010
    const ya=y+(transom?p:spring+archedTop(a,r,h)),yc=y+(transom?p:spring+archedTop(c,r,h))
    const q=z+.009*hash(i,rank)
    br.quad([x+a,y,q,.36,4,0],[x+c,y,q,.51,5,0],[x+c,yc,q,.879,5,1],[x+a,ya,q,.676,4,1],wood,.79+.34*hash(i,13))
    if(rank>1)panel(br,x+a,x+a+.018,y+.046,min(ya,yc)-.031,q+.011,0xb88854,.386,.783)
  }
  const bottom=y+.291,upper=y+p-.314
  if(split){
    for(const m of [-1,1]){
      const a=x+m*.06
      beam(br,a,y,a,y+p,z+.039,.083,.077,wood)
    }
    for(const location of [bottom,upper])strapwork(b,x,location,z+.027,r,brass)
  }else for(const location of [bottom,upper])sill(br,x,location,z+.028,1.953*r,.093,.089,wood)
  const u=x+.232*r,v=y+min(1.193,spring*.627)
  if(rank>0){
    ironwork.rod([u,v,z],[u,v,z+.062],.081,iron,8,.088)
    disk(ironwork,u,v,z+.063,.092,.128,iron)
    ironwork.rod([u,v+.042,z+.063],[u,v+.042,z+.121],.02,pull,6,.028)
    disk(b.gilt,u,v+.042,z+.123,.027,.03,brass)
    band(b.gilt,u,v-.044,z+.108,.088,.018,.027,pull,14)
    if(rank>1){
      // A keyhole with a hard shoulder, opening into the darker plank.
      const p=x-.197*r
      ironwork.box(p,v,z+.028,.108,.177,.047,iron,.911)
      disk(ironwork,p,v+.042,z+.053,.061,.07,0x785936,9)
      disk(b.gilt,p,v+.036,z+.056,.037,.039,brass,8,.837)
      disk(ironwork,p,v+.036,z+.058,.016,.017,pitch,7)
      ironwork.quad([p-.018,v-.039,z+.058],[p+.018,v-.039,z+.058],
        [p+.008,v+.019,z+.058],[p-.008,v+.019,z+.058],pitch)
    }
    if(rank>1)for(let i=0;i<8;i++){
      const a=i*PI/4
      disk(b.gilt,u+.076*cos(a),v+.094*sin(a),z+.074,.009,.009,brass,4)
    }
    sill(b.trim,x,y+.014,z+.13,2*r+.24,.129,.47,masonry,.91)
  }
}
function pane(b,x,y,z,r,spring,h,rank,lit,trim,shape,seed){
  const frame=b.trim,bar=b.metal
  const n=rank?12:8
  const tint=lit?shape===2?0xb37939:0xe29a48:0x231e21
  archFace(lit?b.glass:bar,x,y,z,r,spring,h,tint,lit?1:.519,n)
  const peak=y+spring+h
  const sides=rank>1||r>.49
  const width=sides?.061:.039
  if(rank){
    const leaded=seed!=null&&r>.187&&spring>.417&&(!lit||hash(seed,67)>.31)
    if(leaded){
      if(lit)panel(bar,x-r,x+r,y,y+spring,z+.003,iron,.684,.599)
      quarries(b,x,y,z,r,spring,lit,seed)
    }else if(lit&&rank>1)for(const s of [-1,1]){
      panel(b.glass,x+(s>0?.015:-r+.026),x+(s>0?r-.026:-.015),
        y+.026,y+spring-.083,z+.008,s>0?0xdaa758:0xbc6538,.786,1.12)
    }
    beam(frame,x,y,x,peak,z+.036,width,.061,trim,.623)
    if(sides)for(const sign of [-1,1]){
      const a=x+sign*.49*r
      beam(bar,a,y,a,y+spring,z+.034,.024,.026,iron)
    }
    for(const k of sides?[.36,.693,1]:[.62,1]){
      const j=y+spring*k
      sill(bar,x,j,z+.052,2*r-.012,.04,.045,iron)
    }
    if(!leaded&&lit&&r>.265&&spring>.39){
      // Overlapping lead cames rest on the iron transom. Each circle
      // catches the windowsill light on the inner edge of its lower arc.
      const across=r>.41?4:2
      const step=2*r/across
      const rows=max(1,Math.round(spring/step))
      const radius=min(spring/rows,step)*.455
      for(let i=0;i<across;i++)for(let j=0;j<rows;j++){
        const a=x-r+step*(i+.5),p=y+(j+.5)*spring/rows
        band(bar,a,p,z+.022,radius,.012,.01,iron,12)
        if((i+j)%3===1)disk(b.glass,a,p,z+.02,radius-.014,radius-.014,0xe8a654,12,.86)
      }
    }
    if(rank>1&&shape===1){
      const p=peak-h*.36
      band(frame,x,p,z+.051,min(.218*r/.58,.341*h),.059,.049,trim,10)
      for(const s of [-1,1]){
        const a=x+s*r*.484,rad=.474*r
        const points=[]
        for(let j=0;j<=8;j++)points.push([...curve(a,y+spring,rad,h*.489,z+.052,j*PI/8),.026])
        frame.tube(points,trim,5,.76)
      }
      if(!leaded&&lit)for(const s of [-1,1])for(let k=-3;k<=6;k++){
        const dx=k*.247, slope=.726*s
        if(k===0&&s<0)continue
        const low=max(0,(-r-dx)/slope),high=min(spring,(r-dx)/slope)
        const y0=s>0?low:max(0,(r-dx)/slope), y1=s>0?high:min(spring,(-r-dx)/slope)
        if(y1-y0<.039)continue
        bar.rod([x+dx+y0*slope,y+y0,z+.031],[x+dx+y1*slope,y+y1,z+.031],.008,iron,3)
      }
    }
  }else if(r>.3){
    panel(bar,x-.024,x+.024,y,peak,z+.019,iron)
    panel(bar,x-r,x+r,y+spring*.593,y+spring*.593+.039,z+.028,iron)
  }
}
// A wall is partitioned at the gaps between the shutters, never through
// a window. Each recess retains a real soffit, jamb and inner lining.
export function bay(b,wall,x0,x1,y0,y1,z,slot,pigment,rank=1){
  const {x,bottom:y,r=.493,spring=1.245,rise=r,gate=false,lit=false,trim=lime,wood=oak,style=0}=slot
  const depth=slot.depth??(rank>1?.278:rank?.179:.104)
  const w=slot.rim??(gate?.214:rank>1?.134:.091)
  const n=rank>1?14:rank?10:6
  cut(b,wall,x0,x1,y0,y1,z,x,y,r,spring,rise,n,pigment,trim,w,depth,rank)
  if(slot.hood&&rank>0)labelMould(b,x,y+spring,z,r,rise,w,trim,rank,slot.seed)
  if(gate){
    door(b,x,y,z-depth+.018,r,spring,rise,rank,wood,gilt)
    if(rank>1&&w>.26){
      for(const s of [-1,1]){
        const u=x+s*(r+.686*w)
        b.trim.turn(u,z+.124,[[y+.214,.117,.527],[y+.352,.127,.76],[y+.39,.088],
          [y+.463,.091],[y+.511,.074,.943],[y+spring-.413,.065,.717],
          [y+spring-.354,.095],[y+spring-.273,.082],[y+spring-.152,.14,.741]],trim,9)
        for(let k=-1;k<=1;k++)b.trim.tube([[u+k*.039,y+spring-.348,z+.199,.014],
          [u+k*.072,y+spring-.236,z+.24,.039],[u+k*.08,y+spring-.271,z+.281,.017]],lime,5)
      }
    }
  }else{
    pane(b,x,y,z-depth+.009,r,spring,rise,rank,lit,trim,style,slot.seed)
    // A paired light has only one stone under its central mullion.
    // End both sills inside the allotted bay, with a narrow joint.
    const left=max(x0+.004,x-r-w-.074),right=min(x1-.004,x+r+w+.074)
    sill(b.trim,(left+right)*.5,y-.051,z+.064,right-left,.118,slot.sillDepth??(rank>.5?.29:.181),trim)
    if(rank>1){
      sill(b.trim,x,y-.157,z+.059,r*2+w*2-.04,.114,.176,trim,.819)
      for(const k of [-1,1]){
        const u=x+k*r*.77
        sill(b.trim,u,y-.24,z+.056,.164,.13,.144,masonry)
      }
    }
  }
}
export function shutters(b,x,y,z,r,h,width,tint,open=true) {
  for(const s of [-1,1]) {
    const q=x+s*(r+.181),turn=open?s*(.137+.163*hash(Math.round(7*x+s),Math.round(17*y))):0
    const pt=(u,v,d=0,light=1)=>[q+s*u*cos(turn)-s*d*sin(turn),y+v,z+u*abs(sin(turn))+d*cos(turn),light]
    b.oak.quad(pt(0,0),pt(width,0),pt(width,h),pt(0,h),tint,.553)
    for(let i=0;i<3;i++){
      const left=i*width/3+.004,right=left+width/3-.007
      b.oak.quad(pt(left,0,.035,.57),pt(right,0,.035,.78),pt(right,h,.035,.936),pt(left,h,.035,.711),tint)
    }
    for(const v of [.14,h-.14])b.metal.quad(pt(-.052,v,.056),pt(width-.036,v,.056),pt(width-.036,v+.042,.056),pt(-.052,v+.042,.056),iron)
    b.oak.quad(pt(width,0),pt(width,0,.035),pt(width,h,.035),pt(width,h),tint,.58)
  }
}

// Traces of a delivery bay under the eastern crossing. The recess
// has been bricked up. Its two worn iron tethering rings remain.
export function hitch(b,a,c,y0,y1,y,tint,stone,seed){
  const x=(a+c)*.5,r=.931,h=1.92
  cut(b,b.wall,a,c,y0,y1,0,x,y,r,h,r,14,tint,stone,.238,.219,2)
  archFace(b.wall,x,y,-.198,r,h,r,0x514832,.576,14)
  for(let j=0;j<7;j++){
    const n=j%2===1?3:4
    const rise=y+j*h/7
    let left=x-r
    for(let i=0;i<n;i++){
      const right=i===n-1?x+r:x+r*(2*((i+1)/n)-1)+.137*hash(i,j+seed)-.068
      block(b.trim,(left+right)*.5,rise,-.052-.082*hash(j,i),right-left+.019,h/7+.022,
        .174,tint,seed+16*j+i,.483+.237*hash(seed+11*j,i))
      left=right
    }
  }
  sill(b.trim,x,y+h,-.036,2*r-.023,.113,.22,stone,.619)
  // Narrow vent left between the stones above the filled-in arch.
  archFace(b.metal,x,y+h+.048,-.167,r-.133,.001,r-.133,pitch,.41)
  for(let i=-3;i<=3;i++){
    const u=i*.186
    const peak=Math.sqrt((r-.168)**2-u*u)
    b.metal.rod([x+u,y+h,-.121],[x+u,y+h+peak,-.113],.017,0x513b34,5)
  }
  for(const sign of [-1,1]){
    const u=x+sign*(r+.105),v=y+1.241+.074*sign
    sill(b.metal,u,v,.121,.106,.421,.081,iron)
    for(const s of [-1,1])disk(b.gilt,u,v+.163*s,.166,.022,.027,brass,7)
    b.metal.rod([u,v,.118],[u,v,.246],.051,iron,8,.067)
    const loop=[]
    for(let i=0;i<=17;i++){
      const angle=PI*2*i/17
      loop.push([u+.152*cos(angle),v-.157+.157*sin(angle),.211+.028*cos(angle),.026])
    }
    b.metal.tube(loop,0x654536,6)
  }
}

// A pair of nailed boards turned on two iron hinges. The angle is
// loose on the windward shutter, tighter on its mate. A few windows
// have lost the free leaf and retain only the sheltered half.
export function wicket(b,x,y,r,h,seed,close=false){
  const color=glaze(0x42372b,0x736047,hash(76,seed))
  for(const sign of [-1,1]){
    const k=hash(sign+31,seed)
    if(k<.192&&!close)continue
    const inward=close&&sign===1
    const angle=inward?PI-.169-k*.276:.108+k*.556
    const span=r*(inward?1.16:.973)
    const u=x+sign*(r+(inward?.055:.103)),bottom=y+.018
    const point=(a,v,d=0,k=1,t=.5)=>[
      u+sign*(a*cos(angle)-d*sin(angle)),
      bottom+h*v-.047*a,
      .094+a*sin(angle)+d*cos(angle),k,4+t,v
    ]
    for(let i=0;i<3;i++){
      const left=i*span/3+.003,right=(i+1)*span/3-.003
      const top=1-.043*hash(seed+23*i,sign+77)
      const lum=.671+.197*hash(seed+i,sign+91)
      b.oak.quad(point(left,0,.021,.623,0),point(right,0,.021,.812,1),
        point(right,top,.021,1,1),point(left,top,.021,.832,0),color,lum)
      b.oak.quad(point(left,top,.021),point(right,top,.021),
        point(right,top,-.019),point(left,top,-.019),color,.791)
    }
    b.oak.quad(point(0,0,-.016),point(span,0,-.016),point(span,.935,-.016),point(0,.935,-.016),color,.589)
    b.oak.quad(point(span,0,.021),point(span,0,-.019),point(span,.944,-.019),point(span,.944,.021),color,.54)
    for(const t of [.126,.817]){
      const end=span*.932
      b.metal.quad(point(0,t,.024),point(end,t,.024),point(end,t+.067,.024),point(0,t+.067,.024),iron)
      b.metal.rod([u,bottom+h*t,.033],point(0,t,.021),.019,iron,5)
      b.gilt.rod(point(.794*span,t+.029,.022),point(.794*span,t+.029,.035),.014,brass,4,.008)
    }
  }
}
