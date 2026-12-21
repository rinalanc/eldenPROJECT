import {glaze} from './carve.js';
import {blade} from './grove.js';
import {TAU,random,mix} from './land.js';

// Share the vertices around a worn edge. Start another ribbon at any
// hard change of pitch so the top, arris and riser keep distinct normals.
function ribbon(out,rows,tint,light=1) {
  const n=rows[0].length;
  for(let j=0;j<rows.length;j++){
    const start=out.count;
    for(const p of rows[j])out.point(p,tint,light);
    if(!j)continue;
    for(let i=0;i<n;i++){
      const a=start+i,b=start+(i+1)%n;
      out.f.push(a-n,b-n,b,a-n,b,a);
    }
  }
}

function flake(out,base,lip,top,tint,moss) {
  for(const p of top)p[6]=moss;
  ribbon(out,[base,lip,top],tint,.948);
  const first=out.count-top.length;
  for(let j=2;j<top.length;j++)out.f.push(first,first+j-1,first+j);
}

// A chipped slate tread. The top is one shallow plane draining toward
// the edge, where a broken arris catches the light above the dark riser.
function slab(out,r,x,y,z,w,d,h,tint,value,polished) {
  const a=w*.5,b=d*.5,s=Math.min(a,b);
  const size=polished?r(.11,.32):r(.26,.384);
  const chip=()=>s*size*r(.42,1.29);
  const rim=[[-a,-b+chip()]];
  const cut=r(-.31,.31),loss=r(.111,.16);
  rim.push([-a+r(.001,.007),b*(cut-loss)],[-a+chip()*.448,b*cut],
    [-a+r(.002,.009),b*(cut+loss)],[-a,b-chip()],[-a+chip(),b],
    [a-chip(),b],[a,b-chip()],[a,-b+chip()],[a-chip(),-b],[-a+chip(),-b]);
  const lean=r(-.015,.015),tilt=r(-.009,.009),base=[],lip=[],crown=[];
  for(const [u,v] of rim){
    const lead=Math.max(0,-u/a),scrape=r(),hot=r();
    const stain=glaze(tint,0xb37036,hot*hot*(polished?.22:.56));
    const px=x+u,pz=z+v,top=y+u*lean+v*tilt;
    const edge=(.012+.024*scrape)*(.62+.53*lead);
    const glint=value*(.866+.281*lead+.241*hot);
    base.push([px+.009*lead,y-h,pz,.21*value]);
    lip.push([px,top-.007-.012*scrape,pz,.77*value]);
    const inset=1-edge/s;
    crown.push([x+inset*u,top,z+inset*v,glint,0,0,stain]);
  }
  ribbon(out,[base,lip],tint);
  ribbon(out,[lip,crown],glaze(tint,0xbdb678,.326),1.21);
  // A centre fan keeps the fracture visible even on the longer steps.
  const mid=[x,y+.003,z,value*(polished?1.07:.772)];
  const j=out.point(mid,tint);
  for(const p of crown)out.point(p,tint);
  for(let i=0;i<crown.length;i++)out.f.push(j,j+1+i,j+1+(i+1)%crown.length);
}

export function stair(cut) {
  const r=random(56174);
  // Mortar below the joints. It stays under the twelve original treads
  // through the full transition from the valley to the library floor.
  cut.quad([66.519,-1.904,-131.69],[66.519,-1.904,-128.79],
    [70.65,-.143,-128.79],[70.65,-.143,-131.69],0x312c1f,.32);
  for(let i=0;i<12;i++) {
    const x=66.698+i*.345,y=-1.85+.147*(i+1);
    const n=i>8?2:i>4?3:4;
    let z=-131.851+r(-.11,.159);
    const end=-128.633+r(-.136,.157);
    for(let j=0;j<n;j++) {
      const step=j===n-1?end-z:(end-z)/(n-j)*r(.65,1.263);
      const warmth=r(.041,.413)+.18*(1-i/11);
      const tint=glaze(0x699075,0xa7a276,warmth);
      const light=r(.87,1.136)*(1.113-.389*i/11);
      slab(cut,r,x+r(-.009,.009),y+r(-.007,.007),z+step*.5,.393,step-.008,.241,tint,light,true);
      z+=step;
    }
  }
  // Broad, irregular stones on the apron break up the run of risers.
  let x=63.528;
  for(const span of [.53,.391,.643,.446,.51,.465]){
    let z=-132.271+r(-.117,.096);
    while(z< -128.634){
      let d=Math.min(-128.409-z,r(.511,1.196));
      if(z+d> -128.82)d=-128.409-z;
      const tint=glaze(0x5e866c,0xb45121,r(.165,.928));
      slab(cut,r,x+span*.5,r(-1.81,-1.787),z+d*.5,span-.019,d-.026,
        .139,tint,r(.66,1.051),false);
      z+=d;
    }
    x+=span;
  }
}

