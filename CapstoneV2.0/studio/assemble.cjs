'use strict';
const fs=require('fs'),path=require('path'),hash=require('crypto'),assert=require('assert/strict');
process.chdir(__dirname);
const r=k=>fs.readFileSync(k,'utf8').replaceAll('\r\n','\n');
const data=(p,t)=>'data:'+t+';base64,'+fs.readFileSync(p).toString('base64');
const z=require('./core/lesson.js'),stories=require('./core/examples.json'),py=require('./src/readings.json'),levels=require('./media/audio/levels.json');
const words=r('core/words.txt').trim().split('\n').map(line=>line.split('|').slice(0,5));
for(const t of stories){
 const lines=py[t.id].map(s=>s.split(' ').map(piece=>piece.split('/')));
 assert.deepEqual(lines.map(l=>l.map(x=>x[0]).join('')),t.lines);assert(t.lines.join('')===t.text);
 t.units=lines;t.word=words.find(w=>w[0]===t.key);assert(t.word&&lines.flat().some(([v])=>v===t.key));
 assert.equal(z.assess(t,t.suggest).state,'matched');
 t.img=data('media/art/'+t.art+'.webp','image/webp');
 t.tracks=t.lines.map((_,i)=>{const id=t.id+i;assert(levels[id][0]>0&&levels[id][1].length>10);return {src:data('media/audio/'+id+'.mp3','audio/mpeg'),len:levels[id][0],wave:levels[id][1]}});
}
const standalone=process.argv.includes('--travel');
const chunks=[],bundle={},partSize=3*1024*1024;
function travelCode(){
 const scan=dir=>fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).forEach(e=>{
  const p=dir+'/'+e.name;
  if(e.isDirectory())return scan(p);
  if(!e.isFile()||!/\.(js|mjs|wasm|json|onnx)$/.test(p))throw Error('Unexpected model file: '+p);
  const total=fs.statSync(p).size,ids=[];
  for(let offset=0;offset<total;offset+=partSize){
   const id='data-part-'+chunks.length;ids.push(id);chunks.push({p,id,offset,size:Math.min(partSize,total-offset)})
  }
  bundle[p.slice('extras'.length)]=ids
 });
 scan('extras/runtime');scan('extras/models');
 return r('src/offline.js').replace('/*MODEL_FILES*/null',()=>JSON.stringify(bundle)).replace('/*INFER_WORKER*/""',()=>JSON.stringify(r('extras/infer.mjs')))
}
const platform=standalone?travelCode():'';

const print=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const corpus=require('./data/study.json'),quiz=require('./data/practice.json'),texts=require('./data/lessons.json');
const vector=require('./data/vectors.json');
assert(vector.length===corpus.cards.length&&vector.every(v=>v.length===512));
for(const c of corpus.cards)assert(quiz[c.id].length===2);
for(const t of texts)assert([...stories,...texts].some(x=>x.id===t.next)&&t.text.includes(t.key));
const art={};
require('node:child_process').execFileSync(process.execPath,['sun.cjs']);
const ARCADE=r('build/sun/Qingchuan.html');
const gamesig=hash.createHash('sha256').update(ARCADE.match(/<script>([\s\S]*?)<\/script>/)[1]).digest('base64');
const SCHOOL=require('./library/lessons.cjs');
SCHOOL.waves={...require('./library/traces.json'),...require('./library/waves.json')};
SCHOOL.tones=require('./library/selected.json');
SCHOOL.dialogue=require('./library/chunks.json');
for(const [id,receipt] of Object.entries(SCHOOL.waves))assert.equal(hash.createHash('sha256').update(fs.readFileSync('library/sound/'+id+'.mp3')).digest('hex'),receipt.sha256);
SCHOOL.sounds=Object.fromEntries(fs.readdirSync('library/sound').filter(p=>p.endsWith('.mp3')).map(x=>x.slice(0,-4)).map(k=>[k,data('library/sound/'+k+'.mp3','audio/mpeg')]));
for(const name of ['an','city','scenes','jade'])art[name==='an'?'chibi':name]=data('build/sun/'+name+'.webp','image/webp');
art.gold=data('library/art/bird.svg','image/svg+xml');
for(const t of texts)if(t.art) t.img=stories.find(s=>s.art===t.art)?.img||'';
art.an=art.chibi;
for(const n of ['mother','welcome','full','linGuide','cook','classmate','owner','librarian','mountain','meet','number','price','fixroom','bookshop','rainfront']){
 if(fs.existsSync('media/art/'+n+'.webp'))art[n]=data('media/art/'+n+'.webp','image/webp')
}
art.emblem=data('media/emblem.svg','image/svg+xml');

