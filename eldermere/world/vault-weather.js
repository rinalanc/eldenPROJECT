import {glaze} from './carve.js';
import {blade} from './grove.js';
import {archPoint} from './masonry.js';
import {bankTrunk} from './bridge-roots.js';
import {rock} from './undergrowth.js';
import {PI,random,noise,mix,smooth} from './land.js';

// A pitched face in a local frame. Its edges split in two stages, with
// a dark return behind the exposed, pale fracture. The projection can
// follow a curved course as well as the face of a straight wall.
function block(out,rnd,project,w,h,depth,bevel,tint,light) {
  const rim=[],face=[],bed=[];
  const tip=rnd(-.031,.031),roll=rnd(-.042,.042);
  const span=Math.min(w,h);
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
    const a=span*rnd(.041,.238),b=span*rnd(.047,.259);
    const x=i*w*.5,y=j*h*.5;
    const pair=i===j?[[x,y-j*b],[x-i*a,y]]:[[x-i*a,y],[x,y-j*b]];
    for(const [u,v] of pair){
      const d=u*tip+v*roll;
      const edge=bevel*rnd(.64,1.37);
      bed.push([...project(u,v,-depth),.168]);
      rim.push([...project(u,v,d-edge),rnd(.43,.76)+.25*j]);
      face.push([...project(u*(1-edge/w),v*(1-edge/h),d),rnd(.81,1.15)+.164*j]);
    }
  }
  out.wall(bed,rim,tint,light*.76,false);
  out.wall(rim,face,tint,light*1.163,false);
  out.face(face,tint,light);
}

// A low shelf of peat curls back into the wall. Give its wet underside
// almost no light. Fingers of moss grow down from the exposed edge only.
function shelf(rock,leaf,rnd,project,w,h,depth,angle,light) {
  const phase=rnd(0,6.28),slope=rnd(-.11,.12);
  const profile=[[-.22,-1.16,.24],[.19,-.47,.82],[.29,-.138,1.35],
    [.063,.021,1.27],[-.497,-.19,.43],[-.86,-1.17,.11]];
  const sample=(t,j)=>{
    const f=t*2-1;
    const weight=Math.sqrt(1-.996*f*f);
    const lobe=.17*Math.sin(10.32*t+phase)+.09*Math.sin(21.43*t-phase);
    const tooth=.117*Math.sin(t*47.1+phase);
    const [lift,reach,lum]=profile[j];
    const v=h*(lift+.69*lobe+tooth*(j>2?.94:.34))*weight+slope*f*w;
    const d=depth*((reach+1+lobe*.56)*weight-1);
    return [...project(w*f*.5,v,d),lum*light*(.76+.28*weight+lobe),t,1-j/5];
  };
  rock.surface(0x85a95d,13,5,(u,v,i,j)=>sample(u,j),true);
  for(let j=0;j<9;j++){
    const t=(j+rnd(.22,.82))/9;
    const edge=t*13,k0=Math.floor(edge);
    const a=sample(k0/13,3),b=sample((k0+1)/13,3);
    const root=a.map((v,k)=>mix(v,b[k],edge-k0));
    const length=h*rnd(.24,j%4===2?1.59:.79);
    const n=j%4===2?6:3;
    const seed=rnd(-.51,.51);
    let last=root;
    for(let k=1;k<=n;k++){
      const u=k/n,fall=length*u;
      const dx=Math.sin(5*u+phase)*.131*length+fall*seed;
      const dz=length*(.174*u+.046*Math.sin(8*u));
      const x=root[0]+dx*Math.cos(angle)+dz*Math.sin(angle);
      const z=root[2]-dx*Math.sin(angle)+dz*Math.cos(angle);
      const p=[x,root[1]-fall,z];
      const a=angle+(k%2?1:-1)*rnd(.69,1.38);
      const size=h*rnd(.124,.32)*(1-.47*u);
      blade(leaf,last,a,size,-size*.64,size*.416,k%3?0x899c51:0xb9ac61,light*(1.3-.76*u),.47);
      const r=h*.034*(1-u*.63),c=Math.cos(angle)*r,s=Math.sin(angle)*r;
      leaf.triangle([last[0]-c,last[1],last[2]+s],[last[0]+c,last[1],last[2]-s],p,0x678040,light*.79);
      last=p;
    }
  }
}

