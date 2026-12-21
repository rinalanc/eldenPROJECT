// Foot contact above the terrain. Keep these dimensions with the
// floors in street-paving.js. The mesh survey, curbs and building
// foundations continue to use the underlying unraised land surface.
const {abs,max,min,hypot,atan2,floor,sin,cos,PI}=Math
const pitch=PI/8

// Full support on the stone, easing off over the width of a boot.
function edge(distance,width=.224){
  if(distance<=0)return 1
  if(distance>=width)return 0
  const t=distance/width
  return 1-t*t*(3-2*t)
}

function spoke(i,r,a){
  const h=r*cos(a),w=abs(r*sin(a))
  const length=i%2?1.846:i%4?2.846:3.56
  const span=.149*min(h/.833,(length-h)/(length-.833))
  return edge(max(w-span,h-length),.173)
}

function compassTop(x,d,r){
  const ring=edge(max(3.68-r,r-4.137))
  if(r>=3.733)return .027*ring
  if(r<=.614)return .027+.005*edge(r,.846)
  // Adjacent rays have unequal lengths. Sample both where their
  // tapered shoulders overlap, including across the +/- PI seam.
  const theta=atan2(x,d)
  const i=floor(theta/pitch),a=theta-i*pitch
  const ray=max(spoke(i,r,a),spoke(i+1,r,pitch-a))
  const hub=edge(r-.614,.179)
  return .027*max(ring,ray,hub)+.005*edge(r,.846)
}

export function streetSupport(x,z,surfaceY){
  const t=-z,u=abs(x)
  if(t<197.75||t>264.25||u>53.25)return surfaceY
  let rise=.019*edge(max(198-t,t-264,u-53))
  const d=z+217.25
  if(u<4.37&&abs(d)<4.37)rise+=compassTop(x,d,hypot(x,d))
  // Kerbs are individually worn. Follow the average stone height
  // over each continuous run, leaving narrow mortar seams bridged.
  if(u>4.1&&u<5.22){
    const end=min(max(201.54-t,t-214.302),max(221.631-t,t-233.041))
    rise=max(rise,.079*edge(max(abs(u-4.656)-.176,end),.344))
  }
  if(u>4.75&&u<50){
    const low=max(5.113-u,u-49.344,abs(t-214.843)-.138)
    const high=max(5.634-u,u-49.594,abs(t-219.046)-.114)
    rise=max(rise,.053*edge(low,.291),.079*edge(high,.319))
  }
  return surfaceY+rise
}
