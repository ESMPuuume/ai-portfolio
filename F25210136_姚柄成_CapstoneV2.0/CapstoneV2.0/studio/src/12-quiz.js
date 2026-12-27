const examLevel=()=>P.level==='0'?'1':P.level;
const groupId=(type,level=examLevel())=>type==='gaps'||type==='listen'?type:type==='read'?'readingL'+level:type+'L'+level;
const section=()=>CUR.sections[Math.max(0,CUR.levels.indexOf(P.level))];
function examTasks(sectionId){
 const sub=section(),higher=+examLevel()>=4||P.level==='7-9';
 if(sectionId==='listen')return [
 ['听短消息 · 综合复习','听通知、约会和点餐的消息。各级共用这组录音。','quizStart:listen','listen'],
 ['分清两个时间','集合、入场和开场是什么关系？','focus:C01'],['看文字复习','读原文后作答，随时可以切回听力。','textListen']];
 if(sectionId==='write')return [
 [sub[2],sub[3],'newDraft:level'],['整理句子','从上下文找出顺序。','go:order:0'],[higher?'图表写作':'自己写一段',higher?'练习描述图表、检查用词。':'从身边的一件小事写起。',higher?'go:write':'newDraft:free']];
 if(sectionId==='speak')return [[sub[4],'分角色打字预演，开口练习时可以照着读。','speakTopic'],['说明情况','先解释原因，再提出新时间。','newChat:cinema'],['表达自己的想法','选择自己的话题练习。','go:practice:talk']];
 return [
 ['词语与用法','读一个短句，选出合适的说法。','quizStart:vocabulary','vocabulary'],
 [examLevel()==='1'?'看图和读句子':examLevel()==='2'?'句子理解':'短文阅读',({'1':'数一数苹果，看看朋友在哪儿见面。','2':'上课、见面和出门的安排。','3':'从消息里找出时间、地点和人物。','4':'读懂朋友的安排和领票通知。','5':'读故事，看看说话人为什么改变主意。','6':'从人物的对话和动作中推断原因。','7-9':'理解文章的用意，辨别数据能说明什么。'})[examLevel()],'quizStart:read','read'],
 higher?['选句填空 · 综合复习','五道跨级练习，补全短文中缺少的一句。','quizStart:gaps','gaps']:['看图认词','从身边的东西认识常用词。','go:first']]
}
view('exam',()=>{
 const level=examLevel(),n=U.examSection||(level==='3'?'write':'read'),tabs=[['Headphones','听力','Listening','listen'],['BookOpen','阅读','Reading','read'],['PenLine','写作','Writing','write'],['MessagesSquare','口语预演','Speaking prep','speak']];
 return shell(3,[tr('分项练习','Skills')],'prep',`<section class="prepbody">
 <div class="row exTitle"><h1>${tr('HSK 备考','HSK practice')}</h1>${gap}${item('Info',tr('练习说明','About these tasks'),'examInfo','muted',17)}</div>
 <div class="row chooselevel"><label>${tr('目标等级','Level')}</label>${CUR.levels.map(s=>tap('examLevel:'+s,s.replace('-','–')+tr(' 级',''),'level '+(s===level?'on':''),'aria-pressed="'+(s===level)+'"')).join('')}</div>
 <div class="examPair"><nav class="exmenu" aria-label="${tr('专项练习','Skills')}">
 ${tabs.map(([ic,t,en,cmd])=>tap('examSection:'+cmd,svg(ic,19)+tr(t,en),'row skill '+(cmd===n?'on':''),'aria-pressed="'+(cmd===n)+'"')).join('')}
 <div class="progmenu">${item('BookMarked',tr('错题复习','My mistakes'),'go:review:mistakes')}${item('Bookmark',tr('我的标记','Bookmarks'),'go:review:marks')}</div></nav>
 <div class="exlist"><div class="row exhead"><h2>HSK ${level.replace('-','–')}　${tabs.find(t=>t[3]===n)[1]}</h2>${gap}${sampleHint()}</div>
 ${(level==='3'&&n==='write'||level==='4'&&n==='read')?paperLaunch(level):'<p>'+tr('专项练习','Practice')+'</p>'}
 <div class="testitems">${examTasks(n).map(([t,d,cmd,part],i)=>{
 const a=part?P.exams[groupId(part)]:null,total=part?T.group(level,part).length:0,done=a?.results?.filter(Boolean).length||0,hotTask=part==='gaps'&&!done||a&&done<total;
 return tap(cmd,`<span class="num">0${i+1}</span><div><b>${t}</b><span>${a?done+' / '+total:total?total+tr(' 题',' items'):''}</span><p>${d}</p></div>${gap}<span class="btn ${hotTask?'':'outline small'}">${a?done===total?tr('查看解析','Review'):tr('继续练习','Continue'):tr('开始练习','Start')}${svg('ChevronRight',17)}</span>`,'testitem '+(hotTask?'chosen':''))
 }).join('')}</div><div class="row footnote">${tr('自编练习，成绩仅供复习参考。','Level guides selection. Some sets span levels. No official score.')}</div>
 </div></div></section>`)
});
on('examInfo',()=>modal('examInfo',tr('这些练习怎么用？','About HSK practice'),`<p class="subcopy">${tr('本区参照中文水平考试的常见任务，自编短练习。三级书写、四级阅读各有两组按 3.0 样卷题型编写的练习。听力材料和部分选句题共用。','Original tasks inspired by HSK preparation. Vocabulary, reading and writing depend on your target. Some texts are shared.')}</p><p class="subcopy">${tr('口语预演采用文字对话，不评测发音。题量、时间和分数均不代表正式考试。','Speaking preparation uses text, with no pronunciation scoring. These sets do not replicate official sections or grading.')}</p>`));
on('examSection',n=>{U.examSection=n;draw('change')});
on('examLevel',l=>{if(!CUR.levels.includes(l))return;P.level=l;delete U.courseStage;U.examSection=l==='3'?'write':'read';changed();draw('change')});
on('speakTopic',()=>newConversation(T.dialogueKind(section()[4]),section()[4]));
function newSet(id,title,part,items,level,nav){
 return P.exams[id]={title,part,level,nav,index:0,ids:items.map(x=>x.id),results:items.map(()=>null),picks:items.map(()=>-1),hints:items.map(()=>false),misses:items.map(()=>-1),at:Date.now()}
}
function openSet(id,title,part,items,level='',nav=2,restart=false){
 if(!items.length)return;
 if(!P.exams[id]||restart)newSet(id,title,part,items,level,nav);
 changed();go('quiz',id)
}
function startQuiz(type){
 const level=examLevel(),title=({listen:'听短消息',gaps:'选句填空',read:(level==='1'?'看图和读句子':level==='2'?'句子理解':'短文阅读'),vocabulary:'词语与用法'})[type];
 return openSet(groupId(type),title,type,T.group(level,type),level,here.page==='exam'||type==='gaps'?3:2)
}
on('quizStart',startQuiz);
on('textListen',()=>{startQuiz('listen');if(currentQuiz())run('listenText')});
function openSingle(q){
 if(!q)return;
 const id='one'+q.id;
 openSet(id,topic(q.k)?.name||'单题练习','one',[q],'',2,true)
}
on('single',id=>openSingle(T.catalog[id]));
on('focus',k=>{if(validTopic(k))openSingle(chooseNext(k,currentQuiz()?.id))});
const currentSet=()=>here.page==='quiz'?P.exams[here.key]:null;
const currentQuiz=()=>{const r=currentSet();return r?T.catalog[r.ids[r.index]]:null};
function quizStats(r){
 const i=r.index,q=T.catalog[r.ids[i]],x=r.results[i];
 return {i,q,story:q.story&&STORIES.find(t=>t.id===q.story),pick:x?x.pick:r.picks[i],miss:!x&&r.misses[i]>=0,solved:!!x,help:r.hints[i],last:i===r.ids.length-1}
}
function logQuiz(r){
 const st=quizStats(r);
 rememberEntry(r.title,(['gaps','listen'].includes(r.part)?tr('综合复习 · ','Mixed · '):r.level?'HSK '+r.level+'　':'')+(st.story?'听短消息':r.part==='one'?'专项练习':'阅读练习'),st.story?.art||'library')
}
function quizAction(e){
 let r=currentSet();if(!r)return;
 const st=quizStats(r);
 if(st.solved)return;
 const {i,q,story,pick}=st,chosen=q.choices[pick];
 const source=r.part==='listen'?'听力练习':r.part==='one'?'专项练习':'阅读练习';
 const info={k:q.k,q:q.id,src:source,text:story?story.text:q.text+' '+q.q,a:chosen||'',why:q.why};
 if(e==='hint'){
   if(!r.hints[i])record({...info,out:'hint',a:'',why:q.tip||''});r.hints[i]=true
 }else if(e==='answer'){
   if(!chosen||st.miss)return;
   const good=q.ans===pick;
   const logged=graded(info,good,r.hints[i]);
   if(good){r.results[i]={pick,hint:r.hints[i],tag:logged.out};r.misses[i]=-1}
   else r.misses[i]=pick
 }
 changed()
}
function noteMark(k,q,src,text){
 const was=P.notes.includes(q);P.notes=P.notes.filter(x=>x!==q);
 if(!was){P.notes.push(q);record({k,q,src,text,out:'save'})}
 changed();say(was?tr('已取消标记。','Bookmark removed.'):tr('已加入「我的学习 · 标记」。','Added to My study → Bookmarks.'))
}
function inlineWords(text,act='qWord'){
 const tokens=R.tokenize(text);
 return tokens.map((t,i)=>/[\p{Script=Han}]/u.test(t.w)?tap(act+':'+i,esc(t.w),'inlineWord') :esc(t.w)).join('')
}
function passage(st){
 const {q,story,pick,solved}=st;
 if(story)return listenPart(st);
 let html=esc(q.text),look=U.lookAt===q.id;
 if(q.to&&(solved||st.help))html=html.replace(esc(q.to),s=>'<mark>'+s+'</mark>');
 if(q.from)html=html.replace('＿',solved?'<br><strong>'+esc(q.choices[q.ans])+'</strong><br>':'<br><span class="gapBox">'+(pick<0?'?':'ABCD'[pick])+'</span><br>');
 return `<article class="passage panel ${look?'looking':''}"><div class="row ptbar"><b>${tr('阅读材料','Reading')}</b>${gap}
 ${item('BookOpenText',look?tr('结束查词','Close lookup'):tr('查词','Look up'),'qLook',look?'green':'muted',17)}${sep}${item('',P.large?'A−':'A＋','textSize','muted',17,tr('切换字号','Text size'))}</div>
 ${q.py&&!look?'<div class="phHintText">'+esc(q.py)+'</div>':''}<p class="readingLines">${look?inlineWords(q.text):html}</p>${look?'<div class="fine">'+tr('点上面的字词，查看拼音和意思。','Select a word to check its meaning.')+'</div>':''}
 ${solved&&q.from?`<div class="inknote">“${esc(q.from)}” → “${esc(q.to)}”</div>`:''}
 ${solved?'<div class="row linkQuiz">'+item('MessagesSquare',tr('换个例子问小安','Ask about this'),'coach:'+q.k,'green',17)+gap+item('NotebookPen',tr('用它写一句','Write with it'),'writingFromQuiz','muted',17)+'</div>':''}</article>`
}
function quizTask(r){
 const st=quizStats(r),{q,i,pick,help,solved,miss,last}=st,checked=solved||miss,marked=P.notes.includes(q.id);
 const title=solved?(r.results[i].tag==='fix'?tr('这次改对了','Corrected'):tr('选对了','Correct')):miss?tr('再想一想','Try again'):tr('给你一个线索','One clue');
 const text=solved?q.why:q.tip||topic(q.k).cue;
 const act=!solved?miss?btn(tr('重新选择','Try again'),'qRetry','RotateCcw','big'):btn(tr('检查答案','Check'),pick<0?'':'qCheck','Check','big '+(pick<0?'pending':'')):r.part==='one'?btn(tr('再练一道','Another question'),'focus:'+q.k,'ArrowRight','big'):last?btn(tr('查看本组','Review set'),'qSummary','Check','big'):btn(tr('下一题','Next'),'qJump:'+(i+1),'ArrowRight','big');
 return shell(r.nav,[['gaps','listen'].includes(r.part)?tr('综合复习','Review'):r.level?'HSK '+r.level:tr('巩固','Practise'),r.title],'tst '+(solved?'solved':''),`
 <div class="testing"><div class="row testhead"><h1>${esc(r.title)}</h1><span class="modeNote">${tr('自编专项练习','Original practice')}</span>${gap}
 ${r.ids.length>1?`<div class="qnum">${tr('本组进度','Progress')}</div><div class="qsteps">${r.ids.map((id,j)=>tap('qJump:'+j,`<span class="${i===j?'now':r.results[j]?'complete':''}">${r.results[j]&&i!==j?svg('Check',17,2.3):j+1}</span>`,'','aria-label="'+(j+1)+'"')).join('')}</div>`:item('LibraryBig',tr('其他学习点','Topics'),'browseSkills','muted')}
 </div>
 <div class="testSplit">${passage(st)}
 <div class="choices"><div class="row ask"><h2>${q.questionPy?'<span class="phHintText">'+esc(q.questionPy)+'</span>':''}${esc(q.q)}</h2></div>
 <div class="options">${q.choices.map((z,j)=>tap(solved?'':'qPick:'+j,`<i>${'ABCDEFG'[j]}</i>${CUR.pictures[q.id]&&!solved?'<span class="wordImages">'+CUR.pictures[q.id][j].map(n=>'<i class="n'+n+'"></i>').join('')+'</span>':'<span>'+(q.answerPy?'<small class="answerPinyin">'+esc(q.answerPy[j])+'</small>':'')+esc(z)+'</span>'}${pick===j?svg(miss?'X':solved?'Check':'CircleDot',19,2.3):''}`,'opt '+(pick===j?'selected '+(miss?'err':''):''),'aria-pressed="'+(pick===j)+'"')).join('')}</div>
 ${checked||help?`<div class="explanation ${solved?'good':'warn'}">${feedbackIcon(solved?'CheckCheck':'Lightbulb',title)}<p>${esc(text)}</p>${solved&&r.part==='one'?item('ArrowLeft',tr('回到学习记录','My study'),'go:review:mistakes','green'):''}</div>`:`<div class="hints">${item('Lightbulb',tr('查看提示','Hint'),'qHint','green',18)}</div>`}
 </div></div></div><div class="foot">${i>0?item('ChevronLeft',tr('上一题','Previous'),'qJump:'+(i-1),'muted'):item('ChevronLeft',tr('返回','Back'),trail.length?'back':'go:practice','muted')}${gap}
 ${item(marked?'BookmarkCheck':'Bookmark',marked?tr('已标记','Saved'):tr('标记复习','Bookmark'),'qMark',marked?'green':'muted')}${sep}${act}</div>`)
}
view('quiz',key=>{const r=P.exams[key];return r?quizTask(r):shell(2,[],'',empty('练习已结束','请重新选择练习。',btn('去练习','go:practice')))},(key,kind)=>{const r=P.exams[key];if(r&&['enter','back','in'].includes(kind))logQuiz(r)});
on('textSize',()=>{P.large=!P.large;changed();draw()});
on('qPick',j=>{const r=currentSet();if(!r||r.results[r.index])return;r.picks[r.index]=+j;r.misses[r.index]=-1;changed();draw('choose')});
on('qHint',()=>{quizAction('hint');draw('help')});
on('qCheck',()=>{quizAction('answer');const r=currentSet();if(!r)return;draw(r.results[r.index]?'done':'feedback')});
on('qRetry',()=>{const r=currentSet();r.picks[r.index]=-1;r.misses[r.index]=-1;r.hints[r.index]=true;changed();draw()});
on('qMark',(a,b,el)=>{const q=currentQuiz();if(!P.notes.includes(q.id))saveMotion(el);noteMark(q.k,q.id,'专项练习',q.text||q.q);draw()});
on('qJump',i=>{const r=currentSet();if(!r||!r.ids[+i])return;stopAudio();U.lookAt='';r.index=+i;changed();logQuiz(r);draw('next');$('main').scrollTop=0});
on('qLook',()=>{const q=currentQuiz();U.lookAt=U.lookAt===q.id?'':q.id;if(U.lookAt)quizAction('hint');draw('help')});
on('qWord',i=>{const q=currentQuiz();const t=R.tokenize(q.text)[+i];if(t)wordDialog(t.w,q.text,t.p,t.en||t.g,t.card||q.k)});
on('writingFromQuiz',()=>{const q=currentQuiz();newWriting('free','用一句话练习“'+topic(q.k).name+'”',topic(q.k).example,q.k)});
on('qSummary',()=>{
 const r=currentSet(),left=r.results.findIndex(t=>!t),solo=r.results.filter(t=>t?.tag==='solo').length;
 modal('summary',tr('练习小结','Review'),`<div class="coachhead row">${an()}<div><h3>${r.results.filter(Boolean).length} / ${r.ids.length} ${tr('已完成','complete')}</h3><p class="fine">${tr('其中独立首次答对','New, unassisted')} ${solo} ${tr('题','')}</p></div></div>
 <div class="vstack resultList">${r.ids.map((id,i)=>tap('summaryJump:'+i,esc((i+1)+'　'+topic(T.catalog[id].k).name)+gap+'<small>'+esc(outcomeText({out:r.results[i]?.tag})||tr('待完成','Open'))+'</small>'+svg('ChevronRight',16))).join('')}</div>
 <div class="row modalFooter">${btn(tr('重练本组','Restart'),'qRestart','RotateCcw','outline')}${gap}${btn(left>=0?tr('继续未做的题','Continue'):tr('看看我的学习','My study'),left>=0?'summaryJump:'+left:'go:review:mistakes')}</div>`)
});
on('summaryJump',i=>{closePanel();run('qJump:'+i)});
on('qRestart',()=>{const r=currentSet();openSet(here.key,r.title,r.part,r.ids.map(id=>T.catalog[id]),r.level,r.nav,true);$('main').scrollTop=0});
function listenPart(st){
 const {story,q,solved}=st,read=U.transcript===q.id,secs=Math.ceil(story.tracks.reduce((n,t)=>n+t.len,0));
 const wave=story.tracks.flatMap(t=>t.wave),stride=Math.ceil(wave.length/85);
 return `<article class="passage panel hearBox"><div class="row ptbar"><b>${tr('听一段消息','Listen to the message')}</b>${gap}${item(soundOK?'Headphones':'VolumeX',soundOK?tr('关闭声音','Mute'):tr('默认静音','Muted'),'sound','muted',17)}</div>
 <div class="audioScene">${cover(story.art)}</div>
 <div class="audioLine row">${tap('playLine:all',svg(playing?'Pause':soundOK?'Play':'Headphones',24),'playBtn','aria-label="'+tr('播放或停止','Play or stop')+'"')}<div class="audioWave">${wave.filter((x,i)=>i%stride===0).map(x=>'<i style="height:'+Math.min(100,Math.max(7,x*1.3))+'%"></i>').join('')}</div><small>${secs} s</small></div>
 <div class="row segments">${story.tracks.map((t,i)=>tap('playLine:'+i,svg('Play',14)+tr('第 '+(i+1)+' 句','Line '+(i+1)),'audioSeg','data-line="'+i+'"')).join('')}${gap}${item('FileText',read?tr('收起原文','Hide'):tr('看原文','Read'),'listenText','green',16)}</div>
 ${solved||read?'<div class="listenText">'+story.lines.map((s,i)=>'<span data-hear="'+i+'">'+esc(s)+'</span>').join('')+'</div>':'<div class="fine audioNote">'+tr('示范音为合成语音。答题前查看原文会记为用过提示。','Synthesized example. Reading before answering counts as help.')+'</div>'}
 </article>`
}
on('listenText',()=>{const q=currentQuiz();if(!q?.story)return;U.transcript=U.transcript===q.id?'':q.id;if(U.transcript)quizAction('hint');draw('help')});
on('playLine',v=>{
 if(!soundOK)return run('sound');
 const st=currentSet()&&quizStats(currentSet());if(!st?.story)return;
 const same=playing&&U.playChoice===v;stopAudio();U.playChoice=v;
 if(same){draw();return}
 const story=st.story,chapter=here.key,tracks=story.tracks;
 function hear(i){
  if(!soundOK||chapter!==here.key||currentQuiz()?.story!==story.id||document.hidden)return;
  if(i>=tracks.length){stopAudio();draw();return}
  const audio=new Audio(tracks[i].src);playing=audio;
  const show=()=>{all('[data-line],[data-hear]').forEach(el=>el.classList.toggle('nowPlaying',+(el.dataset.line||el.dataset.hear)===i));const ctl=one('.playBtn');if(ctl)ctl.innerHTML=svg('Pause',24)};
  show();
  audio.ontimeupdate=()=>{
    if(playing!==audio)return;
    const portion=(tracks.slice(0,i).reduce((s,x)=>s+x.len,0)+audio.currentTime)/tracks.reduce((s,x)=>s+x.len,0),bars=all('.audioWave i');
    bars.forEach((el,j)=>el.classList.toggle('heard',j/bars.length<=portion));show()
  };
  audio.onended=()=>{if(playing!==audio)return;playing=null;if(v==='all')hear(i+1);else draw()};
  const failed=()=>{if(playing!==audio)return;stopAudio();draw();say(tr('本机无法播放，可以先读原文。','Audio unavailable. Open the text instead.'))};
  audio.onerror=failed;audio.play().catch(failed)
 }
 hear(v==='all'?0:+v)
});
