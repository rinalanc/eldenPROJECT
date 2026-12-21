import { Fossil,bone,block,ash,shell,honey,root,shale,spline,dice } from './ossuary-bone.js'

const {sin,cos,max,hypot}=Math
const toMoor=(x,y,z)=>[-122.65+.62*x-.7846*z,y,299.25+.7846*x+.62*z]

// Breadths along each rib lie in the direction of the column. The ribs are
// still articulated on the inner bank. Beyond the crown several have slipped
// away altogether, or lie angled in the scree on the opposite bank.
const bows=[
  [[10,1,-21.6,1.24],[10.1,3.4,-21,1.54],[9.5,6.9,-21.5,1.01],[8.6,9.7,-23.1,.79],[7.18,12.8,-25.1,.45]],
  [[10.3,2,-17,1.62],[10.1,5,-17.4,1.56],[9.94,9.13,-17.6,1.32],[8.73,12.29,-18.6,1.08],[6.11,14.71,-20.1,.93],[2.4,15.93,-20.3,.71],[.84,16.1,-20.4,.59]],
  [[-14.2,2,-19.07,1.04],[-14.13,5.4,-18.3,1.33],[-13.09,7.75,-17.67,1.09],[-12.14,8.92,-17.14,.86]],
  [[10.3,1,-12.63,1.6],[10.42,4.51,-12.79,2],[10.82,7.37,-13.4,1.44],[10,12.59,-14.1,1.23],[7.85,16.52,-15.32,1.02],[3.77,18.93,-15.6,1.05],[-.95,19.5,-15.52,.82],[-5.86,18.11,-14.4,.76],[-9.19,15.4,-13,.73],[-11.32,11.4,-12.53,.64],[-12.18,7.7,-12.61,.56],[-11.79,3,-12.33,.21]],
  [[10.88,1.51,-8.31,1.52],[10.98,5.47,-8.16,1.79],[11.9,9.42,-8.6,1.41],[11.72,13.99,-9.18,1.16],[10.31,17.1,-9.31,1.02],[7.64,20.07,-9.52,.86],[3.49,21.82,-10.53,.65]],
  [[-10.69,2.6,-8.42,1.18],[-10.69,7.5,-9.7,1.03],[-10.81,10.2,-9.14,.77],[-10.3,13.52,-9.6,.68],[-8.7,16.47,-10.21,.63],[-6.7,18.4,-10.3,.54]],
  [[11.36,1.21,-3.91,1.93],[11.78,5.61,-3.93,1.67],[12.24,7.82,-3.54,1.38]],
  [[-12.03,2.57,-6.94,1.03],[-11.74,4.34,-6.22,1.43],[-10.88,5.18,-5.86,1.12],[-9.53,5.64,-4.67,.96]],
  [[11.64,1.8,.24,1.7],[12.09,5.48,.59,2.1],[13.24,9.52,.63,1.62],[13.66,14.89,.18,1.33],[12.23,19.73,-.66,1.19],[8.47,23,-1.84,1.09],[4.1,24.58,-2.61,1.11],[1.68,25.11,-2.98,.947]],
  [[11.67,1.01,5.22,1.54],[11.98,4.15,5.43,2.16],[13.33,7.66,5.81,1.64],[14.21,9.71,5.97,1.51],[14.1,11.46,5.68,1.23]],
  [[-9.67,1.27,4.44,.88],[-10.47,5.93,3.62,.83],[-11.09,9.36,3.52,.84],[-10.21,13.03,3.12,.86],[-8.04,16.56,2.83,.74],[-4.21,19.24,2.35,.72],[-1.01,20.24,2.08,.64]],
  [[12.49,1,10.13,1.6],[12.93,5,10.32,1.78],[12.22,9,10.66,1.51],[10.99,13.43,10.95,1.22],[8.05,16.76,10.42,1.09],[4.16,18.69,10.14,1.02],[-.57,18.93,9.27,.81],[-5,17.76,8.49,.79],[-9.27,14.28,8.23,.67],[-10.74,10.21,8.74,.76],[-11.54,6.36,8.96,.72],[-11.39,1.51,8.68,.51]],
  [[-12.54,1,13.6,.99],[-12.93,4.8,13.21,1.23],[-13.11,8.41,13.8,1.21],[-12.46,12.27,15.31,.96],[-10.13,15.36,16.01,.87],[-7.23,17.06,16.42,.64]],
  [[-10.27,1.1,20.61,.81],[-10.12,3.23,19.41,.83],[-9.63,4.11,18.47,.74],[-8.73,5.01,17.52,.71]],
  [[-15.74,1.42,22.8,.99],[-16.29,4.14,22.51,1.37],[-16.76,7.83,22.14,.91],[-16.99,10.44,21.6,.74],[-16.24,13.51,20.57,.59],[-14.09,16.19,19.62,.39],[-12.69,17.31,19.47,.011]],
  [[-13.67,2.03,.62,1.34],[-14.17,7.37,-.11,1.08],[-13.98,13.87,-1.48,.85],[-11.55,18.57,-1.89,.91],[-7.56,21.43,-2.45,.84],[-5.29,22.13,-2.74,.78]]
]

