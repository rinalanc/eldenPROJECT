import {Carving,glaze} from '../carve.js'
import {random} from '../land.js'

const {sin,cos,PI}=Math
const sides=[-1,1]
const iron=0x38372f, patina=0x537160, base=0x6a5130, brass=0xdca14a, gold=0xf4be64, white=0xfde3a1
const coats={king:0x174843,willow:0x585026,drowned:0x213d47,wyrm:0x6f2421,whale:0x2c5054,moon:0x3b3144}
const colours={king:0x99ccad,willow:0xffb045,drowned:0x86bdac,wyrm:0xef7041,whale:0xb5ddc5,moon:0xffecbf}

// Small repoussé badges. Each is worked in relief on both faces of the
// sign so a rider returning by another branch sees the same emblem.
function device(id){
  const out=new Carving(),light=colours[id]
  const line=(path,c=gold,w=.021,z=.113,n=5)=>out.tube(path.map(([x,y,r=w,d=z])=>[x,y,d,r]),c,n)
  const leaf=(pts,c=gold,z=.105)=>out.face(pts.map(([x,y,g=1])=>[x,y,z,g]),c)
  const bead=(x,y,r,c=gold,z=.131)=>out.turn(x,z,[[y-r,.001],[y,r],[y+r,.001]],c,6)
  switch(id){
    case 'king':
      line([[-.221,-.066],[-.107,-.089],[.114,-.084],[.22,-.053]],white,.029)
      line([[-.206,-.121],[0,-.155],[.206,-.122]],brass,.017)
      for(let i=-2;i<=2;i++){
        const x=i*.098,h=i===0?.227:i%2?.13:.176,q=x*1.294
        leaf([[x-.066,-.064],[x+.064,-.064],[q,h]],i%2===0?gold:brass)
        line([[x,-.079,.018],[q,h,.012]],white)
        bead(q,h,.034,i%2===0?light:gold)
      }
      line([[0,-.197,.004],[0,-.283,.044],[0,-.323,.019],[0,-.336,.003]],light,.021,.123,7)
      break
    case 'willow':
      line([[-.052,.194,.014],[-.063,.272,.014],[0,.312,.014],[.062,.271,.014],[.052,.193,.014]],brass)
      leaf([[-.158,.093],[-.104,-.172],[.101,-.174],[.156,.092]],light)
      leaf([[-.211,.108],[.21,.108],[.06,.252],[-.041,.259]],brass)
      line([[-.214,.097],[0,.128],[.213,.1]],white,.023)
      for(const a of sides){
        line([[a*.17,.088],[a*.128,-.168],[a*.053,-.234],[0,-.285]],gold,.021)
        line([[a*.096,.087,.012],[a*.067,-.159,.009]],base)
        line([[a*.23,.028,.024],[a*.307,.069,.002]],white)
        line([[a*.228,-.043,.019],[a*.299,-.109,.003]],gold)
      }
      line([[-.161,-.164],[0,-.187],[.16,-.161]],white)
      break
    case 'drowned':
      for(const s of sides){
        line([[0,.263,.013],[s*.065,.233,.019],[s*.114,.163,.022],[s*.135,.058,.018],
          [s*.163,-.023,.022],[s*.262,-.109,.023],[s*.119,-.148,.017],[0,-.152,.014]],white)
        leaf([[0,.234],[s*.087,.183],[s*.122,.031],[s*.201,-.103],[0,-.128]],brass)
        line([[s*.029,.197,.021],[s*.046,.07,.024],[s*.093,-.096,.011]],light,.014,.135)
        line([[s*.221,.181,.003],[s*.284,.099,.018],[s*.289,.021,.004]],light)
      }
      line([[-.204,-.069],[0,-.089],[.201,-.066]],gold,.014,.146)
      bead(0,-.216,.058,light)
      break
    case 'wyrm':
      // A wyvern's neck curls back beneath a torn, three-fingered wing.
      line([[-.232,.142,.026],[-.159,.172,.061],[-.064,.118,.051],[-.086,.041,.07],
        [-.145,-.036,.081],[-.106,-.141,.069],[.014,-.201,.054],[.136,-.153,.032],
        [.189,-.041,.021],[.159,.029,.006]],gold,.023,.126,7)
      line([[-.257,.102,.006],[-.161,.101,.011],[-.094,.131,.017]],light)
      line([[-.131,.188,.023],[-.017,.291,.001]],white)
      line([[-.177,.18,.019],[-.121,.263,.002]],white)
      bead(-.183,.165,.018,iron,.19)
      leaf([[-.097,-.046],[.079,.168],[.249,.256],[.191,.046]],light,.1)
      line([[-.112,-.083,.031],[.073,.161,.023],[.278,.268,.003]],white)
      for(let i=0;i<3;i++)line([[.068,.159,.017],[.069+.091*i,.013-.046*i,.004]],gold)
      break
    case 'whale':
      line([[-.289,.017,.008],[-.223,.092,.073],[-.096,.068,.124],[.042,-.013,.123],
        [.136,-.046,.079],[.229,.002,.042],[.229,.131,.019]],light,.034,.123,8)
      leaf([[.221,.09],[.101,.216],[.181,.219],[.245,.158]],light,.157)
      leaf([[.214,.103],[.251,.231],[.32,.262],[.301,.154]],white,.157)
      line([[-.014,.016,.042],[-.117,-.121,.053],[-.219,-.182,.004]],gold,.02,.237)
      line([[-.276,.02,.006],[-.208,.001,.013],[-.148,-.004,.007]],base,.018,.217)
      bead(-.146,.078,.017,iron,.244)
      line([[-.189,-.213,.004],[.014,-.189,.014],[.157,-.219,.006]],gold)
      break
    case 'moon':
      for(let i=0;i<16;i++){
        const q=j=>{
          const t=j/16,a=-1.16+t*4.55
          return [[-.012-.248*cos(a),.018-.248*sin(a)],
            [-.012-.248*cos(a)+.151*sin(t*PI),.018-.248*sin(a)+.129*sin(t*PI)]]
        }
        const a=q(i),b=q(i+1)
        leaf(i===0?[a[0],b[0],b[1]]:i===15?[a[0],b[0],a[1]]:[a[0],b[0],b[1],a[1]],light,.136)
      }
      const star=(x,y,w)=>{
        line([[x-w,y,.002],[x,y,.024],[x+w,y,.002]],gold)
        line([[x,y-1.38*w,.001],[x,y,.024],[x,y+w*1.37,.001]],white)
      }
      star(.112,.077,.131)
      star(.217,.219,.041)
      break
  }
  return out
}

