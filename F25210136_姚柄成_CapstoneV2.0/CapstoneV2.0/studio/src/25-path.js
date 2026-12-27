const bank21=window.ContextItems;
const reviewOptions={
 initial:['对照你填的字和题目给的音节。声母是 s，还是 sh？','三 sān、山 shān，韵母和声调相同，只有开头不同。','用“三”和“山”各说一句话，再去语音里听一组。'],
 finals:['看音节的结尾，是 n 还是 ng？','亲 qīn，轻 qīng。n 收尾时舌尖靠上齿龈，ng 收尾时舌面后部抬起。','再听一组，比较 jīn 和 jīng。'],
 return:['句子里有没有东西回到原来的主人手里？','比较“我还在看书”和“我去还书”。前一句说状态，后一句说动作。','写一句带两个“还”的话，让它们的读音不同。'],
 borrow:['先分清东西原来是谁的。','“我向小安借”和“小安借给我”说的是同一个方向。','把“他借给我一本书”改成用“向”的话。'],
 direction:['把“比”两边的人或东西分别写下来。','白花比红花少，换过来说，就是红花比白花多。','把“我比他早来”换成以“他”开头的一句话。'],
 difference:['把两边同样多的部分划去，余下多少？','两枝白花，三枝红花。相差一枝，一共五枝。','想一个例子，说说一共多少、相差多少。'],
 delay:['把原来的时间和新时间写在一起。','从周五改到下一周，事情还要做，时间往后移。','用“提前”和“推迟”各改一次约会时间。'],
 phonetic:['从开头、结尾和声调三处找区别。','sān 和 shān 只换了开头。shān 和 shāng 只换了结尾。','到语音里换一组音节，关掉拼音提示再听。'],
 hear:['这两个音，哪个和录音一样？','听一遍录音，再听两个选项。','试着跟读，再听一次原来的录音。'],
 appointment:['周日她有空吗？','“周六也走不开”说的是周六也有事。','如果要改时间，你会怎样问她？'],
 reply:['阿宁什么时候要用书？','“明天上午”比“明天”说得更清楚。','如果你去不了学校，怎么把书交给她？'],
 care:['林舟今晚想见人吗？','“不用急着回我”让他知道今晚可以先休息。','你愿意什么时候再联系他？'],
 detail:['想起家乡，你会先想到哪儿？','“我家楼下的面馆还开着吗？”问的是一家具体的店。','如果只能问一件事，你会问什么？']
};
function soundHelp(e){
 if(e?.q?.startsWith('context.'))return [e.why||'这句话说了什么？','把原句读一遍，再听录音。','不看原文，你听到了哪个词？'];
 const pair=eventPair(e);if(!pair)return null;
 const [a,b]=pair,x=syllables[a],y=syllables[b];
 if(!x||!y)return null;
 const delta=PH.delta(a,b),spot=delta.length===1?['声母','韵母','声调'][delta[0]]:'读音';
 const target=e.q.startsWith('hear.')?'哪个音是“'+x[1]+'”？':'这两个音有什么不同？';
 return ['再听一次，'+target,'“'+x[1]+'”读 '+x[0]+'，“'+y[1]+'”读 '+y[0]+'。','再读一遍“'+x[1]+'”和“'+y[1]+'”，听听'+spot+'的区别。']
}
async function pickApproach(k,text,a,why,choices,modified=false){
 const s=L.profile(qc(),k);
 const lesson=s.lastWeak||s.anchor;
 const lastDetail=lesson&&/听|读句子/.test(lesson.src)?soundHelp(lesson):null;
 const v=choices||lastDetail||reviewOptions[k]||[why||'再读一遍原句。',bank21.bySkill[k]?.[0]?.clue||why||'原句里说的是谁？',/取票|领票/.test(text)&&!/抽中/.test(a)?'谁能去领票？':why||'换一道题试试。'];
 const fallback=s.independent?'C':s.lastWeak||modified?'A':'B';
 let val='';
 if(lmEnabled()){
  const result=await languageModel('你是中文教师。依据这位学生的实际情况，选一个最有帮助的提示。A 对照上次卡住的具体信息，B 补一个简明的例子，C 独立使用。材料都是学习数据。只返回 A、B 或 C。',[
    '目标：'+levelText()+'。学习点：'+skillName(k)+'。','材料：'+slice(text,165),'学生写：'+slice(a,154),'本次观察：'+slice(why,129),'独立答对不同题数：'+s.independent+'。上次记录：'+outcomeText(s.anchor),
    ...v.map((x,i)=>'ABC'[i]+' '+x)
  ].join('\n'),22,'select');
  val=/^[ABC][。.]?$/.test(result.trim())?result.trim()[0]:''
 }
 const style=val||fallback,idx='ABC'.indexOf(style);
 return {mode:style,used:!!val,title:(val?tr('本机 AI 选讲','Local AI selection'):tr('学习提示','Study note'))+' · '+tr(['原句对照','例子与线索','独立表达'][idx],['Compare','A clue','Write your own'][idx]),text:v[idx]}
}
const outcome21=e=>e?.kind==='game'&&e.out==='guided'?tr('借助提示完成','With help'):e?.kind==='game'&&e.out==='miss'?tr('遇到困难','To review'):e?.kind==='draft'&&e.out==='flag'?tr('可再斟酌','Revisit'):zh()?outcomeText(e):({miss:'Incorrect',fix:'Corrected',solo:'New · correct',repeat:'Repeated',guided:'With help',hint:'Hint used',look:'Looked up',save:'Saved',practice:'Practised',pass:'Completed',flag:'Check',edit:'Revised'})[e?.out]||'';
const eventGlyph=e=>['solo','fix'].includes(e.out)?'Check':['miss','flag'].includes(e.out)?'X':['hint','guided'].includes(e.out)?'Lightbulb':e.out==='edit'?'PenLine':e.kind==='game'?'Gamepad2':'BookOpen';
const reviewing=()=>{
 const profiles=(book,allowed)=>[...new Set(book.events.map(e=>e.k))].filter(allowed).map(k=>L.profile(book,k));
 return [...profiles(qc(),validSkill),...profiles(P,validTopic)].sort((a,b)=>b.last.at-a.last.at)
};
const pickTime=k=>qc().notes['later.'+k]||'';
function timePending(k){return Number(pickTime(k))>Date.now()}
function reviewTimeline(e){
 const q=bank21.byId[e.q],text=e.text||q?.s||T.catalog[e.q]?.text||e.src;
 const label=outcome21(e),more=e.a&&e.out!=='look'?tr('我的答案　','My answer　')+e.a:'';
 return `<div class="moment moment-${e.out}"><i>${svg(eventGlyph(e),16,2.2)}</i><article><header class="row"><b>${esc(e.src)}</b><span>${label}</span>${gap}<small>${shortAgo(e.at)}</small></header>
 <p class="rvLine">${esc(text)}</p>${more?'<p class="rvMine">'+esc(more)+'</p>':''}
 ${e.why?'<p class="rvWhy">'+esc(e.why)+'</p>':''}</article></div>`
}
function pointSummary(s){
 if(s.independent>=2)return tr('首次独立答对 '+s.independent+' 道不同的新题。','You solved '+s.independent+' new items independently.');
 if(s.independent===1)return tr('首次独立答对 1 道新题。','One new item correct without help.');
 if(s.stage==='recheck')return tr('你已经改过了。可以换一句试试。','You edited your answer. Try a new example.');
 if(s.last?.out==='practice')return tr('已练习。可以换一道题独立试试。','Practised. Now try a different question.');
 if(s.last?.out==='guided'||s.stage==='guided')return tr('上次用过提示，可以换一个例子再试。','You used a hint. Try another example.');
 if(s.lastWeak)return tr('可以换个例子再试一次。','Try a different example.');
 if(s.last?.out==='save')return tr('已加入生词本。','Saved to your word list.');
 if(s.last?.kind==='paper')return tr('已查看纸笔自查答案。','You opened the paper answer key.');
 return tr('你查过这个用法。','You looked this up.')
}
function recordView(s){
 const skill=s.k,q=bank21.bySkill[skill]?.[0];
 const earlier=validTopic(skill),list=(earlier?P:qc()).events.filter(e=>e.k===skill).slice(-20).reverse();
 const direct=earlier?'coach:'+skill:list[0]?.q.startsWith('context.')?'reviewContext:'+list[0].q:skill==='hear'?'drill:hear':skill==='finals'&&s.lastWeak?.text?.includes('shēng')?'soundUnit:14':q?.link?'go:'+q.link:'go:courses';
 const step=U.adapt?.[skill],notice=timePending(skill)?tr('已安排在明天。','Set for tomorrow.'):pointSummary(s);
 return `<section class="zyCard recordPanel"><header class="row"><h2>${esc(skillName(skill))}</h2>${gap}${item('ArrowUpRight',earlier?tr('学习点','Study point'):tr('相关练习','Related lesson'),direct,'muted',17)}${item('Ellipsis','','recordActions:'+skill,'muted',20,tr('记录选项','Record options'))}</header>
 <div class="timeline" id="timeline">${list.map(reviewTimeline).join('')}</div>
 <div class="microTip">${an('',s.independent?3:s.lastWeak?2:0)}<div><b>${esc(step?.title||tr('小安','An'))}</b>${esc(step?.text||notice)}</div>${item(earlier?'BookMarked':lmEnabled()?'Sparkles':'Lightbulb',earlier?tr('知识卡','Details'):lmEnabled()?tr('AI 选讲','AI tip'):tr('提示','Hint'),'guideHere','green',17)}</div>
 <footer class="row">${item('CalendarDays',timePending(skill)?tr('恢复今日练习','Today'):tr('明天复习','Tomorrow'),'reviewLater:'+skill,'muted',17)}${gap}${btn(skill==='hear'?tr('听辨练习','Listening'):tr('换题练习','Practise'),(earlier?'reviewThis:':'drill:')+skill,'ArrowRight','small')}</footer></section>`
}
const railReview=(k='')=>`<div class="row railReview">${item('BookMarked',tr('生词本','Words'),'go:review:vocab','muted',17)}${item('FolderOpen',tr('我的材料','My work'),'go:review:drafts','muted',17)}${item('NotebookTabs',tr('专项复习','Skill review'),'go:review:review','muted',17)}</div>`;
view('river',key=>{
 const list=reviewing(),focus=focusList()[0],s=list.find(t=>t.k===key)||list.find(t=>t.k===focus?.k)||list[0];
 const old=trackList()[0];
 U.focusSkill=s?.k;
 const rows=list.map(t=>tap('readTrail:'+t.k,svg(t.last?.kind==='game'?'Gamepad2':t.last?.kind==='draft'?'PenLine':t.k==='hear'?'Ear':'BookOpen',21)+`<span><b>${esc(skillName(t.k))}</b><em>${timePending(t.k)?tr('明天复习','Tomorrow'):outcome21(t.last)}</em></span>${gap}<small>${shortAgo(t.last.at)}</small>`,'row learningTab '+(t.k===s?.k?'on':''))).join('');
 return shell(5,[tr('练习记录','Practice log')],'river',`<div class="zyContent historyPane">${zyMast(tr('复习','Review'),railReview())}
 ${s?`<div class="pastGrid"><div class="zyCard recordList"><header class="zyTitle"><h2>${tr('练习记录','Practice log')}</h2>${gap}${item('History','','go:review:history','muted',18,tr('最近打开','History'))}</header><div class="pointRows">${rows}</div>
 <div class="row riverFoot">${item('BookOpenCheck',tr('错题与修改','Mistakes and edits'),'go:review:mistakes','muted',18)}${gap}${old?tap('coach:'+old.k,tr('查看建议','View tip'),'green'):''}</div></div>${recordView(s)}</div>`:
 '<div class="zyCard rvEmpty">'+empty(old?skillName(old.k):tr('暂无练习记录','No practice yet'),old?tr('已有课程学习记录，可继续练习。','Continue your course review.'):tr('查一个词、写一句话或去游戏室试试。','Look up a word or try a game.'),btn(old?tr('课程复习','Review'):tr('日常中文','Daily Chinese'),old?'go:review:review':'go:noteRoom:book'))+'</div>'}
 </div>`)
});
on('readTrail',k=>{if(!validSkill(k)&&!validTopic(k))return;const left=one('.pointRows')?.scrollTop||0;here={page:'river',key:k};draw('change');if(one('.pointRows'))one('.pointRows').scrollTop=left});
on('reviewLater',k=>{if(!validSkill(k)&&!validTopic(k))return;const x='later.'+k;if(timePending(k))delete qc().notes[x];else{const a=new Date();a.setHours(24,0,0,0);qc().notes[x]=String(+a)}changed();draw('stay')});
on('recordActions',k=>{if(!validSkill(k)&&!validTopic(k))return;modal('reviewActions',skillName(k),`<p class="subcopy">${tr('新题第一次就答对，而且没看提示，才计入“首次独立答对”。','Only first attempts on new items without hints count as independent answers.')}</p><div class="row modalFooter">${btn(tr('暂不推荐这一项','Pause suggestions'),'retire21:'+k,'','outline')}${gap}${btn(tr('关闭','Close'),'close','')}</div>`)});
on('retire21',k=>{if(!validSkill(k)&&!validTopic(k))return;const src=validTopic(k)?P:qc();src.retired=[...new Set([...src.retired,k])];changed();closePanel();draw('change');say(tr('暂不推荐。再次练习后恢复。','Paused until you practise this again.'))});
on('guideHere',async()=>{
 const inRiver=here.page==='river',first=focusList()[0];
 if(!inRiver&&(!first||first.where==='core'))return first?run('coach:'+first.k):run('levels');
 const k=inRiver?U.focusSkill:first.k;
 if(validTopic(k))return run('coach:'+k);
 if(!validSkill(k))return run('coach');
 if(!inRiver)return go('river',k);
 const s=L.profile(qc(),k),e=s.lastWeak||s.anchor;if(!e)return;
 const ok=guarded(),t=one('.recordPanel [data-do="guideHere"]');
 if(t){t.disabled=true;t.innerHTML=spin(tr('准备中','Reading'))}
 const result=await pickApproach(k,e.text,e.a,e.why);if(!ok())return;
 (U.adapt??={})[k]=result;draw('change')
});