function tintAt(out,i,r,g,b) {
  out.c[i]*=r;
  out.c[i+1]*=g;
  out.c[i+2]*=b;
}

export function weaversArch(walls,rubble,tunnel,moss) {
  const rnd=random(675231);
  // The two halves meet on an internal bed at the crown of each span.
  // Leave the outer masonry intact and omit both copies of the partition.
  const crown=i=>{
    const x=walls.p[i],y=walls.p[i+1],z=walls.p[i+2];
    return Math.abs(x)<1e-6&&y>11.51&&z< -84.4&&z> -92.47||
           Math.abs(z+86)<1e-6&&y>2.81&&y<3.76&&Math.abs(x)<2.5;
  };
  let to=0;
  for(let i=0;i<walls.f.length;i+=3){
    const a=walls.f[i],b=walls.f[i+1],c=walls.f[i+2];
    if(crown(3*a)&&crown(3*b)&&crown(3*c))continue;
    walls.f[to++]=a;walls.f[to++]=b;walls.f[to++]=c;
  }
  walls.f.length=to;
  for(let i=0;i<walls.p.length;i+=3) {
    const x=walls.p[i],y=walls.p[i+1],z=walls.p[i+2];
    if(y<6.84||z< -92||z> -83)continue;
    const mouth=smooth(-85.12,-84.163,z);
    const wet=smooth(.26,.703,noise(2.37*x,.491*y,435));
    const under=smooth(13.05,13.84,y)*smooth(4.6,.9,Math.abs(x));
    const shade=(.24+.698*mouth)*(1-.49*under);
    tintAt(walls,i,shade*(1-.52*wet),shade*(1-.108*wet),shade*(1-.31*wet));
  }
  // Each half follows its own centre. Keep all 21 beds aligned with
  // the radial tool marks on the schist, including the narrow crown.
  for(const side of [-1,1])for(let j=0;j<21;j++){
    const q=(j+.5)/21;
    const wet=smooth(.48,.035,q);
    const h=rnd(.401,.554)-.062*wet;
    const z=rnd(-84.011,-83.926);
    const width=.26-rnd(.006,.019);
    const project=(u,v,d)=>{
      const r=v+h*.5;
      const [x,y]=archPoint(3.7+r,4.02+r*1.076,q-side*u/(21*.26));
      return [side*x,6.98+y,z+d];
    };
    const colour=glaze(0xbf905c,0xe2c284,rnd(.14,.83));
    const light=rnd(.796,1.314)*(1-.557*wet);
    if((j+side*2)%7===3){
      // Water has split a few of the longer stones along their bedding.
      // Recess the fractured toe and let a narrow seam fall into shadow.
      const split=rnd(.28,.41),d=h*split;
      block(rubble,rnd,(u,v,w)=>project(u,v+.5*(d-h),w-.039),width,d-.012,.272,.016,colour,.77*light);
      block(rubble,rnd,(u,v,w)=>project(u,v+.5*d,w),width,h-d-.009,.291,.029,colour,light);
    }else block(rubble,rnd,project,width,h,.312,rnd(.021,.043),colour,light);
  }
  // Broken seams of broad, warm shale between the tower and the wood.
  // Let the courses run out where the vault rises through them.
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const y=9.17+j*.339;
    const radius=4.68;
    let x=Math.max(.017,Math.sqrt(Math.max(0,radius**2-(y-7.174)**2))-.334+rnd(.02,.193));
    while(x<5.61){
      const w=rnd(.612,1.662),h=rnd(.259,.333);
      const z=rnd(-84.083,-83.821),u=side*(x+w*.5);
      const colour=glaze(0x604532,0x9b7949,rnd());
      const fall=.039*Math.sin(.837*u+.626*y);
      if(rnd()<.82)block(rubble,rnd,(a,b,d)=>[u+a,y+b+fall*(1+a),z+d],
        w-.034,h,.766,.037,colour,rnd(.568,1.19));
      x+=w;
    }
  }
  // Follow the rills in the masonry. There is a gap in the turf beneath
  // the spider and longer strands where it has a deep bed to root in.
  for(const [x,y,z,w,h] of [
    [-5.03,9.49,-83.19,2.18,.39],[-3.74,10.67,-83.44,1.56,.36],
    [-3.78,12.38,-83.43,2.91,.48],[-2.23,11.41,-83.39,1.74,.31],
    [-1.717,12.29,-83.19,2.07,.411],[-2.58,13.34,-83.41,1.94,.421],
    [-.31,13.37,-83.21,2.449,.372],[.182,11.891,-83.47,1.584,.29],
    [.934,12.647,-83.41,1.314,.363],[1.71,13.84,-83.322,1.99,.421],
    [2.29,11.91,-83.37,2.22,.385],[3.47,13.36,-83.31,2.76,.471],
    [3.98,10.96,-83.41,2.33,.376],[4.57,9.16,-83.21,1.76,.337]
  ])shelf(tunnel,moss,rnd,(u,v,d)=>[x+u,y+v+.065*Math.sin(2*u+x),z+d],
    w,h,1.346,0,rnd(1.021,1.517));

  // The exposed lip of the west cliff is in the tree's shadow. Smaller
  // falls of broken schist sit below the shelf that takes the outer claw.
  for(let i=0;i<rubble.p.length;i+=3) {
    const x=rubble.p[i],y=rubble.p[i+1],z=rubble.p[i+2];
    if(x< -4.05&&z> -83.57&&z< -79.89&&y>6.14&&y<9.86)
      tintAt(rubble,i,.263,.392,.334);
  }
  for(const [x,y,z,w,h] of [
    [-5.97,7.53,-81.67,.91,1.271],[-5.36,7.81,-81.48,.69,1.097],
    [-4.86,8.19,-81.96,.58,.878],[-5.83,7.23,-81.051,.74,.923],
    [-6.67,6.81,-81.48,.83,.922],[-4.89,7.066,-81.807,.521,.989],
    [-4.14,7.41,-82.939,.79,.77],[-3.56,7.149,-82.172,.44,.56]
  ]) {
    rock(rubble,rnd,x,y,z,w,h,w*.88,0x45402c,7,false,.048);
    shelf(tunnel,moss,rnd,(u,v,d)=>[x+u,y+h*.904+v,z+w*.587+d],
      w*1.99,h*.37,w,0,rnd(.77,1.26));
  }
  // The broken end of the west pier closes the slit below the outer
  // claw. Its foot runs down to the gorge floor. Each change of pitch
  // shares a complete ring with the next, leaving no open backs.
  const fault=random(701904);
  const section=[[-.79,.53],[-.48,.874],[.196,1],[.81,.69],[1,-.63],
    [.621,-1],[-.528,-.913],[-1,-.32]];
  const beds=[
    [-10.31,.837,1.11,.126,.142,.248],[3.93,.769,1.12,.077,.093,.324],
    [8.71,.802,1.06,.018,.054,.447],[9.67,.834,.969,.021,.121,.579],
    [9.81,.813,.849,.038,.063,.38],[10.37,.776,.961,0,.129,.524],
    [11.29,.809,.989,-.031,.097,.611],[11.41,.781,.912,-.017,.086,.396],
    [11.942,.728,.897,.054,.054,.627],[12.095,.63,.686,.112,.048,.41],
    [12.856,.601,.72,.149,-.021,.639],[13.304,.549,.684,.207,-.046,.786]
  ];
  let last;
  for(const [y,w,d,dx,dz,v] of beds){
    const edge=smooth(10.27,13.34,y);
    const ring=section.map(([u,t])=>[
      -7.59+dx+w*u,y+.301*edge*u+.075*t+fault(-.016,.016),
      -85.073+dz+d*t,v*fault(.761,1.122)
    ]);
    if(last)rubble.wall(last,ring,0x62513c,.917,false);
    else rubble.face(ring,0x40332a,.239,true);
    last=ring;
  }
  rubble.face(last,0x5e6935,.914);
  for(const [x,y,z,w,h,slope] of [
    [-7.627,10.389,-83.954,1.166,.263,.109],
    [-7.519,12.041,-84.143,1.327,.334,.271],
    [-7.383,13.37,-84.621,1.17,.397,.518]
  ])shelf(tunnel,moss,fault,(u,v,d)=>[x+u,y+v+u*slope,z+d],
    w,h,.853,0,fault(1.111,1.373));
}

