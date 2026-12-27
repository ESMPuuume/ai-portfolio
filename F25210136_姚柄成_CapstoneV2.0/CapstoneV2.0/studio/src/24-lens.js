// Targeted entries are curated; other lookups continue through CC-CEDICT
// and the local segmentation service. A dictionary visit cannot count as a test.
const huanSenses=[
 {py:'hái',pos:'副词',meaning:'表示某种情况仍在继续。',en:'still · not yet',coll:'还没　还在　还有',example:'我还没看完。',word:'还没',ex:'I haven’t finished reading yet.',audio:'hai2'},
 {py:'huán',pos:'动词',meaning:'把借来的东西交回去。',en:'give something back',coll:'还书　还钱　还伞',example:'我明天去图书馆还书。',word:'还书',ex:'I’ll go to the library to return the book tomorrow.',audio:'huan2'}
];
const lightWords=[
 {key:'book',zh:'在图书馆',en:'At the library',glyphs:[['还','huán','huan2'],['书','shū','shu1']],meaning:'return a book',example:'我今天去还书。',py:'Wǒ jīntiān qù huán shū.',ex:'I’m returning a book today.',scene:0,from:'我',to:'图书馆',ic:'Book',skill:'return'},
 {key:'flower',zh:'在花店',en:'At the florist’s',glyphs:[['花','huā','hua1']],meaning:'flower',example:'我想买一枝花。',py:'Wǒ xiǎng mǎi yì zhī huā.',ex:'I’d like to buy a flower.',scene:1,from:'一枝',to:'一束',ic:'Flower2',skill:'direction'}
];
function studyLookup(value){
 const t=value.trim(),q=t.replace(/[。？！?!\s]/g,'');
 if(['还书','花'].includes(q))return go('lens',q==='花'?'flower':'book');
 if(q==='琢磨'||/^zhu[oó]m[oó]$/.test(q))return go('lens','jade');
 if(['还','我还没还书','还没还书','我没还书','我还没还给她'].includes(q)){
   U.lensLine=q.includes('还没还')?t:'我还没还书。';U.sense=q==='还'?0:1;return go('lens','return')
 }
 return openLookup(t)
}
function lensBack(){
 return trail.at(-1)?.page==='noteRoom'?item('ArrowLeft',tr('返回草稿','Back to draft'),'back','green',18):item('BookA',tr('词典','Dictionary'),'go:dict','green',17)
}
function lensHeader(text,k){
 return `<div class="zyTitle lensSearch">${svg('Search',22)}${textin('lensQuery',text,tr('输入单词或句子','Search'),320)}${item('X','','lensClear','muted',17,tr('清空','Clear'))}${btn(tr('查询','Search'),'lensFind','','small')}</div>`
}
const termSpeaker=(id,label)=>SCHOOL.sounds[id]?item('Volume2','','syllable:'+id,'speakSymbol',20,tr('听读音','Listen')+' '+label):'';
function imageWord(w){
 const label=w.glyphs.map(g=>g[0]).join('');
 return `<div class="zyContent illustration">${zyMast(tr(w.zh,w.en),item('BookmarkPlus',tr('加入生词本','Save word'),'starLens','muted',18)+item('BookMarked',tr('生词本','Word list'),'go:review:vocab','muted',18))}
 <div class="zyCard singleMeaning">
 <div class="illGrid">${sceneInk(w.scene)}
 <div class="illTerm"><div class="bigGlyphs">${w.glyphs.map(([char,py,id])=>tap('syllable:'+id,'<span>'+py+'</span><b>'+char+'</b>','glyphBox','aria-label="'+char+' '+py+'"')).join('')}</div>
 <h3>${w.meaning}</h3>${item('Volume2',tr('发音','Listen'),'sayLens','btn soft small')}</div></div>
 <div class="row wayBack">${w.from}${svg(w.ic,20)}${svg('ArrowRight',19)}${w.to}</div>
 <div class="imgSample">${an()}<div><small>${w.py}</small><b>${quoteMarker(w.example,label)}</b></div>${sep}<span>${w.ex}</span>${gap}${item('Bookmark','','starLens','green',20,tr('保存例句','Save example'))}</div></div>
 <div class="row lensBottom">${lensBack()}${gap}${item('Layers',tr('换词','Other word'),'go:lens:'+(w.key==='book'?'flower':'book'),'muted')}${btn(tr('练习','Practice'),w.key==='book'?'drill:return':'go:games:five')}</div></div>`
}
function lensMySentence(key,place){
 return `<div class="lensWrite"><div class="row"><h3>${svg('PenLine',18)} ${tr('我的句子','My sentence')}</h3>${gap}${item('Lightbulb',tr('提示','Hint'),'lensHint','muted',17)}</div>
 ${field('mySentence',qc().notes[key]||'',place,280,'replyBox',2)}
 <div class="row lensEnd">${lensBack()}${gap}${item('Save',tr('保存','Save'),'storeSentence','muted',17)}${btn(key==='jade'?tr('用法辨析','Practice'):tr('读音练习','Practice'),'drill:'+key,'ArrowRight','small')}</div></div>`
}
function hanEntry(){
 const i=U.sense===0?0:1,term=huanSenses[i],line=U.lensLine||'我还没还书。';
 const split=line.split('还');
 const top=split.map((t,j)=>esc(t)+(j<split.length-1?tap('sense:'+j,'还',j===i?'on':'','aria-label="'+tr('第 '+(j+1)+' 个还','Occurrence '+(j+1))+'" aria-pressed="'+(j===i)+'"'):'')).join('');
 const exercise=`<div class="pointTerm">${svg('Search',21)}<span>${top}</span>${gap}${item('Search',tr('换词','Search'),'universal','muted',17)}</div>`;
 return `<div class="zyContent hanLens">${exercise}
 <div class="lensGrid"><div class="zyCard ideograph"><div class="ziFrame"><div>还</div><small>辶　·　7 画</small></div>
 <div class="switchSense"><h3>${tr('字义','Meanings')}</h3>
 ${huanSenses.map((w,j)=>tap('sense:'+j,'<b>'+w.py+'</b><span>'+tr(j?'归还':'仍然',j?'return':'still')+'</span><span>'+w.word+'</span>'+gap+svg('ChevronRight',15),'senseItem '+(i===j?'on':''),'aria-pressed="'+(i===j)+'"')).join('')}</div>
 <details class="combineWords"><summary>${tr('组词','More words')}</summary><p>${i?'归还　偿还　送还':'还是　还有　还好'}</p></details></div>
 <section class="zyCard wordPage">
 <div class="meaningBody"><div class="row hwEntry"><h1>还</h1><strong>${term.py}</strong>${termSpeaker(term.audio,term.py)}${gap}${item('BookmarkPlus',tr('加入生词本','Save word'),'starLens','btn outline small',17)}</div>
 <dl class="wordFacts"><dt>${tr('词性','Part of speech')}</dt><dd><em>${tr(term.pos,i?'verb':'adverb')}</em></dd>
 <dt>${tr('词义','Meaning')}</dt><dd>${tr(term.meaning,term.en)}</dd>
 <dt>${tr('搭配','Usage')}</dt><dd>${term.coll}</dd></dl></div>
 <div class="lensExamples"><div class="row"><h3>${svg('BookOpen',19)} ${tr('例句','Example')}</h3>${gap}${item('Languages',U.lensEn?'中':'EN','lensEn','muted',17)}</div>
 <p>${quoteMarker(term.example,term.word)}</p>${U.lensEn?'<small>'+term.ex+'</small>':''}</div>
 ${lensMySentence('return',tr('写一个带“还”的句子…','Write a sentence using 还…'))}
 </section></div></div>`
}
function jadeEntry(){
 return `<div class="zyContent jadeLens">${zyMast(tr('一词两读','Two readings'),item('BookmarkPlus',tr('加入生词本','Save word'),'starLens','muted',17)+item('BookOpen',tr('释义出处','Source'),'jadeSource','muted',17))}
 <div class="letterGrid withScene"><article class="zyCard proseCard"> <div class="jadeArt"></div>
 <div class="storyExcerpt"><div class="row primaryText">${svg('Link2',18)} ${tr('词义联想','A memory cue')}</div>
 <p>我去采访罗师傅时，他正在磨一块玉。临走前，他指着一个地方说：“这儿还不够圆。”</p><p>回去写完稿子，我又读了一遍，拿起笔，把最后一句改了两个字。</p></div></article>
 <section class="zyCard wordPage"><div class="meaningBody"><div class="row hwEntry"><h1>琢磨</h1><span>动词</span>${gap}${item('MessagesSquare',tr('这句怎么读？','Which reading?'),'jadeWhich','green',16)}</div>
 <div class="jadeSense"><b>zhuómó</b><p>雕刻打磨玉石，也指对作品反复加工。</p><blockquote>这篇散文的结尾，还得仔细<mark>琢磨</mark>。</blockquote></div>
 <div class="jadeSense"><b>zuómo</b><p>反复思考。</p><blockquote>我在<mark>琢磨</mark>，毕业以后去哪儿工作。</blockquote></div></div>
 ${lensMySentence('jade',tr('写一句含“琢磨”的话…','Use 琢磨 in a sentence…'))}</section></div></div>`
}
view('lens',k=>{
 const lite=lightWords.find(w=>w.key===k);
 if(!lite&&!['jade','return'].includes(k))return stalePage();
 return shell(4,[lite?tr('图解词典','Picture dictionary'):k==='jade'?'琢磨':tr('句中查词','In context')],'lensPage',lite?imageWord(lite):k==='jade'?jadeEntry():hanEntry())
},(k,mode)=>{
 if(!['enter','in','back'].includes(mode))return;
 const word=lightWords.find(w=>w.key===k),key=word?.skill||k,term=word?.glyphs.map(g=>g[0]).join('')||(k==='jade'?'琢磨':U.lensLine||'我还没还书。');
 if(!validSkill(key))return;
 markEntry('lens',k,mode,term,word?'图解词典':'词典',k==='jade'?'jade':'library',false);
 if(k!=='flower')addPoint(key,'lens.'+k,'词典',term,'',word?word.meaning:k==='return'?'还没 · hái，归还 · huán':'琢磨 · zhuómó / zuómo','look','lookup')
});
on('sense',i=>{
 if(!['0','1'].includes(i))return;U.sense=+i;stopAudio();draw('change');
 const q=huanSenses[+i];addPoint('return','sense.'+i,'词典',q.example,q.py,q.meaning,'look','lookup');
 animate(one('.meaningBody'),[{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],245)
});
on('lensEn',()=>{U.lensEn=!U.lensEn;draw('stay')});
on('lensClear',()=>{$('lensQuery').value='';focusField('lensQuery')});
on('lensFind',()=>{const v=safeValue('lensQuery',320).trim();if(!v)return focusField('lensQuery');studyLookup(v)});
bind('mySentence',v=>{if(!['jade','return'].includes(here.key))return;qc().notes[here.key]=v;changed()});
on('storeSentence',()=>{
 const k=here.key,x=qc().notes[k];if(!x?.trim())return focusField('mySentence');
 addPoint(k,'private.write.'+k,'我的句子',k==='jade'?'琢磨':'还',x,'自己写的例句','practice','writing');say(tr('例句已保存。','Kept with this entry.'))
});
on('lensHint',()=>{
 const jade=here.key==='jade',txt=jade?'你想把这句话改得更好，还是想弄懂它的意思？选一个意思，用“琢磨”写一句话。':U.sense===0?'“还没”后面可以接一件没做完的事。“我还没……”':'把什么东西还给谁？可以用“我把……还给……”来写。';
 modal('meaningHelp',tr('造句提示','Sentence prompt'),'<p class="subcopy">'+txt+'</p>')
});
on('jadeWhich',()=>modal('meaning','这句话还得琢磨。',`<p class="subcopy">你想表达什么？</p><div class="vstack">${btn('我想改一改句子。','jadeAns:0','','outline')}${btn('我想弄明白它的意思。','jadeAns:1','','outline')}</div>`));
on('jadeAns',i=>modal('meaning','琢磨',`<p class="subcopy">${+i?'zuómo　想一想，弄清楚。':'zhuómó　反复修改，让文字更贴切。'}</p>`));
on('jadeSource',()=>modal('source',tr('释义出处','Reference'),'<p class="subcopy">杜永道《“琢磨”中“琢”的读音》，《人民日报海外版》，2024 年 5 月 4 日。</p><p class="subcopy">本页短文和例句为自编。以打磨玉石联想修改文章，便于记忆。</p>'));
on('starLens',(a,b,el)=>{
 const k=here.key,w=lightWords.find(v=>v.key===k);
 if(w)return saveWord(w.glyphs.map(g=>g[0]).join(''),w.example,w.glyphs.map(g=>g[1]).join(' '),w.meaning,k==='book'?'C07':'P05',el);
 if(k==='jade')return saveWord('琢磨','我在琢磨，毕业以后去哪儿工作。','zuómo','反复思考','P05',el);
 const v=huanSenses[U.sense===0?0:1];saveWord('还',v.example,v.py,v.meaning,'C07',el)
});
on('sayLens',()=>{const w=lightWords.find(v=>v.key===here.key);if(w)playClips(w.glyphs.map(t=>t[2]),one('[data-do="sayLens"]'))});
