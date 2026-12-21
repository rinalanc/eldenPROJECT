import * as THREE from 'three';
import {PI,TAU,smooth,random,mix} from './land.js';
import {Carving} from './carve.js';
import {archPoint,finial} from './masonry.js';
import {trail} from './grove.js';

const lockX=64.586, lockY=-.203, lockZ=-163;

// Keep a live spindle in scene space. The traveller's little crown key
// re-parents to this socket at contact, including during the ascent.
function vaultDriver({studio,nav},barrier,socket,move) {
  let age=-1, turnAt, liftAt, release, raisedAt;
  const unlock=()=>{barrier.disabled=true;nav.unlock();};
  studio.flows.push((dt,t)=>{
    if(age<0 || age>raisedAt+1.2) return;
    age+=dt;
    const turn=smooth(turnAt,liftAt,age);
    const lift=5.78*smooth(liftAt,raisedAt,age);
    const angle=PI*.5*turn;
    if(!barrier.disabled && age+1e-7>=release) unlock();
    move(lift,angle,turn,age-liftAt,t);
    socket.updateMatrixWorld(true);
  });
  return {
    vaultSocket:socket,
    openVault(mode) {
      if(!mode) unlock();
      if(age>=0) return;
      [turnAt,liftAt,release,raisedAt]=mode===true?[1.09,1.49,2.14,2.78]
        :mode==='mounted'?[.6,1,1.47,2.1]:[-.4,0,0,1/1.32];
      age=0;
    }
  };
}

// The grille and its reliefs share a drawing plane. Coordinates mean
// across the threshold, height from the sill and projection toward the
// visitor. In the world, the threshold faces west.
const F=-1.96, middle=lockY-F;
const p=(u,v,d=0)=>[65.12-d,F+v,lockZ+u];
const polar=(u,v,r,a,d)=>p(u+r*Math.sin(a),v+r*Math.cos(a),d);
const hinge=(a,r,d)=>polar(0,middle,r,a,d);
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const old=0x734227, brass=0xd69646, gilt=0xf7c16a, pale=0xffe598, iron=0x373932;
const sides=[-1,1];

function rim(out,u,v,r,d,w,c,n=32,lum=1) {
  out.tube(samples(n,t=>[...polar(u,v,r,t*TAU,d),w]),c,6,lum);
}
function boss(out,u,v,d,r,c,n=7,lum=1) {
  out.surface(c,n,2,(a,b,i,j)=>[
    ...polar(u,v,r*[1,.71,.023][j],TAU*a,d+r*.54*j),[.49,1.3,1.62][j]*lum
  ]);
}
function plate(out,pts,d,h,c,lum=1) {
  out.wall(pts.map(([x,y])=>p(x,y,d)),pts.map(([x,y])=>p(x,y,d+h)),c,lum);
}
function flash(out,u,v,d,w,h,c,lum) {
  out.surface(c,20,4,(a,b,i,j)=>[
    ...p(u+Math.cos(TAU*a)*w*b,v+Math.sin(TAU*a)*h*b,d),lum*[1,.56,.27,.088,0][j]
  ]);
}
function heart(out,a,r,d,len,span,c) {
  const center=hinge(a,r,d+.052);
  const points=[hinge(a,r+len,d),hinge(a+span,r,d),hinge(a,r-len,d),hinge(a-span,r,d)];
  for(let i=0;i<4;i++) out.triangle(points[i],points[(i+1)%4],center,c,[1.4,.65,.45,1.1][i]);
}

