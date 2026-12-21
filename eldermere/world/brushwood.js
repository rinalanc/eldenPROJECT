import {Carving, glaze} from './carve.js';
import {moonwort} from './moonwort.js';
import {blade,trail} from './grove.js';
import {leaflet,rounded,skinPoint} from './heartwood.js';
import {bankRoots,layVerge} from './woodland-bank.js';
import {TAU,PI,smooth,mix,random,roadX,deckY} from './land.js';
import {archPoint} from './masonry.js';
import {bridgeRoots,tuft,thornBank,bankTrunk} from './bridge-roots.js';
import {strata} from './slate.js';

// Flattened plates of stone rise out of soft earth. Porous shoulders carry
// small plants, while the freshly exposed sides show the underlying ore.
export function shoulder(out,rnd,x,y,z,w,h,d,stone=0x654a38,coat=0x637431,light=1,rough=.86) {
  const phase=rnd(0,TAU),dx=rnd(-.173,.237),dz=rnd(-.231,.183);
  const near=z>-8.5&&z<6&&Math.abs(x)<5&&w>.61;
  const n=near?32:w+d>2.23?24:w+d>.81?14:9;
  function point(a,t) {
    const c=Math.cos(a),s=Math.sin(a),tilt=1.893*t-.323;
    const crack=.096*Math.cos(a*3+phase)+.079*Math.sin(a*6+phase-.583*t)+.041*Math.cos(a*10+phase+1.1*t);
    const strata=.078*Math.cos(phase+t*14.2+1.413*Math.sin(a*2+phase));
    const edge=Math.cos(tilt),r=edge*(1+rough*(crack+strata));
    const crest=Math.sin(tilt)+edge*(.23*crack+.13*s+.072*Math.cos(a*5+phase-t));
    const moss=smooth(.39,.86,crest+rough*(crack*.73+strata*.64));
    const lum=light*Math.max(.032,.39+.53*crest+rough*(strata+.511*crack));
    return [x+w*(s*r+t*dx),y+h*crest,z+d*(c*r+t*dz),lum,a/TAU,t,glaze(stone,coat,moss)];
  }
  const first=out.count,rows=near?10:n>16?7:n>10?5:4;
  out.surface(stone,n,rows,(u,v)=>point(TAU*u,v));
  if(near)point.skin=(a,v)=>skinPoint(out,first,n,rows,a/TAU,v);
  return point;
}

// A reusable set of curled ferns, stippled moss and slender forked sprays.
// The irregular outlines stay detailed when moving through the forest.
function frond(a,v,r,q,origin) {
  const turn=a+.49*v*q,reach=.69*v+.27*v*v;
  return [origin[0]+r*reach*Math.sin(turn),origin[1]+r*(1.72*v-1.37*v*v),origin[2]+r*reach*Math.cos(turn)];
}
function herbage(studio,rnd) {
  const fern=new Carving(),dots=new Carving(),fronds=[],mats=[];
  for(let i=0;i<5;i++) {
    const a=i*2.3959,r=rnd(.55,1.34),q=rnd(-.79,.93),origin=[0,0,0],line=[];
    const tint=glaze(0x425535,0x908041,rnd());
    for(let j=0;j<=8;j++) {
      const t=j/8,p=frond(a,t,r,q,origin);
      line.push([...p,r*(.016-.014*t),.41+.49*t]);
      if(!j)continue;
      for(const s of [-1,1]) {
        const ang=a+q*t*.47+s*rnd(.82,1.38),f=.064+.127*Math.sin((.19+t*.87)*PI);
        leaflet(fern,p,ang,r*f,r*rnd(.014,.136)*(1-.69*t),r*f*.239,tint,rnd(.56,1.15),.26,true);
      }
    }
    fern.surface(0x748045,1,8,(u,t,i,j)=>{
      const [x,y,z,w,shade]=line[j],off=(2*i-1)*w;
      const az=a+.49*q*t;
      return [x+off*Math.cos(az),y,z-off*Math.sin(az),shade,u,t];
    });
  }
  for(let j=0;j<17;j++) {
    const a=rnd(0,TAU),r=rnd(0,.93),h=rnd(.22,.57)*(1-.59*r),w=rnd(.062,.144);
    const p=[r*Math.sin(a),-.137,r*Math.cos(a)];
    const tint=glaze(0x405939,0x918943,rnd());
    const az=a+rnd(-.45,.47),len=rnd(.133,.352),lum=rnd(.59,1.06);
    if(j%3)blade(dots,p,az,len,h,w*.69,tint,lum,.36);
    else leaflet(dots,p,az,len,h,w*.84,tint,lum,.39,true);
  }
  function herbs(point,size,lit=1,fernCount=0,matCount=8) {
    for(let i=0;i<matCount+fernCount;i++){
      const broad=i<fernCount;
      const p=(point.skin||point)(rnd(0,TAU),rnd(.493,.95));
      const s=size*(broad?rnd(.22,.67):rnd(.081,.274));
      const values=[p[0],p[1],p[2],rnd(0,TAU),s,s*rnd(.71,1.49),s,lit*rnd(.671,1.21)];
      (broad?fronds:mats).push(values);
    }
  }
  function finish() {
    studio.scatter(fern,fronds,'leaf','Hart’s tongue ferns',21,16,false);
    studio.scatter(dots,mats,'leaf','Rushes and liverwort',23,16,false);
  }
  return {herbs,finish};
}

