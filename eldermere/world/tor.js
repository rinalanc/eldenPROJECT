import {gateOak} from './schist.js';
import {shard,basalt,cutBank} from './tor-cleft.js';
import {keep} from './wardens.js';
import {ledge} from './tor-ledge.js';
import {Carving,glaze} from './carve.js';
import {blade,trail} from './grove.js';
import {skinPoint} from './heartwood.js';
import {TAU,PI,noise,mix,random,smooth,springAt,hartDistance} from './land.js';
import {shoulder} from './brushwood.js';
import {mountainInk} from './porphyry.js';

// A shallow apron of water spreads across the inner gravel bar. The
// centre of the flow and the road crossing still follow the terrain.
function channel(t) {
  const [x,w,y]=springAt(t);
  const bank=smooth(147.4,149.79,t)*smooth(152.41,150.77,t);
  const bar=smooth(150.74,152.95,t)*smooth(154.89,153.20,t);
  const bend=smooth(153.48,155.27,t)*smooth(157.55,156.66,t);
  const shoal=smooth(146.89,148.04,t)*smooth(159.7,157.5,t);
  const head=smooth(153.34,155.67,t)*smooth(160.66,156.82,t);
  const west=.397*smooth(154.11,155.18,t)*smooth(156.36,155.43,t);
  return [x+.545*bank-.709*bar+.204*bend-west,w+.069*bank+.514*bar+.883*bend+west,
    y+.061*shoal+.284*head];
}

function bankRoad(x) {
  return 158.11-1.707*smooth(21.211,24.921,x)-.068*(x-24.67)
    -.138*smooth(22.11,23.115,x)*smooth(24.804,23.41,x)-.196*smooth(25.36,26.73,x);
}

// A low terrace of cropped grass runs from the pool to the fallen
// oak. Its mesh follows the same diagonals as the terrain. Sod gives
// way to exposed roots at the overhang and to red clay near the road.
function meadow({studio,land},earth) {
  const r=random(41113),mat=new Carving(),sorrel=new Carving(),field=[],blooms=[];
  const start=earth.count;
  earth.surface(0x607435,62,29,(u,v,i,j)=>{
    const x=23.5+i*.25,t=147.75+j*.25;
    const [river,width]=channel(t);
    const f=land.surface(x,-t),bank=x-river-width;
    const grit=noise(x*1.47,t*2.12,781),shade=noise(x*.589,t*.841,791);
    const run=t-151.82-.021*(x-30)**2+.42*shade;
    const pad=smooth(0,1,bank-.59)*smooth(37.88,36.1,x)*smooth(.13,1.14,hartDistance(x,t))*
      smooth(147.85,149.56,t)*smooth(154.88,153.54,t);
    const hummock=smooth(2.3,.19,Math.abs(run))*(.088+.217*shade);
    const h=f+mix(-.162,.053+hummock+.057*(grit-.48),pad);
    const moss=glaze(0x425326,0x9ba444,.33*grit+.523*shade);
    const light=.687+.405*shade+.247*grit+.187*smooth(1.61,.21,Math.abs(run));
    const lip=glaze(0x49281f,moss,smooth(-.08,.047,h-f));
    return [x,h,-t,light,u,v,lip];
  });
  for(let j=0;j<13;j++){
    const a=j*2.39996,d=r(.096,.366),p=[d*Math.cos(a),-.077,d*Math.sin(a)];
    const tint=glaze(0x405527,0xa8a040,r(.147,.953));
    blade(mat,p,a,r(.193,.613),r(.246,.693),r(.037,.098),tint,r(.719,1.344),.421);
    if(j===2||j===9) {
      const tip=[p[0]+.116,.69,p[2]-.149];
      sorrel.rod(p,tip,.024,0x67452a,4,.011);
      for(let k=0;k<6;k++)blade(sorrel,tip,k*TAU/6,.164,.022,.064,
        k%2?0xb14226:0xd88c44,1.13,.34);
    }
  }
  for(let j=0;j<176;j++){
    const x=r(18.42,37.57),t=r(148.84,157.29),extent=r(.368,1.44);
    const tint=r(.591,1.138),size=r(.172,.52);
    for(let i=0;i<9;i++){
      const a=2.4*i,d=extent*r(.11,1.06),u=x+Math.cos(a)*d,v=t+.58*Math.sin(a)*d;
      const [c,w]=channel(v),gap=Math.abs(u-c)-w;
      const road=u<27.7?Math.abs(v-bankRoad(u)):8;
      const f=land.surface(u,-v);
      if(gap<.174||f>2.13||hartDistance(u,v)<1.272||road<.431)continue;
      // Reeds stay short on the inside of the turn. The long stems
      // grow in the lee of the shale along the lower reach instead.
      const bend=smooth(152,153.061,v)*smooth(155.85,154.26,v)*smooth(24.7,27.1,u)*smooth(30.6,28.97,u);
      const h=size*r(.45,1.22)*(1-.941*bend)*smooth(.164,.837,gap);
      if(h<.059)continue;
      const turf=u>23.5&&u<37.88&&v>147.75&&v<155&&u>c+w;
      const py=turf?Math.max(f,skinPoint(earth,start,62,29,(u-23.5)/15.5,(v-147.75)/7.25)[1]):f;
      const clump=[u,py-.022,-v,a,h*1.096,h*r(.718,1.277),h,tint*r(.866,1.51)];
      field.push(clump);
      if(j%3===1&&i%4===1&&h>.245)blooms.push(clump);
    }
  }
  studio.scatter(mat,field,'grass','Grass of the eastern ford',69,54,false);
  studio.scatter(sorrel,blooms,'leaf','Sorrel beside the spring',55,54,false);
}

