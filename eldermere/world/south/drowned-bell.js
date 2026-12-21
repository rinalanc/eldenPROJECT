import {DoubleSide} from 'three'
import {Carving,glaze} from '../carve.js'
import {TAU,hash,mix,smooth} from '../land.js'
import {tenor} from './drowned-tide.js'
import {bellSound} from '../../ink/south-anchors.js'

const [x,y,z]=tenor
const {sin,cos,exp,PI,max,min}=Math
const brass=0xc39456,edge=0xeab871,rust=0x705241,patina=0x488776

// Turn a bell in section, including the hollow bore, sound bow and the
// bruised inner lip. The strongest wash of verdigris sits under the waist.
const profile=[
  [-.663,.112,.52],[-.823,1.122,.961],[-1.01,1.37,1.21],[-1.223,1.515,.849],
  [-1.436,1.528,.703],[-1.509,1.588,1.308],[-1.592,1.541,.631],[-2.19,1.588,.818],
  [-2.28,1.646,1.214],[-2.355,1.598,.719],[-3.102,1.674,.796],[-3.731,1.787,.942],
  [-4.132,1.93,1.13],[-4.443,2.111,.918],[-4.509,2.184,1.163],[-4.591,2.148,.782],
  [-4.69,2.227,.896],[-4.82,2.332,1.038],[-5,2.591,1.224],[-5.082,2.616,.914],
  [-5.217,2.76,1.197],[-5.313,2.757,.633],[-5.389,2.529,.457],
  [-5.304,2.256,.812],[-4.93,1.987,.576],[-4.419,1.784,.294],[-3.17,1.42,.187],
  [-1.49,1.233,.127],[-1.131,.217,.159],[-1.125,.002,.187]
]

const warp=a=>.007*cos(9*a)+.006*sin(3*a+1.8)

// Locate the moulding on the turned section, even across the sudden
// change of slope at the sound bow. Bury its root in the wax.
function chase(a,h,w,relief=.011,light=1) {
  let k=0
  while(k<21&&profile[k+1][0]>h)k++
  const A=profile[k],B=profile[k+1]
  const r=mix(A[1],B[1],(h-A[0])/(B[0]-A[0]))+warp(a)+relief
  return [x+r*sin(a),y+h,z+r*cos(a),w,light]
}

