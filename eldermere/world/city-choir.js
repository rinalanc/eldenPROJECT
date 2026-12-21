import {PI,TAU} from './land.js';
import {yard,block,place} from './city-fabric.js';
import {band,needle,lancet,gable,slit} from './city-mason.js';

// Seen through the little side arch of the broken cloister. The tower
// turns the corner against the last red light behind the hills.
const red=0x9b4940,brick=0x804138,edge=0xc0594a,roof=0x5e363b;

function pinnacles(q) {
  const tower=block(),r=1.309;
  band(tower.wall,0,-9.88,0,r,21.508,brick,.884,8,1.464);
  for(let i=0;i<8;i++){
    const side=block(),yaw=i*PI/4;
    const h=i%3===0?1.436:1.297;
    const c=i===1||i===6?.741:1.038;
    lancet(side,0,9.213,1.336,.573,h,false,1,red,true);
    slit(side,.105,6.711,1.359,.26,1.257);
    side.trim.prism(-.481,9.017,1.227,.177,.14,1.892,brick,6,c);
    for(const u of [-.36,0,.36]){
      const b=u===0?.29:.263;
      side.trim.box(u,10.961,1.414,b,.498,.274,brick,c,.039);
      side.trim.box(u,11.231,1.463,b+.063,.141,.383,red,c,.022);
    }
    side.trim.box(-.127,11.831,1.448,.441,.282,.241,red,c,.017);
    place(tower,side,0,0,0,yaw);
  }
  for(const [y,a,b,h,l] of [
    [8.667,1.332,1.414,.122,.632],[8.789,1.438,1.452,.083,.964],
    [10.66,1.322,1.392,.137,.894],[11.167,1.439,1.531,.195,.886],
    [11.362,1.575,1.575,.061,1.165],[11.423,1.516,1.516,.262,.8],
    [11.685,1.566,1.572,.062,1.137]
  ])band(tower.trim,0,y,0,b,h,red,l,8,a);
  // The dark lead hips meet in a single unbroken point.
  needle(tower,0,11.713,0,1.011,5.107,8,roof,1,.043,false);
  // Let the west face clear the frame of the oriel. Move the
  // lancets and pinnacles with the tower, keeping its base on the wall.
  const east=.695;
  place(q,tower,-13.609+east,0,-90,-.419);
  for(const [x,z,top,r,step,lean] of [
    [-15.146,-89.987,12.983,.116,11.856,.015],
    [-14.558,-89.239,13.196,.147,11.825,.031],
    [-13.864,-88.794,14.463,.131,11.996,.016],
    [-12.557,-88.989,14.301,.138,12.036,-.022],
    [-12.286,-89.336,13.293,.161,11.76,.019],
    [-11.897,-89.469,13.018,.133,11.721,.043],
    [-14.226,-91.286,12.949,.117,11.782,-.018],
    [-13.114,-91.312,12.614,.136,11.832,.021]
  ]){
    band(q.trim,x+east,11.217,z,r,step-11.217,red,.847,5,r*.917);
    band(q.trim,x+east,step-.062,z,r*1.217,.128,edge,.841,5,r);
    needle(q,x+east,step+.042,z,r*1.166,top-step,5,roof,0,lean);
  }
}

function solar(q) {
  // A thin return and an embattled gallery turn back to the gorge.
  q.wall.box(-13.241,-.656,-91.678,6.624,18.073,4.539,brick,.828);
  band(q.wall,-11.357,6.675,-90.723,.535,2.986,red,.934,6,.596);
  band(q.trim,-11.357,9.651,-90.723,.633,.214,brick,.938,6,.483);
  needle(q,-11.357,9.811,-90.723,.646,1.94,6,roof,1,-.028);
  const side=block();
  side.wall.box(0,3.776,0,4.847,9.012,.859,red,.917);
  side.trim.box(0,8.329,0,4.885,.08,1.064,edge,1.032);
  side.trim.box(0,7.051,.121,4.887,.113,.891,brick,.817);
  side.trim.box(0,7.256,.105,4.916,.049,.872,edge,.936);
  for(let i=0;i<3;i++) {
    const x=-1.481+1.431*i;
    lancet(side,x,7.411,.441,.407,.619,false,1,red);
    lancet(side,x+.251,5.021,.452,.516,1.677,false,1,brick);
  }
  const loft=block();
  gable(loft,0,0,0,1.438,4.958,1.597,roof,brick);
  place(side,loft,0,8.401,-.175,PI*.5);
  place(q,side,-11.874,0,-88.099,.038);
  const wing=block();
  for(let j=0;j<4;j++){
    const side=block();
    for(const u of [-.533,.533]){
      lancet(side,u,7.933,1.142,.413,1.4,false,1,red);
      slit(side,u,5.744,1.166,.154,1.19);
    }
    place(wing,side,0,0,0,j*PI*.5);
  }
  band(wing.wall,0,-9.42,0,1.138,19.034,brick,.839);
  band(wing.trim,0,9.614,0,1.266,.177,red,1.046,4,1.13);
  band(wing.wall,0,9.791,0,1.244,.39,brick,.86);
  needle(wing,0,10.181,0,1.262,4.907,4,roof,1,-.117,false);
  for(const u of [-1,1])for(const v of [-1,1]) {
    band(wing.trim,u,9.91,v,.116,.364,red,.843);
    needle(wing,u,10.196,v,.156,1.491,4,roof,0);
  }
  place(q,wing,-18.43,0,-93.617,.132);
  const x=-17.715,z=-91.574;
  band(q.wall,x,-9.4,z,2.153,18.916,brick,.876,10,2.312);
  band(q.trim,x,8.241,z,2.282,.112,red,.833,10,2.181);
  band(q.trim,x,9.514,z,2.308,.15,red,.907,10,2.173);
  band(q.trim,x,9.652,z,2.297,.081,edge,.969,10);
  const roofRings=[
    [9.701,2.414,.669],[9.87,2.409,.897],[10.287,2.342,.873],
    [10.948,2.118,.947],[11.608,1.693,.826],[12.126,1.049,.897],
    [12.389,.269,.847]
  ];
  q.roof.turn(x,z,roofRings,roof,14,.217);
  for(let j=0;j<14;j++){
    const a=.217+TAU*j/14;
    const seam=roofRings.map(([y,r])=>[x+r*Math.sin(a),y,z+r*Math.cos(a),.03]);
    q.trim.tube(seam,0x764039,4,.871);
  }
  needle(q,x,12.36,z,.339,2.681,6,roof,1,.057,false);
  for(const [u,t,h] of [[.379,-.856,1.476],[1.121,.231,.733]]) {
    band(q.trim,x+u,11.743,z+t,.102,.844,brick,.955);
    needle(q,x+u,12.528,z+t,.142,h,5,roof,0,-.013,false);
  }
}
export function highChoir(state) {
  const q=yard(state,'Bells across the gorge',108,1.43);
  pinnacles(q);
  solar(q);
  q.finish();
}