function ironwork(bars,gold,enamel) {
  for(let j=-5;j<=5;j++) {
    const u=j*.374;
    const h=2.29+Math.sqrt(2.817**2-(Math.abs(u)+.777)**2);
    bars.box(...p(u,(h-.19)*.5),.137,h-.1,.073,iron,1.31,.021);
    for(const sign of sides)gold.rod(p(u+sign*.032,.052,.07),p(u+sign*.032,h-.32,.07),.009,brass,4);
    for(const v of [.22,1.764,2.588,h-.28]) {
      bars.box(...p(u,v,.059),.086,.169,.128,old,1,.026);
      boss(gold,u,v,.119,.044,gilt,5);
    }
    gold.turn(65.12,lockZ+u,[[F+h-.41,.051],[F+h-.32,.107],[F+h-.24,.05],
      [F+h-.18,.11],[F+h+.032,.004]],brass,6);
  }
  for(const h of [.22,1.764,2.588]) {
    bars.box(...p(0,h,.009),.104,.123,4.096,old,.79,.022);
    for(const side of sides)gold.rod(p(-2.06,h+side*.063,.063),p(2.06,h+side*.063,.063),.014,gilt,4);
  }
  for(const s of sides) {
    const branch=(pts,r,c,d=.15)=>gold.tube(pts.map(([u,v,k=1])=>[...p(s*u,v,d),r*k]),c,5);
    // Forged returning scrolls framing the division of the royal seal.
    for(const [x,y,r,sign] of [[1.438,1.125,.423,-1],[1.249,2.178,.311,1],[.774,3.426,.365,-1],
      [.403,.551,.23,1],[1.768,.527,.213,-1],[1.565,2.983,.206,-1]]) {
      const coil=samples(19,t=>{
        const a=TAU*(1-t*1.24),w=r*(1-.91*t);
        return [x+w*Math.sin(a),y+sign*w*Math.cos(a),1-.52*t];
      });
      const head=coil[0],tip=coil.at(-1);
      const u=x>.6?Math.max(.36,x-.66):.135;
      branch([[u,y-sign*r*.67,1.27],[x-.39,y+sign*r*.79],[x-.21,y+sign*r*1.08],...coil],.032,brass);
      boss(gold,s*tip[0],tip[1],.16,.054,gilt);
      branch([[head[0],head[1]],[x+.12,y+sign*.49,.76],[Math.min(x+.278,1.903),y+sign*.53,.08]],.026,gilt);
    }
    branch([[.08,4.69,.3],[.29,4.394,.76],[.41,4.037],[.61,3.784],[1.02,3.592],
      [1.239,3.35],[1.334,2.94],[1.16,2.61,.26]],.047,gilt);
    branch([[.116,.135],[.726,.337],[1.079,.634],[1.232,.86],[1.289,1.256],[1.043,1.495],[.926,1.55]],.039,brass);
    branch([[1.105,.638],[1.521,.69],[1.719,.891],[1.726,1.18,.11]],.021,gilt);
  }
  // Five points echo the bow of the key from the lake.
  for(let j=-2;j<=2;j++) {
    const s=j*.238,drift=s*.335,h=3.64-Math.abs(j)*.174;
    const q=[[s-.116,2.696],[s+.116,2.696],[s+drift*.69+.052,h-.332],
      [s+drift+.117,h-.213],[s+drift,h],[s+drift-.117,h-.213],[s+drift*.69-.052,h-.332]];
    // Build the stalk and spearhead on either side of the shoulder
    // chord. A single triangle fan would fold back through the tips.
    const reverse=q.map(([x,y])=>p(x,y,.18)),face=q.map(([x,y])=>p(x,y,.232))
    gold.wall(reverse,face,brass,1,false)
    for(const ring of [[0,1,2,6],[4,5,6,2,3]]){
      gold.face(ring.map(k=>face[k]),brass,1)
      gold.face(ring.map(k=>reverse[k]),brass,.66,true)
    }
    gold.rod(p(s,2.76,.24),p(s+drift,h-.16,.234),.031,pale,5,.01);
    for(const side of sides)gold.rod(p(s+drift+side*.107,h-.217,.239),p(s+drift,h,.239),.013,gilt);
    boss(gold,s+drift,h-.034,.246,.063,pale,7);
    boss(enamel,s+drift,h-.215,.243,.062,j===0?0xff4228:0xc4452a,6);
  }
  for(const v of [2.716,2.885]) {
    gold.tube(samples(12,t=>[...p((t-.5)*1.24,v-.104*Math.sin(t*PI),.266),.045]),gilt,6);
  }
  for(let j=-3;j<=3;j++) boss(enamel,j*.169,2.701+.092*(j/3)**2,.272,.057,0xff8d32,6);
}

