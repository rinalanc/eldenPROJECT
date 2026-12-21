import {PI,TAU,mix,random} from './land.js';
import {block,place,pigment as C} from './city-fabric.js';
import {archway,archivolt,band,lancet,slit,needle} from './city-mason.js';
import {steeple} from './city-steeple.js';

// The upper wall is pushed forward on an open row of supports. The
// shadow across the resulting slot is deepest under the coping.
function corbel(shape,x,y,z,w,h,d,col,light=1) {
  const a=x-w*.5,b=x+w*.5;
  // The lower profile turns inward at its knuckle. Fan the caps from
  // the back top corner, which sees every edge on that concave face.
  const rim=[[0,0],[0,-1],[.38,-.89],[.55,-.52],[.87,-.34],[1,0]];
  const side=t=>rim.map(([v,u])=>[t,y+h*u,z+v*d,.72+.24*v]);
  shape.wall(side(a),side(b),col,light);
}

function straight(out,...args) {out.box(...args);}

// A single closed course follows the corners of a polygonal tower.
// Each return ends at the bisector of its corner. No pair of horizontal
// end caps crosses beneath the next face of the crown.
function belt(out,n,y,z,h,d,col,light) {
  const k=1/Math.cos(PI/n),inner=(z-d*.5)*k,outer=(z+d*.5)*k;
  const low=y-h*.5,high=y+h*.5;
  const corner=(i,r,v,b)=>[r*Math.sin(i),v,r*Math.cos(i),b];
  for(let j=0;j<n;j++){
    const a=TAU*(j-.5)/n,b=TAU*(j+.5)/n;
    const tone=light*(.918+.108*Math.sin(j*7.07));
    for(const r of [inner,outer])out.quad(corner(a,r,low,.837),corner(b,r,low,.837),
      corner(b,r,high,1.046),corner(a,r,high,1.046),col,tone);
    for(const h of [low,high])out.quad(corner(a,inner,h,.784),corner(b,inner,h,.784),
      corner(b,outer,h,1),corner(a,outer,h,1),col,h===high?tone:tone*.719);
  }
}

export function parapet(work,x,y,z,width,h=.96,interval=1.73,seed=20,cap=C.ash) {
  parapetFace(straight,work,x,y,z,width,h,interval,seed,cap);
}

function parapetFace(course,work,x,y,z,width,h,interval,seed,cap,sides=0,deck=-Infinity) {
  const rand=random(seed);
  const n=Math.max(2,Math.round(width/interval));
  const depth=Math.min(.791,h*.674);
  // On a polygon the innermost edge of the projecting cap has the
  // least room. At maximum stone width the end faces are (n-.34)
  // pitches apart, plus .038 for the two edges of the coping.
  const room=sides?2*(z-(depth+.059)*.5)*Math.tan(PI/sides)-.059:Infinity;
  const w=Math.min(width/n,room/(n-.34));
  const {wall,trim}=work;
  const lower=Math.max(y-h*.4655,deck),upper=y+h*.0535;
  course(wall,x,(lower+upper)*.5,z,width+.007,upper-lower,depth,C.ash,.912);
  course(trim,x,y+h*.057,z,width+.046,h*.087,depth+.132,cap,1.063);
  for(let i=0;i<n;i++){
    const px=x+(i+.5-n*.5)*w;
    const size=h*rand(.831,1.016);
    const span=w*rand(.52,.66);
    const worn=rand()<.142;
    const height=worn?size*rand(.52,.77):size;
    // Bed each merlon in the coping above the wall. This keeps the
    // irregular stone depth independent of the course below it.
    const base=.066*h,head=height*.98;
    wall.box(px,y+(base+head)*.5,z,span,head-base,depth*rand(.93,1.03),cap,rand(.82,1.09),.041);
    if(worn)continue;
    trim.box(px,y+height*.973,z,span+.038,.079*h,depth+.059,cap,rand(.954,1.109),.031);
  }
}

export function bracketCourse(work,x,y,z,w,unit=.65,faces=5,col=C.ash,narrow=false) {
  bracketFace(straight,work,x,y,z,w,unit,faces,col,narrow);
}

