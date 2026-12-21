import { Fossil,bone,block,ash,shell,honey,root,shale,enamel,horn,spline,dice,mix,TAU } from './ossuary-bone.js'

const {sin,cos,max,pow}=Math
const toBank=(x,y,z)=>{
  const w=x+.052*y+.27*sin(.17*z)
  return [-126.3+.97*w-.243*z,.61+y-.052*x+.041*z,323.8+.243*w+.97*z]
}

// Each window is a closed ring of overlapping plates. The section turns
// over the outer edge, then runs deep into the skull behind the eye.
function aperture(b,trim,s,inside,outside,n,depth,width,seed){
  const start=b.count
  const rim=[
    [-.15,-depth,.126],[-.21,-depth*.72,.183],[-.143,-depth*.5,.322],[-.08,-depth*.27,.49],
    [0,-.12,.81],[.106,.12,1.18],[.26,.17,1.07],[.49,.11,.95],[.73,.04,.83],[1,-.04,.69],
    [1.06,-.3,.43],[.96,-depth*.88,.23],[.72,-depth,.196],[.36,-depth*.97,.163]
  ]
  b.surface(ash,n,rim.length,(u,t,i,j)=>{
    const [z,y,x]=spline(inside,u,true),[w,h,a]=spline(outside,u,true)
    const [k,lip,tone]=rim[j],r=TAU*u
    const wobble=sin(r*3+seed)*.083+sin(r*8-seed)*.048+cos(14*r+3*k+.39*seed)*.027
    const furrow=pow(max(0,sin(r*6+sin(r*2)-seed+k*.51)),11)
    const edge=wobble*width
    return [s*(mix(x,a,k)+width*lip+edge-furrow*.071),mix(y,h,k)+edge*.52,mix(z,w,k)-edge*.43,tone*(1-.19*furrow+.69*wobble)]
  },true,true,s>0)
  // Short, tapering sutures follow the rim vertices. Their forks lie on the
  // same panels, even where the orbital lip rolls inward into shadow.
  const seams=n===38?[.083,.481,.727,.913]:n===25?[.363,.856]:[.608]
  for(let l=0;l<seams.length;l++){
    const k=Math.round(seams[l]*n)+s
    const pt=(x,y,w)=>{
      const i=3*(start+(k+x+n)%n+y*n)
      return [b.p[i],b.p[i+1],b.p[i+2],w]
    }
    const crack=[pt(0,2,.13),pt(0,3,.7),pt(0,4,1),pt(0,5,.86),pt(1,6,.81),
      pt(1,7,.59),pt(2,8,.29),pt(2,9,.063)]
    trim.line(shale,crack,.038,4,7)
    if(!(l%2))trim.line(shale,[pt(1,6,.52),pt(2,6,.57),pt(3,7,.41),pt(4,7,.025)],.039,4,3)
  }
}

const orbit=[
  [-2.61,7.09,4.87],[-2.52,8.29,5.04],[-1.7,9.38,4.92],[-.31,9.97,4.79],[1.26,9.76,4.43],
  [2.32,8.83,4.1],[2.41,7.74,4.03],[1.83,6.83,4.19],[.36,6.04,4.43],[-1.08,5.92,4.59],[-2.17,6.25,4.74]
]
const zygoma=[
  [-4.11,6.54,4.47],[-4.17,8.93,4.41],[-3.18,10.98,4.11],[-.39,11.47,3.67],[2.36,10.82,3.16],
  [3.49,9.03,2.96],[3.68,7.18,2.94],[3.07,5.64,3.03],[.92,4.98,3.53],[-1.46,4.69,3.91],[-3.49,5.1,4.24]
]
const fenestra=[[3.52,6.89,3.21],[3.43,7.89,3.19],[4.05,8.33,3.07],[5.31,7.81,2.89],
  [6.31,7.01,2.71],[6.71,6.39,2.63],[5.86,6.28,2.84],[4.21,6.43,3.02]]
