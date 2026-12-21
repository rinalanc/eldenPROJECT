import * as THREE from 'three'
import { depthRead } from './depth.js'

// Reproject a single raw impression for slow camera motion. Never feed
// the filtered result back into the next frame. A moving character puts
// a notch in the depth on both sheets, so a previous pose cannot follow
// the figure or obscure the material revealed behind a swinging limb.
export const imprint = /* glsl */ `
  float mark(float depth) {
    return clamp((log2(max(depth,.001))+2.)/9.,.003,.967);
  }
`

const fragmentShader = /* glsl */ `
  ${depthRead}
  uniform highp sampler2D relief;
  uniform sampler2D page;
  uniform sampler2D previous;
  uniform vec4 optics;
  uniform vec3 foot;
  // The southern plate is already crosscut by moorInk. Widen the
  // footprint by a fraction of a texel there to keep stone edges apart.
  float stone() { return smoothstep(22.,63.,foot.z); }
  uniform vec2 shift;
  uniform float infinity;
  uniform float amount;
  uniform vec2 texel;
  uniform mat4 reproject;
  varying vec2 coord;
  ${imprint}

  // A narrow reconstruction kernel takes the hard alias off the
  // edges of subpixel grooves. It is separable, with a footprint of
  // four by four supersamples; the four fetches use hardware filtering.
  vec3 stitch(sampler2D plate,vec2 uv) {
    vec2 h=texel*(optics.w>1.5?.596+.037*stone():.127+.026*stone());
    return .25*(textureLod(plate,uv+h,0.).rgb+textureLod(plate,uv-h,0.).rgb+
                textureLod(plate,uv+vec2(h.x,-h.y),0.).rgb+textureLod(plate,uv+vec2(-h.x,h.y),0.).rgb);
  }
  vec3 registerInk(vec4 image) {
    if(amount<.001 || image.a>.956)return image.rgb;
    float depth = optics.z/(eyeDepth(texture2D(relief,coord).x)+infinity);
    float surface = 1.-smoothstep(.003,.018,abs(image.a-mark(depth)));
    if(surface<.001 || depth<.47 || depth>86.)return image.rgb;
    vec3 view=vec3((coord*2.-1.+shift)*optics.xy,-1.)*depth;
    vec4 old=reproject*vec4(view,1.);
    if(old.w<.01)return image.rgb;
    vec2 uv=.5+.5*old.xy/old.w;
    vec2 d=(uv-coord)/(texel*optics.w);
    float speed=dot(d,d);
    // At half a native pixel a new pair of samples already
    // describes the stroke. Fade out before it sweeps farther.
    float motion=smoothstep(.0003,.036,speed)*(1.-smoothstep(.141,.462,speed));
    if(optics.w<1.5)motion*=.91;
    if(motion<.001 || max(abs(uv.x-.5),abs(uv.y-.5))>.499)return image.rgb;
    vec4 under=textureLod(previous,uv,0.);
    float clear=1.-smoothstep(.0039,.0173,abs(under.a-mark(old.w)));
    vec3 delta=stitch(previous,uv)-image.rgb;
    float change=max(abs(delta.r),max(abs(delta.g),abs(delta.b)));
    float detail=1.-smoothstep(.241,.482,change);
    return image.rgb+delta*(amount*surface*motion*clear*detail);
  }

  // Preserve the strip of unmarked paper between adjoining cuts at
  // delivery resolution. Tighten only the exposed ink. Never sharpen
  // across colour channels or carve below the black of the paper.
  uniform float impression;
  float pigment(vec3 c) { return dot(c,vec3(.292,.585,.123)); }
  vec3 pressure(vec3 c,float tag) {
    vec2 h=texel*optics.w*.974;
    vec3 around=textureLod(page,coord+vec2(h.x,0.),0.).rgb
              +textureLod(page,coord-vec2(h.x,0.),0.).rgb
              +textureLod(page,coord+vec2(0.,h.y),0.).rgb
              +textureLod(page,coord-vec2(0.,h.y),0.).rgb;
    vec3 ground=vec3(.169,.168,.168);
    vec3 exposed=c-ground;
    float body=pigment(exposed);
    float contrast=body-pigment(.25*around-ground);
    float signal=smoothstep(.002,.071,body);
    float deep=1.-smoothstep(.041,.287,body);
    float fig=smoothstep(.968,.999,tag);
    float full=smoothstep(.27,.56,body);
    float dry=.173+.834*smoothstep(-.012,.107,body);
    float influence=(optics.w<1.5?.58:1.)*(1.-full)*impression;
    float curl=clamp(contrast,-.138,.157);
    float stroke=mix(.152,.043,stone()*(1.-fig));
    float gain=mix(.94,1.,signal)+curl*(stroke+.178*fig)/max(.043,body);
    gain*=mix(1.,dry,fig*deep*.864);
    float red=smoothstep(.028,.249,c.r-c.g);
    gain=mix(gain,1.,red*(1.-fig)*.39);
    return mix(c,ground+max(exposed*clamp(gain,.067,1.462),vec3(-.006)),influence);
  }

  void main() {
    vec4 here=vec4(stitch(page,coord),texture2D(page,coord).a);
    gl_FragColor=vec4(pressure(registerInk(here),here.a),1.);
  }
`

export function makeRegistration(vertexShader,uniforms) {
  const {optics,shift,relief,infinity,texel}=uniforms
  const pages=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}))
  const old=new THREE.Matrix4()
  const u={optics,shift,relief,infinity,texel,foot:uniforms.foot,page:{value:null},previous:{value:null},
    impression:{value:0},amount:{value:0},reproject:{value:new THREE.Matrix4()}}
  const material=new THREE.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:u,
    depthTest:false,depthWrite:false,toneMapped:false
  })
  let ready=false, enabled=false
  return {
    material,
    get page(){return enabled ? pages[0] : null},
    resize(w,h,sampling) {
      enabled=sampling===2 || w*h<=3690000
      for(const p of pages)p.setSize(enabled?w:4,enabled?h:4)
      ready=false
    },
    bind(camera) {
      const ok=uniforms.inkImpression.value>.53 && uniforms.shade.value>.998 &&
        uniforms.closure.value<.001 && uniforms.miniature.value.x<.001
      u.impression.value=ok ? uniforms.inkImpression.value : 0
      u.amount.value=ok&&ready ? .456 : 0
      u.page.value=pages[0].texture
      u.previous.value=ready?pages[1].texture:pages[0].texture
      u.reproject.value.multiplyMatrices(old,camera.matrixWorld)
      old.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      ready=ok
      pages.reverse()
    },
    dispose(){
      material.dispose()
      for(const p of pages)p.dispose()
    }
  }
}
