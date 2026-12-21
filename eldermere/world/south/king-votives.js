import {Carving,glaze} from '../carve.js';
import {PI,TAU,noise,random,mix} from '../land.js';
import {x0,y0,z0} from './king-stone.js';

const {sin,cos,max,min,abs}=Math;
const shale=0x665544,porphyry=0x83745d,marble=0xa49d7d,ivy=0x4e5b36;
const patina=0x476b59,bronze=0xa67841;
const line=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

// The two figures were cut from the same bed as the basin. One stands
// higher on the broken shelf, with its head sunk further over its dish.
// Model the carving looking along +Z and set it into the rock as a whole.
function plinth(stone,metal,h) {
  const rows=[
    [-h-.06,1.176,.34],[ -.43,1.118,.67],[-.36,1.091,.81],[-.322,.98,.76],
    [-.267,.921,.46],[-.17,.923,.73],[-.118,1.06,1.07],[-.038,1.077,.83],
    [.008,.977,.87],[.033,.003,.47]
  ];
  stone.turn(0,0,rows,porphyry,12,PI/12,(p,a,j,i)=>{
    const flaw=noise(2.71*p[0],2.51*p[2],411);
    const loss=.091*max(0,cos(a-2.39))**21;
    const k=1-loss*(j>4?1:.39);
    return [p[0]*k,p[1]-.027*flaw,p[2]*k,p[3]*(.59+.47*flaw),
      p[4],p[5],glaze(porphyry,ivy,min(.87,.8*flaw+.19*cos(i*PI/3)))];
  });
  metal.tube(line(24,t=>{
    const a=t*TAU;
    return [.914*sin(a),-.243+.024*cos(6*a),.914*cos(a),.024,.78];
  }),bronze,4);
}

function habit(stone,metal,bow) {
  // The weight rests on the turned-under feet. Long folds from each
  // shoulder spread over the projecting knees, pooling behind the heel.
  const rows=[
    [-.052,.82,.91,-.008,.38],[.046,.854,.887,-.003,.87],
    [.228,.778,.843,.035,.84],[.443,.693,.732,.058,1.02],
    [.576,.627,.543,-.088,.66],[.75,.545,.513,-.158,.73],
    [1.056,.498,.479,-.166,.59],[1.382,.569,.476,-.129,.81],
    [1.601,.683,.503,-.09,.85],[1.718,.606,.479,-.061,.94],
    [1.846,.445,.423,-.032,.64],[1.873,.043,.037,-.026,.39]
  ];
  const cut=(a,j,proud=0)=>{
    const [y,w,d,z,shade]=rows[j],k=j/(rows.length-1);
    const fold=cos(10*a+.839*sin(3*a+k*4.8)+.74*k);
    const flank=abs(sin(a));
    const pleat=(.068*fold+.024*sin(16*a-4.82*k))*(1-.48*k);
    const knee=Math.exp(-((y-.363)**2)/.061-((flank-.522)**2)/.047)*max(0,cos(a));
    const collar=max(0,cos(a))*k**6;
    const tone=shade*(.717+.228*fold+.143*flank)*(1-.587*collar);
    const moss=(1-k)**3*(.48+.42*sin(4*a+.561));
    return [sin(a)*(w+pleat+proud)+.066*bow*k,
      y+.058*k*cos(a*3+.51)-.141*k*bow*cos(a)-.128*collar,
      z+cos(a)*(d+pleat+proud)+.18*k*bow+.228*knee-.137*collar,
      tone,a,k,glaze(0x88765c,ivy,moss)];
  };
  stone.surface(shale,32,rows.length-1,(u,v,i,j)=>cut(u*TAU,j));
  for(const s of [-1,1]){
    const band=[];
    for(let j=0;j<10;j++){
      const f=j/9,p=cut(s*(.42-.326*sin(PI*f)+.21*f*f),j,.017);
      band.push([...p.slice(0,3),.027,.61+.28*f]);
    }
    metal.tube(band,bronze,4);
  }
}