function scarps({land,nav},rock,colour) {
  // Folded beds behind the pass. Each stratum runs on a different
  // slant from the one it partly conceals.
  const r=random(615457);
  function ridge(x0,x1,t0,t1,knots,rise,breadth,base,top) {
    const crest=[],count=132;
    const outer=t0>168;
    const course=t0>176?6:outer?4:t0>166?8:2;
    const offset=f=>course===8?2.24*smooth(.843,.263,f):0;
    let l=1;
    for(let i=0;i<=count;i++){
      const v=i/count,x=mix(x0,x1,v),t=mix(t0,t1,v);
      while(l+1<knots.length&&v>knots[l][0])l++;
      const a=knots[l-1],b=knots[l];
      const f=mix(smooth(a[0],b[0],v),(v-a[0])/(b[0]-a[0]),.753);
      const w=smooth(0,.084,v)*smooth(1,.917,v);
      const chips=noise(i*.647,t0,782)*.297+noise(i*.353,t0,168)*.273-.279;
      const edge=mix(a[1],b[1],f)+w*(noise(i*.095,4.102,771)*1.237+noise(i*.191,7.32,735)*.54+r(-.085,.106)+chips);
      const z=t+.603*Math.sin(v*16)+r(-.193,.22);
      const foot=land.surface(x,-z);
      const h=mix(foot-1.31,Math.max(foot+.637,edge),w);
      crest.push([x-offset(v),z,h]);
    }
    for(let side of [-1,1]){
      rock.surface(base,count,16,(f,u,i,j)=>{
        const [x,t,h]=crest[i];
        const n=noise(i*.136,u*3.871,16749),grit=noise(i*.41,u*9.61,716);
        const selvage=smooth(0,.119,f)*smooth(1,.866,f);
        const turn=i*.077+(1-u)*(course===8?-3.7:course===4?2.11:-1.52);
        const breakage=Math.abs(noise(turn,course*.912,186)-.44);
        const fluting=.612+3.11*breakage+.74*(grit-.5);
        const dip=.716*Math.sin(PI*u);
        const pressure=Math.sin(PI*4*u+2.07*f)*dip*.42;
        const depth=(1-u)*(breadth+(n-.38)*1.765+Math.sin(f*29))*(outer?selvage:1)+
          (outer&&side===1?selvage*(fluting+pressure)*Math.sin(PI*u):0);
        let px=x+(1-u)*(rise+1.139*Math.sin(23*f+u*.43))+offset(f)*smooth(.878,.171,u);
        let pz=-t+side*depth;
        if (outer) {
          // The returning road skirts the BACK of this ridge. Keep the
          // upper silhouette intact while stepping its toe away from the
          // entire rider and camera corridor on that side.
          const low=1-smooth(.322,.938,u);
          const west=mix(26.824,28.781,smooth(165,179,-pz));
          const toeX=px+Math.max(0,west-px)*.876-Math.max(0,px-43.131)*.916;
          const north=mix(174.961,177.413,smooth(28,33,toeX));
          px=mix(px,toeX,low);
          pz+=Math.max(0,-pz-north)*low*.911;
          // At the two ends even the upper ledges meet the ground.
          if(f<.199 || f>.799) {
            const e=smooth(.202,.037,Math.min(f,1-f));
            px=mix(px,toeX,e);
            pz+=Math.max(0,-pz-north)*e*.927;
          }
        }
        if(!outer&&px<33&&-pz<160.5){
          // The dark cliff turns away behind the second bend. Leave
          // room between its lower rim and the lip of the water.
          const [x,w]=channel(-pz);
          px+=Math.max(0,x+w+.99-px)*smooth(.71,.021,u);
        }
        const y=mix(land.surface(px,pz)-1.321,h,u)+u*(1-u)*(7.19*(n-.348)+1.58*grit);
        const shade=t0<166?.341+.677*u*u:1;
        const lum=shade*(.243+.459*u+.471*n+.176*grit+.757*breakage);
        return [px,y,pz,lum,f-course,u,glaze(base,top,smooth(.03,1,u+n*.312-.13))];
      },side<0);
      // At the far end the two sides taper to the same point below
      // ground. There is no thickness left for a final pair of faces.
      if(outer)rock.f.length-=3;
    }
    return crest;
  }
  ridge(24.53,48.392,178.741,174.31,[[0,6.18],[.184,13.1],[.267,18.89],[.332,20.31],[.389,19.56],
    [.423,19.68],[.487,19.37],[.559,20.47],[.617,20.39],[.671,20.83],[.709,21.48],
    [.743,20.974],[.792,21.536],[.865,20.81],[1,12.932]],.19,3.17,0x354b3c,0x749879);
  const shelf=ridge(24.34,47.891,173.38,169.97,[[0,3],[.127,10.02],[.28,16.16],[.344,16.78],
    [.391,17.64],[.462,19.319],[.523,20.253],[.587,19.39],[.636,18.36],
    [.699,17.441],[.755,20.716],[.803,20.369],[.854,19.66],[1,9]],-2.16,5.8,0x253b33,0x38684e);
  // Split off the exposed ends of the strata. Their toes stay inside
  // the existing solid saddle, behind the return road and the spring.
  const ledge=random(9623);
  for(let k=0;k<17;k++){
    const [x,t,h]=shelf[27+Math.floor(k*3.05)];
    const top=h-ledge(.29,3.89),z=-t+ledge(1.31,3.97),w=ledge(.43,1.19);
    const foot=land.surface(x,z)-1.11;
    if(top-foot<5.49)continue;
    shard(rock,x,z,foot-1,top,w*1.37,w,ledge(.947,2.581),.518,9917+17*k,0x3d5540,4,true);
  }
  const middle=ridge(27.64,44.13,160.414,155.046,[[0,3],[.169,7.142],[.42,12.27],[.61,16.965],[.71,17.73],[.876,22.417],[1,8]],-1.02,2.492,0x25352a,0x435640);
  for(let k=0;k<49;k++) {
    const [x,t,h]=middle[(r(.169,.911)*132)|0];
    const w=r(.327,1.076),rub=r(-.63,3.41);
    const px=x+r(-.368,.326),pz=-t+r(.481,1.981);
    const foot=land.surface(px,pz)-.927;
    const shade=glaze(0x1e211e,0x343a2b,r(.112,.871));
    if(h+rub<foot+.333)continue;
    const lean=r(.39,.918),top=h+.531*rub;
    const points=shard(rock,px,pz,Math.min(foot-1.91,top-3),top,w,w,
      lean,.312,Math.floor(r(41,98156)),shade,10);
    if(k%4===2)trail(colour,...points[3][2].slice(0,3),r(1.489,3.881),r,0x5f6941,.574);
  }
  // Fractured pillars above the dark fold of the pass. Closer needles
  // are just visible among the higher branches of the oak.
  for(const [x,t,y,w,d,u,v,j] of [
    [29.184,163.709,11.886,.873,1.013,.571,.229,7115],
    [30.413,163.671,12.721,.779,.926,.406,.114,4187],
    [32.146,163.513,13.026,.531,.79,.364,-.174,5255],
    [33.451,163.419,14.817,.828,1.01,.692,.128,5084],
    [34.228,163.259,14.211,.613,.772,.717,.243,5171],
    [35.593,163.379,16.462,.812,1.014,.924,.161,6814],
    [36.438,163.541,18.596,.641,1.281,.693,.406,7361],
    [37.768,163.434,16.731,.789,1.211,.526,.116,7481],
    [34.144,160.021,14.698,.779,1.111,.561,.033,956],
    [35.671,159.172,17.163,.768,.942,.689,-.032,1887],
    [36.953,159.694,18.012,.719,1.116,.56,.29,1424],
    [37.712,157.983,19.834,.834,1.026,.617,.31,1888],
    [38.723,157.713,19.378,.811,1.172,.774,.241,4281],
    [39.572,157.336,21.237,.942,1.171,.673,-.12,8792],
    [40.176,157.159,22.993,.766,1.113,.749,.44,3134],
    [41.424,156.594,25.681,.924,1.291,.491,.387,6166],
    [42.731,157.512,24.219,.717,1.186,.476,.103,8185],
    [43.918,157.216,26.922,.891,1.419,.253,.411,6124],
    [44.852,156.139,28.142,1.021,1.215,-.124,-.432,7413]
  ])basalt(rock,land,x,t,y,w,d,u,v,j);
  cutBank(rock,land);
  const clusters=[
    [29.538,160.627,3.011,6.051],[31.068,162.812,2.512,7.437],
    [27.488,162.643,2.357,5.421],[29.913,164.821,2.761,7.248],
    [24.576,163.527,1.89,2.848],[31.117,156.418,1.527,3.751],
    [32.867,154.519,2.311,5.91],[34.741,153.161,2.354,6.268]
  ];
  for(const [x,t,w,h] of clusters) {
    if(x>28.5&&x<33.6&&t<157.012)continue;
    const y=land.surface(x,-t)-1.107;
    const p=shoulder(rock,r,x,y,-t,w,h,w*.948,0x41372b,0x555f30,.72);
    for(let i=0;i<5;i++){
      const [u,v,z]=p(r(-1.312,1.37),r(.31,.77));
      shoulder(rock,r,u,v-1.312,z,w*.443,1.629,w*.366,0x654632,0x51582d,.839,1.33);
    }
    nav.trunk(x,-t,w*.856,h+.13,y);
  }
  // A low spur crosses in front of the silver saddle. Its two
  // sloping facets run down to the left behind the dark fir trees.
  ridge(30.96,41.37,167.72,165.38,[[0,4.61],[.082,13.93],[.167,15.831],
    [.291,15.38],[.451,14.081],[.532,13.86],[.642,15.337],[.815,14.717],[1,9.11]],
    -2.74,2.69,0x142c26,0x335342);
  // Root the little wind-bent trees on the exposed face. These shelves
  // are undercut, so the height map alone cannot give the point of contact.
  function outcrop(x,y) {
    const {p,f}=rock;
    let z=-Infinity;
    for(let i=0;i<f.length;i+=3) {
      const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
      if(Math.max(p[a],p[b],p[c])<x||Math.min(p[a],p[b],p[c])>x)continue;
      const u=p[b]-p[a],v=p[c]-p[a],s=p[b+1]-p[a+1],t=p[c+1]-p[a+1];
      const d=u*t-v*s;
      if(Math.abs(d)<1e-8)continue;
      const r=((x-p[a])*t-(y-p[a+1])*v)/d,w=((y-p[a+1])*u-(x-p[a])*s)/d;
      if(r<0||w<0||r+w>1)continue;
      z=Math.max(z,(1-r-w)*p[a+2]+r*p[b+2]+w*p[c+2]);
    }
    return z;
  }
  function scrub(x,y,height,lean,seed) {
    const z=outcrop(x,y);
    if(!Number.isFinite(z))return;
    const wind=random(seed),phase=wind(0,TAU),stem=[],dye=wind(.23,.83);
    const root=t=>[x+height*(lean*t+.078*Math.sin(6.3*t+phase)*t),
      y+height*(t-.102*Math.sin(3.3*t)),z+height*(.082*t+.273*Math.sin(1.94*t))-.033];
    for(let j=0;j<=7;j++){
      const u=j/7;
      stem.push([...root(u),height*(.034-.031*u),.41+.35*u]);
    }
    colour.tube(stem,0x69503a,4);
    for(let j=0;j<10;j++) {
      const a=phase+2.391*j,t=.166+.074*j;
      const start=root(t),h=height*wind(.39,.689)*(1.1-.57*t);
      const point=(s,lift)=>[start[0]+h*s*(Math.sin(a)-.31),start[1]+h*(lift+s*.143),
        start[2]+h*s*(.78*Math.cos(a)+.239)];
      const turn=point(.62,wind(-.19,.111)),tip=point(1,wind(-.069,.327));
      colour.tube([[...start,.021*h],[...turn,.013*h],[...tip,.006*h]],0x584832,3);
      const green=glaze(0x424624,0x979439,.43*dye+.31*t+.26*wind());
      for(let i=0;i<4;i++){
        const dir=a+2.39*i,reach=h*wind(.19,.387);
        const p=[tip[0]+reach*Math.sin(dir),tip[1]+reach*wind(.14,.72),tip[2]+reach*Math.cos(dir)];
        colour.rod(tip,p,.011*h,0x654631,3,.002*h);
        const ochre=glaze(green,0xd6a74c,wind(.02,.437)*t);
        for(let k=0;k<8;k++){
          const urn=dir+2.4*k,span=wind(.062,.184)*height;
          blade(colour,p,urn,span,wind(-.35,.66)*span,.217*span,k%3?green:ochre,
            wind(.59,1.51)*(.61+.57*t),.483);
        }
      }
    }
  }
  for(const tuft of [
    [27.83,4.21,1.59,-.14,1741],[28.13,5.04,2.28,.04,8385],[28.78,5.62,1.49,-.21,3731],
    [29.48,4.81,2.95,-.14,373],[30.01,4.13,1.93,.13,901],[30.54,5.76,2.08,.19,7335],
    [31.08,6.59,2.61,-.21,139],[31.52,5.28,2.22,.08,673],[32.29,4.57,1.85,-.14,411],
    [32.77,9.43,1.22,-.27,919],[34.49,12.55,1.08,-.11,427]
  ])scrub(...tuft);
  // Three broken tiers of firs. The highest grow from cracks in the
  // far wall, while the lower trees reach out over the head of the ford.
  // Start each one in the actual rock, even where the ledge overhangs.
  const fir=random(725021);
  for(const [x,y,h,lean] of [
    [28.73,8.03,2.79,-.12],[29.62,8.63,1.87,-.06],[30.01,8.98,2.51,-.176],
    [31.81,9.316,2.79,-.16],[32.76,10.211,2.217,.08],[33.44,10.96,2.83,-.09],
    [27.47,5.98,2.846,-.22],[28.72,4.16,3.77,.071],[29.66,4.035,2.43,-.13],
    [31.883,4.137,4.946,-.08],[32.691,4.67,3.394,.07],[33.71,5.13,5.713,-.07],
    [35.263,4.597,4.126,.083],[36.157,5.478,4.677,-.058],
    [25.03,1.766,3.365,-.08],[25.61,1.271,2.491,.064],[26.191,2.376,3.968,.08],
    [26.86,1.803,3.324,-.07],[27.511,2.752,4.151,-.102],[28.172,1.493,3.49,.06],
    [28.558,1.981,2.26,-.06],[29.332,1.132,3.122,-.06],[30.194,1.976,4.867,.08],
    [31.741,1.313,4.02,-.031],[32.612,1.931,6.157,-.11],[33.396,2.418,4.76,.073]
  ]) {
    const z=outcrop(x,y);
    if(!Number.isFinite(z))continue;
    const phase=fir(0,TAU),spread=fir(.184,.312);
    const shade=glaze(0x152722,0x47593b,fir(.23,.862));
    const tint=glaze(0x728346,0xbd9341,fir(.03,.83));
    const point=f=>[x+h*(lean*f+.022*f*Math.sin(phase+f*8)),y+h*f,z-.122+.146*h*Math.sin(f*1.86)];
    const spine=Array.from({length:7},(_,i)=>[...point(i/6),h*(.021-.019*i/6)]);
    colour.tube(spine,0x553626,4);
    for(let j=0;j<24;j++){
      const f=.127+j*.037,a=phase+j*2.39996,start=point(f);
      const span=h*spread*(1.126-f)*fir(.661,1.282);
      const s=Math.sin(a),c=Math.cos(a),lum=fir(.746,1.297)*(.562+.57*f);
      const tip=[start[0]+s*span,start[1]+span*fir(-.36,.04),start[2]+c*span];
      colour.rod(start,tip,.041*span,shade,3,.012*span);
      for(let k=0;k<4;k++){
        const b=a+2.4*k+fir(-.41,.147),len=span*fir(.267,.663);
        const p=k===0?start.map((v,i)=>mix(v,tip[i],.57)):tip;
        blade(colour,p,b,len,len*fir(-.708,.219),len*.441,shade,lum,.207);
        if(k===0||k===3)blade(colour,p,b+.22,len*.884,len*.264,len*.137,tint,lum*1.36,.181);
      }
    }
  }
  const vine=random(6294);
  for(const [x,y] of [[31.16,8.19],[30.11,6.96],[33.68,11.81],[33.92,11.683],[34.88,11.63],[30.12,4.81]]) {
    const z=outcrop(x,y);
    if(Number.isFinite(z))trail(colour,x,y,z,vine(.83,2.848),vine,0x667039,.757,true);
  }
  // Solid front and rear courses. The narrow ledge at x=24 behind
  // the birch wood remains open beside the rider's return road.
  for(const [x,t,w,d] of [
    [33.746,172.571,13.652,10.412],[32.817,166.187,13.31,7.617],
    [31.926,161.419,11.768,6.036],[40.736,168.819,5.571,13.815]
  ])nav.block(x,-t,w,d,17.632,land.surface(x,-t)-1.07);
  nav.trunk(25.817,-160.923,1.279,4.113);
  nav.trunk(23.931,-163.221,2.11,4.982);
  nav.trunk(26.361,-158.994,.991,5.846);
  nav.trunk(30.89,-153.438,1.817,4.811);
  // Close the bases at the tree line, leaving the cave and its return path
  // free for riding and the whole lower basin open for the hart.
  for(const [x,t,w,d] of [[29.81,172.47,6.389,8.173],[36.42,168.268,7.633,9.323],
    [31.126,157.79,4.273,3.327],[36.858,155.781,8.879,6.182]]){
    nav.block(x,-t,w,d,29.21,-1.73);
  }
}

