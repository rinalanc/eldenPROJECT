// The ink passes, reflections and CPU cullers all inspect a camera *before*
// its first draw. In Three r187 the renderer sets this flag at draw time,
// which is too late for an oblique projection or a precomputed shadow plate.
export function projectDepth(camera,renderer) {
  if(renderer.capabilities.reversedDepthBuffer&&!camera.reversedDepth) {
    camera._reversedDepth=true
    camera.updateProjectionMatrix()
  }
  return camera
}

// The two small orthographic maps address light in a fixed -1..1 cube.
// Restore that cube for the shaders only. Three renders in its native space.
export function shadowBasis(out,eye) {
  out.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  if(eye.reversedDepth) {
    const e=out.elements
    for(let i=2;i<16;i+=4)e[i]=e[i+1]-2*e[i]
  }
}

// In the perspective case preserve the tiny stored values all the way to
// reconstruction. Subtracting them from one twice loses the distant detail.
export const depthRead=/* glsl */ `
  #ifdef USE_REVERSED_DEPTH_BUFFER
    float eyeDepth(float z){return z;}
    vec4 eyeDepth(vec4 z){return z;}
    float shadowDepth(float z){return 1.-z;}
  #else
    float eyeDepth(float z){return 1.-z;}
    vec4 eyeDepth(vec4 z){return 1.-z;}
    float shadowDepth(float z){return z;}
  #endif
`
