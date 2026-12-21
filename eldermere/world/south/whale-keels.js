import * as THREE from 'three'
import {helm} from './whale-wheel.js'
import {strand} from './whale-strand.js'
import {C,Carving,random,fair,section,lerp,ease,glaze,tau,cord,ring,bead} from './whale-cut.js'

const {sin,cos,PI,max,min,abs,floor,ceil}=Math
const dark=0x251f25,tar=0x3a2c31,bog=0x393638,oak=0x644634,mahogany=0x683c30,cedar=0x975e3c
const moss=0x616034,aged=0x477071,viridian=0x203f42,pine=0x264342
const bronze=0xb07443,brass=0xe6b16a,gilt=0xf8ce82,rope=0x92714c,linen=0xb48d68
const hempGold=0x987447,ochreThread=0xc2915a

// A bow lies to port, a stern to starboard. The bends of each surviving
// frame come from the local keel, beam, sheer and list of its own hull.
const bow=[
  [-13.1,2.7,2.18,-2.29,.57],[-10.53,3.73,3.23,-2.16,.85],
  [-7.72,4.78,4.73,-1.86,1.06],[-3.24,5.03,5.23,-1.65,1.21],
  [1.21,4.64,4.76,-1.29,1.03],[4.73,4.12,4.46,-1.04,.93],
  [7.36,3.32,4.59,-.836,.66],[10.18,2.29,4.82,-.61,.43],
  [12.41,1.26,5.04,-.42,.21],[13.71,.48,5.71,-.18,.076],[14.17,.171,6,.06,0]]
const stern=[
  [-13.66,2.54,6.909,-1.16,-.142],[-11.47,4.14,6.12,-1.236,-.387],
  [-8.41,5.29,5.19,-1.49,-.673],[-4.01,5.79,4.668,-1.697,-.822],
  [.27,5.435,4.537,-1.63,-1.026],[3.88,5.073,4.417,-1.793,-1.139],
  [7.55,4.766,3.742,-2.16,-1.166],[10.4,4.202,3.129,-2.363,-1.073],
  [12.617,3.273,2.463,-2.183,-.97],[14.11,2.439,1.941,-1.916,-.597]]
const ribs=[-13.24,-11.47,-9.68,-7.86,-6.01,-4.35,-2.47,-.71,1.18,3.05,4.88,6.69,8.46,10.17,11.89,13.51]

