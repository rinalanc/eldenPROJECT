import {glaze} from './carve.js';
import {skinPoint} from './heartwood.js';
import {TAU, clamp, mix, random, smooth} from './land.js';

// The ground colonies are seeded before the oaks and stone shelves.
// Keep a few probes per cap until the local banks have been carved.
// Only the candidate positions are stored, never a copy of the terrain.
export function buttonBed(land) {
  const cells=new Map(),buds=[];
  function sample(x,z) {
    const k=Math.floor(x)*128+Math.floor(z);
    const p={x,z,y:land.surface(x,z)};
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(p);
    return p;
  }
  function seed(entry,caps,places) {
    const [x,,z,angle,r,h]=entry,s=Math.sin(angle),c=Math.cos(angle);
    const foot=sample(x,z),edge=[];
    // The twelve outer vertices of the small bell meet the edge of
    // its gills. Check the centre too for tall roots under the crown.
    for(let i=0;i<12;i++) {
      const dx=caps.p[i*3]*r,dz=caps.p[i*3+2]*r;
      const q=sample(x+c*dx+s*dz,z+c*dz-s*dx);
      q.height=caps.p[i*3+1]*h;
      edge.push(q);
    }
    const centre=sample(x+(.17*c-.11*s)*r,z-(.17*s+.11*c)*r);
    centre.height=edge[0].height;
    edge.push(centre);
    buds.push({entry,places,foot,edge,centre,radius:Math.hypot(edge[0].x-centre.x,edge[0].z-centre.z)});
  }
  function support({p,f}) {
    for(let i=0;i<f.length;i+=3) {
      const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
      const x=p[a],z=p[a+2];
      if(z< -70||z>13||Math.abs(x)>12||p[a+1]>8)continue;
      const ux=p[b]-x,uz=p[b+2]-z,vx=p[c]-x,vz=p[c+2]-z;
      const det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-10)continue;
      const maxU=Math.max(x,p[b],p[c]),maxV=Math.max(z,p[b+2],p[c+2]);
      const lowU=Math.floor(Math.min(x,p[b],p[c])),lowV=Math.floor(Math.min(z,p[b+2],p[c+2]));
      for(let j=lowU;j<=maxU;j++)for(let k=lowV;k<=maxV;k++) {
        const probes=cells.get(j*128+k);
        if(!probes)continue;
        for(const q of probes) {
          const dx=q.x-x,dz=q.z-z;
          const u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det;
          if(u<0||v<0||u+v>1)continue;
          const y=p[a+1]*(1-u-v)+u*p[b+1]+v*p[c+1];
          if(y>q.y&&y<8)q.y=y;
        }
      }
    }
  }
  function plant() {
    const planted=[];
    buds.sort((a,b)=>b.radius-a.radius);
    for(const {entry,places,foot,edge,centre,radius} of buds) {
      const r=entry[4],base=foot.y-Math.min(.022,r*.041);
      if(foot.y-land.surface(foot.x,foot.z)>.59)continue;
      if(edge.some(p=>p.y>base+p.height-.018*r))continue;
      const y=base+centre.height;
      if(planted.some(([x,z,h,s])=>Math.abs(y-h)<.61*(s+radius)&&
          (centre.x-x)**2+(centre.z-z)**2<(.94*(radius+s))**2))continue;
      planted.push([centre.x,centre.z,y,radius]);
      entry[1]=base;
      places.push(entry);
    }
    cells.clear();
    buds.length=0;
  }
  return {seed,support,plant};
}

