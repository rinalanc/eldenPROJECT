import { Etch, Carving, range, mix, spline, dice, spur, flesh, glaze,
  crimson,madder,fire,claret,forge,dust,oldGold,ivory } from './wyrm-etch.js'
import { shapes } from '../../people/etch.js'
const {sin,cos,abs,PI}=Math

// The shoulder plates follow the twist of the upper arm. Interpolate the
// actual muscle rings so each root sits just beneath the hide, even on
// the inside of the bent elbow. Leave the moving crease itself bare.
function armoured(b,keys,tint,sides,rows,guards,across) {
  const start=b.p.length
  flesh(b,keys,tint,sides,rows,1,5)
  const centre=Array.from({length:rows+1},(_,j)=>spline(keys,j/rows))
  const at=(j,i)=>start+3*(j*sides+(i+sides)%sides)
  for(const [row,axis] of guards)for(let k=0;k<across;k++) {
    const middle=axis+1.861*(k-.5*(across-1))
    const hue=sin(5.732*middle+1.271*row)
    b.surface(hue<-.49?0x9a1a28:hue>.731?0xc5372b:0xb3232a,4,3,(u,v,i,h)=>{
      const j=row+h,f=2*u-1,ridge=1-f*f
      const s=middle+f*(1.061-.696*v*v)+.096*hue*v
      const q=Math.floor(s),a=at(j,q),c=at(j,q+1)
      const lift=1-.042+.049*v+(.126+.027*hue)*ridge*range(v,0,.714)
      const p=centre[j]
      const sample=t=>mix(p[t],mix(b.p[a+t],b.p[c+t],s-q),lift)
      return [sample(0),sample(1),sample(2),.341+.754*ridge+.418*v-.185*f+.108*hue]
    },false)
  }
}

function talons(b,x,y,z,yaw,size) {
  const claw=new Etch(),c=cos(yaw),s=sin(yaw)
  flesh(claw,[[0,.72,.638,.249,.761],[0,.631,.469,.557,1.133],
    [0,.461,.169,.617,1.49],[0,.396,-.168,.513,1.764],
    [0,.397,-.41,.273,2.849]],madder,12,10)
  for(let i=0;i<4;i++) {
    const line=(i-1.5)*.525,k=i===1||i===2?1:.846
    const length=[.571,.811,.929,.627][i]
    const a=line*.662,w=.249*k
    // The knuckle breaks twice before the terminal phalanx rolls around
    // the ledge. The middle claws grip further down than the outside pair.
    const toe=[[a,.316,.288,.164],[a,.439,.071,w*1.241],[line*.844,.383,-.306,w],
      [line,.336,-.546,w*.944],[line*1.09,.371,-.779,w*1.186],
      [line*1.136,.277,-.977,w*.9],[line*1.19,.162,-1.083,w*.954]]
    flesh(claw,toe,crimson,8,11)
    for(let j=0;j<3;j++){
      const r=toe[2*j+1],d=r[3]*.722
      claw.line(j===0?oldGold:fire,[[r[0]-d,r[1]+.707*d,r[2],.089],[r[0],r[1]+1.211*d,r[2]-.114,.932],
        [r[0]+d,r[1]+.674*d,r[2],.019]],.061,4,4)
    }
    const tip=1.19*line
    spur(claw,[[tip,.22,-1.036,.826],[tip,.136,-1.15,1],[tip*.979,-.118,-1.351,.82],
      [tip*.931,.041-length*.79,-1.386,.368],[tip*.908,-length,-1.271,.016]],.207*k,forge,ivory,8,9,.777,.082)
  }
  spur(claw,[[.376,.481,.388,.881],[.73,.376,.416,1],[1.039,.141,.612,.621],[1.096,-.167,.821,.038]],.231,claret,ivory,6,7)
  b.add(claw,(u,v,w)=>[x+size*(u*c+w*s),y+size*v,z+size*(w*c-u*s)])
}