function line(b,p,r,c,n=6,segments=13){
  b.tube(fair(p.map(v=>v.length===3?[...v,r]:v),segments),c,n)
}
function vessel(loc,local,put,rand,first){
  const table=first?bow:stern,b=local.hull,metal=local.trim,etch=local.etch
  function bend(x,s,t,fat=0){
    const [,w,top,y,list]=section(table,x)
    const v=t+.061*sin(t*PI),turn=sin(v*PI*.55)**.78
    const beam=w*turn*(1+.107*(1-t))+.026*sin(x*3.1+t*4.7)
    return [x+.046*sin(t*3.1+1.2*x),lerp(y,top,t)+s*list*t+.054*sin(x*1.3+t*2.6),
      s*(beam+fat)-list*(.096+.352*t)]
  }
  for(let s of [-1,1]){
    // Each strake is continuous over several frames. Sag and salt staining
    // continue around a bend, while the splintered ends break independently.
    const n=12
    for(let i=0;i<n;i++){
      const lo=i/n+.0017,hi=(i+1)/n-.0031
      const onset=first?rand(-13.1,-9)+max(0,i-6)*1.01:-13.592
      const close=first?14.036:rand(8,13.9)-max(0,i-3)*1.08
      const skip=rand(-7.3,3.1),breakage=rand(0,.9)+.141*max(0,i-4)
      const dye=i>8?glaze(first?0x315b5b:0x885444,bog,rand(.11,.661)):
        glaze(first?0x60483d:0x524443,0x815336,rand(.04,.77))
      const cuts=(i===3||i===6||i>8)&&rand()>.31?[[onset,skip],[skip+breakage,close]]:[[onset,close]]
      for(const [a,h] of cuts){
        if(a>=h-.062)continue
        const count=ceil((h-a)/1.443)
        const start=rand(-.272,.389),stop=rand(-.366,.321),seam=s*.032+.015*sin(i*1.71)
        for(let j=0;j<count;j++){
          const x=lerp(a,h,j/count)+seam,z=lerp(a,h,(j+1)/count)+seam,p=bend(x,s,lo),q=bend(z,s,lo),r=bend(z,s,hi),u=bend(x,s,hi)
          if(j===0&&first)u[0]+=start
          if(j===count-1&&!first)r[0]+=stop
          const tone=rand(.699,1.126)*(.491+.62*ease(1,9,i))
          b.quad([...p,.721,0,0],[...q,.798,0,1],[...r,1.09,1,1],[...u,1,1,0],dye,tone)
          const zi=bend(x,s,hi,-.113),zl=bend(z,s,hi,-.113)
          b.quad(u,r,zl,zi,i%4?oak:cedar,.663)
          if(j===0||j===count-1){
            const end=j===0?x:z
            b.quad(j===0?p:q,j===0?u:r,bend(end,s,hi,-.125),bend(end,s,lo,-.125),oak)
          }
        }
      }
    }
    for(const [t,r,c] of [[.686,.132,tar],[.722,.053,bronze],[.932,.153,first?pine:dark],[.986,.072,brass]]){
      const p=[]
      for(let j=0;j<=25;j++){
        const x=first?lerp(-7.38,14,j/25):lerp(-13.56,3.12,j/25)
        p.push([...bend(x,s,t,.058),r*(.976+.055*cos(x)),.841+.16*cos(.69*x)])
      }
      ;(r<.1?metal:b).tube(p,c,6)
    }
    for(let j=0;j<ribs.length;j++){
      const x=ribs[j]+rand(-.09,.093),end=first?x>9:x< -7
      const torn=first?x< -4:x>1
      const h=torn?rand(.72,1.63):end?1.076:rand(1.02,1.23)
      const w=rand(.131,.205)
      const profile=[.087,.24,.395,.536,.699,.797,.888,.964,1.01,1.082,1.166,1.261,1.383,1.502]
        .filter(t=>t<h-.024)
      profile.push(h)
      const skew=rand(-.86,.96)
      let previous
      for(const t of profile){
        const taper=ease(.94,h+.058,t),u=x+skew*taper
        const a=bend(u,s,t,.127),q=bend(u,s,t,-.312)
        const wr=w*(1-.52*taper)
        const chip=.018+.018*ease(.361,.96,t)
        const top=[[a[0]-wr+chip,a[1],a[2]],[a[0]-wr,a[1],a[2]-s*chip],
          [q[0]-wr,q[1],q[2]],[q[0]+wr,q[1]+.046*taper,q[2]],
          [a[0]+wr,a[1]-.082*taper,a[2]-s*chip],[a[0]+wr-chip,a[1]-.082*taper,a[2]]]
        if(previous){
          for(let k=0;k<6;k++){
            const m=(k+1)%6
            const dye=k===5?cedar:k===2?0x66534b:k===4||k===0?0xbc8b5b:oak
            b.quad(previous[k],previous[m],top[m],top[k],dye,.44+.57*ease(.241,.86,t))
          }
        }
        previous=top
      }
      b.face(previous,cedar)
      const g=bend(x,s,.754,.191)
      if(!torn){
        bead(etch,g,.074,.091,.071,brass,5,3)
        const r=bend(x,s,.591,.124)
        ring(etch,r,.121,.181,0,.043,bronze,4,8)
      }
      if(!torn&&j%2===0){
        const next=bend(ribs[min(j+2,ribs.length-1)],s,.746,.237)
        cord(etch,[g,next],.042,rope,4,rand(.33,.741),8)
      }
      if(!first&&x> -2.83){
        // The split end can be ridden into. Only the staves at each
        // side are solid, with a separate camera stop for higher wood.
        const p=bend(x,s,.499)
        put(p[0],p[2],x>10?.731:1.114,max(1.2,previous[0][1]))
        const a=bend(x+.89,s,.607)
        put(a[0],a[2],x>10?.676:.893,max(1.2,previous[0][1]))
      }
    }
  }
  for(let i=0;i<ribs.length;i++){
    const x=ribs[i],p=bend(x,-1,.919),q=bend(x,1,.919)
    if(first?x> -7.89&&i%2===0:x<.9&&i%3===1){
      const t=first?lerp(-.32,.32,rand()):0
      b.rod([p[0]+t,p[1],p[2]],q,.192,oak,5)
    }
    if(first||x< -2.83){
      const [,w,h,y,k]=section(table,x)
      const breadth=w*.916
      put(x,-k*.31,max(.861,breadth),h+abs(k))
    }
  }
}

