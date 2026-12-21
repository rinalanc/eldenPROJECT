import {Carving,glaze} from './carve.js';
import {PI,TAU,mix,random,hash,noise,smooth} from './land.js';
import {block,place,pigment as C} from './city-fabric.js';
import {archway,lancet,slit} from './city-mason.js';
import {watchtower,bracketCourse} from './city-towers.js';

// The northern valley is seen from the air only. The old watercourse
// escapes the curtain wall beneath the one surviving high arch.
const meander=t=>42.8+.186*(t-277.86)+1.353*Math.sin((t-277.86)*.256);
export function cutWeight(x,t){
  if(t<266.33||t>305||x<18||x>69)return 0;
  const width=13.53+5.49*smooth(279.36,293.7,t);
  return smooth(266.33,269.14,t)*smooth(305,294,t)*smooth(width,6.33,Math.abs(x-meander(t)));
}
export function cutHeight(x,t,h){
  const w=cutWeight(x,t);
  if(!w)return h;
  const d=Math.abs(x-meander(t));
  const grit=noise(x*.282,t*.342,178)-.5;
  const low=8.151+2.79*grit;
  const skirt=13.18+3.82*grit+3.53*noise(x*.163,t*.2,473);
  const bank=mix(low,skirt,smooth(1.88,5.48,d+grit*1.78));
  return mix(h,Math.min(h,bank),w);
}

const stone=0x967657;
const wall=0x816651;
const edge=0xa7896d;
function bridge(){
  const q=block(),rand=random(9172);
  const crown=36.64,face=1.656;
  archway(q,{y:6,z:face,width:16.82,r:6.664,spring:17.176,rise:11.518,
    top:crown-6,depth:2*face,thick:.827,n:15,color:stone,edge});
  const {wall:w,trim}=q;
  const course=block();
  bracketCourse(course,0,36,0,16.819,.525,22,edge,true);
  for(const s of [-1,1]) {
    place(q,course,0,0,s*face,s===1?0:PI);
    // The wall of the conduit has shed its coping in several places.
    w.box(0,36.886,s*(face-.142),31.584,.547,.397,wall,.863);
    const n=39,span=31.584/n;
    for(let i=0;i<n;i++){
      const x=-15.792+span*(i+.5);
      const chip=rand()<.161;
      const top=chip?rand(.019,.218):rand(.262,.348);
      w.box(x,37.143+top*.5,s*(face-.164),span*rand(.948,.992),top,.43,stone,rand(.687,1.082));
      if(!chip)trim.box(x,37.137+top,s*(face-.16),span*1.012,.094,.517,edge,rand(.78,1.06));
    }
    const x=11.88*s;
    archway(q,{x,y:13.73,z:face-.079,r:2.436,width:6.94,spring:15.635,rise:4.02,
      top:crown-13.73,depth:2*face-.158,thick:.411,n:7,color:wall,edge:stone});
    // Splayed piers with projecting triangular cutwaters.
    const px=8.34*s;
    w.box(px,14.09,0,2.85,12.21,5.23,wall,.917);
    for(const front of [-1,1]){
      const side=block(),base=side.wall,rim=side.trim;
      const points=[[8.4,1.69,1.862,.753],[18.02,1.016,1.107,.89],
        [18.45,.981,.989,1],[28.47,.746,.792,.877],[28.99,.583,.562,1],
        [33.942,.411,.452,.819],[34.116,.419,.445,.937],[34.907,.395,-.013,1.18]];
      for(let i=1;i<points.length;i++){
        const [a,r,d,l]=points[i-1],[b,u,t,g]=points[i];
        const m=i===2||i===4||i===7?rim:base;
        const col=m===rim?edge:stone;
        for(const side of [-1,1])m.quad([r*side,a,-.106,.703],[0,a,d,l],[0,b,t,g],[u*side,b,-.106,.73],col);
      }
      place(q,side,px,0,front*face,front<0?PI:0);
    }
    trim.box(x,35.951,face,6.931,.26,.287,stone,.83);
    trim.box(x,36.24,face,6.943,.134,.47,edge,1.019);
    for(let i=-1;i<=1;i++)slit(q,x+i*.992,34.408,face-.068,.204,.903);
  }
  // Thin courses under the channel read as a shadow at flight speed.
  trim.box(0,35.868,face+.083,17.354,.136,.274,C.ebony,.49);
  trim.box(0,35.723,face+.049,17.413,.121,.256,stone,.892);
  trim.box(0,36.498,face+.018,31.548,.079,.087,C.cliff,.773);
  return q;
}

