import * as THREE from 'three';
import {clamp,mix,smooth} from './land.js';
import {gate,chamber,island,gallery,perches,desk,bell,first,last,center,floor,width,shelfY,createPath,windowCenter} from './library-route.js';
import {entrance,gateArches,stairView} from './library-entrance.js';
import {finishGalleries,archPosts} from './library-sides.js';
import {cutRose} from './library-rose.js';
import {galleries} from './library-stacks.js';
import {workshop} from './library-studio.js';
import {composeLectern} from './library-lectern.js';
import {writeBridge} from './library-pages.js';
import {makeManuscript} from './library-book.js';

function circulation(world,lib) {
  const previous={heightAt:world.heightAt,resolveMove:world.resolveMove,cameraDistance:world.cameraDistance};
  const {path}=lib;
  function interior(x,z) {
    // Entering the stacks installs this collision layer for the session.
    // The eastern roads share X coordinates with the hall hundreds of
    // metres to the south. Keep the approach, aisle and outer ring local.
    if(Math.abs(z-chamber.z)>chamber.r+6||x>chamber.x+chamber.r+6)return false;
    if(lib.active&&x>66.34)return true;
    return x>=65.04&&x<73.4&&Math.abs(z-gate.z)<1.591 || x>=73.4&&(lib.active||lib.entered||x>=90);
  }
  function atShelf(x,z) {
    const a=Math.atan2(z-chamber.z,chamber.x-x);
    const r=Math.hypot(x-chamber.x,z-chamber.z);
    return r>gallery.inner-.2&&r<gallery.outer+.3&&Math.abs(a)<gallery.limit+.064?a:null;
  }
  const originalClosest=path.closest;
  path.closest=(x,z)=>{
    const a=atShelf(x,z);
    if(a!==null&&Math.abs(a)>.062)return path.first-.8;
    return originalClosest(x,z);
  };
  // Follow the radius of the gallery back to the bridge. A direct chord
  // would aim through the well. At the lectern, approach the open face
  // around the outer cheek and keep clear of the owl's perch.
  lib.guidePoint=({x,z},targetD)=>{
    const angle=atShelf(x,z);
    const near=(u,v)=>{
      const d=Math.hypot(u-x,v-z);
      const t=Math.min(.679/Math.max(.00001,d),1);
      return {x:mix(x,u,t),z:mix(z,v,t)};
    };
    if(angle!==null&&Math.abs(angle)>.021) {
      const f=angle-clamp(angle,-.0263,.0263),r=26.179;
      return near(chamber.x-r*Math.cos(f),chamber.z+r*Math.sin(f));
    }
    if(Math.hypot(x-island.x,z-island.z)<island.r+.23&&x>desk.x-.937) {
      const side=z>=desk.z-.013?1:-1;
      const dx=x-desk.x,dz=Math.abs(z-desk.z);
      const rear=dx>.741;
      if(rear&&dz<1.391)return near(desk.x+1.154,desk.z+side*1.752);
      if(side<0&&dx>-.398&&dz>=1.391){
        if(dx>.886&&dz<2.36)return near(desk.x+1.021,desk.z-2.548);
        if(dz>=2.205)return near(desk.x-1.219,desk.z-2.529);
      }
      if(dz>1.13)return near(desk.x-1.309,desk.z+side*1.522);
    }
    if(x>109.038&&x<111.921&&Math.abs(z-gate.z)>.344) {
      if(z<gate.z-.487&&x>110.413&&Math.abs(x-111.41)<.531&&z<gate.z-.714)
        return near(x>111.41?112.07:110.721,z);
      if(z>gate.z+.491&&x>109.647&&x<110.862&&!lib.open)
        return near(x>110.25?110.954:109.549,z);
    }
    return null;
  };
  function height(x,z) {
    if(!interior(x,z))return previous.heightAt(x,z);
    const a=atShelf(x,z);
    if(a!==null)return shelfY(a);
    if(x>first&&x<last)return path.sample(path.closest(x,z)).y;
    return floor(x);
  }
  function disk(x,z,cx,cz,r) {
    const q=Math.max(.00001,Math.hypot(x-cx,z-cz));
    return {x:cx+(x-cx)*r/q,z:cz+(z-cz)*r/q};
  }
  // Narrow gradually from the court to the first step. An approach
  // that misses the arch must retain the ordinary garden collisions
  // instead of being pulled sideways onto the stair.
  const opening=x=>width(x)+.437*(1-smooth(65.11,66.458,x));
  function walk(x,z,oldX,oldZ,r=.34) {
    if(x<65.04)return {x,z};
    if(x<71.6&&oldX<=71.6) {
      const w=opening(x)-r;
      return {x,z:gate.z+clamp(z-gate.z,-w,w)};
    }
    const possible=[];
    if(x<=first+.51) {
      const cx=clamp(x,65,first-r),c=center(cx),w=width(cx)-r;
      possible.push({x:cx,z:c+clamp(z-c,-w,w)});
    }
    if(x>chamber.x-gallery.outer-1) {
      const s=clamp(Math.atan2(z-chamber.z,chamber.x-x),-gallery.limit+r/26,gallery.limit-r/26);
      const retreat=smooth(.189,.244,Math.abs(s));
      let rho=clamp(Math.hypot(x-chamber.x,z-chamber.z),gallery.inner+r+retreat*1.123,gallery.outer-r-retreat*.419);
      // The travelling ladders lean out from the cases. Their feet sit
      // closer to the centre of the gallery than the book spines.
      const bay=Math.round(s*16/Math.PI);
      if((bay+168)%4===2&&Math.abs(bay)<=14) {
        const a=bay*Math.PI/16-s;
        const side=Math.abs(Math.sin(a)*rho-.418);
        if(side<.37+r)rho=Math.min(rho,26.746-Math.sqrt(Math.max(0,r*r-Math.max(0,side-.368)**2)));
      }
      possible.push({x:chamber.x-rho*Math.cos(s),z:chamber.z+rho*Math.sin(s)});
    }
    if(lib.open&&x>first-1.2&&x<last+1.16) {
      const d=path.closest(x,z),f=path.sample(clamp(d,path.first-.656,path.last+.89));
      const off=clamp((z-f.z)*f.dx-(x-f.x)*f.dz,-1.078+r,1.078-r);
      possible.push({x:f.x-off*f.dz,z:f.z+off*f.dx});
    }
    if(x>island.x-island.r-1.06) {
      const inside=Math.hypot(x-island.x,z-island.z)<island.r-r;
      const p=inside?{x,z}:disk(x,z,island.x,island.z,island.r-r);
      const w=.943+r,d=.431+r;
      if(Math.abs(p.z-desk.z)<w&&Math.abs(p.x-desk.x)<d) {
        if(Math.abs(oldX-desk.x)>=d-.061)p.x=desk.x+Math.sign(oldX-desk.x)*d;
        else p.z=desk.z+Math.sign(oldZ-desk.z||1)*w;
      }
      possible.push(p);
    }
    let result={x:oldX,z:oldZ},best=Infinity;
    for(const p of possible) {
      const e=(x-p.x)**2+(z-p.z)**2;
      if(e<best){result=p;best=e;}
    }
    const clear=(spot,w)=>{
      const d=Math.hypot(result.x-spot.x,result.z-spot.z);
      if(d<w)result=d<.00001?{x:oldX,z:oldZ}:disk(result.x,result.z,spot.x,spot.z,w);
    };
    clear(perches[0],r+.155);
    clear(perches[1],r+.167);
    if(!(lib.state?.intro>=1.79||lib.state?.arrival>=0))clear(bell,r+.146);
    return result;
  }
  function resolve(x,z,ox,oz,r=.34) {
    const crossing=Math.max(x,ox)>65.04&&Math.min(x,ox)<72.2&&Math.abs(oz-gate.z)<1.408;
    const outside=ox<66.483&&Math.abs(oz-gate.z)>opening(ox)-r+.001;
    if(r>.49||outside||!(crossing||interior(ox,oz)))return previous.resolveMove(x,z,ox,oz,r);
    const n=Math.max(1,Math.ceil(Math.hypot(x-ox,z-oz)/.151));
    let p={x:ox,z:oz};
    for(let k=0;k<n;k++)p=walk(p.x+(x-ox)/n,p.z+(z-oz)/n,p.x,p.z,r);
    lib.entered=p.x>69.61;
    return p;
  }
  function obstructed(x,y,z) {
    const r2=(x-chamber.x)**2+(z-chamber.z)**2;
    const side=Math.abs(z-gate.z);
    if(x<110.862) {
      if(x<65.04)return false;
      if(y<floor(x)+.184)return true;
      const off=Math.abs(z-center(x));
      if(x<102.68){
        for(const bay of gateArches) {
          if(Math.abs(x-bay.x)>.763)continue;
          const local=z-bay.z,h=y-bay.y;
          const vault=Math.max(0,h-bay.spring+.139);
          if(local*local+vault*vault>(bay.r-.216)**2)return true;
          if(bay.side&&local*bay.side>bay.r-.521&&h>1.019&&h<2.113&&Math.abs(x-bay.x)<.393)return true;
        }
        // The lens rises relative to the stair when running back uphill.
        // Follow the round heads of the stone ribs as well as their feet.
        const spring=2.386-.47*(1-smooth(73.1,74.83,x))+.941*smooth(94.31,96.35,x);
        const rise=Math.max(0,y-floor(x)-spring);
        return off*off+rise*rise>(width(x)-.112)**2;
      }
      if(Math.abs(x-108.32)<.726&&(side*side+Math.max(y-1.963,0)**2)>4.866**2)return true;
      return off>width(x)+.055+4.116*smooth(99.016,110.3,x);
    }
    if(r2>23.58**2){
      const angle=Math.atan2(z-chamber.z,chamber.x-x),r=Math.sqrt(r2);
      const above=y-shelfY(angle);
      if(above<.185)return true;
      // A cross-rail guards the inner lip. Keep the lens over it and
      // outside the bases of the four long arches supporting the rose.
      if(Math.abs(angle)>.277&&r<25.342&&above<1.024)return true;
      if(Math.abs(angle)>2.27&&r<25.29){
        for(const column of archPosts)if((column.x-x)**2+(column.z-z)**2<.683**2)return true;
      }
      if(Math.abs(angle)>.272){
        if(r>27.643||Math.abs(angle)>2.885)return true;
        // Stop in front of each column and tilted ladder independently
        // so a view through an adjacent arch can still reach the void.
        const a=Math.PI/16,j=Math.round(angle/a),u=angle-j*a;
        if(Math.abs(r-25.163)<.479&&Math.abs(u)>a*.5-.0148)return true;
        if((j+168)%4===2&&r>26.517&&Math.abs(-Math.sin(u)*r-.418)<.519)return true;
      }
    }
    if(x>134.8){
      if((x-island.x)**2+(z-island.z)**2<(island.r+.184)**2&&y<island.y+.174)return true;
      if(Math.abs(x-desk.x)<.729&&side<1.066&&y<desk.y+.303)return true;
      if(lib.state?.turnage<4.99&&(x-perches[1].x)**2+(z-perches[1].z)**2<.181**2&&y<perches[1].y+.147)return true;
    }
    if(x<112.3&&y<perches[0].y+.493&&(x-perches[0].x)**2+(z-perches[0].z)**2<.209**2)return true;
    if(lib.open&&x>first-.33&&x<last+.06&&Math.abs(z-center(x))<2.011&&y<floor(x)+.307){
      const p=path.sample(originalClosest(x,z));
      if((x-p.x)**2+(z-p.z)**2<1.241**2&&y<p.y+.162)return true;
    }
    return false;
  }
  function cameraDistance(a,b) {
    if(a.x<65.11||!interior(a.x,a.z))return previous.cameraDistance(a,b);
    const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
    for(let q=.125;q<d;q+=.126) {
      const f=q/d;
      if(obstructed(mix(a.x,b.x,f),mix(a.y,b.y,f),mix(a.z,b.z,f)))return Math.max(.227,q-.192);
    }
    return Infinity;
  }
  world.heightAt=world.height=height;
  world.resolveMove=resolve;
  world.cameraDistance=cameraDistance;
  lib.walk=walk;
  return ()=>Object.assign(world,{...previous,height:previous.heightAt});
}

