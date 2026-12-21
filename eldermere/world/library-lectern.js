import * as THREE from 'three';
import {PI,TAU,smooth,random,mix} from './land.js';
import {ring,glaze} from './carve.js';
import {bookPoint} from './library-book.js';
import {desk,bell,perches,chamber,island,aisle} from './library-route.js';
import {oak,walnut,brass,ivory,iron,blood,chain,candle,cappedTurn,crest,scoring,tallRibs} from './library-studio.js';

function volume({pieces,mount},book,schedule) {
  const q=pieces();
  const {hide,gilt,oak:wood,paper}=q;
  // Split fore-edges follow the curvature of each stack up to the last
  // sheet. A comb of slightly mismatched page lengths catches the beam.
  schedule(()=>{
    for(const side of [-1,1]) {
      const ends=(s,v,h,f=1)=>{
        const [x,y,z]=bookPoint(s*side,v);
        const a=h<.001?.016:.008;
        return [x+(v-.5)*a*f,mix((v-.5)*.213-.119,y-.0045,h),z*(1+.011*a*f)];
      };
      for(const v of [0,1]) {
        paper.surface(0xd3ad76,25,20,(s,h,i,j)=>{
          const [x,y,z]=ends(s,v,h);
          const edge=(v-.5)*(.009*Math.sin(7*j)+.003*Math.sin(j+i*.381));
          return [x+edge,y,z,.61+.28*(j%2)+.121*Math.cos(j*.811)];
        });
      }
      paper.surface(0xe1bd7e,15,20,(v,h,i,j)=>{
        const [x,y,z]=ends(1,v,h);
        return [x,y,z+side*(.003*Math.sin(7*j)+.0014*Math.sin(i*.85)),.65+.33*(j%2)+.113*Math.sin(.76*j)];
      });
      for(const v of [0,1]) {
        for(let t of [.05,.3,.55,.81]) {
          const line=[];
          for(let i=0;i<=17;i++) {
            const [x,y,z]=ends(i/17,v,t,1.2);
            line.push([x+(v-.5)*.009,y,z,.00112]);
          }
          hide.tube(line,0x946744,3,.79);
        }
      }
    }
  });
  // Engraved metalwork is set into the sloping writing surface. Everything
  // below these raked layers, including the stretcher, stays plumb.
  const binding=pieces(),a=binding.gilt,o=binding.oak;
  schedule(()=>{
    o.box(0,-.245,0,1.307,.165,1.913,walnut,.83,.026);
    o.box(0,-.195,0,1.319,.076,1.937,oak,1.19,.026);
    o.box(-.67,-.19,0,.064,.087,1.774,oak,1.123,.009);
    o.box(-.686,-.166,0,.027,.061,1.711,0x7c3021,1.12,.004);
    for(let k=0;k<14;k++) {
      const y=-.23+k*.004,z=.938-.165*(k%3);
      const points=[];
      for(let i=0;i<25;i++)points.push([-.703,y+.001*Math.sin(i*.913+k*1.143),mix(-z,z,i/24),.00073]);
      o.tube(points,k%3?0x552e27:0xbb6740,3);
    }
    binding.hide.box(0,-.138,0,1.091,.042,1.55,blood,1.09,.012);
    binding.hide.box(0,-.127,0,1.077,.031,1.542,0x7a2320,1.19,.012);
    a.box(0,-.136,0,1.101,.005,1.559,brass,1.16,.014);
    for(let side of [-1,1]) {
      const z=side*.769;
      a.rod([-.52,-.11,z],[.52,-.11,z],.005,ivory,5);
      for(let sign of [-1,1]) {
        const x=sign*.656,b=side*.949;
        const L=[[x,b],[x-.248*sign,b],[x-.225*sign,b-.032*side],
          [x-.126*sign,b-.054*side],[x-.069*sign,b-.123*side],
          [x-.035*sign,b-.243*side],[x,b-.255*side]];
        const section=y=>L.map(([px,pz])=>[px,y,pz]);
        a.wall(section(-.166),section(-.14),brass,1.23);
        a.tube(L.slice(1).map(([px,pz])=>[px,-.137,pz,.0044]),ivory,5);
        a.box(x,-.18,b-.11*side,.024,.104,.224,0xba7e38,1.11,.004);
        a.box(x-.117*sign,-.182,b,.234,.096,.012,brass,1.13,.003);
        for(let [f,g] of [[.029,.031],[.029,.178],[.173,.021]]) {
          const u=x-sign*f,v=b-side*g;
          a.prism(u,-.141,v,.0127,.0118,.0068,iron,8);
          a.prism(u,-.136,v,.009,.0068,.0056,ivory,8);
        }
        crest(a,x-.071*sign,b-.058*side,-.138,.044,.042,0xe1bc78,6);
        const sx=sign*.533,sz=side*.766;
        a.box(sx-sign*.024,-.11,sz-side*.028,.086,.017,.077,brass,1,.009);
        a.prism(sx-sign*.029,-.101,sz-side*.021,.015,.013,.004,ivory);
      }
      for(let u of [-.371,0,.374]) {
        a.box(u,-.219,side*.962,.043,.176,.025,brass,1.16,.004);
        a.prism(u,-.152,side*.932,.019,.017,.017,0xd8a560,8);
      }
      a.box(.652,-.23,side*.877,.043,.124,.099,brass,1.03,.007);
    }
    for(let q0 of Object.values(binding)) {
      for(let i=0;i<q0.p.length;i+=3)q0.p[i+1]+=q0.p[i]*.213/1.012;
    }
  });
  // A loose silk marker crosses the copper-bound spine and splits below it.
  schedule(()=>{
    const marker=(u,t)=>[
      -.509-.229*Math.sin(Math.min(t*1.988,1)*PI/2)+.023*Math.sin(t*5.9),
      -.107-.198*t-.302*t*t+.039*(u-.5)*Math.cos(t*7)+Math.abs(Math.sin(PI*u))*.071*t**7,
      (u-.5)*.093+.034*Math.sin(t*3.5),.832+.212*Math.sin(t*8.124+u)
    ];
    hide.surface(0xa72927,10,26,marker);
    for(let u of [.064,.936])gilt.tube(Array.from({length:27},(_,i)=>[...marker(u,i/26).slice(0,3),.00173]),0xed985b,4);
    for(let i=0;i<7;i++) {
      const [x,y,z]=marker((i+.5)/7,1);
      hide.rod([x,y,z],[x-.011,y-.02,z-.004],.0032,0x9e3429,4,.0006);
    }
    // Hand-cut oak cheeks with stepped feet, a low stretcher and matching
    // metal escutcheons on the side faces.
    const ground=island.y-desk.y;
    wood.box(.008,ground+.288,0,.127,.136,1.293,oak,.947,.014);
    wood.box(.058,ground+.736,0,.107,.213,1.312,walnut,.82,.01);
    for(let side of [-1,1]) {
      const z=side*.625;
      const steps=[[-.513,.018],[.536,.018],[.536,.076],[.435,.103],[.422,.144],
        [.334,.175],[.237,.295],[.216,.514],[.254,.749],[.423,.91],
        [.476,.945],[.476,.994],[-.465,.783],[-.449,.71],[-.277,.609],[-.214,.49],
        [-.211,.313],[-.246,.214],[-.362,.16],[-.392,.109],[-.502,.091]];
      const face=d=>steps.map(([x,y])=>[x,ground+y,z+d]);
      wood.wall(face(-.091),face(.091),oak,1.105,false);
      // The swept foot is concave. A fan from the waist folds back
      // across the toes and draws a second skin on the cheek.
      const panels=THREE.ShapeUtils.triangulateShape(steps.map(([x,h])=>new THREE.Vector2(x,h)),[]);
      for(let offset of [-.091,.091]) {
        const points=face(offset);
        for(const [i,j,k] of panels)wood.triangle(points[i],points[j],points[k],oak,.917);
      }
      wood.box(0,ground+.045,z,1.08,.089,.251,oak,1.114,.015);
      wood.box(0,ground+.107,z,.945,.053,.215,0x794129,1.12,.014);
      for(let sign of [-1,1]){
        const x=sign*.432;
        gilt.box(x,ground+.065,z,.051,.127,.265,brass,1,.011);
        gilt.prism(x,ground+.135,z,.011,.009,.017,0x714027,8);
      }
      const front=z+side*.102;
      for(let s of [1,.71]) {
        const line=ring(4,r=>[Math.sin(r)*.127*s,ground+.49+Math.cos(r)*.179*s,front,.014*s]);
        gilt.tube([...line,line[0]],brass,5);
      }
      gilt.rod([0,ground+.49,front],[0,ground+.49,front+side*.029],.063,brass,10,.033);
      gilt.rod([0,ground+.49,front+side*.029],[0,ground+.49,front+side*.037],.03,blood,10,.014);
    }
  });
  schedule(()=>{
    mount(binding,'Corner mounts of the first tree',book);
    mount(q,'The dowelled oak lectern',book);
  });
}

