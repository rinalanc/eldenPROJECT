import * as THREE from 'three'
import { depthRead, projectDepth } from './depth.js'
import { weather } from './weather.js'
import { printRelief } from './printRelief.js'
import { makeAirPlate, scatteredLight } from './printAir.js'
import { plateLights } from './light.js'
import { makeContact, weightOfFigures } from './printContact.js'
import { makeCavern, cavernLight } from './printCavern.js'
import { imprint, makeRegistration } from './printMotion.js'

const vertexShader = /* glsl */ `
  varying vec2 coord;
  void main() {
    coord = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D palette;
  ${depthRead}
  uniform highp sampler2D relief;
  uniform sampler2D paper;
  uniform vec2 texel;
  uniform float infinity;
  uniform float shade;
  uniform float closure;
  uniform float air;
  uniform float inkImpression;
  uniform vec3 miniature;
  uniform vec2 sitter;
  varying vec2 coord;

  float lightness(vec3 x) { return dot(x,vec3(.25,.64,.11)); }
  ${printRelief}
  ${scatteredLight}
  ${weightOfFigures}
  ${cavernLight}
  ${imprint}
  ${weather}

  // The derivative pair removes planar slopes, keeping thin ridges, folded
  // edges and silhouettes. It also prevents outlining every oblique road.
  vec2 cuts(vec4 h, float z) {
    vec4 slope = h - z;
    vec2 crease = (slope.xy + slope.zw) / z;
    float front = max(-crease.x, -crease.y);
    float back = max(crease.x, crease.y);
    return vec2(smoothstep(.005,.054,front),smoothstep(.012,.12,back));
  }

  void main() {
    vec2 p = coord;
    vec4 ink = texture2D(palette,p);
    vec3 wash = ink.rgb;
    float z = eyeDepth(texture2D(relief,p).x) + infinity;
    float depth = optics.z/z;
    float ground = (1.-air)*(1.-smoothstep(117.,233.,depth));
    float figure = clamp((1.-ink.a)*1.33333,.0,1.)*(1.-smoothstep(28.,54.,depth));
    vec4 reliefs = vec4(textureOffset(relief,p,ivec2(1,0)).x,textureOffset(relief,p,ivec2(0,1)).x,
                        textureOffset(relief,p,ivec2(-1,0)).x,textureOffset(relief,p,ivec2(0,-1)).x);
    vec2 border = cuts(eyeDepth(reliefs) + infinity, z);

    vec4 l = textureOffset(palette,p,ivec2(-1,0));
    vec4 r = textureOffset(palette,p,ivec2(1,0));
    vec4 u = textureOffset(palette,p,ivec2(0,1));
    vec4 d = textureOffset(palette,p,ivec2(0,-1));
    vec3 pool = (l.rgb + r.rgb + u.rgb + d.rgb) * .25;
    float outside = (1.-figure)*(1.-min(min(l.a,r.a),min(u.a,d.a)));
    float value = lightness(wash);
    float change = abs(value - lightness(pool));
    float fringe;
    float local = incision(value,lightness(pool),fringe);
    vec2 slope = vec2(lightness(r.rgb-l.rgb), lightness(u.rgb-d.rgb));
    vec2 axis = vec2(-slope.y, slope.x) / max(.001,abs(slope.x) + abs(slope.y));
    vec3 along = (texture2D(palette,p+axis*texel*.62).rgb+texture2D(palette,p-axis*texel*.62).rgb)*.5;
    wash = mix(wash, along, (.30-.10*(optics.w-1.)) * smoothstep(.023,.24,change));
    wash += .043 * (wash - pool);
    wash = max(wash, .0);

    vec2 ray = (p*2.-1.+shift)*optics.xy;
    vec3 world = eye[3].xyz + mat3(eye)*vec3(ray,-1.)*depth;
    vec2 pitch = 2.*texel*optics.xy;
    vec4 delta = (eyeDepth(reliefs)+infinity)/z-1.;
    vec3 normal = tangentPlane(ray,pitch,delta);
    float shadeAtContact = contact(ray,normal,z,depth,pitch,max(max(wash.r,wash.g),wash.b));
    if(figure+district.z>.001) {
      vec3 side = sideLight(world,normal,value,local,figure,pool,wash);
      wash += side*inkImpression;
    }
    if(district.w>.001) {
      wash=causeway(wash,world,normal,local,figure);
      if(depth<66.)wash=archLight(wash,world,mat3(eye)*normal,local,figure);
    }
    wash *= mix(1.,shadeAtContact,ground);
    // The copperplate catches side light on exposed ridges, leaving
    // a continuous ink mass in the lee of a trunk or a fold.
    float solid = ground*(1.-smoothstep(84.,206.,depth))*inkImpression;
    if(solid>.001) {
      vec3 side=mat3(eye)*normal;
      float upward=smoothstep(.16,.91,side.y);
      float rake=dot(normal,key);
      float daylight=smoothstep(-.24,.72,rake+.19*upward);
      float rise=smoothstep(-.75,.57,rake+.47*side.y);
      float recess=(1.-smoothstep(.19,.98,shadeAtContact))*(1.-.54*daylight);
      float stroke=smoothstep(.03,.51,local);
      float activePigment=smoothstep(.0018,.062,value);
      float under=(1.-rise)*(.47+.53*upward);
      float unlit=(1.-daylight)*.43+.57*under;
      // Negative space between a bright edge and its deep return is
      // as important as the edge itself. Keep lit paper from clipping.
      float reserve=solid*(1.-.6*district.y)*(1.-.85*miniature.x);
      float cut=(.31*unlit+.26*recess)*(1.-.6*stroke);
      float burnish=daylight*(.064+.248*stroke)*activePigment*(1.-.55*upward);
      vec3 tone=vec3(1.)+burnish*vec3(1.07,1.01,.817)-cut*vec3(1.05,.94,.86);
      wash*=mix(vec3(1.),tone,reserve);
    }
    wash = scatter(wash,world,normal,depth,figure,local,value);
    if(hollow>.001)wash+=underhill(world,normal,figure,value,local)*shadeAtContact;
    if(district.x>.001&&depth<82.)wash=lanternWood(wash,world,mat3(eye)*normal,depth,figure,local);
    wash *= shadowOnRoad(world,normal,figure);
    float south=smoothstep(22.,63.,foot.z);
    if(south>.001 && depth<188.) {
      float covered=headland(world,depth,normal,figure);
      wash*=mix(1.,covered,south*(1.-smoothstep(.112,.42,value)));
    }
    float line = clamp(border.x * .72 + border.y * (.39+.65*outside), .0, .94);
    // A small strip of dark ink separates the travelling figure from
    // the hatch of a background branch, even at a long camera distance.
    line = max(line,.617*(1.-figure)*smoothstep(.016,.369,fringe));
    // Pull competing detail back behind the traveller. Take the width
    // from the projected shoulder, fading out for a close portrait.
    float reach=distance(eye[3].xyz,foot);
    if(figure<.1 && depth>reach+.32 && reach>2.9 && depth<47. && air<.1){
      vec2 d=texel*optics.w*clamp(14./reach,1.47,3.3);
      vec2 turn=vec2(-d.x,d.y);
      float body=1.-.25*(textureLod(palette,coord+d,.0).a+textureLod(palette,coord-d,.0).a+
                         textureLod(palette,coord+turn,.0).a+textureLod(palette,coord-turn,.0).a);
      line=max(line,.57*smoothstep(.056,.469,body)*smoothstep(2.9,5.4,reach));
    }
    line *= mix(1., .68, smoothstep(50.,125.,depth));
    wash = mix(wash, vec3(.0018,.0015,.001), line);
    if(figure>.001) wash += edgeLight(delta,depth,z,normal,ink,pool)*figure*ground;

    // On the east stair a patch of warm stone receives the reflected
    // light from the break in the cliff. Keep the shadow within the
    // portal cool and taper to zero on the adjacent landing.
    if(foot.x>37. && foot.x<95. && depth<24.) {
      float bank=smoothstep(62.6,64.5,world.x)*(1.-smoothstep(67.45,69.14,world.x));
      bank*=smoothstep(-130.91,-129.76,world.z)*(1.-smoothstep(-129.18,-127.94,world.z));
      float face=1.-smoothstep(-1.32,.79,world.y);
      float hill=bank*face*(1.-.78*figure)*(1.-smoothstep(16.5,23.9,depth));
      float exposed=smoothstep(-.5,.59,(mat3(eye)*normal).y);
      vec3 clay=mix(wash,lightness(wash)*vec3(1.62,.97,.629),.79);
      wash=mix(wash,clay,hill*(.533+.412*exposed));
    }

    // The armillary is viewed through a close lens. Keep the engraved
    // lines in the plane of focus, with a small circle of confusion on
    // the far garden and on anything crossing very close to the eye.
    if (miniature.x>.0001) {
      float defocus = abs(1.-z*miniature.y);
      float softness = smoothstep(.20,.64,defocus)*miniature.x;
      if (softness>.008) {
        vec2 arm = vec2(.718,.696) * min(14.,4.27/(720.*texel.y)) * softness;
        mat2 turn = mat2(-.737369,.675490,-.675490,-.737369);
        vec3 softened = wash*.87;
        float amount = .87;
        for (int k=0;k<13;k++) {
          arm = turn * arm;
          float radius = sqrt((float(k)+.3)/13.);
          vec2 at = p+arm*radius*texel;
          float oz = eyeDepth(texture2D(relief,at).x) + infinity;
          vec3 dye = texture2D(palette,at).rgb;
          float weight = .74+.81*lightness(dye);
          weight *= 1. - smoothstep(.13,.45,oz/z-1.);
          softened += dye*weight;
          amount += weight;
        }
        wash = mix(wash,softened/amount,softness*.88);
      }
      wash *= mix(1.,.45,miniature.x*smoothstep(.52,.94,1.-z*miniature.y));
    }

    // A portrait leaves the strongest plate impression for the sitter.
    // Keep the texture of the forest and court, but lower their contrast
    // several metres behind the subject. The effect rolls off on movement.
    if (sitter.x>.001) {
      float rear = smoothstep(1.28,2.79,depth/sitter.y);
      float recess = sitter.x*rear*(1.-.87*figure);
      float metal = smoothstep(.14,.46,wash.r)*smoothstep(.029,.206,wash.r-wash.b);
      float portrait = sitter.x*figure*(1.-rear);
      vec3 broad = mix(wash,pool,.161);
      vec3 distant = mix(broad,lightness(broad)*vec3(.721,.923,1.01),.217);
      wash = mix(wash,distant*vec3(.512,.545,.619),recess);
      wash *= 1.+portrait*(.209+metal*.134);
    }

    vec3 colour = sRGBTransferOETF(vec4(wash, 1.)).rgb;
    float density = lightness(colour);
    float tooth = texelFetch(paper, ivec2(gl_FragCoord.xy) & 511, 0).b - .5;
    float grain = texture2D(paper, gl_FragCoord.xy * .00043).a - .5;
    vec2 q = coord * 2. - 1.;
    float corner = smoothstep(.24, 1.96, dot(q,q));
    colour = mix(vec3(density), colour, 1.03);
    // Retain strokes below the press threshold, particularly in
    // dark stone. Smooth the toe to avoid quantising the deepest ink.
    vec3 low = clamp(colour,0.,.178);
    colour = (2.68*low*low+max(colour-.178,.0))*vec3(.924,.914,.919);
    // Deepen the broad middle shadow without plugging up the fine
    // stipple at the toe. Scale the three colour separations together.
    float body=lightness(colour);
    float lift=smoothstep(.082,.247,body);
    colour*=mix(.773,1.13,lift)*(1.-.087*smoothstep(.41,.76,body));
    colour *= mix(1.,.81,corner);
    colour += vec3(.175,.173,.173);
    // Above the cloud line the valley takes a deeper impression. Leave
    // the highest points of the engraved lead and the amber lights clear.
    if (air>.001) {
      vec3 high = max(vec3(0.),colour-.174) * vec3(1.146,1.132,1.109);
      high += vec3(.083,.081,.078);
      high *= 1.-corner*.21;
      colour = mix(colour,high,air*(1.-.89*south));
    }
    vec3 dye=max(vec3(.0),colour-vec3(.175,.173,.173));
    float cover=smoothstep(.008,.187,lightness(dye));
    float high=smoothstep(.124,.35,max(dye.r,max(dye.g,dye.b)));
    vec3 sheet=vec3(.173,.172,.172)+dye*(.899+.095*cover+.057*high);
    sheet+=vec3(.003,.003,.004)*cover;
    // Increase separation across each narrow cut. Keep unmarked areas
    // quiet, including the open sky and the interiors of archways.
    float pigment = lightness(dye);
    float lit = max(dye.r,max(dye.g,dye.b));
    // Leave ink in the hollows without breaking adjacent planes up into
    // black and white grit. Keep the extra bite for the rider's outline.
    float detail=mix(.692,.844,figure);
    float gain = mix(.831,1.169,smoothstep(.007,.121,pigment));
    float distanceInk = smoothstep(14.,78.,depth)*(1.-figure);
    gain *= 1.+(.603-.194*district.y-.195*distanceInk)*local*detail;
    gain = mix(gain,1.,smoothstep(.257,.589,lit));
    // Dry-brush the faintest marks back out of shadow, in proportion
    // to the exposed colour of the stroke. Leave unmarked black intact.
    float accent = smoothstep(.068,.56,local)*(1.-smoothstep(.062,.238,lit));
    gain += (.587+.278*district.z)*accent*(1.-.51*distanceInk);
    // Keep the limestone of the city stairs behind the figure.
    float up = smoothstep(.664,.93,(mat3(eye)*normal).y);
    gain *= 1.-.19*district.y*up*(1.-figure);
    vec3 reliefDye=dye*gain;
    if(figure>.001)reliefDye=silhouette(reliefDye,world,normal,depth,ink,local,fringe,figure);
    vec3 struck = vec3(.171,.169,.169) + reliefDye;
    sheet = mix(sheet,struck,ground);
    vec3 old=colour+(.42+min(.56,density))*(.052*tooth+.012*grain);
    sheet+=(.28+min(.68,density))*(.061*tooth+.016*grain);
    colour=mix(old,sheet,inkImpression);
    // Printed grain has clusters, bare fibres and occasional dry skips.
    // Give it a second scale, below the outline width. A paper coordinate
    // is stable under animation and symmetric about the page centre.
    vec2 paperPoint=(coord-.5)/texel/optics.w;
    vec2 nap=texture2D(paper,paperPoint*.00118).ba-.5;
    float toothLight=(.038+.059*cover)*nap.x+.023*nap.y;
    colour+=vec3(1.01,.975,.946)*(toothLight*(.36+.64*ground)*inkImpression);
    // Keep the far plate quiet behind the figure. Let warmer highlights
    // in the foreground carry the large forms instead of extra outlines.
    vec3 inkBase=vec3(.169,.166,.165);
    vec3 overprint=max(vec3(0.),colour-inkBase);
    float pigmentLevel=lightness(overprint);
    float shoulder=smoothstep(.044,.279,pigmentLevel);
    float strength=mix(1.04,1.057,shoulder);
    strength=mix(strength,1.,smoothstep(.297,.62,pigmentLevel));
    colour+=overprint*(strength-1.)*solid;
    // The print has a broken edge where the plate rises towards the
    // light. Build pressure out of wider marks on the paper instead of
    // colouring each dark line as a highlight.
    float abrasion=clamp((.28+.52*cover)*local,-.18,.31);
    vec3 lifted=vec3(.076,.072,.051)*abrasion;
    colour+=lifted*solid*(1.-.57*figure)*(1.-.81*distanceInk);
    // Reserve the brightest flecks for the places where gilding
    // or vermilion breaks through. The surrounding moss stays dark.
    if(district.x>.01) {
      float forest=district.x*(1.-smoothstep(31.,53.,-world.z))*(1.-smoothstep(6.,16.,world.z))*ground;
      float colourInk=smoothstep(.076,.193,colour.r-colour.g);
      float flare=smoothstep(.173,.686,pigmentLevel);
      vec3 cap=max(colour-inkBase,vec3(0.));
      colour-=cap*forest*(.033+.19*flare)*(1.-.817*colourInk);
      // Keep the valley of bare soot between the trunks clear. The
      // smallest grooves retain their colour as the air thickens.
      float soot=1.-smoothstep(.007,.082,pigmentLevel);
      colour=mix(colour,vec3(.17,.168,.166)+cap*.751,forest*soot*.779);
      float lip=smoothstep(.099,.238,colour.r-colour.g);
      colour+=vec3(.023,.012,.006)*forest*lip*(1.-.742*flare);
    }
    if(south>.001) {
      colour=mix(colour,moorInk(colour,depth,local,figure),south);
      colour=willowLight(colour,world,mat3(eye)*normal,depth,figure,local);
    }
    if (foot.z>-11. && foot.z<93.)
      colour=thornLight(colour,world,mat3(eye)*normal,depth,figure,local);
    else if(foot.z<-83. && foot.z>-157. && abs(foot.x+50.)<37.)
      colour=millLight(colour,world,mat3(eye)*normal,figure,local);
    if (miniature.z>.001) {
      // Dark lacquer under the chased metal. Leave the glass and the
      // fine wire of the remembered road enough light to catch the eye.
      float moss = smoothstep(.014,.163,colour.g-colour.b)
                 * (1.-smoothstep(.017,.171,colour.r-colour.g));
      vec3 gilded=max(colour-.169,vec3(0.))*vec3(1.041,1.002,.986);
      gilded*=1.-.113*moss;
      gilded+=vec3(.078,.065,.055);
      colour=mix(colour,gilded,miniature.z);
    }
    colour *= 1.-miniature.x*corner*.22;
    colour *= shade;
    if (closure > .0001) {
      // A lid closes from both edges. Keep the last slit just above the
      // centre line, with a thin stroke of worn bronze at its boundary.
      float a = abs(q.y - .08) + (.53 * q.x*q.x + .006 * grain) * closure;
      float edge = mix(1.27,-.07,closure);
      float outside = smoothstep(edge-.043,edge+.029,a);
      vec3 black = vec3(.154,.147,.146) + .022 * tooth;
      float gilt = exp(-abs(a-edge)*338.) * (.89 + tooth*.58);
      colour = mix(colour,black,outside) + gilt * vec3(.51,.29,.095);
    }
    gl_FragColor = vec4(colour, figure>.071 ? 1. : mark(depth));
  }
`

