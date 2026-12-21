import {PI,TAU} from './land.js';
import {pigment as C} from './city-fabric.js';

const copper=0x925f42,lead=0x55403a,patina=0x59665a,shade=0x352826;

// A little hood over a real opening in one slate facet. The boards
// stand apart, with a recessed dark return at the back of the throat.
function vent(trim,point,low,high,next,span,wide) {
  const h=high.y-low.y,w=span,front=low.r+.14*w,back=high.r-.52*w;
  const p=(u,v,d,l=1)=>point(low,u*w,v,front+d*w,l);
  const throat=(s,v,d,l)=>point(low,s*w,v,d,l);
  for(const s of [-1,1]){
    const a=point(low,s*w,0,low.r),b=point(high,s*w,0,high.r);
    const foot=p(s,0,0),head=p(s,h,0);
    trim.quad(a,b,head,foot,lead,s>0?.773:.97);
    trim.quad(a,b,throat(s,h,back,.41),throat(s,0,back,.27),shade);
    trim.quad(foot,head,p(s*.793,h,.078,1.092),p(s*.793,0,.078,.801),copper);
    trim.quad(p(s*.793,0,.078),p(s*.793,h,.078),p(s*.793,h,-.32),p(s*.793,0,-.32),lead,.741);
  }
  trim.quad(throat(-1,0,back,.317),throat(1,0,back,.319),
    throat(1,h,back,.486),throat(-1,h,back,.487),C.ebony);
  for(const v of [0,h]){
    const j=v?high:low;
    const a=point(j,-w,0,j.r),b=point(j,w,0,j.r);
    trim.quad(a,b,throat(1,v,back,.43),throat(-1,v,back,.43),shade,.56);
    trim.quad(a,b,p(1,v,0),p(-1,v,0),lead,.813);
  }
  const sill=(s)=>[p(s*1.094,.071*w,.169),p(s*1.094,-.044*w,.203),
    p(s*1.094,-.143*w,.039),p(s*1.094,-.116*w,-.298),p(s*1.094,.071*w,-.298)];
  trim.wall(sill(-1),sill(1),copper,.927);
  const n=wide?3:2;
  for(let j=0;j<n;j++) {
    const y=(j+.37)*h/n;
    trim.quad(p(-.884,y,-.041,.718),p(.884,y,-.041,.762),
      p(.884,y+.557*h/n,-.291,1.138),p(-.884,y+.557*h/n,-.291,1.024),patina);
    trim.quad(p(-.884,y,-.041),p(.884,y,-.041),p(.884,y-.067*w,-.06),p(-.884,y-.067*w,-.06),lead,.49);
  }
  const lift=w*(wide?1.03:1.38);
  const peak=p(0,h+lift,0),ridge=p(0,h+lift+.152*w,.352);
  const t=lift*.82/(next.y-high.y);
  const heel=point(high,0,lift*.82,high.r+t*(next.r-high.r)-.082*w);
  heel[0]+=t*(next.x-high.x);
  for(const s of [-1,1]) {
    const tip=p(1.26*s,h-.062*w,.389),tail=point(high,1.26*s*w,-.062*w,high.r-.28*w);
    const cheek=p(1.221*s,h-.182*w,.365),crown=p(0,h+lift-.041*w,.323);
    trim.triangle(p(0,h,0),p(s,h,0),peak,shade,1.072);
    trim.quad(ridge,tip,tail,heel,s<0?lead:patina,s<0?.751:1.127);
    trim.quad(ridge,crown,cheek,tip,copper,1.092);
    trim.quad(crown,cheek,p(s,h,0),peak,lead,.726);
    trim.quad(tip,cheek,point(high,1.221*s*w,-.182*w,high.r-.28*w),tail,lead);
  }
}

// A square bell lantern on the tall tower behind the western ward.
// One shaft at each corner carries the separate cap above the openings.
function bell(q,base,top) {
  const r=base.r,a=base.y,b=top.y;
  for(const [v,s] of [[base,1],[top,-1]]){
    const plate=(k,d,l)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,w])=>
      [v.x+r*k*u,v.y+s*d*r,v.z+r*k*w,l]);
    const first=plate(.967,-.196,.62),rim=plate(1.246,-.046,.886),last=plate(1.174,.091,1.119);
    q.trim.wall(first,rim,lead,.92,false);
    q.trim.wall(rim,last,copper,.967,false);
    q.trim.face(last,lead,.735);
  }
  for(const u of [-1,1])for(const w of [-1,1]){
    const x=base.x+r*.84*u,z=base.z+r*.84*w;
    q.trim.turn(x,z,[[a,.199*r,.642],[a+.302*r,.136*r,.976],
      [b-.334*r,.132*r,1.116],[b,.226*r,.863]],C.ash,5,PI/4);
  }
  const y=a+(b-a)*.227;
  q.gilt.turn(base.x,base.z,[[y,.459*r,.594],[y+.092*r,.47*r,1.043],
    [y+.298*r,.347*r,.847],[b-.433*r,.274*r,.986],[b-.279*r,.107*r,.663],[b,.08*r,.692]],copper,7);
}

