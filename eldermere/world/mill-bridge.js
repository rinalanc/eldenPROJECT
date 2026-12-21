import {Carving,glaze} from './carve.js';
import {TAU,mix,random} from './land.js';
import {edge,oak,peat,lead,brass} from './joinery.js';
import {bentStock,peg} from './mill-stock.js';
import {bridgeY} from './stream.js';

const {sin,cos}=Math;
const rust=0x84512d,bronze=0x613b24,patina=0x35564b,gilt=0xc5944b,agedBronze=0x986334;

// Six curved leaves hold amber glass. There is one plain cut of light
// in each face, broad in the middle, nearly black under the bonnet.
function lamp(g,lights,x,y,z){
  const body=(profile,dye)=>g.turn(x,z,profile.map(([h,r,k])=>[y+h,r,k]),dye,6);
  body([[-.041,.146,.61],[.025,.182],[.071,.12],[.127,.216],
    [.163,.21],[.192,.168]],bronze);
  body([[.117,.209],[.148,.223],[.159,.224]],gilt);
  body([[.596,.19,.73],[.638,.292],[.689,.277],[.755,.149],
    [.827,.071],[.873,.056],[.91,.011]],patina);
  body([[.647,.295],[.672,.298]],gilt);
  body([[.838,.028],[.893,.069],[.956,.033],[1.053,.006]],gilt);
  const p=(h,r,a)=>[x+r*sin(a),y+h,z+r*cos(a)];
  lights.turn(x,z,[[y+.164,.149,.734],[y+.34,.213,1.492],
    [y+.493,.217,1.161],[y+.632,.182,.64]],0xffc369,6);
  for(let i=0;i<6;i++){
    const a=TAU*i/6;
    const rail=[[.166,.154],[.34,.221],[.493,.224],[.632,.192]];
    g.tube(rail.map(([h,r])=>[...p(h,r,a),.022]),bronze,4);
    const A=p(.593,.171,a+TAU/12);
    g.triangle(p(.631,.203,a),p(.632,.206,a+TAU/6),A,bronze);
    g.tube([[...p(.666,.271,a),.021],[...p(.756,.16,a),.018],
      [...p(.827,.086,a),.013]],edge,4);
    const tip=p(.278,.195,a);
    for(const side of [-1,1])g.triangle(p(.169,.172,a),p(.205,.172,a+side*.392),tip,rust);
    // A dark leaf cut out of the bonnet bends down onto the glass.
    const mid=a+TAU/12;
    const crest=p(.627,.183,mid),toe=p(.492,.209,mid),crease=p(.564,.216,mid);
    for(const s of [-1,1]){
      const leaf=p(.594,.195,mid+s*.207);
      g.triangle(crest,leaf,crease,s===1?gilt:bronze);
      g.triangle(crease,leaf,toe,s===1?rust:bronze);
    }
    g.rod(p(.629,.197,mid),p(.639,.252,mid),.016,brass,5,.009);
  }
}

function post(g,lights,x,y,z,i){
  const end=i===0||i===10,crown=i===5;
  const r=end?.157:crown?.133:.116;
  const h=end?1.287:crown?1.19:1.128;
  const turned=(rows,dye)=>g.turn(x,z,rows.map(([v,k,t])=>[v+y,k*r,t]),dye,8,TAU/16);
  turned([[-.173,1.231,.51],[.101,1.29,.692],[.237,.933,.812],
    [.769,.83],[.901,1.02],[h,1.021]],i%3?oak:0x7d4829);
  turned([[.113,1.297,.77],[.186,1.148]],lead);
  turned([[h-.096,1.093],[h-.062,1.273],[h+.012,1.279],[h+.055,.898]],bronze);
  turned([[h-.037,1.3],[h-.008,1.306]],gilt);
  for(const s of [-1,1]){
    peg(g,x,y+.427,z+r*.835*s,.023,brass,s);
    peg(g,x,y+.978,z+r*.911*s,.029,brass,s);
  }
  if(end)lamp(g,lights,x,y+h+.071,z);
  else{
    turned([[h+.023,.813],[h+.088,1.02],[h+.159,.716],
      [h+.235,.036]],crown?gilt:rust);
  }
}

