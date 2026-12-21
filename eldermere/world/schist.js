import {Carving,glaze} from './carve.js';
import {blade} from './grove.js';
import {TAU,PI,smooth,random,mix,noise,hartDistance,springAt} from './land.js';

const {cos,sin,abs,max,min}=Math;

// The strata split longitudinally. Each group shares a lean and broken
// shelves, but the tops fracture along several different planes. The foot
// extends below the bank since the ground can fall away almost vertically.
export function schist(rock,land,x,t,top,w,d,lean,cast,seed) {
  const r=random(seed);
  const bottom=min(land.surface(x,-t)-2.8,land.surface(x-w,-t)-2.67,
    land.surface(x,-t+d)-3.003,land.surface(x+w,-t)-2.442,top-6.4);
  const bed=glaze(0x201e1a,0x303227,r(.18,.69));
  const lead=glaze(0x364033,0x555143,r(.236,.693));
  const wink=glaze(0x425348,0x6b7351,r(.122,.785));
  function bladeAt(cx,ct,y,span,depth,tilt,side,scale) {
    const h=y-bottom, phase=r(-3,3),split=r(.764,.914),turn=r(-.271,.288);
    const rim=[[-.054,1.67,.56],[.242,1.411,.718],[.387,1.317,.722],
      [.518,1.259,.74],[.648,1.268,.77],[.769,1.136,.847],[.819,1.084,.967],
      [split,1.021,.955],[.929,.918,.96],[.955,.771,.949],[.977,.51,1.126],[.996,.162,1.046],[1.002,.007,1.103]];
    rim.sort((a,b)=>a[0]-b[0]);
    // The same fine notches recur across the scarp and fragment the rim.
    const n=16;
    const lips=Array.from({length:n},(_,i)=>r(.87,1.118)+(i%3===1?-.077:.031));
    rock.surface(bed,n,rim.length-1,(u,v,i,j)=>{
      const [k,extent,light]=rim[j];
      const cut=(.841+.217*lips[i%n])*(.943+.082*sin(9*k+phase));
      const a=TAU*u+.18*phase+.118*sin(k*3.611+turn);
      const left=sin(a),front=cos(a),b=scale*(lips[i%n]+.079*sin(5*a+phase));
      const crown=smooth(.79,.988,k);
      const fault=.144*sin(4*a+phase)-.171*cos(7*a-2*k);
      const deep=1+.085*sin(7*a+.12*k)+.064*sin(5*a+phase-.287*k)+crown*fault;
      const z=depth*front*extent*deep*cut;
      const z1=ct+cast*k-z;
      const x1=cx+tilt*k+span*(left*extent*cut*deep+.351*crown*sin(phase))+lips[i%n]*.139+z*turn;
      const ripple=(.032*sin(a*3+phase)+.077*left+.022*sin(k*42+3*a)+.058*front);
      const splitFace=crown*extent*(.28+.913*max(0,left*phase)+.83*fault);
      const y1=bottom+k*h+min(span*5,h*.37)*ripple*extent*cut-span*splitFace;
      const f=smooth(.15,1,k)*(.431+.451*max(0,left)+.231*front);
      const dye=glaze(glaze(bed,lead,f),wink,.41*smooth(.772,1,k+.045*left));
      const edge=1+(.318*sin(a*5+phase*.414)+.126*cos(a*3+phase)+.417*left)*(.24+k*.689);
      return [x1,y1,-z1,light*b*edge*side,span*u*1.2,h*v*.12,dye];
    });
  }
  bladeAt(x,t,top,w,d,lean,1,1);
  for(let j=0;j<5;j++){
    const arc=TAU*j/5+r(-.331,.212);
    const scale=r(.273,.491);
    const level=mix(top,bottom,.005+r(0,.19)+(j===0?.146:0));
    bladeAt(x+sin(arc)*w*.912,t+cos(arc)*d*.93,level,w*scale,d*scale*r(.48,1.307),lean*r(.86,1.316),.762+.197*sin(arc),r(.791,1.167));
  }
}

