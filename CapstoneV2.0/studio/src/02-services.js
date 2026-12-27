// Personal devices can opt in to a single protected local profile.
// Guests never persist automatically. Sound is always off on launch or profile change.
let dirty=false,revision=0,writeTimer=0,auto=false,bootstrap=true;
const oldProfile=()=>Object.values(P.campus.sheets).some(v=>v.done||v.picks.some(Boolean))||P.campus.starred.length||P.campus.events.length||Object.keys(P.campus.talks).length||P.campus.game||Object.keys(P.campus.notes).length||P.events.length||P.convos.length||P.files.length||P.drafts.length||P.vocab.length||P.history.length||P.translation||P.topic||P.material||P.query||P.name;
function changed(){
 dirty=true;revision++;
 if(!auto||profileBlocked||forgetJob)return;
 profileState='writing';refreshSave();clearTimeout(writeTimer);writeTimer=setTimeout(saveLocal,320)
}
function warnSize(e){say(e?.message==='size'?tr('档案较大，请整理草稿或导出精简进度。','Please reduce drafts or export progress only.'):tr('学习记录未能通过校验。请先保留这个窗口，导出精简进度。','Invalid record. Keep this session open and export progress only.'),5800)}
window.saveOnExit=()=>{if(auto&&dirty&&!forgetJob)saveLocal()};
window.savePending=()=>!!(forgetJob||auto&&dirty&&profileState==='writing');
window.needsExitNotice=()=>!!(forgetJob||dirty&&(oldProfile()||auto));
function cleanSession(profile=L.fresh()){
 pauseSheet();clearTimeout(writeTimer);stopAudio();soundOK=false;
 sessionId++;revision++;dirty=false;cancelWork();P=profile;U={};trail=[];ahead=[];closePanel();
}
function stopAudio(){
 if(typeof silenceVoice==='function')silenceVoice();
 if(playing){const v=playing;playing=null;v.onended=v.onpause=v.onerror=v.ontimeupdate=null;v.pause();v.removeAttribute('src');v.load()}
 const mark=one('.nowPlaying');if(mark)mark.classList.remove('nowPlaying');
}
on('sound',()=>{
 if(soundOK){stopAudio();soundOK=false;closePanel();draw();return say(tr('已静音。','Muted.'))}
 modal('sound',tr('开启本次听力声音？','Enable listening audio?'),`<p class="subcopy">${tr('只有你点击播放时才会播放示范音。公共场合请先戴好耳机。下次启动仍默认静音。','Examples play only when you press Play. Please use headphones in public. Sound resets when you leave.')}</p><div class="row modalFooter">${btn(tr('保持静音','Stay muted'),'close','','outline','VolumeX')}${gap}${btn(tr('本次开启','Enable audio'),'unmute','','','Headphones')}</div>`)
});
on('unmute',()=>{soundOK=true;closePanel();draw();say(tr('已允许听力播放，点击播放键开始。','Audio enabled. Press Play when ready.'))});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing){stopAudio();draw()}if(auto&&dirty)saveLocal()}});
const levelCodes=['0',...CUR.levels];
function levelRail(prefix='level'){
 return '<div class="levelRow">'+levelCodes.map(k=>tap(prefix+':'+k,k==='0'?tr('入门','New'):k.replace('-','–'),P.level===k?'on':'','aria-pressed="'+(P.level===k)+'"')).join('')+'</div>'
}
function levelDialog(){
 modal('level',tr('我想练到哪一级？','Choose your target'),`<div class="subcopy">${tr('这里的 HSK 等级只帮助你选内容。你可以随时调整，不会清空进度。','This changes the suggested practice. Your work stays here.')}</div>${levelRail()}<p class="subcopy">${levelHint()}</p>${btn(tr('去选课','See courses'),'go:courses','ArrowRight','soft')}`)
}
function levelHint(){return [
 tr('零基础 · 先认图和拼音。','Start with pictures and pinyin.'),
 tr('HSK 1–2 · 认常用字，读懂生活里的短句。','HSK 1–2 · Try short everyday sentences.'),
 tr('HSK 3–4 · 在对话中说明时间、原因和请求。','HSK 3–4 · Communicate a change or request.'),
 tr('HSK 5–6 · 理清条件、顺序与句子间的关系。','HSK 5–6 · Link ideas, conditions and sequences.'),
 tr('HSK 7–9 · 读懂一段话，用文中的例子说明你是否同意作者的看法。','HSK 7–9 · Use evidence and describe data precisely.')
][Math.ceil(levelCodes.indexOf(P.level)/2)]}
on('levels',levelDialog);
on('level',k=>{if(!levelCodes.includes(k))return;P.level=k;delete U.courseStage;changed();closePanel();draw('change');say(tr('当前学习目标　','Target　')+levelText())});
function switcher(name,desc,value,doit){
 return tap(doit,`<span><b>${esc(name)}</b><small>${esc(desc)}</small></span>${gap}<i></i>`,'switcher '+(value?'isOn':''),'role="switch" aria-checked="'+value+'"')
}
function settings(){
 modal('settings',tr('学习设置','Settings'),`
 <div class="choiceRow row"><strong>${tr('界面语言','Interface')}</strong>${gap}${language()}</div>
 <div class="choiceRow row"><strong>${tr('我的目标','My target')}</strong>${gap}${item('Target',levelText()+svg('ChevronRight',17),'levels','green')}</div>
 ${switcher(tr('减少动效','Reduce motion'),mediaReduced.matches?tr('系统已开启减少动态效果。','Reduced by your system.'):tr('关闭滑入、按钮回弹和词卡飞入。','Skip transitions, taps and moving cards.'),noMotion(),'toggle:reduced')}
 ${switcher(tr('放大阅读文字','Larger reading text'),tr('放大材料、题干和学习对话。','Increase passage, prompt and message text.'),P.large,'toggle:large')}
 ${switcher(tr('本机生成式辅导','On-device tutoring'),lmInstalled()?tr('只在你点请求时，把相关句子交给本机模型。','Use the local language model on request.'):native?window.__zhiyanAssets?.vc===false?tr('这台电脑缺少 Visual C++ v14 x64 运行库，可继续使用教学卡与翻译。','Visual C++ v14 x64 runtime missing. Other tools remain available.'):tr('本机模型文件不完整。可继续用教学卡，或重新解压桌面版。','Model files are incomplete. Extract the full bundle.'):tr('此版本可用教学卡与规则提示。生成辅导需要完整桌面版。','The full desktop edition adds generated guidance.'),lmInstalled()&&P.allowLM,'toggle:allowLM')}
 <div class="row modalFooter">${item('Info',tr('关于与许可','About & credits'),'credits','muted')}${gap}${btn(tr('学习档案','My profile'),'account','ArrowRight','soft')}</div>`)
}
on('settings',settings);
on('toggle',k=>{if(!['reduced','large','allowLM'].includes(k))return;
 if(k==='reduced'&&mediaReduced.matches)return say(tr('请在系统里调整减少动态效果。','Your system has reduced motion enabled.'));
 if(k==='allowLM'&&!lmInstalled())return run('credits');
 P[k]=!P[k];if(k==='allowLM'&&!P[k])cancelWork();changed();draw();settings()
});
on('credits',()=>modal('credits',tr('关于知言　2.2.1','Zhiyan 2.2.1'),`<p class="subcopy">${tr('中文自习室 · 本机离线运行。练习为自编材料，等级仅供选课。练习结果与模型建议不用于正式测评。','An offline Chinese study room. Original activities for practice, not an official examination.')}</p><div class="caps"><p>${svg('BookA')} CC-CEDICT · MDBG · CC BY-SA 4.0</p><p>${svg('AudioLines')} Audio-CMN · Chen Wang, Hugo Pierre Lopez · CC BY-SA 4.0</p><p>${svg('Brain')} ${available('read')?'BGE-small-zh · OPUS-MT zh–en':tr('基础词典与教学提示','Dictionary & study notes')} ${lmInstalled()?' · Qwen2.5 1.5B':''}</p></div><details><summary>${tr('查看原始许可与鸣谢','Licenses & acknowledgements')}</summary><pre>${esc($('creditsText').textContent)}</pre></details>`,'wide'));
function account(){
 modal('account',tr('我的学习档案','My learning profile'),`<div class="row nick">${av()}${textin('nickname',P.name,tr('昵称（可留空）','Nickname (optional)'),12,'boxInput')}${btn(tr('确定','Set'),'setname','','outline small')}</div>
 <div class="profileReceipt row"><i></i><strong data-save-status role="status">${esc(savingStatus())}</strong>${gap}<button class="line green" data-do="retryLocal" ${profileState==='error'&&!profileBlocked?'':'hidden'}>${tr('重试','Retry')}</button></div>
 ${profileBlocked?'':switcher(tr('自动保存学习记录','Save automatically'),tr('保留进度和草稿，下次打开时继续。','Keep your work and continue next time.'),auto,'autosave')}
 <div class="savePrivacy">${svg('ShieldCheck',18)}<span>${privacyNote()}</span></div>
  <div class="caps row">${svg('NotebookPen')} ${P.vocab.length} ${tr('个词','words')}　·　${P.drafts.length} ${tr('篇草稿','drafts')}　·　${P.convos.length} ${tr('段对话','chats')}</div>
 <div class="row modalFooter">${btn(tr('导出档案','Export'),'exportPick','','','Download')}${btn(tr('导入档案','Import'),'import','','outline','Upload')}${gap}${item('LogOut',tr('重新开始','Reset'),'reset','dangerText')}</div>`)
}
on('account',account);
on('setname',()=>{P.name=safeValue('nickname',12).trim();changed();closePanel();draw()});
on('autosave',()=>{
 if(auto)return caution(tr('关闭自动保存？','Turn off automatic saving?'),tr('本机副本将被删除，当前窗口和已导出的文件会保留。','Deletes this saved profile only. This session and previous exports stay intact.'),'forget:keep',tr('关闭并删除','Delete saved copy'));
 beginLocal()
});
on('forget',forgetProfile);
on('reset',()=>caution(tr('要从头开始吗？','Start over?'),tr('清空此窗口的记录和本机自动保存的档案，已导出的文件会保留。','This clears the current session and remembered copy. Exports will stay intact.'),'forget:all',tr('清空并重来','Clear & reset')));
on('exportPick',()=>modal('exportPick',tr('带走哪些内容？','What should we include?'),`<p class="subcopy">${tr('导出文件是普通的 JSON 文本。完整档案含文章、对话、送别卡与游戏进度。精简进度只保留学习点和作答状态。','Exports are plain JSON. A complete profile includes your writing and chats. Keep it private.')}</p>
 <div class="vstack">${btn(tr('完整档案 · 含原文','Full profile with texts'),'export:full','','','Download')}${btn(tr('精简进度 · 仅学习点和作答状态','Progress only, without texts'),'export:min','','outline','ShieldCheck')}</div>`));
