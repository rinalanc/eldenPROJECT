import {cutHeight,cutWeight,makeGlen} from './city-glen.js';
import {Carving,glaze} from './carve.js';
import {PI,TAU,random,mix,smooth,hash,noise,gorge} from './land.js';
import {archPoint,pendant,taper} from './masonry.js';
import {mountainInk} from './porphyry.js';
import {spruce} from './upper-spruce.js';
import {makeUplands} from './south/upland.js';
import {gradePass,lipHeight,lipStation} from './south/upland-pass.js';
import {returnInk} from './south/upland-plate.js';

const banks=11.6;
const center=(side,t)=>side*(116.74+7.44*Math.sin(.0567*t+side)+3.97*Math.cos(.117*t+side*2));
function river(x,t) {
  const flank=Math.sign(x)||1;
  const bend=.5+.5*Math.sin(.096*t-1.531*flank);
  const midline=Math.max(Math.abs(x-center(flank,t))/(5.963+11.318*bend**2),
    Math.abs(t-135)/167.8,Math.max(0,(26-Math.abs(t-86))*.109));
  const southern=Math.max(Math.abs(t+39.117+4.997*Math.sin(.071*x)+3.103*Math.cos(.123*x))/
    (9.937+5.816*Math.cos(.121*x+1.32)),Math.abs(x)*.00885);
  const northern=Math.max(Math.abs(t-304.364-7.216*Math.sin(.072*x)+1.825*Math.cos(.153*x))/
    (8.926+5.139*Math.sin(.086*x)),Math.abs(x)*.00864);
  return Math.min(midline,southern,northern);
}
const edge=(x,t)=>Math.max(x-86.5,-x-81,t-278,-t-15);
const notch=(x,t)=>smooth(267,289,t)*smooth(7,34,x)*smooth(105,63,x);
function height(x,t,h) {
  const a=smooth(0,17,edge(x,t));
  if(!a)return h;
  const n=noise(.043*x,.036*t,84),f=noise(.171*x,.144*t,571),wet=river(x,t);
  const hills=20.61+19.96*n+9.763*(f-.49)+9.197*Math.pow(noise(.086*x,.052*t,21),3);
  const grade=smooth(1.04,3.107,wet);
  const channel=6.63+2.78*f+8.84*smooth(.701,1.247,wet)+5.62*grade;
  let level=mix(channel,hills,grade);
  level=mix(level,-10.927+2.087*(n-.5),gorge(x,t)*smooth(154,117,Math.abs(x)));
  level-=Math.max(0,level-27.6)*.853*notch(x,t);
  // The final bank stays dry at the ends of the two lakes and
  // at the lip above the gorge, even where the rock shelves away.
  const north=smooth(322,326,t);
  const south=smooth(-19.87,-23.83,t)*smooth(-27.99,-24.11,t);
  const rim=Math.abs(t-86);
  const lip=smooth(90.5,100.5,Math.abs(x))*smooth(10.91,12.98,rim)*smooth(16.13,13.18,rim);
  const bank=Math.max(north,south,lip);
  const hill=mix(h,level,a);
  return mix(hill,Math.max(hill,banks+.019+.316*f),bank);
}
function grain(x,t,r) {
  const n=noise(x*.183,t*.134,617),patch=noise(.043*x,.067*t,195);
  const low=glaze(0x2a4636,0x827741,r*.317+patch*.524);
  const g=glaze(low,0x887761,smooth(.62,1.81,r)*n);
  const lum=.583+.478*n+.207*patch;
  return {r:g.r*lum,g:g.g*lum,b:g.b*lum};
}

// T runs north, world Z south. The newer road begins on Z=16 at the
// metre-spaced samples of the original survey, including across the gate.
function airborne(land,x,t,h) {
  if(t===-16)return land.south.surface(x,16);
  const y=height(x,t,h);
  return t<4?mix(h,y,smooth(-16,4,t)):y;
}

