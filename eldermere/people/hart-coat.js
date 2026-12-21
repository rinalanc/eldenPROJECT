import { TAU, circle, spline, dice, range } from './etch.js'
import { tuft, ivory, pale, warm, milk } from './hart-fibres.js'

const { sin, cos, abs, pow, max, PI, exp }=Math
const bronze=0xac763e,gilt=0xdfb763
const knot=x=>exp(-x*x)

export function flanks(b) {
  const sections=[
    [-3.291,.069,.117,4.204],[-3.146,.483,.702,4.202],[-2.876,.748,1.031,4.18],
    [-2.503,.911,1.217,4.14],[-2.069,1.003,1.339,4.117],[-1.743,1.061,1.375,4.111],
    [-1.311,1.082,1.353,4.094],[-.702,1.069,1.307,4.072],[-.093,1.034,1.224,4.052],
    [.525,.978,1.119,4.053],[1.014,.922,1.042,4.105],[1.369,.902,1.026,4.156],
    [1.729,.943,1.074,4.19],[2.108,.971,1.12,4.197],[2.471,.957,1.133,4.167],
    [2.815,.836,1.034,4.146],[3.101,.631,.852,4.071],[3.291,.407,.556,3.978],
    [3.392,.053,.105,3.862]
  ]
  function at(a,v) {
    const [z,w,h,y]=spline(sections,v)
    const c=cos(a),s=sin(a),side=abs(s)
    const spine=pow(max(0,c),8)
    const hollow=range(z,.235,1.22)*range(z,1.761,1.254)
    const tucked=.055*hollow*pow(side,5)
    const blade=knot((z+1.697+.422*c)*2.387)*knot((c-.354)*2.44)
    const rib=sin(18.218*z+4.05*c+.892*sin(8.9*z))*knot((c+.011)*1.9)*knot((z+.29)*.941)
    const pelt=sin(7*a+2.76*z)+.573*cos(13*a+5.061*z)
    const width=1+.071*c+.009*pelt+.022*rib+.081*blade-tucked
    const crest=spine*(.121*range(z,-.13,-1.92)-.027*hollow)
    const shade=.812+.182*c+.11*side+.049*pelt-.081*hollow+.051*rib+.053*blade
    return [-s*w*width,y+h*c+crest-.017*sin(a*6+z*1.27),z,shade]
  }
  const uv=b.uv.length
  b.surface((u,v,p)=>p[1]<3.384+.114*sin(19*v)?pale:ivory,57,60,(u,v)=>at(TAU*u,v))
  // Change the comb at the withers and sweep back into the haunch.
  for(let j=uv;j<b.uv.length;j+=2) {
    const a=b.uv[j]*TAU,v=b.uv[j+1]
    b.uv[j]+=.056*sin(a)*sin(4.145*v-.274)+.004*sin(a*5+5.144*v)
  }
  const rand=dice(4170)
  for(const s of [-1,1]){
    function locks(q,v,L,d,color,w,h,shade) {
      const p=at(-s*q,v),tip=at(-s*(q+L),v+d)
      const normal=[s*sin(q),cos(q),-.164*cos(PI*v)]
      tuft(b,color,p,[tip[0]-p[0],tip[1]-p[1],tip[2]-p[2]],normal,w,h,.031*(rand()-.5),shade)
    }
    // The winter spots lie in the grain of the coat. A pale lock sits
    // alongside two shorter, broken ones, all rooted in the same surface.
    for(let j=0;j<51;j++) {
      const v=.301+rand()*.379,q=.518+.772*rand()
      const L=.038+.057*rand(),d=.008+.016*rand(),w=.012+.018*rand()
      locks(q,v,L,d,j%5?milk:warm,w,.017,.981)
      locks(q+.024,v-.004,L*.91,d*.71,j%4?pale:milk,w*.843,.014,1.06)
      if(j%2)locks(q-.029,v+.002,L*.841,d*.91,pale,w*.628,.012,.91)
    }
    for(let j=0;j<197;j++){
      const v=.122+.657*rand(),q=.09+rand()*2.439
      const d=(v<.392?.018:.031)+rand()*.025
      const L=.063+.149*rand()
      locks(q,v,L,d,j%7===0?warm:j%3?pale:ivory,.014+.017*rand(),.018+.031*rand(),.897)
    }
    for(let j=0;j<62;j++) {
      const v=.141+rand()*.372,q=rand()*.378
      locks(q,v,.073+.111*rand(),.036+.064*rand(),j%3?pale:ivory,
        .026+.041*rand(),.044+.051*rand(),.968)
    }
    // Long silk along the low edge of the belly.
    for(let j=0;j<56;j++){
      const v=.214+.419*rand(),q=2.444+rand()*.646
      locks(q,v,.111+.097*rand(),.017+.024*rand(),j%3?ivory:milk,.027,.051+.052*rand(),.94)
    }
    b.line(pale,[[s*.174,5.023,2.978,.036],[s*.437,4.627,3.187,.837],
      [s*.519,4.173,3.248,1],[s*.512,3.735,3.142,.81],[s*.451,3.439,2.965,.034]],.104,8,12)
  }
}