function vault(b,trim,work,growth){
  const rand=dice(62)
  bows.forEach((keys,i)=>{
    const arch=keys.length>9,front=keys[0][0]>0
    const segs=(keys.length-1)*3
    const thickness=front?.89:.96
    const at=bone(b,keys,20,segs,{axis:[0,0,1],color:i===10?honey:ash,squash:thickness,
      cut:.291,seed:1.92*i,twist:.83*rand()-.58,snap:arch||i===14?0:.68+.52*rand()})
    // Irregular raised seams run out of the tubercles, narrowing as the rib
    // twists towards the apex, with dark mineral streaks alongside the lip.
    for(let k=0;k<(arch?3:2);k++){
      const a=.03*rand()+(front?-.206:.209)+.16*k,pts=[]
      for(let j=0;j<=segs;j++){
        const t=j/segs
        const p=at(a,t)
        pts.push([...p,max(.02,sin(t*3.14)*(.65+.34*sin(t*8)))])
      }
      trim.line(k===1?root:shell,pts,k===0?.118:.072,5,segs)
    }
    if(!arch&&i!==14){
      // Deep radial splits exaggerate the uneven, splintered break at the
      // end of the rib. Keep each crack attached to the actual ring samples.
      for(let q=0;q<3;q++){
        const pt=(k,j,w)=>[...at((q*.352+.03*i)+k*.05,1-j/segs),w]
        const seam=[pt(0,0,1),pt(0,1,.76),pt(-1,2,.62),pt(-1,3,.51),pt(-2,4,.28),pt(-2,5,.031)]
        trim.line(shale,seam,q===0?.084:.047,5,5)
        if(q===1)trim.line(shale,[pt(-1,2,.82),pt(-2,2,.38),pt(-3,3,.046)],.042,4,2)
      }
    }
    if([0,1,3,4,7,8,9,10,11,12,14].includes(i)){
      const t=[.7,.9,0,.24,.68,0,0,.63,.32,.85,.678,.83,.31,0,.53][i]
      growth(at(front?-.189:.197,t),toMoor,i%3===1?4.84:3.31,front?-1:1)
    }
    if([1,4,8,11].includes(i)){
      const [x,y,z,r]=keys[1],up=i===4?4.84:i===8?6.12:i===11?2.66:3.43
      bone(b,[[x,y-.9,z,r*.82],[x-1.3,y+.26,z-.3,1.11],[x-1.94,y+1.56,z-.89,.73],
        [x-1.71,y+up*.96,z-1.68,.29],[x-1.32,y+up,z-2.16,i===11?.29:.012]],10,10,
        {axis:[0,0,1],color:shell,seed:i,squash:.67,snap:i===11?.29:0})
    }
    // Independent narrow cylinders allow the player to pass between broken ribs.
    let prior=null,priorHigh=false
    for(let j=0;j<=segs;j++){
      const [x,y,z,r]=spline(keys,j/segs)
      const p=toMoor(x,y,z),gy=work.land.heightAt(p[0],p[2])
      if(y-r>gy+8.91)continue
      const high=y-r>gy+3.47
      if(prior&&j!==segs&&priorHigh===high&&hypot(x-prior[0],z-prior[1])<r*.55&&Math.abs(y-prior[2])<r*1.42)continue
      const size=r*(front?1.01:1.05)+(i===7&&j===segs?.64:.139)
      block(work,toMoor,x,z,size,y-r-1.02,y+r+1.22,high)
      prior=[x,z,y]
      priorHigh=high
    }
  })
}