function mast(local,first,rand,put) {
  const b=local.hull,metal=local.trim,cloth=local.sail,d=local.etch
  const a=first?[-2.64,-.617,.32]:[-7.13,-1.37,-.689]
  const p=first?[-6.83,14.26,4.49]:[-10.891,13.61,-3.869]
  const pick=f=>p.map((v,j)=>lerp(a[j],v,f))
  const h=pick(.739),l=pick(.552)
  b.tube([[...a,.373,.468],[...l,.264,.791],[...h,.214],[...p,.109]],oak,8)
  for(const j of [.34,.38,.543,.71,.779,.91]){
    const w=lerp(.433,.217,j)
    metal.rod(pick(j),pick(j+.013),w,bronze,8,w-.023)
    if(j>.39)d.rod(pick(j-.01),pick(j),w*.96,rope,8,w)
  }
  const v=pick(.937)
  b.tube([[...v,.173],[p[0]+.1,p[1]+.67,p[2]+.107,.026]],cedar,6)
  const spread=first?6.46:5.186
  const yard=u=>[h[0]+u*.211,h[1]+u*(first?.213:-.257),h[2]+u]
  const left=yard(-spread),right=yard(spread)
  b.rod(left,right,.161,oak,7,.106)
  for(let s of [-1,1]){
    cord(d,[yard(s*spread*.937),pick(.93)],.052,hempGold,4,.137,7)
    const low=first?[1.681,4.73+s*.817,4.261*s]:[-2.386,4.56-s*.766,s*5.13]
    const tip=yard(s*spread*.951)
    cord(d,[tip,low],.051,rope,5,.637,8)
    const high=first?[9.73,4.73+s*.63,s*2.097]:[-12.142,6.352-s*.51,s*3.86]
    cord(d,[pick(.876),high],.058,tar,5,1.041)
    for(let j=0;j<3;j++){
      const qa=first?[-1.21-j*1.027,5.241+s*1.14,s*4.772]:[-5.31-j*1.08,4.641-s*.749,s*4.858]
      cord(d,[pick(.753),qa],.034,hempGold,4,.231,7)
    }
  }
  // The rotted sail hangs in strips. Its double selvedge and two faded
  // gold stripes still meet across the gaps left by the wind.
  const tint=first?0xa24632:0x579997
  const lengths=first?[.67,.573,.77,.84,.5,.797,.881,.732,.406,.71,.751,.379,.163]:
    [.161,.368,.794,.543,.275,.642,.937,.824,.773,.473,.661,.554,.36]
  const shreds=lengths.length
  for(let j=0;j<shreds;j++){
    const a1=lerp(-.974,.969,j/shreds),a2=lerp(-.974,.969,(j+1)/shreds)
    const end=lengths[j],tatter=[rand(-.083,.07),rand(-.109,.127),rand(-.17,.049),rand(-.111,.124),rand(-.157,.167)]
    const waist=rand(.071,.173)
    cloth.surface(tint,4,10,(u,v,i,k)=>{
      const at=lerp(a1,a2,u),q=at*spread
      const start=yard(q)
      const length=end+tatter[i]*min(.91,end*2.31)
      const d=k<=2?.028*k:.056+(length-.056)*(k-2)/8
      const belly=sin(d*PI)*(.67+.211*sin(6*at))+.316*sin(22*at+d*6)*d
      const x=start[0]+belly+.633*d*d
      const z=start[2]-.73*d+waist*(.5-u)*v*v+.199*sin(5*d+1.22)*d
      const dye=k===1?0xe4bb77:k===3&&j%3===0?ochreThread:
        glaze(tint,linen,.11*(1+sin(6*q+1.7*d))+.136*ease(.72,1,v))
      return [x,start[1]-d*(first?6.07:6.34),z,.811+.277*sin(.5+q*4.863+d*2.13)+.098*cos(19*d),
        4+.93*at*.5+.46,d,dye]
    })
  }
  const pennant=pick(.969)
  cloth.surface(0x942b25,14,3,(u,v)=>[
    pennant[0]-.523*u+.47*sin(u*7.324),pennant[1]-.94*v-.45*sin(4*u)-.81*u,
    pennant[2]+(first?1:-1)*(4.952*u-.87*ease(.72,1,u)*sin(v*PI)),.92+.23*cos(u*7.324),4+v,u,v>.95?bronze:0x873227
  ])
  for(let i=0;i<=6;i++){
    const t=.37+.093*i,q=pick(t)
    put(q[0],q[2],.489,1.793,q[1]-.67,true)
  }
}