// The broken oak on the high side of the ford. The trunk is caught
// between its own stump and a lip of earth, above the route round the pool.
function windfall({land,nav},wood,leaves) {
  const r=random(290733),{sin,cos}=Math;
  const x=31.41,t=153.46,y=land.surface(x,-t);
  const bark=0x543425,sap=0xc4824d,heart=0x342421;
  const crack=Array.from({length:13},()=>r(-.143,.299));
  const rings=[[y-.27,.614,.58],[y+.084,.536,.84],[y+.323,.372,.871],
    [y+.856,.318,.811],[y+1.123,.338,.924],[y+1.117,.271,1.27],
    [y+.814,.239,.47],[y+.397,.019,.269]];
  wood.turn(x,-t,rings,bark,13,.351,(p,a,j,i)=>{
    const h=crack[i%13];
    p[0]+=.069*p[5]+.076*h;
    p[1]+=h*(j===4||j===5?1:.11);
    p[3]*=.927+.674*cos(5*a+.064*j);
    p[6]=j>=6?heart:j===5?sap:bark;
    return p;
  });
  nav.trunk(x,-t,.471,1.587,y-.24);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,len=r(.94,1.984);
    const path=Array.from({length:7},(_,k)=>{
      const f=k/6,b=a+.143*sin(f*5.221+i);
      const px=x+(.21+len*f)*sin(b),pz=-t+(.21+len*f)*cos(b);
      return [px,land.surface(px,pz)+.599*(1-f)**3-.06*f,pz,.176-.151*f];
    });
    wood.tube(path,i%3?bark:0x775039,5);
  }
  const spine=Array.from({length:10},(_,i)=>{
    const f=i/9;
    return [31.74+4.37*f,y+.182+.697*f+.076*sin(f*PI),-153.32-1.268*f+.142*sin(f*4),.297-.139*f];
  });
  const start=wood.count;
  wood.tube(spine,0x673921,11,.976,(p,a,j,i)=>{
    p[1]+=.027*cos(a*5+.28*j);
    p[3]=.769+.43*sin(a*4+.08*j)+.154*cos(7*a-.53*j);
    if(!j)p[0]+=.112*sin(5*a);
    return p;
  });
  for(const [x,y,z,w] of spine.slice(1,8))nav.trunk(x,z,w,2*w,y-w);
  for(const j of [0,9]){
    const rim=Array.from({length:11},(_,i)=>{
      const index=3*(start+j*12+i);
      return wood.p.slice(index,index+3);
    });
    wood.face(rim,sap,.786,!j);
  }
  for(let j=1;j<=8;j++){
    const [x,y,z,w]=spine[j],s=j%2?1:-1,size=r(.264,.719);
    const tip=[x+size*.564,y+size*r(.326,.858),z+s*size*.611];
    wood.rod([x,y,z],tip,.34*w,bark,5,.039*w);
    for(let k=0;k<9;k++){
      const p=[x+.19*sin(k),y+w*.74,z+.083*cos(k)];
      blade(leaves,p,2.39*k,r(.063,.213),r(.04,.193),.036,k%3?0x697331:0xa3883d,.988,.244);
    }
  }

  // Splintered coppice stools on the near side of the channel. Leave
  // the pith pale where the upper forks have broken off.
  for(const [x,t,h,width,lean] of [[19.238,151.866,1.456,.156,.031],[20.153,151.611,.839,.122,-.077]]) {
    const floor=land.surface(x,-t),top=floor+h,scar=Array.from({length:9},()=>r(-.069,.096));
    const keys=[[floor-.291,width*1.96,.46],[floor+.194,width*1.12,.618],
      [top-.211,width*.769,.913],[top-.046,width,1.07],[top,width*.839,1.21]];
    const start=wood.count;
    wood.turn(x,-t,keys,bark,9,.43,(p,a,j,i)=>{
      p[0]+=lean*p[5]+.024*Math.sin(j*1.831);
      p[1]+=scar[i%9]*p[5];
      p[3]*=.913+.38*cos(a*4+.122*j);
      if(j===4)p[6]=sap;
      return p;
    });
    const rim=Array.from({length:9},(_,i)=>skinPoint(wood,start,9,4,i/9,1));
    wood.face(rim,sap,1.19);
    for(let i=0;i<7;i++){
      const a=TAU*i/7,length=r(.42,.897);
      const u=x+length*sin(a),v=-t+length*cos(a);
      const h0=land.surface(u,v);
      wood.tube([[x,floor+.417,-t,.088],[mix(x,u,.49),mix(floor,h0,.53)+.162,mix(-t,v,.61),.067],
        [u,h0-.068,v,.022]],i%3===2?0x74402a:bark,5);
    }
    const side=lean>0?-1:1;
    const foot=x+side*.761,z=-t+.18;
    wood.tube([[x,top-.304,-t,.071],[x+side*.48,top-.427,-t+.047,.043],
      [foot,land.surface(foot,z)-.072,z,.035]],0x613829,5);
    nav.trunk(x,-t,width,h+.217,floor-.137);
  }
}