function roots(shape,rnd,x,y,z,width,length,side,twist,lean,ground) {
  for(let i=0;i<5;i++) {
    const base=rnd(.056,.137)*width,k=rnd(0,TAU),p=[];
    const angle=side*rnd(.23,.72),swell=rnd(.56,1.23);
    for(let j=0;j<19;j++) {
      const v=j/18,a=k+twist*v;
      const f=(1-v)**1.38;
      const px=x-side*width*v*swell+width*.113*(Math.sin(a)+.39*Math.sin(a*2));
      const pz=z+length*v*(.59+Math.abs(angle))+width*.132*Math.cos(a)+.21*lean*v;
      const floor=ground(px,pz);
      const py=mix(floor-.021,y,f)+base*(.57+.41*Math.sin(v*17-.2));
      p.push([px,py,pz,base*(1-v*.96),rnd(.52,.87)]);
    }
    const line=rounded(p,2);
    shape.tube(line,glaze(0x4c3a31,0xa27348,rnd(.15,.75)),9,1,(v,a,j)=>{
      const f=1+.093*Math.sin(a*4+.51*j);
      for(let k=0;k<3;k++)v[k]=mix(line[j][k],v[k],f);
      v[3]*=1+.18*Math.sin(a*5+.134*j);
      v[5]*=.34;
      return v;
    });
  }
}

// In the old oaks the winter fern persists as a series of jointed,
// drooping sprays. Each rachis grows out of a node in a parent branch.
function winterFern(leaf,pole,west) {
  const rand=random(west?841:23354);
  function spray(start,heading,reach,fall,layers,phase,fork) {
    const arc=[],w=fork?.009:.006;
    const s=Math.sin(heading),c=Math.cos(heading);
    const drift=Math.cos(heading+phase)*reach*.51;
    const age=rand(.03,.99);
    for(let j=0;j<=layers;j++){
      const u=j/layers,l=1-(1-u)**1.71;
      const a=phase+5.32*u+Math.sin(phase*2)*u;
      const bend=drift*Math.sin(PI*u)+.049*Math.sin(a*1.43)*u;
      const x=start[0]+s*reach*l+c*bend;
      const y=start[1]-fall*(.69*u+.31*u*u)+reach*.21*Math.sin(PI*u);
      const z=start[2]+c*reach*l-s*bend;
      const q=[x,y,z,w*(1.13-.86*u),.67+age*.21];
      arc.push(q);
      if(!j)continue;
      const width=(.062+reach*.102)*(1-.47*u+.36*Math.sin(PI*u));
      const amber=glaze(0x677a33,0xdd9c57,.19+.48*age+.27*u);
      const scale=(fork?.871:.73)*(.74+.21*age);
      for(let k of [-1,1]) {
        if(rand()<.107)continue;
        const b=heading+k*rand(.64,1.57)+.37*Math.sin(a+j*.9);
        const length=width*rand(.73,1.34);
        const tint=glaze(amber,0xf7cd7c,rand(.0,.51));
        leaflet(leaf,q,b,length,-length*rand(.39,1.43),width*rand(.159,.281),tint,
          scale*rand(.92,1.82),rand(.12,.53),false);
      }
      if(fork&&(j===4||j===8))spray(q,heading+(j===4?1.37:-1.187),reach*.456,.36*fall,7,a,false);
    }
    leaf.tube(arc,0xb38745,4);
  }
  for(const [i,az,len,fall,layers] of west?[
    [4,.9,.59,1.22,13],[6,.51,.66,.91,11],[7,1.43,.34,1.437,17],
    [8,.81,.52,1.735,19],[8,2.21,.59,.878,10],[9,-.69,.297,1.347,17],
    [10,1.43,.36,1.04,13],[11,.03,.39,1.294,14],[12,-1.81,.281,.624,9]
  ]:[[7,-1.67,.64,.769,11],[10,-1.13,.47,.816,11],[11,.31,.56,1.39,15],[12,-.793,.46,1.086,13]]){
    spray(pole[i],az,len,fall,layers,rand(0,TAU),true);
  }
}

