import * as THREE from 'three';
import {Carving} from './carve.js';
import {TAU,PI,mix} from './land.js';

export const green=0x71806b,cream=0xb3aa82,oak=0x81422b,walnut=0x4a2b25;
export const brass=0xc69348,ivory=0xf0cf82,iron=0x48352c,blood=0x8c2832;


// Three's default frustum test sees all seventeen levels as a single
// object. Keep one draw per pigment but upload only the bay transforms
// that can actually enter the lens. Bounds contain the whole of each
// carving, with a little extra room around the light target.
function curate() {
  const batches=new Map(),projection=new THREE.Matrix4(),frustum=new THREE.Frustum();
  function collect(mesh,placements) {
    if(!batches.has(placements)) {
      const matrices=[],colours=[];
      for(let i=0;i<placements.length;i++) {
        const matrix=new THREE.Matrix4(),tone=new THREE.Color();
        mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,tone);
        matrices.push(matrix);colours.push(tone);
      }
      const which=new Int32Array(placements.length).fill(-1);
      const bounds=placements.map(()=>new THREE.Box3());
      batches.set(placements,{which,matrices,colours,bounds,meshes:[]});
    }
    const b=batches.get(placements);
    b.meshes.push(mesh);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    const box=mesh.geometry.boundingBox;
    for(let i=0;i<b.bounds.length;i++) {
      b.bounds[i].union(box.clone().applyMatrix4(b.matrices[i]).expandByScalar(.147));
    }
  }
  function frame(camera,actor,passage) {
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projection,camera.coordinateSystem,camera.reversedDepth);
    for(const b of batches.values()) {
      let n=0,changed=false;
      for(let j=0;j<b.bounds.length;j++) {
        const s=b.bounds[j];
        if((!frustum.intersectsBox(s)||passage&&!passage.admits(s))&&(!actor||s.distanceToPoint(actor)>5.11))continue;
        if(b.which[n]!==j) {
          b.which[n]=j;
          for(const m of b.meshes){
            m.setMatrixAt(n,b.matrices[j]);m.setColorAt(n,b.colours[j]);
          }
          changed=true;
        }
        n++;
      }
      for(const m of b.meshes){
        m.count=n;m.visible=n>0;
        if(changed){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
      }
    }
  }
  return {collect,frame};
}

export function workshop(context) {
  const {root,track,ink,lamps}=context;
  const paint=new Map(),instances=[],curator=curate();
  const surface={
    stone:['Stone',1.11],
    oak:['Oak',.977],
    iron:['Brass',1.13],
    gilt:['Brass',.874],
    paper:['Paper',.875],
    hide:['Leather',.943],
    flame:['Candle',.682,{emissive:0xffb766,emissiveIntensity:.59}],
    glass:['Glass',.706,{emissive:0xe98c31,emissiveIntensity:.44}],
    spines:['Leather',.611]
  };
  const pose=new THREE.Object3D(),tone=new THREE.Color();
  const assets=[];
  function material(key) {
    if(paint.has(key))return paint.get(key);
    const [kind,hatch,options]=surface[key];
    let map=null;
    if(key==='spines'&&typeof document!=='undefined') {
      assets.push(new Promise((done)=>{
        map=new THREE.TextureLoader().load(new URL('./bindings.webp',import.meta.url).href,done,undefined,()=>done(null));
        map.colorSpace=THREE.SRGBColorSpace;
        map.anisotropy=4;
      }));
    }
    const m=ink({kind:'library'+kind,hatch,vertexColors:true,side:THREE.DoubleSide,map,...options});
    m.name='Long Library · '+key;
    paint.set(key,m);
    return m;
  }
  function pieces() {
    return Object.fromEntries(Object.keys(surface).map(k=>[k,new Carving()]));
  }
  // Repeated bays are batched by story and pigment. Close-up carving is
  // reserved for the floors reached by the pilgrim or by the moving lens.
  function mount(shapes,name,parent=root,shadows=true,placements=null) {
    if(placements&&!placements.length)return;
    for(const [key,q] of Object.entries(shapes)) {
      if(!q.count)continue;
      const g=q.geometry(),m=material(key);
      // The staged workshop is single-use. Release its larger drawing
      // arrays once the typed geometry owns every vertex and triangle.
      q.p.length=q.c.length=q.uv.length=q.f.length=0;
      const mesh=placements?new THREE.InstancedMesh(g,m,placements.length):new THREE.Mesh(g,m);
      if(placements) {
        for(let i=0;i<placements.length;i++) {
          const [x,y,z,yaw=0,shade=1,size=1]=placements[i];
          pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(size);pose.updateMatrix();
          mesh.setMatrixAt(i,pose.matrix);
          mesh.setColorAt(i,tone.setRGB(shade,shade,shade));
        }
        mesh.computeBoundingSphere();instances.push(mesh);
        if(!shadows)curator.collect(mesh,placements);
      }
      mesh.name=name+' · '+key;
      mesh.castShadow=shadows&&key!=='glass'&&key!=='flame';
      mesh.receiveShadow=true;
      track(mesh);
      parent.add(mesh);
    }
  }
  function lamp(x,y,z,radius=4,power=1,color=0xffb261) {
    const p=new THREE.Vector3(x,y,z);
    Object.assign(p,{radius,power,color});
    lamps.push(p);return p;
  }
  // Start fetching gilded bindings during the approach to the first arch.
  material('spines');
  return {mount,pieces,lamp,frame:curator.frame,ready:()=>Promise.all(assets),dispose:()=>instances.forEach(m=>m.dispose())};
}

