// Sequential UI checks. No logins or network connections. Audio output is suppressed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
process.chdir(root);
for(const p of ['checks','game/proof'])fs.mkdirSync(p,{recursive:true});
function verify(name,cwd='.',...opt){
 const result=spawnSync(process.execPath,['qa/'+name+'.cjs',...opt],{cwd,stdio:'inherit',windowsHide:true});
 if(result.error)throw result.error;
 if(result.status!==0)throw Error('Failed: '+cwd+'/'+name+' '+opt.join(' '))
}
for(const name of 'teaching phonetics22 chart22 first message bridge speech classroom22 exam diagnosis shelves layout typography navigation22 regress gameedge gameframes22 portrait story'.split(' '))verify(name);
verify('travel','.','--plain');
if(fs.existsSync('studio/build/Travel.html'))verify('travel');
for(const name of 'rules counter games album'.split(' '))verify(name,'game');
for(let i=0;i<3;i++)verify('story','game',String(i),...(i===1?['reverse']:[]));
console.log('PASS UI suite. Browser checks are separate from the optional Windows host test.');
