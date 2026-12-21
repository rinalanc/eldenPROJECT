import {Carving, glaze} from './carve.js';
import {TAU, random, hash} from './land.js';
import {tread} from './city-wear.js';
import {yard} from './city-fabric.js';
import {ash, finial} from './masonry.js';
import {trail} from './grove.js';

const gold = 0xc89b52;
const oak = 0x623729;
const ivory = 0xe0c597;

function candle({trim,glass},x,y,z,h,r) {
  trim.prism(x,y,z,r,r*0.97,h,ivory,6,1.19);
  glass.turn(x,z,[[y+h-0.01,r*0.28],[y+h+r*1.23,r*0.71,1.27],[y+h+r*4.6,0,1.15,r*0.48]],0xfed675,6);
}
function wheel(out,x,y,z,r,w,tone,n=32) {
  const line=[];
  for(let i=0;i<=n;i++) {
    const a=TAU*i/n;
    line.push([x+Math.sin(a)*r,y,z+Math.cos(a)*r,w]);
  }
  out.tube(line,tone,5);
}
function chandelier(work,y,z,r) {
  const {gilt,roof}=work;
  for(const [height,rad] of [[0,r],[0.17,r],[0.53,0.48*r]]) {
    wheel(gilt,0,y+height,z,rad,0.036,gold);
  }
  gilt.turn(0,z,[[y-0.16,0.02],[y+0.13,0.16],[y+0.38,0.098],[y+0.96,0.05],[y+1.08,0.14],
    [y+1.28,0.04],[27.75,0.026]],gold,8);
  for(let i=0;i<18;i++) {
    const a=i*TAU/18,dx=Math.sin(a),dz=Math.cos(a);
    const p=(s,h)=>[r*s*dx,y+h,z+r*s*dz];
    gilt.prism(r*dx,y-0.02,z+r*dz,0.042,0.066,0.253,gold,5);
    candle(work,r*dx,y+0.223,z+r*dz,i%3?0.132:0.276,0.037);
    if(i%3===0) {
      gilt.tube([p(0.04,0.19).concat(0.039),p(0.45,0.12).concat(0.029),p(0.91,0.28).concat(0.032),p(1,0.08).concat(0.024)],gold,5);
      roof.rod(p(1,0.16),p(0,1.82),0.011,0x553f2b,4);
      gilt.rod(p(1,-0.01),p(1,-0.17),0.012,gold,4);
      gilt.turn(r*dx,z+r*dz,[[y-0.33,0],[y-0.19,0.051],[y-0.15,0.015]],0xe2c06d,5);
    }
  }
}
function vigilLight(state,work,trim,x,y,z,index) {
  const {gilt,glass,roof}=work;
  // Each foot is socketed into the coping. Keep the lower moulding
  // under the cap so that only the neck and the thin upper lip show.
  trim.turn(x,z,[[y+.23,.287,.66],[y+.389,.291,.716],[y+.443,.235,.892],
    [y+.491,.249,1.014],[y+.513,.209,.734],[y+1.072,.187,.827],
    [y+1.117,.231,1.091],[y+1.149,.219,.683],[y+1.218,.317,.874],
    [y+1.312,.327],[y+1.362,.309,.938],[y+1.367,.156,.708]],0x796c52,8);
  roof.turn(x,z,[[y+1.331,.249,.691],[y+1.408,.227,.843],[y+1.467,.141],
    [y+1.519,.223,.726],[y+1.569,.217]],0x6d5233,8);
  const p=(i,h,r)=>[x+Math.sin(TAU*i/8)*r,y+h,z+Math.cos(TAU*i/8)*r];
  for(let j=0;j<8;j++){
    const a=p(j,1.539,.176),b=p(j+1,1.539,.176);
    const c=p(j+1,1.982,.193),d=p(j,1.982,.193);
    const tint=glaze(0xf69238,0xffdf83,hash(j+41,index));
    glass.quad(a,b,c,d,tint,1.09);
    const pivot=p(j+.5,1.746,.186);
    roof.rod(a,d,.019,oak,4);
    roof.rod(a,pivot,.011,oak,4);
    roof.rod(pivot,c,.011,oak,4);
    if(j%2===0)gilt.rod(pivot,p(j+.5,1.746,.211),.021,gold,5,.016);
  }
  roof.turn(x,z,[[y+1.951,.193],[y+1.988,.238,.72],[y+2.024,.263,.911],
    [y+2.063,.238],[y+2.177,.076,.923]],0x7c5936,8);
  for(const h of [1.543,1.983])gilt.prism(x,y+h,z,h<1.9?.209:.233,h<1.9?.211:.246,.026,gold,8);
  finial(gilt,x,y+2.15,z,.31);
  state.cityLamps.push({x,y:y+1.761,z,radius:2.138,color:0xf9b760,power:.556});
}

