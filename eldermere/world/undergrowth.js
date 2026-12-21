import {Carving, glaze, ring} from './carve.js';
import {blade} from './grove.js';
import {leaflet} from './heartwood.js';
import {strata} from './slate.js';
import {PI, TAU, random, noise, mix, smooth, pathMargin, roadX, roadWidth, branchDistance, westDistance} from './land.js';

// A few water-worn stones lie in the old stream bed before the first oak.
// Moss fingers and small liverworts follow the same surface as the stone.
function streamStone(out,x,y,z,w,h,d,tint,phase,light) {
  const rnd=random((x*31138+z*7019)|0),coat=glaze(tint,0x738142,0.815);
  const shape=(a,t,lift=0)=>{
    const theta=1.91*t-0.339;
    const r=Math.cos(theta),s=Math.sin(a),c=Math.cos(a);
    const wave=0.083*Math.cos(3*a+phase)+0.057*Math.cos(5*a-1.76*t)+0.039*Math.sin(9*a+1.11*t);
    const k=r*(0.977+wave+0.031*Math.sin(13*t+2*a))+lift;
    const u=x+w*(k*s+0.136*t),v=z+d*(k*c-0.117*t);
    const grit=noise(6*u,6*v,284);
    const rise=Math.sin(theta)*0.917+(0.076*s+0.045*Math.sin(a*4-0.3))*r+lift*t;
    const py=y+h*(rise+0.069*(grit-0.5));
    const cover=smooth(0.234,0.614,rise+0.37*(grit-0.7)+wave*r*0.52);
    const value=(0.559+0.271*rise)*(0.791+0.377*grit)*light;
    return [u,py,v,value,a/TAU,t,glaze(tint,coat,cover)];
  };
  out.surface(tint,36,13,(u,t)=>shape(u*TAU,t));
  for(let i=0;i<17;i++) {
    const a=i*2.397,tail=[],start=rnd(0.564,0.82),end=rnd(0.31,0.489);
    for(let j=0;j<=9;j++) {
      const t=mix(start,end,j/9),q=a+0.043*Math.sin(j*0.819+a);
      const p=shape(q,t,0.014);
      tail.push([p[0],p[1],p[2],0.017-j*0.0012]);
      const side=j%2?1:-1;
      blade(out,p,q+side*1.04,rnd(0.046,0.092),rnd(0.008,0.037),rnd(0.012,0.033),
        glaze(0x435b34,0x9d9a4a,rnd()),rnd(0.69,1.16),0.43);
    }
    out.tube(tail,0x62642e,4);
    const crown=shape(a,rnd(0.53,0.893),0.009);
    for(let k=0;k<7;k++)blade(out,crown,k*2.396,rnd(0.034,0.116),rnd(0.047,0.183),
      rnd(0.009,0.022),glaze(0x405535,0xadb05e,rnd()),rnd(0.58,1.24),0.563);
  }
}

// Old turf rounds over the stones on either side of the mushroom walk.
// Keep the buried footprint and let the crown lean away from the trail.
function turfStone(out,x,y,z,w,h,d,phase,light) {
  const n=w>.86?24:16,base=out.count,sign=x<0?-1:1;
  const damp=smooth(-6.73,-11.51,z);
  const top=glaze(0x3b4a31,0x676639,.52+.396*Math.sin(phase));
  light*=1-.427*damp;
  out.surface(top,n,8,(u,v)=>{
    const a=u*TAU,turn=1.979*v-.478,crest=Math.sin(turn);
    const seam=Math.cos(3*a+phase+.638*v)+.427*Math.sin(7*a-phase+.519*v);
    const r=Math.cos(turn)*(.927+.086*seam+.036*Math.cos(8*v+2*a));
    const px=x+w*(Math.sin(a)*r+sign*(.207+.096*damp)*v*v);
    const pz=z+d*(Math.cos(a)*r-.097*v*v);
    const py=y+h*(crest+.051*seam*r+.114*sign*r*Math.sin(a));
    const moss=smooth(.269,.851,crest+.139*seam);
    return [px,py,pz,Math.max(.117,.28+.489*crest+.083*seam)*light,u,v,glaze(0x43342f,top,moss)];
  });
  const high=out.vertex(x+w*sign*(.207+.096*damp),y+h,z-d*.097,top,.78*light);
  for(let i=base+8*(n+1);i<high-1;i++)out.f.push(i,i+1,high);
}

