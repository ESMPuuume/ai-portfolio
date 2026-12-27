function stalePage(){return shell(5,[],'',empty(tr('这份内容已经移除','This item has been removed'),tr('可以从学习记录打开其他内容。','Go back to My study.'),btn(tr('我的学习','My study'),'go:review')))}
function binary64(s){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);
 const b=atob(s),u=new Uint8Array(b.length);
 for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 return u
}
function localImages(){
 const pool=new Map();
 for(const [k,v] of Object.entries(ART)){
   if(!v.startsWith('data:')||v.length<12000)continue;
   if(!pool.has(v))pool.set(v,URL.createObjectURL(new Blob([binary64(v.slice(v.indexOf(',')+1))],{type:v.slice(5,v.indexOf(';'))})));
   ART[k]=pool.get(v)
 }
 for(const k of ['city','chibi','scenes','jade'])document.documentElement.style.setProperty('--art-'+k,'url("'+ART[k]+'")')
}
function finishBoot(raw=''){
 if(!bootstrap)return;bootstrap=false;
 let err=false;
 if(raw){try{P=loadArchive(raw);auto=true;profileState='saved'}catch{err=true;profileBlocked=true;profileState='blocked'}}
 here={page:P.started?'home':'welcome',key:''};
 draw();
 document.documentElement.dataset.loaded='yes';
 const imgs=all('img',A).slice(0,8);
 Promise.allSettled(imgs.map(im=>im.decode())).then(()=>{document.documentElement.dataset.artready='yes'});
 if(err)say(tr('没能打开上次的档案。你可以用访客模式学习，或导入以前保存的档案。','Profile unavailable. Guest mode started.'),6500);
 if(!native)setTimeout(()=>window.showStudy(),760)
}
let shown=false;
window.showStudy=()=>{
 if(shown)return;shown=true;
 const logo=$('launch');
 if(logo){logo.classList.add('exit');setTimeout(()=>logo.remove(),400)}
 animate(one('.windDoor,.studyDesk'),[{transform:'translateY(14px)',opacity:.12},{transform:'none',opacity:1}],385);
 animate(one('.opening .art'),[{transform:'scale(1.035)'},{transform:'scale(1)'}],890)
};
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(!modalId&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&here.page!=='games'){e.preventDefault();run('universal');return}
 if(e.key==='Escape'&&!modalId&&here.page==='writing'&&currentDraft()&&editingState(currentDraft()).focus){run('focusDraft');return}
 const el=e.target,id=el.id,editing=el.matches('input,textarea,[contenteditable]');
 if(e.altKey&&!editing&&e.key==='ArrowLeft'&&!modalId){e.preventDefault();return moveBack()}
 if(e.key==='Escape'&&!modalId&&playing){e.preventDefault();stopAudio();draw();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();run('exportPick');return}
 if(e.key==='Enter'&&!e.shiftKey&&editing){
  const act=({deskQuery:'deskSearch',lensQuery:'lensFind',revision:'applyEdit',nickname:modalId==='setupProfile'?'autosave':'setname',quickQuery:'quickGo',coachQuestion:'coachAsk',dialogueTopic:'startChat',chatInput:'chatSend',lookupText:'dictSearch',readQuestion:'askRead',blankAnswer:'blankCheck',readReply:'readAnswer',ownTranslation:'saveOwn',recallInput:'recallCheck',miniSearch:'miniSearch'})[id]||(e.ctrlKey?({translateText:'translateNow',composeText:'proofWrite',readSource:'readOpen'})[id]:'');
  if(act){e.preventDefault();if(!e.repeat)run(act);return}
 }
 if(!modalId&&!editing&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&['retrain','voice'].includes(here.page)){
   const n='abc'.indexOf(e.key.toLowerCase()),k=n>=0?n:'123'.indexOf(e.key);
   const pick=here.page==='voice'?'listenPick':'trialPick',submit=here.page==='voice'?'listenSubmit':'checkTrial';
   if(k>=0&&one('[data-do="'+pick+':'+k+'"]')){e.preventDefault();run(pick+':'+k);return}
   if(e.key==='Enter'&&el===document.body&&one('[data-do="'+submit+'"]')){e.preventDefault();run(submit);return}
 }
 if(modalId||editing||e.ctrlKey||e.altKey||e.repeat||e.metaKey)return;
 const num='123456'.indexOf(e.key),letter='abcd'.indexOf(e.key.toLowerCase()),i=num>=0?num:letter;
 if(i>=0&&['first','quiz','basic'].includes(here.page)){const b=all('.pickword,.opt,.hzChoice',A)[i];if(b){e.preventDefault();b.click()}}
 if(e.key==='Enter'&&el===document.body&&['first','quiz','basic','order'].includes(here.page)){
  const b=all('.foot .btn[data-do]',A).at(-1);if(b){e.preventDefault();b.click()}
 }
});
window.addEventListener('beforeunload',e=>{if(!native&&auto&&dirty)saveLocal();if(!native&&dirty&&oldProfile()){e.preventDefault();e.returnValue=true}});
window.addEventListener('pagehide',()=>{stopAudio();if(auto&&dirty)saveLocal()});
localImages();setScale();
if(native){$('launch').hidden=true;$('launch').style.display='none';host.postMessage('load|0|');setTimeout(()=>{if(bootstrap)finishBoot('unreadable')},5000)}
else finishBoot(readOnDevice());
