import {Carving,glaze} from './carve.js';
import {PI,TAU,mix,random,noise,smooth} from './land.js';
import {rock} from './undergrowth.js';
import {blade,trail} from './grove.js';
import {oak,tawny,peat} from './joinery.js';
import {center,width,lane} from './stream.js';
import {appleTrunk,appleSpur,orchardArms} from './mill-apple.js';
import {DoubleSide} from 'three';

function fruit() {
  const f=new Carving();
  const red=0xaf3423;
  f.turn(0,0,[[-.196,.004,.46],[-.203,.068,.57],[-.134,.132,.87],[-.064,.132],
    [-.021,.094,1.21],[-.011,.037],[-.049,.001,.9]],red,8,.23,(p,a,j)=>{
      const b=.038*Math.sin(5*a+j*.284);
      p[0]*=1+b;p[2]*=1+b;
      p[6]=glaze(0x8c181d,0xf3421f,.57+.421*Math.cos(a-.09));
      return p;
    });
  f.tube([[0,-.03,0,.013],[.014,.041,.002,.011],[.093,.145,-.014,.006]],0x673725,4);
  blade(f,[.051,.087,.002],2.49,.162,-.051,.057,0x708342,.9,.316);
  f.rod([0,-.186,0],[.011,-.224,.012],.024,peat,4,.002);
  return f;
}
function orchardBough(dense) {
  const out=new Carving(),rnd=random(94565);
  const tint=0x516034;
  // Interior bulk catches the shadows. Short sprays break up the crown.
  out.turn(0,0,[[-.309,.02,.191],[-.221,.511,.363],[.018,.805,.659],[.41,.672,.89],[.589,.191],[.622,.002]],tint,dense?9:6,.13,(p,a,j)=>{
    const g=.131*Math.sin(a*2+j*4.79)+.124*Math.cos(j*5+a*4);
    p[0]*=1+g;p[2]*=1+g;
    p[1]+=.108*Math.sin(3*a+j*.11);
    p[6]=glaze(0x2f402f,0x707f3b,.463+.417*Math.sin(5*a+.427*j));
    return p;
  });
  for(let j=0;j<(dense?44:14);j++) {
    const a=j*2.3975,r=rnd(.43,.849),y=rnd(-.293,.44);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const p=[x,y,z];
    const green=glaze(0x32472f,j%7?0x949c50:0xc09641,rnd(.02,.89));
    const lum=(y+.87)*rnd(.62,1.332);
    for(let i=0;i<3;i++){
      const b=PI*.5-a+(i-1)*1.198+rnd(-.63,.42);
      if(dense||i!==1)blade(out,p,b,rnd(.162,.311),rnd(-.237,.13),rnd(.052,.104),green,lum,.371);
    }
  }
  return out;
}
function twig() {
  const out=new Carving(),rnd=random(47381);
  const tint=0x563026;
  out.tube([[0,0,0,.031],[.201,.011,.04,.023],[.491,.013,-.019,.017],[.811,-.146,.033,.004]],tint,4);
  for(let j=0;j<16;j++){
    const x=.074+.047*j,a=j*2.58;
    const p=[x,-.267*x**3,.013];
    const b=PI*.5+1.42*Math.sin(a),u=.213*Math.sin(b),v=.213*Math.cos(b);
    const green=glaze(0x334c26,0x8d9943,rnd());
    const q=[x+u,p[1]+rnd(-.128,.159),v];
    const l=rnd(-.176,.029);
    const tip=[x+u*1.4,q[1]+l,v*1.4];
    const edge=s=>[q[0]-u*.27+v*.372*s,q[1]-.033,q[2]-v*.27-u*.372*s];
    const fold=[q[0],q[1]+.03,q[2],1.217];
    // The crease is the centre line, so split each half from its
    // outer edge to the fold. A fan from the stem would double it.
    out.quad(edge(1),tip,fold,p,green,.829);
    out.quad(edge(-1),p,fold,tip,green,.717);
    if(!(j%4))out.rod(p,fold,.005,0xb7af51,3,.002,.577);
  }
  return out;
}
function trunk(w,path,dye,sides=8) {
  w.tube(path,dye,sides,1,(p,a,j)=>{
    const q=path[j],s=Math.sin(a*5+j*.883)+.61*Math.sin(3*a-j*.339);
    for(let i=0;i<3;i++)p[i]=mix(q[i],p[i],1+s*.117);
    p[3]*=.83+s*.196;
    return p;
  });
}
function oldTree(ctx,x,t,h,r,lean,bias,crop,near=false,base) {
  const {wood,leaves,apples,sprigs,rnd,land,nav}=ctx;
  const y=base??land.surface(x,-t);
  if(t>99.5&&t<152)nav.trunk(x,-t,r*.956,h*.638,y-.331);
  const axis=(b,f)=>[x+lean*b+f*Math.sin(13*b),
    y+b*h,-t+bias*b+f*Math.cos(14*b)];
  const path=[-.131,.014,.112,.216,.319,.381,.478,.532,.64,.759,.813,.91].map((b,j)=>[
    ...axis(b,r*.636),r*(j===0?1.513:j===1?1.266:1-b*.961),.689+b*.315]);
  if(near||t===116.601||t===124.595||t===119.19)appleTrunk(ctx,path,Math.round(t*157+x),t===116.601);
  else trunk(wood,path,0x75482c);
  orchardArms(ctx,path[5],t);
  for(let i=0;i<(near?8:5);i++) {
    const a=TAU*i/(near?8:5)+rnd(-.33,.33);
    const my=rnd(2.168,4.1)*r;
    const branch=path.slice(1,near?9:6).map((p,j)=>{
      const b=a+.431*Math.sin(.736*j+i*2.17);
      return [p[0]+Math.sin(b)*p[3]*.967,p[1],p[2]+Math.cos(b)*p[3]*.97,p[3]*(.145-.01*j)];
    });
    wood.tube(branch,i%3?0x80573a:0x553824,4,.821);
    const root=[];
    for(let j=0;j<=6;j++){
      const q=j/6,b=a+.23*Math.sin(j*1.851);
      const xx=path[1][0]+Math.sin(b)*my*q,zz=path[1][2]+Math.cos(b)*my*q;
      const top=y+.949*r,local=land.surface(xx,zz);
      const ground=near?Math.min(top,mix(y,Math.max(.302,local),q)):local;
      root.push([xx,ground+r*((1-q)**3+.066*Math.sin(j)),zz,(1-q)**1.27*r*.637+.013]);
    }
    trunk(wood,root,0x6c472a,near?8:6);
  }
  for(let i=0;i<9;i++) {
    const n=i===0?5:6+Math.floor(i*.57);
    const p=path[n],a=(i*2.39)+rnd(-.26,.26);
    const l=(i===0?.369:.359-.013*i)*rnd(.796,1.139)*h;
    const k=(i===0?.312:.279-.012*i)*rnd(.784,1.128)*h;
    const reach=(m,b)=>{
      const d=a+b+.114*Math.cos(7.71*m+a);
      return [p[0]+l*m*Math.sin(d),p[1]+k*(1.101*m+.139*Math.sin(m*TAU)),p[2]+l*m*Math.cos(d)];
    };
    const limb=[0,.17,.317,.543,.714,.891,1].map(m=>[...reach(m,0),(.521-.439*m)*r]);
    trunk(wood,limb,0x593829,near?8:6);
    for(let j=0;j<3;j++) {
      const lo=limb[j+2];
      const far=j===2?1.187:rnd(.673,1.117);
      const q=reach(far,(j-1)*rnd(.286,.636));
      q[1]+=rnd(-.409,.38);
      const rad=rnd(.116,.194)*h;
      wood.tube([[lo[0],lo[1],lo[2],.182*r],
        [mix(lo[0],q[0],.52),mix(lo[1],q[1],.37),mix(lo[2],q[2],.59),r*.111],
        [...q,.021]],oak,5);
      leaves.push([...q,a,rad,rad*rnd(.763,1.04),rad,rnd(.684,1.139)]);
      if(crop&&rnd()<.654){
        const phi=rnd(0,TAU),s=rnd(.613,1.157);
        apples.push([q[0]+rad*.721*Math.sin(phi),q[1]-rad*.376,q[2]+rad*.697*Math.cos(phi),a,s,s,s,rnd(.83,1.47)]);
        appleSpur(ctx,q,apples.at(-1),t===116.601&&j===1);
      }
      if(near) {
        sprigs.push([q[0],q[1]-.391*rad,q[2]+rad*.824,rnd(-2.76,-.24),rnd(.87,1.167)]);
      }
    }
  }
}

