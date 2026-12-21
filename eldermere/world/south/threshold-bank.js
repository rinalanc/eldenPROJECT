import {glaze} from '../carve.js'
import {TAU,mix,random,smooth} from '../land.js'

const {sin,cos,abs,min,max,pow,PI}=Math
const shale=0x534b3f,chert=0x918571,peat=0x372f26
const sap=0x806046,root=0x453326,woad=0x566033

// Coordinates are measured from the woodland edge. Each shelf follows
// the strike of a different seam in the exposed cut. The gate itself
// has a separate local origin, restored before the buffers are mounted.
const beds=[
  [[11.1,15.9,2.27,2.18,1.32,-.8],[8.31,16.72,1.41,2.24,.56,-.21],
   [10.49,19.44,2.38,2.64,.83,.396],[7.77,20.66,1.29,1.98,.551,.51],
   [12.82,22.68,2.33,2.82,.971,-.08],[9.61,23.8,1.86,2.02,.744,-.59],
   [8.37,27.539,1.78,2.15,.57,.14],[11.2,29.17,2.62,3.023,1.141,-.609],
   [9.17,31.6,1.67,2.62,.687,-.283],[11.37,34.31,1.89,2.241,.72,.232],
   [8.87,49.94,1.679,2.531,.547,.43],[9.86,54.07,1.531,2.31,.57,-.31]],
  [[10.12,15.31,1.29,2.11,.831,.41],[8.675,16.11,1.37,2.37,.541,.071],
   [10.66,18.61,1.33,2.41,.84,-.4],[8.634,19.37,1.56,2.08,.731,-.394],
   [9.24,22.68,1.576,2.728,.461,.081],[7.27,23.21,1.189,1.816,.473,.31],
   [12.76,25.01,1.826,2.61,.963,.13],[10.49,26.9,2.04,2.237,1.012,.19],
   [8.206,28.34,1.429,1.929,.53,.6],[10.551,31.42,2.131,2.66,.583,-.35],
   [9.551,34.66,1.633,1.923,.549,.33],[9.51,46.87,1.772,2.21,.627,-.239],
   [8.33,51.06,1.683,2.209,.69,.381],[10.72,56.86,1.575,2.433,.327,.11]]
]