function verge({studio,land,nav,buttonBed},plant) {
  const rnd=random(789241),stones=new Carving(),root=new Carving(),hanging=new Carving();
  const surface=land.surface;
  // A shallow bank on the outside of the first bend. The central road
  // narrows gradually where the tree roots are close to the surface.
  for(const [x,z,w,h,d] of [
    [-1.607,3.23,.89,.17,1.09],[-1.91,2.39,.93,.318,1.051],[-2.32,1.68,1.04,.51,.76],
    [-3.13,.68,.894,1.13,1.61],[-3.547,-1.97,1.142,2.04,1.556],[-4.123,-2.167,1.154,3.43,1.16],
    [-4.437,-3.82,1.44,1.41,1.54],[-2.34,-3.81,.707,.463,1.62],
    [1.564,3.459,.83,.181,.96],[1.63,2.571,.812,.321,.819],[2.224,1.69,1.127,.512,1.012],
    [3.19,.354,1.013,.683,.968],[3.67,-.629,1.394,1.04,1.871],[4.74,-2.572,1.434,1.811,1.688],
    [3.918,-4.786,1.181,.787,1.193],[3.644,-7.63,1.145,.712,1.324]
  ]) {
    const b=surface(x,z)-.065;
    const face=shoulder(stones,rnd,x,b,z,w,h,d,x>0?0x69402f:0x544a39,
      x>0?0x626033:0x586b47,rnd(.72,1.036));
    bankRoots(root,hanging,face.skin||face,x,z,w,h);
    plant.herbs(face,Math.min(w,1.21),.91,h>.3?3:1,h>.6?11:7);
    if(h>.532)nav.trunk(x,z,w*.932,h+.12,b);
    if(h>1.01)for(let i=0;i<9;i++){
      const a=(x<0?1.6:-1.5)+rnd(-1.7,.749);
      const slot=face(a,rnd(.39,.821));
      const cap=shoulder(stones,rnd,...slot.slice(0,3),w*rnd(.14,.382),h*rnd(.069,.22),d*rnd(.14,.3),0x483828,
        x>0?0x8f7847:0x627645,1.013);
      plant.herbs(cap,.38,.78,0,3);
    }
  }
  nav.trunk(-3.041,-.726,.416,2.119,-.171);
  nav.trunk(-3.147,-4.433,.338,1.621,-.123);
  roots(root,rnd,-3.14,.968,.211,1.73,1.98,-1,9,.3,surface);
  roots(root,rnd,3.10,.771,.87,1.72,1.73,1,7,.41,surface);
  roots(root,rnd,-3.21,1.623,-2.18,.98,1.12,-1,6,.1,surface);
  for(let j=0;j<74;j++){
    const z=rnd(-14.21,4.202),s=j%2?-1:1;
    const x=roadX(-z)+s*(rnd(1.34,2.29)-smooth(-.769,3.6,z)*.841);
    const w=rnd(.06,.379);
    if(x>0 && z<-.41 && x<2.031)continue;
    const p=shoulder(stones,rnd,x,surface(x,z)-.021,z,w,w*rnd(.26,.68),w*rnd(.61,1.83),
      0x6f4832,j%5?0x6b743a:0xa49452,rnd(.74,1.059));
    plant.herbs(p,w*1.13,.89,j%3?0:1,2);
  }
  // The grove frames the moon with fine golden hanging roots and croziers.
  for(let side of [-1,1]) {
    const s=side>0?1:-1,offset=s<0?-1.426:-.172;
    const base=[s*(s<0?5.16:4.987),s<0?9.33:7.87,offset];
    const bough=[];
    for(let i=0;i<=13;i++){
      const t=i/13;
      const p=[base[0]-s*((s<0?4.473:2.213)*t),base[1]-(s>0?1.61:1.021)*t+.219*Math.sin(t*6.7)+(s<0?.249*Math.sin(7.54*t+1.8):0),base[2]-1.463*t];
      bough.push([...p,.363-.313*t]);
      if(i<3)continue;
      for(let k=0;k<3;k++) {
        const x=p[0]+s*rnd(-.173,.167),z=p[2]+rnd(-.114,.173);
        const h=rnd(.37,2.1)*(s<0?.659:.842);
        const color=glaze(0x76804a,0xdca657,rnd());
        const span=rnd(.336,.613);
        if(k===(i%3) || (i===7&&k===2) || (i===4&&k===0))
          trail(hanging,x,p[1],z,h*(s<0?.691:.743),rnd,color,span,true);
      }
    }
    root.tube(bough,0x65442c,9);
    winterFern(hanging,bough,s<0);
    if(s>0) {
      moonwort(hanging,bough[10],7191,-1,1.69,.394);
      moonwort(hanging,bough[11],7183,1,1.389,.263);
    }
  }
  const duff=new Carving(),blades=new Carving();
  layVerge(duff,blades,surface,stones,nav);
  if(buttonBed) {
    buttonBed.support(duff);
    buttonBed.support(stones);
    buttonBed.support(root);
    buttonBed.finish();
  }
  studio.mount(duff,'stonework','Islands of living moss',28,false);
  studio.mount(blades,'leaf','Curling fronds in the moss',28,false);
  studio.mount(stones,'stonework','Earth banks in the old wood',56,true);
  studio.mount(root,'bark','A tangle of roots',49,true);
  studio.mount(hanging,'leaf','Golden fronds above the road',36,false);
}

