// The graver leaves pigment in the exposed part of a groove. When the camera
// approaches, a narrow new cut opens halfway between each pair. The neighbours
// give up exactly its width, so changing distance never changes the wash.
export const burin = /* glsl */ `
  float cutAtScale(float axis, float width, float rate, float slip, float coarsest, float bed) {
    // A vector length gives the same density on a turning wrist as on a
    // horizontal bed joint. L1 widths thicken and thin at each diagonal.
    float pixel = max(.000002, length(vec2(dFdx(bed), dFdy(bed))));
    float level = clamp(log2(rate/(inkPitch*pixel)), coarsest, 11.);
    float spacing = exp2(floor(level));
    float grow = .5*smoothstep(.01,.99,fract(level));
    float openWidth = clamp(width,0.,1.);
    vec2 halfWidth = (.5*openWidth)*vec2(1.-grow, grow);
    // Keep the drift continuous across the change of spacing too.
    float phase = axis*spacing + slip*exp2(-fract(level));
    float dx = abs(fract(phase+.5)-.5);
    vec2 d = vec2(dx,.5-dx);
    float radius = clamp(.602*pixel*spacing,.014,.5);
    // Exact overlap of the pixel footprint with each groove, including
    // the sliver at the far edge of a period on nearly solid highlights.
    vec2 overlap = clamp(d+radius,-halfWidth,halfWidth)
                 - clamp(d-radius,-halfWidth,halfWidth)
                 + max(vec2(0.),d+radius+halfWidth-1.);
    float exposure = dot(overlap,vec2(.5/radius));
    return mix(exposure,openWidth,smoothstep(.373,.719,pixel*exp2(coarsest)));
  }
  float openCut(float axis, float width, float rate, float slip, float coarsest) {
    return cutAtScale(axis,width,rate,slip,coarsest,axis);
  }
  float carve(float axis, float width, float frequency, float slip) {
    return 1.-openCut(axis, width, frequency, slip, 2.);
  }
`
