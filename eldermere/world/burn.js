import {schist,gateOak,heath} from './schist.js';
import {Carving,glaze} from './carve.js';
import {shoulder} from './brushwood.js';
import {blade,trail} from './grove.js';
import {burnLevel as level,random,TAU,PI,smooth,noise,mix,westDistance} from './land.js';

const {sin,cos,abs} = Math;

// A green reach drawn across the two lowest western terraces. The water
// turns east under the masonry and spills over the dark edge of the gorge.
function edge(t) {
  return -15.614 + .443*smooth(160.44,161.23,t)*smooth(162.894,162.33,t)
                 - .712*smooth(163.61,164.42,t);
}

function reach({studio,land,water},r) {
  const film=new Carving(),slips=[new Carving(),new Carving()];
  const point=(u,v)=>{
    const t=mix(152.469,167.112,v),x=mix(-28.233,edge(t),u);
    const mud=land.surface(x,-t);
    const gold=noise(x*.96,t*3.864,407);
    const sun=smooth(-4.4,-.41,level-mud-.134)*(
      .34+.31*sin(x*.917+t*.182)+.087*sin(t*2.76+x*.43));
    const dark=1-smooth(.06,.74,level-mud);
    const ripple=.011*(gold-.45)+.0035*sin(x*2.31-t*5.41);
    const shade=.67+.479*sun+.18*gold-.238*dark;
    const leaf=glaze(0x255545,0x748263,.23*gold+.268*sun);
    return [x,level+ripple,-t,shade,t*.218,x*.203+.142*sin(t*.89),leaf];
  };
  film.surface(0x365842,36,62,point);
  studio.mount(film,'water','The green reach below the viaduct',83,false);
  // Worn ink at the edge of a ripple. Each set drifts a different distance,
  // bands near the shallows are broken up by rock and submerged grass.
  for(let k=0;k<361;k++){
    const x=r(-26.58,-16.29),t=r(153.03,165.91);
    if(land.surface(x,-t)>level-.082)continue;
    const w=r(.117,.691),q=r(-.124,.124),v=r(.006,.052);
    const stripe=k%5?0x8e9d74:0xd5b07d;
    const value=smooth(.37,.845,noise(x*.862,t*.661,204));
    const color=k%7<4?0x142d26:glaze(0x315c49,stripe,value);
    const ls=.009+(k%5)*.0018,seed=r(0,5);
    slips[k%2].surface(color,5,1,(a,b)=>{
      const s=a-.5;
      return [x+w*s,level+ls,-t+w*s*q+sin(s*6.12+seed)*.012+(.031+b*v)*sin(a*PI),
        .32+.723*sin(a*PI)];
    });
  }
  for(const [i,b] of slips.entries()){
    const m=studio.mount(b,'leaf',i?'Ripples in the undertow':'Broken lines on the reach',46,false);
    if(m)studio.flows.push((dt,time)=>{
      if(!m.visible)return;
      m.position.set(.097*sin(time*.412+i),.0064*sin(time*1.71+i*2),.021*cos(time*.614+i));
      m.updateMatrix();
    });
  }
  water.fall(-15.493,level+.014,-161.882,-9.21,1.355,2.096,6.025,.79);
  water.wakes(-17.421,level+.021,-161.624,.681,46);
}

function spur(out,r,x,y,z,h,w,d,tilt,phase) {
  const base=glaze(0x39302b,0x725343,r(.24,.72));
  const crown=glaze(0x3a412b,0x7a7732,r(.09,.67));
  // Cleavage follows the same leaning strata from the drowned toes to the
  // lip. Thin transverse breaks interrupt the long ridges of the face.
  const verts=[[-.2,1.27,.24],[.057,1.19,.41],[.374,1.08,.67],[.411,.964,.49],
    [.814,.78,.813],[.967,.654,.93],[.999,.471,1.13],[1.012,.039,1.16]];
  out.surface(base,14,verts.length-1,(u,v,i,j)=>{
    const [s,q,l]=verts[j],a=u*TAU+phase;
    const fracture=.107*cos(3*a+phase)+.142*sin(5*a+.29*s)+.084*sin(9*a+phase-s*.23);
    const ledge=.044*cos(a*2+phase)+.063*sin(a*3-phase*.3);
    const bed=q*(1+fracture)*(1+.062*cos(s*10.113+phase-.1*a));
    const py=y+h*(s+ledge*q*.73);
    const px=x+tilt*s+sin(a)*bed*w, pz=z+cos(a)*bed*d+.165*s;
    return [px,py,pz,l*(1+fracture*.93+.139*sin(a*4+phase)),u,v,glaze(base,crown,
      smooth(.773,1.003,s+ledge*1.82))];
  });
}