function sealFace(bars,gold,dial,bore,fire) {
  // The back plate is a pair of turned castings. Bright lands alternate
  // with blackened channels to keep the relief legible in silhouette.
  const rows=[[.003,.17,.35],[.928,.17,.34],[.987,.211,.74],[.983,.272,.97],
    [.943,.29,1.14],[.916,.272,.71],[.861,.28,.69],[.836,.245,.21],[.731,.26,.38],
    [.697,.278,.49],[.305,.273,.31],[.289,.236,.23],[.003,.247,.41]];
  bars.surface(0x7c4127,54,rows.length-1,(t,q,i,j)=>{
    const [r,d,l]=rows[j];return [...hinge(TAU*t,r,d),l];
  });
  for(const [r,d,w,c] of [[1.005,.227,.018,old],[.967,.281,.034,gilt],[.842,.289,.021,brass],
    [.798,.266,.011,gilt],[.652,.28,.027,old],[.358,.32,.031,brass],[.309,.361,.02,gilt]]) {
    rim(gold,0,middle,r,d,w,c,54);
  }
  for(let i=0;i<54;i++) {
    const a=i*TAU/54,r=i%3?.738:.709;
    gold.rod(hinge(a,.793,.283),hinge(a,r,.283),.014,gilt,4,.009);
    heart(gold,a,.902,.298,.056,.038,i%3?gilt:pale);
    if(i%3===0) {
      const [x,y,z]=hinge(a,1.013,.217);
      boss(gold,z-lockZ,y-F,65.12-x,.068,brass);
    }
    if(i%2===0){
      heart(fire,a,.555,.297,.186,.046,0xffbf45);
      gold.rod(hinge(a+.056,.403,.309),hinge(a+.078,.664,.31),.014,brass,4,.031);
    }
  }
  for(let i=0;i<3;i++) {
    const a=TAU/3*(i+.5);
    const [,v,u]=hinge(a,.413,0);
    rim(gold,u-lockZ,v-F,.32,.321,.024,gilt,24);
  }
  // Local spindle, round escutcheon, three turning lozenges and the
  // black cut of the bore. Its face lies at exactly the key's shoulder.
  const parts=[[.312,.345,.47],[.356,.393,.51],[.358,.424,.82],[.316,.446,.69],
    [.231,.446,.46],[.21,.467,1],[.184,.47,.6],[.164,.523,1.2],[.005,.526,.5]];
  dial.surface(brass,36,parts.length-1,(t,q,i,j)=>{
    const [r,d,l]=parts[j];return [...hinge(TAU*t,r,d),l];
  });
  for(let i=0;i<18;i++){
    const a=TAU*i/18;
    if(i%6)heart(dial,a,.272,.453,.039,.073,pale);
    else heart(bore,a,.27,.454,.069,.184,0xb73c27);
  }
  rim(dial,0,middle,.317,.444,.018,gilt);
  rim(dial,0,middle,.198,.488,.018,pale);
  const cut=(k,d)=>{
    const edge=samples(23,t=>polar(0,middle+.039*k,.077*k,(1.669*t-.8345)*PI,d));
    edge.push(p(.069*k,middle-.133*k,d),p(-.069*k,middle-.133*k,d),edge[0]);
    return edge;
  };
  const bevel=cut(1.142,.531), lip=cut(1,.538);
  for(let i=1;i<lip.length;i++) {
    bore.quad(bevel[i-1],bevel[i],lip[i],lip[i-1],i<=9||i===24?0xffd77a:0x7a3d22);
    bore.triangle(p(0,middle,.537),lip[i-1],lip[i],0x150e0b);
  }
  for(let j=0;j<36;j++){
    const a=TAU*j/36;
    bore.rod(hinge(a,.201,.486),hinge(a,.208,.49),.005,0xe6ad56,4,.002);
  }
}

function makeLeaf(a) {
  const f=new Carving(),ca=Math.cos(a),sa=Math.sin(a);
  const leaf=(w,r,d)=>p(r*sa+w*ca,middle+r*ca-w*sa,d);
  const shape=t=>.242*Math.pow(Math.sin(t*PI),.815)*(.714+.58*t);
  // The three leaves are actual hinged parts, each with raised veins,
  // faceted foil and a captive garnet at the knuckle.
  f.surface(0xdda857,6,11,(u,t,i)=>{
    const w=(2*u-1),r=.264+.535*t;
    return [...leaf(w*shape(t),r,.353+(1-Math.abs(w))*.086),[.64,.82,1.47,1.6,.85,.61,1.2][i]];
  });
  for(const s of sides) {
    f.tube(samples(12,t=>[...leaf(s*shape(t),.264+.535*t,.363),.018]),pale,5);
    for(let i=0;i<5;i++) {
      const t=.108+i*.136;
      f.tube([[...leaf(0,.264+.535*t,.44),.012],[...leaf(s*shape(t)*.47,.333+.535*t,.41),.013],
        [...leaf(s*shape(t+.17)*.92,.353+.535*t,.374),.004]],old,4);
    }
  }
  f.rod(leaf(0,.32,.43),leaf(0,.697,.44),.016,pale,5,.008);
  const pivot=new THREE.Vector3(...leaf(0,.705,0));
  boss(f,pivot.z-lockZ,pivot.y-F,.412,.079,gilt,8);
  boss(f,pivot.z-lockZ,pivot.y-F,.449,.061,0x9a291b,7);
  return {f,pivot};
}