const maxilla=[[2.14,6.69,3.63],[2.63,8.61,3.52],[3.38,9.56,2.62],[5.83,8.68,2.36],
  [7.49,7.39,2.1],[7.86,5.3,2.16],[5.96,5.09,2.74],[3.64,5.34,3.04]]
const naris=[[7.82,6.03,2.47],[7.78,6.74,2.39],[8.63,7.04,2.13],[9.49,7.14,1.43],
  [10.12,6.92,1.01],[10.28,6.48,1.12],[9.93,5.91,1.83],[8.84,5.88,2.27]]
const nasal=[[6.31,6.01,2.66],[6.84,7.37,2.18],[8.48,7.94,1.31],[9.97,8.02,.71],
  [10.81,7.66,.51],[11.42,6.59,.38],[10.41,4.96,1.57],[8.81,5.12,2.5]]


function skull(b,trim){
  // A high roof descends in front of the brow. The projecting nasal crest
  // is separated from the palate, leaving two deep and open nasal passages.
  bone(b,[[0,7.26,-6.24,.41,1],[0,8.33,-5.33,2.44,.78],[0,9.7,-3.17,3.71,.52],
    [0,10.35,-.92,4.06,.34],[0,10.19,1.11,3.95,.29],[0,9.26,2.88,3.17,.33],
    [0,8.6,4.02,2.69,.35],[0,7.94,5.73,2.36,.39],[0,7.36,7.79,1.69,.42],
    [0,7.51,9.69,1.21,.56],[0,7.3,10.43,.72,.83],[0,6.42,10.94,.32,.94],
    [0,5.53,11.21,.22,.78]],22,34,{color:ash,seed:.33,twist:0,cut:.103})
  bone(b,[[0,10.16,-4.33,.67],[0,11.07,-2.15,.86],[0,11.77,-.56,.64],[0,11.3,1.38,.37],
    [0,9.56,3.91,.077]],9,12,{color:shell,seed:3.4,squash:.81})
  bone(b,[[0,7.91,5.27,.053],[0,8.08,6.99,.49],[0,8.27,8.22,.78],
    [0,8.63,8.89,.69],[0,9.77,8.76,.48],[0,10.47,8.33,.19],[0,10.94,7.95,.021]],
    13,18,{color:honey,seed:2.3,rings:4,flute:.057,tip:.36})
  // Parietal keel, palate, and shadowed back of the mouth.
  bone(b,[[0,3.54,-4.83,.47],[0,5.02,-3.71,3.17],[0,5.14,-2.19,3.84],[0,5.19,.37,3.65],
    [0,5.29,2.87,3.08],[0,5.53,5.33,2.57],[0,5.32,8.13,2.43],[0,5.26,10.32,1.61],
    [0,5.53,11.19,.31]],18,21,{color:root,squash:.209,cut:.12,twist:.05})
  bone(b,[[0,.58,-2.68,1.72],[0,1.58,-3.76,2.35],[0,3.79,-3.97,3.27],
    [0,5.9,-4.12,3.69],[0,8.29,-4.43,3.51],[0,10.28,-3.61,1.32]],
    17,15,{color:honey,squash:.53,twist:.097})
  bone(b,[[0,3.13,-4.26,.47],[0,3.58,-2.16,2.62],[0,3.93,-.31,2.43],
    [0,4.32,2.46,2.13],[0,4.76,4.47,1.36],[0,5.13,7.43,.39]],10,13,{color:shale,squash:.33})
  for(const s of [-1,1]){
    aperture(b,trim,s,orbit,zygoma,38,2.87,.96,s)
    aperture(b,trim,s,fenestra,maxilla,25,1.74,.85,s*2.3)
    aperture(b,trim,s,naris,nasal,22,1.34,.91,s*4)
    // Rear jaw hinge. The notch between the condyle and spine is open.
    bone(b,[[s*3.47,1.59,-2.46,.61],[s*3.74,3.09,-3.75,1.11],[s*4.16,4.52,-4.31,1.26],
      [s*4.21,6.19,-4.98,.87],[s*3.79,8.82,-4.62,1.16],[s*2.62,10.3,-3.71,1.41]],
      12,15,{axis:[0,0,1],color:honey,seed:1.12*s,squash:.73})
    bone(b,[[s*4.26,5.19,-4.28,1.09],[s*5.06,5.54,-3.52,.84],[s*5.03,5.27,-2.26,.39],
      [s*4.36,5.22,-.54,.49],[s*3.83,5.76,1.51,.34],[s*3.29,5.93,3.36,.16]],
      12,14,{color:ash,seed:3*s})
    // A heavy, backswept brow. Splitting the lip draws the orbit as a
    // continuous dark almond even with the sunset visible through the skull.
    bone(b,[[s*2.37,8.76,3.76,.19],[s*3.55,9.43,2.27,.57],[s*4.41,10.23,.88,.79],
      [s*4.84,10.52,-.57,.97],[s*4.56,10.07,-2.4,.91],[s*3.79,9.02,-3.69,.89]],
      13,16,{color:shell,squash:.72,seed:s*.74,cut:.26})
    bone(b,[[s*4.13,8.42,2.14,.066],[s*4.52,9.51,1.18,.21],[s*4.97,9.99,-.34,.38],
      [s*5.27,9.82,-1.83,.33],[s*5.07,8.46,-2.8,.41],[s*4.56,7.78,-3.6,.63]],
      9,14,{color:honey,squash:.71,seed:s*2.96})
    bone(b,[[s*2.29,8.07,6.57,.09],[s*2.42,8.44,5.17,.31],[s*2.94,8.99,3.43,.58],
      [s*3.51,10.33,2.03,.48],[s*3.87,11.01,1.52,.28],[s*4,11.49,1.04,s>0?.21:.008]],
      10,14,{color:shell,seed:2.41*s,snap:s>0?.22:0})
  }
}