// Offset rings break the silhouette of each slab. Larger escarpments use the
// same strata and overhanging seams as the loose pieces along the trail.
export function rock(out, rnd, x,y,z, w,h,d, tint = 0x77715d, n = 7, moss = false, lean = 0) {
  const phase = rnd(0,TAU), scale = rnd(0.48,0.91);
  const contour = ring(n, angle => {
    const a = angle+phase+rnd(-0.14,0.14);
    return [w*Math.sin(a)*rnd(0.81,1.09),d*Math.cos(a)*rnd(0.81,1.09), rnd(0.7,1.14)];
  });
  const row = (radius,rise,light,dx,dz) => contour.map(([u,v,s]) => [
    x+u*radius*rnd(0.88,1.1)+dx+rise*lean, y+h*(rise+rnd(-0.08,0.08)),
    z+v*radius*rnd(0.88,1.09)+dz, light*s
  ]);
  const a = row(0.91,-0.3,0.25,0,0), b = row(1,0.46,0.77,0,0);
  const c = row(scale,0.91,1,rnd(-0.18,0.18)*w,rnd(-0.18,0.18)*d);
  const top = moss ? glaze(tint,0x8c9844,rnd(0.48,0.97)) : tint;
  const nearStream=x>1.91&&x<5.33&&z>-1.71&&z<4.87;
  const nearSummit=Math.abs(x)>2.4&&Math.abs(x)<5.6&&z< -109&&z> -119.1;
  const nearWalk=Math.abs(x)<4.95&&z>(x>2?-18:-12)&&z< -2.1&&w>.32&&h>.193;
  if(moss&&(nearWalk||(nearStream||nearSummit)&&w>0.48&&h>0.67)&&Math.abs(lean)<0.3) {
    // Retain each facet's pigment samples to leave the seeded forest intact.
    let light=0;
    for(let i=0;i<n;i++)light+=rnd(0.6,1.1)+rnd(0.55,1)+rnd(0.65,0.91)+rnd(0.8,1.13);
    if(nearWalk)turfStone(out,x,y,z,w,h,d,phase,light/(n*3.379));
    else streamStone(out,x,y,z,w,h,d,tint,phase,light/(n*3.379));
    return;
  }
  // The lichen advances unevenly down the weathered shoulder. Carry its
  // edge across the facet diagonals, even on the smaller loose stones.
  const bevel=moss&&w>0.47&&w<2.42&&d>0.28&&h>0.29&&h<2.64&&Math.abs(lean)<0.3&&pathMargin(x,-z)>0.02;
  const tones=[];
  for (let i = 0; i < n; i++) {
    const j = (i+1)%n;
    out.quad(a[i],a[j],b[j],b[i],tint,rnd(0.6,1.1));
    const low=rnd(0.55,1),high=rnd(0.65,0.91);
    if(bevel)tones.push([low,high]);
    else {
      const ci=moss?c[i].concat(0,1,top):c[i],cj=moss?c[j].concat(1,1,top):c[j];
      out.triangle(b[i],b[j],ci,tint,low);
      out.triangle(ci,b[j],cj,tint,high);
    }
    out.triangle(c[i],c[j],[x+lean,y+h*1.04,z],top,rnd(0.8,1.13));
  }
  if(!bevel)return;
  const steps=w>0.81?3:2;
  out.surface(tint,n*steps,2,(u,v,k,row)=>{
    const i=Math.floor(k/steps)%n,j=(i+1)%n,q=(k%steps)/steps;
    const field=(ring,l)=>mix(ring[i][l],ring[j][l],q);
    const angle=u*TAU,fall=0.473+0.184*Math.sin(angle*7+phase)+0.152*Math.cos(angle*4-phase);
    const f=row===1?fall:v;
    const offset=row===1?0.098+0.042*Math.sin(angle*11+phase):0;
    const axis=(l,center)=>center+(mix(field(b,l),field(c,l),f)-center)*(1+offset);
    const light=mix(field(tones,0),field(tones,1),f)*mix(field(b,3),field(c,3),f);
    const coat=row===0?tint:row===2?top:glaze(tint,top,0.39+0.27*Math.sin(phase+angle*5));
    return [axis(0,x),mix(field(b,1),field(c,1),f),axis(2,z),light,u,v,coat];
  });
}

