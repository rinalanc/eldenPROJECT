import * as THREE from 'three'
import { Etch, TAU, joint, circle, shapes, spline, range, mix, damp, clamp, delta, vec, ease } from './etch.js'

const { abs, sin, cos, PI, atan2, hypot, pow }=Math
const wax=0xffd697, oldGold=0xb8853e, brass=0xeeba68, coal=0x211817
const orders=[
  {name:'The cantor',main:0x833628,cape:0xa44931,welt:0xcf8649,shade:0x482120,
    skin:0xbb714d,scale:1.065,girth:1.03,spire:.079,stride:1.174,lag:0,height:.371},
  {name:'The novice',main:0x355e5b,cape:0x6d8773,welt:0xc6a66b,shade:0x243d40,
    skin:0x975431,scale:.929,girth:.953,spire:.003,stride:1.021,lag:1.669,height:.239},
  {name:'The old keeper',main:0x403846,cape:0x65505b,welt:0xad7143,shade:0x28212a,
    skin:0xb57a54,scale:1.021,girth:1.137,spire:.024,stride:1.098,lag:3.334,height:.298}
]

function hems(parent,mat,o,k) {
  const b=new Etch()
  const sections=[
    [.031,.339,.34,.095],[.066,.343,.324,.077],[.133,.318,.299,.063],
    [.316,.289,.24,.036],[.519,.226,.196,.009],[.647,.213,.178],
    [.843,.194,.159],[.934,.189,.147],[1.019,.172,.139]
  ]
  const fold=(a,v,d=0)=>{
    const [y,w,h,z=0]=spline(sections,v)
    const q=a+.087*sin(2*a+1.1*v)+.024*cos(6*a+k)
    const f=.589*sin(q*15+.5*v)+.37*sin(q*9-1.8*v)+.329*cos(q*26+2*v)
    const pleat=(1-.44*v)*f*.047+d
    const train=range(v,.51,0)
    return [(w+pleat)*sin(a),y+train*(.032-.048*cos(a)-.011*f+.013*sin(5*a)),
      z+(h+pleat)*cos(a),.798+.298*f+.126*v]
  }
  b.surface(o.main,48,17,(u,v)=>fold(TAU*u,v))
  for(const [v,color,r] of [[.017,o.shade,.012],[.036,o.welt,.0045],[.072,o.shade,.0057]]) {
    b.loop(color,circle(44,a=>fold(a,v,.003).slice(0,3)),r,4,57)
  }
  for(const s of [-1,1]) {
    const edge=(v,w)=>fold(PI+s*(.207+.094*sin(PI*v)+w),v,.009)
    b.surface(o.shade,6,17,(u,v)=>edge(.095+v*.793,u*.12),false)
    b.line(o.welt,Array.from({length:14},(_,i)=>edge(.091+i*.061,.111).slice(0,3)),.005,4,23)
  }
  const mesh=b.mount(parent,mat,'Wool, brushed by the road')
  return shapes(mesh,
    // The two advancing knees draw opposite sides of a single continuous
    // garment forward. The upper folds diminish gradually at the belt.
    (x,y,z)=>{
      const side=clamp(x*7.2,-1,1),f=range(y,.813,.183)
      return [.009*f,0,.173*side*f]
    },
    (x,y,z)=>{
      const f=range(y,.391,.041)
      return [.016*f,.027*range(-z,.03,.281)*f,.039*f]
    },
    (x,y,z)=>{
      const side=clamp(x*8.6,-1,1),f=range(y,.721,.242)*range(-z,-.052,.193)
      return [.009*f,.031*side*f,-.042*side*f]
    },
    (x,y,z)=>{
      const f=range(y,.412,.097)
      return [0,.023*f,.025*f*cos(x*27)]
    })
}

