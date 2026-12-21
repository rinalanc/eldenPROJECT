import {TAU} from './land.js';

// Sweep a squared plank in a single plane. Adjacent lengths share the
// bisector at the bend, with only the two exposed ends of the run capped.
export function bentStock(g,path,width,depth,color,shade=1,side=false) {
  const along=side?2:0,last=path.length-1;
  const loop=path.map((p,i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(last,i+1)];
    const dx=b[along]-a[along],dy=b[1]-a[1],r=width*.5/Math.hypot(dx,dy);
    return [[1,-1],[1,1],[-1,1],[-1,-1]].map(([v,w])=>{
      const pt=p.slice(0,3);
      pt[along]-=v*dy*r;
      pt[1]+=v*dx*r;
      pt[2-along]+=w*depth*.5;
      pt.push(.91+.09*v);
      return pt;
    });
  });
  for(let i=1;i<=last;i++){
    const tint=typeof shade==='function'?shade(i-1):shade;
    g.wall(loop[i-1],loop[i],color,tint,false);
  }
  g.face(loop[0],color,.64,true);
  g.face(loop[last],color,.72);
}

// A raised, turned head catches one narrow cut of light. The shoulder
// sinks into the board and the crown closes the far end of the shank.
export function peg(g,x,y,z,r,tint,dir=1) {
  const n=6,lip=z+r*.73*dir;
  const at=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,lip];
  g.rod([x,y,z-.32*r*dir],[x,y,lip],r,tint,n,.76*r,.85);
  g.face(Array.from({length:n},(_,i)=>at(i*Math.PI/3,.76*r)),tint,1.08,dir<0);
}

// Parallel transport along an open path gives two different tangents
// at the seam of a small hoop. Revolve a closed pentagonal section.
export function halo(g,x,y,z,r,w,color,axis='x',n=24) {
  g.surface(color,5,n,(u,v)=>{
    const a=TAU*v,rad=r+w*Math.cos(u*TAU),b=w*Math.sin(u*TAU);
    const s=rad*Math.sin(a),c=rad*Math.cos(a);
    if(axis==='x')return [x+b,y+c,z+s];
    if(axis==='y')return [x+s,y+b,z+c];
    return [x+s,y+c,z+b];
  },axis!=='z');
}