// Copper cramps hold the hanging stones just below the lip. Each
// shoe follows its own two chipped corners instead of tracing a
// perfect circle through the uneven edge.
function shoe(q,edge,angle,i) {
  const a=edge[1],b=edge[2],dx=Math.cos(angle),dz=Math.sin(angle);
  const at=(u,h,f=0)=>[mix(a[0],b[0],u)+dx*f,island.y-h,mix(a[2],b[2],u)+dz*f];
  const ledge=(h,f,t)=>[at(-.036,h,-.076),at(1.036,h,-.076),at(1.036,h,f*t),at(-.036,h,f*t)];
  q.stone.wall(ledge(.216,.074,.858),ledge(.124,.116,1),0x85856a,.867);
  const upper=(h,f)=>[at(.002,h,f),at(.998,h,f),at(.998,h,-.021),at(.002,h,-.021)];
  q.gilt.wall(upper(.292,.063),upper(.256,.097),0xa87336,.783);
  if(i%3===0)return;
  const l=i%3===1?.956:.721;
  const edgeLine=t=>[at(.277,.216,t),at(.723,.216,t),at(.684,.47,t),
    at(.5,l,t),at(.316,.47,t)];
  q.gilt.wall(edgeLine(.048),edgeLine(.122),0x997036,.734);
  for(const s of [-1,1]) {
    const a=.5+.14*s;
    q.gilt.tube([[...at(a,.276,.133),.013],[...at(a,.424,.137),.017],
      [...at(.5,l-.061,.123),.006]],0xe1ad5f,4);
  }
  q.gilt.rod(at(.5,.407,.116),at(.5,.407,.189),.092,brass,7,.048);
  q.gilt.rod(at(.5,.407,.184),at(.5,.407,.206),.057,0x91412b,7,.007);
}