function badge(id,relief,rnd){
  const q=new Carving()
  const profile=[[-.016,.409],[-.271,.319],[-.369,.199],[-.348,-.023],[-.213,-.246],
    [-.017,-.447],[.214,-.246],[.35,-.011],[.369,.197],[.278,.321]]
  const loop=(z,k)=>profile.map(([x,y])=>[x*k,y*k,z])
  q.wall(loop(-.053,1.013),loop(.053,1.013),base,.86,false)
  for(const s of sides){
    const edge=loop(s*.049,1)
    const inner=loop(s*.087,.88)
    q.wall(s>0?edge:inner,s>0?inner:edge,brass,.93,false)
    const ring=loop(s*.071,.915)
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      q.triangle([0,0,.101*s],s>0?a:b,s>0?b:a,coats[id],rnd(.656,1.041))
      if(i%2===0)q.rod(a,b,.014,gold,4,.008,rnd(.73,1.04))
    }
    q.append(relief,0,0,s*.001,s>0?0:PI)
  }
  return q
}

export function wayarms({arms,cloth},{arms:posts,figure,yaw}){
  const rnd=random(5218+figure*551)
  const h=figure===3?3.231:3.331
  const step=posts.length>3?.777:.854
  const top=h+(posts.length-1)*step
  const radius=figure===0?1.158:1.076
  const cap=top+.615
  // Each shield turns slightly in its own sockets. The arrow still follows
  // the road bearing. Its engraved face opens towards the approach.
  const swivel=[[-.223,.612],[-.284,-.557,.348],[-.379,-.166,.142],[.114,-.021]][figure]
  const crest=[2.017,-1.211,2.584,3.016][figure]
  // The final road has its seal on the crown of the spindle, above the
  // finger. The shaft enters the seal underneath, leaving both faces clear.
  arms.turn(0,0,[[1.06,.166,.51],[2.783,.164,.73],[2.817,.118],[2.893,.081],
    [top,.076],[top+.158,.122,.8],[top+.216,.089],[top+.302,.034]],iron,9,.22)
  for(const [i,[id,dir]] of posts.entries()){
    const high=i===posts.length-1
    const level=h+step*i
    const u=rnd(.948,1.081)
    const aim=dir-PI*.5
    const long=high?1.611:rnd(1.964,2.111)
    const q=new Carving()
    q.turn(0,0,[[-.176,.083,.59],[-.131,.149,.91],[-.093,.143],
      [-.06,.126,.661],[.072,.133,.92],[.122,.167,.96],[.177,.084,1]],patina,9,.213)
    if(high){
      q.tube([[0,0,0,.069],[long-.181,.056,0,.055]],base,7)
      q.tube([[0,.046,.019,.019],[long-.181,.101,.011,.011]],gold,5)
    }else for(const s of sides){
      const a=swivel[i]
      const u0=s>0?long-.164:0
      const curves=[[u0,.03*u0,0,.067],[u+s*.578,.03*u,0,.061],
        [u+s*.478,.03*u,-s*.226*sin(a),.073],
        [u+s*.323*cos(a),.03*u,-s*.323*sin(a),.054]]
      q.tube(curves,base,7)
      q.tube(curves.map(([x,y,z,r])=>[x,y+r*.773,z+.019,.018]),gold,5)
      q.rod(curves[2],curves[3],.083,patina,7,.069)
    }
    for(const sign of sides){
      // The lance is beaten out of one long leaf, split around a rib.
      const edge=[[long+.096,.123,.004],[long-.428,.067+.193*sign,.004],
        [long-.317,.052,.004]]
      q.triangle(...edge,sign>0?white:gold)
      q.tube([[long-.435,.061+.192*sign,0,.004],[long-.236,.051+.111*sign,0,.034],
        [long+.079,.122,0,.008]],brass,5)
      q.tube([[.051,sign*.163,0,.038],[.241,sign*.196,0,.031],
        [.411,sign*.143,0,.026],[.491,sign*.067,0,.022],[.491,sign*.006,0,.018]],patina,5)
      q.tube([[.377,sign*.148,0,.025],[.342,sign*.108,0,.019],
        [.276,sign*.11,0,.013],[.264,sign*.148,0,.003]],brass,5)
      for(let j=0;j<3;j++){
        const dx=long-.281-.112*j
        q.tube([[dx-.203,.07+sign*(.116+.041*j),0,.003],[dx-.099,.07+sign*.101,0,.029],
          [dx,.06,0,.033]],j===1?patina:brass,4)
      }
      if(high){
        const lug=(x,y,w)=>[sign*x*cos(crest),level+y,-sign*x*sin(crest),w]
        arms.tube([lug(.044,.157,.029),lug(.164,.264,.028),lug(.263,.402,.021),lug(.264,.476,.006)],brass,5)
      }
    }
    if(high)for(let i=0;i<q.p.length;i+=3)q.p[i+1]+=.124*Math.max(0,q.p[i]-.269)
    arms.append(q,0,level,0,aim)
    const shield=badge(id,device(id),rnd)
    if(high)arms.append(shield,0,cap,0,crest,radius)
    else arms.append(shield,u*sin(dir),level+.029,u*cos(dir),aim+swivel[i],1.073)
  }
  const spear=cap+.342*radius
  arms.turn(0,0,[[spear,.054,.56],[spear+.073,.088],[spear+.115,.043],
    [spear+.211,.091],[spear+.466,.002]],brass,7,.1)
  // Three uneven strips of linen tied below the spindle. The upper edge
  // folds backwards as they catch the wind, exposing a faded woven border.
  const dye=[0x95322b,0xad5b2c,0x3c8381,0xa38a56][figure]
  const colour=[dye,0x997044,glaze(dye,base,.49)]
  for(let j=0;j<3;j++){
    const aim=yaw+[.328,.604,.43][j]+(figure%2===1?PI-.838:0)
    const strip=new Carving()
    const size=[1.217,.921,1.112][j]
    const wide=[.076,.053,.044][j]
    const lift=h-.197-j*.073
    strip.surface(colour[j],4,13,(u,v,i)=>{
      const wave=sin(v*10.4+.716*j)
      const x=.09+size*(1.533*v-.52*v*v)
      const y=lift-.728*v*v-.221*v-.164*j*v+.061*wave*v-.138*v**5*(1+sin(i*2.631))
      const across=(u-.5)*wide*(2-.231*v)
      const twist=.49*sin(9.571*v+.364*j)+v*1.416
      const a=.134*sin(v*8.591+1.731*j)*v+.05*sin(v*3.43)
      return [x+across*cos(twist)*.59,y+across*cos(twist),a+across*sin(twist),
        .881+.172*wave+.143*cos(i*2.28),20+u,v,i===0||i===4?glaze(dye,brass,.563):undefined]
    })
    cloth.append(strip,0,0,0,aim)
  }
  return {top:spear+.466,base:h,step}
}
