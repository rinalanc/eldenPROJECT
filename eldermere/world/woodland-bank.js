import {glaze} from './carve.js';
import {leaflet,rounded,skinPoint} from './heartwood.js';
import {PI,TAU,random,roadX,roadWidth,smooth} from './land.js';

// The long fibres run obliquely, turning across the stone where a lip
// projects. Offset each turn a little across its breadth so the shelves
// don't line up. The stonework brush uses u=2..3 for this wall alone.
const lips=[4.63,8.37,11.28,14.43,17.21,20.09,23.16];
function mossGrain(u,v,level,seam) {
  const sag=.143*Math.sin(22*u+.661*level)+.061*Math.cos(43*u+.537*level);
  const tier=level+.86*(u-.22)+.117*seam+sag;
  let rake=tier*.019;
  for(const lip of lips)rake-=.071*smooth(lip-.329,lip+.351,tier);
  const along=1.593*v+.079*u+.022*seam;
  const across=.156+.246*Math.tanh((u-.2)/.351)+rake;
  // Counter the stone brush's natural shear to keep the exposed edges
  // almost horizontal, without stretching the marks on a tall face.
  return [2+across+along*(.187/.648),along];
}

// The small hart's tongue above each seam still has its curled margins.
// A leaf lifts away from the lip before the weight of its tip pulls it down.
function hangingLeaf(green,p,a,length,drop,width,dye,light) {
  const s=Math.sin(a),c=Math.cos(a);
  const lobes=[.051,.526,.902,.617,1,.731,.834,.548,.042];
  green.surface(dye,2,8,(u,t,i,j)=>{
    const f=i-1,fold=Math.sin(PI*t);
    const reach=length*t*(1.658-.658*t);
    const w=width*lobes[j]*(1+.133*Math.sin(8*t+a));
    const curl=width*.821*Math.cos(3*a+t*4.71)*t*t;
    const off=f*w+curl;
    const rise=length*.278*fold-drop*t*t+w*(f*.42*Math.sin(4*t+a)-.34*Math.abs(f));
    const tint=light*(.339+.691*t+.337*fold)*(i===1 ? 1.419 : i===2 ? .863 : .723);
    return [p[0]+s*reach+c*off,p[1]+rise,p[2]+c*reach-s*off,tint,u,t];
  });
}

// Shallow, scalloped lichen cups share the local tangent plane. Their
// buried feet meet the same wall triangles that carry the hanging leaves.
function lichen(green,p,du,dv,size,rnd) {
  const unit=([x,y,z])=>{
    const r=1/Math.hypot(x,y,z);
    return [x*r,y*r,z*r];
  };
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const east=unit(du),normal=unit(cross(du,dv)),up=cross(normal,east);
  const phase=rnd(0,TAU),n=size>.043?11:7,base=green.count;
  const greenGold=glaze(0x678a47,0xc7ae54,rnd(.022,.794));
  const squash=rnd(.547,.942);
  green.surface(greenGold,n,2,(u,v,i,j)=>{
    const a=TAU*u+phase,bite=.13*Math.sin(5*a)+.076*Math.cos(3*a+phase);
    const r=(j===0 ? .43 : j===1 ? 1 : .52)*(1+bite);
    const x=r*Math.sin(a),y=r*Math.cos(a)*squash;
    const z=j===0 ? -.19 : j===1 ? .258+bite : .139;
    const at=k=>p[k]+size*(east[k]*x+up[k]*y+normal[k]*z);
    return [at(0),at(1),at(2),j===0 ? .34 : j===1 ? .959+y*.281 : .617,u,v];
  },true);
  const q=green.vertex(p[0]+size*normal[0]*.074,p[1]+size*normal[1]*.074,
    p[2]+size*normal[2]*.074,greenGold,.391);
  for(let i=base+2*(n+1);i<q-1;i++)green.f.push(i+1,i,q);
}

