import {glaze} from './carve.js';
import {leaflet,rounded} from './heartwood.js';
import {clamp,mix,random,TAU} from './land.js';

const {sin,cos}=Math;

// The first section is often buried deep in the gorge. Fit the solid
// trunk where it emerges from the bank, not at its flared, buried end.
export function bankTrunk(register,ground,stem) {
  const [[x,y,z,r],[u,v,w,s]]=stem;
  const h=ground(x,z),f=clamp((h-y)/(v-y));
  const cx=mix(x,u,f),cz=mix(z,w,f);
  let radius=mix(r,s,f);
  // Follow the lean up to mounted headroom. High forks can still
  // overhang the path without extending the footprint into the lane.
  for(let i=1;i<stem.length;i++){
    const a=stem[i-1],b=stem[i],q=clamp((h+3.14-a[1])/(b[1]-a[1]));
    const dx=mix(a[0],b[0],q)-cx,dz=mix(a[2],b[2],q)-cz;
    radius=Math.max(radius,mix(a[3],b[3],q)+Math.hypot(dx,dz));
    if(q<1)break;
  }
  register(cx,cz,radius,Math.max(v,8)-y,y);
}

// A short spray of paired leaves sunk into a particular patch of turf.
// Only a few of the curved tips catch the light coming through the trees.
export function tuft(leaf,stone,rnd,n,size) {
  for(let j=0;j<n;j++){
    const a=rnd(-1.11,1.11),v=rnd(.429,.823),r=size*rnd(.61,1.21);
    const stem=stone.skin(a,v);
    const shade=rnd(.716,1.134);
    const ochre=glaze(0x68824a,0x98b268,rnd(.17,.816));
    for(let i=0;i<5;i++){
      const s=i*2.399+a,reach=r*rnd(.57,1.36);
      leaflet(leaf,stem,s,reach,r*rnd(-.57,.61),reach*rnd(.151,.323),
        i===0?0xc0b273:ochre,shade*rnd(.691,1.27),rnd(.147,.43),true);
    }
  }
}

// Roots grow out from the bank, branching and tapering into cracks.
// A shallow oval section lets the heavier roots settle into the ground.
export function bridgeRoots(wood,vines,ground) {
  const rnd=random(24159);
  function cord(points,width,lum,n=9) {
    const spine=rounded(points,4),seed=rnd(0,TAU);
    wood.tube(spine,glaze(0x54382b,0x917048,rnd(.13,.667)),n,lum,(p,a,j)=>{
      const f=1+.083*sin(4*a+.21*j+seed)+.045*cos(3*a-.147*j);
      const c=spine[j];
      p[0]=mix(c[0],p[0],f);p[1]=mix(c[1],p[1],f*width);p[2]=mix(c[2],p[2],f);
      p[3]*=.913+.207*sin(3*a-.193*j+seed)+.084*cos(7*a+.128*j);
      p[5]*=.41;
      return p;
    });
    return spine;
  }
  const under=(x,z,r,h=.08)=>[x,ground(x,z)+h,z,r];
  for(const path of [
    [[-4.18,-68.47,.54,.074],[-3.57,-68.88,.441,.174],[-3.19,-69.09,.319,.156],
      [-2.62,-69.51,.25,.099],[-2.04,-69.57,.158,.027],[-1.64,-69.39,.072,.021],[-1.137,-69.491,.013,-.037]],
    [[-3.937,-68.21,.436,.13],[-3.477,-68.23,.334,.291],[-2.973,-68.244,.243,.179],
      [-2.347,-68.53,.147,.113],[-2.09,-68.93,.084,.073],[-1.77,-69.11,.029,-.037]],
    [[-3.149,-66.747,.361,.143],[-2.635,-67.157,.286,.179],[-2.239,-67.221,.219,.143],
      [-1.873,-67.471,.174,.106],[-1.581,-67.721,.101,.049],[-1.081,-67.83,.03,-.037]],
    [[-2.791,-67.25,.18,.163],[-2.69,-67.76,.157,.123],[-2.397,-68.072,.119,.08],
      [-2.023,-68.198,.072,.024],[-1.571,-68.397,.024,-.046]]
  ]) {
    const line=cord(path.map(p=>under(...p)),.76,.846,11);
    for(let i=5;i<line.length-5;i+=5){
      const [x,y,z,r]=line[i],dir=i%2?1:-1;
      cord([[x,y,z,.48*r],under(x+.111,z+dir*.342,r*.386,.041),
        under(x+.317,z+dir*.517,r*.237,.013),under(x+.664,z+dir*.544,.009,-.043)],.76,.682,6);
    }
  }
  // Down the outer haunches two gnarled buttresses split around the
  // coping and disappear into the rock underneath the planted feet.
  for(const s of [-1,1]){
    const line=cord([[s*6.13,13.93,-85.51,.394],[s*6.31,13.344,-84.348,.466],
      [s*6.336,12.57,-83.673,.386],[s*5.879,11.97,-83.244,.311],
      [s*5.288,11.11,-82.957,.269],[s*5.13,10.48,-82.671,.248],
      [s*4.977,9.47,-82.557,.221],[s*4.61,8.41,-82.349,.141],
      [s*4.19,7.484,-82.246,.026]],1,.523,11);
    for(let i=6;i<26;i+=5){
      const [x,y,z,r]=line[i],f=i%2?-1:1,w=s*f*rnd(.31,.73);
      cord([[x,y,z,r*.479],[x+w*.596,y-.346,z+.041,r*.411],
        [x+w,y-.654,z+.062,r*.318],[x+w*1.08,y-1.341,z-.085,r*.247],
        [x+w*.633,y-1.929,z-.514,.016]],1,.613,7);
      for(let k=0;k<4;k++){
        const p=[x+w*.597,y-.346,z+.041+.421*r];
        leaflet(vines,p,.725*k-1.045,.231,-.243,.061,0x849052,.827,.34,true);
      }
    }
  }
}

