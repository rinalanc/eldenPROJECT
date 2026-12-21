import {glaze} from '../carve.js'
import {TAU,mix,random,smooth} from '../land.js'

const {sin,cos,max,min,PI}=Math
const sides=[-1,1]
const root=0x53432b,blackthorn=0x302c22,sap=0x856348,lichen=0x79824d
const shale=0x625645,ash=0x8c7b61

function through(keys,steps=3) {
  const out=[]
  for(let i=0;i<keys.length-1;i++){
    const p=keys[max(0,i-1)],a=keys[i],b=keys[i+1],c=keys[min(keys.length-1,i+2)]
    for(let k=0;k<steps;k++){
      const t=k/steps,u=t*t*(3-2*t),w=.437*t*(1-t)
      const v=[]
      for(let j=0;j<4;j++)v.push(mix(a[j],b[j],u)+w*((b[j]-p[j])*(1-t)+(a[j]-c[j])*t))
      out.push(v)
    }
  }
  out.push(keys.at(-1))
  return out
}

export function overgrow({grade,curve,stump,chip,bole,knot,moss,weed}) {
  const rnd=random(55371)
  // Use the same curved wood for the exposed roots, the trunk wedged
  // into the outer wall and the young blackthorns in the mortar.
  function thorn(path,strength=1,twist=0){
    const points=through(path,strength===0?2:3)
    const count=strength===2?12:strength===1?8:5
    const tone=glaze(blackthorn,root,rnd(.3,1))
    const ridges=[]
    for(let j=0;j<strength+1;j++)ridges.push([])
    const theta=rnd(-PI,PI)
    const mark=strength?bole:knot
    mark.tube(points,tone,count,1,(p,a,j,i)=>{
      const branch=points[j],age=theta+j*.166
      const fold=.092*cos(5*a+age)+.13*sin(3*a-age)+.052*sin(7*a-j*.587)
      for(let k=0;k<3;k++)p[k]=branch[k]+(p[k]-branch[k])*(1+fold)
      p[3]=(.826+1.218*fold+.153*cos(4*a-j*.28))*mix(.77,1,smooth(0,4,j))
      p[6]=glaze(tone,lichen,smooth(.11,.89,(p[1]-branch[1])/max(.019,branch[3]))*.39)
      if(strength&&i%4===2)ridges[(i-2)/4].push([p[0],p[1],p[2],branch[3]*.139])
      return p
    })
    if(strength){
      for(const row of ridges)if(row.length>1)knot.tube(row,rnd()<.31?sap:root,4,.95)
      for(let t=0;t<twist;t++){
        const l=[]
        for(let i=0;i<points.length;i++){
          const [x,y,z,r]=points[i],a=theta+i*.317+t*2.087,d=r*1.069
          l.push([x+d*cos(a),y+d*.646*sin(a*.88),z+d*sin(a),r*.24*(1.02-.61*i/points.length)])
        }
        knot.tube(l,root,5,1.19)
      }
    }
    return points
  }

  function herb(ink,x,y,z,angle,len,w,dip,hue,lum=1){
    const a=sin(angle),b=cos(angle),m=len*.453
    const u=x+a*m,v=y+len*(dip+.348)*.56,t=z+b*m
    const start=[x,y,z,.56],high=[u,v+.621*w,t,1.04]
    const left=[u-b*w,v,t+a*w,.86],right=[u+b*w,v-.186*w,t-a*w,1.13]
    const tip=[x+len*a,y+len*dip,z+len*b,.9]
    ink.quad(left,tip,high,start,hue,lum)
    ink.quad(high,tip,right,start,hue,lum*.84)
  }
  function green(x,y,z,scale=1,n=5){
    for(let i=0;i<n;i++){
      const a=rnd(-PI,PI)
      const size=rnd(.147,.315)*scale
      herb(moss,x,y,z,a,size,size*rnd(.179,.374),rnd(-.72,1.13),
        glaze(0x34422c,0x9fa254,rnd(.051,.87)),rnd(.67,1.12))
    }
  }

  function clump(x,y,z,r,depth=.72,height=.46){
    const hue=glaze(0x2c3621,0x657643,rnd(.2,.78))
    const first=rnd(-PI,PI)
    moss.turn(x,z,[[y-.371*r,r*.452,.39],[y-.094*r,r,.73],
      [y+r*height,r*.603,1],[y+r*(height+.07),.001,1.1]],hue,7,first,(p,a,j)=>{
        const f=1+.193*sin(a*3+j*.706)+.081*cos(a*5+j)
        p[0]=x+(p[0]-x)*f
        p[2]=z+(p[2]-z)*f*depth*1.241
        p[1]+=.114*r*sin(a*5+j)-.068*r
        p[3]*=f
        return p
      })
  }

  function trail(x,y,z,h,f,n=7){
    const points=[],u=rnd(.061,.134),d=rnd(-.35,.35)
    for(let j=0;j<=n;j++){
      const t=j/n
      const a=x+u*sin(t*7)+d*t,v=y-h*t,b=z+f*(.096+.137*sin(t*4))
      points.push([a,v,b,mix(.039,.006,t)])
      herb(moss,a,v,b,j%2?1.301:-1.367,rnd(.136,.259)*(1.2-.54*t),rnd(.051,.116)*(1-.4*t),rnd(-1.5,.14),
        glaze(0x43502a,0x9f9b49,rnd(.043,.799)),1.04)
    }
    knot.tube(points,root,4,.91)
  }

  // Small thorns fork only at a few joints. Most of the negative space
  // between the wing and arch is kept open to the sky.
  function switchback(x,y,z,span,high,f,r=.165){
    const trunk=[[x,y,z,r],[x+.29*span,y+high*.124,z+f*.29,r*.77],
      [x+.64*span,y+high*.586,z+f*.42,r*.53],[x+.887*span,y+high*.669,z+f*.423,r*.32],
      [x+span,y+high,z+f*.73,.006]]
    thorn(trunk,0)
    for(let i=1;i<4;i++){
      const [a,h,b,t]=trunk[i]
      const g=i%2===0?-1:1
      const q=.26*span*(i<3?1:.554)
      const pts=[[a,h,b,t*.57],[a-q*.076*g,h+.211*high,b+f*.128,t*.4],
        [a-q*.438*g,h+.316*high,b+f*.174,t*.291],[a-q*g,h+.492*high,b+f*.278,.006]]
      knot.tube(pts,blackthorn,4,.96)
      for(let k=1;k<3;k++){
        const [u,v,w]=pts[k]
        knot.tube([[u,v,w,t*.18],[u+q*.236,v+high*.124,w-f*.11,t*.15],[u+q*.179,v+high*.253,w-f*.165,.001]],root,4)
        if(rnd()<.51)green(u,v,w,.762,4)
      }
    }
  }
  for(const s of sides){
    const hand=s>0?1:-1
    // A cantilevered trunk has taken the weight of the missing stones.
    // The two silhouettes differ in the direction of their broken tips.
    const main=[[s*11.49,grade(s*11.49,.87*hand)-1.1,.87*hand,1.31],
      [s*10.83,6.22,1.36*hand,1.04],[s*10.61,8.88,1.48*hand,.874],
      [s*9.37,11.26,1.977*hand,.72],[s*9.53,13.91,2.25*hand,.654],
      [s*8.12,15.34,2.68*hand,.52],[s*7.11,16.27,2.18*hand,.441],
      [s*5.97,16.42,1.92*hand,.359],[s*5.02,17.414,1.44*hand,.279],
      [s*3.68,18.61,1.84*hand,.225],[s*1.359,19.12,1.86*hand,.145],
      [s*.13,19.67,.49*hand,.052]]
    if(s<0){
      main[4][0]-=.379;main[5][1]+=.267;main[6][1]+=.349
      main[9][1]-=.508;main[8][1]-=.467
    }
    thorn(main,2,1)
    stump(s*11.38,grade(s*11.38,.87*hand)-.74,.87*hand,1.113,4.5)
    stump(s*10.2,6.31,1.739*hand,1.084,6.89,true)
    const elbow=main[4]
    thorn([[elbow[0],elbow[1],elbow[2],.428],[s*10.87,15.37,2.23*hand,.373],
      [s*11.62,15.616,2.36*hand,.327],[s*12.67,16.94,1.78*hand,.262],
      [s*14.45,s<0?17.161:18.57,.44*hand,.181],[s*15.78,18.96,-.138,.008]],1,1)
    switchback(s*11.67,15.66,2.179*hand,s*1.031,4.528,hand,.264)
    switchback(s*14.37,s<0?17.21:18.26,.551*hand,-s*1.36,2.36,hand,.141)
    if(s<0){
      switchback(s*9.64,14.27,2.372*hand,s*1.07,5.3,hand,.267)
      switchback(s*6.03,16.317,1.894*hand,s*2.238,3.706,hand,.169)
      switchback(s*5.004,17.31,1.494*hand,-s*1.945,1.941,-1,.114)
    }else switchback(s*5.971,16.35,1.94*hand,-s*1.84,3.336,hand,.17)
    for(const f of sides){
      const dy=rnd(-.25,.39)
      const at=(x,z,dy,r)=>[s*x,grade(s*x,z*f)+dy,z*f,r]
      const one=[at(12.113,6.96,-1.39,.344),at(11.571,5.84,-.61,.526),at(10.55,4.445,.161,.691),
        [s*10.31,7.049,3.96*f,.638],[s*9.136,9.161+dy,3.01*f,.527],
        [s*8.951,11.496+dy,2.408*f,.393],[s*7.572,12.994+dy,2.537*f,.287],
        [s*7.24,14.47,2.411*f,.217],[s*6.06,16.194,2.126*f,.141],[s*4.632,17.67,1.847*f,.031]]
      if(f===s){
        one[3][1]+=.841;one[4][0]+=.372*s;one[5][1]+=.941;one[6][1]+=1.041
      }
      thorn(one,2,1)
      stump(s*10.86,grade(s*10.86,4.986*f)-.361,4.986*f,1.354,3.1)
      stump(s*10.36,grade(s*10.36,3.96*f),3.96*f,.689,6.6)
      thorn([at(8.66,9.54,-.429,.166),at(8.32,8.28,.103,.219),
        at(8.737,6.791,.047,.247),at(9.676,5.53,.307,.332),
        [s*10.017,5.824,4.136*f,.396],[s*9.758,7.913,3.472*f,.279],
        [s*8.817,10.386,2.398*f,.039]],1,1)
      // The lowest roots thread the column bases, split, and turn away
      // from the open road before vanishing under the scree.
      const leg=[at(6.11,11.62,-.213,.067),at(6.39,9.913,.021,.111),
        at(5.957,8.378,.011,.157),at(6.431,6.942,.107,.213),at(7.933,5.869,.179,.267),
        [s*8.57,2.247,4.251*f,.313],[s*8.503,3.493,3.632*f,.35],
        [s*8.767,5.311,2.311*f,.314],[s*8.354,7.693,2.44*f,.237],
        [s*7.923,8.646,2.241*f,.128],[s*7.541,9.425,2.013*f,.023]]
      if(s===f){leg[2][0]+=.726*s;leg[3][0]+=.221*s;leg[7][0]+=.295*s}
      thorn(leg,1,1)
      for(const k of [2,4,6]){
        const p=leg[k]
        stump(p[0],grade(p[0],p[2])-.346,p[2],p[3]*1.289,.91+(k===6?3.1:0))
      }
      const back=grade(6.881*s,3.183*f)
      thorn([[s*5.399,grade(5.399*s,.511*f)-.18,.511*f,.08],
        [s*5.411,.69,.991*f,.154],[s*5.578,.981,2.266*f,.147],[s*5.791,back+.416,3.19*f,.166],
        [s*6.18,back+.413,4.127*f,.131],[s*6.687,back+.903,4.343*f,.116],
        [s*7.732,back+.84,4.272*f,.071],[s*8.191,back+.244,4.131*f,.018]],1)
      // Vines follow the mouldings, tapping into the broken arch.
      const start=rnd(.011,.199),end=rnd(.56,.93),a=[]
      for(let i=0;i<=8;i++){
        const t=mix(start,end,i/8)
        const [x,y]=curve(s,2.19+.286*sin(i*2.057+f),t)
        a.push([x,y,f*(2.144+.16*sin(i*1.218)),mix(.132,.031,i/8)])
      }
      thorn(a,1)
      for(let i=0;i<7;i++){
        const [x,y,z]=a[i]
        if(i!==4||f===s)green(x,y,z,1.29,6)
        if(i%3===1)trail(x,y,z,rnd(.71,1.76),f)
        clump(x,y,z,rnd(.199,.361))
      }
      for(const [x,y,z] of [[5.795,8.137,2.192],[6.061,8.134,1.763],[8.183,8.228,2.361],
        [8.874,7.977,2.359],[9.281,8.165,1.47],[10.84,14.811,1.661],[13.26,s>0?13.921:15.419,1.371]]){
        const scale=rnd(.347,.637)
        clump(s*x,y,z*f,scale,1.189,.416)
        green(s*x,y+.143,z*f,1.05,8)
        if(rnd()<.6)trail(s*x,y,f*(z+.179),rnd(.94,2.22),f,9)
      }
      const hs=grade(s*7.11,3.349*f)
      for(const [x,z] of [[5.746,2.505],[6.033,3.785],[8.057,4.042],[8.513,3.41],[8.496,4.587],[8.584,5.491]]){
        const y=x<8.5?hs+.68:grade(x*s,z*f)+.047
        clump(x*s,y,z*f,rnd(.182,.419),1.04)
        green(x*s,y+.068,z*f,rnd(.64,1.217),7)
      }
      // A few fallen ashlar blocks and buckled fragments are visible at
      // walking height. Their darker bottom ring stays below the bank.
      for(let i=0;i<15;i++){
        const x=rnd(6.1,9.713)*s,z=rnd(5.829,f<0?17.62:15.67)*f
        const y=grade(x,z)
        const r=rnd(.182,.791),w=r*rnd(.84,1.36),h=r*rnd(.12,.71),hue=glaze(shale,ash,rnd(.16,.769))
        const turn=rnd(-PI,PI)
        const tip=rnd(-.192,.271),lean=rnd(.116,.62)
        chip.turn(x,z,[[y-r*1.07,r,.379,0,0,w],[y+h*.639,r*.89,.74,0,0,w*.91],
          [y+h,r*.66,1.027,0,0,w*.64],[y+h,.003,.9]],hue,7,turn,(p,a,j)=>{
            p[0]+=r*.114*sin(3*a+j)
            p[2]+=r*.112*cos(4*a-j)
            p[1]+=s*r*(lean*sin(a)+tip*cos(a))
            p[3]*=.83+.189*cos(4*a)
            return p
          })
        if(h>.16)stump(x,y-r*.819,z,r*.871,h+r*.818)
        if(i%2){
          clump(x,y+h,z,r*.678,1.071,.381)
          green(x,y+h+.029,z,.811,5)
        }
      }
    }
  }

  // Trailing maidenhair on the high ledges and fresh growth at the
  // roots. Keep the paler young tips on the side facing the light.
  function tuft(x,y,z,len,count){
    for(let j=0;j<count;j++){
      const a=j*2.4+rnd(-.44,.37),l=len*rnd(.44,1.3)
      herb(weed,x,y,z,a,l,l*rnd(.072,.162),rnd(.32,1.458),
        glaze(0x405224,0x9b943f,rnd(.183,.881)),rnd(.73,1.187))
    }
  }
  function ivy(x,y,z,f,len,out,ct){
    const a=rnd(-PI,PI),v=[]
    for(let j=0;j<=ct;j++){
      const t=j/ct
      const u=x+.069*sin(a+t*8.11)+out*t+.043*cos(14*t+a)
      const h=y-t*len,w=z+f*(.119*t+.067*cos(6.131*t+a))
      v.push([u,h,w,.026*(1.03-t)])
      if(j===0)continue
      const shade=glaze(0x324027,0x98a84c,rnd(.12,.896))
      const l=rnd(.117,.249)*(1.05-.52*t)
      for(const k of sides){
        const s=k*f
        herb(weed,u,h,w,s*rnd(.61,1.613)+(f===1?0:PI),l,l*.411,rnd(-1.18,-.316),shade,k>0?1:.86)
      }
    }
    knot.tube(v,blackthorn,4)
  }
  for(const s of sides)for(const f of sides){
    const rootY=grade(s*7.1,f*3.36)
    // Against each capital, and deliberately clear of the face below.
    for(const sign of sides){
      const x=sign>0?8.819:5.713
      const size=rnd(.56,1.241)
      for(let n=0;n<4;n++){
        const a=s*(x+rnd(-.276,.217))
        tuft(a,8.152,f*2.34,.222,6)
        ivy(a,8.168,2.431*f,f,size*rnd(.612,1.721),s*sign*rnd(.146,.37),6)
      }
      const u=s*(sign>0?8.017:5.893)
      for(let i=0;i<3;i++){
        tuft(u+rnd(-.21,.234),rootY+.728,f*4.02,.243,7)
        ivy(u+rnd(-.132,.134),rootY+.763,4.123*f,f,rnd(.39,.791),s*.09,4)
      }
    }
    for(let i=0;i<5;i++){
      const a=i*.196
      tuft(s*(5.694+.046*sin(8*a)),1.197,f*(.141+2.361*a),.199,6)
    }
    // The move from leaf litter to grass occurs at the gate. Keep the
    // settled moss low, with fern tips breaking the silhouette of rubble.
    for(let i=0;i<(f<0?54:27);i++){
      const z=f*rnd(4.641,f<0?17.66:15.75)
      const x=s*rnd(5.537,9.056)
      const y=grade(x,z)
      if(i%5===2){
        const l=rnd(.119,.325)
        clump(x,y+.018,z,l,.878,.38)
        green(x,y+.069,z,l*3.134,4)
      }
      tuft(x,y-.093,z,rnd(.156,.419),rnd(3,8))
    }
    for(let i=0;i<6;i++){
      const z=f*(rnd(5.11,13.97)),x=s*rnd(5.997,8.217),y=grade(x,z)
      const stem=rnd(.327,.721)
      for(let n=0;n<3;n++){
        const a=n*2.08+rnd(-.42,.42)
        const steps=[]
        for(let k=0;k<=6;k++){
          const t=k/6,u=x+stem*sin(a)*t,h=y-.067+sin(t*2.358)*stem,w=z+stem*cos(a)*t
          steps.push([u,h,w,.022*(1.03-t)])
          if(k>1)for(const q of sides){
            const b=a+q*rnd(.827,1.494)
            const length=stem*(.46-.39*t)
            const tip=[u+length*sin(b),h+length*(1-t),w+length*cos(b),1.191]
            weed.triangle([u,h,w,.821],[u+sin(a)*.054,h+.047,w+cos(a)*.054,.52],tip,0x98a74f)
          }
        }
        knot.tube(steps,0x75824c,3)
      }
    }
  }

  // Tangles hanging from the broken voussoirs. Some of the growth falls
  // inward over the arch, always well above the camera and the bell.
  for(const f of sides){
    const lean=f>0?-1:1
    for(let k=0;k<7;k++){
      const t=.277+.069*k
      const s=k<5?lean:-lean
      const [x,y]=curve(s,.206,t)
      for(let j=0;j<3;j++){
        const u=x+rnd(-.17,.17),h=y+rnd(-.102,.064)
        green(u,h,f*1.451,.886,5)
        if(j===0)trail(u,h,f*1.427,rnd(.476,1.446),f,6)
      }
    }
    for(let j=0;j<10;j++){
      const [x,y]=curve(lean,1.92,.15+j*.0703)
      const low=smooth(.166,.516,j*.071)
      green(x,y,2.15*f,rnd(.713,1.611),7)
      if(j%3===1)trail(x,y,2.103*f,rnd(.448,1.321)+low*.369,f,8)
    }
    for(const x of [-13.51,13.196]){
      const h=x<0?15.364:13.828
      for(let i=0;i<6;i++){
        const a=x+rnd(-.621,.621)
        green(a,h,1.844*f,1.451,7)
        trail(a,h,1.862*f,rnd(1.194,3.483),f,8)
      }
    }
  }
  // Fine ends of the thorn flush above, one branch unfurling to the west,
  // the other pulled back under the broken hood mould.
  for(const s of sides){
    const tip=[s*15.511,18.739,.117,.131]
    const wood=thorn([tip,[s*16.128,19.319,.267,.082],[s*16.302,19.963,.072,.052],
      [s*16.161,20.301,-.316,.029],[s*16.445,20.781,-.439,.001]],0)
    for(let i=1;i<8;i+=2){
      const [x,y,z,r]=wood[i],k=i%4===1?s:-s
      knot.tube([[x,y,z,r*.663],[x+.489*k,y+.343,z+.067,r*.472],
        [x+.571*k,y+.784,z+.166,.021],[x+.82*k,y+.884,z+.206,.002]],blackthorn,4)
      green(x+.571*k,y+.784,z+.166,.933,6)
    }
    for(const f of sides){
      const low=grade(s*5.924,f*2.661)
      const foot=[s*5.629,low+.374,2.474*f]
      green(...foot,.918,7)
      for(let i=0;i<6;i++){
        const x=s*rnd(5.442,6.642),z=rnd(3.197,6.847)*f,h=grade(x,z)
        green(x,h+.04,z,1.319,7)
        tuft(x,h-.047,z,.356,7)
      }
    }
  }
}
