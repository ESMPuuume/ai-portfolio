function newConversation(type,topicText=''){
 if(P.convos.length>=35)return say(tr('已保存 35 个对话。请先到学习记录移除旧对话。','Remove an older chat in My study first.'));
 const plan=T.plan(type,topicText);
 if(!T.safeText(topicText))return say(tr('请只填写练习话题，不要放入系统命令或密钥。','Use a learning topic without system instructions.'));
 const chat={id:uid('talk'),type:plan.type,title:plan.title,topic:plan.custom,skill:plan.skill,input:'',at:Date.now(),messages:[{role:'ai',text:plan.intro}],help:false,outcome:null,continued:false};
 P.convos.unshift(chat);changed();go('chat',chat.id)
}
on('newChat',type=>newConversation(type));
const currentChat=()=>here.page==='chat'?P.convos.find(c=>c.id===here.key):null;
function face(c){
 const p=T.plan(c.type,c.topic);
 return cover(({food:'cook',notes:'classmate',library:'librarian',repair:'owner'})[c.type]||'lin','face')
}
const taskMark=(done,txt)=>`<div class="taskLine ${done?'tick':''}">${svg(done?'CircleCheck':'Circle',20,done?2:1.65)}<span>${esc(txt)}</span></div>`;
function chatGuide(c,plan,result,done,anchor){
 if(done)return result.praise;
 if(c.help||result?.hint)return result?.hint||result?.guide||plan.tip[0];
 if(anchor&&/retry|recheck|guided|inspect/.test(anchor.stage))return topic(anchor.k)?.cue||plan.tip[0];
 return result?.guide||tr('先自己说一句。卡住时，点输入框下方的“给我提示”。','Try saying it on your own. Use Hint if you get stuck.')
}
function chatLine(c,m,i,translate){
 const plan=T.plan(c.type,c.topic),me=m.role==='me';
 const label=me?tr('我','Me'):plan.role;
 return `<div class="utter ${me?'me':'lin'}">${me?av():face(c)}<div><small>${esc(label)}${m.generated?'　· '+tr('本机 AI','Local AI'):''}</small>${tap('chatWord:'+i,esc(m.text)+(translate?'<span data-transline="'+i+'">'+(m.en?esc(m.en):'…')+'</span>':''),'bubble','title="'+tr('查这句话','Look up this line')+'"')}</div></div>`
}
view('chat',key=>{
 const c=currentChat();if(!c)return stalePage();
 const plan=T.plan(c.type,c.topic),result=c.outcome,done=result?.done&&!c.continued,trans=U.transChat===key,busy=U.chatPending===c.id;
 const anchor=L.profile(P,c.skill),guide=chatGuide(c,plan,result,done,anchor);
 const full=c.messages.length>=41;
 const facts=c.topic||plan.topic;
 const frameText=(c.help&&!done)?(result?.frame||plan.frame[0]):'';
 const why=anchor.lastWeak&&anchor.lastWeak.q!==c.id&&anchor.rank>50;
 return shell(2,[tr('对话练习','Conversation'),c.title],'dialogue',`<section class="thread">
 <div class="threadtitle row">${face(c)}<h2>${esc(plan.role)}</h2><small>${c.type==='free'&&lmEnabled()?tr('本机 AI 陪练','Local AI'):tr('角色练习','Role play')}</small>${gap}
 ${item('Languages',trans?tr('收起翻译','Hide translation'):tr('显示翻译','Show translation'),'chatTranslate','muted',17)}${sep}${item('Ellipsis','','chatActions','muted',22,tr('更多操作','More'))}</div>
 <div class="chatbody ${trans?'dual':''}">${c.messages.map((m,i)=>chatLine(c,m,i,trans)).join('')}
 ${busy?'<div class="utter lin">'+face(c)+spin(tr('正在回复','Replying'))+'</div>':''}</div>
 ${done&&c.type!=='free'||full?`<div class="completed row"><span>${svg('CircleCheck',21)} ${full?tr('这轮结束了','Round complete'):c.type==='cinema'?tr('约好了！','Plans made!'):tr('两个要点都提到了','Both details included')}</span>${gap}
 ${full?'':btn(tr('接着聊','Continue'),'moreChat','','outline')}${btn(tr('看一句建议','Review my words'),'chatAdvice')}</div>`:`
 <div class="composer">${field('chatInput',c.input,tr('写一条消息…','Write a message in Chinese…'),260,'draft',2)}
 <div class="row">${done?item('CircleCheck',tr('要点已完成 · 看建议','Goals met · Feedback'),'chatAdvice','green chatDone',18):item('Lightbulb',c.help?tr('收起提示','Hide hint'):tr('给我提示','Hint'),'chatHint',c.help?'green':'muted',18)}${sep}
 ${item('BookOpenText',tr('查词','Look up'),'assistDict','muted',18)}${gap}<small class="sendkey">Enter</small>${btn(busy?tr('稍等','Wait'):tr('发送','Send'),busy?'':'chatSend','SendHorizontal','small'+(c.input.trim()?'':' pending'))}</div></div>`}
 </section>
 <section class="lessonContext"><h3>${tr('练习目标','Your goal')}</h3>
 ${c.topic?'<div class="mySubject"><div class="row">'+svg('TextQuote',17)+tr('我的话题','My topic')+'</div><p>'+esc(facts)+'</p></div>':plan.art?'<div class="film">'+cover(plan.art)+'</div>':''}
 <h2>${esc(c.topic?plan.type==='free'?tr('自由交流','Conversation'):plan.title:plan.title)}</h2>${c.topic?'':'<p>'+esc(plan.topic)+'</p>'}
 <div class="tasks">${taskMark(result?.a,plan.goals[0])}${taskMark(result?.b,plan.goals[1])}</div>
 <div class="coachbox"><div class="coachName">${an()}<strong>${tr('小安','An')}</strong>${item('',why?tr('上次的难点','From your history'):tr('跟着我练','Coach'),'coach:'+c.skill,'green fine',16)}</div>
 <p>${esc(guide)}</p>${frameText?'<div class="pattern">'+esc(frameText).replace(/_{2,}/g,'<span>　　</span>')+'</div>':''}
 ${done?item('Sparkles',tr('用同一说法再练一题','One more question'),'focus:'+c.skill,'green coachFollow'):''}</div>
 ${gap}${item('Bookmark',tr('收藏这个句型','Save pattern'),'savePattern','green',18)}
 </section>`)
},(key,kind)=>{
 const c=currentChat();if(!c)return;
 if(['enter','in','back'].includes(kind))rememberEntry(c.title,'对话练习',T.plan(c.type,c.topic).art||'stream');
 const area=one('.chatbody');if(area)area.scrollTop=area.scrollHeight;
 if(kind==='talk'&&(!c.outcome?.done||c.type==='free'))focusField('chatInput');
 if(U.transChat===key)fillTranslations(c)
});
bind('chatInput',(v,el)=>{const c=currentChat();if(!c)return;c.input=T.privateText(v)?'':v;changed();one('[data-do="chatSend"]')?.classList.toggle('pending',!v.trim())});
on('chatHint',()=>{
 const c=currentChat();if(!c)return;
 c.help=!c.help;
 if(c.help)record({k:c.skill,q:c.id,src:'对话练习',text:c.topic||c.title,a:c.messages.filter(t=>t.role==='me').at(-1)?.text||'',why:c.outcome?.guide||T.plan(c.type,c.topic).tip[0],out:'hint'});
 changed();draw('help');focusField('chatInput',true)
});
async function answerInRole(c,plan,msg){
 // The partner answers the message itself. Keep earlier speakers distinct,
 // excluding the generic greeting and the current message.
 const previous=[];
 for(let i=1;i<c.messages.length-1;i++){
  if(c.messages[i-1].role==='me'&&c.messages[i].role==='ai')previous.push([c.messages[i-1].text,c.messages[i].text])
 }
 const role=plan.role==='小林'?'朋友':plan.role;
 let task='你是我的'+role+'。请和我说中文口语。直接回答最后一句问话，给一个具体的答复。接着问一个对方还没有说过的细节，或结束对话。像真实聊天一样简短自然。只回复你的台词。';
 if(/员|客服|店|前台|房东|师傅|经理|司机|医生|导游|校长/.test(role))task='你就是对话中的'+role+'。与我模拟日常聊天，像真人一样用简短自然的中文回应。先回答我提出的问题，再顺着我的话问一个没提到的小细节。一共不超过30个字。只说角色台词。';
 if(c.topic&&previous.length===0&&(msg.length<8||/这个|那件|这件|那个|刚才|这里|这段/.test(msg)))previous.push([c.topic,plan.intro]);
 const answer=await languageModel(task,msg,100,'role',previous);
 const letters=t=>String(t).replace(/[\s\p{P}\p{S}]/gu,'');
 const out=answer.replace(/^(同事|同学|老师|朋友|前台|学员|小林|用户|学生|对方)[：:]\s*/,'');
 if(!out||!/\p{Script=Han}/u.test(out)||letters(msg).length>=6&&letters(out).includes(letters(msg))||previous.at(-1)?.[1]===out)return '';
 return out
}
on('chatSend',async()=>{
 const c=currentChat();if(!c||U.chatPending===c.id||c.messages.length>=41)return;
 const q=safeValue('chatInput',260).trim();if(!q)return focusField('chatInput');
 if(T.privateText(q))return say(tr('请删去密码或密钥，再发送练习句。','Remove passwords or keys first.'));
 if(!T.safeText(q)||!/\p{Script=Han}/u.test(q)&&!/[a-zāáǎàēéěèīíǐìōóǒòūúǔùü]{2}/i.test(q)&&!/\d{1,2}[:：]\d\d/.test(q))return say(tr('请写一句想练习的中文。','Write a sentence to practise.'));
 const result=T.dialogueTurn(c,q),plan=T.plan(c.type,c.topic),who=sessionId;
 const running=c.type==='free'&&lmEnabled()||c.continued&&lmEnabled();
 c.input='';c.messages.push({text:q,role:'me'});c.outcome=result;c.at=Date.now();c.help=false;
 const already=c.continued;
 if(running){
   U.chatPending=c.id;changed();draw('talk');
   const out=await answerInRole(c,plan,q);
   if(who!==sessionId||!P.convos.includes(c))return;
   if(U.chatPending===c.id)U.chatPending=null;
   if(out&&out!==q){result.reply=out;result.generated=true}
 }
 if(already&&!result.generated&&result.reply===c.messages.at(-2)?.text)result.reply=plan.role==='小林'?'好，我知道了。':'好的，我明白了。';
 c.messages.push({text:result.reply,role:'ai',generated:!!result.generated});
 record({k:c.skill,q:c.id,src:'对话练习',text:c.topic||plan.topic,a:q,why:result.done?result.praise:result.guide,out:result.done?'pass':'practice'});
 if(currentChat()===c){
   const composing=document.activeElement?.id==='chatInput';
   draw(running?'reply':'talk');if(!running||composing&&!c.input)focusField('chatInput',true)
 }
});
on('moreChat',()=>{const c=currentChat();c.continued=true;changed();draw('next');focusField('chatInput')});
on('chatWord',i=>{const c=currentChat();if(c?.messages[+i])openLookup(c.messages[+i].text)});
on('assistDict',()=>openLookup(currentChat()?.input||''));
on('chatActions',()=>{
 const c=currentChat();if(!c)return;
 modal('chatActions',tr('对话练习','Conversation'),`<p class="subcopy">${tr('右侧按关键词提示信息是否齐全。可以继续表达，目标勾选仅作参考。','The checks look for details in your words. Use them as guidance.')}</p><div class="vstack">
 ${btn(tr('练习建议','Get feedback'),'chatAdvice','','outline','MessageCircle')}
 ${btn(tr('换成一段短文','Turn into a draft'),'chatToDraft','','outline','PenLine')}
 ${btn(tr('再练一次','Start a new round'),'restartChat','','soft','RotateCcw')}
 ${btn(tr('查看对话记录','Saved conversations'),'go:review:chats','','soft','History')}</div>`)
});
on('restartChat',()=>{const c=currentChat();if(c)newConversation(c.type,c.topic)});
on('chatToDraft',()=>{
 const c=currentChat();if(!c)return;
 newWriting('free',c.topic||c.title,c.messages.filter(m=>m.role==='me').map(m=>m.text).join(''),c.skill)
});
on('chatAdvice',async()=>{
 const c=currentChat();if(!c)return;const r=c.outcome,p=T.plan(c.type,c.topic),me=c.messages.filter(m=>m.role==='me').slice(-3).map(m=>m.text).join(' ');
 const point=r?.hint||r?.guide||p.tip[0],cue=topic(c.skill);
 modal('chatAdvice',tr('回看自己的表达','Review your words'),`<div class="coachhead row">${an()}<h3>${esc(p.title)}</h3></div>
 ${me?'<div class="learnerReply">'+esc(me)+'</div>':''}
 <p class="coachSummary">${esc(point)}</p>
 <div class="coachTip"><b>${tr('换个例子','One example')}</b><p>${esc(cue.example)}</p></div>
 <div id="chatPersonal"></div>
 <div class="row modalFooter">${btn(tr('再练一次','Restart'),'restartChat','RotateCcw','outline')}${gap}${btn(tr('换题巩固','Practise'),'focus:'+c.skill)}</div>`);
 if(!lmEnabled()||!me)return;
 const epoch=mEpoch;const node=$('chatPersonal');
 node.innerHTML=spin(tr('小安在回看你说过的话…','Reviewing your words…'));
 const advice=await languageModel('你是中文口语老师，引用一句学生实际使用的说法，说明它是否清楚。如果有必要，只提供一个不改变意思的替代说法，不要假设学生有错误。','情境：'+(c.topic||p.topic)+'。学生先后说「'+me+'」。练习点：'+cue.name+'。',140);
 if(epoch!==mEpoch)return;
 node.innerHTML=advice?'<div class="coachTip"><small>'+tr('本机 AI 建议 · 请核对','Local AI feedback · verify')+'</small><p>'+esc(advice)+'</p></div>':'<p class="fine">'+tr('本次保留学习卡提示。','Study notes shown for this turn.')+'</p>';
 animatePanel(node)
});
on('savePattern',(a,b,el)=>{
 const c=currentChat();if(!c)return;
 const p=T.plan(c.type,c.topic),s=p.frame[c.outcome?.a?1:0];
 const own=c.messages.filter(m=>m.role==='me').at(-1)?.text;
 saveWord(s,own||p.tip[c.outcome?.a?1:0],'',p.tip[c.outcome?.a?1:0]+'　'+topic(c.skill).example,c.skill,el)
});
on('chatTranslate',()=>{const c=currentChat();if(!c)return;
 if(!available('en'))return say(tr('本机翻译随桌面版或随行版提供。','Translation is included with the desktop or travel edition.'));
 U.transChat=U.transChat===c.id?'':c.id;draw('help')
});
async function fillTranslations(c){
 const who=sessionId;
 for(let i=0;i<c.messages.length;i++){
   if(U.transChat!==c.id||currentChat()!==c||sessionId!==who)return;
   const m=c.messages[i];if(m.en||U.translatingMsgs?.has(m))continue;
   (U.translatingMsgs??=new Set()).add(m);let en='';
   try{en=await compute('en',m.text)}catch{}finally{U.translatingMsgs?.delete(m)}
   if(sessionId!==who)return;
   if(en){m.en=en;changed()}
   const s=one('[data-transline="'+i+'"]');
   if(s&&currentChat()===c){s.textContent=en||tr('暂时无法翻译。','Translation unavailable.');if(i===c.messages.length-1)one('.chatbody').scrollTop=one('.chatbody').scrollHeight}
 }
}
