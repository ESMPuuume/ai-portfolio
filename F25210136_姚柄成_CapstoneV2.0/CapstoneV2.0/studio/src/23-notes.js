const Notes=window.SentenceDesk;
const noteSegment=k=>Object.hasOwn(Notes.plans,k)?Notes.plans[k]:null;
const noteModel=k=>(qc().talks[k]??={draft:'',base:'',sent:'',note:'',done:false,help:false,changes:[]});
const noteHere=()=>here.page==='noteRoom'&&noteSegment(here.key)?noteModel(here.key):null;
const quoteMarker=(s,key)=>key&&s.includes(key)?s.split(key).map(x=>esc(x)).join('<mark>'+esc(key)+'</mark>'):esc(s);
const zyMast=(a,tools='')=>`<div class="zyTitle zyMast"><h1>${esc(a)}</h1>${gap}${tools}</div>`;
function markEntry(page,key,kind,title,sub,art='room',resume=true){
 if(!['enter','in','back'].includes(kind)||page!==here.page)return;
 if(kind==='back'&&P.history.some(h=>h.page===page&&h.key===key))return;
 rememberEntry(title,sub,art,page,key,resume)
}
function noteDiff(d){
 const unequal=d.base.trim()&&d.base.trim()!==d.draft.trim();
 if(!unequal)return '';
 const [x,y]=Notes.compare(d.base,d.draft),mark=(parts,old)=>parts.map(t=>t.keep?esc(t.value):old?'<s>'+esc(t.value)+'</s>':'<ins>'+esc(t.value)+'</ins>').join('');
 return `<div class="editCompare"><h3>${svg('Columns2',19)} ${tr('修改对照','Revision')}</h3><label>${tr('初稿','First version')}</label><p>${mark(x,true)}</p><label>${tr('修改后','Now')}</label><p>${mark(y,false)}</p></div>`
}
function composeQuick(k,d){
 if(k==='book'){
   const p=d.draft.includes('还');
   return item('BookOpen',p?'还':tr('查词','Dictionary'),p?'noteWord':'universal','quickHuan',17,p?tr('查询“还”','Look up 还'):'')
 }
 return item('BookOpen',tr('查词','Dictionary'),'universal','muted',17)
}
function coachMessage(k,d){
 const n=noteSegment(k),tip=Notes.observe(k,d.draft),show=d.help||d.done;
 const excerpt=n.lines.find(l=>l.includes(tip.proof))||n.lines.at(-1),base=show&&d.base&&d.base!==d.draft?Notes.observe(k,d.base):null;
 const reply=show&&(base&&base.kind!==tip.kind&&tip.kind==='noticed'?base.cue:tip.cue);
 const stamp=show&&tip.kind==='noticed'?0:show?2:1;
 return `<header class="noteTutor row">${an('',stamp)}<div><b>${tr('小安','An')}</b><small>${tr('写作辅导','Writing help')}</small></div>${gap}${item('Ellipsis','','noteInfo','muted',20,tr('反馈说明','How feedback works'))}</header>
 <div class="tutorScroll" id="tutorScroll">
 ${show?`<div class="originalQuote"><label>${tr('原消息','Message')}</label><p>${quoteMarker(excerpt,tip.proof)}</p></div>
 <p class="tutorTip">${esc(reply)}</p>${base&&reply!==tip.cue?'<p class="noteChange">'+esc(tip.cue)+'</p>':''}
 ${noteDiff(d)}`:`<div class="untouched">${sceneInk(n.scene)}${btn(tr('查看提示','Hint'),'noteGuide','','outline','Lightbulb')}</div>`}
 ${d.note?'<div class="noteStrategy"><label>'+esc(d.note.split('\n')[0])+'</label><p>'+esc(d.note.split('\n').slice(1).join('\n'))+'</p></div>':''}</div>
 ${show?`<div class="row tutorTools">${item(lmEnabled()?'Sparkles':'BookMarked',lmEnabled()?tr('本机 AI 选讲','Local AI tip'):tr('补充提示','Another hint'),'noteAI','green',17)}${gap}${k==='book'?item('BookOpen',tr('还的读音','Readings of 还'),'noteWord','muted',16):''}</div>`:''}`
}
function noteThread(k,n,d){
 const marked=Notes.observe(k,d.draft).proof;
 const quote=U.showQuote||d.help||d.done;
 return `<div class="whoLine row"><i class="zyFoto">${n.who.slice(0,1)}</i><b>${esc(n.who)}</b>${gap}${item('Languages',U.noteEnglish?'中文':'EN','noteEnglish','muted '+(U.noteEnglish?'used':''),17)}${sep}<span>${tr('模拟对话','Role play')}</span></div>
 <div class="bubbles" id="bubbles">${n.lines.map((s,i)=>`<div class="incoming">${quote?quoteMarker(s,marked):esc(s)}${U.noteEnglish?'<small>'+esc(n.english[i])+'</small>':''}</div>`).join('')}
 ${d.done&&d.sent?`<div class="outgoing">${esc(d.sent)}</div>`:''}
 ${d.done&&Notes.observe(k,d.sent).reply?'<div class="incoming answerBubble">'+esc(Notes.observe(k,d.sent).reply)+'</div>':''}
 </div>`
}
function noteCompose(k,d){
 return `<div class="composeField">${d.done?`<div class="row noteBottom">${item('PenLine',tr('继续修改','Edit'),'noteAgain','muted')}${gap}${btn(k==='book'?tr('新句辨音','A new sentence'):tr('换题练习','More practice'),'drill:'+(k==='book'?'return':noteSegment(k).skill),'ArrowRight')}</div>`:`<div class="row myReply"><b>${tr('我的回复','My reply')}</b>${gap}<span id="wordShortcut">${composeQuick(k,d)}</span></div>
 ${field('myReply',d.draft,tr('输入回复…','Type a reply in Chinese…'),350,'replyBox',3)}
 <div class="row noteBottom">${item('Undo2',tr('恢复初稿','Restore'),'noteRestore','muted',17)}${gap}
 ${k!=='book'?item('Lightbulb',tr('提示','Hint'),'noteGuide','green',17):''}${btn(tr('发送','Send'),'noteSend','','','Send')}</div>`}</div>`
}
function tales(k,d){
 if(k==='milk')return `<div class="zyCard proseCard">${sceneInk(2)}
 <div class="storyExcerpt"><div class="row primaryText">${svg('BookOpen',19)} ${tr('生活短篇','Short story')}</div>
 <h2>那杯热豆浆</h2><p>上次面试没过，我坐在厨房的地板上。</p><p>林舟没问什么，只递给我一杯热豆浆。</p><p>今晚，林舟在等面试结果。快十点的时候，我的手机亮了。</p></div></div>`;
 return `<div class="zyCard proseCard poemCard">${sceneInk(3)}
 <div class="storyExcerpt"><h3>杂诗三首·其二</h3><small>唐　王维</small><div class="poemText">君自故乡来，应知故乡事。<br>${tap('poemTerm','来日','poemTerm')}绮窗前，寒梅著花未？</div>
 ${U.poemEn?'<p class="poemEnglish">'+Notes.plans.home.english.join(' ')+'</p>':'<p class="termSense">来日　<span>你从故乡来的那一天。</span></p>'}</div></div>`
}
function essayPage(d){
 const prompt=Notes.plans.home.cue;
 return `<section class="zyCard essayPaper"><div class="row myReply">${svg('PenLine',19)}<b>${tr('随笔','Notebook')}</b>${gap}${item('History',tr('修改记录','Versions'),'noteVersions','muted',17)}</div>
 <p class="essayPrompt">${prompt}</p>
 ${d.base&&d.draft!==d.base?'<div class="originalQuote"><label>'+tr('初稿','Draft')+'</label><p>'+esc(d.base)+'</p></div>':''}
 <label>${tr('我的随笔','My note')}</label>${field('myReply',d.draft,tr('写一件惦记的小事…','A small thing you miss…'),440,'replyBox',4)}
 <div id="microHint">${microTip('home',d)}</div>
 <div class="row essayEnd">${item('BookOpen',tr('词典','Dictionary'),'universal','muted',17)}${gap}${item('Lightbulb',tr('小安提示','Hint'),'noteGuide','green')}${btn(tr('保存随笔','Save note'),'noteSave','','small','Save')}</div></section>`
}
function microTip(k,d){
 if(!d.help&&!d.done)return '';
 const tip=Notes.observe(k,d.draft);
 return `<div class="microTip">${an('',tip.kind==='noticed'?0:2)}<div><b>${tr('小安','An')}</b>${esc(tip.cue)}</div>${item('X','','noteClose','muted',17,tr('收起提示','Hide'))}</div>`
}
view('noteRoom',k=>{
 const n=noteSegment(k);if(!n)return stalePage();const d=noteModel(k),book=k==='book'||k==='shift',poem=k==='home';
 const tools=poem?item('Languages',U.poemEn?'中文':'English','notePoem','muted',17)+item('Bookmark',tr('收藏','Save text'),'starPoem','muted',17):item('History',tr('修改记录','Versions'),'noteVersions','muted',17)+item('Save',tr('保存草稿','Save draft'),'noteSave','muted',17);
 const board=`<section class="zyCard liveMessage">${noteThread(k,n,d)}${!book?'<div id="microHint">'+microTip(k,d)+'</div>':''}${noteCompose(k,d)}</section>`;
 return shell(k==='book'?4:2,[k==='book'?tr('消息改写','Messages'):poem?tr('古诗与随笔','Poetry'):tr('朋友之间','Between friends')],'correspondence',`<div class="zyContent lettersPane">${zyMast(tr(n.title,n.en),tools)}
 <div class="letterGrid ${book?'withTutor':'withScene'}">${book?board+'<aside id="noteTutor" class="zyCard tutorPane">'+coachMessage(k,d)+'</aside>':tales(k,d)+(poem?essayPage(d):board)}</div></div>`)
},(k,kind)=>{
 const n=noteSegment(k);if(!n)return;
 markEntry('noteRoom',k,kind,n.title,k==='home'?'古诗与随笔':k==='book'?'消息改写':'朋友之间',k==='book'?'library':'cinema');
 const b=$('bubbles');if(b&&noteModel(k).done)b.scrollTop=b.scrollHeight;
 if(kind==='enter'||kind==='talk')all('.incoming,.outgoing').forEach((el,i)=>animate(el,[{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'none'}],270,{delay:Math.min(260,70*i),fill:'backwards'}))
});
function noteTrail(k,d){if(d.draft.trim()&&d.changes.at(-1)!==d.draft){d.changes.push(d.draft);d.changes=d.changes.slice(-8)}}
bind('myReply',v=>{
 const d=noteHere();if(!d)return;
 d.draft=v;d.note='';U.noteMark=(U.noteMark||0)+1;
 const k=here.key;
 if($('wordShortcut'))$('wordShortcut').innerHTML=composeQuick(k,d);
 if($('noteTutor')&&d.help){const panel=$('tutorScroll'),s=panel?.scrollTop||0;$('noteTutor').innerHTML=coachMessage(k,d);$('tutorScroll').scrollTop=s}
 if($('microHint')&&d.help)$('microHint').innerHTML=microTip(k,d);
 changed()
});
on('noteEnglish',()=>{U.noteEnglish=!U.noteEnglish;draw('change')});
on('notePoem',()=>{U.poemEn=!U.poemEn;draw('change')});
on('poemTerm',()=>modal('poem','来日　lái rì','<p class="subcopy">这首诗里，“来日”指对方从故乡来的那一天。现代汉语中，“来日方长”里的“来日”指将来。</p>'));
on('starPoem',()=>addFile(Notes.plans.home.lines.join('\n'),{id:'poem',title:'杂诗三首·其二　王维',art:'stream',card:'C20'}));
on('noteWord',()=>{
 const d=noteHere();if(!d)return;
 if(!d.base&&d.draft.trim()){d.base=d.draft;noteTrail(here.key,d);changed()}
 U.returnTarget=here.key;U.lensLine='我还没还书。';U.sense=1;go('lens','return')
});
on('noteGuide',()=>{
 const d=noteHere();if(!d)return;
 const k=here.key,n=noteSegment(k);
 if(d.draft.trim()&&!d.base){d.base=d.draft;noteTrail(k,d)}
 d.help=true;const tip=Notes.observe(k,d.draft);
 addPoint(n.skill,'private.'+k,n.title,n.lines.join(''),d.draft,tip.cue,tip.kind==='revise'?'flag':'hint','draft',true);
 changed();draw('help');animate(one('.incoming mark')||one('.originalQuote')||one('.microTip'),[{backgroundColor:'#ffc456',transform:'translateY(4px)'},{transform:'none'}],640);
 if($('myReply'))focusField('myReply',true)
});
on('noteClose',()=>{const d=noteHere();if(!d)return;d.help=false;changed();draw('change')});
on('noteInfo',()=>modal('noteInfo',tr('写作辅导','Writing help'),'<p class="subcopy">'+tr('小安会核对原消息中的时间、对象和你的措辞。这里的建议使用本机规则。点“本机 AI 选讲”时，模型会从三种提示中选择一种。机器可能漏掉委婉的说法，最终措辞由你决定。','Hints check your wording against the message. Local AI selects a follow-up only when requested. Indirect replies can be missed. You choose the final wording.')+'</p>'));
on('noteAI',async()=>{
 const d=noteHere();if(!d)return;
 const k=here.key,n=noteSegment(k),tip=Notes.observe(k,d.draft),valid=guarded(),stamp=U.noteMark;
 const el=one('[data-do="noteAI"]');if(!el||el.disabled)return;
 el.innerHTML=spin(tr('选讲中','Choosing'));el.disabled=true;
 const choice=await pickApproach(n.skill,n.lines.join(''),d.draft,tip.cue,n.vars,d.draft!==d.base&&!!d.base);
 if(!valid()||U.noteMark!==stamp)return;
 d.note=choice.title+'\n'+choice.text;changed();draw('change');const panel=$('tutorScroll');if(panel)panel.scrollTop=panel.scrollHeight
});
on('noteRestore',()=>{
 const d=noteHere();if(!d)return;
 if(!d.base||d.base===d.draft)return say(tr('还没有另一份初稿。','No other version yet.'));
 noteTrail(here.key,d);d.draft=d.base;d.note='';d.done=false;changed();draw('change');focusField('myReply',true)
});
on('noteSave',()=>{
 const d=noteHere();if(!d||!d.draft.trim())return focusField('myReply');
 if(!d.base)d.base=d.draft;
 noteTrail(here.key,d);const n=noteSegment(here.key);
 addPoint(n.skill,'private.'+here.key,n.title,n.lines.join(''),d.draft,Notes.observe(here.key,d.draft).cue,d.base!==d.draft?'edit':'practice','draft');
 changed();say(auto?tr('已加入草稿箱。','Added to drafts.'):tr('已保留在本次学习中。退出前可导出档案。','Saved in this session. Export to keep it.'))
});
on('noteVersions',()=>{
 const d=noteHere();if(!d)return;
 const versions=[...new Set([d.base,...d.changes,d.draft].filter(Boolean))].reverse();U.versions=versions;
 modal('edits',tr('修改记录','Revisions'),versions.length?'<div class="versionsList">'+versions.map((t,i)=>tap('noteVersion:'+i,'<span>'+esc(t)+'</span>'+gap+svg('Undo2',18))).join('')+'</div>':empty(tr('暂无修改','No drafts'),tr('保存草稿或查看提示时会保留一份原文。','Use Save or Hint to keep a version.')))
});
on('noteVersion',i=>{const d=noteHere();if(!d||!U.versions?.[+i])return;noteTrail(here.key,d);d.draft=U.versions[+i];d.note='';d.done=false;changed();closePanel();draw('change')});
on('noteAgain',()=>{const d=noteHere();if(!d)return;d.done=false;changed();draw('change');focusField('myReply',true)});
on('noteSend',()=>{
 const d=noteHere();if(!d||!d.draft.trim())return focusField('myReply');
 const k=here.key,n=noteSegment(k),tip=Notes.observe(k,d.draft);
 if(!d.base)d.base=d.draft;noteTrail(k,d);
 d.sent=d.draft;d.done=true;
 addPoint(n.skill,'private.'+k,n.title,n.lines.join(''),d.draft,tip.cue,tip.kind==='revise'?'flag':d.draft!==d.base?'edit':'practice','draft',d.help);
 changed();draw('talk')
});

on('dropReply',k=>{
 if(!noteSegment(k)||!qc().talks[k])return;
 caution(tr('移除这次写作？','Remove this work?'),tr('将移除这个任务的草稿、修改记录和相关写作反馈。换题练习与已导出的文件保留。','This removes the draft and feedback. Other exercises and exports will remain.'),'confirmDropReply:'+k,tr('移除','Remove'))
});
on('confirmDropReply',k=>{
 if(!noteSegment(k)||!qc().talks[k])return;
 const id=noteSegment(k).skill;
 delete qc().talks[k];qc().events=qc().events.filter(x=>x.q!=='private.'+k);
 delete qc().notes['later.'+id];if(U.adapt)delete U.adapt[id];delete U.undoRecent;
 const keep=h=>h.page!=='noteRoom'||h.key!==k;P.history=P.history.filter(keep);
 if(P.last&&!keep(P.last))P.last=P.history.find(h=>!['dict','lens','translate'].includes(h.page))||null;
 trail=trail.filter(keep);ahead=ahead.filter(keep);closePanel();changed();draw('change')
});