// Fork a spray into two crooked shoots. The scales alternate along each
// stem, staying small enough to break the silhouette against the sky.
function buds(out,rnd,p,size,colour) {
  for(const side of [-1,1]){
    const rise=rnd(.43,1.88)*size,lean=side*rnd(.57,1.62)*size;
    const wind=rnd(-.87,.87)*size;
    // Share each cross section with the next pair of quads. This lets
    // the distant thicket use the same short index buffer as the hazels.
    const sprig=[p];
    for(let j=1;j<=4;j++){
      const t=j*.25;
      const b=[p[0]+lean*(t+rnd(-.083,.093)),p[1]+rise*(t+rnd(-.08,.08)),p[2]+wind*t];
      sprig.push(b);
      const spread=size*rnd(.138,.361)*(1.03-t*.464);
      blade(out,b,side*(j%2?-1:1)*rnd(.27,1.627),spread,rnd(-.42,1.21)*spread,
        spread*rnd(.224,.521),colour,rnd(.29,.61),.23);
    }
    out.surface(0x32211c,1,4,(u,t,i,j)=>{
      const [x,y,z]=sprig[j];
      return [x+(u-.5)*(.992-.86*t)*.111*size,y,z,.37];
    });
  }
}

// Hazel coppice on the far shoulder of the bridge. The low boughs knit
// together behind the weaver. Thin, taller stems leave windows of red sky.
export function farThorns(wood,leaves,nav,ground) {
  const rnd=random(462713),spray=random(14397);
  // The uprights belong to the back wood. Bow the leading branches
  // away from the spider's elbows and fray their tips against the sky.
  const arm=random(71325);
  // The crowns interlace over the path. Plant their trunks on staggered
  // ledges outside the bridge and let them bend inward above rider height.
  for(const side of [-1,1])for(const [span,lean,reach,foot=span,ledge] of [
    [3.513,-2.737,27.31,4.96,-96.74],[5.56,-1.71,28.86],[6.813,-1.66,30.57],[7.14,.747,31.62],
    [2.551,-.079,20.96,5.66,-97.91],[1.777,1.147,19.07,4.77,-99.82],[.614,.649,17.736,4.27,-94.15]
  ]){
    const base=arm(5.1,6.9),z=arm(-98.54,-93.31),stem=[];
    const girth=arm(.139,.39)*(span>3?1.78:.81);
    const phase=arm(0,6.28), sway=arm(.18,.486);
    for(let k=0;k<=16;k++){
      const f=k/16;
      const y=base+(reach-base)*f;
      const bow=smooth(8.2,16.6,y);
      const x=side*(mix(foot,span,bow)+lean*f*f+sway*Math.sin(phase+5.792*f)+.133*Math.cos(15.3*f));
      const depth=mix(ledge??z,z,bow)+.784*Math.sin(3.773*f+phase);
      const r=girth*(1.16-.831*f);
      stem.push([x,y,depth,r,.463+.154*f]);
      if(k<7||arm()>.861)continue;
      const sign=side*(k%2?1:-1),l=[stem[k]];
      const dx=sign*arm(.61,3.43),dy=arm(.91,3.31),dz=arm(-1.31,1.46);
      for(let i=1;i<=6;i++){
        const q=i/6, at=[x+dx*(q+arm(-.061,.05)),y+q*dy+arm(-.061,.06),depth+q*dz];
        l.push([...at,r*(.398-.351*q)]);
        if(i>1)buds(leaves,arm,at,arm(.56,1.087),0x4b3833);
      }
      l[0]=[x,y,depth,.437*r];
      wood.tube(l,0x35271d,4,.429);
    }
    stem.unshift([stem[0][0],-10.91,ledge??z,girth*2.57]);
    bankTrunk(nav.obstacle,ground,stem);
    wood.tube(stem,0x402c23,7,.62);
  }
  for(const side of [-1,1])for(const [span,base,top,z] of [
    [1.673,11.83,18.37,-90.19],[3.281,11.55,19.96,-89.22],
    [4.861,10.79,22.36,-91.57],[6.28,8.9,24.42,-90.72],
    [7.27,7.42,21.671,-92.08],[8.21,6.7,29.48,-90.526],
    [9.38,6.28,25.71,-88.63],[10.94,5.17,31.71,-91.71]
  ]){
    const anchor=span*side,stem=[];
    const lean=rnd(-.847,.729),phase=rnd(0,6.283);
    const size=span*.034+.042;
    const reach=top+rnd(-1.39,.86);
    if(span<4)stem.push([anchor,11.39,-91.29,size*1.28]);
    if(span>5.7)stem.push([anchor,-10.94,z,size*1.61]);
    for(let j=0;j<=11;j++){
      const t=j/11,x=anchor+lean*t+.58*Math.sin(5.37*t+phase)+.199*Math.sin(14*t);
      const y=mix(base,reach,t),depth=z+.637*Math.sin(4.11*t+phase);
      const r=size*(1-.924*t);
      stem.push([x,y,depth,r,.54+.23*t]);
      if(j<2)continue;
      const outer=j%2?side:-side;
      const dx=outer*rnd(.713,2.67)*(1-.548*t),dy=rnd(.84,2.17);
      const dz=rnd(-1.46,1.08),branch=[[x,y,depth,r*.52]];
      for(let k=1;k<=4;k++){
        const f=k/4;
        const p=[x+dx*(f+rnd(-.127,.13)),y+dy*f,depth+dz*f];
        branch.push([...p,r*(.41-.078*k)]);
        // A small spray of thorns reads as one soft mass at the bottom.
        // Let the fine end of each thorn dissolve into the red sky.
        const fan=(1.159-.503*t)*rnd(.668,1.232);
        const c=rnd()<.29?0x713029:0x3b2721;
        buds(leaves,spray,p,fan,c);
        if(p[1]<19.17)for(let b=0;b<4;b++)
          blade(leaves,p,b*2.4+phase,fan*.286,fan*spray(-.189,.479),fan*.092,c,.371,.39);
      }
      wood.tube(branch,0x452f29,3,.483);
    }
    if(span>5.7)bankTrunk(nav.obstacle,ground,stem);
    wood.tube(stem,0x38241e,6,.71);
  }
}

