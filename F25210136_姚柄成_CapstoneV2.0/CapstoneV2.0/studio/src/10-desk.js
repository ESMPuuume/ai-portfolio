// Browsing another shelf does not change the learner's target.
const studyBand=()=>Math.max(0,Math.ceil(levelCodes.indexOf(P.level)/2));
const bookcases=()=>[
 ['入门','First steps','pīnyīn','拼音和常用词','Pinyin and everyday words',1,'一枝花','yì zhī huā',[
  ['BookImage','图解词典','Picture dictionary','花','huā','go:lens:flower'],
  ['AudioLines','声母','Initials','sān　shān','sān　shān','soundUnit:0'],
  ['AudioLines','韵母','Finals','shān　shāng','shān　shāng','soundUnit:1'],
  ['Images','看图认词','Picture match','茶、苹果、包子','Tea, apples and steamed buns','go:first'],
  ['Origami','回声小径','Echo Trail','听辨游戏','Listening game','go:games:echo']]],
 ['基础','Basics','HSK 1–2','借书和还书','At the library',0,'还书','huán shū',[
  ['BookImage','图解词典','Picture dictionary','还书','huán shū','go:lens:book'],
  ['Component','汉字结构','Characters','偏旁和字义','Parts and meaning','go:basic'],
  ['AudioLines','声调','Tones','mǎi　mài','mǎi　mài','soundUnit:2'],
  ['MessagesSquare','图书馆','At the library','借书','Role play','newChat:library'],
  ['Flower2','街角花店','The flower shop','数量和颜色','Numbers and colours','go:games:shop']]],
 ['日常','Everyday','HSK 3–4','朋友的消息','A friend’s message',0,'我还没还书。','',[
  ['PenLine','还书时间','Returning a book','答复同学','Write a reply','go:noteRoom:book'],
  ['BookOpenText','两个“还”','Two readings of 还','hái　huán','hái　huán','go:lens:return'],
  ['MessagesSquare','商量时间','Change of plans','理解对方的安排','Read a message','go:noteRoom:shift'],
  ['Clapperboard','看电影','Going to the cinema','约朋友见面','Role play','newChat:cinema'],
  ['Flower2','五枝花','Five flowers','比较数量','Compare quantities','go:games:five']]],
 ['进阶','Intermediate','HSK 5–6','朋友之间','Between friends',2,'今晚不太想说话。','',[
  ['MessageCircle','那杯热豆浆','A warm drink','安慰失意的朋友','Words of comfort','go:noteRoom:milk'],
  ['Ticket','音乐会门票','Concert tickets','通知里的条件','Read a notice','readNotice'],
  ['ListOrdered','句子排序','Sentence order','事情的先后','Sequence of events','go:order:0'],
  ['BookOpen','只有和只要','Conditions','报了名就能拿到票吗？','Is signing up enough?','focus:C06'],
  ['Camera','第七张合照','The seventh photo','故事与选择','Interactive story','go:games:story']]],
 ['高阶','Advanced','HSK 7–9','细节与表达','Writing with detail',3,'寒梅著花未？','王维',[
  ['Feather','故乡的小事','A detail from home','从王维的诗写起','Poetry and prose','go:noteRoom:home'],
  ['Gem','琢磨','Two readings of 琢磨','从玉石到文字','From jade to writing','go:lens:jade'],
  ['ChartColumn','图表分析','Describe a chart','百分比与百分点','Percentage points','go:write'],
  ['BookMarked','材料精读','Close reading','原文与依据','Evidence in a text','go:materials'],
  ['NotebookPen','自由写作','Free writing','草稿与修订','Draft and edit','newDraft:free']]]
];
view('courses',()=>{
 const shelves=bookcases(),k=U.courseStage??studyBand(),[,,,name,en,scene,quote,by,lines]=shelves[k];
 const choices=shelves.map(([t,e,cv],i)=>tap('shelfStage:'+i,tr(t,e)+'<small>'+cv+'</small>','bandOption'+(i===k?' on':''),'aria-pressed="'+(i===k)+'"')).join('');
 return shell(1,[],'courseView',`<div class="zyContent bookcase"><div class="zyTitle"><h1>${tr('分级课程','Courses')}</h1>${gap}${item('SlidersHorizontal',tr('学习目标','My goal')+'　'+levelText()+svg('ChevronDown',16),'levels','muted',18)}</div>
 <div class="bands zyCard">${choices}</div>
 <section class="unitSpread"><div class="coverLeaf zyCard">${sceneInk(scene)}<div class="leafQuote"><span>${esc(quote)}</span>${by?'<small>'+by+'</small>':''}</div></div>
 <div class="zyCard leafRows"><header>${tr(name,en)}</header>${lines.map(([ic,t,ee,what,how,go])=>tap(go,svg(ic,22)+'<b>'+tr(t,ee)+'</b>'+gap+'<span>'+tr(what,how)+'</span>'+svg('ChevronRight',17),'leafRow')).join('')}</div></section>
 <div class="row courseFoot">${item('LayoutGrid',tr('专项练习','Skills'),'allPractice','green')}${gap}${item('GraduationCap',tr('HSK 备考','HSK practice')+svg('ChevronRight',16),'go:exam','green')}</div></div>`)
});
on('shelfStage',v=>{if(+v>=0&&+v<5){U.courseStage=+v;draw('tabs')}});
on('course',i=>{const action=['go:first','go:basic','newChat:cinema','go:order:0','go:write'][+i];if(action)run(action)});
const skills=()=>[
 ['CaseSensitive','拼音与声调','Pinyin','pinyin','P03 C07 C08'],['SquareDashed','汉字','Characters','hanzi','P02 P01 P05'],
 ['BookA','词汇','Words','words','P05 C09 C11 C12 C10'],['Braces','语法','Grammar','grammar','P04 C06 C13 C14 C16'],
 ['Headphones','听力','Listening','listen','P06 C02 C01'],['MessagesSquare','对话','Conversation','talk','C17 C18 P07'],
 ['BookOpenText','阅读','Reading','read','C20 C15 C19'],['PenLine','写作','Writing','write','W01 W02 W03'],
 ['Languages','翻译','Translation','translate','G01 C07 C08']
];
const skillSheet=k=>({
 pinyin:['拼音与声调','Pinyin and tones','','',
 [['room','还，hái 还是 huán？','Read 还 in context','我还没还书。','lookupExample:0'],['cinema','认声调','Which tone?','chá 是第几声？','focus:P03'],['library','多音字“得”','Three readings of 得','“得”在这句话里怎么读？','focus:C08']]],
 hanzi:['汉字','Characters','','',
 [['room','选偏旁，组成一个字','Build a character','氵、讠还是忄？','go:basic'],['noodles','从图片认词','Match the picture','一杯茶、一个苹果。','go:first'],['stream','形近字与字义','Practise characters','从字义判断该写哪个字。','focus:P02']]],
 words:['词汇','Vocabulary','','',
 [['noodles','日常词语','Everyday words','把学过的词放到句子里。','focus:P05'],['library','我的生词本','Saved words','按自己的收藏复习。','go:review:vocab'],['room','词汇题组','Vocabulary set','按当前等级练习。','quizStart:vocabulary']]],
 grammar:['语法','Grammar','','',
 [['cinema','只有和只要','只有 vs 只要','报了名就能拿到票吗？','focus:C06'],['room','“把”字句','Using 把','你把书放在哪儿了？','focus:C14'],['noodles','“吃完”和“吃过”','完 or 过','“吃过了”和“吃完了”一样吗？','focus:C13']]],
 listen:['听力','Listening','','',
 [['afternoon','听消息，选答案','Listen and choose','五段短消息，可逐句听。','quizStart:listen'],['room','入场和开场','Arrival or start?','音乐会几点开始？','focus:C01'],['cinema','推迟还是提前？','Earlier or later?','计划有变，时间怎么改？','focus:C02']]],
 read:['阅读','Reading','','',
 [['stream','读通知，问小安','Read a notice','报名就能拿到票吗？','readNotice'],['library','读自己的材料','My own text','输入、粘贴或打开文本文件。','go:materials'],['room','句子排序','Order sentences','哪件事发生在前面？','go:order:0']]],
 write:['写作','Writing','','',
 [['afternoon','用数据说明变化','Describe a chart','调查数据中的增长与变化。','go:write'],['room','自由写作','Free writing','自己命题，保存多次修改。','newDraft:free'],['cinema','按等级写一段','Writing by level','根据当前目标给出写作任务。','newDraft:level']]],
 translate:['翻译','Translation','','',
 [['stream','中文译英文','Chinese to English','输入一句中文，查看参考译文。','go:translate'],['afternoon','从句子查词','Words in context','核对词义和语境读音。','go:dict'],['library','同一个词的不同意思','Words with different meanings','先读句子，再判断词义。','focus:G01']]]
})[k];
function writingSpine(talk){
 const links=talk?[[1,'商量时间','Change of plans','shift'],[2,'安慰朋友','Words of comfort','milk']]:[[0,'还书时间','Returning a book','book'],[3,'故乡的小事','A detail from home','home']];
 return '<div class="writingSpine">'+links.map(([i,z,e,k])=>tap('go:noteRoom:'+k,sceneInk(i,'thumb')+'<b>'+tr(z,e)+'</b>'+gap+svg('ChevronRight',16),'spineLink')).join('')+'</div>'
}
function skillSamples(rows){return rows.map(([a,t,en,desc,k])=>tap(k,cover(a)+'<div><h3>'+tr(t,en)+'</h3><p>'+desc+'</p></div>'+gap+svg('ChevronRight',19),'samp row')).join('')}
view('practice',key=>{
 const list=skills(),active=list.find(x=>x[3]===key)||list[5],k=active[3],talk=k==='talk';
 const [t,en,desc,es,rows]=talk?['对话','Conversation','说一件你想用中文做的事。对方会和你一起练。','Describe something you want to do in Chinese.',(U.moreScene?['repair','library','free']:['cinema','food','notes']).map((id,i)=>{
  const c=CUR.dialogues[id];return [c.art||'stream',c.title,(['Make plans','Order a meal','Ask a classmate','Request a repair','At the library','Free conversation'])[i+(U.moreScene?3:0)],c.topic,'newChat:'+id]
 })]:skillSheet(k);
 return shell(2,[tr(active[1],active[2])],'practice',`<div class="pracZone"><div class="row pracTitle"><h1>${tr(t,en)}</h1>
 ${talk||k==='write'?'':item('LayoutGrid',tr('专项练习','Skills')+svg('ChevronDown',14),'allPractice','skillSelect',17)}
 ${gap}${item('History',tr('练习记录','History'),'go:review:history','muted localHistory',17)}${item('SlidersHorizontal',levelText()+svg('ChevronDown',15),'levels','muted',17)}</div>
 ${talk||k==='write'?writingSpine(talk):''}
 ${talk?`<div class="pracBox">${field('dialogueTopic',P.topic,tr('例如，我想请房东明天来修热水器。','Example: I need my landlord to fix the water heater.'),220,'pracEdit',3)}
 <div class="row">${item('Paperclip',tr('用我的材料','Use my text'),'go:materials','muted',18)}${gap}${btn(tr('开始对话','Start chat'),'startChat','ArrowRight',P.topic.trim()?'':'pending')}</div></div>`:''}
 <div class="row rowSamples"><h3>${talk?tr('情境对话','Role play'):tr('训练项目','Activities')}</h3>${gap}${talk?item('RefreshCw',tr('换一组','More topics'),'moreScene','muted',16):item('LibraryBig',tr('所有学习点','All topics'),'browseSkills','green',17)}</div>
 <div class="samples">${skillSamples(rows)}</div>
 ${talk?'':'<div class="row quickTopics">'+active[4].split(' ').map(c=>tap('coach:'+c,esc(topic(c).name),'topicPill')).join('')+'</div>'}</div>`)
});
on('allPractice',()=>modal('practiceList',tr('专项练习','Skills'),'<div class="everyTopic">'+skills().map(([icon,zh,en,id])=>tap('skill:'+id,svg(icon,21)+tr(zh,en)+gap+svg('ChevronRight',16),'oneSkill')).join('')+'</div>','wide'));
on('skill',k=>{if(!skills().some(s=>s[3]===k))return;closePanel();go('practice',k)});
on('moreScene',()=>{U.moreScene=!U.moreScene;draw('change')});
on('browseSkills',()=>modal('allSkills',tr('按学习点练习','All learning points'),`<div class="everyTopic">${Object.values(T.topics).map(t=>tap('focus:'+t.id,esc(t.name)+gap+svg('ArrowRight',16),'oneSkill')).join('')}</div>`,'wide'));
bind('dialogueTopic',v=>{P.topic=v;changed();one('[data-do="startChat"]')?.classList.toggle('pending',!v.trim())});
on('startChat',()=>{
 const text=safeValue('dialogueTopic',220).trim();if(!text){focusField('dialogueTopic');return say(tr('先写一句你想做的事。','Describe your goal first.'))}
 newConversation(T.dialogueKind(text),text)
});
