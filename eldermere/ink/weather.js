// This is the same slow bank of cloud that crosses the southern sky.
// Project it along the low sun, so a strip of gold slides from grass to
// drapery to a hillside without swimming when the viewer turns.
export const weather = /* glsl */ `
  // The bronze lantern hangs in the opening of the two trunks. Bind the
  // broad reflected light to the lamp and its fall-off to the bark, so the
  // grove reads from the side and underneath as well as on the path.
  uniform vec4 vigil;
  vec3 willowLight(vec3 colour, vec3 world, vec3 n, float depth, float figure, float ink) {
    vec3 hearth=vigil.xyz;
    float clearing=1.-smoothstep(47.,87.,distance(foot.xz,hearth.xz));
    if(clearing<=0. || depth>310.)return colour;
    vec3 to=hearth-world;
    float radius=length(to);
    vec3 base=vec3(.169,.165,.168);
    vec3 marks=max(colour-base,vec3(0.));
    float tone=lightness(marks);
    float burn=smoothstep(.225,.586,marks.r-.34*marks.b);
    float hollow=(1.-smoothstep(18.,37.,radius))*(1.-.85*figure);
    vec3 pigment=colour-marks*vec3(.133,.173,.153)*hollow*(1.-burn);
    // The shadow in the ring of firs recedes into the red dusk. Reserve
    // the gold-orange for lights in the foreground and on the main arch.
    float veil=smoothstep(190.,210.,world.z)*(1.-smoothstep(84.,136.,world.z-184.));
    veil*=smoothstep(22.,52.,depth)*(1.-smoothstep(25.,52.,abs(to.x)));
    veil*=1.-smoothstep(24.,65.,world.y);
    float copper=smoothstep(0.,.09,marks.r-marks.g);
    vec3 farther=vec3(.24,.19,.212)+vec3(1.07,.63,.68)*tone*.68;
    pigment=mix(pigment,farther,veil*(.61+.21*copper));
    float fall=1.-smoothstep(2.1,12.1,radius);
    float facing=dot(n,to/max(.25,radius));
    float bounce=.208+.792*smoothstep(-.18,.89,facing);
    float open=smoothstep(.005,.127,tone+.075*ink);
    float lines=.45+.55*smoothstep(-.27,.254,ink);
    float power=fall*bounce*(.072+open*.928)*lines*(1.-burn*.93);
    float breath=1.+.17*(vigil.w-1.);
    pigment+=vec3(.549,.244,.056)*power*breath;
    // Yellow dawn along the hanging skirts. Keep the areas in between
    // the catkins deep and cool, especially on the unlit face.
    float crown=smoothstep(17.,24.,world.y)*(1.-smoothstep(24.,32.,length(to.xz)));
    float lift=smoothstep(-.783,.954,dot(n,vec3(.835,.27,-.41)));
    float rim=smoothstep(.008,.222,tone+.054*ink);
    pigment+=crown*vec3(.099,.073,.043)*rim*(.38+.62*lift);
    pigment.rg-=crown*(1.-rim)*vec2(.015,.007);
    float shade=(1.-smoothstep(9.,24.,radius))*(1.-figure);
    float inside=smoothstep(-.42,.82,facing);
    pigment+=vec3(.173,.065,.014)*shade*inside*(.21+.79*open)*lines*(1.-burn)*fall;
    // Light on the suspended dust. Only integrate the part of the view
    // ray *in front* of the pixel. Foreground boughs can hide the lamp.
    vec3 path=world-eye[3].xyz;
    vec3 closest=to+path*(1.-clamp(dot(hearth-eye[3].xyz,path)/max(.001,dot(path,path)),0.,1.));
    float fog=exp(-.089*dot(closest,closest))*smoothstep(2.,11.,depth);
    pigment+=vec3(.124,.049,.003)*fog*breath*(1.-.52*burn);
    return mix(colour,pigment,clearing);
  }

  uniform float weatherTime;
  // Thorn Gate. The bronze keepers are panned lamps on both sides of
  // the arch. Measure the luminous glass to the viewing segment so rock
  // and cloth in front of it occlude both flame and halo.
  vec3 watchfire(vec3 glass, vec3 world, vec3 n, vec3 ray, float invLen,
                 float cuts, float paperLevel) {
    vec3 v=glass-world;
    float d2=dot(v,v);
    float reach=1.-smoothstep(1.,35.,d2);
    float facing=smoothstep(-.15,.85,dot(n,v)*inversesqrt(max(.01,d2)));
    float catchLight=(.122+.878*facing)*(.06+.94*cuts);
    float c=reach*catchLight*(.36+.34/(.63+d2));
    vec3 closest=v-ray*clamp(dot(v,ray)*invLen,-1.,0.);
    float b=dot(closest,closest);
    float halo=(.132*exp(-.571*b)+.186*exp(-9.1*b));
    return vec3(.874,.348,.044)*(c+halo)*(1.-.72*paperLevel);
  }

  // The four oil lamps along the arch of the apple bridge and the
  // little iron light by the sluice. Keep the surrounding mill in shade.
  vec3 millLight(vec3 colour, vec3 world, vec3 n, float figure, float ink) {
    float weight=1.-smoothstep(21.,37.,distance(foot.xz,vec2(-50.,-120.)));
    if(weight<=0.)return colour;
    vec3 path=world-eye[3].xyz;
    float invLen=1./max(.001,dot(path,path));
    float value=lightness(max(colour-vec3(.168,.166,.166),vec3(0.)));
    float hold=smoothstep(.215,.592,value);
    float cuts=smoothstep(.005,.122,value+.057*ink);
    vec3 spill=watchfire(vec3(-57.917,2.893,-118.246),world,n,path,invLen,cuts,hold)
              +watchfire(vec3(-57.917,2.893,-121.754),world,n,path,invLen,cuts,hold)
              +watchfire(vec3(-42.083,2.893,-118.246),world,n,path,invLen,cuts,hold)
              +watchfire(vec3(-42.083,2.893,-121.754),world,n,path,invLen,cuts,hold)
              +watchfire(vec3(-58.67,2.47,-116.35),world,n,path,invLen,cuts,hold)*.72;
    return colour+spill*vec3(.401,.456,.523)*weight*(1.-.58*figure);
  }

  vec3 thornLight(vec3 colour, vec3 world, vec3 n, float depth, float figure, float ink) {
    float range=1.-smoothstep(27.,52.,distance(foot.xz,vec2(0.,41.)));
    if(range<=0.)return colour;
    vec3 path=world-eye[3].xyz;
    float invLen=1./max(.001,dot(path,path));
    float value=lightness(max(colour-vec3(.168,.166,.166),vec3(0.)));
    float hold=smoothstep(.215,.592,value);
    float cuts=smoothstep(.005,.122,value+.057*ink);
    float figureMask=1.-.763*figure;
    // Four centres of resin in threshold-keepers.js, in world metres.
    vec3 bounce=watchfire(vec3(-6.44,9.96,36.61),world,n,path,invLen,cuts,hold)
              +watchfire(vec3( 6.24,9.65,36.52),world,n,path,invLen,cuts,hold)
              +watchfire(vec3(-6.22,10.21,45.17),world,n,path,invLen,cuts,hold)
              +watchfire(vec3( 6.52,10.31,45.39),world,n,path,invLen,cuts,hold);

    // A cold shaft of dusk from the crest behind the bell. Project
    // through the bank of haze only as far as the frontmost surface.
    vec3 size=vec3(.094,.077,.093);
    vec3 from=(eye[3].xyz-vec3(.45,17.7,55.8))*size;
    vec3 arc=path*size;
    float span=max(.001,dot(arc,arc));
    float along=clamp(-dot(from,arc)/span,0.,1.);
    vec3 offset=from+arc*along;
    float bank=exp(-dot(offset,offset))*smoothstep(.13,1.7,sqrt(span)*along);
    bank*=smoothstep(2.,12.,depth)*(1.-hold);
    // Where the last light crosses the trail the vapour is warmer.
    // Carry that same wash to sky pixels behind the trees.
    float warm=1.-smoothstep(13.,25.,17.7+offset.y/size.y);
    vec3 haze=mix(vec3(.124,.162,.161),vec3(.217,.126,.072),warm);
    float tree=1.-.42*smoothstep(.012,.161,value);
    // The light comes through a gap on the left of the pass. Project
    // the moving cloud onto that same volume, using only broad forms.
    vec3 mistPoint=offset/size;
    vec2 breakAt=vec2(mistPoint.x+.61*mistPoint.y-.122*mistPoint.z,
                      mistPoint.y+.46*mistPoint.z);
    float trace=textureLod(paper,breakAt*vec2(.054,.013)+vec2(.301-.00071*weatherTime,.61+.0002*weatherTime),0.).a;
    float band=1.-smoothstep(1.2,6.8,abs(breakAt.x+1.54));
    bank*=tree*(.48+.255*trace+(.226+.514*trace)*band);
    haze+=band*vec3(.045,.027,.005);
    bounce+=bank*(haze-.14*max(colour-.168,vec3(0.)))*figureMask;

    // Flecks of last sun on the inside of the fluted ribs and the bell.
    vec3 high=(world-vec3(.2,19.6,41.))*vec3(.104,.114,.169);
    float crown=1.-smoothstep(.18,1.86,dot(high,high));
    float rake=smoothstep(-.683,.82,dot(n,vec3(.673,.611,-.415)));
    float glint=smoothstep(.004,.138,value+.063*ink);
    bounce+=vec3(.397,.239,.115)*crown*(.116+.884*rake)*(.046+.954*glint)
            *figureMask*(1.-hold);
    return colour+range*bounce;
  }


  float headland(vec3 world, float depth, vec3 normal, float figure) {
    vec2 road = world.xz + world.y*vec2(1.233,.77);
    vec2 wind = vec2(1.,-.287)*weatherTime;
    vec2 shelf = mat2(.655,-.612,.44,1.)*(road-.88*wind);
    float a = textureLod(paper,shelf*.000612+.583,0.).a;
    float b = textureLod(paper,(shelf-.124*wind)*.00172+.125,0.).a;
    float c = textureLod(paper,(shelf-.225*wind)*.00456+.715,0.).a;
    float cloud = .602*a+.273*b+.125*c;
    float lit = smoothstep(.413,.747,cloud);
    float shaft = smoothstep(.60,.87,cloud);
    float sky = smoothstep(-.44,.62,dot(normal,key));
    float reach = 1.-smoothstep(89.,188.,depth);
    return mix(1.,.54+.52*lit+shaft*.256,reach*(.616+.384*sky)*(1.-.61*figure));
  }

  // Lay dark ink under the midtones, keeping the paper floor and the
  // hottest metal lights. The late sun catches raised marks and lets
  // the less exposed areas merge into broad passages of shadow.
  vec3 moorInk(vec3 colour, float depth, float ink, float figure) {
    vec3 paperBase=vec3(.171,.169,.169);
    vec3 marks=max(colour-paperBase,vec3(0.));
    float luminance=lightness(marks);
    float warm=smoothstep(.114,.324,marks.r-marks.g);
    float exposed=smoothstep(.032,.247,luminance+.208*warm);
    float cut=smoothstep(.114,.618,ink);
    float relief=mix(.552,1.103,exposed)+.264*cut;
    float close=1.-smoothstep(67.,197.,depth);
    float deep=mix(.66,.95,close)*(1.-smoothstep(.267,.636,luminance));
    float face=clamp(figure,0.,1.);
    relief=mix(relief,.93+.306*exposed+.278*cut,.82*face);
    return colour+marks*deep*(relief-1.);
  }
`
