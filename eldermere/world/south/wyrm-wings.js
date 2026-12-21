import { Etch, range, clamp, mix, spline, spur, horn, flesh, dice, engrave,
  plum, claret, crimson, madder, fire, forge, oldGold, ivory } from './wyrm-etch.js'
import { shapes } from '../../people/etch.js'

const {sin,cos,PI,abs,atan2,floor}=Math
const shoulder=[-1.342,13.12,3.27]
const wrist=[-9.287,27.635,8.351]
// Bat metacarpals descend from a single carpus. Between the crooked
// fingertips the membrane is under tension, pulling the hem into scallops.
const near=[
  [wrist,[-13.97,29.31,9.57],[-18.564,29.88,10.99],[-23.787,27.04,12.85],[-28.78,21.48,15.4],[-30.24,14.476,17.091]],
  [wrist,[-13.49,27.168,9.044],[-18.417,24.91,10.1],[-22.79,20.405,11.812],[-24.12,15.372,13.211],[-24.35,10.053,14.19]],
  [wrist,[-11.889,25.73,9.027],[-14.981,22.72,10.16],[-16.557,18.114,11.53],[-17.14,13.487,12.431],[-17.61,7.338,13.47]],
  [wrist,[-9.77,24.08,8.1],[-10.073,20.31,9.153],[-9.721,16.149,9.816],[-9.51,12.421,10.361],[-10.85,8.761,11.263]],
  [wrist,[-6.298,24.184,7.329],[-3.441,20.815,6.357],[-2.18,18.651,5.394],[-2.697,15.981,4.286],shoulder]
]
const farPalm=[10.227,22.58,16.861]
const far=[
  [farPalm,[13.47,23.6,16.91],[16.297,22.87,16.85],[19.481,20.054,16.147],[21.832,16.179,15.636],[22.242,10.645,15.35]],
  [farPalm,[12.84,21.292,16.99],[15.113,18.837,16.73],[17.143,15.083,16.562],[17.713,11.279,16.195],[18.374,7.49,15.924]],
  [farPalm,[11.51,20.24,17.119],[12.527,17.454,17.78],[12.911,13.616,18],[13.372,10.278,17.492],[13.845,5.242,16.451]],
  [farPalm,[9.435,19.09,17.791],[8.892,16.406,17.93],[8.526,13.211,17.418],[8.971,9.67,17.167],[9.509,6.81,16.89]],
  [farPalm,[6.711,20.711,18.394],[2.179,19.216,17.844],[-1.281,18.034,15.341],[-2.413,16.776,11.21],[-2.283,13.674,6.203]]
]
// Fine vessels are engraved on the same chart as the skin. A detached
// thread can never bridge a tear, even at the height of a wingbeat.
function veins(material) {
  return engrave(material,'pinion',`
    vec2 uvWing=vGouge;
    vec2 noiseUV=.0083*vPlate.xy+.0046*vPlate.z;
    float tooth=texture2D(inkPlate,noiseUV).a-.5;
    float v=uvWing.y;
    float strand=uvWing.x+.017*sin(18.2*v+8.7*uvWing.x)+.007*tooth;
    float sweep=3.87*strand+.081*sin(7.3*v+3.43*strand)+.16;
    float midrib=fract(sweep)-.5;
    float stepSize=max(.0001,fwidth(sweep));
    float line=1.-smoothstep(.003,.016+stepSize,abs(midrib));
    float edgeLight=1.-smoothstep(.002,.012+stepSize,abs(midrib-.021));
    float fork=fract(4.3*v+.481*floor(sweep)+.04*tooth);
    float branch=1.-smoothstep(.001,.014+stepSize,abs(abs(midrib)-.526*fork));
    float fade=smoothstep(.066,.334,v)*(1.-smoothstep(.63,.971,v));
    fade*=1.-smoothstep(.025,.149,stepSize);
    float veins=fade*(.743*line+.49*branch*(1.-smoothstep(.217,.64,fork)));
    float thin=sin(3.141593*uvWing.x)*smoothstep(.072,.517,v);
    float strain=carve(strand+.009*sin(11.1*v),.29,.281,.093*tooth);
    float hem=1.-smoothstep(.002,.011+fwidth(v),abs(v-.984+.006*tooth));
    float light=smoothstep(.004,.217,outgoingLight.r);
    outgoingLight*=1.-.437*veins-.157*strain*thin;
    outgoingLight+=vec3(.33,.043,.018)*(.36+.64*light)*(
      thin*(.149+.21*tooth+.092*(1.-strain))+.677*edgeLight*fade+.273*hem);
  `)
}
function pinion(work,front) {
  const b=new Etch(),mem=new Etch(),rand=dice(front?2212:8072)
  const fingers=front?near:far,palm=fingers[0][0],s=front?-1:1
  const breakage=front?[[.239,.712,.048,.109],[1.527,.853,.074,.043],[1.301,.692,.038,.053],
    [2.472,.902,.131,.068],[2.657,.76,.053,.041],[2.475,.694,.047,.084],[3.379,.623,.043,.046]]:
    [[.488,.861,.048,.053],[1.671,.708,.084,.069],[2.662,.69,.052,.064]]
  for(let j=0;j<4;j++) {
    const rib=fingers[j].map((p,i)=>[...p,[.76,.431,.342,.256,.191,.016][i]*(j?.711:1)])
    // Raised knuckles and bony battens, with hooked nails at the ends.
    const n=24,m=25
    flesh(b,rib.map(([x,y,z,r])=>[x,y,z,r,.861,1]),j?madder:crimson,j?8:11,m)
    for(let i=1;i<5;i++) {
      const [x,y,z,r]=rib[i]
      const q=r*(i%2===0?1.37:1.19)
      b.oval(j?plum:claret,x,y,z,q,q*1.196,q*.972,7,4,.211,-.153*s)
      if(j===0||i===4)spur(b,[[x,y,z,.967],[x+s*q,y+q*.45,z-q*.48,.821],
        [x+s*q*1.927,y+q*.446,z-q*.829,.347],[x+s*q*2.93,y+q*.143,z-q*1.112,.011]],q*.62,forge,oldGold,5,5)
    }
    const [x,y,z]=rib[5]
    spur(b,[[x,y+.641,z,.698],[x,y+.106,z,.91],[x+s*.19,y-.554,z-.268,.521],[x+s*.026,y-1.09,z-.564,.011]],.199,claret,ivory,5,6)
    const a=fingers[j],c=fingers[j+1]
    const shreds=Array.from({length:5},()=>[.116+rand()*.775,.018+rand()*.066,.218+rand()*.97])
    function web(u,v) {
      const arc=sin(PI*u),elastic=v*v*v*(2.619-1.619*v)*(front?1:.762),crease=sin(PI*v)
      const A=spline(a,v),B=spline(c,v)
      let tear=0
      for(const [m,w,d] of shreds)tear+=d*clamp(1-abs(u-m)/w)**2
      const scallop=elastic*(arc*(j===0?4.33:j===3?2.761:3.606)+tear*(front?.977:.623))
      const folds=.129*sin(13.841*u+4.134*v+j)+.066*sin(24.5*u+3*v)
      const pleat=.213*sin(18.81*u+.33*sin(11*v))+.092*cos(34*u-2.3*v)
      const thin=.68+.391*arc+.176*pleat+.117*sin(6*v)+.739*folds
      return [mix(A[0],B[0],u)-s*scallop*(.12+.243*(1-j/3)),mix(A[1],B[1],u)+scallop,
        mix(A[2],B[2],u)+arc*folds*v-arc*(.611+1.107*crease+pleat)*v**.71,thin]
    }
    // Aged, torn web. Keep holes in the index buffer so that light, shadow,
    // side views and the underside all see the same places through it.
    const from=mem.i.length
    mem.surface((u,v)=>v>.963?plum:j===3?0x991a28:0xbf2932,n,m,(u,v)=>{
      const p=web(u,v)
      const shell=.721+.259*sin(PI*u)+.21*abs(sin(3.513*u+2.679*v+j))
      p[3]*=shell*(.758+.242*range(v,.026,.383))
      return p
    },false,false,front)
    const tris=mem.i.splice(from)
    const kept=new Set(),scars=new Map()
    for(let k=0;k<tris.length;k+=6) {
      const cell=k/6,u=(cell%n+.5)/n,v=(floor(cell/n)+.5)/m
      const torn=breakage.find(([a,c,w,h])=>((j+u-a)/w)**2+((v-c)/h)**2<1)
      for(let index=k;index<k+6;index++){
        const id=tris[index]
        if(torn)scars.set(id,torn)
        else {kept.add(id);mem.i.push(id)}
      }
    }
    for(const [id,[a,c,w,h]] of scars)if(kept.has(id)){
      const u=mem.uv[id*2],v=mem.uv[id*2+1]
      const angle=atan2((v-c)/h,(j+u-a)/w)
      const k=1+.119*sin(3*angle+j)-.057*cos(7*angle+c)
      const x=mix(u,a-j+w*k*(cos(angle)+.213*sin(angle)),.589)
      const y=mix(v,c+sin(angle)*h*k,.589)
      const p=web(x,y)
      const at=id*3
      mem.p[at]=p[0];mem.p[at+1]=p[1];mem.p[at+2]=p[2]-.061*cos(angle)
      mem.uv[id*2]=x;mem.uv[id*2+1]=y
      mem.c[at]*=.581;mem.c[at+1]*=1.174;mem.c[at+2]*=.716
    }
  }
  const arm=fingers.at(-1).slice().reverse()
  const wingBone=arm.map(([x,y,z],j)=>[x,y,z,[.896,1.042,.752,.571,.492,.681][j],.899,1])
  flesh(b,wingBone,crimson,15,32)
  const band=(u,s,offset)=>Array.from({length:7},(_,i)=>{
    const v=i/6,[x,y,z,r]=spline(wingBone,u+v*s)
    return [x+r*offset,y+.239*r,z-.733*r,.03+.91*sin(PI*v)]
  })
  for(const [i,c] of [[-.391,fire],[.142,madder],[.56,oldGold]])b.line(c,band(0,.619,i),.121,6,11)
  const [x,y,z]=palm
  b.oval(madder,x,y,z,.857,.979,.731,13,8,0,.23*s)
  // The thumb stands clear of the wing against the silver sky.
  const scale=front?1:.743
  const hook=[[.206,.019,.193,.896],[.272,.947,-.111,.948],[.158,2.086,-.397,.798],
    [-.411,3.116,-.682,.529],[-1.387,3.859,-.947,.312],[-2.479,4.135,-1.134,.118],[-3.319,3.853,-1.14,.012]]
  const nail=hook.map(([dx,dy,dz,r])=>[x+dx*s*scale,y+dy*scale,z+dz*scale,r])
  horn(b,nail,.72*scale,12,33,.908,true)
  for(let j=0;j<4;j++) {
    const p=spline(nail,j*.069+.087)
    spur(b,[[...p.slice(0,3),1],[p[0]+s*.76,p[1]+.561,p[2],.53],[p[0]+s*1.451,p[1]+.923,p[2],.013]],.286,plum,oldGold,5,5)
  }
  const attach=(mesh)=>{
    const lever=x=>range(s*x,2.3,front?30:22)
    const rise=(x,y,z)=>range(y,13,29)
    const span=(x,y,z)=>rise(x,y,z)+.742*lever(x)
    return shapes(mesh,
      (x,y,z)=>[.739*s*rise(x,y,z),1.517*span(x,y,z),-1.334*span(x,y,z)],
      (x,y,z)=>[s*(.383*lever(x)-.415*rise(x,y,z)),1.681*lever(x),-1.621*lever(x)],
      (x,y,z)=>[0,range(y,12.1,15.4)*.134,.256*sin(x+z)*lever(x)])
  }
  const name=front?'Near':'Folded'
  const frame=attach(work.mount(b,work.hide,name+' carpus',503))
  const sail=attach(work.mount(mem,veins(work.membrane),name+' pinion',503))
  return (time,breath,age)=>{
    const q=front?age:age-.379
    const beat=range(q,.289,1.67)*range(q,4.96,2.244)
    const reflex=range(q,.789,2.16)*range(q,5.77,3.874)
    const settle=Math.exp(-((q-5.777)**2)*.73)*sin(3.46*(q-4.643))
    frame[0]=sail[0]=beat+.117*breath+.096*settle
    frame[1]=sail[1]=reflex-.437*beat+.151*sin(.749*time+s)+.144*settle
    frame[2]=sail[2]=breath+.211*sin(.946*time)+.439*beat
  }
}
export function wings(work){
  const a=pinion(work,true),b=pinion(work,false)
  return (t,breath,age)=>{a(t,breath,age);b(t,breath,age)}
}