function cloak(b,o,k) {
  const drape=(p,a,v)=>{
    const f=sin(12*a+v*2)+.629*cos(7*a-v)+.321*cos(23*a-.3*v)
    p[0]*=1+.031*f
    p[2]*=1+.065*f
    p[3]*=.958+.16*f
    p[1]+=.014*cos(3*a+v)
    return p
  }
  b.loft(o.main,[[-.058,.196,.134],[.065,.198,.158],[.228,.204,.149],
    [.392,.235,.171],[.474,.205,.156],[.534,.146,.132]],27,15,drape)
  b.loft(o.cape,[[.276,.307,.218],[.304,.301,.211],[.413,.289,.184],
    [.482,.249,.164],[.526,.191,.145],[.557,.138,.115]],37,14,(p,a,v)=>{
    p[1]+=(1-v)*(.105*abs(sin(a))-.061*cos(a)-.022*cos(3*a+k))
    return drape(p,a,v)
  })
  for(let i=0;i<2;i++) {
    b.loop(i?o.welt:o.shade,circle(37,a=>drape([.31*sin(a),
      .277+.012*i+.105*abs(sin(a))-.061*cos(a)-.022*cos(3*a+k),.221*cos(a),1],a,0).slice(0,3)),i?.004:.01,4,49)
  }
  // Loose hood around the neck and the clasp beneath the chin.
  for(let i=0;i<3;i++){
    b.loop(i===1?o.shade:o.cape,circle(21,a=>[(.182-.012*i)*sin(a),.456+.036*i-.04*cos(2*a)+.024*sin(a*3),
      (.174-.012*i)*cos(a)+.02]),.039-.003*i,6,28)
  }
  for(const s of [-1,1]) {
    b.line(oldGold,[[s*.142,.502,-.091],[s*.112,.429,-.171],[s*.072,.359,-.201],[0,.339,-.214]],.007,5,9)
    b.line(o.welt,[[s*.131,.491,-.088],[s*.095,.452,-.168],[s*.048,.394,-.202],[0,.387,-.214]],.004,4,8)
  }
  b.oval(brass,0,.346,-.219,.038,.039,.009,10,6)
  b.oval(o.shade,0,.346,-.227,.024,.024,.005,9,5)
  b.oval(brass,0,.346,-.234,.012,.015,.006,7,5)
  b.loop(o.shade,circle(18,a=>[.201*sin(a),.044+.012*sin(a),.159*cos(a)]),.025,5,24)
}

function cowl(b,o,k) {
  // A hollow around the eyes, a brow overhang and a long back seam that
  // continues from the peak to the gathered mantle.
  const profile=[
    [-.149,.149,.163,.03,3.14],[-.076,.164,.174,.031,2.547],[.047,.151,.181,.02,2.275],
    [.159,.137,.17,-.004,2.393],[.213,.118,.147,-.016,2.682],[.246,.095,.121,-.003,3.137],
    [.266+.46*o.spire,.047,.062,.057,PI],[.283+o.spire,.002,.003,.132,PI]
  ]
  const fold=(u,v)=>{
    const [y,w,h,z,extent]=spline(profile,v),a=(u*2-1)*extent
    const f=sin(12*a-1.3*v)+.414*cos(7*a+2.08*v)
    return [w*sin(a)*(1+.049*f),y+.008*sin(5*a+2*v),z+(h+.009*f)*cos(a),.846+.171*f]
  }
  b.surface(o.cape,33,21,fold,false)
  for(const side of [0,1]) {
    b.line(o.welt,Array.from({length:14},(_,i)=>fold(side,i/19).slice(0,3)),.008,5,19)
  }
  b.line(o.shade,Array.from({length:11},(_,i)=>fold(.5,i/10).slice(0,3)),.008,4,17)
  b.loft(coal,[[-.151,.061,.085,-.022],[-.041,.118,.118,-.029],[.051,.118,.133,-.029],
    [.165,.121,.137,-.025],[.216,.078,.113,-.021],[.242,.019,.042]],15,12)
  b.loft(o.skin,[[-.117,.031,.046,-.082,0,.63],[-.079,.068,.049,-.107,0,.86],
    [-.016,.088,.061,-.098,0,.79],[.042,.089,.067,-.092,0,.51],[.089,.053,.054,-.091,0,.41]],12,9)
  b.line(o.skin,[[0,.047,-.153,.21],[0,.007,-.168,.791],[0,-.022,-.188,1],[0,-.029,-.168,.33]],.021,6,7)
  b.line(coal,[[-.048,-.061,-.145,.11],[0,-.063,-.159,.943],[.043,-.061,-.145,.13]],.007,5,6)
  for(const s of [-1,1]) {
    b.line(coal,[[.016*s,.036,-.154,.15],[.047*s,.037,-.159,.97],[.08*s,.053,-.13,.047]],.013,5,6)
    b.line(o.skin,[[.028*s,.011,-.153,.11],[.062*s,.006,-.146,.82],[.076*s,-.022,-.128,.04]],.011,5,6)
  }
  if(k===2) {
    for(let i=0;i<10;i++) {
      const x=(i/9-.5)*.154,z=-.129+6*x*x
      b.line(i%2?0xa28b6d:0x897151,[[x,-.049,z,.74],[x,-.109,z-.027,.97],
        [x*.86,-.17,z-.044,.89],[x*.76-.009,-.231-abs(x)*.3,z-.062,.021]],.019,5,8)
    }
  }
  if(k===1) {
    b.line(0x9a9877,[[-.091,.015,-.114,.54],[-.071,-.003,-.161,1],[0,-.029,-.171,1.206],
      [.087,-.007,-.142,.995],[.103,.043,-.122,.361]],.059,9,17,false,.513,[0,1,0])
  }
}