// The outer belt is below the walls and hidden from the roads. In the air
// it rolls away into wooded lochs. Only the outermost samples change and
// the original survey is put back byte for byte as the rider dismounts.
function* extendGround(state,live) {
  const {studio,land}=state;
  const fade=(x,t)=>Math.max(smooth(0,12,edge(x,t))*smooth(-16,4,t),cutWeight(x,t));
  const repeat=[],terrain=[],displaced=[],ridges=[];
  const brook=new Carving(),glints=new Carving(),skirt=new Carving();
  function flood(x,t,h) {
    const q=river(x,t);
    return h<banks+.074&&((q<1.319&&edge(x,t)>9)||cutWeight(x,t)>.018);
  }
  function tarn(x,t) {
    const wet=noise(.137*x,.26*t,141),light=noise(.468*x,.62*t,14);
    const hue=glaze(0x326e60,0x80b490,.542*wet+.317*light);
    return [x,banks,-t,.782+.868*wet+.38*light,x*.21,t*.22,hue];
  }
  const rnd=random(8130),eddies=random(19387),ripple=random(163281);
  const ground=studio.group.children.filter(mesh=>mesh.name==='Heather and red earth');
  const south=studio.group.children.filter(mesh=>mesh.name==='Peat banks of the Long South');
  const border=[];
  for(const m of south) {
    const {position,color}=m.geometry.attributes;
    if(m.geometry.boundingBox.min.z!==16)continue;
    for(let i=0;i<position.count&&position.getZ(i)===16;i++) {
      const x=position.getX(i);
      border[x+288]=[color.getX(i),color.getY(i),color.getZ(i)];
    }
  }
  const lowerWoods=studio.group.children.filter(mesh=>mesh.userData.lowerShoulder);
  for(const m of studio.group.children){
    if(!m.isMesh||!m.geometry||!m.geometry.attributes)continue;
    if(m.name==='The mountains beyond the pale'||m.name==='Bedding of the far ridge'){
      if(m.name==='The mountains beyond the pale'){
        ridges.push({mesh:m,ground:m.material,sky:returnInk(m.material)});
      }
      const attr=m.geometry.attributes.position;
      const hi=attr.array,lo=hi.slice();
      let shifted=false;
      for(let i=0;i<hi.length;i+=3) {
        const x=hi[i],t=-hi[i+2],h=hi[i+1];
        const amount=notch(x,t);
        const y=h-Math.max(0,h-23.84)*amount*.734;
        // Cut the same channel through the distant ridge beneath the
        // high aqueduct. From below, the full mountain is restored.
        const cross=x-42.81-(t-277.86)*.229;
        const valley=t>263&&t<361?smooth(266,279,t)*smooth(356,320,t)
          *smooth(20.43,8.637,Math.abs(cross)):0;
        lo[i+1]=y-valley*Math.max(0,y-7.43);
        // Keep the foot of the first distant ridge under the surveyed
        // hills. Otherwise small bright facets can break through a
        // wooded slope near the two flanking lochs when seen from above.
        const rim=Math.max(Math.abs(x-1.5)-155.5,Math.abs(t-131)-195);
        if(rim<9&&t<259&&m.name==='The mountains beyond the pale'){
          const cover=smooth(9,-4,rim)*smooth(259,226,t);
          const ground=airborne(land,x,t,land.surface(x,-t));
          lo[i+1]-=Math.max(0,lo[i+1]-ground+4.12)*cover;
        }
        if(lo[i+1]!==h)shifted=true;
      }
      if(!shifted)continue;
      // Raking light must follow the cut through the mountain, even on
      // the narrow faces of the gorge. Restore the survey before yielding.
      const original=hi.slice(),normal=m.geometry.attributes.normal;
      const highNormals=normal.array.slice();
      hi.set(lo);
      m.geometry.computeVertexNormals();
      const lowNormals=normal.array.slice();
      normal.array.set(highNormals);
      hi.set(original);
      displaced.push({attr,hi:original,lo},{attr:normal,hi:highNormals,lo:lowNormals});
    }
    if(m.name==='The lower gorge'||m.name==='The moat of the bird'||m.name==='Stillwater'||
       m.name==='Hartwater'||m.name.startsWith('Royal parasols')||m.name==='Cypresses of the inner garden'){
      repeat.push(m);
    }
  }
  yield;
  for(const mesh of ground) {
    terrain.push(mesh);
    const {position,color,normal}=mesh.geometry.attributes;
    const hi=position.array,base=color.array;
    let has=false;
    for(let i=0;i<hi.length;i+=3)if(hi[i+2]>=11||fade(hi[i],-hi[i+2])>0){has=true;break;}
    if(!has)continue;
    const original=hi.slice(),lo=hi.slice(),tone=base.slice(),water=[];
    for(let i=0;i<hi.length;i+=3) {
      const x=hi[i],t=-hi[i+2],h=cutHeight(x,t,airborne(land,x,t,hi[i+1]));
      const k=fade(x,t);
      if(!k&&t> -11)continue;
      lo[i+1]=h;
      const g=grain(x,t,h/29);
      tone[i]=mix(base[i],g.r,k);
      tone[i+1]=mix(base[i+1],g.g,k);
      tone[i+2]=mix(base[i+2],g.b,k);
      if(t< -11) {
        const j=x+288,a=border[Math.floor(j)],b=border[Math.ceil(j)];
        for(let n=0;n<3;n++)tone[i+n]=mix(tone[i+n],mix(a[n],b[n],j%1),smooth(-11,-16,t));
      }
      if(flood(x,t,h))water[i/3]=true;
    }
    const ids=mesh.geometry.index.array;
    for(let j=0;j<ids.length;j+=3) {
      const ia=ids[j],ib=ids[j+1],ic=ids[j+2];
      if(!water[ia]&&!water[ib]&&!water[ic])continue;
      const point=k=>tarn(lo[k*3],-lo[k*3+2]);
      const a=point(ia),b=point(ib),c=point(ic);
      brook.triangle(a,b,c,0x76805e);
      const swell=cutWeight(a[0],-a[2])&&-a[2]<287?eddies:rnd;
      if(swell()<.782) {
        // Dapple the surface in broken groups. Placing one slash at
        // every face centre exposes the regular survey grid from above.
        const d=ripple(.07,.84),e=(1-d)*ripple(.08,.914);
        const x=a[0]+d*(b[0]-a[0])+e*(c[0]-a[0]);
        const z=a[2]+d*(b[2]-a[2])+e*(c[2]-a[2]);
        const w=swell(.27,1.26),width=swell(.033,.114);
        const color=swell()<.28?0xe8bd76:0xa0c890,light=swell(.54,1.03);
        const crease=noise(x*.089,z*.141,872);
        if(crease<.287||river(x,-z)>1.14)continue;
        const a0=1.42+.83*(crease-.5)+ripple(-.17,.17);
        const dx=Math.cos(a0),dz=Math.sin(a0);
        const point=(s,t,h=0)=>[x+s*dx-t*dz,banks+.066+h,z+s*dz+t*dx];
        glints.triangle(point(-w,.09),point(w*.714,-.03),point(-.12,width+.047,.004),color,light);
        if(crease>.572) {
          const gap=ripple(.163,.53),r=ripple(.41,1.37);
          glints.triangle(point(w*.268,gap),point(-r*w,gap+.093),point(-w*.66,gap+width+.036,.01),
            color,light*ripple(.57,.93));
        }
      }
    }
    // Restore the slopes of the unaltered inner survey exactly. The new
    // contours get area-weighted normals from the same indexed cells.
    const highNormals=normal.array.slice();
    position.array.set(lo);
    mesh.geometry.computeVertexNormals();
    const lowNormals=normal.array.slice();
    for(let i=0;i<hi.length;i+=3) {
      const k=Math.max(fade(hi[i],-hi[i+2]),smooth(11,16,hi[i+2]));
      for(let j=0;j<3;j++)lowNormals[i+j]=mix(highNormals[i+j],lowNormals[i+j],k);
    }
    normal.array.set(highNormals);
    position.array.set(original);
    mesh.geometry.boundingSphere.radius+=26;
    displaced.push({attr:position,hi:original,lo},{attr:color,hi:base.slice(),lo:tone},
      {attr:normal,hi:highNormals,lo:lowNormals});
    yield;
  }
  // This apron reaches well underneath the folded ridges. Its inner
  // contour coincides with every edge sample of the land.
  // Two staggered bands of spruce and a lower, lighter stand follow the
  // fold of the northern shoulder. Root each tree on the actual triangle
  // strip so there is no floating treeline on the high return approach.
  const cedar=new Carving(),grove=random(88016);
  function stand(offset,cols) {
    const types=[spruce(0),spruce(1)],p=skirt.p;
    for(const j of [2,3,5]){
      let previous=17;
      for(let i=0;i<cols-1;i++){
        const a=3*(offset+j*cols+i),b=a+3,c=a+3*cols;
        if(p[a]<previous||p[a]>87)continue;
        previous=p[a]+grove(1.387,3.574);
        const thickness=noise(p[a]*.087,-p[a+2]*.061,2193);
        if(thickness<.282||grove()<.128)continue;
        const n=1+Math.floor(2.87*thickness);
        for(let k=0;k<n;k++){
          const u=grove(0,.661),v=grove(.017,.47)*(1-u);
          const at=axis=>p[a+axis]*(1-u-v)+p[b+axis]*u+p[c+axis]*v;
          const h=grove(4.66,9.893)*(.42+.811*thickness)*(k?.683:1);
          const w=h*grove(.531,.958);
          cedar.append(types[k%2],at(0),at(1)-h*.116,at(2),grove(0,TAU),w,h,w,grove(.481,.943));
        }
      }
    }
  }
  const outside={};
  function apron(samples,ax,az,bx,bz,side) {
    const count=samples.length-1,rows=11,offset=skirt.count;
    const contour=outside[bx?'north':side<0?'west':'east']=[];
    skirt.surface(0x414f38,count,rows,(a,f,i,j)=>{
      const span=f*(68+113*f),v=samples[i];
      // Turn the two side skirts northward before the throat of the
      // pass. The old slopes and their spruce remain unchanged at T>=194.
      const footWeight=bz?smooth(-16,105,v):1;
      const pull=bz?147*Math.max(0,1-(v+16)/210)**1.4:0;
      const x=ax+(bx?v+(v-1.5)*span/155.5:span*side*mix((288-Math.abs(ax))/181,1,footWeight));
      const t=az+(bz?v+(v-131+pull)*span/195:span*side);
      const rough=i===0||i===count?0:f*footWeight;
      const dx=bz&&i===0?lipStation(ax,f):x+rough*4.173*(hash(i,j,7111)-.5);
      const dt=t+rough*3.92*(hash(i,j,551)-.5);
      const foot=height(dx,dt,0);
      const over=14.622+35*noise(.031*dx,.031*dt,92)+13*noise(.086*dx,.113*dt,114);
      let h=mix(foot,over,smooth(0,1.3,f))-.156*f;
      if(bz&&dt<4)h=mix(lipHeight(dx,land.surface(dx,16)),h,smooth(-16,4,dt));
      if(j===0)h=airborne(land,dx,dt,land.surface(dx,-dt));
      if(j===rows)contour.push([dx,h,-dt]);
      return [dx,h,-dt,rnd(.723,1.21),dx*.052,dt*.052,grain(dx,dt,h*.018)];
    });
    if(az===326)stand(offset,count+1);
  }
  apron(land.xs,0,326,true,false,1);
  yield;
  const flanks=land.ts.filter(t=>t>=-16);
  apron(flanks,-154,0,false,true,-1);apron(flanks,157,0,false,true,1);
  yield;
  live.mount(brook,'water','The upper lochs');
  live.mount(glints,'foam','The light on the lochs');
  live.mount(skirt,returnInk(mountainInk(studio,5)),'Below the border crags');
  live.mount(cedar,'leaf','Spruce on the northern shoulder');
  const shoulder=yield* gradePass(land,south,displaced,studio.group.children);
  yield* makeUplands(state,live,outside,shoulder);
  let active=false;
  return function update(engaged) {
    if(engaged!==active){
      active=engaged;
      for(const {mesh,ground,sky} of ridges)mesh.material=active?sky:ground;
      for(const {attr,hi,lo,mesh} of displaced) {
        attr.array.set(active?lo:hi);
        attr.needsUpdate=true;
        if(mesh){mesh.computeBoundingBox();mesh.computeBoundingSphere();}
      }
    }
    if(!active)return;
    for(const mesh of lowerWoods)mesh.visible=false;
    for(const mesh of terrain)mesh.visible=true;
    for(const mesh of south)mesh.visible=true;
    for(const mesh of repeat)mesh.visible=true;
  };
}