// A continuous handrail and a thin bronze lip over alternating apple
// leaves. Keeping the openwork below the rail preserves both river views.
export function balustrade(g,lights,side){
  const z=-120+1.754*side;
  const X=i=>-57.917+i*1.5834;
  const run=(h,d=0)=>Array.from({length:49},(_,i)=>{
    const x=mix(-58,-42,i/48);
    return [x,bridgeY(x)+h,z+d];
  });
  bentStock(g,run(.99),.099,.146,oak);
  bentStock(g,run(1.053),.048,.168,0xa26b3a);
  bentStock(g,run(.415),.082,.109,0x5e3826);
  for(let i=0;i<=10;i++){
    post(g,lights,X(i),bridgeY(X(i)),z,i);
    if(!i)continue;
    const center=X(i-.5);
    const at=(d,h,w=0)=>[center+d,bridgeY(center+d)+h,z+w];
    const point=at(0,.694);
    const dye=i%2?0x85502f:0x704129;
    for(const s of [-1,1]){
      const arc=[[.687,.915],[.521,.898],[.319,.813],[.124,.592],[0,.423]];
      const path=arc.map(([u,h])=>at(s*u,h));
      if(s===1)path.reverse();
      bentStock(g,path,.053,.077+s*.009,dye,.894);
      const line=[[-.043,.517],[.102,.61],[.207,.648],[.28,.647],
        [.342,.579],[.312,.508],[.275,.53]];
      g.tube(line.map(([u,h],j)=>[...at(u*s,h,-.029*s),j>4?.015:.023]),agedBronze,4);
    }
    g.box(point[0],point[1]-.166,z,.121,.234,.123,bronze,1,.02,.17);
    for(const s of [-1,1])peg(g,point[0],point[1]-.127,z+s*.061,.04,gilt,s);
  }
}

export function crossingDeck(dock){
  const rnd=random(120671);
  for(let i=0;i<56;i++){
    const w=16.3/56,x=-58.15+w*(i+.5),a=x-w*.489,b=x+w*.489;
    const lo=bridgeY(a),hi=bridgeY(b),shear=(hi-lo)/(b-a);
    const p=(px,z,y)=>[px,lo+(px-a)*shear+y,-120+z];
    // Carry one continuous grain coordinate across the worn centre
    // and the darker ends of each plank.
    const top=(d,h,q)=>[...p(d,h,0),q,(d-a)/(b-a),.5-h/3.82];
    const edgeA=rnd(1.933,1.966),edgeB=rnd(-1.971,-1.938);
    const pigment=glaze(0x7c4b30,0xad7951,rnd(.067,.956));
    const points=[[a,edgeA],[b,edgeA],[b,edgeB],[a,edgeB]];
    const shade=rnd(.773,1.028);
    dock.wall(points.map(([x,z])=>p(x,z,-.283)),points.map(([x,z])=>top(x,z,.621)),pigment,shade,false);
    dock.face(points.map(([x,z])=>p(x,z,-.283)),peat,.703,true);
    const rim=side=>side>0?edgeA:edgeB;
    for(const s of [-1,1]){
      const end=rim(s);
      dock.face([top(a,end,.57),top(b,end,.581),top(b,s*1.167,.916),top(a,s*1.167,1.032)],pigment,shade,s<0);
      const u=x+rnd(-.044,.044),v=s*rnd(1.486,1.554);
      const stud=Array.from({length:6},(_,j)=>p(u+.031*sin(j*TAU/6),v+.031*cos(j*TAU/6),.007));
      dock.face(stud,i%5?0x543b29:0xb48449);
      const crack=x+(u>x?-1:1)*rnd(.059,.098),length=rnd(.344,1.122);
      dock.triangle(p(crack,end,.006),p(crack+s*.018,end,.006),
        p(crack-.016,end-s*length,.005),peat,.91);
    }
    dock.quad(top(a,1.167,1.032),top(b,1.167,.916),top(b,-1.167,1.074),top(a,-1.167,.944),pigment,shade);
  }
}

// Carved heartwood in the spandrel. A tiny spread-wing owl, seen from
// below the bridge, repeats the outline of the mill's ridge ornament.
export function keeper(g,side){
  const m=new Carving();
  const dark=0x322b22;
  m.turn(0,0,[[-.322,.029],[-.244,.129],[-.051,.216],[.122,.151],[.174,.019]],bronze,10);
  for(const s of [-1,1]){
    const wave=[[.093,.058,.074],[.296,.246,.061],[.604,.271,.078],
      [.849,.196,.066],[1.117,.135,.018],[1.451,.165,.006]];
    m.tube(wave.map(([x,y,r])=>[x*s,y,-.011,r]),bronze,6);
    for(let j=0;j<6;j++){
      const u=.278+.139*j;
      const h=.255-.121*j/6;
      const a=[u*s,h,.034],b=[(u+.136)*s,h-.029,.077];
      const p=[(u+.229)*s,h-.418+.047*j,.033];
      const mid=[(u+.117)*s,h-.201+.021*j,.134];
      m.triangle(a,b,mid,edge);
      m.triangle(b,p,mid,agedBronze,.76);
      m.triangle(p,a,mid,0xa76431);
    }
    m.tube([[0,.118,.222,.039],[s*.114,.221,.201,.047],[s*.271,.286,.034,.021],
      [s*.223,.159,.013,.093],[s*.133,.04,.044,.094]],edge,6);
    m.rod([s*.094,.087,.032],[s*.094,.087,.219],.113,bronze,10,.104);
    peg(m,s*.094,.087,.215,.092,dark);
    peg(m,s*.094,.087,.276,.04,brass);
  }
  m.rod([0,.082,.226],[0,-.052,.304],.047,gilt,5,.001);
  g.append(m,-50,3.056,-120+1.935*side,side<0?Math.PI:0);
}
