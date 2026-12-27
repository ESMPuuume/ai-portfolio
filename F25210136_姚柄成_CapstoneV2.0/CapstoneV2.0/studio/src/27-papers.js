// Four original sets. A visible timer and final feedback, no live marking.
// A pen-and-paper self-check never receives a score.
const letterAt=i=>'ABCDEF'[i],sheetOK=k=>/^q[34][01]$/.test(k);
function paperSpec(k){
 const level=k[1],set=+k[2],han=level==='3',g=SCHOOL.questions[level][set],lines=han?g:g.rows;
 const title=han?tr('看拼音写汉字','Write the characters'):tr('选词填空','Choose words');
 const start=han?61:33,parts=lines.map((x,i)=>{
  const [left,middle,after,right,hint,why]=x;
  const ans=han?right:after,word=han?right:g.words[after.charCodeAt(0)-65];
  const skill=han?(right==='还'?'return':right==='借'?'borrow':'pairs'):['提前','推迟','取消'].includes(word)?'delay':'collocate';
  return {i,no:start+i,left,tag:han?middle:'',right:han?after:middle,ans,word,clue:han?hint:right,why:han?why:hint,skill}
 });
 return {level,set,han,start,title,parts,words:g.words||[],unused:g.unused||'',example:g.x||'',label:letterAt(set)+tr(' 组','')}
}
function freshSheet(round=0){return {picks:Array(5).fill(''),done:false,elapsed:0,round,tags:[],pen:false,assisted:false}}
function paperState(key=here.key){return sheetOK(key)?(qc().sheets[key]??=freshSheet()):null}
let timeSheet=null,clockStart=0;
function elapsedPaper(v){return Math.min(99999999,v.elapsed+(v===timeSheet?Math.round(Math.max(0,performance.now()-clockStart)):0))}
function pauseSheet(){
 const current=timeSheet;if(!current)return;
 const value=elapsedPaper(current);timeSheet=null;
 if(value!==current.elapsed){current.elapsed=value;changed()}
}
function paperClock(s){const sec=Math.floor(elapsedPaper(s)/1000);return [Math.floor(sec/60),sec%60].map(i=>String(i).padStart(2,'0')).join(':')}
function playSheet(){
 if(here.page!=='paperSet'||document.hidden||timeSheet)return;
 const v=paperState();if(!v||v.done)return;
 timeSheet=v;clockStart=performance.now()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseSheet();else playSheet()});
