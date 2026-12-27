'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PH=require('../studio/core/phonetics.js'),all=require('../studio/library/selected.json'),chunks=require('../studio/library/chunks.json');
const traces={...require('../studio/library/waves.json'),...require('../studio/library/traces.json')};
const voice=PH.index(all),ids=Object.keys(all);
const clips=new Set(fs.readdirSync(path.resolve(__dirname,'../studio/library/sound')).filter(n=>n.endsWith('.mp3')).map(n=>n.slice(0,-4)));
const report={bank:ids.length,phrases:Object.keys(chunks).length,base:new Set(ids.map(k=>k.slice(0,-1))).size,items:0,comparisons:0,noMatch:0};
for(const [g,t,fav] of PH.all){
 const family=voice.family(g,t);assert.equal(family[0],fav);assert.equal(voice.find(t).ids[0],fav,t);
 assert(family.every(k=>clips.has(k)),t);report.items++
}
for(const k of ids){
 assert(clips.has(k));assert(voice.find(k).ids.includes(k),k);assert(voice.find(all[k][0]).ids.includes(k),all[k][0]);
 const ms=traces[k];assert(ms?.path.some(p=>p[2]>0),k);
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../studio/library/sound',k+'.mp3'))).digest('hex'),ms.sha256);
 const mates=voice.contrasts(k);for(const m of mates){assert.equal(PH.delta(k,m).length,1,k+'/'+m);assert(clips.has(m))}
 assert.equal(new Set(mates).size,mates.length);if(!mates.length)report.noMatch++;report.comparisons+=mates.length
}
for(const k of Object.keys(chunks))assert(clips.has('phrase'+k),k);
for(const [q,expected] of [['sh','shan1'],['shan1','shan1'],['shān','shan1'],['山','shan1'],['xue2','xue2'],['女','nv3'],['绿','lv4'],['ü','yu2'],['nǚ','nv3'],['lv4','lv4'],['yun2','yun2'],['行','hang2'],['还','hai2'],['还','huan2'],['ê','yue4'],['轻声','phrasemama'],['花儿','phrasehuar'],['了','phrasemole'],['iunonsense',undefined]])assert(expected?voice.find(q).ids.includes(expected):!voice.find(q).ids.length,q);
for(const [a,b] of [['si4','shi2'],['hai2','huan2']]){assert.deepEqual(PH.delta(a,b),a==='si4'?[0,1,2]:[1]);assert(!voice.contrasts(a).includes(b))}
assert.deepEqual(PH.delta('shan1','san1'),[0]);assert.deepEqual(PH.delta('shen1','sheng1'),[1]);assert.deepEqual(PH.delta('mai4','mai3'),[2]);
console.log('PASS',JSON.stringify(report),'Every sample and pitch trace matches the file. Each comparison changes one component. Directed comparisons, not independent questions.');
