import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const opt={bundle:true,minify:true,legalComments:'none',write:false,target:'es2020'}
const js=(await build({...opt,entryPoints:['src/main.js']})).outputFiles[0].text
const css=(await build({...opt,entryPoints:['src/style.css','src/panels.css'],outdir:'dist'})).outputFiles.map(f=>f.text).join('\n')
const licenses=['three/LICENSE','lucide/LICENSE'].map(f=>readFileSync('node_modules/'+f,'utf8')).join('\n')
const title='这公司迟早要完'
const html='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+'</style></head><body><script>'+js.replace(/<\\?\/script/gi,'<\\/script')+'</script><!--\n'+licenses.replaceAll('--','—')+'\n--></body></html>'
const name=process.argv[2]||title+'.html'
writeFileSync(name,html)
console.log('Built',name,html.length)
