import * as THREE from 'three'
import {Carving,glaze} from '../carve.js'
import {random,hash,noise,smooth,mix,TAU} from '../land.js'

const {abs,min,max,floor,sin,cos}=Math
const root=[0,-.035,0], gold=0xe7b863, bronze=0xb77b36
const greens=[0x6f7932,0x90a041,0x4a7033,0x679845,0x447137]

// A folded lance with a dark underside. The two sides share a midrib,
// while the tip is free to turn away from the base of the blade.
function lance(g,p,a,length,h,w,turn,c,light=1,bow=.17){
  const s=sin(a),t=cos(a)
  const x=p[0]+s*length*.414,z=p[2]+t*length*.414,y=p[1]+h*.557
  const lift=bow*Math.sqrt(length*length+h*h)
  const j=g.vertex(...p,c,.22*light,.5,0)
  g.vertex(x+t*w,y+lift*.74,z-s*w,c,.72*light,.074,.416)
  g.vertex(x,y+lift,z,c,1.31*light,.499,.494)
  g.vertex(x-t*w,y+lift*.49,z+s*w,c,.54*light,.926,.481)
  g.vertex(p[0]+length*sin(a+turn),p[1]+h,p[2]+length*cos(a+turn),c,1.26*light,.5,1)
  g.f.push(j,j+1,j+2, j,j+2,j+3, j+1,j+4,j+2, j+2,j+4,j+3)
}

// Each stem follows a bent spine. Rotate the two sides a little as it
// climbs, so the whole stalk never disappears when seen edge on.
function stem(g,points,a,w,c){
  const i=g.count
  for(let j=0;j<points.length;j++){
    const u=j/(points.length-1),l=w*(1.-.52*u)
    const [x,y,z]=points[j],s=sin(a+.91*u)*l,t=cos(a+.91*u)*l
    g.vertex(x+s,y,z+t,c,.36+.56*u,.09,u)
    g.vertex(x-s,y,z-t,c,.51+.63*u,.91,u)
    if(j){const k=i+2*j;g.f.push(k-2,k-1,k, k,k-1,k+1)}
  }
}

function grass(){
  const g=new Carving(),r=random(11973)
  for(let i=0;i<13;i++){
    const a=i*2.412+.54,w=r(.014,.047),d=r(.028,.251)
    const p=[sin(a)*d,-.089,cos(a)*d]
    if(i%4===1)lance(g,p,a,r(.137,.351),r(.169,.38),w*.91,r(-.24,.24),
        greens[i%5],r(.62,1.25),r(.113,.286))
    else{
      const h=r(.092,.274),dx=r(.082,.284)
      g.triangle([p[0],p[1],p[2],.21,.18,.01],
        [p[0]+cos(a)*w*1.68,.019,p[2]-sin(a)*w*1.68,.45,.818,.19],
        [p[0]+sin(a)*dx,h,p[2]+cos(a)*dx,r(.941,1.26),.497,1],
        i===6?0xb69749:greens[i%5])
    }
  }
  return g
}

function oats(){
  const g=new Carving(),r=random(1881)
  for(let i=0;i<5;i++)lance(g,root,i*2.53,r(.083,.281),r(.19,.461),r(.018,.034),
    r(-.15,.211),i===2?bronze:0x958741,.91,.24)
  for(let j=0;j<2;j++){
    const a=j*2.63+.73,h=r(.52,.81),s=sin(a),t=cos(a)
    const upper=[s*.053,h*.81,t*.054],end=[s*.131,h,t*.143]
    stem(g,[root,[s*.027,h*.49,t*.024],upper,end],a,.009,0xb49a4a)
    for(let k=0;k<5;k++){
      const q=k*.178,p=upper.map((v,i)=>mix(v,end[i],q)),side=k%2?1:-1
      const w=r(.018,.036)*side
      const c=glaze(bronze,gold,q)
      g.triangle(p,[p[0]+w*t,p[1]+.022,p[2]-s*w],
        [p[0]+.035*s+.61*t*w,p[1]+.079-.03*q,p[2]+.033*t-.61*s*w],c,.61+.66*q)
    }
  }
  return g
}

