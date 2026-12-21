import {PI,TAU,random} from './land.js';
import {arch} from './masonry.js';
import {Carving} from './carve.js';
import {aisle,chamber,shelfY,windowCenter} from './library-route.js';
import {green,cream,oak,walnut,brass,ivory,iron,chain,candle,applyParts} from './library-studio.js';

const arc=TAU/32,deck=2*(shelfY(PI)-chamber.y);

function ironwork(studio,group) {
  const parts=studio.pieces(),q=parts.gilt;
  const w=Math.tan(arc*.5)*24.671;
  // This low brass rail leaves the eye a clear view into the well.
  const rod=(u,h,v,k,r,c,sides=5)=>q.rod([u,h-u*.056,.019],[v,k-v*.056,.019],r,c,sides);
  rod(-w,.823,w,.823,.041,ivory);
  rod(-w,.753,w,.753,.021,brass);
  rod(-w,.169,w,.169,.032,0x825530);
  for(let j=-4;j<=4;j++){
    const x=j*w*.212,y=-.056*x;
    rod(x,.062,x,.79,j%2===0?.029:.018,0x936131,4);
    if(j%2===0)q.prism(x,y+.651,.019,.051,.031,.073,brass,5);
    if(j%2===1||j%2===-1){
      const p=[];
      for(let s=0;s<=8;s++){
        const a=TAU*s/8,u=x+.176*Math.sin(a);
        p.push([u,.462-.056*u+.256*Math.cos(a),.019,.013]);
      }
      q.tube(p,brass,4);
    }
  }
  const positions=[];
  for(let k of [-2,-1,0,1,2,3])for(let j=-14;j<=14;j++){
    if(Math.abs(j)<=1&&(k===0||k===1)||j< -12&&k>=2)continue;
    if(k!==0&&(j+2*k+35)%4!==0)continue;
    if(k===0&&(j+30)%4===1)continue;
    const a=j*arc;
    const f=aisle(a,24.667);
    positions.push([f.x,f.y+deck*k,f.z,a+PI*.5,k?.576:.84]);
  }
  studio.mount(parts,'Brass balustrades of the reading floors',group,false,positions);
}

function pier(q,start,end,r=1) {
  // One tapering archivolt, with a second slender rib returning to the
  // abutment. The string course runs above on independent masonry.
  const x=end[0]-start[0],z=end[2]-start[2],y=end[1]-start[1];
  const span=Math.hypot(x,z),u=x/span,v=z/span;
  const rnd=random((start[0]*4531)|0);
  const at=(s,h,w)=>[start[0]+u*s-v*w,start[1]+h,start[2]+v*s+u*w];
  const p=(f,j,side)=>{
    const t=PI*.478*f;
    return at(span*(1-Math.cos(t)),y*Math.sin(t)+j*r*(1.274-.627*f),side*r*.377);
  };
  for(let i=0;i<17;i++) {
    const a=(i+.005)/17,b=(i+.997)/17;
    const side=s=>[p(a,0,s),p(b,0,s),p(b,1,s),p(a,1,s)];
    q.stone.wall(side(-1),side(1),green,rnd(.616,.934));
  }
  for(let j of [-1,1]){
    q.stone.tube(Array.from({length:27},(_,i)=>[...p(i/26,.836,j*1.043),.096*r]),cream,6,.863);
    q.gilt.tube(Array.from({length:20},(_,i)=>[...p(i/19,.985,j*1.073),.021*r]),brass,4,.618);
  }
  q.stone.rod(at(0,0,0),at(0,-28,0),.391*r,green,7,.519*r,.786);
  q.stone.prism(start[0],start[1]-.582,start[2],.632*r,.753*r,.483*r,0x798470,8,.609);
}

export const archPosts=[aisle(-2.349,24.42),aisle(2.671,24.42),aisle(-2.525,24.334),aisle(2.832,24.32)];

function flankingArches(out) {
  const {x,y,z}=windowCenter;
  // Long counter-thrust arches spring from the outer reading aisles,
  // clearing the pool of sun directed at the final book.
  const yaw=Math.atan2(chamber.x-x,chamber.z-z),c=Math.cos(yaw),s=Math.sin(yaw);
  const goal=(u,h,w)=>[x+u*c+w*s,y+h,z-u*s+w*c];
  for(let side of [-1,1]){
    const at=archPosts[side<0?0:1];
    const q=goal(side*8.391,-.32,.41);
    pier(out,[at.x,9.085,at.z],q,.952);
    const e=archPosts[side<0?2:3];
    const top=goal(side*9.112,-5.21,.298);
    pier(out,[e.x,5.381,e.z],top,.674);
    for(let j=0;j<3;j++){
      const [u,v,w]=goal(side*(7.736+j*.468),4.472,.341);
      out.stone.prism(u,v-77,w,.501-.043*j,.241,77-.31*j,0x59604b,8,.306);
      for(let h of [-61,-47,-32,-21,-13,-4])out.stone.prism(u,v+h-.131*j,w,.416,.567,.336,green,8,.317);
    }
  }
}