setInterval(()=>{if(timeSheet&&$('elapsedPaper'))$('elapsedPaper').textContent=paperClock(timeSheet)},430);
function paperLaunch(level){
 if(!['3','4'].includes(level))return '';
 const starter=paperSpec('q'+level+'0');
 return `<div class="sheetDock"><div><b>${starter.title}</b><small>${tr('HSK 3.0 题型 · 自编','HSK 3.0 format · original')}　${tr('每组 5 题','5 items per set')}</small></div>${gap}
 ${[0,1].map(j=>{const id='q'+level+j,s=qc().sheets[id];return btn(letterAt(j)+tr(' 组','')+(s?.done?tr(' · 解析',' · Review'):s?.picks.some(Boolean)?tr(' · 继续',' · Resume'):''),'go:paperSet:'+id,'ArrowRight',j===0?'small':'small outline')}).join('')}</div>`
}
function setField(q,d,u){
 if(u.pen)return '<span class="paperLine">　　　　</span>';
 if(d.han)return `<input class="hanSlot" id="slot${q.i}" aria-label="${tr('第','No. ')}${q.no}${tr(' 题','')}" type="text" value="${esc(u.picks[q.i])}" autocomplete="off" spellcheck="false" maxlength="8" inputmode="text">`;
 return `<select id="slot${q.i}" aria-label="${tr('第','No. ')}${q.no}${tr(' 题','')}"><option value="">　</option>${d.words.map((w,j)=>`<option value="${letterAt(j)}" ${u.picks[q.i]===letterAt(j)?'selected':''} title="${w}">${letterAt(j)}</option>`).join('')}</select>`
}
function paperBody(d,u){
 const count=u.picks.filter(Boolean).length;
 return `<section class="zyCard examSheet"><header class="row"><b>第 ${d.start}–${d.start+4} 题</b>${sep}<span>${d.han?tr('根据拼音写出汉字。','Write the character for each syllable.'):tr('每个词只用一次，有一个词不用。','Use each word once. One word is extra.')}</span>${gap}
 ${d.han?item(u.pen?'Keyboard':'PenLine',u.pen?tr('键盘输入','Keyboard'):tr('纸笔自查','On paper'),'switchPen','muted',17):''}</header>
 ${!d.han?`<div class="wordSet">${d.words.map((w,i)=>'<span><b>'+letterAt(i)+'</b> '+w+'</span>').join('')}</div>`:''}
 <div class="formLines">${d.parts.map(q=>`<label class="formItem" for="slot${q.i}"><em>${q.no}</em><div>${q.left}<span class="slotOuter">${d.han?'<ruby>'+setField(q,d,u)+'<rt>'+q.tag+'</rt></ruby>':setField(q,d,u)}</span>${q.right}</div></label>`).join('')}</div>
 <footer class="row">${u.pen?'<span>'+tr('纸笔自查 · 核对答案后自行订正','Paper mode · check your own work')+'</span>':`<span id="paperCount" class="row">${prog(count,5)} ${tr('已答','Done')} ${count} / 5</span>`}
 ${gap}${item('RotateCcw','','resetSheet','muted',17,tr('重新作答','Reset'))}${btn(u.pen?tr('核对答案','Check answers'):tr('交卷','Submit'),'sealSheet','')}</footer></section>`
}
const pickWord=(d,x)=>d.han?x:d.words[x.charCodeAt(0)-65]||'';
function paperResults(d,u){
 const misses=d.parts.filter(q=>u.picks[q.i]!==q.ans),focus=d.parts[U.inspectNo]||misses[0]||d.parts[0],j=focus.i;
 const whole=focus.left+focus.word+focus.right;
 const detail=PaperReading.inspect(focus,u.pen?'':pickWord(d,u.picks[j]),d.han);
 return `<div class="markGrid"><section class="zyCard markedSheet"><header class="row"><h2>${tr('答题记录','Your answers')}</h2>${gap}<b>${u.pen?tr('纸笔自查','Paper check'):(5-misses.length)+' / 5'}</b></header>
 <div class="markedRows">${d.parts.map(q=>{
   const pass=q.ans===u.picks[q.i];
   return tap('inspectSlot:'+q.i,`<span>${q.no}</span><span>${q.left}<b>${esc(u.pen?q.word:pickWord(d,u.picks[q.i]))}</b>${q.right}</span>${svg(u.pen?'ChevronRight':pass?'CircleCheck':'CircleX',21)}`,'markedItem '+(q.i===j?'active ':'')+(u.pen?'blank':pass?'right':'wrong'))
 }).join('')}</div>
 <div class="row markFooter">${item('RotateCcw',tr('重做本组','Retry'),'resetSheet','muted',17)}${gap}${btn(tr('换一组','Other set'),'go:paperSet:q'+d.level+(1-d.set),'ArrowRight','small')}</div>
 </section>
 <aside class="zyCard reasonCard"><header class="row"><h2>第 ${focus.no} 题</h2>${gap}<small>${esc(skillName(detail.skill))}</small></header>
 <div class="quizReason">
 <div class="markedSentence">${quoteMarker(whole,focus.word)}</div>
 <div class="row ansLine">${u.pen?'':`<div><small>${tr('我的答案','My answer')}</small><b>${esc(pickWord(d,u.picks[j]))}</b></div>`}
 <div><small>${tr('参考答案','Answer')}</small><b class="passText">${d.han?focus.tag:focus.ans}　${focus.word}</b></div></div>
 <div class="answerCue"><b>${esc(focus.clue)}</b><p>${esc(detail.explain)}</p></div>
 ${d.unused?'<details><summary>'+tr('多余的词','Unused word')+'</summary><p>'+esc(d.unused)+'　'+esc(d.example)+'</p></details>':''}</div>
 <div class="row markFooter">${item('BookOpen',tr('查词','Dictionary'),'inspectWordInSet','muted',17)}${detail.listen===null?'':item('AudioLines',tr('发音对照','Sounds'),'soundUnit:'+detail.listen,'green',17)}${gap}${btn(tr('专项练习','Practise'),'drill:'+detail.skill,'ArrowRight','outline small')}</div></aside></div>`
}
view('paperSet',k=>{
 if(!sheetOK(k))return stalePage();
 const d=paperSpec(k),u=paperState(k),title=u.done?tr('答案解析','Review'):d.title;
 return shell(3,['HSK '+d.level+' · '+(d.han?tr('书写','Writing'):tr('阅读','Reading'))],'hsksheet',`<div class="zyContent paperPanel ${u.done?'submitted':''}"><div class="zyTitle paperTitle"><h1>${title}</h1><span>${tr('HSK 3.0 题型 · 自编 ','HSK 3.0 format · original ')}${d.label}</span>${gap}
 ${svg('Clock3',18)}<span>${tr('用时','Time')}</span><b id="elapsedPaper">${paperClock(u)}</b></div>${u.done?paperResults(d,u):paperBody(d,u)}</div>`)
},(key,kind)=>{
 if(!sheetOK(key))return;const d=paperSpec(key);
 markEntry('paperSet',key,kind,d.title+' · '+d.label,'HSK '+d.level+' · '+tr('自编练习','Practice'),'library');playSheet()
});
for(let i=0;i<5;i++){
 bind('slot'+i,(v,el)=>{
   if(here.page!=='paperSet')return;
   const u=paperState();
   if(!u||u.done||u.pen)return;
   u.picks[i]=L.trim(v.trim(),8);changed();
   $('notice').classList.remove('open');
   const n=u.picks.filter(Boolean).length;
   if($('paperCount'))$('paperCount').innerHTML=prog(n,5)+' '+tr('已答','Done')+' '+n+' / 5'
 })
}
document.addEventListener('keydown',e=>{
 if(here.page!=='paperSet'||e.isComposing||e.keyCode===229||modalId)return;
 if(e.key==='Enter'&&/^slot\d$/.test(e.target.id)&&e.target.tagName==='INPUT'){
    e.preventDefault();const j=Number(e.target.id.at(-1));if(j<4)focusField('slot'+(j+1));else one('[data-do="sealSheet"]')?.focus()
 }
});
on('switchPen',()=>{
 const s=paperState();if(!s||s.done||here.key[1]!=='3')return;
 if(s.picks.some(Boolean))return say(tr('键盘上已有作答。请先交卷或重做本组。','Submit or reset your keyboard answers first.'));
 s.pen=!s.pen;changed();draw('change')
});
on('sealSheet',()=>{
 if(here.page!=='paperSet')return;
 const key=here.key,u=paperState(key);if(!u||u.done)return;
 const d=paperSpec(key);
 if(!u.pen){
   const invalid=u.picks.findIndex(v=>d.han?!/^\p{Script=Han}$/u.test(v):!/^[A-F]$/.test(v));
   if(invalid!==-1){focusField('slot'+invalid);return say(tr('第 '+(d.start+invalid)+' 题'+(d.han?'需要一个汉字。':'还没有作答。'),'Check question '+(d.start+invalid)+'.'))}
   const dup=u.picks.findIndex((v,i)=>u.picks.indexOf(v)!==i);
   if(!d.han&&dup!==-1){focusField('slot'+dup);return say(tr('第 '+(d.start+u.picks.indexOf(u.picks[dup]))+'、'+(d.start+dup)+' 题用了同一个词。','Each word may be used once.'))}
 }
 $('notice').classList.remove('open');pauseSheet();u.done=true;
 if(!u.pen)for(const q of d.parts){
  const val=u.picks[q.i],ok=val===q.ans,raw=q.left+'（'+q.tag+'）'+q.right;
  const detail=PaperReading.inspect(q,pickWord(d,val),d.han);
  const e=checkPoint(detail.skill,key+'.n'+q.no,'HSK '+d.level+' · '+d.label+' · '+q.no,raw,pickWord(d,val),detail.explain,ok,!!u.assisted,'sheet');
  u.tags.push(e.out)
 }else for(const q of d.parts)addPoint(q.skill,key+'.n'+q.no,'纸笔自查 · '+q.no,q.left+q.word+q.right,'','自查参考答案','look','paper');
 delete U.inspectNo;changed();draw('answer')
});
on('inspectSlot',i=>{if(!paperState()?.done||+i<0||+i>=5)return;U.inspectNo=+i;draw('change')});
on('inspectWordInSet',()=>{const v=paperState();if(!v?.done)return;const d=paperSpec(here.key),q=d.parts[U.inspectNo]||d.parts.find(p=>p.ans!==v.picks[p.i])||d.parts[0];studyLookup(q.word)});
on('resetSheet',()=>caution(tr('重新作答？','Reset this set?'),tr('清空这五道题的当前答案。之前交卷的练习记录会保留。','This clears the form but keeps the earlier practice log.'),'sheetResetOK',tr('重做','Reset')));
on('sheetResetOK',()=>{
 if(here.page!=='paperSet'||!sheetOK(here.key))return;const u=paperState();pauseSheet();qc().sheets[here.key]=freshSheet(u.round+1);
 closePanel();delete U.inspectNo;changed();draw('next')
});