const upper=[
 [4.03,4.99,-3.71,.72],[3.99,4.87,-2.23,1.19],[3.67,4.82,-.43,.97],[3.34,4.99,1.81,.83],
 [3.03,5.11,3.93,1.08],[2.72,5.39,5.72,.89],[2.43,5.13,7.13,1.06],
 [2.37,5.04,8.67,1.21],[1.82,5.21,10.03,.94],[.73,5.13,11.02,.74],[0,5.03,11.09,.71]
]
const lower=[
 [3.81,3.26,-3.83,.48],[3.96,2.42,-3.38,1.12],[3.71,1.91,-1.77,1.26],[3.31,1.51,.61,.99],
 [2.91,1.37,2.81,.79],[2.52,1.33,5.16,.64],[2.36,1.49,7.37,.77],[1.89,1.69,9.04,.89],
 [1.36,1.94,9.84,.97],[.69,2.08,10.13,.81],[0,2.11,10.18,.84]
]
function jaw(b,trim){
  const rand=dice(1031)
  for(const s of [-1,1]){
    const side=([x,y,z,r])=>[s*x,y,z,r]
    for(let j=0;j<2;j++){
      const points=(j?lower:upper).map(side)
      const sign=j?1:-1
      bone(b,points,15,26,{axis:[0,1,0],color:j?honey:ash,squash:j?.73:.82,seed:s*2+j,twist:-.09})
      const ridge=points.slice(1,9).map(([x,y,z,r],i)=>[x+s*r*.71,y+sign*(sin(i*1.77)*.12+.34),z,.068+rand()*.154])
      bone(trim,ridge,8,18,{color:shell,squash:.68,seed:s*j})
      const count=j?13:16
      for(let i=0;i<count;i++){
        const t=.173+(.781*i+.014*rand())/(count-1)
        const [px,py,z,w]=spline(points,t)
        const x=px+(j?-1:1)*s*(.105+rand()*.063),y=py+sign*w*.49
        const tusk=(!j&&i===11)||(j&&i===10)
        const radius=tusk?.42:.171+rand()*.166
        const lost=(j&&i===7)||(!j&&i===(s<0?8:3))||rand()<.063
        const broken=s>0&&tusk||!tusk&&(rand()<.216||s<0&&!j&&i===5)
        const length=broken?.51+rand()*.64:tusk?j?1.98:2.93:(.99+.91*rand())*(j?.813:1)
        // Alveoli grip the tooth above its widest section, also on missing teeth.
        bone(b,[[x,y-sign*.12,z,radius*1.36],[x+s*.063,y+sign*.22,z,radius*1.37],
          [x+s*.03,y+sign*.43,z-.04,radius*1.06]],8,3,{color:honey,seed:i,snap:lost?.104:0})
        if(lost)continue
        const offset=s*(.058+.14*rand()),bend=(tusk?.48:.16+.24*rand())*(broken?.41:1)
        const tooth=[[x,y,z,radius*.82],[x+offset,y+sign*.24,z+.04,radius*1.19],
          [x+offset*1.29,y+sign*length*.54,z+.07,radius*.94],
          [x+offset*1.23,y+sign*length*.88,z-.27*bend,radius*(broken?.85:.39)],
          [x+offset*.78,y+sign*length,z-bend,radius*(broken?.71:.024)]]
        bone(b,tooth,tusk?13:8,tusk?13:6,{color:enamel,squash:.82+rand()*.16,
          cut:.093,seed:2*i,flute:tusk?.052:0,snap:broken?.17:0,tip:broken?.15:.34})
      }
    }
    // Flared rear mandibular plate and the fork of the coronoid process.
    bone(b,[[s*3.07,.44,-1.42,.33],[s*3.81,1.7,-1.76,1.68],[s*4.26,2.73,-1.83,1.51],
      [s*4.47,3.56,-2.17,1.07],[s*4.55,4.67,-2.43,.54],[s*4.31,5.21,-2.71,.17]],
      12,15,{axis:[0,0,1],color:ash,squash:.51,seed:2.15*s,twist:-.21})
    bone(b,[[s*3.79,1.43,-.29,.44],[s*4.42,2.08,-2.32,.91],[s*4.62,2.18,-3.97,.67],
      [s*4.73,2.46,-5.23,.52],[s*4.69,2.69,-6.26,.29]],
      10,12,{color:honey,squash:.87,seed:s,snap:.24})
    bone(trim,[[s*2.93,1.76,6.11,.09],[s*2.95,1.8,4.05,.17],[s*3.89,1.49,.16,.14],
      [s*4.7,2.17,-1.82,.29],[s*4.91,2.31,-3.55,.12],[s*4.85,2.54,-5.17,.021]],
      7,11,{color:shell,squash:.73,seed:s})
  }
}

