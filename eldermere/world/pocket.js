import * as THREE from 'three';
import {PI,TAU,smooth,mix,random,roadX,roadY} from './land.js';
import {Carving,glaze} from './carve.js';
import {arch} from './masonry.js';

const cream=0xd6b17a,lime=0xe3bf88,honey=0xba8653,clay=0xb04028,umber=0x603423;
const slate=0x434448,shade=0x2a2622,gold=0xf0b659,gilt=0xffdb78,scarlet=0xc52821;
const east=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
function archlet(out,x,y,t,r,h,w,d,dye,yaw=0) {
  arch(out,{x,y,z:-t,yaw,r,spring:h-r*1.25,rise:r*1.25,b:w,depth:d,color:dye,sections:5,layers:1,trim:false,impost:false});
}
function tint(x,v) {return glaze(honey,cream,.81+.24*Math.sin(x*6.124+v*1.52));}

function roundLamp(c,x,y,z,size=1,palette='gold'){
  c.lamps.push({x,y,z,size,palette});
}
function* bridges(c) {
  const {mini,add,state,lamps}=c;
  const piers=new Carving(),slab=new Carving();
  // A long through-viaduct, with six arches and a separate rider's deck.
  // Piers extend to the river bed. The sun strikes the outer archivolts.
  const bridgeY=t=>state.land.heightAt(0,-t);
  for(let i=0;i<=6;i++){
    const t=59+i*9,h=bridgeY(t);
    piers.box(0,(h-10.85)*.5,-t,6.02,h+9.81,1.687,honey,1,.23);
    piers.box(0,h-6.813,-t,6.67,.74,1.99,lime,1.04,.171);
    piers.box(0,-8.513,-t,6.71,2.23,2.67,umber,.88,.234);
    piers.box(0,-6.879,-t,6.49,.96,2.33,honey,.76,.104);
    for(const sign of [-1,1]){
      const x=3.1*sign;
      piers.prism(x,-7.19,-t,.781,.519,h+6.14,cream,6,1.03);
      piers.prism(x,h-6.341,-t,.63,.87,.713,lime,6);
      piers.prism(x,h-1.914,-t,.67,.83,.511,cream,6);
    }
  }
  for(let i=0;i<6;i++) {
    const t=63.5+i*9,h=bridgeY(t),cap=h-2.328;
    const r=3.819;
    arch(piers,{x:0,y:-10,z:-t,yaw:PI/2,r,spring:cap+5.19,rise:4.81,b:.697,
      col:false,depth:6.02,color:cream,sections:7,layers:1,trim:true,impost:false});
    for(const sign of [-1,1]){
      let prev;
      for(let j=0;j<=6;j++){
        const a=j*PI/12,s=t+r*Math.cos(a)*sign;
        const row=[s,cap-4.81+4.811*Math.sin(a)+.287,bridgeY(s)-1.23];
        if(prev)for(const side of [-1,1]){
          const x=2.761*side;
          piers.quad([x,prev[1],-prev[0]],[x,row[1],-row[0]],[x,row[2],-row[0]],[x,prev[2],-prev[0]],honey,.714);
        }
        prev=row;
      }
    }
  }
  yield;
  function causeway(a,b,n,w,X,H) {
    for(let i=0;i<n;i++){
      const t=mix(a,b,i/n),v=mix(a,b,(i+1)/n);
      const dx=X(v)-X(t),dz=v-t,angle=-Math.atan2(dx,dz),len=Math.hypot(dx,dz);
      const x=(X(v)+X(t))*.5,h=(H(v)+H(t))*.5,z=-(v+t)*.5;
      slab.box(x,h-.79,z,w,1.45,len+.17,stoneShade(i),1,.22,angle);
      for(const s of [-1,1]){
        const r=s*(w*.5-.36),px=x+r*Math.cos(angle),pz=z-r*Math.sin(angle);
        slab.box(px,h+.41,pz,.58,1.15,len+.27,honey,1,.055,angle);
        slab.box(px,h+.99,pz,.79,.17,len+.27,lime,1,.045,angle);
      }
    }
    function stoneShade(i){return i%2?cream:lime;}
    for(let i=0;i<=n;i+=n/4) {
      const t=mix(a,b,i/n);
      for(const s of [-1,1]){
        const x=X(t)+s*(w*.5-.29),h=H(t);
        slab.prism(x,h,-t,.77,.58,2.83,honey,6);
        slab.prism(x,h+2.59,-t,.89,.83,.57,lime,6);
        slab.prism(x,h+3.11,-t,.65,.37,1.04,gilt,7);
        slab.prism(x,h+4.13,-t,.37,.03,.81,gold,7);
        if(i===0||i===n||i===n/2)roundLamp(c,x,h+3.5,-t,.58);
      }
    }
  }
  causeway(59,113,16,7.24,t=>0,bridgeY);
  causeway(157,198,24,7.39,roadX,roadY);
  for(let t=160;t<=197;t+=5.6) {
    const x=roadX(t),h=roadY(t);
    piers.prism(x,-11,-t,4.61,3.164,h+10,honey,8,.92);
    piers.box(x,h-1.63,-t,7.55,1.21,4.03,cream,.99,.52);
  }
  // A supported western parapet traces the high walk around the city.
  yield;
  const overlooks=state.land.sideRoads.rampart;
  for(let i=0;i<overlooks.length;i+=4){
    const a=overlooks[i],b=overlooks[Math.min(overlooks.length-1,i+4)];
    if(a.y<=8.04&&b.y<=8.04)continue;
    const len=Math.hypot(b.x-a.x,b.z-a.z),u=(a.y+b.y)*.5;
    const yaw=Math.atan2(b.x-a.x,b.z-a.z);
    piers.box((a.x+b.x)*.5,(u+7.39)*.5,(a.z+b.z)*.5,2.63,u-7.35,len+.131,honey,.94,.122,yaw);
    piers.box((a.x+b.x)*.5,u-.24,(a.z+b.z)*.5,2.89,.429,len+.19,cream,.99,.133,yaw);
  }
  add(mini,piers,'stonework','Six arches carrying the northern way',2);
  add(mini,slab,'stonework','Two paths across the river',2);
  yield;
  const odd=new Carving();
  // A rough basalt raven crouching on the city causeway.
  const x=roadX(152),y=roadY(152);
  archlet(odd,x,y,153,3.72,9.47,2.1,6.4,slate);
  odd.turn(x,-154,[[y+9,4.81],[y+15,6.97],[y+19,5.63],[y+24,.121]],0x303742,10);
  for(const s of [-1,1]){
    odd.turn(x+s*6.92,-153,[[y-1,1.83],[y+10,4.58],[y+22,2.37,s*2.7],[y+27,.04,1.13,s*4.3]],slate,7);
    odd.rod([x+s*2.27,y+15,-149],[x+s*1.7,y+15,-147],.98,gold,6,.81);
  }
  odd.tube([[x,y+13,-149,3.21],[x,y+13.1,-145,1.76],[x,y+11.27,-143,.11]],honey,7);
  const gate=add(mini,odd,'stonework','Gate of the blackbird',2);
  c.lift(gate,y,2.61,4.04);
  yield;
}