// Ragged trails of hart's tongue and copper-coloured dead leaves. The
// roots start behind the metal lip, and curl away below the last stud.
function fern(q,angle,radius,i) {
  const rnd=random(i*3169+229);
  const a=Math.cos(angle),b=Math.sin(angle),len=rnd(1.53,4.673);
  const trail=(s,across,out,h=0)=>{
    const u=radius+.031+.144*Math.sin(5*s)+.369*s+out;
    const v=across+.169*Math.sin(6.3*s+i)+.052*Math.sin(16*s);
    return [island.x+a*u-b*v,island.y-.488-len*s+h,island.z+b*u+a*v];
  };
  const n=Math.floor(len*7.6);
  const branch=Array.from({length:n+1},(_,j)=>[...trail(j/n,0,0),.032*(1.04-j/n)]);
  q.stone.tube(branch,0x85915a,5,.894);
  for(let j=0;j<n;j++) {
    const s=j/n,d=j%2?-1:1,f=1.18-.986*s;
    const reach=rnd(.144,.429)*f,twist=rnd(-.107,.186)*f,w=rnd(.046,.118)*f;
    const P=(u,t,v)=>trail(s,reach*d*u,twist*u+v*w,.147*Math.sin(3.4*u)*f-.312*u*f+t*w);
    const mid=P(.479,0,.516),tip=P(1,0,0),root=P(0,0,0);
    const c=j%7?glaze(0x36472d,0x9dac6c,rnd(.147,.908)):0xab6331;
    for(const k of [-1,1]) {
      const edge=P(.403,k,.016);
      q.stone.triangle(root,edge,mid,c,k===1?1.21:.71);
      q.stone.triangle(mid,edge,tip,c,k===1?.971:.593);
    }
  }
}