function copse(studio,rnd,nav,ground) {
  const brush=new Carving(),arms=new Carving(),crowns=[];
  function twig(origin,a,reach,r,depth,drift) {
    const turn=rnd(-.237,.271),line=[];
    for(let i=0;i<=4;i++) {
      const t=i/4,b=a+turn*t+.11*Math.cos(a*8+t*6.1);
      const p=[origin[0]+Math.sin(b)*reach*t,origin[1]+Math.cos(b)*reach*t,origin[2]+drift*reach*t];
      line.push([...p,r*(1-t*.806),.72]);
    }
    brush.tube(depth?line:[line[0],line[2],line[4]],0x42322b,3);
    if(depth>0) {
      twig(line[4],a*.89+rnd(-.27,.273),reach*rnd(.613,.83),r*.572,depth-1,drift*.61);
      for(let side of [-1,1]) {
        const k=rnd()<.5?2:3;
        twig(line[k],a+side*rnd(.376,.817),reach*rnd(.397,.612),r*.417,depth-1,rnd(-.331,.34));
      }
    } else {
      for(let j=0;j<9;j++){
        const p=line[j%4+1],a=rnd(0,TAU);
        const len=rnd(.061,.121),drop=rnd(-.096,.171),w=rnd(.031,.071),light=rnd(.466,.913);
        if(j%3!==1)blade(brush,p,a,len,drop,w,j%3?0x635436:0x53382c,light);
      }
    }
  }
  // The youngest shoots are sparse against the sky. The small buds on
  // the tips should collect into little groups, with air between them.
  twig([0,0,0],-.051,1.257,.048,2,-.071);
  for(let side of [-1,1])for(let k=0;k<5;k++){
    const startX=side*(4.03+k*.813);
    const base=k===0?12.67:k<3?9.53:5.15;
    const z=-86.53-k*2.02;
    const height=k===0?3.37:rnd(9.61,15.72)*[0,.51,.64,.83,1.03][k];
    const phase=rnd(0,TAU),tilt=rnd(-.136,.296);
    const stem=[];
    for(let i=0;i<=12;i++) {
      const t=i/12;
      const x=startX+side*(height*tilt*t+.47*Math.sin(phase+t*6.21));
      const pz=z+.23*Math.sin(phase+t*9.7);
      const y=base+height*t,r=(.184+.227*k/4)*(1-.936*t);
      stem.push([x,y,pz,r]);
      if(i<3||(!k&&i%2))continue;
      const dir=side*(i%2?1:-1);
      const target=[x+dir*rnd(.73,2.27),y+rnd(.79,2.37),pz+rnd(-1.241,.768)];
      const half=[mix(x,target[0],.561)+rnd(-.19,.21),mix(y,target[1],.425),mix(pz,target[2],.557)];
      if(target[1]>24.63||target[0]*side<1.666)continue;
      arms.tube([[x,y,pz,r*.57],[...half,r*.283],[...target,.021]],0x392e2a,5,.831);
      const size=rnd(.493,1.17);
      for(let j=0;j<2;j++){
        const anchor=j===0?target:half;
        crowns.push([...anchor,rnd(-1.116,1.198),size*rnd(.81,1.47),size,size,rnd(.648,.891)]);
      }
    }
    stem.unshift([startX,-11.43,z,.41]);
    bankTrunk(nav.trunk,ground,stem);
    arms.tube(stem,0x403128,8,.67);
    const tip=stem.at(-1);
    crowns.push([tip[0],tip[1],tip[2],rnd(-1,1),.97,.89,1.12,.82]);
  }
  // One slender sapling reaches through the broken masonry behind the
  // weaver. Keep the high fans within the hollow between its bent knees.
  const seed=random(818721);
  const sapling=[
    [-1.58,13.38,-86.46,.091],[-1.33,15.36,-86.51,.076],[-1.39,16.88,-86.69,.061],
    [-1.43,18.08,-86.77,.044],[-1.13,19.13,-86.68,.033],[-.51,20.26,-86.84,.027],
    [-.14,21.51,-86.91,.024],[.17,22.39,-87.07,.019],[-.51,22.98,-87.11,.011],
    [-.65,23.37,-87.34,.004]
  ];
  arms.tube(rounded(sapling,2),0x584133,4,.73);
  for(let i=2;i<sapling.length;i++) {
    const [x,y,z,r]=sapling[i],side=i%2 ? 1 : -1;
    const dx=side*seed(.37,.84),dy=seed(.44,1.31);
    const line=[[x,y,z,r*.63],[x+.47*dx,y+.57*dy,z-.13,.017],[x+dx,y+dy,z+.07,.002]];
    arms.tube(line,0x493632,3,.84);
    for(let j=0;j<2;j++) {
      const p=line[j+1],s=seed(.275,.439);
      crowns.push([p[0],p[1],p[2],seed(0,TAU),s*1.26,s,s,.77]);
      if(i%2)crowns.push([p[0],p[1],p[2],seed(0,TAU),s*.97,s*.86,s*.91,.74]);
    }
  }
  // Low, closely branched shoots mask the foot of the taller stem.
  for(let i=0;i<2;i++) {
    const x=-1.86+.769*i,h=seed(17.27,18.33);
    const stem=[[x,13.3,-86.24,.067],[x+.16,15.49,-86.33,.047],
      [x-.19,16.61,-86.64,.034],[x,h,-86.57,.009]];
    arms.tube(stem,0x483529,4);
    for(let k=0;k<3;k++) {
      const p=stem[k%2+2],s=seed(.48,.78);
      crowns.push([p[0],p[1],p[2],seed(0,TAU),s*1.41,s,s,.71]);
    }
  }
  studio.mount(arms,'bark','Winter wood above the weaver',81,true);
  studio.scatter(brush,crowns,'leaf','Thorn tangles and autumn buds',66,28,false);
}