function procession(state,work,rnd) {
  const {land,nav}=state;
  const steps=yard(state,'The pilgrim stair',99);
  const trim=steps.trim;
  const n=24;
  for(let i=0;i<n;i++) {
    const f=(i+0.5)/n, z=-222-13*f;
    const y = land.surface(0,z-6.5/n)+0.041;
    const width=8.96-1.78*f;
    const face=z+6.5/n;
    // A foot-worn path across five broad stones. Masons set the lighter
    // repairs across the break in the course below, in alternating bond.
    let left=-width*.5;
    trim.box(0,y-.16,z-.049,width-.032,.201,13/n+.011,0x4b4338,.521);
    for(let j=0;j<5;j++) {
      const seed=5217+31*i+j;
      const shift=(i%2?.123:-.123)+(hash(i,j)-.5)*.278;
      const right=j===4?width*.5:width*((j+1+shift)/5-.5);
      const stone=glaze(0x776b5b,0x9a8b73,rnd());
      tread(trim,left+.009,right-.009,y,face+.027,13/n+.102,.224,stone,
        seed,rnd(.544,.792),0,j===2?1.24:.84);
      left=right;
    }
    for (const side of [-1,1]) {
      if(side>0 && i>=15 && i<=18) continue;
      const x=side*(width*0.5+0.19);
      trim.box(x,y+0.093,z,0.435,0.47,13/n,0x857463,rnd(.54,.77),0.026);
      tread(trim,x-.252,x+.252,y+.373,face+.012,13/n+.001,.096,0x9e8d72,
        842+i*16+side,rnd(.611,.823),0,.41);
      if (i%7!==1) continue;
      vigilLight(state,work,trim,x,y,z,i+side);
      nav.trunk(x,z,0.281,2.31,y);
    }
  }
  steps.finish();
}

function stalls({nav},work,rnd) {
  const {roof,trim,gilt}=work;
  const y=10.433;
  for(const side of [-1,1]) {
    const x=side*3.28;
    for(const t of [239.86,241.62,246.37,248.14,249.91,251.68]) {
      const z=-t;
      const width=2.29;
      const shade=rnd(0.86,1.24);
      roof.box(x,y+0.43,z,width,0.105,0.493,oak,shade,0.022);
      roof.box(x,y+0.216,z,width-0.037,0.17,0.132,oak,shade*0.84);
      roof.box(x,y+0.79,z+0.23,width-0.12,0.37,0.114,0x60372b,shade,0.028);
      roof.box(x,y+0.984,z+0.23,width,0.091,0.161,0x965935,shade,0.033);
      roof.box(x,y+0.146,z-0.46,width,0.162,0.152,oak,shade);
      for (const sign of [-1,1]) {
        const px=x+sign*1.103;
        roof.box(px,y+0.37,z,0.106,0.74,0.59,0x875332,shade,0.036);
        roof.prism(px,y+0.62,z+0.214,0.119,0.084,0.43,0x724026,6,shade);
        finial(gilt,px,y+1.047,z+0.214,0.292);
      }
      for (let j=-2;j<=2;j++) {
        const px=x+j*0.409,pz=z+0.291;
        const vertex=(dx,dy)=>[px+dx,y+0.793+dy,pz];
        gilt.quad(vertex(-0.048,0),vertex(0,-0.117),vertex(0.048,0),vertex(0,0.117),gold,0.89);
      }
      nav.block(x,z-0.018,width+0.069,0.72,1.17,y);
    }
    const cx=side*2.92,cz=-254.09;
    trim.box(cx,y+0.441,cz,1.48,0.916,0.85,0x8a6d51,0.93,0.093);
    trim.box(cx,y+0.916,cz,1.69,0.123,0.953,0xb19971,1,0.071);
    nav.block(cx,cz,1.61,0.921,1.41,y);
    for (let k=0;k<24;k++) {
      const a=TAU*k/24;
      candle(work,cx+0.697*Math.sin(a),y+0.974,cz+0.326*Math.cos(a),rnd(0.07,0.413),rnd(0.032,0.056));
    }
    wheel(gilt,cx,y+1.1,cz,0.238,0.032,gold,18);
    gilt.turn(cx,cz,[[y+0.94,0.04],[y+1.03,0.087],[y+1.14,0.26],[y+1.12,0.13]],gold,12);
  }
}

