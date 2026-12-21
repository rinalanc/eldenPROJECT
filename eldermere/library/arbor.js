import { leafFrame, miniature } from './harvest.js'
import { illumination } from './illumination.js'

export function mountArbor({renderer,library}) {
  const frame=leafFrame(library)
  const geometry=miniature(frame)
  const light=illumination(renderer,library,frame,geometry)
  return {
    counts:geometry.counts,
    update(dt,t,state) {
      // Anchor the tree to the turn of the page. Folding the page back
      // draws the illustration into the paper, in reverse growth order.
      const age=state.active ? state.turnage : -1
      const season=Math.max(0,Math.min(1,(age-4.98)/1.82))
      const gold=season*season*(3-2*season)
      light.update(age,t,gold,.05*Math.sin(gold*Math.PI)**4)
    },
    reset(){light.update(-1,0)}
  }
}