// Leaning seams of ochre schist cup the relic. A split ledge has a deep
// contact shadow and a softer weathered top where the thyme takes hold.
function schist(out,vines,r,x,y,z,w,h,d,pitch) {
  const tone=glaze(0x954223,0xd07b31,r(.138,.83));
  const start=r(.03,.31),grain=r(-.34,.41);
  const p=Array.from({length:8},(_,i)=>{
    const a=start+TAU*i/8,s=r(.84,1.076);
    return [w*Math.sin(a)*s,d*Math.cos(a)*s,r(.772,1.146)];
  });
  const layer=(at,size,value)=>p.map(([u,v,brightness])=>[
    x+u*size+at*w*.176,y+at*h+(v*pitch+u*grain)*size,z+v*size,
    brightness*value
  ]);
  const rows=[layer(-.72,.784,.201),layer(.391,1,.763),layer(.49,.898,.53),
    layer(.566,.965,.39),layer(.873,.829,.96),layer(1,.626,1.146)];
  for(let i=1;i<rows.length;i++)ribbon(out,[rows[i-1],rows[i]],tone,i===2?.69:1);
  for(let i=0;i<p.length;i++){
    const a=rows[5][i],b=rows[5][(i+1)%p.length];
    out.triangle(a,b,[x+.174*w,y+h*1.096,z,.827],glaze(tone,0x807242,.387));
  }
  const t=r(.13,.87),a=rows[4][5],b=rows[5][6];
  const root=a.map((v,i)=>mix(v,b[i],t));
  for(let i=0;i<13;i++){
    const dir=r(2.26,5.82),l=r(.053,.164);
    blade(vines,root,dir,l,r(-.094,.116),l*r(.075,.179),
      i%3?0x928449:0xb67f3f,r(.577,1.013),.59);
  }
}

export function rubble(cut,vines,fragments) {
  const r=random(271944);
  const rocks=[
    [64.15,-129.81,.347,.171,.312,.26],[64.62,-129.525,.452,.221,.326,.29],
    [65.062,-129.543,.32,.248,.277,.39],[65.29,-129.216,.437,.371,.359,.51],
    [65.792,-129.382,.576,.273,.311,.36],[66.212,-129.166,.435,.467,.357,.19],
    [66.581,-129.401,.42,.273,.213,.64],[66.761,-129.082,.453,.491,.313,.59],
    [67.169,-129.047,.302,.417,.239,.34],[67.477,-129.084,.349,.399,.235,.14],
    [67.801,-129.176,.239,.278,.24,.71],[68.128,-129.209,.278,.419,.298,.64],
    [68.463,-129.048,.338,.351,.286,.491],[68.982,-129.089,.313,.19,.281,.36]
  ];
  const footing=x=>x<66.51?-1.802:-1.714+.147*Math.round((x-66.698)/.345);
  for(const [x,z,w,h,d,pitch] of rocks) {
    const y=footing(x)-.016;
    schist(cut,vines,r,x,y,z,w,h,d,pitch);
    for(let k=0;k<8;k++) {
      const u=x+r(-w*.94,.477*w),v=z-r(.554,1.54)*d;
      const t=Math.min(.159,w*r(.086,.36));
      fragments(cut,vines,r,u,footing(u)-.087*t,v,t,flake);
    }
  }
  for(let k=0;k<32;k++){
    const u=r(63.742,65.342),v=r(-130.769,-129.797);
    fragments(cut,vines,r,u,-1.801,v,r(.039,.121),flake);
  }
}