function votive(b,o,k) {
  const lean=(k-1)*.047
  for(const s of [-1,1]) {
    const y=.192+.048*s+.02*k,x=lean+.077*s
    b.line(o.main,[[.209*s,.414,-.011,.813],[.25*s,.318,-.022,.963],[.271*s,.18,-.053,1.064],
      [.274*s,.103,-.141,1.14],[.24*s,.112,-.231,1.036],[x+.076*s,y-.031,-.294,.916],
      [x+.034*s,y,-.341,.814]],.095,14,19)
    b.line(o.main,[[.249*s,.203,-.107,.82],[.264*s,.07,-.155,.993],[.266*s,-.063,-.189,.942],
      [.251*s,-.208,-.192,.451],[.238*s,-.231,-.22,.021]],.103,12,13,false,.76)
    for(let j=0;j<4;j++) {
      b.loop(j===3?o.welt:o.shade,circle(13,a=>[x+(.082+.004*j)*s+.072*cos(a),
        y+.087*sin(a)-.009*j,-.332+.019*j-.032*s*cos(a)]),j===3?.005:.009,4,15)
    }
    b.oval(o.skin,x,y,-.37,.052,.042,.071,9,6,.02,-s*.28)
    for(let j=0;j<4;j++) {
      const yy=y+.032-.019*j
      b.line(o.skin,[[x+.012*s,yy-.008,-.383,.915],[x-.013*s,yy,-.412,1],
        [x-.046*s,yy,-.427,.864],[x-.068*s,yy-.005,-.421,.533]],.011,5,6)
    }
    b.line(o.skin,[[x+.011*s,y+.024,-.389,.569],[x-.02*s,y+.039,-.371,1],
      [x-.054*s,y+.053,-.372,.821],[x-.073*s,y+.039,-.376,.341]],.016,6,7)
  }
  const holder=new Etch()
  holder.loft(oldGold,[[.014,.011,.011],[.029,.038,.038],[.061,.032,.032],[.099,.017,.017],
    [.271,.02,.02],[.298,.038,.038],[.314,.021,.021],[.331,.039,.039],[.348,.099,.099],
    [.367,.112,.112],[.378,.108,.108],[.367,.065,.065],[.359,.009,.009]],17,21)
  for(let j=0;j<3;j++) {
    const r=[.038,.022,.111][j]
    holder.loop(brass,circle(16,a=>[r*sin(a),[.046,.106,.371][j],r*cos(a)]),.006,5,18)
  }
  const h=.369+o.height
  holder.loft(wax,[[.359,.038,.038],[.398,.035,.035],[h-.045,.033,.033],[h-.006,.032,.032],[h,.002,.002]],
    12,8,(p,a,v)=>{p[1]+=v*.006*sin(a*3+k);return p})
  for(let j=0;j<5;j++) {
    const a=1.2566*j
    holder.line(0xffe7a6,[[.029*sin(a),h-.006,.029*cos(a),.86],
      [.032*sin(a+.2),h-.036,.032*cos(a+.2),1],[.031*sin(a),h-.086-.024*sin(2.93*j),.031*cos(a),.021]],.008,5,7)
  }
  holder.line(coal,[[0,h-.014,0],[.003,h+.028,0]],.004,5,3)
  b.add(holder,(x,y,z)=>[x+lean,y,z-.396])
  return [lean,h+.016,-.396]
}

function flame(parent,mat,p) {
  const b=new Etch()
  b.loft((u,v)=>v<.18?0xff9632:v<.65?0xffdf6c:0xffac44,
    [[0,.003,.003],[.016,.015,.016],[.035,.016,.016],[.061,.009,.008,.002,.003],[.089,.001,.001,.005,.013]],9,11)
  b.oval(0xfff9b8,0,.025,-.004,.014,.022,.015,9,5)
  const fire=b.mount(parent,mat,'Living flame',false)
  fire.position.set(...p)
  return fire
}

