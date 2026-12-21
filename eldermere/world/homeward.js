// The closest point in the guide's itinerary may be across the gorge,
// beneath the chapel or on the other side of the city wall. Outside the
// marked paths, find the closest *reachable* stretch of road instead.
function approaches(land,x,t,radius) {
  const goals=[];
  const main=(a,b,step)=>{
    for(let q=a;q<=b;q+=step)goals.push(land.sampleRoute(land.route(0,-q).progress));
  };
  const visit=(path,use)=> {
    for(let j=0;j<path.length;j+=5)if(use(path[j]))goals.push(path[j]);
  };
  if(t<86) {
    // A low belt of caps bars mounted approaches through the south wood.
    // Use the nearer of the two broad clearings at the far end of the belt.
    const high=radius>0.5;
    if(high&&x>7.44&&t<46)main(50,62,3);
    else if(high&&x< -8.04&&t<36)main(38,62,3);
    else main(2,62,3);
  } else if(x>=42&&(t>196||x>52.9&&t>187)){
    visit(land.sideRoads.garden,p=>p.x>12&&p.z> -242);
  } else if(t>200&&Math.abs(x)<52.87) {
    main(206,227,3);
    visit(land.sideRoads.garden,p=>p.x>5);
    if(x< -14&&t<219)visit(land.sideRoads.rampart,p=>p.x< -17);
  } else if(x< -28&&t>95&&t<154){
    visit(land.sideRoads.mill,p=>p.x< -14);
    if(x>-44&&t>127)visit(land.sideRoads.armillary,p=>p.x< -16);
  } else if(x< -18&&t>128) {
    visit(land.sideRoads.armillary,p=>p.x< -9);
    if(t<159)main(111,125,3);
  } else {
    if(t<160)main(102,125,3);
    if(t>145&&x<18)main(153,155,1);
    if(x>0)visit(land.branch,p=>p.z>-148||p.z< -182||p.x<40);
  }
  const d=q=>(q.x-x)**2+(q.z+t)**2;
  return goals.sort((a,b)=>d(a)-d(b)).slice(0,22);
}

const steps=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
function nearest(x,z,goals) {
  let best=Infinity,point;
  for(const g of goals) {
    const q=(g.x-x)**2+(g.z-z)**2;
    if(q<best){best=q;point=g;}
  }
  return {distance:Math.sqrt(best),point};
}
function search(start,goals,land,clear,pitch,limit) {
  const queue=[start],visited=new Map([[0,start]]);
  function enqueue(node){
    let i=queue.length;
    while(i>0){
      const parent=(i-1)>>1;
      if(queue[parent].estimate<=node.estimate)break;
      queue[i]=queue[parent];
      i=parent;
    }
    queue[i]=node;
  }
  function first(){
    const node=queue[0],tail=queue.pop();
    if(queue.length){
      let i=0;
      for(;;) {
        let j=i*2+1;
        if(j>=queue.length)break;
        if(j+1<queue.length&&queue[j+1].estimate<queue[j].estimate)j++;
        if(tail.estimate<=queue[j].estimate)break;
        queue[i]=queue[j];
        i=j;
      }
      queue[i]=tail;
    }
    return node;
  }
  while(queue.length&&limit-->0) {
    const current=first();
    if(current.closed)continue;
    current.closed=true;
    if(current.distance<3.25*pitch&&clear(current,current.point)) {
      const path=[current.point];
      for(let p=current;p.parent;p=p.parent)path.push(p);
      return path;
    }
    for(const [di,dj] of steps) {
      const i=current.i+di,j=current.j+dj,key=i*1024+j,old=visited.get(key);
      if(old?.closed)continue;
      const x=start.x+i*pitch,z=start.z+j*pitch;
      const run=pitch*(di&&dj?Math.SQRT2:1);
      let cost=current.cost+run;
      if(old&&old.cost<=cost)continue;
      const y=land.heightAt(x,z);
      const climb=Math.abs(y-current.y);
      cost+=Math.max(0,climb-.082)*.469+3.13*Math.max(0,climb-.719*run);
      if(current.parent) {
        const a=current.i-current.parent.i,b=current.j-current.parent.j;
        if(a!==di||b!==dj)cost+=a*di+b*dj<0?2.11:a*di+b*dj===0?.49:.158;
      }
      if(old&&old.cost<=cost||!clear(current,{x,z}))continue;
      const {distance,point}=nearest(x,z,goals);
      const node={x,y,z,i,j,cost,distance,point,parent:current,estimate:cost+1.284*distance};
      if(old)old.closed=true;
      visited.set(key,node);
      enqueue(node);
    }
  }
  return [];
}

export function makeHomeward(land,nav) {
  return function escapeRoute(x,z,r=.34) {
    // The burn cuts off the old ford from the outer rampart. A rider
    // approaching from that side can now turn south along the narrow
    // mill bank instead, rejoining the main road at the bridge.
    const towpath=x< -32&&z< -154&&r>.5?
      [[-46.73,-154.868],[-46.42,-147.118],[-44.25,-144.948],[-41.16,-120]]
        .map(([x,z])=>({x,y:land.heightAt(x,z),z})):null;
    const goals=towpath?[towpath[0]]:approaches(land,x,-z,r);
    if(!goals.length)return [];
    const start={x,y:land.heightAt(x,z),z,i:0,j:0,cost:0,...nearest(x,z,goals)};
    if(start.distance<.31)return towpath?towpath.slice(1):[];
    const space=r>.5?.193:.127;
    const clear=(a,b,extra=space)=>nav.passage(a,b,r,extra);
    if(clear(start,start.point,space+.096)) {
      const {x,y,z}=start.point;
      return towpath||[{x,y,z}];
    }
    // Use longer steps in the open woods and finer ones around the lanes.
    // Only a handful of turns usually survive the final line-of-sight test.
    const pitch=start.distance>39?1.343:start.distance>19?1.037:.793;
    let path=search(start,goals,land,(a,b)=>clear(a,b,a===start?0:space),pitch,4140);
    if(!path.length) {
      start.closed=false;
      // A rider can begin hard against a tree or in a gap between stones.
      // Get out at body width before allowing extra room to turn.
      path=search(start,goals,land,(a,b)=>clear(a,b,a.cost<3.61?0:.033),.5,4520);
    }
    let previous=start;
    const points=[];
    for(let i=path.length-1;i>=0;) {
      let j=0;
      while(j<i&&!clear(previous,path[j],space+.096))j++;
      const {x,y,z}=path[j];
      if((previous.x-x)**2+(previous.z-z)**2>.09) {
        previous={x,y,z};
        points.push(previous);
      }
      i=j-1;
    }
    return towpath&&points.length?points.concat(towpath.slice(1)):points;
  };
}