function crest(q,top,height,style) {
  const {x,y,z}=top;
  const tall=style==='spire',open=style==='watch'||tall;
  const h=Math.min(1.629,height*.222)-.167;
  const stations=open?[[-.125,.083],[.037,.109],[.111,.048],[.197,.059],[.771,.024],[1,.004]]:
    [[-.112,.074],[.068,.098],[.193,.057],[.31,.092],[.459,.043],[1,.005]];
  q.gilt.turn(x,z,stations.map(([v,r],i)=>[y+h*v,r*h,i%2?.998:.764]),C.brass,6);
  if(!open)return;
  // The two folded leaves spring from the ferrule and meet the pin above.
  for(const s of [-1,1]){
    const stem=[[.122,.017,.037],[.279,.189,.039],[.42,.211,.036],
      [.606,.128,.031],[.794,.009,.017]];
    q.gilt.tube(stem.map(([v,u,r])=>[x+s*h*u,y+h*v,z+s*h*u*(tall?.624:-.157),h*r]),copper,4,1.09);
  }
}

// The lower folds sit on the existing top course. Every slate point
// carries the angular fraction around the roof and its local radius.
// The city engraving divides those coordinates after interpolation.
export function steeple(q,x,y,z,half,h,n,tint,lean,style) {
  const broad=style==='watch',tower=style==='lantern',spire=style==='spire',choir=style==='choir';
  const profile=broad?
    [[-.007,.994],[.027,1.013],[.094,.879],[.174,.787],[.357,.525],[.539,.331],[.813,.12],[1,.009]]:
    tower?
    [[-.007,.991],[.021,1.016],[.063,.914],[.245,.667],[.544,.353],[.711,.155],[.858,.181],[.917,.08],[1,.009]]:
    spire||choir?
    [[-.006,.976],[.017,1.018],[.063,.864],[.149,.72],[.245,.593],[.568,choir?.318:.289],[.857,.105],[1,.012]]:
    [[-.007,.994],[.021,1.019],[.076,.878],[.163,.748],[.349,.516],[.632,.243],[.927,.044],[1,.011]];
  const bend=broad?-.162:tower?.214:choir?-.114:spire?.193:-.078;
  const rows=profile.map(([t,r],j)=>({x:x+lean*t*t+bend*t*(1-t),y:y+h*t,z,
    r:r*half,v:r,l:[.48,1.072,1.169,.913,1.044,.954,.931,.835,.721][j]}));
  const width=Math.tan(PI/n),k=1/Math.cos(PI/n);
  const home=(level,r,l)=>Array.from({length:n},(_,i)=>{
    const a=TAU*(i-.5)/n;
    return [x+Math.sin(a)*k*r,y+level,z+Math.cos(a)*k*r,l];
  });
  const toe=home(-half*.073,half*.946,.653),lip=home(half*.014,half*1.024,1.047);
  q.trim.wall(toe,lip,lead,1,false);
  q.trim.wall(lip,home(half*.031,half*.991,.821),copper,.951,false);
  for(let i=0;i<n;i++){
    const a=TAU*i/n,c=Math.cos(a),s=Math.sin(a);
    const point=(v,u,h,d,l=1)=>[v.x+u*c+d*s,v.y+h,v.z+d*c-u*s,l];
    const slate=(v,u)=>[...point(v,u,0,v.r,v.l),4+(i+.5+.5*u/(width*v.r))/n,v.v];
    const light=.903+.146*Math.cos(i*2.113+.86);
    // The gable returns are set into the pitch, between two folded hips.
    const hood=(broad&&i===0)||(style==='gate'&&i===2)||(choir&&i===0);
    const w=hood?Math.min(.729*rows[4].r*width,.49*(rows[4].y-rows[3].y)):0;
    const seam=v=>{
      const t=a-PI/n,co=Math.cos(t),si=Math.sin(t),d=k*v.r;
      const b=Math.min(v.r*.196,.009+.015*v.r);
      const p=(f,g,l)=>[v.x+si*(d+f)+co*g,v.y,v.z+co*(d+f)-si*g,l];
      return [p(-b*(width+.29),-b,.651),p(b*.68,0,1.243),p(-b*(width+.29),b,.873)];
    };
    for(let j=1;j<rows.length;j++){
      const lo=rows[j-1],hi=rows[j];
      if(tower&&j===6)continue;
      const L=lo.r*width,U=hi.r*width;
      // Split the two adjoining courses at the same points as the
      // reveals so both sides of each join use identical vertices.
      if(hood&&j===3){
        q.spire.face([slate(lo,-L),slate(lo,L),slate(hi,U),slate(hi,w),slate(hi,-w),slate(hi,-U)],tint,light);
      }else if(hood&&j===4){
        q.spire.quad(slate(lo,-L),slate(lo,-w),slate(hi,-w),slate(hi,-U),tint,light);
        q.spire.quad(slate(lo,w),slate(lo,L),slate(hi,U),slate(hi,w),tint,light);
        vent(q.trim,point,lo,hi,rows[5],w,broad);
      }else if(hood&&j===5){
        q.spire.face([slate(hi,U),slate(hi,-U),slate(lo,-L),slate(lo,-w),slate(lo,w),slate(lo,L)],tint,light);
      }else q.spire.quad(slate(lo,-L),slate(lo,L),slate(hi,U),slate(hi,-U),tint,light);
      const r=seam(lo),d=seam(hi);
      for(let m=0;m<2;m++)q.trim.quad(r[m],r[m+1],d[m+1],d[m],broad?copper:0x89644d,.957);
    }
  }
  if(tower)bell(q,rows[5],rows[6]);
  crest(q,rows.at(-1),h,style);
}