function portcullis(state,barrier,brushes) {
  const {studio}=state;
  const {metal,warm,glints,coal,gilding}=brushes;
  const bars=new Carving(),gold=new Carving(),dial=new Carving(),enamel=new Carving(),fire=new Carving();
  const bore=new Carving();
  ironwork(bars,gold,enamel);
  sealFace(bars,gold,dial,bore,fire);
  const center=new THREE.Vector3(lockX,lockY,lockZ),pieces=[];
  const hang=(out,brush,name,pivot=center)=>{
    const mesh=studio.mount(out,brush,name,22,false);
    mesh.geometry.translate(-pivot.x,-pivot.y,-pivot.z);
    mesh.position.copy(pivot);
    mesh.updateMatrix();
    pieces.push({mesh,y:pivot.y});
    return mesh;
  };
  hang(bars,metal,'Folded iron and black bronze');
  hang(gold,warm,'The grille of the lost king');
  hang(enamel,glints,'Inlaid rubies');
  const spindle=hang(dial,gilding,'The wheeling escutcheon');
  const hollow=hang(bore,glints,'Darkness in the lock');
  const leaves=Array.from({length:3},(_,i)=>{
    const {f,pivot}=makeLeaf(i*TAU/3);
    return hang(f,warm,'The gilt leaf '+(i+1),pivot);
  });
  const seals=hang(fire,coal,'The embers beneath the seal');
  seals.userData.noShadow=true;
  return vaultDriver(state,barrier,spindle,(lift,angle,turn,dt)=>{
    spindle.rotation.x=angle;
    hollow.rotation.x=angle;
    for(let i=0;i<3;i++)leaves[i].rotation.x=-1.362*smooth(-.332+i*.062,.14+i*.055,dt);
    coal.opacity=.137+.625*smooth(.1,.9,turn)+.64*smooth(-.3,.08,dt)*smooth(.69,.19,dt);
    for(const {mesh,y} of pieces){
      mesh.position.y=y+lift;
      mesh.updateMatrix();
    }
  });
}