// A torn patch of veil is rooted in the actual triangle under each corner.
// Near the rolled lip a height-only approximation would float off the cap.
function tornVeil(out, caps, first, sides, rows, profile, r, seed, shaggy, light, grove) {
  const rand=random(seed^99103);
  const scales=grove && shaggy && r>.067;
  const bud=scales && r<.175;
  function sample(u,rho,lift) {
    const p=skinPoint(caps,first,sides,rows,u,(1-clamp(rho,.041,.999))**(1/profile));
    p[1]+=lift*r;
    return p;
  }
  const count=shaggy?36:sides>100?13:5;
  for(let k=0;k<count;k++) {
    // Ground colonies share the planting seed. Take only the original
    // three samples per patch from that stream and shape it independently.
    const u=shaggy?shaggy():rand(),rho=shaggy?shaggy(.153,scales ? .838 : .924):rand(.782,.973);
    const size=shaggy?shaggy(.017,.081):rand(.006,.022);
    if(bud&&k>13)continue;
    const scale=size*(bud ? 3.49 : scales ? 2.26 : shaggy ? (grove?1.73:1.54) : .83);
    const radial=scale*rand(.62,1.24),arc=scale*rand(.74,1.45)/(TAU*rho);
    const fleck=shaggy?glaze(0x451222,0xb13a2d,rand(.04,.81)):grove?0xad3435:0xed9260;
    const points=bud?6:shaggy?10:5;
    const tip=sample(u+arc*.19,rho+.15*radial,scale*(scales ? .49 : .29));
    if(scales){
      // Broken, raised pieces of the egg skin. A curled fragment keeps
      // its red top, with one exposed face and a dark, toothed cavity.
      const soot=glaze(0x240f18,0x612126,rand(.07,.71));
      const skin=glaze(0xad282d,0xe65845,rand(.25,.92));
      const centre=out.vertex(...tip,skin,light*rand(.69,1.19),u,rho);
      for(let i=0;i<points;i++) {
        const a=(i+rand(-.31,.31))*TAU/points;
        const d=rand(.44,1.21),du=Math.sin(a)*arc*d,dv=Math.cos(a)*radial*d;
        const lit=smooth(-.73,.79,Math.cos(a+.638));
        const rim=sample(u+.68*du,rho+.68*dv,scale*(.12+.27*lit+rand(-.13,.12)));
        const root=sample(u+du,rho+dv,-.138*scale);
        out.vertex(...rim,glaze(soot,fleck,lit),light*(.129+.634*lit),u+du,rho+dv);
        out.vertex(...root,soot,.139*light,u+du,rho+dv);
        const k=centre+1+2*i,next=centre+1+2*((i+1)%points);
        out.f.push(centre,k,next,k,k+1,next,next,k+1,next+1);
      }
      continue;
    }
    const center=out.vertex(...tip,fleck,light*rand(.638,.971),u,rho);
    for(let i=0;i<points;i++) {
      const a=(i+rand(-.29,.29))*TAU/points;
      const lip=rand(.39,1.27);
      const x=u+Math.sin(a)*arc*lip,y=rho+Math.cos(a)*radial*lip;
      const rise=rand(-.13,.18);
      const p=sample(x,y,scale*(grove && (i===0||i===(points>>1))?-.139:rise));
      out.vertex(...p,fleck,light*(.84+.41*Math.cos(a)),x,y);
      out.f.push(center,center+1+i,center+1+(i+1)%points);
    }
  }
}

// Close the centre with a fan of triangles. Retain the polar UVs on each
// spoke so one crease never drags a stripe across the whole crown.
function radialPlate(out,dye,sides,rows,inward,point,open=false) {
  const first=out.count,stride=sides+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++) {
    const u=i/sides,v=j/rows;
    out.point(point(u,v,i),dye,1,u,v);
  }
  if(open) {
    out.skin(first,sides,rows);
    return first;
  }
  out.skin(first+(inward?0:stride),sides,rows-1);
  const pole=first+(inward?(rows-1)*stride:0);
  for(let i=0;i<sides;i++) {
    const k=pole+i;
    if(inward)out.f.push(k,k+1,k+stride);
    else out.f.push(k+stride,k+1,k+stride+1);
  }
  return first;
}