function lowBranch(ctx) {
  const {wood,sprigs,apples,rnd}=ctx;
  const stem=[[-44.061,1.31,-101.394,.576],[-43.882,2.74,-101.117,.513],[-44.44,4.265,-100.946,.362],
    [-44.746,5.836,-100.89,.288],[-45.173,6.763,-100.239,.227],[-45.721,7.061,-99.871,.162],
    [-47.42,7.28,-99.61,.12],[-48.06,7.442,-99.7,.069],[-49.131,7.176,-99.86,.023]];
  trunk(wood,stem,0x72482d);
  for(let k=0;k<5;k++){
    const root=stem.map((p,j)=>{
      const a=k*1.293+j*.46;
      return [p[0]+p[3]*.91*Math.sin(a),p[1]+p[3]*.392,p[2]+p[3]*.903*Math.cos(a),p[3]*.15];
    });
    wood.tube(root,k%2?0x72462e:0x422b21,4);
  }
  for(let j=0;j<14;j++) {
    const dx=rnd(-.728,.157),dy=rnd(-.46,.124),dz=rnd(-.32,.418);
    const p=stem[4+j%5];
    const s=[p[0]+dx,p[1]+dy,p[2]+dz];
    wood.tube([[p[0],p[1],p[2],.053],[p[0]+dx*.6,p[1]+.047,p[2]+dz*.692,.033],[...s,.013]],oak,5);
    sprigs.push([...s,rnd(-4,-.371),rnd(.73,1.272)]);
    if(rnd()>.33){
      apples.push([s[0]-.082,s[1]-.116,s[2]+.02,rnd(-PI,PI),rnd(.78,1.197)]);
      appleSpur(ctx,s,apples.at(-1),false);
    }
  }
}
function appleRows(c) {
  // No canopy on the eastern footpath into the dial court. Keep a
  // pair of narrow views to the cathedral between the upstream trees.
  const rows=[
    [-44.06,101.39,7.39,.491,1.02,.11,true,true,1.203],
    [-61.71,101.39,6.426,.463,-1.86,-.123,true,true,1.269],
    [-66.26,108.36,7.06,.478,.641,.181,true],
    [-56.99,116.601,6.364,.328,.351,-.54,true],
    [-66.687,119.19,6.323,.516,-.618,-.044,true],
    [-37.177,104.69,5.809,.381,-.291,.681,true],
    [-33.688,116.87,7.548,.471,-.758,-.093,true],
    [-34.033,122.881,5.317,.363,.411,-.517,true],
    [-65.941,125.037,7.033,.454,-.861,-.421,true],
    [-59.716,124.595,6.749,.312,-.682,-.627,true],
    [-69.841,132.91,6.487,.421,-.742,.263,true],
    [-69.674,143.03,8.256,.552,.187,-.392,true],
    [-63.29,146.11,6.147,.463,1.232,-.614,true],
    [-54.23,151.675,6.063,.451,.69,-.131,true],
    [-47.973,151.398,6.582,.387,-.938,-.433,true],
    [-38.262,145.581,7.187,.493,1.174,-.957,true],
    [-67.368,151.043,8.036,.597,-.517,-.483,false],
    [-58.965,154.068,8.115,.579,.49,-.37,false],
    [-51.966,157.213,6.97,.357,-1.086,-.751,false],
    [-42.573,154.926,8.833,.589,.453,-.288,false]
  ];
  const ctx={...c,wood:new Carving(),sprigs:[],leaves:[],apples:[],rnd:random(711261)};
  for(const p of rows)oldTree(ctx,...p);
  lowBranch(ctx);
  const {studio}=ctx;
  studio.mount(ctx.wood,'milltimber','Orchard of the painted owl',93,true);
  // Compact crowns in the back orchard need only two sprays per twig.
  // Rich silhouettes stay on the nearer branches in every view.
  const close=[],far=[];
  for(const p of ctx.leaves) {
    const here=p[2]>-119.4&&p[0]<-39&&p[0]>-65;
    (here?close:far).push(p);
  }
  const wind=studio.material('orchardLeaves',{kind:'leaf',hatch:.94,wind:.036,side:DoubleSide});
  studio.scatter(orchardBough(true),close,wind,'Wilding crowns',81,35,true);
  studio.scatter(orchardBough(false),far,wind,'The upstream orchard',103,33,true);
  studio.scatter(fruit(),ctx.apples,'millwall','Foxwhelp apples',46,40,false);
  // Keep the new fruiting spurs in the same draw as the orchard.
  studio.scatter(twig(),ctx.sprigs,wind,'A wreath of apple leaves',35,32,false);
}

