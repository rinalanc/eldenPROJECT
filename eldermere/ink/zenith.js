// Above the painted horizon a cylindrical cloud plate runs out of paper.
// Print the vault on a second page projected through the nadir. The
// overhead meridian has no seam and the strokes turn with the bank.
export const zenith = /* glsl */ `
  vec3 highEngraving(vec3 colour,vec3 ray) {
    if(ray.y<.465)return colour;
    vec2 p=ray.xz/(1.+ray.y);
    vec2 wind=p+vec2(.00094,-.00012)*clockTime;
    float curl=grain(wind*15.79+3.56);
    float silt=grain(wind*38.63+vec2(2.06*curl,.7*curl));
    float dust=grain(144.27*wind+1.13);
    float chips=grain(413.63*wind+3.713);
    float fillet=.026*curl+.014*silt+.0054*dust+.002*chips;
    float tide=wind.y+.065*wind.x-.049*sin(6.14*wind.x+.31);
    vec2 atlas=vec2(1.69*wind.x+.096+.067*curl+.012*silt,.627-1.04*tide+fillet);
    vec4 nimbus=cylinderSample(rolls,atlas*vec2(.15915494,1.01859)+vec2(.0,.07917));
    float area=smoothstep(.17,.83,nimbus.r+.176*silt+.137*dust)*(1.-smoothstep(.784,.89,atlas.y));
    float coat=etch((tide-.017*nimbus.b+.122*fillet)*149.,clamp(.437+.243*curl+.286*dust,.172,.79));
    float band=tide-.264-.23*wind.x-.069*curl+.023*silt;
    float trail=exp(-83.*band*band);
    float wash=clamp(.468+.537*curl+.343*silt+.202*dust+.118*chips,.063,.968)*(.37+.63*coat);
    vec3 deep=vec3(.0022,.0031,.0058)+vault*(.031+.21*wash);
    vec3 plume=(vault*.26+scud*.039)*wash*trail;
    vec3 air=deep+plume;
    vec2 speck=p*26.24;
    float pixel=max(.0012,.72*(length(dFdx(speck))+length(dFdy(speck))));
    // This is the same sky revealed by the mended moon. Keep its star
    // positions fixed as the cold light slowly comes up behind the cloud.
    float stars=nightDust(speck,8.369,pixel)+.19*nightDust(speck*2.39,.169,pixel*2.39);
    air+=vec3(.837,.72,.514)*stars*(.29+.63*trail);
    float lit=clamp(.641*nimbus.g+.28*nimbus.a+.186*curl+.12*dust+.09*chips,0.,1.);
    vec3 bank=vec3(.0016,.0017,.0022)+vault*(.023+.064*wash)+scud*(.052+.151*coat)*lit;
    air=mix(air,bank,.92*area);
    float cloak=smoothstep(.468,.791,ray.y+fillet+.047*curl+.032*area);
    return mix(colour,air,cloak);
  }
`
