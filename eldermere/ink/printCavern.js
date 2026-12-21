import * as THREE from 'three'

// The clusters of quartz already mark the ground with little coloured
// pools. Gather the centre of each pool and its strength from the cut
// surface. Bake the combined incident directions only once, just before
// entering the hollow, so the rider can turn in the reflected light.
function minerals(scene) {
  const w=128, h=192
  const field=new Float32Array(w*h*4)
  const bytes=new Uint8Array(field.length)
  const quartz=scene.getObjectByName('Prismatic light')
  const {position:p,uv}=quartz?.geometry.attributes || {}
  function deposit(x,z,amplitude) {
    const cx=(x-38)*4-.5, cy=(z+186)*4-.5
    for(let j=Math.max(0,Math.ceil(cy-27));j<=Math.min(h-1,cy+27);j++) {
      for(let i=Math.max(0,Math.ceil(cx-27));i<=Math.min(w-1,cx+27);i++) {
        const dx=(cx-i)*.25, dz=(cy-j)*.25, d=dx*dx+dz*dz
        if(d>45)continue
        const k=(j*w+i)*4
        const weight=amplitude*(1-d/45)**2/(1+.31*d)
        const dir=weight/Math.sqrt(d+.81)
        field[k]+=dx*dir
        field[k+1]+=.9*dir
        field[k+2]+=dz*dir
        field[k+3]+=weight
      }
    }
  }
  let first=0
  for(let i=0;i<(uv?.count||0);i++) {
    if(uv.getX(i)===0 && uv.getY(i)===0)first=i
    if(uv.getX(i)!==1 || uv.getY(i)!==1)continue
    const x=.5*(p.getX(first)+p.getX(i))
    const z=.5*(p.getZ(first)+p.getZ(i))
    deposit(x,z,.44+.43*(x-p.getX(first)))
  }
  for(let k=0;k<field.length;k+=4) {
    const weight=field[k+3], scale=127/(weight+.001)
    for(let j=0;j<3;j++)bytes[k+j]=Math.round(128+scale*field[k+j])
    bytes[k+3]=Math.round(255*weight/(.54+weight))
  }
  const atlas=new THREE.DataTexture(bytes,w,h)
  atlas.name='Light of the sea-green quartz'
  atlas.magFilter=atlas.minFilter=THREE.LinearFilter
  atlas.needsUpdate=true
  return atlas
}

export function makeCavern(uniforms) {
  const field=uniforms.quartz={value:null}
  const weight=uniforms.hollow={value:0}
  return {
    update(scene,light) {
      weight.value=light?.hollow || 0
      if(weight.value>.001 && !field.value)field.value=minerals(scene)
    },
    dispose(){field.value?.dispose()}
  }
}

export const cavernLight = /* glsl */ `
  uniform sampler2D quartz;
  uniform float hollow;
  float sconce(vec3 toLamp,vec3 n) {
    float d2=dot(toLamp,toLamp);
    float turn=max(.0,dot(n,toLamp)*inversesqrt(.01+d2));
    return (.126+.874*turn)*(1.-smoothstep(12.,44.,d2))/(1.+.184*d2);
  }
  vec3 underhill(vec3 world,vec3 normal,float figure,float value,float line) {
    if(hollow<.001 || world.y>5.)return vec3(0.);
    vec3 n=mat3(eye)*normal;
    vec2 uv=(world.xz-vec2(38.,-186.))/vec2(32.,48.);
    vec4 field=textureLod(quartz,uv,0.);
    vec3 incident=field.xyz*2.-1.;
    float height=max(.0,world.y+1.96);
    incident.y*=1.-height*1.49;
    float facing=max(.0,dot(n,incident));
    float lift=(.31+.796*facing)/(1.+.41*height*height);
    float limit = max(abs(uv.x-.5),abs(uv.y-.5));
    float gleam=field.a*lift*(1.-smoothstep(1.6,5.8,height))*(1.-smoothstep(.41,.493,limit));
    float fleck=textureLod(paper,world.xz*vec2(.0371,.0187),0.).a;
    vec3 mineral=vec3(.092,.301,.253)*gleam*(.48+.97*fleck);

    // The lamps flank the vault door. Their two grazing reflections
    // travel over the sleeves and the edges of the saddle independently.
    vec3 gate=vec3(63.864,.2,-163.)-world;
    vec3 wing=vec3(.0,.0,2.701);
    float pair=sconce(gate+wing,n)+sconce(gate-wing,n);
    float glancing = 1.-smoothstep(.19,.86,normal.z);
    vec3 candle=vec3(.372,.151,.041)*pair*(.209+(1.84+2.93*glancing)*figure);
    float cut=smoothstep(-.093,.387,line);
    float dry=smoothstep(.00016,.0073-.0038*figure,value)*(.071+.826*cut);
    float glare=1.-smoothstep(.047,.32,value);
    return (mineral+candle)*hollow*dry*glare;
  }
`
