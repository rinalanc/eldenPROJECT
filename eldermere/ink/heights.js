import * as THREE from 'three'
import { Carving } from '../world/carve.js'
import { arch } from '../world/masonry.js'
import { seeded } from './nib.js'

const { cos, sin, PI, pow, abs } = Math
const TAU = PI * 2

function shrine(scene,ink,rand) {
  const isle = new THREE.Group()
  isle.name = 'The unmoored shrine'
  scene.add(isle)
  const stone = new Carving(), gilt = new Carving()
  const basalt = 0x535145, ivory = 0xac9268, limestone = 0x887660
  stone.turn(0,0,[[-9.71,.03,.52,-.36],[-6.81,1.33,.62,-.36],[-4.13,2.99,.66],
      [-2.07,3.68,.78],[-.74,4.45,.91],[.023,4.37,1.03],[.18,.04,.92]],basalt,27,0,
      ([x,y,z,lum],a,j)=>{
        const s = 1+.076*sin(a*5.0)+.087*sin(a*3.0+j*.23)+.056*cos(17*a+j)
        return [x*s*1.26,y-.26*sin(a*9+j),z*s,lum*(.91+.19*sin(a*7+j))]
      })
  for (let i=0;i<46;i++) {
    const a = TAU * i / 46, r = 2.66 + rand()*1.73
    const x = 1.27*r*sin(a), z = r*cos(a)
    const size = .33+.51*rand(), depth = 2.1+rand()*6.78
    const x2 = x*(.44+rand()*.44), z2 = z*(.53+rand()*.33)
    stone.turn(x,z,[[-depth,.031,.46,x2-x,z2-z],[-depth*.48,.56*size,.58,(x2-x)*.57,(z2-z)*.61],
      [-1.14,size,.85],[-.19,size*.87,.9],[-.09,0,1]],rand()<.39?0x776653:basalt,5,rand()*PI)
    if (rand()<.37) {
      const root = []
      for (let j=0;j<9;j++) {
        const q = j/8
        root.push([x*1.16+q*.86+.39*sin(12.*q+a),-.09-depth*1.65*q,
          z*1.19+.19*cos(q*6.+i),(.087+.09*rand())*(1-q)+.009])
      }
      stone.tube(root,0x363623,4)
    }
    if (i%3===0) stone.prism(x,.0,z,size*.6,0,.39+1.53*rand(),0x646331,7)
  }
  // Three broken courses and short columns, with their original ribbed arch.
  for (let j=0;j<3;j++) {
    stone.box(0,.02+j*.24,-.26,6.55-j*.44,.29,4.36-j*.38,limestone,.84+j*.05,.09)
  }
  arch(stone,{y:.61,z:-.68,r:1.53,b:.61,spring:3.54,rise:2.75,depth:1.07,
    color:ivory,layers:3,sections:11})
  for (const s of [-1,1]) {
    const x=s*1.88
    stone.prism(x,4.11,-.68,.57,.46,.46,ivory,8)
    stone.prism(x,4.56,-.68,.41,.23,.67,limestone,8)
    stone.prism(x,5.19,-.68,.29,.026,s>0?2.98:1.17,basalt,7)
    for (let i=0;i<3;i++) {
      const h = .86 + rand()*2.42
      stone.prism(3.52*s,-.24,i*1.78-1.65,.312,.289,h,limestone,8)
      stone.box(3.52*s,h-.21,i*1.78-1.65,.72,.26,.72,ivory,1,.07)
    }
    stone.prism(s*1.89,.41,1.25,.39,.28,2.57,limestone,8)
    stone.prism(s*1.89,2.94,1.25,.41,.53,.31,ivory,8)
    gilt.prism(s*1.89,3.21,1.25,.24,.03,.76,0xffcc6e,7)
  }
  // Bell on a long, fine chain. In the eclipse its clapper lights first.
  stone.rod([0,6.44,-.67],[0,4.21,-.67],.061,0x725637)
  stone.turn(0,-.67,[[2.55,1,.69],[2.79,.91,.94],[2.95,.77,.79],[3.9,.58,1],[4.12,.39,1.04],[4.23,.02,.8]],0xb78743,14)
  gilt.prism(0,2.56,-.67,1.03,.97,.17,0xffb646,18)
  gilt.prism(0,2.24,-.67,.23,.18,.61,0xffc655,8)
  for(let i=0;i<7;i++) {
    stone.box(0,.57-.18*i,1.43+i*.44,2.92-.084*i,.21,.54,limestone,.94,.04)
  }
  const postX = -1.99
  stone.rod([postX,5.51,-.7],[postX,10.76,-.7],.067,ivory,6)
  gilt.prism(postX,10.56,-.7,.113,0,.37,0xffd780,7)
  const island = new THREE.Mesh(stone.geometry(),ink({kind:'stone',hatch:.91,vertexColors:true,side:THREE.DoubleSide}))
  island.name = 'The chapel that left the cliffs'
  isle.add(island)
  const flames = new THREE.Mesh(gilt.geometry(),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}))
  flames.name = 'Singing bronze'
  isle.add(flames)

  const cloth = new Carving()
  cloth.surface(0xc03138,39,22,(u,v,i,j)=>{
    const length = 6.21 - 1.5*sin(v*PI) + .26*sin(j*2.87) - (j%5 === 0 ? .46:0)
    return [postX - u*length,10.34-1.42*v-u*1.33,-.71,.83+.28*cos(v*6.24)]
  })
  const flag = new THREE.Mesh(cloth.geometry(),ink({kind:'cloth',vertexColors:true,hatch:.92,side:THREE.DoubleSide}))
  flag.name = 'The torn pennant'
  isle.add(flag)
  const pos = flag.geometry.attributes.position, base = pos.clone()
  const debris = new Carving()
  for (let i=0;i<33;i++) {
    const a = TAU*rand(), r = 4.66+3.51*rand(), h = .27+pow(rand(),4)*1.56
    debris.prism(r*sin(a),-8.47+rand()*6.11,r*cos(a),h*.12,h*.32,h,basalt,5)
  }
  const chips = new THREE.Mesh(debris.geometry(),island.material)
  chips.name = 'The stones that never fell'
  isle.add(chips)
  return (t,vision)=>{
    isle.visible = !vision.skyway && (vision.fly || vision.light.z < -72)
    if (!isle.visible) return
    isle.position.set(42.73+.76*sin(t*.15),72.56+.71*cos(.49*t)+vision.eclipse*3.41,-260.4)
    isle.rotation.set(.043*sin(.166*t),-.43+.073*sin(.128*t),-.094+.027*cos(.213*t))
    chips.rotation.y = t*.147
    chips.position.y = .38*cos(t*.61)
    flames.material.color.setScalar(.61+vision.eclipse*.39)
    for (let i=0;i<pos.count;i++) {
      const d = postX-base.getX(i), v=base.getY(i)
      pos.setY(i,v+d*(.21*sin(t*2.16-d*.71)+.036*sin(t*4.3-d*2.1)))
      pos.setZ(i,base.getZ(i)+Math.min(1,d)*(.37*sin(t*4.-1.7*d+v*.55)+.18*cos(3.*t-d*3.1+v*.22)))
    }
    pos.needsUpdate = true
    flag.geometry.computeVertexNormals()
  }
}

