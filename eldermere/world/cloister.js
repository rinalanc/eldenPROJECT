import * as THREE from 'three';
import {Carving,glaze} from './carve.js';
import {arch,archPoint,finial} from './masonry.js';
import {PI,TAU,mix,smooth,random} from './land.js';
import {trail} from './grove.js';

const stone=0x998467,ivory=0xc8b180,silt=0x6c6248,onyx=0x211f20;

// The last window keeps an image of the walled city at sunset. Three
// separate layers of dark glass move in parallax under the pointed arch.
function sunset(wall,frame,glass,x,y,z,yaw,rnd) {
  const s=Math.sin(yaw),c=Math.cos(yaw);
  const p=(u,v,t)=>[x+u*c+s*t,y+v,z-u*s+c*t];
  const radius=1.16,rise=1.58,spring=3.21;
  const profile=(f,d=0)=>{const [a,b]=archPoint(radius+d,rise+d,Math.abs(f));return [a*(f<0?-1:1),b+spring];};
  arch(wall,{x,y,z,yaw,r:radius,spring,rise,b:.453,depth:.734,sections:10,layers:2,capWidth:4.27,capTop:5.76,color:stone});
  function pane(l,g,b,color,j,offset) {
    const a=p(l,g,offset),d=p(l,b,offset),m=p(j,b,offset),k=p(j,g,offset);
    glass.quad(a,k,m,d,color);
  }
  for(let k=0;k<52;k++){
    const phase=rnd(-.19,.19),vigor=rnd(.96,1.01);
    const h=k*4.91/52;
    const b=(rise*rise+radius*radius)/(2*radius);
    const dye=glaze(0x511419,0xc63c28,vigor*(.94+.06*Math.cos(.69*k+phase))*smooth(.37,2.39,h)*smooth(5.19,3.36,h));
    const pt=(i,j)=>{
      // Shared edges between adjacent rows of coloured glass.
      const v=(k+j)*4.91/52,t=Math.max(0,v-spring);
      const limit=Math.max(.024,Math.sqrt(Math.max(.001,b*b-t*t))-b+radius+.083);
      const u=mix(-limit,limit,i/11);
      const warp=.016*Math.sin(u*4.2+v*1.933)+.024*Math.cos(u*3.06-v*7.32);
      return [...p(u,v+warp,-.218),.87+.14*Math.sin(u*2.1+v*.91)+.09*Math.cos(v*5.31)];
    };
    for(let i=0;i<11;i++)glass.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),dye);
  }
  for(let i=0;i<22;i++){
    const u=.71*Math.sin(i*23.512),v=2.18+.086*i;
    const dx=.121+.23*Math.sin(.281*i+.17),w=.014+.013*Math.cos(i*2.34);
    const hue=i%3?0xa32b23:0xbb3922;
    glass.triangle(p(u-dx,v,-.206),p(u,v+w,-.206),p(u+dx*.86,v+.028,-.206),hue,.76+.21*Math.sin(i*1.3));
  }
  for(let i=0;i<14;i++){
    const a=i*PI/14,b=(i+1)*PI/14;
    const at=(q,r)=>p(-.685+r*Math.cos(q+1.181),3.672+r*Math.sin(q+1.181),-.192);
    const inner=q=>at(q,.18-.052*Math.sin(q));
    glass.quad(at(a,.18),at(b,.18),inner(b),inner(a),0xea8245);
  }
  const battlement=(f,y0,left,right,gap,dye,l)=>{
    const n=Math.ceil((right-left)/gap);
    for(let k=0;k<n;k++){
      const u=mix(left,right,k/n),w=(right-left)/n;
      const h=y0+f(k)*.13+rnd(.02,.46),base=Math.min(y0-.37,1.14);
      pane(u,base,h,dye,u+w+.002,l);
      const spire=rnd(.13,.69);
      glass.triangle(p(u,h,l),p(u+w,h,l),p(u+w*.5,h+spire,l),dye);
    }
  };
  battlement(k=>Math.sin(k*.68),2.107,-1.17,1.17,.143,0x652725,-.155);
  battlement(k=>Math.cos(k*1.41),1.717,-1.17,1.17,.243,0x451f20,-.104);
  for(const [u,h,w,roof] of [[-.77,2.331,.174,.63],[-.48,2.97,.113,.94],[-.122,2.73,.255,.77],[.158,3.26,.176,.863],[.72,2.41,.15,.73]]){
    pane(u-w*.5,.83,h,0x2a1e20,u+w*.5,-.083);
    glass.triangle(p(u-w*.73,h,-.084),p(u+w*.73,h,-.084),p(u,h+roof,-.084),0x291b20);
    for(let i=0;i<4;i++)pane(u-.011,h-.22*i-.19,h-.22*i-.105,i%2?0x8c3423:0xae422b,u+.011,-.075);
    pane(u-.721*w,h-.16,h-.129,0x281a1c,u+.721*w,-.063);
  }
  battlement(k=>.22*Math.sin(k),1.39,-1.17,1.17,.34,0x301c1c,-.046);
  pane(-1.17,0,1.17,0x261b1c,1.17,-.031);
  for(const side of [-1,1]){
    const a=[p(side*1.14,.02,.415).concat(.038),p(side*1.14,spring,.415).concat(.046)];
    for(let i=1;i<=11;i++){
      const [u,v]=profile(i*side/11);
      a.push(p(u,v,.415).concat(.046));
    }
    frame.tube(a,0xc4924c,6);
    const px=p(side*1.67,0,.367);
    frame.prism(px[0],y,px[2],.146,.113,5.06,silt,8);
    frame.prism(px[0],y+5.01,px[2],.181,.266,.257,ivory,8);
    finial(frame,px[0],y+5.25,px[2],.8);
  }
  const plate=p(0,2.034,-.336);
  frame.box(...plate,2.51,4.57,.082,onyx,.69,.02,yaw);
}

