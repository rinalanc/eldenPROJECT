import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here=fileURLToPath(import.meta.url)
export const root=resolve(dirname(here),'..')
const readList=name=>{
  const items=JSON.parse(readFileSync(join(root,'tools',name),'utf8'))
  if(!Array.isArray(items)||!items.length)throw Error('Empty tools/'+name)
  return items
}
export const privateInputs=readList('required-assets.json')
export const artwork=readList('edition-art.json')
// Keep the release pack byte-for-byte stable regardless of source location.
export const manifest=[...artwork,...privateInputs].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const lower=path=>path.replaceAll('\\','/').toLowerCase()
const restricted=new Set(privateInputs.map(({path})=>path))
const hashes=new Set(), seen=new Set()
for(const {path,sha256,lfSha256} of manifest) {
  if(!/^eldermere\/(assets|people|world)\/[a-z][a-z0-9-]*\.(mp3|glb|jpg|webp|js)$/.test(path)
    ||seen.has(path)||!/^[0-9a-f]{64}$/.test(sha256)
    ||lfSha256&&!/^[0-9a-f]{64}$/.test(lfSha256))throw Error('Invalid or duplicate asset path or hash')
  seen.add(path)
  if(!restricted.has(path)){
    if(!/\.(?:glb|jpg|webp)$/.test(path))throw Error('Invalid source illustration '+path)
    continue
  }
  hashes.add(sha256)
  if(lfSha256)hashes.add(lfSha256)
}

// Reject links at any depth. Distinguish absent local files from LFS pointers.
export function localBytes(dir,path) {
  let file=dir
  for(const name of path.split('/')){
    file=join(file,name)
    const info=lstatSync(file,{throwIfNoEntry:false})
    if(!info)return null
    if(info.isSymbolicLink())return Buffer.alloc(0)
  }
  return lstatSync(file).isFile()?readFileSync(file):null
}

function model(b) {
  if(b.length<32||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||
    b.readUInt32LE(8)!==b.length||b.toString('ascii',16,20)!=='JSON')return false
  const end=20+b.readUInt32LE(12)
  if(end+8>=b.length||b.toString('ascii',end+4,end+8)!=='BIN\0'||end+8+b.readUInt32LE(end)!==b.length)return false
  const doc=JSON.parse(b.toString('utf8',20,end))
  if(doc.buffers?.length!==1||doc.buffers[0].uri||doc.animations?.length||
    !doc.images?.length||!doc.images.every(image=>Number.isInteger(image.bufferView)&&!image.uri))return false
  return doc.meshes?.length>0&&doc.meshes.every(mesh=>mesh.primitives.length&&mesh.primitives.every(p=>
    ['POSITION','NORMAL','TEXCOORD_0'].every(k=>doc.accessors[p.attributes[k]])&&
    doc.materials[p.material].pbrMetallicRoughness.baseColorTexture!=null))
}

// Read the MPEG layer III frames without decoding or playing the audio.
// A well-formed but truncated bank would leave its last cues silent.
function sound(b,duration) {
  let offset=0,seconds=0
  if(b.toString('ascii',0,3)==='ID3'){
    offset=10+b.subarray(6,10).reduce((n,v)=>n*128+v,0)
    if(b[5]&16)offset+=10
  }
  while(offset+4<b.length){
    const flags=b[offset+1],spec=b[offset+2]
    if(b[offset]!==255||(flags&230)!==226)break
    const version=(flags>>3)&3
    if(version===1)return false
    const rates=version===3?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:
      [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]
    const bitrate=rates[spec>>4],hz=[44100,48000,32000][(spec>>2)&3]/(version===3?1:version===2?2:4)
    if(!bitrate||!hz)return false
    const samples=version===3?1152:576
    offset+=Math.floor(samples*125*bitrate/hz)+((spec>>1)&1)
    if(offset>b.length)return false
    seconds+=samples/hz
  }
  return seconds>=duration-.01
}

function valid(path,b) {
  if(!b.length||b.toString('utf8',0,50).startsWith('version https://git-lfs.github.com/'))return false
  try{
    if(path.endsWith('.glb'))return model(b)
    if(path.endsWith('.mp3'))return sound(b,path.endsWith('rowan-tread.mp3')?50.6:49.98)
    if(path.endsWith('.jpg'))return b.length>64&&b.readUIntBE(0,3)===0xffd8ff&&
      b.readUInt16BE(b.length-2)===0xffd9&&b.includes(Buffer.from([255,218]))
    if(path.endsWith('.webp'))return b.length>30&&b.toString('ascii',0,4)==='RIFF'&&
      b.readUInt32LE(4)+8===b.length&&/^WEBPVP8[ LX]$/.test(b.toString('ascii',8,16))
    if(path.endsWith('.js')){
      const s=b.toString('utf8')
      if(!/\bexport\b/.test(s)||!/\bperformanceCurve\b/.test(s)||!/\brecovery\b/.test(s))return false
      execFileSync(process.execPath,['--input-type=module','--check'],{input:b,stdio:'pipe',windowsHide:true})
      return true
    }
  }catch{return false}
  return false
}

