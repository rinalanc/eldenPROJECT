import * as THREE from 'three'

const smooth=THREE.MathUtils.smoothstep
const v=()=>new THREE.Vector3()

// The same tapered flame serves a floating candle, the wick of a lantern,
// and each tongue of fire in the pile of logs. Only the warm spill around
// it is a screen-facing point. The solid flame bends in three dimensions.
function flames(group) {
  const width=9, rows=9, max=96
  const position=[],indices=[]
  for(let y=0;y<=rows;y++){
    const u=y/rows, radius=.197*Math.sin(Math.PI*Math.pow(u,.641))
    for(let j=0;j<width;j++){
      const a=Math.PI*2*j/width
      position.push(radius*Math.sin(a),u,radius*Math.cos(a))
      if(y===rows)continue
      const first=y*width+j,last=y*width+(j+1)%width
      indices.push(first,last,first+width,last,last+width,first+width)
    }
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setIndex(indices)
  const drift=new THREE.InstancedBufferAttribute(new Float32Array(3*max),3)
  geometry.setAttribute('drift',drift)
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{clock:{value:0}},
    vertexShader:/* glsl */ `
      attribute vec3 drift;
      uniform float clock;
      varying vec3 candle;
      void main() {
        float rnd=drift.x;
        vec3 p=position;
        float y=p.y;
        float u=clock*8.31+rnd*4.6-4.43*y;
        float w=clock*11.13+rnd*2.44-y*3.92;
        float strength=drift.z;
        p.x+=y*y*(.113+.093*sin(u)+.045*sin(w))*strength;
        p.z+=y*y*.087*cos(u+w*.531)*strength;
        p.y*=.96+.083*sin(u*.717+1.92*y)+.047*sin(w);
        candle=vec3(y,length(position.xz),drift.y);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      varying vec3 candle;
      void main(){
        float top=smoothstep(.39,.96,candle.x);
        vec3 light=mix(vec3(1.74,.914,.242),vec3(1.32,.172,.024),top);
        light+=vec3(.41,.34,.23)*(1.-smoothstep(.079,.38,candle.x));
        gl_FragColor=vec4(light*candle.z,1.);
      }
    `,
  })
  const batch=new THREE.InstancedMesh(geometry,material,max)
  batch.name='Wicks and flames'
  batch.frustumCulled=false
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(batch)
  const stamp=new THREE.Matrix4()
  let count=0
  return {
    add(p,size,seed,value,wind=1) {
      if(count>=max||value<.001||size<.0001)return
      batch.setMatrixAt(count,stamp.makeScale(size,size,size).setPosition(p))
      drift.setXYZ(count++,seed,value,wind)
    },
    finish(t) {
      batch.visible=count>0
      batch.count=count
      count=0
      material.uniforms.clock.value=t
      batch.instanceMatrix.needsUpdate=true
      drift.needsUpdate=true
    },
  }
}

