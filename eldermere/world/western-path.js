import {clamp,mix} from './land.js';

// Stations in metres along the crossing and the stair inside the keep.
// The short upper doglegs are level at the landings, leaving room to
// turn a horse. The viaduct itself climbs only one metre in sixteen.
export const road=[
  [-24.26,1,-152],[-22,2,-167],[-22.31,2.53,-169.52],[-24.14,3.49,-172.34],
  [-24.14,4.61,-176.33],[-24.14,4.61,-180.86],[-16.84,7.62,-180.86],
  [-16.84,11.07,-188.37],[-29.62,18.44,-188.37],
  [-29.62,21.914,-196.223],[-23.285,23.47,-196.223]
];

export const spans=road.slice(1).map(([X,Y,Z],i)=>{
  const [x,y,z]=road[i];
  const length=Math.hypot(X-x,Z-z);
  const u=(X-x)/length,v=(Z-z)/length;
  return {i,x,y,z,u,v,X,Y,Z,length};
});

export function heightOn(span,station) {
  const {i,y,Y,length}=span;
  const start=i>=5?1.92:0,end=i>=5?length-1.92:length;
  return mix(y,Y,clamp((station-start)/(end-start)));
}

export function westHeight(x,z) {
  if(x< -32.3||x> -14.1||z> -151.16||z< -198.323)return null;
  let best=2.738*2.738,h=null;
  for(const s of spans) {
    const station=clamp((x-s.x)*s.u+(z-s.z)*s.v,0,s.length);
    const dx=x-s.x-station*s.u,dz=z-s.z-station*s.v;
    const d=dx*dx+dz*dz;
    if(d<best){
      const u=(x-s.x)*s.u+(z-s.z)*s.v,off=(z-s.z)*s.u-(x-s.x)*s.v;
      const a=s.first*off,b=s.last*off,edge=s.join;
      const t=u<edge?(u-a)/(edge-a)*edge:u>s.length-edge?
        s.length-edge+(u-s.length+edge)/(edge+b)*edge:u;
      // At a turn use the landing belonging to this side of the mitre.
      if(u<a-.003&&s.i!==0||u>s.length+b+.003&&s.i!==spans.length-1)continue;
      best=d;h=heightOn(s,clamp(t,0,s.length));
    }
  }
  return h;
}

// Intersections of the offset lines form mitred landings. This keeps
// visible stone, parapets and navigation on one continuous alignment.
for(const s of spans) {
  const miter=n=>n?(s.v*n.u-s.u*n.v)/(1+s.u*n.u+s.v*n.v):0;
  s.first=miter(spans[s.i-1]);
  s.last=miter(spans[s.i+1]);
  s.join=Math.min(s.length*.5,1.92);
}
export function at(s,t,offset=0) {
  const {u,v,join}=s;
  const d=t+offset*(s.first*clamp(1-t/join)+s.last*clamp(1-(s.length-t)/join));
  return [s.x+d*u-offset*v,heightOn(s,t),s.z+d*v+offset*u];
}