const pendingExports=new Map();
on('export',type=>{
 let raw='';try{raw=L.serialize(P,type==='min');loadArchive(raw)}catch(e){return warnSize(e)}
 const stamp=new Date().toISOString().replace(/[^\d]/g,'');closePanel();
 if(native){pendingExports.set(stamp,[sessionId,revision,type]);host.postMessage('save|'+stamp+'|'+raw)}
 else{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download='知言_'+stamp+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say(tr('已请求导出。请在下载文件夹里查看。','Check your Downloads folder for the export.'))
 }
});
window.savedReceipt=(stamp,ok)=>{
 const record=pendingExports.get(stamp);pendingExports.delete(stamp);if(!record||record[0]!==sessionId)return;
 if(ok&&record[1]===revision&&record[2]==='full'&&(!auto||profileState==='error'||profileBlocked))dirty=false;
 say(ok?tr('档案已导出。','Export saved.'):tr('未导出档案，当前进度仍在。','Not exported. Your work is still here.'))
};
on('import',()=>$('loadProfile').click());
$('loadProfile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>L.limit)throw Error();
  const incoming=loadArchive(await f.text());U.incoming=incoming;
  caution(tr('导入这份档案？','Use this profile?'),tr('导入将替换当前进度，已开启自动保存时也会更新本机副本。请先导出要保留的记录。','Import replaces current work, including your automatic save if enabled. Export first to keep a copy.'),'importNow',tr('导入','Import'))
 }catch{say(tr('无法读取，请选择知言 2.0 至 2.2 导出的学习档案。','Choose a valid Zhiyan 2.0–2.2 profile.'),4700)}
};
on('importNow',()=>{const other=U.incoming;if(!other)return;cleanSession(other);go('home','','reset');changed();say(tr('已打开学习档案。','Profile loaded.'))});
function record(row){
 const e=L.remember(P,row);if(['miss','flag'].includes(row.out))delete qc().notes['later.'+row.k];if(here.page!=='review')delete U.review;P.retired=P.retired.filter(x=>x!==e.k);changed();return e
}
function graded(item,ok,used=false){
 const e=L.answer(P,item,ok,{hint:used});if(!ok)delete qc().notes['later.'+item.k];if(here.page!=='review')delete U.review;P.retired=P.retired.filter(x=>x!==e.k);changed();return e
}