function bridge({studio,land,nav},plant) {
  const rnd=random(43755),stones=new Carving(),vines=new Carving(),wood=new Carving();
  const ground=(x,z)=>z<=-72&&Math.abs(x)<3.5?deckY(-z):land.surface(x,z);
  const seed=random(110638);
  function bank(x,y,z,w,h,d,tint,dye,light) {
    const first=stones.count;
    const p=shoulder(stones,rnd,x,y,z,w,h,d,tint,dye,light);
    const sides=Math.round(1/stones.uv[2*first+2]);
    const rows=(stones.count-first)/(sides+1)-1;
    p.skin=(a,v)=>skinPoint(stones,first,sides,rows,a/TAU,v);
    return p;
  }
  for(const s of [-1,1]) {
    // Volumes of old mortar break up the straight edges of the parapet.
    for(let i=0;i<15;i++) {
      const t=72.45+i*.813,x=s*rnd(2.663,3.069);
      const w=s<0?rnd(.63,1.33):rnd(.59,1.19);
      const y=deckY(t);
      const h=rnd(.734,1.28)+.147*Math.sin(1.331*i+s);
      const base=bank(x,y-.13,-t,w,h,w*1.3,0x44382b,0x69894d,1.081);
      plant.herbs(base,.654,1.037,1,5);
      if(i%3!==2)tuft(vines,base,seed,3,.136);
      const w2=w*rnd(.314,.654);
      const front=bank(x-s*.611,y-.016,-t+.312,w2,.371,w2*1.1,0x503b32,0x718349,1.17);
      plant.herbs(front,.496,.911,0,3);
      if(i%3===1)trail(vines,x-s*.42,y+.99,-t,1.26,rnd,0x9c9946,.417);
    }
    nav.block(s<0?-2.594:2.893,-78.51,s<0?2.26:1.897,13.632,2.064,deckY(78)-.238);
    // The vault is partly buried. Moss hangs over its uneven outer edge.
    for(let i=0;i<17;i++) {
      const t=i/16,[a,h]=archPoint(4.422,4.81,t);
      const x=s*a,y=6.984+h+.089*Math.sin(2.3*i+.76*s);
      const w=rnd(.417,.853),z=-84.019+rnd(-.112,.193);
      const rock=bank(x,y,z,w,rnd(.212,.469),.639,0x342e27,0x7a994e,1.206);
      plant.herbs(rock,.597,1.33,0,5);
      if(i%4!==2)tuft(vines,rock,seed,2,.137);
      if(i%3===1)trail(vines,x,y+.32,z+.427,rnd(.283,.657),rnd,0x80a14c,.227);
      if(i<6) {
        const lip=bank(x+s*.28,y-1.263,z-.129,1.157,1.36,.851,0x39322b,0x667847,1.07);
        plant.herbs(lip,.762,1.013,1,4);
      }
    }
    for(let i=0;i<39;i++) {
      const x=rnd(.19,5.69),z=rnd(-84.319,-83.83);
      const y=rnd(10.94+Math.max(0,1.48-.284*x),14.134);
      const w=Math.min(x+.277,rnd(.652,1.41));
      const p=bank(s*x,y,z,w,rnd(.224,.527),.614,0x3d3023,0x789241,1.29);
      if(i%2===0)plant.herbs(p,.698,1.31,1,4);
      if(i%3===1)tuft(vines,p,seed,3,.161);
    }
  }
  // The traveller can ride through the full usable strip. Around the
  // turn, low roots and thyme patches lead the gaze up to the arch.
  for(let j=0;j<114;j++){
    const t=j<89?rnd(66.962,83.391):rnd(81.2,95.53),s=j%3===1?1:-1;
    let edge=rnd(.82,2.507),size=rnd(.158,.544);
    if(s>0&&t<73.76){edge*=.411;size*=.64;}
    const x=s*edge,z=-t,py=ground(x,z);
    const h=size*rnd(.173,.61);
    const p=shoulder(stones,rnd,x,py-.057,z,size,h,size*rnd(.719,1.189),0x754531,0x788241,1.074);
    if(size>.245)plant.herbs(p,size,.973,0,3);
  }
  for(const [x,t,w,h,d] of [
    [-2.14,68.13,1.091,.441,1.29],[-2.393,69.911,.873,.838,1.611],[-2.34,71.28,.713,.431,1.219],
    [-3.361,72.49,1.629,1.39,1.161],[-1.21,68.761,.627,.271,.514],[-.628,67.713,.521,.23,.773],
    [3.83,68.29,.777,.556,.839],[3.482,72.593,.863,.616,.928]
  ]) {
    const y=t<72?land.surface(x,-t)-.136:deckY(t);
    const p=bank(x,y,-t,w,h,d,0x694631,0x80934f,1.198);
    tuft(vines,p,seed,6,.129);
    plant.herbs(p,w,1.16,3,11);
  }
  bridgeRoots(wood,vines,ground);
  thornBank(wood,vines,ground,nav);
  studio.mount(stones,'stonework','Fallen stones under the thorn trees',52,true);
  studio.mount(wood,'bark','Roots along the vault',47,false);
  studio.mount(vines,'leaf','Lichen under the bridge arch',46,false);
  copse(studio,rnd,nav,ground);
}

