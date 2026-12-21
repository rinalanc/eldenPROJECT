import {pigment as C} from './city-fabric.js';

const slate=0x5c3630,lead=0x5a3931,bronze=0x966348;
const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];

// The projecting knee stones carry the overhang. A dark cove turns
// up under a pale square nose. There are no horizontal caps inside it.
export function knee(out,x,y,r,w,col,tone) {
  const rows=[[-.237,.056,.39,.683],[-.178,.083,.411,.799],
    [-.122,.094,.453,.883],[-.081,.163,.601,1.077],
    [-.064,.173,.61,1.154],[-.021,.164,.57,.992]];
  let prev;
  for(const [h,d,k,l] of rows){
    const p=(s,f,b)=>[x+s*w*k,y+h,r+f,l*b];
    const next=[p(-1,-.019,.639),p(-1,d,.936),p(1,d,1),p(1,-.019,.746)];
    if(prev)for(let i=0;i<3;i++)out.quad(prev[i],prev[i+1],next[i+1],next[i],col,tone);
    prev=next;
  }
  out.face(prev,col,tone);
}

// The timber bell chamber beneath the smaller, river-facing roof.
// The recessed core shows through the gaps between the oak props.
function belfry(q,y,r) {
  const dark=0x433029;
  q.trim.box(0,y+.229,0,r*1.17,.19,r*1.17,dark,.438);
  for(const [s,t] of corners){
    q.trim.box(s*(r-.034),y+.219,t*(r-.034),.088,.159,.088,lead,.761);
    const beam=(u,v,h)=>[u*s,y+h,v*t];
    q.trim.rod(beam(r-.041,r-.041,.171),beam(.235*r,r+.021,.304),.027,dark,4,.034,.793);
    q.trim.rod(beam(r-.041,r-.041,.166),beam(.662*r,r+.026,.298),.023,bronze,4,.025,.814);
  }
}

// A beaten bronze leaf on the older mast, a second broken tine on
// the younger one. The roots of both shafts run into the pitched roof.
function pinnacle(q,x,y,tall) {
  const scale=tall?.791:.331;
  const levels=[[-.147,.026,.61],[.011,.023,.711],[.086,.032,1.096],
    [.146,.021,.831],[.361,.013,.684],[.433,.019,.995],[.528,.013,.858],[1,.003,.934]];
  q.iron.turn(x,0,levels.map(([t,r,l])=>[y+t*scale,r,l,t*t*(tall?.044:-.023)]),C.copper,6);
  if(tall){
    const edge=(d,h,t)=>[x+d,y+h*scale,t];
    const neck=edge(.006,.467,-.006),heel=edge(.007,.594,-.005);
    const fold=edge(.062,.612,.026),tip=edge(.121,.871,-.014);
    q.iron.triangle(neck,heel,fold,lead,.753);
    q.iron.triangle(neck,fold,edge(.106,.685,.014),bronze,1.084);
    q.iron.triangle(edge(.106,.685,.014),fold,tip,bronze,.91);
  }else{
    q.iron.tube([[x+.082,y-.341,-.089,.024],[x+.114,y-.142,-.097,.039],
      [x+.135,y-.104,-.099,.026],[x+.157,y+.059,-.118,.019],
      [x+.163,y+.184,-.123,.005]],lead,5,1.043);
  }
}

// The high steeple has steep standing seams and one sharp bellcast.
// The lower roof flares more gradually above the open bell chamber.
export function hipRoof(q,head,r,h,lean) {
  const tall=h>2;
  const eave=head+(tall?.197:.294),rise=h-(tall?.388:.037);
  const radius=r+(tall?.117:.129);
  if(!tall)belfry(q,head,r);
  const section=tall?
    [[0,1,.683],[.054,.948,1.177],[.184,.713,1.038],[.414,.445,.889],[.801,.137,.792],[1,.023,.827]]:
    [[0,1,.518],[.094,.886,1.052],[.273,.597,1.183],[.554,.344,.981],[.791,.148,.711],[1,.027,.699]];
  const rim=(h,d,v)=>corners.map(([s,t])=>[s*(radius+d),eave+h,t*(radius+d),v]);
  const foot=rim(-.049,-.071,.631),lip=rim(-.021,.014,.929),edge=rim(0,0,1.092);
  q.trim.face(foot,lead,.676,true);
  q.trim.wall(foot,lip,lead,.91,false);
  q.trim.wall(lip,edge,bronze,.938,false);
  const hip=(i,j,u)=>{
    const [s,t]=corners[i%4],[k,w,l]=section[j];
    return [lean*k*k+s*w*radius,eave+k*rise,t*w*radius,l,4+u,w];
  };
  for(let i=0;i<4;i++){
    const seam=[];
    for(let j=0;j<section.length;j++){
      if(j)q.spire.quad(hip(i,j-1,i/4),hip(i+1,j-1,(i+1)/4),
        hip(i+1,j,(i+1)/4),hip(i,j,i/4),slate,[.64,1.108,.846,.725][i]);
      const p=hip(i,j,i/4);
      seam.push([p[0],p[1],p[2],.003+.009*section[j][1]]);
    }
    q.trim.tube(seam,0x926348,4,.958);
  }
  pinnacle(q,lean,eave+rise,tall);
}

