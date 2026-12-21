import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname,basename} from 'node:path'
import {artwork,checkIndex,manifest,preflight,privateInputs,root} from '../tools/check-assets.mjs'
import {restore} from '../tools/restore-assets.mjs'

function scratch(t){
  const base=realpathSync(tmpdir())
  const dir=mkdtempSync(join(base,'eldermere-assets-'))
  t.after(()=>{
    const checked=realpathSync(dir)
    if(checked===dir && dirname(checked)===base && basename(checked).startsWith('eldermere-assets-'))
      rmSync(checked,{recursive:true,force:true})
  })
  return dir
}

test('The private manifest and agent instructions agree on three files',()=>{
  assert.deepEqual(privateInputs.map(p=>p.path),[
    'eldermere/assets/eldermere-hearth.mp3','eldermere/assets/rowan-tread.mp3','eldermere/people/stride.js'
  ])
  const instructions=readFileSync(join(root,'MISSING_ASSETS.md'),'utf8')
  for(const {path} of privateInputs)assert.ok(instructions.includes('`'+path+'`'))
  assert.equal(artwork.length,7)
  assert.equal(new Set(manifest.map(p=>p.path)).size,10)
  assert.deepEqual(manifest.map(p=>p.path),manifest.map(p=>p.path).sort())
})

test('An empty checkout distinguishes missing art in Git LFS from local inputs',t=>{
  const dir=scratch(t)
  assert.throws(()=>preflight({dir}),e=>{
    const [required,missingArt]=e.message.split('Missing artwork from Git LFS')
    assert.ok(missingArt?.includes('git lfs pull'))
    for(const {path} of privateInputs)assert.ok(required.includes(path))
    for(const {path} of artwork){
      assert.ok(!required.includes(path))
      assert.ok(missingArt.includes(path))
    }
    return true
  })
})

test('A bad restore never clobbers user files or fills in missing data',t=>{
  const source=scratch(t),dir=scratch(t)
  for(const base of [source,dir])for(const {path} of privateInputs)
    mkdirSync(dirname(join(base,path)),{recursive:true})
  const [a,b,c]=privateInputs.map(p=>p.path)
  writeFileSync(join(dir,a),'work in progress')
  writeFileSync(join(source,b),'wrong edition')
  assert.throws(()=>restore(source,dir),e=>{
    assert.match(e.message,/Existing file or link left untouched/)
    assert.match(e.message,/Wrong file, link or checksum/)
    assert.match(e.message,/Missing from supplied folder/)
    return true
  })
  assert.equal(readFileSync(join(dir,a),'utf8'),'work in progress')
  assert.ok(!existsSync(join(dir,b))&&!existsSync(join(dir,c)))
})

test('The index accepts art pointers but catches renamed private files and normalised motion',t=>{
  const dir=scratch(t)
  const git=(...args)=>execFileSync('git',args,{cwd:dir,windowsHide:true,stdio:'pipe'})
  git('init','-q')
  const pointer=(p,hash)=>writeFileSync(join(dir,p),
    'version https://git-lfs.github.com/spec/v1\noid sha256:'+hash+'\nsize 12345\n')
  pointer('illustration.txt',artwork[0].sha256)
  for(const {sha256,lfSha256,group} of privateInputs){
    pointer(sha256+'.txt',sha256)
    if(group==='Mixamo')pointer('normalised.txt',lfSha256)
  }
  git('add','--','.')
  assert.deepEqual(checkIndex(dir),[...privateInputs.map(p=>p.sha256+'.txt'),'normalised.txt'].sort())
})
