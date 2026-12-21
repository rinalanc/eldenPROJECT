import * as THREE from 'three'
import { Etch, dice, joint, range, TAU } from './etch.js'

const { sin, cos, abs, pow, PI } = Math
const smooth = v => v * v * (3 - 2 * v)

function plant() {
  const etch = new Etch(), random = dice(1984)
  // Short leathery leaves with raised ribs, each bent back under its own weight.
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4, length = .3 + .16 * random()
    const tilt = random() * .15 + .065, w = .046 + random() * .029
    etch.surface((u,v) => abs(u-.5)<.045 ? 0xadc160 : i%2 ? 0x4e823c : 0x56874c, 10, 17, (u,v) => {
      const t = u*2-1, d = pow(sin(v*PI),.61), width = t*w*d
      const y = sin(v*2.99)*tilt + (.017*t*t+.003*cos(u*21))*d + .036*v
      const arc = v*length
      return [cos(a)*arc + sin(a)*width, y, sin(a)*arc - cos(a)*width, .45 + .48*v+.29*t*t]
    },false)
  }
  etch.line(0x77933a,[[0,-.04,0,1.4],[.024,.215,.007,1],
    [-.066,.39,-.034,.87],[-.063,.556,-.047,.79],[0,.642,-.024,.71],[.04,.695,.03,.68]],.012,9,22)
  for(const s of [-1,1]){
    // Bury each side branch at an actual knot of the bent stem.
    const h=s===1?.35:.48
    const knot=s===1?[-.066,.39,-.034,1]:[-.063,.556,-.047,1]
    etch.line(0x86953b,[knot,[s*.091,h+.114,-.053,.75],
      [s*.165,h+.157,-.02,.47],[s*.26,h+.12,.02,.66]],.009,7,13)
    etch.oval(0xbd4740,s*.26,h+.094,.024,.026,.045,.027,11,10,-.3,.45*s)
    etch.oval(0x8d9136,s*.244,h+.122,.022,.023,.029,.025,9,8,-.3,.5*s)
  }
  for(let i=0;i<9;i++) {
    const x=random()-.5,z=random()-.5
    etch.line(0x6a8550,[[0,.01,0],[x*.19,.034,z*.16],[x*.33,.018,z*.46],[x*.56,-.05,z*.6,.015]],.009,5,9)
  }
  return etch
}

// Three sepals sit behind two much wider petals and a folded lower lip.
// Each vertex has a bud position and a mature position so the etching remains
// fixed on the tissue as it opens. Normals interpolate with the shape.
function perianth(open) {
  const part=new Etch()
  const fans=[
    [.02,.198,.082,-.014,0xc13933],[2.24,.194,.075,-.025,0xb73126],
    [-2.24,.193,.076,-.021,0xbf4032],[1.206,.237,.121,.009,0xed4041],
    [-1.21,.234,.119,.017,0xe64937]
  ]
  fans.forEach(([angle,l,w,z,c],i)=>{
    const inner=i>=3
    const point=(u,v)=>{
      const s=u*2-1, bulge=pow(Math.max(.0001,sin(PI*v)),inner?.59:.78)
      const ridge=sin(PI*v)*.017*cos(PI*3*s+.47)
      const base=.014*v+bulge*(.052-(inner?.021:0))
      const r=open?l*v*(1-.15*s*s)+.011+v*v*(.0027*cos(17*s+angle*2)+.0019*sin(31*s+angle)):base
      const d=open?w*bulge*s*(.57+.87*v):.041*bulge*s
      const a=angle+.091*s*v + (open?.035*sin(i*7+v*5):v*.32)
      const edge=sin(15*u+5*v+i)*.27+sin(30*u-2*v)*.12
      const curl=s*s*(.045*bulge+edge*.068*v)+ridge-.059*v*v+.056*bulge
      const depth=open ? z+curl : v*.142 + z*.24+.008*s*s
      const intensity=.41 + .53*v+.29*abs(s)+.137*edge+.048*cos(48*u)
      return [r*sin(a)+d*cos(a),r*cos(a)-d*sin(a),depth,intensity]
    }
    // A furled flower shows olive outer sepals. As it turns, the scarlet
    // inside of each fold takes the light that used to strike its rim.
    part.surface((u,v)=>{
      if(!open&&!inner)return v>.89?0xb45136:abs(u-.5)<.058?0xa09938:0x767537
      if(!open)return v>.87?0xbd5637:0x803024
      return v>.96||u<.021||u>.979?0xff8861:v<.25?0x9b2326:c
    },32,21,point,false)
    // Forked fine veins catch light against the main field of colour.
    for(let j=-3;j<=3;j++) {
      const p=[]
      for(let k=0;k<=8;k++){
        const f=k/8
        const [x,y,dep]=point(.5+j*(.039+.074*f),.078+f*(.86-.028*abs(j)))
        p.push([x,y,dep+.001,(j===0?1:.68)*(.13+sin(f*PI))])
      }
      part.line(j===0?0xffb075:0x8d2128,p,.00116,3,10)
    }
  })
  return part.geometry()
}