function port(px,py,pz,yaw) {
  const a=Math.cos(yaw),b=Math.sin(yaw);
  return (x,y,z)=>[px+x*a+z*b,py+y,pz+z*a-x*b];
}

function lancet(f,panes,p,w,h,lamp=true,glow=0xfcb747) {
  const lo=-h*.5,hi=h*.5;
  f.face([p(-w*.64,lo,0),p(w*.64,lo,0),p(w*.64,hi*.45,0),p(0,hi+.21,0),p(-w*.64,hi*.45,0)],shade);
  if(lamp){
    panes.face([p(-w*.364,lo+.17,.05),p(w*.364,lo+.17,.05),p(w*.364,hi*.38,.05),p(0,hi-.18,.05),p(-w*.364,hi*.38,.05)],glow);
    f.rod(p(0,lo+.14,.089),p(0,hi-.19,.089),.065,honey,4);
  }
  f.rod(p(-w*.87,lo-.19,.022),p(w*.87,lo-.19,.022),.181,lime,5);
}
function pennant(f,x,y,z,r) {
  f.rod([x,y,z],[x,y+1.52*r,z],.14,gold,5,.074);
  f.prism(x,y+1.52*r,z,.4,.02,.9,gilt,6);
  for(let j=0;j<5;j++){
    const at=(i,h)=>[x-i*.31*r,y+(1.4+Math.sin(i*1.15)*.07-h*(1-i*.18))*r,z+1.26*Math.sin(i*1.4)];
    f.quad(at(j,0),at(j,.41),at(j+1,.41),at(j+1,0),j===3?gold:scarlet);
  }
}
function tower(f,panes,x,t,y,r,high,steeple,dye=clay,flag=false) {
  const z=-t,sides=12,a=PI/sides,h=y+high,wall=tint(x,t);
  f.turn(x,z,[[y-1,r*1.14,.61],[y+.51,r*1.14,.73],[y+2.45,r],[h-3.5,r*.976],[h-2.96,r*1.1,.68],
    [h-2.33,r*1.149,.91],[h-.7,r*1.149,1.14],[h-.49,r*1.21,.61],[h,r*1.2,1.17],[h,.01,.77]],wall,sides,a);
  for(let i=0;i<6;i++){
    const q=i*TAU/6;
    const local=(rad,y0)=>port(x+rad*Math.sin(q),y0,z+rad*Math.cos(q),q);
    if(high>11)lancet(f,panes,local(r*.963,h-6.77),.29*r,3.53,i%2===0);
    if(high>18)lancet(f,panes,local(r*.97,h-15.387),.35*r,4.36,i%3!==1);
    if(high>36)lancet(f,panes,local(r*.974,h-29.29),.26*r,4.69,i%3===0);
    if(!steeple){
      f.box(x+r*Math.sin(q),h+.92,z+r*Math.cos(q),.55*r,1.82,.39*r,lime,.97,.14,q);
      f.box(x+r*Math.sin(q),h+1.98,z+r*Math.cos(q),.62*r,.44,.46*r,cream,.97,.12,q);
    }
  }
  if(high>23){
    f.prism(x,h-20,z,r*1.028,r*1.062,.73,cream,12,1,a);
    f.prism(x,h-20.45,z,r,r*1.026,.45,umber,12,1,a);
  }
  if(steeple>0){
    f.turn(x,z,[[h-.52,r*1.251,.57],[h+.43,r*1.214,1.18],[h+steeple*.21,r*.791],
      [h+steeple*.61,r*.353],[h+steeple,.068,1.31]],dye,12,a);
    for(let i=0;i<6;i++){
      const q=TAU*i/6;
      f.tube([[x+1.21*r*Math.sin(q),h+.4,z+1.21*r*Math.cos(q),.13],[x+.79*r*Math.sin(q),h+steeple*.21,z+.79*r*Math.cos(q),.105],[x,h+steeple,z,.05]],honey,4);
    }
    // Broken wire catches the last of the light on the exposed arrises,
    // preserving the deep shadow on the rest of the slate.
    if(steeple>13){
      for(const side of [-1,1]){
        const bearing=side<0?-1.059:2.074;
        const u=Math.sin(bearing),v=Math.cos(bearing),s=steeple/31;
        const sections=[[.014,1.218],[.21,.797],[.61,.358],[1.007,.011]];
        function edge(q) {
          let i=1;
          while(i<3&&q>sections[i][0])i++;
          const [a,k]=sections[i-1],[b,l]=sections[i];
          const d=r*mix(k,l,(q-a)/(b-a))*.984;
          return [x+d*u,h+q*steeple,z+d*v];
        }
        const glint=side<0?0xffc156:0xffe69f;
        for(const [a,b,w] of [[.035,.18,.224],[.254,.487,.181],[.56,.667,.143],[.684,.939,.092]]){
          panes.rod(edge(a),edge(b),w*s,glint,4,w*s*.71);
        }
        for(const [a,b,k] of [[-6.78,-4.1,.955],[-2.26,-.82,1.13],[-.63,-.24,1.161]]){
          const p=[x+k*r*u,h+a,z+k*r*v];
          panes.rod(p,[p[0],h+b,p[2]],.182*s,glint,4,.126*s);
        }
      }
      const band=q=>[x+r*1.218*Math.sin(q),h+.16,z+r*1.218*Math.cos(q)];
      for(let i=-2;i<=5;i++){
        const a=i*PI/7;
        panes.rod(band(a),band(a+.342),.128,0xffd569,4,.073);
      }
    }
    f.prism(x,h+steeple-.63,z,.58,.51,1.06,gilt,7);
    if(flag)pennant(f,x,h+steeple,z,r*.87);
  }
}
function house(f,pane,x,t,y,w,d,h,rise,yaw,dye,ornate=false) {
  const p=port(x,y,-t,yaw),wall=tint(x,t);
  f.box(...p(0,h*.5,0),w,h,d,wall,.96,.37,yaw);
  f.box(...p(0,h-.42,0),w+.67,.9,d+.69,umber,.97,.22,yaw);
  f.box(...p(0,.441,0),w+.35,.919,d+.42,honey,1,.24,yaw);
  for(const s of [-1,1]){
    const z=s*d*.5;
    f.triangle(p(-w/2,h,z),p(w/2,h,z),p(0,h+rise,z),wall);
    const side=s*(w*.5+.72);
    const a=p(side,h-.05,-.5*d-.69),b=p(side,h-.05,.5*d+.69),c=p(0,h+rise,.5*d+.69),e=p(0,h+rise,-.5*d-.69);
    f.quad(a,b,c,e,dye,1.05);
    f.rod(a,b,.26,umber,4);
    f.rod(b,c,.237,gold,4);
    const sideP=(u,v)=>port(...p(w*.501*s,v,u),yaw+s*PI*.5);
    const bands=ornate?4:2;
    for(let i=0;i<bands;i++){
      const u=(i+.5-bands*.5)*d/bands;
      lancet(f,pane,sideP(u,h*.71),ornate?1.59:1.08,ornate?6.4:2.88,i%2===0||ornate);
      if(ornate){
        lancet(f,pane,sideP(u,h*.39),1.44,6.2,i%2===0);
        const b=p(s*(w*.5+1),h*.421,u-d/(bands*2));
        f.box(...b,2.08,h*.89,1.68,honey,1,.18,yaw);
        f.prism(b[0],b[1]+h*.442,b[2],1.35,.08,5.26,gold,4,1,yaw+.785);
      }
    }
  }
  f.rod(p(0,h+rise,-d*.5-.89),p(0,h+rise,d*.5+.89),.42,ornate?gold:honey,6);
  const front=(x,y)=>port(...p(x,y,d*.5+.033),yaw);
  for(const sign of [-1,1])lancet(f,pane,front(sign*w*.274,h*.56),w*.117,ornate?6.7:2.33,true);
  f.box(...p(0,2.52,d*.5+.032),w*.21,5.2,.202,umber,1,.04,yaw);
  if(!ornate) {
    const chimney=p(.291*w,h+.31*rise,-.16*d);
    f.box(...chimney,1.62,1.13*rise,1.76,cream,1,.13,yaw);
    f.box(...p(.291*w,h+.93*rise,-.16*d),1.91,.63,2.07,honey,1,.14,yaw);
    lancet(f,pane,front(0,h+rise*.308),w*.17,rise*.51,false);
  }else {
    const face=(v,a,e)=>p(v*Math.sin(a),h*.762+v*Math.cos(a),d*.5+e);
    const r=w*.205;
    for(let i=0;i<16;i++){
      const a=i*TAU/16,b=(i+1)*TAU/16;
      pane.triangle(face(0,a,.13),face(r,a,.13),face(r,b,.13),i%2?0xe97d22:0xaf3c1b);
      f.rod(face(r,a,.37),face(r,b,.37),.41,honey,5);
      f.rod(face(.2*r,a,.34),face(r,a,.34),.169,gold,4);
    }
    const q=front(0,h+.27*rise);
    lancet(f,pane,q,w*.14,rise*.63,true);
    f.rod(p(0,h+rise,-d*.5),p(0,h+rise+4.4,-d*.5),.46,gilt,6);
    f.prism(x,h+rise-.34,-t,.93,.1,5.36,gold,6);
  }
}

