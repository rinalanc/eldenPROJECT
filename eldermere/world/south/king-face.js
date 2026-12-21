import * as THREE from 'three';
import {Carving,glaze} from '../carve.js';
import {TAU,PI,noise,smooth,random,mix} from '../land.js';
import {level,stone,eye,brow,lid,lip,cheek,taper,face,relief,bell} from './king-stone.js';

const {sin,cos,abs}=Math;
const bone=0xac9575,wax=0x9eaa92,umber=0x473827;
const moss=0x566334,ash=0x6c6756,coal=0x221a17;
const lichen=(x,y)=>noise(x*.411,y*.514,892)*.86+.14*noise(x*2.319,y*2.476,723);
const curve=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n),i));
function block(out) {
  // Give the lips, alae and eyelids twice the density of the cap.
  const heights=[];
  for(const [a,b,n] of [[-10.47,-6.87,12],[-6.87,-4.997,18],[-4.997,-4.11,6],[-4.11,-2.74,16],
      [-2.74,-1.14,11],[-1.14,.96,19],[.96,4.56,17],[4.56,10.389,15]])
    for(let i=0;i<n;i++)heights.push(mix(a,b,i/n));
  heights.push(10.389);
  const sides=116,front=88;
  const bed=heights.map(()=>[]);
  out.surface(wax,sides,heights.length-1,(u,v,i,j)=>{
    const y=heights[j],f=i/front,theta=i<=front?(f-.5)*PI+.117*sin(TAU*f):PI*(.5+(i-front)/(sides-front));
    const [r,h,back]=level(y);
    const x=r*sin(theta),look=cos(theta),ratio=x/r;
    const fracture=sin(17.11*theta+1.133*y)*.19+.769*noise(x*.83,y*1.33,99);
    const side=smooth(.551,.026,look);
    const [d,tone]=side<1?relief(x,y):[0,1];
    const split=i<=front&&abs(x)>1.5&&y>-7.3&&y<5.86?weathered(x,y):0;
    const w=look*(look>=0?h*(1+.327*ratio*ratio):back)+(1-side)*d-.112*split;
    const u0=x+(fracture-.39)*side*.22;
    const p=stone(u0,y,w);
    if(i<=front)bed[j].push([u0,w]);
    const l=lichen(x,y);
    const stain=side*.421+smooth(5.89,6.731,y)+.18*smooth(.6,2.47,-x);
    const wet=smooth(4.705,2.927,p[1]);
    const limestone=glaze(glaze(bone,wax,smooth(.05,.975,l)),moss,
      smooth(.644,.916,l+.39*stain+.193*wet)*.839);
    // Copper and lime have settled along the path taken by the tear.
    // Let the long wash break up as it reaches the porous lower cheek.
    const run=bell((x-3.266+.284*(y+.296)+.054*sin(y*6.19))/.421)
      *smooth(-.06,-.673,y)*smooth(-3.31,-1.188,y)*(1-side);
    const color=glaze(limestone,0x487262,run*(.481+.311*l));
    const ridge=bell(x/.831)*bell((y+2.19)/1.681)*(1-side);
    const shade=(.909+.247*fracture+.303*l)*(.773+.296*(1-side))*(1-.41*wet)*
      mix(tone,1,side)*(1-.536*smooth(2.75,4.17,y))*
      (1-.295*run-.294*split-.258*ridge);
    return [...p,shade,x*.1,y*.11,color];
  });
  // Interpolate on the two actual triangles cut by Carving.skin. The
  // analytic face can be centimetres in front of the stone at a furrow.
  return (x,y,depth)=>{
    let j=0;
    while(j<heights.length-2&&heights[j+1]<y)j++;
    const t=(y-heights[j])/(heights[j+1]-heights[j]);
    const a=bed[j],b=bed[j+1];
    let l=0,r=front;
    while(r-l>1){
      const i=(l+r)>>1;
      if(mix(a[i][0],b[i][0],t)<x)l=i;else r=i;
    }
    const pivot=mix(a[r][0],b[l][0],t);
    const row=x<pivot?a:b;
    const gradient=(row[r][1]-row[l][1])/(row[r][0]-row[l][0]);
    return stone(x,y,mix(a[r][1],b[l][1],t)+(x-pivot)*gradient+depth);
  };
}

