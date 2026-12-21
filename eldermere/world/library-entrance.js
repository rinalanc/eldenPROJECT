import {PI,TAU,clamp,mix,random,smooth} from './land.js';
import {glaze} from './carve.js';
import {arch} from './masonry.js';
import {gate,chamber,gallery,center,width,floor,aisle} from './library-route.js';
import {green,cream,oak,iron,ivory,brass,candle,scoring,applyParts} from './library-studio.js';
import {hanging,runner,waxShelf} from './library-brocade.js';
import {gildedRow} from './library-stacks.js';

const start=70.633,join=109.628,flat=96.38;
const stairCount=69,cuts=stairCount+17;
const station=i=>i<stairCount?mix(start,flat,i/stairCount)+.021*Math.sin(i*1.17):
  mix(flat,join,(i-stairCount)/(cuts-stairCount));
const widthAt=x=>width(x)+.287+4.171*smooth(99.016,110.3,x);
const crown=x=>3.831+1.147*smooth(72.22,79,x)+7.12*smooth(90.34,107,x);

// Every ray to the book well has to cross each remaining section of the
// stair. Use the outer rectangle of the vault, leaving a margin around
// the stonework. A turning camera can never lose a visible shelf here.
const sections=Array.from({length:cuts+1},(_,i)=>{
  const x=station(i),z=center(x),r=widthAt(x)+.096;
  return {x,left:z-r,right:z+r,bottom:floor(x)-.414,top:floor(x)+crown(x)+.112};
});
export function stairView({x,y,z}) {
  if(x<76.61||x>103.6||Math.abs(z-center(x))>widthAt(x)||y>floor(x)+crown(x))return null;
  let left=-Infinity,bottom=-Infinity,right=Infinity,top=Infinity;
  for(const p of sections) {
    const d=p.x-x;
    if(d<.162)continue;
    left=Math.max(left,(p.left-z)/d);right=Math.min(right,(p.right-z)/d);
    bottom=Math.max(bottom,(p.bottom-y)/d);top=Math.min(top,(p.top-y)/d);
  }
  return {
    closed:left>right||bottom>top,
    admits({min,max}) {
      const a=min.x-x,b=max.x-x;
      return min.x<join||max.z-z>=left*(left<0?b:a)&&min.z-z<=right*(right<0?a:b)&&
        max.y-y>=bottom*(bottom<0?b:a)&&min.y-y<=top*(top<0?a:b);
    }
  };
}

// The jambs darken the edge of the paving. Keep the candle shelves and
// the strip of limestone polished by feet brighter than the recesses.
function pavingLight(x,z) {
  const v=Math.abs(z-gate.z);
  const aisle=.88-.47*smooth(1.48,5.92,v);
  const pier=1-.61*(1-smooth(.22,1.91,Math.hypot(x-108.32,v-5.46)));
  return mix(1,aisle*pier,smooth(94.61,101,x)*(1-smooth(110.3,114.42,x)));
}

export const gateArches=[72.37,76.381,80.539,84.618,88.692,92.869,97.076,101.684].map((x,i)=>({
  x,y:floor(x),z:center(x),r:width(x)+.096,side:i===0?0:i%2?1:-1,
  spring:i===0?2.155:i<6?2.782:3.75
}));

// The exterior is shared with the unvisited valley. Open only the slate
// closing the passage and the earth immediately behind it. The original
// index is restored when the optional journey is disposed.
function openPassage(world) {
  const restore=[];
  for(const mesh of world.group.children) {
    const slate=mesh.name==='Steps of the hermitage';
    if(!slate&&mesh.name!=='Heather and red earth')continue;
    const geo=mesh.geometry,p=geo.attributes.position,old=geo.index,b=geo.boundingBox;
    if(b.max.x<71.183||b.min.x>85||b.max.z<gate.z-5.16||b.min.z>gate.z+10.184)continue;
    const next=[];
    for(let j=0;j<old.count;j+=3) {
      const i=old.getX(j),k=old.getX(j+1),l=old.getX(j+2);
      const touches=a=>{
        const x=p.getX(a),z=p.getZ(a);
        if(slate)return Math.abs(Math.abs(x-71.452)-.2085)<.001&&Math.abs(Math.abs(z+129.91)-1.9365)<.001;
        return x>=71.653&&x<83.86&&Math.abs(z-center(x))<width(x)+.416;
      };
      if(slate?(touches(i)&&touches(k)&&touches(l)):touches(i)||touches(k)||touches(l))continue;
      next.push(i,k,l);
    }
    if(next.length!==old.count) {
      // Late loading can follow a rendered visit to the hermit. Keep the
      // valley's uploaded index untouched so re-entry and teardown do not
      // leave a bound element array pointing to the previous passage.
      const opened=geo.clone();
      opened.setIndex(next);
      mesh.geometry=opened;
      restore.push(()=>{mesh.geometry=geo;opened.dispose();});
    }
  }
  return ()=>restore.forEach(fn=>fn());
}