function needle(shapes,schedule) {
  const {stone,iron:q}=shapes;
  const {x,y,z,r}=island;
  const rnd=random(20571),riven=random(148255);
  const shade=()=>glaze(0x4e6157,0xb29d72,rnd());
  stone.prism(x,y-1.29,z,r-.45,r-.059,1.219,0x353a32,29,.773);
  // Nested, staggered crowns of irregular stone. Every joint carries into
  // the vertical facets of a much larger tapered shard under the plinth.
  for(let ring=0;ring<4;ring++)schedule(()=>{
    const inside=ring*r/4,outside=(ring+1)*r/4;
    const count=[5,13,20,27][ring],offset=rnd(.3,.7);
    for(let i=0;i<count;i++) {
      const a=TAU*(i+offset)/count,b=a+TAU/count-.00323;
      const point=(angle,rad,h,tone)=>[x+Math.cos(angle)*rad,y+h,z+Math.sin(angle)*rad,tone];
      const h=rnd(-.023,-.004),rad=outside-.022;
      const ends=ring===3?rnd(-.244,.193):0;
      const shape=[[a,rad+ends],[a+.016,rad+.037+ends],[b-.018,rad+.044+ends],
        [b,rad+ends],[b,inside+.081],[b-.018,inside+.007],[a+.015,inside+.007],[a,inside+.11]];
      const edge=shape.map(([angle,w])=>point(angle,w,h-.025,rnd(.748,.934)));
      const top=shape.map(([angle,w])=>point(mix(angle,(a+b)/2,.038),mix(w,inside+.62,.051),h,rnd(.91,1.124)));
      const color=shade();
      // On the outer course the long pendent stones ARE the sides of
      // the flags. Giving those flags short sides as well produced two
      // coincident surfaces along the entire illuminated circumference.
      if(ring<3)stone.wall(edge.map(([x,y,z])=>[x,y-.44,z,.629]),edge,color,1,false);
      stone.wall(edge,top,color,1.071);
      scoring(q,top,riven,1.29);
      if(ring<3)continue;
      const m=(a+b)*.5,base=(rad+ends)*.5,spike=(i%5===0?rnd(9.1,13.62):rnd(3.11,8.06));
      const cx=x+Math.cos(m)*base,cz=z+Math.sin(m)*base;
      const sink=(shrink,t,lum)=>edge.map(([u,,v])=>[mix(cx,u,shrink),y-t+shrink*rnd(-.089,.089),mix(cz,v,shrink),lum*rnd(.722,1.104)]);
      const rim=sink(1,rnd(.55,1.14),.93),mid=sink(rnd(.641,1.084),spike*.367,.928);
      const bottom=sink(rnd(.19,.43),spike*.738,.67);
      const lip=sink(.013,spike,.28);
      stone.wall(rim,edge,color,.94,false);stone.wall(mid,rim,shade(),.876,false);
      stone.wall(bottom,mid,shade(),.829,false);stone.wall(lip,bottom,color,.707,false);
      tallRibs(q,riven,rim,edge,mid,bottom,island);
      shoe(shapes,edge,m,i);
      if(i%3===0||i===10||i===17)fern(shapes,m,rad+ends,i);
    }
  });
  schedule(()=>{
    for(let i=0;i<17;i++) {
      const a=i*TAU/17,lean=rnd(-.53,.38),ray=rnd(.29,2.3),w=rnd(.77,1.652);
      const xx=x+Math.cos(a)*ray,zz=z+Math.sin(a)*ray,h=rnd(8.16,12.44);
      stone.turn(xx,zz,[[y-h,.011,.39,lean],[y-.69*h,.48*w,.76],[y-.461*h,.808*w,.8],[y-1.11,w,1.026]],shade(),7,a,
        p=>[p[0],p[1]+rnd(-.27,.249),p[2],p[3]*rnd(.619,1.08)]);
    }
  });
  // Broad iron pins take the load at the splintered edge. Two gilded
  // rings ride each pin. Beyond them the thinner chain sags into the well.
  for(let [a,b,end] of [[1.117,1.299,-1.691],[-1.198,-1.534,-1.487],[2.674,2.793,-2.419]])schedule(()=>{
    const f=aisle(b,24.61),h=y+end,metal=shapes.gilt;
    const pin=(r,k=0)=>[x-r*Math.cos(a),h+k,z+r*Math.sin(a)];
    const first=pin(4.888),last=[f.x,f.y-.327,f.z],near=a<2;
    q.rod(pin(3.21,.227),pin(4.807),.177,0x7a5735,7,.158);
    metal.rod(pin(4.428),pin(4.616),.321,brass,9,.249);
    metal.rod(pin(4.622),pin(4.659),.263,0xffda8b,9,.274);
    metal.rod(pin(4.774),pin(4.862),.184,ivory,8,.124);
    const clasp=(s,h,w)=>{
      const p=pin(s,h);
      return [p[0]+w*Math.sin(a),p[1],p[2]+w*Math.cos(a)];
    };
    const eye=ring(16,t=>[...clasp(4.916,.356*Math.cos(t),.356*Math.sin(t)),.059]);
    metal.tube([...eye,eye[0]],0xca9046,6);
    for(let k=0;k<8;k++){
      const t=TAU*k/8,dy=.324*Math.sin(t),dz=.324*Math.cos(t);
      metal.rod(clasp(4.615,dy*.678,dz*.678),clasp(4.926,dy,dz),.044,brass,5,.069);
    }
    chain(metal,first,last,near?4.721:5.286,near?.217:.181,near?0xffcd73:0xc19451);
    if(near)chain(metal,pin(4.707),pin(4.991,-1.756),.071,.109,0xc69545);
  });
}

