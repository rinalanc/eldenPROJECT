import {glaze} from '../carve.js';
import {rounded,skinPoint} from '../heartwood.js';
import {PI,TAU,random,smooth} from '../land.js';

const {sin,cos,pow,hypot}=Math;
const soot=0x281e21,woodcut=0x795035,honey=0xd9934e;
const bell=x=>Math.exp(-x*x);

// The live cambium of the two trunks turns towards the broken sky. The
// lowest sections stay within the old root collars. Above them the thicker
// leader bends across the crown and winds out along the broken bough.
export function heartwood(wood,grain,ivy) {
  const rand=random(844325);
  function turn(path,n,steps,count,twist,seed,root=false) {
    const spine=rounded(path,steps),m=spine.length-1,first=wood.count;
    const accent=n>16;
    wood.tube(spine,woodcut,n,1,(p,a,i)=>{
      const [x,y,z,r]=spine[i],t=i/m;
      const angle=a+twist*t+.147*sin(9*t+seed)+.116*sin(t*4.78+a*2);
      const buttress=sin(3*angle+seed+.41*sin(7*t))+.37*sin(6*angle-5*t);
      const ridge=sin(9*angle-2.3*t)+.51*cos(13*angle+seed+5.27*t);
      const valley=bell((ridge+.847)*2.37);
      const knot=sin(4*angle+11*t+seed)*cos(7*angle-6*t);
      const scale=1+.081*buttress+.048*ridge-.042*valley+.036*knot;
      p[0]=x+(p[0]-x)*scale;p[1]=y+(p[1]-y)*scale;p[2]=z+(p[2]-z)*scale;
      // Blend into the collision collar below the rider's head. The
      // remaining hand's breadth here allows for raised moss and knots.
      if(!root&&p[1]<5.68){
        const cx=x>0?5.74:-5.65,cz=x>0?5.34:5.53;
        const dx=p[0]-cx,dz=p[2]-cz,d=hypot(dx,dz);
        if(d>2.74) {
          const neck=2.74+.33*Math.tanh((d-2.74)/.33);
          const relief=1-(1-neck/d)*smooth(5.68,3.59,p[1]);
          p[0]=cx+dx*relief;p[2]=cz+dz*relief;
        }
      }
      const lit=smooth(11.8,3.6,hypot(p[0],p[1]-4.18,p[2]-1.4));
      const upward=(p[1]-y)/r,side=(p[2]-z)/r;
      const lichen=smooth(.26,1.12,upward+.27*buttress+.15*knot);
      const raised=smooth(-.13,1.18,.59*ridge+.43*buttress+.23*knot);
      const bark=glaze(0x4a3430,0xa56739,.119+.354*raised+.312*lit);
      p[6]=glaze(glaze(bark,honey,.24*lit),0x697137,.69*lichen);
      p[3]=Math.max(.098,.673+.23*ridge+.276*buttress-.129*valley+.114*knot
        +.17*upward-.09*side+.51*lit+.199*raised)*smooth(-.63,.52,p[1]);
      p[4]=angle/TAU;p[5]*=.231;
      return p;
    });
    // Follow the transported section of the trunk. A split can terminate
    // at a knot and reappear to one side, without floating clear of the bark.
    const surface=(u,v,h=0)=>{
      const p=skinPoint(wood,first,n,m,u,v);
      if(h!==0) {
        const k=Math.min(m-1,Math.floor(v*m)),f=m*v-k;
        const a=spine[k],b=spine[k+1];
        const dx=p[0]-a[0]-f*(b[0]-a[0]),dy=p[1]-a[1]-f*(b[1]-a[1]),dz=p[2]-a[2]-f*(b[2]-a[2]);
        const inv=h/(hypot(dx,dy,dz)||1);
        p[0]+=dx*inv;p[1]+=dy*inv;p[2]+=dz*inv;
      }
      return p;
    };
    for(let k=0;k<count;k++){
      const phase=rand(0,TAU),u=(k+rand(-.337,.33))/count;
      const begin=rand(.027,.34),end=rand(.64,.981);
      const bold=k%5===1,steps=accent?32:17;
      const line=[],scar=[];
      for(let i=0;i<=steps;i++){
        const t=i/steps,v=begin+(end-begin)*t;
        const q=u-(twist*v+.148*sin(9*v+seed))/TAU+.011*sin(9*t+phase)+.0037*sin(18.3*t-phase);
        const r=spine[Math.round(v*m)][3],f=.019+.97*pow(sin(t*PI),.736);
        const width=(bold?.092:.038)*r*f*(.86+.247*sin(11*t+phase));
        line.push([...surface(q,v,-.21*width),width,.703+.23*sin(12*v+phase)]);
        if(bold)scar.push([...surface(q+.012,v,.09*width),width*.417,.68+.24*sin(11*t)]);
      }
      grain.tube(line,bold?0x996842:k%3?0x543625:soot,bold?6:4);
      if(bold)grain.tube(scar,0x3b2a23,4);
    }
    return surface;
  }

  const west=turn([
    [6.42,.36,4.21,1.04],[6.81,2.61,3.92,1.32],[6.27,4.37,3.19,1.458],
    [5.77,5.93,2.27,1.394],[4.55,7.29,2.17,1.153],[4.06,9.428,1.69,1.003],
    [2.64,10.87,1.38,1.09],[.73,11.6,1.71,1.118],[-1.421,13.46,2.017,.929],
    [-3.41,14.813,2.467,.839],[-5.152,16.319,2.54,.765],[-7.32,16.41,2.13,.683],
    [-8.524,17.197,1.955,.545],[-9.816,19.493,1.817,.381],
    [-12.41,20.467,2.47,.227],[-15.819,20.71,3.41,.048]
  ],28,4,14,2.18,.417);
  const east=turn([
    [-6.19,.26,4.072,1.189],[-6.97,2.299,3.796,1.157],[-6.52,3.87,3.272,1.342],
    [-5.542,5.36,2.55,1.209],[-5.977,7.15,2.549,1.172],[-5.032,9.343,2.99,1.026],
    [-4.887,11.139,3.671,.894],[-3.112,12.54,4.78,.73],[-2.03,12.94,5.73,.17]
  ],26,5,11,-1.94,2.18);

  // Crooked lateral forks. A fall in the old limb opens a window above
  // it before the sapling at its end reaches back up towards the light.
  const left=turn([
    [4.82,6.53,3.54,1.233],[6.67,7.72,2.41,1.196],[9.378,8.67,1.617,.872],
    [11.27,10.57,1.799,.767],[13.05,11.419,2.916,.661],[15.69,10.73,2.61,.496],
    [17.18,11.09,2.25,.437],[18.313,12.83,1.724,.308],[20.49,13.13,.787,.202],
    [23.13,12.81,.12,.037]
  ],17,4,6,-1.37,3.48);
  const right=turn([
    [-5.47,6.51,3.87,.968],[-7.19,7.73,1.705,.938],[-8.645,8.22,-.973,.832],
    [-10.299,8.727,-2.02,.742],[-12.719,8.107,-2.601,.549],[-14.489,8.418,-3.161,.424],
    [-16.75,9.951,-3.509,.335],[-17.916,10.214,-3.078,.217],[-19.21,9.78,-2.604,.131],
    [-20.18,9.57,-2.229,.035]
  ],15,4,5,1.77,1.317);
  const leader=turn([
    [3.933,10.46,3.717,1.13],[5.48,12.29,3.247,1.241],[8.736,12.61,2.803,.934],
    [10.317,13.684,2.34,.77],[11.246,15.319,1.189,.758],[12.031,16.3,.164,.487],
    [13.641,16.267,-1.086,.423],[16.18,17.082,-1.724,.268],[18.75,16.927,-1.137,.056]
  ],18,4,6,1.461,.933);
  // A coppiced limb has long grown over the cut. A splinter stands
  // behind the opposite shoulder of the crown.
  const stub=turn([[5.11,7.58,2.397,.842],[5.604,8.287,1.323,.683],
    [5.884,8.698,.519,.437],[6.097,8.949,.291,.382]],19,4,4,.76,1.243);
  const cut=[6.114,8.972,.27],rings=[[.009,.009,.37],[.24,.024,.881],[.319,.026,.521],[.421,.023,.824],
    [.536,.02,.702],[.63,.023,1.03],[.734,.02,.61],[.846,.026,1.203],[.93,.018,.551],[1.059,-.072,.467]];
  grain.surface(0xc48148,23,rings.length-1,(u,v,i,j)=>{
    const a=u*TAU,[w,h,l]=rings[j],p=stub(u,1);
    const x=w*(p[0]-cut[0]),y=w*(p[1]-cut[1]),z=w*(p[2]-cut[2]);
    const split=.72+.247*cos(3*a+2.1*v)+.067*sin(11*a+3*v);
    return [cut[0]+x+.49*h,cut[1]+y+.625*h,cut[2]+z-.609*h,l*split,u,v];
  },true);
  turn([[-5.206,8.521,3.27,.537],[-5.107,9.443,2.911,.448],[-5.47,10.48,2.314,.286],
    [-5.142,11.347,2.086,.217],[-5.407,12.031,1.957,.057]],12,3,4,.924,2.15);

  // A second leader twists out of the left shoulder, across the live
  // seam of the split, then curls round the open side of the crown.
  const bow=turn([
    [6.197,2.17,3.74,1.16],[7.79,4.07,3.616,1.457],[7.15,6.14,2.118,1.274],
    [6.09,7.29,1.723,1.179],[4.92,8.994,.221,1.049],[3.622,10.52,-.188,.964],
    [1.478,11.041,.174,.936],[-.161,12.413,.47,.962],[-1.812,14.52,.738,.747],
    [-3.112,15.473,.411,.857],[-5.48,16.042,.213,.796],[-7.91,17.37,-.264,.61],
    [-8.614,19.27,-.371,.541],[-10.36,20.53,-.913,.392],[-12.13,20.812,-1.947,.264],
    [-14.486,19.968,-2.413,.147],[-17.362,19.748,-2.944,.036]
  ],24,4,11,2.537,3.982);
  // Projecting knuckles in the two exposed root fans. Their free ends
  // flatten into the sod before crossing out of the old root collars.
  const foot=turn([
    [5.697,2.137,3.271,.99],[6.582,1.318,2.527,.646],[7.28,.894,1.997,.464],
    [8.173,.534,1.181,.301],[8.83,.313,.134,.231],[9.203,.184,-1.091,.193],
    [9.735,.065,-2.133,.173],[11.131,.057,-2.679,.117],[12.489,-.137,-2.31,.027]
  ],16,4,5,2.156,4.51,true);
  const heel=turn([
    [-5.878,1.973,3.422,1.016],[-5.385,1.21,2.065,.756],[-5.658,.767,1.179,.456],
    [-6.089,.445,.117,.312],[-5.954,.311,-1.431,.225],[-5.468,.271,-2.43,.196],
    [-5.317,.106,-3.019,.175],[-5.771,.113,-3.699,.119],[-6.836,-.116,-4.017,.035]
  ],16,4,5,1.588,.137,true);

  // Small pools of moss on the sheltered lip of a knot. Shape each
  // stem from the surface it grows on, with the broken curls projecting.
  function knop(at,u,v,w,h,seed){
    const rings=[[.019,.034,.287],[.337,.032,.48],[.536,.063,.703],[.68,.14,1.203],
      [.791,.113,.979],[.867,.078,.772],[1.04,-.028,.349]];
    grain.surface(0x724b2a,26,rings.length-1,(a,b,i,j)=>{
      const [s,d,l]=rings[j],t=TAU*a+.263*sin(TAU*a+seed);
      const x=s*sin(t),y=s*cos(t),k=.91+.146*cos(3*t+seed);
      const p=at(u+w*(x*k+.27*y),v+h*y,d*(.813+.19*cos(seed+2*t)));
      return [...p,l*(.866+.227*cos(t)),a,b,j===3?0xaa743a:0x584024];
    });
  }
  knop(west,.237,.153,.066,.038,1.68);
  knop(west,.334,.369,.07,.039,.187);
  knop(east,.259,.248,.073,.056,2.084);
  knop(east,.377,.561,.059,.069,.713);
  knop(bow,.224,.202,.076,.037,2.473);
  knop(bow,.183,.427,.066,.032,1.777);
  knop(foot,.191,.316,.116,.054,.188);
  knop(heel,.181,.422,.124,.061,1.703);
  // In the lee of the crown the moss hangs over the upper edge of the
  // wood. Find the bevel facing the sky and the open court on each limb.
  function moss(at,t,length,width,seed) {
    let axis=0,best=-Infinity;
    for(let i=0;i<48;i++){
      const u=i/48,p=at(u,t),q=at(u,t,.1);
      const d=.81*(q[1]-p[1])-.92*(q[2]-p[2]);
      if(d>best){axis=u;best=d;}
    }
    const a=at(axis-width,t),b=at(axis+width,t);
    const edge=a[2]<b[2]?-1:1;
    const project=(u,v,d)=>at(axis+width*(u+.116*sin(4*v+seed)),t+v*length,d);
    grain.surface(0x68652e,7,12,(u,v)=>{
      const x=u*2-1,y=v*2-1;
      const fold=sin(27*v+seed+3*u)+.53*cos(19*v-17*u+seed);
      const thick=sin(PI*u)*sin(PI*v);
      const p=project(x,y,-.046+(.189+.041*fold)*thick);
      const glow=.42+thick*(.717+.178*fold-.131*x*edge);
      return [...p,glow,u,v,glaze(0x4d5128,0x95903e,thick*.681)];
    });
    for(let j=0;j<9;j++){
      const v=(j+rand(.12,.87))/9*1.48-.74;
      const x=edge*rand(.379,.681);
      const [a,b,c]=project(x,v,.029),tip=rand(.114,.443)*(1-.41*v*v);
      const w=rand(.023,.071),lean=rand(-.109,.093);
      const [p,q,z]=project(x+.168*edge,v,.121);
      grain.tube([[a,b,c,w*.62,.44],[p,q,z,w,.946],
        [p+lean*.657,q-tip*.36,z-.057,w*.538,.71],
        [p+lean,q-tip,z-.068,.005,.612]],j%3?0x6f6a31:0x8a8239,4);
    }
  }
  moss(left,.186,.084,.124,1.31);
  moss(left,.403,.068,.137,.43);
  moss(bow,.358,.047,.108,1.81);
  moss(bow,.598,.053,.119,.98);
  moss(west,.213,.057,.083,3.92);
  moss(right,.393,.063,.138,4.67);
  moss(east,.401,.066,.097,5.87);
  moss(leader,.359,.076,.113,2.12);
  for(const [at,u,v,k] of [[west,.16,.19,1.84],[west,.329,.316,2.14],[west,.398,.393,1.76],
    [east,.18,.328,1.71],[east,.31,.48,1.53],[east,.29,.274,1.19]]) {
    const [x,y,z]=at(u,v,.039);
    ivy.push([x,y,z,PI+.326*sin(x),k*.839,k,k*.77,.828]);
  }
  return {left,right,leader,bow};
}