function archway(out,x,y,z,r,spring,rnd) {
  const b=clamp(r*.241,.326,.812),yaw=PI*.5;
  arch(out,{x,y,z,yaw,r,b,spring,rise:1.038*r,depth:b*1.426,color:green,sections:r>3?18:11,layers:1});
  for(let side of [-1,1]) {
    const w=z+side*(r+b*.55),t=y+spring;
    out.box(x,t+.042,w,1.66*b,b*.276,1.518*b,0x909678,1.086,b*.058);
    out.box(x,t-b*.28,w,1.549*b,b*.161,1.327*b,green,.703,b*.041);
    out.box(x,t-b*.094,w,1.677*b,b*.078,1.428*b,cream,.967,b*.034);
    for(let f of [-1,1]) {
      const cx=x+f*b*.746;
      for(let k=-3;k<=3;k++) {
        const cz=w+k*b*.123;
        out.tube([[cx,t-b*.229,cz,.022],[cx+.041*f,t-b*.141,cz+k*.012,.037],[cx+.056*f,t-b*.093,cz+k*.018,.012]],0xa29a73,4,rnd(.534,1.13));
      }
    }
  }
}

function flags(stone,iron,x1,x2,z1,z2,w1,w2,y,rnd,dim,step=true) {
  const count=Math.max(2,Math.round(w2*1.93/rnd(.756,1.286)));
  const p=(u,v,h,c=.973)=>{
    const x=mix(x1,x2,u),z=mix(z1,z2,u)+mix(w1,w2,u)*v;
    return [x,y+h,z,c*(x>94.61?pavingLight(x,z):1)];
  };
  for(let k=0;k<count;k++){
    const u=2*k/count-1,v=u+2/count;
    const h=rnd(-.015,.005),d=rnd(.036,.087),gap=.003;
    const poly=[[gap,u+d*.49],[d,u+gap],[1-d,u+gap],[1-gap,u+d*.517],
      [1-gap,v-d*.52],[1-d,v-gap],[d,v-gap],[gap,v-d*.68]];
    const top=poly.map(([x,v0])=>p(x,v0,h,rnd(.779,1.172)));
    const edge=poly.map(([x,v0])=>p(x,v0,h-.311,.482));
    const col=glaze(0x4b6055,0xa3926a,rnd(.031,.825));
    if(x1>=flat) {
      const rim=poly.map(([x,v0])=>p(x,v0,h-.023,.615));
      const inset=poly.map(([x,v0],i)=>p(mix(x,.5,.037),mix(v0,(u+v)/2,.033),h,top[i][3]*1.09));
      stone.wall(edge,rim,col,dim,false);
      stone.wall(rim,inset,col,dim);
      scoring(iron,inset,rnd,.876);
    }
    else if(step)stone.wall(edge,top,col,dim);
    else stone.face(top,col,dim);
    if(x1>74&&x1<flat) {
      // The broad descending edge takes the wear, leaving short
      // sections of pale stone and a line of ink in the worn groove.
      const cut=(s,t)=>p(s,mix(u,v,t),h+.0057);
      const wear=.267+.096*Math.sin(x1*11.831+k*3.568);
      stone.quad(cut(.847,.103),cut(.891,.131),cut(.889,.885),cut(.853,.904),0x241c13,.472);
      stone.triangle(cut(.902,.146),cut(.961,wear),cut(.912,.863),0xd3bf8e,.782);
    }
    if(x1>93&&x1<flat)scoring(iron,top,rnd,.832);
  }
  stone.quad(p(0,-1,-.038),p(1,-1,-.038),p(1,1,-.038),p(0,1,-.038),0x373b31,.54);
}