function fern(rnd) {
  const detail = new Carving();
  for (let k = 0; k < 8; k++) {
    const a = TAU*k/8 + rnd(-.4,.4);
    const h = rnd(.214,.623), length = rnd(.47,.997);
    const leaf = glaze(0x304835,0x75874d,rnd());
    const path = [];
    for (let j = 0; j <= 7; j++) {
      const t = j/7, u = length*t**1.21;
      const az=a+.37*t*Math.sin(3*a+1.67*t);
      const p = [Math.sin(az)*u,h*(Math.sin(t*2.83)+.16*t),Math.cos(az)*u];
      path.push([...p,.012*(1-t*.92),az]);
      if (!j) continue;
      const scale = (.067+.146*Math.sin(t*PI))*length;
      for (const sign of [-1,1]) {
        const turn = az+sign*(1.36-.91*t);
        const lum = rnd(.65,1.16)*(.51+t*.58);
        const span=scale*(1+.21*Math.sin(k+j*1.72+sign));
        leaflet(detail,p,turn,span,scale*(.58-t),span*.217,leaf,lum,.19,true);
      }
    }
    // A narrow rachis runs through every pair of leaflets, so even
    // bending grass in the wind has no detached tips.
    detail.surface(0x8e8944,1,7,(u,t,i,j)=>{
      const [x,y,z,w,az]=path[j],off=w*(i*2-1);
      return [x+off*Math.cos(az),y,z-off*Math.sin(az),i ? .91 : .42,u,t];
    });
  }
  return detail;
}
function lily(rnd) {
  const shape = new Carving();
  for (let i = 0; i < 15; i++) {
    const a = i*2.39, h = rnd(.134,.471), length = rnd(.17,.48);
    leaflet(shape,[0,0,0],a,length,h,.067,glaze(0x31533f,0x87934d,rnd()),rnd(.61,1.06),.51,i%3!==0);
  }
  return shape;
}
function grass(rnd) {
  const shape = new Carving();
  for (let i = 0; i < 7; i++) {
    const x = rnd(-0.13,0.13), z = rnd(-0.13,0.13);
    const a = rnd(0,TAU), w = rnd(.009,.026);
    const dx = Math.sin(a), dz = Math.cos(a), lean = rnd(-.173,.219);
    const h=rnd(.156,.379),dye=glaze(0x344d35,0x7a8545,rnd());
    const mx=x+dx*lean*.28,mz=z+dz*lean*.28;
    const base=shape.vertex(x-dz*w,-.062,z+dx*w,dye,.23,0,0);
    shape.vertex(x+dz*w,-.062,z-dx*w,dye,.37,1,0);
    shape.vertex(mx-dz*w*.73,h*.62,mz+dx*w*.73,dye,.53,0,.59);
    shape.vertex(mx+dz*w*.67,h*.53,mz-dx*w*.67,dye,.81,1,.59);
    shape.vertex(x+dx*lean,h,z+dz*lean,dye,1.09,.5,1);
    shape.f.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4);
  }
  return shape;
}

// A leaf that has been pressed into the track. Its midrib is still bent
// and one or two lobes have curled away from the ground. The silhouette
// is cut into the actual blade so the curl reads from either direction.
function oakLeaf(out,surface,rnd,x,z,angle,length,colour) {
  const dx=Math.sin(angle),dz=Math.cos(angle);
  const width=length*rnd(.139,.241),bend=rnd(-.87,.72);
  const roll=rnd(-.53,.64),twist=rnd(.46,1.072);
  const shade=rnd(.44,.891);
  const edge=[.008,.179,.677,.519,1,.664,.912,.503,.768,.386,.46,.047];
  out.surface(colour,2,edge.length-1,(u,t,i,j)=>{
    const side=i-1;
    const off=width*(bend*t*t+side*edge[j]*(1+.182*Math.cos(4.71*t+side)));
    const d=length*(t+.029*Math.abs(side)*Math.sin(13.63*t+side));
    const px=x+dx*d+dz*off,pz=z+dz*d-dx*off;
    const curve=(i===1?.084:.019)+Math.max(0,side*roll)*edge[j]*t*twist+.132*t**6;
    const y=surface(px,pz)+.0017+width*curve;
    const lum=shade*(.43+.57*t)*(i===1?1.39:i===2?.914:.66);
    return [px,y,pz,lum,u,t];
  },true);
}

