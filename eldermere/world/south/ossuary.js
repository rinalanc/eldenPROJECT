import { DoubleSide } from 'three'
import { creepers } from './ossuary-ivy.js'
import { bank } from './ossuary-bank.js'
import { Fossil } from './ossuary-bone.js'
import { skullBones } from './ossuary-skull.js'
import { vaultBones } from './ossuary-vault.js'

export function makePlace(state){
  const { studio,land }=state
  const work={...state,vault:new Fossil(),trim:new Fossil(),mask:new Fossil()}
  const plants=creepers(work)
  vaultBones(work,plants.growth)
  skullBones(work,plants.growth)
  plants.finish()
  bank(work)
  const calcite=studio.material('ossuary-patina',{kind:'stone',hatch:.92,scale:1.17,side:DoubleSide})
  studio.mount(work.vault.weather(land),calcite,'Great Bones · The vaulted road',278)
  studio.mount(work.mask.weather(land),calcite,'Great Bones · The hollow crown',278)
  studio.mount(work.trim.weather(land),calcite,'Great Bones · Weathered ridges',115,false)
}