// The fall line from the tower continues on the opposite side of the
// track. Lower ledges carry the outline across to the shade of the wood.
function scree({land,nav},rock,leaves) {
  const r=random(71123);
  function slab(x,t,h,w,d,dip,seed,light) {
    const foot=land.surface(x,-t)-.189;
    const contact=ledge(rock,rock,x,-t,foot,h,w,d,dip,seed,light);
    if(h>.672)nav.trunk(x,-t,.827*w,h+.106,foot-.083);
    for(let j=0;j<3;j++){
      const p=contact(r(-.119,.311),r(.716,.914));
      const span=r(.121,.367)*Math.min(1,h*.76),tilt=r(-.823,.413);
      for(let k=0;k<9;k++){
        const a=tilt+2.39*k,l=span*r(.467,1.221);
        const hue=glaze(0x364932,0xb69246,r(.146,.783));
        blade(leaves,p,a,l*.827,l*r(.218,.977),.143*l,hue,r(.719,1.247),.396);
      }
    }
  }
  for(const [x,t,y,w,d,dip,seed] of [
    [26.146,157.511,4.28,.79,.543,-1.144,6113],
    [26.739,157.87,3.32,.603,.472,-1.124,6961],
    [25.28,158.89,3.92,.939,.73,-1.11,6792],
    [24.8,158.28,3.98,.916,.84,-1.11,1734],
    [25.4,158.24,2.45,.692,.72,-.64,6246],
    [26.2,158.88,3.121,.821,.68,-.86,9713],
    [26.8,158.85,2.17,.53,.46,-.62,6723],
    [23.671,157.931,2.109,.624,.357,-.541,7469],
    [24.341,157.722,1.997,.677,.461,-.671,7153],
    [24.986,157.473,1.754,.623,.662,-.283,6472],
    [25.504,157.127,1.321,.643,.436,-.786,3912],
    [21.281,156.115,.483,.639,.586,-.611,1789],
    [22.127,156.164,.372,.648,.439,-.632,4171],
    [22.542,155.913,-.244,.598,.441,-.557,1838],
    [22.863,155.506,-.114,.587,.353,-.462,6131],
    [23.321,155.191,-.439,.628,.431,-.506,3481],
    [23.297,156.003,.479,.514,.381,-.616,1793]
  ])slab(x,t,y-land.surface(x,-t)+.189,w,d,dip,seed,1.34);
  // The last few beds are set into the visible face of the overhang,
  // above the channel. Tuck the foot back into the porphyry wall.
  for(const [x,t,y,h,w,d,dip,seed] of [
    [27.38,157.87,.73,1.912,.713,.659,-1.17,9816],
    [28.114,157.482,.814,1.14,.654,.49,-1.036,1871],
    [28.687,157.143,.719,1.591,.692,.639,-1.114,8163],
    [29.302,156.876,.638,1.274,.609,.534,-.968,6123],
    [29.417,156.831,.416,.84,.536,.511,-.576,7019]
  ])ledge(rock,rock,x,-t,y,h,w,d,dip,seed,1.568,1.43);
  // Near the cut bank the same beds have fallen the other way. A
  // single taller splinter rises above the rubble in the lower meadow.
  for(const args of [
    [29.376,149.782,1.579,.525,.492,.391,7384],
    [29.941,149.546,1.052,.439,.46,.424,1764],
    [32.9,147.53,.978,.489,.479,.481,7389],
    [21.238,153.961,1.038,.628,.469,-.668,6761],
    [21.829,154.136,.789,.518,.462,-.619,4671],
    [25.883,151.775,.561,.475,.413,.387,6869],
    [26.201,151.97,.641,.493,.546,.491,7832]
  ])slab(...args,1.389);
}

