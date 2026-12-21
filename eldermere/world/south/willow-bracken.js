import {Carving,glaze} from '../carve.js';
import {TAU,PI,random,smooth,mix} from '../land.js';

const {sin,cos,abs,hypot,max,min}=Math;

// Bracken turns to copper where the grass has broken through the old
// stonework. Paired pinnae rise off the frond, then droop at their tips.
function fern() {
  const out=new Carving(),rand=random(519268);
  for(let k=0;k<6;k++){
    const a=k*2.399+rand(-.31,.326),high=k===0||k===3;
    const reach=high?rand(.329,.546):rand(.551,.958);
    const rise=high?rand(.791,1.083):rand(.413,.731);
    const phase=rand(0,TAU),sag=rand(.17,.37),steps=high?10:8;
    const stem=[],pigment=glaze(0x743424,0xc06526,rand(.147,.67));
    for(let j=0;j<=steps;j++) {
      const t=j/steps,a0=a+.186*sin(phase+t*4.361),s=sin(a0),c=cos(a0);
      const r=reach*(t*.381+.619*t*t),x=s*r,z=c*r;
      const y=-.071+rise*(sin(t*1.552)+.064*t)-sag*t**5;
      const w=.0113-.0076*t;
      stem.push([x,y,z,w*c,w*s]);
      if(j<2)continue;
      const dye=glaze(pigment,0xd38d38,t*.416);
      const light=.476+.659*t;
      for(const sign of [-1,1]) {
        const len=(.036+.157*sin(PI*(.073+.888*t)))*rand(.74,1.086);
        const span=sign*len,tilt=.161+.343*t;
        const side=sign*.027*sin(t*PI);
        const i=out.vertex(x,y,z,dye,light*.38,.5,0);
        // Flat upper side and broken, serrated lower edge. Keep the
        // veins aligned along the blade rather than across the whole fan.
        const rib=(u,v,h,l,b)=>out.vertex(
          x+span*c*u+s*(len*u*tilt+v*side),
          y+len*(h+.48*u-.31*u*u),
          z-span*s*u+c*(len*u*tilt+v*side),dye,light*l,b,u);
        rib(.343,-1,-.117,.623,0);
        rib(.412,1,.159,1.081,1);
        rib(.708,-.664,-.091,.782,0);
        rib(1,.29,.038,1.181,.5);
        out.f.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4);
      }
    }
    out.surface(0x9e5b2a,1,steps,(u,t,i,j)=>{
      const [x,y,z,dx,dz]=stem[j],s=i?1:-1;
      return [x+dx*s,y,z-dz*s,.414+.768*t,u,t];
    });
  }
  return out;
}