// Light from the sky notch falls off under the arch and across the
// right-hand wall. Cold water runs down through the more open joints.
function seepage(stone) {
  for(let i=0;i<stone.p.length;i+=3) {
    const x=stone.p[i],y=stone.p[i+1],z=stone.p[i+2];
    if(x<65.28||x>71.34||z< -134.3||z> -127.2)continue;
    const left=smooth(-129.12,-131.56,z);
    const inside=smooth(69.62,70.88,x);
    const stain=smooth(.268,.738,noise(z*4.27+x*1.11,.67*y,9237));
    const bed=smooth(.48,-.317,y)*smooth(69.6,67.58,x);
    const light=(.51+.541*left)*(1-.837*inside)*(1-.46*bed);
    tintAt(stone,i,light*(1-.514*stain),light*(1-.147*stain),light*(1-.339*stain));
    // The last facing stones of the broken left flank have sheared back
    // to the arch ring. Leave the inner edge and the massive post intact.
    if(z< -131.756&&y>2.146&&x>69.394){
      const step=.128+.127*Math.cos(y*6.91)+.071*Math.sin(y*3.37);
      stone.p[i+2]+=smooth(-131.756,-132.34,z)*Math.max(.05,step);
    }
  }
}

// Ease the lower flight into the stair above. The chips facing the
// opening are buff sandstone. Rain settles at the far edge of each tread.
function stairLight(cut,flight,passage) {
  for(let i=flight;i<passage;i+=3){
    const x=cut.p[i],y=cut.p[i+1],z=cut.p[i+2];
    if(z< -131.94||z> -128.69||Math.hypot(x-67.436,z+129.563)<.364)continue;
    const damp=smooth(.36,.764,noise(x*2.63,z*3.91,2571));
    const warm=smooth(-129.967,-129.19,z)*(1-.54*damp);
    const course=(x-66.698)/.345,k=Math.round(course);
    const tread=smooth(-.042,-.013,y-(-1.703+.147*k));
    const glint=tread*smooth(.33,-.46,course-k);
    const leading=x>66.49?.818+.721*glint:1.061;
    const shade=leading*(1-.476*damp)*(1-.44*smooth(68.82,70.66,x));
    tintAt(cut,i,shade*(1.12+.83*warm),shade*(1.09-.111*warm),shade*(.951-.387*warm));
  }
}