function landing(q,rnd) {
  const {stone}=q;
  const outer=3*PI/32,n=18;
  // The flat antechamber meets a sloped balcony at the lip of the well.
  // Face coordinates share the exact same pitch as the navigation ramp.
  const point=(a,r,h,shade=1)=>{
    const p=aisle(a,r);
    const y=mix(p.y,chamber.y,smooth(gallery.outer+.28,chamber.x-join,r));
    return [p.x,y+h,p.z,shade*pavingLight(p.x,p.z)];
  };
  const angles=Array.from({length:n+1},(_,i)=>2*outer*(i+(i===0||i===n?0:rnd(-.179,.19)))/n-outer);
  // The fan ends on a straight mortar joint. Both neighbours of a
  // flag share its displaced corners, including the last irregular
  // course. No rectangular treads run underneath the fan.
  const reach=a=>(chamber.x-join)/Math.cos(a);
  const boundary=(a,j)=>mix(gallery.inner,reach(a),j/5)+
    (j===0||j===5?0:.081*Math.sin(a*89.3+j*1.663));
  for(let i=0;i<n;i++) {
    const a=angles[i],b=angles[i+1];
    for(let j=0;j<5;j++) {
      const yaw=u=>mix(a,b,u);
      const radius=(u,v)=>mix(boundary(yaw(u),j),boundary(yaw(u),j+1),v);
      const lip=[[.031,.003],[.938,.003],[.991,.063],[.991,.926],[.926,.991],[.063,.991],[.002,.946],[.004,.057]];
      const high=rnd(-.013,.006);
      const base=lip.map(([u,v])=>point(yaw(u),radius(u,v),high-.433,rnd(.42,.796)));
      const col=glaze(0x47584c,0xa9996b,rnd(.011,.839));
      const edge=lip.map(([u,v])=>point(yaw(u),radius(u,v),high-.033,rnd(.744,.917)));
      const inset=lip.map(([u,v])=>{
        const w=mix(u,.5,.058);
        return point(yaw(w),radius(w,mix(v,.5,.042)),high,rnd(.889,1.176));
      });
      stone.wall(base,edge,col,.816,false);
      stone.wall(edge,inset,col,1.064);
      scoring(q.iron,inset,rnd,1.476);
    }
    const edge=(v,h,rear,offset=0)=>{
      const u=a+offset,w=b-offset;
      return [point(u,gallery.inner+v,h),point(w,gallery.inner+v,h),
        point(w,rear??reach(w),h),point(u,rear??reach(u),h)];
    };
    stone.wall(edge(.072,-1.164),edge(.072,-.048),0x4b513e);
    stone.wall(edge(-.029,-.456,24.68,.00031),edge(-.029,-.35,24.68,.00031),green);
    stone.wall(edge(-.073,-.426,24.55,.00018),edge(-.073,-.39,24.55,.00018),cream,1.086);
    const wide=point(a,25.111,-1);
    if(i%3===0)stone.prism(wide[0],wide[1]-1.16,wide[2],.181,.439,1.42,green,7);
  }
  archway(stone,108.32,chamber.y,gate.z,5.063,7.648,rnd);
}

