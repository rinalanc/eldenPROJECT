import {glaze} from './carve.js';
import {TAU,mix,random,smooth} from './land.js';

const {sin,cos,min,max}=Math;

// Across a jointed bed of slate. A narrow recess splits the long face.
// The stones share an inclination but not a regular ring of facets.
const fold=[
  [-1,-.261],[-.866,.492],[-.611,.587],[-.213,.934],[-.131,.694],
  [-.056,.971],[.402,.851],[.606,.571],[.864,.508],[1,-.219],
  [.497,-.699],[.142,-.716],[-.484,-.834]
];
const chip=[
  [-1,-.221],[-.702,.591],[-.214,.736],[.109,.969],[.67,.674],
  [.936,.403],[.872,-.547],[.073,-.814],[-.71,-.501]
];
const bench=[
  [0,1.281,.42],[.26,1.12,.56],[.52,1.09,.71],[.671,.957,.829],
  [.685,1.008,1.058],[.819,.924,.911],[.893,.899,.841],
  [.948,.642,1.042],[1,.432,1.156]
];
const low=[[0,1.21,.41],[.38,1.038,.727],[.805,.941,.831],[.934,.72,.968],[1,.47,1.119]];

// Hold a flat normal across the width of a facet, and let the light
// follow the bends down its length. The fracture extends over the lip.
export function shard(rock,x,z,foot,top,w,d,lean,cast,seed,shade,course,main=false){
  const rand=random(seed),height=top-foot;
  const path=main?fold:chip,rings=main?bench:low;
  const n=path.length,angle=rand(-.312,.224),s=sin(angle),c=cos(angle);
  const slope=rand(-.72,.94),reach=rand(-.472,.316),phase=rand(0,TAU);
  const heave=rand(-.177,.246),bed=rand(-.132,.197);
  const planes=path.map(([u,v],i)=>{
    const grain=rand(.907,1.082);
    const l=(c*u-s*v)*grain,q=(u*s+c*v)*grain;
    const narrow=main&&i===4;
    const cut=(.716*l*slope+.333*q*reach+rand(-.104,.129))-(narrow?.441:0);
    return rings.map(([k,size,light],j)=>{
      const lip=smooth(.712,1,k);
      const fall=height*k+w*(cut*lip+.071*sin(i+phase+4.2*k)*sin(Math.PI*k));
      const fracture=(.041+.13*lip)*sin(i*.813+phase);
      const span=w*size*(1+fracture+.024*sin(17*k+i*.973));
      const px=x+l*span-lean*(1-k)+w*(heave*sin(Math.PI*k)+lip*.141*slope);
      const pz=z+q*d*size+cast*(1-k)+d*bed*sin(Math.PI*k);
      const flake=.79+.276*sin(i*3.551+phase)+.079*cos(i+j*.714);
      const lum=light*(narrow?.314:flake)*(.945+.252*l);
      return [px,foot+fall,pz,lum,i/n-course,k];
    });
  });
  for(let i=0;i<n;i++){
    const a=planes[i],b=planes[(i+1)%n];
    const amount=.641+.372*rand()+.264*(a.at(-1)[2]-b.at(-1)[2])/d;
    const mineral=glaze(shade,0x58705c,rand(.011,.137));
    rock.surface(mineral,1,rings.length-1,(u,v,m,j)=>{
      const p=(m?b:a)[j];
      return [p[0],p[1],p[2],p[3]*amount,(i+m)/n-course,p[5]];
    });
    rock.triangle(a.at(-1),b.at(-1),[x+w*.141*slope,top+.066*w,z,.853,.5-course,1],mineral);
    rock.triangle(b[0],a[0],[x-lean,foot,z+cast,.37,.5-course,0],shade,.63);
  }
  return planes;
}

// A row of sunward arrises rises out of the dark core. Each face is
// rooted below both the original slope and the foot of its neighbour.
export function basalt(rock,land,x,t,top,w,d,lean,cast,seed){
  const rand=random(seed);
  const bottom=min(land.surface(x,-t)-2.84,land.surface(x-w,-t)-2.713,
    land.surface(x,-t+d)-2.907,land.surface(x+w,-t)-2.57,top-6.4);
  const shade=glaze(0x22251f,0x3e5143,rand(.147,.78));
  shard(rock,x,-t,bottom,top,w,d,lean,cast,seed+814,shade,10,true);
  for(let j=0;j<4;j++){
    const side=(j&1)?-1:1,front=j<2;
    const split=w*rand(.336,.527);
    const px=x+w*side*rand(.532,1.014);
    const pz=-t+d*(front?rand(.67,.927):rand(-.881,-.381));
    const lip=top-max(.694,(top-bottom)*(front?rand(.137,.374):rand(.036,.189)));
    const foot=min(bottom,land.surface(px,pz)-1.82);
    shard(rock,px,pz,foot,lip,split,d*rand(.394,.63),lean*rand(.602,1.324),
      cast*.781,seed+3091+j*723,glaze(shade,0x1b201d,front?.376:.172),10);
  }
}

// East of the big oak, the height field rises twenty metres in a
// single stride. Break the smooth western face with a weathered return
// of dark stone. Its sides and its lowermost lip end inside the bank.
export function cutBank(rock,land){
  const rand=random(61837),count=59;
  const beds=[0,.136,.283,.457,.476,.593,.699,.721,.84,.884,.936,.973,1];
  const seams=Array.from({length:count+1},()=>rand(-.131,.172));
  function edgeAt(t,y){
    let left=37,right=40.09;
    for(let k=0;k<11;k++){
      const q=.5*(left+right);
      if(land.surface(q,-t)<y)left=q;
      else right=q;
    }
    return right;
  }
  rock.surface(0x29352b,count,beds.length-1,(u,v,i,j)=>{
    const dip=beds[j],q=seams[i],end=smooth(0,.117,u)*smooth(1,.913,u);
    const t=155.74-u*6.98+.201*cos(u*11+dip*2.26)+.068*q+.341*(1-dip);
    const y=land.surface(40,-t);
    const notch=max(0,1-Math.abs(u-.412)*7.43);
    const broken=3.08*notch+1.671*Math.abs(sin(14.34*u))+.919*sin(33*u)+q*4.53;
    const k=mix(6.49,y-max(.144,broken),dip)+q*sin(dip*3.14)*.841;
    const pre=smooth(.0,.227,dip)*smooth(1,.942,dip)*end;
    const stagger=.812+.281*sin(u*17)+.137*cos(u*43+dip*.174)+q;
    const step=(j===3||j===6?.421:j===4||j===7?-.081:.097);
    const lean=edgeAt(t,k)+.162-(stagger+.521+step)*pre;
    return [lean,k,-t,.718+q*1.5+dip*.29,u-12,dip];
  });
  for(const [x,t,y,w,d,lean,seed] of [
    [38.224,154.216,22.646,.49,.63,-1.81,4671],
    [38.46,153.726,23.14,.534,.63,-1.61,4691],
    [38.692,152.712,19.126,.561,.652,-1.27,9124],
    [39.031,151.582,24.418,.441,.731,-1.11,9187],
    [39.661,150.872,23.674,.749,.537,-.51,7293],
    [40.219,150.274,24.142,.511,.686,-.331,6131]
  ])shard(rock,x,-t,6.972,y,w,d,lean,-.571,seed,0x344439,12,true);
}