// A receding arch of carved voussoirs, bundled shafts and beaten brass.
// The lobes repeat the same three-leaf emblem as the lock and bell.
function threshold(state,brushes) {
  const {studio,land,nav}=state;
  const {warm,stone,glints,flare,gilding}=brushes;
  const arch=new Carving(),trim=new Carving(),gold=new Carving(),lamps=new Carving(),light=new Carving(),vines=new Carving();
  const rnd=random(62221);
  for(const s of sides) {
    const curve=(d,t,q)=>{
      const [u,v]=archPoint(2.04+d,2.73+d*1.13,t);
      return p(s*u,2.29+v,q);
    };
    for(let j=0;j<15;j++){
      const l=(j+.022)/15,h=(j+.978)/15;
      for(const [a,b,d,c] of [[0,.32,.683,0xbba272],[.329,.68,.612,0xa58361],[.683,.933,.537,0x8c7761]]) {
        const face=y=>[curve(a,l,y),curve(b,l,y),curve(b,h,y),curve(a,h,y)];
        arch.wall(face(.368),face(d+rnd(-.024,.035)),c,rnd(.78,1.21));
      }
      const [x,y,z]=curve(.488,(l+h)*.5,.624);
      const t=(l+h)*.5;
      trim.wall([curve(.346,t,.64),curve(.488,l,.64),curve(.657,t,.64),curve(.488,h,.64)],
        [curve(.401,t,.73),curve(.488,l+.01,.73),curve(.572,t,.73),curve(.488,h-.01,.73)],0x7a5230,1.27);
      boss(gold,z-lockZ,y-F,.723,j%3===0?.076:.046,j%3===0?gilt:brass);
    }
    for(const [rad,d,w,c,m] of [[.034,.673,.074,0xdab785,arch],[.128,.737,.032,gilt,gold],
      [.227,.66,.074,0xb99464,arch],[.324,.717,.028,brass,trim],[.674,.648,.047,0xe1b76a,trim],
      [.847,.58,.083,0x958665,arch],[.938,.579,.03,brass,trim]]){
      m.tube(samples(24,t=>[...curve(rad,t,d),w]),c,7);
    }
    for(const [u,r,d,h,c] of [[2.109,.127,.621,2.252,0xc6af86],[2.374,.161,.602,2.313,0xa88b71],
      [2.704,.172,.592,2.304,0x996a4d],[2.894,.123,.667,2.274,0xc7a579],
      [3.337,.28,.55,4.853,0xa99b7b],[3.682,.136,.545,4.14,0x84684d]]) {
      const x=65.12-d,z=lockZ+s*u;
      arch.turn(x,z,[[F-.099,r*1.44,.3],[F+.14,r*1.44,.61],[F+.192,r*1.59,.87],
        [F+.24,r*1.56,1.13],[F+.33,r*1.23,.59],[F+.401,r*1.32,.81],[F+.464,r*1.13,1.05],
        [F+.518,r,.47],[F+h-.378,r*.9,1.13],[F+h-.265,r*1.39,.81],
        [F+h-.233,r*1.23,.88],[F+h-.14,r*1.59,.78],[F+h-.074,r*1.58,1.15],[F+h,r*1.83,.86]],c,9);
      for(const y of [.4,h-.339,h-.104]) trim.turn(x,z,[[F+y-.038,r*1.18],[F+y,r*1.46],[F+y+.042,r*1.36]],brass,9);
      if(h>3) {
        finial(arch,x,F+h,z,1.74,0xb3966a);
        for(let j=-1;j<=1;j++)trail(vines,x-.248,F+h+.29,z+j*.103,rnd(.68,2.37),rnd,0x979455,rnd(.664,.974));
      }
    }
    for(const y of [.21,2.278]) {
      arch.box(...p(s*2.513,y,.567),.745,.12,.97,0xaf9569,1.09,.083);
      trim.box(...p(s*2.535,y+.008,.643),.673,.036,.994,brass,1.21,.063);
    }
    // Roots from the cave ceiling grip the outer mouldings.
    for(let j=0;j<7;j++) {
      const u=3.66+rnd(.188,1.42),w=rnd(.51,1.362),h=rnd(4.824,6.62);
      const path=samples(12,t=>{
        const k=Math.sin(t*8.86+j)*.223;
        return [...p(s*(u+k-w*t),h-t*2.78,.743+.27*Math.sin(t*2.57)),(.028+.075*(1-t))*w];
      });
      vines.tube(path,0x6d5132,5,rnd(.82,1.31));
      for(const l of [4,7,10,12]) {
        const [x,y,z]=path[l];
        trail(vines,x,y,z,rnd(.32,1.74),rnd,j%3===0?0xaa873a:0x98a55b,rnd(.62,1.32));
      }
    }
    // Flower-like hooked tendrils spring from the lamp's socket.
    const u=2.701*s,x=63.864,z=lockZ+u;
    nav.obstacle(x,z,.33,3.27,F);
    for(const sign of sides) {
      trim.tube(samples(19,t=>{
        const a=1.76*PI*t,r=.265*(1-.85*t);
        return [...p(u+sign*(.477-r*Math.cos(a)),1.992+r*Math.sin(a),.746+.189*Math.sin(t*PI)),.038*(1-.65*t)];
      }),brass,5);
      gold.rod(p(u,.957,.878),p(u+sign*.244,1.84,1.264),.049,brass,5,.017);
    }
    trim.tube([[64.389,F+.723,z,.119],[64.204,F+1.054,z,.076],[63.912,F+1.375,z,.079],
      [63.864,F+1.58,z,.104]],old);
    trim.turn(x,z,[[F+1.342,.04],[F+1.48,.113],[F+1.686,.274],[F+1.764,.321],[F+1.81,.291]],brass,8);
    trim.turn(x,z,[[F+2.47,.289],[F+2.544,.347],[F+2.58,.315],[F+2.709,.209],[F+2.953,.081],
      [F+3.047,.106],[F+3.18,.012]],brass,8);
    for(let j=0;j<8;j++) {
      const a=TAU*j/8,foot=q=>[x+.274*Math.cos(q),F+1.793,z+.274*Math.sin(q)];
      const tip=q=>[x+.286*Math.cos(q),F+2.544,z+.286*Math.sin(q)];
      trim.rod(foot(a),tip(a),.029,old,5,.028);
      gold.rod(foot(a),tip(a+PI/4),.012,brass,4);
      gold.rod(foot(a+PI/4),tip(a),.012,brass,4);
      boss(gold,u+.321*Math.sin(a),1.764,65.12-x+.321*Math.cos(a),.03,pale,5);
    }
    lamps.turn(x,z,[[F+1.77,.253,.48],[F+1.943,.264,.98],[F+2.04,.264,1.46],[F+2.31,.277,.82],
      [F+2.552,.271,.33]],0xffb247,8);
    lamps.turn(x,z,[[F+1.812,.121],[F+2.044,.204],[F+2.409,.03]],0xffdf83,8);
    flash(light,u,2.16,1.605,.878,1.302,0xff8923,.352);
    flash(light,u,2.17,1.412,.654,.734,0xffb53a,.311);
    flash(light,u,2.3,1.115,2.166,3.186,0xff7635,.189);
    // The relief is baked into the geometry rather than a light per sconce.
    for(let j=0;j<8;j++){
      const u=s*rnd(2.053,3.98),d=rnd(.77,1.142),h=rnd(.117,.576);
      const [px,y,pz]=p(u,0,d),base=land.heightAt(px,pz);
      arch.prism(px,base-.08,pz,.042,.036,h+.08,0xfad698,6);
      lamps.turn(px,pz,[[base+h,.021],[base+h+.051,.037],[base+h+.146,.006,1.19,.014]],0xffd365,5);
      flash(light,u,base-F+h+.052,d+.046,.122,.208,0xff7420,.244);
    }
  }
  // Three recessed rays on every chipped flagstone converge at the lock.
  for(let i=0;i<17;i++)for(let j=-4;j<=4;j++) {
    const x=61.774+i*.681,u=(j+.31*(i%2))*.656;
    if((i<6&&Math.abs(u)>1.787) || (i>=6&&Math.abs(u)>2.714))continue;
    const tile=(dx,dz,dy=0)=>{
      const px=x+dx,pz=lockZ+u+dz;
      return [px,land.heightAt(px,pz)+.027+dy,pz];
    };
    const corners=[[-.335,-.318],[.26,-.318],[.331,-.271],[.331,.318],[-.315,.318],[-.334,.292]];
    arch.wall(corners.map(([dx,dz])=>tile(dx,dz,-.103)),corners.map(([dx,dz])=>tile(dx,dz)),
      i%2===0?0xaa8260:0x97765b,rnd(.53,.92));
    if(j===0||Math.abs(j)===2) {
      trim.rod(tile(-.26,.033),tile(.264,.033),.009,brass,4);
      trim.rod(tile(.011,-.146),tile(.122,.033),.009,brass,4);
      trim.rod(tile(.011,.215),tile(.122,.033),.009,brass,4);
    }
  }
  for(const [x,u,w,l,k] of [[64,-2.63,1.723,2.32,.191],[64,2.63,1.723,2.32,.191],[67.41,0,6.851,2.247,.168]]) {
    light.surface(0xff7422,20,14,(a,b)=>{
      const dx=2*a-1,dz=2*b-1,px=x+dx*w,pz=lockZ+u+dz*l;
      const e=Math.max(0,1-dx*dx-dz*dz);
      return [px,land.heightAt(px,pz)+.086,pz,k*e*e];
    });
  }
  studio.mount(arch,stone,'The arch of kindled stone',25,false);
  studio.mount(trim,gilding,'Socket and hanging lights',25,false);
  studio.mount(gold,warm,'Gilded colonnettes',24,false);
  studio.mount(vines,'leaf','Ivy beneath the hill',24,false);
  studio.mount(lamps,glints,'The light keepers',25,false).userData.noShadow=true;
  studio.mount(light,flare,'Lamplight on the broken flags',25,false).userData.noShadow=true;
}