// The spiral ends outside the flat stair walls. Return the masonry to
// the first bookcase on either hand, then carry the weight of the shelf
// above the entrance on a curved lintel continuing the stair vault.
function returns(out,studio,schedule) {
  const y=chamber.y;
  const soffit=(i,h)=>{
    const a=(i-5)*PI/10,c=Math.cos(a);
    return [join+h,y+crown(join)-1.74*(1-c)-.117,gate.z+Math.sin(a)*widthAt(join)];
  };
  schedule(()=>{
    for(let i=0;i<10;i++) {
      const a=soffit(i,-.101),b=soffit(i+1,-.101);
      const c=soffit(i+1,1.902),d=soffit(i,1.902);
      const up=p=>[p[0],y+17.427,p[2],.571];
      out.stone.quad(a,b,c,d,0x485542,.632);
      out.stone.quad(a,b,up(b),up(a),green,.611);
      out.stone.quad(c,d,up(d),up(c),0x495847,.521);
      const curve=(v,off)=>[c,d].map(([x,y,z])=>[x+off,y+v,z]);
      const sweep=(h,f)=>[...curve(h,f),...curve(h,-.043).reverse()];
      out.stone.wall(sweep(-.034,.132),sweep(.412,.18),green,.772+.18*Math.sin(i*5.271));
      out.stone.wall(sweep(.457,.217),sweep(.533,.221),cream,.834);
    }
  });
  schedule(()=>tympanum(out));
  for(const side of [-1,1]) {
    const x=110.662,z=gate.z+side*7.977,yaw=Math.atan2(.309,-side*.951);
    const h=1.651+.114*side;
    studio.lamp(x+.329*Math.sin(yaw),y+h+.318,z+.329*Math.cos(yaw),4.564,.935);
    schedule(()=>{
      const q=studio.pieces(),{stone,gilt,oak:wood}=q,rnd=random(side*77131);
      stone.box(0,8.116,-.327,3.06,18.302,.632,0x4a5a4a,.563);
      for(const s of [-1,1]) {
        stone.turn(s*1.079,0,[[-.331,.226],[.213,.247],[.281,.178,.775],[.385,.151,1.16],
          [3.401,.124],[3.581,.211],[3.736,.239],[3.839,.155],[8.941,.118],[9.196,.234],
          [9.314,.192],[13.391,.147],[13.692,.306]],green,9);
        for(const t of [.328,3.61,9.143])gilt.prism(s*1.079,t,0,.219,.223,.047,brass,9);
      }
      for(const t of [3.679,9.491,13.672]) {
        stone.box(0,t,0,2.918,.212,.476,green,.823,.063);
        stone.box(0,t+.126,.031,2.966,.069,.498,cream,.834,.043);
      }
      arch(stone,{r:.646,spring:2.227,rise:1.026,b:.253,depth:.383,gate:true,
        sections:9,layers:1,color:0x889572});
      arch(stone,{y:3.81,r:.743,spring:3.382,rise:1.616,b:.238,depth:.329,gate:true,
        sections:7,layers:1,color:green});
      for(let i=0;i<=2;i++) {
        const low=.244+.505*i;
        wood.box(0,low,.246,1.523,.086,.561,oak,.883,.016);
        if(i!==2)gildedRow(q,rnd,-.659,.654,low+.043,.481,.414,2);
      }
      // Lantern cages and shades hang entirely inside the two niches.
      q.iron.rod([0,h+.912,.364],[0,3.351,.029],.018,iron,5);
      gilt.turn(0,.353,[[h-.113,.027,.631],[h-.071,.167],[h,.221,1.15],[h+.049,.161],
        [h+.057,.123,.711]],brass,8);
      q.glass.prism(0,h+.042,.353,.119,.146,.481,0xeab660,8);
      for(let j=0;j<8;j++){
        const a=j*TAU/8,u=Math.sin(a),v=Math.cos(a);
        gilt.tube([[u*.161,h+.014,.353+v*.161,.013],[u*.187,h+.498,.353+v*.187,.011],
          [u*.226,h+.643,.353+v*.226,.017],[u*.086,h+.818,.353+v*.086,.018]],ivory,4);
      }
      gilt.turn(0,.353,[[h+.509,.156],[h+.566,.224],[h+.626,.233,.873],
        [h+.826,.091,1.191],[h+.882,.066],[h+.943,.013]],brass,8);
      applyParts(out,q,x,y,z,yaw);
    });
  }
}