// Separate curving sheets of cold mist occupy the valleys between successive
// ridges. Their broken edges and horizontal cuts follow the world in motion.
function fogBanks(scene,plate,rand) {
  const banks = new Carving()
  const layout = [
    [-92,11,-178,116,11],[104,14,-184,124,12],[-79,22,-233,157,12],[93,19,-231,129,14],
    [0,18,-279,244,21],[.0,32,-327,319,27],[-69,46,-401,271,36],[99,52,-444,309,37],
    [42.9,50.7,-260.8,41.3,7.2],
  ]
  for (const [x,y,z,w,h] of layout) {
    const roll = rand()*6.283
    banks.surface(0xffffff,39,3,(u,v)=>{
      const angle = (u-.5)*1.79
      return [x+sin(angle)*w*.64,y+h*(v-.5)+sin(u*14.1+roll)*h*.11,z+w*.44*(1.-cos(angle)),1]
    })
  }
  const bank = new THREE.Mesh(banks.geometry(),new THREE.ShaderMaterial({
    side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{ clockTime:{value:0},plate:{value:plate},eclipse:{value:0},high:{value:0} },
    vertexShader:/* glsl */ `
      varying vec2 p;
      varying vec3 world;
      void main() {
        p=uv;
        world=position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D plate;
      uniform float high;
      uniform float clockTime;
      uniform float eclipse;
      varying vec2 p;
      varying vec3 world;
      float grain(vec2 q) { return texture2D(plate,q*.015625).a-.5; }
      void main() {
        vec2 q=world.xy*vec2(.053,.19)+.22*world.z;
        q.x-=clockTime*.063;
        float a=grain(q), b=grain(q*2.21+a*.47), c=grain(q*6.12), d=grain(q*19.13);
        float g=.37+.8*a+.4*b+.23*c+.11*d;
        float edges=1.-smoothstep(.23,.5,abs(p.y-.5)+.47*abs(b)+.11*c);
        edges*=1.-smoothstep(.32,.5,abs(p.x-.5));
        float stroke=world.y*2.76+.52*b+.397*c+.11*d;
        float lines=.5+.5*cos(6.283*stroke)*(1.-smoothstep(.24,.69,fwidth(stroke)));
        float air=smoothstep(21.,64.,length(world-cameraPosition));
        float mist=edges*smoothstep(.07,.61,g)*(.29+.71*lines)*air;
        vec3 colour=mix(vec3(.142,.183,.137),vec3(.126,.139,.081),eclipse);
        if (world.y>45. && world.z>-264. && world.z< -249. && world.x>17. && world.x<68.) {
          colour=vec3(.452,.279,.12);
          mist*=high*(.93+.14*sin(.87*clockTime+world.x*.31));
        }
        gl_FragColor=vec4(colour,.48*mist);
      }
    `,
  }))
  bank.name='Drifting mountain fog'
  scene.add(bank)
  return (t,vision)=>{
    bank.visible = vision.skyway || vision.fly || vision.light.z< -71 && vision.light.z> -264
    bank.material.uniforms.high.value=vision.air||0
    // At the height of the shrine these sheets lie behind the eye.
    // Sort them first to keep the back of the ridge out of the pupil.
    bank.renderOrder = vision.air>.62 ? -2 : 0
    bank.material.uniforms.clockTime.value=t
    bank.material.uniforms.eclipse.value=vision.eclipse
  }
}

export function makeHeights(scene,ink,seed) {
  const rand=seeded(seed+422)
  const isle=shrine(scene,ink,rand)
  const mist=fogBanks(scene,ink.uniforms.inkPlate.value,rand)
  return (t,vision)=>{
    isle(t,vision)
    mist(t,vision)
  }
}
