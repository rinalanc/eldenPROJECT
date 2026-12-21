import {Carving} from './carve.js';
import {PI,TAU,mix,random} from './land.js';
import {archPoint} from './masonry.js';
import {pigment as C,block,place} from './city-fabric.js';
import {steeple} from './city-steeple.js';

// The facade looks along +Z. A section through a moulding consists of
// [distance outwards from opening, depth towards street, reflected light].
// This sweeps it around both sides of the arch, keeping a continuous
// shadow in the hollow cuts, including the first springing stones.
export function archivolt(out,x,y,z,r,spring,rise,section,col=C.chalk,n=8,shade=1) {
  for(const side of [-1,1]) {
    const rows=section.map(([w,d,b=1])=>{
      const h=rise+w*(rise>r*1.19?1.107:1);
      const p=(u,v,s)=>[x+u*side,y+v,z+d,b,4+Math.min(1,w/(section.at(-1)[0]||1)),s];
      const a=spring?p(r+w,0,0):null;
      const row=a?[a]:[];
      for(let j=0;j<=n;j++) {
        const [u,v]=archPoint(r+w,h,j/n);
        row.push(p(u,v+spring,spring+j*(r+rise)*.822/n));
      }
      return row;
    });
    for(let j=1;j<rows.length;j++) {
      const a=rows[j-1],b=rows[j];
      for(let i=1;i<a.length;i++)out.quad(a[i-1],b[i-1],b[i],a[i],col,shade);
    }
  }
}

export function archFill(out,x,y,z,r,spring,rise,col,shade=1,n=6) {
  if(spring>0)out.quad([x-r,y,z],[x+r,y,z],[x+r,y+spring,z],[x-r,y+spring,z],col,shade);
  for(const side of [-1,1]){
    let prev=[x+side*r,y+spring,z];
    for(let i=1;i<=n;i++) {
      const [u,v]=archPoint(r,rise,i/n);
      const next=[x+side*u,y+spring+v,z];
      out.triangle([x,y+spring,z],prev,next,col,shade);
      prev=next;
    }
  }
}

// A real opening. The web runs above the intrados, so the light and
// skyline seen through it are those on the far side of the building.
export function archway(work, {
  x=0,y=0,z=0,width=5,r=1.61,spring=3.42,rise=r,top=spring+rise+.72,
  depth=.86,thick=.246,side=true,color=C.ash,edge=C.chalk,detail=1,n=9,far=true
}) {
  const {wall,trim}=work;
  const w=width*.5,back=z-depth,h=y+spring,head=y+top;
  if(side&&w>r)for(const s of [-1,1])
    wall.box(x+s*(w+r)*.5,y+top*.5,z-depth*.5,w-r,top,depth,color,.963);
  for(const s of [-1,1]) {
    let u=r,v=0;
    for(let i=1;i<=n;i++){
      const [a,b]=archPoint(r,rise,i/n),u0=x+s*u,u1=x+s*a;
      const A=h+v,B=h+b;
      wall.quad([u0,A,z],[u1,B,z],[u1,head,z],[u0,head,z],color,.983);
      if(far)wall.quad([u0,A,back],[u1,B,back],[u1,head,back],[u0,head,back],color,.861);
      trim.quad([u0,A,z],[u1,B,z],[u1,B,back],[u0,A,back],color,.521);
      u=a;v=b;
    }
  }
  wall.quad([x-r,head,z],[x+r,head,z],[x+r,head,back],[x-r,head,back],color);
  if(!thick)return;
  const b=thick;
  const rim=detail>1?[[-.02,.01,.619],[.049,.34,.83],[.126,.41,1.24],
    [.22,.21,.693],[.462,.165,.792],[.54,.43,1.118],[.616,.483,.892],
    [.734,.211,.641],[.818,.331,1.04],[.912,.338,1.08],[1,.007,.846]]:
    [[0,-.029,.711],[.046,.29,.901],[.281,.47,1.218],[.923,.294,.884],[1,0,.738]];
  const at=(a,d)=>rim.map(([t,e,h])=>[t*b,d+a*b*e,h]);
  archivolt(trim,x,y,z,r,spring,rise,at(1,.008),edge,n);
  if(far)archivolt(trim,x,y,back,r,spring,rise,[[0,.017,.591],[.32*b,-.239*b,1.18],[b,-.199*b,.84],[b,.02,.668]],edge,n);
  if(detail>0)for(const s of [-1,1]){
    trim.box(x+s*(r+.428*b),h-.036*b,z,b*1.437,b*.462,b*1.496,edge,1,b*.137);
    trim.box(x+s*(r+.434*b),h-.388*b,z,b*1.187,b*.278,b*1.03,edge,.8,b*.091);
  }
}