function bracken(){
  const g=new Carving(),r=random(849)
  for(let k=0;k<4;k++){
    const a=k*2.41,h=r(.224,.57),d=r(.216,.546),p=[]
    for(let j=0;j<7;j++){
      const u=j/6,v=d*(.39*u+.61*u*u),b=a+.2*u
      p.push([sin(b)*v,h*sin(2.017*u)-.042,cos(b)*v])
    }
    stem(g,p,a,.013,0x928a45)
    for(let j=2;j<=6;j++)for(const side of [-1,1]){
      const [x,y,z]=p[j],q=a+side*(1.17-.074*j),w=.124*sin(j*.439)
      const pigment=glaze(0x456533,0xb1a244,r(.1,.7))
      g.triangle([x,y,z,.41,.5,.01],[x+.037*sin(a),y+.038,z+.037*cos(a),1.04,.139,.42],
        [x+w*sin(q),y+r(-.004,.067),z+w*cos(q),1.28,.5,1],pigment)
    }
  }
  return g
}

// Four uneven shell-like poppy petals. A deep violet throat, a flat
// ovary and a scattering of gold-tipped stamens keep the scarlet crisp.
function poppy(){
  const g=new Carving(),r=random(700413)
  const tip=[.042,.527,-.056],throat=0x4a1725
  stem(g,[root,[-.03,.17,.012],[.01,.39,-.038],tip],.35,.0087,0x708643)
  lance(g,[-.017,.09,.009],.37,.129,.097,.033,.19,0x59743c)
  lance(g,[-.026,.19,.008],3.8,.123,.046,.026,.08,0x81903d)
  const blossom=(a,d,h,v)=>[tip[0]+d*sin(a),tip[1]+h-.43*d*cos(a),tip[2]+d*cos(a),v]
  for(let i=0;i<4;i++){
    const a=i*1.571+.31,w=r(.91,1.05),h=r(.024,.062),d=r(.084,.112)
    const c=[0xea2027,0xf03624,0xb71d27,0xff3d2d][i]
    const j=g.point([...tip,.184,.5,0],throat)
    g.point(blossom(a-w,d*.77,h,.69),c,1,.048,.71)
    g.point(blossom(a-.47,d,h*.63,1.39),c,1,.265,.964)
    g.point(blossom(a,d*.97,h*.57,1.187),c,1,.5,.843)
    g.point(blossom(a+.392,d,h*.94,1.41),c,1,.746,.98)
    g.point(blossom(a+w,d*.724,h*1.321,.81),c,1,.958,.673)
    for(let j0=1;j0<=4;j0++)g.f.push(j,j+j0,j+j0+1)
    g.triangle(blossom(a,.038,.016,.69),blossom(a+1.59,.038,.017,.72),
      blossom(a,.0,.031,1.06),0x2b2022)
    g.triangle(blossom(a,.008,.026,.54),blossom(a+.74,.026,.033,1),
      blossom(a,.021,.056,1.57),gold)
  }
  return g
}

// Whorls of sea lavender. Each bell has a pale flared lip and an open
// shaded throat. The clustered heads thin towards the top of the spike.
function lavender(){
  const g=new Carving(),r=random(62467)
  const middle=[.017,.392,-.046],tip=[.118,.663,-.013]
  stem(g,[root,[-.01,.224,-.023],middle,tip],.33,.009,0x778e71)
  for(let j=0;j<3;j++)lance(g,root,j*2.263,r(.083,.144),r(.217,.287),r(.019,.027),
    .27,0x578277,.81)
  for(let j=0;j<7;j++){
    const t=j*.151,a=j*2.34,rise=r(.027,.061)
    const [x,y,z]=middle.map((n,k)=>mix(n,tip[k],t))
    const d=r(.079,.143)*(1.-.58*t),k=g.vertex(x,y,z,0x2f3f72,.59,.5,.01)
    for(let i=0;i<4;i++){
      const b=a-.74+i*.493
      g.vertex(x+d*sin(b),y+rise+(i%2?.021:0),z+d*cos(b),
        i%2?0x91d9ef:0x746cd7,.76+.48*t,.053+i*.299,.86+.139*(i%2))
    }
    g.f.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4)
  }
  return g
}

