import {archway, archFill} from './city-mason.js';
import {hallShell,hipRoof,knee} from './wardens-roof.js';
import {pigment as C, yard, place, block} from './city-fabric.js';
import {Carving, glaze} from './carve.js';
import {blade,trail} from './grove.js';
import {skinPoint} from './heartwood.js';
import {flutes,ledge} from './tor-ledge.js';
import {TAU, PI, random, smooth, mix} from './land.js';
import {shoulder} from './brushwood.js';

const ochre=0xb58f67;

// Hewn faces sit proud of a recessed bed. The alternating long corner
// stones bind the lit wall to the nearly black return. Keep the top and
// the ends of each block connected to the bed when seen from the lake.
function ashlar(side,r,y,head,seed) {
  const rnd=random(seed),course=.148,first=Math.floor(y/course);
  side.trim.quad([-r,y,r],[r,y,r],[r,head,r],[-r,head,r],0x502e27,.68);
  for(let i=first;i*course<head-.033;i++){
    const base=Math.max(y,i*course)+.004,top=Math.min(head,(i+1)*course)-.005;
    if(top-base<.044)continue;
    let x=-r,j=0;
    while(x<r-.031) {
      const span=x===-r?(i%2?.117:.223):rnd(.127,.243);
      const end=r-x<span+.104?r:x+span;
      const l=x+.008,u=end-.008,cut=rnd(.005,.019),chip=rnd(.004,.023);
      const corner=x===-r||end===r;
      const depth=r+rnd(.014,.026)+(corner?.012:0);
      const pigment=glaze(0x914d35,0xd89b68,rnd(.123,.868));
      const drift=Math.sin(1.981*j+3.762*i);
      const light=rnd(.731,1.289)*(.64+.36*smooth(6,9,base))*(corner?1.11:1);
      const A=[l,base+cut,depth,.814],B=[u,base+.008+.004*drift,depth,.931];
      const C=[u,top-chip,depth,1],D=[l,top-.008+.003*drift,depth,1.09];
      const a=[l,base,r-.005],b=[u,base,r-.005],c=[u,top,r-.005],d=[l,top,r-.005];
      // A spalled corner exposes the broken, sunlit bedding plane.
      if(drift>.897&&top-base>.111){
        C[1]-=.024;
        const chip=[u-.035,top-.011,depth,1.107];
        side.trim.face([A,B,C,chip,D],pigment,light);
        side.trim.triangle(chip,C,c,pigment,light*1.291);
        side.trim.quad(D,chip,c,d,pigment,light*1.188);
      }else{
        side.trim.quad(A,B,C,D,pigment,light);
        side.trim.quad(D,C,c,d,pigment,light*1.218);
      }
      side.trim.quad(b,B,A,a,pigment,light*.676);
      side.trim.quad(a,A,D,d,pigment,light*.47);
      side.trim.quad(B,b,c,C,pigment,light*.89);
      x=end;j++;
    }
  }
}

