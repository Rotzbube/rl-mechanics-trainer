import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

function makeOffline(f){
  const block=f['index.html'].match(/<!-- TRAINER START -->([\s\S]*?)<!-- TRAINER END -->/);
  const lang=f['index.html'].match(/<label class="language-control"[\s\S]*?<\/label>/);
  if(!block||!lang)throw Error('Missing shared trainer or language markup');
  const css=f['../shared/css/hub.css']+'\n'+f['css/wall.css'];
  const js=['../shared/js/hub-translations.js','../shared/js/hub.js','js/translations.js','js/engine.js','js/trainer.js'].map(p=>f[p]).join('\n');
  if(/<\/script/i.test(js))throw Error('Unsafe inline script');
  return '<!doctype html>\n<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Wall Dash Lab | Offline trainer</title><style>'+css+'</style></head><body><main><header class="hub-header"><div><p class="eyebrow">LAB / 02 · OFFLINE · v1.0</p><h1>Wall Dash Lab</h1></div>'+lang[0]+'</header>'+block[1]+'</main><script>'+js+'</script></body></html>\n';
}
const root=fileURLToPath(new URL('../',import.meta.url));
const paths=['index.html','css/wall.css','js/translations.js','js/engine.js','js/trainer.js','../shared/css/hub.css','../shared/js/hub-translations.js','../shared/js/hub.js'];
const files=Object.fromEntries(paths.map(p=>[p,readFileSync(resolve(root,p),'utf8')]));
const html=makeOffline(files),path=resolve(root,'offline.html');
if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==html){console.error('Offline build is stale');process.exitCode=1}}else writeFileSync(path,html);