function pebbles(){
  const g=new Carving(),r=random(63184)
  for(let i=0;i<3;i++){
    const size=[.173,.099,.067][i],x=[0,-.159,.131][i],z=[0,.076,-.107][i]
    const top=g.vertex(x+.13*size,.69*size,z-.07*size,i?0x998364:0x83804a,1.28)
    for(let j=0;j<5;j++){
      const a=j*TAU/5+.239*i+r(-.29,.27)
      const u=size*cos(a)*r(.729,1.074),v=size*sin(a)*r(.48,.721)
      g.vertex(x+u,-.103,z+v,0x413127,.29)
      g.vertex(x+.76*u,size*r(.14,.55),z+.87*v,j%3?0x856c54:0x879143,r(.719,1.13))
    }
    for(let j=0;j<5;j++){
      const a=top+1+2*j,b=top+1+2*((j+1)%5)
      g.f.push(a,a+1,b,b,a+1,b+1,a+1,top,b+1)
    }
  }
  return g
}

function cushion(){
  const g=new Carving(),r=random(7188)
  for(let i=0;i<2;i++){
    const x=i?.292:-.091,z=i?-.127:.063,d=i?.317:.496,h=i?.158:.249
    const top=g.vertex(x+d*.083,h*.85,z-.017,0x798754,1.064)
    for(let j=0;j<7;j++){
      const a=j*TAU/7+r(-.161,.162)
      const u=d*sin(a)*r(.669,1.17),v=d*cos(a)*r(.482,.926)
      g.vertex(x+u,-.151,z+v,0x2d3c24,.267)
      g.vertex(x+u*.739,h*r(.086,.921),z+v*.723,
        glaze(0x394426,0x748345,r(.087,.82)),r(.41,1.09))
    }
    for(let j=0;j<7;j++){
      const a=top+1+2*j,b=top+1+2*((j+1)%7)
      g.f.push(a,b,a+1,b,b+1,a+1,a+1,b+1,top)
    }
    for(let j=0;j<4;j++){
      const a=j*.31+2.97*i+.83,s=sin(a),t=cos(a),l=r(.29,.59)*d
      const point=[x+s*l,h*r(.39,.72),z+t*l,.92]
      const bud=[point[0]+s*.037,point[1]+r(.061,.139),point[2]+t*.073,1.29]
      g.triangle([x,h*.47,z,.34],point,bud,j%3?0x738842:0xc9904b)
    }
  }
  return g
}

// Creeping gorse takes hold above the worn strips at the road edge.
// Pairs of dark leaves cradle warmer, irregular flecks on the old wood.
function gorse(){
  const g=new Carving(),r=random(7081)
  for(let i=0;i<5;i++){
    const a=i*2.373,h=r(.291,.647),d=r(.11,.391),s=sin(a),t=cos(a)
    const axis=[s*d,h,t*d*.68],p=[s*d*.29,h*.557,t*d*.368]
    stem(g,[root,p,axis],a,.016,0x744132)
    for(let j=0;j<7;j++){
      const v=j/7,b=a+(j%2?1:-1)*r(.57,1.79)
      const x=mix(p[0],axis[0],v),y=mix(p[1],axis[1],v),z=mix(p[2],axis[2],v)
      const l=r(.133,.218)*(1.-v*.43),c=glaze(0x3b4926,0x8f914c,v)
      g.triangle([x,y-.017,z,.19,.5,.01],[x+.094*cos(b),y+.141*l,z-.094*sin(b),.68,.081,.41],
        [x+l*sin(b),y+l*r(.221,1.23),z+l*cos(b),1.19,.523,1],c)
      if(j===5||j===6){
        const off=l*.41
        g.triangle([x,y,z,.76],[x+off*cos(b),y+.029,z-off*sin(b),1.12],
          [x+off*t,y+.078,z-off*s,1.39],j===5?0xb65e31:0xe69b39)
      }
    }
  }
  return g
}

