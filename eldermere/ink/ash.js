import * as THREE from 'three'
import { seeded } from './nib.js'

// The red channel is a soft print of every stone. Green holds the
// direction of the rolled lip. Blue changes the cut between adjoining
// blocks. Alpha marks losses in the faces near the crumbled joints.
export function cityStones(){
  const size=1024, across=16, rows=24
  const bytes=new Uint8Array(4*size*size),rand=seeded(682112)
  const step=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
  const boundary=Float32Array.from({length:rows+1},(_,i)=>i+(i&&i<rows?(rand()-.5)*.421:0))
  const wrap=Float32Array.from({length:128*128},()=>rand()-.5)
  // Interpolate the two horizontal frequencies once. Each vertical
  // step then takes a pair of table reads per layer.
  const dryRub = new Float64Array(size*128), grainRub = new Float64Array(size*128)
  for(let y=0;y<128;y++)for(let x=0;x<size;x++){
    const bx=(x>>4)&127,fx=(x>>2)&127,t=(x&15)/16,w=(x&3)/4,at=y*128
    dryRub[y*size+x]=wrap[at+bx]*(1-t)+wrap[at+((bx+1)&127)]*t
    grainRub[y*size+x]=wrap[at+fx]*(1-w)+wrap[at+((fx+1)&127)]*w
  }
  for(let row=0;row<rows;row++){
    const bottom=boundary[row],top=boundary[row+1]
    const offset=(row%2)*.5+rand()*.19
    const blocks=Array.from({length:across},(_,k)=>({
      x:k+offset+.41*(rand()-.5),seed:rand(),bevel:.062+.121*rand(),loss:.44+.56*rand()
    }))
    for(let j=Math.ceil(bottom*size/rows);j<Math.ceil(top*size/rows);j++){
      const y=j*rows/size
      const by=(j>>4)&127,fy=(j>>2)&127,t=(j&15)/16,w=(j&3)/4
      const u0=by*size,u1=((by+1)&127)*size,v0=fy*size,v1=((fy+1)&127)*size
      for(let b=0;b<across;b++){
        const block=blocks[b]
        const x0=block.x,x1=b+1<across?blocks[b+1].x:across+blocks[0].x
        for(let xi=Math.ceil(x0*size/across);xi<Math.ceil(x1*size/across);xi++){
          const i=xi&(size-1),u=xi*across/size,k=(j*size+i)*4
          const north=top-y,south=y-bottom,west=(u-x0)*1.51,east=(x1-u)*1.51
          const rx=Math.min(west,east),ry=Math.min(north,south)
          const grain=rand()-.5
          const broad=dryRub[u0+i]*(1-t)+dryRub[u1+i]*t
          const fine=grainRub[v0+i]*(1-w)+grainRub[v1+i]*w
          const dim=block.loss
          const cut=Math.min(rx,ry,(rx+ry-block.bevel)*.737)
          const edge=cut+grain*.043+fine*.108*dim+broad*.13*dim
          const fill=step(edge,.032,.061)
          const facing=rx<ry?(west<east?-.64:.69):(north<south?1:-1)
          const lip=(1.-step(edge,.064,.128))*fill
          const worn=step(.316-grain*.54-broad*.232-fine*.21,.038,.173)
          bytes[k]=fill*255+.5
          bytes[k+1]=(1+facing*lip)*127.5+.5
          bytes[k+2]=block.seed*255
          bytes[k+3]=255*(1-dim*(1-worn)*(.416+.584*(1-step(edge,.05,.374))))
        }
      }
    }
  }
  const atlas=new THREE.DataTexture(bytes,size,size)
  atlas.name='Cut sandstone and open joints'
  atlas.wrapS=atlas.wrapT=THREE.RepeatWrapping
  atlas.minFilter=THREE.LinearMipmapLinearFilter
  atlas.magFilter=THREE.LinearFilter
  atlas.anisotropy=4
  atlas.generateMipmaps=true
  atlas.needsUpdate=true
  return atlas
}