// Lids, tear ducts and lip seams are carved across the head's own
// irregular surface. The aperture is a narrow shadow between both lips.
function expression(out,incised,edge,glints) {
  function stroke(form,points,color,sides=5) {
    form.tube(points,color,sides);
  }
  for(const s of [-1,1]){
    const line=(lo,hi,fn,n=29)=>curve(lo,hi,n,t=>fn(t,taper(t),s*(3.159+1.723*t)));
    for(const upper of [true,false]) {
      out.surface(upper?wax:bone,30,6,(u,v)=>{
        const t=2*u-1,k=taper(t),x=s*(3.159+1.723*t);
        const y=lid(t,s)+(upper?1:-1)*(.024+.027*k+v*(upper?.714:.347)*k);
        const h=(.116*(1-v)+.168*sin(PI*v))*k-.019;
        const shade=(.584+.49*sin(PI*v))*(upper?.982:1.24)*(.819+.18*k);
        return [...face(x,y,h),shade,u,v,glaze(upper?wax:bone,ash,.267*(1-k))];
      },!upper?s>0:s<0);
    }
    stroke(incised,line(-1,1,(t,k)=>[...eye(t,s,0,.11*k),.014+.069*k,.53]),coal,6);
    glints.tube(line(-.912,.917,(t,k)=>[...eye(t,s,0,.197*k+.028),.053*k,.83]),wax,5,1,
      (p,a,j)=>[...p.slice(0,4),14+a/TAU*.81,j/29]);
    stroke(incised,line(-.86,1,(t,k)=>[...eye(t,s,.638*k+.136,.012),.019+.046*k,.742]),umber);
    stroke(edge,line(-.823,.932,(t,k)=>[...eye(t,s,-.049*k-.081,.158*k),.048*k,.81]),0xbba477,4);
    stroke(out,line(-1.29,1.39,(t,k,x)=>[...face(x,brow(t,s)-.064,.023),.028+.26*taper(t/1.4),.831]),ash,7);
    for(let j=0;j<3;j++){
      stroke(incised,line(-.986+.112*j,1.48-.098*j,(t,k,x)=>{
        const u=taper(t/1.53);
        const y=brow(t,s)+.027+.137*(j-1)*u;
        return [...face(x,y,.264*taper(t/1.4)-.046*abs(j-1)),.009+.029*u,.621+.241*j];
      },22),j===2?bone:umber,4);
      const lo=.017+j*.34,hi=.897+j*.234;
      stroke(incised,line(lo,hi,(t,k,x)=>{
        const q=(t-lo)/(hi-lo),y=lid(t,s)-.894-.163*j+.355*t*t+.027*sin(6.67*t+j);
        return [...face(x,y,.017),.004+.024*sin(PI*q),.667+.124*j];
      },14),ash,4);
    }
    // A scalloped cut at each nostril, with the turned edge standing proud.
    const nose=(t,v=0,d=0)=>{
      const x=1.039+.427*t,y=-3.479+.076*t+.112*(1-t*t)+v;
      return face(s*x,y,d);
    };
    stroke(incised,curve(-1,1,19,t=>[...nose(t,0,.149),.016+.14*taper(t),.61]),coal,6);
    stroke(out,curve(-.87,1.472,18,t=>[...nose(t,.147+.027*t,.072),.046+.086*taper(t),.817]),bone,6);
    stroke(incised,curve(-3.54,-5.984,25,(y,i)=>[...face(s*cheek(y),y,.039),.011+.036*sin(i/25*PI),.648]),umber,4);
    stroke(incised,curve(1.14,3.06,14,(y,i)=>[...face(s*(.416-.162*sin(1.816*y)),y,.032),
      .011+.029*sin(i/14*PI),.837]),ash,4);
    for(let j=0;j<3;j++){
      stroke(incised,curve(.9+j*.091,1.57-j*.05,11,(t,i)=>{
        const x=s*(3.159+1.723*t),y=-.085+.53*(t-.962)*(j-1)+.162*j-.089*t*t;
        return [...face(x,y,.016),.007+.029*sin(i/11*PI),.711];
      }),umber,3);
    }
  }
  for(let j=0;j<3;j++){
    stroke(incised,curve(-3.422+.47*j,3.815-.6*j,34,(x,i)=>{
      const y=2.433+.506*j-.059*x*x+.091*sin(x*2.673+j*.78);
      return [...face(x,y,.013),.007+.041*sin(i/34*PI),.617+.129*j];
    }),ash,4);
  }
  stroke(incised,curve(-1.01,1.01,38,t=>[...face(2.793*t,lip(t),.13*taper(t)),.028+.082*taper(t),.439]),coal,6);
  stroke(edge,curve(-.812,.787,25,t=>[...face(2.793*t,lip(t)-.284,.029),.012+.037*taper(t/.82),.958]),wax,4);
  for(const s of [-1,1])stroke(incised,curve(.912,1.115,9,t=>[...face(s*2.793*t,lip(t)-.243*(t-.881),.018),
      .012+.048*taper((t-1)*9),.731]),umber,4);
}