export function applyParts(out,parts,x,y,z,yaw=0,s=1,shade=1) {
  for(const [key,v] of Object.entries(parts))if(v.count)out[key].append(v,x,y,z,yaw,s,s,s,shade);
}

// An alternating iron and brass chain follows an analytic catenary-like
// sag. Every other oval is turned a quarter turn through the last.
export function chain(shape,start,end,sag,size=.108,color=brass,sides=4,segments=8) {
  const [x,y,z]=start,h=end[1]-y,u=end[0]-x,v=end[2]-z;
  const span=Math.hypot(u,v)||.001,dx=u/span,dz=v/span;
  const n=Math.round((Math.hypot(span,h)+Math.abs(sag)*.68)/(size*1.62));
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n,dy=h+4*sag*(2*t-1),L=Math.hypot(span,dy);
    const down=dy/L,across=span/L,cx=x+u*t,cy=y+h*t-4*sag*t*(1-t),cz=z+v*t;
    const angle=(i%2)*PI*.5+.675+.111*Math.sin(i*.24);
    const st=Math.sin(angle),ct=Math.cos(angle),p=[];
    for(let j=0;j<=segments;j++) {
      const a=TAU*j/segments;
      const l=Math.cos(a)*L/(1.62*n),w=Math.sin(a)*size*.547;
      const shift=l*across-w*st*down;
      p.push([cx+dx*shift-w*ct*dz,cy+l*down+w*st*across,cz+dz*shift+w*ct*dx,size*.138,1+.165*Math.cos(a)]);
    }
    shape.tube(p,color,sides,.8+.15*(i%2));
  }
}

// Close small turned details with a fan. A final ring of zero radius
// would leave half the triangles around the pole with no area.
export function cappedTurn(shape,x,z,profile,color,sides) {
  const [h,r,shade]=profile.at(-2),[top]=profile.at(-1);
  shape.turn(x,z,profile.slice(0,-1),color,sides);
  const p=a=>[x+Math.sin(a)*r,h,z+Math.cos(a)*r,shade];
  for(let j=0;j<sides;j++)shape.triangle(p(j*TAU/sides),p((j+1)*TAU/sides),[x,top,z],color);
}

export function candle(out,x,y,z,h=.28,size=.052) {
  const top=y+h;
  cappedTurn(out.gilt,x,z,[[y,.12,.48],[y+.018,.126,.96],[y+.022,.061,1.12],[y+.022,0]],brass,10);
  out.paper.prism(x,y+.019,z,size,size*.96,h-.02,0xf7da99,9);
  out.iron.rod([x,top,z],[x+.005,top+.038,z],.005,iron,4);
  out.flame.turn(x,z,[[top+.018,.006,.69],[top+.042,.026],[top+.087,.022,1.3,.005],[top+.163,.001,.81,-.017]],0xffd473,7);
  return [x,top+.083,z];
}

