import * as THREE from 'three';
import {Carving} from './carve.js';

export const pigment={
  ash:0x99836b,clay:0xa97859,chalk:0xc2aa84,cliff:0x88664d,olive:0x76785c,
  mortar:0x44362c,ebony:0x221d1c,brass:0xc3924d,lichen:0x626344,
  red:0x8c302c,slate:0x3d3338,pine:0x36413c,copper:0x674038,honey:0xf0b462
};

// Ten courses per period. Matching scale on adjoining planes keeps the
// horizontal incisions continuous around folded stones and square towers.
export function dressCity(state,shape,name,range=102,shadows=true,period=3.67,min=0) {
  if(!shape.count)return;
  const scale=3.12/period;
  const brush=state.studio.material('cityAshlar'+period.toFixed(2),{
    side:THREE.DoubleSide,kind:'cityAshlar',scale
  });
  return state.studio.mount(shape,brush,name,range,shadows,min);
}

const names={
  wall:['cityAshlar','wall'],trim:['cityStone','carving'],spire:['citySpire','steeples'],
  roof:['cityRoof','slate'],gilt:['cityBrass','embossing'],glass:['cityGlass','window lights'],
  flags:['cloth','standards'],oak:['cityOak','joinery'],iron:['cityIron','ironwork']
};

export function block() {
  const q={};
  for(const k in names)q[k]=new Carving();
  return q;
}

export function place(q,part,x=0,y=0,z=0,angle=0,s=1,sy=s,sz=s,shade=1) {
  for(const k in names)if(part[k]?.count)q[k].append(part[k],x,y,z,angle,s,sy,sz,shade);
}

export function yard(state,name,range=168,period=3.67,shadow=true) {
  const q=block();
  q.finish=()=>{
    for(const k in names) {
      const shape=q[k];
      if(!shape.count)continue;
      const [kind,part]=names[k],title=name+' · '+part;
      if(k==='wall'&&period) {
        dressCity(state,shape,title,range,shadow,period);
      } else {
        const brush=state.studio.material(kind,{kind,side:THREE.DoubleSide});
        state.studio.mount(shape,brush,title,range,shadow&&k!=='glass'&&k!=='gilt'&&k!=='flags');
      }
      shape.f.length=shape.p.length=shape.c.length=shape.uv.length=0;
    }
  };
  return q;
}