function wildCap(blue) {
  const f=new Carving(),r=blue?.364:.457;
  f.turn(0,0,[[0,.094,.557],[.319,.052,.889,.039],[.616,.039,.93,.019],[.763,.117,1.044]],0xd0ae78,6);
  f.turn(0,0,[[.679,.118,.641],[.69,r*.841,.873],[.736,r,1.061]],0xe4b071,8);
  f.turn(0,0,[[.732,r,.663],[.814,.962*r,.99],[.941,r*.664,1.16],[.998,r*.216,1.28],[1.004,0,1.347]],
    blue?0xb73d2b:0xe04d36,8,0,(p,a)=>{p[1]+=.062*Math.sin(a)*p[2];return p;});
  for(let j=0;j<7;j++) {
    const k=j*2.39,x=r*(j%2?.43:.771)*Math.sin(k),z=r*(j%2?.43:.771)*Math.cos(k);
    const y=j%2?.982:.913;
    f.triangle([x+.019,y+.017,z-.026],[x-.038,y+.019,z+.004],[x+.036,y+.039,z+.038],0xffcb7b,1.1);
  }
  return f;
}
function* upperWoods({land},live,floor) {
  const rnd=random(229179);
  const trees=[[],[]],caps=[[],[]],thicket=new Carving();
  function root(x,t){
    const y=height(x,t,land.surface(x,-t));
    if(edge(x,t)>0&&y<banks+.43&&river(x,t)<1.78)return null;
    if(t>71&&t<101&&y<.719)return null;
    if(t>189&&t<273&&Math.abs(x)<62)return null;
    if(t>111&&t<188&&x>6&&x<79)return null;
    if(x<0&&x> -39&&t>107&&t<176)return null;
    if(t>155&&t<184&&Math.abs(x)<22)return null;
    if(Math.abs(x)<18&&t> -11&&t<189)return null;
    return y;
  }
  // In the navigable volume all emergent trees sit below the existing
  // roofline. The distant woods gain height near open passes.
  function clearance(x,t,y) {
    if(x< -81||x>87||t< -13||t>278)return 19;
    let safe=floor(x,-t,.37,15)-y-2.861;
    for(let j=0;j<4;j++){
      const a=j*PI*.5;
      safe=Math.min(safe,floor(x+1.61*Math.sin(a),-t+1.61*Math.cos(a),.37,15)-y-1.96);
    }
    return safe;
  }
  for(let j=0;j<485;j++) {
    if(!(j%74))yield;
    const px=rnd(-168,169),pt=rnd(-66,328);
    const radius=rnd(6.1,22.7),n=rnd(6,28);
    const density=noise(px*.042,pt*.042,33);
    if(density<.263)continue;
    const type=rnd()<.609?1:0;
    for(let k=0;k<n;k++) {
      const a=k*2.391,r=Math.sqrt(rnd())*radius;
      const x=px+r*Math.sin(a),t=pt+r*Math.cos(a);
      const y=root(x,t);
      if(y===null||y>43.18||x< -152||x>155||t< -63||t>322)continue;
      const H=Math.min(clearance(x,t,y),rnd(3.44,9.773)*(1.11-.223*r/radius));
      if(H<1.92)continue;
      const shape=rnd()<.879?type:1-type;
      const w=rnd(.764,1.251)*H;
      trees[shape].push([x,y-.151*H-.21,-t,a,w,H,w,rnd(.716,1.26)]);
    }
  }
  for(let i=0;i<118;i++){
    if(!(i%59))yield;
    const x=i<62?rnd(-99,90):rnd()<.5?rnd(-101,-54):rnd(86,112);
    const t=i<62?rnd(-34,62):rnd(87,247);
    if(Math.abs(x)<31&&t>0)continue;
    const n=rnd(4,18),span=rnd(5.687,14.813);
    for(let j=0;j<n;j++){
      const b=j*2.427,d=span*Math.sqrt(rnd());
      const sx=x+Math.cos(b)*d,st=t+Math.sin(b)*d;
      const y=root(sx,st);
      if(y===null)continue;
      const h=Math.min(clearance(sx,st,y),rnd(2.816,8.433));
      if(h<1.831)continue;
      const w=h*rnd(.711,1.131);
      caps[j%2].push([sx,y-.36,-st,b,w,h,w,rnd(.74,1.43)]);
    }
  }
  // The sparse woods around the three causeways break into heather.
  // Slumped, angular boulders cast a broken damp shadow along each bank.
  for(let i=0;i<1484;i++) {
    if(!(i%353))yield;
    const x=rnd(-143,149),t=rnd(-55,305);
    const h=root(x,t);
    if(h===null||h>40.43)continue;
    const scale=rnd(.49,2.776),h0=Math.min(clearance(x,t,h),rnd(.384,1.521)*scale);
    if(h0<.414)continue;
    const v=glaze(0x384a32,0x858149,rnd());
    const y=cutHeight(x,t,h);
    const lean=rnd(-.42,.43),angle=rnd(0,PI);
    if(t< -13)continue;
    const base=y+airborne(land,x,t,land.surface(x,-t))-h;
    thicket.turn(x,-t,[[base-.693*scale,.75*scale,.448],[base+.431*h0,.864*scale,.818],
      [base+.744*h0,.6*scale,1,lean],[base+h0,.073*scale,1.068,.44]],v,5,angle);
  }
  // Windblown clusters contour the bald slope under the ruined viaduct.
  for(const [x,t,r] of [[61.7,273.21,5.08],[66.31,270.116,3.721],[82.3,273.291,4.2],
    [85.782,271.36,6.911],[76.441,267.311,5.213],[65.884,277.992,4.316],[89.27,266.695,8.14]]) {
    for(let i=0;i<26;i++) {
      const a=2.397*i,w=r*Math.sqrt(rnd()),px=x+Math.sin(a)*w,pt=t+Math.cos(a)*w;
      const y=height(px,pt,land.surface(px,-pt));
      const h=Math.min(clearance(px,pt,y),rnd(2.532,6.271));
      if(h<1.884)continue;
      trees[i%3?1:0].push([px,y-.261*h,-pt,a,h*.903,h,h*.907,rnd(.61,1.107)]);
    }
  }
  // The outer survey is coarser than the walking terrain. Sink each
  // root to the rendered triangle when the analytic hillside is higher.
  const {xs,ts,ys}=land;
  const sample=(axis,x)=>{
    let a=0,b=axis.length-1;
    while(b-a>1){const i=(a+b)>>1;if(x<axis[i])b=i;else a=i;}
    return a;
  };
  const h=(i,j)=>cutHeight(xs[i],ts[j],airborne(land,xs[i],ts[j],ys[i+j*xs.length]));
  for(const stand of [...trees,...caps]){
    for(let j=stand.length-1;j>=0;j--){
      const p=stand[j];
      if(p[2]>13||cutWeight(p[0],-p[2])>.15)stand.splice(j,1);
    }
    for(const p of stand) {
      const x=p[0],t=-p[2];
      if(edge(x,t)<=0||x<xs[0]||x>xs[xs.length-1]||t<ts[0]||t>ts[ts.length-1])continue;
      const i=sample(xs,x),j=sample(ts,t);
      const a=(x-xs[i])/(xs[i+1]-xs[i]),b=(t-ts[j])/(ts[j+1]-ts[j]);
      const floor=a+b>1?h(i+1,j+1)*(a+b-1)+h(i+1,j)*(1-b)+h(i,j+1)*(1-a):
        h(i,j)*(1-a-b)+h(i+1,j)*a+h(i,j+1)*b;
      p[1]=Math.min(p[1],floor-.071);
    }
    yield;
  }
  live.mount(thicket,'leaf','Fern and heath on the hillside');
  for(let j=0;j<2;j++) {
    live.scatter(spruce(j),trees[j],'leaf','The high forest',201,89);
    yield;
    live.scatter(wildCap(j),caps[j],'stonework','The high caps',187,92);
  }
}