// Compare staged bytes as well as paths. A renamed copy or an LFS
// pointer can outlive the file it came from, including on a fresh clone.
const excluded=/(^|\/)(?:\.private|private|raw|refs|references|mixamo|sonniss|node_modules|\.npmrc)(\/|$)|^(?:dist|build|out|captures|qa)\/|(^|\/)\.env(?:\.|$)|\.(?:pem|pfx|p12|key|fbx|bvh|blend\d*|wav|zip|mov|mp4|map)$/i
export function checkIndex(dir=root) {
  if(!existsSync(join(dir,'.git')))return []
  const git=(args,input)=>execFileSync('git',args,{cwd:dir,input,maxBuffer:256*1024*1024,windowsHide:true})
  const files=git(['ls-files','--stage','-z']).toString().split('\0').filter(Boolean)
  const banned=new Set(hashes),suspect=new Set(),objects=new Map()
  for(const {path} of privateInputs){
    const b=localBytes(dir,path)
    if(!b?.length)continue
    banned.add(digest(b))
    if(path.endsWith('.js'))banned.add(digest(b.toString().replaceAll('\r\n','\n')))
  }
  for(const entry of files){
    const at=entry.indexOf('\t'),path=entry.slice(at+1),[mode,id]=entry.slice(0,at).split(' ')
    if(restricted.has(lower(path))||excluded.test(path)||mode==='120000'||mode==='160000'){
      suspect.add(path)
      continue
    }
    if(!objects.has(id))objects.set(id,[])
    objects.get(id).push(path)
  }
  if(objects.size){
    const batch=git(['cat-file','--batch'],[...objects.keys()].join('\n')+'\n')
    let i=0
    for(const [id,paths] of objects){
      const end=batch.indexOf(10,i),[name,kind,length]=batch.toString('ascii',i,end).split(' ')
      const size=Number(length)
      if(name!==id||kind!=='blob'||!Number.isSafeInteger(size)||size<0||end+size+2>batch.length)
        throw Error('Could not verify staged Git object '+id)
      const b=batch.subarray(end+1,end+1+size)
      const pointer=size<1024&&b.toString().match(/^oid sha256:([a-f0-9]{64})\r?$/m)
      if(banned.has(pointer?pointer[1]:digest(b)))for(const p of paths)suspect.add(p)
      i=end+size+2
    }
  }
  return [...suspect].sort()
}

export function preflight({dir=root,index=true,exact=false,quiet=false}={}) {
  const missing=[],missingArt=[],bad=[],changed=[]
  for(const {path,group,sha256} of manifest){
    const b=localBytes(dir,path)
    if(!restricted.has(path)&&(b===null||b.toString('utf8',0,50).startsWith('version https://git-lfs.github.com/')))missingArt.push(path)
    else if(b===null)missing.push(group+' / '+path)
    else if(!valid(path,b))bad.push(path)
    else if(digest(b)!==sha256)changed.push(path)
  }
  const staged=index?checkIndex(dir):[]
  const issues=[
    [missing,'Missing required local inputs'],
    [missingArt,'Missing artwork from Git LFS. Run git lfs pull'],
    [bad,'Broken files, links or unhydrated pointers'],
    [staged,'Remove these private files, copies or links from the Git index'],
    [exact?changed:[],'Release inputs differ from the audited originals']
  ].filter(([list])=>list.length)
  if(issues.length)throw Error('Eldermere preflight stopped.\n'+issues.map(([list,title])=>title+'\n  '+list.join('\n  ')).join('\n')+
    '\nRead MISSING_ASSETS.md for exact restoration instructions.')
  if(!quiet){
    if(changed.length)console.warn('Using alternate inputs. Check permissions and test in game.\n  '+changed.join('\n  '))
    console.log('Eldermere • '+privateInputs.length+' private inputs and '+artwork.length+' art files present.'+(index&&existsSync(join(dir,'.git'))?' Git index checked.':''))
  }
  return {changed}
}
if(process.argv[1]&&resolve(process.argv[1])===here){
  try{preflight({exact:process.argv.includes('--exact')})}
  catch(error){console.error(error.message);process.exitCode=1}
}