// Recessed embrasure. Shadows spill under the lintel, but the reveal of
// the sill catches light even when a window is seen obliquely from above.
export function lancet(work,x,y,z,w,h,lit=false,detail=1,col=C.chalk,split=false) {
  const {trim,glass}=work,r=w*.5,rise=Math.min(h*.54,w*.918),spring=h-rise;
  const n=detail>1?6:detail?4:2,side=w*.126;
  archFill(trim,x,y,z+.004,r,spring,rise,C.ebony,.451,n);
  if(lit)archFill(glass,x,y+.074*w,z+.012,r*.879,spring-.071*w,rise*.881,lit===true?C.honey:lit,.893,n);
  if(!detail)return;
  const cut=detail>1?
    [[-.049,.013,.436],[.014,.109,.631],[.068,.145,1.164],[.102,.078,.761],[.138,.086,.891],[.191,.164,1.193],[.225,.108,.874],[.225,.004,.717]]:
    [[-.04,.008,.523],[.016,.096,.871],[.108,.094,1.13],[.139,.011,.676]];
  archivolt(trim,x,y,z,r,spring,rise,cut.map(([a,b,l])=>[a*w,b*w,l]),col,n);
  trim.box(x,y-.036*w,z+w*.074,w*(detail>1?1.588:1.361),w*.114,w*.294,col,.941);
  if(detail>1){
    trim.box(x,y-.118*w,z+.033*w,w*1.374,w*.073,w*.237,col,.684);
    for(const s of [-1,1])trim.box(x+s*(r+side*.728),y+spring,z+.037*w,w*.346,w*.131,w*.284,col,1.063);
  }
  if(split) {
    trim.box(x,y+spring*.491,z+w*.053,w*.078,spring*1.009,w*.093,col,.93);
    const py=y+spring-w*.062;
    for(const s of [-1,1]){
      const u=x+s*w*.23;
      archivolt(trim,u,py,z,w*.201,0,w*.43,[[0,.067*w,.786],[.066*w,.098*w,1.14]],col,4);
    }
    const c=y+spring+rise*.566;
    const circ=Array.from({length:13},(_,j)=>[x+.148*w*Math.sin(j*PI/6),c+.148*w*Math.cos(j*PI/6),z+.091*w,.038*w]);
    trim.tube(circ,col,4,1.194);
  }
}

export function slit(work,x,y,z,w,h,tone=0x291d1c) {
  const r=w*.5,b=w*.154;
  const out=work.trim,top=y+h;
  out.quad([x-r,y,z],[x+r,y,z],[x+r,top,z],[x-r,top,z],tone,.386);
  out.quad([x-r,y,z],[x-r,y-b,z+b],[x+r,y-b,z+b],[x+r,y,z],C.chalk,1.123);
  out.quad([x-r,y,z],[x-r-b, y-b,z+b],[x-r-b,top,z+b],[x-r,top,z],C.ash,.946);
  out.triangle([x-r,top,z],[x+r,top,z],[x,top+.432*w,z],tone,.525);
}

// Horizontal courses around a shaft with a square or polygonal plan.
// For a square the half-width, rather than circumradius, is specified.
export function band(out,x,y,z,r,h,col=C.ash,shade=1,n=4,start=r) {
  const p=PI/n;
  out.prism(x,y,z,start/Math.cos(p),r/Math.cos(p),h,col,n,shade,p);
}

export function spear(work,x,y,z,h,scale=1) {
  const out=work.gilt;
  out.turn(x,z,[[y,h*.068,.87],[y+h*.137,h*.081,1.184],[y+h*.242,h*.037,.729],
    [y+h*.342,h*.074,1.319],[y+h*.411,h*.061,.918],[y+h*.482,h*.026,.817],
    [y+h,h*.002,1.16]],C.brass,5);
}