function smallKeep(state) {
  const keep=yard(state,'The wardens’ house over the stream',119,1.265);
  const stone=0xaf754f,scarp=0x9c6449;
  // Dark north face and a very narrow band of raking light. The units
  // are small to set this crag back in the valley behind the river bend.
  function shaft(x,z,r,y,head,yaw,cap,lean) {
    const w=block();
    const rng=random(Math.round(x*614));
    if(cap>2) {
      // The rear steeple reaches beyond the hall. Carry its shaded
      // plinth into the rock so the lake side has no open underside.
      w.wall.box(0,(y-2.134)*.5,0,2*r+.103,y+2.232,2*r+.103,scarp,.754,.053);
      w.trim.box(0,y+.063,0,2*r+.172,.127,2*r+.172,stone,.797,.019);
    }
    for(let j=0;j<4;j++){
      const side=block(),face=j===0?.309:j===1?1.294:.872;
      if(j===1)ashlar(side,r,y,head,Math.round(735*x)+j);
      else side.wall.quad([-r,y,r,.537],[r,y,r,.904],[r,head,r,.984],[-r,head,r,.791],stone,face);
      const n=r>.51?6:4;
      for(let i=0;i<n;i++) {
        const u=-r+(i+.5)*r*2/n;
        const w=r*1.039/n;
        knee(side.trim,u,head,r,w,stone,face);
      }
      if(!cap){
        const step=(2*r-.186)/4;
        for(let i=0;i<4;i++){
          const h=rng(.151,.241),u=(i-1.5)*step;
          const v=step*rng(.54,.67)*.5;
          const edge=(a,k,d,l)=>[u+a*v,head+.143+k,r+d,l];
          const row=(k,l)=>[edge(-1,k,.063,l),edge(-.82,k,.097,l),
            edge(1,k,.097,l),edge(1,k,-.094,l),edge(-1,k,-.094,l)];
          const rim=row(h,1.078);
          rim[0][1]-=.026;rim[1][1]-=.018;
          rim[3][1]-=.009*(i+1);
          side.wall.wall(row(0,.748),rim,stone,face);
        }
        side.wall.box(r,head+.245,r,.19,.217,.19,stone,face,.013);
      }
      place(w,side,0,0,0,PI*.5*j);
    }
    // One continuous coping per level avoids coincident square corner caps.
    w.trim.box(0,head-.222,0,2*r+.156,.084,2*r+.156,stone,.83,.017);
    w.wall.box(0,head+.0375,0,2*r+.204,.161,2*r+.204,stone,.981,.018);
    w.trim.box(0,head+.132,0,2*r+.259,.067,2*r+.259,ochre,1.057,.014);
    if(cap){
      hipRoof(w,head,r,cap,lean);
    } else {
      const u=r*.716;
      for(const s of [-1,1])w.trim.box(u+s*.074,head+.305,r,.044,.307,.045,stone,.766);
      w.trim.prism(u,head+.446,r,.183,.059,.163,C.cliff,4,.611,.785);
      w.trim.prism(u,head+.596,r,.057,.004,.077,C.copper,5);
    }
    place(keep,w,x,0,z,yaw);
  }
  const hall=block();
  hallShell(hall,stone,scarp);
  hall.wall.box(.524,10.067,1.371,.949,.308,.401,stone,.921,.013);
  for(let j=0;j<3;j++)hall.trim.box(.524,9.994+.094*j,1.582,.984,.038,.081,stone,1.127,.006);
  // Three cut brackets tuck back into the wall beneath the stone seat.
  for(const s of [-1,0,1]){
    const x=.541+s*.318;
    const cheek=k=>[[x+k*.076,9.946,1.177,.634],[x+k*.058,9.681,1.177,.423],
      [x+k*.058,9.717,1.278,.667],[x+k*.061,9.813,1.329,.791],
      [x+k*.074,9.883,1.481,1.024],[x+k*.076,9.946,1.526,.986]];
    hall.trim.wall(cheek(-1),cheek(1),scarp,.862);
  }
  place(keep,hall,12.352,0,-135.601,-.153);
  const door=block();
  archway(door,{y:7.452,z:0,width:1.135,r:.294,spring:.786,rise:.345,
    top:1.438,depth:1.148,thick:.153,detail:2,n:7,color:scarp,edge:0x81553d});
  archFill(door.trim,0,7.192,-.279,.367,.913,.412,C.ebony,.512,7);
  door.wall.box(0,6.623,-.491,1.098,1.694,.918,scarp,.644);
  place(keep,door,13.211,0,-133.374,-.196);
  shaft(11.443,-134.288,.696,5.481,13.478,-.842,0,0);
  shaft(12.91,-136.954,.382,8.327,15.786,-.936,2.312,.027);
  shaft(13.705,-134.723,.442,5.497,12.81,-.961,1.117,-.051);
  keep.finish();
}

