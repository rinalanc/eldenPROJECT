// Two cisterns share the puddle material. The east fountain alone has
// running water. Its four stone mouths throw the water different distances.
const impact=/* glsl */ `
  vec3 cisternJet(vec2 p) {
    if(abs(p.y)>abs(p.x)){
      if(p.y>0.)return vec3(0.,1.0024,.228);
      return vec3(0.,-.87618,.571);
    }
    if(p.x>0.)return vec3(1.06507,0.,.404);
    return vec3(-.94805,0.,.981);
  }
`

export const fountainVertex=impact

export const moveCrests=/* glsl */ `
  if (uv.x>25.95 && uv.x<35.05 && (uv.x<29.05 || uv.x>31.94)) {
    vec2 centre=wallPosition.xz-vec2(23.33,-223.03);
    vec3 jet=cisternJet(centre);
    vec2 offset=vec2(0.);
    if(uv.x<27.12) {
      // A little lateral drift leaves the stone mouths and the landing
      // points fixed. V tracks the time of flight, not the arc length.
      float gust=sin(inkClock*4.36-uv.y*3.17+jet.z*7.71);
      offset=.0075*gust*sin(3.141593*uv.y)*vec2(jet.y,-jet.x);
    } else if(uv.x<29.05) {
      vec2 radial=vec2(sin(6.283185*(uv.x-28.)),cos(6.283185*(uv.x-28.)));
      float outer=step(.163,length(centre-jet.xy));
      float age=fract(.806*inkClock+jet.z+.5*outer);
      float sourceRadius=mix(.101,.218,outer);
      float ripple=.0057*sin(6.283185*(uv.x-28.)*5.+4.33*age);
      offset=radial*(.041+.388*age-sourceRadius+ripple);
      masonUv.x=28.+age;
    } else if(uv.x<33.05) {
      // Each tiny drop keeps the same clock across all its faces.
      float grain=fract(5.73*(uv.x-32.)+jet.z);
      float angle=6.283185*(uv.x-32.);
      float t=fract(inkClock*(1.663+.741*grain)+4.761*grain+jet.z);
      float heave=4.*t*(1.-t);
      offset=.045*(t*t-.068)*vec2(sin(angle),cos(angle));
      transformed.y+=mix(.039,.074,grain)*heave-.012;
      masonUv.x=32.+t;
    } else {
      // A split crown of foam moves where each stream strikes.
      float swell=sin(inkClock*13.139+jet.z+.002*wallPosition.y);
      float flick=sin(12.56637*(uv.x-34.)+inkClock*23.1);
      transformed.y+=.0118*uv.y*(.682*swell+.357*flick);
    }
    transformed+=transpose(mat3(block))*vec3(offset.x,0.,offset.y);
    wallPosition=(block*vec4(transformed,1.)).xyz;
  }
`

