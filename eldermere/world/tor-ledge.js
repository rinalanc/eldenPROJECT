import {glaze} from './carve.js';
import {skinPoint} from './heartwood.js';
import {TAU,PI,random,smooth} from './land.js';

const {sin,cos}=Math;

// Follow the actual cut faces. Each seam has one ochre edge and one
// dark return, both tucked into the parent stone. A narrow vein can
// run around the shoulder of a bigger rock without hanging in space.
export function flutes(trim,contact,w,seed,count=8) {
  const randomise=random(seed);
  for(let i=0;i<count;i++) {
    const shift=randomise(-.34,.34),sway=randomise(-.019,.021);
    const angle=-.148+.356*(i+.5+shift)/count;
    const low=randomise(.104,.417),high=randomise(.766,.965);
    const reach=randomise(.009,.019);
    const warm=glaze(0x9a5f38,0xf4c592,randomise(.147,.966));
    let last;
    for(let j=0;j<=8;j++){
      const f=j/8,k=.246+.754*sin(f*PI);
      const u=angle+sway*sin(f*3.74+shift)+.0037*cos(8*f+i);
      const v=low+(high-low)*f;
      const a=contact(u-reach*k,v),b=contact(u+reach*k,v),c=contact(u,v);
      const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1;
      const normal=(point,h,light)=>[point[0]-dz*h/d,point[1],point[2]+dx*h/d,light];
      const nose=j===0||j===8?-.026:(.033+.027*f)*k;
      const row=[normal(a,-.043*w,.637),normal(c,nose*w,1.51),normal(b,-.032*w,.924)];
      if(last){
        trim.quad(last[0],last[1],row[1],row[0],0x2e2322,.489);
        trim.quad(last[1],last[2],row[2],row[1],warm,1.047+.721*f);
      }
      last=row;
    }
  }
}

// Section across the laminations of a bed. Narrow recesses along the
// exposed face reach the crown at different levels. The back, embedded
// in the hill, is broad and nearly planar. Values are east, south,
// reflected light and the amount of the original lip that survives.
const split=[
  [.038,1.07,1.388,.042],[.148,.766,.194,-.094],[.219,.996,1.209,-.046],
  [.412,.984,.913,.016],[.477,.713,.232,-.082],[.683,.838,1.273,.029],
  [.927,.648,1.032,.05],[1,.274,.776,.024],[.866,-.586,.987,.026],
  [.381,-.934,.838,.012],[-.434,-.942,.687,.035],[-.91,-.418,.942,.02],
  [-1.043,.18,.487,-.044],[-.974,.414,1.214,-.007],[-.668,.387,.29,-.113],
  [-.742,.624,1.277,-.021],[-.549,.828,.999,.018],[-.346,.568,.221,-.137],
  [-.303,.917,1.218,.009],[-.214,.958,.931,.027],[-.111,.712,.221,-.069],
  [-.065,1.043,1.177,.021]
];

// The dip follows the whole bed, including the fractured ends. The
// summit is an irregular inclined fan, without a level cap or round rim.
export function ledge(stone,trim,x,z,foot,h,w,d,dip,seed,light=1,withdraw=0,slate=0) {
  const start=stone.count,n=split.length,r=random(seed),angle=r(.1,5.84);
  const grain=Array.from({length:n},()=>r(-.091,.116));
  const rake=r(-.179,.234),s=sin(rake),c=cos(rake);
  const tilt=r(-.127,.096),curl=r(-.178,.173);
  const rings=[[-.19,1.08,.38],[.112,1.123,.619],[.314,.918,.922],
    [.568,.847,1.08],[.676,.737,.637],[.713,.84,1.16],
    [.822,.794,1.04],[.909,.721,1.283],[.948,.603,.867],[.976,.478,1.16]];
  const centres=[];
  stone.surface(0x694431,n,rings.length-1,(u,v,i,j)=>{
    const [east,south,shade,breakage]=split[i%n];
    const a=u*TAU,l=east*c-south*s,q=south*c+east*s,[k,scale,brightness]=rings[j];
    const chip=grain[i%n],swell=scale*(.942+chip+.093*sin(a*3+v*2.4+angle));
    const bend=dip*(k+.093*sin(PI*k))+w*curl*sin(PI*k);
    const tuck=withdraw*smooth(.43,-.19,k);
    const px=x+bend+w*l*swell-.271*tuck;
    const t=z+d*(q*swell-k*.177+.037*cos(j*1.63+angle))-tuck;
    if(!i)centres.push([px-w*l*swell,t-d*q*swell]);
    const height=foot+h*(k+swell*(tilt*l+.063*cos(3*a+angle)+.28*chip)+
      smooth(.512,.982,k)*(breakage-.109*q));
    const tone=shade*(.734+.293*sin(a+.921)+.108*sin(7*a+angle)+chip*1.568);
    const oxide=.423+.272*cos(4*a-angle)+chip;
    const flint=glaze(glaze(0x5c3931,0xc98b57,oxide),glaze(0x2d3533,0x848c77,oxide),slate);
    const flash=smooth(.636,.96,k)*smooth(.122,1.04,l+.361*q+.211*chip);
    const iron=glaze(flint,0xe4ab72,.372*flash);
    const moss=smooth(.934,1.27,k+chip+.121*sin(4*a));
    return [px,height,t,brightness*light*tone*(1.08+.171*flash),u,v,glaze(iron,0x536735,moss)];
  });
  const contact=(u,v)=>skinPoint(stone,start,n,rings.length-1,u,v);
  function end(row,colour,shade,offset) {
    const edge=start+row*(n+1);
    const [x,z]=centres[row];
    let y=0;
    for(let i=0;i<n;i++)y+=stone.p[3*(edge+i)+1];
    // The newly exposed top is a separate plane. Sharing normals with
    // the long flank would round the fractured edge into a dome.
    const center=[x,y/n+offset,z,shade,.5,1];
    const rim=i=>[...stone.p.slice(3*i,3*i+3),shade+.13*sin(angle+i*2.4),(i-edge)/n,0];
    for(let i=edge;i<edge+n;i++){
      if(row)stone.triangle(rim(i),rim(i+1),center,colour);
      else stone.triangle(rim(i+1),rim(i),center,colour);
    }
  }
  end(rings.length-1,glaze(0xb1855d,0x68725e,slate),1.093,h*.028);
  if(withdraw)end(0,0x402d26,.56,-.023*h);
  flutes(trim,contact,w,seed+113,h>1.62?7:4);
  return contact;
}