// Three branching heads share a single point of contact. Small folds
// keep their pale backs and warmer faces visible from the high road.
function umbels(){
  const g=new Carving(),r=random(3344)
  for(let i=0;i<3;i++){
    const a=.87+2.391*i,d=[.179,.116,.236][i],h=[.397,.644,.516][i]
    const x=d*sin(a),z=d*cos(a),s=.063+.014*i
    const end=[x,h,z]
    const joint=[.41*x-.029,.764*h,.46*z+.014]
    stem(g,[root,joint,end],a+.53,.012,0x666b4a)
    g.triangle([joint[0]+.035,joint[1]-.037,joint[2]],end,joint,0x7b794a)
    const c=g.vertex(x,h,z,0x423748,.68,.5,.02)
    const face=r(-.98,.98),tilt=.773*sin(a)+.139
    for(let k=0;k<9;k++){
      const b=a+k*TAU/9,l=(k%3===0?.59:1.)*s*r(.881,1.048)
      const u=l*sin(b),v=l*cos(b),rise=.173*s+face*u+tilt*v+(k%3===1?.423*s:.017)
      g.vertex(x+u,h+rise,z+v,k%3===0?0x9f7d6a:0xf5d8be,
        r(.816,1.129),.11+.093*k,k%3===0?.62:.973)
    }
    for(let k=0;k<9;k++)g.f.push(c,c+1+k,c+1+((k+1)%9))
  }
  return g
}

const layers=[
  ['Bent grass',grass,15,26,2096,.069,.989,[.439,.579,.536]],
  ['Copper oats',oats,24,39,816,.114,.952,[.79,.621,.409]],
  ['Bracken',bracken,16,29,179,.072,.951,[.373,.703,.617]],
  ['Scarlet cups',poppy,27,43,2506,.091,.859,[.937,.488,.554]],
  ['Sea lavender',lavender,26,44,2460,.079,.871,[.483,.729,1.095]],
  ['Lichen and flint',pebbles,13,23,190,0,1.033,[.86,.894,.821]],
  ['Moss pillows',cushion,16,26,510,0,1.097,[.618,.707,.638]],
  ['Gorse',gorse,21,34,237,.071,1.029,[.66,.672,.519]],
  ['Flowering drifts',umbels,32,49,1560,.092,.917,[.917,.828,.954]],
]
const cell=10, margin=4.2
const clearance=3.11, clearing=42.18
const rim=49+margin, stride=13

