import {Carving} from '../carve.js'
import {noise,smooth} from '../land.js'

const {min,sin,cos,PI}=Math
export const sides=[-1,1],axis=316
export const piers=[52.75,79,109,144,176,208,238]
export const spring=12.48,rise=17.77,cornice=32.53
export const ash=0xb1a88c,chalk=0xd3c49c,flint=0x757f71,shale=0x494d47,
  dusk=0x2f3537,tarn=0x497064,umber=0x785f45,ore=0xc68948,gilt=0xedbb62

// Lay out the whole watercourse in elevation, then translate its short
// transverse axis once, when the stone and vegetation are bound for drawing.
export function section({studio,dress,land},identity) {
  const jobs=[]
  function batch(what,brush,range,cast=false) {
    const q=new Carving()
    jobs.push({q,what,brush,range,cast})
    return q
  }
  const ground=(x,z)=>land.heightAt(x,axis+z)
  const publish=()=>{
    for(const {q,what,brush,range,cast} of jobs) {
      if(!q.count)continue
      const stone=brush==='stonework'||brush==='ashlar',c=q.c,p=q.p
      for(let i=0;i<p.length;i+=3){
        const x=p[i],y=p[i+1],z=p[i+2]
        p[i+2]+=axis
        if(stone){
          const stain=smooth(.38,.91,noise(x*2.346+.773*z,y*.22-.51*z,525))
          const chip=smooth(.17,.91,noise(x*.619+.417*z,y*.76+z*.824,1063))
          const damp=y<9?smooth(4.74,.08,y-ground(x,z)):0
          const wet=.79*damp+.273*stain
          const old=smooth(77,54,x)*.236+.115*smooth(24,15,y)
          // Both projecting courses shelter the masonry directly
          // beneath them. Keep the rims in the light.
          const lip=smooth(spring-1.92,spring-.264,y)*smooth(spring+.088,spring-.45,y)
          const eaves=smooth(cornice-2.37,cornice-.241,y)*smooth(cornice+.19,cornice-.421,y)
          const shelter=(.247*lip+.293*eaves)*smooth(3.117,1.331,Math.abs(z))
          const value=(.825+.218*chip)*(1-.23*damp-.23*stain)*(1-old)*(1-shelter)
          c[i]*=value*(1-.453*wet)
          c[i+1]*=value*(1-.041*wet)
          c[i+2]*=value*(1+.056*wet)
        }
      }
      const title='The High Water · '+identity+' · '+what
      if(brush==='ashlar')dress(q,title,482,cast,.132)
      else studio.mount(q,brush,title,range,cast)
    }
  }
  return {ground,publish,
    wall:batch('limestone and marl','ashlar',482,true),
    bone:batch('bruised voussoirs','stonework',482,true),
    trim:batch('ribbed tracery','stonework',217),
    gold:batch('salted bronze','gold',167),
    leaf:batch('water ivy','leaf',161),
    sedge:batch('wayside rue','leaf',74),
    knap:batch('fallen lime','stonework',74)
  }
}

// Extrude a convex quadrilateral in the X/Y plane. The lip is deeper than
// its bed on selected blocks, so the springers can catch the raking light.
export function cut(q,points,depth,pigment,k=1,z=0,edges=[0,1,2,3]) {
  const a=points.map(([x,y,s=1])=>[x,y,z-depth*.5,s])
  const b=points.map(([x,y,s=1])=>[x,y,z+depth*.5,s])
  q.face(a,pigment,.66*k,true)
  q.face(b,pigment,k)
  for(const i of edges){
    const j=(i+1)%4
    q.quad(a[i],a[j],b[j],b[i],pigment,k)
  }
}

// Connected courses share their end rings. Only the exposed ends need lids.
// A straight final storey can accept a carved panel in each broad end face.
export function polygon(q,x,z,rows,pigment,{bottom=true,top=true,panels,yaw=0}={}) {
  const c=cos(yaw),t=sin(yaw)
  const level=([h,w,d,s,corner])=>{
    const r=min(w*.95,d*.95,corner??min(w,d)*.259)
    return [[r-w,d],[w-r,d],[w,d-r],[w,r-d],[w-r,-d],[r-w,-d],[-w,r-d],[-w,d-r]]
      .map(([u,v])=>[x+u*c+v*t,h,z+v*c-u*t,s])
  }
  let a=level(rows[0])
  if(bottom)q.face(a,pigment,.658,true)
  for(let i=1;i<rows.length;i++){
    const b=level(rows[i])
    if(panels&&i===rows.length-1){
      for(const j of [0,1,3,4,5,7]){
        const n=(j+1)%8
        q.quad(a[j],a[n],b[n],b[j],pigment)
      }
      panels(a[2][0]-x,a[2][2]-z,a[2][1],b[2][1])
    }else q.wall(a,b,pigment,1,false)
    a=b
  }
  if(top)q.face(a,pigment)
}