// Chained codices are laid beside the low gallery rail and a few stand
// loosely tied by their clasps at the two ends of the keeper's circuit.
function chainedBook(pieces,x,y,z,yaw,size,pigment=0x9d432a,lace=true) {
  const {hide,paper,gilt}=pieces;
  const leaves=new Carving(),boards=new Carving(),gold=new Carving();
  leaves.box(0,.081,0,.344,.112,.467,0xe7b874,.826,.008);
  for(let h of [.019,.149]){
    boards.box(0,h,0,.381,.033,.521,pigment,1,.014);
    gold.box(0,h-.007,0,.384,.004,.524,brass,.927,.016);
  }
  boards.box(-.186,.084,0,.048,.133,.52,pigment,1.068,.019);
  for(let v of [-.191,-.136,.136,.193])gold.box(-.194,.084,v,.047,.162,.014,brass,.846);
  for(let s of [-1,1]){
    gold.box(.141*s,.168,0,.006,.007,.41,brass);
    gold.box(0,.168,.201*s,.284,.006,.007,brass);
    gold.box(.173,.113,.146*s,.051,.132,.051,brass,.93,.007);
  }
  for(let r of [.046,.059,.093]) {
    const line=[];
    for(let i=0;i<=10;i++)line.push([r*Math.cos(i*.2*PI),.169,r*Math.sin(i*.2*PI),.0034]);
    gold.tube(line,ivory,3,.877);
  }
  if(lace)chain(gold,[.186,.118,.146],[.371,-.204,.449],.071,.028,0xc68944,4);
  hide.append(boards,x,y,z,yaw,size);
  paper.append(leaves,x,y,z,yaw,size);
  gilt.append(gold,x,y,z,yaw,size);
}

// A few interrupted readings on the unwalkable lip. The fore edges
// bend up from red leather boards. An illuminated initial at the head
// of a column and ragged line endings remain legible at arm's length.
function abandonedReading(out,angle,level,size,yaw,binding,seed) {
  const {paper,hide,gilt,iron:script}=out;
  const p=aisle(angle,24.979),rnd=random(seed);
  const a=angle-PI/2+yaw,c=Math.cos(a),s=Math.sin(a);
  const place=(x,y,z)=>[p.x+size*(c*x+s*z),p.y+level*deck+size*y,p.z+size*(c*z-s*x)];
  const v=(u,t,side,lift=0)=>{
    const w=.343*u;
    const f=Math.min(4,Math.floor(5*u)),left=f/5,right=(f+1)/5;
    const fold=a=>.05*(1-Math.exp(-a*16))+.041*Math.sin(a*PI)+.023*a*a*side;
    const h=.088+fold(left)*(f+1-5*u)+fold(right)*(5*u-f)+.011*(1-t)*u;
    return place(side*w,h+lift,(t-.5)*.458);
  };
  const quad=(q,side,u,t,r,b,h,color,value=1)=>q.quad(v(u,t,side,h),v(r,t,side,h),v(r,b,side,h),v(u,b,side,h),color,value);
  const boards=h=>[place(-.358,h,-.243),place(.358,h,-.243),place(.358,h,.243),place(-.358,h,.243)];
  hide.wall(boards(.009),boards(.041),binding,.866);
  for(const side of [-1,1]){
    const main=u=>u*side;
    for(let i=0;i<5;i++) {
      const u=i/5,t=(i+1)/5;
      quad(paper,side,u,0,t,1,0,0xe4c88c,i===0?.706:1.036);
      for(const z of [0,1])paper.quad(place(main(u*.343),.043,(z-.5)*.458),place(main(t*.343),.043,(z-.5)*.458),
        v(t,z,side),v(u,z,side),0xbd935d,.88);
    }
    paper.quad(place(main(.343),.043,-.229),place(main(.343),.043,.229),v(1,1,side),v(1,0,side),0xcaa572,.91);
    if(level===0){
      for(let i=0;i<10;i++) {
        const l=.149+i*.069,begin=i<3?.368:.171;
        const end=i===9||i===4?rnd(.524,.747):rnd(.817,.88);
        for(let j=0;j<2;j++){
          const t=(end-begin)/2;
          quad(script,side,begin+j*t,l,begin+(j+1)*t-.016,l+.024,.0043,0x67462a,.771);
        }
      }
      quad(hide,side,.126,.114,.344,.319,.004,0x862929);
      quad(gilt,side,.184,.169,.279,.272,.006,ivory);
      quad(gilt,side,.132,.866,.865,.889,.006,brass);
    }
  }
  const page=v(.036,.93,1,.009);
  hide.tube([[...v(.031,.663,1,.012),.011],[...page,.011],[...place(.029,.063,.274),.012],[...place(.137,.026,.379),.008]],0xb52b20,4);
}

