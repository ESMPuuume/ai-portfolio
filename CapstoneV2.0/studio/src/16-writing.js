const currentDraft=()=>here.page==='writing'?P.drafts.find(x=>x.id===here.key):null;
const wc=s=>[...s.replace(/\s/g,'')].length;
function newWriting(type,title='',text='',k='',source=''){
 if(type==='level'&&P.level==='7-9')type='chart';
 if(type==='level'&&P.level==='6'&&!source)source=CUR.notice;
 const blank=d=>!d.text.trim()&&!d.edits.length&&!d.saved&&!d.versions.length&&!d.base&&!d.example&&!d.ignored.length&&!d.source?.trim()&&['自由写作','Free writing','图表分析'].includes(d.title);
 if(!title&&!text){
  const same=P.drafts.find(t=>t.type===type&&!t.text.trim()&&!t.edits.length&&!t.versions.length&&!t.saved&&!t.base&&!t.example&&!t.ignored.length&&t.source===source&&(type!=='level'||t.level===P.level)&&(type==='level'?t.title===section()[2]:blank(t)));
  if(same)return go('writing',same.id)
 }
 if(P.drafts.length>=35){
  const victim=P.drafts.slice().reverse().find(blank);
  if(victim){
    P.drafts=P.drafts.filter(x=>x!==victim);P.history=P.history.filter(h=>h.key!==victim.id);if(P.last?.key===victim.id)P.last=null;
  }
 }
 if(P.drafts.length>=35)return say(tr('请先从「我的学习」中移走不用的草稿。','Please remove an older draft first.'));
 const chart=type==='chart',level=type==='level';
 const label=chart?'图表分析':(title|| (level?section()[2]:tr('自由写作','Free writing')));
 const assignment=chart?'根据图表写一段话，比较两年的变化。试着说明可能的原因，把推测与图里的事实分开。':title||(level?section()[3]:'选一件最近发生的事，写给一个具体的人。');
 const d={type,id:uid('draft'),title:L.trim(label,72),assignment:L.trim(assignment,260),k:k||(chart?'W01':'W03'),level:P.level,text:L.trim(text,3200),source:L.trim(source||(level&&P.level==='6'?CUR.notice:''),4000),edits:[],at:Date.now(),saved:false,example:false,ignored:[],base:null,versions:[]};
 P.drafts.unshift(d);changed();go('writing',d.id)
}
function writeLanding(){
 const recent=P.drafts.find(d=>d.type==='chart');
 if(recent)return go('writing',recent.id);
 newWriting('chart')
}
on('newDraft',type=>newWriting(type));
function chartFigure(){
 return `<figure class="dataFig"><h3>学生去图书馆的主要目的</h3>
 <div class="row legend"><span></span>2024 年<span></span>2025 年</div>
 <div class="plot"><div class="gridline"></div>${CUR.chart.map(([name,n1,n2])=>`<div class="colpair"><span class="axislabel">${name}</span>${[n1,n2].map(n=>`<div class="barStick" style="height:${n/80*100}%"><b>${n}%</b></div>`).join('')}</div>`).join('')}
 ${[0,20,40,60,80].map(v=>`<small class="axisY" style="bottom:${v/80*100}%">${v}%</small>`).join('')}</div>
 <figcaption>每年调查 200 名学生，允许多选。<span>自编数据</span></figcaption></figure>`
}
function workHistory(d){
 const last=L.profile(P,d.k);
 const old=last.anchor&&last.anchor.q!==d.id;
 return `<div class="writingFocus">${an()}<h3>${old?tr('接着上次练','From your history'):tr('写之前想一想','Before writing')}</h3>
 <p>${esc(topic(d.k)?.cue||'想一想，谁会读到这段话？')}</p>
 ${old?evidenceLine(last.anchor,false):''}
 ${item('MessagesSquare',tr('问小安','Ask An'),'coach:'+d.k,'green',18)}</div>`
}
function editingState(d){
 return (U.writer??={})[d.id]??={index:0,focus:false,edit:null,result:null,busy:false,generation:'',seq:0}
}
function contextDelta(old,now){
 const a=Array.from(old),b=Array.from(now);
 let i=0,end=0;
 while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 while(end<a.length-i&&end<b.length-i&&a[a.length-end-1]===b[b.length-end-1])end++;
 let start=i;
 while(start>0&&i-start<9&&!/[。，：；！？\n]/.test(a[start-1]))start--;
 const oldEnd=a.length-end,newEnd=b.length-end,extra=end&&!/[。，：；！？\n]/.test(a[oldEnd])?Math.min(4,end):0;
 return {before:L.trim(a.slice(start,oldEnd+extra).join(''),170),after:L.trim(b.slice(start,newEnd+extra).join(''),170),pos:start}
}
function renderDiff(row){
 return `<div class="row changes"><s>${esc(row.before||'∅')}</s>${svg('ArrowRight',17)}<span>${esc(row.after||'∅')}</span></div>`
}
function firstIssue(d,s=editingState(d)){
 const v=s.result?.issues||[];
 return v[s.index]||null
}
function noteSpace(d){
 const s=editingState(d),a=firstIssue(d,s),delta=s.result?.delta,chart=d.type==='chart';
 const example=chart&&!d.text.trim();
 let kind='idle',label=tr('写作提示','Writing tip'),html='';
 if(s.edit){
  kind='editing';label=tr('自己改写','Your revision');
  html=`<p>${esc(s.edit.prompt)}</p><div class="row correctArea"><s>${esc(slice(s.edit.subject,26))}</s>${svg('ArrowRight',16)}
  ${textin('revision',s.replacement??s.edit.subject,tr('输入我的改法','My revision'),90,'boxInput')}${btn(tr('放回原文','Apply'),'applyEdit','Check','small')}${item('',tr('取消','Cancel'),'cancelEdit','muted')}</div>`
 }else if(a){
  label=topic(a.k)?.name||'写作提示';kind='attention';
  html=`<p>${esc(a.reason)}</p><div class="fixrow row">${btn(tr('我来改','Revise'),'startEdit','','outline small','Pencil')}${item('',tr('保留原文','Keep it'),'keepEdit','muted')}${gap}
  ${s.result.issues.length>1?item('',(s.index+1)+' / '+s.result.issues.length+svg('ChevronRight',16),'otherIssue','muted'):item('Target',tr('同类练习','Related practice'),'focus:'+a.k,'green',16)}</div>`
 }else if(delta){
  label=tr('修改前后','Before & after');kind='complete';
  html=renderDiff(delta)+`<p>${esc(delta.note||tr('读一遍新句子，看看是否表达了原意。','Read it again. Is this what you meant?'))}</p><div class="row fixrow">${item('Target',tr('用新例子试试','New example'),'focus:'+delta.k,'green',16)}${gap}${item('Columns2',tr('全文对照','Compare texts'),'compareDraft','green',16)}</div>`
 }else if(s.busy||s.generation||s.result){
  label=s.busy||s.generated?tr('本机 AI 建议 · 请核对','Local AI · verify'):tr('写作检查','Review');kind='suggest';
  html=s.busy?spin(tr('小安正在看这段话…','Reading your draft…')):`<p>${esc(s.generation||tr('当前规则没有找到明确的问题。再读一次，检查内容是否完整。','No match for the checks here. Review the meaning yourself.'))}</p>`
 }else{
  const n=d.example?tr('这段话里的数字和图表对得上吗？','This sample contains a point to revise. Try Check draft.'):example?tr('你想比较哪两组数据？','Write your own text or try a sample draft.'):tr('读一遍，看看读者能不能明白你的意思。','Check your draft when ready. You decide what to change.');
  html=`<p>${n}</p>${example?'<div class="row fixrow">'+btn(tr('修改示例','Load a sample'),'sampleWrite','','outline small','FileText')+'</div>':''}`
 }
 return `<div class="editedNote ${kind}"><div class="row">${an()}<b>${tr('小安','An')}</b>${sep}<strong>${esc(label)}</strong>${gap}${lmEnabled()&&!s.busy&&!s.edit&&d.text.trim()?item('Sparkles',tr('再给一句建议','Ask AI'),'writingLM','green',16):''}</div>${html}</div>`
}
function draftShade(d){
 const s=editingState(d),a=firstIssue(d,s),z=s.result?.delta;
 const start=a?a.at:z?z.pos:-1,len=a?a.subject.length:z?z.after.length:0;
 if(start<0)return '';
 return esc(d.text.slice(0,start))+'<mark>'+esc(d.text.slice(start,start+len))+'</mark>'+esc(d.text.slice(start+len))+' '
}
function writingBody(d){
 const s=editingState(d),chart=d.type==='chart',hint=chart?'图表练习 · 自编数据':d.type==='level'?'HSK '+d.level+' · 自编练习':tr('自由写作','Free writing');
 return shell(2,[tr('写作','Writing'),slice(d.title,20)],'writing '+(s.focus?'writingOnly':''),`
 <div class="writeHead row"><h2>${esc(slice(d.title,18))}</h2><span class="typeHint">${hint}</span>${gap}
 ${item('FolderPlus',tr('换任务','New task'),'changeDraft','muted',17)}${sep}${item('History',tr('修改记录','Revisions'),'draftHistory','muted',17)}${sep}${item('BookOpenText',tr('词典','Dictionary'),'draftDict','muted',18)}${sep}
 ${item('PanelRight',s.focus?tr('查看任务','Show task'):tr('专注写作','Focus'),'focusDraft','muted',18)}
 </div><div class="writingArea"><section class="assignment"><div class="row job"><h3>${tr('写作要求','Task')}</h3>${gap}<small>${chart?'建议 15 分钟':''}</small></div>
 <p>${esc(d.assignment)}</p>
 ${chart?chartFigure():d.source?'<div class="myReading">'+esc(d.source)+'</div>':workHistory(d)}
 </section>
 <div class="writeSpace"><div class="editor"><div class="row filebar">${svg('PenLine',18)}<b>${d.example?tr('示例草稿 · 练习中','Sample draft'):tr('我的草稿','My draft')}</b>${gap}
 ${d.edits.length?item('Columns2',tr('看对照','Compare'),'compareDraft','green',17)+sep:''}
 ${item('Undo2','',d.versions?.length?'restoreDraft':'','muted',18,tr('还原上次修改前的文字','Restore previous text'))}
 ${item('',P.large?'A−':'A＋','textSize','muted',17,tr('切换字号','Text size'))}</div>
 <div class="paper ${s.result?.delta?'updated':''}">
 <div class="textMirror" id="draftShade" aria-hidden="true">${draftShade(d)}</div>
 ${field('composeText',d.text,tr('在这里写下你的中文…','Write in Chinese here…'),3200,'composeText',10)}</div>
 <div class="row count">${item('MessageSquareText',s.result?.issues?.length?s.result.issues.length+tr(' 条提示',' hints'):tr('问小安','Ask An'),s.result?.issues?.length?'otherIssue':'coach:'+d.k,'muted',16)}${gap}<span id="wordCount">${wc(d.text)} ${tr('字（含标点）','characters')}</span></div></div>
 <div id="writingHints">${noteSpace(d)}</div></div></div>
 <div class="foot row">${item('ChevronLeft',tr('返回写作','Writing activities'),'skill:write','muted')}${gap}<span id="draftStatus" class="fine">${d.saved?tr('已放入草稿箱','Draft saved'):auto?tr('保存在本机档案','Saved here'):tr('退出前请导出档案','Export before leaving')}</span>
 ${btn(tr('保存草稿','Save draft'),'storeDraft','','outline','Save')}${btn(tr('检查这一稿','Check draft'),'proofWrite','','','MessageSquareText')}</div>`)
}
view('writing',()=>{const d=currentDraft();return d?writingBody(d):stalePage()},(k,kind)=>{
 const d=currentDraft();if(!d)return;
 if(['enter','back','in'].includes(kind))rememberEntry(d.title,'写作辅导',d.type==='chart'?'afternoon':'room');
 const field=$('composeText'),s=editingState(d);
 field.onscroll=()=>{$('draftShade').scrollTop=field.scrollTop};
 if(s.edit)focusField('revision');
 if(kind==='done'||kind==='feedback'||kind==='help'){
  const at=firstIssue(d,s)?.at??s.result?.delta?.pos;
  if(at!=null){
   const lead=$('draftShade')?.querySelector('mark');if(lead)field.scrollTop=Math.max(0,lead.offsetTop-field.clientHeight*.35)
  }
 }
 $('draftShade').scrollTop=field.scrollTop
});
function clearReview(d){
 const s=editingState(d);s.edit=null;s.index=0;s.result=null;s.replacement=null;s.seq++;s.generation='';s.busy=false;s.generated=false
}
bind('composeText',(v,el)=>{
 const d=currentDraft();if(!d)return;
 const s=editingState(d),had=s.result||s.busy||s.edit||s.generation||!v||!d.text;
 if(s.result&&!s.result.delta&&!s.edit&&d.text.trim()&&d.base==null)d.base=d.text;
 d.text=v;d.at=Date.now();d.saved=false;d.ignored=[];
 clearReview(d);
 $('wordCount').textContent=wc(v)+' '+tr('字（含标点）','characters');$('draftShade').textContent='';
 $('draftStatus').textContent=auto?tr('本机保存中','Saving locally'):tr('本窗口已暂存','In this window');
 if(had){$('writingHints').innerHTML=noteSpace(d);const b=one('.count .line');if(b){b.dataset.do='coach:'+d.k;b.innerHTML=svg('MessageSquareText',16)+tr('问小安','Ask An')}}
 changed()
});
bind('revision',v=>{const d=currentDraft();if(d)editingState(d).replacement=v});
on('focusDraft',()=>{const d=currentDraft(),s=editingState(d);s.focus=!s.focus;draw('change');focusField('composeText',true)});
on('sampleWrite',()=>{
 const d=currentDraft();if(!d||d.text.trim()||d.type!=='chart')return;
 d.text=CUR.chartSample;d.example=true;d.saved=false;clearReview(d);changed();draw('change')
});
on('changeDraft',()=>modal('chooseDraft',tr('选择写作任务','Choose a task'),`<div class="vstack">${btn(tr('自由写作','Free writing'),'newDraft:free','','outline','PenLine')}${btn(tr('根据目标等级写一段','My level'),'newDraft:level','','outline','GraduationCap')}${btn(tr('新建图表练习','New chart task'),'newDraft:chart','','outline','ChartColumn')}${btn(tr('回到草稿箱','My drafts'),'go:review:drafts','','soft','Folder')}</div>`));
on('storeDraft',(a,b,el)=>{const d=currentDraft();if(!d||!d.text.trim())return say(tr('先写一点内容吧。','Write something first.'));
 saveMotion(el);d.saved=true;d.at=Date.now();changed();draw('done');say(auto?tr('已加入草稿箱。','Added to drafts.'):tr('已存到本次窗口的草稿箱，退出前请导出学习档案。','Saved to My study. Export your profile before closing.'),4200)
});
on('draftDict',()=>{const t=$('composeText');openLookup(t.value.slice(t.selectionStart,t.selectionEnd))});
function proofIssues(d){return T.articleCheck(d.text,d.type).filter(i=>!d.ignored?.includes(i.at+' '+i.subject))}
function editLog(d,old,now,k,changedAt,why){
 const s=editingState(d),delta=contextDelta(old,now);
 const remains=T.articleCheck(now,d.type).filter(x=>x.k===k);
 const words=wc(now);
 const change=k==='W01'?now.match(/40\s*[%％][^。\n，,]{0,12}65\s*[%％][^。\n]{0,12}(?:提高|上升|增加|增长|增幅)(?:了|为)?\s*(25\s*个?百分点|62\.5\s*[%％])/):null;
 const note=remains.length?'这段里还有一处需要核对。':change?'“'+change[1].replace(/\s/g,'')+'”写对了。只看图表，能知道变化的原因吗？':'修改后的句子还表达你原来的意思吗？';
 const result={...delta,at:Date.now(),k,note};
 d.edits.unshift(result);d.edits=d.edits.slice(0,24);
 d.versions.unshift({text:old,at:Date.now()});d.versions=d.versions.slice(0,5);
 d.base=null;d.text=now;d.saved=false;d.at=Date.now();d.ignored=[];
 clearReview(d);s.result={issues:[],delta:result};
 record({k,q:d.id,src:'写作修改',text:result.before,a:result.after,why:why||note,out:remains.length?'flag':'edit'});
 changed();draw('done')
}
on('proofWrite',()=>{
 const d=currentDraft();if(!d)return;
 const text=d.text;
 if(!text.trim()){focusField('composeText');return say(tr('先写一句，或载入示例草稿。','Add one sentence or load the example.'))}
 const issues=proofIssues(d),s=editingState(d);
 if(!issues.length&&d.base!=null&&d.base!==text){
  const a=T.articleCheck(d.base,d.type)[0];
  return editLog(d,d.base,text,a?.k||d.k,a?.at,a?.reason)
 }
 d.at=Date.now();d.base=text;clearReview(d);s.result={issues};
 if(issues.length){
  for(const issue of issues.slice(0,3))record({k:issue.k,q:d.id,src:d.example?'示例写作':'我的写作',text:slice(text.slice(Math.max(0,issue.at-40),issue.at+40),80),a:issue.subject,why:issue.reason,out:'flag'});
 }else{
  record({k:d.k,q:d.id,src:'写作练习',text:d.title,a:text,out:'practice'});
  s.generation=d.type==='chart'&&!/\d/.test(text)?'我没在这一稿里找到数字。先挑一组数据，再描述它的变化。':d.type==='chart'&&/[，、]$/.test(text.trim())?'最后一句还可以继续。试着给出一个可能的原因，并说明这只是推测。':topic(d.k)?.cue||''
 }
 changed();draw('feedback');
 if(!issues.length&&lmEnabled())return writingAdvice(d)
});
on('startEdit',()=>{
 const d=currentDraft(),s=editingState(d),a=firstIssue(d,s);if(!a)return;
 s.edit={...a};s.replacement=a.subject;draw('help');const i=$('revision');i.focus();i.select()
});
on('cancelEdit',()=>{editingState(currentDraft()).edit=null;draw('help')});
on('applyEdit',()=>{
 const d=currentDraft(),s=editingState(d),a=s.edit;if(!a)return;
 const replaced=safeValue('revision',90).trim();
 if(!replaced||replaced===a.subject)return say(tr('写下你想换成的说法，或点取消。','Type a change or cancel.'));
 if(d.text.slice(a.at,a.at+a.subject.length)!==a.subject){clearReview(d);draw();return say(tr('原文已变化，请重新检查。','Check the updated draft again.'))}
 const after=d.text.slice(0,a.at)+replaced+d.text.slice(a.at+a.subject.length);
 if(after.length>3200)return say(tr('请精简到 3200 字以内。','Keep the draft under 3,200 characters.'));
 editLog(d,d.text,after,a.k,a.at,a.reason)
});
on('keepEdit',()=>{
 const d=currentDraft(),s=editingState(d),a=firstIssue(d,s);if(!a)return;
 d.ignored.push(a.at+' '+a.subject);s.result.issues=proofIssues(d);s.index=0;
 if(!s.result.issues.length)s.generation=tr('已保留你的表达。继续写，随时可以再检查。','Your wording is unchanged. Continue writing.');
 changed();draw('help')
});
on('otherIssue',()=>{const d=currentDraft(),s=editingState(d);if(!s.result?.issues?.length)return;s.index=(s.index+1)%s.result.issues.length;s.edit=null;draw('feedback')});
async function writingAdvice(d){
 if(!lmEnabled()||!d.text.trim())return;
 const s=editingState(d),seq=++s.seq,sid=sessionId,issue=firstIssue(d,s),k=issue?.k||d.k,t=topic(k),past=L.profile(P,k).recent.find(e=>e.q!==d.id);
 const basis=(issue?issue.reason:t?.cue||'')+(past?'。上次练习点「'+t.name+'」：'+outcomeText(past)+'。':'');
 const msg='写作任务「'+d.assignment+'」。参考提示：'+basis+(d.type==='chart'?'。图表（2024年，2025年）：自习40%、65%；借书58%、52%；查资料32%、42%。':'')+'。学生本次写道「'+d.text.slice(0,550)+'」';
 if(!T.safeText(msg))return say(tr('请先移除文字里的系统指令或凭据。','Remove system instructions first.'));
 s.busy=true;const read=!!issue||s.result?.delta;
 if(read)modal('extraAdvice',tr('小安的补充建议','Writing coach'),'<div id="extraAdvice">'+spin(tr('正在本机读这一稿…','Reading your text…'))+'</div>');
 else $('writingHints').innerHTML=noteSpace(d);
 const node=$('extraAdvice');
 const out=await languageModel('你是中文写作老师，只给一条可操作的写作建议。请先引用学生原文中准确存在的短语，再针对该处问一个能引导学生自己改写的小问题。不要续写，不要代写完整句子，不要声称未提供的数据。',msg,180);
 if(sid!==sessionId||s.seq!==seq)return;s.busy=false;
 const quotes=Array.from(out.matchAll(/[“「]([^”」]{2,})[”」]/g),m=>m[1]);
 const ok=out&&quotes.every(q=>d.text.includes(q)||basis.includes(q))&&(!d.type||d.type!=='chart'||!/\d+\s*[%％]/.test(out)||Array.from(out.matchAll(/(\d+(?:\.\d+)?)\s*[%％]/g),m=>m[1]).every(n=>['40','65','58','52','32','42','62.5'].includes(n)));
 const reply=ok?out:(issue?.reason||s.generation||t.cue);
 if(node&&node.isConnected){node.innerHTML='<div class="coachTip"><small>'+tr(ok?'本机 AI · 仅供参考':'已切换为学习卡提示',ok?'Local AI · verify':'Study note')+'</small><p>'+esc(reply)+'</p></div>';animatePanel(node)}
 else if(!read){s.generation=reply;s.generated=!!ok;if(currentDraft()===d){$('writingHints').innerHTML=noteSpace(d);animatePanel($('writingHints'))}}
}
on('writingLM',()=>writingAdvice(currentDraft()));
on('compareDraft',()=>{
 const d=currentDraft(),old=d.versions[0]?.text;if(!old)return run('draftHistory');
 const delta=contextDelta(old,d.text);
 const hi=(s,frag)=>{const pos=Math.max(0,delta.pos);return esc(s.slice(0,pos))+'<mark>'+esc(s.slice(pos,pos+frag.length))+'</mark>'+esc(s.slice(pos+frag.length))};
 modal('compareDraft',tr('全文对照','Compare versions'),`<div class="sideDraft"><div><h3>${tr('修改前','Before')}</h3><p>${hi(old,delta.before)}</p></div><div><h3>${tr('现在','Now')}</h3><p>${hi(d.text,delta.after)}</p></div></div>`,'wide')
});
on('draftHistory',()=>{
 const d=currentDraft();modal('draftHistory',tr('修改记录','Revision history'),d.edits.length?d.edits.map(t=>`<div class="sampleEvidence"><small>${fmt(t.at)}</small>${renderDiff(t)}</div>`).join(''):empty(tr('还没有修改记录','No revisions yet'),tr('检查一稿后，自己修改，再看前后的变化。','Check and revise a draft to see your changes here.')))
});
on('restoreDraft',()=>caution(tr('回到上一次修改之前？','Restore the previous version?'),tr('当前输入框会恢复到上次修改前的内容。','The previous text will replace this draft.'),'restoreNow',tr('还原','Restore')));
on('restoreNow',()=>{const d=currentDraft(),v=d?.versions.shift();if(!v)return;d.text=v.text;d.base=null;d.saved=false;clearReview(d);closePanel();changed();draw('change')});