// A single mass of moss-laden stone under the western oak. The deep
// buttress turns back into the wood at its foot. Successive shelves lean
// towards the lane but draw in again beneath the tall red stem.
function westBank(out,green) {
  const steps=3;
  // Inner edge, elevation, depth along the lane, two radii, light.
  const tiers=rounded([
    [-1.784,-.41,-3.721,1.717,1.295,.326],
    [-1.858,.083,-3.685,1.708,1.394,.427],
    [-2.073,.186,-3.676,1.662,1.287,.61],
    [-2.106,.307,-3.642,1.61,1.218,.86],
    [-2.112,.484,-3.678,1.584,1.213,.761],
    [-2.263,.742,-3.562,1.534,1.276,.489],
    [-2.427,.931,-3.453,1.491,1.526,.76],
    [-2.531,1.117,-3.081,1.411,1.518,.84],
    [-2.526,1.255,-2.601,1.34,1.611,.503],
    [-2.409,1.527,-1.975,1.31,1.493,.611],
    [-2.467,1.786,-1.629,1.269,1.455,.823],
    [-2.559,1.994,-1.327,1.193,1.237,.814],
    [-2.564,2.223,-1.317,1.153,1.058,.584],
    [-2.646,2.407,-1.339,1.108,1.017,.768],
    [-2.81,2.726,-1.388,1.103,.984,.392],
    [-2.849,2.964,-1.404,1.123,1.071,.631],
    [-2.937,3.16,-1.459,1.061,1.016,.922],
    [-3.054,3.411,-1.486,1.021,.934,.516],
    [-3.039,3.684,-1.536,.994,.921,.73],
    [-3.112,3.934,-1.574,.958,.894,.854],
    [-3.268,4.219,-1.601,.873,.788,.471],
    [-3.228,4.414,-1.639,.89,.861,.778],
    [-3.426,4.688,-1.667,.841,.812,.577],
    [-3.456,4.849,-1.689,.817,.792,.76],
    [-3.493,5.064,-1.719,.721,.727,.613],
    [-3.538,5.269,-1.753,.643,.672,.673],
    [-3.823,5.488,-1.779,.477,.513,.894],
    [-4.004,5.596,-1.805,.271,.291,.929],
    [-4.251,5.636,-1.821,.03,.037,.793]
  ],steps);
  const first=out.count,sides=68,rows=tiers.length-1;
  const moss=0x5b784a;
  // The stone slopes in broad rolls. Cut in at the lower lip of each
  // one so the moss above it picks up a sliver of light. These offsets
  // share the same surface, including the deep seams between them.
  const rolls=[
    [1.323,4.776,.426,.241,.094,.274],
    [1.139,4.228,.587,.182,.094,.268],
    [1.065,3.714,.516,.317,.143,.477],
    [1.316,3.118,.403,.263,.103,.306],
    [.842,2.857,.412,.251,.162,.329],
    [1.251,2.497,.367,.226,.143,.519],
    [.922,2.217,.471,.283,.146,.443],
    [1.339,1.769,.336,.229,.105,.528],
    [.855,1.492,.53,.322,.157,.406],
    [1.089,.957,.511,.311,.163,.629],
    [1.239,.489,.433,.196,.099,.385]
  ];
  out.surface(moss,sides,rows,(s,v,i,j)=>{
    // Put the UV seam in the cleft behind the oak. The front contour
    // crosses the old seam several times over the height of the rock.
    const u=s-.5;
    const [edge,y,z,w,d,light]=tiers[j];
    // Concentrate the rings' samples along the exposed eastern face.
    const a=(u-.091*Math.sin(TAU*(u-.184)))*TAU,along=4.7*y+2*a;
    const fold=5*a-.496*y+.289*Math.sin(1.923*y);
    const seam=.55*Math.sin(fold)+.29*Math.cos(2*fold+.834*y)+.16*Math.sin(17*a+.798*y);
    const swelling=.064*Math.cos(3*a+.484*y)+.077*seam;
    let radius=1+swelling,carve=0;
    for(const [az,mid,width,h,reach,tilt] of rolls){
      const dx=a-az,b=dx/width,t=(y-mid+tilt*dx)/h;
      const bell=Math.max(0,1-t*t-b*b);
      radius+=reach*bell*bell;
      carve+=bell*(t-.093)*1.61;
    }
    // The oak side of the stone has a ragged, overhanging shoulder.
    // Let the grain fall away beneath it, exposing the bare slate.
    const west=1-smooth(.331,1.39,Math.abs(a));
    const brow=west*smooth(2.79,5.19,y);
    const lip=Math.sin(9.9*y-2.19*a+.91*Math.cos(3.34*a+y));
    const edgeCrust=Math.sin(22*a+4.56*y)*.014+.037*Math.cos(9*a+8*y);
    const dry=west*(.63+.37*Math.sin(1.553*y+7*a));
    radius+=dry*(.101*lip+edgeCrust)+.277*brow;
    const height=y+Math.min(w,.82)*(.072*Math.sin(2*a+1.214*y)+.047*Math.cos(5*a-.72*y)-.112*west);
    const lee=smooth(3.74,5.53,y);
    const rim=smooth(.764,1.59,a)*(1-smooth(2.218,3.193,a));
    const colour=glaze(0x382d24,moss,smooth(-.714,.744,seam+.46*Math.cos(along)+carve+.42*rim));
    const shade=.559+.441*rim;
    const lit=light*shade*Math.max(.18,.317+.439*rim+.263*seam+.107*Math.sin(3*a-.472*y)+carve);
    // Tuck the hidden flank around the oak so its roots still leave
    // room to pass. The rounded transition avoids a vertical cut.
    const px=edge+w*(Math.sin(a)*radius-1)-.774*lee*lee*lee,pz=z+d*radius*Math.cos(a);
    const rear=-1.055-.34*smooth(-4.083,-5.061,px);
    const inset=.069*Math.log1p(Math.exp((pz-rear)/.069))*smooth(-3.468,-3.93,px);
    const [across,alongGrain]=mossGrain(u,v,j/steps,seam);
    return [px,height,pz-inset,lit*(1-.415*west+.173*lip*dry),Math.max(2.009,across),alongGrain,colour];
  });
  const top=first+(sides+1)*rows;
  const peak=out.vertex(-5.055,5.64,-1.821,moss,.834,...mossGrain(.5,1,rows/steps,0));
  for(let i=0;i<sides;i++)out.f.push(top+i,top+i+1,peak);

  // Each little colony nestles into the seam beneath a lip. Leave the
  // dry parts exposed so the silhouette of the stone stays legible.
  const seed=random(3817);
  const contact=(u,t)=>skinPoint(out,first,sides,rows,u+.5,t*steps/rows);
  const garden=random(79397);
  // The old stone carries a few loose skeins. Groups of curved leaves
  // break up the scarps, with long, unmarked gaps between them.
  for(const [u,t,span,length,lean] of [
    [-.017,24.19,.118,.231,.42],[.043,19.54,.179,.561,.67],
    [.061,18.11,.098,.191,-.32],[-.08,14.35,.245,.353,-.42],
    [.082,11.18,.173,.19,.58],[-.121,9.1,.306,.479,.89],
    [.218,10.83,.088,.168,-.674],[.238,16.8,.079,.116,.521],
    [.124,22.817,.068,.186,-.629]
  ]){
    const amount=Math.floor(9+span*23);
    for(let j=0;j<amount;j++){
      const f=(j+garden(.233,.703))/amount;
      const spoke=u+span*(f-.5),v=t+lean*(f-.5)+garden(-.139,.173);
      const p=contact(spoke,v),az=TAU*(spoke-.091*Math.sin(TAU*(spoke-.184)));
      const size=length*(.43+.61*Math.sin(PI*f))*garden(.37,1.049);
      const hue=glaze(0x53672e,0xa6ac59,garden(.0,.749));
      const tilt=az+garden(-.92,.646);
      const reach=garden(.189,.61)*size;
      hangingLeaf(green,p,tilt,reach,size,size*garden(.049,.149),hue,garden(.677,1.389))
      if(j%3===1){
        const du=contact(spoke+.0011,v).map((x,k)=>x-p[k]);
        const dv=contact(spoke,v+.0069).map((x,k)=>x-p[k]);
        lichen(green,p,du,dv,garden(.043,.081),garden);
      }
    }
  }
  for(const [tier,centre,span,size,count] of [
    [4.47,.176,.086,.131,3],[8.19,.318,.051,.178,3],
    [11.07,.152,.113,.16,4],[13.612,.308,.078,.179,4],
    [14.36,.193,.089,.106,2],[17.02,.134,.079,.108,3],
    [19.98,.223,.093,.137,3],[22.98,.214,.056,.086,2]
  ]){
    for(let k=0;k<count;k++){
      const u=centre+span*((k+seed(.17,.863))/count-.5);
      const t=tier+seed(-.108,.123)-.63*(u-centre);
      const p=contact(u,t);
      const a=TAU*(u-.091*Math.sin(TAU*(u-.184)));
      for(let j=0;j<3;j++){
        const r=size*seed(.647,1.081)*(1-.146*j);
        const turn=a+(j-1)*seed(.418,.967);
        const dye=glaze(0x5b8e43,0xb8ba66,seed(.063,.612));
        hangingLeaf(green,p,turn,r,r*seed(.349,1.173),r*seed(.134,.224),dye,seed(.847,1.311));
      }
    }
    for(let i=0;i<4;i++){
      const u=centre+span*seed(-.92,.723),t=tier+seed(.115,.349);
      const p=contact(u,t);
      const du=contact(u+.0007,t).map((x,k)=>x-p[k]);
      const dv=contact(u,t+.0049).map((x,k)=>x-p[k]);
      lichen(green,p,du,dv,size*(i===0 ? .387 : seed(.091,.282)),seed);
    }
  }
}