export function feather(b,sections,s,seed) {
  const rand=dice(seed)
  for(let j=0;j<53;j++) {
    const v=j<39?.623+.279*rand():.174+.099*rand()
    const a=.126+2.827*rand(),c=cos(a),x=s*sin(a)
    const [y,w,h,z,t]=spline(sections,v),[yy,ww,hh,zz,tt]=spline(sections,v-.044)
    const root=[t+w*x,y,z+h*c]
    const flow=[tt+ww*x-root[0],yy-y,zz+hh*c-root[2]+.029]
    const size=v>.3?1:.592
    tuft(b,j%5===0?warm:j%2?pale:ivory,root,flow,[x,.051,c],size*(.014+.018*rand()),
      size*(.017+.036*rand()),.016*(rand()-.5),.898)
  }
}

export function ruff(b) {
  // Stations from inside the brisket to the atlas. The crest and the
  // throat have independent contours. Their narrowest points are offset.
  const rows=[
    [-.845,.294,.394,-.016],[-.494,.632,.848,-.031],[-.075,.807,1.146,-.017],
    [.349,.829,1.181,-.023],[.808,.79,1.089,.023],[1.259,.709,.971,.039],
    [1.708,.626,.826,.102],[2.159,.551,.723,.169],[2.577,.494,.663,.219],
    [3.018,.465,.605,.249],[3.396,.43,.539,.188],[3.718,.391,.452,.084],
    [4.008,.306,.309,.016],[4.215,.071,.082,-.021]
  ]
  const rand=dice(3278)
  function skin(a,v,offset=0) {
    const [y,w,h,z]=spline(rows,v),c=cos(a),s=sin(a)
    const bulk=range(y,-.593,.48)*range(y,3.891,2.257)
    const ridge=range(c,.599,.996)
    const bib=range(-c,.428,.998)*bulk
    const blade=knot((c-.445+.237*y)*4.735)*knot((y-1.647)*.81)
    const cleft=knot((c-.118+.212*y)*5.628)*bulk
    const grain=sin(a*11.0+s*(y*1.841+.602*sin(y*1.72)))+.438*cos(a*19.0-y*2.502)
    const tendon=.048*blade-.027*cleft
    const depth=.014*grain+.063*ridge*bulk+.047*bib
    const under=range(v,.878,.714)*range(v,.949,.787)
    const collar=knot((v-.602+.008*range(-c,-.37,.92))*31)
    const shade=.905+.117*c+.037*grain+.065*blade-.086*cleft+
      .071*bib-.116*under-.224*collar
    return [s*(w*(1+.011*grain)+tendon+offset),y,z+(h+depth+offset)*c,shade]
  }
  b.surface((u,v)=>cos(TAU*u)<-.713&&v<.534?pale:ivory,52,42,(u,v)=>skin(u*TAU,v))
  // A narrow parting at the centre of the breast. Flat overlapping
  // plumes grow towards the shoulder and stay close against the neck.
  const first=b.p.length/3
  for(const s of [-1,1]) {
    for(let i=0;i<22;i++) {
      const t=i/22,a=s*(1.193+1.924*t),v=.401+.135*rand()
      const length=.127+.065*rand(),width=.071+.053*rand()
      const bow=(.025+.026*rand())*(.525+.475*t)
      b.surface(i%7===2?warm:i%3?ivory:pale,4,7,(u,w)=>{
        const q=2*u-1,half=.025+pow(max(0,sin((w+.14)*PI/1.14)),.728)
        const angle=a+s*(q*width*half+.236*sin(a*s)*w-.064*w*w)
        const off=bow*(.76*sin(PI*w)+.61*w-.921*q*q)-.027*(1-w)
        const p=skin(angle,v-length*w,off)
        p[3]*=.934+.104*sin(PI*w)-.078*abs(q)
        return p
      },false,false,s>0)
    }
    for(let j=0;j<218;j++) {
      const a=s*(.041+3.102*rand()),v=.245+.62*rand()
      if(v>.542&&v<.671)continue
      const c=cos(a),x=sin(a),crest=range(c,.644,.98)
      const bib=range(-c,.48,.963)
      const reach=.034+.047*rand()+.021*bib
      const p=skin(a,v),q=skin(a+.172*x-.037*s,v>.67?max(.647,v-reach):v-reach)
      const w=.013+.021*rand()+.013*bib
      const height=.017+.026*rand()+.018*crest+.016*bib
      const color=j%11===0?warm:j%5===2?milk:j%3?pale:ivory
      tuft(b,color,p,[q[0]-p[0],q[1]-p[1],q[2]-p[2]],[x,.035,c],
        w,height,s*(.023*rand()-.011),.976)
    }
  }
  const end=b.p.length/3
  // The soft leather and both gilt edges share the contours of the coat,
  // including the slight dip under the throat. No free-floating beads.
  const band=(a,t,h)=>skin(a,.587+.033*t-.008*range(-cos(a),-.37,.92),h).slice(0,3)
  b.surface(0x71411f,52,6,(u,v)=>band(u*TAU,v,-.006+.036*pow(sin(PI*v),.471)))
  for(let i=0;i<2;i++) {
    b.loop(i?gilt:bronze,circle(42,a=>band(a,i,.022)),i?.027:.033,7,56)
  }
  for(let j=0;j<18;j++){
    const a=j*TAU/18
    b.oval(j%3?bronze:gilt,...band(a,.5,.042),.041,.068,.04,7,5)
  }
  const weight=new Float32Array(end-first)
  for(let i=first;i<end;i++){
    const z=b.p[3*i+2],y=b.p[3*i+1]
    weight[i-first]=range(b.uv[i*2+1],.42,1)*range(-z,.227,.811)*range(y,2.149,1.644)
  }
  return i=>i>=first&&i<end?weight[i-first]:0
}