// The rock under the east turret projects over the toe of the hill.
// Keeping its older beds farther back opens the reach beyond it. The
// narrow seams all run down the fall line, even around a broken lip.
function brow(stone,trim) {
  const r=random(45011),{sin,cos}=Math,roots=[];
  function seam(x,t,y,w,d,lean,cast) {
    const n=20,start=stone.count,phase=r(0,TAU);
    const beds=[[-2.63,1.33,.29],[1.31,1.07,.43],[y-2.27,1.13,.59],
      [y-1.71,1.02,.64],[y-1.124,.94,.72],[y-.73,1.08,.67],
      [y-.49,1,.98],[y-.218,.812,1.213],[y-.079,.66,.947],[y,.014,.857]];
    const grain=Array.from({length:n},()=>r(-.11,.101));
    stone.surface(0x724937,n,beds.length-1,(u,v,i,j)=>{
      const [h,radius,light]=beds[j],a=u*TAU;
      const k=smooth(y-2.93,y-.341,h),rim=grain[i%n];
      const fracture=.072*sin(4*a+v+phase)+.047*cos(7*a+phase)+rim;
      const swell=radius*(1+fracture+.051*sin(2.131*j+phase));
      const recess=smooth(11.45,13.14,x)*smooth(5.77,4.34,h);
      const rake=smooth(5.07,6.04,h)*smooth(13.43,12.46,x);
      const inset=mix(-(1-k)*lean-.512*recess,w*(.34-.843*k),rake);
      const px=x+inset+w*(sin(a)*swell+.089*sin(v*9+phase));
      const pz=-t-(1-k)*cast-.38*recess+d*(cos(a)*swell+.041*sin(v*11));
      const py=h+w*radius*(.221*cos(a+phase)-.197*sin(a)+.28*fracture);
      const glint=.693+.387*cos(a-.94)+rim*2.41+.117*sin(a*8+phase);
      const lichen=smooth(.72,.977,v+.174*fracture+.082*sin(3*a+phase));
      const flint=glaze(0x503632,0xc08a59,.37+.311*sin(a*3+phase)+rim);
      return [px,py,pz,light*Math.max(.16,glint),u,v,glaze(flint,0x697132,lichen)];
    });
    const contact=(u,v)=>skinPoint(stone,start,n,beds.length-1,u,v);
    roots.push(contact);
    flutes(trim,contact,w,20279+roots.length*79);
    // Moss and thorn grow only from the terrace, with small gaps of
    // bare shale between the windward clumps.
    for(let j=0;j<7;j++){
      const p=contact(r(-.168,.31),r(.671,.94)),span=w*r(.33,.81);
      const q=[p[0]+span*r(-.74,.42),p[1]+span*r(.52,1.09),p[2]+span*r(.26,.94)];
      trim.rod(p,q,span*.051,0x61452d,4,.008);
      for(let m=0;m<4;m++){
        const b=m*2.4+j,arm=span*r(.31,.83);
        const tip=[q[0]+arm*sin(b),q[1]+arm*r(-.18,.76),q[2]+arm*cos(b)];
        trim.rod(q,tip,span*.026,0x4f3a28,3,.002);
        for(let i=0;i<7;i++){
          const s=span*r(.14,.47),gold=i===4&&j%2;
          blade(trim,tip,b+i*2.4,s,r(-.28,.63)*s,.196*s,gold?0xc59748:j%2?0x808238:0x4b6232,r(.716,1.59),.37);
        }
      }
    }
  }
  for(const bed of [
    [13.66,134.951,6.24,.641,.757,.721,.246],[13.041,134.052,6.603,.659,.642,1.337,.467],
    [13.057,133.472,7.534,.599,.712,1.193,.32],[12.745,133.168,7.147,.648,.621,1.173,.383],
    [12.447,132.673,7.586,.454,.566,1.13,.519],[12.015,132.471,7.83,.672,.662,.941,.418],
    [11.711,132.328,8.47,.43,.55,.924,.241],[11.271,132.064,8.86,.631,.737,.656,.421],
    [10.841,131.736,7.935,.582,.723,.583,.603],[11.472,131.722,6.829,.46,.513,.679,.313],
    [10.659,131.276,6.218,.698,.667,.471,.41],[10.223,131.217,6.712,.54,.729,.171,.343],
    [11.078,131.418,5.49,.619,.437,.482,.151],[11.35,131.8,4.69,.46,.418,.187,.212],
    [13.389,136.371,6.739,.694,1.159,.592,.078]
  ])seam(...bed);
  // Slipping bands of shale cross the vertical supports. The lowest
  // tips turn back into the core, high above the track by the pool.
  for(const [x,t,y,h,w,d,dip,seed,slate] of [
    [11.42,131.55,6.66,2.461,.529,.49,-1.047,471,.663],
    [11.86,131.84,6.92,1.754,.541,.654,-.281,1814,.472],
    [12.31,131.941,6.658,2.077,.592,.646,-.899,3691,.613],
    [12.159,132.012,5.717,1.873,.492,.637,-.576,1611,.382],
    [12.459,132.421,5.972,1.657,.654,.599,-.593,2817,.543],
    [13.006,132.847,5.772,1.115,.487,.556,-.794,8219,.669],
    [10.684,130.799,4.116,2.336,.546,.493,-.912,7126,.422],
    [11.268,130.914,3.941,1.821,.667,.578,-.224,7213,.547],
    [11.48,131.133,3.682,1.432,.529,.591,-.961,7236,.439],
    [13.053,134.231,4.108,1.056,.267,.307,-.209,3677,.419],
    [12.762,133.824,3.923,.826,.281,.317,-.181,4397,.536]
  ])ledge(stone,trim,x,-t,y,h,w,d,dip,seed,1.081,1.073,slate);
  // Small hanging sprays break the line of the ledge above the path.
  const ivy=random(415173);
  for(const [bed,u,v,length] of [[0,.137,.495,.264],[0,.088,.451,.396],
    [1,.246,.435,.379],[0,.112,.393,.421],[0,.174,.371,.288],[1,.193,.456,.438]]){
    const base=roots[bed](u,v);
    trail(trim,...base,length,ivy,bed?0x758040:0x405a38,ivy(.293,.478),true);
  }
  // Straggling hawthorn reaches out from the ledges. Short forked
  // stems put the brightest sprays along the outside of each crown.
  for(const [bed,row,scale,lean] of [
    [0,3,.419,.31],[0,4,.554,.463],[1,4,.68,.216],[1,5,.759,.31],
    [2,4,.797,.17],[3,3,.831,.06],[4,4,.756,-.39],[6,3,.739,-.18],
    [7,2,.645,.24],[8,3,1.209,-.36],[11,3,1.128,-.26],[13,5,.57,-.336]
  ]){
    const p=roots[bed](.134,row/9),turn=r(0,TAU);
    const q=[p[0]+scale*lean,p[1]+scale*.57,p[2]+scale*.469];
    trim.rod(p,q,scale*.051,0x3a2c1e,4,.012*scale);
    for(let j=0;j<12;j++){
      const a=turn+j*2.39,h=scale*r(.267,.741);
      const tip=[q[0]+sin(a)*h,q[1]+scale*r(-.27,.569),q[2]+cos(a)*h];
      trim.rod(q,tip,.017*scale,0x4f3825,3,.004*scale);
      for(let k=0;k<13;k++){
        const b=a+k*2.39,s=scale*r(.141,.371),light=r(.493,1.582);
        const green=bed===8||bed===11?glaze(0x19463b,0x538858,r(.113,.933)):
          glaze(0x254639,0x7e8234,r(.131,.929));
        blade(trim,tip,b,s,s*r(-.58,.64),s*r(.156,.416),k===4?0xbd8b44:green,light,.316);
      }
    }
  }
}

