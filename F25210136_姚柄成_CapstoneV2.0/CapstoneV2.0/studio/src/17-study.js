const studyTabs=()=>[['review','专项复习','Skills'],['vocab','生词本','Words'],['mistakes','错题与修改','Mistakes'],['marks','标记','Saved'],['drafts','草稿','Drafts'],['files','材料','Texts'],['chats','对话','Chats'],['history','最近打开','History']];
function newReview(k=''){
 const pending=trackList().filter(v=>v.stage!=='later'||v.due<Date.now());
 const batch=k?[L.profile(P,k)]:pending.slice(0,4);
 U.review={steps:batch.map(s=>({k:s.k,from:s.anchor||null,done:false,pick:-1,help:false,neural:U.nextVector?.[s.k]?.at===s.anchor?.at&&!!s.anchor,quiz:chooseNext(s.k,s.anchor?.q,U.nextVector?.[s.k]?.at===s.anchor?.at?U.nextVector?.[s.k]?.v:null)})).filter(x=>x.quiz),index:0,seq:uid('rev')};
 return U.review
}
function reviewSheet(){
 const rs=U.review||newReview(),step=rs.steps[rs.index];
 if(!step&&reviewing().length){const s=focusList()[0]||reviewing()[0];return empty(skillName(s.k),tr('打开练习记录，查看上一次的作答。','Check your last answer and try another.'),btn(tr('练习记录','Practice log'),'go:river:'+s.k))}
 if(!step)return empty(tr('先试一题，回来再复习','Your next review starts here'),tr('查过、收藏过和做过的内容会出现在这里。','Your words and practice will shape your review.'),btn(tr('选一项练习','Choose an activity'),'go:practice'));
 const q=step.quiz,done=step.done,x=step.pick,fail=x>=0&&!done,ex=esc(q.text);
 const text=step.k==='C07'?ex.replace(/还/g,'<mark>还</mark>'):step.k==='C08'?ex.replace(/得/g,'<mark>得</mark>'):ex;
 const prior=P.events.some(e=>e.q===q.id&&e.k===q.k&&['fix','solo','guided','repeat','miss','hint'].includes(e.out));
 const info=step.from?.src||topic(q.k).name;
 return `<div class="reviewBar row">${svg('RotateCcw',18)}<b>${tr('换句话再练','Try a new example')}</b>${sep}
 <span>${tr('来自','From ')}${esc(info)}</span>${gap}${step.neural?'<small class="green">'+tr('本机语义匹配','Local semantic match')+'</small>':''}<span>${rs.index+1} / ${rs.steps.length}</span>${prog(rs.index+1,rs.steps.length)}</div>
 <div class="reviewSheet panel"><p class="revQuestion">${esc(q.q)}</p><div class="revEx">${text}</div>
 <div class="revOpts ${q.choices.length===3?'three':''}">${q.choices.map((t,i)=>tap(done?'':'revPick:'+i,`<span>${'ABCD'[i]}</span>${esc(t)}${gap}${svg(done&&i===q.ans?'CircleCheck':x===i&&fail?'CircleX':'Circle',20)}`,'rOpt '+(x===i?(done?'rRight':'rWrong'):''))).join('')}</div>
 <div class="revAns ${done?'revGood':''}">${done||fail||step.help?`${an()}<div><b>${done?esc(outcomeText(step.event)):fail?tr('再想一想','Think again'):tr('一个线索','A hint')}</b><p>${esc(done?q.why:q.tip)}</p></div>`:svg('MousePointer2',17)+tr(prior?'这是旧题。再做一次，不会重复计为独立答对。':'选一个答案，看解释。',prior?'Repeat practice.':'Choose one answer to see why.')}</div>
 </div><div class="reviewEnd row">
 ${item('History',tr('回看原句','See the original'),'revOriginal','green')}${gap}
 ${!done?item('Lightbulb',tr('提示','Hint'),step.help?'':'revHint','muted'):item('MessagesSquare',tr('听小安解释','Ask An'),'coach:'+q.k,'green')}
 ${btn(done?rs.index===rs.steps.length-1?tr('查看小结','Summary'):tr('下一题','Next'):tr('稍后再练','Later'),'revNext','ArrowRight',done?'':'outline')}</div>`
}
function sourceButton(ev){
 if(!ev)return '';
 const things=[['drafts','writing'],['files','article'],['convos','chat']];
 for(const [k,page] of things)if(P[k].some(t=>t.id===ev.q))return btn(tr('回到原处','Open original'),'go:'+page+':'+ev.q,'ArrowUpRight','outline small');
 if(T.catalog[ev.q])return btn(tr('重做原题','Retry original'),'single:'+ev.q,'RotateCcw','outline small');
 if(ev.src==='词典'&&ev.text)return btn(tr('打开原句','Original'),'evidenceWord','BookA','outline small');
 return ''
}
function evidenceDialog(k,ev){
 const s=L.profile(P,k);U.evidence=ev;
 modal('evidence',topic(k).name,`<div class="fine">${esc(L.shortTitles[s.stage])}　·　${esc(reason(s))}</div>
 ${ev?evidenceLine(ev):''}${s.recent.filter(x=>x!==ev).slice(0,3).map(t=>evidenceLine(t,false)).join('')}
 <div class="row modalFooter">${sourceButton(ev)}${gap}${btn(tr('问小安','Coach'),'coach:'+k,'ArrowRight','soft small')}</div>`)
}
on('evidenceWord',()=>openLookup(U.evidence?.text||''));
on('revOriginal',()=>{const step=U.review?.steps[U.review.index];if(!step)return;if(!step.done&&!step.help)run('revHint');evidenceDialog(step.k,step.from)});
on('revHint',()=>{
 const st=U.review?.steps[U.review.index],q=st?.quiz;if(!q||st.done||st.help)return;
 st.help=true;record({k:q.k,q:q.id,src:'今日复习',text:q.text,a:'',why:q.tip,out:'hint'});draw('help')
});
on('revPick',v=>{
 const st=U.review?.steps[U.review.index],q=st?.quiz;if(!q||st.done||st.pick===+v)return;
 st.done=+v===q.ans;st.pick=+v;st.event=graded({k:q.k,q:q.id,src:'今日复习',text:q.text,a:q.choices[+v],why:q.why},st.done,st.help);
 draw(st.done?'done':'feedback');
 if(st.done)one('[data-do="revNext"]')?.focus({preventScroll:true});else one('.reviewSheet [data-do^="revPick:"]:not(.rWrong)')?.focus({preventScroll:true})
});
on('revNext',()=>{
 const r=U.review;if(!r)return;
 if(r.index+1<r.steps.length){r.index++;draw('next');return}
 const solo=r.steps.filter(s=>s.event?.out==='solo').length,finished=r.steps.filter(t=>t.done).length;
 modal('reviewEnd',tr('这一组练习结束了','Set finished'),`<div class="coachhead row">${an()}<div><h3>${tr('完成','Completed')} ${finished} / ${r.steps.length}</h3><small>${tr('独立答对新题','New answers without help')} ${solo}</small></div></div><div class="vstack resultList">
 ${r.steps.map(z=>tap('coach:'+z.k,esc(topic(z.k).name)+gap+'<small>'+esc(outcomeText(z.event)||'稍后练')+'</small>'+svg('ChevronRight',16))).join('')}</div><div class="row modalFooter">${btn(tr('返回首页','Home'),'go:home','','outline')}${gap}${btn(tr('再练一组','New set'),'revAgain','RotateCcw')}</div>`)
});
on('revAgain',()=>{closePanel();newReview();draw('next')});
function rowItem(icon,title,summary,cmd,tail='',sub=''){
 const visual=typeof icon==='string'?cover(icon):icon?.glyph?pin(icon.glyph,icon.col||''):'';
 return `<div class="studyRow row"><button class="studyOpen"${hot(cmd)}>${visual}<div><b>${esc(slice(title,45))}</b><small>${esc(slice(summary,62))}</small></div>${gap}${sub?'<span>'+esc(sub)+'</span>':''}${svg('ChevronRight',18)}</button>${tail}</div>`
}
function delItem(field,id){return item('Trash2','','removeStudy:'+field+':'+id,'muted',17,tr('移除','Remove'))}
function renderRows(section){
 let cards='',title=tr('这里还没有内容','Nothing here yet'),caption='',cmd='go:practice',action=tr('去练习','Practise');
 if(section==='history'){
   cards=P.history.length?historyTools()+P.history.map(historyRow).join(''):U.undoRecent?historyTools()+empty(tr('暂无记录','No history'),''):'';
   caption=tr('从课程、对话、查词或阅读开始。','Open a lesson, chat, dictionary or text.')
 }else if(section==='vocab'){
   cards=P.vocab.map(x=>rowItem(null,x.word+(x.py?'　'+x.py:''),x.meaning||x.s,'inspectWord:'+x.id,btn(tr('练习','Try'),'wordPractice:'+x.id,'ArrowRight','soft small')+delItem('vocab',x.id))).join('');
   caption=tr('查到想记住的用法时，点「加入生词本」。','Save a word from the dictionary.');cmd='go:dict';action=tr('查一个词','Look up')
 }else if(section==='mistakes'){
   const ss=[...new Set(P.events.filter(e=>['miss','flag','fix','edit','guided'].includes(e.out)&&validTopic(e.k)).map(e=>e.k))].map(k=>L.profile(P,k)).sort((a,b)=>b.rank-a.rank);
   cards=ss.map(s=>rowItem({glyph:s.stage==='later'?'CheckCheck':'PencilLine',col:s.stage==='later'?'':'gold'},topic(s.k).name,(s.lastWeak?.src||s.anchor.src)+'　·　'+L.shortTitles[s.stage]+(s.independent?'　·　新题独立答对 '+s.independent+' 道':''),'trackInfo:'+s.k,btn(tr('换题练','Practise'),'reviewThis:'+s.k,'ArrowRight','soft small'),fmt(s.anchor.at))).join('');
   cards=reviewing().filter(s=>validSkill(s.k)&&s.recent.some(v=>['miss','flag','fix','edit','guided','hint'].includes(v.out))||validSkill(s.k)&&s.lastWeak).map(s=>rowItem({glyph:s.stage==='later'?'CheckCheck':'PencilLine',col:s.stage==='later'?'':'gold'},skillName(s.k),(s.lastWeak?.src||s.anchor.src)+'　·　'+outcome21(s.last),'go:river:'+s.k,btn(tr('练习','Try'),'drill:'+s.k,'ArrowRight','soft small'),fmt(s.last.at))).join('')+cards;
   title=tr('暂无需要回看的作答','No corrections yet');caption=tr('做错、改过和用过提示的内容会归到相应的学习点。','Mistakes and revisions are grouped by skill.')
 }else if(section==='marks'){
   cards=P.notes.filter(id=>T.catalog[id]).map(id=>{const q=T.catalog[id];return rowItem({glyph:'Bookmark'},topic(q.k).name,q.text||q.q,'single:'+id,item('BookmarkMinus','','unmark:'+id,'muted',19,tr('取消标记','Remove')))}).join('');
   caption=tr('做题时点「标记复习」就能回到这道题。','Bookmark a question to review it here.')
 }else if(section==='drafts'){
   cards=P.drafts.filter(d=>d.text||d.saved).slice().sort((a,b)=>b.at-a.at).map(d=>rowItem({glyph:'PenLine'},d.title+(d.example?' · 示例练习':''),d.text||d.assignment,'go:writing:'+d.id,delItem('drafts',d.id),fmt(d.at))).join('');
   const messages=Object.entries(qc().talks).filter(([k,d])=>noteSegment(k)&&d.draft).map(([k,d])=>rowItem({glyph:'MessageCircle'},noteSegment(k).title,d.draft,'go:noteRoom:'+k,item('Trash2','','dropReply:'+k,'muted',17,tr('移除','Remove')))).join('');
   cards=messages+cards;
   caption=tr('写一段话，可以回到这里接着改。','Write a few words and continue here.');cmd='skill:write';action=tr('开始写作','Write')
 }else if(section==='chats'){
   cards=P.convos.slice().sort((a,b)=>b.at-a.at).map(c=>rowItem(T.plan(c.type,c.topic).art||'room',c.title,c.messages.at(-1)?.text||c.topic,'go:chat:'+c.id,delItem('convos',c.id),fmt(c.at))).join('');
   caption=tr('对话会连同正在输入的内容一起保留。','Your conversations and unsent text will appear here.');cmd='skill:talk';action=tr('开始对话','Chat')
 }else if(section==='files'){
   cards=P.files.map(f=>rowItem(f.art||'room',f.title,f.text,'go:article:'+f.id,delItem('files',f.id),fmt(f.at))).join('');
   caption=tr('精读过的材料和提问会放在这里。','Find texts and questions here.');cmd='go:materials';action=tr('选材料','Read')
 }
 return `<div class="studyTable panel ${section}">${cards||empty(title,caption,btn(action,cmd))}</div>`
}
view('review',key=>{
 const tabs=studyTabs(),active=tabs.find(t=>t[0]===key)||tabs[0],tab=active[0];
 return shell(5,[tr(active[1],active[2])],'my',`<section class="studyArea"><div class="row meTitle"><h1>${tr('我的学习','My study')}</h1>${gap}
 ${item('NotebookTabs',tr('练习记录','Practice log'),'go:river','green',18)}
 ${item('FolderDown',tr('学习档案','Profile'),'account','muted',18)}</div>
 <div class="studyNav row">${tabs.map(([v,t,en])=>tap('studyTab:'+v,tr(t,en),v===tab?'active':'','aria-pressed="'+(v===tab)+'"')).join('')}</div>
 ${tab==='review'?reviewSheet():renderRows(tab)}</section>`)
},(key,kind)=>{
 if((key&&key!=='review')||!U.review||!available('read'))return;
 const s=U.review.steps[U.review.index];if(!s||s.neural||s.done||s.pick>=0||s.help||!s.from?.text)return;
 // Keep the question stable once shown. Cache a semantic suggestion for the next turn only.
 if(s.preparing)return;s.preparing=true;
 const sid=sessionId;
 compute('read',[T.clean(s.from.text+' '+s.from.a,400)||topic(s.k).name]).then(([v])=>{if(sid===sessionId)(U.nextVector??={})[s.k]={v,at:s.from.at}}).catch(()=>{})
});
on('studyTab',v=>{
 if(v==='history')return go('review','history');
 if(here.page!=='review')return go('review',v);
 if(v==='review'&&here.key!=='review')delete U.review;
 here={page:'review',key:v};closePanel();draw('tabs');$('main').scrollTop=0
});
on('trackInfo',k=>evidenceDialog(k,L.profile(P,k).lastWeak||L.profile(P,k).anchor));
on('reviewThis',k=>{newReview(k);if(here.page==='review'){here={page:'review',key:'review'};draw('tabs');$('main').scrollTop=0}else go('review','review')});
on('inspectWord',id=>{const x=P.vocab.find(t=>t.id===id);if(x)wordDialog(x.word,x.s,x.py,x.meaning,x.k)});
on('wordPractice',id=>{
 const x=P.vocab.find(t=>t.id===id);if(!x)return;
 if(validTopic(x.k)&&!['P05','G01'].includes(x.k))return run('reviewThis:'+x.k);
 if(x.s!==x.word&&x.s.includes(x.word)&&isChinese(x.s)&&x.word.length<4){
  const pick=R.tokenize(x.s).find(w=>x.word===w.w);if(pick)return makePersonalTask(x.s,pick)
 }
 U.recall=id;recallCard(x)
});
function recallCard(x){
 const cover=x.meaning||x.py||tr('回忆句子内容','Recall the sentence');
 modal('recall',tr('遮住原词，自己写','Recall the word'),`<p class="sourceEg">${esc(cover)}</p><p class="fine">${esc(x.py)}　·　${x.word.length} ${tr('个字','characters')}</p>
 <div class="row nick miniOpts">${textin('recallInput','',tr('写下收藏的原词','Enter the saved expression'),72,'boxInput')}${btn(tr('检查','Check'),'recallCheck','Check','small')}</div><div id="recallFeedback"></div>
 <div class="row modalFooter">${item('Eye',tr('看原词','Show word'),'recallHint','green')}${gap}${btn(tr('查用法','Lookup'),'lookupVocab:'+x.id,'ArrowRight','outline small')}</div>`);focusField('recallInput')
}
on('lookupVocab',id=>{const x=P.vocab.find(t=>t.id===id);if(x)studyLookup(x.word)});
on('recallCheck',()=>{
 const x=P.vocab.find(t=>t.id===U.recall);if(!x)return;
 const v=safeValue('recallInput',72).trim();if(!v)return focusField('recallInput');
 const yes=x.word===v;
 record({k:x.k,q:x.id,src:'生词本',text:x.s,a:v,out:yes?'pass':'practice'});
 $('recallFeedback').textContent=yes?tr('和你收藏的原词一样。','Matches your word.'):tr('这次和原词不同。相近的词也可能有道理。','Different from the saved word. A synonym may also fit.');
 animatePanel($('recallFeedback'))
});
on('recallHint',()=>{const x=P.vocab.find(t=>t.id===U.recall);if(x)$('recallFeedback').textContent=x.word+'　'+x.py});
on('unmark',id=>{P.notes=P.notes.filter(q=>q!==id);changed();draw('change')});
on('removeStudy',(collection,id)=>{
 if(!['drafts','files','convos','vocab'].includes(collection))return;
 const x=P[collection].find(t=>t.id===id);if(!x)return;
 caution(tr('移除这条内容？','Remove this item?'),tr('这条内容和相连的记录将从当前学习档案移除。已经导出的文件不受影响。','This removes the item and its linked activity from the current profile.'),'removeConfirmed:'+collection+':'+id,tr('移除','Remove'))
});
on('removeConfirmed',(collection,id)=>{
 if(!['drafts','files','convos','vocab'].includes(collection))return;
 P[collection]=P[collection].filter(t=>t.id!==id);P.history=P.history.filter(h=>h.key!==id);P.events=P.events.filter(e=>e.q!==id);
 if(P.last?.key===id)P.last=P.history.find(e=>!['dict','translate'].includes(e.page))||null;
 trail=trail.filter(t=>t.key!==id);ahead=ahead.filter(t=>t.key!==id);delete U.review;closePanel();changed();draw('change')
});