for(const name of ['afternoon','room','cinema','stream','noodles'])art[name]=stories.find(t=>t.art===name).img;
art.bird=data('art/bird.svg','image/svg+xml');
for(const name of ['library','lin','words','actions'])art[name]=data('art/'+name+'.png','image/png');
for(const x of [...stories,...texts])delete x.img;
const scripts=fs.readdirSync('src').filter(p=>/^\d.+\.js$/.test(p)).sort();
const launcher=['vendor/pinyin-pro.min','core/lesson','core/reading','core/profile','core/compare','core/personal','core/variation','core/coach','core/teaching','core/notes','core/cases','core/diagnose','core/archive','core/phonetics'].map(p=>r(p+'.js')).join('\n;');
const lessons=require('./data/curriculum.json');
const contents=scripts.map(s=>r('src/'+s)).join('\n;');
if(process.argv.includes('--icons'))require('./lab/icons.cjs');
const icons=require('./data/icons.json');
const js=launcher+'\n;(()=>{\n"use strict";\n'+Object.entries({SCHOOL,ARCADE,STORIES:stories,DATA:corpus,VECTORS:vector,TEXTS:texts,ART:art,QUIZ:quiz,CUR:lessons,HINTS22:require("./data/guidance.json"),GLYPH:icons,ADVICE:require("./data/advice.json")}).map(([key,val])=>'const '+key+'='+print(val)+';').join('\n')+'\n'+(platform||'const localPayload=null;')+'\n'+contents+'\n})();';
const fonts=['Wave','Ink','Song'].map(n=>'@font-face{font-family:ZY'+n+';src:url("'+data('font/'+n+'.woff2','font/woff2')+'") format("woff2");font-weight:100 900;font-display:swap}').join('\n');
const css=fonts+['SY','Book','Local'].map((k,i)=>'@font-face{font-family:'+k+';font-weight:100 950;src:local("'+['Noto Sans SC','Noto Serif SC','Segoe UI Variable Text'][i]+'")}').join('')+'\n'+fs.readdirSync('styles').filter(p=>p.endsWith('.css')).sort().map(p=>p.startsWith('zzz')?r('styles/'+p):require('./skin.cjs').paint(r('styles/'+p))).join('\n').replace(/@font-face[^}]+}/g,'').replaceAll("url('../images/actions.png')",'url("'+art.actions+'")').replaceAll("url('../images/words.png')",'url("'+art.words+'")');
const dictionary=fs.existsSync('data/cedict.txt.gz')?fs.readFileSync('data/cedict.txt.gz').toString('base64'):'AA==';
const sig=hash.createHash('sha256').update(js).digest('base64');
const policy="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'self' blob:; form-action 'none'; worker-src 'self'; script-src 'sha256-"+gamesig+"' 'sha256-"+sig+"' 'self' 'wasm-unsafe-eval'";
const travelPolicy=policy.replace("connect-src 'self'","connect-src blob:").replace("worker-src 'self'","worker-src blob:").replace("' 'self' 'wasm-unsafe-eval'","' blob: 'wasm-unsafe-eval'");
const credits=['vendor/notices','font'].flatMap(d=>fs.readdirSync(d).filter(p=>p.endsWith('.txt')).sort().map(p=>'── '+p+' ──\n'+r(d+'/'+p))).join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('@@','&#64;&#64;');
const values={credits,dictionary,policy:standalone?travelPolicy:policy,js,css,emblem:art.gold,favicon:art.gold};
const html=r('src/window.html').replace(/@@(\w+)@@/g,(s,n)=>{assert(values[n],n);return values[n]});
assert(!/@@\w+@@/.test(html));assert(!js.includes('</script>'));new Function(js);
fs.mkdirSync('build',{recursive:true});if(!standalone){fs.writeFileSync('build/Studio.html',html);console.log('Modules',scripts.join(', '))}
else{
 const pos=html.lastIndexOf('<script>');assert(pos>0);
 const fd=fs.openSync('build/Travel.html','w');
 try{
  fs.writeFileSync(fd,html.slice(0,pos));
  for(const {p,id,offset,size} of chunks){
   const data=Buffer.alloc(size),input=fs.openSync(p,'r');
   try{assert.equal(fs.readSync(input,data,0,size,offset),size)}finally{fs.closeSync(input)}
   fs.writeFileSync(fd,'<script type="application/octet-stream" id="'+id+'">'+data.toString('base64')+'</script>\n')
  }
  fs.writeFileSync(fd,html.slice(pos));
 }finally{fs.closeSync(fd)}
 console.log('Travel HTML, '+Object.keys(bundle).length+' embedded resources in '+chunks.length+' chunks.')
}
console.log('UI '+Math.round(Buffer.byteLength(html)/1024)+' KiB, '+stories.length+' letters, '+Object.keys(corpus.refs).length+' indexed terms, '+stories.flatMap(t=>t.lines).length+' audio segments.');
