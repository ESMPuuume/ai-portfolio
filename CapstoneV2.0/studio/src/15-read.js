const readingSamples=()=>[{id:'notice',text:CUR.notice,title:'音乐会门票',card:'C06',art:'stream',prompt:'报了名就能领票吗？谁可以去领票？'},...TEXTS];
const currentFile=()=>here.page==='article'?P.files.find(x=>x.id===here.key):null;
function addFile(text,source=null){
 const body=L.trim(text,4000).trim();
 if(!body||!isChinese(body))return say(tr('请先输入一段中文。','Use a short text in Chinese.'));
 const prev=P.files.find(f=>f.text===body);
 if(prev)return go('article',prev.id);
 if(P.files.length>=35)return say(tr('请先到「我的学习」整理旧材料。','Remove an older text first.'));
 const t=source||readingSamples().find(s=>s.text===body),id=uid('file'),key=t?.card||Meaning.infer(body);
 const f={id,text:body,title:t?.title||slice(body.split(/\n/)[0],22),card:validTopic(key)?key:'C20',origin:t?.id||'',art:t?.art||'afternoon',messages:[],question:'',reply:'',at:Date.now()};
 P.files.unshift(f);changed();go('article',id)
}
on('readNotice',()=>addFile(CUR.notice,readingSamples()[0]));
on('textId',id=>{const x=readingSamples().find(t=>t.id===id);if(x)addFile(x.text,x)});
on('moreTexts',()=>modal('texts',tr('短文练习','Choose a text'),`<div class="everyTopic">${readingSamples().map(s=>tap('textId:'+s.id,esc(s.title)+gap+svg('ChevronRight',17),'oneSkill')).join('')}</div>`,'wide'));
view('materials',()=>shell(4,[tr('文章精读','Reading')],'toolkit',`${shelf('materials')}<section class="util">
 <div class="toolTop row"><h1>${tr('文章精读','Reading')}</h1>${gap}${item('Files',tr('读过的材料','My texts')+svg('ChevronRight',16),'go:review:files','green')}</div>
 <p class="subcopy">${tr('原文','Your text')}</p>
 <div class="materialEditor inputBox">${field('readSource',P.material,tr('在这里粘贴中文材料…','Paste Chinese text here…'),4000,'materialInput',7)}
 <div class="row">${item('FileUp',tr('打开 TXT / MD','Open TXT / MD'),'importText','green')}${gap}<small id="sourceCount">${P.material.length} / 4000</small>${btn(tr('开始精读','Start reading'),'readOpen')}</div></div>
 <div class="row rowSamples"><h3>${tr('短文选读','Short readings')}</h3>${gap}${item('LibraryBig',tr('全部短文','All examples'),'moreTexts','green',17)}</div>
 <div class="materialTiles">${readingSamples().slice(0,3).map(s=>tap('textId:'+s.id,cover(s.art)+'<div><b>'+esc(s.title)+'</b><small>'+esc(slice(s.text,24))+'</small></div>','textTile')).join('')}</div>
 </section>`));
