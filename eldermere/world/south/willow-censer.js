import {Carving,glaze} from '../carve.js';
import {rounded} from '../heartwood.js';
import {TAU,PI,smooth} from '../land.js';

const {sin,cos,abs,pow}=Math;
const brass=0xbe8642,gilt=0xe6ad57,oxide=0x4d3e31,iron=0x422921,copper=0x984c28;
const bell=x=>Math.exp(-x*x);
const profile=[
  [-.453,.067],[-.421,.153],[-.366,.263],[-.282,.365],[-.191,.421],
  [-.081,.448],[.013,.441],[.107,.405],[.197,.338],[.281,.261],
  [.367,.187],[.427,.158],[.49,.141]
];

// The tall Eastern pear, blown into a ten-sided mould. Each thin rib of
// the cage sits in a depression of the glass. The carved flame pattern
// grows out of the lower bezel and fades towards the heart of the lamp.
export function censer(type) {
  const frame=new Carving(),silk=new Carving();
  const great=type===3,seed=type===0,near=type===2;
  const panes=great?10:seed?5:7;
  const wide=[.338,.613,.719,1][type],tall=[.374,.685,.781,1][type];
  const rows=great?rounded(profile,5):profile.filter((_,i)=>i%2===0);
  const cuts=great?14:near?4:3;
  const at=(a,r,y,w,l=1)=>[r*sin(a),y,r*cos(a),w,l];
  const root=type===1?0x941e0c:0xab320d;
  const heat=[0xff8c22,0xff841d,0xffb336,0xffb949][type];
  silk.surface(heat,panes*cuts,rows.length-1,(u,v,i,j)=>{
    const [y,r]=rows[j],a=u*TAU,t=(i%cuts)/cuts;
    const centre=sin(PI*t),bulge=.986+.031*centre*centre;
    const glow=bell((y+.056)*3.51);
    const wick=bell((y+.087)*5.64)*bell((t-.48)*3.03);
    const fleck=sin(19*a+17*y+1.6*sin(37*y+3*a))+.51*cos(37*a-46*y+.73*cos(8*a));
    let shade=.051*fleck;
    if(great) {
      // Two fine arches of silver stain, pushed aside by the leading.
      // A quieter inner fold and the streaks of blown glass are broad
      // enough to read at the hearth without sparkling down the road.
      const fold=pow(centre,.778),curl=sin(3*a+5.139*y);
      const foot=y+.378-.191*fold-.018*curl;
      const head=y-.39+.168*fold-.013*cos(4*a);
      const rib=bell((t-.126)*29)+bell((t-.874)*29);
      const stain=.309*bell(foot*47)+.218*bell(head*53)
        +.147*bell((foot+.078)*68)+.118*bell((head-.064)*59);
      const thread=.109*bell((foot-.026)*52)+.074*bell((head+.027)*43);
      const drift=sin(41*a+31*y+2.18*cos(19*a+14*y));
      const striae=sin(22*a-55*y+.901*drift+1.763*sin(29*y+8*a));
      shade=.124*fleck+.059*drift+.076*striae+thread-stain-.116*bell(centre*4.29)+.102*rib;
    }
    const dye=glaze(root,heat,.27+.72*glow);
    const hue=glaze(dye,0xffe497,great?.423*wick:.129*wick);
    const wash=Math.max(.106,.518+.438*pow(centre,.627)+shade)*(.499+.58*glow+.12*wick);
    return [wide*r*bulge*sin(a),y*tall,wide*r*bulge*cos(a),wash,u,v,hue];
  });
  const rib=great?.0126:seed?.011:.015;
  for(let i=0;i<panes;i++){
    const a=i*TAU/panes;
    const path=profile.map(([y,r])=>{
      const l=1+.41*smooth(.183,.44,abs(y));
      return at(a,wide*r+.0011,y*tall,l*rib,.67+.35*cos(6*y-.57));
    });
    frame.tube(great?rounded(path,3):path.filter((_,j)=>j%2===0),iron,great?6:3);
    if(great) {
      // Brass runs down just one side of each dark rib.
      const wire=profile.map(([y,r])=>at(a+.0085,r+.0119,y,.0041,.79+.282*cos(4*y+a)));
      frame.tube(rounded(wire,3),brass,4);
    }
  }
  if(!great) {
    // The distant ones are small amber seeds. Keep their shoulders and
    // suspension points continuous with the existing lengths of cord.
    const cup=[[-.621,.013,.54],[-.513,.09,.827],[-.413,.189,1.1],[-.352,.248,.761]];
    const crown=[[.377,.201,.925],[.446,.237,1.14],[.534,.103,.77],[.611,.061,1.09],[.697,.025,.71]];
    for(const cap of [cup,crown])frame.turn(0,0,cap.map(([y,r,l])=>[y*tall,r*wide,l]),copper,panes);
    if(!seed) {
      for(let i=0;i<panes;i++){
        const a=i*TAU/panes,b=a+PI/panes;
        frame.tube([at(a,.226*wide,.38*tall,.016),at(b,.275*wide,.396*tall,.017),
          at(b,.099*wide,.57*tall,.012)],brass,3);
        frame.tube([at(a,.275*wide,-.356*tall,.013),at(b,.237*wide,-.448*tall,.017),
          at(b,.147*wide,-.491*tall,.006)],oxide,3);
      }
      frame.turn(0,0,[[-.587*tall,.019,.471],[-.539*tall,.053,1.104],[-.462*tall,.022,.84]],brass,7);
    }
    // Seat the low pendants higher on their stems to clear the rider's
    // hood. Keep the pendulum pivot and the release inside the glass.
    const lift=near?.159:0;
    if(near)for(const part of [frame,silk]) {
      for(let i=1;i<part.p.length;i+=3)part.p[i]+=lift;
    }
    frame.rod([0,.66*tall+lift,0],[0,.794,0],seed?.012:.019,iron,4,.013);
    return {frame,silk};
  }

  // The pierced crown is made from pairs of curled willow leaves.
  // Keep a true opening through each pair so the gaps read in silhouette.
  function bezel(y,r,h,dye) {
    frame.turn(0,0,[[y-h,r*.94,.54],[y-.54*h,r,.91],[y,r+.006,1.43],
      [y+.703*h,r,.92],[y+h,r*.93,.53]],dye,30);
  }
  frame.turn(0,0,[[.406,.169,.46],[.436,.184,.894],[.466,.148,.951],[.538,.102,.726],
    [.566,.073,.97],[.636,.041,1.04],[.674,.037,.78],[.69,.009,.53]],oxide,20);
  frame.turn(0,0,[[-.568,.016,.53],[-.506,.057,.82],[-.48,.119,.74],[-.412,.186,1.17],[-.39,.219,.61]],iron,20);
  bezel(.431,.182,.017,brass);bezel(.486,.139,.011,copper);
  bezel(.609,.069,.013,brass);bezel(.658,.048,.022,gilt);
  bezel(-.407,.197,.014,brass);bezel(-.463,.139,.018,copper);
  bezel(-.534,.064,.017,brass);
  for(let i=0;i<panes;i++){
    const a=i*TAU/panes,b=a+PI/panes;
    const crest=i%2===0;
    const leaf=(d,h,r,w,lit)=>at(a+d*PI/panes,r,h,w,lit);
    const sweep=[
      leaf(0,.381,.181,.011,.76),leaf(-.053,.458,.16,.017,1.38),
      leaf(-.098,.531,.112,.011,.91),leaf(.023,.584,.077,.013,.66),
      leaf(0,.643,.047,.007,1.27)
    ];
    frame.tube(rounded(sweep,3),brass,5);
    for(const s of [-1,1]){
      const k=s===1?a:a+TAU/panes;
      const span=(f,h,r,w)=>at(k+(b-k)*f,r,h,w);
      const curl=[span(.027,.426,.184,.012),span(.097,.465,.184,.014),
        span(.329,.494,.184,.011),span(.806,.516,.176,.009),
        span(1,crest?.558:.541,.164,.005)];
      frame.tube(rounded(curl,3),crest?brass:copper,4);
      const claw=[span(0,-.346,.299,.009),span(.1,-.402,.228,.012),
        span(.382,-.453,.174,.014),span(.867,-.473,.173,.009),
        span(1,-.446,.191,.006),span(.861,-.441,.194,.003)];
      frame.tube(rounded(claw,3),brass,4);
    }
    // A small fillet bridges the scallops of the lower binding.
    frame.tube([at(b,.197,-.405,.009),at(b,.142,-.458,.014),
      at(b,.091,-.497,.013),at(b,.054,-.53,.006)],copper,5);
    if(crest) {
      const thread=[at(b,.162,.553,.014),at(b,.139,.579,.009),at(b,.118,.593,.004)];
      frame.tube(thread,gilt,5);
    }
  }
  // A hinged bronze bail and the weight below the lamp.
  const bail=(y,r,w,n,spin)=>{
    const pts=Array.from({length:n+1},(_,i)=>{
      const a=i*TAU/n,d=r*sin(a);
      return [d*cos(spin),y+r*cos(a),d*sin(spin),w,.96+.169*cos(a)];
    });
    frame.tube(pts,brass,6);
  };
  bail(.738,.073,.014,24,.24);bail(-.586,.049,.012,20,-.23);
  frame.turn(0,0,[[-.732,.002,.53],[-.693,.014,.972],[-.674,.038,1.274],
    [-.641,.046,.819],[-.591,.027,.697],[-.582,.011,.433]],copper,12);
  bezel(-.669,.043,.009,gilt);
  for(let i=0;i<5;i++) {
    const a=i*TAU/5;
    const tine=[at(a,.013,-.697,.004),at(a-.09,.045,-.665,.009),
      at(a-.21,.047,-.631,.008),at(a-.326,.027,-.589,.004)];
    frame.tube(rounded(tine,3),brass,5);
  }
  return {frame,silk};
}