function prow(local,put){
  const b=local.hull,m=local.trim,d=local.etch
  const stem=[[13.178,-.163,0,.332],[14.142,.933,0,.506],[15.196,2.351,0,.5],
    [15.53,3.866,0,.432],[15.11,5.19,0,.521],[15.321,6.037,0,.678],
    [16.197,6.441,0,.611],[16.969,6.173,0,.382],[17.123,5.873,0,.089]]
  line(b,stem,.5,viridian,9,24)
  line(m,[[14.051,1.918,0,.179],[14.593,3.976,0,.216],[14.552,5.607,0,.221],
    [14.891,6.426,0,.067],[15.931,6.861,0,.011]],.124,bronze,6,14)
  line(m,[[16.269,6.124,0,.222],[16.876,5.816,0,.28],[17.577,5.632,0,.229],[17.817,5.348,0,.025]],.23,cedar,7,9)
  line(m,[[16.39,5.796,0,.181],[17.091,5.507,0,.164],[17.717,5.531,0,.029]],.123,bronze,6,8)
  for(let s of [-1,1]){
    line(m,stem.slice(1).map(([x,y,z,r])=>[x-.107,y+.053,r*s,.086]),.083,bronze,5,21)
    const eye=[16.217,6.454,.561*s]
    bead(m,eye,.229,.213,.147,brass,8,5)
    bead(d,[16.286,6.451,.671*s],.111,.127,.087,tar,7,5)
    ring(m,eye,.289,.241,0,.061,bronze,5,11)
    for(let j=0;j<6;j++){
      const x=15.832-.081*j,y=6.694-.237*j
      line(m,[[x,y,s*.537,.137],[x-.603,y+.23,s*.89,.113],
        [x-1.21,y+.373,s*(.911+.083*j),.057],[x-1.892+.18*j,y+.647,s*.932,.009]],
        .131,j%2?bronze:aged,5,8)
    }
    line(b,[[13.68,4.661,s*.631,.191],[14.141,4.986,s*.554,.138],[15.021,5.372,s*.478,.166]],.139,oak,6,8)
    line(m,[[14.893,4.427,s*.243,.148],[13.761,4.381,s*.689,.119],
      [13.306,5.446,s*.961,.167],[12.364,6.192,s*1.462,.147],
      [11.68,6.021,s*1.969,.128],[11.477,5.517,s*2.204,.107],[11.893,5.494,s*2.101,.049]],.117,bronze,6,16)
    const bitt=[12.263,4.537,s*1.562]
    ring(d,bitt,.276,.314,.381,.047,brass,4,11)
    cord(d,[bitt,[13.87,2.862,s*1.819],[15.404,4.474,s*.43]],.068,rope)
  }
  put(13.872,0,.551,5.84)
  put(14.707,0,.62,5.8)
  put(15.206,0,.587,4.87,1.02)
  put(16.041,0,.731,1.835,5.052,true)
  put(17.029,0,.728,1.6,5.182,true)
}