function bracketFace(course,work,x,y,z,w,unit,faces,col,narrow) {
  const {wall,trim}=work,p=w/faces;
  const reach=unit*.703;
  // Pillows and the projecting head moulding.
  course(trim,x,y-unit*.746,z,w+.12,unit*.144,unit*.326,col,.81);
  for(let i=0;i<faces;i++){
    const u=x-w*.5+(i+.5)*p;
    const shade=.738+.237*Math.cos(i*4.51+.9);
    if(narrow){
      trim.quad([u-p*.271,y-.648*unit,z+.034],[u+p*.271,y-.648*unit,z+.034],
        [u+p*.299,y,z+reach],[u-p*.299,y,z+reach],col,shade);
    }else{
      corbel(trim,u,y,z-.058,p*.482,unit,reach+.041,col,shade);
      trim.box(u,y-unit*.079,z+reach*.557,p*.609,unit*.164,reach*1.04,col,shade*1.13);
    }
  }
  course(wall,x,y+unit*.236,z+reach*.356,w+.028,unit*.523,reach*1.203,col,.82);
  course(trim,x,y-.038*unit,z+.039+reach*.516,w+.036,unit*.119,reach*1.113,col,.768);
  course(trim,x,y+.509*unit,z+reach*.367,w+.043,unit*.145,reach*1.47,C.chalk,.963);
}

function roofLine(work,r,n,top,style,color,crown,rich,tint) {
  const w=2*r*Math.tan(PI/n), lip=Math.min(r*.21,.473),size=r+lip;
  const high=crown>0;
  const b=block(),span=2*(r+lip*.109)*Math.tan(PI/n);
  const width=lip*2.05;
  const miter=(layer,x,y,z,w,h,d,col,l)=>belt(layer===b.trim?work.trim:work.wall,n,y,z,h,d,col,l);
  bracketFace(miter,b,0,top-width*.532,r,w+.056,width,Math.max(2,Math.floor(w/(width*.982))),color,!rich);
  if(!high){
    const parapetHeight=Math.min(r*.408,1.158);
    // The flared cornice is the floor of the tower. Seat the parapet
    // just inside its upper lip and keep the central deck in one piece.
    parapetFace(miter,b,0,top+parapetHeight*.224,r-.12+lip*.41,span,parapetHeight,
      1.348*parapetHeight,Math.floor(r*74),color,n,top+.096*width);
    for(let i=0;i<n;i++) {
      const a=TAU*(i+.5)/n,rad=(r+.111)/Math.cos(PI/n);
      const edge=Math.min(.911,r*.269),height=parapetHeight*1.221;
      work.wall.box(Math.sin(a)*rad,top+height*.453,Math.cos(a)*rad,edge,height,edge,color,.94,.043,a-PI*.25);
    }
  }
  for(let i=0;i<n;i++)place(work,b,0,0,0,TAU*i/n,1,1,1,.918+.108*Math.sin(i*7.07));
  band(work.trim,0,top-.382*width,0,size,.513*width,color,1.03,n,r-.043);
  if(high){
    const drift=.062*Math.sin(r*7.61),half=r+lip*1.164;
    if(style)steeple(work,0,top+.071,0,half,crown,n,tint,drift,style);
    else needle(work,0,top+.071,0,half,crown,n,tint,rich?2:crown>4?1:0,drift);
  }
}

function dart(work,u,y,z,w,h,color) {
  // A tiny slit is a cut into a battered wall, with a narrow lit
  // chamfer around three sides and a short hood thrown over the sill.
  const {trim}=work;
  const a=u-w*.5,b=u+w*.5,t=y+h,v=z+.063;
  trim.quad([a,y,z],[b,y,z],[b,t,z],[a,t,z],0x201917,.392);
  trim.quad([a-.041,y-.032,v],[a,y,z],[a,t,z],[a-.041,t+.021,v],color,.746);
  trim.quad([b,y,z],[b+.068,y-.047,v],[b+.068,t+.021,v],[b,t,z],color,.547);
  trim.quad([a-.059,y-.032,v],[b+.081,y-.047,v],[b,y,z],[a,y,z],color,1.168);
}

