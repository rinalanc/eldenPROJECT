import {glaze} from './carve.js';
import {PI,TAU,random} from './land.js';
import {archPoint,lancet} from './masonry.js';
import {blade,trail} from './grove.js';

// Each small stone of the inner archivolt is a short curved prism.
// Its arris continues the scallop of the arch through the chipped beds.
// The two dark sides of the joint stay behind the worn front surface.
function archivolt(cut,side) {
  const r=random(97376+side),tint=side<0?0x8eab86:0x7d9878;
  let q=.047;
  for(let i=0;i<18;i++) {
    const end=i===17?.943:.047+(i+1)*.0498+r(-.005,.005);
    const x=r(69.512,69.546),loss=r(.002,.011);
    const front=[
      [1.396+loss,.023,.68],[1.414+loss,-.003,1.32],
      [1.428,.002,1.16],[1.438,.014,.65],[1.503,.011,.851],
      [1.521,.004,1.079],[1.542,.029,.567]
    ];
    const stone=glaze(tint,0xc3b186,i%7===3?.48:r(.02,.23));
    const tone=r(.847,1.172)*(side<0?1:.716);
    function bed(t,depth,dark) {
      return front.map(([radius,offset,light])=>{
        const [a,b]=archPoint(radius,radius+.118,t);
        return [x+offset+depth,2.23+b,-129.89+side*a,light*tone*dark];
      });
    }
    const a=bed(q+.001,.017,.415),b=bed(q+.005,0,1),
      c=bed(end-.006,-.002,1),d=bed(end-.001,.017,.461);
    const beds=[a,b,c,d];
    const recess=(p,t,shade)=>[t?69.721:p[0],p[1],p[2],shade*(t?.367:p[3])];
    // Keep a hard crease between the round and the straight fillet.
    for(const j of [0,3])cut.surface(stone,3,3,(u,v,k,n)=>beds[n][j+k]);
    for(const j of [0,6])cut.surface(tint,3,1,(u,v,k,n)=>recess(beds[k][j],n,.74));
    for(const edge of [a,d])cut.surface(tint,6,1,(u,v,k,n)=>recess(edge[k],n,.623));
    q=end;
  }
  // Rain has polished the high roll of the moulding. It falls back
  // into the masonry before it reaches the eroded outer spring stone.
  const roll=[];
  for(let i=0;i<=34;i++){
    const u=.039+i*.0267;
    const [a,b]=archPoint(1.802,1.933,u);
    roll.push([69.511+.024*Math.cos(9*u),2.23+b,-129.89+side*a,
      .038+.006*Math.cos(25*u),.968+.183*Math.sin(16*u)]);
  }
  cut.tube(roll,tint,6,side<0?1.12:.789);
}

// A shallow bevel cut through the face of the key. A niche over the
// crown shades the relief, leaving the block's broader planes untouched.
export function reveal(cut) {
  for(const side of [-1,1]){
    archivolt(cut,side);
    const flutes=[];
    for(const [y,w,x,h] of [
      [3.659,.126,69.474,.009],[3.725,.139,69.457,.016],
      [3.902,.178,69.454,.013],[4.048,.209,69.459,.019],
      [4.313,.262,69.447,.018],[4.394,.273,69.453,.024]
    ])flutes.push([x,y,-129.89+side*w,h]);
    cut.tube(flutes,0xa4aa8e,5,1.07);
  }
  const arch=[];
  for(let i=-10;i<=10;i++) {
    const a=PI*i/20;
    arch.push([69.453,4.027+.185*Math.cos(a),-129.89+.185*Math.sin(a),.016]);
  }
  cut.tube(arch,0x939c77,6,1.06);
  cut.face(arch.map(p=>[69.464,p[1],p[2]]),0x40443a,.516);
  cut.box(69.468,3.751,-129.89,.092,.043,.287,0x859577,1.05,.013);
}