function quarter(local,rand,put) {
  const b=local.hull,m=local.trim,d=local.etch
  const corners=[[.42,3.58,-14.09,-6.741],[3.46,4.326,-14.328,-6.936],
    [5.803,4.084,-14.331,-7.073],[6.393,4.284,-14.588,-7.611],
    [6.709,4.719,-14.77,-7.82],[8.557,4.066,-14.663,-8.426],
    [8.698,4.321,-14.817,-8.346],[9.048,4.083,-14.713,-8.443]]
  const point=(i,s,t=1)=>{
    const [y,z,l,h]=corners[i]
    return [lerp(l,h,t),y-.066*z*s,z*s]
  }
  for(let j=0;j<corners.length-1;j++){
    const c=[0x604139,0x326469,0x814836,bronze,0x416868,brass,cedar][j]
    for(const s of [-1,1])b.quad(point(j,s,0),point(j,s,1),point(j+1,s,1),point(j+1,s,0),c)
    for(const t of [0,1])b.quad(point(j,1,t),point(j,-1,t),point(j+1,-1,t),point(j+1,1,t),c)
  }
  b.quad(point(7,-1,0),point(7,-1),point(7,1),point(7,1,0),tar)
  for(const t of [0,1]){
    const x=t?-7.642:-14.802
    for(let j=-4;j<=4;j++){
      const z=j*.843,y=7.433-z*.066
      b.box(x,y,z,1.347,1.273,.628,0x5e3831)
      const pane=j===-2||j===4?0x182229:glaze(0x305560,0x78a7a1,.48+.43*sin(4.25*j+t))
      b.box(x+(t?.689:-.693),y,z,.087,1.056,.531,pane)
      const g=x+(t?.749:-.749)
      for(const h of [-.431,.17,.537])m.rod([g,y+h,z-.306],[g,y+h,z+.303],.047,bronze,4)
      m.rod([g,y-.637,z],[g,y+.602,z],.043,bronze,4)
    }
    const x2=t?-6.871:-14.62
    b.tube([[x2,5.971,-4.34,.128],[x2,6.21,0,.173],[x2,5.573,4.34,.128]],mahogany,7)
    const boss=[x2+(t?.024:-.028),5.06,0]
    const dir=t?1:-1
    const relief=(y,z,h)=>[boss[0]+h*dir,y-.066*z,z]
    b.tube([[...relief(5.06,0,-.47),1.241],[...relief(5.06,0,-.121),1.185],
      [...relief(5.06,0,-.066),1.107],[...relief(5.06,0,-.049),.164]],pine,24)
    for(const r of [.51,.878,1.059])ring(m,boss,r,r,PI*.5,.053,brass,5,24)
    bead(m,boss,.247,.437,.44,bronze,8,5)
    for(let j=0;j<12;j++){
      const a=tau*j/12
      m.rod(boss,[boss[0],5.06+1.207*sin(a),1.207*cos(a)],.061,bronze,4,.029)
    }
    // The old sunburst and its scrolls run across a sprung beam under
    // the stern lights. Keep the returned ends seated in the planking.
    for(const s of [-1,1]){
      const side=(y,z,h=0)=>relief(y,z*s,h)
      line(b,[side(6.753,0,-.264),side(6.746,3.084,-.241),
        side(6.68,3.964,-.294),side(6.37,4.36,-.485)],.155,0x985132,7,8)
      line(m,[side(6.817,0,-.133),side(6.803,3.082,-.112),
        side(6.719,3.914,-.158),side(6.4,4.37,-.361)],.068,brass,6,9)
      line(b,[side(3.563,.353,-.227),side(3.69,2.191,-.189),
        side(4.851,3.471,-.201),side(6.411,3.974,-.303)],.097,0x985534,6,12)
      line(m,[side(4.49,.877,-.038),side(4.503,2.055,-.05),
        side(5.067,2.908,-.093),side(5.741,3.498,-.172),side(5.492,3.957,-.209),
        side(5.101,3.787,-.231),side(5.29,3.601,-.21)],.079,bronze,6,17)
    }
  }
  for(const s of [-1,1]){
    const z=4.511*s
    for(let j=0;j<=6;j++){
      const x=-14.012+.876*j
      b.box(x,7.39-.068*z,z,.671,1.278,.343,tar)
      b.box(x,7.41-.068*z,z+.169*s,.497,1.09,.071,j===1?0x18272a:0x39686c)
      m.box(x,7.49-.068*z,z+.217*s,.563,.069,.065,bronze)
      m.box(x,7.43-.068*z,z+.218*s,.054,1.203,.073,bronze)
      if(j%3===2)b.rod([x-.62,6.689,z],[x-.329,9.147,z],.12,mahogany,5)
    }
    for(let j=0;j<6;j++){
      const x=-14.211+1.061*j
      const q=rand(9.3,10.1)
      b.rod([x,8.177,3.66*s],[x+.064,q,3.661*s],.089,oak,5)
      if(j!==4&&j)cord(d,[[x-1.02,q-.073,3.661*s],[x,q,3.661*s]],.037,rope,4,.163)
    }
    line(m,[[-8.949,8.906,z,.109],[-8.231,8.128,z,.133],[-7.859,6.78,z,.189],
      [-6.7,5.683,z,.198],[-5.531,5.103,z,.187],[-4.03,5.22,5.077*s,.119]],.122,bronze)
    line(b,[[-5.583,4.083,z,.273],[-7.191,6.363,z,.316],[-8.127,8.128,z,.219],[-8.62,10.163,z,.041]],.226,viridian,7,9)
    cord(d,[[-13.851,9.544,z],[-8.544,9.422,z]],.037,rope,4,.762)
    for(const t of [0,1]){
      const x=t?-6.887:-14.771
      const top=9.282-.062*z
      const kt=z*.919
      b.turn(x,kt,[[top-3.136,.243],[top-.26,.307],[top,.211],[top+.276,.067]],oak,7)
      m.turn(x,kt,[[top-.619,.179],[top-.47,.351],[top-.411,.293],[top-.209,.237]],bronze,7)
      ring(m,[x,top+.244,kt],.218,.259,.712,.067,brass,5,12)
      cord(d,[[x,top+.049,kt],[-11.061,10.919,0]],.039,rope,4,.237)
    }
  }
  for(let j=0;j<9;j++){
    const x=-14.42+.827*j,h=rand(8.69,9.125)
    b.box(x,h,-1.038,.683,.179,rand(3.4,6.104),oak)
  }
  b.tube([[-10.77,8.546,.161,.227],[-11.157,10.962,0,.217],[-11.471,11.426,-.22,.041]],oak,6)
  // The transverse keel is the first obstacle inside the stern.
  // Keep the cabin beyond it closed and the ribs in front rideable.
  const floor=[[-.479,.126,-4.721,.252],[.247,.459,-2.068,.321],
    [.53,.22,-.421,.391],[.081,.535,2.667,.358],[-.717,.047,4.702,.183]]
  b.tube(fair(floor,14),oak,6)
  line(m,[[-.189,.29,-4.411,.052],[.513,.573,-2.027,.088],[.843,.314,-.379,.058],
    [.374,.658,2.614,.061],[-.667,.136,4.351,.039]],.077,bronze,5,11)
  for(let i=-3;i<=3;i++)put(.247,1.047*i,.571,.827)
  put(-13.24,0,3.65,9.37)
  put(-9.84,0,3.93,9.29)
}