function saltBell(){
  const cast=new Carving()
  const sides=72
  cast.surface(brass,sides,profile.length-1,(u,v,i,j)=>{
    const a=TAU*u,[h,r,value]=profile[j]
    const p=hash(i%sides,j,734)
    const w=warp(a)
    const loss=.042*hash(i%sides,44)-.027*hash(i%sides,18)
    const wash=smooth(-1.428,-3.017,h)*smooth(-4.811,-3.477,h)
    const oxide=hash(i%sides,77)*.614+.276*p+.11*sin(6*a+h)
    const tint=j>21?glaze(rust,brass,.21+p*.31):glaze(brass,patina,wash*(.384+.731*oxide))
    return [x+(r+w)*sin(a),y+h+p*.013+loss*smooth(-4.4,-5.1,h),
      z+(r+w)*cos(a),value*(.934+.136*p),u+4,j>22?5.389+(j-22): -h,tint]
  })
  // A worn blind arcade round the crown. Repeat the curve, upside down
  // and twice as often, in the scallop band just above the striking lip.
  for(let i=0;i<18;i++){
    const a=i*TAU/18
    const tine=(t,h,w)=>chase(a+t*PI/18,h,w,.009)
    const tint=glaze(brass,patina,.584*hash(i,13))
    cast.tube([tine(-.947,-2.237,.047),tine(-.943,-2.046,.031),
      tine(-.776,-1.958,.024),tine(-.482,-1.901,.034),tine(0,-1.651,.024),
      tine(.482,-1.901,.034),tine(.776,-1.958,.024),
      tine(.943,-2.046,.031),tine(.947,-2.237,.047)],tint,4,.917)
    cast.tube([tine(0,-1.903,.013),tine(-.001,-2.081,.077),tine(0,-2.184,.018)],edge,5,.83)
    for(const side of [-1,1]){
      const b=a+side*PI/36
      const hem=(t,h,w)=>chase(b+t*PI/36,h,w,.012)
      cast.tube([hem(-1,-4.633,.014),hem(-.714,-4.787,.029),hem(0,-4.889,.038),
        hem(.714,-4.787,.029),hem(1,-4.633,.014)],tint,4,.956)
    }
  }
  // The six prelates. A pierced mandorla, a smaller crossing fish
  // bladder and a votive flame. Only the inlaid thread takes the fire.
  const gild=new Carving()
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const seal=(t,h,w,d,b)=>chase(a+t,h,w,d,b)
    const old=glaze(brass,patina,.381*hash(i,37))
    for(const side of [-1,1]){
      const line=[]
      for(let j=0;j<=12;j++){
        const t=j/12,arc=sin(PI*t)
        line.push(seal(.287*side*arc,-2.467-1.856*t,.032+.018*arc,.013,.873+.272*arc))
      }
      cast.tube(line,edge,5)
      // The outer acanthus curls back to a flattened bud at half height.
      const leaf=(u,v,w,d=.009)=>seal(side*u,-v,w,d)
      cast.tube([leaf(.031,2.487,.012),leaf(.236,2.703,.037),leaf(.367,2.952,.041),
        leaf(.404,3.124,.033),leaf(.359,3.204,.053),leaf(.344,3.12,.014)],old,5)
      cast.tube([leaf(.245,3.406,.026),leaf(.348,3.397,.081,.035),
        leaf(.446,3.376,.012)],edge,5,.932)
      cast.tube([leaf(.012,3.542,.039,.019),leaf(.138,3.696,.046,.031),
        leaf(.238,3.815,.041,.079),leaf(.352,3.892,.038,.021),leaf(.405,4.049,.065),
        leaf(.373,4.194,.036),leaf(.299,4.231,.044),leaf(.27,4.154,.014)],old,5)
      gild.tube([leaf(.002,2.787,.013),leaf(.088,3.013,.021),
        leaf(.129,3.213,.026),leaf(.099,3.371,.033),
        leaf(.011,3.549,.022,.041),leaf(-.081,3.686,.009,.033)],edge,5)
      gild.tube([leaf(.234,3.643,.009),leaf(.181,3.828,.019),
        leaf(.108,3.986,.021),leaf(.002,4.168,.011)],brass,4)
    }
    gild.tube([seal(0,-2.793,.008),seal(.021,-3.148,.037),seal(0,-3.307,.066),
      seal(0,-3.451,.014)],edge,6)
    cast.tube([seal(0,-2.364,.021),seal(0,-2.475,.091,.041),
      seal(0,-2.624,.019)],edge,6)
    cast.tube([seal(0,-4.192,.018),seal(0,-4.321,.086,.036),
      seal(0,-4.456,.026)],brass,6)
  }
  // The moulded canons are bolted to the timber headstock.
  for(const u of [-1,0,1]){
    cast.tube([[x+u*.604,y-.89,z-.419,.174],[x+u*.703,y-.341,z-.417,.136],
      [x+u*.719,y+.14,z,.127],[x+u*.693,y-.31,z+.414,.129],
      [x+u*.617,y-.928,z+.413,.171]],rust,7)
  }
  cast.box(x,y-.17,z,2.074,.436,.73,rust,.921,.063)
  for(const side of [-1,1]){
    const pin=(d,r,b)=>[x,y,z+side*d,r,b]
    cast.tube([pin(0,.166,.736),pin(.68,.174,.973),pin(.702,.24,1),
      pin(.783,.237,.992),pin(.836,.17,.662),pin(3.721,.146,.958),pin(3.754,.207,.866),
      pin(3.953,.208,.729),pin(4.417,.158,.816)],rust,10)
  }
  return {cast,gild}
}

function tongue(){
  const t=new Carving()
  t.turn(x,z,[[y-.968,.155,.423],[y-3.864,.113,.516],[y-4.833,.146,.827],
    [y-4.991,.245,.611],[y-5.093,.21,.871],[y-5.389,.277,1.266],[y-5.611,.419,1.023],
    [y-5.947,.454,.927],[y-6.099,.354,.613],[y-6.27,.134,.918],
    [y-6.461,.19,1.123],[y-6.59,.013,.64]],brass,15)
  return t
}

// Vertices are in world coordinates for studio range culling. Rotate
// around the horizontal headstock axis, leaving the bearings still.
function swing(mesh,a) {
  const s=sin(a),c=cos(a)
  mesh.matrix.set(c,-s,0,x*(1-c)+y*s,s,c,0,y*(1-c)-x*s,0,0,1,0,0,0,0,1)
  mesh.matrixWorldNeedsUpdate=true
}