// A tilted group of cleaved shale plates at each lip of the near bend.
// Their slip faces catch a thin line of copper above a dark wet edge.
function gravel({land,nav},rocks,leaves) {
  const r=random(947331);
  for(const [x,t,h,w,d] of [
    [29.23,149.78,.861,.467,.431],[28.62,149.81,.593,.424,.366],
    [26.78,150.61,.427,.576,.38],[25.28,151.47,.271,.472,.323],
    [20.61,153.28,.816,.474,.531],[19.66,152.71,.722,.683,.452],
    [20.83,154.166,.37,.529,.376],[22.37,155.54,.381,.489,.342]
  ]){
    const ground=land.surface(x,-t);
    if(h>.5)nav.trunk(x,-t,.79*w,h+.107,ground-.16);
    for(let j=0;j<5;j++){
      const f=j/4,px=x+w*(1.28*f-.64),pz=-t+d*r(-.39,.42);
      const y=land.surface(px,pz),height=h*r(.619,1.067),width=w*r(.211,.437);
      const lean=(.284+.389*f)*height,ink=glaze(0x563526,0xa06b4a,r(.19,.818));
      const lip=Array.from({length:7},()=>r(-.092,.123));
      rocks.turn(px,pz,[[y-.26,width*1.69,.397,0,0,d],
        [y+height*.214,width*1.27,.674,lean*.17,.02,d*.926],
        [y+height*.604,width*1.15,.938,lean*.66,0,d*.636],
        [y+height*.827,width*.738,1.35,lean,-.096,d*.379],
        [y+height,width*.059,1.236,lean*1.08,-.121,.011]],ink,7,.481,(p,a,k,i)=>{
          const chip=lip[i%7];
          p[1]+=height*(chip*1.63-.143*Math.cos(a)-.112*Math.sin(a))*Math.sin(k*PI/4);
          p[2]+=chip*d*Math.sin(k*PI/4);
          p[3]*=.812+.486*Math.cos(a*3)+chip*2.07;
          return p;
        });
      for(let i=0;i<6;i++){
        const a=i*2.4,dx=px+width*Math.sin(a),dz=pz+d*Math.cos(a);
        blade(leaves,[dx,land.surface(dx,dz)-.021,dz],a+.287,r(.11,.28),r(.094,.463),.037,
          i%2?0x666930:0xbd9048,r(.68,1.118),.37);
      }
    }
  }
}