function* cliffChapels({land},live) {
  const rnd=random(7949),stone=new Carving(),moss=new Carving(),gilt=new Carving(),fires=new Carving();
  const basalt=0x68645b,oat=0xc09264,ash=0x9e8b6e,shadow=0x312e2b;
  const low=(x,t)=>height(x,t,land.surface(x,-t));
  function ruin(x,t,h,r,broken=false) {
    const y=low(x,t),n=7+Math.floor(rnd(2,5)),yaw=rnd(0,TAU);
    const level=h+y;
    const get=(a,v,w)=>[x+w*Math.sin(a),level+v,-t+w*Math.cos(a)];
    stone.turn(x,-t,[[y-6,1.631*r,.61],[y+.03,1.383*r,.722],[y+.229*h,1.05*r,.79],
      [level-2.43,.917*r,.823],[level-1.94,r,.98],[level-1.58,r*1.08,1],
      [level-.272,r*1.062,1.13],[level,r,1.218]],ash,n,yaw,(p,a,j)=>{p[3]*=.842+.224*Math.cos(a*3.8+j*.119);return p;});
    for(let j=0;j<n;j++) {
      const a=j*TAU/n+yaw,u=(j+.5)*TAU/n+yaw;
      const edge=broken?rnd(-6,3.2):rnd(.851,1.243);
      const [px,py,pz]=get(a,0,.985*r);
      if(edge>0)stone.prism(px,level-.453,pz,r*.194,r*.141,edge+.512,ash,5);
      stone.rod(get(a,-h-3,1.364*r),get(a,-1.75,r),r*.211,basalt,5,r*.117);
      const c=broken&&j%2?shadow:0xd97d37;
      const p1=get(u,-6.211,.981*r),p2=get(u,-3.916,.981*r);
      stone.rod(p1,p2,.316,shadow,5,.247);
      if(c!==shadow)fires.rod(get(u,-5.957,1.035*r),get(u,-4.128,1.035*r),.157,c,5,.143);
      if(j%2===0) {
        const root=get(a,-1.47,1.103*r);
        moss.tube([[...root,.45,1.28],[...get(a,-3.741,1.069*r),.314],[...get(a+.133,-rnd(5.4,9.7),r),.036]],0x55623a,4);
      }
    }
    if(!broken) {
      stone.prism(x,level-1.56,-t,r*.857,r*.771,2.362,shadow,7);
      taper(stone,x,level+.762,-t,.955*r,2.57*r,0x42433f,10);
      const top=level+.754+r*2.57;
      gilt.prism(x,top-.644,-t,.097,.058,2.05,0xb98642,5);
      const flag=new Carving();
      pendant(flag,0,0,0,.489*r,2.329,0xa2392a);
      gilt.append(flag,x,top+1.041,-t,.169);
    }else{
      stone.prism(x,level-.67,-t,.947*r,.981*r,.612,shadow,n);
    }
  }
  function arcade(x0,t0,x1,t1,h,count,ruined=false){
    const q=new Carving(),d=Math.hypot(x1-x0,t1-t0),step=d/count;
    const yaw=Math.atan2(t1-t0,x1-x0);
    const r=step*.406,b=step*.092,rise=r*1.56;
    const base=h-rise-1.32;
    for(let j=0;j<=count;j++){
      const u=j*step;
      q.box(u,(base-1)*.5,0,b*2.314,base+2,3.099,basalt,.829,.137);
      q.box(u,base-.323,0,b*2.883,.741,3.848,ash,1,.138);
      q.box(u,base+rise*.498,0,b*1.974,rise+.122,2.946,ash,.913);
      for(const s of [-1,1]) {
        q.rod([u,1,3.299*s],[u,base-.6,1.603*s],b,ash,6,b*.596);
        q.rod([u,base-.251,1.521*s],[u,h+.755,1.193*s],b*.42,oat,5,b*.381);
      }
      if(j===count||ruined&&(j===2||j===3))continue;
      const mid=u+step*.5;
      for(const s of [-1,1]) {
        const pt=(v,y,z)=>[mid+v*s,base+y,z];
        for(let k=0;k<8;k++) {
          const [a,b0]=archPoint(r,rise,k/8),[c,d0]=archPoint(r,rise,(k+1)/8);
          const taper=z=>[pt(a,b0,z),pt(c,d0,z),pt(c,rise+.947,z),pt(a,rise+.947,z)];
          q.wall(taper(-1.437),taper(1.437),ash,rnd(.841,1.12));
          for(const side of [-1,1])q.rod(pt(a,b0,1.479*side),pt(c,d0,1.479*side),.175,oat,5);
        }
      }
      q.box(mid,h-.146,0,step,.417,3.464,ash,1,.094);
      for(let k=0;k<5;k++){
        if(ruined&&rnd()<.382)continue;
        q.box(u+(k+.5)*step*.2,h+.342,1.216,.861,.726,.513,oat,.87);
      }
    }
    if(t0>=-16)stone.append(q,x0,0,-t0,yaw);
  }
  arcade(88.347,203.117,146.379,218.711,37.688,7);
  arcade(-89.631,174.783,-139.154,138.18,37.43,7,true);
  yield;
  arcade(88.51,172.961,90.125,214.127,32.586,5,true);
  arcade(-132.14,260.31,-81.684,263.931,41.419,6);
  arcade(-18.18,-24.66,33.46,-59.763,41.77,7,true);
  yield;
  for(const args of [
    [91.416,204.326,22.123,2.992,true],[94.644,198.563,18.194,2.346,false],
    [90.631,174.88,18.136,3.221,true],[147.519,218.495,15.291,3.176,false],
    [138.442,221.559,18.167,3.117,true],[151.61,211.21,19.213,1.837,false],
    [-90.981,171.933,20.96,3.135,true],[-98.077,175.31,13.146,2.238,true],
    [-88.064,265.19,15.748,2.28,false],[-91.932,263.147,20.167,2.469,true],
    [-112.681,26.672,24.415,3.716,false],[-105.613,29.143,19.292,2.841,true],
    [95.624,45.232,18.346,2.316,false],[94.365,96.169,18.781,3.216,true],
    [98.33,100.11,11.368,1.872,true],[-93.22,107.646,17.14,2.769,true]
  ])ruin(...args);
  // Haze softens the relief on the farther arches. Leave the northern
  // arcade at full value to tie it to the crossing directly below it.
  for(let i=0;i<stone.c.length;i++)stone.c[i]*=.634;
  arcade(67.617,279.171,87.338,282.617,47.884,4,true);
  ruin(80.146,281.681,13.996,2.496,true);
  ruin(75.022,281.237,7.986,1.678,true);
  ruin(84.531,282.341,9.817,1.363,false);
  yield;
  live.mount(stone,'cityAshlar4.28','The aqueducts and the ruined keeps');
  live.mount(gilt,'cloth','Pennants on the outer towers');
  live.mount(fires,'lantern','Small fires in the highlands');
  live.mount(moss,'leaf','Creepers on the high road');
}

