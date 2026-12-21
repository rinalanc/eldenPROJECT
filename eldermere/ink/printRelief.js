// A second impression at the nearest surface. All samples refer to the
// original depth plate, including when the final image is supersampled.
export const printRelief = /* glsl */ `
  uniform vec4 optics;        // tan(half FOV), depth numerator, sampling
  uniform vec2 shift;
  uniform vec3 key;
  uniform mat4 eye;
  uniform vec3 foot;
  uniform vec4 district;      // woods, old town, arch, bridge
  uniform float mounted;

  // Depth is affine in reciprocal distance. A one-sided estimate in
  // each direction avoids borrowing the normal of the far bank for a
  // foreground sleeve. The plane through this pixel predicts the depth
  // on a smooth slope, even when the road is almost parallel to the eye.
  vec3 tangentPlane(vec2 ray, vec2 pitch, vec4 delta) {
    vec2 gradient = mix(delta.xy, -delta.zw,
                        lessThan(abs(delta.zw),abs(delta.xy))) / pitch;
    return normalize(vec3(-gradient,1.-dot(ray,gradient)));
  }

  float obstruction(vec2 ray, vec3 n, float invZ, vec2 pitch, vec2 stepPx,
                    float radius, float bias) {
    vec2 uv = clamp(coord + round(stepPx)*texel,.5*texel,1.-.5*texel);
    vec2 offset = (uv-coord)*2.*optics.xy;
    float q = (eyeDepth(textureLod(relief,uv,0.).x) + infinity) * invZ;
    // Separation in camera space divided by the neighbour's distance.
    vec3 d = vec3(offset - ray*(q-1.), q-1.);
    float d2 = max(dot(d,d),1.e-12);
    float inv = inversesqrt(d2);
    float elevation = max(0.,(dot(n,d)-bias*q)*inv-.048);
    float reach = radius*q;
    float falloff = max(0.,1.-d2/max(1.e-12,reach*reach));
    // Don't let a single nearby twig throw a large shadow on the wall.
    float cone = min(1.,(4.3*length(offset)+pitch.y)*inv);
    return elevation*falloff*falloff*cone;
  }

  float contact(vec2 ray, vec3 n, float z, float depth, vec2 pitch, float intensity) {
    if (depth>88. || depth<.1) return 1.;
    float reach = min(.122, min(.68,.063+.058*depth)/depth);
    vec2 extent = reach / pitch;
    // A wall, a saddle and a mushroom overhang shelter much larger
    // patches of ground than the contact at the foot of a plant.
    // Keep the broad sample attached to its receiver in world units.
    float shelter=min(.096,(.28+min(3.65,depth*.116))/depth);
    vec2 span=shelter/pitch;
    float bias = .34*pitch.y + .00077/depth;
    // Complementary short and long samples. Their fixed directions
    // follow the same areas from one frame to the next, without dither.
    vec2 a = vec2(.9659258,.2588190);
    float shade = 0., vault = 0.;
    for(int i=0;i<6;i++) {
      float t = fract(float(i)*.381966+.17);
      vec2 b = a*.8660254 + vec2(-a.y,a.x)*.5;
      vec2 nearTap = a*max(vec2(1.52),extent*(.069+.086*t));
      vec2 farTap = b*extent*(.28+.269*t);
      float fine = obstruction(ray,n,1./z,pitch,nearTap,reach,bias);
      float broad = obstruction(ray,n,1./z,pitch,farTap,reach,bias);
      shade += .47*fine+.34*broad+.19*max(fine,broad);
      vec2 outside = (a*.5+vec2(-a.y,a.x)*.8660254)*span*(.206+.382*t);
      vault += obstruction(ray,n,1./z,pitch,outside,shelter,.82*pitch.y+.0025/depth);
      a = a*.5 + vec2(-a.y,a.x)*.8660254;
    }
    float strength = smoothstep(.025,.104,dot(n,vec3(-ray,1.)));
    strength *= 1.-.73*smoothstep(.13,.65,intensity);
    float direct=min(2.48,1.04*shade)*(1.-smoothstep(26.,48.,depth));
    float room=min(1.24,.65*vault)*(1.-smoothstep(45.,88.,depth));
    return exp2(-min(2.79,direct+room)*strength);
  }

  // Light falls across an uneven line for a few millimetres, then
  // disappears into the cut. Filter the footprint on both sides before
  // changing the pressure, so a narrowing line never becomes a flash.
  float incision(float value, float ring, out float fringe) {
    vec2 px = texel*(.88+optics.w*.621);
    vec4 c = texture2D(palette,coord+px) + texture2D(palette,coord-px)
           + texture2D(palette,coord+vec2(px.x,-px.y))
           + texture2D(palette,coord-vec2(px.x,-px.y));
    float outer = .25*lightness(c.rgb);
    fringe = 1.-.25*c.a;
    float adjacent = mix(ring,outer,.61);
    return (value-adjacent)/(.008+value+adjacent);
  }

  vec3 sideLight(vec3 world, vec3 n, float value, float line, float figure, vec3 pool, inout vec3 wash) {
    float bright = smoothstep(.002,.127,value);
    float cut = smoothstep(-.06,.523,line) * smoothstep(.0017,.026,value);
    float keySide = smoothstep(.021,.89,dot(key,n));
    float rim = 1.-smoothstep(.247,.837,n.z);
    vec3 light = vec3(0.);
    if(figure>.001) {
      // Soft reflected light on the walking side of a shoe, with the
      // deepest ink left on the sole. It follows the actual travel plane.
      vec3 p = world-foot;
      float near = (1.-smoothstep(1.27,2.16,length(p.xz)))*smoothstep(.01,.11,p.y);
      float tanHide = smoothstep(.001,.032,pool.r-pool.g);
      float footfall = near*tanHide*(1.-smoothstep(.26,.718,p.y));
      float leather = (.26+keySide*.74)*(.053*bright+.097*cut);
      light += vec3(.806,.329,.124)*footfall*leather;
      float turn = (.67*rim+.26)*keySide*near;
      // An ochre strip in the opening catches the upturned seams of
      // the pouch and the fingers holding the pole across it.
      float waist=smoothstep(.742,1.033,p.y)*(1.-smoothstep(1.414,1.681,p.y));
      float ochre=smoothstep(.002,.036,pool.r-.924*pool.g);
      light+=vec3(.371,.132,.047)*district.x*near*waist*ochre*(.126*bright+.237*cut);
      light += mix(vec3(.39,.143,.068),vec3(.197,.352,.236),smoothstep(1.02,1.59,p.y))
        *turn*(.106*bright+.192*cut);
      // On a moving fold the reflected sky breaks up across a few
      // adjacent strokes. Keep the juniper visibly distinct from the
      // rusty shoulder of the horse, even against a green bank.
      float pine = smoothstep(.0002,.021,pool.g-.87*pool.r);
      float shade = (1.-smoothstep(.043,.168,value))*smoothstep(.0006,.017,value);
      float ridge = (.23+.77*keySide)*(.39+.61*rim);
      vec3 reflected = mix(vec3(.572,.204,.094),vec3(.181,.477,.299),pine);
      light += reflected*near*shade*(.033+.204*cut)*(.29+.71*ridge)
        *(.66+.64*pine+.68*district.w);
      light *= figure*(1.-district.z);
    }
    if(district.z>.001) {
      // The opening next to the seated magus lights the lip of the
      // cask and the flags, then narrows to a red line on the cowl.
      // Work on the actual planes so it holds in an orbit as well.
      vec3 p = world-vec3(-1.9,4.,-56.);
      vec3 outward = mat3(eye)*n;
      float slit = 1.-smoothstep(.76,1.93,abs(p.z+.31*p.x-.38));
      float reach = 1.-smoothstep(.06,2.5,p.x);
      float strip = 1.-smoothstep(.07,.63,abs(p.y+.24*p.x-.164));
      float beam = slit*reach*smoothstep(-.3,.03,p.z+.29);
      float side = smoothstep(-.032,.736,-outward.x+.271*outward.y);
      float ledge = smoothstep(.2,.86,outward.y)*strip;
      float gate = max(side,.87*ledge*(1.-figure));
      float robe = smoothstep(.31,.99,abs(p.x+.016))*.62+.38*rim;
      float profile = mix(.843,robe*.32,figure);
      vec3 crimson = mix(vec3(.696,.041,.074),vec3(.551,.176,.062),ledge*.64);
      light += crimson*beam*gate*profile*district.z*(.172*bright+.296*cut);
      if(figure>.001) {
        float felt = smoothstep(.001,.041,pool.g-.87*pool.r);
        float seated = 1.-smoothstep(.84,1.71,length(p.xz));
        float cowl = smoothstep(.64,.93,p.y)*(1.-smoothstep(1.22,1.44,p.y));
        cowl *= 1.-smoothstep(-.29,.072,p.x);
        float knee = 1.-smoothstep(.042,.198,abs(p.y-.57));
        float accent = max(cowl,knee*.63);
        float raised = smoothstep(.219,.928,-outward.x+.367*outward.y);
        float slip = (.18+.741*rim)*raised;
        float edge = accent*slip*district.z*figure*seated;
        edge+=district.z*seated*figure*felt*raised*rim*.262*smoothstep(.83,1.173,p.y);
        // Cool green in the felt and a broken scarlet edge on its
        // west-facing turns. The red takes the place of the green
        // impression where the two meet, keeping the folds clear.
        wash *= mix(vec3(1.),vec3(.754,.843,.969),felt*district.z*figure*seated);
        wash *= 1.-.91*edge*felt;
        light += vec3(.842,.032,.061)*edge*(.268*bright+.59*cut);
      }
      // Indirect light across the stair and the staves of the barrel.
      // Shape the light round each corner. Only the sheltered plane
      // behind the figure stays in shadow.
      float loft=1.-smoothstep(.666,1.582,p.z);
      float sill=1.-smoothstep(.11,.894,abs(p.y-.368));
      float front=1.-smoothstep(.671,1.934,abs(p.z-.311));
      float room=front*(1.-smoothstep(1.039,2.139,abs(p.x)));
      float limestone=smoothstep(-.098,.678,outward.y);
      float footLight=.49+.59*limestone;
      float spot=smoothstep(-.163,.291,p.z+.221*p.x+.66)*sill*room;
      float barrel=beam*reach*loft*smoothstep(.32,.84,p.y);
      float tint=spot*footLight*(.064*bright+.267*cut)+.109*barrel*cut;
      light+=vec3(.583,.153,.099)*tint*district.z*(1.-.84*figure);
      float shelf=1.-smoothstep(.21,.43,length(p.xz-vec2(-.376,.844)));
      float cask=1.-smoothstep(.35,.65,length(p.xz-vec2(-.618,.1)));
      float stave=(.114+.886*smoothstep(-.23,.79,outward.z));
      float crown=smoothstep(.39,.76,outward.y);
      float brass=max(shelf,cask*.49)*smoothstep(.2,.41,p.y)*(1.-smoothstep(1.,1.44,p.y));
      light+=vec3(.421,.238,.103)*brass*(.43*stave+.58*crown)*district.z*(.19*bright+.421*cut);
      float welt=smoothstep(.666,.826,outward.y)*(1.-smoothstep(.018,.081,abs(p.y-.338)));
      light+=vec3(.332,.043,.027)*welt*room*district.z*(.46*cut+.24*bright);
      float backplane=smoothstep(3.98,4.46,world.y)*(1.-smoothstep(6.23,7.,world.y));
      float glancing=smoothstep(-.413,.63,-outward.x+.617*outward.z);
      float cued=smoothstep(.381,.659,abs(p.x))*backplane;
      float margin=1.-smoothstep(.312,1.137,abs(p.z+.39));
      light+=vec3(.528,.069,.054)*margin*cued*glancing*district.z*(.043*bright+.169*cut);
      // A little red light grazes the far arris of the window. Keep
      // the blind recess behind the hat quite still.
      float east=smoothstep(-1.163,-.971,world.x)*(1.-smoothstep(-.91,-.62,world.x));
      light+=vec3(.471,.098,.061)*district.z*margin*east*(.071*bright+.263*cut);
      float ring=margin*(1.-smoothstep(.214,.419,abs(world.x+2.34)))*smoothstep(4.87,5.49,world.y);
      light+=vec3(.429,.046,.067)*district.z*ring*(.113*bright+.316*cut);
      float inner=smoothstep(-2.21,-2.158,world.x)*(1.-smoothstep(-1.98,-1.832,world.x));
      inner*=(1.-smoothstep(.041,.141,abs(world.z+56.512)))*backplane;
      inner*=district.z*(1.-smoothstep(.022,.071,pool.r))*(1.-figure);
      wash*=1.-.72*inner;
      light*=1.-.89*inner;
      // Ochre glints at knee level and the turn of the leather toe.
      float shoes = smoothstep(.0,.029,pool.r-pool.g)*(1.-smoothstep(.12,.316,p.y))*smoothstep(.012,.089,p.y);
      light += vec3(.526,.207,.072)*shoes*figure*district.z*(.041*bright+.217*cut);
    }
    return light;
  }

  // Long reflected marks from the western gap run across the crown of
  // the causeway. Break the band on the stone and let it die away
  // before the unlit barrel vault.
  // Broken light coming down between the two leaning trees. Keep the
  // little radial blocks at the very front of the arch much lighter
  // than the barrel vault one course back, even viewed from the side.
  vec3 archLight(vec3 wash,vec3 world,vec3 n,float line,float figure) {
    float t=-world.z;
    float col=district.w*(1.-figure)*smoothstep(64.,68.,t)*(1.-smoothstep(84.17,86.33,t));
    float bank=(1.-smoothstep(6.,10.,abs(world.x)))*smoothstep(2.66,4.33,world.y);
    bank*=1.-smoothstep(13.97,15.44,world.y);
    if(col*bank<.001)return wash;
    vec2 chart=world.xy+world.z*vec2(-.261,.382);
    vec2 fall=textureLod(paper,chart*vec2(.0063,.0134),.0).ab-.5;
    float gap=textureLod(paper,chart*vec2(.047,.094)+.19*fall.y,.68).a-.5;
    float shine=smoothstep(-.198,.217,fall.x+.46*gap+.077*fall.y);
    float cut=smoothstep(.014,.43,line);
    float upper=smoothstep(8.04,10.73,world.y);
    float rim=smoothstep(.176,.737,n.y+.18*n.z+.14*n.x+.36*fall.x);
    vec2 arc=vec2(abs(world.x)+.334,max(.0,world.y-6.98));
    float ring=smoothstep(3.964,4.041,length(arc))*(1.-smoothstep(4.414,4.534,length(arc)));
    ring*=(1.-smoothstep(.102,.239,abs(t-83.984)))*smoothstep(6.54,7.85,world.y);
    float slab=smoothstep(78.1,82.25,t)*(1.-smoothstep(83.62,84.09,t));
    float hedge=smoothstep(2.,2.913,abs(world.x)+.21*gap);
    float fern=clamp(.167+.38*rim+.33*cut+.23*shine,.0,1.);
    float moss=slab*upper*(.363+.774*fern+.437*cut);
    float pillar=smoothstep(6.3,8.81,world.y)*hedge*(1.-upper);
    float fleck=smoothstep(.005,.113,lightness(wash)+.001);
    vec3 green=vec3(.112,.21,.062)*moss*(cut+.227*rim)*fleck;
    vec3 stone=wash*vec3(1.87,1.753,1.298)+vec3(.214,.147,.074)*(.75*cut+.327*shine)*fleck;
    vec3 face=wash*(1.+vec3(.54,.83,.39)*moss);
    face*=1.+.319*hedge*fern+.331*pillar;
    face+=green+.037*vec3(.622,.991,.401)*cut*rim*hedge*shine*fleck;
    float shade=1.-smoothstep(3.81,5.41,abs(world.x));
    float vault=smoothstep(84.126,85.83,t)*shade*upper;
    face*=1.-.724*vault;
    face=mix(face,stone,ring);
    face*=1.-.233*(1.-upper)*hedge*(1.-.766*shine);
    return mix(wash,face,bank*col);
  }

  vec3 causeway(vec3 wash,vec3 world,vec3 n,float line,float figure) {
    float t=-world.z;
    float light=smoothstep(62.,67.,t)*(1.-smoothstep(78.,83.,t));
    light*=smoothstep(3.81,4.,world.y)*(1.-smoothstep(5.69,6.16,world.y));
    light*=1.-smoothstep(2.13,2.81,abs(world.x));
    light*=smoothstep(.389,.918,(mat3(eye)*n).y)*(1.-figure)*district.w;
    if(light<.001)return wash;
    vec2 ground=world.xz;
    float rough=textureLod(paper,ground*vec2(.054,.111),0.).a-.5;
    float stray=textureLod(paper,ground*vec2(.0091,.0187),0.).a-.5;
    float ray=world.x-.184*(t-73.)+.31*sin(t*.746)+.314*rough+.614*stray;
    float opening=1.-smoothstep(.23,1.67,abs(ray));
    float chips=smoothstep(-.36,.23,rough+.63*stray+.19*line);
    float glancing=1.-smoothstep(.12,.571,n.z);
    float hit=opening*(.27+.74*chips)*(.73+.27*glancing);
    float streak=smoothstep(.076,.61,line)*smoothstep(.004,.073,lightness(wash));
    vec3 dye=wash*vec3(1.247,.283,.551)+vec3(.069,.004,.011)*streak;
    return mix(wash,dye,min(.741,1.17*light*hit));
  }

  // Only the lit side of a figure receives the second, coloured cut.
  // Stop where the hand meets the rein, or a foot meets the ground.
  // The nib stores figure coverage in the alpha of opaque materials.
  vec3 edgeLight(vec4 delta, float depth, float z, vec3 n, vec4 ink, vec3 pool) {
    float threshold = .082 + .0021*depth;
    vec4 open = smoothstep(vec4(threshold),vec4(threshold*3.2),-delta*depth);
    vec2 direction = key.xy / max(.43,length(key.xy));
    float edge = smoothstep(.02,.86,dot(open.xy-open.zw,direction));
    float width = clamp(.00169/texel.y,1.71,5.6);
    vec2 uv = coord + direction*width*texel;
    float beyond = (eyeDepth(textureLod(relief,uv,0.).x)+infinity)/z;
    float shoulder = smoothstep(threshold,3.*threshold,(1.-beyond)*depth);
    // Break the stroke where the engraved surface falls back into shade.
    float value = lightness(ink.rgb);
    float cut = smoothstep(.002,.091,value+.28*lightness(pool));
    float lit = smoothstep(-.18,.68,dot(n,key));
    float pressure = edge*(.236+.421*cut)+shoulder*(.028+.27*cut)*(.28+.72*lit);
    float green = smoothstep(.0,.057,pool.g-pool.r*.93);
    vec3 pigment = mix(vec3(.62,.174,.084),vec3(.29,.468,.236),green);
    pigment = mix(pigment,vec3(.77,.036,.069),district.z*.88);
    pigment = mix(pigment,vec3(.761,.306,.137),district.w*.75);
    // The traveller's hood hides most of the face from behind. Leave
    // a narrow turn of cold light on the far side against dark trunks.
    vec3 result = pressure*pigment;
    float traveller=1.-smoothstep(.128,.229,ink.a);
    if(traveller>.001) {
      float rim = smoothstep(.017,.73,dot(open.xy-open.zw,-direction));
      float wool = smoothstep(.002,.069,value+.21*lightness(pool));
      vec2 across = coord-direction*width*texel*1.21;
      float other = textureLod(palette,across,0.).a;
      float contour = smoothstep(.219,.98,other);
      float turn = smoothstep(.093,.941,dot(n,-key)+.073);
      float cold = rim*(.202+.44*wool)+contour*(.052+.36*wool)*(.46+.54*turn);
      vec3 sage = mix(vec3(.214,.489,.368),vec3(.54,.244,.098),district.w);
      // The upper turn is lit by the sky even when the western sun
      // is fully hidden by a nearby tree. Catch the raised threads,
      // keeping the adjacent dark grooves intact.
      vec2 top = vec2(0.,texel.y*width*3.37);
      float sky = smoothstep(.216,.93,textureLod(palette,coord+top,0.).a);
      float ridge = smoothstep(-.16,.83,(mat3(eye)*n).y);
      float thread = smoothstep(.0013,.052,value)*(1.-smoothstep(.073,.273,value));
      float crown = sky*ridge*thread*(.059+.164*district.w);
      result = result*1.61 + (cold+crown)*sage*traveller;
    }
    return result;
  }

  // Keep the horse and the traveller legible against the tree line.
  // At the bridge the red sky is behind them: leave the flank almost
  // black and carry the warm light along the crest and the lap of cloth.
  vec3 silhouette(vec3 dye, vec3 world, vec3 n, float depth, vec4 ink,
                  float line, float fringe, float figure) {
    float hood=1.-smoothstep(.128,.219,ink.a);
    float close=1.-smoothstep(1.64,2.37,length(world.xz-foot.xz));
    float body=figure*close*max(hood,mounted)*smoothstep(1.62,4.17,depth);
    if(body<.001)return dye;
    float span=clamp(.042/(depth*2.*optics.y*texel.y),2.47*optics.w,9.4*optics.w);
    vec2 stepUV=texel*span*key.xy/max(.44,length(key.xy));
    vec4 nearSide=textureLod(palette,coord+stepUV*.59,0.);
    vec4 lightSide=textureLod(palette,coord+stepUV*1.63,0.);
    vec4 duskSide=textureLod(palette,coord-stepUV,0.);
    float nearEdge=smoothstep(.33,.95,nearSide.a);
    float outside=smoothstep(.33,.95,lightSide.a);
    float counter=smoothstep(.37,.95,duskSide.a);
    float opening=.58*nearEdge+.42*outside;
    float face=smoothstep(-.216,.937,dot(n,key));
    float grazing=1.-smoothstep(.283,.901,n.z);
    float turn=.19+.49*grazing+.32*face;
    float stalk=1.-smoothstep(.416,mix(.743,.84,hood),fringe);
    float lit=smoothstep(.006,.123,lightness(ink.rgb));
    float cuts=smoothstep(.0,.58,line)*smoothstep(.00037,.029,lightness(ink.rgb));
    float pulse=.121+.632*cuts+.28*lit;
    float beacon=smoothstep(.047,.221,lightness(lightSide.rgb))*outside;
    float dim=.73*(1.-smoothstep(.01,.167,lightness(dye)));
    float bridge=smoothstep(.051,.741,district.w)*mounted;
    // A short, interrupted edge on the key side. Backlight against
    // bright sky narrows it. Dark foliage admits a little more colour.
    float rake=opening*(.44+.56*turn)*(.95-.31*beacon);
    float reverse=counter*(.27+.69*grazing)*(.16+.13*stalk);
    vec3 leaf=mix(vec3(.332,.633,.419),vec3(.569,.724,.413),district.x);
    vec3 copper=mix(vec3(.691,.158,.097),vec3(.858,.534,.219),hood);
    float green=smoothstep(-.024,.012,ink.g-.8*ink.r);
    vec3 pigment=mix(copper,leaf,hood*(1.-bridge)*green);
    float crest=(.09+.24*face+.18*grazing)*cuts;
    float light=.61*rake+.22*stalk+reverse+.48*crest;
    vec3 back=dye*(.831+.191*turn+.17*hood);
    // Under the caps the damp wool takes a cool light from above.
    // Preserve the broken warp of the cloth even at a distance.
    vec3 outward=mat3(eye)*n;
    float high=smoothstep(.013,.79,outward.y-.24*outward.x);
    float thread=smoothstep(-.068,.39,line)*smoothstep(.00013,.015,lightness(ink.rgb));
    float sky=(.16+.53*high+.25*face+.13*grazing)*thread;
    float woods=district.x*(.47+.53*mounted);
    float distant=smoothstep(2.78,5.21,depth)+.22*smoothstep(6.1,10.3,depth);
    back+=leaf*sky*hood*green*(.079+.58*woods)*distant;
    // Keep the broad bay coat darker than polished tack and the white
    // stocking. The brightest turns retain their copper reflection.
    float chestnut=smoothstep(.086,.37,dye.r-.71*dye.g)*(1.-hood);
    chestnut*=1.-smoothstep(.192,.331,dye.b);
    back*=mix(vec3(1.),vec3(.791,.673,.767),chestnut);
    vec3 dark=dye*(.141+.27*cuts*face+.58*opening+.21*stalk);
    // Pick out a handful of quick strokes where the evening catches
    // the top of the mane, the flanks and the silhouette of the rider.
    float streak=smoothstep(.238,.826,cuts)*(.26+.74*lit);
    float shoulder=(.82*high+.39*face+.28*grazing)*streak;
    vec3 vermilion=mix(vec3(.61,.084,.051),vec3(.534,.307,.128),hood);
    dark+=vermilion*shoulder*(.74+.44*opening);
    dark+=vec3(.641,.309,.152)*reverse*(.39+.81*pulse);
    float vault=smoothstep(71.3,78.,-foot.z)*(1.-smoothstep(86.,92.,-foot.z));
    vec3 stroke=mix(back,dark,bridge*(1.-.71*vault));
    stroke+=pigment*light*pulse*(.62+.62*bridge)*(.71+.35*dim);
    float wool=hood*green*district.x;
    float mantle=smoothstep(.994,1.442,world.y-foot.y);
    float backLight=smoothstep(-.73,.713,-outward.x+.216*outward.y);
    stroke+=wool*leaf*thread*mantle*(.069+.132*backLight);
    float litSide=smoothstep(-.19,.812,outward.x-.076*outward.y);
    float lower=1.-smoothstep(.731,1.431,world.y-foot.y);
    stroke*=1.-wool*(.167+.27*lower)*(1.-.416*litSide);
    vec3 oil=vec3(.294,.137,.058);
    stroke+=oil*district.x*hood*(1.-green)*cuts*(.35+.65*face);
    // Leave whole shadows under the raised flaps and within the folds.
    float dry=smoothstep(.031,.261,lightness(stroke))+.184*opening;
    float work=hood*district.x*(1.-mounted)*smoothstep(3.1,6.8,depth);
    float pleat=hood*smoothstep(3.1,6.71,depth);
    vec3 glint=mix(vec3(.81,.462,.216),leaf,green);
    stroke+=pleat*glint*opening*(.041+.111*thread+.123*mounted)*(.57+.51*high);
    stroke+=pleat*leaf*green*mantle*(.043+.072*mounted)*thread;
    stroke*=1.-.314*work*lower*(1.-litSide)*(.607+.392*green);
    stroke*=1.+work*(mix(.523,1.177,clamp(dry,0.,1.))-1.);
    // Light slips through the clearing from the right of the traveller.
    // Broad turns of wool hold a little sap green between the fine cuts
    // as the figure retreats. Leave the silhouette and brass warm.
    float woolSide=work*green*(.146+.79*litSide);
    float drape=smoothstep(.17,.509,world.y-foot.y)*(1.-smoothstep(1.253,1.596,world.y-foot.y));
    float fibre=smoothstep(.0008,.051,lightness(ink.rgb));
    stroke+=vec3(.224,.401,.123)*woolSide*drape*(.287*fibre+.82*thread+.261*streak);
    return mix(dye,stroke,body);
  }
`