function oakLitter(fallen,surface) {
  const rnd=random(872353);
  const stains=[0x916336,0xab5f30,0x846840,0x814326,0x74723b,0xb38446];
  // Leaves gather behind the pebbles and to the lee of the moss.
  // A few lie across the track at the outside of the bend.
  for(const [x,z,w,d,n] of [
    [-.547,3.564,.243,.272,4],[-.489,2.162,.187,.207,4],
    [.378,2.304,.118,.257,4],[.572,2.706,.212,.341,3],
    [-.736,1.305,.346,.438,5],[.339,1.581,.163,.144,2],
    [-.714,.462,.354,.221,5],[.879,.819,.252,.289,5],
    [-.886,-.639,.33,.593,8],[.975,-.301,.363,.42,6],
    [-1.027,-2.206,.437,.423,7],[.946,-1.648,.426,.561,6],
    [-.867,-3.946,.31,.635,7],[.738,-3.516,.421,.69,6]
  ]){
    const wind=rnd(-.791,.47);
    for(let k=0;k<n;k++){
      const px=x+rnd(-w,w),pz=z+rnd(-d,d);
      const pile=fallen.get(Math.floor(px/20)*64+Math.floor(pz/20));
      if(!pile)continue;
      const a=wind+(k%2?PI:0)+rnd(-1.136,1.37);
      const length=rnd(.083,.201)*(k===0?1.36:1);
      oakLeaf(pile,surface,rnd,px,pz,a,length,stains[rnd(0,stains.length)|0]);
    }
  }
  // Twigs snapped into the mud, catching a hairline of ochre on one side.
  for(const [x,z,a,length] of [[-.343,2.457,-.984,.458],
    [-.684,1.402,1.997,.483],[.677,1.378,-2.183,.451],[-.753,-.116,-2.31,.594],
    [.982,-1.04,-.361,.338],[-1.174,-2.28,1.21,.617]]){
    const pile=fallen.get(Math.floor(x/20)*64+Math.floor(z/20));
    if(!pile)continue;
    const path=[];
    for(let k=0;k<=7;k++){
      const t=k/7,turn=a+.117*Math.sin(4.13*t)+rnd(-.051,.053);
      const px=x+length*t*Math.sin(turn),pz=z+length*t*Math.cos(turn);
      const y=surface(px,pz)+.007*Math.sin(t*PI);
      path.push([px,y,pz,.011*(1-.731*t),.67+.31*t]);
      if(k===4){
        const step=a+rnd(.57,1.183),u=px+.141*Math.sin(step),v=pz+.141*Math.cos(step);
        pile.rod(path[k],[u,surface(u,v)+.004,v],.0058,0x785133,4,.0021,.74);
      }
    }
    pile.tube(path,0x915732,5,.814);
  }
}

