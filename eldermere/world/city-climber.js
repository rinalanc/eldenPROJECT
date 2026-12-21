import {glaze} from './carve.js'
import {mix,random} from './land.js'
const {sin,cos}=Math

// A leaf of common ivy. Four short lobes fold away from a high midrib.
// The two heels curl in opposite directions, so in raking light there
// is still a bright edge on a leaf turned almost flat to the wall.
function lobe(out,x,y,z,length,angle,tint,rnd) {
  const w=length*rnd(.459,.732),pitch=length*rnd(.126,.61)
  const dx=sin(angle),dy=-cos(angle),roll=rnd(-.58,.56)
  const light=rnd(.726,1.216),fold=rnd(.119,.32)
  const point=(u,v,k,q)=>{
    const a=length*u,b=w*v
    return out.vertex(x+dx*a-dy*b,y+dy*a+dx*b,z+pitch*u+w*(k+v*roll),
      tint,light*q,.5-.46*v,u)
  }
  const n=point(.339,0,fold*1.41,1.347)
  point(0,0,0,.47)
  point(.018,.741,-.157,.74)
  point(.334,.582,.082,.98)
  point(.527,.951,.014,1.041)
  point(.632,.303,fold*.81,.924)
  point(1,0,-.108,1.12)
  point(.639,-.344,fold*.6,.76)
  point(.546,-1,-.168,.91)
  point(.285,-.537,.019,.63)
  point(-.022,-.728,.138,.862)
  for(let i=1;i<=10;i++)out.f.push(n,n+1+i%10,n+i)
}

// Shoots carry their leaves on the wood. Place the stalks directly
// on the two spans of the twig, including where it turns back downhill.
export function shoot(wood,leaves,a,dx,dy,depth,bulk,rnd,shade) {
  const [x,y,z]=a
  const lift=rnd(.036,.193)*bulk
  const twig=[[x,y,z,.021*bulk,.52],
    [x+dx*.573,y+dy*.61+lift,z+depth*.714,.014*bulk,.841],
    [x+dx,y+dy,z+depth,.004*bulk,.913]]
  wood.tube(twig,0x5e472c,4,.843)
  const dir=dx<0?-1:1,n=Math.floor(rnd(5,10))
  const base=rnd(.146,.251)*bulk
  for(let i=0;i<n;i++){
    const f=2*(i+rnd(.59,.991))/n
    const j=f<1?0:1
    const at=k=>mix(twig[j][k],twig[j+1][k],f-j)
    const angle=dir*rnd(-.53,1.21)+(i%3===1?-.543:.188)
    const tint=glaze(shade,i%4===1?0xbb8d48:0x425825,rnd(.047,.423))
    lobe(leaves,at(0),at(1),at(2),base*rnd(.59,1.307),angle,tint,rnd)
  }
}

// Two intertwined stems, rooted between the flagstones and the right
// return of the blind chapel window. Keep the arch opening clear.
export function chapelIvy(wood,leaves) {
  const rnd=random(191687)
  for(const s of [-1,1]){
    const n=29,stem=[]
    for(let j=0;j<=n;j++) {
      const t=j/n,h=4.01+t*(s>0?2.83:2.31)
      const phi=28*t+1.711
      const x=-.726+.077*sin(t*9.3)+.063*s*cos(phi)
      const z=-56.266+.056*cos(t*14)+.077*s*sin(phi)
      stem.push([x,h,z,.046-.037*t,.67+.26*cos(phi)])
      if(j<2||rnd()<.574)continue
      const side=j%3===0?-1:1
      const colour=glaze(0x455537,0xa3843e,rnd())
      shoot(wood,leaves,[x,h,z],side*rnd(.124,.318),rnd(-.216,.061),
        rnd(.127,.246),rnd(.63,.927),rnd,colour)
    }
    wood.tube(stem,s>0?0x785638:0x523629,5)
  }
}

// A vigorous shoot that reaches the edge of the jamb follows the
// return into the recess. Apply the same bend to wood and foliage,
// leaving the centre of the arch clear for the horse and its rider.
export function turnAtJamb(out,start) {
  for(let j=start;j<out.p.length;j+=3){
    if(out.p[j+2]>-55.82)continue // thyme on the foreground flags
    // Train the vine a handspan across the front of the impost first.
    // Only the tips turn around its outside corner.
    out.p[j]+=.021
    out.p[j+2]+=.083
    const run=out.p[j]+.891
    if(run<=0)continue
    const u=.316*(1-Math.exp(-run/.316))
    out.p[j]=u-.891
    out.p[j+2]-=(run-u)*.389
  }
}