function crown(b,trim,growth){
  for(const s of [-1,1]){
    // A flared, ridged pedicle runs into an aged horn core. One tip has
    // broken free, exposing the pitted cross section above the road.
    const points=[[3.16,9.12,-1.46,1.47],[4.26,10.73,-2.24,1.89],[5.01,12.46,-3.81,1.46],
      [5.69,13.66,-6.07,1.21],[6.87,14.69,-7.79,1.03],[7.82,16.42,-9.48,.91],
      [8.31,18.62,-10.82,.68],[8.46,20.77,-11.61,.46],[7.79,22.57,-11.66,.23],
      [6.94,23.56,-11.47,.017]]
    if(s>0)points.splice(5,5,[7.21,15.61,-9.11,.93],[7.37,17.37,-10.72,.74])
    const keys=points.map(([x,y,z,r])=>[s*x,y,z,r])
    const segs=(keys.length-1)*5
    const at=bone(b,keys,23,segs,{color:horn,seed:s*1.89,twist:1.47*s,flute:.045,
      snap:s>0?.84:0,rings:segs/3.61,tip:.48})
    for(let k=0;k<6;k++){
      const pts=[]
      for(let j=0;j<segs-3;j++){
        const t=j/segs,p=at(k/6,t)
        pts.push([...p,.91*(1-t)+.067*sin(22*t)])
      }
      trim.line(k%3===1?root:shell,pts,.119,5,segs-3)
    }
    bone(b,[[s*3.27,9.84,-1.73,1.49],[s*4.26,10.71,-2.29,2.07],
      [s*4.66,11.45,-3,1.94],[s*4.84,11.8,-3.36,1.61]],
      18,10,{color:honey,seed:s*2.13,rings:2,twist:.36,cap:true})
    // The temporal flanges are flatter and shorter than the true horns.
    bone(b,[[s*3.38,6.98,-3.43,1.16],[s*4.91,7.17,-4.13,1.34],
      [s*5.86,7.8,-5.54,.94],[s*6.44,8.42,-7.4,.69],
      [s*6.71,9.68,-8.79,.54],[s*6.74,11.02,-9.58,.31],[s*6.39,12.33,-10.11,s<0?.19:.018]],
      14,21,{axis:[0,1,0],color:ash,cut:.23,squash:.76,seed:2.79,twist:s*.82,snap:s<0?.13:0})
    bone(b,[[s*4.26,5.67,-3.84,.79],[s*5.21,5.46,-4.62,1.16],
      [s*5.91,5.47,-6.16,.64],[s*5.94,5.79,-7.42,.38],[s*5.81,6.21,-8.49,.024]],
      11,12,{axis:[0,1,0],color:honey,seed:1.7*s,squash:.63})
    bone(b,[[s*3.81,8.87,-3.19,1.41],[s*4.54,9.48,-4.66,1.01],[s*4.38,9.51,-6.38,.61],
      [s*3.77,9.61,-8.14,.36],[s*3.04,10.13,-9.53,.027]],
      11,12,{axis:[0,1,0],color:ash,seed:s,squash:.63})
    if(s<0){
      growth([-5.03,9.63,-2.11],toBank,2.33,-1)
      growth([-4.84,5.42,-2.29],toBank,3.12,-1)
      growth([-3.1,6.17,7.31],toBank,1.67,-1)
    }else growth([4.84,10.79,-1.54],toBank,5.88,1)
  }
}