function column() {
  const part=new Etch()
  // A folded lip, its two side lobes cupped around the column and a pair of
  // narrow curled appendages on the end of the lower lobe.
  const lip=(u,v)=>{
    const t=2*u-1,edge=t*t
    const ear=Math.exp(-49*(v-.412)*(v-.412))
    const tongue=Math.exp(-57*(v-.854)*(v-.854))
    const spread=.017+.056*ear+.024*tongue+.004*sin(v*7*PI)
    return [t*spread-.006*v, -.125*v+edge*(.072*ear-.009*tongue)-.01*v*v*cos(7*t),
      .034+.1*sin(v*1.84)+edge*(.019*ear-.024*tongue)+.003*sin(t*8+v*12),.93+.21*cos(t*9)]
  }
  part.surface((u,v)=>{
    const t=abs(2*u-1)
    if(v<.26||v>.94||t>.97)return 0xffe997
    if(v<.65)return t>.68?0xffe7a3:t>.39?0xffb536:0xa52119
    return t<.38?0xff9820:0xbc2426
  },32,26,lip,false)
  part.line(0xfce5b6,[[.001,.003,.012,1.18],[-.002,.018,.055,.75],
    [.002,.013,.081,.92],[.001,.003,.096,.42]],.017,10,14)
  part.oval(0xd88e27,0,.002,.094,.008,.005,.006,9,6,-.24,.1)
  const random=dice(714)
  for(const s of [-1,1]){
    const x=-.006
    part.line(0xffdb74,[[x+.018*s,-.114,.118,1],[x+.024*s,-.134,.12,.83],
      [x+.038*s,-.146,.13,.51],[x+.041*s,-.134,.142,.28],
      [x+.034*s,-.127,.139,.08]],.0036,5,13)
    const ridge=[]
    for(let i=0;i<=8;i++){
      const [a,b,c]=lip(.5+s*(.081+.042*cos(i*.7)),.24+i*.071)
      ridge.push([a,b,c+.002,.15+sin(i*PI/8)])
    }
    part.line(0xffdb74,ridge,.0047,6,13)
    for(let i=0;i<18;i++){
      const [a,b,c]=lip(.5+s*(.19+random()*.26),.315+random()*.248)
      const r=.0011+random()*.0017
      part.oval(0x7a121d,a,b,c+.001,r,.78*r,r,6,4,.09,0)
    }
  }
  return part
}

export function createOrchid({parent,ink,site}) {
  const root=joint(parent,'The Scarlet Orchid',site.x+.77,-1.708,site.z+1.176)
  root.rotation.y=-1.79
  const green=ink({kind:'leaf',vertexColors:true,side:THREE.DoubleSide,hatch:.82,scale:1.17})
  const red=ink({kind:'cap',vertexColors:true,side:THREE.DoubleSide,hatch:.68,scale:1.73,emissive:0x5f0e0a,emissiveIntensity:.08})
  const gold=ink({kind:'gold',vertexColors:true,side:THREE.DoubleSide,hatch:.58,scale:2.2,emissive:0x74320c,emissiveIntensity:.41})
  plant().mount(root,green,'Roots in the first step')
  const head=joint(root,'The secret of the stair',.04,.695,.03)
  const opened=perianth(true),closed=perianth(false)
  opened.morphAttributes.position=[closed.getAttribute('position')]
  opened.morphAttributes.normal=[closed.getAttribute('normal')]
  opened.morphAttributes.color=[closed.getAttribute('color')]
  opened.computeBoundingSphere()
  const petals=new THREE.Mesh(opened,red)
  petals.name='Folded scarlet petals'
  petals.castShadow=true
  petals.receiveShadow=true
  petals.morphTargetInfluences[0]=1
  head.add(petals)
  const lip=column().mount(head,gold,'Golden lip')
  const pollen=new Float32Array(18*3)
  const motesGeometry=new THREE.BufferGeometry()
  motesGeometry.setAttribute('position',new THREE.BufferAttribute(pollen,3))
  const motes=new THREE.Points(motesGeometry,new THREE.PointsMaterial({
    color:0xffc15e,size:.014,transparent:true,depthWrite:false
  }))
  motes.frustumCulled=false
  head.add(motes)
  let age=0
  function update(t,dt,player,prayer) {
    root.visible=player.distanceToSquared(root.position)<42*42
    if(!root.visible)return
    if(prayer)age=Math.min(12,age+dt)
    const open=smooth(Math.max(0,Math.min(1,(age-.23)/3.05)))
    petals.morphTargetInfluences[0]=1-open
    red.emissiveIntensity=.008+.492*open
    lip.scale.setScalar(.055+.945*range(open,.3,.96))
    head.rotation.x=.566-.736*open+.053*sin(t*1.2)
    head.rotation.z=.053*cos(t*1.43)-.12
    head.rotation.y=.114+.052*sin(t*1.14)
    root.rotation.z=sin(t*1.17+.43)*.023
    motes.visible=age>1.21&&age<8.07
    if(motes.visible){
      motes.material.opacity=.83*range(age,1.21,2.81)*(1-range(age,5,8))
      for(let i=0;i<18;i++){
        const f=((age-1.2)*.245+i/18)%1,r=f*.31
        pollen[3*i]=r*sin(i*7+f*3)
        pollen[3*i+1]=f*.7
        pollen[3*i+2]=.045+r*cos(i*9+f*4)
      }
      motesGeometry.attributes.position.needsUpdate=true
    }
  }
  return {root,head,update}
}