// The hidden bell is silhouetted by a solar wheel of deep red glass.
// These are individual triangular panes, with lead channels and gilt ribs.
function apse({studio},brushes) {
  const {warm,glints,flare,gilding}=brushes;
  const wheel=new Carving(),gold=new Carving(),glow=new Carving(),metal=new Carving();
  const v=3.678,d=65.12-77.03;
  const palette=[0xf46a27,0xbf3722,0xd9442a,0xffb334,0xb42d24,0xff8424];
  const tint=random(5341);
  const pane=(r,a,f=0)=>polar(0,v,r,a,d+f);
  for(let j=0;j<18;j++) {
    const a=j*TAU/18,b=(j+1)*TAU/18,m=(a+b)/2;
    for(const [r1,r2,n,k] of [[.01,.512,3,1],[.537,1.01,4,.97],[1.024,1.599,4,.94],[1.632,1.79,3,.67]]) {
      for(let i=0;i<n;i++) {
        const t=mix(a+.01,b-.01,i/n),s=mix(a+.01,b-.01,(i+1)/n);
        const color=()=>palette[Math.floor(tint(0,palette.length))];
        wheel.triangle(pane(r1,t),pane(r2,t),pane(r1,s),color(),tint(.54,1.45)*k);
        wheel.triangle(pane(r2,t),pane(r2,s),pane(r1,s),color(),tint(.54,1.45)*k);
      }
    }
    for(const side of sides){
      const rib=[[.336,m],[.812,m+.103*side],[1.284,m+.161*side],[1.514,m+.097*side],[1.624,m]];
      metal.tube(rib.map(([r,q])=>[...pane(r,q,.051),.038]),old,5);
      gold.tube(rib.map(([r,q])=>[...pane(r,q,.086),.009]),gilt,4);
    }
    metal.rod(pane(.08,a,.058),pane(1.826,a,.058),.02,iron,5,.032);
    const [,y,z]=pane(1.704,m);
    boss(gold,z-lockZ,y-F,d+.048,.071,gilt);
    gold.rod(pane(1.81,m,.095),pane(j%2?2.211:2.418,m,.12),.087,gilt,5,.008);
  }
  for(const r of [.502,.987,1.608,1.81])rim(gold,0,v,r,d+.082,.035,gilt,54);
  flash(glow,0,v,d+.35,3.16,3.072,0xff5515,.311);
  flash(glow,0,3.051,-8.35,4.067,3.136,0xff6221,.132);
  // Pendant bosses clasp the crossing ribs. A central spine carries the
  // weight of the ceiling from arch to arch.
  metal.rod([66.103,F+6.417,lockZ],[76.71,F+6.417,lockZ],.072,brass,8);
  for(let i=0;i<7;i++){
    const x=66.59+1.585*i;
    metal.turn(x,lockZ,[[F+6.026,.023],[F+6.155,.077],[F+6.242,.104],
      [F+6.334,.213],[F+6.42,.248],[F+6.55,.268]],brass,8);
    gold.turn(x,lockZ,[[F+6.317,.19],[F+6.354,.251],[F+6.389,.242]],gilt,8);
    wheel.turn(x,lockZ,[[F+5.996,.008],[F+6.131,.058],[F+6.193,.047]],0xffb758,7);
  }
  for(const sign of sides) {
    for(const u of [sign*2.782,sign*3.998]){
      const line=(q,h,f)=>p(u+q,h,d+f);
      for(let j=-2;j<=2;j++){
        const q=.189*j,h=5.097-.187*Math.abs(j);
        const peak=(s)=>5.137-.29*Math.abs(j+s);
        for(let row=0;row<9;row++) {
          const a=1.068+.378*row,b=a+.361;
          const tint=(row+j)%3===0?0xff9632:(row+j)%2?0xa62626:0xe74f23;
          wheel.triangle(line(q-.089,a,.168),line(q+.089,a,.168),line(q+.089,b,.168),tint,.89);
          wheel.triangle(line(q-.089,a,.168),line(q-.089,b,.168),line(q+.089,b,.168),tint,1.13);
        }
        for(const s of sides){
          const l=line(q+s*.091,4.457,.168),r=line(q,4.457,.168);
          const x=line(q+s*.091,peak(s*.45),.168),y=line(q,peak(0),.168);
          wheel.quad(l,r,y,x,j%2?0xcd4c26:0xffbe35,.91);
          gold.rod(x,y,.027,gilt,4);
        }
        metal.rod(line(q-.094,.964,.194),line(q-.094,h,.194),.034,old,6);
        for(let k=0;k<7;k++){
          const y=1.236+.458*k;
          gold.rod(line(q-.097,y,.223),line(q+.097,y+.271,.223),.014,brass,4);
          gold.rod(line(q+.097,y,.223),line(q-.097,y+.271,.223),.014,brass,4);
        }
      }
      flash(glow,u,2.986,d+.399,.972,3.142,0xff6721,.193);
    }
    for(let i=0;i<4;i++) {
      const x=66.59+3.17*i,z=lockZ+sign*3.81;
      for(const lateral of [0,-1,1]) {
        if((i===0&&lateral===-1)||(i===3&&lateral===1))continue;
        const line=samples(12,t=>{
          const q=Math.cos(PI*.505*t);
          return [x+1.572*lateral*(1-q),F+4.843+1.713*Math.sin(1.481*t),lockZ+4.397*sign*q,.087];
        });
        metal.tube(line,0xd09349,6);
        gold.tube(line.map(([x,y,z])=>[x,y-.081,z-sign*.039,.018]),gilt,5);
      }
      // Gold votives repeat into depth, visible through the grille.
      wheel.turn(x,z,[[F+1.799,.208,.619],[F+2.053,.274,1.433],[F+2.353,.241,1.049],
        [F+2.587,.213,.681],[F+2.801,.051,.49]],0xffab42,8);
      for(let k=0;k<8;k++){
        const a=k*TAU/8,l=(h,r)=>[x+r*Math.cos(a),F+h,z+r*Math.sin(a)];
        metal.tube([[...l(1.801,.229),.027],[...l(2.053,.277),.024],[...l(2.521,.246),.029],
          [...l(2.831,.068),.032]],old,4);
      }
      flash(glow,sign*3.81,2.251,65.12-x+.343,1.496,1.614,0xff6822,.29);
    }
    for(let j=0;j<12;j++) {
      const x=tint(74.24,75.41),z=lockZ+tint(1.001,1.723)*sign,h=tint(.61,.946);
      gold.prism(x,F+.434,z,.048,.036,h-.434,0xeab363,6);
      wheel.turn(x,z,[[F+h,.023],[F+h+.06,.033],[F+h+.179,.002,1,.014]],0xffd882,5);
      flash(glow,z-lockZ,h+.062,65.12-x+.052,.188,.303,0xff9215,.29);
    }
  }
  studio.mount(wheel,glints,'Sun beneath the mountain',25,false).userData.noShadow=true;
  studio.mount(gold,warm,'The rays of the lost bell',25,false);
  studio.mount(glow,flare,'Red glass reflected in the nave',25,false).userData.noShadow=true;
  studio.mount(metal,gilding,'Brass ribs and solar tracery',25,false);
}

