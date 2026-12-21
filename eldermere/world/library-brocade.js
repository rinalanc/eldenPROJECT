import {PI,TAU,mix,random,smooth} from './land.js';
import {glaze} from './carve.js';
import {chamber,gate,bell} from './library-route.js';
import {brass,ivory,green,cream,candle} from './library-studio.js';

// The keeper's device is a quill growing into a branch. The two sides
// of a leaf pick up different tones, as on a cut piece of gold foil.
function spray(out,at,x,y,w,h,pigment) {
  const point=(u,v)=>at(x+w*u,y+h*v);
  const root=point(0,0),tip=point(1,1),rib=point(.577,.491);
  const left=point(.217,.608),right=point(.714,.222);
  out.quad(left,tip,rib,root,pigment,.822);
  out.quad(right,root,rib,tip,pigment,1.241);
}

// Two long damask bands hang from the projecting capitals. Their gold
// edging, feather barbs and split hem follow the same pleats as the warp.
export function hanging(q,side) {
  const {gilt,hide,stone}=q;
  const x=107.473,y=chamber.y,z=gate.z+side*5.513;
  const rnd=random(side>0?15322:7257);
  const pin=(u,h,d=0)=>[x+d,y+h,z+side*u];
  const face=(u,t,relief=0)=>{
    const fold=11.2*u+1.36*t+.312*Math.sin(5.316*u+3.77*t+side);
    const roll=4.382*t+u+side;
    const wind=.076*Math.sin(roll)*t;
    const hem=(.53*(1-Math.abs(u))+.164*Math.abs(Math.sin(u*PI*2)))*t**11;
    return [x-.057*Math.cos(fold)-.137*t-.046*Math.sin(roll)-relief,
      y+7.088-5.669*t+hem+.061*Math.cos(fold*.51)*t,
      z+side*(.501*u+wind+.033*t*Math.cos(7*t+u)),
      .881+.338*Math.cos(fold-.417)+.111*Math.sin(t*22+side)];
  };
  const red=side>0?0x9b2026:0x8e1d26;
  hide.surface(red,26,32,(u,v,i,j)=>{
    const p=face(u*2-1,v),edge=Math.abs(2*u-1);
    p[3]*=rnd(.86,1.081)*(.541+.519*smooth(.036,.321,v))*(1-.448*smooth(.827,1,edge));
    if(j===32)p[1]+=rnd(-.044,.075);
    return p;
  });
  gilt.rod(pin(-.701,7.12),pin(.701,7.12),.047,brass,8);
  const braid=(curve,w,n=26,col=brass)=>{
    const line=Array.from({length:n+1},(_,i)=>{
      const [u,t,r=1]=curve(i/n);
      return [...face(u,t,.021).slice(0,3),r*w];
    });
    gilt.tube(line,col,4);
  };
  for(const s of [-1,1]) {
    gilt.rod(pin(.562*s,7.12,.471),pin(.562*s,7.12),.038,brass,5,.069);
    gilt.rod(pin(.603*s,7.12),pin(.714*s,7.12),.092,brass,8,.019);
    braid(t=>[s*.927,.007+t*.977],.013);
    braid(t=>[s*(.782+.052*Math.cos(t*TAU*15)),.017+t*.947],.0063,64,0xc47b3d);
    braid(t=>[s*(.694*Math.sin(PI*t)**.72),.141+.555*t,.393+.827*Math.sin(PI*t)],.014,29);
    for(let j=0;j<8;j++) {
      const u=j/7,f=.586-u*.276;
      const w=.172+.321*Math.sin(PI*(.19+.782*u));
      spray(gilt,(a,b)=>face(a,b,.042),.028*s,f,w*s,-.061, j%3===0?ivory:brass);
    }
    for(let j=0;j<5;j++){
      const h=.72+.032*j;
      braid(t=>[s*(.089+.407*t),h+.047*t,.95-.527*t],.01,7);
    }
    // Warm fluting turns around the front edge and returns into the pier.
    const u=.449*s;
    stone.turn(x+.253,z+u,[[y+.636,.131,.75],[y+.742,.171],[y+.801,.142,1.17],
      [y+.916,.092,.759],[y+6.501,.082],[y+6.596,.119],[y+6.68,.107,.81],
      [y+6.842,.173,1.024],[y+6.896,.164]],green,9);
    for(const h of [.813,6.628])gilt.prism(x+.253,y+h,z+u,.132,.137,.046,brass,9);
  }
  for(const d of [-.412,-.21,0,.21,.412]) {
    const loop=Array.from({length:11},(_,i)=>{
      const a=i*.2*PI;
      return [...pin(d,7.119+.088*Math.sin(a),.086*Math.cos(a)),.014];
    });
    gilt.tube(loop,brass,5);
  }
  braid(t=>[0,.204+.492*t,1.36-.63*t],.017);
  braid(t=>[.181*Math.sin(t*TAU),.234+.026*Math.cos(t*TAU)],.016,16,ivory);
  braid(t=>[t*1.84-.92,.983],.017,34);
  for(let i=0;i<22;i++){
    const u=i/11-.954;
    const [a,h,b]=face(u,.993,.006);
    const len=rnd(.091,.239)*(i%3===0?1:.724);
    hide.rod([a,h,b],[a-.026,h-len,b+side*.016],.011,i%3?0x7b2024:0xc78d46,4,.003);
  }
}