function lodge(q){
  // The path formerly entered at an angle behind the warden's house.
  // One flank of the building is still in deep shade below the eaves.
  const {wall:w,trim}=q;
  // An isolated steep spire presses into the shadow of the mountain.
  // Its footing is offset behind the surviving return wall.
  watchtower(q,{x:-18.717,y:29.4,z:-1.659,r:1.592,h:12.638,n:4,roof:7.064,
    yaw:.284,colour:stone,slate:0x542d24,detail:1,seed:4917,lean:-.118});
  w.box(17.567,25.76,0,4.439,22.324,4.46,wall,.943);
  const house=block();
  archway(house,{y:36.647,z:1.837,width:4.16,r:1.087,spring:1.618,rise:1.104,
    top:3.258,depth:3.674,thick:.263,n:7,color:stone,edge});
  house.wall.box(0,40.538,0,4.16,1.47,3.674,wall,.887);
  slit(house,0,40.006,1.843,.337,.856);
  place(q,house,17.477,0,0,PI*.5);
  watchtower(q,{x:19.32,y:25.819,z:-.91,r:1.818,h:15.848,n:4,
    roof:4.811,yaw:.136,colour:stone,slate:0x512f26,detail:0,seed:117,lean:-.316});
  watchtower(q,{x:16.363,y:22.927,z:-1.747,r:.988,h:17.312,n:6,
    roof:4.016,colour:wall,slate:0x453335,detail:0,seed:122,lean:.049});
  w.box(23.811,32.134,-1.77,8.32,8.164,3.031,wall,.723,0,.284);
  trim.box(23.86,36.127,-1.758,8.39,.483,3.373,edge,.912,0,.284);
  // A stepped fragment stands on the western ledge. No matching twin.
  w.box(-17.862,26.16,-.017,5.083,20.899,3.427,stone,.791);
  w.box(-20.986,27.25,-.591,2.104,16.982,4.204,wall,.83);
  trim.box(-18.647,35.773,.056,7.094,.457,4.154,edge,.838);
  for(let i=0;i<5;i++){
    const x=-15.978-i*1.25;
    const h=[1.654,2.207,1.23,.4,.23][i];
    w.box(x,36.217+h*.5,-.691,1.29,h,1.236,wall,.879);
  }
  lancet(q,-17.363,31.571,1.708,1.141,3.147,false,1,stone);
  slit(q,-19.194,32.486,1.712,.302,1.54);
}

