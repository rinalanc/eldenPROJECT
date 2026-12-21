import {Carving,glaze} from '../carve.js';
import {PI,TAU,random,mix} from '../land.js';

const rock=0x706958,slate=0x474d49,patina=0x526953,reed=0x9e895f;
const metal=0xa9783e,gilt=0xd6a24b,lead=0x44413d;
const {sin,cos}=Math;

// The pilgrims have brought old window stones to this place. Their lamps
// share the pointed arches of the great censer suspended over the font.
export function candleCourt(place) {
  const {put,block,studio}=place,rand=random(1107344);
  const base=new Carving(),trim=new Carving(),votive=new Carving(),mantle=new Carving();
  const ivy=[],beds=[];

  // Aged stone with a worn arris and a dark band under the ledge.
  function moulding(mesh,x,z,sections,n,phase,tint,worn=.014) {
    const seed=rand(0,TAU);
    mesh.turn(x,z,sections,tint,n,phase,(p,a,j)=>{
      const d=worn*(sin(5*a+seed)+.34*cos(a*8-seed-.26*j));
      p[0]+=d*sin(a);p[2]+=d*cos(a);
      p[1]+=worn*.27*sin(2*a+seed+j*.2);
      p[3]*=.88+.137*sin(seed+6*a)+.071*cos(seed*.43+a*3+j*.23);
      p[6]=glaze(tint,patina,.21+.2*sin(a*3-seed+.5*j));
      return p;
    });
  }

  // Candle stubs are pooled into the hollows, with beads of spent wax
  // on the sheltered side. Leave a few charred wicks among the flames.
  function candle(x,y,z,r,h) {
    const wick=h+y,tint=glaze(0xb66d3b,0xffd78a,rand(.18,.89)),phase=rand(0,TAU);
    mantle.turn(x,z,[[y-.028,r*1.18,.47],[y+.033,r,1],[wick-.019,r*.96,.87],[wick,r*.68,1.03],
      [wick-.01,r*.18,.76]],tint,6,phase);
    const dx=r*cos(phase),dz=r*sin(phase);
    mantle.tube([[x+dx,wick-h*.52,z+dz,.004],[x+dx,wick-.045,z+dz,.012],
      [x+dx*.9,wick-.012,z+dz*.9,.018]],tint,4);
    trim.rod([x,wick-.017,z],[x+.007,wick+.041,z],.008,lead,4,.006);
    if(rand()<.82) {
      const f=rand(.076,.165),w=rand(.017,.034),lean=rand(.017,.044);
      votive.turn(x,z,[[wick+.007,.004,.47],[wick+f*.29,w,1.72],[wick+f*.59,w*.77,1.25,lean*.64],
        [wick+f,.002,.75,lean]],0xffbc43,5,phase);
    }
  }

  function font() {
    const n=18,x=0,z=1.4;
    block(x,z,2.147,1.38,-.03);
    moulding(base,x,z,[[-.28,2.14,.31],[.074,2.13,.47],[.157,2.026,1.22],
      [.165,1.79,.91],[.197,1.73,.53],[.32,1.71,.79],[.36,1.62,1.22],
      [.365,1.273,.81],[.447,1.21,.47],[.59,1.087,.79],[.713,.94,1.07],
      [.745,1.112,.49],[.814,1.147,1.04],[.913,1.077,1.23],[.916,.86,.73]],n,0,rock,.029);
    trim.turn(x,z,[[.861,.91,.37],[.958,1.044,.81],[1.014,1.063,1.22],[1.16,1.25,.91],
      [1.216,1.227,1.16],[1.218,1.128,.88],[.953,.891,.52],[.892,.046,.35]],metal,n*2);
    trim.prism(x,.838,z,.19,.209,.087,lead,12);
    for(let i=0;i<n;i++) {
      const a=i/n*TAU,b=a+PI/n;
      const pt=(q,r,h,w)=>[r*sin(q),h,z+r*cos(q),w];
      // Cast bronze willow leaves spread up the lip of the basin.
      for(const s of [-1,1]) {
        const c=b+s*PI/n;
        trim.tube([pt(b,1.043,.944,.013),pt(c,1.106,1.041,.027),
          pt(mix(c,b,.41),1.244,1.165,.021),pt(b,1.28,1.34,.006)],gilt,6);
        trim.tube([pt(b,1.143,.503,.021),pt(mix(c,b,.39),1.17,.522,.038),
          pt(c,1.04,.668,.021)],metal,5);
      }
      trim.tube([pt(b,1.08,.967,.016),pt(b,1.219,1.11,.044),pt(b,1.28,1.34,.007)],metal,5);
      if(rand()<.83) {
        const d=rand(1.377,1.51);
        candle(d*sin(a),.371,z+d*cos(a),rand(.047,.096),rand(.117,.417));
        if(rand()>.32)candle(1.54*sin(a+.096),.365,z+1.54*cos(a+.096),.046,rand(.103,.24));
      }
      if(i%3===0)ivy.push([1.74*sin(a),.17,z+1.74*cos(a),a,.411,.41,.36,.87]);
    }
  }

  // The canopy, cast ridge strips and finial are separate from the
  // stone. Open sides let the lamp glow through the pierced tracery.
  function shrine(x,z,scale,phase,slender,broken=false) {
    const n=6,stone=glaze(rock,slate,rand(.17,.71)),w=scale,h=scale*slender;
    const p=(a,r,y,t=0)=>[x+w*r*sin(a),h*y,z+w*r*cos(a),t*w];
    const mould=(mesh,rows,dye,side=n,turn=phase,chip=.014)=>{
      moulding(mesh,x,z,rows.map(([y,r,s])=>[h*y,w*r,s]),side,turn,dye,chip*w);
    };
    beds.push([x,z,1.37*w]);
    block(x,z,1.051*w,h*(broken?1.29:3.45),-.036);
    mould(base,[[-.41,1.26,.29],[.086,1.237,.68],[.142,1.169,1.2],
      [.152,.891,.97],[.173,.893,.44],[.32,.842,.83],[.397,.769,1.08],[.409,.639,.67],
      [.469,.61,.37],[.517,.64,.89],[.568,.557,1.15],[.73,.448,.74],
      [.924,.425,.84],[1.049,.566,.63],[1.084,.677,.37],[1.142,.691,.91],
      [1.24,.627,1.43],[1.241,.046,.88]],stone,n,phase,.019);
    base.prism(x,h*1.217,z,.089*w,.074*w,h*.027,slate,n);
    for(let i=0;i<n;i++) {
      const a=i/n*TAU+phase,b=a+PI/n;
      if(rand()<.79) {
        const [u,v,t]=p(b,.894,.153);
        candle(u,v,t,rand(.052,.091),rand(.113,.365));
      }
      if(i%2){
        const [u,v,t]=p(a,.769,.369);
        ivy.push([u,v,t,a,w*.64,h*.72,w*.64,rand(.67,1.08)]);
      }
      base.tube([p(a,.601,.478,.079),p(a,.47,.671,.043),p(a,.446,.91,.039),
        p(a,.619,1.126,.089)],reed,6);
      if(broken) {
        if(rand()<.72) {
          const [u,v,t]=p(b,.377,1.243);
          candle(u,v,t,rand(.057,.079),rand(.11,.396));
        }
        continue;
      }
      const [u,v,t]=p(a,.534,1.234);
      const shaft=[[1.207,.147,.43],[1.293,.135,.93],[1.342,.096,1.02],
        [1.431,.077,.77],[1.906,.084,.81],[1.989,.127,.54],[2.056,.146,1.14],[2.242,.113,.67]];
      base.turn(u,t,shaft.map(([yy,r,j])=>[yy*h,r*w,j]),stone,7,phase);
      for(const side of [-1,1]) {
        const c=b+side*PI/n;
        base.tube([p(c,.52,1.657,.051),p(mix(c,b,.23),.496,1.89,.057),
          p(mix(c,b,.57),.487,2.042,.081),p(b,.456,2.185,.099)],stone,7);
        trim.tube([p(c,.54,1.344,.019),p(mix(c,b,.41),.523,1.411,.022),
          p(b,.487,1.546,.014)],metal,5);
      }
      trim.tube([p(a,.084,2.974,.027),p(a,.27,2.677,.032),p(a,.529,2.391,.029),
        p(a,.881,2.291,.037),p(a,.984,2.398,.006)],gilt,6);
      if(i%2) {
        const [cx,cy,cz]=p(a,.894,2.28);
        trim.rod([cx,cy,cz],[cx,cy-.247*h,cz],.009,metal,4);
        trim.turn(cx,cz,[[cy-.313*h,.005,.83],[cy-.217*h,.04*w,1.13],[cy-.176*h,.008,.97]],metal,6);
      }
    }
    if(broken)return;
    mould(base,[[2.107,.535,.58],[2.16,.711,.76],[2.194,.796,.51],[2.257,.752,1.09]],stone);
    mould(trim,[[2.222,.734,.33],[2.262,.948,.64],[2.296,.946,1.16],
      [2.354,.511,.73],[2.497,.32,1.1],[2.893,.093,.81],[2.921,.108,1.22]],patina,n,phase,.004);
    mould(trim,[[2.876,.061,.41],[2.983,.073,.96],[3.039,.126,1.14],
      [3.144,.084,.88],[3.193,.044,1.12],[3.489,.006,.49]],gilt,n,phase,.003);
    mould(trim,[[1.229,.219,.42],[1.297,.346,.83],[1.377,.231,1.11]],metal,n);
    mould(votive,[[1.336,.193,.51],[1.491,.259,1.34],[1.794,.228,1.72],
      [1.979,.094,.58],[2.119,.044,.37]],0xff8f36,12,phase,.002);
  }

  font();
  shrine(-7.24,-11.39,1.098,.163,1.071);
  shrine(7.43,-8.3,1.063,-.47,.91);
  shrine(-5.061,-10.418,.794,.631,.92,true);
  shrine(9.692,-9.681,.841,.24,1.07,true);
  shrine(16.033,-14.51,.936,.735,1.069);
  shrine(-16.358,-4.184,.897,-.261,1.069);
  shrine(9.34,18.67,.86,.47,.943,true);
  shrine(-3.18,21.51,.969,-.841,1.122);
  put(base,'stonework','wayside shrines',151,true);
  put(trim,'gold','basin and eaves in bronze',117);
  put(votive,studio.material('willow-votive'),'windows and candlelight',141);
  put(mantle,'stonework','beeswax and spent tapers',47);
  return {ivy,beds};
}