export function skullBones(work,growth){
  const b=new Fossil(),trim=new Fossil()
  skull(b,trim)
  jaw(b,trim)
  crown(b,trim,growth)
  work.mask.add(b,toBank)
  work.trim.add(trim,toBank)
  // The cranium is half buried in a slope. A scalloped footprint preserves
  // the hollows under its cheek horns while preventing entry between fangs.
  for(const [x,z,r,h] of [[0,-3.09,4.24,9.71],[0,.87,3.72,9.3],[0,4.48,2.97,7.3],
      [0,7.51,2.71,7.17],[0,9.63,1.86,6.8]]){
    block(work,toBank,x,z,r,-1.31,h)
  }
  for(const s of [-1,1]){
    for(const [x,z,r,h] of [[3.59,-4.09,1.74,8.16],[3.91,-1.51,1.32,8.41],[3.44,1.1,1.12,9.13],
        [2.99,3.52,1.23,7.69],[2.62,5.69,1.19,7.22],[2.42,7.71,1.06,7.63],
        [1.84,9.38,1.28,6.62],[.97,10.66,.89,6.78],[4.39,-5.51,.86,3.17]]){
      block(work,toBank,s*x,z,r,-1.03,h)
    }
    block(work,toBank,s*5.42,-5.33,1.47,4.12,8.71,s<0)
    if(s>0)block(work,toBank,5.23,-1.68,.73,4.17,8.86)
    block(work,toBank,s*6.16,-7.55,.88,4.98,8.81,s<0)
  }
}
