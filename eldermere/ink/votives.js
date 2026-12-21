import * as THREE from 'three'
import {landings,waterLevel} from '../world/stream.js'

const smooth=THREE.MathUtils.smoothstep
const mix=THREE.MathUtils.lerp
const pos=()=>new THREE.Vector3()

// Twenty folded boats share a physical hull, pleated forewings and a
// narrower pair of hindwings. Each fold keeps its own triangular crease.
// The tucked tips open out as soon as the weight rests on the water.
function foldedPaper(n) {
  const vertices=[],labels=[],dyes=[],corners=[]
  function panel(a,b,c,light,zone=0,fold=0) {
    const p=[a,b,c]
    for(let i=0;i<3;i++) {
      vertices.push(...p[i])
      labels.push(light,zone,fold)
      corners.push(+(i===0),+(i===1),+(i===2))
    }
  }
  for(const side of [-1,1]) {
    const v=(x,y,z)=>[side*x,y,z]
    const bow=v(0,.111,.174),stern=v(0,.097,-.165)
    const nose=v(.023,.015,.126),tail=v(.028,.016,-.117)
    const toe=v(.079,0,.058),heel=v(.068,.003,-.058)
    const chine=v(.141,.084,.009)
    const lip=v(.074,.071,.087),back=v(.071,.067,-.088)
    const seat=v(0,.057,.001)
    panel(seat,bow,lip,.76)
    panel(seat,lip,chine,.98)
    panel(seat,chine,back,.71)
    panel(seat,back,stern,.86)
    panel(nose,bow,lip,.94)
    panel(nose,lip,toe,.79)
    panel(toe,lip,chine,.93)
    panel(toe,chine,heel,.72)
    panel(heel,chine,back,1.08)
    panel(heel,back,tail,.84)
    panel(tail,back,stern,.96)
    panel(toe,heel,[0,0,0],.6)
    panel(heel,tail,[0,0,-.14],.67)
    panel(toe,nose,[0,0,.15],.64)
    // Three overlapping folds form the silhouette from upstream or down.
    const hinge=v(.025,.056,.024),knee=v(.142,.132,.018)
    const edge=v(.303,.221,.124),cap=v(.226,.178,.157)
    const tip=v(.318,.204,-.006),turn=v(.266,.146,-.069)
    const low=v(.033,.065,-.06),knot=v(.112,.099,-.083)
    const tailwing=v(.258,.155,-.169),skirt=v(.209,.113,-.107)
    panel(hinge,lip,cap,.92,1,1)
    panel(hinge,cap,edge,1.11,1,1)
    panel(hinge,edge,knee,.94,1,1)
    panel(knee,edge,tip,1.08,1,1)
    panel(knee,tip,turn,.9,1,1)
    panel(hinge,knee,turn,.79,1,1)
    panel(hinge,turn,chine,.88,1,1)
    panel(hinge,low,chine,.98,2,-1)
    panel(low,knot,tailwing,1.06,2,-1)
    panel(knot,tailwing,skirt,.81,2,-1)
    panel(knot,skirt,chine,.88,2,-1)
    panel(knot,chine,low,1.02,2,-1)
    panel(bow,v(.094,.138,.13),lip,1.04,0,0)
    panel(stern,v(.063,.102,-.121),back,.97,0,0)
  }
  for(let i=0;i<10;i++){
    const tip=(k,y)=>{
      const a=k*Math.PI*.2
      return [.019*Math.cos(a),y,.019*Math.sin(a)]
    }
    panel(tip(i,.046),tip(i+1,.119),tip(i+1,.046),.94,3)
    panel(tip(i,.046),tip(i+1,.119),tip(i,.119),1.08,3)
    panel(tip(i,.119),tip(i+1,.119),[0,.124,0],1.13,3)
  }
  for(let i=0;i<n;i++)dyes.push(i%6,i*4.177,0,0)
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('facet',new THREE.Float32BufferAttribute(labels,3))
  geometry.setAttribute('corner',new THREE.Float32BufferAttribute(corners,3))
  const stamp=new THREE.InstancedBufferAttribute(new Float32Array(dyes),4)
  geometry.setAttribute('stamp',stamp)
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{clock:{value:0}},
    vertexShader: /* glsl */ `
      uniform float clock;
      attribute vec4 stamp;
      attribute vec3 facet;
      attribute vec3 corner;
      varying vec3 edge;
      varying vec2 sheet;
      varying vec4 glaze;
      void main(){
        vec3 p=position;
        float fan=stamp.z;
        float f=facet.z;
        float open=sin(clock*3.62+stamp.y)*.059+sin(clock*7.31+stamp.y)*.038;
        float broad=smoothstep(.07,.305,abs(p.x))*abs(f);
        p.y+=broad*((1.-fan)*.027+(open*.29+.019)*fan);
        p.x*=1.+broad*(fan*(.29-open)-.124);
        p.z+=broad*f*open*.071;
        sheet=vec2(abs(position.x),position.z);
        edge=corner;
        glaze=vec4(stamp.x,facet.y,facet.x,stamp.w);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 edge;
      varying vec2 sheet;
      varying vec4 glaze;
      float line(float value,float radius,float aa){
        return 1.-smoothstep(radius-aa,radius+aa,abs(value));
      }
      void main(){
        vec2 p=sheet;
        float mark=glaze.x;
        vec2 center=glaze.y>1.5?vec2(.176,-.106):vec2(.215,.055);
        vec2 q=p-center;
        if(glaze.y>1.5)q*=1.71;
        float aa=clamp(length(fwidth(p))*.61,.00032,.016);
        float r=length(q),angle=atan(q.y,q.x+.00001);
        float seal;
        vec3 enamel;
        if(mark<.5){
          // The miller's seal is an eight-spoked wheel.
          seal=max(line(r-.049,.0023,aa),line(sin(4.*angle)*r,.0019,aa));
          enamel=vec3(.57,.124,.044);
        }else if(mark<1.5){
          seal=line(r-.029-.013*cos(5.*angle),.0035,aa);
          enamel=vec3(.23,.35,.155);
        }else if(mark<2.5){
          seal=line(r-.032-.018*abs(sin(3.*angle)),.003,aa);
          enamel=vec3(.529,.116,.187);
        }else if(mark<3.5){
          seal=max(line(abs(q.x)+abs(q.y)-.047,.003,aa),line(r-.025,.0021,aa));
          enamel=vec3(.19,.351,.299);
        }else if(mark<4.5){
          seal=line(r-.026-.024*pow(abs(cos(2.*angle)),3.),.0031,aa);
          enamel=vec3(.66,.27,.032);
        }else{
          seal=max(line(r-.04,.0025,aa),line(length(q*vec2(.62,1.41))-.031,.0022,aa));
          enamel=vec3(.184,.25,.33);
        }
        float crest=clamp(line(r-.057,.0012,aa)+seal+line(r,.012,aa),0.,1.);
        crest*=1.-smoothstep(.057,.061,r);
        vec3 border=smoothstep(vec3(0.),max(vec3(.0001),fwidth(edge))*.92,edge);
        float crease=min(min(border.x,border.y),border.z);
        float grain=(.5+.5*sin(863.*(p.x+p.y*.52)+1.64*sin(p.y*78.)))*(1.-smoothstep(.0007,.0048,aa));
        float amber=clamp(.37*glaze.w+.64-length(p)*2.73,0.,1.);
        vec3 paper=mix(vec3(.49,.133,.05),vec3(1.24,.702,.271),amber);
        paper*=glaze.z*(1.-.137*grain);
        if(glaze.y>.5){
          paper=mix(paper,enamel*(.82+glaze.w),.91*crest+.078);
          paper+=vec3(.33,.127,.025)*line(r-.055,.0021,aa);
        }
        paper*=.133+.867*crease;
        if(glaze.y>2.5)paper=vec3(1.,.774,.31)*glaze.z*(.76+.47*glaze.w);
        gl_FragColor=vec4(paper,1.);
      }
    `,
  })
  const body=new THREE.InstancedMesh(geometry,material,n)
  body.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  body.frustumCulled=false
  body.name='Six seals and their echoes'
  return {body,stamp}
}