function perch(out,spot,y,s=1) {
  const {x,z}=spot,h=spot.y-y,wood=out.oak,metal=out.gilt;
  wood.turn(x,z,[[y,.197,.77],[y+.13,.19],[y+.155,.123],[y+.32,.083],[y+h-.23,.067],[y+h-.15,.117],[y+h-.062,.098]],walnut,10);
  metal.turn(x,z,[[y+.102,.206],[y+.159,.191],[y+.181,.104]],brass,10);
  metal.turn(x,z,[[y+h-.226,.078,.76],[y+h-.164,.133],[y+h-.127,.144,.94],[y+h-.111,.118,1.12]],brass,10);
  wood.rod([x,y+h-.042,z-.33*s],[x,y+h-.042,z+.33*s],.043,0x87462d,9);
  for(let side of [-1,1]){
    wood.rod([x,y+h-.213,z],[x,y+h-.053,z+side*.246*s],.032,walnut,6,.026);
    metal.rod([x,y+h-.042,z+side*.313*s],[x,y+h-.042,z+side*.346*s],.049,brass,10);
  }
}

function plunger(parent,{mount,pieces}) {
  const stand=new THREE.Group(),cap=new THREE.Group();
  stand.name='Bell of the Keeper';cap.name='Press to call';
  const base=pieces(),head=pieces();
  const h=chamber.y-bell.y;
  const {oak:wood,gilt:g}=base;
  const foot=[[h,.217],[h+.043,.223],[h+.078,.184],[h+.111,.143],[h+.161,.114],[h+.343,.073],
    [h+.398,.051],[-.332,.063],[-.284,.095],[-.259,.115],[-.242,.173],[-.218,.217],[-.18,.221],[-.168,.207],[-.168,0]];
  cappedTurn(wood,0,0,foot,oak,14);
  for(let layer of [h+.122,h+.344,-.314,-.244,-.205]) {
    const radius=layer<=h+.13?.161:layer<-.257?.093:.218;
    g.turn(0,0,[[layer-.013,radius-.009,.78],[layer,radius],[layer+.013,radius-.004]],brass,16);
  }
  // A pierced, tulip-shaped cradle sits below the moving striker.
  // Catch the silhouette with an extra turn at the end of each curl.
  for(let i=0;i<6;i++){
    const a=TAU*i/6,c=Math.cos(a),s=Math.sin(a);
    const p=(r,v,w,b)=>[c*r+s*w,v,s*r-c*w,b];
    g.tube([p(.068,-.684,0,.009),p(.099,-.528,.026,.011),p(.147,-.389,.042,.017),
      p(.16,-.326,.022,.013),p(.143,-.297,0,.016),p(.117,-.315,-.019,.012),
      p(.127,-.343,-.011,.007)],brass,5);
    g.tube([p(.081,h+.29,0,.012),p(.069,h+.477,.037,.008),p(.064,-.588,0,.005)],ivory,4);
  }
  for(let i=0;i<18;i++) {
    const a=TAU*i/18,c=Math.cos(a),s=Math.sin(a);
    const at=(r,y,w)=>[c*r+s*w,y,s*r-c*w];
    const left=at(.224,-.194,-.022),right=at(.224,-.194,.022);
    base.hide.quad(left,at(.224,-.177,0),right,at(.223,-.209,0),i%3?0x732729:0xe3b467,.92);
  }
  g.turn(0,0,[[-.176,.017,.64],[-.174,.176,.88],[-.164,.181],[-.146,.163,1.43],
    [-.123,.142,.849],[-.083,.135],[-.055,.103,1.26],[-.051,.059,1.17],[-.054,.032,.71]],0xcf9243,24);
  for(let k=0;k<12;k++) {
    const a=k*TAU/12,dx=Math.sin(a),dz=Math.cos(a);
    g.tube([[-.16,.158,.008],[-.118,.142,.005],[-.077,.134,.012],[-.056,.108,.004]].map(([y,r,w])=>[dx*r,y,dz*r,w]),ivory,4);
  }
  cappedTurn(head.gilt,0,0,[[-.122,.013],[-.028,.016],[-.023,.035],[-.011,.047],[-.004,.043],[0,.039],[0,0]],ivory,16);
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    const p=(r,s)=>[Math.cos(a+s)*r,.00088,Math.sin(a+s)*r];
    head.gilt.triangle(p(.006,0),p(.032,-.19),p(.032,.19),brass,.724);
  }
  mount(base,'The owl’s bell',stand);mount(head,'Ivory stop',cap);stand.add(cap);parent.add(stand);
  stand.position.set(bell.x,bell.y,bell.z);
  return state=>{
    const t=Math.max(smooth(1.193,2.4,state.intro),state.arrival>=0?1:0);
    stand.visible=t<1;
    stand.position.y=bell.y+t*(h-.117);
    cap.position.y=-.032*(state.press||0);
  };
}

