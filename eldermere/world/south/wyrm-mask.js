import { THREE, Etch, vec, origin, range, spline, mix, spur, horn, engrave,
  crimson, madder, claret, plum, oldGold } from './wyrm-etch.js'
import { snout } from './wyrm-coil.js'
import { shapes } from '../../people/etch.js'
import { orbit, closeLens } from './wyrm-orbit.js'
import { rostrum, skinAt, bridge } from './wyrm-rostrum.js'
import { coals } from './wyrm-hearth.js'

const {sin,cos,PI,pow,max,atan2,hypot}=Math
const reflect=(keys,s)=>keys.map(([x,y,z,w])=>[x*s,y,z,w])
const hinge=vec(0,-.42,-.174)
const axis=vec(1,0,0)

// The zygomatic bar continues forward into the lacrimal crest. Both its
// high edge and the hollow below follow the angle of the eye opening.
function brow(b,s){
  const line=(colour,path,r,n=8,m=13,squash=.73)=>b.line(colour,reflect(path,s),r,n,m,false,squash)
  line(crimson,[[.462,.324,-2.405,.279],[.667,.41,-2.132,.642],
    [.789,.493,-1.91,.923],[.957,.627,-1.567,1.03],[1.147,.784,-1.232,1],
    [1.386,.892,-.889,.878],[1.688,.936,-.41,.547],[1.876,1.028,.12,.021]],.211,10,22,.724)
  line(0xd94130,[[.491,.339,-2.393,.014],[.719,.452,-2.212,.491],[.931,.547,-1.964,.986],
    [1.152,.691,-1.644,1],[1.362,.849,-1.228,.81],[1.622,.926,-.734,.112]],.067,6,13)
  line(0xc67b40,[[.716,.447,-2.213,.069],[.936,.559,-2.017,.687],
    [1.171,.694,-1.656,1],[1.357,.825,-1.326,.022]],.036,5,9)
  line(0x941d2a,[[.612,.021,-2.216,.192],[.854,.049,-1.949,.617],
    [1.061,.086,-1.584,.829],[1.319,.181,-1.208,1],
    [1.623,.293,-.673,.616],[1.83,.414,-.153,.019]],.146,8,17)
  line(madder,[[.479,.378,-2.191,.233],[.608,.68,-1.821,.873],
    [.779,.936,-1.361,.881],[.913,1.099,-.937,1],[1.092,1.216,-.429,.719],
    [1.263,1.337,.104,.013]],.246,9,18,.846)
}

function crown(b,s){
  const keys=reflect([[.853,.63,-.738,.761],[1.114,.924,-.299,1],[1.439,1.277,.238,.876],
    [1.887,1.474,.961,.689],[2.362,1.612,1.751,.471],[2.677,1.793,2.455,.306],
    [2.749,2.02,2.859,.146],[2.599,2.352,3.179,.009]],s)
  horn(b,keys,.46,14,44,.798)
  // A narrow ear vane fans out between the two long cheek spines.
  // The broken rear edge remains distinct from the main horn in profile.
  const rays=[
    [[.973,.55,-1.247,.731],[1.393,.606,-.745,1],[1.921,.752,-.029,.668],
      [2.324,.971,.82,.411],[2.546,1.261,1.751,.013]],
    [[1.077,.259,-1.198,.61],[1.471,.314,-.742,1],[1.913,.347,.016,.792],
      [2.321,.35,.891,.439],[2.705,.696,2.16,.014]],
    [[1.036,-.034,-1.283,.531],[1.396,-.065,-.843,1],[1.82,-.168,-.129,.752],
      [2.023,-.234,.571,.43],[2.223,-.087,1.488,.012]],
    [[.971,-.32,-1.069,.339],[1.278,-.461,-.654,1],[1.523,-.642,-.099,.631],
      [1.656,-.752,.461,.337],[1.749,-.696,.913,.009]]
  ]
  for(let j=0;j<rays.length;j++){
    const path=rays[j]
    spur(b,reflect(path,s),j===0?.287:.244,madder,j===1?0xe39c4a:0xbf5032,9,13,.741)
    const vein=path.map(([x,y,z,r])=>[x+.154*r,y+.116*r,z-.055*r,r])
    b.line(j%2?0xb3452c:0xdd4e2c,reflect(vein,s),.062,6,10,false,.548)
    if(j>0)b.surface((u,v)=>u<.11||u>.88?crimson:0x812030,8,11,(u,v)=>{
      const t=v*(1-.144*sin(PI*u))
      const [x,y,z]=spline(rays[j-1],t)
      const [X,Y,Z]=spline(path,t)
      const fold=sin(PI*u)
      return [s*(mix(x,X,u)-.089*fold),mix(y,Y,u),mix(z,Z,u)-.151*v*fold,
        .922-.358*fold+.146*sin(7*PI*u+1.821*v)]
    },false,false,s<0)
  }
}