export const fountainInk=impact+/* glsl */ `
  // Intersect the reflected view ray with the stationary solids in
  // each bowl. Return visibility, height and distance across the face.
  // The column and pail are small enough to avoid another scene pass.
  vec3 cisternEcho(vec2 relative,vec2 along,float pitch,float radius,float top) {
    float d=dot(relative,along);
    float side=relative.x*along.y-relative.y*along.x;
    float front=d-sqrt(max(.0,radius*radius-side*side));
    float height=pitch*max(.0,front);
    float arc=1.-smoothstep(radius-.012,radius+.017,abs(side));
    float seen=smoothstep(-.012,.023,front)*(1.-smoothstep(top-.034,top+.052,height));
    return vec3(arc*seen,height,side);
  }

  void drawCistern(vec3 face,inout vec3 tone,inout float alpha) {
    vec3 p=wallPosition;
    vec2 pool=vec2(abs(p.x)-23.33,p.z+223.03);
    vec3 jet=cisternJet(pool);
    vec3 v=normalize(cameraPosition-p);
    vec3 n=normalize(inverseTransformDirection(face,viewMatrix));
    float facing=clamp(dot(n,v),0.,1.);
    vec3 rippleNoise=textureLod(inkPlate,pool*.483+vec2(.027,.004)*inkClock,0.).abr-.5;
    float veil=smoothstep(-.04,.234,rippleNoise.x);
    vec3 green=vec3(.029,.142,.067);
    vec3 straw=vec3(.813,.586,.237);
    vec3 bone=vec3(.71,.681,.427);
    vec3 ink=vec3(.0041,.0064,.0039);
    if(masonUv.x<27.1){
      // Thin vertical slits catch the falling water. The graver skips
      // around the tower's shadow and sometimes picks up a gold thread.
      float u=masonUv.x-26.;
      float t=masonUv.y;
      float mark=6.283185*(t-.741*inkClock+jet.z);
      float swerve=.0121*sin(2.03*mark+6.283185*u)+.0061*rippleNoise.z;
      float groove=hatchLine(u+swerve,.311+.181*veil,.356,.021*sin(mark));
      float fire=smoothstep(.21,.973,sin(2.91*mark+sin(mark)+31.416*u));
      float shadow=smoothstep(.12,.74,facing+.28*rippleNoise.x);
      groove*=.706+.287*smoothstep(.117,.261,fire+.36*veil);
      float splash=smoothstep(.927,1.,t);
      vec3 fibre=mix(green,mix(straw,bone,.377+.5*shadow),.341+fire*.559);
      tone=mix(ink,fibre,groove*(.618+.276*shadow+.198*fire)+.027);
      alpha=.539+.293*groove+.131*splash;
    }else if(masonUv.x<29.1){
      // Keep pieces of the curly crest, broken by little eddies and the
      // shadow of the pillar. The back of a wave catches a warmer rim.
      float age=masonUv.x-28.;
      float rim=1.-smoothstep(.063,.311,abs(masonUv.y-.42-.176*rippleNoise.z));
      float foam=smoothstep(.014,.094,age)*(1.-smoothstep(.313,.991,age));
      vec2 ray=normalize(pool-jet.xy);
      float arc=smoothstep(-.164,.257,.69*rippleNoise.y+.41*rippleNoise.x+
                               .236*ray.y+.126*sin(13.703*ray.x-.78*age+jet.z));
      tone=mix(ink,mix(green,mix(straw,bone,.35),.817*arc),.26+.731*rim);
      alpha=(.067+.894*rim)*foam*(.185+.815*arc);
    }else if(masonUv.x<31.06){
      // Cross-fade two fixed cuts as the viewer circles the barrel.
      // The light on the water turns, the engraved axes stay put.
      vec2 centre=vec2(p.x-sign(p.x)*23.33,p.z+223.03);
      float turn=smoothstep(.511,.884,abs(viewMatrix[2].x));
      vec2 grain=vec2(.227,.569)*centre+vec2(.037,-.009)*inkClock;
      vec3 current=textureLod(inkPlate,grain,0.).arb-.5;
      float eddy=length(pool-jet.xy);
      float impact=step(.0,p.x)*(1.-smoothstep(.039,.51,eddy));
      float pulse=sin(10.83*centre.x+5.63*centre.y-1.64*inkClock);
      float ripple=sin(86.387*eddy-21.51*inkClock);
      float slope=.0027*pulse+.0031*current.z+.0057*rippleNoise.x;
      slope+=impact*(.00417*ripple+.0071*current.y);
      float shine=smoothstep(-.142,.271,.674*current.x+.57*current.y+.541*rippleNoise.x);
      float copper=smoothstep(.011,.448,.33*current.z+.617*rippleNoise.y+.119*pulse);
      float stroke=.121+.318*shine+.113*impact+.113*rippleNoise.z;
      float wet=mix(hatchLine(centre.y+slope,stroke,.342,.083*current.y),
        hatchLine(centre.x+slope,stroke,.342,.083*current.y),turn);
      float gleam=smoothstep(.1,.867,wet)*(.63+.371*shine);
      float edge=1.-smoothstep(1.24,2.029,length(pool));
      float shade=.28+.49*edge+.158*impact;
      vec3 glint=mix(vec3(.047,.164,.071),vec3(.213,.298,.127),copper);
      glint+=straw*(.236*impact+.073*copper+.054*shine);

      float inv=inversesqrt(max(.000001,dot(v.xz,v.xz)));
      vec2 toward=v.xz*inv;
      vec2 across=vec2(-toward.y,toward.x);
      float pitch=abs(v.y)*inv;
      vec2 warped=centre+across*(.073*current.x+.061*rippleNoise.x+.018*current.y+
        .009*pulse+.047*ripple*impact)+toward*2.46*slope;
      if(p.x>0.){
        vec3 foot=cisternEcho(warped,toward,pitch,.603,.481);
        vec3 body=cisternEcho(warped,toward,pitch,.356,2.431);
        float stone=max(foot.x,body.x);
        float lip=1.-smoothstep(.017,.064,abs(foot.y-.373));
        vec3 shadeStone=vec3(.031,.049,.021)+vec3(.248,.141,.059)*copper*(.34+.57*lip);
        glint=mix(glint,shadeStone,stone*(.89-.43*impact));
        float splash=1.-smoothstep(.023,.185,eddy);
        glint+=bone*splash*(.261+.213*shine);
      }else{
        vec2 pail=warped-vec2(.17,.186);
        vec3 bucket=cisternEcho(pail,toward,pitch,.244,.388);
        vec3 cord=cisternEcho(pail,toward,pitch,.017,1.754);
        float band=1.-smoothstep(.012,.037,abs(bucket.y-.323));
        float stave=.64+.213*sin(bucket.z*113.91)+.316*copper;
        vec3 amber=mix(vec3(.318,.064,.019)*stave,vec3(.051,.046,.037),band);
        glint=mix(glint,amber,.941*bucket.x);
        glint=mix(glint,vec3(.267,.127,.037),.776*cord.x*(1.-bucket.x));
        float contact=length(centre-vec2(.17,.186))+.71*slope;
        shade*=.137+.863*smoothstep(.219,.331,contact);
        float waterline=1.-smoothstep(.003,.011,abs(contact-.251));
        glint+=straw*waterline*(.611+1.147*shine);
      }
      tone=ink+glint*shade*(.022+.974*gleam);
      alpha=.961;
    }else{
      float grit=clamp(.352+.52*veil+.227*(1.-facing),.16,1.);
      float dry=masonUv.x<33.1?masonUv.x-32.:.39;
      tone=mix(green,bone,grit)*(.447+grit*.46);
      alpha=(.417+.482*grit)*smoothstep(.013,.178,dry)*(1.-smoothstep(.82,1.,dry));
    }
  }
`