// On the walk back over the pages the other side of the portal is the
// focal point. In shallow relief, the book takes the wings of its keeper.
function tympanum({stone,gilt,hide}) {
  const center=chamber.y+14.132,x=join+1.902;
  const p=(u,v,h,light=1)=>[x+h,center+v,gate.z+u,light];
  stone.box(...p(0,1.774,.16).slice(0,3),.639,.332,15.211,green,.694,.054);
  stone.box(...p(0,1.983,.26).slice(0,3),.686,.129,15.31,cream,1.093,.039);
  for(const s of [-1,1]){
    const u=s*6.963;
    stone.turn(x+.094,gate.z+u,[[center-3.178,.337],[center-2.831,.431,.839],
      [center-2.624,.247],[center+1.024,.214],[center+1.428,.419],[center+1.617,.381]],
      0x879570,9);
    for(let i=0;i<9;i++) {
      const end=6.272-i*.214-i*i*.032,tip=1.443-.238*i-i*i*.0094;
      const wing=(t,k,b=0)=>{
        const r=mix(.83+.069*i,end,t),w=Math.sin(PI*t)**.61;
        const h=mix(.232-.133*i,tip,t)+.381*w;
        return p(s*r,h+.18*k*w,.324-i*.023+.12*w*(1-Math.abs(k))+b,1.16-.39*k);
      };
      const shaft=[];
      for(let j=0;j<7;j++) {
        const a=j/7,b=(j+1)/7;
        for(const k of [-1,1]){
          if(!j)stone.triangle(wing(0,0),wing(b,k),wing(b,0),0xb19458,.934);
          else if(j===6)stone.triangle(wing(a,0),wing(a,k),wing(1,0),0xb19458,1.137);
          else stone.quad(wing(a,0),wing(a,k),wing(b,k),wing(b,0),0xb19458,.942);
        }
        shaft.push([...wing(a,0,.008).slice(0,3),.024*(1-a*.676)]);
      }
      gilt.tube(shaft,brass,4,.872);
    }
    // Rolled vellum, chased borders and short, staggered writing cuts.
    const leaf=(u,v,d=0)=>p(s*1.196*u,
      -.856+v*1.219+.219*Math.sin(PI*u)+.114*u,.619+.132*Math.sin(PI*u)+d);
    hide.surface(0x701e24,9,2,(u,v)=>leaf(u*1.116,v*1.162-.079,-.119));
    stone.surface(0xc6b283,12,2,(u,v)=>leaf(u,v));
    for(let j=0;j<6;j++){
      const v=.134+.143*j,end=j%2?.754:.896;
      const mark=Array.from({length:8},(_,k)=>[...leaf(mix(.123,end,k/7),v,.014).slice(0,3),.017]);
      hide.tube(mark,0x522c23,4);
    }
    for(const v of [0,1]){
      const edge=Array.from({length:13},(_,k)=>[...leaf(k/12,v,.016).slice(0,3),.034]);
      gilt.tube(edge,ivory,5);
    }
  }
  for(const radius of [1.341,1.451]){
    const circle=Array.from({length:41},(_,i)=>{
      const a=TAU*i/40;
      return [...p(radius*Math.cos(a),radius*Math.sin(a),.389).slice(0,3),.029];
    });
    gilt.tube(circle,brass,5);
  }
  gilt.rod(p(0,-.916,.636),p(0,.392,.636),.046,ivory,6);
}

// Each wax shelf has a curled copper brace. A thin rib catches the
// candle just below its lip, above the hanging leaf and stud.
function wallLight(q,x,y,z,side,index) {
  const metal=q.gilt;
  q.stone.box(x,y+1.52,z,.437,.143,.479,green,.713,.027);
  metal.box(x,y+1.559,z,.459,.017,.491,0x936531,.918,.006);
  metal.box(x,y+1.462,z,.451,.02,.492,0x704529,.819,.003);
  const at=(u,h,w)=>[x+u,y+h,z+w*side];
  const curl=[[-.16,1.456],[-.153,1.399],[-.111,1.347],[-.046,1.293],
    [.052,1.268],[.106,1.281],[.146,1.329],[.132,1.383],[.097,1.404],[.061,1.378]];
  metal.tube(curl.map(([w,h],i)=>[...at(0,h,w),.018+i*.0006]),0xae7841,5,.859);
  for(const k of [-1,1])metal.rod(at(k*.178,1.443,.109),at(0,1.269,.073),.013,0x92673c,4,.021);
  metal.prism(x,y+1.103,z+side*.164,.007,.047,.141,0x8a6439,5);
  metal.rod(at(0,1.206,.137),at(0,1.374,.109),.015,0xc18a4a,5,.023);
  candle(q,x,y+1.588,z,.223,.055);
  for(let i=0;i<4;i++) {
    const a=i*1.69+index*.51,h=.053+.048*Math.sin(index+i*2.1);
    const f=k=>at(.05*Math.cos(a),1.803-k*h,.05*Math.sin(a));
    q.paper.rod(f(.95),f(0),.0065,0xead39b,4,.011);
  }
}