export function hermitGate(stone,cut,vines,flight,passage) {
  seepage(stone);
  stairLight(cut,flight,passage);
  const rnd=random(183662);
  // The pilasters within the recess carry the remains of three ribs.
  // Each sits deeper in shadow, far short of the opaque end of the hall.
  for(let k=0;k<3;k++){
    const x=70.308+.363*k,r=1.344-.122*k;
    const arc=[];
    for(let j=-17;j<=17;j++){
      const [u,v]=archPoint(r,r+.108,1-Math.abs(j)/17);
      arc.push([x,2.224+v,-129.89+Math.sign(j)*u,.069-.007*k,
        (.171+.51*smooth(.039,.971,Math.abs(j)/17))*(j>0?1:.576)]);
    }
    cut.tube(arc,0x708064,6,.574-.173*k);
  }
  for(const side of [-1,1]){
    // The gate has three continuous mouldings, bedded in a second
    // segmented ring. Its exposed corners lose their green patina first.
    for(let j=0;j<15;j++){
      const q=(j+.5)/16,x=rnd(69.59,69.639);
      const frame=(u,v,d)=>{
        const r=v+.294;
        const [z,y]=archPoint(1.39+r,1.504+r*1.08,q-side*u/(16*.152));
        return [x-d,2.23+y,-129.89+side*z];
      };
      const light=rnd(.67,1.19)*(side<0?1:.67);
      block(stone,rnd,frame,rnd(.132,.146),rnd(.108,.151),.193,.011,
        glaze(0x6c846a,0xb6b68a,rnd(.04,.68)),light);
    }
    // Alternate long and short face stones. The two narrow capitals at
    // the spring project beyond the shafts and the edge of the reveal.
    const low=-.07;
    for(let j=0;j<7;j++){
      const y=low+.16+.326*j,z=-129.89+side*(j%2?1.619:1.69);
      const x=rnd(69.367,69.448);
      const tint=glaze(0x506d5e,0x99a983,rnd(.06,.92));
      const light=rnd(.61,1.113)*(side<0?1:.77);
      block(stone,rnd,(u,v,d)=>[x-d,y+v,z+u],j%2?.417:.562,.307,.374,.032,tint,light);
    }
    for(const [y,w,h,x,light] of [[2.109,.648,.091,69.331,.731],
      [2.231,.742,.113,69.286,1.04],[2.324,.672,.061,69.312,.91]]){
      block(stone,rnd,(u,v,d)=>[x-d,y+v,-129.89+side*1.683+u],
        w,h,.417,.017,0x91a17c,light*(side<0?1:.58));
    }
  }
  // Corbels jut out over the old collapse in the return wall. Above
  // them the remnants of a single course still shelter a strip of moss.
  for(const [x,y,z,w,h] of [
    [68.61,1.617,-132.066,.631,.193],[68.807,1.904,-131.918,.52,.326],
    [69.261,2.594,-131.823,.526,.311],[69.382,2.924,-131.968,.559,.309],
    [69.247,3.146,-131.939,.627,.114],[69.397,3.357,-131.897,.464,.283],
    [69.439,3.584,-131.784,.619,.15],[69.571,3.836,-131.664,.743,.317],
    [69.439,4.176,-131.807,.561,.308],[69.287,4.436,-131.781,.719,.158]
  ]){
    const frame=(u,v,d)=>[x-d,y+v-.108*u,z+u];
    block(stone,rnd,frame,w,h,1.121,.027,0x778975,rnd(.63,1.026));
    if(h<.17)shelf(stone,vines,rnd,(u,v,d)=>frame(u,v+h*.53,d+.048),w*.96,.134,.31,-PI/2,1.08);
  }
  // The far side of the flight has fallen away. Set a few ochre
  // fragments into the intact risers beside the fallen remembrance.
  for(let j=0;j<8;j++){
    const x=67.546+.314*j;
    const y=-1.703+.147*Math.round((x-66.698)/.345);
    const z=-128.982-.149*Math.cos(1.37*j);
    const r=rnd(.218,.342),h=r*rnd(.73,1.44);
    const shade=glaze(0x635644,0x957549,rnd());
    rock(stone,rnd,x,y-.016,z,r*1.233,h,r,shade,7,j%3===1,-.028);
    for(let k=0;k<4;k++){
      const a=rnd(-r,r),size=r*rnd(.158,.487);
      // A loose chip may land a step above or below the parent block.
      // Keep its foot inside that tread's chipped corners.
      const step=Math.round((x+a-66.698)/.345);
      const centre=66.698+.345*step;
      rock(stone,rnd,mix(centre,x+a,.59),-1.721+.147*step,z-r-.078,size,size*rnd(.57,.986),
        size*.94,glaze(0x766147,0xb68b54,rnd()),5);
    }
    if(j%3===0)shelf(stone,vines,rnd,(u,v,d)=>[x-u,y+h*.69+v,z-r*.896-d],
      r*1.91,h*.49,r,PI,.74);
  }
}