export function curve(r,h,t){
  const R=(r*r+h*h)/(2*r),a=Math.acos(1-r/R)*t
  return [r+R*(cos(a)-1),R*sin(a)]
}

export function hoop(q,x,y,z,r,width,c,k=1,n=18){
  q.tube(Array.from({length:n+1},(_,i)=>{
    const a=i*2*PI/n
    return [x+r*cos(a),y+r*sin(a),z,width,.95+.15*sin(a)]
  }),c,5,k)
}

// Fill one whole end of the shaft. The jambs and spandrels end at the
// opening, with a stone return down to one recessed plane of dark glass.
export function shrine({wall,trim,bone,gold},front,edge,low,high,offering=false) {
  const x=0,r=.818,base=low+.24,z=front+.044,back=front-.236
  const crown=r*1.47,mid=high-.489-crown
  wall.quad([-edge,low,front],[edge,low,front],[edge,base,front],[-edge,base,front],ash,.754)
  bone.quad([-r,base,front],[r,base,front],[r,base,back],[-r,base,back],chalk,.793)
  bone.quad([-r,base,back],[r,base,back],[r,mid,back],[-r,mid,back],dusk,.69)
  for(const s of sides){
    const slab=(mesh,a,b,c,d,tone,k)=>s===1?mesh.quad(a,b,c,d,tone,k):mesh.quad(d,c,b,a,tone,k)
    slab(wall,[s*r,base,front],[s*edge,base,front],[s*edge,high,front],[s*r,high,front],ash,.753)
    const lip=[[x+s*r,base,z,r*.093,.62]],stone=[[x+s*r*1.148,base,z-.031,r*.082,.69]]
    const face=[[x,mid,back]]
    let last=[s*r,base,front]
    for(let i=0;i<=7;i++){
      const [u,v]=curve(r,crown,i/7)
      const a=i===7?0:s*u,y=mid+v
      const point=[a,y,front]
      slab(bone,last,point,[a,y,back],[last[0],last[1],back],flint,.721)
      if(i)slab(wall,point,last,[last[0],high,front],[a,high,front],ash,.753)
      lip.push([a,y,z,r*.091])
      stone.push([a*1.144,mid+v*1.117,z-.031,r*.082])
      face.push([a,y,back])
      last=point
    }
    bone.face(face,dusk,.69,s<0)
    trim.tube(lip,chalk,5,1.03)
    trim.tube(stone,flint,4,.84)
  }
  const hub=mid-.15*r
  // A taller pier raises the pedestal, leaving the figure's proportions
  // consistent between the high and low ground on either side of the gap.
  const seat=Math.max(base,hub-3.678),hip=seat+(hub-seat)*.35
  if(seat>base)pedestal(bone,trim,gold,front,base,seat,hip,hub,offering)
  hoop(gold,x,hub,z-.016,.631*r,.061*r,ore)
  const center=[x,hub,z+.187],wrist=[x,hub-1.537*r,z+.106],hem=[x,seat+.028,z-.053]
  // Join the raised water bearer to the recessed stone around its entire
  // silhouette. Even from the foot of the arch the folds have solid edges.
  for(const s of sides){
    const crest=[x,hub+.892*r,z-.046],temple=[s*.25*r,hub,z-.046]
    const shoulder=[s*.46*r,hub-.61*r,z-.048],elbow=[s*.636*r,hub-1.337*r,z-.057]
    const side=[s*.38*r,hip,z-.048],foot=[s*.534*r,seat+.227*r,z-.05]
    const outline=[crest,temple,shoulder,elbow,side,foot,hem]
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i]
      const mesh=i<=2?gold:trim
      mesh.quad(a,b,[b[0],b[1],back],[a[0],a[1],back],i<=2?ore:shale,.66)
    }
    gold.triangle(crest,temple,center,ore)
    gold.triangle(temple,shoulder,center,gilt)
    gold.triangle(shoulder,wrist,center,ore,s<0?.85:.63)
    trim.triangle(shoulder,elbow,wrist,tarn)
    const pleat=[s*.177*r,hip,z+.236]
    trim.triangle(elbow,pleat,wrist,flint)
    trim.triangle(elbow,side,pleat,tarn)
    trim.triangle(wrist,pleat,hem,shale)
    trim.triangle(pleat,side,foot,flint)
    trim.triangle(pleat,foot,hem,tarn)
    gold.tube([shoulder.concat(.038),[s*.487*r,hub-r*1.337,z+.031,.042*r],
      [s*.311*r,hip,z+.064,.052*r],[s*.341*r,seat+.229*r,z-.035,.029*r]],ore,4)
  }
  if(offering)waterBearer(trim,gold,hub,z)
}

