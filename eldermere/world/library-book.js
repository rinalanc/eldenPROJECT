import * as THREE from 'three';
import {PI,smooth,clamp} from './land.js';
import {desk} from './library-route.js';

const cols=40,rows=38,stride=cols+1;
const bone=0xf5e6c3;

function paperGroup(tex,ink,top) {
  let map;
  if(tex) {
    // Each face uses a full normalized UV square. The margin artwork
    // shares one image while the right leaf can receive a second drawing.
    map=tex.clone();
    map.offset.x=.5;
    map.repeat.x=top ? .5 : -.5;
    map.needsUpdate=true;
  }
  return ink({kind:'libraryPaper',map,side:THREE.DoubleSide,color:bone,hatch:.645});
}

function leafGeometry() {
  const g=new THREE.BufferGeometry(),n=stride*(rows+1);
  const uv=new Float32Array(n*2),pos=new Float32Array(n*3),index=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
    const a=j*stride+i,b=a+stride;
    uv[2*a]=i/cols;uv[2*a+1]=j/rows;
    if(i<cols&&j<rows)index.push(a,a+1,b,b,a+1,b+1);
  }
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setIndex(index);
  return g;
}

// V runs away from the reader up the rising lectern. The gutter flattens
// into a low arch that leaves a visible air gap above the gilded edges.
export function bookPoint(u,v) {
  const f=Math.abs(u),lift=.043*(1-Math.exp(-f*15))+.038*Math.sin(PI*f);
  const x=(v-.5)*1.012+.007*Math.sin(PI*f)*Math.sin(v*5+.17);
  const y=.213*(v-.5)+lift+.009*Math.sin(PI*v)*Math.cos(4*f)+.015*f**7*Math.sin(5*v+.491);
  return [x,y,.73*u];
}

function leafPoint(u,v,turn,cover) {
  const curl=Math.sin(PI*turn);
  let [x,y,z]=bookPoint(u,v);
  if(cover) {
    // The lifted corner leads the sheet, then the spine transmits the
    // crease from the reader's thumb to the far edge. Keep the physical
    // width of the leaf by advancing along its curved cross-section.
    const a=PI*turn+curl*(.439-.665*v-.541*u);
    const r=.73*u*(1-.146*curl*curl);
    y+=.009+Math.sin(a)*r*(1+.173*curl);
    z=Math.cos(a)*r;
    x+=.096*curl*u*(1-v)**2;
    y+=.074*curl*u*(.5+.5*Math.cos(5.64*v-6.18*turn));
  }
  return [x,y,z];
}

function posePaper(g,side,turn=0,cover=false) {
  const p=g.getAttribute('position');
  for(let j=0;j<=rows;j++){
    const v=j/rows;
    for(let i=0;i<=cols;i++) {
      const u=i/cols;
      const [x,y,z]=leafPoint(side*u,v,turn,cover);
      p.setXYZ(j*stride+i,x,y,z);
    }
  }
  p.needsUpdate=true;
  g.computeVertexNormals();g.computeBoundingSphere();
}

export function makeManuscript({ink,root,atlas,track}) {
  const book=new THREE.Group();
  book.name='The last volume of the Long Library';
  book.position.set(desk.x,desk.y,desk.z);
  root.add(book);
  const leftInk=paperGroup(atlas?.manuscript,ink,false),rightInk=paperGroup(atlas?.manuscript,ink,true);
  function leaf(label,side,brush,cover=false) {
    const g=leafGeometry();
    posePaper(g,side,0,cover);
    const m=new THREE.Mesh(g,brush);
    m.name=label;
    m.castShadow=!cover;
    m.receiveShadow=true;
    book.add(m);track(m);
    return m;
  }
  book.left=leaf('The illuminator’s hand',-1,leftInk);
  const page=book.right=leaf('The living tree',1,rightInk);
  const over=book.over=leaf('The turning leaf',1,leftInk,true);
  let old=0;
  function update(turnage) {
    const u=smooth(.52,2.11,turnage);
    if(old===u)return;
    posePaper(over.geometry,1,u,true);old=u;
  }

  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  function read(u,v,target,normal,cover) {
    const sx=clamp(u)*cols,sy=clamp(v)*rows;
    const i=Math.min(cols-1,Math.floor(sx)),j=Math.min(rows-1,Math.floor(sy));
    const f=sx-i,h=sy-j,s=j*stride+i,t=s+stride;
    const p=page.geometry.attributes.position;
    function assign(vec,index) {
      if(cover===undefined)return vec.fromBufferAttribute(p,index);
      return vec.set(...leafPoint((index%stride)/cols,Math.floor(index/stride)/rows,cover,true));
    }
    page.updateWorldMatrix(true,false);
    if(f+h<=1) {
      assign(a,s);
      assign(b,s+1);
      assign(c,t);
    } else {
      assign(a,t+1);
      assign(b,t);
      assign(c,s+1);
    }
    b.sub(a);c.sub(a);
    if(normal)return target.crossVectors(b,c).transformDirection(page.matrixWorld);
    return target.copy(a).addScaledVector(b,f+h<=1?f:1-f).addScaledVector(c,f+h<=1?h:1-h)
      .applyMatrix4(page.matrixWorld);
  }
  return {
    page,book,update,
    corner:(u,v,out=new THREE.Vector3(),turnage)=>read(u,v,out,false,turnage===undefined?old:smooth(.52,2.11,turnage)),
    leaf:(u,v,out=new THREE.Vector3())=>read(u,v,out,false),
    normal:(u=.5,v=.5,out=new THREE.Vector3())=>read(u,v,out,true)
  };
}