export function makePrint(renderer, camera, paper, inkImpression = null) {
  const target = new THREE.WebGLRenderTarget(4, 4, {
    colorSpace: THREE.SRGBColorSpace,
    type: THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(4, 4, camera.reversedDepth ? THREE.FloatType : THREE.UnsignedIntType),
    generateMipmaps: false,
    stencilBuffer: false,
  })
  target.texture.name = 'Hand colour'
  target.depthTexture.name = 'Cut edges'
  const screen = new THREE.Scene()
  const lens = projectDepth(new THREE.OrthographicCamera(-1,1,1,-1,0,1),renderer)
  const tri = new THREE.BufferGeometry()
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3))
  const sitter = camera.userData.sitter = new THREE.Vector2(0,1)
  const miniature = camera.userData.tableLens = new THREE.Vector3()
  const pass = new THREE.ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: {
      inkImpression: inkImpression || { value:0 },
      palette: { value: target.texture },
      relief: { value: target.depthTexture },
      paper: { value: paper },
      texel: { value: new THREE.Vector2(.25, .25) },
      optics: { value: new THREE.Vector4(1,1,.055,1) },
      shift: { value: new THREE.Vector2() },
      key: { value: new THREE.Vector3(-.6,.8,0) },
      eye: { value: camera.matrixWorld },
      foot: { value: new THREE.Vector3() },
      vigil: { value: new THREE.Vector4(154,14.18,185.4,1) },
      district: { value: new THREE.Vector4() },
      infinity: { value: camera.near/(camera.far-camera.near) },
      shade: { value: 1 },
      closure: { value: 0 },
      weatherTime: { value: 0 },
      air: { value: 0 },
      miniature: { value: miniature },
      sitter: { value: sitter },
    },
    depthTest: false, depthWrite: false, toneMapped: false,
  })
  // Resolve after the pressure and depth cuts, while the individual
  // supersamples of the finest lines are still available.
  const registration=makeRegistration(vertexShader,pass.uniforms)
  const sheet = new THREE.Mesh(tri, pass)
  const haze = makeAirPlate(vertexShader,pass.uniforms)
  const footprint = makeContact(renderer,pass.uniforms)
  let firstContact = true, lightMode = false
  const cavern = makeCavern(pass.uniforms)
  sheet.frustumCulled = false
  screen.add(sheet)
  return {
    target,
    compile() {
      sheet.material = registration.material
      renderer.compile(screen,lens)
      sheet.material = haze.material
      renderer.compile(screen,lens)
      sheet.material = pass
      renderer.compile(screen,lens)
    },
    get history(){return !lightMode && !!registration.page},
    resize(width, height, sampling=1, tier='High') {
      haze.resize(width,height)
      width *= sampling
      height *= sampling
      // Light can write directly to the drawing buffer. Shrinking both
      // previous-frame targets frees their storage after a preset change.
      lightMode = tier==='Light' && sampling===1
      if (lightMode) registration.resize(4,4,1)
      else registration.resize(width,height,sampling)
      target.setSize(width, height)
      pass.uniforms.texel.value.set(1 / width, 1 / height)
      pass.uniforms.optics.value.w = sampling
    },
    draw(scene, amount = 1, closure = 0, air = 0) {
      pass.uniforms.shade.value = amount
      pass.uniforms.closure.value = closure
      pass.uniforms.air.value = air
      pass.uniforms.infinity.value = camera.near/(camera.far-camera.near)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const u = pass.uniforms
      const matrix = camera.projectionMatrix.elements
      u.optics.value.set(1/matrix[0],1/matrix[5],camera.near*(1+u.infinity.value),u.optics.value.w)
      u.shift.value.set(matrix[8],matrix[9])
      const light = plateLights.get(scene)
      if (light) {
        u.key.value.copy(light.key).transformDirection(camera.matrixWorldInverse)
        u.foot.value.copy(light.foot)
        u.weatherTime.value = light.time
        const wick = scene.userData.southernLamps?.willow
        if (wick) u.vigil.value.set(wick.position.x,wick.position.y,wick.position.z,wick.scale)
        u.district.value.copy(light.district)
      }
      if (firstContact && light) {
        firstContact = false
        // The mare starts well beyond the traveller's contact plate.
        // Exercise her real morph textures in this depth pass while the
        // title is visible. The first step towards Rowan should never be
        // the first draw of her mane, saddle or coat from below.
        const mare = scene.getObjectByName('Rowan, the bay mare')
        if (mare?.visible && mare.position.distanceToSquared(light.foot) >= 32) {
          footprint.draw(scene,{foot:mare.position,contact:1,key:light.key})
        }
      }
      footprint.draw(scene,light)
      cavern.update(scene,light)
      if (haze.prepare(light)) {
        renderer.setRenderTarget(haze.band)
        sheet.material = haze.material
        renderer.render(screen,lens)
        sheet.material = pass
      }
      const page = lightMode ? null : registration.page
      renderer.setRenderTarget(page)
      renderer.render(screen, lens)
      if(page) {
        renderer.setRenderTarget(null)
        registration.bind(camera)
        sheet.material = registration.material
        renderer.render(screen, lens)
        sheet.material = pass
      }
    },
    dispose() {
      target.dispose()
      tri.dispose()
      pass.dispose()
      haze.dispose()
      footprint.dispose()
      cavern.dispose()
      registration.dispose()
    },
  }
}
