import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {logo,mapArt} from './src/art.js'
const js=(await build({entryPoints:['src/main.js'],platform:'browser',bundle:true,minify:true,legalComments:'inline',write:false,target:'es2020'})).outputFiles[0].text
const style=['main','lobby-ui','touch','dock','battle-plan','task-board','tactical','loading'].map(name=>read('src/'+name+'.css','utf8')).join('\n')
// Paint the loader while the browser is still receiving the inline game bundle.
const loading=read('src/loading.html','utf8')
  .replace('<!-- emblem -->',logo)
  .replace('<!-- shoreline -->',mapArt(0,'port','loading'))
  .replace(/[ \t]+$/gm,'')
const licenses=['three/LICENSE','lucide/LICENSE'].map(s=>read('node_modules/'+s,'utf8')).join('\n')
write('index.html',`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<title>尾巴行动 · TAIL OPS</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='26' font-size='26'%3E%F0%9F%A6%8A%3C/text%3E%3C/svg%3E"><meta name="theme-color" content="#143047">
<style>${style}</style></head><body>${loading}<main id="game" inert>
<canvas id="world"></canvas><div id="motion"></div><div id="ui"></div><div id="dialog"></div><div id="toast" role="status"></div>
</main><script>${js.replaceAll('</script','<\\/script')}</script></body></html>
<!-- ${licenses.replaceAll('--','- -')} -->`)