const column=[
 [8,.12,-29,.74],[8.86,1.2,-26,1.03],[9.75,1.79,-22,1.32],[10.4,2.34,-17,1.52],
 [10.61,2.88,-12.64,1.6],[10.99,3.14,-8.25,1.82],[11.33,3.36,-3.92,1.93],
 [11.52,3.24,.47,2.06],[11.6,2.93,5.11,2.09],[12.77,2.57,10.34,2.01]
]
function vertebrae(b,work,growth){
  const rand=dice(113)
  column.forEach(([x,y,z,r],i)=>{
    const a=column[i-1]||column[i],q=column[i+1]||column[i]
    const angle=Math.atan2(q[0]-a[0],q[2]-a[2]),c=cos(angle),s=sin(angle)
    const unit=(u,v,w)=>[x+r*(u*c+w*s),y+r*v,z+r*(w*c-u*s)]
    const spool=new Fossil()
    bone(spool,[[0,0,-1.56,.13],[0,0,-1.33,.77],[0,.02,-1.08,1.29],[.04,0,-.79,1.19],
      [.02,-.09,-.21,.73],[0,-.1,.34,.79],[0,-.05,.78,1.06],[.01,.03,1.04,1.29],[0,.04,1.23,1.02],[0,.03,1.39,.23]],
      14,16,{color:honey,seed:i,squash:1.08,cut:.091})
    const spur=1.91+rand()*2.16
    if(i!==column.length-1)bone(spool,[[.21,0,0,.96],[.92,.42,-.08,.93],[1.61,1.02,-.39,.61],[2.08,1.68,-.84,.42],
      [2.39,spur*.81,-1.27,.31],[2.51,spur,-1.92,i%3?.011:.24]],10,10,{axis:[0,0,1],
      color:ash,seed:i,snap:i%3?0:.23,squash:.69})
    bone(spool,[[-.18,-.04,.65,.54],[-.92,.17,.75,.59],[-1.39,.49,.41,.34],[-1.59,.51,-.05,.29],[-1.49,.25,-.32,.24]],
      9,7,{axis:[0,0,1],color:shell,seed:i,snap:.161})
    if(i>1){
      bone(spool,[[-.62,.48,.54,.43],[-.69,.89,.64,.39],[-.58,1.48,.98,.33],
        [-.04,1.68,1.04,.31],[.54,1.28,1.01,.33],[.68,.37,.86,.51]],9,10,
        {axis:[0,0,1],color:ash,seed:i})
      if(i%2)growth(unit(-.64,1.25,.91),toMoor,2.64,-1)
    }
    b.add(spool,unit)
    block(work,toMoor,x,z,r*1.29,y-r*1.5,y+r*1.45)
    const [ex,ey,ez]=unit(1.59,0,-.48)
    block(work,toMoor,ex,ez,r*(i===column.length-1?.53:.909),ey-r*.94,ey+r*1.67)
    const [hx,hy,hz]=unit(1,0,.824)
    block(work,toMoor,hx,hz,r*.47,hy-r,hy+r*1.57)
    const [wx,wy,wz]=unit(-1.32,0,.31)
    block(work,toMoor,wx,wz,r*.77,wy-r,wy+r*1.35)
    if(i<3){
      const [u,v,w]=unit(2.26,0,-1.36)
      block(work,toMoor,u,w,r*.49,v,v+r*2.56)
    }
  })
}

export function vaultBones(work,growth){
  const b=new Fossil(),trim=new Fossil()
  vertebrae(b,work,growth)
  vault(b,trim,work,growth)
  work.vault.add(b,toMoor)
  work.trim.add(trim,toMoor)
}