export function keep(state,stone) {
  const {studio,nav}=state, trim=new Carving();
  smallKeep(state);
  // Geology uses a separate fixed stream so the house may be rebuilt
  // without moving the silhouettes alongside the ford.
  const r=random(-1169160173);
  nav.block(10.973,-135.389,5.168,5.553,15.813,-1.961);
  // Shells of rock stand clear of the footpath that circles the lake.
  const masses=[
   [9.37,134.68,2.122,10.15,2.536],[10.842,135.89,2.17,8.877,2.779],
   [10.87,133.82,1.371,8.416,1.211],[11.791,135.434,1.027,7.208,1.654],
   [11.986,134.599,.859,6.486,1.137],[11.51,133.075,.736,5.139,.83],
   [12.03,137.416,1.151,6.219,1.523],[9.666,137.633,1.477,5.426,1.737],
   [8.011,135.762,1.91,6.243,2.107],[7.875,133.621,1.48,4.736,1.76],
   [10.533,132.611,1.369,5.249,1.48],[8.657,132.376,1.353,3.415,1.481]
  ];
  for(const [x,t,w,h,d] of masses) {
    const tint=glaze(0x48312a,0x896343,r());
    const p=shoulder(stone,r,x,-1.75,-t,w,h+1.673,d,tint,0x757439,r(.78,1.11),1.22);
    nav.trunk(x,-t,Math.min(13.632-x,.881*Math.max(w,d)),h+2.411,-2.193);
    for(let i=0;i<6;i++) {
      const [u,v,q]=p(r(-1.471,1.823),r(.29,.919));
      const size=r(.231,.558);
      shoulder(stone,r,u,v-1.217,q,size,r(1.431,2.162),size*.857,tint,0x665f35,r(.72,1.036));
    }
  }
  brow(stone,trim);
  nav.trunk(9.497,-138.438,1.28,6.421,-1.914);
  nav.trunk(11.842,-132.711,1.614,9.61,-1.9);
  nav.trunk(13.516,-134.063,.746,8.21,-1.978);
  studio.mount(trim,'stonework','Grass on the eastern tor',94,true);
}
