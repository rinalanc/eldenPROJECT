import {readFileSync} from 'node:fs'
import {join,relative,dirname,resolve} from 'node:path'
import {root,manifest} from './check-assets.mjs'

// Pack the fitted art and edited cues together as runtime data. The build
// never emits a source model or a standalone private sound. This is
// packaging for the game, not a security or access-control mechanism.
const types={mp3:'audio/mpeg',jpg:'image/jpeg',webp:'image/webp',glb:'model/gltf-binary'}
const binary=manifest.filter(({path})=>!path.endsWith('.js'))
const key='virtual:eldermere-plates'
export function makeEdition(){
  let cursor=8
  const buffers=[Buffer.from('ELDER01\n')]
  const plan=binary.map(({path})=>{
    const buffer=readFileSync(join(root,path))
    const lo=cursor
    cursor+=buffer.length
    buffers.push(buffer)
    return [lo,cursor,types[path.split('.').at(-1)]]
  })
  return {data:Buffer.concat(buffers),plan}
}
export function editionPlugin(){
  const used=new Set()
  return {
    name:'eldermere-edition', enforce:'pre',apply:'build',
    resolveId(id){if(id===key)return '\0'+key},
    load(id){
      if(id!=='\0'+key)return
      const {data,plan}=makeEdition()
      const ref=this.emitFile({type:'asset',name:'woodcuts.bin',source:data})
      return `const url=import.meta.ROLLUP_FILE_URL_${ref}
async function readEdition(cache) {
  const r=await fetch(url,{cache})
  if(!r.ok)throw Error('The illustrated edition could not be loaded')
  const result=await r.blob()
  if(result.size!==${data.length})throw Error('The illustrated edition is incomplete')
  return result
}
const book=await readEdition('default').catch(async()=>{
  await new Promise(resolve=>setTimeout(resolve,450))
  return readEdition('reload')
})
const parts=${JSON.stringify(plan)}
const urls=[]
export function plateUrl(i){
  const [a,b,type]=parts[i]
  urls[i]??=URL.createObjectURL(book.slice(a,b,type))
  return new URL(urls[i])
}`
    },
    transform(source,id){
      if(!id.endsWith('.js')||!source.includes('new URL(')||!id.replaceAll('\\','/').includes('/eldermere/'))return
      let changed=false
      const code=source.replace(/new URL\(\s*(['"])(\.[^'"]+)\1,\s*import\.meta\.url\s*\)/g,(whole,quote,url)=>{
        const path=relative(root,resolve(dirname(id),url)).replaceAll('\\','/')
        const index=binary.findIndex(e=>e.path===path)
        if(index<0)return whole
        used.add(path);changed=true
        return 'plateUrl('+index+')'
      })
      if(changed)return {code:"import {plateUrl} from '"+key+"'\n"+code,map:null}
    },
    transformIndexHtml: {
      order:'post',
      handler(html,{bundle}){
        // Start character and audio reads beside the shader code. Keep
        // speculative transfers below the title and menu in priority.
        return Object.keys(bundle || {}).filter(file=>/^assets\/(votive|listener|rowan-bay)-/.test(file))
          .map(file=>({tag:'link',injectTo:'head',attrs:{
            rel:'preload',as:'fetch',crossorigin:'anonymous',fetchpriority:'low',href:'./'+file
          }}))
      }
    },
    generateBundle(){
      for(const entry of binary)if(!used.has(entry.path))this.error('Unbound private input '+entry.path)
    }
  }
}