// On the stairs, the whole valley must fit through a 3.1 m door. The
// four planes below pass through a slightly larger opening in case the
// camera grazes the stones. Always keep the nearby garden, the shadows
// it casts on the steps and all moving meshes.
function thresholdView(world) {
  const candidates=[],hidden=[];
  const identity=new THREE.Matrix4();
  function restore() {
    for(const mesh of hidden)mesh.visible=true;
    hidden.length=0;
  }
  function limit({x,y,z}) {
    if(!candidates.length){
      for(const m of world.group.children){
        if(!m.isMesh||m.matrixAutoUpdate||!m.matrix.equals(identity))continue;
        const b=m.isInstancedMesh?m.boundingBox:m.geometry.boundingBox;
        if(b&&b.max.x<63.24)candidates.push({m,b});
      }
    }
    const d=x-70.846;
    const left=(gate.z-1.792-z)/d,right=(gate.z+1.792-z)/d;
    const below=(-.48-y)/d,above=(3.978-y)/d;
    for(const {m,b} of candidates){
      if(!m.visible)continue;
      const {min,max}=b,a=x-max.x,c=x-min.x;
      if(max.z>=z+left*(left<0?c:a)&&min.z<=z+right*(right>0?c:a)&&
        max.y>=y+below*(below<0?c:a)&&min.y<=y+above*(above>0?c:a))continue;
      m.visible=false;
      hidden.push(m);
    }
  }
  return {limit,restore};
}

