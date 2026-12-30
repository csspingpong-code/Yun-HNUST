import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {releases} from '../src/releases.js';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const dev=process.argv.includes('--dev');
const publish=process.argv.includes('--release');
if(dev&&publish)throw Error('开发版和正式版请分别构建');
const files=fs.readdirSync('assets').filter(s=>!/^photo\d+\./i.test(s)&&/\.(webp|jpg|png|ogg|mp3|woff2|svg)$/.test(s));
const types={webp:'image/webp',jpg:'image/jpeg',png:'image/png',ogg:'audio/ogg',mp3:'audio/mpeg',woff2:'font/woff2',svg:'image/svg+xml'};
const table={};
for(const file of files) {
 const [name,ext]=file.split('.');
 table[name]='data:'+types[ext]+';base64,'+fs.readFileSync('assets/'+file).toString('base64');
}
const bundle=(entry,define={},alias={})=>build({
 entryPoints:[entry],bundle:true,write:false,platform:'browser',target:'chrome105',format:'iife',
 minify:!dev,charset:'utf8',legalComments:'inline',define:{__DEV__:JSON.stringify(dev),...define},alias
});
// The terrain job only needs CPU geometry routines, never WebGL.
const terrain=await bundle('src/terrain-worker.js',{}, {three:'three/src/Three.Core.js'});
const built=await bundle('src/main.js',{'globalThis.TERRAIN_JOB':JSON.stringify(terrain.outputFiles[0].text)});
const source=built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const favicon=table.emblem;
if(!favicon||!table.hnust)throw Error('缺少校徽或校名图形');
delete table.emblem;
const artwork=name=>'data:image/svg+xml;base64,'+fs.readFileSync('src/'+name+'.svg').toString('base64');
const css=fs.readFileSync('src/game.css','utf8')
 .replace('/*EAST_GATE*/',()=>artwork('east-gate'));
const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
const html=fs.readFileSync('src/game.html','utf8')
 .replace('/*EMBLEM*/',()=>favicon)
 .replace('/*VERSION*/',()=>releases[0].version)
 .replace('/*STYLE*/',()=>css)
 .replace('/*RUNTIME*/',()=>'window.GAME_ASSETS='+JSON.stringify(table)+';\n'+source)
 .replace('<!--LICENSE-->',()=>'<!--\n'+license+'\n-->');
const dest=dev?'.work/test.html':'云游湖科大.html';
if(dev)fs.mkdirSync('.work',{recursive:true});
fs.writeFileSync(dest,html);
console.log('Built '+dest+'  '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
if(publish){
 // Preserve both existing entry paths for browsers that scope saves per file.
 const folder='release eidition';
 fs.mkdirSync(folder,{recursive:true});
 fs.copyFileSync(dest,path.join(folder,'index.html'));
 console.log('云游湖科大 '+releases[0].version+' 已同步到 '+folder+'/index.html');
}

