'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),sharp=require('sharp'),lucide=require('lucide');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const b64=(type,file)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const joinFiles=(things,ext)=>things.split(' ').map(n=>read('src/'+n+'.'+ext)).join('\n\n');
fs.mkdirSync('build/cache',{recursive:true});
(async()=>{
 const bg={};
 await Promise.all(['an','stamps','bench','city','flowers','hero','map','river','seventh','neighbor','cast','seedling','rain','blooms','cat','lantern','cup'].map(async key=>{
 const a='art/'+key+'.png',cache='build/cache/'+key+'.webp';
 if(!fs.existsSync(cache)||fs.statSync(a).mtimeMs>fs.statSync(cache).mtimeMs)await sharp(a).webp({quality:91,alphaQuality:100,effort:5,smartSubsample:true}).toFile(cache);
 bg[key]=b64('image/webp',cache)
 }));
 const assets={};
 for(const file of fs.readdirSync('audio').filter(n=>/^[a-z]+[1-4]\.mp3$/.test(n)).sort()){assets[file.slice(0,-4)]=b64('audio/mpeg','audio/'+file)}
 const data={sounds:assets,theme:b64('audio/mpeg','art/summer.mp3')};
 const {action,talk,controls}=require('./samples.cjs');
 const skin=Object.fromEntries('echo shop phone rain time album post'.split(' ').map(k=>[k,action(k,k==='time'?'b':'a')]));
 skin.talk=talk('a',0).replace('我去找她拿吧。','__WORDS__');
 skin.times=controls('time','b').slice(1).map(row=>row[4]);
 skin.mail=controls('post','a').slice(1).map(row=>row[4]);
 let js='const SKIN='+JSON.stringify(skin)+';\n'+joinFiles('rules pocket selection core studio guidance riverside echo flower story album arcade counter main','js');
 const icons={};
 const list=new Set(js.match(/\b[A-Z][a-zA-Z0-9]{0,24}\b/g));
 for(let n of list){
   const shape=lucide[n];if(!Array.isArray(shape))continue;
   icons[n]=shape.map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
 }
 new vm.Script(js);
 const css=joinFiles('base echo flower story arcade guidance riverside workshop paper tableaux','css')+'\n'+read('button.css')+'\n'+read('src/hand.css');
 const logo=read('art/bird.svg'),notice=['lucide-ISC','CC-BY-SA-4.0'].map(k=>read('vendor/notices/'+k+'.txt')).join('\n\n');
 const head=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=2, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<link rel="icon" href="${b64('image/svg+xml','art/bird.svg')}">
<title>知言 · 晴川街游戏室</title><style>:root{${Object.entries(bg).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>'--'+k+':url("'+v+'")').join(';')}}
${css}</style></head><body><main id="app"><div id="scene"></div><div id="modal"></div><div id="toast" role="status" aria-live="polite"></div><div id="fx" aria-hidden="true"></div></main>
<div id="boot"><div>${logo}<b>知 言</b><i></i></div></div>
<script>'use strict';
const DATA=${JSON.stringify(data)}, ICONS=${JSON.stringify(icons)}, LOGO=${JSON.stringify(logo)},NOTICE=${JSON.stringify(notice).replaceAll('<','\\u003c')};
${js}
</script></body></html>`;
 fs.writeFileSync('build/index.html',head,'utf8');
 console.log('Offline build',Math.round(Buffer.byteLength(head)/1024)+' KiB',Object.keys(icons).length+' icons',Object.keys(assets).length+' clips')
})().catch(e=>{console.error(e);process.exit(1)})