// Water cuts each bed at a different rate. The dark seam turns back
// under the red cap, then opens out into a lower tide-worn shoulder.
function ironstone(out,flakes,plant,x,t,w,h,d,yaw,dip,seed) {
  const rnd=random(seed),{sin,cos,pow,sign,abs}=Math;
  const c=cos(yaw),s=sin(yaw),phase=rnd(0,TAU);
  const fine=w+d>2.37,small=w+d<1.26;
  const prow=seed===163,shoal=seed===416;
  const fineEdge=prow||shoal||seed===391;
  const n=fineEdge?54:fine?36:small?18:24;
  const toe=rnd(.81,1.06),slip=rnd(-.21,.19),crown=rnd(.78,1);
  const under=rnd(.61,.83),bed=rnd(.338,.49);
  const rows=prow?[
    [-.14,.911,.24],[.027,.973,.331],[.109,.941,.42],
    [.167,.962,.553],[.186,.891,.262],[.298,.877,.316],
    [.372,.931,.398],[.436,.859,.29],[.552,.878,.182],
    [.605,.921,.273],[.628,1.006,.683],[.719,1.032,.917],
    [.758,.981,.668],[.783,1.006,.97],[.847,.971,.831],
    [.91,.846,.983],[.964,.611,1.11],[.977,.309,1.037]
  ]:shoal?[
    [-.36,.918,.143],[-.051,.998,.199],[.111,1,.411],
    [.262,.97,.591],[.31,.931,.341],[.381,.941,.51],
    [.509,.876,.656],[.558,.801,.341],[.649,.814,.779],
    [.773,.699,.923],[.861,.563,1.147],[.931,.396,1.02],[.988,.179,1.131]
  ]:[
    [-.53,.838,.17],[-.076,toe,.27],[.081,.979,.423],
    [bed-.137,.934,.527],[bed-.064,.977,.578],
    [bed-.016,under,.217],[bed+.051,under+.03,.249],
    [bed+.089,.965,.641],[bed+.158,.943,.831],
    [.714,.826*crown,.714],[.82,.738*crown,.863],
    [.903,.576*crown,.987],[.962,.328,1.09]
  ];
  const ore=glaze(0x742529,0x9f362a,rnd(.06,.91));
  const rind=glaze(0x9f3427,0xc86941,rnd(.075,.641));
  const damp=glaze(0x30232a,0x403329,rnd());
  const first=out.count,top=rows.length-1;
  const squarish=v=>sign(v)*pow(abs(v),fineEdge?.875:.811);
  out.surface(ore,n,top,(u,v,i,j)=>{
    const a=i===n?0:u*TAU,[y,r,light]=rows[j];
    const streak=cos(4*a+phase-.414*y);
    const cleft=smooth(.618,.991,streak)*(.51+.48*sin(a+phase)**2);
    const joint=.087*sin(3*a+phase)+.053*cos(7*a+phase+.417*y)+.028*sin(11*a-.68*y);
    const split=.5+.5*sin(5*a-.985*phase+2.2*y);
    const flake=.062*sin(17.86*y+2.1*sin(a*3+phase)+.618*streak);
    const splitBed=fine?smooth(.228,.019,abs(cos(a)-.267+.127*y+.038*streak)):0;
    // Jointed sandstone weathers furthest along one or two fissures.
    // Let finer ridges cross the bedding as they descend to the water.
    const furrow=.5+.5*sin(17*a+1.76*y+.9*cos(3*a+phase));
    const groove=smooth(.74,.992,furrow)*smooth(-.073,.419,y)*(.238+.762*split);
    const weather=joint-.211*cleft+flake*split-.197*splitBed-.051*groove;
    const radius=r*(1+weather*(prow?.77:shoal?.674:1));
    const axial=squarish(sin(a))*radius,across=squarish(cos(a))*radius;
    const dx=w*(axial+slip*y),dz=d*(across+(shoal?.269*y:0));
    const tilt=prow?-.163:shoal?.174:.111;
    const lift=(tilt*axial+dip*across+.131*joint-.073*cleft-.061*splitBed)*smooth(-.12,.72,y);
    const rise=h*(y+lift);
    const lip=smooth(.39,.761,y)*smooth(.253,.751,split+.272*streak);
    const wash=smooth(.013,.265,rise+.083*joint+.049*flake);
    const hue=glaze(damp,glaze(ore,rind,lip),wash);
    const bloom=.218*smooth(.052,.153,rise)*smooth(.201,.168,rise)*split;
    const luster=light*(.693+.294*split-.31*cleft+.127*joint+.083*streak-.186*groove+bloom)
      *(1-.531*splitBed)*(prow&&j>9?1.187:1);
    return [x+c*dx+s*dz,-2+rise,-t+c*dz-s*dx,luster,u,v,hue];
  });
  const lean=shoal?.269*d:0;
  const middle=out.vertex(x+c*w*slip+s*lean,-2+h,-t-s*w*slip+c*lean,rind,.914);
  const end=first+top*(n+1);
  for(let i=0;i<n;i++)out.f.push(end+i,end+i+1,middle);

  // Follow the actual triangles of a projecting bed. Broken splinters
  // emerge from the face and sink back into it at either end.
  const surface=(a,v)=>skinPoint(out,first,n,top,a/TAU,v);
  const size=Math.min(w,h*1.4,d,.9);
  for(let i=0;i<(fineEdge?6:fine?4:small?0:2);i++){
    const start=rnd(-2.85,-.71),span=rnd(.37,1.281);
    const level=(i%2?.731:.363)+.073*sin(i*4.51+phase),lean=rnd(-.051,.079);
    const ridges=[[-.047,-.062,.481],[-.009,.066,.531],[.014,.086,1.14],[.047,-.044,.746]];
    flakes.surface(i%2?rind:ore,8,3,(u,v,k,j)=>{
      const a=start+u*span,[drop,reach,shade]=ridges[j];
      const run=.137+.863*sin(PI*u);
      const v0=level+u*lean+.013*sin(9.66*u+phase)+drop*run;
      const [px,py,pz]=surface(a,v0);
      const depth=(reach*run-.051*(1-run)+.013*sin(14.63*u))*size;
      return [px+sin(a+yaw)*depth,py,pz+cos(a+yaw)*depth,shade*(.71+.21*sin(11.42*u))];
    });
  }
  if(h>1.04&&x>49)plant.herbs(surface,.32,.683,0,2);
}

