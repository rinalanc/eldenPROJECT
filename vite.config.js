import {defineConfig} from 'vite'
import {join} from 'node:path'
import {realpathSync} from 'node:fs'
import {preflight,root} from './tools/check-assets.mjs'
import {editionPlugin} from './tools/edition.mjs'
export default defineConfig(({command})=>{
  preflight({index:command==='build',quiet:command!=='build'})
  return {
    base:'./',root,publicDir:false,
    server:{host:'127.0.0.1',port:8496,strictPort:true,hmr:false,fs:{
      allow:[root,realpathSync(join(root,'node_modules'))],
      deny:['.env','.env.*','*.{crt,pem}','**/.git/**','tools/**']
    }},
    plugins:[editionPlugin()],
    build:{target:'es2022',sourcemap:false,reportCompressedSize:false,
      rollupOptions:{output:{manualChunks(id){
        if(id.includes('/node_modules/three/build/'))return 'engine'
      }}}
    }
  }
})