function buttress(b,work,x,y,z,a) {
  const c=cos(a),s=sin(a),rand=dice(7461)
  const at=(u,v,w)=>[x+u*c+w*s,v,z+w*c-u*s]
  const C=0xe3cfa6,D=0x81776b
  const height=y-.881
  const [X,,Z]=at(0,0,.391)
  b.turn(X,Z,[[-.456,1.407,.447],[.37,1.412,.737],[.56,1.271,.743],
    [height-.303,1.131,.813],[height,1.269,.921],[height+.49,1.358,.711]],D,9,a)
  const levels=Math.ceil(height/.664)
  for(let j=0;j<levels;j++) {
    const h=height/levels
    const root=(j+.5)*h
    const stone=glaze(0x615952,C,range(root,-1,y+.872))
    const [X,Y,Z]=at(.019*sin(j*1.07),root,.189)
    b.box(X,Y,Z,2.327+.137*rand(),h-.009,2.138+.041*rand(),stone,.814+rand()*.287,.164,a)
  }
  for(const side of [-1,1]){
    const [U,,V]=at(side*1.049,0,-.907)
    b.turn(U,V,[[0,.326,.449],[.337,.322,.588],[.476,.268,.861],[height-.355,.218,.772],
      [height-.178,.326,1.138],[height,.327,.816]],C,7,a)
  }
  for(const [h,w,d,tint] of [[.14,2.737,2.355,D],[.433,2.954,2.511,C],[.661,2.846,2.412,D],[.896,3.164,2.703,C]]){
    const [X,Y,Z]=at(0,height+h-.123,.084)
    b.box(X,Y,Z,w,.216,d,tint,.942,.126,a)
  }
  work.stone(X,Z,1.311,y+.47)
}