export function composeLectern({root,schedule},studio,book) {
  const q=studio.pieces();
  volume(studio,book,schedule);
  needle(q,schedule);
  schedule(()=>perch(q,perches[0],chamber.y));
  // The second perch sinks only once the keeper has sprung across to
  // the old brass bar along the raised back edge of the lectern.
  const perchParts=studio.pieces(),mount=new THREE.Group();
  mount.name='Retiring owl perch';
  root.add(mount);
  schedule(()=>{
    perch(perchParts,perches[1],island.y,1.19);
    studio.mount(perchParts,'Divining roost',mount);
  });
  schedule(()=>{
    const x=141.932,y=-2.356,z=-130.28;
    q.gilt.rod([x,y,z-.286],[x,y,z+.286],.043,brass,16);
    for(let s of [-1,1]) {
      q.gilt.rod([x,y,z+s*.269],[x,y,z+s*.309],.051,ivory,12,.044);
      q.gilt.rod([x,y,z+s*.309],[x,y,z+s*.324],.044,0x7f492e,12,.018);
      q.gilt.prism(x,y-.154,z+s*.234,.041,.026,.148,brass,9);
      q.gilt.prism(x,y-.113,z+s*.234,.044,.051,.016,ivory,9);
    }
    const warm=candle(q,desk.x+.317,island.y-.012,desk.z+.828,.322,.061);
    candle(q,warm[0]-.137,island.y-.012,warm[2]+.081,.159);
  });
  studio.lamp(desk.x+.317,island.y-.012+.322+.083,desk.z+.828,4.31,.485);
  schedule(()=>studio.mount(q,'The suspended index'));
  const press=plunger(root,studio);
  return state=>{
    press(state);
    const fold=smooth(4.63,5.66,state.turnage);
    mount.visible=fold<1;
    mount.position.y=-1.476*fold;
  };
}