// Long tongues of moss break over the edge of each shelf. The little
// runners split below the crest and follow the rock all the way down.
export function bankRoots(bark,green,face,x,z,width,height) {
  const rand=random(Math.floor(x*23402+z*23811)),side=x<0?1:-1;
  const root=glaze(0x56422d,0x987045,rand(.14,.76));
  const patches=height>.81?5:2;
  function runner(a,v,weight,reach,slant,fork) {
    const path=[],steps=fork?13:7;
    const phase=rand(0,TAU);
    for(let i=0;i<=steps;i++) {
      const t=i/steps,az=a+slant*t+.098*t*Math.sin(phase+t*8.72);
      const h=v-t*reach,p=face(az,h);
      const r=weight*(1-.94*t)*(.89+.18*Math.sin(phase+13*t));
      path.push([p[0],p[1],p[2],r,.71+.25*Math.cos(phase+i*.49)]);
      if(i===4&&fork)runner(az,h,r*.61,reach*.43,-slant*.77,false);
      if(rand()>.41)continue;
      const hue=glaze(0x566730,0x91994f,rand(.04,.91));
      const span=rand(.023,.096)*Math.min(1,width)+r*.46;
      for(let j=0;j<4;j++) {
        const angle=az+rand(-1.62,1.63);
        const size=span*rand(.69,1.39);
        leaflet(green,p,angle,size,size*rand(-.38,1.39),size*.23,hue,rand(.54,1.13),.41,true);
      }
    }
    bark.tube(path,root,fork?5:3,1,(p,a,j)=>{
      p[3]*=1+.36*Math.sin(a*3+j*.28);
      p[5]*=.54;
      return p;
    });
  }
  for(let i=0;i<patches;i++) {
    const a=side*(.19+2.17*i/patches)+rand(-.231,.26);
    const stem=width*rand(.027,.069)*(height<.57 ? .54 : 1);
    runner(a,rand(.79,.98),stem,rand(.49,.728),rand(-.77,.61),true);
  }
}