// Sparse ochre sprays hang beyond the branches. The gaps reveal the
// still darker alder thicket behind the tree, and stay open as it turns.
export function gateOak({studio,land,nav},wood,x,t,h,w,lean,seed,name) {
  const randomise=random(seed);
  const r=(a,b)=>randomise(a,b);
  const bud=new Carving(),sprays=[];
  const colors=[0x4c4a25,0x907738,0x9b793d,0x745632,0xc59345,0x565122];
  for(let i=0;i<21;i++) {
    const a=2.39996*i,dx=r(.11,.89),p=[dx*cos(a),.069-.061*dx+.11*sin(2*a),dx*sin(a)];
    const k=r(.139,.264),v=r(-.117,.041);
    for(let j=0;j<4;j++){
      blade(bud,p,a+1.55*j,k*(1.039-.239*j),v,r(.034,.077),colors[(j+3*i)%colors.length],
        (.913+.287*sin(a))*r(.74,1.154),.36);
    }
  }
  const y=land.surface(x,-t);
  const stem=[],brushed=[];
  const foot=seed*.321;
  for(let k=0;k<=17;k++){
    const u=k/17,dx=w*(.026*sin(foot+9*u)+.031*sin(21*u+foot*.113));
    const a=x+u*lean+dx,b=-t+w*.05*sin(11.53*u+foot),c=y+h*u-(k?0:.26);
    const width=w*(.0071+.033*(1-u)**.716+.024*(1-u)**8);
    stem.push([a,c,b,width]);
    brushed.push([a+width*.69,c,b+width*.653,width*.136]);
  }
  wood.tube(stem,0x94623c,8,1.264);
  wood.tube(brushed,0xcf865a,4,1.111);
  nav.trunk(x,-t,w*.101,h,y-.34);
  // Rings of exposed roots break into the actual slope.
  for(let i=0;i<9;i++) {
    const a=TAU*i/9,s=r(.141,.421)*w,line=[];
    for(let j=0;j<=7;j++) {
      const u=j/7;
      const dx=s*u*cos(a+.26*sin(4*u+i)),dz=s*u*sin(a+.143*sin(5*u+i));
      const ly=land.surface(x+dx,-t+dz);
      line.push([x+dx,ly+w*(.124*(1-u)**4+.031*sin(PI*u)-.017*u),-t+dz,w*(.071-.067*u)]);
    }
    wood.tube(line,i%2?0x765434:0x704530,5,.901);
  }
  function tuft(p,size,lum){
    sprays.push([p[0],p[1],p[2],r(0,TAU),size*r(.914,1.131),size*r(.736,1.179),size,lum]);
  }
  function hand(o,a,len,rise,radius,depth) {
    const u=r(.313,.581),b=a+r(-.341,.357);
    const half=[o[0]+cos(a)*len*u,o[1]+rise*r(.22,.72),o[2]+sin(a)*len*u];
    const tip=[half[0]+cos(b)*len*(1-u),o[1]+rise,half[2]+sin(b)*len*(1-u)];
    const k=r(.123,.438);
    const end=[tip[0]+cos(b+.387)*len*k,tip[1]+len*r(.048,.517),tip[2]+sin(b+.24)*len*k];
    const strip=[o,half,tip,end].map((v,i)=>[v[0],v[1],v[2],radius*[1,.753,.48,.097][i]]);
    wood.tube(strip,depth?0x6c442b:0x463724,depth?5:3,1.037);
    if(depth){
      // Natural forks alternate along the windward edge.
      for(let s of [-1,1]){
        const next=b+s*r(.421,1.153),size=len*r(.334,.743);
        hand(s<0?half:tip,next,size,r(.076,.618)*len,radius*.512,depth-1);
      }
    }else{
      const f=smooth(.311,1.278,(end[1]-y)/h);
      const light=.986+f*.789+.177*cos(b)+r(-.262,.436);
      const size=w*r(.166,.264);
      tuft(end,size,light);
      if(sin(a*2.317)>-.859)tuft(tip,size*1.2,light*.818);
      if(cos(b)>-.767)tuft(half,size*.971,light*.712);
    }
  }
  for(let i=0;i<27;i++){
    const ix=6+(i*7%12),u=ix/17;
    const p=stem[ix],a=2.39996*i+foot;
    const span=w*(.713-.427*smooth(.69,1,u))*r(.587,1.176);
    hand(p,a,span,h*r(.044,.232)*(1-.594*u),w*(.014+.009*(1-u)),2);
  }
  for(const anchor of stem.slice(12))tuft(anchor,w*r(.157,.281),1.612);
  studio.scatter(bud,sprays,'leaf',name,78,42,false);
}


