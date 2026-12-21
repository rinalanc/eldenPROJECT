import * as THREE from 'three';
import {Carving,glaze} from '../carve.js';
import {PI,TAU,noise,random,smooth} from '../land.js';
import {stone,section} from './king-stone.js';

const {cos,sin,max,pow}=Math;
const brass=0xb48548,gilt=0xe8b664,iron=0x53442f,amber=0x9e5931,verdigris=0x376357;
const n=11,gap=TAU/n;
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const spring=a=>4.177+.153*cos(a*2)-.063*cos(a*5+.04)-.268*cos(a*11);
export function girdle(a,y,r) {
  const lift=max(0,y-5.42);
  const width=8.113+r+.127*lift+.0093*lift*lift;
  const w=9.239+r+.109*lift+.0073*lift*lift;
  return stone(width*sin(a),y,w*cos(a)-1.161);
}

function rim(main,trim,pins) {
  // Cast edge rolled back over the hair. The relief follows the actual
  // oval of the brow instead of revolving round a straight cylinder.
  const tiers=[[-.137,-1.017,.46],[-.124,.251,.619],[.011,.39,.819],[.188,.386,1.218],[.261,.187,.719],
    [.422,.127,.713],[1.597,.137,.876],[1.734,.33,1.194],[1.917,.311,1.043],[2.071,.07,.762],
    [2.034,-1.127,.419],[-.137,-1.015,.291]];
  main.surface(brass,n*10,tiers.length-1,(u,v,i,j)=>{
    const a=u*TAU,[h,d,w]=tiers[j],y=spring(a)+h;
    const k=noise(i*.24,j*.19,812),m=noise(i*.386,j*.447,2358);
    return [...girdle(a,y,d+.081*(m-.56)),w*(.548+.609*m),u*18,v,
      glaze(j===5||j===6?iron:brass,verdigris,smooth(.32,.824,k))];
  });
  for(const [h,d,w] of [[.324,.251,.061],[1.592,.213,.051],[1.975,.239,.047]]) {
    trim.tube(curve(n*10,u=>[...girdle(u*TAU,spring(u*TAU)+h,d),w,.76+.17*sin(4.139*u)]),gilt,5);
  }
  for(let i=0;i<n;i++){
    const a=i*gap;
    for(const s of [-1,1]) {
      for(const j of [0,1]){
        const points=curve(11,u=>{
          const t=a+gap*(.081+.838*u),h=spring(t)+.976+s*(.403*cos(PI*2*u)+.117*j);
          return [...girdle(t,h,.201+.059*sin(PI*4*u+s*.3)),.033+.016*(1-j),.82+.332*u];
        });
        pins.tube(points,j?verdigris:gilt,4);
      }
    }
    for(const v of [0,.5]) {
      const p=(a+gap*v),h=spring(p)+.994;
      trim.tube(curve(12,u=>[...girdle(p+.061*sin(TAU*u),h+.56*cos(TAU*u),.308),.101,.9+.273*sin(5.13*u)]),brass,5);
      const enamel=v?0x7c231b:0x335552;
      main.surface(enamel,8,3,(u,v,j,k)=>{
        const r=[1.19,1,.648,.012][k];
        const glint=k===2?max(0,cos(TAU*u+.77))**4:0;
        return [...girdle(p+.051*sin(TAU*u)*r,h+.498*cos(TAU*u)*r,.098+.451*v),
          .48+.686*v+.2*sin(4.146*j)+.48*glint,u,v,glaze(enamel,0xd5aa61,.676*glint)];
      });
    }
  }
}