export function makeCloister(state) {
  const {studio,nav,dress}=state;
  const wall=new Carving(),trim=new Carving(),frame=new Carving(),vine=new Carving(),glass=new Carving();
  const rand=random(95371);
  const ivy=(x,y,z,len,count,spread=.56)=>{
    for(let k=0;k<count;k++){
      const h=rand(.5,1.15)*len;
      trail(vine,x+rand(-spread,spread),y+rand(-.13,.11),z+rand(-.07,.18),h,rand,k%3?0x60753b:0x868f44,rand(.73,1.09));
    }
  };
  sunset(wall,frame,glass,-31.02,.184,-150.73,.41,rand);
  for(let i=-2;i<=2;i++)nav.trunk(-31.02+i*.85,-150.73-i*.36,.61,9.91,-3.21);
  wall.box(-31.02,-1.91,-150.73,4.27,4.16,.76,stone,.61,.063,.41);
  ivy(-32.61,5.55,-149.14,3.66,9);
  ivy(-30.67,5.663,-150.31,1.54,6,.43);
  // A broad unlit bay separates the tall citadel from the sunset glass.
  arch(wall,{x:-23.41,y:-3.96,z:-152.34,yaw:.098,r:4.31,spring:4.91,rise:5.36,b:.72,
    depth:1.791,color:0x796951,sections:15,layers:2});
  for(const sign of [-1,1]){
    const x=-23.41+sign*4.62,z=-152.34-sign*.45;
    nav.trunk(x,z,1.006,10.29,-3.96);
    for(const u of [-1,0,1]){
      const w=u===0?.17:.104;
      trim.turn(x+u*.228,z+.88,[
        [-3.97,w*1.39],[-3.13,w*1.45],[.37,w],[.446,w*1.63],[.52,w],[.788,w*2.05],[.917,w*2.1]
      ],ivory,8);
    }
    ivy(x,.96,z+.91,2.83,6);
    ivy(x-sign*.89,4.691,z+.95,2.61,7,.41);
    const ax=x+sign*1.65;
    arch(wall,{x:ax,y:-3.76,z,r:.94,spring:5.73,rise:1.33,b:.364,depth:1.136,sections:9,
      color:stone,capWidth:3.14,capTop:8.39});
    for(const n of [-1,1]){
      const px=ax+n*.446;
      arch(trim,{x:px,y:-1.209,z:z+.112,r:.385,spring:2.99,rise:.597,b:.093,depth:.416,sections:7,
        color:ivory,layers:1,gate:true,impost:false});
    }
    for(const s of [-1,1]){
      const profile=[];
      for(let i=0;i<=12;i++){
        const [d,v]=archPoint(.957,1.359,i/12);
        profile.push([ax+d*s,2.01+v,z+.593,.034]);
      }
      trim.tube(profile,0xcab582,6);
      trim.rod([ax+.957*s,.14,z+.593],[ax+.957*s,2.008,z+.593],.036,0xcfb481,6);
    }
    // Inset roundels with a quatrefoil of lead and four slender ribs.
    for(const [r,v] of [[.386,.027],[.344,.019]]){
      const y=2.69;
      trim.tube(Array.from({length:23},(_,i)=>[ax+r*Math.cos(i*TAU/22),y+r*Math.sin(i*TAU/22),z+.33,v]),ivory,5);
    }
    for(let l=0;l<4;l++){
      const a=PI*l/2;
      const center=[ax+.176*Math.sin(a),2.69+.176*Math.cos(a)];
      trim.tube(Array.from({length:12},(_,i)=>[center[0]+.157*Math.cos(i*TAU/11),center[1]+.157*Math.sin(i*TAU/11),z+.33,.026]),ivory,4);
    }
    if(sign<0){
      wall.box(ax,.04,z-.29,2.29,7.39,.41,onyx,.45,.021);
      nav.block(ax,z,3.03,1.094,8.8,-3.948);
    }else{
      // This bay stands just beyond the eastward path, leaving headroom.
      nav.block(ax,z,2.99,1.04,8.59,-3.92);
      wall.box(ax,.06,z-.331,2.27,7.89,.41,silt,.43,.022);
    }
    trim.box(ax,4.627,z,3.34,.357,1.4,ivory,.81,.057);
    trim.box(ax,4.91,z,3.22,.213,1.36,silt,.97,.032);
    ivy(ax+(sign<0?.731:0),5.13,z+.611,2.54,8,sign<0?.621:.991);
    for(const u of [-1,1]){
      const px=ax+1.39*u;
      trim.prism(px,1.03,z+.44,.208,.209,3.66,silt,7);
      finial(frame,px,4.99,z+.42,.75);
    }
  }
  // Vines on the nearer broken arcade make its silhouette legible under
  // the close camera. These remain part of the ruin after the dial folds.
  ivy(-27.871,4.946,-148.619,3.86,7,.319);
  ivy(-27.452,4.871,-148.988,1.29,6,.43);
  for(let i=-1;i<=1;i++)ivy(-23.41+i*2.57,6.48-1.206*Math.abs(i),-151.48-i*.24,2.11,4,.46);
  dress(wall,'The twilight cloister',87,false);
  studio.mount(trim,'stonework','Quatrefoils in the broken arcade',67,false);
  studio.mount(frame,'gold','The sunken rose',49,false);
  studio.mount(vine,'leaf','Long cloister ivy',61,false);
  const panel=studio.material('sunset glass',new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,toneMapped:false
  }));
  studio.mount(glass,panel,'The north city at sunset',59,false);
}
