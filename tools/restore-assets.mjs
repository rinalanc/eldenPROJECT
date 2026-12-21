// Read only the named finished files from a local production directory.
// No downloads, recursive copying, game bundle extraction or Git writes.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync,realpathSync,statSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {root,privateInputs,localBytes,checkIndex} from './check-assets.mjs'

const matches=(bytes,hash)=>bytes && createHash('sha256').update(bytes).digest('hex')===hash
const usage='node tools/restore-assets.mjs "<authorised folder containing eldermere/>"'

export function restore(source,destination=root) {
  if(!source)throw Error('Usage: '+usage)
  const from=realpathSync(source), dir=realpathSync(destination)
  if(!statSync(from).isDirectory())throw Error('Expected a directory. '+usage)
  const copies=[],errors=[]
  const git=existsSync(join(dir,'.git'))
  if(git){
    const staged=checkIndex(dir)
    if(staged.length)throw Error('Resolve blocked paths in the Git index first.\n  '+staged.join('\n  '))
  }
  // Check every input, every target and Git exclusions before writing anything.
  for(const {path,sha256} of privateInputs) {
    const out=join(dir,path)
    if(git) {
      try {
        execFileSync('git',['check-ignore','-q','--',path],{cwd:dir,windowsHide:true})
      } catch {
        errors.push('Git must ignore '+path)
        continue
      }
    }
    const current=localBytes(dir,path)
    if(matches(current,sha256))continue
    if(current!==null){
      errors.push('Existing file or link left untouched: '+path)
      continue
    }
    if(!existsSync(dirname(out))){
      errors.push('Missing checkout directory for '+path)
      continue
    }
    const bytes=localBytes(from,path)
    if(!matches(bytes,sha256)){
      errors.push((bytes===null?'Missing from supplied folder: ':'Wrong file, link or checksum: ')+path)
      continue
    }
    copies.push({out,bytes})
  }
  if(errors.length)throw Error('No files copied.\n  '+errors.join('\n  ')+'\nRead MISSING_ASSETS.md.')
  for(const {out,bytes} of copies)writeFileSync(out,bytes,{flag:'wx',mode:0o600})
  for(const {path,sha256} of privateInputs)
    if(!matches(localBytes(dir,path),sha256))throw Error('Verification failed: '+path)
  return copies.length
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.argv[2]==='--help')console.log(usage)
    else{
      if(process.argv.length!==3)throw Error('Usage: '+usage)
      console.log('Copied '+restore(process.argv[2])+' files. All '+privateInputs.length+' private inputs match the release.')
    }
  }catch(error){console.error(error.message);process.exitCode=1}
}