// A creased ribbon, swept up from a damp cleft. A tilted, serrated
// margin catches just a few dashes of light along the older blades.
function curl(out,p,a,len,h,w,phase,dye,shade) {
  const s=Math.sin(a),c=Math.cos(a);
  out.surface(dye,2,6,(u,t,i,j)=>{
    const arch=Math.sin(t*PI),sway=w*Math.sin(t*3.2+phase)*t;
    const width=w*(.049+.953*arch)*(1+.19*Math.sin(j*3.2+phase));
    const side=i-1,off=side*width+sway;
    const d=len*t*(.87+.13*t)+.11*width*Math.sin(phase+j);
    const y=h*t+len*.56*arch+width*(.43*side*Math.sin(phase+3*t)-.23*Math.abs(side));
    return [p[0]+d*s+off*c,p[1]+y,p[2]+d*c-off*s,
      shade*(.39+.58*t+.22*arch)*(i===1 ? 1.37 : i===0 ? .89 : .62),u,t];
  });
}
function rosette(out,p,r,rnd,dye) {
  const a=rnd(0,TAU);
  for(let i=0;i<8;i++) {
    const size=r*rnd(.78,1.12),theta=a+2.395*i;
    const length=size*(1-.084*i);
    const shade=rnd(.74,1.13);
    const leaf=glaze(0x445337,dye,.16+.12*i);
    curl(out,p,theta,length,size*(.089+.079*i),size*rnd(.089,.19),a+i,leaf,shade);
  }
}

// Push the crown into the highest stone or cushion directly beneath it.
function shelfY({p,f},x,z,y) {
  for(let k=0;k<f.length;k+=3) {
    const a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3;
    const dx=x-p[a],dz=z-p[a+2];
    if(Math.abs(dx)>1 || Math.abs(dz)>1)continue;
    const ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2];
    const det=ux*vz-uz*vx;
    if(Math.abs(det)<1e-9)continue;
    const u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det;
    if(u<0 || v<0 || u+v>1)continue;
    y=Math.max(y,p[a+1]*(1-u-v)+u*p[b+1]+v*p[c+1]);
  }
  return y;
}