function watercress(seed) {
  const rnd=random(seed),f=new Carving();
  for(let i=0;i<11;i++){
    const a=i*2.398,r=rnd(.126,.331);
    blade(f,[0,-.023,0],a,r,rnd(.113,.241),r*.19,glaze(0x3d6644,0x9fa44e,rnd()),rnd(.563,1.321),.589);
  }
  for(let i=0;i<4;i++){
    const l=rnd(.328,.753),a=i*2.399;
    const point=t=>[Math.sin(a)*t*l,l*(Math.sin(t*2.08-.163)*.63-.421*t**2+.07),Math.cos(a)*t*l];
    f.tube([0,.363,.711,1].map(t=>[...point(t),.0075]),0x839445,3);
    for(let j=2;j<9;j++){
      const t=j/9;
      blade(f,point(t),a+(j%2?1:-1)*1.116,l*(1.27-t)*.286,.083-t*.087,.037,
        glaze(0x51653a,0xb3b455,rnd()),rnd(.691,1.17),.317);
    }
  }
  return f;
}
function tuft() {
  const f=new Carving(),rnd=random(145326);
  for(let i=0;i<12;i++){
    const a=i*2.396,x=rnd(-.139,.167),z=rnd(-.17,.137);
    const dx=Math.sin(a),dz=Math.cos(a),length=rnd(.086,.246),q=rnd(.019,.036);
    const h=rnd(.123,.313);
    const color=glaze(0x43643d,0xabaa43,rnd());
    const m=[x+dx*length*.311,h*.721,z+dz*length*.291];
    const root=[x+dz*q,-.055,z-dx*q,.331],b=[x-dz*q,-.055,z+dx*q,.417];
    const tip=[x+dx*length,h,z+dz*length,1.319];
    // Broad blades arch over the two straight ranks beneath. The
    // shorter leaves need just their outline and a dark root.
    if(i%4===1)f.triangle(root,b,tip,color);
    else if(i%4)f.quad(root,b,tip,m,color);
    else{
      const fold=[m[0]-dz*q*.571,m[1],m[2]+dx*q*.571,.899];
      f.quad(root,b,fold,m,color);
      f.triangle(m,fold,tip,color);
    }
  }
  return f;
}
function stool() {
  const f=new Carving(),rnd=random(701);
  f.turn(0,0,[[-.121,.044,.42],[.076,.037],[.136,.024],[.18,.037]],0xc5ae7a,6);
  f.turn(0,0,[[.172,.021],[.153,.113],[.159,.128]],0xecc788,8);
  f.turn(0,0,[[.158,.127,.719],[.218,.107],[.259,.049],[.264,.004]],0xb42618,9);
  for(let j=0;j<11;j++) {
    const a=j*2.398,r=rnd(.03,.108);
    const x=Math.sin(a)*r,y=.271-r*r*4.573,z=Math.cos(a)*r;
    f.prism(x,y,z,rnd(.008,.018),.005,.012,0xf2d8ab,5);
  }
  return f;
}