const termini=[-111.61,-113.74,-105.23,-107.66,-97.66,-103.47]
const berths=landings.flatMap(t=>[-t,-t])
const arrival=[15.08,15.56,16.04,16.53,17.03,17.49]

// Initial lateral thrust comes from the palm. Drag damps it, the eddy
// turns each bow downstream and the current catches the full draft.
export function makeVotives(group,mill,ink) {
  const size=20
  const {body,stamp}=foldedPaper(size)
  group.add(body)
  const hull=new THREE.Object3D(), flame=pos(), hand=pos(), turn=pos()
  const aim=new THREE.Quaternion(),held=new THREE.Quaternion()
  const points=Array.from({length:size},pos)
  const ripples=ink.uniforms.inkVotives.value
  let last=-1
  function update(state,t,fire) {
    const age=state?.age??-1
    const lights=state?.carriers||[]
    const show=age>5.71&&age<43.01
    body.visible=show
    if(!show||age<last) {
      for(const stamp of ripples)stamp.set(0,0,0,0)
    }
    last=age
    if(!show)return
    body.material.uniforms.clock.value=t
    let n=0
    for(let i=0;i<size;i++){
      const small=i>=6, guest=lights[i], left=i%2===0, lane=left?-1:1
      const release=guest?.release??(small?16.11+(i-6)*.831:arrival[i])
      const born=guest?.start??release
      const life=age-release
      const out=Math.max(0,life)
      const idle=smooth(age,born-.04,born+.29)
      if(idle<.003)continue
      if(!small&&life<0) {
        const anchor=guest?.anchor
        if(!anchor)continue
        anchor.getWorldPosition(hand)
        anchor.getWorldQuaternion(held)
        hull.position.copy(hand)
        hull.quaternion.copy(held)
      }else{
        const start=small?-149.76:berths[i]
        const velocity=small?2.255+.094*Math.sin(i*2.1):(termini[i]-start)/(28.6-release-.59)
        const z=start+velocity*(out-.59*(1-Math.exp(-out/.59)))
        const river=mill.course(THREE.MathUtils.clamp((151+z)/53,0,1))
        const s=Math.min(1.9,river.width*.28)
        const narrow=1-smooth(Math.abs(z+120),1.71,6.1)
        const base=small?.46+(i%3)*.43:[.94,1.28,1.37,.55,1.31,1.7][i]
        const approach=smooth(z,-109.37,-98.73)
        const spread=(left?1.454:.17)*approach
        const step=Math.min(river.width*.398,spread+Math.min(s,base*(1.-.16*narrow)))
        const lateral=lane*(step+.233*Math.sin(.981*out+i*5.173)+.073*Math.sin(t*2.32+i))
        const u=smooth(out,0,2.27)
        const da=small?1:1-Math.exp(-.842*out)*(1-.373*u)
        let x=river.x+river.dz*lateral
        if(!small) {
          // Use the quay's measured release, independent of the previous frame.
          x=mix(-50+lane*4.33,x,da)
        }
        const y=waterLevel+.005+.0081*Math.sin(out*2.51+i*1.37)+.0034*Math.cos(out*4.44+i)
        const pivot=small?1:smooth(out,.09,1.91)
        hull.position.set(x,y,z-river.dx*lateral)
        hull.rotation.set(.046*Math.sin(3.78*t+i*3.87),
          Math.atan2(river.dx,river.dz)+.138*Math.sin(i*3.1+out*1.72),
          .061*Math.sin(t*3.57+i),'YXZ')
        if(!small){
          aim.copy(hull.quaternion)
          hull.position.y=mix(waterLevel+.006,y,smooth(out,0,.286))
          hull.rotation.set(0,-lane*Math.PI*.5,0,'YXZ')
          hull.quaternion.slerp(aim,pivot)
        }
      }
      const p=hull.position
      if(!small && life>=0)ripples[i].set(p.x,p.z,out,1-smooth(p.z,-97.65,-95.93))
      const fade=(1-smooth(p.z,-97.69,-95.49))*(1-smooth(age,39.83,43))
      if(fade<.003)continue
      const fan=smooth(out,.31,1.57)
      const scale=(small?.67+.12*Math.sin(i*1.93):1+.213*fan)*idle*fade
      hull.scale.setScalar(scale)
      hull.updateMatrix()
      body.setMatrixAt(n,hull.matrix)
      const flicker=.82+.061*Math.sin(t*8.93+i)+.085*Math.sin(t*6.03-i*1.71)
      stamp.setXYZW(n,i%6,i*4.177,fan,flicker)
      flame.set(0,.121,0).applyMatrix4(hull.matrix)
      points[i].copy(flame)
      fire.tongue(flame,.187*scale,i,.91*flicker)
      turn.set(0,.201,0).applyMatrix4(hull.matrix)
      fire.glow(turn,.703*scale,.77*flicker,0)
      fire.glow(turn,1.49*scale,.197*flicker,1)
      n++
    }
    body.count=n
    body.instanceMatrix.needsUpdate=true
    stamp.needsUpdate=true
  }
  return {update,points}
}