function headlands({studio,land,nav},r) {
  const stone=new Carving(),roots=new Carving(),sedge=new Carving();
  // The upper masonry clears this serrated foundation. Keep the towpath
  // and both abutments open and use only small stones under the arches.
  const teeth=[
    [-27.57,157.712,3.55,1.176,1.012,-.76],[-27.45,159.042,3.32,.838,1.091,-.95],
    [-27.668,160.463,4.108,1.074,1.256,-1.092],[-27.091,161.018,2.31,.761,.947,-.98],
    [-27.101,162.076,3.431,1.121,1.18,-.82],[-27.81,163.19,4.383,1.1,.862,-.891],
    [-26.737,164.65,2.96,1.03,1.013,-.653],[-25.471,165.693,3.265,.916,.84,-.612],
    [-25.282,166.524,3.586,.861,.95,-.602],[-19.142,166.154,3.089,.809,.736,.556],
    [-18.326,165.731,3.512,1.215,1.231,.284],[-17.816,165.209,2.947,.64,.808,.397],
    [-17.478,164.39,2.25,.806,.984,.289],[-16.631,164.041,1.86,.726,.774,.637]
  ];
  for(const [x,t,h,w,d,dx] of teeth){
    const y=level-.292;
    spur(stone,r,x,y,-t,h,w,d,dx,r(0,TAU));
    if(h>2.3)nav.trunk(x+dx*.63,-t,Math.min(w,d)*.704,h+.06,y);
    for(let j=0;j<2;j++){
      const s=r(-.64,.31);
      spur(stone,r,x+dx*s,y-.054,-t+r(-d*.63,d*.83),r(.35,.89)*h,
        w*r(.29,.638),d*r(.341,.676),dx*.917,r(0,TAU));
    }
    const n=r(.27,.78);
    for(let j=0;j<4;j++) {
      const a=j*.87+.76;
      const q=[x+dx+sin(a)*w*.402,y+h*(.983+.025*sin(a*5)),-t+.168+cos(a)*d*.392];
      trail(sedge,...q,r(.297,1.331),r,0x78803c,n);
    }
  }
  for(const [x,t,w,d] of [[-15.51,160.472,.62,.641],[-15.07,163.159,.751,.527],
    [-14.151,160.857,.86,.526],[-14.426,164.213,.702,.923],[-13.72,164.8,1.038,.974]]){
    const y=land.surface(x,-t);
    spur(stone,r,x-.02,Math.min(-9.42,y-.759),-t,Math.max(1.35,Math.min(7.683,y+9.802)),w,d,-.61,r(0,TAU));
    nav.trunk(x,-t,w*.773,1.915,y-.216);
  }
  for(let i=0;i<287;i++){
    const x=r(-26.829,-15.071),t=r(152.187,167.16);
    const y=land.surface(x,-t);
    if(y<level-.123||y>level+.433 || westDistance(x,t)<2.002)continue;
    if(t>160.69&&t<163.11&&x> -18.53)continue;
    const size=r(.092,.38),h=size*r(.382,.91);
    const pt=shoulder(stone,r,x,y-.057,-t,size,h,size*r(.651,1.49),0x623e2e,0x7f7431,.776);
    if(i%4!==0){
      const a=r(0,TAU);
      const p=pt(a,r(.32,.68));
      for(let k=0;k<13;k++){
        const q=a+k*2.399;
        blade(sedge,p,q,r(.032,.197),r(.026,.244),r(.006,.026),
          k%3?0x606a34:0x9e8d46,r(.657,1.024),.517);
      }
    }
  }
  for(const [x,t,sign]of [[-26.91,160.45,1],[-19.02,165.89,-1],[-27.26,162.834,1]]){
    for(let i=0;i<5;i++){
      const h=level+r(1.734,3.331),temp=r(-.448,.4),drift=r(.349,1.131);
      const tendril=[];
      for(let j=0;j<13;j++){
        const v=j/12;
        tendril.push([x+sign*(v*drift-.461+.15*sin(.914*j+i)),mix(h,level-.33,v),
          -t+temp+v*.52+.091*cos(j*.911+i),mix(.079,.011,v)]);
      }
      roots.tube(tendril,i%2?0x554434:0x4c382b,5,.714);
    }
  }
  studio.mount(stone,'stonework','The quarry and sluice',105,true);
  studio.mount(roots,'bark','Twisted roots above the pool',59,true);
  studio.mount(sedge,'grass','Wall rue and hart’s tongue',54,false);
}

function veil(state) {
  const {studio,land,nav}=state;
  const slate=new Carving(),oak=new Carving();
  // The ridge starts in the gulf on the far side of the steps. From the
  // lower crossing the sentry towers are visible between the high clefts.
  for(const [x,t,y,w,d,lean,cast,j]of [
    [6.13,185.3,17.84,1.78,2.13,-.26,.08,1781],
    [7.42,184.82,24.615,1.55,1.792,.936,.152,1742],
    [8.782,183.46,29.427,1.314,1.708,.024,.424,1729],
    [9.313,185.176,32.163,1.3,2.062,.593,-.73,1287],
    [11.112,183.18,34.794,1.365,1.751,.212,.421,3142],
    [12.046,182.813,31.761,1.59,1.62,.329,-.271,4172],
    [12.883,185.319,36.74,1.61,2.124,.366,.217,1927],
    [14.931,184.314,37.568,1.42,1.83,-.532,.724,5829],
    [15.426,181.34,24.704,1.58,1.885,-.177,.215,1294],
    [17.554,183.993,27.553,2.009,2.113,.217,-.921,1811]]){
    schist(slate,land,x,t,y,w,d,lean,cast,j);
  }
  nav.block(11.79,-184.51,16.7,8.19,52.03,-11.781);
  heath(state,slate,false);
  gateOak(state,oak,-9.447,121.013,6.184,1.741,-.236,1774,'Ochre leaves at the high crossing');
  studio.mount(oak,'bark','The sentry on the western bank',76,true);
  studio.mount(slate,'stonework','The cleft above the seventy-four steps',189,true);
}

export function makeBurn(state) {
  const r=random(482298);
  reach(state,r);
  headlands(state,r);
  veil(state);
}