// The crown expands first at the shoulder, then at its lip. A young bell
// keeps its rolled edge. The oldest caps flatten out and split along the
// long gills. Both meshes share their rim, including the irregular cuts.
export function sculptCap(caps, gills, stems, opt) {
  const {ox,oz,rim,r,sx,sz,squash,asymmetric,bowl,tilt,seed,detail,twist,shade}=opt;
  const rand=random(seed^308911), first=caps.count;
  const east=opt.crown==='east', west=opt.crown==='west', bell=opt.crown==='bell';
  const hero=east||west||bell||opt.crown==='blush';
  const crumple=opt.curl||0,opened=opt.opened||0;
  const young=opt.reaching?1:clamp((bowl-.447)*2.45+rand(-.15,.27));
  const weathered=(1-young)*rand(.45,1);
  const sides=opt.neck && detail===2 ? 64 : [12,24,56,144][detail],rows=[3,4,7,11][detail]+(bell?11:hero?3:0);
  const folds=[2,3,5,7][detail]+(bell?8:opt.neck?3:0),profile=1.06+young*.88;
  const natural=1.52+young*.59+rand(-.09,.23);
  const shoulder=east?1.73:natural;
  const sweep=(ox<0?-1:1)*rand(.29,.47)*(east ? -1.19 : hero ? .79 : 1);
  const sway=rand(-.054,.054);
  const capTint=glaze(0xad2637,0xee5a42,rand(.29,.89));
  const exposed=opt.reaching || r>3.3;
  const red=opt.vermilion?0xe55245:0xb55a3f;
  const gaps=new Float32Array(sides);
  if(detail>0)for(let n=0;n<[0,2,4,10][detail];n++) {
    const i=Math.floor(rand(0,sides)),depth=(.16+weathered)*rand(.021,.087);
    gaps[i]=depth;
    if(detail>1)gaps[(i+1)%sides]=depth*rand(.03,.56);
  }
  const ribs=Array.from({length:sides},(_,i)=>{
    const t=TAU*(i+rand(-.32,.32))/sides;
    const a=t+.043*Math.sin(4*t+twist)+.019*Math.cos(8*t-twist);
    const lobe=.038*Math.sin(3*a+twist)+.026*Math.cos(5*a-twist)+.012*Math.sin(11*a+twist);
    const edge=.027*Math.cos(3*a-twist)+.02*Math.sin(7*a+twist)+.009*Math.cos(18*a+twist);
    // The thin margin of the large canopy tapers rather than
    // breaking into deep rectangular bites along its leading edge.
    const tear=gaps[i]*(east ? .149 : 1),fold=Math.cos(a*12+twist)+.43*Math.sin(a*23+twist);
    const margin=detail ? (.005+rand(0,.012)+.004*Math.sin(16*a)+.078*tear)*(hero?.893:1) : 0;
    const tuck=crumple*(.139+.108*Math.sin(3*a+twist));
    const curl=crumple*((opt.nav ? .098 : 0)+.079*Math.cos(2*a+twist)+.098*Math.sin(a-.83));
    // The little cups turn upwards in scallops as they ripen. Both
    // surfaces follow this fold right to the edge of the split skin.
    const flare=opened*(.49+.147*Math.sin(4*a+twist)+.127*Math.cos(a+twist));
    // Shelf forms grow out to one side. A narrow heel stays next to
    // the stem, the broad outer fan lifts at the fluted margin.
    const wing=opt.fan ? 1-.317*Math.cos(a)**2+.293*Math.sin(a+twist) : 1;
    const heel=opt.fan ? .18*Math.sin(a+twist)-.221*Math.cos(a) : 0;
    return {a,lobe:east?.529*lobe:lobe,edge,tear,fold,margin,tuck,curl,flare,wing,heel,light:rand(.46,1.24),fine:rand(-.009,.009)*(east?.316:1)};
  });
  function point(rib,f,offset,angle,drift,lift) {
    const {a,lobe,edge,tear,fine}=rib,fringe=f**7;
    const radius=f*r*rib.wing*(1+lobe*f+(fine-tear)*fringe)*(1-rib.tuck*f);
    // The old eastern crown has grown towards the clearing. Its centre
    // leans over the gills while the gill roots stay on the stalk axis.
    const lean=east ? -.336*drift**1.41 : (west ? .064 : bell ? -.137 : asymmetric)*drift;
    let dx=radius*Math.sin(angle)+r*lean;
    let dz=radius*Math.cos(angle)*squash+r*sway*drift;
    const roll=f*(edge*(.61+weathered*.42)+fringe*(fine+tear*.47));
    const high=east ? f**1.36*(.079*Math.sin(a)**2+.019*Math.cos(a)+.034*Math.max(0,-Math.sin(a))**5) :
      opt.highLip ? .073*f*(.51+.49*Math.cos(a+.681)) : 0;
    const curl=(rib.curl+rib.flare+rib.heel)*f*f;
    let y=rim-tilt*(dx*sx+dz*sz)+r*(offset+high+Math.max(-.032,roll)*(east ? .378 : west?.791:1)+lift+curl);
    // The little bell still curls beneath itself. Tip the skirt out
    // towards the opening, turning the underside back to the throat.
    if(bell) {
      const round=smooth(.081,.972,f);
      const dip=.762+.238*Math.cos(angle);
      const curl=.037*Math.cos(3*angle-.46)+.022*Math.sin(5*angle+1.16);
      // Transition from the radial cuts into the hanging outer fold
      // without a hard step. The reverse of the lip is in the shade.
      const under=smooth(.523,.928,f)*(1-smooth(.002,.539,offset));
      const turn=1.072-.224*under+.017*round*Math.sin(4.*angle-.51);
      const opening=.124*round*Math.sin(angle+1.02);
      y+=r*opening*(1-under);
      dx*=turn;
      dz*=turn;
      y-=r*round*(.173*dip+.062*Math.cos(angle)-.04*Math.sin(angle)+curl);
      y-=r*.132*under*(.731+.269*Math.cos(angle));
      dx+=r*round*(.167-.012*Math.sin(angle)-.018*Math.cos(angle*2+.21));
    }
    // The two bells at the bend have opened on opposite flanks. Fold
    // the skin and gills together, leaving the stalk and throat fixed.
    if(opt.rimStyle) {
      const u=dx/r,d=dz/(squash*r);
      const outer=smooth(.255,.966,Math.hypot(u,d));
      const front=.68+.32*smooth(-.16,.59,d);
      if(opt.rimStyle==='upper') {
        const arch=.055*smooth(-1.04,-.875,u)+.071*Math.exp(-19*(u+.487)**2);
        const drop=.252*smooth(-.316,.057,u)*smooth(.519,.193,u);
        const tip=.193*smooth(.228,.67,u);
        dx*=1+outer*(.073-.413*smooth(-.093,.084,u));
        y+=r*outer*front*(arch+tip-drop);
      } else {
        const arch=.159*smooth(-1.036,-.793,u)*smooth(.023,-.451,u);
        const drop=.067*smooth(-.162,.16,u)*smooth(.912,.433,u);
        const tip=.055*smooth(.772,.991,u)-.037*smooth(-.922,-1.029,u);
        dx*=1+.051*outer*smooth(-.721,.6,u);
        y+=r*outer*front*(arch+tip-drop);
      }
    }
    return [ox+dx,y,oz+dz];
  }
  radialPlate(caps,capTint,sides,rows,true,(u,v,i)=>{
    const rib=ribs[i%sides],{a,tear,fold}=rib;
    const f=1-v**profile,arch=Math.max(0,1-f**shoulder);
    const seam=.027*fold*f*(1-f)+.037*weathered*f*Math.sin(v*6.1);
    const crown=east ? (bowl+.042)*arch**1.52 :
      bowl*arch**(1.03-.45*young+.17*weathered)*(west ? .96 : bell ? .89 : 1-.72*opened);
    const angle=a+.07*v*Math.sin(3*a+twist)+.024*Math.sin(7*v+9*a)*f*v*3;
    const p=point(rib,f,crown,angle,1-f,seam);
    const crease=smooth(.46,.008,v),cut=clamp(tear*13)*crease;
    const grain=f*(.088*fold+.38*(rib.light-.9)+.085*Math.sin(4*a-twist));
    const tint=glaze(capTint,0xff754c,.18*crease+.35*cut);
    const rake=hero ? .953+.117*Math.cos(3*a+twist+v*2.1)*f+.127*v : 1;
    const rind=opt.cup ? .87+.24*Math.cos(6*a+v*5+twist)*f+.21*crease*fold : 1;
    const lum=(.647+v*.489+.12*crease)*(1+grain-.66*cut)*rake*rind;
    // Trace the actual meridian, so the etching does not stretch
    // across the deliberately uneven spacing of the sculpted lobes.
    // Open the fan towards the shoulders, leaving longer upright cuts
    // near the edge. The two ends still meet on the same silk thread.
    const family=(east?.487:west?.523:bell?.32:.318)*(1-f);
    const leading=a+TAU*(i===sides?1:0);
    const shaft=(mix(leading,angle+(i===sides?TAU:0),.64)-family*Math.sin(a))/TAU;
    return [...p,shade*lum,hero?shaft:u,v,tint];
  });
  // Long lamellae reach the stem, shorter ones begin partway out. Their
  // exposed cutting edges catch the reflected red of the translucent lip.
  const neck=opt.neck;
  const underside=radialPlate(gills,red,sides,folds,false,(u,row,i)=>{
    const rib=ribs[i%sides],{a,light,fold}=rib;
    if(neck && !row) {
      const p=skinPoint(stems,neck.first,neck.sides,neck.rows,u-.25,1);
      return [...p,.057*shade,u,0];
    }
    const v=neck ? mix(neck.p[3]/r,1,row) : row;
    const bend=Math.sin(Math.PI*v);
    const turn=hero ? .48+1.28*v*v : .23+1.69*v;
    // Ease off the twist at the torn margin. A fully swept last row
    // doubles back on itself where a short rib meets a deep cut.
    const turnIn=opt.grove ? 1-.53*smooth(.57,.86,v) : 1;
    const angle=a+turnIn*((1-v)*sweep*turn+bend*(.016*fold+.049*Math.sin(4*a+twist+4*v)));
    const split=hero ? smooth(.21,.71+.124*Math.cos(6*a+twist),v) : smooth(.073,.593,v);
    const plate=i%2===0?(i%4?1:split):0;
    // The young bell rolls almost into a sphere. The mature undersides
    // flare out of the stalk, then swell again near the tips of the gills.
    const hollow=east ? .051*(1-v)+.052*bend : west ? .019*bend : 0;
    const fan=neck ? smooth(.017,.31,row) : 1;
    const lobe=east ? -(.017*Math.sin(3*a+twist+1.8*v)+.042*smooth(.47,.91,-Math.sin(a)))*bend :
      opt.cup && neck ? -.079*bend : 0;
    const depth=(bell ? -.291*(1-v*v)**.571-.028*plate*bend :
      hollow-.055*(1-v)-bend*(.079+.037*plate*fan)+lobe)-rib.margin*v**6;
    const p=point(rib,v,depth,angle,0,0);
    if(neck) {
      const u=1-row;
      p[0]+=(neck.p[0]-ox)*u;
      p[2]+=(neck.p[2]-oz)*u;
    }
    const glint=plate*light*(.91+.24*Math.sin(a*7+twist+v*6.25));
    // A broad lobe casts its own shadow. Only a narrow broken line on
    // the pleat gets the warm bounce from the underside of the rim.
    const bounce=hero ? (bell?2.123:east?1.922:1.68)*(.83+.28*Math.sin(5*a+twist-3*v)+.19*fold) : 1;
    const lum=shade*(.045+glint*(exposed ? .83 : .63)*bounce*fan)*(.27+.67*v+.27*v**7);
    return [...p,lum,u,v];
  },!!neck);
  // A steep reverse view can meet the dipped lip before the main
  // parasol. Anchor camera-only contacts to the two projecting folds.
  if(opt.rimStyle==='upper') {
    for(const [u,v,w,h] of [[0,.85,.137,.173],[.75,.95,.084,.122]]) {
      const [x,y,z]=skinPoint(gills,underside,sides,folds,u,v);
      opt.nav.trunk(x,z,w*r,h*r,y-.021*r,true);
    }
  }
  if(opt.garden)opt.garden((u,v)=>skinPoint(gills,underside,sides,folds,u,v));
  // The ragged skin at the margin turns inward over the gill tips.
  if(detail)stems.surface(0xbc4434,sides,1,(u,v,i)=>{
    const rib=ribs[i%sides];
    const p=point(rib,1,-rib.margin*(1-v),rib.a,0,0);
    return [...p,shade*(.14+1.043*v)*rib.light,u,v*.053];
  });
  if(opt.shaggy||detail>1)tornVeil(stems,caps,first,sides,rows,profile,r,seed,opt.shaggy,shade,opt.grove);
}