function rays(group) {
  const max=326
  const geometry=new THREE.BufferGeometry()
  const positions=new THREE.BufferAttribute(new Float32Array(max*3),3)
  const tint=new THREE.BufferAttribute(new Float32Array(max*3),3)
  geometry.setAttribute('position',positions)
  geometry.setAttribute('gleam',tint)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{focal:{value:0}},
    vertexShader:/* glsl */`
      attribute vec3 gleam;
      uniform float focal;
      varying vec2 mood;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float dist=max(.1,-p.z);
        float width=gleam.x*focal/dist;
        gl_PointSize=clamp(width,2.,229.);
        mood=vec2(gleam.y*min(1.,width*.5)*smoothstep(.13,.72,dist),gleam.z);
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 mood;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=dot(p,p);
        float glow=exp(-6.37*r);
        float core=exp(-157.*r);
        float cut=exp(-abs(p.x)*3.74-abs(p.y)*55.);
        vec3 amber=vec3(1.,.402,.073);
        float alpha=.245*glow+.47*core;
        if(mood.y<.5){
          alpha=.237*glow+.47*core+.12*cut;
          amber+=vec3(.113,.274,.169)*core;
        } else if(mood.y<1.5){
          alpha=.29*glow;
          amber=vec3(1.,.303,.055);
        } else if(mood.y<2.5){
          amber=vec3(1.,.227,.021);
          alpha=.41*glow+.93*core;
        } else {
          amber=vec3(1.,.441,.134);
          alpha=.212*glow+.094*cut;
        }
        gl_FragColor=vec4(amber,alpha*mood.x);
      }
    `,
  })
  const dots=new THREE.Points(geometry,material)
  dots.frustumCulled=false
  dots.name='Lamp glass and rising sparks'
  dots.renderOrder=6
  group.add(dots)
  let index=0
  return {
    add(p,size,power,kind=0){
      if(index>=max || power<.001)return
      positions.setXYZ(index,p.x,p.y,p.z)
      tint.setXYZ(index++,size,power,kind)
    },
    finish(focal){
      dots.visible=index>0
      geometry.setDrawRange(0,index)
      material.uniforms.focal.value=focal
      positions.needsUpdate=tint.needsUpdate=true
      index=0
    },
  }
}

// Curled layers of soot rise above each chimney. A thin etched outer tube
// and a darker core move together, with the fine strokes swept round both.
function plumes(group) {
  const position=[],uv=[],indices=[]
  const circum=19,rows=53,stackCount=12
  for(let i=0;i<rows;i++){
    const u=i/(rows-1)
    for(let j=0;j<=circum;j++){
      const a=j/circum*Math.PI*2
      position.push(Math.sin(a),u,Math.cos(a))
      uv.push(j/circum,u)
      if(j===circum||i===rows-1)continue
      const k=i*(circum+1)+j,l=k+circum+1
      indices.push(k,k+1,l,l,l+1,k+1)
    }
  }
  const tube=new THREE.BufferGeometry()
  tube.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  tube.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  tube.setIndex(indices)
  const data=new THREE.InstancedBufferAttribute(new Float32Array(stackCount*3),3)
  tube.setAttribute('lift',data)
  const smoke=new THREE.ShaderMaterial({
    uniforms:{clock:{value:0}},transparent:true,depthWrite:false,
    vertexShader:/* glsl */`
      uniform float clock;
      attribute vec3 lift;
      varying vec3 wash;
      varying vec2 section;
      void main(){
        float seed=lift.y;
        float v=position.y;
        float k=clock*.873+seed*1.209;
        float bend=sin(v*12.17-k)+.317*sin(v*21.3-k*2.19);
        float run=clock*1.71+seed*4.17;
        float swelling=sin(v*29.61-run+.41*bend);
        float g=.113+v*.654;
        vec3 p=position;
        float r=g*(.91+.196*swelling);
        p.x=position.x*r+g*.57*bend+v*v*2.16;
        p.z=position.z*r+g*.72*cos(v*9.83-k*1.07)-v*v*.29;
        p.y=v*4.78;
        section=uv;
        wash=vec3(swelling,lift.x,lift.z);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 section;
      varying vec3 wash;
      uniform float clock;
      void main(){
        float u=section.x,v=section.y;
        float tone=sin(u*144.513+.237*wash.x+23.37*v+1.57*sin(6.28318*u+v*8.1));
        float step1=fract((u+v*.193)*15.+.1*wash.x);
        float fine=1.-smoothstep(.0,.38,abs(step1-.5));
        float edge=clamp(1.-68.*fwidth(u),0.,1.);
        float ring=mix(.58,.31+.41*step(.21,tone)+.23*fine,edge);
        float end=1.-smoothstep(.48,.986,v);
        float glow=wash.z*(1.-smoothstep(.0,.28,v));
        vec3 colour=vec3(.006,.005,.004)+vec3(.047,.041,.031)*edge*fine+vec3(.158,.057,.008)*glow;
        gl_FragColor=vec4(colour,min(.98,ring*1.28*wash.y*end));
      }
    `,
  })
  const shapes=new THREE.InstancedMesh(tube,smoke,stackCount)
  shapes.name='Smoke from the new hearths'
  shapes.frustumCulled=false
  group.add(shapes)
  const transform=new THREE.Matrix4()
  let n=0
  return {
    add(origin,size,weight,lit) {
      if(n>=stackCount||weight<.002)return
      transform.makeScale(size,size*(.19+.81*weight),size)
      shapes.setMatrixAt(n,transform.setPosition(origin))
      data.setXYZ(n,weight,origin.z,lit)
      n++
    },
    finish(t) {
      shapes.visible=n>0
      shapes.count=n
      n=0
      smoke.uniforms.clock.value=t
      shapes.instanceMatrix.needsUpdate=true
      data.needsUpdate=true
    },
  }
}