// In the eastern gorge the high water mark slants under the red track.
// As the spring widens the compacted bank gives way to slate and exposed
// roots. Cross-sections close down beneath the actual bed on both sides.
function tarn({studio,land,nav},rocks,leaves,wood) {
  const r=random(714930),bed=new Carving(),lines=[new Carving(),new Carving()];
  const point=(d,t)=>{
    const [c,w,h]=channel(t);
    const x=c+d*w;
    return [x,h,-t,w];
  };
  bed.surface(0x41694e,18,144,(u,v)=>{
    const t=146.012+15.11*v,d=(u*2-1)*1.14;
    const [x,y,z]=point(d,t);
    const light=smooth(.982,.258,Math.abs(d-.163*Math.sin(t*1.71))),grain=noise(x*.622,t*.92,434);
    const glint=.5+.5*Math.sin(6.67*t+1.21*x+.833*grain);
    const value=.28+(.25*grain+1.082*light+.118*glint)*smooth(160.774,156.34,t);
    const edge=smooth(.96,1.14,Math.abs(d));
    const h=y+.007*Math.sin(19*t+.37*d)-.192*edge-.115*smooth(146.64,146.021,t);
    return [x,h,z,value,x*.112,-z*.234,glaze(0x17352e,0x7ec4a5,.042+.878*light+.065*glint)];
  });
  // Short, broken reflections sit on separate crests. Their ends
  // narrow into the current, with longer jade strokes on the slow side.
  for(let i=0;i<127;i++){
    const t=146.63+.109*i+r(-.012,.012),k=r(-.517,.526),w=r(.381,1.227);
    const q=r(.035,.073),a=r(0,TAU),l=r(.691,1.037);
    lines[i%2].surface(i%13===0?0xe9ae71:i%5?0x91c9aa:0x142c27,7,1,(u,v)=>{
      const d=k+(u-.5)*Math.min(w,1.81-2*Math.abs(k));
      const crest=t-.235*d+.009*Math.sin(u*TAU+a)+q*(v-.5)*(.081+.919*Math.sin(u*PI));
      const [x,h,z]=point(d,crest);
      return [x,h+.024,z,l*(.41+.81*Math.sin(PI*u))*(.27+.73*smooth(160.911,155.259,t))];
    });
  }
  for(const s of [-1,1]){
    // Alluvium at the edge, step up to wet grass and the thin lip of the
    // road, then rejoin the original terrain below its surface.
    rocks.surface(0x59392a,141,12,(u,v)=>{
      const t=146.549+14.651*u;
      const [x,y,z]=point(s*(.856+1.636*v),t);
      const f=land.surface(x,z);
      const n=noise(x*1.233,z*1.989),strata=noise(x*.706,t*1.437,71);
      const low=s===1?smooth(151.34,153.82,t)*smooth(156.93,155.27,t):0;
      const crown=(.091-.072*low)*Math.sin(PI*v)*(.579+strata);
      const level=mix(y-.179,Math.max(y+.078-.046*low,f+.047),smooth(.027,.151,v));
      const lip=mix(level+crown,f-.111,smooth(.192,.967,v))+.071*(n-.44);
      // Let the footpath itself form the shallow crossing. A raised
      // bank here would cover the rider's boots on both approaches.
      const ford=s===-1?smooth(24.67,25.72,x)*smooth(27.213,26.833,x)*
        smooth(.773,.271,Math.abs(t-bankRoad(x))):0;
      const wet=mix(lip,Math.min(lip,f+.022),ford);
      const h=mix(Math.min(wet,f-.061),wet,smooth(.379,1.619,hartDistance(x,t)));
      const q=smooth(.152,.324,v+.143*(n-.51));
      const c=glaze(0x261c1d,glaze(0x3f5027,0x988241,strata),q);
      return [x,h,z,(.58+.48*n+.266*q-.23*smooth(154.77,159.335,t))*(.398+.602*q),u,v,c];
    },s===1);
    for(let j=0;j<82;j++){
      const t=r(147.29,160.49);
      const [x,y,z]=point(s*r(.941,1.421),t);
      if(hartDistance(x,t)<1.882)continue;
      if(s<0&&Math.abs(t-bankRoad(x))<.515)continue;
      if(s>0&&t>152.37&&t<156.6)continue;
      const f=land.surface(x,z),w=r(.094,.497);
      const k=Math.max(y-.146,f-.078);
      const pt=shoulder(rocks,r,x,k,z,w,r(.09,.273),w*r(.723,1.337),
        0x7f4630,0x72672d,.933);
      const start=pt(r(-1.4,1.28),r(.442,.764));
      for(let j=0;j<7;j++){
        blade(leaves,start,r(0,TAU),r(.072,.292),r(.047,.284),r(.013,.046),j%2?0x806437:0x737839,r(.616,1.254),.531);
      }
    }
  }
  studio.mount(bed,'water','The spring at the wardens’ foot',78,false);
  for(const [i,c]of lines.entries()){
    const m=studio.mount(c,'leaf','Green reflections in the ford',62,false);
    studio.flows.push((dt,t)=>{
      if(m.visible){
        m.position.set(.041*Math.sin(t*.936+i*2.75),.0024*Math.sin(t*2.057),.011*Math.sin(.714*t+i));
        m.updateMatrix();
      }
    });
  }

  // Rust-red track glimpsed below the last buttress. The grass opens in
  // patches of thin raw earth where the path curves off towards the ravine.
  // Darker wet marl on the exposed hillside either side of the narrow
  // treads. Its edges meet the existing turf below the level of the sod.
  rocks.surface(0x59412e,36,23,(u,v)=>{
    const x=18.5+9*u,t=154+5.75*v,f=land.surface(x,-t);
    const gap=Math.abs(t-bankRoad(x)),grit=noise(1.71*x,1.642*t,192);
    const shade=noise(.864*x,1.147*t,318);
    const run=smooth(.037,.392,gap)*smooth(2.17,1.49,gap);
    const cover=smooth(19.11,20.31,x)*smooth(26.393,24.917,x)*
      smooth(154.17,155.47,t)*smooth(159.62,158.233,t);
    const h=f+mix(-.144,.022+.069*run*grit,cover);
    const turf=glaze(0x354831,0x97853c,grit*.461+.388*shade);
    return [x,h,-t,.663+.294*shade+.181*grit,u,v,glaze(0x6e3923,turf,smooth(.174,.562,gap))];
  });
  const track=(s,u)=>{
    const x=17.068+10.69*s+.192*Math.sin(5.21*s)+u*.038;
    const spread=.193+.124*smooth(24.33,26.89,x)+.026*Math.sin(8.4*x);
    const t=bankRoad(x)+spread*u;
    const h=land.surface(x,-t)+.087+.104*smooth(25.196,26.201,x)-.372*smooth(26.811,27.308,x);
    return [x,h,-t];
  };
  rocks.surface(0xab5839,92,14,(a,b)=>{
    const u=b*2-1,[x,h,z]=track(a,u);
    const fleck=noise(x*2.11,z*3.3),grain=noise(x*.412,z*.821);
    const v=smooth(.76,1,Math.abs(u)+.179*fleck);
    const worn=smooth(.274,.021,Math.abs(Math.abs(u)-.42));
    const wet=smooth(25.91,26.86,x);
    return [x,h-(.16+.127*wet)*v-.014*worn,z,(.967+grain*.568+fleck*.236+.177*worn)*(.91+.318*Math.sin(PI*a)),
      a*4,u,glaze(0xb73f27,0xe08346,grain*.76+.146*worn-.213*wet)];
  });
  for(let k=0;k<61;k++){
    const [x,h,z]=track(r(.012,.861),r(0,TAU)<PI?r(1.43,3.967):r(-3.96,-1.51));
    if(hartDistance(x,-z)<2.4)continue;
    const size=r(.077,.284);
    shoulder(rocks,r,x,h-.094,z,size,size*r(.328,.912),size*r(.574,1.11),0x61392a,0x727435,.79);
    for(let j=0;j<5;j++)blade(leaves,[x,h-.02,z],r(0,TAU),r(.052,.231),r(.121,.36),.017,0x75652b,.78,.349);
  }
  // Tilted slate, bright on a thin broken crest, with darker reeds in
  // front. Keep the clear route along the south bank of the hart pool.
  for(const [x,t,w,h,d]of [[17.213,151.464,1.291,1.528,1.086],
    [18.71,152.627,.816,.694,1.142],[20.19,152.841,.831,.395,.731],
    [21.224,152.658,.732,.38,.526],[30.676,151.689,1.247,.774,.86],[31.38,151.974,1.516,.947,.94],
    [33.936,152.239,1.423,.894,1.041],[29.349,154.371,.813,.556,.643]]){
    if(hartDistance(x,t)<w+1.758)continue;
    const y=land.surface(x,-t);
    nav.trunk(x,-t,w*.712,h+.19,y-.178);
    for(let j=0;j<6;j++){
      const turn=r(-1.349,1.829),p=x+Math.sin(turn)*w*.762,q=-t+Math.cos(turn)*d*.838;
      const k=r(.439,.972)*h;
      const f=land.surface(p,q);
      const pt=shoulder(rocks,r,p,f-.068,q,w*r(.237,.667),k,d*r(.372,.68),0x79503a,0x757939,.973,1.246);
      for(let i=0;i<6;i++){
        const v=pt(r(-1.23,1.238),r(.54,.973));
        blade(leaves,v,turn+i,r(.08,.261),r(.076,.317),r(.012,.047),0x9c8f4b,r(.632,1.197),.384);
      }
    }
  }
  // Small roots break the new eastern margin. They stay below the blind
  // corner at the bottom of the path.
  for(let i=0;i<5;i++){
    const tendril=[],t0=150.916+i*.279;
    for(let j=0;j<9;j++){
      const u=j/8,t=t0+u*.741;
      const [x,y,z]=point(1.716-.728*u+.057*Math.sin(i+j),t);
      const height=mix(land.surface(x,z)+.019,y-.116,smooth(.637,.975,u));
      tendril.push([x,height+.18*Math.sin(PI*u),z,.091-.078*u]);
    }
    wood.tube(tendril,0x593a25,5,.986);
  }
}