const blade=[
  [0,2.286,.494,.81],[.064,1.68,.367,.647],[.149,1.311,.41,.762],[.261,1.408,.363,.928],
  [.366,1.156,.344,.713],[.506,.579,.347,.861],[.631,.386,.273,.921],[.72,.458,.242,.783],
  [.77,.539,.273,1.067],[.832,.349,.224,.891],[.989,.065,.039,.833],[1,.021,.011,.741]
];
function points(main,trim,pins,r,glints) {
  const lengths=[10.284,6.392,7.525,2.467,6.033,4.98,5.377,4.21,6.215,4.926,6.17];
  for(let j=0;j<n;j++){
    const a=gap*j,broken=j===3||j===9,front=cos(a)>.1,hero=j===0;
    const peak=lengths[j],lo=spring(a)+1.533;
    const lean=r(-.361,.389),bend=r(.191,.783);
    const p=(t,u,d=0)=>{
      const off=u+t*t*lean,corrode=.054*sin(t*17.39+j*2.74);
      return girdle(a+off/(8.69+1.26*t),lo+peak*t,corrode+d+bend*t*t);
    };
    // A rolled gothic blade on each side of the pierced lancet. The
    // roots meet behind the lozenge. At the top both sides share a point.
    const hole=t=>t>.051&&t<.473?pow(max(0,sin((t-.051)*PI/.422)),.734)*.582:0;
    for(const side of [-1,1]) {
      const length=broken?11:front?16:12;
      const spire=(k,inner,depth=0)=>{
        const t=broken?k*.529:k;
        const [w,d,b]=section(blade,t);
        // At the end of a lancet both halves meet on its axis.
        // Crossing that axis leaves a pair of overlapping metal faces.
        const move=side*(w*(1-inner)+inner*max(0,hole(t)-.051));
        const dx=broken?.116*side*inner*k**7:0;
        const q=p(t+dx,move,d*depth);
        return [...q,b*(.807+.218*depth)];
      };
      const border=[[0,-1],[0,.36],[.19,.56],[.596,.949],[.94,.64],[1,.059],[1,-.971],[0,-1]];
      main.surface(brass,border.length-1,length,(u,v,i,j)=>{
        const [inner,depth]=border[i],b=spire(v,inner,depth);
        const k=.5+.28*cos(v*8.13+j*.014)+.23*sin(i*3.51+j*.821);
        const bevel=i===3?1.168:i===1?.824:.982;
        const gold=glaze(i>4?iron:brass,verdigris,smooth(.39,.813,k));
        return [...b.slice(0,3),b[3]*bevel,u,v,gold];
      },side>0);
      trim.tube(curve(length,f=>{
        const [x,y,z,b]=spire(f,.102,.612);
        return [x,y,z,(hero?.081:.063)*(1-.78*f**3),b*(hero?1.241:1.091)];
      }),gilt,front?5:4);
      if(front){
        const ridge=curve(length,f=>{
          const [x,y,z,b]=spire(f,.679,1.01);
          return [x,y,z,.042*(1-.896*f**3),b*1.19];
        });
        pins.tube(ridge,gilt,4);
        glints.tube(ridge.map(([x,y,z,w])=>[x,y,z-w*.83,w*1.516]),gilt,4,1,
          (p,a,j)=>[...p.slice(0,4),16+a/TAU*.85,j/length]);
      }
      // Hooked lobes branch off the middle of each spear, like curled
      // leaves of acanthus. The broken points retain only their roots.
      if(!broken){
        const origin=p(.288,0),outer=p(.288,0,1);
        const dir=outer.map((v,j)=>v-origin[j]);
        const shoot=curve(16,f=>{
          const t=.288+.311*f+.023*sin(f*TAU);
          const w=1.01+.661*sin(PI*f*.931)+.579*f+.063*cos(PI*f);
          return [...p(t,side*w,.191-.386*f),.019+.247*(1-f)+.154*bell(f),.963+.121*sin(f*4.429),.813];
        });
        // Roll the front edge into the broad root of the blade. The
        // ridge takes light continuously around the hooked silhouette.
        main.tube(shoot,brass,7,1,(q,t,j)=>{
          const [x,y,z,w]=shoot[j];
          const turn=((q[0]-x)*dir[0]+(q[1]-y)*dir[1]+(q[2]-z)*dir[2])/w;
          return [...q,glaze(iron,gilt,smooth(-.49,.991,turn))];
        });
        pins.tube(curve(12,f=>{
          const b=.918+.39*f,t=.135+.227*f;
          return [...p(t,side*(b+.832*cos(PI*(f-.18))),.263),.031+.113*sin(PI*f),.891];
        }),gilt,4);
        const tendril=curve(17,f=>{
          const q=f*PI*2.03,rad=.636-.477*f;
          const shift=1.691+rad*sin(q-.43)-.527*(1-f)**5;
          return [...p(.325+rad*cos(q-.43)/peak,side*shift,.283),.091*(1-.514*f),.713+.253*cos(q)];
        });
        trim.tube(tendril,brass,front?5:4);
      }
    }
    // A suspended tear sits at the foot of each window on a gold pin.
    if(!broken){
      const v=hero?.82:.588,t=.195;
      const jewel=(a,w,d,h=1)=>p(t+(cos(a)*v*h-.07)/peak,
        w*sin(a)*(hero?.943-.39*cos(a):.893-.123*cos(a)),d);
      main.rod(p(.45,0,.0),p(.243,0,.0),.061,iron,5);
      trim.tube(curve(14,u=>[...jewel(TAU*u,.437,.137),.076,1.19]),gilt,5);
      if(front) {
        glints.surface(gilt,12,4,(u,v)=>[
          ...jewel(TAU*u,.461*(1-v),.269+.178*v,1-v),1,18+.81*u,v]);
      }
      const crystal=hero?0x429783:0x7c251c;
      main.surface(crystal,hero?12:9,3,(u,v,i,j)=>{
        const d=[-.28,-.03,.303,.331][j];
        const radius=[.01,.477,.221,.019][j];
        const [x,y,z]=jewel(TAU*u,radius,d,radius/.477);
        const cut=j===2?max(0,cos(TAU*u+.94))**4:0;
        const hue=glaze(crystal,hero?0xd5edc9:0xcf8844,cut*.796);
        return [x,y,z,.617+.647*v+.264*cos(i*8.131)+.44*cut,u,v,hue];
      });
      if(hero){
        // Two chased rails grow from the setting into the central blade.
        // They turn back on themselves to leave the pierced core open.
        for(const s of [-1,1]){
          trim.tube(curve(21,u=>{
            const width=.123+.24*sin(PI*u)+.106*cos(PI*3*u);
            return [...p(.481+.243*u,s*width,.294+.051*cos(PI*u)),.027+.039*sin(PI*u),1.03];
          }),gilt,5);
        }
        trim.tube(curve(10,u=>{
          const angle=TAU*u;
          return [...p(.554+.039*cos(angle),.119*sin(angle),.367),.031,.993];
        }),brass,4);
      }
      if(front){
        trim.tube(curve(10,u=>[...p(.69+.151*u,.309*sin(TAU*u),.222),.052,.788]),verdigris,4);
      }
    }
  }
}
function bell(u) {return Math.exp(-((u-.734)**2)*42)}

export function diadem({studio},glints) {
  const main=new Carving(),trim=new Carving(),pins=new Carving();
  const rng=random(77851);
  rim(main,trim,pins);
  points(main,trim,pins,rng,glints);
  const bronze=studio.material('king · patina',{kind:'gold',side:THREE.DoubleSide,hatch:.973});
  studio.mount(main,bronze,'The Weeping King · the pierced diadem',489,true);
  studio.mount(trim,'gold','The Weeping King · hammered borders',177,false);
  studio.mount(pins,'gold','The Weeping King · wire and tendrils',83,false);
}
