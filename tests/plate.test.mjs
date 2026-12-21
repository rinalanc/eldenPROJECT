import test from 'node:test'
import assert from 'node:assert/strict'
import {destinations} from '../eldermere/ink/map-sites.js'
import {platePosition,showPlate} from '../eldermere/ink/plate.js'
import {createChronicle} from '../eldermere/shell/chronicle.js'

test('Every atlas and journal selection has a matching thumbnail',()=>{
  const cells=destinations.map(({id})=>platePosition(id))
  assert.equal(cells.length,28)
  assert.equal(new Set(cells).size,28)
  assert.ok(cells.every(Boolean))
  assert.equal(platePosition('start'),'0% 0%')
  assert.equal(platePosition('drowned'),'50% 100%')
  assert.equal(platePosition('moon'),'100% 100%')
  for(const {site} of createChronicle({storage:null}).entries)
    assert.ok(platePosition(site==='vault'?'cave':site))
})

test('Fast page turns and failed requests never reveal the previous full-size illustration',async()=>{
  const mini={style:{setProperty(k,v){this[k]=v}}}
  const loads=[]
  const image={previousElementSibling:mini,style:{},complete:false,naturalWidth:0,
    set src(value){this.url=value;this.complete=false},get src(){return this.url},
    getAttribute(k){return this[k]},decode(){return new Promise((ok,fail)=>loads.push({ok,fail}))}}
  showPlate(image,'bridge','bridge.webp')
  showPlate(image,'wizard','wizard.webp')
  assert.equal(mini.style['--plate'],platePosition('wizard'))
  image.complete=true
  image.naturalWidth=1680
  loads[0].ok()
  await Promise.resolve()
  assert.equal(mini.hidden,false)
  assert.equal(image.style.opacity,'0')
  image.naturalWidth=0
  loads[1].fail()
  await Promise.resolve()
  assert.equal(mini.hidden,false)
  showPlate(image,'wizard','wizard.webp')
  image.complete=true
  image.naturalWidth=1680
  loads[2].ok()
  await Promise.resolve()
  assert.equal(mini.hidden,true)
  assert.equal(image.style.opacity,'')
})
