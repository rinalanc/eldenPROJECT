import {Carving,glaze} from '../carve.js';
import {PI,TAU,random,mix,noise} from '../land.js';
import {blade,trail} from '../grove.js';
import {leaflet,rounded} from '../heartwood.js';
import {ground,x0,y0,z0} from './king-stone.js';

const {sin,cos,abs}=Math;
const dark=0x352b1e,light=0x675236,coal=0x222922;
const greatBoughs=[
 [[-19.84,-1.02,-11.87,3.15],[-19.42,1.38,-12.23,2.48],[-20.39,5.61,-11.63,1.918],
  [-19.1,8.43,-10.96,1.716],[-19.77,11.344,-10.11,1.341],[-18.32,14.91,-9.922,1.249],
  [-15.43,17.612,-10.66,.816],[-11.1,18.7,-9.14,.51],[-8.434,21.806,-7.82,.293],[-4.44,22.871,-5.82,.081]],
 [[-19.422,6.73,-11.41,1.214],[-21.068,10.494,-11.468,1.093],[-23.828,11.54,-10.783,.901],
  [-25.338,14.395,-10.196,.585],[-27.522,18.711,-9.11,.337],[-28.66,21.1,-5.87,.071]],
 [[-19.421,9.812,-10.71,1.13],[-17.846,11.945,-10.179,.731],[-16.64,13.83,-8.5,.553],
  [-13.813,14.173,-6.174,.371],[-11.617,13.742,-5.613,.261],[-9.643,15.269,-5.27,.139],[-7.33,15.92,-4.44,.044]],
 [[-18.397,14.623,-9.876,.738],[-18.713,18.064,-11.143,.554],[-18.101,21.452,-14.079,.282],[-16.8,23.227,-14.6,.093]],
 [[-13.385,14.199,-6.237,.231],[-12.296,15.621,-7.16,.187],[-11.184,16.342,-7.43,.096],[-9.371,16.427,-7.72,.036]],
 [[-19.668,6.841,-11.343,.747],[-18.226,8.231,-9.481,.472],[-16.917,9.534,-6.413,.292],
  [-17.471,10.63,-4.011,.199],[-16.406,11.77,-1.915,.057]],
 [[18.281,-1.162,-10.644,2.923],[18.526,1.631,-10.173,2.04],[19.948,5.652,-9.311,1.721],
  [19.438,8.719,-9.111,1.398],[21.134,12.195,-9.52,1.143],[20.79,15.413,-10.277,.911],
  [21.245,18.073,-10.814,.813],[19.293,21.731,-11.863,.336],[19.572,23.314,-12.964,.126]],
 [[19.926,6.39,-9.237,1.171],[17.338,8.816,-9.853,.841],[16.375,12.527,-10.273,.707],
  [14.783,14.115,-9.292,.684],[13.331,16.71,-8.636,.427],[10.412,17.882,-8.373,.31],
  [8.835,18.963,-6.915,.189],[6.317,19.39,-6.636,.056]],
 [[16.491,12.268,-10.26,.551],[16.821,14.887,-11.943,.412],[15.653,17.434,-11.78,.231],
  [14.676,18.944,-13.41,.113],[12.732,20.324,-14.183,.061]],
 [[20.612,11.493,-9.589,.844],[22.941,12.378,-7.368,.561],[24.661,15.161,-6.948,.454],
  [27.731,16.372,-6.123,.286],[28.922,19.526,-4.122,.056]],
 [[17.338,8.816,-9.853,.454],[15.725,10.111,-7.496,.313],[13.321,9.771,-6.381,.231],
  [12.296,11.49,-4.861,.146],[11.123,11.296,-3.08,.037]],
 [[20.83,15.231,-10.251,.648],[18.336,16.812,-7.32,.491],[16.563,19.176,-5.372,.441],
  [13.924,20.742,-4.284,.291],[10.983,20.432,-2.71,.116],[8.839,21.43,-.864,.074]]
];

