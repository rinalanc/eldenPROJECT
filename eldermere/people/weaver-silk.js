import * as THREE from 'three'
import { Etch, dice, mix, range } from './etch.js'

// Loose stays pinned inside the spring of the arch. Leave the centre
// completely clear for the radial silk rose that answers the bell.
export function stays(parent) {
  const b=new Etch(),rand=dice(813)
  function span(a,c,sag,level,drops=0) {
    const seed=rand()*6.28,dx=c[0]-a[0],dy=c[1]-a[1]
    function point(t) {
      const hang=4*t*(1-t)
      return [mix(a[0],c[0],t),mix(a[1],c[1],t)-hang*sag,mix(a[2],c[2],t)+hang*.31*sag]
    }
    const first=b.c.length
    b.surface(0xffffff,1,17,(u,t)=>{
      const [x,y,z]=point(t)
      const k=dy-4*sag*(1-2*t),q=(2*u-1)*.017/Math.max(.01,Math.hypot(k,dx))
      return [x-k*q,y+dx*q,z]
    },false)
    for(let j=first;j<b.c.length;j+=3) {
      b.c[j]=level
      b.c[j+1]=seed
      b.c[j+2]=b.uv[2*(j/3)+1]
    }
    for(let j=0;j<drops;j++){
      const t=.11+.78*(j+rand())/drops
      const [x,y,z]=point(t),r=.008+.017*rand()
      const start=b.c.length
      b.surface(0xffffff,1,1,(u,v)=>[x+(2*u-1)*r,y+(2*v-1.56)*r*1.49,z+.012],false)
      for(let i=start;i<b.c.length;i+=3) {
        b.c[i]=level
        b.c[i+1]=seed
        b.c[i+2]=t
        b.uv[2*(i/3)]+=2
      }
    }
    return point
  }
  for(const s of [-1,1]) {
    // Follow the two centres of the vault. Tuck the first few centimetres
    // of each thread into a mortar joint, well above the track.
    const seat=a=>[s*(4.111*Math.cos(a)-.334),4.111*Math.sin(a)-9.02,1.947]
    const upper=seat(s<0?1.043:.914),lower=seat(s<0?.221:.354)
    const middle=span(upper,lower,s<0?.251:.163,.889,s<0?6:4)
    const rib=span(middle(9/17),seat(s<0?.693:.769),.081,.674,2)
    span(middle(5/17),rib(11/17),.048,.551)
    span(middle(13/17),rib(11/17),.096,.523,1)
    span(rib(7/17),seat(s<0?.493:.544),.081,.613,2)
    if(s<0)span(middle(3/17),seat(.847),.157,.563,2)
  }
  const tick={value:0},pulse={value:0},fade={value:0}
  const material=new THREE.ShaderMaterial({
    vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,
    uniforms:{tick,pulse,fade},
    vertexShader:`
      uniform float tick,pulse;
      varying vec2 st;
      varying vec3 thread;
      void main(){
        st=uv;
        thread=color;
        vec3 p=position;
        // At a knot, every strand samples the same breeze. Fix the silk
        // to the stone and let the free centre of the little fan stir.
        float phase=1.37*tick+.81*p.x-.673*p.y;
        float gap=4.034-length(vec2(abs(p.x)+.334,p.y+9.02));
        float sag=smoothstep(.013,.611,gap);
        p.z+=sag*(.046*sin(phase)+pulse*.083*sin(phase*7.));
        p.y+=sag*(.011*cos(phase)+pulse*.031*cos(phase*5.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float tick,pulse,fade;
      varying vec2 st;
      varying vec3 thread;
      void main(){
        bool bead=st.x>1.5;
        float v=thread.b;
        vec2 p=2.*(st-(bead?vec2(2.5,.5):vec2(.5)));
        float edge=bead?length(p):abs(p.x);
        float coverage=1.-smoothstep(.27,1.,edge);
        float shine=max(0.,sin(.79*tick+thread.g+4.2*v));
        shine=pow(shine,21.);
        float flash=pow(max(0.,sin(tick*1.91+thread.g+15.*v)),44.);
        float spark=.13+.14*shine+.07*flash+pulse*(.09+.17*flash);
        if(bead)spark+=.12+.17*shine+.12*flash;
        vec3 tint=mix(vec3(.31,.414,.254),vec3(.991,.851,.554),.64*shine+.21*flash);
        gl_FragColor=vec4(tint,coverage*spark*fade*thread.r);
        #include <colorspace_fragment>
      }`
  })
  // The strands are single ribbons. Rendering their back faces in a
  // second pass would double the width when they cross.
  material.forceSinglePass=true
  const net=b.mount(parent,material,'Dew on the gate stays',false)
  net.renderOrder=2
  return (t,d,ring)=>{
    net.visible=d<47
    tick.value=t
    pulse.value=range(ring,.107,.467)*(1-range(ring,.518,1.229))
    fade.value=range(d,47,21)*(.854-.482*range(ring,.547,.933)*(1-range(ring,1.697,2.616)))
  }
}