// A fluted shell receives the last trickle from the old conduit. The
// broken shrines keep their dry basins but have lost the metal inlay.
function pedestal(bone,trim,gold,front,base,seat,hip,hub,intact) {
  const lip=base+min(1.109,.389*(seat-base))
  polygon(bone,0,front-.124,[[base-.068,.728,.286,.631],[base+.171,.672,.294,.866],
    [base+.293,.512,.209,.592],[seat-.417,.373,.179,.813],
    [seat-.226,.458,.201,.862],[seat-.109,.628,.326,.664],
    [seat+.091,.587,.318,1.051]],flint,{bottom:false})
  for(const s of sides){
    trim.tube([[s*.466,base+.172,front+.089,.072,.669],
      [s*.366,lip,front+.127,.061,.787],
      [s*.269,seat-.531,front+.082,.046,.913],
      [s*.382,seat-.257,front+.049,.083,.731]],ash,5)
  }
  const start=bone.count,n=24
  bone.turn(0,front+.214,[[lip-.483,.155,.464,0,-.153,.137],
    [lip-.309,.387,.736,0,-.033,.242],[lip-.111,.569,.941,0,0,.351],
    [lip-.046,.602,.781,0,0,.37],[lip+.038,.647,1.134,0,0,.412],
    [lip+.024,.529,.799,0,0,.322],[lip-.123,.22,.403,0,0,.143]],
    chalk,n,0,(p,a,j)=>{
      const lobes=cos(a*8)
      const rib=1+.071*lobes
      p[0]*=rib
      p[2]+=(p[2]-front-.214)*.083*lobes
      if(j===4||j===5)p[1]+=.042*lobes
      p[3]*=.827+.173*lobes
      if(j===6)p[6]=tarn
      return p
    })
  const middle=bone.vertex(0,lip-.168,front+.214,tarn,.426)
  for(let i=start+6*(n+1);i<middle-1;i++)bone.f.push(i,i+1,middle)
  if(intact){
    gold.tube([[0,hub-1.117,front+.576,.037,.78],[.019,hub-1.618,front+.563,.021,.671],
      [-.027,hip,front+.49,.031,.876],[.013,seat+.352,front+.417,.029,.74],
      [-.018,seat-.237,front+.33,.022,.641],[0,lip+.042,front+.302,.036,.836],
      [0,lip-.195,front+.254,.059,.487]],tarn,5)
  }
}

// On the piers by the travelled arches the old votive bowls survive.
// The hood turns in over a bowed mask. The arms project far enough for
// a narrow shadow to remain between the vessel and the folds of the robe.
function waterBearer(trim,gold,y,z) {
  const hood=[]
  for(const s of sides) {
    const edge=[[s*.332,y-.551,z+.038,.081,.64],[s*.241,y-.235,z+.118,.076,.896],
      [s*.206,y+.019,z+.204,.059,1.029],[s*.133,y+.269,z+.179,.055,.923]]
    if(s<0)hood.push(...edge,[0,y+.447,z+.063,.061,.92])
    else hood.push(...edge.reverse())
    trim.tube([[s*.419,y-.817,z-.049,.099,.46],[s*.445,y-.976,z+.135,.132,.637],
      [s*.387,y-.937,z+.238,.129,.826],[s*.291,y-.831,z+.352,.073,1.091]],tarn,6)
    gold.tube([[s*.383,y-.917,z+.244,.067,.683],[s*.316,y-.848,z+.311,.086,.967],
      [s*.227,y-.846,z+.424,.046,1.086]],ore,5)
  }
  trim.tube(hood,ash,6)
  gold.turn(0,z+.156,[[y-.209,.037,.56,0,.076,.041],[y-.117,.122,.792,0,.051,.091],
    [y+.034,.147,1.062,0,.021,.122],[y+.152,.169,.743,0,-.013,.134],
    [y+.309,.073,.539,0,-.064,.069],[y+.348,.012,.458,0,-.102,.017]],ore,8)
  const bowl=y-.783
  gold.turn(0,z+.329,[[bowl-.221,.087,.563,0,-.058,.129],
    [bowl-.162,.198,.741,0,-.042,.175],[bowl-.043,.324,1.128,0,0,.236],
    [bowl+.027,.366,1.173,0,0,.241],[bowl+.041,.309,.916,0,0,.19],
    [bowl-.089,.047,.412,0,0,.067]],gilt,10,.121)
  // A single copper drop, continuous with the bowl's rolled lip.
  gold.turn(0,z+.531,[[bowl-.519,.008,.61],[bowl-.432,.071,.898],
    [bowl-.364,.083,1.184],[bowl-.251,.026,1.039],
    [bowl-.029,.031,.746],[bowl+.009,.064,.813]],ore,6)
}