// A branched spray of actual folded blades. The open interval between
// forks admits thin patches of red sky and breaks up each silhouette.
function plume(out,r) {
  for(let j=0;j<14;j++){
    const a=2.3999*j+r(-.21,.23),c=r(-.431,.37);
    const height=r(-.459,.544),d=r(.692,1.17),bend=r(.061,.29);
    const stem=t=>[d*t*sin(a+t*c),height*t+bend*sin(t*PI),d*t*cos(a+t*c),.028*(1-.883*t)];
    out.tube([stem(0),stem(.38),stem(.71),stem(1)],dark,3,.68);
    for(let i=0;i<9;i++){
      const t=.18+.102*i;
      const p=stem(t),l=r(.194,.418);
      const v=a+t*c+(i%2?1:-1)*r(.342,1.457);
      const w=l*r(.207,.466);
      const pigment=glaze(coal,r()<.79?0x787632:0xb19543,r(.089,.871));
      const shade=r(.43,.993)*(.754+.27*height);
      leaflet(out,p,v,l,l*r(-.912,.444),w,pigment,shade,r(.19,.614),true);
      if(i%2===0)blade(out,p,v-.592,.719*l,l*r(-.77,.301),w*.728,pigment,shade,.52);
    }
  }
}
function oldWood(state,oak,green,sprays,r) {
  const {nav}=state;
  for(let k=0;k<greatBoughs.length;k++){
    const tree=k===0||k===6;
    const path=greatBoughs[k].map(([u,v,w,h])=>[...ground(u,v,w),h]);
    const line=rounded(path,tree?3:2);
    const shade=glaze(dark,light,r(.34,.869));
    oak.tube(line,shade,tree?13:8,1,(p,a,j)=>{
      const radius=line[j][3];
      const wave=.083*cos(5*a-.219*j)+.047*sin(8*a+.571*j);
      const [x,y,z]=line[j];
      const b=.052*radius*sin(.661*j+k);
      return [x+(p[0]-x)*(1+wave)+b,p[1]+b,z+(p[2]-z)*(1+wave)+b,
        .618+.134*wave+.119*sin(5*a-.219*j)+.093*cos(j*.81),p[4],p[5]];
    });
    if(tree){
      const [x,,z]=path[0];
      nav.trunk(x,z,2.312,4.423,y0-.14);
      for(let i=0;i<17;i++){
        const curve=[];
        const a=TAU*i/17,c=r(-.532,.436),len=Math.min(line.length,9+Math.floor(r(0,9)));
        for(let j=0;j<len;j++) {
          const t=j/(len-1),b=a+c*t+.087*sin(8.63*t+i*3.91),q=.946+.06*sin(7.04*t+i*2.73);
          const [u,v,p,w]=line[j];
          curve.push([u+sin(b)*w*q,v,p+cos(b)*w*q,.142*(1-.937*t),r(.577,.868)]);
        }
        oak.tube(curve,i%3?dark:light,4);
      }
      for(let j=0;j<9;j++){
        const b=r(-.72,.59),p=r(3.66,7.52);
        const low=path[1],high=path[2],q=(p-low[1])/(high[1]-low[1]);
        const dx=mix(low[0],high[0],q),dz=mix(low[2],high[2],q),radius=mix(low[3],high[3],q);
        const len=r(.283,.551),z=dz-(radius-.189)*cos(b);
        const hue=glaze(0x693121,0xad6235,r());
        oak.surface(hue,9,3,(f,v)=>{
          const u=b+(f-.5)*3.637,w=len*sin(PI*v*.933);
          return [dx+sin(b)*radius+w*sin(u),p+.11*v-.097*sin(v*TAU)-.099*cos(f*2.81),
            z-w*cos(u),.517+.529*v];
        });
      }
      for(let j=0;j<9;j++){
        const a=j*2.397+k,f=r(3.273,6.812);
        const pts=[];
        for(let i=0;i<=8;i++){
          const t=i/8,w=1-t,d=f*t,s=a+.284*cos(6.148*t+j);
          const u=x+d*sin(s),v=z+d*cos(s);
          const h=2.621*w**4+.522*w-.179;
          const radius=.038+.773*w;
          pts.push([u,y0+h,v,radius,.812-.354*t]);
          if(i>0&&i<=5)nav.trunk(u,v,radius*.883,h+radius,y0-.17);
        }
        oak.tube(pts,shade,7);
      }
    }
    for(let j=0;j<line.length-1;j++){
      const [x,y,z,w]=line[j];
      if(y-w<y0+3.62&&tree)continue;
      if(j%2===0)nav.trunk(x,z,w*1.04,2.81*w,y-w,true);
    }
    for(let j=tree?5:2;j<line.length;j+=2){
      const [x,y,z,w]=line[j];
      const a=r(0,TAU),f=r(.76,2.11),v=r(-.281,.91);
      const twig=(u)=>[x+u*f*sin(a+u*.317),y+u*(v*f+.247*sin(4.73*u)),z+u*f*cos(a+u*.317),w*.297*(1-u*.939)];
      oak.tube([twig(0),twig(.399),twig(.617),twig(1)],shade,4,.77);
      if(y>12){
        const p=twig(.993);
        const span=r(1.042,2.611);
        sprays.push([p[0],p[1],p[2],a,span,span*r(.641,1.033),span*r(.711,1.54),r(.628,1.161)]);
        const q=twig(.613);
        if(r()<.693)sprays.push([q[0],q[1],q[2],a+2.165,span*.677,span*.638,span*.911,r(.551,.918)]);
        if(r()<.613){
          const t=twig(.516),b=a+r(-1.47,1.88),d=r(.802,1.91);
          const twiglet=f=>[t[0]+f*sin(b)*d,t[1]+d*(f*.66+.13*sin(f*7.34)),t[2]+d*f*cos(b),.07*(1-.899*f)];
          oak.tube([t,twiglet(.239),twiglet(.689),twiglet(1)],shade,4,.73);
          const verts=twiglet(1);
          oak.rod(twiglet(.483),[verts[0]-.42,verts[1]+.229,verts[2]-.27],.045,shade,3,.006,.61);
        }
        if((j+k)%4===1)trail(green,p[0],p[1],p[2],r(1.56,3.87),r,0x798447,r(.874,1.64));
      }
    }
  }
}