function spinney({studio,land,nav},branches,leaves,earth) {
  const r=random(83261),sites=[];
  const leafBud=new Carving();
  // Small groups of paired leaves make a soft rim against sky and rock.
  for(let j=0;j<11;j++) {
    const a=2.397*j,q=Math.sqrt(r()),top=.71-q*q*.421;
    const origin=[q*Math.sin(a),top,q*Math.cos(a)];
    const colour=glaze(0x2d3927,0x815f2e,r(.061,.842));
    for(let i=0;i<4;i++) {
      const turn=a+i*1.689;
      const reach=r(.218,.409),height=r(-.186,.237),width=r(.097,.143),shade=r(.73,1.121);
      if((j+i)%5>1)blade(leafBud,origin,turn,reach,height,width,colour,shade,.411);
    }
  }
  function bough(x,y,z,h,w,scale,shade) {
    for(let j=0;j<3;j++) {
      const a=r(0,TAU),d=r(.07,.77)*w,s=scale*r(.437,.837);
      const px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d,py=y+r(-.136,.287)*h;
      const sy=s*r(.623,1.123);
      branches.rod([x,y,z],[px,py+.456*sy,pz],.028*w,0x513b2c,3,.006*w);
      sites.push([px,py,pz,a,s*r(.96,1.233),sy,s,r(.79,1.337)*shade]);
    }
  }
  function oak(x,t,h,w,tilt=0) {
    const y=land.surface(x,-t),a=r(0,TAU);
    const stem=[];
    for(let j=0;j<=10;j++) {
      const u=j/10;
      const px=x+tilt*u+w*.061*Math.sin(a+u*8.2),pz=-t+w*.067*Math.sin(a+u*10.4);
      stem.push([px,j?y+h*u:land.surface(px,pz)-.29,pz,w*(.027+.079*(1-u)**2)]);
    }
    branches.tube(stem,0x795033,9);
    nav.trunk(x,-t,w*.107,h,y-.18);
    for(let i=0;i<15;i++) {
      const a=i*2.397,b=rndStep(i),p=stem[b];
      const d=w*(1.427-.768*b/10)*r(.696,1.133);
      const dx=d*Math.sin(a),dz=d*Math.cos(a),height=h*r(.089,.137);
      const tip=[p[0]+dx,p[1]+height,p[2]+dz];
      const mid=[p[0]+dx*.513,p[1]+height*.671,p[2]+dz*.588];
      const size=w*r(.346,.619);
      branches.tube([[...p.slice(0,3),w*.048],[...mid,w*.026],[...tip,w*.014]],0x795137,5);
      bough(...tip,size,w*.546,size,.96);
      if(i%3)bough(...mid,size,w*.421,size*.74,.681);
    }
    function rndStep(i) {return (i*3%5)+5;}
  }
  gateOak({studio,land,nav},branches,37.57,152.29,14.92,6.08,-.429,1778,'Gilded oak leaves over the spring');
  for(const [x,t,h,w,s] of [
    [35.047,155.175,6.198,3.02,-.709],
    [27.197,164.441,8.633,2.859,-.578],[26.041,165.514,6.721,3.052,.913],
    [23.416,162.924,4.27,1.47,-.547],[32.117,153.182,4.947,1.879,.441],
    [8.883,132.116,8.713,2.249,-.946],[10.377,132.601,6.191,1.534,-.173],
    [10.616,137.632,6.336,1.781,-.537],[10.277,132.113,3.177,.939,-.741]
  ])oak(x,t,h,w,s);
  for(let j=0;j<21;j++){
    const x=r(25.731,34.873),t=r(152.731,165.132);
    const y=land.surface(x,-t),s=r(.961,1.89);
    const [c,w]=channel(t);
    if(Math.abs(x-c)<w+1.46||t<154.4)continue;
    bough(x,y-.046,-t,s,s*1.11,s,.788);
  }
  // Shadowy drifts of leaves give the bare line of the boughs a ragged
  // under-edge over the ford. A little gold catches the highest sprays.
  for(let i=0;i<36;i++) {
    const x=r(29.97,36.84),t=r(152.849,156.302);
    const y=land.surface(x,-t);
    if(y>9.168||x<32.035)continue;
    const height=r(.318,.842),size=r(.472,1.42);
    shoulder(earth,r,x,y-.218,-t,size,height,size*.803,0x654330,0x7c7434,.951,.946);
    bough(x,y+height*.41-.22,-t,height*.25,size*.67,size*.94,1.147);
  }
  studio.scatter(leafBud,sites,'leaf','Summer oak over the ford',74,45,false);
}

export function makeTor(state) {
  const {studio}=state;
  const rock=new Carving(),colour=new Carving(),wood=new Carving();
  const peak=new Carving(),scarpsLeaf=new Carving(),bank=new Carving();
  keep(state,rock);
  scarps(state,peak,scarpsLeaf);
  tarn(state,bank,colour,wood);
  gravel(state,bank,colour);
  scree(state,bank,colour);
  windfall(state,wood,colour);
  meadow(state,bank);
  spinney(state,wood,colour,bank);
  studio.mount(rock,'stonework','Foot of the wardens’ tower',96,true);
  studio.mount(peak,mountainInk(studio,0),'Receding ridges of green porphyry',144,true);
  studio.mount(scarpsLeaf,'leaf','Lichen on the eastern pass',59,false);
  studio.mount(bank,'stonework','Ford stones over the hart pool',63,false);
  studio.mount(wood,'bark','Oaks of the eastern gate',78,true);
  studio.mount(colour,'leaf','Painted banks of the eastern pass',71,false);
}