// A pair of weathered candle stools at the feet of the standards.
// Put the tallest wick above the projecting arm, clear of the cloth.
export function waxShelf(q,side) {
  const {gilt,stone,paper}=q;
  const x=107.731,y=chamber.y,z=gate.z+side*5.677;
  const p=(u,h,w)=>[x+u,y+h,z+side*w];
  stone.box(...p(0,.253,0),.826,.531,.859,green,.78,.058);
  stone.box(...p(0,.488,0),.876,.077,.881,0x485747,.971,.079);
  stone.box(...p(0,.564,0),.929,.087,.972,cream,.786,.063);
  gilt.box(...p(0,.523,0),.904,.024,.919,brass,.848,.08);
  const rnd=random(side>0?151:229);
  for(const [i,[u,w,h,size,stem]] of [
    [-.286,-.287,.441,.069,.368],[.025,-.298,.392,.053,.064],
    [-.269,.021,.305,.072,.105],[.096,.108,.524,.061,.006],[-.166,.31,.138,.061,.016]
  ].entries()) {
    const [a,b,c]=p(u,.607,w),low=b+stem;
    if(stem>.054)gilt.turn(a,c,[[b,.118,.72],[b+stem*.169,.082],[b+stem*.21,.047],
      [low-stem*.116,.049],[low,.108,1.16]],brass,9);
    candle(q,a,low,c,h,size);
    for(let j=0;j<4;j++){
      const angle=j*1.493+2.081*i,f=Math.cos(angle),g=Math.sin(angle);
      const wick=(v,r)=>[a+f*r,low+h-v,c+g*r];
      paper.tube([[...wick(.011,size*.922),.011],[...wick(.039,size),.012],
        [...wick(rnd(.063,.132),size),.004]],0xedcf99,4);
    }
  }
}

// The pile has its own edge. No long decal sits in the paving plane.
// The little interruptions in the border pick up lost threads, exposed
// selvage and the light catching a fold under the brass socket.
export function runner(q) {
  const {hide,gilt}=q,rnd=random(229103);
  const x0=97.272,x1=112.972,y=chamber.y,z=gate.z;
  const width=1.452,rows=72;
  const point=(x,u,lift=0)=>{
    const drift=.014*Math.sin(2.187*x)+.009*Math.cos(4.391*x);
    return [x,y+.014+lift+.0031*Math.sin(3.258*x+u)+.0024*Math.cos(7*u-x),
      z+width*u+drift+.013*u*Math.sin(3*x),1,4+(x-x0)/(x1-x0),u];
  };
  const bands=[-1,-.957,-.936,-.81,-.786,-.767,-.64,-.41,-.18,0,.18,.41,.64,.767,.786,.81,.936,.957,1];
  const lines=Array.from({length:rows+1},(_,j)=>bands.map((u,i)=>{
    const p=point(mix(x0,x1,j/rows),u),e=Math.abs(u);
    const wear=smooth(.31,.88,e)+.31*Math.sin(2.17*p[0]+e*7);
    p[3]=rnd(.696,1.11)*(.716+.298*wear);
    if(i===0||i===bands.length-1)p[2]+=rnd(-.022,.012);
    if(j===0||j===rows)p[0]+=rnd(-.031,.027);
    return p;
  }));
  for(let j=0;j<rows;j++) {
    const a=lines[j],b=lines[j+1];
    for(let i=0;i<bands.length-1;i++) {
      const k=Math.min(i,bands.length-2-i);
      const color=[0x421c22,0xe6ad53,0x3f1e21,0xd09449,0x62131d][k] ??
        glaze(0x711421,0x9a2628,rnd(.068,.776));
      hide.quad(a[i],b[i],b[i+1],a[i+1],color,k===1||k===3?1.416:1);
    }
    for(const i of [0,bands.length-1]){
      const sink=([x,,z])=>[x,y-.022,z];
      hide.quad(a[i],b[i],sink(b[i]),sink(a[i]),0x492024,.614);
    }
  }
  for(const s of [-1,1]) {
    const at=(x,u)=>point(x,s*u,.007).slice(0,4);
    for(let i=0;i<40;i++) {
      const x=mix(x0,x1,(i+.5)/40);
      if(rnd()<.08)continue;
      const v=.872,c=rnd(.651,1.063);
      hide.quad(at(x-.154,v),at(x,.831),at(x+.156,v),at(x,.916),0xd08c40,c);
      hide.triangle(at(x,.732),at(x+.113,.746),at(x-.043,.652),0xc8763a,c*.818);
    }
    for(let i=0;i<60;i++) {
      const u=(i+.5)/30-1,x=s>0?x1:x0;
      const [a,h,b]=point(x,u),len=rnd(.061,.181);
      hide.triangle([a-s*.039,h,b-.017],[a-s*.039,h,b+.017],[a+s*len,y+.007,b+.016],
        i%3?0x661b20:0xb16c38,rnd(.581,.967));
    }
  }
  const radius=(angle,r,h=0)=>[bell.x+Math.cos(angle)*r,y+.026+h,bell.z+Math.sin(angle)*r];
  gilt.turn(bell.x,bell.z,[[y-.012,.323,.439],[y+.029,.316,.92],[y+.035,.299,1.172],
    [y+.036,.263,.84],[y+.023,.241,.53],[y+.021,.028,.31]],0xa87134,32);
  for(let j=0;j<12;j++) {
    const angle=j*TAU/12,w=j%3?.589:.72;
    const petal=radius(angle,.444,.004),tip=radius(angle,w);
    for(const side of [-1,1]){
      const lobe=radius(angle+.128*side,.422,.003);
      hide.triangle(radius(angle,.303),lobe,petal,0xe6a549,.87);
      hide.triangle(petal,lobe,tip,0xe6a549,1.08);
    }
  }
}
