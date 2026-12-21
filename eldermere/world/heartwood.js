import {glaze} from './carve.js';
import {PI,TAU,clamp,mix,random,smooth} from './land.js';

// Interpolate a point on one of the two triangles in a wrapped surface
// cell. This keeps the smallest shoots attached on faceted or steep faces.
export function skinPoint(shape,first,sides,rows,u,v) {
  const col=(u-Math.floor(u))*sides,row=rows*clamp(v);
  const i=Math.floor(col),j=Math.min(rows-1,Math.floor(row)),a=col-i,b=row-j;
  const stride=sides+1,k=first+i+j*stride,high=a+b>1;
  const ix=3*(high?k+stride+1:k),iy=3*(k+1),iz=3*(k+stride);
  const p=shape.p,at=n=>p[ix+n]*Math.abs(1-a-b)+p[iy+n]*(high?1-b:a)+p[iz+n]*(high?1-a:b);
  return [at(0),at(1),at(2)];
}

// Catmull-Rom interpolation keeps every planting point and joint intact.
// Smooth the radius, local tone and section shape along with the position.
export function rounded(path,steps=3) {
  const result=[];
  for(let i=0;i<path.length-1;i++) {
    const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(path.length-1,i+2)];
    result.push(b);
    for(let j=1;j<steps;j++) {
      const f=j/steps;
      result.push(b.map((v,k)=>{
        const u=c[k],prev=a[k],next=d[k];
        return v+.5*f*((u-prev)+f*(2*prev-5*v+4*u-next+f*(-prev+3*v-3*u+next)));
      }));
    }
  }
  result.push(path[path.length-1]);
  return result;
}

// A real fold along the midrib keeps the underside of the blade in shadow
// as the light turns. Across the blade u=0..1, with v running to the tip.
export function leaflet(out,base,a,length,drop,width,dye,lum,bend=.24,slender=false) {
  const [x,y,z]=base,s=Math.sin(a),c=Math.cos(a);
  const curve=Math.sin(5*a+x*3.17+z*4.13);
  const twist=Math.sin(7*a+2*y);
  const k=out.vertex(x,y,z,dye,lum*.32,.5,0);
  const rows=slender?1:2;
  for(let j=0;j<rows;j++) {
    const t=slender ? .45 : j===0 ? .321 : .708;
    const bow=curve*width*t*t;
    const py=y+drop*t+length*bend*Math.sin(PI*t);
    const w=width*(1-j*.29);
    for(let i=-1;i<=1;i++) {
      const d=bow+w*i*(1+.173*i*curve);
      const v=py+w*(i===0 ? .21 : i*twist*(.54-t*.42)-.153);
      const shade=i===0 ? 1.14 : i<0 ? .77 : .53;
      out.vertex(x+s*length*t+c*d,v,z+c*length*t-s*d,dye,lum*shade,(i+1)/2,t);
    }
  }
  const n=out.vertex(x+s*length+c*width*curve,y+drop,z+c*length-s*width*curve,dye,lum*1.22,.5,1);
  out.f.push(k,k+1,k+2,k,k+2,k+3);
  if(!slender)out.f.push(k+1,k+4,k+2,k+2,k+4,k+5,k+2,k+5,k+3,k+3,k+5,k+6);
  out.f.push(n,n-2,n-3,n,n-1,n-2);
}

// A fluted cap immediately below a wound in the bark. The pale edge and
// dark pore layer grow from a single hooked cross-section.
function bracket(out,p,a,r,phase,light) {
  const [x,y,z]=p,s=Math.sin(a),c=Math.cos(a);
  const profile=[[-.43,.12,.3],[.22,.23,.68],[.64,.19,.83],[.89,.125,.67],[1,.046,1.19],
    [.96,-.04,.77],[.56,-.126,.39],[-.33,-.286,.23]];
  out.surface(0x965530,13,profile.length-1,(u,v,i,j)=>{
    const [radius,h,tone]=profile[j],t=u*2-1;
    const w=Math.cos(t*1.57);
    const wave=.076*Math.sin(13*t+phase)+.027*Math.sin(31*t-phase);
    const side=r*t*(.67+.32*radius),forward=r*(radius*w*(.97+wave)-.27*t*t);
    const edge=j===4||j===5;
    const pigment=edge?0xd79459:j>5?0x663e35:0x925034;
    return [x+s*forward+c*side,y+r*(h+.093*t+.63*wave*w),z+c*forward-s*side,
      light*tone*(.83+wave),u,v,pigment];
  });
}