export function makeReliquary(state,barrier) {
  const {studio}=state;
  const relief=(name,emissive,emissiveIntensity,kind='gold')=>
    studio.material(name,{kind,side:THREE.DoubleSide,hatch:.94,emissive,emissiveIntensity});
  const light=(name,opacity)=>{
    const additive=opacity!==undefined;
    const mat=studio.material(name,new THREE.MeshBasicMaterial({vertexColors:true,
      side:THREE.DoubleSide,fog:false,transparent:additive,depthWrite:!additive,
      blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,opacity:opacity??1}));
    mat.forceSinglePass=true;
    return mat;
  };
  const brushes={
    stone:relief('Threshold stone',0xb56737,.044,'stone'),
    metal:relief('Blackened bronze',0x772c13,.042),
    warm:relief('Fire gilding',0xf39834,.103),
    gilding:relief('Old copper',0xdd6c29,.072),
    glints:light('Saffron and ruby glass'),
    flare:light('Firelight on old stone',.76),coal:light('Embers in the lock',.137)
  };
  threshold(state,brushes);
  apse(state,brushes);
  studio.flows.push((dt,t)=>{
    brushes.flare.opacity=.765+.026*Math.sin(3.54*t)+.015*Math.sin(7.26*t);
  });
  return portcullis(state,barrier,brushes);
}
