import {Carving} from './carve.js';
import {TAU,hash,noise,random} from './land.js';

export function spruce(variant) {
  const f=new Carving(),lean=variant?.037:-.067;
  const boughs=variant
    ? [[0,.094,.34],[.181,.221,.79],[.348,.093,.45],[.36,.196,.82],[.573,.083,.481],[.548,.147,.909],[.753,.049,.656],[.746,.091,1.003],[1,.001,1.16]]
    : [[0,.121,.32],[.25,.245,.73],[.424,.091,.455],[.419,.213,.76],[.627,.072,.491],[.588,.158,.92],[.801,.033,.694],[.762,.096,1.02],[1,.001,1.233]];
  const color=variant?0x355242:0x53613a;
  const n=5;
  // A dished branch descends from each tier. Continue its ridges beyond
  // the central mass in two unequal points, leaving a thin cut of sky.
  function point(i,j,turn=0,out=1,rise=0) {
    const [y,w,h]=boughs[j],seam=hash(i%n,variant),rag=hash(i%n,j+7*variant);
    const r=w*(.721+.377*seam+.18*rag)*out,phi=TAU*i/n+.659*Math.floor(j*.5)+turn;
    const bend=lean*y*y+.014*Math.sin(y*7.4+variant);
    return [r*Math.sin(phi)+bend,y-.093*rag*(1-y)+rise,r*Math.cos(phi),h*(.692+.36*rag+.293*seam)];
  }
  f.surface(color,n,boughs.length-1,(a,t,i,j)=>point(i,j));
  for(let j=1;j<=7;j+=2)for(let i=0;i<n;i++){
    const q=hash(i,j,538+variant),w=boughs[j][1];
    if(q<.138)continue;
    const tip=point(i,j,.091,1.18+.163*q,-w*(.074+.43*q));
    const branch=point(i,j,.168,.521,w*.654);
    const heel=point(i,j,-.29,.77,-w*.121);
    f.triangle(heel,tip,branch,color,.86);
    f.triangle(branch,tip,point(i,j,.377,.991,-w*.069),color,1.08);
    if(q>.529)f.triangle(branch,heel,point(i,j,-.304,1.217,-w*.627),color,.629);
  }
  return f;
}

// A few of the same wind-bent trees seen against the sky from the
// parapets. Keep them beyond the bounds of the riding and flight paths.
// The aerial terrain has its own ground samples and stand of trees.
export function ridgeWood({studio,land}){
  const woods=new Carving(),types=[spruce(0),spruce(1)],r=random(28268);
  const clumps=[
    [-33.8,279.8,5.19,11],[-25.3,278.2,3.4,8],[-12.3,278.1,3.96,8],
    [53.72,278.3,4.53,9],[63.48,280.6,7.059,14],[73.29,275.3,5.45,14],
    [80.14,275.6,4.37,9],[92.46,276.1,5.473,12],[104.17,269.73,6.8,14],
    [113.37,260.21,7.184,19],[105.6,249.8,5.023,11],[101.28,242.46,6.741,15]
  ];
  for(const [cx,ct,span,n] of clumps) {
    for(let i=0;i<n;i++){
      const a=2.41*i,l=Math.sqrt(r())*span;
      const x=cx+l*Math.sin(a),t=ct+.764*l*Math.cos(a);
      if(t<271.2&&x<81.7)continue;
      const y=land.surface(x,-t);
      if(y<24.15)continue;
      const mass=noise(.36*x,.247*t,813),h=r(2.44,5.78)*(.66+.61*mass);
      const w=h*r(.531,.951);
      woods.append(types[r()<.68?1:0],x,y-.183*h,-t,r(0,TAU),w,h,w,r(.279,.616));
    }
  }
  const mesh=studio.mount(woods,'leaf','Spruce on the far shoulder',421,false);
  if(mesh)mesh.userData.lowerShoulder=true;
}