function lights(group,figures) {
  // One small, depth-tested wash of gold over each hand-drawn flame.
  const n=figures.length
  const g=new THREE.BufferGeometry()
  const centers=new THREE.Float32BufferAttribute(new Float32Array(3*n),3)
  g.setAttribute('position',centers.setUsage(THREE.DynamicDrawUsage))
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{focus:{value:1}},
    vertexShader:`
      uniform float focus;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(.49*focus/(-mv.z),2.,132.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        float a=.46*pow(max(0.,1.-d),2.9)+.39*exp(-d*21.);
        gl_FragColor=vec4(1.,.524,.167,a);
        #include <colorspace_fragment>
      }`
  })
  const halos=new THREE.Points(g,material),p=vec()
  halos.name='Votive lights'
  halos.frustumCulled=false
  const size=new THREE.Vector2()
  halos.onBeforeRender=(renderer,scene,camera)=>{
    material.uniforms.focus.value=renderer.getDrawingBufferSize(size).y*.5*camera.projectionMatrix.elements[5]
  }
  group.add(halos)
  return ()=>{
    for(let i=0;i<n;i++) {
      figures[i].fire.localToWorld(p.set(0,.03,-.018))
      centers.setXYZ(i,p.x,p.y,p.z)
    }
    centers.needsUpdate=true
  }
}

function shoes(group,mat) {
  const b=new Etch()
  b.oval(0x30201c,0,.036,-.047,.07,.035,.133,10,5)
  b.oval(0x5f3723,0,.067,-.054,.061,.04,.121,10,6)
  b.loft(0x673a28,[[.049,.063,.07],[.17,.056,.066],[.27,.069,.067]],9,6)
  const first=b.mount(group,mat,'The left step'),second=first.clone()
  second.name='The right step'
  group.add(second)
  return [first,second]
}

// Arc-length parameterisation keeps each pace the same length even on the
// round corners of the square. The compass rose stays inside the procession.
function circuit() {
  const corners=[[-3.31,-210],[-3.31,-215],[-3.24,-218.23],[-2.78,-219.97],[-1.76,-220.64],
    [0,-220.86],[1.76,-220.64],[2.78,-219.97],[3.24,-218.23],[3.31,-215],[3.31,-210],
    [3.25,-208.46],[2.71,-206.65],[1.86,-206.07],[0,-205.89],[-1.86,-206.07],[-2.71,-206.65],[-3.25,-208.46]]
  const points=[]
  let total=0
  for(let i=0;i<=360;i++) {
    const [x,z]=spline(corners,i/360,true),p=points.at(-1)
    if(p)total+=hypot(x-p.x,z-p.z)
    points.push({x,z,d:total})
  }
  return (d,out)=>{
    d=(d%total+total)%total
    let i=0,j=points.length-1
    while(j>i+1) {
      const mid=(i+j)>>1
      if(points[mid].d<=d)i=mid
      else j=mid
    }
    const a=points[i],b=points[j],w=(d-a.d)/(b.d-a.d)
    out.set(mix(a.x,b.x,w),8,mix(a.z,b.z,w))
  }
}