// On an old, spreading fern the lower pinnae turn away from the stem,
// with progressively smaller pairs tucked together at the rolled tip.
function polypody(out,rnd,foot,angle,length,rise,dye) {
  const path=[],sweep=rnd(-.72,.59),hook=rnd(.04,.236);
  const phase=rnd(0,TAU);
  for(let k=0;k<=10;k++){
    const t=k*.1,a=angle+sweep*t;
    const run=length*(t-.18*Math.sin(PI*t)-hook*t**7);
    const y=rise*(Math.sin(t*2.82)+.091*t);
    const p=[foot[0]+run*Math.sin(a),foot[1]+y,foot[2]+run*Math.cos(a)];
    path.push([...p,length*(.019-.015*t),.48+t*.57]);
    if(k<2)continue;
    const span=length*(.036+.156*Math.sin(PI*(t-.058)));
    for(const side of [-1,1]){
      const q=a+side*rnd(.82,1.46)*(1-.69*t*t)+sweep*.381;
      const w=span*rnd(.74,1.18);
      const tip=w*(.32*Math.cos(t*PI)+.11*Math.sin(phase+5*k+side));
      leaflet(out,p,q,w,tip,w*rnd(.139,.267),dye,rnd(.52,1.08),.194,true);
    }
  }
  out.tube(path,glaze(dye,0xd09748,.27),3);
}

function crozier(out,foot,angle,h) {
  const path=[];
  const push=(d,y,r)=>path.push([foot[0]+h*d*Math.sin(angle),foot[1]+h*y,
    foot[2]+h*d*Math.cos(angle),h*r,.531+.57*y]);
  for(let i=0;i<6;i++){
    const t=i/6;
    push(-.056*Math.sin(t*PI),t*.731,.031-.014*t);
  }
  for(let i=0;i<=19;i++){
    const t=i/19,a=t*TAU*1.214,r=.194-.149*t;
    push(.194-r*Math.cos(a),.731+r*Math.sin(a),.018+.014*t);
  }
  out.tube(path,0xa98c4a,4);
  for(let i=1;i<6;i++)leaflet(out,path[i],angle+(i%2?1:-1)*1.06,
    h*(.23-.026*i),h*.094,h*.037,0x73874a,.79,.36,true);
}

// A tongue of turf broken by hooves. The damp, undercut edge and its
// sunlit ridge share a profile. Sample the actual triangles to plant the
// liverwort, including the places where one ridge sinks into the next.
function peat(earth,green,surface,rnd,spine,dye,count) {
  const row=rounded(spine,4),first=earth.count;
  const phase=rnd(0,TAU),n=row.length-1;
  const profile=[[-1,-.168,.24],[-.61,.42,.53],[-.19,.81,.82],
    [.21,1,1.074],[.67,.82,.73],[.89,.34,.364],[1,-.17,.176]];
  earth.surface(dye,n,6,(u,v,i,j)=>{
    const [x,z,width,h]=row[i];
    const [f,rise,light]=profile[j];
    const bite=.104*Math.sin(i*.783+phase)+.051*Math.sin(i*1.814+.637*j);
    const bend=.049*Math.sin(i*.601+j*.827+phase);
    const pz=z+f*width*(1+bite)+bend*width;
    const worn=.26+.74*smooth(.108,.397,Math.abs(x));
    const py=surface(x,pz)+h*(i===0||i===n?-.14:rise*(1+bite+bend)*worn);
    const coat=smooth(.27,.81,rise+bite+.48*bend);
    return [x,py,pz,light*(.729+bite+.12*Math.sin(6*u)),u,v,glaze(0x402d26,dye,coat)];
  },true);
  for(let k=0;k<count;k++){
    const u=(k+rnd(.19,.91))/count,v=rnd(.26,.729);
    const p=skinPoint(earth,first,n,6,u,v);
    const size=Math.min(.117,row[Math.round(u*n)][3]*rnd(.46,1.27));
    const colour=glaze(dye,0xb9a458,rnd(.047,.72));
    for(let j=0;j<3;j++){
      const a=phase+2.396*j+.63*k;
      const r=size*rnd(.443,1.181);
      leaflet(green,p,a,r,r*rnd(-.261,.931),r*rnd(.129,.281),colour,rnd(.46,1.07),.352,true);
    }
  }
}