// Pitched slate planes with a flared bellcast at the foot, slightly
// concave shoulders and real projecting lead hips. The U coordinate and V radius
// address the vertical incision marks in the metal engraving shader.
export function needle(work,x,y,z,half,height,n=4,tint=C.slate,detail=1,lean=0,finial=true) {
  // Only the tall, fully dressed octagons above the nave receive the
  // church profiles. Short spires, pinnacles and flooded roofs retain
  // the older, shallower slate construction.
  if(finial&&detail>1&&n===8&&half>2&&height>4*half){
    steeple(work,x,y,z,half,height,n,tint,lean,height>5*half?'spire':'choir');
    return;
  }
  const frame=PI/n,rad=half/Math.cos(frame),h=height;
  const profile=detail?[[-.007,1,.433],[.015,1.013,.951],[.074,.894,1.123],[.226,.723,.989],
    [.573,.382,.936],[.918,.066,.887],[1,.003,1]]:[[-.006,1,.64],[.134,.798,1],[1,.006,.943]];
  const pt=(a,j,u)=>{
    const [t,r,l]=profile[j];
    return [x+lean*t*t+rad*r*Math.sin(a),y+h*t,z+rad*r*Math.cos(a),l,4+u,r];
  };
  for(let i=0;i<n;i++){
    const a=TAU*i/n-frame,b=TAU*(i+1)/n-frame;
    const shade=.876+.151*Math.cos(i*2.113+.86);
    const ribs=[];
    for(let j=0;j<profile.length;j++){
      if(j)work.spire.quad(pt(a,j-1,i/n),pt(b,j-1,(i+1)/n),pt(b,j,(i+1)/n),pt(a,j,i/n),tint,shade);
      ribs.push([...pt(a,j,i/n).slice(0,3),half*(.0053+.0121*profile[j][1])]);
    }
    if(detail)work.trim.tube(ribs,detail>1?0x917056:0x74533e,4,.947);
  }
  if(detail>1&&half>2.24)for(const t of [.224]){
    const r=half*(t<.4?.746:.389);
    band(work.trim,x+lean*t*t,y+h*t,z,r,h*.0028,0x77503c,.53,n,r*1.011);
  }
  band(work.trim,x,y-half*.073,z,half*1.016,half*.079,0x714d39,.943,n,half*.942);
  if(detail&&finial&&half>=.72)spear(work,x+lean,y+h-.167,z,Math.min(h*.222,1.629));
}

export function gable(work,x,y,z,w,d,h,shade=C.slate,edge=C.ash,dormer=false) {
  const r=w/2,t=d/2;
  for(const s of [-1,1]){
    const f=z+s*t;
    work.wall.triangle([x-r,y,f],[x+r,y,f],[x,y+h,f],edge,.865);
    const w0=.057*Math.min(h,3);
    const a=[x+s*(r+.19),y-.099,z+t+.259],b=[x+s*(r+.19),y-.099,z-t-.259];
    const c=[x,y+h+.096,z-t-.259],e=[x,y+h+.096,z+t+.259];
    work.roof.quad(a,b,c,e,shade,.925);
    work.trim.rod(a,b,w0*.813,edge,4);
    work.trim.rod(a,e,w0,edge,5);work.trim.rod(b,c,w0,edge,5);
    if(dormer) {
      const count=Math.max(1,Math.floor(d/4.43));
      for(let i=0;i<count;i++){
        const face=block(),pitch=Math.min(.81,w*.11);
        const side=2.14*r/w;
        const dist=z+d*(.5-(i+.5)/count);
        face.wall.box(0,pitch*.613,-.36,pitch*1.41,pitch*1.237,1.714,edge,.823);
        face.trim.triangle([-pitch*.704,pitch*1.198,.51],[pitch*.704,pitch*1.198,.51],[0,pitch*2.227,.51],edge,.974);
        lancet(face,0,.142,.512,pitch*.61,pitch*1.166,false,1,edge);
        for(const sign of [-1,1])
          face.roof.quad([sign*pitch*.834,pitch*1.203,.58],[sign*pitch*.834,pitch*1.203,-pitch*3.01],[0,pitch*2.25,-pitch*3.01],[0,pitch*2.25,.58],C.copper);
        place(work,face,x+s*r*.608,y+h*.207,dist,s*PI/2);
      }
    }
  }
  work.trim.rod([x,y+h+.091,z+t+.291],[x,y+h+.091,z-t-.291],.11,C.copper,5);
}
