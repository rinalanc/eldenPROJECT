import {glaze} from './carve.js';
import {remembrance} from './worn-relic.js';
import {stair,rubble} from './worn-stair.js';
import {reveal,steeple,ashlar,shoulder} from './worn-gate.js';
import {archPoint} from './masonry.js';
import {blindArch} from './ruins-oriel.js';
import {blade,trail} from './grove.js';
import {TAU,random} from './land.js';

// Small clusters of rough-cut schist and thyme in the joints of the flags.
function fragments(out,vines,rnd,x,y,z,size,chip) {
  const sides=7,origin=rnd(0,TAU),h=size*rnd(.34,.78);
  const p=Array.from({length:sides},(_,i)=>{
    const a=origin+i*TAU/sides;
    return [Math.sin(a)*size*rnd(.73,1.12),Math.cos(a)*size*rnd(.72,1.14)];
  });
  const split=rnd(-.56,.319),color=glaze(0x644235,0x938362,rnd());
  function course(q,height,tone) {
    return p.map(([u,v])=>[x+q*u+.124*height,y+height+u*split*.29,z+q*v,tone*rnd(.8,1.19)]);
  }
  const base=course(1,-h*.19,.48),lip=course(.918,.74*h,.81);
  const top=course(.66,h,1.02);
  const moss=glaze(color,0x6f7341,rnd(0,.57));
  if(chip)chip(out,base,lip,top,color,moss);
  else {
    out.wall(base,lip,color,.91,false);out.wall(lip,top,color,.95,false);
    out.face(top,moss);
  }
  if(size>.092)for(let i=0;i<6;i++) {
    const [u,v]=p[(i+3)%sides];
    const a=origin+(i+3)*.892;
    blade(vines,[x+u,y,z+v],a+rnd(-1,1),size*rnd(.17,.51),size*rnd(.11,.62),size*.076,
      i%3?0x8c9542:0xae883f,rnd(.62,1.23),.43);
  }
}

export function oriel({bricks,cut,vines,nav}) {
  blindArch(bricks,cut,vines);
  nav.block(-1.463,-56.767,1.59,.72,3.67,3.81);
  const rnd=random(73669);
  // Loose pieces gather at the foot of the step, clear of the horse.
  for(const [x,z,r] of [[-2.394,-54.855,.079],[-2.161,-54.979,.068],
    [-1.919,-55.216,.048],[-.888,-55.758,.053],[-.761,-55.963,.092]]) {
    fragments(cut,vines,rnd,x,4.009,z,r);
    for(let i=0;i<4;i++) {
      const a=.146+i*.913+rnd(-.081,.071),d=r*rnd(1.9,2.48);
      fragments(cut,vines,rnd,x+d*Math.cos(a),4.009,z+d*Math.sin(a),r*rnd(.23,.68));
    }
  }
}

export function threshold(cut,vines) {
  stair(cut);
  remembrance(cut,67.436,-1.414,-129.563,-2.756,1.057,1.014,true);
  rubble(cut,vines,fragments);
}

