import {noise} from '../land.js'
import {glaze} from '../carve.js'
import {ease,lerp} from './chart.js'

// Join the clay, shade, and exposed shoulder of the two fields across
// the old border at z = 16. Use world coordinates for both mesh pitches.
export function earthenPass(x,z,colour,light) {
  const side=Math.abs(x)
  if(side>25||z<6.9||z>45)return [colour,light]
  const band=ease(6.9,14.7,z)*ease(45,26,z)*ease(25,12,side)
  if(!band)return [colour,light]
  const wash=noise(.247*x,.274*z,14),f=noise(.77*x,.831*z,21)
  const worm=noise(.56*x,.13*z,34)
  const margin=side+.83*(wash-.53)+.71*(f-.5)
  const bank=ease(1.8,3.82,margin)
  const seam=.11*ease(.64,.39,Math.abs(side-1.24))
  const path=glaze(0x745038,0xbe8c58,.343*wash+.48*worm+.148*f)
  const shale=glaze(0x30312a,0x766a57,.33*f+.51*wash)
  const moss=glaze(0x243828,0x72703e,.41*worm+.519*wash)
  const muck=glaze(shale,moss,ease(.21,.81,f*.76+wash*.31))
  const ink=glaze(path,muck,bank)
  const strength=(.579+.243*wash+.227*f+.11*worm-seam)*(1-.194*bank)
  return [glaze(colour,ink,band),lerp(light,strength,band)]
}