// Windfall and living roots. The first two runs on the west mark the
// exposed feet of existing trees. The east root clings to a steeper wall.
const channels=[
  [[[13.89,18.91,1.54,.47],[13.27,18.86,.71,.849],[12.32,18.31,.219,.841],
    [11.17,17.74,.33,.711],[10.42,16.93,.27,.638],[9.26,16.12,.116,.47],
    [7.931,16.349,.23,.37],[7.281,17.139,-.03,.291],[6.719,17.186,-.06,.142],[5.817,16.967,-.195,.031]],
   [[11.684,22.063,2.168,.264],[11.61,22.024,1.31,.468],[11.382,21.727,.737,.714],
    [10.53,21.366,.418,.772],[9.192,21.973,.249,.619],[8.17,21.476,.198,.487],
    [7.492,20.129,.2,.417],[6.216,19.711,-.042,.267],[5.96,18.811,.031,.129],[5.313,18.013,-.161,.036]],
   [[11.673,22.068,1.533,.391],[11.681,22.896,.606,.674],[10.91,23.096,.191,.519],
    [10.659,24.137,.173,.476],[9.327,25.08,.223,.338],[8.822,24.888,.039,.236],[7.384,23.52,-.21,.019]],
   [[11.977,25.986,2.22,.284],[11.781,25.74,1.579,.483],[11.494,25.649,.414,.777],
    [10.774,26.743,.227,.736],[10.277,28.97,.109,.681],[9.284,30.09,.442,.53],
    [7.91,29.676,.195,.409],[7.641,28.56,.074,.363],[6.861,27.568,.127,.272],
    [6.22,27.498,-.049,.163],[5.5,26.483,-.123,.021]],
   [[12.24,25.74,1.233,.409],[11.36,25.003,.349,.622],[10.63,24.328,.226,.404],
    [9.61,22.697,.093,.311],[8.941,22.627,.042,.202],[7.483,23.482,-.191,.057]],
   [[11.447,36.827,.33,.541],[11.186,35.016,.22,.69],[10.061,34.013,.118,.538],
    [9.03,34.573,.31,.43],[7.93,34.061,.062,.317],[7.512,32.71,.123,.209],[6.663,31.937,-.114,.034]],
   [[11.36,45.893,.212,.526],[10.91,47.174,.131,.614],[9.937,47.392,.23,.473],
    [8.992,49.345,.148,.361],[8.964,50.323,.058,.271],[8.089,51.314,-.084,.127],[6.756,51.536,-.211,.018]]],
  [[[10.709,14.511,-.28,.349],[10.47,15.103,.239,.517],[9.872,15.712,.214,.589],
    [9.491,16.736,.219,.641],[8.978,17.481,.239,.52],[8.252,17.722,.114,.432],
    [7.92,17.802,.146,.368],[7.254,17.113,.088,.289],[6.524,16.31,.046,.184],[5.184,16.478,-.149,.021]],
   [[10.63,18.882,-.335,.412],[10.334,18.556,.297,.671],[10.07,18.971,.22,.802],
    [9.587,19.956,.237,.662],[8.93,20.447,.167,.554],[8.132,19.872,.139,.464],
    [7.48,20.277,.119,.353],[6.794,21.258,.036,.292],[5.891,21.224,.039,.155],[5.06,22.058,-.143,.023]],
   [[12.284,24.69,-.843,.297],[11.688,23.638,.14,.476],[10.951,23.13,.211,.578],
    [10.697,22.488,.364,.412],[10.116,21.496,.261,.391],[9.03,21.512,.088,.326],
    [8.849,22.432,.163,.277],[7.72,23.223,-.041,.202],[6.533,23.451,-.154,.027]],
   [[13.528,28.563,-.593,.347],[13.136,27.337,.235,.719],[12.133,26.442,.196,.629],
    [11.296,26.008,.117,.606],[10.944,25.183,.131,.421],[9.53,24.134,.127,.331],
    [8.871,24.89,.12,.262],[7.39,25.173,-.158,.028]],
   [[12.326,32.891,2.011,.347],[12.255,32.992,.965,.732],[11.019,32.271,.386,.827],
    [9.791,31.146,.237,.716],[8.78,31.268,.266,.567],[8.099,30.267,.082,.524],
    [7.31,29.886,.203,.333],[6.628,30.363,-.037,.218],[5.428,30.292,-.109,.019]],
   [[12.452,32.923,1.341,.372],[12.227,33.853,.667,.687],[11.339,34.169,.117,.643],
    [10.584,35.356,.148,.518],[9.795,35.594,.312,.334],[8.237,34.931,-.121,.128]],
   [[10.179,45.738,.23,.447],[10.556,47.282,.23,.641],[9.986,48.83,.216,.541],
    [8.562,49.997,.209,.418],[8.129,49.729,.143,.311],[7.71,50.43,.054,.232],[6.829,51.329,-.12,.049]]]
]