// Water-rounded stones in the old rut. A split, ochre upper face meets a
// cool damp band. Each chip has a different tilt, crown and worn outline.
function chert(earth,rnd,surface,x,z,w,h,d,dye) {
  const n=w>.073?11:7;
  const start=rnd(0,TAU),tilt=rnd(-.28,.28);
  const ring=[];
  for(let i=0;i<n;i++){
    const a=start+TAU*(i+rnd(-.195,.195))/n;
    const radial=rnd(.783,1.114);
    ring.push([Math.sin(a)*radial,Math.cos(a)*radial,rnd(.61,1.15)]);
  }
  const layers=[[.9,-.238,.19],[1,.263,.365],[.832,.713,.738],[.41,.941,1.09]];
  const first=earth.count;
  earth.surface(dye,n,3,(u,v,i,j)=>{
    const [a,b,lum]=ring[i%n],[r,level,value]=layers[j];
    const dx=w*(a*r+tilt*v),dz=d*(b*r-.14*v);
    const y=surface(x+dx,z+dz)+h*(j===0?-.271:level+r*(a*tilt+b*.163+(lum-.87)*.36));
    return [x+dx,y,z+dz,lum*value,u,v,glaze(0x402b25,dye,smooth(.09,.74,v))];
  });
  const q=earth.vertex(x+w*tilt,surface(x,z)+h,z-d*.14,dye,.976);
  for(let i=first+(n+1)*3;i<q-1;i++)earth.f.push(i,i+1,q);
}