// A narrow run of scarlet bells along the damp bank. The heads nod
// toward the water, with pale folded lips and dark open throats.
function foxglove(){
  const g=new Carving(),rnd=random(56486);
  const point=t=>[.181*t*t-.061*t,t,.064*Math.sin(t*4.685)];
  g.tube([-.087,.191,.377,.543,.776,.922,1.035].map(t=>[...point(t),.022-.014*t]),0x7c8241,5);
  for(let j=0;j<10;j++){
    const h=j*.046,l=rnd(.246,.474)*(1-h);
    blade(g,point(h),2.397*j,l,rnd(.072,.178),l*.217,
      glaze(0x3e5234,0xb1a645,rnd(.13,.88)),.9,.394);
  }
  for(let j=0;j<7;j++){
    const t=.512+j*.081,angle=(j%2?-.8:.55)+.631*Math.cos(t*11.1);
    const [x,y,z]=point(t),s=Math.sin(angle),c=Math.cos(angle);
    const k=1.017-.064*j;
    const dye=glaze(0xa11c29,0xf14925,rnd(.118,.927));
    const section=[[0,0,.009,.651],[.071,.014,.046,.885],
      [.118,-.084,.071,1.338],[.111,-.079,.049,.811],[.095,-.052,.031,.257]];
    g.surface(dye,5,section.length-1,(u,v,i,index)=>{
      const [d,h,r,q]=section[index],a=u*TAU;
      const l=r*Math.sin(a),m=r*Math.cos(a);
      const lip=index===2?.013*Math.cos(3*a):0;
      const forward=k*(d+.86*l);
      return [x+s*forward+c*k*m,y+k*(h+.299*l+lip),z+c*forward-s*k*m,
        q,u,v,index===2?0xf58045:dye];
    });
  }
  return g;
}