// The chart on the casting records turns and depth below the headstock.
// Whole turns of noise meet at the back seam. Corrosion and tooling stay
// on the bronze as it swings, while a sliver of red sky slides over them.
const rubbedBronze=/* glsl */ `
  if(vGouge.x>3.) {
    float turn=vGouge.x-4., h=vGouge.y;
    vec2 salt=texture2D(inkPlate,vec2(turn,h*.027)).ab-.5;
    vec2 run=texture2D(inkPlate,vec2(3.*turn+.0023*salt.x,h*.071)).ab-.5;
    vec2 pits=texture2D(inkPlate,vec2(7.*turn,h*.548)).ab-.5;
    float waist=smoothstep(1.18,2.56,h)*(1.-smoothstep(4.23,4.96,h));
    float weather=.83*salt.x+.48*run.x+.36*pits.x+.12*run.y;
    float copper=smoothstep(.016,.439,weather+.097*waist)*(.31+.69*waist);
    float tool=cutAtScale(.672*h+.0037*salt.x+.0021*run.x,
      .27+.24*run.x+.18*pits.x,.276,.118*pits.y,1.,.672*h);
    float sky=(reflect(-printView,normal)*mat3(viewMatrix)).y;
    float lip=1.-smoothstep(.017,.12,abs(h-5.17));
    float gleam=1.-smoothstep(.01,.23,abs(sky-.146+.218*weather));
    vec3 worn=outgoingLight*(.826+.56*tool+.33*pits.x+.284*salt.y);
    worn=mix(worn,worn*vec3(.29,1.158,1.014)+vec3(.004,.054,.042)*
      (.21+.88*tool+.47*pits.x),copper);
    worn+=vec3(.166,.059,.017)*(.13+.84*tool+.41*pits.x)*
      (gleam*gleam+.51*lip)*(1.-.84*copper);
    // Rolled mouldings cast thin crescents of shade. A second, finer
    // inlaid line follows the inside of the pointed arches on the waist.
    float t=clamp((h-2.467)/1.856,0.,1.);
    float frame=1.85*(abs(fract(6.*turn+.5)-.5)-.2741*sin(3.141593*t));
    float foot=min(abs(h-1.56),min(abs(h-2.343),abs(h-4.565)));
    float depth=min(foot,abs(frame-.011)*(.86+.24*sin(3.141593*t)));
    float mask=smoothstep(2.39,2.51,h)*(1.-smoothstep(4.29,4.38,h));
    float rim=1.-smoothstep(.016,.094,mix(foot,depth,mask)+.017*run.x);
    float aa=max(.005,.59*fwidth(frame));
    float wire=1.-smoothstep(.0,aa+.01,abs(frame+.082+.012*pits.x));
    worn*=1.-.714*rim;
    worn+=vec3(.36,.167,.046)*wire*mask*min(.86,.013/aa)*(.97+.82*weather);
    outgoingLight=mix(outgoingLight,max(worn,vec3(0.)),1.-smoothstep(5.26,5.39,h));
  }
`

export function makeBell({studio,camera}) {
  const {cast,gild}=saltBell()
  const metal=studio.material('drownedBronze',{kind:'gold',side:DoubleSide,
    hatch:.916,emissive:0x794b25,emissiveIntensity:.039})
  const gold=studio.material('drownedEnamel',{kind:'gold',side:DoubleSide,
    emissive:0xff9837,emissiveIntensity:.064,hatch:.828})
  const plate=metal.onBeforeCompile
  metal.onBeforeCompile=(shader,renderer)=>{
    plate.call(metal,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      rubbedBronze+'\n#include <opaque_fragment>')
  }
  metal.customProgramCacheKey=()=>'eldermere-drowned-bronze-2'
  const shell=studio.mount(cast,metal,'The Sunken See · The salt bell',422)
  const jewels=studio.mount(gild,gold,'The Sunken See · Marks of the six prelates',149,false)
  const weight=studio.mount(tongue(),metal,'The Sunken See · The clapper',196)
  const lamp=camera?.parent?.userData?.southernLamps?.drowned
  return function toll(t) {
    const q=max(0,t)
    const beat=PI/1.6
    const life=smooth(0,.43,q)*exp(-.552*max(0,q-3.77))*smooth(7.92,6.37,q)
    const stroke=beat*(q-.55)
    const phase=cos(stroke)
    const a=.362*life*phase
    // A little recoil at the lip. These stops are measured at the
    // striker's widest section against the actual flared casting.
    const slip=sin(stroke)
    const lag=phase*(1-.071*Math.abs(slip))-.131*slip*Math.abs(slip)
    const stop=lag>0?.32336:.32414
    let pulse=0
    for(let i=0;i<3;i++){
      const d=q-.55-i*1.6
      if(d>-.09)pulse+=smooth(-.09,.027,d)*exp(-2.21*max(0,d))
    }
    gold.emissiveIntensity=.064+1.376*pulse+.09*life
    if(lamp)lamp.scale=1+min(1,pulse*.94)
    swing(shell,a)
    bellSound(tenor,a)
    swing(jewels,a)
    swing(weight,a-stop*life*lag)
  }
}
