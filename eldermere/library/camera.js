import * as THREE from 'three'

const smooth=THREE.MathUtils.smoothstep
const lerp=THREE.MathUtils.lerp
const vec=(...a)=>new THREE.Vector3(...a)
const {sin,cos,PI,atan2}=Math

export function libraryCamera(camera,people,library,world){
  const p=people.library, walk=people.position, path=p.path
  const eye=vec(),aim=vec(),top=vec(),normal=vec(),tangent=vec(),to=vec()
  const source=vec(),look=vec(),recall=vec(),oldTarget=vec()
  const after=vec(),frame=vec(),raised=vec()
  const forward=vec(),offset=vec(),vertical=vec(0,1,0)
  const voyage=new THREE.CatmullRomCurve3([
    vec(105.52,2.11,-126.34),vec(108.31,2.98,-125.22),
    vec(112.7,4.19,-124.45),vec(117.9,3.69,-123.2),
    vec(121.4,.68,-124.7),vec(124.1,-1.29,-128.6),
    vec(127.7,-1.14,-133.17),vec(131.69,-.52,-134.46),
    vec(135.91,-.33,-132.71)
  ],false,'catmullrom',.39)
  let fov=48,weight=0,previous=false,free=false,fade=99,field=48,hide=false
  const set=(x,y,z,a,b,c,angle)=>{
    eye.set(x,y,z)
    aim.set(a,b,c)
    fov=angle
  }
  const slide=(ratio,x,y,z,a,b,c,angle)=>{
    eye.lerp(source.set(x,y,z),ratio)
    aim.lerp(look.set(a,b,c),ratio)
    fov=lerp(fov,angle,ratio)
  }

  function revealBook(age) {
    // Read the flat leaf first. Once the roots take hold, descend to
    // the scale of the little canopy and look across the sloping page.
    if(age<.253)return
    const portrait=1-smooth(camera.aspect,.746,1.57)
    const close=Math.max(33.54,2*Math.atan(.355/camera.aspect)*180/PI)
    const perchX=138.613, perchY=-1.04+.34*portrait, perchZ=-131.041
    const centerX=141.301, centerY=-2.126-.103*portrait, centerZ=-129.817
    if(p.closing>=0&&p.closing<2.216){
      // Hold both the tree and the owl as she flies back to her perch.
      // The following cut lands on the hand drawing the leaf shut.
      set(perchX,perchY,perchZ,centerX,centerY,centerZ,close)
      const returnFlight=smooth(p.closing,.184,1.46)
      const field=Math.max(43.14,2*Math.atan(.488/camera.aspect)*180/PI)
      const crest=smooth(p.closing,.61,1.159)*(1.-smooth(p.closing,1.303,1.849))
      slide(returnFlight,138.111,-.619,-131.297,141.38,-2.154+.337*crest,-130.568,field)
      hide=true
      return
    }
    // A side cut shows the hand slip under the page. The next axis
    // follows the free edge until the illuminated leaf comes to rest.
    const pull=smooth(age,.25,1.28)
    const narrow=1-smooth(camera.aspect,.585,1.24)
    set(140.15+.19*pull,-1.397+.37*pull,-128.223-.134*pull,
        140.931+.24*pull,-2.363+.188*pull,-129.587-.181*pull,37.5+13.6*narrow)
    const opened=smooth(age,1.09,3.32), growth=smooth(age,3.32,6.8)
    if(!opened||p.closing>=0)return
    library.leaf(.5,.509,to)
    library.normal(.5,.509,normal)
    library.leaf(.5,.99,top)
    tangent.copy(top).sub(to).projectOnPlane(normal).normalize()
    const tilt=(20+32*growth)*PI/180
    const half=lerp(.631,.708,growth)
    const across=lerp(.737,1.071,growth)
    const range=half/Math.tan(17*PI/180)*Math.max(1,across/camera.aspect)
    to.addScaledVector(raised.set(-.034,.163,-.186),growth)
    top.copy(to).addScaledVector(normal,range*cos(tilt)).addScaledVector(tangent,-sin(tilt)*range)
    const sweep=smooth(age,3.34,6.73)
    const hop=smooth(age,3.29,4.096)*(1.-smooth(age,4.379,5.772))
    const corner=1.31*Math.sin(PI*sweep)
    top.lerp(raised.set(perchX,perchY,perchZ),sweep)
    top.z-=corner*.321
    top.x-=corner*.294+.214*hop
    top.y+=.213*hop
    to.lerp(raised.set(centerX,centerY,centerZ),sweep)
    to.z-=(.727+.114*portrait)*hop
    to.z-=(.253+.116*portrait)*hop*(1.-smooth(age,3.96,4.41))
    to.y+=(.378+.079*(1.-portrait))*hop
    eye.lerp(top,opened)
    aim.lerp(to,opened)
    fov=lerp(fov,lerp(34,close,sweep)+hop*(14.4+16.29*portrait),opened)
    hide=age>1.83
  }

  function staged(t,narrow,phone) {
    const age=p.intro, arrival=p.arrival
    const at=path.first-path.bell
    const approach=smooth(p.progress,path.start,path.bell)
    if(age<2.34){
      // Keep the small brass striker beside the pilgrim's hand. Drift
      // towards the librarian as she bends to study her visitor.
      set(98.96,-3.6,-128.97,119.7,-.91,-131.63,46+11*narrow)
      if(p.progress<path.start){
        const behind=path.sample(Math.max(0,p.progress-3.73))
        const toward=path.sample(p.progress+2.62)
        const entry=1-smooth(p.progress,path.start-7.31,path.start)
        slide(entry,behind.x,behind.y+1.974,behind.z,
          toward.x,toward.y+1.45,toward.z,48.2+9.36*narrow+5.71*phone)
      }else{
        slide(.726*approach+.274*THREE.MathUtils.clamp((p.progress-path.start)/(path.bell-path.start),0,1),108.37,-3.792,-127.462,110.372,-4.117,-130.078,46+19*narrow)
      }
      if(age>=0){
        const cut=smooth(age,.07,.452)
        slide(cut,110.264,-3.788,-128.161,110.201,-4.294,-129.638,33.81+9.36*narrow)
        const inspection=smooth(age,.706,1.39)*(1-smooth(age,1.94,2.34))
        slide(inspection,109.878,-3.501,-129.702,111.268,-3.669,-130.911,32.1+5.71*narrow)
        const opening=smooth(age,1.91,2.34)
        slide(opening,107.64,-3.404,-128.17,111.192,-3.18,-131.26,55+14*narrow)
      }
      return
    }
    // The first full spread of the wings marks a cut to the full depth
    // of the shaft. Then ride the length of the unwinding paper bridge.
    const start=path.bell+.47*at
    const q=THREE.MathUtils.clamp((p.progress-start)/(path.book-start),0,1)
    const reveal=smooth(age,2.34,3.98)
    voyage.getPoint(q,eye)
    const climbing=1.-smooth(age,3.11,4.83)
    const moment=smooth(age,3.18,4.67)*(1-smooth(q,.062,.19))
    const page=1-smooth(camera.aspect,.934,1.48)
    eye.y-=climbing*3.087-.314*moment
    eye.x-=1.72*(1.-reveal)
    eye.z+=.576*(1.-reveal)-(1.18*narrow+.616*phone)*(1-smooth(q,.0,.23))
    eye.z+=moment*(1.66*page-.87*phone)
    // Clear the inner curve of the first arch as the lens rises.
    eye.z-=1.09*smooth(eye.x,106.24,107.09)*(1.-smooth(eye.x,109.46,110.83))
    const arc=smooth(q,.54,.79)*(1.-smooth(q,.87,1.))
    eye.z+=arc*(1.61*narrow+1.003*phone)
    eye.x-=arc*(1.71*narrow+1.19*phone)
    const lookAhead=path.sample(Math.min(path.length,p.progress+3.89))
    after.set(lookAhead.x,lookAhead.y,lookAhead.z)
    frame.lerpVectors(walk,after,.49)
    frame.y+=1.29
    const softness=.113+.093*Math.sin(q*PI)
    frame.lerp(p.leading,softness)
    frame.z-=.31
    aim.set(130,-3.22-1.2*narrow,-129.42+.78*narrow-1.92*phone*(1-reveal))
    aim.lerp(after.set(130,-4.503,-133.412+.86*phone),moment)
    aim.lerp(frame,smooth(q,.058,.242))
    // In a landscape frame let the whole rose clear the top of the
    // arch, then bend the sightline down as the first pages settle.
    const broad=smooth(camera.aspect,.807,1.284)
    const flight=smooth(age,2.434,3.525)
    aim.y+=broad*(-.993-.694*flight+2.493*smooth(age,3.314,4.865))*(1-smooth(q,.107,.238))
    aim.y-=1.179*(1-broad)*smooth(camera.aspect,.472,.733)*flight*(1-smooth(age,3.56,4.436))
    const opening=63+7.84*narrow+8.68*phone+moment*(5.77*page+1.38)+broad*(2.03+6.294*flight)
    fov=lerp(opening,53.67+6.23*narrow+6.78*phone,smooth(q,.15,.42))
    const end=smooth(q,.773,.986)
    aim.lerp(after.set(141.19,-1.984,-130.18),end)
    fov=lerp(fov,47+12*narrow,end)+arc*(6.22*narrow+9.66*phone)+8.3*end*phone
    // Leave room for the outer feathers on the two banks of the flight.
    // Smooth the lead over time so a single wingbeat never moves the lens.
    const portrait=1-smooth(camera.aspect,.859,1.485)
    const tall=1-smooth(camera.aspect,.357,.477)
    const takeoff=(.166*portrait+.043*tall)*(1-smooth(age,3.163,4.372))
    const bank=(.041*phone+.074*tall)*smooth(age,5.096,5.778)*(1-smooth(age,8.79,10.93))
    if(takeoff+bank>0)aim.sub(eye).applyAxisAngle(vertical,takeoff+bank).add(eye)
    const tilt=smooth(age,6.97,9.827)
    if(camera.aspect<.519&&tilt>0){
      const angle=2*Math.atan(Math.tan(fov*PI/360)*.519/camera.aspect)
      fov=lerp(fov,angle*180/PI,tilt)
    }
    const alight=smooth(age,13.69,15.03)
    if(alight>0&&camera.aspect<1.73){
      const retreat=(1-smooth(camera.aspect,.962,1.73))*alight
      eye.x-=retreat*(.451+phone*.419)
      aim.z-=retreat*(.284+.224*phone)
      fov+=retreat*3.36
    }
    if(arrival>=0){
      const table=smooth(arrival,0,2.31)
      // The book sits between the reader and the smaller figure on
      // the perch. Keep both silhouettes clear of the page from here.
      const field=Math.max(39.75,2*Math.atan(.425/camera.aspect)*180/PI)
      slide(table,139.194,-.442,-133.364,141.164,-2.128,-130.821,field)
      revealBook(p.turnage)
    }
  }

  function update(dt,t,h) {
    if(!p.active){weight=0;previous=false;fade=99;return}
    const narrow=1-smooth(camera.aspect,.592,1.137)
    const phone=1-smooth(camera.aspect,.43,.751)
    if(previous&&p.free!==free){
      recall.copy(camera.position)
      camera.getWorldDirection(forward)
      oldTarget.copy(recall).addScaledVector(forward,Math.max(1.52,recall.distanceTo(walk)))
      field=camera.fov
      fade=0
    }
    hide=false
    if(p.free){
      aim.copy(walk);aim.y+=1.53
      const r=p.zoom+5.43, cosine=cos(p.pitch)
      eye.set(aim.x+r*sin(p.orbit)*cosine,aim.y-r*sin(p.pitch)+.34,aim.z+r*cos(p.orbit)*cosine)
      const reach=world.cameraDistance(aim,eye),span=aim.distanceTo(eye)
      if(reach<span)eye.lerp(aim,1.-Math.max(.2,reach)/span)
      fov=49+9.64*narrow+5.23*phone
      weight=.28
    }else{
      staged(t,narrow,phone)
      weight=1
    }
    if(fade<1.14){
      fade+=dt
      const hold=1-smooth(fade,0,p.free?.46:.92)
      eye.lerp(recall,hold)
      aim.lerp(oldTarget,hold)
      fov=lerp(fov,field,hold)
    }
    const delta=offset.subVectors(eye,walk)
    if(Math.hypot(delta.x,delta.z)<.61&&delta.y<2.479)hide=true
    if(hide){
      if(p.hero)p.hero.visible=false
      if(p.shadow)p.shadow.visible=false
    }
    camera.position.copy(eye)
    camera.lookAt(aim)
    p.cameraYaw=atan2(eye.x-aim.x,eye.z-aim.z)
    camera.fov=fov
    camera.updateProjectionMatrix()
    free=p.free
    previous=true
  }
  return {update,get weight(){return weight},reset(){previous=false;fade=99}}
}