function* faultLines({land,studio},live,floor) {
  const rnd=random(1759),ribs=new Carving(),skirts=new Carving(),brook=new Carving();
  // Fluted spurs split the long faces of the eroded mountains. A dark
  // vein through the bottom of each ridge connects the two slopes.
  function spur(x,t,h,r,reach,crown=false) {
    const angle=rnd(-.64,.64),lean=Math.cos(angle),tilt=Math.sin(angle);
    if(t<10)return;
    const top=airborne(land,x,t,land.surface(x,-t))+h;
    const n=crown?29:17;
    const profile=[[1.62,-.113,.32],[1,.119,.481],[.775,.391,.723],[.749,.506,.78],
      [.593,.548,.817],[.573,.749,.861],[.412,.849,.876],[.389,.884,.931],
      [.223,.917,.976],[.128,1,1.08],[0,1.014,1.097]];
    const seed=(x*t)|0;
    ribs.surface(0x575950,n,profile.length-1,(a,t0,i,j)=>{
      const [w,l,q]=profile[j],seam=hash(i%n,seed,12),chip=hash(i%n,j,seed);
      const r1=w*(1.07+.594*(seam-.61)+.265*(chip-.493));
      const u=Math.sin(a*TAU)*r1*r;
      const d=Math.cos(a*TAU)*r1*r*reach;
      const px=x+u*lean+d*tilt-.193*h*t0;
      const pt=t+d*lean-u*tilt+.102*h*t0;
      const split=.134*Math.cos(a*TAU*3+.19*seed)+.098*(chip-.53)+.148*(seam-.49);
      const y=top-h*(1-l)+h*split*Math.min(w*3,1);
      const b=airborne(land,px,pt,land.surface(px,-pt));
      let maxY=mix(b-5,y,smooth(0,.2,t0));
      if(edge(px,pt)<2)maxY=Math.min(maxY,floor(px,-pt,.37,20)-2.91);
      // The abutments are set into rock. Keep the openings and upper
      // course of the western aqueduct clear of the fluted outcrops.
      if(px< -92&&pt>119&&pt<184) {
        const foot=138.18+(px+139.154)*.73911;
        const slot=smooth(13.9,3.43,Math.abs(pt-foot))*smooth(-143,-134,px);
        maxY-=Math.max(0,maxY-24.73)*slot;
      }
      const pigment=glaze(0x273731,crown?0x82846a:0x716851,.73*t0+.123*chip);
      return [px,maxY,-pt,q*(.471+.619*seam+.316*chip),a,t0,pigment];
    });
  }
  for(let j=0;j<157;j++){
    if(!(j%37))yield;
    const a=TAU*(j+.36)/157;
    const x=144.92*Math.sin(a),t=133.77+193.46*Math.cos(a);
    if(t>273&&x> -22&&x<84||river(x,t)<1.45)continue;
    const w=rnd(4.12,15.72),h=rnd(5.17,22.01)*(t>254?.74:1);
    spur(x,t,h,w,rnd(.52,1.59),j%3===0);
  }
  for(let j=0;j<54;j++) {
    if(!(j%27))yield;
    const t=rnd(1.79,271.43),x=(j%2?1:-1)*rnd(91.346,103.115);
    if(river(x,t)<1.74||t>68&&t<99||t>160&&t<223)continue;
    spur(x,t,rnd(5.6,17.53),rnd(3.29,8.92),rnd(.537,1.42));
  }
  for(const s of [-1,1]){
    for(let k=0;k<8;k++){
      const x=s*(79.684+k*8.13),t=86+(k%2?1:-1)*11.21;
      const y=height(x,t,land.surface(x,-t));
      const r=rnd(2.93,5.165);
      skirts.turn(x,-t,[[-13,r*1.211,.343],[-2,r,.47],[y*.423,r*.86,.633],
        [y*.716,r*.693,.742],[y+.591,r*.421,1.014],[y+1.946,.041,1.118]],0x716754,7,rnd(0,TAU));
    }
  }
  // Water thins over the lip, then falls freely into the lower gorge.
  // One continuous profile is used by all the adjoining strands.
  for(const side of [-1,1])for(const sign of [-1,1]){
    const t=86+sign*12.8,x=center(side,t);
    const w=side>0?3.461:2.161;
    for(let k=0;k<14;k++){
      const width=w*rnd(.72,1.211)/14,offset=w*(k/14-.5);
      const bow=rnd(.673,1.167),tone=rnd(.761,1.298);
      brook.surface(k%3===1?0x9bb798:0x649085,1,13,(u,q)=>{
        const reach=-4.721+9.184*q-.519*Math.sin(TAU*q);
        const h=banks+.019-21.22*Math.max(0,(q-.398)/.602)**2;
        return [x+(offset+u*width)*(1+q*q*.371),h,-t+sign*bow*reach,tone,(k+u)/14,h*.217];
      });
    }
  }
  live.mount(ribs,mountainInk(studio,6),'The fluted spurs');
  live.mount(skirts,'stonework','The cleft of the waterfall');
  live.mount(brook,'falls','Rain from the upper lakes');
}

export function* makeHighlands(state,floor) {
  const {studio}=state;
  const objects=[];
  function track(m) {
    if(!m)return;
    m.userData.sky=true;m.visible=false;
    objects.push(m);
  }
  const live={
    mount(shape,brush,name){track(studio.mount(shape,brush,name,Infinity,false));},
    scatter(shape,poses,brush,name,range,cell) {
      const offset=studio.group.children.length;
      studio.scatter(shape,poses,brush,name,range,cell,false);
      for(let i=offset;i<studio.group.children.length;i++)track(studio.group.children[i]);
    }
  };
  const update=yield* extendGround(state,live);
  yield* upperWoods(state,live,floor);
  yield* cliffChapels(state,live);
  yield* makeGlen(state,live,floor,height);
  yield* faultLines(state,live,floor);
  return engaged=>{
    update(engaged);
    for(const m of objects)m.visible&&=engaged;
  };
}