function firstBend(earth,green,surface,banks) {
  const rnd=random(97843);
  // The rounded stone below the button caps has a broken layer of dark
  // humus on its road side. Keep its crown and all its plantings intact.
  for(let k=0;k<banks.p.length;k+=3){
    const x=banks.p[k],z=banks.p[k+2];
    if(x<-.48&&z>.79&&z<4.71){
      const wet=smooth(.48,1.023,-x)*smooth(.79,1.719,z)*smooth(4.71,4.192,z);
      banks.c[k]*=1-wet*.503;
      banks.c[k+1]*=1-wet*.396;
      banks.c[k+2]*=1-wet*.419;
      continue;
    }
    if(z<1.57||z>4.3||x<.241||x>1.61)continue;
    const wet=smooth(.34,.66,x)*smooth(1.521,.914,x)*smooth(1.57,2.201,z);
    const streak=.664+.103*Math.sin(21.3*x+8.53*z)+.09*Math.cos(9.44*x-17.2*z);
    banks.c[k]*=1-wet*streak;
    banks.c[k+1]*=1-wet*(streak-.136);
    banks.c[k+2]*=1-wet*streak;
  }
  // Stagger the low ridges so the road bends first around one bank and
  // then around the other. The inner tips flatten into the travelled clay.
  peat(earth,green,surface,rnd,[
    [-.221,1.831,.061,.008],[-.049,1.892,.158,.024],[.176,1.879,.212,.048],
    [.342,1.814,.273,.087],[.548,1.967,.336,.118],[.723,1.846,.393,.136],
    [.934,1.662,.382,.074],[1.173,1.74,.326,.047]
  ],0x485731,18);
  peat(earth,green,surface,rnd,[
    [.081,3.652,.078,.021],[.271,3.569,.241,.074],[.489,3.557,.347,.16],
    [.668,3.317,.342,.126],[.828,3.233,.469,.138],[1.137,3.382,.24,.031]
  ],0x3b492d,12);
  peat(earth,green,surface,rnd,[
    [-1.756,.417,.27,.057],[-1.417,.708,.482,.184],[-1.163,.861,.43,.147],
    [-.917,.759,.384,.079],[-.737,.668,.192,.044],[-.538,.741,.074,.013]
  ],0x47603b,12);
  peat(earth,green,surface,rnd,[
    [-1.398,2.832,.334,.132],[-1.189,2.734,.493,.199],[-.941,2.605,.269,.098],
    [-.756,2.411,.302,.052],[-.594,2.492,.188,.028],[-.446,2.476,.071,.009]
  ],0x504632,11);
  peat(earth,green,surface,rnd,[
    [-1.347,3.706,.52,.219],[-.966,3.747,.594,.117],[-.768,3.657,.511,.121],
    [-.567,3.461,.327,.068],[-.416,3.355,.281,.053],[-.317,3.411,.094,.012]
  ],0x4c4a2f,12);
  // A little patch of broken amber flint to the left of the first stride.
  for(const [x,z,w,h,d,tint] of [
    [-.642,.384,.152,.103,.149,0xffb561],[-.819,.392,.147,.084,.153,0x875339],
    [-.569,.445,.097,.048,.11,0xad6232],[-.566,.577,.051,.047,.063,0xa57542],
    [-.477,.562,.051,.026,.047,0xe3b66a],[-.971,.501,.109,.059,.088,0x735032],
    [.411,1.346,.092,.048,.121,0x746045],
    [-.553,3.011,.108,.026,.164,0x73523b],[-.465,3.119,.078,.021,.121,0x794730]
  ])chert(earth,rnd,surface,x,z,w,h,d,tint);
  for(const [x,z,r] of [[-.674,.537,.233],[-.483,2.491,.196],[.477,1.822,.196],
    [-.493,3.208,.306],[.853,.559,.312],[-.653,-1.299,.236]]){
    for(let j=0;j<4;j++){
      const w=rnd(.012,.049),a=2.395*j;
      chert(earth,rnd,surface,x+Math.sin(a)*rnd(.08,r),z+Math.cos(a)*rnd(.07,r),
        w,w*rnd(.24,.67),w*rnd(.611,1.32),glaze(0x5d4535,0xa07c4e,rnd()));
    }
  }
  // The older layer is black peat, breaking out under the newer moss.
  // A second spill of it follows the roots further up the bend.
  const bed=random(851438);
  peat(earth,green,surface,bed,[
    [-.277,1.962,.034,.006],[-.071,1.981,.109,.032],[.111,1.987,.214,.053],
    [.369,2.126,.192,.091],[.571,2.278,.254,.137],[.751,2.43,.271,.183],
    [.952,2.452,.421,.197],[1.287,2.139,.159,.058]
  ],0x303526,17);
  peat(earth,green,surface,bed,[
    [.417,1.361,.051,.018],[.598,1.385,.206,.064],[.841,1.084,.274,.127],
    [1.085,1.19,.351,.097],[1.32,1.308,.426,.064],[1.563,1.311,.238,.049]
  ],0x49442c,17);
  peat(earth,green,surface,bed,[
    [-2.114,-.569,.144,.061],[-1.668,-.482,.683,.137],[-1.42,-.593,.872,.173],
    [-1.21,-.459,.597,.089],[-.971,-.538,.457,.066],[-.727,-.413,.123,.014]
  ],0x54643a,22);
  peat(earth,green,surface,bed,[
    [.747,-.097,.037,.011],[.972,-.357,.318,.049],[1.182,-.212,.459,.138],
    [1.373,-.33,.621,.161],[1.644,-.722,.367,.083],[1.959,-.933,.187,.061]
  ],0x5d5838,19);
  peat(earth,green,surface,bed,[
    [-1.946,-3.24,.319,.054],[-1.679,-3.63,.721,.192],[-1.321,-3.428,.791,.16],
    [-1.114,-3.721,.541,.091],[-.899,-3.972,.227,.044],[-.671,-3.747,.08,.011]
  ],0x4c5c36,18);
  peat(earth,green,surface,bed,[
    [.832,-2.844,.053,.012],[1.091,-2.60,.39,.067],[1.261,-2.781,.634,.119],
    [1.532,-2.299,.704,.127],[1.771,-2.423,.631,.086],[1.942,-2.143,.229,.037]
  ],0x454f2c,17);
  const root=(x,z)=>[x,shelfY(earth,x,z,shelfY(banks,x,z,surface(x,z)))-.006,z];
  for(const [x,z,size,turn,dye] of [
    [.526,3.621,.361,-1.48,0x7a8848],[.633,3.841,.47,.839,0x788344],
    [.487,1.971,.237,-1.71,0x788242],[.804,2.283,.344,-.35,0x786737],
    [-.846,.708,.264,1.29,0x65804b],[-.992,2.61,.362,1.38,0xb38147],
    [-1.237,3.116,.428,-1.769,0xb98848],[-.521,3.574,.204,-.173,0x8e713b]
  ]){
    const p=root(x,z);
    for(let j=0;j<3;j++)polypody(green,rnd,p,turn+(j-1)*rnd(.692,1.234),
      size*rnd(.64,1.073),size*rnd(.241,.487),dye);
  }
  crozier(green,root(.641,3.611),-1.264,.223);
  crozier(green,root(-1.164,2.667),1.273,.276);
  crozier(green,root(.748,2.188),1.439,.193);
  for(const [x,z,angle,size] of [
    [-.557,3.196,-.76,.167],[.715,2.439,1.36,.307],[.874,1.156,-1.19,.197],
    [-1.369,-.381,2.193,.32],[1.323,-.434,-2.26,.317],[-1.342,-3.29,1.673,.43],
    [1.453,-2.587,-.826,.31]
  ]){
    const p=root(x,z);
    polypody(green,bed,p,angle,size,size*.39,0x718340);
    polypody(green,bed,p,angle+.83,size*.79,size*.47,0x6c743b);
  }
  // Brassy, broad fans beneath the left-hand mushroom. Bend the older
  // leaves towards the clay, lifting just the last fold of the tip.
  for(const [x,z,r] of [[-1.331,3.163,.412],[-1.543,3.091,.334],[-.611,3.377,.19]]){
    const p=root(x,z);
    for(let j=0;j<7;j++){
      const a=.46+j*2.396,reach=r*bed(.56,1.04);
      curl(green,p,a,reach,r*bed(.017,.648),r*bed(.122,.211),a+.471,
        glaze(0x84602d,0xe89431,bed()),bed(.731,1.227));
    }
  }
  // Flattened stones show through wherever the rain has scoured the mud.
  for(const [x,z] of [[-.743,-1.824],[-.922,-1.287],[.919,-1.478],
    [.761,-.54],[-.568,1.239],[-.742,1.712]]){
    for(let j=0;j<3;j++){
      const w=bed(.048,.101)*(1-j*.276);
      chert(earth,bed,surface,x+bed(-.091,.094),z+bed(-.139,.125),w,
        w*bed(.214,.446),w*bed(.679,1.21),glaze(0x564033,0x98613c,bed()));
    }
  }
  westBank(earth,green);
}