function grotto({studio,nav},plant) {
  const out=new Carving(),face=new Carving(),fracture=new Carving();
  // Leave the strait open beneath the key. The north bank has an
  // overhanging ledge and one detached stone. The opposite, dipping
  // bed runs almost level with the water before it reaches the falls.
  const ledges=[
    [46.926,134.487,.949,1.279,1.278,-.137,-.145,163],
    [46.942,133.179,.463,.301,.416,.264,.054,391],
    [47.684,133.993,.568,.247,.473,.357,.16,202],
    [50.814,136.448,1.83,1.462,1.326,.336,-.173,715],
    [53.424,135.043,1.882,1.437,1.266,-.469,-.386,982],
    [53.42,133.987,.793,.349,.612,-.361,-.311,617],
    [56.483,135.491,1.931,1.812,1.281,.398,-.263,301],
    [58.737,135.46,1.092,.937,1.201,-.136,-.142,112],
    [60.08,134.192,.842,.322,.676,.417,-.064,981],
    [50.091,128.319,.968,.582,1.047,.276,.164,911],
    [48.127,129.458,.541,.244,.448,-.473,.163,461],
    [48.851,130.13,.836,.316,1.579,.396,.414,416],
    [49.946,129.076,.887,.493,.897,-.253,.171,741],
    [52.434,128.122,1.257,1.287,1.132,.192,.216,777],
    [54.646,128.647,1.062,.681,.867,.324,.2,751],
    [55.613,128.224,1.359,1.581,1.183,-.497,.311,822],
    [56.908,127.722,1.57,1.913,1.481,.251,.196,677],
    [53.902,130.548,.513,.269,.436,-.161,.18,276],
    [54.928,129.951,.603,.318,.527,-.274,.184,492],
    [57.807,130.237,.81,.263,.719,.099,.126,216],
    [58.383,130.919,.61,.201,.562,-.578,.184,551]
  ];
  for(const slab of ledges)ironstone(out,fracture,plant,...slab);
  const rnd=random(-414673327);
  // An undercut lip carries the separate, narrow curtains of water.
  for(let i=0;i<5;i++) {
    const x=58.571+.13*i,z=-128.986+(i-2)*.387;
    shoulder(out,rnd,x+1.602,-2.39,z,1.937,4.512,.849,0x482826,0x774937,.624,1.16);
    const p=shoulder(out,rnd,x,1.865,z,1.123,.494,.636,0x713826,0x8d8c48,1.11,1.04);
    plant.herbs(p,.621,.941,1,4);
    if(i%2)trail(face,x-.96,2.239,z,rnd(.468,1.073),rnd,0x889038,.392);
  }
  nav.trunk(61.528,-128.948,1.001,3.328,-2.193);
  strata(studio,out,'Russet shelves below the spring',77,true);
  studio.mount(fracture,'stonework','Seams of the ironstone',35,false);
  studio.mount(face,'leaf','Ferns in the spray',53,false);
}

export function makeBanks(state) {
  const plant=herbage(state.studio,random(8014));
  verge(state,plant);
  bridge(state,plant);
  grotto(state,plant);
  plant.finish();
}
