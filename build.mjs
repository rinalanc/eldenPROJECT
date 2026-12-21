import {build} from 'vite'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {root,manifest} from './tools/check-assets.mjs'
import {makeEdition} from './tools/edition.mjs'

process.chdir(root)
try {
  await build({root})
} catch (error) {
  if (!error?.message?.startsWith('Eldermere preflight stopped.')) throw error
  // Keep the list of local files and the restoration guide in view.
  console.error(error.message)
  process.exit(1)
}
const dir=join(root,'dist')
const file=(p)=>readFileSync(p,'utf8')
const credits=file('Credits.md')
const notices=Object.keys(JSON.parse(file('package.json')).dependencies).map(name=>{
  const pkg=join(root,'node_modules',name)
  return name+' '+JSON.parse(file(join(pkg,'package.json'))).version+'\n\n'+file(join(pkg,'LICENSE')).trim()
})
writeFileSync(join(dir,'notices.txt'),credits+'\n\n'+notices.join('\n\n')+'\n')
const files=readdirSync(dir,{recursive:true,withFileTypes:true}).filter(x=>x.isFile())
const hash=buf=>createHash('sha256').update(buf).digest('hex')
const skip=new Set(manifest.map(m=>hash(readFileSync(m.path))))
const data=hash(makeEdition().data)
let packs=0, bytes=0
for(const f of files){
  const b=readFileSync(join(f.parentPath,f.name))
  bytes+=b.length
  const digest=hash(b)
  if(skip.has(digest)||/\.(?:map|blend|wav|bvh|fbx|pem|env|psd|ts|mov|mp4)$/i.test(f.name))
    throw Error('Unpacked edition input or source material in build '+f.name)
  if(digest===data)packs++
  if(/\.(?:js|css|html)$/i.test(f.name)&&/(?:127\.0\.0\.1|localhost:\d|window\.eldermere|\.recordingBus|codex-clipboard|C:\\+Users\\+|fal_sk_)/i.test(b.toString()))
    throw Error('Development reference in '+f.name)
}
if(packs!==1)throw Error('Incomplete visual and audio data')
console.log('Eldermere • Checked '+files.length+' files, '+(bytes/1e6).toFixed(1)+' MB, one integrated edition.')