function runner(work) {
  const {flags,gilt}=work,dy=10.436;
  flags.quad([-1.524,dy,-235.31],[1.524,dy,-235.31],[1.524,dy,-255.74],[-1.524,dy,-255.74],0x7c2330,0.76);
  for(const s of [-1,1]){
    const flat=(x,z)=>[x*s,dy+0.004,z];
    for(const x of [1.21,1.461]) {
      gilt.quad(flat(x,-235.31),flat(x+0.032,-235.31),flat(x+0.032,-255.72),flat(x,-255.72),gold);
    }
    for (let j=0;j<57;j++) {
      const z=-235.56-0.353*j;
      gilt.quad(flat(1.35,z-0.158),flat(1.418,z),flat(1.35,z+0.158),flat(1.274,z),j%2?gold:ivory,0.85);
    }
  }
  for(let j=0;j<8;j++) {
    const z=-236.52-2.53*j;
    for(let k=0;k<12;k++) {
      const a=TAU*k/12,r=k%3?0.571:0.843;
      const p=(w,b=0)=>[Math.sin(a+b)*w,dy+0.004,z+Math.cos(a+b)*w];
      gilt.quad(p(0.315),p(0.281,-0.258),p(r),p(0.281,0.258),gold,0.443);
      gilt.quad(p(0.238,-0.260),p(0.238,0.260),p(0.204,0.260),p(0.204,-0.260),gold,0.661);
    }
  }
}
function exVoto(state,work,rnd) {
  const {gilt,roof,trim,flags}=work;
  const y=10.4,z=-257.311;
  for(let k=-5;k<=5;k++) {
    const x=k*0.303;
    const p=(a,b)=>[x+a,y+1.124+b,z];
    gilt.rod(p(-0.121,0),p(0,0.312),0.018,gold);
    gilt.rod(p(0.121,0),p(0,-0.312),0.017,gold);
    gilt.rod(p(0.121,0),p(0,0.312),0.018,gold);
    gilt.rod(p(-0.121,0),p(0,-0.312),0.017,gold);
    gilt.quad(p(0,0.125),p(-0.057,0),p(0,-0.125),p(0.057,0),k%2?ivory:0xa03728);
  }
  for (const side of [-1,1]) {
    candle(work,side*1.39,y+1.88,z-0.41,0.63,0.084);
    candle(work,side*1.73,y+1.88,z-0.31,0.33,0.067);
    for(let k=0;k<3;k++) {
      const x=side*(0.76+0.212*k),h=rnd(0.17,0.41);
      candle(work,x,y+1.88,z-0.22,h,rnd(0.041,0.07));
    }
    for (let k=0;k<3;k++) {
      const x=side*(2.68+0.168*k);
      trim.prism(x,10.41,-234.58,0.081,0.096,3.03,0xc1aa79,6);
    }
    // The opened doors fold back into the narthex.
    for (let k=0;k<7;k++) {
      const x=side*2.89,pz=-237.49-k*0.346;
      roof.box(x,12.12,pz,0.123,3.45,0.332,0x693721,rnd(0.78,1.23),0.023);
    }
    for(const h of [10.77,12.85,13.57]) {
      roof.box(side*2.89,h,-238.54,0.21,0.13,2.41,0x3e3128);
      for(let k=0;k<6;k++) gilt.rod([side*2.76,h,-237.69-0.34*k],[side*2.78,h,-237.69-0.34*k],0.042,gold,5);
    }
    state.nav.block(side*2.89,-238.53,0.21,2.4,3.54,10.38);
  }
}

export function furnish(state,work) {
  const rnd=random(4204);
  procession(state,work,rnd);
  stalls(state,work,rnd);
  runner(work);
  exVoto(state,work,rnd);
  for(let i=0;i<3;i++) chandelier(work,18.82,-241.43-5.43*i,1.383);
  const green=new Carving();
  for (const side of [-1,1]) {
    for(let i=0;i<17;i++) {
      const x=side*rnd(3.52,6.92),y=rnd(15.21,18.02);
      trail(green,x,y,-235.02,rnd(0.33,3.54),rnd,0x727e48,rnd(0.65,1.36));
    }
  }
  state.studio.mount(green,'leaf','Ivy at the pilgrims’ door',56,false);
  work.finish();
}