function crest(b){
  // Overlapping shields along one narrow keel from the hook of the
  // muzzle to the paired horns. Their roots widen over the brain case.
  for(const s of [-1,1]){
    const path=[[-4.236,.059,.014],[-4.027,.129,.57],[-3.762,.198,.74],
      [-3.37,.236,.79],[-2.983,.31,1],[-2.677,.361,.79],[-2.324,.45,.397],[-2.064,.517,.039]]
    b.line(0xb2342b,path.map(([z,x,k])=>[s*x,bridge(z)-.024,z,k]),.106,7,17,false,.713)
  }
  for(let j=0;j<7;j++){
    const f=j/6,z=mix(-3.37,.126,f),h=bridge(z)
    const height=.113+.871*f*f,span=.421+.579*f
    const keys=[[0,h-.131,z-.246,.481],[0,h+.016,z,.926],
      [0,h+height*.732,z+span*.58,.68],[0,h+height,z+span,.017]]
    spur(b,keys,.099+.166*f,plum,j<3?0xb93f2a:oldGold,8,8,.668)
  }
}

// The corners of the mouth are webbed. The upper edge stays inside
// the skull while the lower edge is carried by the rotating mandible.
function throat(jaw,s,folds){
  const open=new THREE.Quaternion().setFromAxisAngle(axis,.514)
  const point=vec(),first=jaw.p.length/3
  jaw.surface((u,v)=>v<.11||v>.89?0x822634:claret,10,6,(u,v,i,j)=>{
    const z=mix(-2.107,-.346,u)+.177*sin(PI*v)*(1-u)
    const top=skinAt(s,z,.178,-.19)
    const bottom=skinAt(s,z,.837,-.148,true)
    const p=top.map((x,k)=>mix(x,bottom[k],v))
    p[0]-=s*.107*sin(PI*v)
    point.set(...top).sub(hinge).applyQuaternion(open).add(hinge)
    folds.set(first+11*j+i,point.toArray().map((x,k)=>(x-top[k])*(1-v)))
    return [...p,.764+.154*sin(11*PI*u)-.23*sin(PI*v)]
  },false,false,s<0)
}

// Cold light breaks over the scales of the forehead. The lower facets
// take a second, warmer impression from the throat as the flame builds.
function lacquer(work){
  const material=work.brush('ember-scales','stone',.841,1.175)
  if(material.userData.breathLight)return material
  const light=material.userData.breathLight={value:new THREE.Vector4()}
  if(!material.userData.copperplate)return material
  engrave(material,'ember-scales',`
    vec3 facet=normal*mat3(viewMatrix);
    float tooth=texture2D(inkPlate,vPlate.xz*.017+vPlate.y*.012).a-.5;
    float cut=carve(.469*vPlate.z-.219*vPlate.y+.313*tooth,.317,.196,.171*tooth);
    float turned=1.-smoothstep(.13,.61,abs(dot(normal,printView)));
    float key=smoothstep(-.326,.869,dot(facet,vec3(.28,.626,-.712))+.264*tooth);
    float scarlet=diffuseColor.r;
    float lip=1.-smoothstep(-32.,-26.,vPlate.z);
    float edge=(.413+.587*key)*(.961-.524*cut+.438*tooth);
    float relief=(.231+.692*key+.414*turned)*edge;
    outgoingLight+=vec3(.393,.047,.029)*relief*scarlet;
    float leaf=step(3.81,vGouge.x);
    float bevel=smoothstep(.611,.827,vGouge.y)*(1.-smoothstep(.849,.999,vGouge.y));
    float fluting=carve(vGouge.x*.31+.013*tooth,.396,.68,.111*tooth);
    outgoingLight+=vec3(.221,.067,.026)*leaf*(.247+bevel)*(.936-.553*fluting+.43*tooth);
    vec3 source=drakeLight.xyz-vInkWorld;
    float distance2=dot(source,source);
    float across=dot(facet,source*inversesqrt(distance2+.001));
    float warm=drakeLight.w*(.212+.816*smoothstep(-.236,.869,across)+.216*lip)/(1.+.216*distance2);
    float gleam=warm*(.943-.422*cut+.331*tooth)*smoothstep(.019,.431,scarlet);
    outgoingLight+=vec3(.644,.141,.026)*gleam*mix(.784,1.31,turned);
    outgoingLight+=vec3(.172,.061,.018)*gleam*smoothstep(.116,.511,diffuseColor.g);
  `)
  const compile=material.onBeforeCompile
  material.onBeforeCompile=program=>{
    compile(program)
    program.uniforms.drakeLight=light
    program.fragmentShader='uniform vec4 drakeLight;\n'+program.fragmentShader
  }
  return material
}

