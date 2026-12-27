// Local lexicon. CC-CEDICT is kept intact, with separate attribution and license.
// Course readings have priority for context, the dictionary supplements definitions.
let lexPromise=null,lexIndex=null;
const stripPy=s=>String(s).toLowerCase().replace(/u:|ü/g,'v').normalize('NFD').replace(/[\u0300-\u036f\d\s'’·-]/g,'');
const asPy=s=>{try{return window.pinyinPro.convert(s.replaceAll('u:','ü').toLowerCase())}catch{return s}};
function lexicon(){
 if(!lexPromise)lexPromise=(async()=>{
  const raw=binary64($('dict-data').textContent);
  const input=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
  const text=await new Response(input).text();
  const form=new Map(),entries=[],lines=text.split('\n');
  for(let n=0;n<lines.length;n++){
    const v=lines[n].match(/^(\S+) (\S+) \[([^\]]+)\] \/(.*)\/\s*$/);if(!v)continue;
    const [,trad,word,py,gloss]=v;
    const r={trad,word,py,gloss};
    entries.push(r);
    for(const w of (word===trad?[word]:[word,trad])){
      if(!form.has(w))form.set(w,[]);
      form.get(w).push(r)
    }
    if(n%10000===0)await new Promise(a=>setTimeout(a,0))
  }
  return lexIndex={form,entries}
 })().catch(()=>({form:new Map(),entries:[]}));
 return lexPromise
}
const isChinese=t=>/[\p{Script=Han}]/u.test(t);
function findEntries(text,pinyin=''){
 const a=lexIndex?.form.get(text)||[];
 const score=row=>(pinyin&&stripPy(row.py)===stripPy(pinyin)?9:0)+(/surname|old variant|archaic/.test(row.gloss)?-6:0)+(/^[A-Z]/.test(row.py)?-1:0);
 return a.slice().sort((a,b)=>score(b)-score(a))
}
function english(row,n=3){return row?row.gloss.split('/').filter(x=>!x.startsWith('CL:')).slice(0,n).join(' · '):''}
async function reverseLookup(query){
 const words=await lexicon(),q=query.trim().toLowerCase(),qpy=stripPy(q);
 if(!q||q.length>90)return [];
 const rows=[];
 for(let j=0;j<words.entries.length;j++){
  const e=words.entries[j];
  if(!e.simple){e.simple=stripPy(e.py);e.gl=e.gloss.toLowerCase()}
  const exactPy=e.simple===qpy,gl=e.gl;
  if(!exactPy&&!gl.includes(q))continue;
  const def=gl.split('/');
  let score=def.includes(q)||def.includes('to '+q)?110:gl.startsWith(q+' ')?60:def.some(x=>(' '+x+' ').includes(' '+q+' '))?45:q.length>=3?14:0;
  if(exactPy)score=Math.max(score,100+(e.py.toLowerCase().replace(/\s/g,'')===q.replace(/\s/g,'')||q!==qpy&&asPy(e.py).replace(/\s/g,'')===q.replace(/\s/g,'')?40:0));
  if(score>0)rows.push([e,score+(/surname|variant/.test(gl)?-20:0)+(Object.hasOwn(DATA.refs,e.word)?6:0)-e.word.length]);
 }
 return rows.sort((a,b)=>b[1]-a[1]).slice(0,36).map(t=>t[0])
}
const wordSamples=['我还没还书。','明天的会议提前半小时。','要不我们周六下午去吧？','一杯茶','我得跑得快一点。','银行','apple','pengyou','琢磨','还书','花'];
function shelf(current){
 const entries={
   dict:[tr('词条','Entries'),['dict','lens'],[
    ['BookImage','图解词典','Illustrations','go:lens:book'],['AudioLines','多音字','Readings','lookupExample:0'],['Gem','一词两读','Word origins','go:lens:jade'],['BookMarked','生词本','Saved words','go:review:vocab']
   ],['History','全部记录','History','go:review:history']],
   materials:[tr('阅读选集','Library'),['article','noteRoom'],[
    ['Ticket','通知','Notices','readNotice'],['ListOrdered','句子排序','Ordering','go:order:0'],['Feather','诗与随笔','Poetry','go:noteRoom:home'],['Gem','一词两读','Two readings','go:lens:jade']
   ],['Files','我的材料','My texts','go:review:files']],
   translate:[tr('翻译记录','Translations'),['translate'],[
    ['NotebookPen','我的试译','My draft','ownTrans'],['BookMarked','收藏','Saved words','go:review:vocab']
   ],['History','全部记录','History','go:review:history']]
 };
 const [title,where,actions,end]=entries[current];
 const link=([ic,z,en,url],cls='')=>item(ic,tr(z,en),url,cls,18);
 return `<nav class="clipShelf" aria-label="${title}">${actions.map(a=>link(a)).join('')}${gap}${link(end,'tbBottom')}</nav>`
}
function saveWord(w,text,py='',meaning='',k='',el){
 const word=L.trim(w,72).trim(),s=L.trim(text||w,300);
 if(!word)return;
 if(P.vocab.some(v=>v.word===word&&v.py===py&&v.s===s))return say(tr('这条已经在生词本里了。','Already in your word list.'));
 if(P.vocab.length>=230)return say(tr('请先整理一下生词本。','Please remove older words first.'));
 const key=validTopic(k)?k:R.cardFor(word)||'P05',id=uid('term');
 P.vocab.unshift({id,word,py:L.trim(py,180),s,k:key,meaning:L.trim(meaning,240),at:Date.now()});
 record({k:key,q:id,src:'生词本',text:s,a:word+(py?' · '+py:''),why:meaning,out:'save'});
 saveMotion(el);say(tr('已存入生词本，可以去「我的学习」复习。','Added to My study → Saved words.'))
}
function wordDialog(w,s,p='',en='',k=''){
 if(!w)return;
 const t=R.tokenize(s||w).find(t=>t.w===w&&(!p||t.p===p))||R.tokenize(w)[0];
 U.word={w,s,p:p||t?.p||'',en:en||t?.en||t?.g||'',k:validTopic(k)?k:t?.card||'P05'};
 modal('word',w,`<div id="littleWord">${spin(tr('正在查词…','Looking up…'))}</div><div class="row modalFooter">${btn(tr('加入生词本','Save word'),'quickSave','','','BookmarkPlus')}${gap}${btn(tr('打开词典','Dictionary'),'quickFull','ArrowRight','outline')}</div>`);
 const epoch=mEpoch;
 lexicon().then(()=>{
   if(epoch!==mEpoch)return;
   const x=U.word,rows=findEntries(w,x.p);
   x.p=x.p||asPy(rows[0]?.py||'');
   x.en=x.en||english(rows[0]);
   $('littleWord').innerHTML=`<div class="miniTerm">${esc(x.p)}</div><p class="subcopy">${esc(x.en||tr('可参考下面的语境。','Read the context below.'))}</p>
   ${rows.slice(0,3).map(r=>'<div class="lexRow"><strong>'+esc(asPy(r.py))+'</strong> '+esc(english(r,4))+'</div>').join('')}
   ${rows.length?'<div class="lexLabel">CC-CEDICT · MDBG</div>':''}<p class="sourceEg">${esc(slice(s,180))}</p>`;
   animatePanel($('littleWord'))
 })
}
on('quickSave',(a,b,el)=>{const m=U.word;if(m)saveWord(m.w,m.s,m.p,m.en,m.k,el)});
on('quickFull',()=>{const x=U.word;if(x?.w)studyLookup(x.w)});
function openLookup(text,log=true){
 const query=L.trim(text,500).trim();
 if(query)(U.dictPages??={})[idKey(query)]={query,text:query,i:-1};
 U.queried=query;P.query=query;U.picked=null;U.reverse=null;U.queryIdx=-1;
 if(log&&query){U.newQuery=query}
 go('dict',query?idKey(query):'')
}
on('lookupExample',i=>studyLookup(wordSamples[+i]||''));
bind('lookupText',v=>{P.query=v;changed()});
on('dictSearch',()=>{const text=safeValue('lookupText',500).trim();if(!text)return focusField('lookupText');studyLookup(text)});
on('clearSearch',()=>{P.query='';U.queried='';U.picked=null;U.reverse=null;draw('change');focusField('lookupText')});
function splitText(raw){
 const toks=R.tokenize(raw);
 if(!lexIndex)return toks;
 const list=[];
 for(let j=0;j<toks.length;j++){
  const row=toks[j];let x=row;
  if(row.tag==='auto'&&isChinese(row.w)&&row.w.length<=2){
   let w=row.w;
   for(let m=j+1;m<Math.min(toks.length,j+6);m++){
    const other=toks[m];if(!isChinese(other.w)||['context','pair'].includes(other.tag)||other.i!==row.i+w.length)break;
    w+=other.w;if(w.length>6)break;
    const z=findEntries(w);if(!z.length)continue;
    x={...row,w,p:asPy(z[0].py),en:english(z[0]),tag:'dictionary',stop:m}
   }
  }
  list.push(x);if(x.stop)j=x.stop
 }
 return list
}
function inferWord(query,tokens){
 const match=lexIndex?.form.has(query)&&query.length>=2;
 const multi=tokens.filter(t=>t.tag==='context'&&t.card);
 let x=tokens.find(t=>t.i===U.queryIdx&&isChinese(t.w));
 if(!x&&multi.length&&!match)x=multi[0];
  if(!x&&!match)x=tokens.find(t=>['提前','推迟','必须','至少','只要','只有','借给'].includes(t.w));
 if(!x&&match){const row=findEntries(query)[0];x=tokens.find(y=>y.w===query)||{w:query,i:0,p:asPy(row.py),g:'',en:english(row),tag:'dictionary'}}
 x=x||tokens.find(t=>isChinese(t.w)&&(t.card||t.g||t.w.length>1))||tokens.find(t=>isChinese(t.w));
 if(!x)return null;
 const entries=findEntries(x.w,x.p);
 return {...x,p:x.p||asPy(entries[0]?.py||''),en:x.en||english(entries[0]),card:x.card||R.cardFor(x.w)||({'要不':'C17','提前':'C02','不必':'C04','最多':'C05','至少':'C05','请问':'C18','您好':'C18','可能':'W02','个百分点':'W01'})[x.w]||'',entries}
}
function dictCards(text){
 const tokens=splitText(text),seed=inferWord(text,tokens),choice=seed&&activeTerm21(tokenParts21(seed,text));U.picked=choice;U.tokens=tokens;
 if(!choice)return empty(tr('试试查一个中文词','Look up a word'),tr('也可以输入英文或拼音。','Try pinyin or English.'));
 const pair=tokens.filter(t=>t.w==='还'&&t.tag==='context'),two=pair.length===2&&choice.w==='还'&&pair[0].p!==pair[1].p;
 const title=two?'还的两种读音':tokens.length===1?tr('词语解释','Word details'):tr('句中查词','Choose a word for details');
 const chars=tokens.map((t,i)=>{
   const ix=pair.indexOf(t),cl=two&&ix>=0?(ix?'b':'a'):t.i===choice.i?'b':'';
   return tap(isChinese(t.w)?'wordAt:'+i:'',`<small>${esc(t.p)||' '}</small><b>${esc(t.w)}</b>`,'ziL '+cl)
 }).join('');
 const read=two?`<div class="pairTool">${pair.map((t,i)=>{
  const ad=t.p==='hái',g=ad?'仍然如此，也可以表示再加一项。':'把借来的东西交回去。',e=ad?'我还没吃饭。':'明天我去图书馆还书。';
  return `<article class="sense ${i?'b':'a'}"><div class="row"><b>还</b><strong>${esc(t.p)}</strong>${gap}<small>第${i?'二':'一'}个“还”</small></div>
   <div class="def"><i>${ad?'副词':'动词'}</i>${g}</div><p class="enDef">${ad?'still · 还没 = not yet':'to return'}</p>
   <p class="eg">${e.replace('还','<b>还</b>')}</p><p class="enEx">${ad?'I haven’t eaten yet.':'I’ll return the book to the library tomorrow.'}</p></article>`
 }).join('')}</div>`:senseDetail(choice);
 const skill=validTopic(choice.card)?choice.card:'';
 return `<div class="readBox panel"><div class="row dualtitle"><h3>${title}</h3>${gap}${item('BookmarkPlus',tr('加入生词本','Save word'),'saveLookup','green',19)}</div>
 <div class="row zi ${text.length>14?'ziLong':''}">${chars}</div>${read}</div>
 ${skill?`<div class="toolEnd row">${an()}<span>${esc(two&&/还没还书/.test(text)?'还没 hái méi，到现在还没有。还书 huán shū，把借来的书交回去。':topic(skill).cue)}</span>${gap}${btn(tr('相关练习','Practise'),'focus:'+skill,'ArrowRight','outline')}</div>`:tokens.length>1?'<div class="row toolEnd">'+gap+btn(tr('原句练习','Try this text'),'dictTask','ArrowRight','outline')+'</div>':''}`
}
function senseDetail(c){return meaningSheet(c)}
on('lookupPlain',s=>openLookup(s));
function displayReverse(rows){
 if(!rows?.length){
  const raw=(U.queried??P.query).trim(),p=stripPy(raw).replace(/[\d\s]/g,'');
  const example=/^[a-zü]{1,16}$/i.test(p)&&p!==raw&&Object.keys(syllables).some(k=>stripPy(syllables[k][0])===p)?p:'shan';
  return empty(tr('没有找到这个词','No matches'),tr('试试输入 '+example+'。','Try typing '+example+'.'),btn(example,'lookupPlain:'+example,'','soft'))
 }
 return `<div class="readBox panel"><div class="row dualtitle"><h3>${tr('选择你想查的词','Pick a word')}</h3>${gap}<small class="muted">CC-CEDICT · MDBG</small></div>
 <div class="reverseRows">${rows.map((r,i)=>tap('reversePick:'+i,`<b>${esc(r.word)}</b><strong>${esc(asPy(r.py))}</strong><span>${esc(slice(english(r,3),100))}</span>${svg('ChevronRight',17)}`,'tappable')).join('')}</div></div>`
}
function dictEmpty(){return `<div class="dictHelp"><div class="row">${an()}<div><h3>${tr('查询示例','Examples')}</h3><p>${tr('多音字、图解词条与中英查询','Try these examples to see how a reading can change.')}</p></div></div>
 <div class="dictSamples">${[0,8,9,4,5,6].map(i=>tap('lookupExample:'+i,esc(wordSamples[i])+gap+svg('ArrowUpRight',18),'tappable')).join('')}</div></div>`}
view('dict',key=>{
 const q=U.queried??P.query;
 return shell(4,[tr('词典','Dictionary')],'toolkit',`${shelf('dict')}
 <section class="util"><div class="row toolTop"><h1>${tr('词典','Dictionary')}</h1>${gap}${item('Languages',tr('查看整句翻译','Translate sentence')+svg('ChevronRight',15),'dictTrans','muted',18)}</div>
 <div class="qinput row"><div class="row inquery">${svg('Search',21)}${textin('lookupText',P.query,tr('输入中文、拼音或英文','Chinese, pinyin or English'),500)}${item('CircleX','','clearSearch','muted',18,tr('清空','Clear'))}</div>${btn(tr('查询','Search'),'dictSearch','','big')}</div>
 <div id="lookupResult">${!q?dictEmpty():lexIndex&&isChinese(q)?dictCards(q):spin(tr('正在匹配本机词典…','Searching the offline dictionary…'))}</div></section>`)
},async(key,kind)=>{
 const q=U.queried??P.query;if(!q){focusField('lookupText');lexicon();return}
 const alive=guarded(),needLog=U.newQuery===q;U.newQuery='';
 if(needLog&&q.length<=55){
  rememberEntry(q,'查词记录','room','dict',idKey(q),false);const side=one('.clipShelf');if(side)side.outerHTML=shelf('dict')
 }
 const initial=!!lexIndex;
 await lexicon();if(!alive())return;
 if(!isChinese(q)){
   const rows=await reverseLookup(q);if(!alive())return;
   U.reverse=rows;U.picked=null;$('lookupResult').innerHTML=displayReverse(rows);
 }else if(!initial)$('lookupResult').innerHTML=dictCards(q);
 if(needLog&&U.picked?.card)record({k:U.picked.card,q:idKey(q),a:U.picked.w,text:q,src:'词典',out:'look'});
 if(!initial||kind==='stay')animatePanel($('lookupResult'))
});
on('wordAt',i=>{const token=U.tokens[+i];if(!token)return;U.queryIdx=token.i;if(U.dictPages?.[here.key])U.dictPages[here.key].i=token.i;const q=U.queried||P.query;$('lookupResult').innerHTML=dictCards(q);animatePanel(one('.lexBody,.pairTool'));if(token.card)record({k:token.card,q:idKey(q),text:q,a:token.w,src:'词典',out:'look'})});
on('reversePick',i=>{const word=U.reverse?.[+i]?.word;if(word)studyLookup(word)});
on('saveLookup',(a,b,el)=>{
 const x=U.picked;if(!x)return;
 const s=U.queried||P.query;
 if(x.w==='还'&&U.tokens.filter(t=>t.w==='还'&&t.tag==='context').length===2&&new Set(U.tokens.filter(t=>t.w==='还').map(t=>t.p)).size===2){
   saveWord('还',s,'hái / huán','仍然 / 归还','C07',el)
 }else saveWord(x.w,s,x.p,x.g||x.en,x.card,el)
});
on('dictTask',()=>{
 const s=U.queried||P.query,x=U.picked;
 if(s===x?.w)return run('dictWrite');
 makePersonalTask(s,x)
});
on('dictWrite',()=>{const x=U.picked;if(x)newWriting('free','用“'+x.w+'”写一句话','',x.card||'W03')});
on('dictTrans',()=>{P.translation=P.query;go('translate');if(P.translation.trim())run('translateNow')});
function transResult(){
 const r=U.translation,loading=r?.text===P.translation&&r?.busy,translated=r?.text===P.translation&&r?.output||'';
 if(loading)return spin(tr('正在本机翻译…','Translating on this computer…'));
 if(translated)return esc(translated);
 if(U.transProblem)return '<span class="fine">'+esc(U.transProblem)+'</span>';
 return '<span class="muted">'+tr('英文译文','English translation')+'</span>'
}
function translationLinks(){
 const s=P.translation;
 const phrases=/还没还书/.test(s)?[['还没','hái méi','not yet','截至现在，事情还没发生。'],['还书','huán shū','return the book','把借的书交回去。']]:R.tokenize(s).filter(t=>t.g&&t.w!=='我').slice(0,3).map(t=>[t.w,t.p,t.en||english(findEntries(t.w,t.p)[0],1),t.g]);
 return `<div class="tlMatch panel"><div class="row"><h3>${tr('语境词义','Words in context')}</h3>${gap}${item('BookOpenText',tr('查词和读音','Word details')+svg('ChevronRight',16),'transDict','green')}</div>
 ${phrases.length?phrases.map(([w,p,en,g],i)=>`<div class="mapTL ${i?'b':'a'}"><b>${esc(w)} <small>${esc(p)}</small></b><b>${esc(en)}</b><span>${esc(g)}</span></div>`).join(''):`<div class="row noMatch">${svg('Lightbulb',19)} ${tr('试试一句有两个“还”的话。','Try a sentence with two readings of 还.')}${gap}${btn('我还没还书。','tryTrans','ArrowUpLeft','soft small')}</div>`}</div>`
}
view('translate',()=>{
 const result=U.translation?.text===P.translation&&U.translation?.output;
 return shell(4,[tr('翻译','Translate')],'toolkit',`${shelf('translate')}
 <section class="util translating"><div class="row toolTop"><h1>${tr('翻译','Translate')}</h1>${gap}${item('BookOpenText',tr('查看分词解释','Word details')+svg('ChevronRight',15),'transDict','muted',18)}</div>
 <div class="row dialects"><b>中文</b><span>${svg('ArrowRight',20)}</span><b>English</b></div>
 <div class="translateArea"><div class="tlSource">${field('translateText',P.translation,tr('输入中文句子…','Enter Chinese…'),600,'',5)}
 <div class="row">${item('Eraser',tr('清空','Clear'),'clearTrans','muted',19)}${gap}${btn(tr('翻译','Translate'),'translateNow','ArrowRight','small')}</div></div>
 <div class="tlTarget"><div class="outText" id="transOut">${transResult()}</div><div class="row" id="transTools">${result?item('Copy',tr('复制','Copy'),'transCopy','muted',18)+gap+item('BookmarkPlus',tr('收藏','Save'),'transSave','green',17):'<small>'+tr('本机翻译 · 译文仅供参考','On-device · for reference')+'</small>'}</div></div></div>
 <div id="transLinks">${translationLinks()}</div>
 <div class="row toolEnd">${an()}<span>${tr('中译英练习','Translation practice')}</span>${gap}${btn(tr('我的试译','My translation'),'ownTrans','PenLine','outline')}</div>
 </section>`)
},()=>{if(!P.translation)focusField('translateText')});
on('transDict',()=>openLookup(P.translation));
on('clearTrans',()=>{P.translation='';U.translation=null;U.transProblem='';changed();draw('change')});
on('tryTrans',()=>{P.translation=wordSamples[0];U.transProblem='';changed();draw();run('translateNow')});
bind('translateText',v=>{
 P.translation=v;U.transProblem='';U.translation=null;changed();
 if($('transOut'))$('transOut').innerHTML=transResult();
 if($('transTools'))$('transTools').innerHTML='';
 if($('transLinks'))$('transLinks').innerHTML='<p class="fine">'+tr('输入后点击翻译，或按 Ctrl + Enter。','Press Translate or Ctrl + Enter.')+'</p>'
});
on('translateNow',async()=>{
 const text=safeValue('translateText',600).trim();
 if(!text)return focusField('translateText');
 if(U.translation?.busy&&U.translation.text===text)return;
 if(!isChinese(text))return say(tr('本机整句翻译接受中文，英文单词可以用词典反查。','Enter Chinese. Use the dictionary to search for English words.'));
 if(!T.safeText(text))return say(tr('只粘贴想练的句子，请移除指令或凭据。','Use learning text only.'));
 const row=U.translation={text,busy:true,output:''};P.translation=text;U.transProblem='';
 changed();draw('help');
 try{row.output=await compute('en',text)}catch(e){
  if(U.translation!==row)return;
  U.transProblem=e.message==='long'?tr('请用句号把长句分成几段，每句 180 字以内。','Split long sentences into parts under 180 characters.'):available('en')?tr('本机翻译没能完成。可以用更短的句子重试。','Translation unavailable. Try a shorter sentence.'):tr('这个基础版本不含整句翻译模型。请用桌面版或随行版。','Use the desktop or travel edition for translation.')
 }
 row.busy=false;if(U.translation!==row)return;
 if(row.output){
  const c=R.tokenize(text).find(x=>x.card);
  record({k:c?.card||'G01',q:idKey(text),src:'翻译',out:'look',text,a:c?.w||''});
  (U.transPages??={})[idKey(text)]=row;
  if(here.page==='translate'){rememberEntry(slice(text,27),'翻译','stream','translate',idKey(text),false);P.history[0].full=text;const side=one('.clipShelf');if(side)side.outerHTML=shelf('translate')}
 }
 if(here.page==='translate'){draw('answer');animatePanel($('transOut'))}
});
on('transCopy',async()=>{
 const out=U.translation?.output;if(!out)return;
 try{await navigator.clipboard.writeText(out);say(tr('已复制译文。','Copied.'))}catch{
 const s=window.getSelection(),range=document.createRange();range.selectNodeContents($('transOut'));s.removeAllRanges();s.addRange(range);say(tr('已选中译文，可以按 Ctrl+C 复制。','Press Ctrl+C to copy.'))}
});
on('transSave',(a,b,el)=>{const z=U.translation;if(z?.output)saveWord(slice(z.text,45),z.text,'',z.output,'G01',el)});
function translationFocus(s){
 if(/还没还|还没把书还/.test(s))return tr('读了译文，对方能看出书还在你手里吗？','Is it clear that you still have the book?');
 if(/提前|推迟|改到/.test(s))return tr('译文里的时间往前移了，还是往后推了？','Does the new time move earlier or later?');
 if(/只有|只要|必须|不必/.test(s))return tr('读了译文，对方知道这件事一定要做吗？','Check what is required and what is optional.');
 if(/没有|没|不|别|无|未/.test(s))return tr('原句里否定的是哪件事？译文的意思一样吗？','Is the same part of the sentence negative?');
 if(/今天|明天|周[一二三四五六日天]|星期|点半?|\d[:：]/.test(s))return tr('两句话里的时间一样吗？','Check that the times match.');
 return tr('这两句话说的是同一件事吗？','Do the two sentences mean the same thing?')
}
function myTranslation(raw=''){
 const text=P.translation.trim();if(!text){focusField('translateText');return say(tr('先写一句中文。','Enter a Chinese sentence.'))}
 const id=idKey(text),old=U.own?.[id]||'';
 modal('ownTrans',tr('先自己试译','Try it yourself'),`<div class="subcopy">${esc(text)}</div>
 ${field('ownTranslation',old,tr('在这里写下你的英文译文…','Write your English translation here…'),1000,'boxInput',4)}
 ${raw?'<div class="coachTip"><small>'+tr('本机参考译文','Local translation')+'</small><p>'+esc(raw)+'</p></div><p class="fine">'+translationFocus(text)+'</p>':''}
 <div class="row modalFooter">${gap}${btn(tr('对照参考译文','Compare'),'saveOwn','Columns2')}</div>`)
}
on('ownTrans',()=>myTranslation());
bind('ownTranslation',v=>{(U.own??={})[idKey(P.translation.trim())]=v});
on('saveOwn',async()=>{
 const text=P.translation.trim(),attempt=safeValue('ownTranslation',1000).trim();if(!attempt)return focusField('ownTranslation');
 const epoch=mEpoch;let ref=U.translation?.text===text&&U.translation.output;
 if(!ref){const el=one('[data-do="saveOwn"]');el.disabled=true;el.textContent=tr('正在翻译…','Translating…');try{ref=await compute('en',text)}catch{el.disabled=false;el.textContent=tr('重试','Retry');return say(tr('没能生成译文，请尝试较短的句子。','Translation unavailable.'))}}
 if(epoch!==mEpoch)return;
 record({k:'G01',q:idKey(text),out:'practice',src:'我的试译',text,a:attempt});
 U.translation={text,busy:false,output:ref};draw();myTranslation(ref)
});