// Spray caught in the lee of the waterfall. A shallow arc along the lip
// keeps the light behind the boats and lets it show in the water as well.
function fallMist(group) {
  const arc=new THREE.PlaneGeometry(37,8.3,36,1)
  const a=arc.attributes.position
  for(let i=0;i<a.count;i++){
    const x=a.getX(i)
    a.setXYZ(i,-50.67+x,3.88+a.getY(i),-95.3+.008*x*x)
  }
  arc.computeBoundingSphere()
  const strength={value:0},time={value:0}
  const haze=new THREE.ShaderMaterial({
    transparent:true,side:THREE.BackSide,depthWrite:false,
    uniforms:{strength,time},
    vertexShader:/* glsl */`
      varying vec2 st;
      void main() {
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform float strength,time;
      varying vec2 st;
      void main(){
        float x=st.x*2.-1.;
        float v=st.y;
        float a=x*11.+.123*time;
        float b=sin(a+.3*sin(a*2.13+time*.23))*.52+.31*sin(a*2.3-time*.47)+.11*cos(a*7.);
        float layer=v+.104*abs(x)+.046*b;
        float crown=1.-smoothstep(.267,.991,layer);
        float shelf=1.-smoothstep(.167,.583,layer+.081*sin(7.*x+v*4.+time*.28));
        float pencil=sin(x*21.73+v*443.+b*1.86+time*.12);
        float mark=.5+.5*pencil*(1.-smoothstep(.002,.007,fwidth(v)));
        float grain=.893+.174*mark;
        float density=(.231*crown+.182*shelf)*grain*(1.-smoothstep(.34,.994,abs(x)));
        vec3 amber=mix(vec3(.256,.147,.083),vec3(.211,.087,.051),smoothstep(.11,.74,v));
        gl_FragColor=vec4(amber,density*strength);
      }
    `,
  })
  const mist=new THREE.Mesh(arc,haze)
  mist.name='Spray at the gorge'
  mist.renderOrder=1
  group.add(mist)
  return (t,amount,distance)=>{
    strength.value=amount*smooth(distance,2.13,12.67)
    mist.visible=strength.value>.001
    time.value=t
  }
}

function visible(o){
  while(o){
    if(!o.visible)return false
    o=o.parent
  }
  return true
}