export function mask(work){
  const b=new Etch(),jaw=new Etch(),gold=new Etch()
  const lids=new Map(),folds=new Map()
  rostrum(b,jaw)
  for(const s of [-1,1]){
    brow(b,s)
    crown(b,s)
    orbit(b,gold,s,lids)
    throat(jaw,s,folds)
  }
  crest(b)
  jaw.line(0x91202b,[[0,-.427,-.249,.314],[0,-.253,-.921,.94],
    [0,-.219,-1.672,1],[0,-.244,-2.324,.579],[0,-.203,-2.648,.274]],.436,12,16,false,.217)
  for(const s of [-1,1])jaw.line(0xb02932,[[s*.069,-.251,-2.261,.681],[s*.089,-.227,-2.637,.826],
    [s*.133,-.213,-2.851,.563],[s*.171,-.224,-3.19,.423],[s*.16,-.263,-3.416,.013]],.121,7,9,false,.571)
  spur(jaw,[[0,-.489,-2.094,.445],[0,-.692,-1.889,1],[0,-.893,-1.453,.627],
    [0,-1.087,-.936,.019]],.203,claret,oldGold,7,9)

  const home=origin.clone().add(snout)
  const ruby=lacquer(work)
  const light=ruby.userData.breathLight.value
  const face=work.mount(b,ruby,'The keeper of the coals',514,true,home)
  const teeth=work.mount(jaw,ruby,'The lower jaw',514,true,home)
  const pupils=work.mount(gold,work.ember,'Eyes beneath the horns',171,false,home)
  const still=[0,0,0]
  const browMotion=shapes(face,(x,y,z,k)=>lids.get(k)||still)
  const web=shapes(teeth,(x,y,z,k)=>folds.get(k)||still)
  const blink=shapes(pupils,closeLens)
  const delta=vec(),q=new THREE.Quaternion(),head=snout.clone(),turn=new THREE.Quaternion()
  const at=new THREE.Euler(0,0,0,'YXZ'),lip=vec(),breath=vec()
  const resting=snout.clone(),low=vec(-7.332,6.231,-4.243),target=vec(...coals[0])
  const upperLip=vec(0,-.254,-3.711)
  const pose=(time,inhale,lift,bow,gape,look,focus,room)=>{
    head.copy(resting).lerp(low,bow)
    const sway=1-.74*bow
    head.x+=sin(.637*time)*.169*sway
    head.y+=inhale*.162+.871*lift+1.674*room*bow
    head.z+=cos(time*.446)*.112*sway
    // Sweep out to the side of the bowl on the dive. Aim through the
    // open jaws at the coals, retaining the weight of the neck's motion.
    const dx=head.x-target.x,dz=head.z-target.z
    const aim=atan2(dx,dz),dip=atan2(head.y-target.y,hypot(dx,dz))
    const yaw=mix(-1.082+.074*sin(time*.496)+look,aim-.137,bow)
    const pitch=mix(-.18+.166*lift+.041*inhale,.357-dip,bow)
    turn.setFromEuler(at.set(pitch,yaw,.087-.173*bow+.019*sin(.694*time)*sway,'YXZ'))
    face.position.copy(origin).add(head);face.quaternion.copy(turn)
    pupils.position.copy(face.position);pupils.quaternion.copy(turn)
    const angle=-.056-.029*inhale-.433*gape
    q.setFromAxisAngle(axis,angle)
    teeth.position.copy(hinge).sub(delta.copy(hinge).applyQuaternion(q)).applyQuaternion(turn).add(face.position)
    teeth.quaternion.copy(turn).multiply(q)
    web[0]=-angle/.514
    const close=pow(max(0,cos(1.29*time+.324*sin(2.313*time))),117)
    browMotion[0]=blink[0]=.316*(1-focus)+close*(1-.94*gape)*(.681+.318*focus)
    face.updateMatrix();teeth.updateMatrix();pupils.updateMatrix()
    lip.set(0,-.269,-3.611).sub(hinge).applyQuaternion(q).add(hinge)
      .lerp(upperLip,.5).applyQuaternion(turn).add(head)
    breath.set(0,sin(.5*angle),-cos(.5*angle)).applyQuaternion(turn)
    light.set(origin.x+lip.x,origin.y+lip.y,origin.z+lip.z,
      range(gape,.231,.901)*(.951+.049*sin(17.87*time)))
  }
  return {head,turn,lip,breath,pose}
}