export function entrance({world,passage,schedule},studio) {
  let restore;
  const near=studio.pieces(),far=studio.pieces();
  const rnd=random(159221);
  function segment(i) {
    const x0=station(i),x1=station(i+1);
    const x=(x0+x1)/2,y=floor(x);
    const q=x<89.4?near:far,{stone}=q;
    const w0=widthAt(x0),w1=widthAt(x1),a=center(x0),b=center(x1);
    flags(stone,q.iron,x0,x1,a,b,w0,w1,y-.004,rnd,x>73?.907:.471);
    const walls=(t,s,h)=>[t?x1:x0,y+h,(t?b:a)+(t?w1:w0)*s];
    for(let side of [-1,1]){
      const color=glaze(green,0x695b36,rnd(.036,.472));
      const tall=crown(x);
      stone.quad(walls(0,side,-1),walls(1,side,-1),walls(1,side,tall+1),walls(0,side,tall+1),color,.322);
      for(let j=0;j<7;j++){
        const low=-.511+j*.636,hi=low+.631;
        const u=side*(1-.022*rnd(.361,1.419));
        stone.quad(walls(0,u,low),walls(1,u,low),walls(1,u,hi),walls(0,u,hi),color,x<73?.261:rnd(.41,.777));
      }
    }
    // Adjacent voussoirs follow different tread heights. The vault and
    // subfloor themselves must share exact endpoints along the slope.
    const seam=(t,s,roof)=>{
      const u=t?x1:x0;
      const h=floor(u)+(roof?crown(u):-.352);
      return [u,h,(t?b:a)+(t?w1:w0)*s];
    };
    const vault=(t,j)=>{
      const angle=(j-5)*PI/10,s=Math.sin(angle),p=seam(t,s,true);
      p[1]-=Math.min(1.74,(t?w1:w0)*.65)*(1-Math.cos(angle));
      p[3]=.674+.246*Math.cos(angle);
      return p;
    };
    for(let j=0;j<10;j++)stone.quad(vault(0,j),vault(0,j+1),vault(1,j+1),vault(1,j),0x505848,.465);
    stone.quad(seam(0,-1,false),seam(0,1,false),seam(1,1,false),seam(1,-1,false),0x29251c,.451);
  }
  for(let j=0;j<cuts;j+=9) {
    schedule(()=>{for(let i=j;i<Math.min(j+9,cuts);i++)segment(i);});
  }
  for(const [i,{x,y,z,r:w,spring,side}] of gateArches.entries()) {
    const q=x<89.4?near:far,{stone}=q;
    // Sink the bases through the treads on the steep flight, keeping
    // the impost at its original height and clear of the stair noses.
    const drop=x>73.7&&x<96.4?.368:.126;
    schedule(()=>archway(stone,x,y-drop,z,w,spring+drop-.126,rnd));
    if(i===0)continue;
    const z0=z+(w-.161)*side;
    schedule(()=>wallLight(q,x,y,z0,side,i));
    studio.lamp(x,y+1.588+.223+.083,z0,4.27,i<3?.328:.84);
  }
  for(const side of [-1,1]) {
    schedule(()=>hanging(far,side));
    schedule(()=>waxShelf(far,side));
    studio.lamp(107.445,chamber.y+1.499,gate.z+side*5.39,4.72,1.026);
  }
  schedule(()=>runner(far));
  returns(far,studio,schedule);
  schedule(()=>studio.mount(near,'The descent behind the hermit',passage));
  schedule(()=>landing(far,random(92491)));
  // Both halves of the S-turn are visible from the top flight, and from
  // the reading desk looking back toward the valley. Keep the landing
  // and the far passage until the whole underground journey is hidden.
  schedule(()=>studio.mount(far,'The keeper’s landing',passage.parent));
  // Leave the sealed wall in place until the passage behind it exists.
  schedule(()=>{restore=openPassage(world);});
  return ()=>restore?.();
}