export function crest(q,x,z,y,w,h,color=ivory,points=10) {
  // Cast four-point leaves around a cabochon. Horizontal stamping plane.
  for(let i=0;i<points;i++){
    const a=TAU*i/points;
    const u=Math.sin(a),v=Math.cos(a);
    const base=[x,y,z],tip=[x+w*u,y+.003,z+h*v];
    const rib=[x+w*u*.47,y+.007,z+h*v*.47];
    for(let side of [-1,1]) {
      const f=[rib[0]+side*w*.143*v,y+.003,rib[2]-side*h*.143*u];
      q.triangle(base,f,rib,color,.866);
      q.triangle(f,tip,rib,color,1.112);
    }
  }
  const r=Math.min(w,h)*.233;
  cappedTurn(q,x,z,[[y,r,.54],[y+.009,r,1.15],[y+.016,r*.71],[y+.019,0]],color,9);
}
// A stonecutter's split runs on the plane of the slab. Shoot the narrow
// charcoal and pale lines from the same edge so they remain in register
// when seen at a grazing angle.
export function scoring(q,slab,rnd,w=1) {
  const N=slab.length;
  if(N<4)return;
  const cx=slab.reduce((a,p)=>a+p[0],0)/N,cz=slab.reduce((a,p)=>a+p[2],0)/N;
  for(let j=0;j<N;j++) {
    const a=slab[j],b=slab[(j+1)%N];
    const dx=b[0]-a[0],dz=b[2]-a[2],dist=Math.hypot(dx,dz);
    if(dist<.071)continue;
    const ox=(dz*(a[0]-cx)-dx*(a[2]-cz)>0?1:-1)*w/dist,ex=dz*ox,ez=-dx*ox;
    const P=(t,v)=>[mix(a[0],b[0],t)+ex*v,mix(a[1],b[1],t)+.0031,mix(a[2],b[2],t)+ez*v];
    const lip=rnd(.004,.014);
    q.quad(P(.023,-.004),P(.978,-.003),P(1,lip),P(0,lip*.89),0x15110e,.67);
    if(j%2)continue;
    if(rnd()>.43||dist<.174){
      q.triangle(P(.086,-.007),P(.762,-.007),P(.283,-.024),0xbb9c62,.834);
      continue;
    }
    const k=rnd(.17,.827),shift=rnd(-.082,.112);
    const p=P(k,-.007),tip=P(k+shift,-rnd(.073,.184));
    const px=(p[0]+tip[0])*.5+rnd(-.016,.012),pz=(p[2]+tip[2])*.5+rnd(-.016,.016);
    const qx=dx*.0038/dist,qz=dz*.0038/dist;
    const c=[px-qx,p[1],pz-qz],d=[px+qx,p[1],pz+qz];
    q.quad(P(k-.009,-.004),P(k+.009,-.004),d,c,0x221a13,.737);
    q.triangle(c,d,tip,0x20190e,.887);
    if(rnd()<.39) {
      const branch=t=>[mix(c[0],tip[0],t),mix(c[1],tip[1],t),mix(c[2],tip[2],t)];
      const spur=branch(.759);
      spur[0]-=qx*6.2;spur[2]-=qz*6.2;
      q.triangle(branch(.113),branch(.521),spur,0x171611,.817);
    }
  }
}

export function tallRibs(q,rnd,rim,edge,mid,bottom,center) {
  const i=rnd()<.544?1:2;
  const dx=edge[1][0]+edge[2][0]-2*center.x,dz=edge[1][2]+edge[2][2]-2*center.z;
  const lift=.012/Math.hypot(dx,dz);
  // Narrow black seams follow the actual diagonals of the tilted faces.
  // Move them outward, since raising them vertically would keep the
  // engraving in the very same plane as the sides of the hanging rock.
  for(const [a,b] of [[rim,edge],[mid,rim]]){
    const outward=p=>[p[0]+dx*lift,p[1],p[2]+dz*lift];
    const line=(u,v,t)=>outward([mix(u[0],v[0],t),mix(u[1],v[1],t),mix(u[2],v[2],t)]);
    const between=t=>line(a[1],b[2],t);
    const dark=0x15130e;
    q.triangle(outward(a[1]),line(a[1],a[2],.037),between(.037),dark);
    q.quad(outward(a[1]),between(.037),line(b[1],b[2],.037),outward(b[1]),dark);
    q.triangle(between(.965),outward(b[2]),line(b[1],b[2],.965),dark);
    q.quad(line(a[1],a[2],.965),outward(a[2]),outward(b[2]),between(.965),dark);
  }
  q.tube([[...edge[i].slice(0,3),.018],[...rim[i].slice(0,3),.029],[...mid[i].slice(0,3),.023],[...bottom[i].slice(0,3),.003]],i===1?0x15130d:0x9a7142,4,.876);
}
