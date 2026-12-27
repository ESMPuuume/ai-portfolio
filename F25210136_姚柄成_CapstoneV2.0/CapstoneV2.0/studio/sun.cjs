'use strict';
const fs=require('fs'),sharp=require('sharp'),crypto=require('crypto');
process.chdir(__dirname);
fs.mkdirSync('build/sun',{recursive:true});
(async()=>{
 for(const name of ['an','city','scenes','jade']){
   const f='library/art/'+name+'.png',file='build/sun/'+name+'.webp';
   if(!fs.existsSync(file)||fs.statSync(f).mtimeMs>fs.statSync(file).mtimeMs)
    await sharp(f).webp({quality:94,alphaQuality:99,effort:6}).toFile(file);
 }
 if(fs.existsSync('../game/build/index.html'))fs.copyFileSync('../game/build/index.html','build/sun/Qingchuan.html')
})().catch(err=>{console.error(err);process.exit(1)});
