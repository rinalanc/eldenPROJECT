import {PI,TAU,random} from './land.js';
import {windowCenter,chamber} from './library-route.js';
import {applyParts,green,brass,ivory,iron} from './library-studio.js';

export function cutRose({pieces,mount},schedule=run=>run()) {
  const q=pieces(),wall=pieces(),{stone,iron:bars,gilt}=q;
  const {x,y,z}=windowCenter,radius=7.92;
  const yaw=Math.atan2(chamber.x-x,chamber.z-z);
  const rnd=random(192901);
  const point=(a,r,h)=>[Math.sin(a)*r,Math.cos(a)*r,h];
  function hoop(out,r,z,w,color,segments=96,tonal=1) {
    out.tube(Array.from({length:segments+1},(_,i)=>[...point(i*TAU/segments,r,z),w]),color,6,tonal);
  }
  // The masonry extends to the roof and the unseen base of the shaft.
  // There is no disc over the opening. Light enters between the mullions.
  const frame=t=>{
    const s=Math.sin(t),c=Math.cos(t);
    return point(t,Math.min(64/Math.abs(s),Math.abs((c>0?95:-225)/c)),-.74);
  };
  schedule(()=>{
    for(let i=0;i<128;i++) {
      const a=i*TAU/128,b=(i+1)*TAU/128;
      stone.quad(point(a,radius,-.74),point(b,radius,-.74),frame(b),frame(a),0x141716,.064);
    }
    for(let i=0;i<48;i++) {
      const a=TAU*(i+.009)/48,b=TAU*(i+.991)/48;
      const poly=h=>[point(a,radius,h),point(b,radius,h),point(b,radius+1.04,h),point(a,radius+1.04,h)];
      stone.wall(poly(-.804),poly(rnd(.449,.51)),0x5e654f,rnd(.46,.791));
    }
    hoop(stone,radius-.077,.171,.265,green);
    hoop(gilt,radius-.232,.376,.065,brass);
    hoop(bars,7.017,.365,.172,iron);
    hoop(gilt,6.89,.415,.047,ivory,96,1.117);
    hoop(gilt,7.442,.326,.068,brass);
    hoop(gilt,8.642,.536,.071,brass,96,.481);
  });
  const petals=12;
  function tracery(q0,angle,points,width,color,h=.367,sides=6) {
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const path=points.map(([u,v,s=1])=>[u*cos+v*sin,v*cos-u*sin,h,width*s]);
    const n=path.length-1;
    if(path[0][0]!==path[n][0]||path[0][1]!==path[n][1])return q0.tube(path,color,sides);
    // At a closed cusp the first and last vertices have a common
    // tangent. Match the sections so the two sides meet edge to edge.
    q0.surface(color,sides,n,(u,v,i,j)=>{
      const p=path[j],a=path[(j+n-1)%n],b=path[(j+1)%n];
      const dx=b[0]-a[0],dy=b[1]-a[1],w=width*Math.cos(TAU*u)/Math.hypot(dx,dy);
      return [p[0]-dy*w,p[1]+dx*w,h+width*Math.sin(TAU*u)];
    });
  }
  // Bend each lead strip around the point in one piece. Two mirrored
  // rods would meet in an exposed patch of coplanar facets at the tip.
  const pointed=half=>half.concat(half.slice(0,-1).reverse().map(([u,v])=>[-u,v]));
  const profile=pointed([[0,1.538],[.508,2.53],[.994,4.401],[1.094,4.931],[.95,5.444],
    [.67,5.701],[.332,5.806],[.127,6.256],[0,6.439]]);
  const crown=pointed([[0,6.84],[.237,7.066],[.115,7.343],[0,7.441]]);
  for(let i=0;i<petals;i++)schedule(()=>{
    const a=i*TAU/petals,k=PI/petals;
    bars.rod(point(a,1.354,.342),point(a,7.368,.342),.214,0x382d27,7,.114);
    gilt.rod(point(a,1.354,.533),point(a,6.89,.471),.045,brass,5);
    tracery(bars,a+k,profile,.134,0x413428);
    tracery(gilt,a+k,profile,.032,brass,.481,5);
    tracery(gilt,a+k,crown,.069,brass);
    for(let side of [-1,1]) {
      // Each pointed petal is bounded by three smaller lobes.
      const lobe=[[.86,4.331],[1.177,4.498],[1.424,4.921],[1.373,5.284],[1.04,5.545],[.763,5.493]].map(([u,v])=>[u*side,v]);
      tracery(bars,a+k,lobe,.102,0x453327);
      tracery(bars,a,[[0,6.847],[.247*side,6.05],[.492*side,5.786],[.68*side,5.775]],.095,0x493527);
    }
    bars.rod(point(a,6.441,.162),point(a,6.441,.57),.241,0x45342b,7,.123);
    gilt.rod(point(a,6.441,.567),point(a,6.441,.635),.123,ivory,7,.061);
    for(let j=0;j<3;j++) {
      const b=a+TAU*j/(petals*3);
      gilt.rod(point(b,7.266,.356),point(b,7.266,.49),.118,ivory,6,.072,.958);
    }
  });
  schedule(()=>{
    hoop(bars,1.493,.392,.214,0x453424,40);
    hoop(gilt,1.53,.562,.047,ivory,40);
    hoop(gilt,1.314,.477,.073,brass,40);
    const heart=[];
    for(let i=0;i<8;i++) {
      const a=i*TAU/8;
      bars.rod(point(a,.41,.262),point(a,1.137,.277),.035,0x6e4527,5,.047);
      for(const [t,r] of [[-PI/8,.941],[-.151,1.047],[0,1.296],[.151,1.047]])
        heart.push([...point(a+t,r,.367),.061]);
    }
    bars.tube([...heart,heart[0]],iron,6);
    hoop(bars,.377,.287,.093,iron,16);
    for(const side of [-1,1]) {
      stone.prism(side*13.7,-113,-.539,.811,.451,123.46,0x444b3e,10,.201);
      stone.prism(side*13.7,3.317,-.453,.684,1.038,.629,0x535648,10,.426);
      const u=[];
      for(let j=0;j<=28;j++) {
        const a=PI*.5*j/28;
        u.push([side*13.7*Math.cos(a),3.96+14.32*Math.sin(a),-.449,.416]);
      }
      stone.tube(u,green,7,.259);
    }
  });
  schedule(()=>applyParts(wall,q,x,y,z,yaw,windowCenter.radius/6.89));
  schedule(()=>mount(wall,'Rose of the final morning',undefined,false));
}