function cowl(stone,metal,bow) {
  // The return at the edge of the cowl makes a real dark recess, with
  // a small bowed face picked out just inside it.
  const shell=[
    [.016,-.572,.417],[.71,-.439,.83],[1.046,-.157,.917],
    [1.079,.146,.886],[.937,.349,.766],[.853,.439,1.1],
    [.758,.43,.782],[.688,.113,.238],[.012,.071,.121]
  ];
  const centre=2.242-.12*bow,lean=.126+.167*bow;
  const mask=(a,k)=>{
    const [w,d,tone]=shell[k],u=sin(a),v=cos(a);
    const hood=.982+.052*sin(a*4+d*3)+.027*cos(a*7+bow);
    const ridge=.127*max(0,v)**6-.108*max(0,-v)**3;
    return [.066*bow+.492*u*w*hood,centre+w*(.581*v+ridge)-d*(.292+.143*bow),
      lean+d+w*(.207+.079*bow)*v,tone*(.855+.184*cos(a*3-.48))];
  };
  stone.surface(porphyry,28,shell.length-1,(u,v,i,j)=>mask(TAU*u,j));
  metal.tube(line(28,t=>[...mask(t*TAU,5).slice(0,3),.028,.89]),bronze,4);
  const visage=(x,y,d)=>[x+.066*bow,centre+y-.343*d,lean+d+.356*y];
  const width=t=>.312*Math.sqrt(max(.001,1-t*t))*(1-.18*max(0,-t));
  const feature=(x,t)=>{
    const g=(u,v,w,h)=>Math.exp(-(((abs(x)-u)/w)**2+((t-v)/h)**2));
    const nose=.151*g(0,-.142,.071,.28)+.058*g(0,.224,.057,.482);
    const orbit=g(.129,.127,.091,.203);
    const cheek=g(.164,-.156,.129,.25),brow=g(.107,.363,.133,.141);
    const lips=g(.0,-.466,.104,.096);
    return [.716*width(t)+nose-.058*orbit+.047*brow+.034*cheek+.032*lips,
      .829-.446*orbit+.117*cheek-.166*t];
  };
  const point=(x,t,d)=>{
    const z=.127+feature(x,t)[0]*Math.sqrt(max(0,1-(x/width(t))**2));
    return visage(x,.382*t,z+d);
  };
  stone.surface(marble,28,16,(u,v)=>{
    const a=u*TAU,t=2*v-1,x=width(t)*sin(a);
    const [d,tone]=feature(x,t);
    return [...visage(x,.382*t,.127+d*cos(a)),tone];
  });
  for(const s of [-1,1]){
    const cut=(q,d,r)=>line(9,t=>{
      const x=s*(.065+.169*t),y=.133-.067*sin(PI*t)+q;
      return [...point(x,y,d),.002+r*sin(PI*t)];
    });
    stone.tube(cut(.067,.012,.027),marble,5,1.07);
    stone.tube(cut(.0,.019,.014),0x392e25,4,.522);
  }
  stone.tube(line(10,t=>[...point((t-.5)*.229,-.482-.026*cos(t*TAU),.013),
    .002+.009*sin(t*PI),.47]),shale,4);
}

