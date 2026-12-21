import {makeLand} from '../land.js'
import {surveyMoor} from './moor.js'

// The moor blends into the original valley between z=16 and z=44.
// Send both height fields back together so the boundary is sampled once.
const {xs,ts,ys,south:{grid}}=makeLand()
const tiles=surveyMoor(grid)
const transfers=[ys.buffer,grid.heights.buffer,grid.ranges.buffer,grid.owner.buffer,grid.paths.buffer]
for(const tile of tiles) {
  for(const value of Object.values(tile))if(ArrayBuffer.isView(value))transfers.push(value.buffer)
}
postMessage({xs,ts,ys,grid,tiles},transfers)