// The road is worn through to red clay. Isolated clumps on the banks
// lean towards the light and the wheel track stays open.
export function layVerge(earth,green,surface,banks,nav) {
  const rand=random(62487);
  function island(x,z,w,d,h,hue) {
    const phase=rand(0,TAU);
    function point(a,v) {
      const seam=.78+.131*Math.sin(3*a+phase)+.078*Math.cos(7*a-phase);
      const radius=(1-v)*seam;
      const u=x+w*Math.sin(a)*radius,b=z+d*Math.cos(a)*radius;
      const top=surface(u,b)+h*(Math.sin(.5*PI*v)*(.78+v*.23+radius*.23*Math.sin(6*a+phase))-.117);
      return [u,top,b,.41+.47*v+.17*seam,a/TAU,v,glaze(0x5d402c,hue,smooth(.036,.69,v))];
    }
    const first=earth.count;
    earth.surface(hue,12,3,(u,v)=>point(TAU*u,v));
    for(let k=0;k<7;k++) {
      const a=k*2.399+phase,p=skinPoint(earth,first,12,3,a/TAU,rand(.24,.93));
      const size=rand(.31,.77)*Math.min(d,w);
      for(let j=0;j<5;j++) {
        const len=size*rand(.41,1.08),q=a+rand(-1.04,1.04);
        leaflet(green,p,q,len,len*rand(.11,.68),len*rand(.074,.21),hue,rand(.42,1.12),.39,true);
      }
    }
  }
  for(let k=0;k<95;k++) {
    const z=rand(-32,4.74),s=k%2?1:-1;
    const margin=roadWidth(-z)-.959*smooth(-10,3.21,z)+rand(-.33,.44);
    const x=roadX(-z)+s*Math.max(.739,margin);
    const w=rand(.119,.356),d=w*rand(.73,2.31);
    island(x,z,w,d,w*rand(.119,.37),glaze(0x3c5034,0x797545,rand()));
  }
  // The first bend has a low fan of ochre blades opposite the young
  // red bells. Split them across the two existing banks.
  for(const [x,z,r,tint] of [
    [-1.356,3.57,.427,0xf39a38],[-1.117,3.748,.287,0xca782f],
    [-1.661,3.47,.41,0xc58037],[-1.223,3.09,.326,0x6a884b],
    [-1.447,2.55,.219,0x84964e],[1.08,3.81,.237,0xa94e33],
    [.902,4.023,.191,0x94653c],[1.339,3.183,.31,0x778042],
    [2.71,-.164,.49,0x769143],[-2.173,.811,.314,0x918542],
  ]) {
    const ground=shelfY(banks,x,z,surface(x,z));
    const y=shelfY(earth,x,z,ground)-.013;
    rosette(green,[x,y,z],r,rand,tint);
  }
  firstBend(earth,green,surface,banks);
  // The west bank leans out beyond the oak above the existing foot
  // contacts. Follow the receding shelves with camera-only cylinders.
  for(const [x,z,r,height,base] of [
    [-3.02,-3.70,.934,.381,.235],[-3.182,-2.862,.76,.563,.74],
    [-3.019,-2.323,.588,.563,1.115],[-3.211,-1.54,.807,1.125,1.371],
    [-3.43,-1.07,.78,.74,1.55],[-3.58,-1.31,.84,.96,2.30],
    [-3.89,-1.49,.86,1.05,3.18],[-4.34,-1.65,.91,.76,4.11],
    [-4.86,-1.84,.68,.58,4.80]
  ])nav.trunk(x,z,r,height,base,true);
}