bind('readSource',v=>{P.material=v;changed();$('sourceCount').textContent=v.length+' / 4000'});
on('readOpen',()=>addFile(P.material));
on('importText',()=>$('loadText').click());
$('loadText').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>18000)throw Error();
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  if(!isChinese(text)||text.length>4000||text.includes('\0'))throw Error();
  if(P.material.trim()){U.replaceSource=text;caution(tr('替换输入框中的材料？','Replace this text?'),tr('已打开的精读记录不会改变。','Your saved texts will stay intact.'),'replaceSource',tr('替换','Replace'))}
  else {P.material=text;changed();draw('change')}
 }catch{say(tr('请选择 UTF-8 中文纯文本，长度不超过 4000 字。','Use a UTF-8 Chinese text file, up to 4,000 characters.'),5000)}
};
on('replaceSource',()=>{P.material=U.replaceSource||'';closePanel();changed();draw('change')});
function sourceHighlight(f,spot){
 if(!spot||!spot.quote||!f.text.includes(spot.quote))return esc(f.text);
 const index=T.sentences(f.text)[spot.idx-1];
 const pos=index?.s===spot.quote?index.start:f.text.indexOf(spot.quote);
 return esc(f.text.slice(0,pos))+'<mark class="readingMark">'+esc(spot.quote)+'</mark>'+esc(f.text.slice(pos+spot.quote.length))
}
function questionChoice(f){
 const self=readingSamples().find(t=>t.id===f.origin);
 if(f.origin==='notice')return ['我已经报名了，周一就能去拿票吗？','“抽签”是什么意思？','什么时候报名？'];
 if(self)return [self.easy||self.prompt,'“'+self.key+'”是什么意思？'];
 const k=R.tokenize(f.text.slice(0,240)).find(t=>t.w.length>1&&t.g);
 return [k?'“'+k.w+'”是什么意思？':'这段话里有什么重要信息？','我可以怎样概括这段材料？']
}
function readingMessages(f){
 return f.messages.map((m,i)=>m.role==='me'?`<div class="row meRead"><p>${esc(m.text)}</p>${av()}</div>`:
 `<div class="aidAnswer"><p>${esc(m.text)}</p>
 ${m.quote&&f.text.includes(m.quote)?tap('showQuote:'+i,`<div class="row">${svg('Quote',16)} ${tr('原文第 '+m.idx+' 句','Sentence '+m.idx)}${gap}${svg('LocateFixed',15)}</div>${esc(m.quote)}`,'quote'):''}
 <small class="readTag">${esc(m.method||'原文提示')}</small></div>`).join('')
}
view('article',()=>{
 const f=currentFile();if(!f)return stalePage();
 const spot=f.messages[U.spot?.[f.id]]||f.messages.filter(m=>m.role==='ai').at(-1),sample=readingSamples().find(t=>t.id===f.origin);
 const ready=U.readPending!==f.id;
 const options=questionChoice(f).filter(q=>!f.messages.some(m=>m.text===q));
 const tab=U.readMode?.[f.id]||'ask',task=sample?.prompt||'请用一句话，说出原文中你最想记住的信息。';
 return shell(4,[tr('文章精读','Reading'),f.title],'customMat',`<section class="sourceP">
 <div class="srcH row"><h2>${tr('我的材料','My text')}</h2>${gap}${item('FilePlus2',tr('换一篇','Change text'),'go:materials','muted',17)}</div>
 <div class="txtPaste"><div class="row">${svg('BookOpenText',17)} ${esc(slice(f.title,17))}${gap}<span>${sample?tr('自编材料','Study example'):tr('我的原文','My text')}</span>
 ${item('',P.large?'A−':'A＋','textSize','muted',17,tr('切换字号','Text size'))}</div>
 <div class="pasteBody sourceText" id="sourceText" tabindex="0">${sourceHighlight(f,spot)}</div></div>
 <div class="row srcInfo">${item('BookOpenText',tr('选中文字查词','Look up selection'),'selectionWord','green',17)}${sep}${item('MessagesSquare',tr('用材料对话','Discuss'),'talkSource','muted',17)}${gap}${item('PenLine',tr('写一段','Write'),'writeSource','muted',17)}</div>${gap}
 <div class="row srcPrac"><div><b>${tr('把这篇材料练熟','Practise with this text')}</b><p>${f.origin==='notice'?tr('试着把故事排顺。','Put the story in order.'):tr('在原文里练词语和句意。','Use the words in context.')}</p></div>${gap}
 ${btn(tr('练一题','Practise'),f.origin==='notice'?'go:order:0':'fileTask','ArrowRight','outline')}</div>
 </section>
 <section class="helpP"><div class="coachName">${an()}<strong>${tr('小安','An')}</strong><small>${tr('阅读助教','Reading coach')}</small>${gap}
 ${tap('readTab:ask',tr('提问','Ask'),tab==='ask'?'on':'')}${tap('readTab:reply',tr('自己写','My reply'),tab==='reply'?'on':'')}</div>
 ${tab==='ask'?`<div class="readerThread">${f.messages.length?readingMessages(f):'<div class="firstAsk"><h3>'+tr('想问哪一句？','What would you like to ask?')+'</h3><p>'+tr('点一个问题，或自己输入。点回复里的引文，左边会标出原句。','Pick a question or type your own. Select a quotation to find it in the text.')+'</p></div>'}
 ${!ready?spin(tr('小安正在找原文…','Looking for evidence…')):options.slice(0,f.messages.length?1:3).map(q=>tap('askExample:'+questionChoice(f).indexOf(q),esc(q)+svg('ArrowUpRight',16),'questionStub')).join('')}</div>
 <div class="composer">${field('readQuestion',f.question,tr('问问这段材料…','Ask about this text…'),230,'draft',2)}
 <div class="row">${item('Search',tr('查词','Dictionary'),'selectionWord','muted',17)}${gap}${btn(tr('发送','Send'),ready?'askRead':'','SendHorizontal','small')}</div></div>`:
 `<div class="readerThread"><div class="firstAsk"><h3>${tr('自己写一句','Write a sentence')}</h3><p>${esc(task)}</p></div>
 ${f.comparison?`<div class="aidAnswer"><p>${esc(f.comparison.cue)}</p><p>${esc(f.comparison.explain)}</p>${f.comparison.from?'<div class="quote">'+esc(f.comparison.from)+'</div>':''}
 <small class="readTag">${tr('原文对照提示 · 不打分','Text comparison · no score')}</small></div>`:''}
 ${f.lastReply&&f.lastReply!==f.reply?'<div class="fine prevReply">'+tr('上次写的是　','Previous　')+esc(f.lastReply)+'</div>':''}</div>
 <div class="composer">${field('readReply',f.reply,tr('写下我的回答…','My reply…'),260,'draft',3)}
 <div class="row">${item('Lightbulb',tr('练习建议','Coach'),'coach:'+f.card,'green')}${gap}${btn(tr('对照原文','Compare'),'readAnswer','Check','small')}</div></div>`}
 </section>`)
},(key,kind)=>{
 const f=currentFile();if(!f)return;
 if(['enter','back','in'].includes(kind))rememberEntry(f.title,'文章精读',f.art);
 const body=one('.readerThread');if(body)body.scrollTop=body.scrollHeight;
 if(one('.readingMark'))one('.readingMark').scrollIntoView({block:'nearest',behavior:noMotion()?'auto':'smooth'});
 if(kind==='talk')focusField('readQuestion')
});
bind('readQuestion',v=>{const f=currentFile();if(f){f.question=v;changed()}});
bind('readReply',v=>{const f=currentFile();if(f){f.reply=v;changed()}});
on('readTab',tab=>{const f=currentFile();if(!f)return;(U.readMode??={})[f.id]=tab;draw('change')});
on('readAnswer',()=>{
 const f=currentFile(),sample=readingSamples().find(t=>t.id===f.origin),reply=f.reply.trim();if(!reply)return focusField('readReply');
 const last=f.comparison;
 let c=Meaning.check(f.text,reply,sample||{});
 if(f.origin==='notice'){
  const yes=/抽中|中签|抽签结果/.test(reply)&&!/不需要抽签|不用抽签|不必抽签|没抽中也/.test(reply);
  const mistake=/(没(?:有)?抽中也|不用抽签|不需要抽签|报了?名就(?:可以|能)|都能领票)/.test(reply)&&!/(不是|并非|不能说).{0,6}(报名|报了名)/.test(reply);
  const readDate=/周[一二三四五六日天]|星期[一二三四五六日天]/.test(reply),wrongDay=readDate&&!/下(?:周|星期|个星期)一/.test(reply)&&/领票|取票/.test(reply);
  const good=!mistake&&yes&&/(?:抽中|中签)(?!也).{0,12}(?:取|拿|领|得)|(?:只有|必须|得|要).{0,6}(?:抽中|中签)/.test(reply);
  c={state:mistake?'N':'?',cue:mistake?'报了名，就一定能抽中吗？':wrongDay?'通知里哪一天领票？':good?'抽中的人下周一去领票。':yes?'抽签以后，谁能去领票？':'报名以后还要参加什么活动？',explain:good?'报名就能参加抽签，抽中才能领票。':'通知里说，谁可以去领票？',from:'抽中的人下周一来取票。',card:'C06'}
 }
 f.comparison=c;const previous=f.lastReply;f.lastReply=reply;
 record({k:validTopic(c.card)?c.card:f.card,q:f.id,src:'精读短答',text:f.text,a:reply,why:c.cue,out:c.state==='N'?'flag':previous&&previous!==reply&&last?.state==='N'?'edit':'practice'});
 changed();draw('answer')
});
on('showQuote',i=>{
 const f=currentFile(),msg=f?.messages[+i];if(!msg?.quote)return;
 (U.spot??={})[f.id]=+i;$('sourceText').innerHTML=sourceHighlight(f,msg);
 const m=one('.readingMark');if(m){m.scrollIntoView({block:'nearest',behavior:noMotion()?'auto':'smooth'});animate(m,[{backgroundColor:'#e6b047'},{backgroundColor:'#fce8b9'}],530)}
});
on('askExample',i=>{const f=currentFile(),q=questionChoice(f)[+i];if(q){f.question=q;return askReading(f)}});
on('askRead',()=>askReading(currentFile()));
async function askReading(f){
 if(!f||U.readPending===f.id)return;
 const q=f.question.trim();if(!q)return focusField('readQuestion');
 const sid=sessionId;f.messages.push({role:'me',text:q});f.question='';U.readPending=f.id;changed();draw('talk');
 const rows=T.sentences(f.text);
 const literal=/意思|怎么读|怎么念|拼音|读音|几声|含义/.test(q)&&T.safeText(q+f.text)&&(q.match(/[“‘「"']/)||/第.{1,3}个|最后|怎么读|几声/.test(q))?R.locate(q,f.text):null;
 let ranks=[],entry,model=false;
 if(!literal&&available('read')&&rows.length&&T.safeText(f.text+q)){
   try{
    const [v]=await compute('read',[q]);
    const pre=rows.map((x,i)=>({i,score:T.lexical(q,x.s)})).sort((a,b)=>b.score-a.score).slice(0,8);
    const embed=await compute('read',pre.map(x=>rows[x.i].s.slice(0,520)));model=true;
    pre.forEach(({i},j)=>ranks[i]=dot(v,embed[j]))
   }catch{}
 }
 if(sid!==sessionId||!P.files.includes(f))return;
 entry=T.readingAnswer(f.text,q,ranks);
 let method=model?'本地语义检索 · 原文核对':'原文核对';
 if(literal&&literal.w!=='抽签'){
   const {w:word,term:t,i,ordinal,n,hint}=literal;
   const idx=rows.findIndex(x=>x.start<=i&&x.start+x.s.length>i);
   if(hint){
     entry={idx:0,quote:'',text:hint,certain:true,k:'P05'};method='原文定位'
   }else if(idx>=0&&t){
     let meaning=t.g,py=t.p;
     if(!meaning){await lexicon();const row=findEntries(word,t.p)[0];if(row){meaning=english(row);py=py||asPy(row.py)}}
     entry={idx:idx+1,quote:rows[idx].s,text:(n>1?'第 '+ordinal+' 个':'')+'“'+word+'” '+(t.tag==='choose'?'有几种读法：':py?'读 ':'')+py+'。'+(meaning||'请对照上下文核对。'),certain:true,k:validTopic(t.card)?t.card:'P05'};
     method=t.g?'语境释义':'读音与词典参考'
   }
 }
 if(!entry.certain&&entry.quote&&lmEnabled()&&T.safeText(q+f.text)){
   const out=await languageModel('请只依照引文，回答学生关于这段中文的问题。不要猜测未给出的事实。材料不足时只说“原文没有说明”。用两句简洁中文。','引文：「'+entry.quote.slice(0,380)+'」。学生问：「'+q+'」。',120);
   if(out){entry.text=out;method='本机 AI 参考 · 请核对原文'}
 }
 if(sid!==sessionId||!P.files.includes(f))return;
 f.messages.push({role:'ai',text:entry.text,quote:entry.quote,idx:entry.idx,method});if(f.messages.length>30)f.messages.splice(0,2);
 if(U.readPending===f.id)U.readPending='';
 (U.spot??={})[f.id]=f.messages.length-1;
 if(entry.quote)record({k:entry.k,q:f.id,src:'文章精读',text:entry.quote,a:q,why:entry.text,out:'look'});
 changed();if(f===currentFile())draw('answer')
}
document.addEventListener('selectionchange',()=>{
 const sel=getSelection();if(!sel||!sel.anchorNode||sel.isCollapsed)return;
 const target=$('sourceText');if(target&&target.contains(sel.anchorNode)&&target.contains(sel.focusNode))U.selection={id:here.key,text:L.trim(sel.toString(),180)}
});
on('selectionWord',()=>{
 const f=currentFile();if(!f)return;
 const v=U.selection?.id===f.id&&U.selection.text.trim();
 if(v&&v.length<=8)wordDialog(v,f.text);else openLookup(v||f.text.slice(0,500))
});
on('talkSource',()=>{const f=currentFile();if(f)newConversation('free','我想讨论这段材料：'+slice(f.text,182))});
on('writeSource',()=>{const f=currentFile();if(f)newWriting('free','用自己的话概括《'+slice(f.title,32)+'》',f.reply||'',f.card,f.text)});
on('fileTask',()=>{const f=currentFile();if(f)makePersonalTask(f.text)});
function makePersonalTask(text,pick){
 let tasks=personal.options(text,P.level,pick);
 if(!tasks.length)tasks=personal.options(text,P.level);
 if(!tasks.length)return say(tr('请换一段包含完整中文句子的材料。','Try a full sentence in Chinese.'));
 U.personal={tasks,index:0,typed:'',response:'',ok:false,bad:false,hint:false};
 personalSheet()
}
function personalSheet(){
 const state=U.personal,t=state.tasks[state.index],i=t.b??0,mark=t.op==='cloze'&&!state.ok?'＿＿':t.s.slice(i,i+(t.n||0));
 const excerpt=t.op==='condition'?esc(t.s):esc(t.s.slice(Math.max(0,i-90),i))+'<mark>'+esc(mark)+'</mark>'+esc(t.s.slice(i+t.n,i+t.n+100));
 modal('personal',tr('用我的材料练习','My text practice'),`<div class="row quickTopics">${state.tasks.map((task,i)=>tap('personalTab:'+i,esc(task.label),'topicPill '+(state.index===i?'on':''))).join('')}</div>
 <div class="sourceEg">${excerpt}</div><h3>${esc(t.q)}</h3>
 ${t.choices?'<div class="vstack miniOpts">'+t.choices.map((s,i)=>tap(state.ok?'':'personalSelect:'+i,esc(s),'opt '+(state.response===s?(state.ok?'selected':'selected err'):''))).join('')+'</div>':state.ok?'':`<div class="row nick miniOpts">${textin('blankAnswer',state.typed,tr('写下原文中的词…','The original word…'),28,'boxInput')}${btn(tr('检查','Check'),'blankCheck','Check','small')}</div>`}
 ${state.ok||state.bad||state.hint?`<div class="coachTip"><b>${state.ok?tr('与原文相符','Matched'):tr('再看看原句','Look again')}</b><p>${esc(state.ok?t.why:t.op==='cloze'?'这里按原文核对。要补回 '+t.n+' 个字，近义词也可能适合这句话。':t.why)}</p>${state.hint?'<p>'+esc(t.s)+'</p>':''}</div>`:''}
 <div class="row modalFooter">${item('Eye',tr('看原句','Original'),'personalHint','muted')}${gap}${state.ok&&t.card&&validTopic(t.card)?btn(tr('换个例子','New example'),'focus:'+t.card):btn(tr('返回材料','Back'),'close','','soft')}</div>`,'wide')
}
bind('blankAnswer',v=>U.personal.typed=v);
on('personalTab',i=>{Object.assign(U.personal,{index:+i,typed:'',response:'',ok:false,bad:false,hint:false});personalSheet()});
function markPrivate(value,hint=false){
 const state=U.personal,t=state.tasks[state.index],row={q:'private'+idKey(t.s+t.i+t.op),k:validTopic(t.card)?t.card:'P05',src:'原文练习',text:t.s,a:value,why:t.why};
 if(hint){state.hint=true;record({...row,out:'hint'})}
 else{
  if(!value||state.ok)return;
  state.response=value;state.ok=value.trim()===t.answer;
  state.bad=!state.ok;
  if(t.op==='cloze'&&!state.ok)record({...row,out:'hint'});
  else graded(row,state.ok,true)
 }
 personalSheet()
}
on('personalHint',()=>markPrivate('',true));
on('blankCheck',()=>markPrivate(safeValue('blankAnswer',28).trim()));
on('personalSelect',i=>markPrivate(U.personal.tasks[U.personal.index].choices[+i]));
function orderedItem(key=here.key){
 const i=Number(key)||0;
 return CUR.order[i]?CUR.order[i]:CUR.order[0]
}
function orderingState(key=here.key){
 const cache=U.orders??={};
 return cache[key]??={switched:false,checked:false,ok:false,help:false}
}
view('order',k=>{
 const [notice,order,why,title,w,p,en]=orderedItem(k),state=orderingState(k);
 const seq=state.switched?[0,1,2,3]:[0,2,1,3],done=state.ok,check=state.checked;
 return shell(2,[tr('阅读','Reading'),tr('段落排序','Order')],'ordering',`<div class="sortTop row"><h1>${tr('把故事排顺','Put the story in order')}</h1>${gap}${item('BookOpenText',tr('查词','Lookup'),'orderLookup','muted')}${sep}<span>${(+k||0)+1} / ${CUR.order.length}</span></div>
 <div class="orderArea"><div class="notice panel"><div class="eventText">
 <div class="row metaT">${svg('Megaphone',18)} ${tr('阅读材料','Read first')}${gap}<small>${tr('自编材料','Study text')}</small></div><h2>${esc(title)}</h2><div class="noticeP">${esc(notice)}</div>
 </div>${tap('orderWord',svg('BookMarked',19)+`<div><b>${esc(w)}</b><small>${esc(p)}</small><p>${esc(en)}</p></div>`,'row glossary')}</div>
 <div class="sorting"><h3>${tr('第 2 句和第 3 句，哪句应该先说？','Which should come first, 2 or 3?')}</h3><p>${tr('如果顺序不对，点中间的箭头交换两句。','Use the arrows to switch the middle sentences.')}</p>
 <div class="blocks">${seq.map((i,j)=>`<div data-track="pos${i}" class="sortBlock row ${j===1||j===2?'moveMe':''}" ${hot(!done&&(j===1||j===2)?'switchOrder':'')}><i>${j+1}</i><span>${done?esc(order[i]).replace(/这样|朋友却|这话|于是|后来|这时|听了|然后|才/g,m=>'<mark>'+m+'</mark>'):esc(order[i])}</span></div>`).join('')}
 ${done?'':tap('switchOrder',svg('ArrowDownUp',21),'swap','aria-label="'+tr('交换第 2、3 句','Swap sentences 2 and 3')+'"')}</div>
 <div class="orderHint row">${check||state.help?`${an()}<div><b>${done?tr('顺序正确','In order'):tr('再看一眼最后一句','See the last line')}</b><p>${esc(done?why:(+k||0)===0?'“这话”是谁说的？把那句话放在它前面试试。':'哪句话最直接地解释了最后的结果？')}</p></div>`:''}</div>
 </div></div><div class="foot">${item('ChevronLeft',tr('回到阅读','Reading'),'skill:read','muted')}${gap}${done?item('Target',tr('换题巩固','Follow-up'),'focus:C19','green'):item('Lightbulb',tr('提示','Hint'),'orderHelp','muted')}
 ${item('RotateCcw',tr('重排','Reset'),'resetOrder','muted')}${done?btn(+k+1<CUR.order.length?tr('下一篇','Next text'):tr('完成练习','Finish'),+k+1<CUR.order.length?'go:order:'+(+k+1):'go:review:history'):btn(tr('检查顺序','Check order'),'checkOrder','Check','big')}</div>`)
},(k,kind)=>{if(['enter','in','back'].includes(kind))rememberEntry(orderedItem(k)[3],'句子排序','stream')});
on('orderWord',()=>{const a=orderedItem();wordDialog(a[4],a[0],a[5],a[6],'C19')});
on('orderLookup',()=>openLookup(orderedItem()[0]));
on('resetOrder',()=>{delete U.orders[here.key];draw('swap')});
on('switchOrder',()=>{
 const s=orderingState();if(s.ok)return;s.switched=!s.switched;s.checked=false;draw('swap');
 animate(one('.swap .i'),[{transform:'rotate(0deg)'},{transform:'rotate(180deg)'}],355)
});
function orderEvent(){const c=orderedItem();return {q:'sort'+(+here.key||0),k:'C19',src:'句子排序',text:c[3]+'　'+c[1][3],a:c[1][orderingState().switched?1:2],why:c[2]}}
on('checkOrder',()=>{
 const s=orderingState();if(s.checked||s.ok)return;
 s.ok=s.switched;s.checked=true;graded(orderEvent(),s.ok,s.help);draw(s.ok?'done':'feedback')
});
on('orderHelp',()=>{const s=orderingState();s.help=true;record({...orderEvent(),out:'hint'});draw('help')});