function shrine(studio,parts,side,schedule) {
  const q=studio.pieces(),{stone,gilt:g,oak:o,iron:w}=q;
  const xAngle=side*2.903;
  const where=aisle(xAngle,26.271);
  const yaw=xAngle+(side>0?PI:0);
  for(const i of [-1,1]){
    const u=i*.881,v=1.301+.226+.083,h=.251;
    studio.lamp(where.x+u*Math.cos(yaw)+h*Math.sin(yaw),v+where.y,where.z+h*Math.cos(yaw)-u*Math.sin(yaw),3.934,.723);
  }
  schedule(()=>{
    stone.box(0,-.326,.628,3.931,.625,2.213,green,.771,.074);
    // Local +Z faces down the aisle. The right-hand chamber is a tiny
    // observatory. Its pair guards the ivory first volume behind a grille.
    stone.box(0,3.983,-.306,4.433,8.211,.428,green,.634,.048);
    arch(stone,{r:1.308,spring:2.471,rise:1.691,b:.319,depth:.53,gate:true,
      color:green,sections:9,layers:2});
    arch(stone,{y:.198,r:1.819,spring:4.991,rise:2.351,b:.351,depth:.499,color:0x74785c,sections:9});
    stone.box(0,.187,.08,2.971,.413,.733,green,.844,.044);
    stone.box(0,.424,.087,2.741,.062,.827,cream,1.139,.048);
    o.box(0,.646,.143,2.045,.396,.452,walnut,1.043,.018);
    o.box(0,.824,.183,2.28,.11,.613,oak,1.176,.029);
    g.box(0,.843,.191,2.293,.027,.622,brass,1.086,.025);
    for(let i=0;i<19;i++){
      const u=(i-9)*.136;
      w.rod([u,.424,.103],[u,2.661+Math.sqrt(1.749-u*u),.098],.014,0x443b31,4);
    }
    for(let i of [-1,1]){
      g.prism(i*.881,.871,.251,.131,.083,.43,brass);
      candle(q,i*.881,1.301,.251,.226,.049);
      chain(g,[i*.99,2.741,.139],[i*.614,2.053,.36],.21,.046);
    }
    if(side>0) {
      g.rod([0,.879,.27],[0,1.243,.163],.082,brass,8,.046);
      for(let [r,a] of [[.676,0],[.543,.812],[.548,-.972],[.534,1.331],[.681,.213]]) {
        const line=[];
        for(let i=0;i<=26;i++){
          const f=TAU*i/26,X=r*Math.cos(f),Y=r*Math.sin(f);
          line.push([X*Math.cos(a),1.894+Y,.351+X*Math.sin(a),.018]);
        }
        g.tube(line,brass,5);
      }
      g.prism(.022,1.78,.421,.166,.127,.192,ivory,9);
      g.prism(.022,1.972,.421,.128,.027,.122,ivory,9);
      for(let j=0;j<12;j++){
        const f=TAU*j/12,u=Math.cos(f),v=Math.sin(f);
        g.rod([u*.19,1.898+v*.19,.431],[u*.311,1.898+v*.311,.431],.033,ivory,4,.008);
      }
    } else {
      for(let i=0;i<3;i++)chainedBook(q,-.06*(i%2),.882+i*.272,.213,PI/2+i*.14,1.64,i%2?0x635541:0xb35032);
      for(let d of [-1,1])chain(g,[d*.414,1.516,.258],[d*.681,.824,.525],.071,.031,brass);
      g.rod([0,1.691,.173],[0,1.984,.217],.064,brass,8,.022);
      candle(q,0,1.992,.213,.243);
    }
    applyParts(parts,q,where.x,where.y,where.z,yaw);
  });
}

export function finishGalleries({schedule},studio,group) {
  const q=studio.pieces(),rnd=random(7619);
  schedule(()=>ironwork(studio,group));
  schedule(()=>flankingArches(q));
  for(let side of [-1,1]) {
    shrine(studio,q,side,schedule);
    for(let j=0;j<5;j++)schedule(()=>{
      const angle=side*(3.016+j*2.49)*arc;
      abandonedReading(q,angle,0,j===3?1.222:.971,.417*Math.sin(j*3.78+side),
        j%2===0?0x9c3529:0x394c31,9131+j*127+side);
      if(j%2===0)abandonedReading(q,angle+side*.154,-1,1.373,.519,0x88442e,301);
    });
    schedule(()=>{for(let j=0;j<6;j++) {
      const a=side*(j*4+.44)*arc;
      if(Math.abs(a)>2.512||j===0)continue;
      const p=aisle(a,24.768);
      for(let k=0;k<j%3+1;k++)chainedBook(q,p.x,p.y+.007+.173*k,p.z,a+PI/2+rnd(-.224,.237),.991,k%2?0x5f482e:0x8b312b);
    }});
  }
  schedule(()=>studio.mount(q,'The alcoves and flying ribs',group,false));
}
