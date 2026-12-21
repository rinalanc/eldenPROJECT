import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeNavigation } from '../eldermere/world/navigation.js'
import { chapel } from '../eldermere/world/ruins.js'

// Build the actual masonry and its contact shapes, skipping only GPU upload.
const land = { heightAt: () => 4, surface: () => 4 }
const nav = makeNavigation(land)
chapel({land, nav, studio: {mount() {}, material() {}}, dress() {}})
nav.settle()

test('the first mounted approach clears the magus, jamb and gateway at all gaits', () => {
  // After coming round the first bend, a rider who called from spawn
  // approaches from the left of the path. A rectangle used to catch them.
  for (const x of [-1.18, -1.094, -.85, 0, .9]) {
    for (const hz of [15, 30, 60, 144]) {
      for (const speed of [1.65, 3.5, 6.3, 9.1]) {
        let p = { x, z: -53.29 }
        for (let i = 0; i < Math.ceil(9.5 * hz / speed); i++) {
          p = nav.resolveMove(p.x, p.z - speed / hz, p.x, p.z, .64)
          assert.ok(Math.hypot(p.x + 1.89, p.z + 56) >= 1.28, 'keep the horse clear of the magus')
        }
        assert.ok(p.z < -60, 'missed the opening at ' + [x, hz, speed].join(', '))
      }
    }
  }
})

test('the magus, his barrel and the central pier still have solid footprints', () => {
  for (const [x, z] of [[-1.89, -56], [-2.58, -55.93], [-1.74, -57.52]]) {
    assert.equal(nav.clear(x, z, .34, true), false)
  }
})
