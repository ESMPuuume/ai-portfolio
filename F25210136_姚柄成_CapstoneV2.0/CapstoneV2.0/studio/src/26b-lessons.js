// Listen to a model, understand a new utterance, then answer in the same situation.
// Learners can also use the silent reading route. We never count a typed response as a voice assessment.
const phLessons=[
 ['认识同学','Meeting someone','meet',['meetHi','meetAsk'],'n / h', ['ni3','hao3'],[
  ['meetWho','说话的人叫什么名字？','What is the speaker’s name?',['小安','小林'],0,'第一句是“我叫小安”，第二句介绍的是小林。','The speaker says “I’m Xiao An.”'],
  ['meetLin','说话的人叫什么名字？','What is the speaker’s name?',['小安','小林'],1,'“我叫小林”说的是自己的名字。','The speaker says “I’m Xiao Lin.”']
 ],[['meetAsk','我叫____。','My name is ____.','我叫小安。','我叫','meetHi']]],
 ['电话号码','Phone numbers','number',['phoneAsk','numberPart'],'s / sì',['san1','si4'],[
  ['numberTest','电话号码的最后两位是多少？','What are the last two digits?',['34','43','86'],1,'八六在前，最后是四、三。','Eight and six come first. The last two are four and three.'],
  ['numberSwap','最后两位是多少？','What are the last two digits?',['86','34','43'],1,'后四位是八六三四。','The last four digits are 8634.']
 ],[['phoneAsk','最后两位是____。','The number ends in ____.','最后两位是三、四。','是','numberPart']]],
 ['买苹果','Buying fruit','price',['priceAsk','fourYuan'],'四 / 十',['si4','shi2'],[
  ['applePrice','一个苹果多少钱？','How much is an apple?',['4 元','10 元'],0,'“四”是 sì，“十”是 shí。','Four is sì. Ten is shí.'],
  ['fruitPrice','一共多少钱？','How much is it in total?',['4 元','10 元'],1,'“十块”就是十元。','Ten kuài is ten yuan.'],
  ['appleBuy','三个苹果一共多少钱？','How much for all three apples?',['3 元','4 元','10 元'],2,'三是苹果的数量，十是总价。','Three is the quantity. Ten is the total.']
 ],[['priceAsk','____块。','____ yuan.','四块。','块','fourYuan']]],
 ['周末去爬山','A weekend hike','mountain',['askWhere','goHike'],'s / sh',['san1','shan1'],[
  ['mountainTrip','周六他们有什么安排？','What are their plans for Saturday?',['三个人去爬山','两个人去爬山','三个人去看电影'],0,'一共三个人。他们周六一起去爬山。','Three people are going hiking.']
 ],[['askWhere','我们去____。','We are going ____.','我们去爬山。','爬山','goHike'],['howMany','____个人。','____ people.','三个人。','三','groupOfThree']]],
 ['旧书店','The bookshop','bookshop',['selling','sellBook'],'mǎi / mài',['mai3','mai4'],[
  ['sellBook','说话的人是谁？','Who is speaking?',['顾客','店员'],1,'“我们这儿”指这家书店。店员告诉顾客，店里只有旧书。','The person is explaining what the shop sells.'],
  ['buyBook','说话的人想做什么？','What does the speaker want to do?',['买书','卖书'],0,'想买书的人是顾客。','The customer wants to buy a book.']
 ],[['askBook','我想____本书。','I’d like to ____ a book.','我想买本书。','买','buyBook']]],
 ['市场里的小吃店','At the market','noodles',['mealAsk','tang'],'an / ang',['tan1','tang1'],[
  ['tan','她在哪儿买苹果？','Where does she buy apples?',['水果摊','面馆'],0,'句子里说“在水果摊买苹果”。','She is at a fruit stall.'],
  ['tang','客人要什么？','What does the customer want?',['一碗汤','一碗面'],0,'“汤”读 tāng。','Soup is tāng.']
 ],[['mealAsk','我要一碗____。','I’d like a bowl of ____.','我要一碗汤。','汤','tang']]],
 ['借书和还书','Borrowing books','library',['readBook','still'],'还 hái / huán',['hai2','huan2'],[
  ['bookback','明天要做什么？','What will the speaker do tomorrow?',['借书','还书'],1,'还书，指把书送回去。','He will return a book.'],
  ['still','书看完了吗？','Has he finished reading?',['看完了','没有'],1,'“还没看完”表示没有看完。','He has not finished the book yet.']
 ],[['askTomorrow','明天我去____书。','Tomorrow I’ll ____ the book.','明天我去还书。','还','bookback']]]
];
function phPos(){
 const n=Number(/^l(\d+)$/.exec(here.key)?.[1]);return phLessons[n]?n:0
}
function contextStart(n,i=0,mode='ear'){
 if(!phLessons[n]?.[6]?.[i])return;
 delete U.listening;U.phLesson=n;
 const q=phLessons[n][6][i];
 const order=q[3].map((_,k)=>k);for(let j=order.length-1;j>0;j--){const a=crypto.getRandomValues(new Uint8Array(1))[0]%(j+1);[order[a],order[j]]=[order[j],order[a]]}
 U.phQuestion={n,i,step:'listen',mode,heard:false,pick:-1,out:false,order};
 if(here.page!=='voice'||here.key!=='l'+n)go('voice','l'+n);else {stopAudio();draw('next')}
}
function contextNext(n,mode){
 const p=U.phQuestion;
 if(mode==='read'&&p?.n===n&&p.step==='listen'&&!p.out)return contextStart(n,p.i,'read');
 const id=phLessons[n]?.[6];if(!id)return;
 const last=qc().events.findLast(e=>e.q.startsWith('context.'+n+'.'));
 const i=last?(id.findIndex(row=>row[0]===last.q.split('.')[2])+1)%id.length:0;
 return contextStart(n,i,mode)
}
on('phContext',n=>contextNext(+n,'ear'));
on('phL',i=>{if(!phLessons[+i])return;delete U.phQuestion;U.phLesson=+i;stopAudio();go('voice','l'+i)});
on('phLibrary',()=>modal('phCourses',tr('拼音课','Pinyin lessons'),'<div class="phMenu">'+phLessons.map(([z,en,art],i)=>tap('phL:'+i,cover(art)+'<b>'+tr(z,en)+'</b>'+gap+svg('ChevronRight',16),'lessonLine')).join('')+'</div>'));
on('phRead',n=>contextNext(+n,'read'));
on('phAgain',()=>{const q=U.phQuestion;if(q)contextStart(q.n,(q.i+1)%phLessons[q.n][6].length,q.mode)});
const replyKey=(n,i)=>'draft.ph.'+n+'.'+i;
// The introductory name and phone prompts are session-only, even in a full profile.
const keepReply=n=>n!==0&&n!==1;
const lastReply=(n,i)=>!keepReply(n)?'':String(qc().notes[replyKey(n,i)]||'').slice(0,76);
on('phSpeak',()=>{const q=U.phQuestion;if(!q)return;stopAudio();q.step='reply';q.line=0;q.text=lastReply(q.n,0);q.shown=false;draw('next')});
on('phReplyNext',()=>{
 const st=U.phQuestion;if(!st||st.step!=='reply')return;
 const key=replyKey(st.n,st.line);
 if(Object.hasOwn(qc().notes,key)){delete qc().notes[key];changed()}
 if(st.line+1>=phLessons[st.n][7].length){delete U.phQuestion;U.phLesson=(st.n+1)%phLessons.length;return go('voice','l'+U.phLesson)}
 st.line++;st.text=lastReply(st.n,st.line);st.revise=null;st.shown=false;draw('next')
});
on('phSpoken',(k,b,el)=>{
 const st=U.phQuestion;if(!st||st.mode!=='ear')return;
 playClips(['phrase'+phLessons[st.n][6][st.i][0]],el,()=>{if(st!==U.phQuestion||st.heard)return;st.heard=true;draw('stay')},U.slow?.enabled ? .75 : 1)
});
on('phPick',v=>{
 const st=U.phQuestion;if(!st||st.out||st.step!=='listen'||!st.order.includes(+v)||(!st.heard&&st.mode==='ear'))return;
 st.pick=+v;draw('choose')
});
on('phGrade',()=>{
 const st=U.phQuestion;if(!st||st.out||st.step!=='listen'||!st.order.includes(st.pick)||st.mode==='ear'&&!st.heard)return;
 stopAudio();
 const [id,ask,,options,key,why]=phLessons[st.n][6][st.i],ok=st.pick===key,ear=st.mode==='ear';
 const ref=SCHOOL.dialogue[id][0];
 st.out=ok?'yes':'no';
 const result=checkPoint(ear?'hear':'words','context.'+st.n+'.'+id+'.'+st.mode,(ear?'听句子':'读句子')+' · '+phLessons[st.n][0],ref+' '+ask,options[st.pick],why,ok,false,ear?'context':'read',phLessons[st.n][3].includes(id)||!ear);
 changed();draw('answer')
});
function phReplyCard(z){
 const r=phLessons[z.n][7][z.line];
 const [text,roman,en]=SCHOOL.dialogue[r[0]];
 const spoken=text;
 let fb='';
 if(z.shown){
  let v=z.text.trim().replace(/[\s。，、,?!！？]/g,'');
  const got=phContrastReply(z),clue=got?.why||'';
  fb=`<div class="phReplyOut">${clue?'<p>'+clue+'</p>':''}<span>${tr('参考回答','Example answer')}</span><b>${r[3]}</b>${phPlay('phrase'+r[5],tr('听示范','Play'))}</div>`
 }
 return `<div class="phRole"><div class="row teacherAsk">${an('',2)}<article><h2>${spoken}</h2>${zh()?'<p>'+esc(roman)+'</p>':'<p>'+esc(en)+'</p>'}</article>${phPlay('phrase'+r[0],tr('重听','Listen'))}</div>
 <div class="phCompose"><label for="phReply">${tr('我的回答','My reply')}</label>
 ${field('phReply',z.text,tr(r[1],r[2]),76,'phDraft',2)}
 ${z.n===1?'<p>'+tr('任选两个数字。','Use any two digits.')+'</p>':''}</div>${fb}
 <footer class="row">${item('Undo2',tr('返回练习','Back to exercise'),'phAgain','muted')}${gap}
 ${z.shown?btn(z.line+1<phLessons[z.n][7].length?tr('下一句','Next'):tr('下一课','Next lesson'),'phReplyNext'):btn(tr('参考回答','Example answer'),'phModel','BookOpen')}</footer></div>`
}
// Only four known substitutions have reliable feedback. Other replies get a model, never a made-up grade.
function phContrastReply(z){
 const v=z.text.trim().replace(/[\s。，、,?!！？]/g,'');
 const a=z.n===3?z.line===0?
 ['hike','爬三','爬山',tr('爬的是“山”（shān）。“三”（sān）是数字，比如“三个人”。','Use 山 (shān) for mountain and 三 (sān) for three.'),'爬山的“山”读 shān。']:
 ['count','山个','三个',tr('回答人数用数字“三”（sān），比如“三个人”。','Use 三 (sān) to say how many people.'),'三个人的“三”读 sān。']:
 z.n===4?['buy','卖','买',tr('店员在卖书，你想把一本书买回家。','The shop sells books. You want to buy one.'),'买一本书的“买”读 mǎi。']:
 z.n===5?['soup','一碗摊','一碗汤',tr('喝的是“汤”（tāng）。“摊”（tān）是卖东西的地方。','汤 (tāng) is soup. 摊 (tān) is a stall.'),'一碗汤的“汤”读 tāng。']:null;
 if(!a)return null;
 const [id,bad,right,why,okText]=a;
 const miss=id==='buy'?/^(?:我)?(?:想|要|想要)?卖(?:一|几|两)?本(?:旧|新)?书$/.test(v):v.includes(bad);
 const corrected=z.revise===id&&v.includes(right)&&!v.includes(bad);
 if(!miss&&!corrected)return null;
 return {id,miss,answer:miss?bad:right,why:miss?why:tr('改对了。'+okText,'Good correction. '+right+' fits the sentence.'),note:okText}
}
bind('phReply',v=>{
 const z=U.phQuestion;if(!z||z.step!=='reply'||v===z.text)return;
 z.text=v;
 const key=replyKey(z.n,z.line);
 if(!keepReply(z.n)||!v||T.privateText(v))delete qc().notes[key];
 else if(Object.hasOwn(qc().notes,key)||Object.keys(qc().notes).length<96)qc().notes[key]=v;
 changed();
 if(z.shown){
  // Keep the textarea in place for Chinese IMEs, refreshing only stale feedback and the action.
  z.shown=false;
  one('.phReplyOut')?.remove();
  const next=one('.phRole [data-do="phReplyNext"]');
  if(next)next.outerHTML=btn(tr('参考回答','Example answer'),'phModel','BookOpen')
 }
});
on('phModel',()=>{
 const z=U.phQuestion;if(!z||z.step!=='reply'||z.shown)return;
 z.text=$('phReply')?.value||'';z.shown=true;
 const check=phContrastReply(z);
 if(check){
  const key='phword.'+check.id,previous=qc().events.findLast(e=>e.q===key);
  if(check.miss)z.revise=check.id;
  if(check.miss?previous?.out!=='miss':previous?.out==='miss')
   addPoint('pairs',key,'拼音课 · 写字',SCHOOL.dialogue[phLessons[z.n][7][z.line][0]][0],check.answer,check.note,check.miss?'miss':'fix','spelling')
 }
 draw('answer')
});
function phQuestion(z){
 if(z.step==='reply')return phReplyCard(z);
 const [id,zhQ,enQ,ops,key,why,enWhy]=phLessons[z.n][6][z.i],r=SCHOOL.dialogue[id],ear=z.mode==='ear',can=z.heard||!ear;
 const yes=z.out==='yes',show=!!z.out;
 const opt=(v,i)=>tap(can&&!show?'phPick:'+v:'','<em>'+'ABC'[i]+'</em>'+(z.n===0?'<span><small class="answerPinyin">'+['Xiǎo’ān','Xiǎolín'][v]+'</small>'+esc(ops[v])+'</span>':esc(ops[v]))+gap+(show&&v===key?svg('CircleCheck',21):show&&v===z.pick?svg('CircleX',21):z.pick===v?svg('CircleDot',20):''),'trialButton '+(show&&v===key?'pass':z.pick===v?show?'miss':'active':''),'aria-pressed="'+(z.pick===v)+'"');
 return `<div class="contextBody"><div class="row"><h2>${z.n===0&&zh()?'<small class="answerPinyin">Shuōhuà de rén jiào shénme míngzi?</small>':''}${tr(zhQ,enQ)}</h2>${gap}${ear?item('Gauge',U.slow?.enabled?'0.75×':'1.0×','slower','muted'):''}</div>
 <div class="row lessonPlay">${ear?item('Volume2',tr(!z.heard?'播放':'重听',!z.heard?'Play':'Replay'),'phSpoken','btn',22):''}
 ${!ear||show?'<article><b>'+esc(r[0])+'</b><p>'+esc(zh()?r[1]:r[2])+'</p></article>':''}</div>
 <div class="phContextOpts">${z.order.map(opt).join('')}</div>
 ${show?`<div class="row phReason">${an('',yes?3:2)}<p>${tr(why,enWhy)}</p>${gap}${phLessons[z.n][5].map(k=>phPlay(k,syllables[k][0])).join('')}</div>`:''}
 <footer class="row">${item('BookOpen',tr('回到示范','Review'),'phL:'+z.n,'muted')}${gap}
 ${show?item('RefreshCw',tr(phLessons[z.n][6].length>1?'换一题':'再练一次','Try again'),'phAgain','green'):ear?item('BookOpenText',tr('改为阅读','Read instead'),'phRead:'+z.n,'green'):''}
 ${show?btn(tr('我的回答','My reply'),'phSpeak'):btn(tr('检查答案','Check'),z.pick>=0?'phGrade':'','Check')}</footer>
 </div>`
}
function pinyinLesson(n){
 const [t,en,art,lines,focus,ids]=phLessons[n],sample=SCHOOL.dialogue,practice=U.phQuestion?.n===n?U.phQuestion:null;
 const covered=practice?.step==='listen'&&!practice.out;
 const chips=ids.map(id=>item('Volume2',syllables[id].join('　'),'syllable:'+id,'phWord',17)).join('');
 return `<div class="row phLessonTitle"><h1>${tr(t,en)}</h1>${gap}${item('List',tr('课程目录','Lessons')+svg('ChevronDown',14),'phLibrary','muted',18)}</div>
 <section class="phLessonCard zyCard ${practice?'inExercise':''}"><div class="phIllustration">${covered?'<div class="phAssistant" aria-hidden="true">'+an('',1)+svg(practice.mode==='ear'?'Headphones':'BookOpen',32)+'</div>':cover(art)}
 ${!practice&&n===0?'<span class="phGuide">'+an('',1)+'</span>':''}</div>
 ${practice?phQuestion(practice):`<div class="phScript"><div>${lines.map((id,i)=>`<div class="row phSay">${item('Volume2','','syllable:phrase'+id,'soundDisc',24,tr('听这句','Play sentence'))}<article><small>${sample[id][1]}</small><h2>${sample[id][0]}</h2>${zh()?'':'<p>'+sample[id][2]+'</p>'}</article></div>`).join('')}</div>
 <div class="row phChips">${chips}${gap}${[2,3,4,5,6].includes(n)?item('ArrowLeftRight',(pron.contrasts(ids[0]).includes(ids[1])?tr('对比','Compare'):tr('听辨词义','Word contrast')),'phCompare:'+ids.join(':'),'green',17):''}</div>
 <footer class="row">${item('BookOpenText',tr('阅读练习','Read'),'phRead:'+n,'green',18)}${gap}${btn(tr('听句子','Listen'),'phContext:'+n,'','', 'Headphones')}</footer></div>`}</section>
 <div class="row phLessonFooter">${n>0?item('ChevronLeft',tr('上一课','Previous'),'phL:'+(n-1),'muted',17):''}${gap}${n<phLessons.length-1?item('',tr(phLessons[n+1][0],phLessons[n+1][1])+svg('ChevronRight',17),'phL:'+(n+1),'green'):''}</div>`
}
function phMode(k){return k==='chart'?'chart':k==='pairs'||/^v\d+$|^p-/.test(k)?'pairs':'lessons'}
view('voice',k=>{
 const tab=phMode(k),test=blindState(),n=phPos();
 if(tab==='lessons')U.phLesson=n;
 const body=tab==='chart'?soundChart():tab==='lessons'?pinyinLesson(n):test?earTest(test):k==='pairs'?allUnits():voiceCompare();
 return shell(2,[tr('汉语拼音','Pinyin')],'voiceRoom',`<div class="phDesk phTab-${tab}">${audioPane(tab)}${body}</div>`)
},(k,kind)=>{
 const tab=phMode(k),n=phPos();
 const title=tab==='lessons'?tr(...phLessons[n].slice(0,2)):tab==='chart'?tr('拼音表','Pinyin chart'):k==='pairs'?tr('易混音','Contrast'):contrast()[1];
 markEntry('voice',k||'l0',kind,title,tr('语音','Sounds'),tab==='lessons'?phLessons[n][2]:'mountain')
});