// Broad tilted slabs of slate follow the hill rather than the masonry.
// A rounded upper edge carries a thin streak of lichen. The submerged
// lower faces are almost black in the narrow channel.
function* scarps({land},live,floor,height){
  const shale=new Carving(),crown=new Carving(),briar=new Carving();
  const rand=random(42371);
  function crag(x,t,bottom,top,r,d,k,lean=0) {
    const tint=glaze(0x51453f,0x92755c,rand(.032,.846));
    const moss=glaze(0x344d39,0x817838,rand(.118,.862));
    const height=top-bottom;
    const bevel=hash(k,127,57);
    const lip=Math.min(.674,height*.138);
    const phase=rand(-.741,.49),tilt=rand(-.216,.186)*height;
    const ring=[[bottom,1.184,.385,lean+bevel*2.12-1.06,.88*d],[top-(.32+.38*bevel)*height,1.109,.586,.672*lean,.53*d],
      [top-lip*2.826,.918,.799,.342*lean,.064*d],[top-lip,.834,.942,0,0],
      [top-.15*lip,.764,1.132,-.035*lean,-.07*d],[top,.021,.833,-.23*lean,-.096*d]];
    const n=k%2?7:6;
    const points=ring.map(([y,w,v,dx,dz],j)=>Array.from({length:n},(_,i)=>{
      const a=TAU*i/n+phase;
      const rag=hash(i,k,649),teeth=hash(i,k,716);
      const u=Math.sin(a),h=Math.cos(a);
      const length=w*(.71+.497*rag);
      const z=-Math.max(t-dz-h*d*length,266.811+.54*rag);
      const sx=x+dx+u*r*length;
      let sy=y+Math.min(1,w)*u*tilt+Math.min(2.165,height*.102)*(teeth-.582);
      if(z> -274.221)sy=Math.min(sy,floor(sx,z,.37,19)-3.111);
      if(sx>32.97&&sx<52.41&&z> -271.22)sy=Math.min(sy,25.249);
      return [sx,sy,z,v*(.594+.518*rag+.29*teeth),sx*.27,sy*.163];
    }));
    for(let j=1;j<points.length;j++){
      for(let i=0;i<n;i++) {
        const b=(i+1)%n;
        const face=hash(i,k,132),low=points[j-1],high=points[j];
        const green=j===5||j===4&&face>.29||j===3&&face>.804;
        const stone=green?moss:tint;
        shale.quad(low[i],low[b],high[b],high[i],stone,.58+face*.594);
      }
    }
    shale.face(points[5],moss);
    // Fine fissures curling over the shoulders split the broad faces.
    if(height>5.88&&x>5){
      for(let i=0;i<2;i++){
        const sd=hash(i,k,813);
        const p=i?1:0,q=(p+n-1)%n;
        const seam=(v,a,j)=>{
          const l=points[j][p],r=points[j][q];
          const x=mix(l[0],r[0],v),z=mix(l[2],r[2],v)+a;
          const y=mix(l[1],r[1],v);
          return [x,z> -273.741?Math.min(y,floor(x,z,.37,19)-3.034):y,z,.633+.273*sd];
        };
        const A=.297+.531*sd;
        const line=[[A,0,.213],[A+.062,.087,.296],[A,.176,.261],[A-.007,.182,.224],[A-.049,.056,.14]];
        for(let j=1;j<line.length;j++){
          const [u,h,w]=line[j], [a,b,c]=line[j-1];
          const k=seam(a,b,j-1),l=seam(u,h,j);
          shale.quad(seam(a-c,.013,j-1),k,l,seam(u-w,.013,j),tint,.577+sd*.548);
          shale.quad(k,seam(a+.067,.019,j-1),seam(u+.038,.018,j),l,tint,1.163);
        }
      }
    }
    if(k%4!==2)return;
    const [u,y,z]=points[4][0];
    const r0=rand(.62,1.21),half=r0*.566;
    for(let i=0;i<3;i++){
      const x0=u+rand(-r*.331,r*.349),y0=y+rand(-.3,.09),w=rand(.839,1.368);
      briar.turn(x0,z,[[y0-.848,r0*.91,.49],[y0-.248,r0*w,.853],[y0+half*w,half,1.086],
        [y0+r0*w*.734,0,1.187]],moss,5,i*1.211);
    }
    if(k%3!==1)return;
    for(let j=0;j<4;j++){
      const dx=rand(-r*.312,r*.312),h=rand(.81,3.612);
      briar.tube([[u+dx,y-.11,z-.041,.184],[u+dx+.236,y-.513,z+.184,.227],
        [u+dx+.214,y-h*.577,z+.519,.167],[u+dx-.18,y-h,z+.671,.013]],moss,4);
    }
  }
  let k=0;
  for(let j=0;j<2;j++) {
    for(let x=-54.12;x<61.64;){
      const w=rand(1.44,3.012)*(j?.706:1);
      x+=w*rand(.68,1.973);
      const t=j?rand(267.08,268.917):rand(269.21,271.551);
      if(Math.abs(x-meander(t))<6.32)continue;
      const y=cutHeight(x,t,land.surface(x,-t));
      const top=Math.min(floor(x,-t,.37,19)-3.26,y+rand(.138,3.836));
      if(top<14)continue;
      crag(x,t,9.074,top,w,rand(1.52,2.482),k++,rand(-2.132,.864));
      if(!(k%14))yield;
    }
  }
  for(const s of [-1,1]){
    for(let t=269.64;t<292.47;t+=rand(.842,2.313)) {
      const x=meander(t)+s*rand(5.881,8.233);
      const y=rand(14.687,19.874)+5.736*noise(x*.262,t*.186,945);
      crag(x,t,7.62,y,rand(1.274,2.384),rand(.872,2.009),k++,-s*rand(.087,1.07));
      const b=x+s*4.039;
      crag(b,t+.636,11.821,Math.max(y,cutHeight(b,t,land.surface(b,-t)))+rand(.284,2.733),
        rand(1.864,3.761),rand(1.526,2.63),k++,-s*rand(.72,1.64));
      if(!(k%16))yield;
    }
    // Vertical feathering below the arch where the stone is dampest.
    for(let i=0;i<11;i++){
      const dx=rand(2.61,4.681),t=rand(269.14,281.27),x=meander(t)+s*dx;
      crag(x,t,8.86,rand(11.912,15.611),rand(.356,1.132),rand(.469,1.532),k++,-s*.423);
    }
  }
  // A few broken offsets on the far bank lend scale to the water.
  for(let i=0;i<22;i++){
    const t=rand(287.331,294.776),side=i%2?1:-1;
    const x=meander(t)+side*rand(4.347,7.989);
    const h=rand(3.962,7.377),w=h*rand(.186,.357);
    const y=cutHeight(x,t,land.surface(x,-t))-2.241;
    crown.turn(x,-t,[[y,w*.412,.41],[y+h*.27,w,.632],[y+h*.47,w*.605,.806],
      [y+h*.54,w*.884,.897],[y+h,0,1.322,.23]],side<0?0x365439:0x455335,5,i);
  }
  for(let x=-42;x<60;x+=rand(1.48,4.867)){
    const t=rand(272.46,275.284);
    if(x>22&&x<62)continue;
    const y=land.surface(x,-t)-1.422;
    const h=Math.min(rand(1.04,3.84),floor(x,-t,.37,14)-y-3.36);
    if(h<1.018)continue;
    crown.turn(x,-t,[[y,h*.33,.543],[y+h*.47,h*.39,1.026],
      [y+h*.62,h*.242,1.123],[y+h*.762,h*.198,1.195],[y+h,0,1.341,.098]],0x4f6432,7);
  }
  yield;
  // Bramble thickets at the broken western end, below the tower.
  for(let i=0;i<13;i++){
    const x=rand(11.71,28.9),t=rand(271.22,275.73);
    const y=cutHeight(x,t,land.surface(x,-t));
    crag(x,t,y-5.91,y+rand(.369,2.916),rand(.83,2.262),rand(1.264,2.17),k++,.423);
  }
  yield;
  // Two lines of dark spruces break the edge of the horizontal strata.
  for(let i=0;i<63;i++){
    const x=i<26?rand(10.24,23.68):rand(24.12,71.645);
    const t=i<26?rand(275.368,281.48):rand(302.382,315.772);
    const base=cutHeight(x,t,height(x,t,land.surface(x,-t)));
    const y=base-(i<26?1.751:2.861);
    const h=i<26?rand(3.48,7.041):rand(5.61,10.766);
    const w=h*rand(.096,.224),moss=i%2?0x304331:0x334335;
    if(base<13.531||Math.abs(x-meander(t))<2.436)continue;
    crown.turn(x,-t,[[y,w*.54,.272],[y+h*.22,w,.472],[y+h*.49,w*.584,.619],
      [y+h*.54,w*.822,.889],[y+h*.847,w*.23,.88],[y+h,.003,1.171,.161]],moss,5,i);
  }
  // Fern roots wind out of the first row of coping stones, where
  // rain has loosened the joint between the bridge and the tower.
  const fern=new Carving();
  for(const x of [-15.217,-14.836,-9.262,-8.821,7.944,8.73]){
    const y=rand(36.11,36.47),drop=rand(1.893,4.891),z=x< -13?1.757:1.78;
    const u=rand(-.407,.451);
    for(let i=0;i<11;i++) {
      const t=i*.091;
      const px=x+u*t+.147*Math.sin(7*t+x),a=y-drop*t;
      const w=rand(.263,.512)*(1-.7*t),moss=i%3?0x595d28:0x505733;
      fern.turn(px,z+.054*t,[[a-drop*.201,w*.316,.51],[a-.248,w,.731],
        [a,w*.862,1.094],[a+.151,0,1.136]],moss,5,i);
    }
  }
  briar.append(fern,42.8,0,-277.86,.045);
  // The aqueduct shares the same enforced low flight envelope as the
  // canopy and the town. Leaves can never project into a banking wing.
  briar.append(crown,0,0,0);
  const p=briar.p;
  for(let i=0;i<p.length;i+=3){
    if(i%5610===0)yield;
    if(p[i+2]<-273.741)continue;
    const safe=floor(p[i],p[i+2],.37,19)-3.027;
    p[i+1]=Math.min(safe,p[i+1]);
  }
  live.mount(shale,'stonework','Folded slate below the conduit');
  live.mount(briar,'leaf','Hanging briar of the northern cleft');
}

export function* makeGlen(state,live,floor,height){
  yield* scarps(state,live,floor,height);
  yield;
  const q=bridge(),work=block();
  yield;
  lodge(q);
  // Contact beneath the cornice and around the lateral arches.
  for(const key of ['wall','trim']){
    const {p,c}=q[key];
    for(let i=0;i<p.length;i+=3){
      const x=p[i],y=p[i+1];
      const east=smooth(3.51,11.519,x);
      const stain=.653+.522*noise(x*.312,y*.321,19);
      const light=stain*(.882-.181*east+.164*smooth(34.424,37.928,y));
      c[i]*=light;c[i+1]*=light;c[i+2]*=light;
    }
  }
  place(work,q,42.8,0,-277.86,.045);
  yield;
  for(const [field,method] of [['wall','cityAshlar4.28'],['trim','cityStone'],['spire','citySpire'],
    ['gilt','cityBrass'],['roof','cityRoof'],['iron','cityIron']]){
    if(work[field].count)live.mount(work[field],method,'Aqueduct of the northern glen · '+field);
  }
}