function scatterHerbs(studio, land, rnd) {
  const giant = [], leaf = [], grassSeeds = [], loam = [], loose = [];
  const mostly = (x,z,scale) => [x,land.surface(x,z)-0.024,z,rnd(0,TAU),scale,scale*rnd(0.8,1.22),scale,rnd(0.65,1.42)];
  const deposit = (x,t,margin) => {
    if (x<0 && x>-5.7 && t>51.6 && t<60.2) return;
    if (t>139 && t<156 && x>-7.36 && x<0.81) margin=Math.min(margin,-0.5);
    const z = -t, value = noise(x*0.69,t*0.68,715);
    if (margin < -0.38) {
      if (rnd() < 0.59) loam.push(mostly(x,z,rnd(0.052,0.18)));
      if (rnd() < 0.23 && margin > -1.47) grassSeeds.push(mostly(x,z,rnd(0.28,0.56)));
      if (rnd() < 0.34) loose.push(mostly(x,z,rnd(0.19,0.79)));
      return;
    }
    const roll = rnd();
    if (roll < 0.05 && margin > 0.05 && value > 0.27) giant.push(mostly(x,z,rnd(0.59,1.41)));
    else if (roll < 0.19 && value > 0.22) leaf.push(mostly(x,z,rnd(0.48,1.28)));
    else if (roll < 0.36) loam.push(mostly(x,z,rnd(0.13,0.49)));
    else if (roll < 0.45) loose.push(mostly(x,z,rnd(0.16,0.95)));
    else if (value > 0.28) {
      for (let j = 0; j < 1+value*3; j++) {
        grassSeeds.push(mostly(x+rnd(-0.24,0.25),z+rnd(-0.29,0.32),rnd(0.55,1.63)));
      }
    }
  };
  for (let i = 0; i < 9980; i++) {
    const t = i < 3200 ? rnd(-11,32) : rnd(25,197);
    if (t > 71.3 && t < 100.7) continue;
    const dx = rnd(-1,1)*(roadWidth(t)+rnd(0,5.6));
    deposit(roadX(t)+dx,t,Math.abs(dx)-roadWidth(t));
  }
  for (let i = 0; i < 3710; i++) {
    const x = rnd(4,73), t = rnd(115,190), d = branchDistance(x,t);
    if(x>12 && x<39.27 && t>127.73 && t<151.21)continue;
    if (d > 5.25 || land.surface(x,-t) < -2.12 || (t > 148 && t < 182 && x > 38)) continue;
    deposit(x,t,d-1.53);
  }
  for (let j = 0; j < 58; j++) {
    const x = (j%2 ? -1 : 1)*rnd(1.89,3.4);
    giant.push(mostly(x,rnd(-8.2,4.7),rnd(0.55,1.2)));
  }
  const shard = new Carving(), litter = new Carving();
  rock(shard,rnd,0,0,0,.493,.29,.366,0x846b55,5);
  for (let i = 0; i < 4; i++) {
    const x = rnd(-0.27,0.27), z = rnd(-0.26,0.26), a = rnd(0, TAU);
    const dye=[0x80502e,0x874237,0x92723d,0xbc8346][i];
    leaflet(litter,[x,0,z],a,rnd(.095,.23),.004,rnd(.035,.066),dye,.93,.061);
  }
  // The west trail and cave exit lie outside the main forest scatter.
  // Match their covering to the nearby ferns without changing the woodland.
  const edge=random(29204);
  const plant=(target,x,t,s)=>{
    target.push([x,land.surface(x,-t)-0.027,-t,edge(0,TAU),s,s*edge(0.64,1.14),s,edge(0.65,1.27)]);
  };
  for(let i=0;i<2373;i++) {
    const west=i<1211,x=west?edge(-32,-2):edge(14,51),t=west?edge(119,157):edge(148,190);
    const d=west?westDistance(x,t):branchDistance(x,t);
    if (d>4.91||x>37&&t<182||Math.hypot(x+25,t-143)<4.3) continue;
    if (d<1.46) {
      plant(edge()<.64?loam:loose,x,t,edge(0.08,0.22));
      continue;
    }
    const f=edge(),s=edge(0.47,1.63);
    if (f<0.09) plant(giant,x,t,s);
    else if (f<0.26) plant(leaf,x,t,s*0.85);
    else if (f<0.39) plant(loam,x,t,s*0.397);
    else {
      for(let k=0;k<4;k++) plant(grassSeeds,x+edge(-0.27,0.27),t+edge(-0.34,0.34),s*edge(0.49,1.06));
    }
  }
  const verge=random(3785);
  for (let i=0;i<372;i++) {
    const side=i%2?-1:1,x=side*verge(1.29,4.83),t=verge(107.12,123.18);
    const h=verge(0.51,1.27),f=verge();
    if(Math.abs(x)<2.11)plant(f<0.61?loam:loose,x,t,h*0.311);
    else if(f<0.08)plant(giant,x,t,h);
    else if(f<0.317)plant(leaf,x,t,h);
    else plant(grassSeeds,x,t,h);
  }
  const beyondSeat=([x,,z])=>x<64.57||x>67.43||Math.hypot(x-66,z+132.655)>1.421;
  // In the gap between the two old oaks above the first bend, banks
  // of bracken follow the slope in broken bands. The upper bank is
  // sparse where the rock shows through the shallow soil.
  const hill=random(17239);
  for(let i=0;i<25;i++) {
    const x=hill(-15.9,-5.84),t=hill(6.77,12.41)+.17*(-x-8);
    const spread=hill(.34,1.14);
    for(let j=0;j<7;j++) {
      const a=j*2.395,w=spread*hill(.17,1.12),u=x+w*Math.sin(a),v=t+w*Math.cos(a);
      const size=spread*hill(.616,1.43);
      if(j===0)plant(giant,u,v,size*1.17);
      else if(j<3)plant(leaf,u,v,size);
      else plant(grassSeeds,u,v,size*1.42);
    }
  }
  // Sparser, low-growth sedges beside the travelled rut, tall ones in
  // the open. Keep the positions and the distribution seed unchanged.
  for(const plants of [grassSeeds,giant,leaf])for(const p of plants) {
    const x=p[0],z=p[2];
    if(z< -72)continue;
    const bent=smooth(3.24,.7,Math.abs(x-roadX(-z)));
    const lush=noise(x*.73,z*.79,3266);
    const approach=smooth(-9,-12,z)*smooth(-21,-18,z)*smooth(1.43,.66,Math.abs(x-.8));
    const crossing=smooth(-17,-20,z)*smooth(-49,-45,z)*smooth(1.24,.58,Math.abs(x-.23));
    const trampled=Math.max(approach,crossing);
    p[5]*=(1-.37*bent)*(1-.81*trampled);
    p[4]*=1-.41*trampled;
    p[6]*=1-.41*trampled;
    p[7]*=(.49+.51*lush)*(1-.19*bent);
  }
  studio.scatter(fern(rnd),giant.filter(beyondSeat),'grass','Bracken and polypody',18,13);
  studio.scatter(lily(rnd),leaf,'grass','Tongue fern',22,17);
  studio.scatter(grass(rnd),grassSeeds,'grass','Marsh grass',19,13);
  // Keep the travelled centre bare where the path curves around the peat.
  const trampled=(x,z)=>z>-.34&&z<4.72&&Math.abs(x+.097*Math.sin(z*1.431))<.34;
  studio.scatter(shard,loam.filter(([x,,z])=>!trampled(x,z)),'stone','Chert and gravel',24,23);
  // Dry leaves take the same subdued, cross-grained marks as the stones.
  // Conform each corner to the path. A single buried instance clips into
  // rectangular flecks on slopes, and raising it leaves the tips hovering.
  const fallen=new Map();
  for(const [x,,z,yaw,sx,sy,sz,light] of loose) {
    if(trampled(x,z))continue;
    const key=Math.floor(x/20)*64+Math.floor(z/20);
    if(!fallen.has(key))fallen.set(key,new Carving());
    const pile=fallen.get(key),start=pile.p.length;
    pile.append(litter,x,0,z,yaw,sx,sy,sz,light);
    for(let i=start;i<pile.p.length;i+=3) {
      const p=pile.p;
      p[i+1]=land.surface(p[i],p[i+2])+.0016+Math.max(0,p[i+1]);
    }
  }
  oakLitter(fallen,land.surface);
  for(const pile of fallen.values())studio.mount(pile,'stonework','Fallen leaves',16,false);
}
export const verge=(x,t)=>x>5.38&&x<10.719&&t>115.972&&t<123.011;
export function makeUndergrowth({studio,land,nav,buttonBed}) {
  const rnd = random(617728);
  scatterHerbs(studio,land,rnd);
  for (let k = 0; k < 7; k++) {
    const debris = new Carving();
    for (let i = 0; i < 128; i++) {
      const t = k*30+rnd(-13,17);
      if (t > 71 && t < 101 || t > 156) continue;
      const side = rnd() < 0.5 ? -1 : 1;
      const x = roadX(t)+side*rnd(roadWidth(t)+0.3,12);
      if(x>10.67 && t>124 && t<153)continue;
      if (x<0 && x>-5.7 && t>51.6 && t<61.2) continue;
      const r = rnd(0.13,1.36);
      if (pathMargin(x,t) < r*0.81 || !nav.clear(x,-t,r) || westDistance(x,t) < 1.23+r) continue;
      // Low scree behind the west oriel. Keep the new height on
      // the collider too. The old boulders hid the town as soon
      // as the player looked down the line of the window.
      const oriel=x < -2.34 && x > -6.74 && t>61.2 && t<66.89;
      const y = land.surface(x,-t), h = r*rnd(0.34,1.54)*(oriel?.227:1);
      const gap=t< -5.2&&Math.abs(x)<3.97+r;
      rock((clearRill(x,t)||verge(x,t)||gap)?new Carving():debris,rnd,x,y-0.11,-t,r,h,r*rnd(0.43,1.24),0x766856,6,true);
      if (!gap && h > 0.74) nav.trunk(x,-t,r*0.74,h,y-0.11);
    }
    if(k<=2)buttonBed?.support(debris);
    strata(studio,debris,'Mossy outcrops',72,true);
  }
}
import {clearRill} from './stream.js';