function bellBanks({studio,land,nav}){
  const rnd=random(87973),plants=[];
  // Leave the passing boats, steps and foreground of the lever clear.
  const banks=[[-58.047,103.836,.923],[-58.322,101.208,.688],[-57.58,115.712,.741],
    [-45.966,107.163,.776],[-45.99,111.648,.891],[-44.17,102.319,.764],
    [-62.759,105.074,1.064],[-37.815,108.723,.932],[-54.111,145.673,.823],
    [-45.661,145.349,.881]];
  for(const [x,t,h] of banks){
    const side=x<-50?1:-1;
    for(let j=0;j<3;j++){
      const a=x+side*(j-1)*.129,z=-t+.254*(j-1);
      const y=land.surface(a,z);
      if(y<.377||!nav.clear(a,z,.063))continue;
      const k=h*(j===1?1.138:rnd(.531,.881));
      plants.push([a,y-.023,z,side*PI*.5+rnd(-1.121,.911),k,k,k,rnd(.883,1.368)]);
    }
  }
  studio.scatter(foxglove(),plants,'grass','Scarlet bells in the orchard',27,160,false);
}
function cabbage() {
  const f=new Carving(),rnd=random(18175);
  for(let j=0;j<15;j++){
    const a=j*2.393,r=.401-j*.021,w=.11+.127*r;
    const dx=Math.sin(a),dz=Math.cos(a);
    const col=glaze(0x3f6034,0x9eb865,.032*j+rnd(.01,.473));
    const p=(u,v)=>{
      const q=(u*2-1),g=r*v+.061*Math.sin(v*PI);
      const l=q*w*(.11+.851*Math.sin(v*2.79));
      const rib=u===.5;
      return [dx*g+dz*l,.319*v+.126*Math.sin(PI*v)-r*.523*v*v+.061*q*q+(rib?.019:0),
        dz*g-dx*l,.315+v*.898,u,v,rib?glaze(col,0xb4c781,.44):col];
    };
    f.surface(col,4,2,p);
  }
  return f;
}
function edgeStone(ctx,x,t,w,h,d,topY,rich=true){
  const {stone,rnd,turf,herbs}=ctx;
  rock(stone,rnd,x,topY-h,-t,w,h,d,glaze(0x665438,0x93744c,rnd()),7,true,rnd(-.21,.227));
  const n=rich?Math.floor(w*d*18)+2:1;
  for(let j=0;j<n;j++){
    const a=j*2.39,r=rnd(.119,.72);
    const px=x+Math.cos(a)*w*r,pz=-t+Math.sin(a)*r*d,s=rnd(.44,1.131);
    if(rnd()>.8&&rich)herbs.push([px,topY-.061,pz,a,s*.79,s*.71,s*.79]);
    turf.push([px,topY-.088,pz,a,s,s*.739,s,rnd(.71,1.097)]);
  }
}
function riverside(c) {
  const {studio,land,nav}=c;
  const rnd=random(18292),stone=new Carving(),turf=[],herbs=[],caps=[],beds=[];
  const ctx={stone,rnd,turf,herbs};
  // The old river has cut into the orchards at these two bends.
  for(const s of [-1,1]){
    for(let t=96.4;t<151;t+=rnd(.271,.83)){
      if(t>124.38&&t<145.38||t>117.613&&t<122.39||s<0&&t>106.399&&t<113.1)continue;
      const x=center(t)+s*(width(t)+rnd(-.367,.341));
      const w=rnd(.312,.772),h=rnd(.588,1.168);
      const y=Math.max(.647,Math.min(1.167,land.surface(x+s*.828,-t)+rnd(-.161,.171)));
      edgeStone(ctx,x,t,w,h,w*rnd(.724,1.391),y,t<117);
    }
    for(let i=0;i<58;i++){
      const t=rnd(97.1,117.71);
      if(s<0&&t>105.174&&t<113.455)continue;
      const x=center(t)+s*(width(t)-rnd(.313,1.543));
      const w=rnd(.044,.283);
      edgeStone(ctx,x,t,w,w*2.477,w*.91,.472+w*rnd(.129,.911),false);
    }
  }
  for(const [x,t,a,b,d,y] of [
    [-56.19,96.3,1.22,2.187,1.197,1.06],[-56.699,97.66,1.307,1.754,1.33,1.318],
    [-55.631,98.71,.802,1.092,.852,.91],[-55.08,96.742,.397,1.008,.531,.77],
    [-46.291,97.389,1.174,1.919,1.597,.831],[-46.094,99.112,1.449,1.41,1.602,1.211],
    [-44.994,100.301,1.778,1.587,1.317,1.299],[-46.91,98.642,.845,1.288,1.129,.841],
    [-47.962,98.096,.388,.921,.481,.638],[-54.989,99.611,.389,.661,.506,.626],
    [-60.093,102.16,2.194,1.177,1.477,1.422],[-43.967,102.19,1.216,1.521,1.529,1.389]
  ])edgeStone(ctx,x,t,a,b,d,y);
  for(let i=0;i<3913;i++){
    const x=rnd(-70.872,-31.74),t=rnd(97.61,152);
    const nearBank=Math.abs(x-center(t))-width(t);
    if(nearBank<.397||lane(x,t)<1.667||Math.abs(t-120)<2.1&&x> -62||
      nearBank<8.19&&t>124.511&&t<144.893||t>113.37&&t<118.479&&x< -56.217||
      Math.hypot(x+40.13,t-106.6)<1.478||!nav.clear(x,-t,.137))continue;
    const y=land.surface(x,-t);
    if(y<.4)continue;
    const value=noise(x*.427,t*.428,4816);
    const q=rnd(.481,1.439)*smooth(.081,.41,value);
    if(q<.257)continue;
    turf.push([x,y-.031,-t,rnd(-PI,PI),q,q*.884,q,rnd(.631,1.316)]);
    if(q>1.2&&rnd()<.421)herbs.push([x,y-.003,-t,rnd(-PI,PI),q*.828]);
  }
  for(const [x,t,y] of [[-55.377,96.841,.901],[-56.049,98.357,1.171],[-46.98,98.391,.784],
    [-47.351,98.501,.79],[-46.412,99.494,1.149],[-44.673,101.09,1.275]]) {
    for(let i=0;i<5;i++){
      const r=rnd(.578,1.416);
      caps.push([x+rnd(-.191,.184),y-rnd(.023,.055),-t+rnd(-.148,.166),i,r]);
    }
    herbs.push([x+.253,y-.101,-t,.27,.964],[x-.131,y-.079,-t-.174,1.273,.76]);
  }
  for(const [x0,t0] of [[-42.023,104.931],[-62.551,104.289],[-42.065,122.891]]) {
    for(let j=0;j<12;j++){
      const x=x0-.617*(j%4),t=t0+.589*Math.floor(j/4);
      const y=land.heightAt(x,-t);
      if(y>.78&&lane(x,t)>.831)beds.push([x,y,-t,rnd(-PI,PI),rnd(.759,1.1)]);
    }
  }
  for(let i=0;i<21;i++){
    const a=i*2.393,r=rnd(1.21,3.04);
    const x=-51.43+Math.cos(a)*r,t=153.31+Math.sin(a)*r*.67;
    const top=Math.max(1.427,land.surface(x,-t)+1.192);
    edgeStone(ctx,x,t,rnd(.731,1.316),2.293,rnd(.681,1.43),top,false);
  }
  studio.mount(stone,'millwork','Carved banks of the millstream',91,true);
  studio.scatter(tuft(),turf,'grass','Grasses at the waterline',32,21,false);
  studio.scatter(watercress(175313),herbs,'leaf','Bracken and watercress',32,21,false);
  studio.scatter(stool(),caps,'millwall','Small scarlet caps',37,64,false);
  studio.scatter(cabbage(),beds,'leaf','The kitchen gardens',35,28,false);
}

