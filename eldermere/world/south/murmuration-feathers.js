import * as THREE from 'three'
import { Carving, glaze } from '../carve.js'

// Red-billed chough, facing local +Z. The wrist trails the shoulder on
// the power stroke, then the hand folds under it on the recovery. The
// long outer primaries part at the tips and close against the flanks.
const { sin,cos,PI }=Math
const phases=[
  [0,0,0,true],               // planted, folded
  [.16,.11,-.037],            // soaring
  [1.27,1.09,.57],
  [.68,.91,1.05],
  [-.077,.096,.43],
  [-.747,-.53,-.19],
  [-.896,-.988,-.91],
  [.036,-.56,-1.24],
  [.848,.19,-.847],
  [1.197,.847,-.17],
  [0,0,0,true,true]           // peck
]

function plumage(pose,near) {
  const [upper,fore,hand,rest,dip]=pose
  const skin=new Carving()
  const midnight=0x303c4a,blue=0x62798a,black=0x1b1d23,quill=0xada68b,red=0xcd502a
  const f=rest?1:0
  // The throat lengthens in flight. Separate profiles above and below
  // the breast pick out the keel without a seam at the shoulder.
  const body=[
    [-.187,-.019,.013,.014],[-.115,-.009,.051,.051],[-.025,.002,.069,.086],
    [.037,.019,.067,.078],[.078,.039,.05,.063],[.102,.075,.053,.057],
    [.141,.079,.049,.049],[.173,.079,.028,.027],[.179,.078,.006,.011]
  ]
  const head=([x,y,z,k])=>{
    const a=dip?1.22:rest?-.29:.134
    const c=cos(a),s=sin(a),dy=y-.028,dz=z-.052
    return [x,.028+c*dy-s*dz,.052+s*dy+c*dz,k]
  }
  const sides=near?12:7
  skin.surface(midnight,sides,body.length-1,(u,v,i,j)=>{
    const [z,y,rx,ry]=body[j]
    const a=2*PI*u,k=sin(a)
    const p=[rx*cos(a),y+ry*k,z,.53+.38*k+.32*v]
    const q=head(p),blend=j<4?0:j===4?.64:1
    return [p[0],p[1]+(q[1]-p[1])*blend,p[2]+(q[2]-p[2])*blend,p[3],u,v,
      j===5&&k>-.08?blue:j>1&&j!==7?midnight:black]
  })
  skin.tube([[0,.076,.15,.024],[0,.074,.191,.017],[0,.068,.226,.01],
             [0,.054,.254,.002]].map(head),red,near?7:4)
  for(const sign of [-1,1]){
    if(near){
      skin.tube([[.046*sign,.084,.145,.0084],[.052*sign,.086,.146,.0052],
                 [.053*sign,.089,.145,.001]].map(head),0xda9842,7)
      skin.tube([[.051*sign,.086,.146,.0033],[.054*sign,.086,.146,.0029]].map(head),black,6)
      // Fold the tarsi behind the tail after the initial spring.
      const x=.031*sign,z=rest?.023:-.166,y=rest?-.151:-.048
      skin.tube([[x,-.032,-.026,.013],[x,-.084,-.055,.008],[x,y,z,.0056]],red,5,.84)
      for(const toe of [-1,1])
        skin.tube([[x,y,z,.005],[x+toe*.024,y-.001,z+(rest?.043:-.046),.001]],red,4)
    }
    // The leading edge has three bones. The sections mirror one
    // another, but the coverts fold on top of the tail only at rest.
    const shoulder=[.026,.038,.053]
    const link=(p,l,a,z)=>[p[0]+l*cos(a),p[1]+l*sin(a),z]
    const elbow=link(shoulder,.144,upper,-.033)
    const wrist=link(elbow,.175,fore,.094)
    const palm=link(wrist,.119,hand,.064)
    const web=(x,y,z,span,chord,shade=1)=>{
      if(rest){
        x=.048+.031*sin(PI*chord)+.012*sin(PI*span)-.039*span*span
        y=.067-.098*chord-.079*span+.017*sin(PI*span)
        z=.081-.313*span-.051*chord-.027*Math.abs(chord-.38)
      }
      return [sign*x,y,z,shade]
    }
    const spars=[shoulder,elbow,wrist,palm]
    const widths=[.185,.162,.208,.129]
    const spans=[0,.267,.565,.767]
    skin.surface(midnight,3,3,(v,u,i,j)=>{
      const [x,y,z]=spars[j]
      const camber=.017*sin(PI*v)
      const twist=(!rest&&j>1?.034*(fore-hand):.006)
      const q=web(x+.009*v,y+camber+v*twist,z-widths[j]*v,spans[j],v,.94-.2*v)
      return [...q,u,v,i===1?blue:i===2?midnight:black]
    },sign===1)
    // Thumb and long outer feathers. Serration becomes a legible fan
    // against the sky even when only a handful of pixels remain.
    const n=near?7:5
    for(let j=0;j<n;j++) {
      const a=j/(n-1),width=.039-.011*a
      const root=1-.87*a
      const start=[wrist[0]+(palm[0]-wrist[0])*root,
        wrist[1]+(palm[1]-wrist[1])*root,wrist[2]+(palm[2]-wrist[2])*root-.029-.055*a]
      const reach=.138+.062*sin(PI*a)-.115*a*a
      const endZ=.041-.244*a+.014*sin(j*3.47)
      const points=(t,edge)=>{
        const offset=edge*width*(1-t*t*.96)
        const length=reach*t-offset*a
        return web(start[0]+length*cos(hand),start[1]+length*sin(hand)-.015*t*t+.013*a,
          start[2]+(endZ-start[2])*t+offset,.53+.219*root+t*(.248-.053*a),a+edge*.081,
          .79+.18*t-.15*edge)
      }
      const tone=j%2?midnight:blue
      skin.quad(points(0,-1),points(0,1),points(.67,1),points(.67,-1),tone)
      skin.quad(points(.67,-1),points(.67,1),points(1,1),points(1,-1),black)
      if(near){
        const ridge=(t,u)=>{
          const p=points(t,u)
          p[0]+=sign*.0013*f
          p[1]+=.0017
          return p
        }
        skin.triangle(ridge(.02,-.19),ridge(.83,-.006),ridge(.12,.043),quill,.74)
      }
    }
    // Wider secondary feathers make the round trailing edge near the body.
    for(let j=0;j<6;j++){
      const i=j<3?0:1,t=(j%3+.5)/3
      const a=spars[i],b=spars[i+1],depth=widths[i]+t*(widths[i+1]-widths[i])
      const feather=(v,u)=>{
        const r=t+u*(1-.82*v)*.24
        return web(a[0]+(b[0]-a[0])*r+.021*v,a[1]+(b[1]-a[1])*r-.009*v,
          a[2]+(b[2]-a[2])*r-depth*(.51+.637*v),spans[i]+(spans[i+1]-spans[i])*r,.53+.49*v)
      }
      skin.quad(feather(0,-1),feather(0,1),feather(1,1),feather(1,-1),j%2?black:midnight)
    }
  }
  // Rounded fan. The diverging outer shafts close as the feet come down.
  for(let j=-3;j<=3;j++){
    const a=j/3,width=.019-.004*f
    const x=(.087-.056*f)*a,tip=-.313+.023*a*a
    const y=-.032-.027*f+.018*a*a
    skin.quad([.024*a-width,-.013,-.108],[.024*a+width,-.013,-.108],
      [x+width*.62,y,tip],[x-width*.62,y,tip+.009],glaze(black,blue,.15+.41*(j&1)))
  }
  return skin.geometry()
}

