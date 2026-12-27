'use strict';
// Render the same paper bird as the study room shortcuts, at each native icon scale.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
process.chdir(path.resolve(__dirname,'..'));
const art=fs.readFileSync('library/art/bird.svg','utf8').replace(/^.*?<svg[^>]*>/s,'').replace(/<\/svg>.*$/s,'').replace('#0e4138','#152a4b');
const icon=compact=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="night" x1=".08" x2=".82" y1=".02" y2="1"><stop stop-color="#365885"/><stop offset="1" stop-color="#132644"/></linearGradient></defs><rect x="3" y="3" width="250" height="250" rx="57" fill="url(#night)" stroke="#12294c" stroke-width="3"/>'+(compact?'':'<rect x="11" y="11" width="234" height="234" rx="50" fill="none" stroke="#cddcfb" opacity=".18" stroke-width="1.8"/>')+'<g transform="'+(compact?'translate(3 19) scale(1.015)':'translate(13 24) scale(.963)')+'">'+art+'</g></svg>';
(async()=>{
 const sizes=[16,20,24,32,40,48,64,96,128,256],head=Buffer.alloc(6+sizes.length*16);
 head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4);
 const chunks=[head];let offset=head.length;
 for(const [i,s] of sizes.entries()){
   const png=await sharp(Buffer.from(icon(s<=32)),{density:384}).resize(s).png().toBuffer(),t=6+i*16;
   head[t]=head[t+1]=s%256;head.writeUInt16LE(1,t+4);head.writeUInt16LE(32,t+6);
   head.writeUInt32LE(png.length,t+8);head.writeUInt32LE(offset,t+12);chunks.push(png);offset+=png.length;
 }
 fs.writeFileSync('native/Zhiyan.ico',Buffer.concat(chunks));
 console.log('Desktop icon: '+sizes.join('/'));
})().catch(e=>{console.error(e);process.exitCode=1})