function* city(c) {
  const {mini,add,flows}=c;
  const wall=new Carving(),ward=new Carving(),spire=new Carving(),panes=new Carving();
  const rand=random(5151);
  // The terraced city. Its two towers flank a real opening onto the road.
  for(let i=0;i<24;i++){
    if(i%8===7)yield;
    const a=i*TAU/24;
    const x=41.6*Math.sin(a),t=236-36.91*Math.cos(a);
    const h=18.73+2.1*smooth(201,225,t);
    if(t>269)continue;
    const tangent=Math.atan2(.89*Math.sin(a),Math.cos(a));
    const p=port(x,h,-t,tangent);
    if(i===0){
      arch(wall,{x:0,y:7.11,z:-t,r:4.01,spring:6,rise:5.07,b:1.39,depth:5.71,color:lime,
        sections:8,layers:2,trim:true,impost:true,capWidth:12,capTop:14});
      for(const s of [-1,1]){
        tower(wall,panes,s*6.76,t,7.96,3.16,18.47,9.12,clay);
        roundLamp(c,s*4.43,16.42,-t+3.07,.98);
      }
      wall.box(...p(0,2.27,0),10.93,.84,5.83,cream,1,.15);
      for(let j=-2;j<=2;j++)wall.box(...p(j*1.97,3.48,2.09),.94,1.81,1.26,lime,.97,.09);
      wall.prism(0,22.71,-t+1.42,1.09,.49,1.86,gold,6);
      continue;
    }
    const length=11.04;
    wall.box(...p(0,-8.23,0),length,16.28,3.62,tint(i,t),.96,.35,tangent);
    wall.box(...p(0,-1.22,.03),length,.52,3.97,honey,.96,.19,tangent);
    wall.box(...p(0,-.37,.03),length,.73,4.19,lime,1.12,.17,tangent);
    for(let j=-2;j<=2;j++){
      wall.box(...p(j*2.1,.82,1.31),1.17,1.79,1.27,cream,.96,.11,tangent);
      if(j%2===0)wall.box(...p(j*2.1,-5.73,1.81),.42,2.51,.111,shade,1,0,tangent);
    }
    if(i%3===2){
      const y=8+(t>222?2:0);
      const peak=rand(8.1,17.4);
      tower(wall,panes,x,t,y,rand(3.13,4.67),rand(16,22),i%2?0:peak,i%4?slate:clay);
    }
  }
  const battlements=add(mini,wall,'stonework','The red barbican and three leagues of battlements',2);
  c.lift(battlements,7.77,2.52,4.09);
  yield;
  for(const s of [-1,1]){
    for(const [x,t,w,d,h,rise,angle] of [
      [13,210,9.53,9.09,11.37,5.67,.034],[24,216,8.68,9.41,15.49,6.38,.39],
      [29,225,10.91,7.38,14.49,8.19,.83],[17.01,224,8.52,9.14,13.88,7.16,.23],
      [26,251,9.31,9.63,16.72,8.76,.53],[7.7,261,8.61,10.71,13.39,6.78,.417]
    ]) {
      house(ward,panes,x*s,t,t>=233?10.4:8,w,d,h,rise,s*angle,rand()>.33?clay:slate);
      roundLamp(c,x*s,8+h*.57,-t+d/2+.28,.79);
    }
    tower(ward,panes,s*26.52,239,8.48,3.81,23.76,9.62,s<0?clay:slate);
    yield;
    // The street arcades surround the traveller and the processional route.
    for(let j=0;j<3;j++)archlet(ward,s*10.71,8.14,219+j*5.29,1.92,5.13,.86,1.39,honey,PI/2);
  }
  yield;
  const streets=add(mini,ward,'stonework','Lantern houses in the ward',2);
  c.lift(streets,8,2.89,4.19);
  yield;
  const y=10.37;
  house(spire,panes,.12,246.78,y,20.18,27.91,37.6,15.69,.01,clay,true);
  house(spire,panes,0,247.17,y,13.93,45.41,23.71,8.36,PI/2,slate,true);
  for(const s of [-1,1]){
    tower(spire,panes,s*11.29,235.1,y,3.51,31.86,s<0?19.59:15.28,slate);
    tower(spire,panes,s*5.72,259.38,y,2.83,45.13,19.61,clay);
    tower(spire,panes,s*20.29,248.67,y,3.21,27.11,16.29,slate);
    tower(spire,panes,s*9.68,249.2,y,2.69,34.1,17.1,clay);
    roundLamp(c,s*11.29,36.2,-231.54,1.15);
  }
  yield;
  // Taller-than-life belfry and the paired pennons. The view of the
  // miniature is from the south-east, just below the upper gallery.
  tower(spire,panes,17,258,y,6.5,72.27,31.07,clay,true);
  tower(spire,panes,-17.5,253,y,4.06,44.09,22.14,slate,true);
  spire.prism(17,72,-258,6.33,7.64,1.67,honey,12);
  spire.prism(17,73.61,-258,7.65,7.88,.73,lime,12);
  for(let i=0;i<8;i++){
    const a=TAU*i/8,u=Math.sin(a),w=Math.cos(a);
    spire.prism(17+u*7.17,74.36,-258+w*7.17,.46,.31,2.41,lime,6);
    spire.rod([17+u*7.17,76.18,-258+w*7.17],[17+Math.sin(a+PI/4)*7.17,76.18,-258+Math.cos(a+PI/4)*7.17],.28,gold,4);
    spire.prism(17+u*7.17,76.61,-258+w*7.17,.42,.07,.89,gold,6);
  }
  roundLamp(c,17,67,-251.41,1.33);
  roundLamp(c,.12,38.9,-232,1.28,'scarlet');
  roundLamp(c,17,113.74,-258,1.19);
  yield;
  const bs=add(mini,spire,'stonework','Ivory abbey, the high bells and the winter pennant',2);
  c.lift(bs,10.1,3.16,4.461);
  const glass=c.state.studio.material('miniature glass',new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false}));
  const paint=add(mini,panes,glass,'The first lights in the miniature city');
  flows.push((age,t,release)=>{
    paint.visible=age>4.22&&release<.041;
    const k=smooth(4.22,5.08,age)*(1-smooth(.0,.041,release));
    glass.color.setRGB(.068+.87*k,.052+.77*k,.041+.58*k);
  });
  yield;
}
function* island(c){
  const {mini,add,flows}=c;
  const small=new Carving(),panes=new Carving();
  const x=38.5,t=247.45,y=72.15;
  small.turn(x,-t,[[y-19,.01],[y-16,4.18],[y-7,9.21],[y-4.1,11.19],[y-.96,12.36]],0x505747,11,.31,
    (p,a,j,i)=>{if(j>0&&j<4){p[0]+=1.46*Math.sin(a*4+j);p[1]+=1.68*Math.cos(a*2-j);p[2]+=1.16*Math.sin(a*7+j);}return p;});
  small.prism(x,y-1.48,-t,12.27,11.94,1.69,0x617639,16);
  small.turn(x,-t,[[y-.63,12.32,.63],[y-.441,12.76,.86],[y-.17,12.78,1.1],[y+.128,12]],gold,16);
  small.prism(x,y+.16,-t,10.98,10.74,.68,lime,16);
  for(let i=0;i<9;i++){
    const a=TAU*i/9;
    const p=[x+9.4*Math.cos(a),y-2.7,-t+9.4*Math.sin(a)];
    small.tube([[...p,.84],[p[0]+1.67*Math.cos(a),p[1]-4.7,p[2]+.76,.531],
      [p[0]+.93,p[1]-7.34-4*Math.cos(a*3),p[2]+.371,.087]],0x668044,5);
  }
  const cast=new Carving();
  archlet(cast,x,y+.54,t+2.71,3.21,11.11,1.37,3.18,lime);
  for(const s of [-1,1]){
    tower(cast,panes,x+s*5.37,t+2.41,y,1.87,11.11,7.91,slate);
    cast.turn(x+s*4.11,-t+1.32,[[y+2.67,1.45],[y+3.61,1.11],[y+5.71,.77],[y+6.41,.03]],gold,8);
    cast.rod([x+s*4.11,y+5,-t+1.32],[x+s*4.11,y+10,-t+1.32],.19,honey,6);
  }
  small.append(cast,0,0,0);
  small.append(panes,0,0,0);
  small.prism(x,y+11.48,-t-2.71,1.13,.67,1.31,gold,7);
  small.prism(x,y+12.73,-t-2.71,.67,.01,2.68,gold,7);
  const m=add(mini,small,'stonework','Little citadel of the singing heavens',2);
  const lamp={x,y:y+8.36,z:-t+.61,size:.99,palette:'green'};
  c.lamps.push(lamp);
  flows.push((age,t,release)=>{
    const raised=smooth(3.47,4.79,age)*(1-smooth(0,.39,release));
    const float=Math.sin(t*1.27)*.67;
    m.visible=raised>.01;
    m.scale.setScalar(raised);
    m.position.set(x*(1-raised),13*(1-raised)+float,-247.45*(1-raised));
    lamp.y=y+8.36+float;
    m.updateMatrix();
  });
  yield;
}