function bearer(parent,materials,world,o,k,route) {
  const root=joint(parent,o.name),cloth=materials.cloth
  const body=joint(root,'Carrying the light')
  const upper=new Etch(),hood=new Etch()
  cloak(upper,o,k)
  cowl(hood,o,k)
  const flameBase=votive(upper,o,k)
  upper.mount(body,cloth,'Mantle, clasp and beeswax taper')
  const head=hood.mount(body,cloth,'Cowl and veil')
  const fire=flame(body,materials.glint,flameBase)
  const hem=hems(root,cloth,o,k)
  const feet=shoes(root,cloth)
  root.scale.set(o.scale*o.girth,o.scale,o.scale)
  head.position.set(0,.601,-.039)
  let lane=0,look=0,side=0,pace=0,last=0,walking=0
  const a=vec(),b=vec(),p=vec(),step=vec()

  function update(t,dt,progress,player,snap) {
    const d=progress-o.lag+.042*sin(1.008*t+k*1.93)
    route(d,p)
    route(d-.52,a)
    route(d+.52,b)
    const yaw=atan2(a.x-b.x,a.z-b.z)
    const dx=player.x-p.x,dz=player.z-p.z
    const distance=hypot(dx,dz)
    const across=dx*cos(yaw)-dz*sin(yaw)
    // Step aside rather than walking through a passing horse. A choice of
    // side is kept until the visitor has passed completely.
    if(distance<2.57&&!side)side=across>0?-1:1
    if(distance>3.12)side=0
    const leave=side*range(distance,2.62,.77)*clamp(1.28-abs(across),0,1.28)
    const oldLane=lane
    lane=snap?leave:damp(lane,leave,7.125,dt)
    const next=world.resolveMove(p.x+cos(yaw)*lane,p.z-sin(yaw)*lane,p.x,p.z,.331)
    root.position.set(next.x,world.heightAt(next.x,next.z),next.z)
    root.rotation.y=yaw-.29*clamp((lane-oldLane)/Math.max(.001,dt),-1,1)
    const gaze=delta(yaw,atan2(-dx,-dz))
    look=damp(look,clamp(gaze,-1,1)*range(abs(gaze),2.4,1.33)*range(distance,4.21,1.31),3.78,dt)

    // Integrate actual distance, including a sidestep, to keep each boot
    // planted through its share of the stride.
    if(!snap)pace+=hypot(d-last,lane-oldLane)/o.stride
    last=d
    walking=snap?1:damp(walking,1,5,dt)
    const phase=(pace+k*.372)%1,wave=phase*PI*2
    const lift=-.018*cos(wave*2-.14)*walking
    const breath=sin((1.934-.134*k)*t+.221*k)
    const drift=.022*sin(wave+.41)
    body.position.set(drift,.944+lift+.004*breath,.016)
    body.rotation.set(-.064-.024*k+.016*sin(wave*2)+.009*breath,
      .056*cos(wave)-.013*k,.018*sin(wave-.36))
    head.rotation.set(-.103-.027*k+.028*sin(wave*2+.67)+.019*breath-.079*range(distance,2.51,1.25),
      look*.535-.038*cos(wave),-.016*sin(wave-.36))
    fire.rotation.set(.246+.151*sin(12*t+k),t*.618,.146*sin(10.34*t+k)+.121*sin(17.71*t))
    fire.scale.y=1+.115*sin(13.163*t+k)+.065*cos(23.287*t)
    hem[0]=.852*cos(wave-.281)+.115*sin(wave*2)
    hem[1]=.592-.362*cos(wave*2-.67)
    hem[2]=.97*sin(wave-.438)
    hem[3]=.622*sin(wave*2-.864)
    for(let i=0;i<2;i++) {
      const f=(phase+i*.5)%1,duty=.616
      const u=clamp((f-duty)/(1-duty)),air=sin(u*PI)
      const z=(f<=duty?f-.5*duty:(.5-ease(u))*duty)*o.stride/o.scale
      const x=.111*(2*i-1)
      step.set(x*o.girth,0,z).multiplyScalar(o.scale).applyQuaternion(root.quaternion).add(root.position)
      const ground=world.heightAt(step.x,step.z)-root.position.y
      feet[i].position.set(x,ground/o.scale+.092*air,z)
      feet[i].rotation.set(-.319*air*cos(PI*u),.041*(1-2*i),0)
    }
    return distance
  }
  return {root,fire,update}
}

export function procession(parent,materials,world,play) {
  const group=joint(parent,'The vigil of three lights'),route=circuit()
  const monks=orders.map((o,k)=>bearer(group,materials,world,o,k,route))
  const glimmer=lights(group,monks)
  let progress=0,started=false,close=false,last=-30
  group.visible=false
  return function update(t,dt,player,quest) {
    if(!started&&(quest.treasure||quest.bells)&&player.z< -169&&abs(player.x)<18)started=true
    const visible=started&&hypot(player.x,player.z+213)<54
    const snap=!group.visible||!dt
    group.visible=visible
    if(started)progress+=dt*(.879+.021*sin(t*.67))
    if(!visible)return
    let nearest=Infinity
    for(const monk of monks)nearest=Math.min(nearest,monk.update(t,dt,progress,player,snap))
    glimmer()
    if(nearest<5.21&&!close) {
      close=true
      if(t-last>19.5) {
        last=t
        play('procession',monks[1].root.position,.624,.909)
      }
    }
    if(nearest>8.4)close=false
  }
}