function drift(local,rand,put){
  const b=local.hull,m=local.trim,d=local.etch
  const pair=[[-7.23,1.817,.219,.633],[-5.261,.731,.168,.52],[-1.332,.212,.17,.432],
    [3.275,.063,.031,.318],[5.924,.79,-.047,.294],[7.13,2.42,-.133,.067]]
  line(b,pair,.461,mahogany,7,16)
  for(let j=-5;j<=5;j++){
    const x=j*1.018
    const g=rand(2.06,4.111)+1.381*(abs(x)/5)**2
    for(let s of [-1,1]){
      const t=s===-1?rand(.282,.717):1
      line(b,[[x,.071,s*.103,.269],[x-.036,.56,s*.809,.246],
        [x-.193,g*.53*t,s*1.77,.213],[x-.337,g*.94*t,s*2.026,.12],
        [x-.651,g*t,s*1.971,.043]],.236,s===-1?oak:tar,5,8)
    }
    put(x,0,1.79,g)
  }
  for(let i=0;i<3;i++){
    const y=.49*i+.422
    line(b,[[-6.903,y-.318,2.09,.237],[-4.082,y,1.988,.223],[2.417,y-.234,2.17,.18],[5.284,y-.46,1.799,.073]],.214,cedar,5,12)
  }
  line(m,[[-7.108,1.672,0,.113],[-7.611,3.442,.08,.166],[-7.272,4.231,.21,.123],[-6.61,4.411,.109,.037]],.146,bronze,5,10)
  cord(d,[[-7.283,3.786,.163],[-3.412,1.79,1.729]],.041,rope,4,.637)
  put(-6.67,.28,.994,4.355)
  put(6.13,.12,.864,1.849)
}