function* tokens(c) {
  const {state,mini,add,flows}=c;
  const f=new Carving(),g=new Carving();
  const y=state.land.heightAt(-25,-143),a=-25,t=143;
  f.prism(a,y,-t,5.81,5.58,.68,honey,16);
  f.prism(a,y+.67,-t,4.11,3.8,.42,lime,16);
  f.prism(a,y+1,-t,1.28,1.54,1.24,honey,12);
  for(let j=0;j<3;j++){
    const b=j*1.17;
    const p=Array.from({length:25},(_,i)=>{
      const u=i*TAU/24,r=4.28-j*.47;
      return [r*Math.sin(u)*Math.sin(b),r*Math.cos(u),r*Math.sin(u)*Math.cos(b),.165];
    });
    g.tube(p,j===1?0x728270:gold,5);
  }
  g.prism(0,-1.44,0,.32,1.37,1.44,gilt,9);
  g.prism(0,0,0,1.37,.37,1.49,gilt,9);
  const wheel=add(mini,g,'gold','An armillary within an armillary');
  roundLamp(c,a,y+5.92,-t,.93);
  flows.push((age,t,release)=>{
    const open=smooth(3.4,4.34,age)*(1-smooth(0,.44,release));
    wheel.scale.setScalar(open);
    wheel.rotation.set(.16*Math.cos(t*.84),t*.34,.49*t);
    wheel.position.set(-25,y+2.31+open*3.61,-143);
    wheel.updateMatrix();
  });
  archlet(f,0,4,56,4.21,9.22,1.61,3.22,0x84704b);
  f.prism(-6,3,-56,2.56,2.12,11.38,honey,7);
  f.prism(-6,14.28,-56,3.01,.04,7.11,clay,7);
  f.prism(-6,21.31,-56,.81,.04,2.31,gold,7);
  roundLamp(c,-6,12.16,-53.63,.89,'scarlet');
  // The hand in Stillwater still presents its little key.
  f.turn(44,-132,[[-3.97,.83],[-.67,1.86],[1.41,2.25],[2.76,1.03]],0x90a296,6);
  for(let i=0;i<5;i++){
    const u=(i-2)*1.28;
    f.tube([[44+u*.55,.4,-132,.68],[44+u,2.13,-131,.49],[44+u*.84,3.12+.56*Math.sin(i+1),-131,.27]],0x9bab9b,5);
  }
  f.rod([44,3.41,-131.8],[44,8.42,-131.8],.37,gilt,5);
  for(let i=-1;i<=1;i++)f.rod([44,7.11,-131.8],[44+i*1.36,8.91,-131.8],.33,gilt,4,.17);
  roundLamp(c,44,8.42,-131.8,.73,'green');
  archlet(f,66,-1.8,132,3.31,7.94,.96,1.63,cream,PI/2);
  archlet(f,58,-1.8,149,3.91,6.88,1.43,4.23,0x9b8d6e);
  f.rod([59,-1.8,-149],[58,10.27,-149],.49,gold,6);
  archlet(f,58,-1.6,179,3.11,6.14,1.23,3.26,honey,.45);
  archlet(f,64.84,-1.8,163,2.93,7.92,1.21,1.14,lime,PI/2);
  f.turn(73,-163,[[-1.2,3.17],[.11,2.29],[2.78,1.65],[4.12,.18]],gold,8);
  roundLamp(c,72.36,2.77,-161.61,.8,'gold');
  f.prism(36.55,10.14,-255.63,5.62,5.38,.81,0xc69e69,14);
  const m=add(mini,f,'stonework','Little Observatory, shrine and ring of keys',2);
  c.lift(m,0,2.8,4.15);
  yield;
}
export function* buildTown(c) {
  yield* bridges(c);
  yield* city(c);
  yield* island(c);
  yield* tokens(c);
}