export function makeKindling(group,mill,ink) {
  const fire=flames(group), shine=rays(group), smoke=plumes(group), mist=fallMist(group)
  const lights=ink.uniforms.inkMillLamp.value
  const tmp=v(),other=v(),wick=v()
  const lampEnds=Array.from({length:4},v)
  const lamps=[]
  let lit=0
  const lamp=(p,power)=>{
    if(lit<lights.length)lights[lit++].set(p.x,p.y,p.z,power)
  }
  const coals=(p,t,power)=>{
    for(let i=0;i<15;i++) {
      const a=i*2.4+t*.14, radius=.39*Math.sqrt(i/15)
      const f=.53+.204*Math.sin(4.11*t+i*1.49)+.113*Math.sin(8.16*t+.71*i)
      tmp.set(p.x+radius*Math.cos(a),p.y+.236,p.z+radius*Math.sin(a))
      fire.add(tmp,power*(1.24+.74*f-radius*2.43),i,f+.153,1.57)
    }
    tmp.copy(p)
    tmp.y+=.69
    shine.add(tmp,3.36,power,0)
    shine.add(tmp,5.61,power*.36,1)
    lamp(tmp,3.35*power)
    smoke.add(tmp,1.34,power*.81,1)
    for(let i=0;i<93;i++){
      const f=(i*.75487+t*(.32+.21*Math.sin(i*39.655)))%1
      const height=3.7*f
      const radius=.091+.336*Math.sin(i*4.1)+f*.44
      const a=i*3.137+f*4.31
      other.set(p.x+radius*Math.sin(a)+f*f,p.y+.48+height,p.z+radius*Math.cos(a))
      const fade=(1-smooth(f,.41,1))*(.67+.33*Math.sin(t*3.73+i))
      shine.add(other,.056+.119*Math.abs(Math.sin(i*9.87)),power*fade,2)
    }
  }
  const primaries=[],secondary=[]
  let count=-1
  // First put a light on every facade. Use the remaining slots for the
  // brightest sills without recalculating the static layout every frame.
  function sortWindows() {
    if(count===mill.windows.length)return
    count=mill.windows.length
    const seen=new Set()
    primaries.length=secondary.length=0
    for(const w of mill.windows) {
      if(!seen.has(w.house)){
        primaries.push(w)
        seen.add(w.house)
      }else secondary.push(w)
    }
    secondary.sort((a,b)=>a.y-b.y)
    lamps.length=0
    lamps.push(...primaries,...secondary)
  }
  function update(state,t,weight,focal,viewZ) {
    mist(t,weight,-95.3-viewZ)
    const s=state.age
    const flicker=.892+.05*Math.sin(t*13.6)+.048*Math.cos(t*17.71)
    const opening=(delay,duration=.551)=>s<0?+state.lit:smooth(s,delay,delay+duration)
    lit=0
    if(weight>.001){
      sortWindows()
      for(let i=0;i<state.lanterns.length;i++){
        const wickObject=state.lanterns[i]
        if(!visible(wickObject))continue
        wickObject.getWorldPosition(wick)
        lampEnds[i]?.copy(wick)
        fire.add(wick,.078,i*11,.85*flicker,.53)
        wick.y+=.034
        shine.add(wick,.817,flicker*weight,0)
        shine.add(wick,1.51,flicker*.281*weight,1)
        lamp(wick,1.77*weight*flicker)
      }
      for(const hearth of mill.hearths) {
        const power=opening(4.45,1.43)*weight
        if(power>.001)coals(hearth,t,power)
      }
      for(let i=0;i<lamps.length;i++) {
        const p=lamps[i]
        const f=opening(p.delay??(3.91+i*.166))
        if(f<.001)continue
        const strength=weight*f*(.904+.053*Math.sin(t*7.11+i*1.83)+.039*Math.cos(t*3.71+i))
        shine.add(p,2.54,.72*strength,3)
        lamp(p,1.61*strength)
      }
      for(const p of mill.chimneys)smoke.add(p,1.13,weight*opening((p.delay??4.76)+.17,2.45),0)
      for(const p of mill.doors){
        const strength=weight*opening(p.delay??6.7,.42)
        if(strength<.001)continue
        tmp.copy(p)
        tmp.y+=.97
        tmp.x+=(tmp.x<-50?1:-1)*.19
        shine.add(tmp,3.04,.67*strength,1)
        lamp(tmp,1.86*strength)
      }
    }
    while(lit<lights.length)lights[lit++].w=0
    fire.finish(t)
    smoke.finish(t)
    shine.finish(focal)
  }
  return {glow:shine.add,tongue:fire.add,update,lampEnds}
}