// The turret at the east end of the hall stands obliquely across the
// eaves. Return the wall and roof behind its corner so that the ridge
// and every projecting course stop inside the stonework.
export function hallShell(q,stone,scarp) {
  const {wall,trim,roof}=q;
  const foot=6.161,head=12.153,d=1.207,west=-1.6635,east=1.389;
  const plan=(h,x,b,u,l)=>[[-x,h,b,l],[u,h,b,l],[x,h,.797,l],[x,h,-b,l],[-x,h,-b,l]];
  const base=plan(foot,-west,d,east,.81),top=plan(head,-west,d,east,.931);
  for(let i=1;i<5;i++){
    const j=(i+1)%5;
    wall.quad(base[i],base[j],top[j],top[i],scarp);
  }
  wall.face(base,scarp,.693,true);
  wall.face(top,scarp);
  for(const [lo,hi,x,b,u,l] of [[12.105,12.203,1.7315,1.2755,1.366,.932],
      [12.0005,12.0715,1.709,1.2715,1.382,.59]])
    trim.wall(plan(lo,x,b,u,.802),plan(hi,x,b,u,1),stone,l);

  // The four loops are cut through the front plane. Each inner jamb
  // follows the opening, and a broad angled sill catches the sunset.
  const panel=(x,u,y,h)=>wall.quad([x,y,d],[u,y,d],[u,h,d],[x,h,d],scarp,.889);
  let start=foot;
  for(const [low,high] of [[10.184,10.813],[11.247,11.874]]){
    panel(west,east,start,low);
    let left=west;
    for(const sign of [-1,1]){
      const x=.681+sign*.197,a=x-.099,b=x+.099;
      panel(left,a,low,high);
      left=b;
      const frame=(w,y,h,z,l)=>[[x-w,y,z,l],[x+w,y,z,l],[x+w,h,z,l],[x-w,h,z,l]];
      const inner=frame(.047,low+.057,high-.039,d-.09,.513);
      const lip=frame(.089,low+.019,high-.012,d+.026,1.123);
      const face=frame(.099,low,high,d,.873);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        trim.quad(inner[j],inner[k],lip[k],lip[j],stone,[1.247,.756,.423,1.149][j]);
        trim.quad(lip[j],lip[k],face[k],face[j],stone,.911);
      }
      trim.face(inner,C.ebony,.517);
      trim.box(x,high+.034,d+.024,.251,.087,.127,stone,.957,.014);
    }
    panel(left,east,low,high);
    start=high;
  }
  panel(west,east,start,head);
  const ridge=13.169;
  const y=z=>ridge-Math.abs(z)*.703;
  const eaves=[[-1.365,1.814],[0,1.814],[.617,1.762],[1.366,1.185]];
  const row=(j,k=0)=>{
    const [z,width]=eaves[j];
    return [[-1.802,y(z)+k,z],[width,y(z)+k,z]];
  };
  for(let j=1;j<eaves.length;j++){
    const [a,b]=row(j-1),[c,d]=row(j),[A,B]=row(j-1,-.081),[C,D]=row(j,-.081);
    roof.quad(a,b,d,c,0x583733,j===1?.74:1.042);
    roof.quad(A,B,D,C,lead,.548);
    trim.quad(a,c,C,A,lead,.884);
    trim.quad(b,d,D,B,lead,.89);
    if(j===1)trim.quad(A,B,b,a,bronze,.843);
    if(j===3)trim.quad(C,D,d,c,bronze,.986);
  }
  for(const x of [west,-west]){
    const edge=x===west?d:.797;
    wall.face([[x,head,-d],[x,head,edge],[x,y(edge)-.04,edge],
      [x,ridge-.04,0],[x,y(d)-.04,-d]],scarp,.806);
  }
  trim.rod([-1.809,ridge-.027,0],[1.811,ridge-.027,0],.057,lead,5,.043);
}
