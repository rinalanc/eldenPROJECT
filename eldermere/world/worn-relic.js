import {Carving,glaze} from './carve.js';
import {PI,random} from './land.js';

// The stone relief in the arch remembers the skull in the wild thyme.
// Leave the front quarters of the cranium open. The brow, cheek and
// the back of the eye socket all share the same cut edge of this shell.
export function remembrance(out,x,y,z,yaw,k,light,fallen=false) {
  const skull=new Carving(),r=random(8953);
  const bone=fallen?0xbc763c:0x89937a,ash=fallen?0x76432a:0x555f4d;
  const stain=fallen?0x917339:0x988b62,soot=0x191410;
  // Elevation, half width, frontal and occipital extent, reflected light.
  const cuts=[
    [.092,.126,.213,-.156,.29],[.146,.182,.222,-.238,.46],
    [.188,.196,.244,-.281,.55],[.237,.214,.246,-.308,.63],
    [.288,.225,.244,-.318,.71],[.335,.226,.238,-.303,.88],
    [.389,.213,.214,-.276,.98],[.439,.185,.173,-.233,1.09],
    [.478,.124,.105,-.175,1.05],[.494,.064,.047,-.116,.95]
  ];
  for(const sign of [-1,1]){
    const shell=(i,j)=>{
      const [h,w,front,back,tone]=cuts[j],a=PI*i/16;
      const d=Math.cos(a),u=Math.sin(a)*sign;
      const px=w*u+.009*Math.sin(2.81*h)-.005;
      const py=h+.013*u*Math.sin(3*a+h*8)+.009*Math.cos(2*a-3*h);
      const pz=(front+back+d*(front-back))*.5+.006*u*Math.cos(5*a+3*h);
      const patina=.211+.135*Math.cos(7*a-4*j)+.099*Math.sin(2*j+u*3);
      const shade=tone*(.895+.107*d+.098*Math.cos(3*a+2*j)+.09*u);
      return [px,py,pz,shade,i/16,j/9,glaze(bone,stain,patina)];
    };
    for(const [i,j,w,h] of [[0,0,16,1],[6,1,10,4],[0,5,16,4]]){
      skull.surface(bone,w,h,(u,v,a,b)=>shell(i+a,j+b),sign<0);
    }
    for(let i=0;i<16;i++) {
      const a=shell(i,9),b=shell(i+1,9);
      skull.triangle(a,b,[.008,.504,-.031,.96],bone);
      skull.triangle(shell(i,0),shell(i+1,0),[0,.107,-.012],ash,.53);
    }

    // A broad cheek, a broken outer corner and a heavy supraorbital
    // ridge taper back to a narrow bridge. Each orbit is a blind well.
    const frame=[];
    for(let i=0;i<6;i++)frame.push(shell(i,1));
    for(let j=1;j<5;j++)frame.push(shell(6,j));
    for(let i=6;i>0;i--)frame.push(shell(i,5));
    for(let j=5;j>1;j--)frame.push(shell(0,j));
    const orbit=[
      [.052,.192,.252],[.07,.183,.246],[.093,.18,.236],[.114,.182,.223],
      [.136,.188,.207],[.15,.196,.192],[.162,.21,.182],[.169,.229,.173],
      [.17,.248,.168],[.168,.266,.172],[.161,.282,.183],[.149,.292,.198],
      [.131,.301,.214],[.109,.305,.232],[.086,.305,.244],[.061,.301,.255],
      [.042,.289,.266],[.034,.267,.27],[.035,.237,.266],[.041,.21,.26]
    ];
    const loop=(scale,depth,shade)=>orbit.map(([u,v,d])=>{
      const brow=Math.max(0,(v-.235)*14.3);
      const px=sign*(.102+(u-.102)*scale)+.008*(v-.24);
      const py=.24+(v-.24)*scale+.006*sign*Math.sin(u*28);
      return [px,py,d+depth+.005*sign*Math.cos(v*43),shade*(1.026-.278*(v-.178)*8+.42*brow)];
    });
    const crown=loop(1.152,.001,1.062),lip=loop(1,-.006,.749);
    const hollow=loop(.908,-.041,.281),well=loop(.528,-.149,.144);
    for(const [a,b,tint,weight] of [[frame,crown,bone,.88],[crown,lip,bone,.93],
      [lip,hollow,0x3a2921,.51],[hollow,well,soot,.74]]) {
      skull.surface(tint,orbit.length,1,(u,v,i,j)=>{
        const p=(j?b:a)[i%orbit.length];
        return [p[0],p[1],p[2],p[3]*weight,u,v,p[6]];
      },sign<0);
    }
    skull.face(well,soot,.35);
    // The arch of the cheek frames a second deep temporal shadow.
    skull.tube([
      [sign*.13,.152,.163,.024,.52],[sign*.162,.171,.166,.031,.84],
      [sign*.191,.173,.12,.027,1],[sign*.212,.177,.062,.019,.89],
      [sign*.217,.184,.006,.013,.71],[sign*.199,.191,-.044,.007,.63]
    ],bone,7);
    skull.tube([
      [sign*.081,.067,.184,.021,.61],[sign*.116,.112,.167,.024,.66],
      [sign*.16,.16,.151,.018,.88],[sign*.165,.189,.147,.012,.71]
    ],ash,6,.91);
  }
  // The incisors are worn shorter on one side. The root of the lost
  // canine leaves a notch in the gum rather than a full lower jaw.
  skull.turn(0,.091,[
    [.043,.082,.488,0,.027,.107],[.058,.111,.676,0,.026,.121],
    [.078,.118,.82,0,.018,.129],[.119,.128,.714,0,.019,.107],[.146,.126,.46,0,.014,.084]
  ],bone,18);
  for(const s of [-1,1])for(let j=0;j<5;j++) {
    if(fallen&&s===-1&&j===2)continue;
    const a=s*(.163+j*.312),u=.097*Math.sin(a),d=.125+.097*Math.cos(a);
    const h=r(-.005,.016)+(s<0?.009:0);
    const root=[u,.074,d,.016,.511],neck=[u*1.03,.043,d+.004,.017,.776];
    const tip=[u*1.041,h,d+.011,.012,r(.79,1.02)];
    skull.tube([root,neck,tip,[tip[0],h-.004,tip[2],.005,.59]],bone,6,1.03);
  }
  const nose=[
    [-.032,.104,.251],[-.011,.103,.253],[.003,.114,.256],[.018,.104,.253],
    [.036,.113,.252],[.033,.134,.25],[.016,.166,.257],[.006,.184,.264],
    [-.009,.174,.263],[-.023,.15,.256],[-.036,.123,.254]
  ];
  const flange=nose.map(([a,b,d])=>[a*1.29,.131+(b-.131)*1.21,d-.021]);
  skull.wall(flange,nose,bone,.783,false);
  const inner=nose.map(([a,b,d])=>[a*.784,.128+(b-.128)*.791,d-.013]);
  skull.wall(nose,inner,ash,.366,false);
  skull.face(inner,soot,.267);
  if(fallen)for(let i=0;i<skull.p.length;i+=3) {
    const u=skull.p[i],v=skull.p[i+1],d=skull.p[i+2];
    skull.p[i]=u+.081*v;
    skull.p[i+1]=v-.082*u+.061*d-.011;
    skull.p[i+2]=d-.062*v;
  }
  out.append(skull,x,y,z,yaw,k,k,k,light);
}