function turf(out,r){
  for(let i=0;i<21;i++){
    const a=i*2.3971,d=r(.014,.561),h=r(.136,.487),w=r(.018,.077);
    const p=[d*sin(a),.0,d*cos(a)],l=r(.192,.492);
    const hue=glaze(0x46532b,0x83843f,r());
    if(i%3===0)leaflet(out,p,a,l,h*.42,w,hue,r(.51,.97),.573,true);
    else blade(out,p,a,l,h*.33,w,hue,r(.53,1.06),.549);
  }
  for(let i=0;i<3;i++){
    const a=i*2.41,h=r(.243,.532);
    const bud=[.213*sin(a),h,.213*cos(a)];
    out.rod([0,0,0],bud,.009,0x637138,3,.006);
    out.tube([[...bud,.013],[bud[0],h+.065,bud[2],.034],[bud[0],h+.105,bud[2],.002]],0xb25533,4);
  }
}

export function oaks(state) {
  const {studio,land}=state;
  const r=random(75436),oak=new Carving(),leaves=new Carving(),meadow=new Carving();
  const cluster=new Carving(),sprays=[];
  plume(cluster,random(238163));
  oldWood(state,oak,leaves,sprays,r);
  studio.scatter(cluster,sprays,'leaf','The Weeping King · oak sprays',162,320,false);
  studio.mount(oak,'wood','The Weeping King · wardens of the well',272,true);
  studio.mount(leaves,'leaf','The Weeping King · canopy of the wardens',147,false);
  turf(meadow,r);
  const stands=[];
  for(let i=0;i<692;i++){
    const a=TAU*r(),d=r(6,32.12),u=d*sin(a),v=d*cos(a)*.849-4.861;
    if(abs(v+28)<3.2||abs(u)<3.76&&v< -8.379||Math.hypot((u-2.5)/9.254,v/5.924)<1.071)continue;
    const x=x0-u,z=z0+v;
    const shade=noise(x*.24,z*.36,47);
    if(shade<.35)continue;
    const h=r(.371,1.251),size=h*(.43+.87*shade);
    stands.push([x,land.heightAt(x,z)-.027,z,a,size,size*r(.717,1.529),size,r(.376,.926)]);
  }
  // A single cell around the court, with no draw cost on the far road.
  studio.scatter(meadow,stands,'leaf','The Weeping King · bloodwort',61,320,false);
}