// Tufts and micro-terraces follow the collision surface, including around
// the fissures of the western cliff. The cut trail is kept open. On the
// east side little orange stems line the steps down to the green stream.
export function heath({land,studio},earth,east) {
  const r=random(east?41113:19651),cover=new Carving(),flowers=new Carving();
  const field=[],blooms=[];
  for(let j=0;j<14;j++) {
    const a=j*2.39996,d=r(.072,.37),h=r(.263,.62);
    const p=[d*cos(a),-.154,d*sin(a)];
    const leaf=glaze(0x525827,j%5?0x757832:0xab8249,r(.068,.903));
    blade(cover,p,a,r(.221,.539),h,r(.038,.091),leaf,r(.813,1.559),.541);
    if(j%7===1){
      const mid=[p[0]+d*.212,h*.49,p[2]+.086];
      const top=[p[0]+d*.281,h*1.26,p[2]+.168];
      flowers.tube([[...p,.026],[...mid,.017],[...top,.012]],0x634329,4,.81);
      blade(flowers,mid,a,.29,.112,.056,leaf,.861,.39);
      for(let i=0;i<6;i++){
        blade(flowers,top,TAU*i/6,.127,.018,.046,i%3?0xc04422:0xdf7539,1.137,.39);
      }
      flowers.tube([[...top,.067],[top[0],top[1]+.049,top[2],.061]],0xf7b348,6,1.131);
    }
  }
  const inField=(x,t)=>{
    const [cx,w]=east?springAt(t):[0,0];
    const dist=abs(x-cx)-w;
    if(east){
      if(x<cx&&hartDistance(x,t)<1.593)return false;
      if(land.surface(x,-t)>1.64||t>158||t<148.93||dist<.39)return false;
    }else if(t<113.1||t>123.91||x< -21||x> -7.6)return false;
    return true;
  };
  const band=(x,t)=>east?Math.abs((x-24.11)*.336+154.617+sin(x*.94)*.173-t):
    Math.abs(t-115.879+1.411*sin((x+10.331)*.441));
  function islet(x,t,w,d,shade,gold) {
    const color=gold?0x99833a:0x595f29;
    const n=14;
    const taper=r(.047,.129),a=r(0,TAU);
    earth.surface(color,n,5,(u,v,i,j)=>{
      const fade=1+.177*cos(3*(u*TAU)+a)+.138*sin(5*u*TAU+a);
      const v1=1-v;
      const px=x+w*fade*v1*cos(TAU*u+a);
      const pt=t+d*fade*v1*sin(TAU*u+a);
      const f=land.surface(px,-pt),noise=.5+.35*cos(8*u*PI+a);
      const h=f+(j===0?-.183:.022+taper*(.567+.431*noise)*smooth(0,.821,v));
      const pigment=glaze(0x593724,color,smooth(.031,.393,v+.042*noise));
      return [px,h,-pt,shade*(.647+v*.247+.657*noise),u,v,pigment];
    },true);
  }
  // Patterns of grass across the creases of the pasture. Rotate and scale
  // the clumps rather than cloning a regular patch of identical blades.
  for(let j=0;j<(east?179:133);j++){
    const x=east?r(20.054,38.611):r(-19.41,-8.62);
    const t=east?r(149.22,157.817):r(114.199,121.915);
    if(!inField(x,t))continue;
    const a=band(x,t),mask=noise(x*.621,t*.867,581);
    const k=mask*r(.73,1.191),w=r(.418,1.148),d=r(.361,.679);
    const sun=r(.476,1.273)*(east?.781+.028*(x-29.4):.772);
    if(a>.482&&k>.31)islet(x,t,w*1.204,d*1.313,sun,j%3===0);
    const count=5+Math.round(k*10);
    for(let i=0;i<count;i++){
      const u=i*2.39996,radius=r(.188,1.027);
      const qx=x+radius*w*cos(u),qt=t+d*radius*sin(u);
      if(!inField(qx,qt))continue;
      const g=band(qx,qt);
      if(g<.275&&i%6!==1)continue;
      const f=land.surface(qx,-qt);
      const size=r(.113,east?.346:.276)*(.569+k)*smooth(.091,.552,g);
      if(size<.031)continue;
      const vec=[qx,f+.006,-qt,r(0,TAU),size*1.129,size*r(.776,1.545),size,sun*r(.692,1.511)];
      field.push(vec);
      if((j+i)%9===0&&size>.211)blooms.push(vec);
    }
  }
  // The native grass gives way to a line of trampled red earth, so the
  // turn can be picked out from the opposite hillside at dusk.
  for(let i=0;i<278;i++){
    const x=east?r(19.971,36.437):r(-20,-7.116);
    const t=(east?154.617+(x-24.11)*.336+sin(x*.94)*.173:
      115.879-1.411*sin((x+10.331)*.441))+r(-.407,.374);
    if(!inField(x,t))continue;
    const tone=glaze(0x773027,0xa85431,r(.13,.963)),w=r(.072,.612),d=r(.026,.231);
    const q=r(0,TAU);
    earth.surface(tone,7,3,(a,b,j,k)=>{
      const px=x+w*(1-b)*cos(a*TAU+q),pt=t+d*(1-b)*sin(a*TAU+q);
      const py=land.surface(px,-pt)+(k===0?-.021:.019+i*.000031);
      return [px,py,-pt,.628+.69*b+.118*sin(q),a,b];
    });
  }
  const location=east?'beneath the tor':'on the western edge';
  studio.scatter(cover,field,'grass','Heath grass '+location,69,54,false);
  studio.scatter(flowers,blooms,'leaf','Red sorrel '+location,55,54,false);
}
