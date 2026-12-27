// A local learning profile is optional. Never write to disk before the learner opts in.
// No remote account, password or upload. A browser profile is confined to this page.
const localSlot='zhiyan.practice.2:'+location.pathname;
let browserCopy=null,profileState='guest',profileTime=0,forgetJob=null,profileBlocked=false;
function readOnDevice(){
 try{browserCopy=localStorage.getItem(localSlot);return browserCopy===null?'':browserCopy||'unreadable'}
 catch{return ''}
}
function saveLabel(){
 if(profileState==='blocked')return tr('保存受限','Unavailable');
 if(profileState==='error')return tr('保存失败','Save failed');
 if(profileState==='deleting')return tr('正在清除','Clearing…');
 if(!auto)return tr('访客模式','Guest mode');
 if(profileState==='writing'||dirty)return tr('正在保存','Saving…');
 return native?tr('已存本机','Saved on PC'):tr('浏览器已存','Saved here')
}
function savingStatus(){
 if(profileBlocked)return tr('上次的档案暂时无法读取。已保留原文件，请先导出本次练习。','The old profile cannot be opened. Export this session first.');
 if(profileState==='error')return tr('未写入。请重试或导出档案。','Save failed. Retry or export your work.');
 if(!auto)return tr('访客模式 · 只保留本次学习','Guest · temporary session');
 return profileState==='writing'||dirty?tr('正在保存…','Saving…'):(native?tr('已保存到本机','Saved on this PC'):tr('已保存到此浏览器','Saved in this browser'))+(profileTime?'  '+new Date(profileTime).toLocaleTimeString(zh()?'zh-CN':'en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}):'');
}
function refreshSave(){
 const state=profileBlocked?'blocked':profileState;
 document.body.dataset.save=state;
 for(const n of all('[data-save-line]')){n.textContent=saveLabel();n.title=savingStatus()}
 for(const n of all('[data-save-status]'))n.textContent=savingStatus();
 if($('draftStatus')&&auto)$('draftStatus').textContent=savingStatus();
 const b=one('[data-do="retryLocal"]',$('panel'));
 if(b)b.hidden=profileState!=='error'||profileBlocked;
}
function writeFailed(reason){
 const first=profileState!=='error';
 profileState='error';dirty=true;
 if(reason==='conflict'){profileBlocked=true;profileState='blocked'}
 refreshSave();
 if(first)say(reason==='conflict'?tr('另一窗口的档案有更新。为避免覆盖，请导出当前记录，再重新打开。','The saved profile changed elsewhere. Export your work before reopening.'):tr('学习档案没有保存成功。请打开个人档案重试或导出。','Not saved. Open your profile to retry or export.'),5500)
}
function confirmWrite(n,receipt){
 if(n!==revision||!auto||forgetJob)return;
 if(receipt!=='ok')return writeFailed(receipt);
 dirty=false;profileState='saved';profileTime=Date.now();refreshSave()
}
function saveLocal(){
 clearTimeout(writeTimer);
 if(!auto||profileBlocked||forgetJob||!dirty)return;
 let raw;
 try{raw=L.serialize(P);loadArchive(raw)}
 catch(e){writeFailed();warnSize(e);return}
 profileState='writing';refreshSave();
 try{
  if(native){host.postMessage('remember|'+revision+'|'+raw);return}
  if(localStorage.getItem(localSlot)!==browserCopy)return writeFailed('conflict');
  localStorage.setItem(localSlot,raw);
  browserCopy=raw;
  if(localStorage.getItem(localSlot)!==raw)return writeFailed('conflict');
  confirmWrite(revision,'ok')
 }catch{writeFailed()}
}
function beginLocal(){
 if(profileBlocked||forgetJob)return;
 const requested=$('nickname')?safeValue('nickname',12).trim():P.name;
 P.name=requested;auto=true;profileState='writing';changed();saveLocal();
 if(modalId==='setupProfile'){closePanel();draw('stay')}
 else{draw('stay');account()}
 refreshSave()
}
function setupProfile(){
 if(auto||profileBlocked)return account();
 modal('setupProfile',tr('本机学习档案','Local profile'),`
  <div class="profileIdentity row">${av()}${textin('nickname',P.name,tr('给自己取个昵称（选填）','Nickname (optional)'),12,'boxInput')}</div>
  <p class="subcopy">${tr('自动保存练习记录、草稿和游戏进度。下次打开知言，可以继续学习。','Save practice, drafts and games automatically. Come back to your progress next time.')}</p>
  <div class="savePrivacy">${svg('ShieldCheck',19)}<span>${privacyNote()}</span></div>
  <div class="row modalFooter">${gap}${btn(tr('保持访客模式','Stay a guest'),'close','','outline')}${btn(tr('开启自动保存','Save automatically'),'autosave','','','Check')}</div>`)
}
function privacyNote(){
 return native?tr('仅保存在当前 Windows 账户，不上传。公用电脑建议使用访客模式。','Stays in this Windows account. Use guest mode on a shared PC.'):tr('仅存于当前浏览器，同一浏览器可读取。请勿在公用机开启。清除数据或更换文件位置前先导出。','Only in this browser. Other users of it can read your profile. Export before clearing data or moving the file.')
}
function finishForget(n,ok){
 if(!forgetJob||n!==forgetJob.n)return;
 const how=forgetJob.how;forgetJob=null;
 if(!ok){profileState='error';refreshSave();say(tr('未能清除，请保留当前窗口并检查档案。','Could not remove the saved profile.'),5600);return}
 auto=false;profileTime=0;profileState='guest';browserCopy=null;clearTimeout(writeTimer);
 if(how==='all'){cleanSession();go('welcome','','reset')}
 else{dirty=true;draw();if(modalId==='confirm')account()}
 refreshSave()
}
function forgetProfile(how){
 if(forgetJob||!['all','keep'].includes(how))return;
 const n=++revision;forgetJob={how,n};clearTimeout(writeTimer);
 if(!auto||profileBlocked)return finishForget(n,true);
 profileState='deleting';refreshSave();
 try{
  if(native){host.postMessage('forget|'+n+'|');return}
  if(localStorage.getItem(localSlot)!==browserCopy){forgetJob=null;return writeFailed('conflict')}
  localStorage.removeItem(localSlot);finishForget(n,localStorage.getItem(localSlot)===null)
 }catch{finishForget(n,false)}
}
on('setupProfile',setupProfile);
on('retryLocal',()=>{if(auto&&!profileBlocked){dirty=true;saveLocal()}});
window.addEventListener('storage',e=>{if(!native&&auto&&(e.key===null||e.key===localSlot)&&e.newValue!==browserCopy)writeFailed('conflict')});