// A thin, opaque shape is much steadier than overlapping alpha cards.
// Recede into the root before the instance leaves the active circle.
// All the flowering plants, stems and grass share the same program.
function stand(studio,row,id){
  const [name,form,near,far,count,wind,hatch,pigment]=row
  const brush=studio.material('Heath · '+name,{
    kind:id===5||id===6?'stone':'leaf',side:THREE.DoubleSide,hatch,wind
  })
  const compile=brush.onBeforeCompile,range={value:new THREE.Vector2(near*near,far*far)}
  const tone={value:new THREE.Vector3(...pigment)}
  brush.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.heathRange=range
    shader.uniforms.heathTone=tone
    shader.vertexShader='uniform vec2 heathRange; varying float heathLift;\n'+shader.vertexShader.replace('#include <project_vertex>', `
      heathLift=.347+.653*smoothstep(-.04,.219,position.y);
      #ifdef USE_INSTANCING
        vec3 hearth=instanceMatrix[3].xyz;
        vec3 gap=cameraPosition-hearth;
        float visibility=1.-smoothstep(heathRange.x,heathRange.y,dot(gap,gap));
        transformed*=visibility;
        transformed.y-=.048*(1.-visibility);
      #endif
      #include <project_vertex>
    `)
    shader.fragmentShader='uniform vec3 heathTone; varying float heathLift;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
      outgoingLight*=heathTone*heathLift;
      #include <opaque_fragment>
    `)
  }
  brush.customProgramCacheKey=()=> 'heath-root-1'
  const mesh=new THREE.InstancedMesh(form().geometry(),brush,count)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage)
  mesh.count=0
  mesh.boundingBox=new THREE.Box3(new THREE.Vector3(-257,-64,37),new THREE.Vector3(257,153,588))
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new THREE.Sphere())
  studio.add(mesh,'Southern heath · '+name,rim,false)
  mesh.visible=false
  return {mesh,count,limit:(far+margin)**2}
}

// A small deterministic garden of its own lives in each ten metre cell.
// Shape the long fields with shallow channels of two different wavelengths.
// The shorter broken edges keep the individual drifts from reading as bands.
function seedCell(ix,iz,south,land){
  const r=random(hash(ix,iz,937173)*4294967296),out=[]
  const scattered=random(hash(ix,iz,995013)*4294967296)
  const x0=ix*cell,z0=iz*cell
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const x=x0+i*2+r(.07,1.93),z=z0+j*2+r(.07,1.93)
    if(z<39||z>585||abs(x)>255||!south.inside(x,z))continue
    const court=south.zone(x,z)
    if(court.d<clearing)continue
    const road=south.path(x,z)
    if(road<clearance-.58)continue
    const edge=smooth(39,56,z)*smooth(585,569,z)*smooth(255,237,abs(x))
    const allowance=edge*smooth(clearing,52,court.d)*smooth(2.69,3.5,road)
    if(r()>allowance)continue
    const y=land.heightAt(x,z)
    const slope=max(abs(land.heightAt(x+.51,z)-y),abs(land.heightAt(x,z+.51)-y))
    if(slope>.489)continue
    const shoulder=1.-smooth(3.1,7.7,road)
    const loam=noise(x*.037+.31*sin(.092*z),z*.049,6712)
    const tufts=noise(x*.227,z*.184,3793)
    const bands=sin(.178*x+.132*z+5.89*loam+1.3*sin(z*.133))
    const wet=smooth(.156,.831,.714*loam+.279*tufts+.113*bands)
    const ember=smooth(212,357,z)*smooth(64,-111,x)
    const high=smooth(389,526,z)
    const meadow=smooth(204,353,z)*smooth(-53,101,x)
    const width=mix(.784,1.161,wet)
    const bright=r(.677,1.194)*(.87+.274*wet)
    const dry=1.-wet*.711+ember*.471
    const cold=meadow*.683+high*.59
    const red=.789+.391*dry+.197*ember
    const green=1.051-.216*dry+.056*high
    const blue=.784+.563*cold+.16*wet
    // Leave the bridle track clear, including plants which sprout
    // on the inner side of a parent tuft. Stones sit in the bank.
    function plant(type,radius,scale,rgb1,rgb2,rgb3,rand=r){
      const a=rand(0,TAU),d=rand(.13,1.)*radius
      const u=x+d*sin(a),v=z+d*cos(a)
      if(road<clearance+d && south.path(u,v)<clearance)return
      if(court.d<clearing+d&&south.zone(u,v).d<clearing)return
      if(v<39||v>585||abs(u)>255||!south.inside(u,v))return
      // The lamp-seller has cut a flat patch to set out the glazed pots.
      if(abs(u-210.46)<3.64&&abs(v-185.2)<4.94){
        const a=(u-210.46)*.266-(v-185.2)*.964,b=(u-210.46)*.964+(v-185.2)*.266
        if(a> -4.56&&a<3.7&&b> -1.81&&b<2.54)return
      }
      const h=land.heightAt(u,v)
      const angle=rand(0,TAU),sx=rand(.816,1.244)*scale*(type===0?1.326:1.)
      const tint=bright*rand(.74,1.33)
      const wide=type===0||type===5||type===6
      const tilt=wide?(land.heightAt(u+.34,v)-land.heightAt(u-.34,v))/.68:0
      const roll=wide?(land.heightAt(u,v+.34)-land.heightAt(u,v-.34))/.68:0
      out.push(type,u,h-.011,v,cos(angle)*sx,sin(angle)*sx,
        rand(.76,1.215)*scale,rand(.797,1.22),rgb1*tint,rgb2*tint,rgb3*tint,tilt,roll)
    }
    const bloom=noise(.026*x-.128*bands,.034*z+.117*bands,87931)
    const belt=smooth(.42,.84,.77*bloom+.143*bands+.128*tufts+.084*loam+.104*meadow)
    const scarlet=smooth(38,57,z)*smooth(138,92,z)
    const patch=(.119+.689*belt+.218*scarlet+.171*meadow)*(.36+.649*wet)
    const strength=(.87+.226*bands+.27*shoulder)*smooth(.487,.219,slope)
    const sow=(1.08+wet*1.839+1.835*shoulder)*strength
    for(let k=floor(sow+r());k>0;k--)plant(0,1.07,width*r(.64,1.532),red,green,blue)
    if(r()<.096+.581*wet*strength)plant(1,.926,r(.64,1.358)*width,red,green,.76+.69*cold)
    if(r()<.233*wet*wet+.038*shoulder)plant(2,.747,r(.77,1.49),red,green,blue)
    if(r()<(.084+.273*shoulder+.224*slope)*(1.16-.52*wet))
      plant(5,.838,r(.49,1.55),.88+.16*dry,.894+.161*wet,.969+.116*cold)
    if(r()<.17+.41*wet+.174*shoulder)plant(6,.821,r(.68,1.43),red*.871,green*.974,blue)
    if(r()<.037+.113*wet+.133*shoulder)plant(7,.991,r(.71,1.62),red,green,blue)
    const field=strength*patch*(.179+.516*shoulder+2.86*belt+.853*scarlet)+
      scarlet*strength*(.377+.966*shoulder)*(.86+.33*bands)
    // The poppies give way to cool whorls as the road climbs and
    // approaches the wrecks. A few stray warm bells cross the boundary.
    const cool=smooth(.301,.769,.91*meadow+.379*high+.497*loam-.497*ember-.31*scarlet)
    for(let k=floor(field+r());k>0;k--){
      const h=r(.68,1.238)*width
      if(r()<cool)plant(4,1.006,h,r(.81,1.29),r(.861,1.131),r(.91,1.33))
      else plant(3,.986,h,r(1.042,1.612),r(.66,1.06),r(.77,1.181))
    }
    // Saffron by the old willow, reds on the lower road, blue bells
    // in the whale's shadow and white heads among the lunar grasses.
    const fringe=.041+.347*belt+.22*scarlet+.222*meadow+.184*high+.351*shoulder
    if(z>56&&scattered()<strength*fringe*(.342+.967*wet)){
      const rise=scattered(.74,1.33)*width
      if(scattered()<high)plant(8,.856,rise,.913,1.048,.999,scattered)
      else if(scattered()<cool)plant(8,.917,rise,.216,.582,1.559,scattered)
      else if(z>98&&z<266&&x>34)plant(8,.938,rise,1.27,.461,.036,scattered)
      else plant(8,.956,rise,1.317,.029,.051,scattered)
    }
  }
  return new Float32Array(out)
}

// Copy just the visible neighbourhood into a small set of persistent
// instance buffers. The extra margin overlaps two successive positions.
function place(layer,data,k){
  const {mesh,count}=layer
  if(mesh.count===count)return
  const i=mesh.count++,m=mesh.instanceMatrix.array,c=mesh.instanceColor.array
  const t=i*16,p=i*3,cosine=data[k+4],sine=data[k+5],aspect=data[k+7]
  m[t]=cosine;m[t+2]=-sine;m[t+5]=data[k+6]
  m[t+1]=cosine*data[k+11]-sine*data[k+12]
  m[t+9]=(sine*data[k+11]+cosine*data[k+12])*aspect
  m[t+8]=sine*aspect;m[t+10]=cosine*aspect
  m[t+12]=data[k+1];m[t+13]=data[k+2];m[t+14]=data[k+3];m[t+15]=1
  c[p]=data[k+8];c[p+1]=data[k+9];c[p+2]=data[k+10]
}

export function makePlace({studio,camera,south,land}){
  const stands=layers.map((entry,i)=>stand(studio,entry,i)),cache=new Map()
  const order=[]
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)order.push({i,j,r:i*i+j*j})
  order.sort((a,b)=>a.r-b.r)
  const forward=new THREE.Vector3(),previous=new THREE.Vector3()
  let lastX=Infinity,lastY=Infinity,lastZ=Infinity,angle=0,epoch=0
  studio.flows.push(()=>{
    const {x,y,z}=camera.position
    if(z< -2||z>585+rim||abs(x)>255+rim||y>163){
      for(const s of stands)s.mesh.visible=false
      return
    }
    forward.set(0,0,-1).applyQuaternion(camera.quaternion)
    // Keep the diagonal of the frame plus room for a turn and a short
    // stride. A long stem just outside the view can lean into the frame.
    const current=1/Math.sqrt(1+(1+camera.aspect**2)*Math.tan(camera.fov*Math.PI/360)**2)
    if((lastX-x)**2+(lastY-y)**2+(lastZ-z)**2<(margin-.36)**2&&
        previous.dot(forward)>.981&&current>angle-.037){
      for(const s of stands)s.mesh.visible=s.mesh.count>0
      return
    }
    lastX=x;lastY=y;lastZ=z;angle=current;previous.copy(forward);epoch++
    const cone=max(.0,current-.254)**2
    for(const s of stands)s.mesh.count=0
    const cx=floor(x/cell),cz=floor(z/cell)
    for(const offset of order){
      const ix=cx+offset.i,iz=cz+offset.j
      if(iz<3||iz>58||ix< -26||ix>25)continue
      const dx=max(abs(ix*cell+cell*.5-x)-cell*.5,0)
      const dz=max(abs(iz*cell+cell*.5-z)-cell*.5,0)
      if(dx*dx+dz*dz>(rim+1.2)**2)continue
      const key=iz*256+ix
      let batch=cache.get(key)
      if(!batch){
        batch={data:seedCell(ix,iz,south,land),last:epoch}
        cache.set(key,batch)
      }
      batch.last=epoch
      const data=batch.data
      for(let k=0;k<data.length;k+=stride){
        const s=stands[data[k]],a=data[k+1]-x,b=data[k+3]-z,h=data[k+2]-y
        const distance=a*a+b*b+h*h
        if(distance>=s.limit)continue
        const dot=a*forward.x+h*forward.y+b*forward.z+9.1
        if(dot>=0&&dot*dot>=distance*cone)place(s,data,k)
      }
    }
    if(cache.size>245)for(const [key,tile] of cache)if(tile.last<epoch-2)cache.delete(key)
    for(const s of stands){
      const mesh=s.mesh
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceColor.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,16*mesh.count)
      mesh.instanceColor.addUpdateRange(0,3*mesh.count)
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  })
}