// Swollen cambium curls around old branch scars. Sample the deformed skin
// itself for the raised bark plates and shelf fungi so they stay attached
// on the steep, leaning boles.
export function veteran(out,detail,leaves,axis,pigment,phase,rnd) {
  const root=axis[0],side=Math.sign(root[0]),near=root[2]>-16;
  const rand=random(Math.floor((root[0]+root[2])*54961));
  const face=(side>0?-.395:-.105)*TAU;
  const scar=face+rand(-.37,.37),height=rand(.123,.264);
  const height2=rand(.343,.518),scar2=face+rand(.81,1.48);
  const ribs=near?44:36,first=out.count;
  const heart=glaze(pigment,side>0?0x946c3e:0x67593e,.48);
  const moss=glaze(heart,0x576940,.82);
  out.tube(axis,heart,ribs,1,(p,a,j)=>{
    const b=axis[j],v=j/(axis.length-1);
    const u=a+.171*Math.sin(5*v+phase)+.039*Math.sin(17*v+4*a);
    const groove=Math.sin(7*u+phase+v*2.97)+.43*Math.sin(13*u+17*v-phase);
    const fluting=Math.cos(3*a-4.1*v+phase)+.48*Math.sin(5*u+phase-v*8.64);
    const gap=Math.max(0,-groove-.42),rootFlare=smooth(.31,.016,v);
    const scarDistance=(center,t,w,h)=>{
      const dx=2*Math.sin((u-center)*.5)/w,dy=(v-t)/h;
      return Math.sqrt(dx*dx+dy*dy);
    };
    const d=Math.min(scarDistance(scar,height,.389,.051),scarDistance(scar2,height2,.271,.033));
    const knot=smooth(1.31,.89,d)*smooth(.45,.77,d),hole=smooth(.68,.27,d);
    const size=1+fluting*(.078+.035*rootFlare)+groove*(.054+.047*rootFlare)+.146*knot-.197*hole;
    for(let k=0;k<3;k++)p[k]=mix(b[k],p[k],size);
    const velvet=smooth(.54,1.41,.49*fluting+.27*Math.sin(9*u+j*.71)+.81*rootFlare);
    p[3]*=Math.max(.054,1.07+.27*groove+.14*fluting+.79*knot-.48*gap-1.17*hole);
    p[4]+=.013*Math.sin(5*a+v*9.8+phase)+.024*knot*Math.sin(u-scar);
    p[5]*=.34;
    p[6]=glaze(heart,moss,velvet);
    return p;
  });
  function sample(a,j) {
    const col=((a/TAU)%1+1)%1*ribs,lo=Math.floor(col);
    const k=3*(first+(ribs+1)*j+lo);
    return [0,1,2].map(i=>mix(out.p[k+i],out.p[k+i+3],col-lo));
  }
  // Use the original eleven pigment samples per level. Separate streams
  // keep the flowers, roots and the distant scatter in the same places.
  for(let k=0;k<11;k++) {
    const stroke=[];
    const start=rand(0,6)|0;
    for(let j=0;j<10;j++) {
      const row=start+2*j;
      const a=k*TAU/11+.16*Math.sin(row*.27+phase+.37*k)+phase;
      const p=sample(a,row),r=axis[row][3];
      const thickness=.069*r*(.31+Math.sin(j*PI/10));
      stroke.push([...p,thickness,rnd(.63,.98)]);
    }
    detail.tube(stroke,k%3?0x986d40:0x6c7844,4);
  }
  for(let i=0;i<(near?4:2);i++) {
    const base=rand(3,16)|0,theta=face+rand(-.69,.77);
    const span=rand(.169,.463);
    for(let j=0;j<4;j++) {
      const row=base+(j>>1);
      const p=sample(theta+rand(-.43,.36),row),c=axis[row];
      const a=Math.atan2(p[0]-c[0],p[2]-c[2]);
      bracket(detail,p,a,span*rand(.47,1.07),phase+j,rand(.68,1.22));
    }
  }
  // Seed the wet cracks just above the roots of the first two oaks.
  if(root[2]>0)for(let i=0;i<8;i++) {
    const row=rand(4,10)|0,t=face+rand(-.69,.63),base=axis[row];
    const size=rand(.137,.429),dye=glaze(0x536736,0xb7a148,rand(.03,.71));
    for(let j=0;j<3;j++) {
      const p=sample(t+.07*j,row-(j%2)),angle=Math.atan2(p[0]-base[0],p[2]-base[2]);
      for(let k=0;k<5;k++) {
        const length=size*rand(.43,1.19);
        leaflet(leaves,p,angle+rand(-1.57,1.67),length,rand(-.96,.67)*length,
          length*rand(.094,.245),dye,rand(.42,.99),.66);
      }
    }
  }
}