export function watchtower(work,{
  x=0,y=0,z=0,r=2,h=11,roof=0,n=4,yaw=0,colour=C.ash,slate=C.slate,
  detail=1,tidy=false,vacant=false,lit=false,visor=false,step=0,
  slitHeight=1.38,lean=0,seed=1
}={}) {
  const q=block(),{wall,trim}=q,rand=random(seed);
  const front=2*r*Math.tan(PI/n),foot=Math.min(h*.203,r*.844);
  const head=visor?Math.min(r*1.56,h*.396):0;
  if(step)band(wall,0,-.036,0,r,foot+.036,colour,.921,n,r+step);
  band(wall,0,step?foot-.029:0,0,r,h-(step?foot-.029:0)-head,colour,.989,n);
  if(step)band(trim,0,foot-.043,0,r+.073,.168,colour,1.033,n,r+.119);
  if(!tidy){
    const d=Math.min(.417,r*.139);
    band(trim,0,h*.335,0,r+d*.58,d*.428,colour,.911,n,r+.037);
    if(detail)band(trim,0,h*.335+d*.413,0,r+d*.39,d*.341,colour,1.058,n,r+d*.58);
  }
  if(visor){
    belt(wall,n,h-head+.048,r-.162,.263,.425,colour,.886);
    belt(trim,n,h-head+.206,r+.037,.191,.258,C.chalk,.87);
  }
  for(let s=0;s<n;s++){
    const a=TAU*s/n;
    const face=block(),width=front*1.003;
    if(visor){
      const w=width*.241,bottom=h-head+.133,depth=Math.min(.441,r*.219);
      const spring=head-w*1.642-.773,joint=bottom+spring,back=r-depth;
      archway(face,{x:0,y:bottom,z:r,width,r:w,spring,rise:w*1.339,side:false,
        top:head-.133,depth,thick:Math.min(.18,r*.091),detail:0,n:6,color:colour,edge:colour});
      // The two returns at each corner share an arris from the base
      // of the gallery to its cornice. Stop the reveal at the spring.
      for(const sign of [-1,1]){
        const jamb=(y,d)=>[sign*w,y,d],corner=(y,d)=>[sign*d*Math.tan(PI/n),y,d];
        for(const z of [r,back])for(const [lo,hi] of [[bottom,joint],[joint,h]]){
          face.wall.quad(jamb(lo,z),corner(lo,z),corner(hi,z),jamb(hi,z),colour,z===r?.963:.841);
        }
        face.wall.quad(jamb(bottom,r),jamb(joint,r),jamb(joint,back),jamb(bottom,back),colour,.686);
      }
      if(detail>1)face.trim.prism(0,bottom+.058,r-.082,.114,.086,head-.473,C.ash,6,.91);
    }
    if(!vacant){
      const window=lit&&s===0;
      const cy=h-head-Math.min(3.59,r*1.694);
      const w=Math.min(.534,front*.178);
      if(detail>1||window) {
        lancet(face,0,cy,r+.017,w*1.681,slitHeight*1.46,window,detail>1?2:1,colour);
      }else if(detail) dart(face,0,cy+.333,r+.016,w*.61,slitHeight,colour);
      else slit(face,0,cy,r+.018,w*.791,slitHeight);
      if(cy>6.12&&detail>0) {
        const shift=rand(-.196,.196)*front;
        dart(face,shift,Math.max(foot+.62,cy*.62),r+.022,w*.459,slitHeight*.861,colour);
      }
    }
    if(detail>1){
      // Alternating dressed corner stones return the reveal around the
      // shoulder. Its lower stones project farther than the upper ones.
      for(let i=0;i<Math.ceil((h-head)*1.577);i++){
        const sy=i*.634,hw=i%2?.376:.737;
        if(sy+1.192>h-head||step&&sy<foot)continue;
        const px=width*.5-hw*.5;
        face.trim.box(px,sy+.292,r+.011,hw,.617,.105,colour,rand(.78,1.092),.026);
      }
    }
    place(q,face,0,0,0,a);
  }
  // The full-size ward towers differ by purpose. The west watch has
  // a broad hood. The lit gallery has its own open bell lantern.
  let style;
  if(detail&&r>2&&roof>5){
    if(n===6)style='watch';
    if(n===4)style=lit&&visor?'lantern':visor&&detail>1?'gate':'slate';
  }
  roofLine(q,r,n,h,style,colour,roof,detail>0,slate);
  // The whole body, from its slits to its weathercock, leans together.
  // The discontinuities of the rest of the court remain independent.
  if(lean)for(const shape of Object.values(q))for(let j=0;j<shape.p.length;j+=3)shape.p[j]+=lean*shape.p[j+1]/h;
  place(work,q,x,y,z,yaw);
}

export function highWindow(work,x,y,z,w,h,light=false,edge=C.ash) {
  const p=block(),r=w*.5,top=h-w*.62;
  const recess=0x2b2524;
  p.trim.quad([-r,0,0],[r,0,0],[r,top,0],[-r,top,0],recess,.461);
  for(let i=0;i<8;i++){
    const a=i*PI/8,b=a+PI/8;
    p.trim.triangle([0,top,0],[r*Math.cos(a),top+w*.615*Math.sin(a),0],
      [r*Math.cos(b),top+w*.615*Math.sin(b),0],recess,.574);
  }
  const q=w*.064;
  // Keep both outer reveals inside the archivolt. The inner ends of
  // the projecting sills stop either side of the central mullion.
  for(const s of [-1,1])lancet(p,s*w*.242,.12,.026,w*.346,top+.128,light&&s<0,1,edge);
  archivolt(p.trim,0,0,.043,r,top,w*.615,[[0,0,.562],[q,2.14*q,.87],[1.19*q,2.79*q,1.16],[q*2.35,q*.668,.561]],edge,9);
  p.trim.box(0,-q,0,w*1.497,q*2.217,q*6.81,edge,1.044,.043);
  for(const side of [-1,1])corbel(p.trim,side*w*.491,-2.03*q,0,w*.163,w*.252,w*.184,edge,.974);
  place(work,p,x,y,z);
}