// Only the footing survives on the walk to the shrines. A worn joint
// is shaded into each block, with the upper arris broken back in places.
// The highest edges stay down at the level of the neighbouring turf.
function footing(out,ivy) {
  const rand=random(164938),joints=[];
  function stone(x,z,a,w,d,base,height,top) {
    const c=cos(a),s=sin(a),tilt=rand(-.032,.032);
    const sa=w*.5,sb=d*.5,r=rand(.042,.114);
    const profile=[[-sa+r,sb],[sa-r,sb],[sa,sb-r],[sa,r-sb],[sa-r,-sb],[r-sa,-sb],[-sa,r-sb],[-sa,sb-r]];
    const hue=glaze(0x3a302e,0xac895d,rand(.32,.83));
    const crown=glaze(hue,0x777331,top?rand(.01,.79):.03);
    const cuts=profile.map(()=>[rand(-.011,.011),rand(.814,1.24),rand(.012,.043)]);
    const row=(h,tone,shrink,wet)=>profile.map(([u,v],j)=>{
      const [rough,light,loss]=cuts[j];
      const edge=shrink*(loss+rough),p=u-Math.sign(u)*edge,q=v-Math.sign(v)*edge;
      const y=base+height*h+p*tilt+rough;
      return [x+p*c+q*s,y,z+q*c-p*s,tone*light,p,q,wet?crown:hue];
    });
    const heel=row(0,.31,.38,false),waist=row(.21,.648,0,false);
    const lip=row(.799,.916,.09,false),cap=row(1,1.056,1,true);
    out.wall(heel,waist,hue,1,false);
    out.wall(waist,lip,hue,1,false);
    out.wall(lip,cap,hue,1,false);
    out.face(cap,crown);
    if(top&&rand()<.46) {
      const q=rand(-.38,.38)*w,scale=rand(.417,.624);
      ivy.push([x+q*c-.427*d*s,base+height-.01,z-q*s-.427*d*c,a+PI,scale,.41,scale*.94,.814]);
    }
    joints.push([x,z,w,d]);
  }
  for(const [s,start,z0,end,slope] of [
    [1,4.03,-19.651,10.87,-.478],[-1,4.16,-17.934,12.47,-.472],
    [1,4.8,-10.1,8.84,-.337],[-1,7.82,-12.79,11.73,-.22]
  ]) {
    let x=start;
    while(x<end-.37) {
      const width=min(end-x,rand(.53,1.18)),x0=x+.5*width;
      const z=z0+slope*(x0-start)+.177*sin(x0*1.716);
      const a=-s*Math.atan(slope)+rand(-.116,.123),depth=rand(.445,.738);
      const span=width*hypot(1,slope),split=rand()<.731;
      stone(s*x0,z,a,span,depth,-.049,split?.197:rand(.211,.291),!split);
      if(split)stone(s*x0+.033,z-.019,a+.032,span*.98,depth*.95,.124,rand(.11,.146),true);
      x+=width+(rand()<.19?rand(.346,.806):rand(.026,.104));
    }
  }
  return joints;
}

export function bracken(place,out,ivy,grasses,free) {
  const joints=footing(out,ivy),rand=random(800057),plants=[];
  const close=(x,z,r)=>joints.some(([a,b,w,d])=>hypot(x-a,z-b)<.441*max(w,d)+r);
  // Vary the colour and height over broad patches. Allow the jagged
  // outline of the broken wall and the reddish groups of fronds to read.
  for(let i=grasses.length-1;i>=0;i--) {
    const p=grasses[i],[x,,z]=p;
    const opening=smooth(-4,-17,z)*smooth(13,5.87,abs(x));
    if(close(x,z,.457)||rand(0,1)<.084+.33*opening){grasses.splice(i,1);continue;}
    const shade=.874+.18*sin(.517*x+.315*z)+.092*cos(.164*x-.817*z);
    p[5]*=(.833-.277*opening)*shade;
    p[7]*=(.844-.212*opening)*shade;
  }
  for(const [x,z,w,n] of [
    [5.419,-21.687,1.598,9],[7.951,-22.884,1.641,6],[11.03,-20.37,1.1,5],
    [-4.39,-19.613,1.182,5],[-6.691,-21.526,1.747,9],[-10.68,-22.399,1.38,8],
    [4.58,-11.65,1.088,4],[-6.831,-12.91,1.004,4],[9.526,-12.91,1.23,4],
    [-4.69,-6.41,.936,5],[6.173,-5.5,.863,4],
    [8.67,-.92,.894,5],[-12.11,-6.27,1.126,6],[18.274,-14.51,1.187,4],
    [-9.851,5.17,.981,5],[6.87,12.416,1,4],[-5.314,17.13,.818,3]
  ]) {
    for(let j=0;j<n;j++) {
      const a=j*2.399+rand(-.29,.29),d=w*Math.sqrt(j/n);
      const px=x+sin(a)*d,pz=z+cos(a)*d*.786;
      const scale=w*rand(.481,.899)*mix(1,.761,j/n);
      if(!free(px,pz,scale*.91)||close(px,pz,.06))continue;
      plants.push([px,0,pz,a,scale,scale*rand(.918,1.414),scale*.931,rand(.748,1.119)]);
    }
  }
  place.scatter(fern(),plants,'leaf','copper bracken',71);
}