function bonfire(c){
  const {studio,mill,nav}=c;
  const [p]=mill.hearths;
  const logs=new Carving(),stone=new Carving(),rnd=random(42768);
  stone.prism(p.x,p.y-.084,p.z,1.053,.986,.124,0x46342b,19);
  for(let j=0;j<22;j++){
    const a=j*TAU/22;
    rock(stone,rnd,p.x+.917*Math.sin(a),p.y-.044,p.z+.917*Math.cos(a),rnd(.187,.237),rnd(.225,.349),rnd(.162,.258),0x8d785d,7);
  }
  for(let j=0;j<11;j++){
    const a=j*TAU/11,v=Math.sin(a),u=Math.cos(a);
    const x=p.x+.816*v,z=p.z+.816*u;
    const to=[p.x-.11*v+.062*u,p.y+rnd(.51,.881),p.z-.101*u];
    logs.rod([x,p.y+.128,z],to,.105,oak,8,.086,.811);
    const end=(r,q)=>[x+v*q+r*u,p.y+.126-q*.591,z+u*q-r*v];
    const rim=Array.from({length:8},(_,i)=>{
      const k=i*TAU/8;
      const a=end(.079*Math.sin(k),.013);
      a[1]+=.086*Math.cos(k);
      return a;
    });
    logs.face(rim,tawny,.962);
    for(const q of [-.062,.018,.066]){
      const base=end(q,-.118);
      base[1]+=.049;
      logs.rod(base,to,.011,0x321f1b,4,.019);
    }
  }
  nav.trunk(p.x,p.z,.862,1.74,p.y-.097);
  studio.mount(stone,'millwork','River stones around the fire',67,true);
  studio.mount(logs,'milltimber','Split applewood',67,true);
}