export function limbs(work) {
  const b=new Etch(),rock=new Carving()
  // Forelimb on the broken pier. A ridge of osteoderms continues the line
  // of the shoulder towards a projecting spur on the elbow.
  armoured(b,[[-.28,13.149,4.163,.831],[-.716,12.631,3.231,1.16],
    [-.837,12.02,2.588,1.27,1.189],[-.583,11.339,2.016,1.219,1.096],
    [.083,10.482,1.771,.856,.944],[.356,10.032,1.861,.719,1.146],
    [.271,9.692,2.176,.518]],crimson,16,22,[[2,.34],[5,-.281],[8,-.146],[11,-.911],[14,-.477]],3)
  armoured(b,[[.391,10.412,2.009,.428],[.19,10.021,1.949,.811],
    [-.612,9.387,2.29,.888,1.072],[-1.757,8.474,2.712,.661],
    [-2.213,7.647,3.157,.486],[-2.161,7.186,3.246,.417],
    [-1.949,6.874,3.243,.426]],madder,15,23,[[4,.16],[7,-.29],[10,.13],[13,.57]],2)
  b.line(fire,[[.46,10.42,1.386,.411],[-.446,9.384,1.532,.778],[-1.276,8.743,1.948,.728],
    [-1.913,8.067,2.362,.778],[-2.238,7.326,2.786,.076]],.142,7,13)
  for(let j=0;j<6;j++){
    const u=j/5,x=-.191+u*1.122,y=12.674-2.534*u,z=2.623-1.137*u
    const size=j===5?1.47:1
    spur(b,[[x-.38,y,z,.779],[x+.011,y-.111,z-.447,1],
      [x+.561*size,y-.18,z-.68,.581],[x+1.194*size,y+.074,z-.847,.011]],.287*size,claret,oldGold,7,7)
  }
  for(let i=0;i<4;i++) {
    const p=[[-.619,9.92,1.62],[-1.147,9.39,1.747],[-1.699,8.931,2.026],[-2.147,8.431,2.38]][i]
    const [x,y,z]=p
    spur(b,[[x+.124,y,z+.081,.692],[x-.316,y,z-.069,1],
      [x-.891,y+.187,z-.126,.568],[x-1.113,y+.633,z-.056,.011]],.251,claret,oldGold,6,6)
  }
  talons(b,-2.012,6.319,2.854,.181,1.037)
  buttress(rock,work,-2.012,6.319,2.854,.181)

  // The hidden forepaw presses against the far return of the bell tower.
  flesh(b,[[-1.124,13.633,6.189,.616],[-1.691,12.91,7.129,1.039],
    [-2.548,12.24,7.444,1.212],[-3.062,11.811,7.734,1.181],[-3.372,10.895,8.13,.668],
    [-3.357,10.365,8.819,.743],[-2.87,10.047,9.634,.69],[-2.049,9.351,10.391,.419],
    [-1.786,8.984,10.63,.291]],madder,14,26,1,5)
  talons(b,-1.914,8.31,10.842,1.56,.97)
  buttress(rock,work,-1.914,8.31,10.842,1.56)

  // A long reptilian hock folds back towards the tail. One resting foot is
  // splayed across the rubble, the other is planted behind the shaft.
  for(const rear of [false,true]){
    const leg=rear?[
      [7.96,5.981,15.31,.857],[7.408,5.413,16.934,1.247],
      [7.34,4.483,18.622,1.216],[7.217,3.74,19.746,.882],
      [6.938,3.063,19.627,.616],[6.61,2.56,18.518,.826],
      [6.529,2.214,17.167,.566],[6.042,1.933,16.882,.473],
      [5.39,1.191,17.031,.471],[5.026,.66,17.462,.391]
    ]:[
      [9.547,7.319,9.287,.718],[10.239,7.49,8.549,1.365],[11.164,7.039,7.751,1.51],
      [11.643,6.314,6.981,1.427],[11.631,5.547,6.332,1.052],[11.03,5.171,6.142,.853],
      [11.199,4.654,6.366,.921],[11.821,4.141,6.656,.965],
      [12.324,3.405,6.948,.761],[12.456,2.779,6.898,.547],
      [12.136,2.181,6.113,.523],[11.418,1.33,5.171,.481],[11.203,.754,4.976,.399]
    ]
    if(rear)flesh(b,leg,crimson,15,32,1,5)
    else armoured(b,leg,crimson,15,32,
      [[2,2.21],[5,2.89],[8,3.622],[15,5.756],[18,6.274],[21,5.933]],3)
    if(rear){
      talons(b,4.91,.159,17.963,PI,.931)
      work.stone(5.03,18.1,1.088,1.52)
      work.stone(6.674,17.783,.801,2.934)
      work.stone(7.063,19.412,.864,3.742)
    } else {
      talons(b,10.921,.204,4.337,.631,1.136)
      for(let j=0;j<5;j++){
        const x=11.061+j*.352,y=7.913-j*.419,z=7.371-j*.317
        spur(b,[[x,y,z+.631,.491],[x+.241,y,z,.861],[x+.842,y+.04,z-.337,.469],
          [x+1.474,y+.619,z-.667,.022]],.351,claret,oldGold,7,7)
      }
      spur(b,[[12.37,3.416,6.917,.791],[12.734,3.036,7.211,1],
        [13.414,3.163,7.367,.427],[14.118,3.887,7.52,.016]],.396,forge,ivory,8,9)
      b.line(madder,[[11.342,5.412,5.556,.237],[11.78,4.936,5.865,.816],
        [12.027,4.211,5.966,.934],[12.434,3.197,6.349,.882],[12.456,2.634,6.327,.221]],.171,7,13)
      work.stone(10.684,4.179,1.203,1.291)
      work.stone(11.362,5.369,.702,2.248)
      work.stone(12.221,6.44,.689,3.461)
    }
  }
  work.mount(rock,work.limestone,'The broken piers',211)
  const muscle=work.mount(b,work.hide,'A grip on the stones',266)
  const pulse=shapes(muscle,
    (x,y,z)=>[0,.137*range(y,8.811,13.331),-.119*range(y,9.639,12.39)],
    (x,y,z)=>[0,.418*range(y,8.617,13.174),-.159*range(y,9.639,12.39)])
  return (breath,lift)=>{pulse[0]=breath;pulse[1]=lift}
}