// The octagon with blind lancets belongs to the little steeple left
// of the gate. Its courses turn around the roof of the lower chapel.
// Keep the breaks of scarlet sky beside the existing secondary spires.
export function steeple(cut) {
  const x=75.87,z=-132.71,slate=0x73846f;
  const rings=[
    [1.604,.546,.45],[1.722,.62,.89],[1.759,.666,1.1],[1.821,.664,.95],
    [1.852,.626,.72],[2.162,.619,.93],[2.218,.681,1.11],[2.287,.674,.71],
    [2.309,.582,.48],[2.39,.581,.781],[2.431,.594,1.07],[2.471,.548,.841],
    [3.208,.541,.652],[3.231,.591,.826],[3.286,.598,1.146],[3.304,.55,.684],
    [3.356,.558,.724],[3.421,.609,1.042],[3.462,.611,.919],[3.482,.448,.631]
  ];
  cut.turn(x,z,rings,slate,8);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,s=Math.sin(a),c=Math.cos(a);
    const nx=Math.sin(a+PI/8),nz=Math.cos(a+PI/8);
    lancet(cut,x+.513*nx,2.537,z+.513*nz,a+PI/8,.204,.576,false,0x8c9277,1);
    cut.prism(x+s*.552,2.445,z+c*.552,.036,.035,.814,0x95a489,5,.987,a);
    // A narrow strip of raised lead flashing along each roof hip.
    const hip=[];
    for(const h of [3.451,4.82,6.686]){
      const rho=.625*(6.759-h)/4.57;
      hip.push([x+s*rho,h,z+c*rho,.006+.036*rho]);
    }
    cut.tube(hip,0x6d7460,4,.92);
  }
  cut.box(74.682,1.688,-133.266,.196,.153,2.182,slate,.727,.035);
  cut.box(74.627,1.778,-133.266,.231,.061,2.279,0x7d957c,1.119,.021);
  for(let i=0;i<5;i++){
    const dz=-134.064+i*.382;
    lancet(cut,74.678,.724,dz,-PI/2,.292,.804,false,0x879a7d,2);
  }
}

// Keep the original course heights and gaps. Faces break back to a
// smaller crown, so the joints are legible even in very low light.
export function ashlar(out,r,x,y,z,w,h,d,tint,value) {
  const l=w*.5,b=d*.5,a=h*.5;
  const loss=()=>r(.017,.067);
  const base=[],face=[],lip=[];
  const outline=[[-l,-b+loss()],[-l,b-loss()],[-l+loss(),b],[l-loss(),b],
    [l,b-loss()],[l,-b+loss()],[l-loss(),-b],[-l+loss(),-b]];
  const depth=r(.021,.052);
  for(const [u,v] of outline){
    const lit=v<0?1.15:.873;
    const wear=r(.781,1.156);
    base.push([x+u*.932,y-a,z+v*.973,.51*wear]);
    face.push([x+u,y+a-depth*wear,z+v,lit*wear]);
    lip.push([x+u*.891,y+a,z+v*.893,lit*r(.946,1.247)]);
  }
  out.wall(base,face,tint,value,false);
  const arris=glaze(tint,0xafa37d,.261);
  out.surface(arris,8,1,(u,v,i,j)=>{
    const [a,b,c,light]=(j?lip:face)[i%8];
    return [a,b,c,light*value*1.16];
  });
  out.face(base,tint,value*.514,true);
  out.face(lip,tint,value);
}

// The return wall leads the eye up from the ochre bank to the capital.
// Its taller face steps back from the passage, retaining the silhouette
// of the darker engaged pier behind. Moss hangs only from exposed beds.
export function shoulder(cut,vines) {
  const r=random(81445);
  for(let j=6;j<15;j++){
    const y=-.312+j*.348;
    let x=66.036+(j%2?.132:0);
    const end=j===6?68.121:j<10?67.962:67.781;
    for(let k=0;k<3;k++){
      const w=k===2?end-x:(end-x)/(3-k)*r(.773,1.242);
      const z=-128.477+r(-.027,.051),d=r(.612,.816);
      const tint=glaze(0x67836d,0x9e9064,r(.081,.489));
      ashlar(cut,r,x+w*.5,y,z,w-.013,.339,d,tint,r(.648,.968));
      x+=w;
    }
  }
  for(const [x,y,z,w,h,d] of [
    [66.47,-.312,-129.068,.571,.139,.328],[66.467,.035,-129.103,.486,.537,.242],
    [66.532,.469,-129.076,.618,.289,.291],[66.464,.688,-129.154,.712,.128,.354],
    [66.877,1.585,-129.031,1.48,.116,.362],[67.824,1.593,-128.969,.396,.107,.289],
    [67.045,2.652,-128.81,1.127,.143,.324],[66.739,3.678,-128.792,.796,.089,.331],
    [67.431,3.686,-128.77,.56,.101,.282]
  ])ashlar(cut,r,x,y,z,w,h,d,0x859775,r(.851,1.124));
  for(const [x,y,z,length] of [
    [66.324,.719,-129.238,.217],[66.472,.716,-129.219,.291],
    [66.963,1.635,-129.16,.436],[67.109,1.623,-129.173,.674],
    [67.243,1.629,-129.164,.312],[67.406,1.635,-129.151,.276],
    [67.482,2.708,-128.906,.291],[67.338,2.714,-128.929,.424],
    [66.683,3.716,-128.91,.41]
  ]){
    const color=glaze(0x899243,0xc27a32,r(.21,.866));
    trail(vines,x,y,z-.042,length,r,color,.293,true);
    for(let i=0;i<8;i++) {
      const start=[x+r(-.079,.078),y-.008,z+r(-.019,.019)];
      blade(vines,start,r(1.69,4.232),r(.081,.163),r(-.104,.121),
        r(.015,.032),color,r(.726,1.271),.581);
    }
  }
}