export function vault(cut,stone,vines,nav) {
  const rnd=random(9274),weather=random(74401);
  // A dark inner passage and a high moulded keystone. The open reveal
  // stays legible in the green-grey reflected light on the right jamb.
  cut.box(71.452,1.874,-129.91,.417,4.523,3.873,0x100c0d,.024);
  for(const side of [-1,1]) {
    const z=-129.89+side*1.455;
    stone.box(71.687,1.571,z,1.61,4.231,.31,0x37483e,.485);
    for(let k=0;k<3;k++) {
      const offset=k*.19;
      const path=[];
      for(let i=0;i<=22;i++) {
        const [x,y]=archPoint(1.398+offset,1.516+offset,i/22);
        path.push([69.631,2.23+y,-129.89+side*x,.036+.017*k]);
      }
      cut.tube(path,k?0x889578:0xa3ad8c,7,rnd(1.01,1.213));
    }
    for(let k=0;k<8;k++) {
      const h=-.178+k*.365;
      const depth=rnd(.396,.619);
      const base=side>0?0x7d826b:0x7d957c;
      stone.box(69.76,h+.194,-129.89+side*1.709,depth,.36,.571,base,rnd(.72,.95),.044);
      if(k===6)stone.box(69.722,h,-129.89+side*1.709,.647,.085,.751,0xaeb597,1.04,.017);
    }
    for(let k=0;k<8;k++) {
      const h=2.453+k*.336;
      stone.box(70.14,h,-129.89+side*(2.111+rnd(-.095,.058)),.913,.334,rnd(.22,.62),0x7b8971,rnd(.66,1.021),.039);
    }
    for(let k=0;k<9;k++) {
      const x=65.461+.381*k, z=side>0?-128.677:-133.815;
      if(k<5)nav.block(x,z,.398,.632,3.81,-1.853);
      const y=side>0?-.312:.211;
      for(let j=-5;j<6;j++) {
        const px=x+(j%2?.159:0),py=y+j*.348;
        if(side<0&&px>67.02&&j>3)continue;
        ashlar(stone,weather,px,py,z+rnd(-.068,.079),.372,.339,rnd(.481,.712),
          glaze(0x69846b,0x907053,rnd()),rnd(.66,1.084));
      }
      if(k%2===0)trail(vines,x,y+1.912,z+side*.176,rnd(.347,1.591),rnd,0x88542c,.336);
    }
  }
  nav.block(71.48,-135.14,.572,1.951,4.29,-1.851);
  stone.box(71.378,-.408,-135.063,.607,2.77,1.974,0x4c5545,.81);
  const key=[[-.129,3.645],[.129,3.645],[.284,4.427],[-.284,4.427]];
  const points=x=>key.map(([z,y])=>[x,y,z-129.89]);
  cut.wall(points(69.83),points(69.473),0x889681,1.247);
  cut.box(69.548,4.411,-129.89,.242,.107,.635,0xa8a589,1.24,.028);
  reveal(cut);
  steeple(cut);
  shoulder(cut,vines);
  remembrance(cut,69.483,3.782,-129.89,-1.836,.724,.927);
  // Pillar traces within the dark passage fade after the first rib.
  for(let side of [-1,1])for(let k=0;k<3;k++) {
    const x=70.308+.363*k,z=-129.89+side*(1.344-.122*k);
    cut.prism(x,-.139,z,.083,.071,2.421,0x6b7a56,8,.621-.168*k);
    cut.prism(x,.076,z,.112,.101,.084,0x92845f,8,.641-.138*k);
  }
  // A hawthorn has taken root above the coping. Its smallest branches
  // show against the sunset in the narrow notch between the two towers.
  const thorn=random(6413),buds=random(27721);
  function branch(x,y,z,h,lean,w,n) {
    const points=[[x,y,z,w]];
    for(let j=1;j<=4;j++) {
      const u=j*.25;
      points.push([x+thorn(-.046,.046),y+u*h,z+lean*u+thorn(-.069,.063),w*(1-u*.686)]);
    }
    cut.tube(points,0x493928,n+3,.69);
    if(n>0)for(let i=0;i<4;i++) {
      const [a,b,c]=points[i+1];
      branch(a,b,c,h*thorn(.216,.482),thorn(-.242,.348),w*.388,n-1);
    } else for(let j=1;j<4;j++) {
      const p=points[j];
      if(p[2]> -133.299)continue;
      for(let k=0;k<4;k++) {
        const a=k*1.571+.532*j,l=thorn(.046,.121),rise=thorn(-.053,.115),w=thorn(.021,.043);
        const shade=thorn(.471,.943);
        blade(vines,p,a,l*.731,rise*.72,w*.53,0x79813f,shade,.46);
        for(let i=0;i<3;i++) {
          const offset=[p[0]+buds(-.059,.069),p[1]+buds(-.056,.059),p[2]+buds(-.053,.062)];
          blade(vines,offset,buds(0,TAU),l*.386,rise*buds(.36,.68),w*.392,0x81943b,shade*.97,.42);
        }
      }
    }
  }
  branch(66.462,1.76,-133.865,1.617,.134,.093,3);
  branch(66.341,1.69,-133.721,1.148,.397,.052,2);
  // An isolated crest in front of the red sky at the far end of the hall.
  for(let i=0;i<10;i++) {
    const z=-135.914+i*.196;
    const x=71.318+(i%3)*.091;
    for(let k=0;k<3;k++)stone.box(x,1.113+.432*k,z,.672,.43,.19,0x586350,rnd(.54,.934),.032);
    stone.box(x,2.216,z,.72,.136,.195,0x738467,.94,.023);
    if(i%3===1)stone.box(x,2.408,z,.592,.34,.215,0x687961,.895,.022);
  }
}