// Only the optional journey installs the library. Exterior meshes,
// collision routines and materials otherwise remain the regular valley.
export function mountLibrary({scene,world,camera,ink,makeFolioAtlas,defer=false}) {
  const root=new THREE.Group(),passage=new THREE.Group(),hall=new THREE.Group();
  passage.name='The hidden descent';hall.name='The book well';root.add(passage,hall);
  root.name='The Long Library';
  scene.add(root);
  const path=createPath(),lamps=[],objects=new Set(),materials=new Set();
  const track=o=>{objects.add(o.geometry);materials.add(o.material);return o;};
  // On first approaching the hermitage, construction can be spread
  // over several animation frames. The first frame exposes all the
  // landmarks, lamps, leaf anchors and navigation without delay.
  const jobs=[];
  const schedule=build=>jobs.push(build);
  function assemble(complete=false) {
    const start=performance.now();
    while(jobs.length) {
      jobs.shift()();
      if(!complete&&performance.now()-start>6.4)break;
    }
    return !jobs.length;
  }
  const atlas=makeFolioAtlas?.();
  const context={world,root:hall,passage,ink,track,atlas,path,camera,lamps,schedule,defer};
  const codex=makeManuscript(context),studio=workshop(context);
  const plunger=composeLectern(context,studio,codex.book);
  const seal=entrance(context,studio),bridge=writeBridge(context);
  cutRose(studio,schedule);
  const stacks=galleries(context,studio);
  finishGalleries(context,studio,stacks);
  const lib={
    root,hall,passage,path,lamps,perches,bell,windowCenter,ready:studio.ready(),assemble,
    get assembled(){return jobs.length===0;},
    ...codex,pages:bridge.leaves,inside:false,depth:0,entered:false,active:false,open:false,
    pose(state) {
      if(!state)return;
      this.state=state;
      this.active=!!state.active;
      if(!this.active)this.entered=false;
      if(state.intro>=.693||state.arrival>=0||state.turnage>=0||state.progress>=path.first+1.284)this.open=true;
      if(!this.active||state.intro<0&&state.progress<path.first+.43)this.open=false;
      codex.update(state.turnage??-1);
      bridge.update(state,this.open);
      plunger(state);
    }
  };
  if(!defer)assemble(true);
  const restore=circulation(world,lib);
  const update=world.update,dispose=world.dispose;
  const gaze=new THREE.Vector3(),threshold=thresholdView(world);
  world.update=(dt,t,people)=>{
    const x=camera.position.x,z=camera.position.z;
    const visit=lib.active||lib.entered;
    if(visit&&x>76.61&&jobs.length)assemble(true);
    const near=x>=49.1&&x<76.817&&camera.position.y<9.16&&Math.abs(z-gate.z)<17.411;
    passage.visible=near||visit&&x<97.703;
    const sight=visit?stairView(camera.position):null;
    hall.visible=visit&&x>76.61&&(!sight?.closed||lib.open);
    root.visible=hall.visible||passage.visible;
    lib.depth=visit||near?smooth(66.6,78.24,x):0;
    // Looking back up the stair, the exterior is still framed between
    // the arches for twelve metres after the first turn. Keep the valley
    // in that narrow sightline until the outer wall closes it naturally.
    const overlook=visit&&x>=73.24&&x<95.27&&camera.getWorldDirection(gaze).x<.376;
    lib.inside=visit&&x>=78.24&&!overlook;
    world.group.visible=!lib.inside;
    if(hall.visible)studio.frame(camera,people?.position,sight);
    threshold.restore();
    if(!lib.inside)update(dt,t,people);
    if(overlook)threshold.limit(camera.position);
    if(people?.position?.x<64.68)lib.entered=false;
  };
  world.dispose=()=>{
    jobs.length=0;
    threshold.restore();restore();seal();studio.dispose();root.removeFromParent();
    for(const g of objects)g.dispose();
    for(const m of materials){m.map?.dispose();m.dispose();}
    atlas?.manuscript?.dispose();atlas?.bridge?.dispose();
    dispose();
  };
  root.visible=false;
  return lib;
}