function ears(out,incised,edge) {
  for(const s of [-1,1]){
    const helix=(a,t,h=0)=>{
      const y=-1.993+t*2.789*cos(a),x=7.331+.746*t*sin(a)+.181*y+.37;
      const w=.461+1.283*t+.218*sin(a)+.117*cos(a*3);
      return stone(x*s,y,w+h);
    };
    out.surface(bone,26,6,(u,v)=>[...helix(u*TAU,v),.42+.58*v],s>0);
    out.tube(curve(0,TAU,28,a=>[...helix(a,1),.173+.071*cos(a-2),.947]),bone,7);
    incised.tube(curve(-.52,PI*1.2,20,a=>[...helix(a,.763,.176),.126,.314]),umber,4);
    edge.tube(curve(-.349,PI*1.09,19,a=>[...helix(a,.531,.346),.139,.641]),bone,6);
    edge.tube(curve(0,TAU,26,a=>[...stone(s*(7.674+.388*sin(a)),-5.058+.728*cos(a),1.84+.312*sin(a)),.087,1.09]),0xad7b3c,5);
  }
}

// Thin iron-rich beds split into subsidiary faults before reaching the lid.
const cracks=[
    [[-3.2,5.1],[-3.39,4.2],[-3.014,3.5],[-3.384,2.654],[-3.207,1.96],[-3.586,.871],[-3.358,.22]],
    [[-3.384,2.654],[-4.077,2.28],[-4.984,2.391],[-5.76,2.14]],
    [[-3.586,.871],[-4.367,.699],[-4.68,.229],[-5.58,-.338],[-5.31,-1.136],[-4.231,-2.118],[-4.347,-3.27],[-4.121,-3.771]],
    [[-4.231,-2.118],[-3.131,-2.591],[-2.67,-3.297],[-2.731,-4.129]],
    [[3.84,-6.914],[4.022,-5.683],[4.692,-5.106],[4.468,-4.326],[5.021,-3.927]],
    [[4.022,-5.683],[4.795,-5.928],[5.246,-6.38]],
    [[2.12,5.33],[2.759,4.13],[2.64,3.72],[3.51,3.14],[3.773,2.71]],
    [[5.021,-3.927],[4.741,-3.08],[4.802,-2.77],[4.391,-1.628],[4.253,-1.367],[4.678,-.397]],
    [[3.773,2.71],[4.494,2.467],[4.231,2.161],[4.64,1.324],[4.427,.841],[4.653,.081]],
    [[2.759,4.13],[2.176,3.728],[1.621,3.546],[1.414,3.183]],
    [[4.468,-4.326],[3.932,-4.113],[3.461,-3.684],[3.04,-3.541]],
    [[4.802,-2.77],[5.462,-2.591],[5.646,-2.113]],
    [[-3.207,1.96],[-2.498,1.767],[-2.149,1.916],[-1.612,1.653]],
];
function weathered(x,y) {
  let d=.22;
  for(const path of cracks)for(let j=1;j<path.length;j++) {
    const [a,b]=path[j-1],[c,f]=path[j];
    if(y<Math.min(b,f)-.46||y>Math.max(b,f)+.46||x<Math.min(a,c)-.46||x>Math.max(a,c)+.46)continue;
    const u=c-a,v=f-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));
    d=Math.min(d,(x-a-t*u)**2+(y-b-t*v)**2);
  }
  return Math.exp(-d*23.2)*(.431+.669*noise(x*5.71,y*5.93,182));
}
function fissures(incised,glints,bed) {
  const r=random(34429);
  for(let k=0;k<cracks.length;k++){
    const path=cracks[k],fine=k>=9,pts=[];
    for(let i=0;i<path.length-1;i++){
      const [ax,ay]=path[i],[bx,by]=path[i+1];
      const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/.128),bias=r(-.079,.079);
      for(let j=0;j<n;j++){
        // Displace across the bedding plane, never back along it. This
        // keeps both banks in order through the short angled returns.
        const t=j/n,f=(i+t)/(path.length-1);
        const w=(fine?.031:.061)*(1-.821*f)*r(.741,1.255);
        const cut=sin(t*PI)*(bias+.041*sin(3*PI*t)+r(-.027,.027));
        pts.push([mix(ax,bx,t)-cut*(by-ay)/d,mix(ay,by,t)+cut*(bx-ax)/d,w]);
      }
    }
    pts.push([...path[path.length-1],.002]);
    const spans=pts.map(([x,y,w],j)=>{
      const a=pts[j-1]||pts[j],b=pts[j+1]||pts[j];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const chip=r(.76,1.22);
      return (u,h)=>bed(x+u*w*(b[1]-a[1])/len,y-u*w*(b[0]-a[0])/len,
        .009+.002*(k%3)+w*h*chip);
    });
    // A sliver of polished stone, a deep dark trough, and the broken
    // opposite bank. All three share vertices with the same fracture.
    const lip=[[-1.69,-.19,ash,.63],[-1,.225,bone,.87],[-.81,.18,coal,.37],
      [.654,.134,coal,.39],[.894,.294,umber,.46],[1.287,-.19,ash,.74]];
    incised.surface(coal,lip.length-1,spans.length-1,(u,v,i,j)=>{
      const [d,h,p,tone]=lip[i];
      return [...spans[j](d,h),tone*(.79+.216*cos(j*1.93)),u,v,p];
    });
    // The response travels inside the crevice, not above the cheek.
    glints.surface(bone,2,spans.length-1,(u,v,i,j)=>
      [...spans[j](1.43*u-.763,.36+.142*sin(PI*u)),1,12+.81*u,v]);
  }
}

export function carving({studio},glints) {
  const out=new Carving(),incised=new Carving(),edge=new Carving();
  const bed=block(out);
  expression(out,incised,edge,glints);ears(out,incised,edge);fissures(incised,glints,bed);
  const limestone=studio.material('king · travertine',{kind:'stone',side:THREE.DoubleSide,hatch:.947});
  studio.mount(out,limestone,'The Weeping King · a face in limestone',474,true);
  studio.mount(incised,'stonework','The Weeping King · eyelids and fissures',122,false);
  studio.mount(edge,'gold','The Weeping King · the raised lip of the tool',96,false);
}
