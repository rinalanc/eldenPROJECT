import {PI,TAU} from './land.js';
import {pigment as C,block,place} from './city-fabric.js';
import {archFill,archivolt,lancet,needle} from './city-mason.js';

const {sin,cos}=Math;
const slate=0x43363a,lead=0x44473d,patina=0x536454;

// A pointed twin window, set clear of the batter of the belfry.
// The small lights at its head repeat the different phases visible
// in the great windows on either side of the entrance.
export function bellLight(p,y,r,s,face) {
  const front=face===0,high=s>0,edge=high?0xb49c73:0xa99577;
  const z=r+.079,leg=high?4.003:3.212;
  archFill(p.trim,0,y,z,.978,leg,1.314,0x291f1b,.486,9);
  archivolt(p.trim,0,y,z-.028,.974,leg,1.326,[
    [-.019,.052,.49],[.084,.272,1.17],[.139,.21,.72],
    [.186,.306,1.146],[.266,-.071,.598]],edge,9);
  const sill=y-.129;
  p.trim.box(0,sill,z+.033,2.684,.279,.729,edge,1.068,.049);
  p.trim.box(0,sill-.173,z-.014,2.409,.155,.599,C.cliff,.697,.041);
  for(const side of [-1,1]){
    const x=side*.464;
    lancet(p,x,y+.149,z+.058,.651,leg+.053,false,1,edge);
    p.trim.box(side*.966,sill-.377,z,.294,.326,.417,C.cliff,.729,.047);
    if(!front)continue;
    // Deeply recessed copper shutters. Broad returns are readable
    // across the square without a screen of fine bars in the distance.
    for(let j=0;j<4;j++){
      const k=y+.357+j*(leg-.62)/4;
      const l=x-.342,a=x+.342;
      p.trim.quad([l,k,z+.103,.677],[a,k,z+.103,.747],
        [a,k+.226,z+.078,1.036],[l,k+.226,z+.078,.947],patina);
    }
  }
  const Y=y+leg+.467;
  const lip=[[.277,-.021,.554],[.282,.119,.867],[.338,.193,1.206],
    [.409,.148,.964],[.445,-.021,.647]];
  const rim=i=>lip.map(([r,d,l])=>[r*sin(TAU*i/14),Y+r*cos(TAU*i/14),z+d,l]);
  for(let i=0;i<14;i++){
    const a=rim(i),b=rim(i+1);
    for(let j=1;j<lip.length;j++)p.trim.quad(a[j-1],a[j],b[j],b[j-1],edge);
  }
  if(!front)return;
  // A lead boss joins the two lights and takes the old bronze pin.
  for(let i=0;i<8;i++){
    const a=i*PI/4,reach=i%2?.161:.284;
    const at=(theta,h,d)=>[h*sin(theta),Y+h*cos(theta),z+d];
    const peak=at(a,.104,.241);
    const cut=[at(a-.387,.083,.089),at(a,reach,.133),at(a+.387,.083,.089)];
    p.gilt.triangle(cut[0],peak,cut[1],C.brass,.764);
    p.gilt.triangle(cut[1],peak,cut[2],C.brass,high?1.281:.91);
  }
  p.gilt.rod([0,Y,z-.023],[0,Y,z+.243],.119,C.copper,8,.105);
  p.gilt.face(Array.from({length:8},(_,i)=>[.107*sin(i*PI/4),Y+.107*cos(i*PI/4),z+.243]),C.brass,1.243);
}

// A small octagonal lantern straddles the roof ridge above the first
// transverse rib. Daylight passes between the shafts. The lower pitched
// apron dies into both slopes of the lead roof beneath the lantern.
export function ridgeLantern(q) {
  const z=-246.86;
  const sections=[[32.384,1.761,.466],[33.176,1.782,.773],[33.729,1.513,.982],
    [34.438,1.254,.711],[34.531,1.37,1.097],[34.746,1.418,.891],[34.812,1.219,.582]];
  q.spire.turn(0,z,sections,lead,8,PI/8,(p,a,j)=>{p[4]+=4;p[5]=sections[j][1]/1.782;return p;});
  const lid=(y,w,down=false)=>q.trim.face(Array.from({length:8},(_,i)=>{
    const a=i*PI/4+PI/8;
    return [w*sin(a),y,z+w*cos(a)];
  }),lead,.741,down);
  lid(34.812,1.219);
  lid(37.009,1.054,true);
  lid(37.783,1.401);
  for(let i=0;i<8;i++){
    const a=i*PI/4+PI/8;
    const x=1.111*sin(a),d=z+1.111*cos(a);
    const stem=sections.map(([y,w])=>[w*sin(a),y,z+w*cos(a),.068]);
    q.trim.tube(stem,C.ash,4);
    q.trim.turn(x,d,[[34.642,.252,.513],[34.924,.203,1.166],[35.118,.149,.847],
      [37.041,.136,.983],[37.254,.264,1.179],[37.521,.251,.737]],C.ash,6,a);
    const p=block();
    archivolt(p.trim,0,36.212,1.027,.343,0,.803,
      [[0,.026,.539],[.048,.141,1.176],[.129,.041,.914],[.168,-.119,.759]],C.ash,5);
    place(q,p,0,0,z,i*PI/4);
    if(i%2===0){
      q.trim.turn(x,d,[[37.391,.241,.754],[38.038,.206,1.013],[38.172,.246,1.194]],C.ash,5);
      needle(q,x,38.146,d,.204,1.717,5,slate,0,.137*sin(a),false);
    }
  }
  q.trim.turn(0,z,[[37.009,1.054,.493],[37.263,1.397,.997],
    [37.403,1.452,1.122],[37.614,1.321,.76],[37.783,1.401,1.186]],C.ash,8,PI/8);
  needle(q,0,37.706,z,1.187,4.947,8,0x453136,1,-.114,false);
  q.gilt.turn(-.114,z,[[42.411,.091,.419],[42.713,.134,1.181],[42.832,.086,.852],
    [43.086,.176,1.193],[43.241,.069,.94],[43.854,.012,1.167]],C.brass,7);
}