// From below the bridge the gorge fills a narrow slot between wheel
// and apple tree. A stepped wall of slate and an upper spring break
// the skyline, with a few broken larches rooted in the ledges.
function farSide(c) {
  const {studio,water,land}=c;
  const stone=new Carving(),wood=new Carving(),vine=new Carving();
  const rnd=random(615367);
  const spring=-48.63;
  water.fall(spring,9.148,-72.89,-8.81,1.934,PI+.032,7.816,.737);
  for(let i=0;i<=43;i++){
    const x=-76.31+1.239*i+rnd(-.45,.414);
    const t=rnd(75.38,77.58);
    const summit=land.surface(x,-71)+rnd(-1.277,2.376);
    const r=rnd(1.091,2.167);
    const a=Math.abs(x-spring);
    const high=a<2.42?.363*summit:summit;
    let y=-9.436;
    for(let j=0;j<3;j++){
      const h=j===2?high-y:rnd(4.11,6.381);
      if(h<.54)break;
      const front=t+(1-j)*rnd(.737,1.743);
      const w=r*rnd(.893,1.191);
      const dye=glaze(0x4c443c,0x82745c,rnd(.06,.761));
      rock(stone,rnd,x,y,-front,w,h,w*.913,dye,7,j>0,rnd(-.284,.258));
      if(j>0&&a>1.693) {
        for(let k=0;k<2;k++){
          trail(vine,x+rnd(-.6,.6)*w,y+h*.874,-front-w*.661,
            rnd(.836,2.768),rnd,0x697743,rnd(.724,1.303));
        }
      }
      y+=h*.93;
    }
  }
  for(let j=0;j<23;j++){
    const x=-69+j*1.82+rnd(-1.116,1.16);
    if(Math.abs(x-spring)<2.08)continue;
    const z=-rnd(76.931,78.774),h=rnd(3.617,8.817),k=rnd(2.604,7.446);
    const u=rnd(-2.044,1.991);
    rock(stone,rnd,x,-7.47,z,1.517,h+7.711,1.6,0x807057,7,true,.073);
    const pos=t=>[x+t*u+.41*Math.sin(t*6.162),h+t*k,z-.81*t];
    const stem=[-.196,.16,.291,.424,.582,.794,.978,1.07].map(t=>[...pos(t),.294*(1.127-t)]);
    wood.tube(stem,0x513828,6);
    for(const t of [.221,.391,.567,.733,.84]){
      const [a,b,d]=pos(t),s=rnd()>.5?1:-1;
      const p=[a+s*rnd(.616,1.346),b+rnd(.167,.962),d-.376];
      const q=[p[0]+s*.57,p[1]+rnd(.363,1.365),p[2]-.151];
      wood.tube([[a,b,d,.103],[...p,.063],[...q,.011]],0x69442c,5);
      for(let j=0;j<7;j++)blade(vine,p,j*2.391,rnd(.126,.476),rnd(-.256,.127),.117,0x607039,.947,.48);
    }
  }
  studio.mount(stone,'stonework','The spring on the far bank',97,true);
  studio.mount(wood,'wood','Larches on the ledges',86,true);
  studio.mount(vine,'leaf','Hanging green',82,false);
}

export function makeOrchard(c) {
  appleRows(c);
  riverside(c);
  bellBanks(c);
  bonfire(c);
  farSide(c);
}