// Below the tall hazels the coppice forms a second, uneven horizon.
// Leave the open wedge of sky between the two highest pairs of legs.
export function thornBank(wood,leaves,ground,nav) {
  const thorns=[
    [-7.48,-89.21,18.41,.31],[-6.71,-92.23,17.06,1.061],
    [-4.94,-92.78,17.773,.451],[-2.71,-91.474,15.92,-.763],
    [3.129,-91.648,16.11,.741],[5.141,-93.38,18.21,.72],
    [8.31,-88.916,19.32,-.64],[10.67,-87.19,17.31,1.34],
    [13.41,-89.348,19.71,-1.034]
  ];
  for(const [x,z,high,lean] of thorns) {
    const rnd=random(54713+Math.floor(x*313));
    const stem=[],phase=rnd(0,TAU),width=rnd(.243,.491);
    const low=Math.abs(x)<4?11.673:ground(x,z)-.46;
    for(let j=0;j<=11;j++) {
      const f=j/11,a=phase+5.7*f,w=width*(1.1-.97*f);
      const x1=x+lean*f+.451*sin(a)+.26*sin(1.923*a);
      const y=mix(low,high,f),z1=z+.367*cos(a);
      stem.push([x1,y,z1,w,.342+.177*f]);
      if(j<6)continue;
      const dir=j%2===0?-1:1;
      // The western stems lean away from the castle viewed through
      // the old magus's window. Keep the arch of open sky intact.
      const reach=dir<0&&x< -5?.301:dir>0&&x< -4&&y<10?.53:1;
      const dx=dir*rnd(1.59,3.17)*reach,rise=rnd(1.07,3.37),bend=rnd(-1.21,1.41);
      const arm=[[x1,y,z1,w*.621]];
      for(let k=1;k<=4;k++){
        const q=k/4;
        const u=x1+q*dx+rnd(-.17,.19),v=y+rise*q*q+rnd(-.147,.128),t=z1+q*bend;
        arm.push([u,v,t,w*(.61-.47*q)]);
        if(k<2)continue;
        const l=rnd(.611,1.23),s=k%2===0&&x> -5?-1:1;
        const top=[u+s*l*.813,v+l,t+l*.304];
        const mid=[u+s*l*.287,v+l*.594,t+l*.117];
        const left=[mid[0]-.023,mid[1],mid[2]],right=[mid[0]+.023,mid[1],mid[2]];
        leaves.quad([u-.032,v,t],[u+.032,v,t],right,left,0x2c221e,.47);
        leaves.triangle(left,right,top,0x39231f,.4);
        for(let h=0;h<9;h++){
          const root=h<3?[u,v,t]:h<7?mid:top;
          const a=rnd(-1.83,1.86),d=l*rnd(.126,.348);
          const hue=h%3?0x3e2c26:0x48302c;
          const [px,py,pz]=root,ex=d*sin(a),ey=d*cos(a),ez=rnd(-.178,.191);
          const f=rnd(.114,.253);
          leaves.quad(root,[px+.433*ex-ey*f,py+.433*ey+ex*f,pz+.473*ez],
            [px+ex,py+ey,pz+ez],[px+.57*ex+.74*ey*f,py+.57*ey-.74*ex*f,pz+.66*ez],
            hue,rnd(.287,.516));
        }
      }
      wood.tube(arm,0x332721,4,.472);
    }
    if(Math.abs(x)>=4)bankTrunk(nav.trunk,ground,stem);
    wood.tube(stem,0x312620,6,.637);
  }
}