export function keels(state){
  const {studio,nav}=state,rand=random(93884)
  const plates=()=>({hull:new Carving(),trim:new Carving(),etch:new Carving(),sail:new Carving()})
  const scene=plates()
  for(const [kind,x,z,yaw] of [[0,20.93,-.44,1.994],[1,-21.282,4.33,1.12],[2,12.08,28.67,.321]]){
    const local=plates(),c=cos(yaw),s=sin(yaw)
    const put=(u,v,r,h,y=0,pass=false)=>nav.trunk(C.x+x+c*u+s*v,C.z+z-s*u+c*v,r,h,C.y+y,pass)
    if(kind<2){
      vessel([x,z,yaw],local,put,rand,kind===0)
      mast(local,kind===0,rand,put)
      if(kind===0)prow(local,put)
      else {quarter(local,rand,put);helm(local)}
    }else drift(local,rand,put)
    for(const k of Object.keys(scene))scene[k].append(local[k],C.x+x,C.y,C.z+z,yaw)
  }
  strand(state,scene)
  const sail=studio.material('whale-sail',{kind:'cloth',side:THREE.DoubleSide,hatch:1.04,wind:.027})
  const wood=studio.material('whale-keel',{kind:'wood',side:THREE.DoubleSide,hatch:.971})
  studio.mount(scene.hull,wood,'Whale Road · The broken fleet',217)
  studio.mount(scene.trim,'gold','Whale Road · The old gilding',113)
  studio.mount(scene.etch,'gold','Whale Road · Rigging and toggles',58,false)
  studio.mount(scene.sail,sail,'Whale Road · What the wind left',213)
}