// Stone shelves, splintered scree and pale crusts share the gate's stone buffer.
// Keep a small contact mesh of the upper planes. Fern crowns can then
// settle on a ledge and a root can arch over the stone without hovering.
export function bindBanks({grade,chip,knot,weed},origin){
  const rnd=random(63851)
  const starts=[chip,knot,weed].map(shape=>[shape,shape.p.length])
  for(const s of [-1,1]){
    const k=s<0?0:1
    const soil=(u,z)=>grade(u*s,z-origin)
    const ledges=[]
    const bed=(u,z)=>{
      let h=soil(u,z)
      for(let i=0;i<ledges.length;i++){
        const slab=ledges[i]
        if(abs(u-slab.u)>slab.w||abs(z-slab.z)>slab.d)continue
        for(const p of slab.patches){
          const x=s*u-p.x,b=z-p.z
          const m=p.ux*x+p.uz*b,n=p.vx*x+p.vz*b
          if(m>=0&&n>=0&&m+n<=1)h=max(h,p.y+m*p.h+n*p.r)
        }
      }
      return h
    }
    const dew=random(2349+k*3351)
    function rimPlants(a,b,c,d){
      const uv=(u,v,l=.018)=>{
        const mixPlane=i=>u>=v?a[i]*(1-u)+b[i]*(u-v)+c[i]*v:a[i]*(1-v)+c[i]*u+d[i]*(v-u)
        return [mixPlane(0)-s*l,mixPlane(1),mixPlane(2),1]
      }
      // Pale broken colonies hug the actual planes and stain the stone
      // just above its black wet foot. Leave some ledges completely bare.
      const p=uv(.53,.819)
      if(p[1]<soil(s*p[0],p[2])+.19)return
      const tone=dew()<.58?glaze(0x617746,0x475222,dew(.16,.71)):glaze(0x4b6852,0x798054,dew(.12,.65))
      const n=dew()<.41?2:4
      for(let i=0;i<n;i++){
        const u=dew(.211,.834),v=dew(.496,.916),r=dew(.042,.122),h=min(dew(.063,.139),.131/max(.337,abs(c[1]-b[1])))
        // Stagger the pads and raise the centre of each away from its
        // ledge, including where two colonies meet on a flat plane.
        const lip=.012+.006*i
        const q=uv(u,v,lip+.017)
        let old=uv(u,v+h,lip)
        for(let j=1;j<=6;j++){
          const f=TAU*j/6
          const cur=uv(u+r*sin(f)*dew(.51,1.2),v+h*cos(f)*dew(.61,1.1),lip)
          chip.triangle(q,old,cur,tone,dew(.73,1.062));old=cur
        }
      }
      if(dew()<.69)return
      // Pale scalloped brackets at the dampest seams.
      const z=dew(.15,.68)
      for(let j=0;j<2;j++){
        const [x,y,b]=uv(z+j*.088,.721-.09*j,-.057)
        const w=dew(.134,.33)*(1-.108*j)
        chip.surface(0xa77741,7,3,(u,v,i,t)=>{
          const a=(u-.5)*PI*1.14,l=w*[.037,.887,1,.179][t]*(1+.08*sin(5*a+.77*j))
          return [x-s*l*cos(a),y+w*([-.178,-.038,.083,.251][t]+.058*cos(a*3+.73*j)),b+l*sin(a),
            [.48,.719,1.2,.843][t],u,v,t===2?0xd6b179:undefined]
        })
      }
    }
    function slab(u,z,w,d,r,tilt,scale){
      const dir=cos(tilt),side=sin(tilt),h=soil(u,z)
      const seam=rnd(-.31,.19),tiltY=rnd(-.36,.31)
      const body=glaze(shale,chert,rnd(s<0?.21:.041,s<0?.881:.718)),cap=glaze(0x364226,0x79834a,rnd(.1,.95))
      const first=rnd(0,TAU),n=scale===2?9:scale===1?7:5
      const points=[]
      for(let i=0;i<n;i++){
        const a=first+TAU*(i+rnd(-.16,.16))/n
        const cut=t=>Math.sign(t)*pow(abs(t),.746)
        const x=cut(sin(a))*w*rnd(.791,1.127)
        const b=cut(cos(a))*d*rnd(.827,1.109)
        const dx=x*dir+b*side,dz=b*dir-x*side
        points.push([dx,dz,dx*.28+dz*tiltY+r*rnd(-.299,.239),rnd(.571,1.092)])
      }
      const patches=[]
      function plane(a,b,c){
        const u=b[0]-a[0],v=c[0]-a[0],f=b[2]-a[2],g=c[2]-a[2]
        const den=u*g-v*f
        if(abs(den)<1e-7)return
        patches.push({x:a[0],z:a[2],y:a[1],ux:g/den,uz:-v/den,
          vx:-f/den,vz:u/den,h:b[1]-a[1],r:c[1]-a[1]})
      }
      const levels=scale===2?[[.98,-1,.34],[1,.36,.551],[.905,.578,.431],
        [.997,.64,.663],[.923,.891,.914],[.762,1,1.15]]:
        scale===1?[[1,-1,.43],[.964,.69,.719],[.694,1,1.023]]:
        [[1,-1,.43],[.89,.538,.817],[.45,1,1.087]]
      let old
      for(let j=0;j<levels.length;j++){
        const [g,y,b]=levels[j]
        const now=points.map(([x,t,rise,lum])=>{
          const rad=g*rnd(.962,1.041)
          const v=u+x*rad+w*y*.069,l=z+t*rad+d*seam*.217*y
          const local=soil(v,l)
          const top=h+r*y+rise*rad
          const crest=local+(scale===2?2.33:scale===1?1.37:.24)+r*y
          const excess=max(0,top-crest)
          const height=top-excess*excess/(.52+excess)
          return [s*v,j===0?min(local-.23,height):height,l,b*lum]
        })
        if(old)for(let i=0;i<n;i++){
          const next=(i+1)%n
          const a=old[i],b=old[next],c=now[next],d=now[i]
          let hue=body
          if(j===levels.length-1&&i%3!==0)hue=glaze(body,cap,.791)
          else if(j===3&&scale===2)hue=glaze(body,0x9f895f,.311)
          const tone=rnd(.694,1.083)
          if(scale||j===levels.length-1||r>.171){
            const deep=scale===0&&r<=.171
            chip.quad(deep?[a[0],a[1]-.249,a[2],.553]:a,deep?[b[0],b[1]-.249,b[2],.553]:b,c,d,hue,tone)
          }
          if(scale){plane(a,b,c);plane(a,c,d)}
          if(scale&&j===1&&s*(c[0]+d[0])*.5<u-.51*w&&dew()<(scale===2?.63:.193))rimPlants(a,b,c,d)
        }
        old=now
      }
      const middle=[s*u,h+r*1.061,z,1.081]
      for(let i=0;i<n;i++){
        const a=old[i],b=old[(i+1)%n]
        const c=i%3===0?glaze(body,cap,.493):cap
        chip.triangle(a,b,middle,scale===2?c:body,rnd(.931,1.193))
        if(scale)plane(a,b,middle)
      }
      if(scale)ledges.push({u,z,w:w*abs(dir)*1.48+d*abs(side)*1.393,d:d*abs(dir)*1.43+w*abs(side)*1.426,patches})
    }

    for(const row of beds[k]){
      slab(...row,2)
      const [u,z,w,d,h,a]=row
      for(let j=0;j<3;j++){
        const x=u-w*rnd(.549,1.049),b=z+(j-1)*d*rnd(.577,1.051)
        if(x<5.804)continue
        const r=rnd(.37,.691)
        slab(x,b,w*r,d*r,h*rnd(.418,.781),a+rnd(-.37,.33),1)
      }
      // Smaller shards have run downhill through a few natural gullies.
      const b=z+d*rnd(-.854,.881)
      const x=rnd(5.187,6.74)
      for(let i=0;i<8;i++){
        const r=.088+.334*rnd()**2
        const v=max(x+rnd(-.513,1.071),4.842+r*1.348)
        const t=b+rnd(-1.116,1.117)
        if(t<13.91)continue
        slab(v,t,r,r*rnd(.573,1.56),r*rnd(.289,.722),a+rnd(-.674,.711),0)
      }
    }

    function tap(ch,strong=true){
      const points=[],phase=rnd(-PI,PI)
      for(let i=0;i<ch.length-1;i++){
        const a=ch[i],b=ch[i+1],before=ch[max(0,i-1)],after=ch[min(ch.length-1,i+2)]
        const count=strong?3:2
        for(let j=0;j<count;j++){
          const t=j/count,g=t*t*(3-2*t),q=t*(1-t)*.417
          const at=n=>mix(a[n],b[n],g)+q*((b[n]-before[n])*(1-t)+(a[n]-after[n])*t)
          const u=max(5.134,at(0)),z=at(1),r=at(3)
          const y=bed(u,z)+at(2)+r*.25*sin(phase+TAU*(i+t)*.48)
          points.push([u*s,y,z,r,1,.89])
        }
      }
      const [u,z,rise,r]=ch.at(-1)
      points.push([u*s,bed(u,z)+rise,z,r])
      // Let the stout root bridge between the ledges while the thread
      // roots fall into the joints. The outer bark is furrowed in relief.
      const count=points.length,n=strong?9:4
      const height=points.map(p=>p[1])
      for(let n=0;n<(strong?4:2);n++){
        const prior=points.map(p=>p[1])
        for(let i=1;i<count-1;i++){
          const p=points[i],r=p[3]
          p[1]=max(height[i]-r*.79,.352*prior[i]+.324*(prior[i-1]+prior[i+1]))
        }
      }
      const ridges=[[],[]],tone=glaze(peat,sap,rnd(s<0?.419:.294,s<0?.819:.694))
      knot.tube(points,tone,n,1,(v,a,j,i)=>{
        const p=points[j],f=.167*cos(a*4+phase+j*.183)+.126*sin(3*a-phase-j*.329)
        for(let k=0;k<3;k++)v[k]=mix(p[k],v[k],1+f)
        const m=smooth(-.33,.817,(v[1]-p[1])/max(.021,p[3])+.31*f)
        v[3]=.76+f*1.383+.28*m+.11*sin(a*7+j*.691)
        v[6]=glaze(tone,woad,.66*m)
        if(strong&&(i===2||i===7)&&(!(j%2)||j===count-1))ridges[i===2?0:1].push([v[0],v[1],v[2],.159*p[3]])
        return v
      })
      if(strong){
        for(const l of ridges)knot.tube(l,rnd()<.61?sap:root,3,.969)
        for(let j=0;j<3;j++){
          const f=j%2?1:-1
          const p=points[Math.floor(count*(.259+.206*j))]
          const x=s*p[0],b=p[2],h=p[1]-bed(x,b),r=p[3],fall=min(x-5.221,rnd(1.394,3.574))
          const drift=f*rnd(1.418,3.419)
          tap([[x,b,h,r*.514],[x-fall*.18,b+drift*.19,h*.652+.042,r*.508],
            [x-fall*.612,b+drift*.369,r*.356,r*.428],[x-fall*.772,b+drift*.69,.036,r*.246],
            [x-fall,b+drift,-.163,.011]],false)
        }
      }
    }
    for(const path of channels[k])tap(path)
    if(s>0)tap([[11.749,54.121,-.609,.193],[11.362,55.14,.139,.431],[10.833,56.328,.174,.462],
      [9.138,56.972,.126,.378],[8.617,57.511,.048,.269],[7.167,57.981,-.139,.076]])
    function cushions(x,z,r,d){
      const h=bed(x,z),tone=glaze(0x43482c,0x849050,dew(.161,.89))
      for(let j=0;j<2;j++){
        const u=max(5.288,x+r*dew(-.5,.54)),t=z+d*dew(-.75,.75)
        const y=bed(u,t),w=r*(1-.22*j),l=d*(1-.238*j)
        if(abs(y-h)>r*.859)continue
        const phase=dew(-PI,PI)
        // A short skirt buries each cushion locally. Where the shelf
        // drops away, pull the lip back rather than extruding it down.
        chip.surface(tone,7,3,(a,b,i,k)=>{
          const angle=phase+TAU*a
          let f=[.774,1,.721,.012][k]*(1+.16*sin(4*angle)+.117*cos(3*angle+k*.327))
          let p=u+sin(angle)*w*f,q=t+cos(angle)*l*f
          const shelf=bed(p,q)
          if(shelf<y-.59*w)f*=.641
          p=u+sin(angle)*w*f;q=t+cos(angle)*l*f
          const dip=min(.16*w,max(-.32*w,shelf-y))
          const h=y+w*([-.19,.064,.249,.396][k]+.084*cos(5*angle+.211*k))
          return [p*s,h+dip*(1-b),q,[.39,.73,.947,1.122][k]*(.898+.213*cos(angle*5))]
        })
      }
    }
    function fern(x,z,size,count){
      const y=bed(x,z)-.041,x0=x*s,a0=dew(-PI,PI)
      const green=glaze(0x66783d,s<0?0xc9c069:0x9ea653,dew(.169,.847))
      const tips=glaze(green,0xd1b960,dew(.11,.574))
      for(let i=0;i<count;i++){
        const a=a0+2.398*i+dew(-.377,.377),u=sin(a),v=cos(a),sway=dew(-.271,.273)
        const length=min(x-4.901,size*dew(.729,1.173))
        const lift=length*dew(.816,1.217),tall=dew(.173,.494)
        let p
        const rows=count>5?8:6
        for(let j=0;j<=rows;j++){
          const t=j/rows,l=(.83+.17*t)*t*length,b=sway*sin(PI*t)
          const w=t*.72+.29,h=lift*(sin(2.686*t)*.683+tall*t)
          const q=[x0+u*l+v*b*length,y+h,z+v*l-u*b*length,w]
          const mid=(p,k)=>[p[0]+v*k,p[1],p[2]-u*k,p[3]]
          const width=length*(1.131-t)*.024
          if(p)weed.quad(mid(p,-width),mid(p,width),mid(q,width),mid(q,-width),tips)
          if(j>1)for(const far of [-1,1]){
            const span=far*length*(.414-.23*t)*sin(2.617*t+.172)
            const a=abs(span),along=.052*length+a*.487
            const w=a*.248+.021*length
            const tip=[q[0]+v*span+u*along,q[1]+a*(.403-.619*t),q[2]-u*span+v*along,1.064]
            const m=[mix(q[0],tip[0],.43),mix(q[1],tip[1],.46)+w*.546,mix(q[2],tip[2],.431)]
            const edge=k=>[m[0]+k*w*u,m[1]+k*w*.33,m[2]+k*w*v,k>0?1.22:.721]
            weed.quad(q,edge(1),tip,edge(-1),t>.799?tips:green,1.041+.29*t)
          }
          p=q
        }
      }
    }
    function blades(x,z,scale,number){
      const y=bed(x,z)-.061
      for(let i=0;i<number;i++){
        const a=i*2.31+x*z,u=sin(a),v=cos(a),w=scale*dew(.053,.161)
        const l=min(x-4.84,scale*dew(.471,.747)),h=scale*dew(.391,.89)
        const start=[s*x,y,z,.377]
        const tip=[s*x+l*u,y+h,z+l*v,1.153]
        const p=(k,b)=>[s*x+l*u*.412+k*v*w,y+h*.66+b*w,z+l*v*.412-k*u*w,k===0?1.094:.773]
        const hue=glaze(0x4b663a,0xa7a24e,dew(.059,.819))
        weed.quad(p(-1,0),tip,p(0,.694),start,hue)
        weed.quad(p(0,.694),tip,p(1,.266),start,hue,.793)
      }
    }
    // Plants collect along the broken lips of the rock shelves and at
    // the feet of individual roots. A few bright young fronds on each
    // side punctuate the darker masses, away from the open path.
    for(const [x,z,w,d] of beds[k]){
      const u=max(5.969,x-.729*w)
      cushions(u,z,dew(.291,.813),dew(.416,1.219))
      if(dew()<.76)fern(u,z,dew(1.049,1.641),4)
      for(let j=0;j<3;j++){
        const t=z+dew(-.651,.678)*d
        const a=max(5.297,u+dew(-.831,.424))
        blades(a,t,dew(.436,.969),5)
      }
      const b=z+dew(-.667,.641)*d
      const q=dew(5.992,6.781)
      if(dew()<.72)fern(q,b,dew(.793,1.142),4)
      cushions(q,b,dew(.306,.741),dew(.394,.851))
      for(let j=0;j<3;j++){
        const u=dew(5.391,6.827),t=b+dew(-.931,.937)
        blades(u,t,dew(.463,.89),5)
      }
    }
    for(const [x,z] of k>0?[[6.83,17.32],[6.67,20.79],[7.04,24.631],[6.38,28.83],[7.56,31.98]]:
      [[6.41,16.43],[6.93,19.482],[6.84,22.64],[7.01,26.889],[7.07,31.692]]){
      fern(x,z,dew(1.469,1.741),6)
      fern(x+.22,z+.537,dew(.749,1.109),4)
    }

  }
  for(const [shape,first] of starts)
    for(let i=first+2;i<shape.p.length;i+=3)shape.p[i]-=origin
}