function offering(stone,metal,bow) {
  const h=1.364-.154*bow,z=.871+.051*bow;
  for(const s of [-1,1]){
    const sleeve=[
      [.43,1.614,-.118,.268,.581],[.592,1.513,-.066,.301,.874],
      [.689,1.197,.108,.269,.883],[.661,.98,.324,.264,.641],
      [.612,h-.29,.486,.237,.792],[.526,h-.168,.628,.216,.979],
      [.47,h-.086,.693,.181,.74],[.421,h-.056,.746,.115,.426]
    ];
    const arm=sleeve.map(([u,v,w,r,t])=>[s*u,v,w,r,t]);
    stone.tube(arm,porphyry,12,1,(p,a,j)=>{
      const k=1+.113*cos(5*a+j*.252);
      const [x,y,z]=arm[j];
      return [x+(p[0]-x)*k,y+(p[1]-y)*k,z+(p[2]-z)*k,p[3]*(k-.192)];
    });
    metal.rod(arm[5],arm[6],.221,bronze,10,.186,.84);
    stone.tube([[.47*s,h-.086,.693,.126],[.44*s,h-.07,z,.14],
      [.406*s,h-.077,z+.11,.1]],marble,7,.808);
    for(let j=0;j<4;j++){
      const x=.396+.033*j;
      stone.tube(line(4,t=>{
        const a=.106+.612*t-.033*j;
        return [s*x*cos(a),h-.132+.047*j+.049*t,z+x*sin(a),
          (.031-.011*t)*(j===3?1.2:1),.712+.101*j];
      }),marble,5);
    }
  }
  // Cast bronze shell with a worn, fluted lip and a shaded hollow.
  const sections=[[-.159,.018,.41],[-.135,.17,.56],[-.079,.324,.74],
    [.046,.477,.91],[.14,.545,.84],[.17,.519,1.14],[.126,.449,.76],
    [.063,.346,.57],[.01,.22,.419],[-.021,.009,.279]];
  metal.turn(0,z,sections.map(([y,w,v])=>[h+y,w,v]),bronze,24,0,(p,a,j)=>{
    const lip=j>=3&&j<=6;
    const q=cos(8*a),k=1+.057*q;
    return [p[0]*k,p[1]+(lip?.034:.012)*q,z+(p[2]-z)*k,
      p[3]*(1+.212*q),p[4],p[5],j===5?0xd3a867:j>5?patina:bronze];
  });
  metal.turn(0,z,[[h-.004,.061,.47],[h+.117,.103,.81],[h+.281,.004,1.44]],0x508975,8);
}

function supplicant(stone,metal,nav,x,z,h,yaw,scale,bow) {
  const figure=new Carving(),trim=new Carving();
  plinth(figure,trim,h/scale);
  habit(figure,trim,bow);
  cowl(figure,trim,bow);
  offering(figure,trim,bow);
  stone.append(figure,x,y0+h,z,yaw,scale,scale,scale,1.14+.61*bow);
  metal.append(trim,x,y0+h,z,yaw,scale,scale,scale,1.091+.459*bow);
  // Both bases fit entirely inside the original rock collisions. Only
  // the raised shoulders and head need protection from the orbit camera.
  nav.trunk(x,z,.764*scale,2.64*scale,y0+h-.04,true);
}

// The common road setts stop at z0 - 16. Leave an interrupted strip of
// older, broader court paving between there and the original well steps.
function pavement(flags,state) {
  const surface=state.south?.surface||state.land.heightAt;
  const r=random(752613);
  for(let row=0;row<11;row++)for(let col=-3;col<=3;col++){
    const x=x0+1.015*col+.158*sin(row*1.69)+r(-.058,.053);
    const z=z0-15.284+.777*row+.091*cos(col*1.821)+r(-.041,.041);
    if(r()>.37+.049*row-.163*(col===0?1:0))continue;
    const c=glaze(0x554635,0x978569,r(.223,.914));
    const flat=[],rim=[],foot=[],rise=r(.015,.032);
    const sx=r(.369,.457),sz=r(.267,.341);
    for(const [u,v] of [[-1,.38],[-.72,1],[.69,1],[1,.58],[.93,-.77],[.34,-1],[-.89,-.879]]){
      const a=x+u*sx*r(.87,1),b=z+v*sz*r(.92,1);
      const y=surface(a,b),t=r(.716,.967);
      foot.push([a,y-.033,b,.37]);
      rim.push([a,y+.009,b,.603]);
      flat.push([mix(x,a,.896),y+rise*r(.74,1.15),mix(z,b,.899),t]);
    }
    flags.wall(foot,rim,shale,.63,false);
    flags.wall(rim,flat,c,.89,false);
    flags.face(flat,c,.84);
  }
}

export function votives(state,stone,metal,flags) {
  supplicant(stone,metal,state.nav,-147.57,181.58,1.182,-2.018,1.137,.132);
  supplicant(stone,metal,state.nav,-164.496,183.05,1.693,2.143,1.016,.941);
  pavement(flags,state);
}