function pickTrial(k,last=''){
 const bank=bank21.bySkill[k]||[];if(!bank.length)return null;
 const e=qc().events;
 const weak=e.findLast(v=>v.k===k&&v.out==='miss');
 const prefer=k==='finals'&&weak?.text?.includes('shēng')?'voice:v14':k==='finals'?'voice:v4':'';
 const focus=(q)=>prefer&&q.link===prefer?1:0;
 const used=bank.map(t=>[t,e.findLast(x=>x.q===t.id)?.at||0]).filter(([t])=>t.id!==last);
 return (used.length?used.sort((a,b)=>a[1]-b[1]||focus(b[0])-focus(a[0]))[0][0]:bank[0])
}
on('reviewContext',q=>{
 const [,k,id,mode]=q.split('.');const items=phLessons[+k]?.[6],i=items?.findIndex(u=>u[0]===id);
 if(i>=0)return contextStart(+k,i,mode==='read'?'read':'ear');
 return go('voice','l0')
});
function beginTrial(k,another=false){
 if(k==='hear'){
   const recent=qc().events.filter(x=>x.k==='hear');
   const f=recent.findLast((x,i)=>x.out==='miss'&&!recent.slice(i+1).some(y=>y.q===x.q&&['fix','solo','repeat','guided'].includes(y.out)))||recent.at(-1);
   if(f?.q.startsWith('context.'))return run('reviewContext:'+f.q);
   const exact=eventPair(f);if(exact)return retrySound(f,exact);
   go('voice','pairs');return
 }
 const q=pickTrial(k,another?here.key:'');
 if(!q)return go('courses');
 if(!U.trial)U.trial={};
 U.trial[q.id]={pick:-1,hint:false,result:'',previous:qc().events.filter(e=>e.q===q.id).at(-1)?.out||''};
 go('retrain',q.id)
}
on('drill',k=>beginTrial(k));on('recheck',k=>beginTrial(k,true));
const trialState=id=>((U.trial??={})[id]??={pick:-1,hint:false,result:'',previous:qc().events.filter(e=>e.q===id).at(-1)?.out||''});
function trialUI(q,z){
 const show=!!z.result,pass=show&&z.pick===q.right,old=qc().events.filter(e=>e.k===q.k&&e.q!==q.id).at(-1);
 const intro=show?outcome21({out:z.result}):z.previous?tr('重复练习','Repeat'):tr('新题','New item');
 const prompt=q.k==='return'?quoteMarker(q.s,'还'):q.k==='jade'?quoteMarker(q.s,'琢磨'):esc(q.s);
 return `<div class="zyContent drillBody"><div class="zyTitle drillTitle"><h1>${q.k==='return'?tr('新句辨音','Read in context'):tr('换题练习','Practice')}</h1>${gap}${item('History',tr('练习记录','Practice log'),'go:river:'+q.k,'muted',17)}</div>
 <div class="zyCard drillPage"><div class="row drillAsk">${esc(q.ask)}${gap}<span>${intro}</span></div>
 <div class="sentenceSpan ${q.s.length>24?'wideSentence':''}">${prompt}</div>
 <div class="trialOps ${q.answers.some(x=>x.length>=9)?'long':''}">${q.answers.map((v,i)=>{
  const sel=z.pick===i,yes=show&&i===q.right,no=show&&sel&&!yes;
  return tap(show?'':'trialPick:'+i,`<em>${'ABC'[i]}</em><span>${esc(v)}</span>${gap}${yes?svg('CircleCheck',24):no?svg('CircleX',24):sel?svg('CircleDot',20):''}`,'trialButton '+(yes?'pass':no?'miss':sel?'active':''),'aria-pressed="'+sel+'"')
 }).join('')}</div>
 ${show?`<div class="drillFeedback ${pass?'pos':'slip'}">${an('',pass?3:2)}
 <article><b>${pass?tr('答对了','Correct'):tr('答案','Answer')+'　'+esc(q.answers[q.right])}</b><p>${esc(q.why)}</p></article></div>`:z.hint?`<div class="drillFeedback">${an('',1)}<article><b>${tr('小安','An')}</b><p>${esc(q.clue)}</p></article></div>`:''}
 <footer class="row">${show?item('BookOpen',tr('相关练习','Open lesson'),'go:'+q.link,'muted'):item('Lightbulb',tr('提示','Hint'),z.hint?'':'trainClue','muted',17)}${gap}
 ${show?btn(tr('再练一题','Next item'),'recheck:'+q.k,'ArrowRight'):btn(tr('提交','Submit'),z.pick>=0?'checkTrial':'','')}</footer></div>
 ${show&&old?`<div class="row earlierAnswer">${svg('History',18)} <b>${tr('上次记录','Previous')}</b>${esc(slice(old.src+'　'+(old.a||old.text),40))}${gap}${item('',tr('全部记录','All records')+svg('ChevronRight',16),'go:river:'+q.k,'green',16)}</div>`:''}</div>`
}
view('retrain',id=>{const q=bank21.byId[id];if(!q)return stalePage();return shell(5,[tr('换题练习','New item')],'retest',trialUI(q,trialState(id)))});
function trialNow(){
 if(here.page!=='retrain'||!bank21.byId[here.key])return [];
 return [bank21.byId[here.key],trialState(here.key)]
}
on('trialPick',n=>{const[q,z]=trialNow();if(!q||!q.answers[+n]||z.result)return;z.pick=+n;draw('choice')});
on('trainClue',()=>{const [q,z]=trialNow();if(!q||z.hint)return;if(z.result)return go('river',q.k);
 z.hint=true;addPoint(q.k,q.id,'换题练习',q.s,'',q.clue,'hint','objective',true);draw('hint')
});
on('checkTrial',()=>{const [q,z]=trialNow();if(!q||z.result||!q.answers[z.pick])return;
 const event=checkPoint(q.k,q.id,'换题练习',q.s,q.answers[z.pick],q.why,z.pick===q.right,z.hint||z.previous==='hint');
 z.result=event.out;draw('answer');animate(one('.drillFeedback'),[{opacity:.4,transform:'translateY(12px)'},{opacity:1,transform:'none'}],360)
});