// A single baked cycle shared by the flock. Each instance carries just
// its transform and a pair of interpolation weights for the current beat.
export function flightSkin(near) {
  const [geometry,...cycle]=phases.map(p=>plumage(p,near))
  geometry.morphAttributes.position=cycle.map(g=>g.attributes.position)
  geometry.morphAttributes.normal=cycle.map(g=>g.attributes.normal)
  return geometry
}

export function flightBatch(studio,count,near) {
  const geometry=flightSkin(near)
  const mesh=new THREE.InstancedMesh(geometry,studio.material('cloth'),count)
  const weights=new Float32Array(geometry.morphAttributes.position.length)
  const pose={morphTargetInfluences:weights}
  mesh.setMorphAt(0,pose)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.boundingBox=new THREE.Box3(new THREE.Vector3(-254,-12,32),new THREE.Vector3(254,103,557))
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new THREE.Sphere())
  studio.add(mesh,near?'Red bills on the road':'The turn of the choughs',Infinity,near)
  const axis=new THREE.Euler(0,0,0,'YXZ'),matrix=new THREE.Matrix4()
  let n=0
  function place(x,y,z,size,yaw,pitch,roll,flap,spread,beat,dip=0) {
    if(size<.018||n===count)return
    matrix.makeRotationFromEuler(axis.set(-pitch,yaw,roll))
    matrix.multiplyScalar(size)
    matrix.elements[15]=1
    matrix.setPosition(x,y,z)
    mesh.setMatrixAt(n,matrix)
    const at=(flap-Math.floor(flap))*8,j=at|0,w=at-j
    weights.fill(0)
    weights[0]=spread*(1-beat)
    weights[1+j]=spread*beat*(1-w)
    weights[1+((j+1)&7)]=spread*beat*w
    weights[9]=dip*(1-spread)
    mesh.setMorphAt(n++,pose)
  }
  function flush(){
    mesh.visible=n>0
    mesh.count=n
    if(n) {
      mesh.instanceMatrix.needsUpdate=true
      mesh.morphTexture.needsUpdate=true
    }
    n=0
  }
  return {place,flush}
}
