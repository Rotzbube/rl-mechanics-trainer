import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

function makeGroundOffline(f,slug,name,num){
 const block=f[slug+'/index.html'].match(/<!-- TRAINER START -->([\s\S]*?)<!-- TRAINER END -->/);
 const lang=f[slug+'/index.html'].match(/<label class="language-control"[\s\S]*?<\/label>/);
 if(!block||!lang)throw Error('Missing trainer or language selector: '+slug);
 const css=f['shared/css/hub.css']+'\n'+f['shared/css/ground.css'];
 const js=['shared/js/hub-translations.js','shared/js/hub.js','shared/js/ground-translations.js','shared/js/ground-engine.js','shared/js/ground-trainer.js'].map(p=>f[p]).join('\n');
 if(/<\/script/i.test(js))throw Error('Unsafe inline script');
 return '<!doctype html>\n<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+name+' | Offline trainer</title><style>'+css+'</style></head><body><main><header class="hub-header"><div><p class="eyebrow">LAB / '+num+' · OFFLINE · v1.0</p><h1>'+name+'</h1></div>'+lang[0]+'</header>'+block[1]+'</main><script>'+js+'</script></body></html>\n';
}
const root=fileURLToPath(new URL('../../',import.meta.url));
const labs=[["chaindash-lab","Chain Dash Lab","03"],["halfflip-lab","Half Flip Lab","04"],["wavedash-lab","Wave Dash Lab","05"],["stall-lab","Stall Lab","06"]];
const paths=["shared/css/hub.css","shared/css/ground.css","shared/js/hub-translations.js","shared/js/hub.js","shared/js/ground-translations.js","shared/js/ground-engine.js","shared/js/ground-trainer.js","chaindash-lab/index.html","halfflip-lab/index.html","wavedash-lab/index.html","stall-lab/index.html"];
const files=Object.fromEntries(paths.map(p=>[p,readFileSync(resolve(root,p),'utf8')]));
for(const [slug,name,num] of labs){const html=makeGroundOffline(files,slug,name,num),path=resolve(root,slug,'offline.html');if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==html){console.error(slug+' offline build is stale');process.exitCode=1}}else writeFileSync(path,html)}
