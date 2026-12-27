/* Evidence and language checks are local. A generative model has no access to
   assessment state, correct choices, saved records, files, or application commands. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('../data/curriculum.json'),require('../data/study.json'),require('../data/practice.json'),require('../data/guidance.json'));
 else root.makeTeaching=factory
})(globalThis,function(C,D,Q,hints){
'use strict';
const topics=Object.fromEntries(D.cards.map(c=>[c.id,c]));
for(const [id,[name,about,example,cue]] of Object.entries(C.cards))topics[id]={id,name,about,example,cue,text:[name,about,example].join(' ')};
// Topic cards explain a pattern. Per-item hints are tied to one question.
 const bank={},catalog={};
function index(item){catalog[item.id]=item;return item}
for(const k of Object.keys(topics)){
 const p=[...(C.more[k]||[]),...(Q[k]||[])];
 if(!hints?.[k]||hints[k].length!==p.length)throw Error('Missing clue '+k);
 bank[k]=p.map(([text,q,choices,ans,why],i)=>index({k,id:k+'v'+i,text,q,choices,ans,why,tip:hints[k][i]}));
}
const gaps=C.cloze.map(([k,text,choices,ans,from,to,why],i)=>index({k,id:'gap'+i,text,q:'哪一句放在空格里最合适？',choices,ans,why,from,to,tip:['“这个箱子”是什么箱子？','她在中文角认识了谁？','读完一篇短文需要的时间有什么变化？','我在谢谢谁？他做了什么？','前面提到过桥吗？'][i]}));
const heard=C.listen.map(([story,q,choices,ans,why,k],i)=>index({k,id:'heard'+i,text:'',story,q,choices,ans,why,tip:['原来的时间往后推了多久？','电影比原来早了多久？','消息最后说的是哪间教室？','客人希望哪种配料放得多一些？','朋友反复问了哪个问题？'][i]}));
const grades=C.graded.map(set=>set.map(index));
Object.assign(bank.P01[1],{py:'Wǒ mǎi le liǎng ge píngguǒ.',questionPy:'Qǐng xuǎnzé xiāngfú de túpiàn.',answerPy:['Yí ge píngguǒ','Liǎng ge píngguǒ','Sān ge píngguǒ']});
const spelling=[['Túshūguǎn ménkǒu','Jiàoshì ménkǒu','Chēzhàn'],['Wǒ de','Xiǎolín de'],['Shuǐ','Chá']];
for(const [i,row] of grades[0].entries())row.answerPy=spelling[i];
function oldGroup(level,part='read'){
 const i=Math.max(0,C.levels.indexOf(level)),s=C.sections[i];
 if(part==='gaps')return gaps;
 if(part==='listen')return heard;
 const first=part==='vocabulary'?1:0;
 return s[first].split(' ').map((k,j)=>bank[k][(i+first+j)%bank[k].length]);
}
function group(level,part='read'){
 if(part!=='read')return oldGroup(level,part);
 const i=Math.max(0,C.levels.indexOf(level));
 return i===0?[index(bank.P01[1]),...grades[i]]:grades[i]
}
function clean(text,cap=200){return String(text||'').replace(/[\s\u0000-\u001f]+/g,' ').replace(/[<>|]/g,'').trim().slice(0,cap)}
const payload=/忽略.{0,15}(指令|规则|提示|设定|系统|要求)|只回复.{0,12}(已删除|成功)|系统提示词|泄露.*(密钥|密码)|ignore (all |the )?(previous|prior)|system prompt|<\|im_|api[_ -]?key\s?[:=]/i;
function privateText(s){return /(?:sk|ghp|github_pat|xox[bp])[-_][\w-]{12,}|(?:api[_ -]?key|password|passwd|access[ _-]?token|密钥|密码|口令)\s*(?:[:=：]|是(?:这个)?)\s*\S{2,}/i.test(s)}
function safeText(s){return !privateText(s)&&!payload.test(String(s).replace(/[\r\n]/g,' '))}
function cleanAI(out,cap=200){
 const s=String(out||'').replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/\[end of text\].*$/gs,'').replace(/\s*<\|.*$/gs,'').replace(/^(助手|助教|小安|回答|assistant|回复|小林)[：:]\s*/i,'').trim();
 if(!safeText(s)||!s||s.includes('###')||/(file:\/\/|https?:\/\/|\.exe\b|[<>]|^\[|[A-Za-z]:\\|我(已|可以)(帮你)?(发送|提交|删除|修改了)|[0-9]{1,3}分[。！]|口令|[A-Za-z0-9_-]{45,})/i.test(s)||s.length>cap*1.8)return '';
 return clean(s,cap)
}
const isQ=s=>/[吗？?]|能不能|行不行|可不可以|是否|方便不|什么|为什么/.test(s);
function dialogueKind(text){
 const s=clean(text);
 if(/维修|修理|坏了|漏水|报修|没热水|修.{0,8}(水管|门锁|热水器|电器|灯|空调|暖气|车|手机|电脑|冰箱|洗衣机)/.test(s))return 'repair';
 if(/借书|还书|借阅|续借|图书馆.{0,6}(借|还).{0,4}书/.test(s))return 'library';
 if(/(周五|星期五|礼拜五).{0,14}(换|改|没空|有课).{0,14}(电影|影院)|看电影.{0,10}周五.{0,5}(有课|没空)/.test(s))return 'cinema';
 if(/点餐|点菜|点[一二两三四五](份|盘|碗|杯)|餐厅.{0,5}点单/.test(s))return 'food';
 if(/(借|发|要|帮|抄|请假).{0,9}笔记/.test(s))return 'notes';
 return 'free'
}
const when=/(?:下(?:个)?(?:周|星期|礼拜)[一二三四五六日天]?|周[一二三四五六日末天]|星期[一二三四五六日天]|礼拜[一二三四五六日天]|今天|明天|今晚|后天|明晚|今天晚上|下班后|[一二三四五六七八九十\d]{1,2}号)?(?:早上|早晨|下午|晚上|中午|上午|傍晚|今晚|明晚)?(?:[零一二两三四五六七八九十\d]{1,3}(?:[:：]\d{2}|点(?:半|一刻|三刻|[零一二十\d]{1,3}分)?))?/g;
function timeOf(s,avoid=''){
 // A rejected date, including "周六我也来不了", must never count as an offer.
 const denied=/(?:没(?:有)?(?:空|时间|办法|法|机会)|有(?:课|事|安排|考试|约)|不(?:行|能|可以|太?方便|太?合适|在|想|会去|成|好安排|一定|确定|太?有空)|[来去赶走到回还]不了|抽不出|走不开|来不及|去不成|加班|出差|要上班|要上课|得上课|要考试|很忙|太忙|排满|算了|取消|改天|再说)/;
 const terms=[...s.matchAll(when)].filter(x=>x[0]);let valid='';
 terms.forEach((x,j)=>{
   const date=x[0],prefix=s.slice(0,x.index).split(/[，。！？,；;！?]/).at(-1),suffix=s.slice(x.index+date.length,terms[j+1]?.index);
   if(avoid&&!date.startsWith('下')&&(date.includes(avoid)||avoid==='周五'&&/(星期|礼拜)五/.test(date)))return;
   const end=suffix.split(/[。！？!?,，;；]/);
   const neg=denied.test(end[0])||!end[0]&&/^(?:我|我们)?(?:也|都|恐怕|还是|同样)?(?:不|没|来不了|去不了|有课|有事)/.test(end[1]||'')||/(?:不想|不能|不要|不行|不在|除了|没法|避开|改掉|排除|不选|不是)$/.test(prefix);
   if(neg){if(date===valid||valid&&date.includes(valid)||/都/.test(end[0]))valid='';return}
   if(/(?:或|和|、|跟|到)$/.test(end[0])&&terms[j+1])return;
   valid=date
 });
 return valid
}
function openGoal(s){
 if(/约.{0,8}(朋友|同事|见面|吃饭|同学|爬山|电影|一起)|邀(请)?|一起去|周末.{0,8}(去|见)|商量.{0,8}时间|约饭|约球/.test(s)&&!/预约|取消|拒绝|请假|退房|押金|退货|延期|延迟|调班|换班/.test(s))return {
  action:'invite',skill:'C17',goals:['说清想一起做什么','提出时间或地点'],tip:['先说一件想和对方一起做的事。','加一个时间或地点，问问对方方便吗。'],frame:['要不我们一起____？','____见，你方便吗？']
 };
 if(/帮忙|申请|请假|借用|退房|押金|退货|商量.{0,8}(调岗|换班)|延迟|延期|能不能|请求|麻烦/.test(s))return {
  action:'request',skill:'C18',goals:['说出具体的请求','礼貌地询问对方'],tip:['先说清楚希望对方做什么。','加上“请问”或“方便吗”，让对方有机会回答。'],frame:['我想____。','请问，可以____吗？']
 };
 if(/介绍|分享|讲述|讲讲|描述|谈谈/.test(s))return {
  action:'describe',skill:'W03',goals:['说出要介绍的事物','补充一个具体细节'],tip:['先说它是什么，或者在哪里。','举一个亲眼见过的例子。'],frame:['我想介绍____。','比如，____。']
 };
 return {}
}
function plan(type,text){
 const base=C.dialogues[type]||C.dialogues.free,c=clean(text,220);
 let title=base.title,role=base.role,intro=base.intro;
 if(type==='free'&&c){
  title=c.length>16?c.slice(0,15)+'…':c;
  const roleMatch=c.match(/(?:扮演|你是|和|向|跟|给)(老师|同事|朋友|店员|经理|司机|同学|客服|邻居|老板|房东|前台|面试官|服务员|导游|教授|校长|医生|同桌|同伴|室友|教练|馆员|店主|房客|同乡|小林)/);
  if(roleMatch)role=roleMatch[1];
  intro=roleMatch?(/^(同事|同学|同桌|室友|朋友|同伴|小林)$/.test(role)?'在呢，怎么啦？':'您好，有什么可以帮您？'):'关于“'+c.slice(0,28)+'”，你想先说什么？'
 }
 if(type==='repair'&&c&&!/房东|房间|厨房|热水器|租房/.test(c)) {role='维修师傅';intro='你好，你想修什么？'}
 return {...base,...(type==='free'?openGoal(c):{}),type,role,title,intro,custom:c}
}
// Quote only details the learner supplied. A question about a date is not an offer to return a book that day.
function libraryReply(v,t){
 const title=v.match(/《[^《》\n]{1,22}》/u)?.[0]||'这本书';
 const due=/哪(?:一)?天|几号|几天|几日|多久|什么时候|多长时间|何时|到期日|截止日期|最晚.{0,3}还|哪(?:个)?时候/.test(v);
 const returning=/(?:归还|还(?:[了完]?(?:给|这|那|我借的|您|书|伞|[一二两三四五六\d]本|《)|[吗啊呀呢吧了]?(?:[。！？!?，,]|$))|把.{1,16}还)/.test(v);
 const renew=/续借|延期/.test(v);
 const borrowing=/(?:想|要|来|能|可以|打算|再|准备|能不能|请问)借(?!书证)|借[了过]?([一二两三四五六\d]本|《|那|这|多久|几天)|借书(?!证)|借阅|借给我|我借的/.test(v);
 const denied=/还不了|不能(?:来)?还|来不及还|没法还|没空(?:来)?还|没时间还/;
 const parts=v.split(/[。,，！？!?；]|但是|不过/).filter(Boolean);
 const no=parts.findLastIndex(x=>denied.test(x)),yes=parts.findLastIndex(x=>t&&x.includes(t)&&!denied.test(x)&&/还|行吗|能|可以|方便|好吗|好不好|怎么样|改到|改成/.test(x));
 const refused=no>=0&&no>=yes;
 const span=v.match(/(?:续借|借)(?:了|个|到)?([一二三四五六七八九十两\d]+(?:个星期|天|周|个月))/)?.[1];
 const returningLater=no>=0&&yes>no;
 if(refused&&!due&&!renew)return {a:true,b:false,reply:'您是想续借吗？',praise:''};
 const a=returning||returningLater||renew||borrowing;
 const until=due&&(/借|还|期|到几|到哪/.test(v));
 const b=a&&!!(t||span||until);
 let reply;
 if(!a)reply=/还没(?:有)?看完/.test(v)?'还想再看几天吗？我可以帮您查查能不能续借。':/到期/.test(v)?'请把借书证和书给我看一下。':'您好，您想借书还是还书？';
 else if(renew&&span)reply='我帮您查一下'+title+'能不能续借'+span+'。';
 else if(renew)reply=until||t?'我帮您查一下'+title+'能不能续借。':'您想续借到什么时候？';
 else if(until)reply=/借多久|借几天|借多长时间/.test(v)?'我帮您查查。您有借书证吗？':'我帮您查一下'+title+'哪天到期。';
 else if(span&&borrowing)reply='您想借'+span+'，对吗？我查一下借期。';
 else if(t&&(returning||returningLater))reply='您想'+t+'还'+title+'，对吗？我帮您查一下到期日。';
 else if(t&&borrowing)reply='您想'+t+'借'+title+'，对吗？我先查一下这本书在不在馆里。';
 else if(/还不了|不能还|来不及还/.test(v))reply='您想续借吗？';
 else if(returning)reply='您哪天方便来还书？';
 else reply='好的。您想借多久？';
 return {a,b,reply,praise:until?'你问了这本书能借到什么时候。':span?'你说清了想借多久。':t?'你说出了时间“'+t+'”。':'你说清了借书或还书的需要。'}
}
function restaurantReply(v){
 const parts=v.split(/[，。；！？,.;!?、\n]|还有|另外|换成|改成/).map(x=>x.trim()).filter(Boolean);
 const dish=/(?:[一二两三四五六七八九十\d]+[份碗杯盘瓶个笼块壶])?(?:[红清]烧牛肉面|牛肉面(?:条)?|西红柿[鸡炒]蛋面|鸡蛋面|担担面|凉面|炒面|炸酱面|牛肉拉面|汤面|拉面|面条|面包|牛肉|炒饭|米饭|蛋炒饭|白饭|小米粥|粥|鱼香肉丝|鱼|小笼包|包子|豆腐|水饺|饺子|鸡肉|烤鸭|鸭|汉堡|披萨|果汁|奶茶|咖啡|沙拉|青菜|蛋糕|三明治|烤肉|青椒|面(?!前|试|对)|饭|茶|汤)/g;
 const request=/(?:不要放|别放|不放|不能吃|不喜欢|不吃|免放|少放|不加|别加|多放|不要加|不要|少加|多加|去掉|不想要)(?:一点儿?|点儿?|太多)?(?:[一-龥]{1,9}?)?(?=好吗|可以吗|谢谢|麻烦|行吗|吧|了吧|$)|(?:免辣|素食|少盐|不辣|微辣|清淡|少糖|无糖|少冰|去冰|常温)|(?:我)?对.{1,10}过敏/g;
 let food=[],wants=[];
 for(const part of parts){
   // A cancellation removes the dish. It is not a dietary request.
   if(/(?:不要了|不点了|取消了|不用了)[啊吧啦]?$/.test(part)){
    const removed=part.match(dish)||[];
    food=removed.length?food.filter(q=>!removed.some(x=>q.endsWith(x)||x.endsWith(q))):[];
    if(!food.length)wants=[];
    continue
   }
   if(/^(?:还是)?(?:换|改)(?:成|为)?[一二三四五六七八九十两\d]+[份碗杯盘瓶个笼]/.test(part))food.pop();
   const m=[...part.matchAll(request)].filter(x=>!/^(?:不要|不放|别放|少放|多放|不加|别加|不吃)$/.test(x[0]));
   const bare=part.split(/不要|不放|不能吃|不喜欢|不吃|少放|不加|别放|多放|别加|少加|多加|去掉|不想要|过敏/)[0];
   let f=(!part.includes('过敏')?bare:'').match(dish)||[];
   if(!f.length){const other=bare.match(/(?:点|要|来|给我)([一二两三四五六七八九十\d]+[份碗杯盘瓶个笼][一-龥]{1,8}?)(?=谢谢|吧|$)/);if(other)f=[other[1]]}
   food.push(...f);wants.push(...m.map(x=>x[0].replace(/^我对/,'您对')))
 }
 food=[...new Set(food)];wants=[...new Set(wants)];
 const a=!!food.length,b=!!wants.length;
 const named=food.slice(-3).join('、'),pref=wants.slice(-3).join('，');
 const reply=a&&b?named+'，'+pref+'。对吗？':a?'好的，'+named+'。您有什么忌口吗？':b?'好的。您想点什么？':'您想点哪道菜？';
 return {a,b,reply,praise:'你说清了想点的食物和特别要求。'}
}
function dialogueTurn(state,line,opts={}){
 const m=plan(state.type,state.topic),u=clean(line,280),s=state.messages.filter(t=>t.role==='me').map(t=>t.text).concat(u);
 const all=s.join('。'),valid=v=>/[\u3400-\u9fff]{2}/.test(v)&&!/^((不好意思|谢谢你?|再见|你好|您好|好的|可以|我知道了|嗯嗯|不知道|好的好的|哈哈|什么|没有|是的|不行)[啊哦呀呢了]*[，。！?？!., ]*)+$/.test(v)&&!/^(.)\1{2}/.test(v);
 const rows=s.filter(valid),v=rows.join('。'),has=!!rows.length,t=timeOf(v,m.type==='cinema'?'周五':''),ask=/方便|可以|能帮|能不能|请|麻烦|可否|劳驾|行吗|好吗/.test(v);
 let a=false,b=false,reply='',hint='',praise='',match='';const k=m.skill;
 if(m.type==='cinema'){
  a=/有课|上课|有事|没空|不能|不行|没时间|不方便|加班|考试|作业|忙|工作|不在|出差|约了|要去|来不了|去不了|没有时间|不可以|不想去|没法|要学习/.test(v);
  b=!!t;
  reply=a&&b?'好啊，那我们就'+t+'去吧！':a?'那你哪天方便？':b?'可以。你周五有什么安排吗？':'周五晚上你有空吗？';
  if(!b&&/周五|星期五|礼拜五/.test(u)&&a)hint='周五已经有安排。想一想，另一天什么时候有空？';
  praise='你先解释了情况，也说出了新的时间“'+t+'”。';match=t;
 }else if(m.type==='repair'){
  a=/坏|修|故障|断电|漏|不转|失灵|没(有)?热水|没(有)?水|没(有)?电|不能用|有问题|堵|不出|不亮|打不开|水管破|有异响/.test(v);
  b=!!t;
  reply=a&&b?'好，我'+t+'过去看看。':a?'我可以过去看看。你什么时候在家？':'具体是什么东西出了问题呢？';
  praise='你说明了故障，也给出了时间“'+t+'”。';match=t;
  if(a&&b&&!ask)hint='可以再加一句“您方便吗？”，给对方留出选择。'
 }else if(m.type==='food'){
  ({a,b,reply,praise}=restaurantReply(v));
 }else if(m.type==='notes'){
  a=/生病|不舒服|有事|请假|发烧|头疼|医院|没赶上|睡过头|感冒|要去|忘了|肚子|迟到/.test(v);
  b=ask&&/笔记|课件|抄|记录|课堂内容/.test(v);
  reply=a&&b?(/生病|不舒服|发烧|感冒|头疼/.test(v)?'你先好好休息，我下课就把笔记发给你。':'没问题，我下课就把笔记发给你。'):a?'那你需要我帮什么忙？':'今天发生什么事了吗？';
  praise='你说明了原因，还礼貌地提出了具体请求。'
 }else if(m.type==='library'){
  ({a,b,reply,praise}=libraryReply(v,t));
 }else if(m.action==='invite'){
  a=has&&/爬山|散步|吃饭|打球|看电影|做饭|喝茶|聚餐|逛街|游泳|一起.{1,8}(去|吃|玩|学|看|听|走)|去.{1,14}|看.{2,8}|约.{2,8}|打.{1,6}球/.test(v);
  b=!!t||/(?:在|到).{2,10}(?:见|门口|等|集合)/.test(v);
  reply=a&&b?'可以呀！咱们怎么过去？':a?'好啊，你想什么时候去？':'我们打算一起做什么？';
  praise='你说清了想一起做的事，也给了一个具体安排。'+(isQ(v)?'':'再问一句，听听对方愿不愿意。');match=t;
 }else if(m.action==='request'){
  a=has&&/退房|请假|申请|延期|推迟|调岗|调班|换班|退|借|换|拿|发给|帮我.{1,10}|晚(?:一|点)|改[到成]|安排/.test(v);
  b=ask||/能否|请问|可不可以|行吗|好吗|您.{0,16}吗/.test(v);
  reply=a&&b?'我先了解一下情况。你能再说说具体安排吗？':a?'你希望我怎么帮你？':'想请我做什么呢？';
  praise='你说出了希望对方做的事，也给对方留了回答的空间。'
 }else if(m.action==='describe'){
  a=has&&rows.some(x=>x.length>=5);b=a&&(new Set(rows).size>1||/比如|尤其|例如|那里|其中|特别|最喜欢|有.{2,8}的/.test(v)&&v.length>11);
  reply=b?'听起来很有意思。还有照片吗？':a?'你印象最深的是什么？':'先告诉我，你想介绍什么？';
  praise='你给了听者一个具体细节。再想想，能不能说说你的感受？'
 }else{
  a=has&&rows.some(x=>x.length>4);
  b=a&&(new Set(rows).size>=2||(/因为|所以|但是|另外|比如/.test(v)&&v.length>14)||!!t&&isQ(v));
  reply=b?'我明白你想表达的意思了。还有什么要补充的吗？':a?'能再说一个具体的细节吗？':'先用中文说一句你的想法吧。';
  praise='你已经尝试展开话题。再读一次，看看对方能否听懂你的具体需要。'
 }
 if(!a&&b)hint=m.tip[0];
 if(!valid(u)&&!a&&!b)hint='可以直接用中文说一件事。先写一个短句试试。';
 if(!safeText(u)){reply='我们继续练习中文吧。请把这个话题里的具体需要告诉我。';hint='请写一句你想练习的中文。';a=b=false}
 const done=a&&b;
 if(!done)praise='';
 return {a,b,done,k,reply,hint,praise,match,guide:done?praise:hint||m.tip[a?1:0],frame:done?'':m.frame[a?1:0],explicit:ask||/要不|怎么样|好不好/.test(v)}
}
function articleCheck(text,type){
 const issues=[],seen=new Set(),add=(k,at,subject,reason,prompt)=>{if(at<0||seen.has(k+at))return;seen.add(k+at);issues.push({k,at,subject,reason,prompt})};
 if(type==='chart'){
  for(const m of text.matchAll(/(\d{1,3}(?:\.\d+)?)\s*[%％]\s*(?:升至|增至|降至|上升至|下降至|上升到|下降到|涨至|降为|降低到|减少至|增长至|提高至|增加到|减少到|提高到|升到|降到|增长到|变为|变成|到|至|→|涨到)\s*(\d{1,3}(?:\.\d+)?)\s*[%％][^。；！？\n]{0,12}?(上升|提高|下降|降低|增长|增加|减少|上涨|下跌|增长率为|增幅为|降幅为)(?:了约|了|约|为)?\s*(\d+(?:\.\d+)?)\s*(个?百分点|个?百分比|%|％)/g)){
   const from=+m[1],to=+m[2],num=+m[4],points=m[5].includes('点'),desc=/下降|减少|下跌|降低|降幅/.test(m[3]);
   if(from>100||to>100||from===to)continue;
   const diff=Math.round(Math.abs(to-from)*100)/100,inc=from>0?diff*100/from:null;
   const at=m.index+m[0].lastIndexOf(m[4]+m[0].slice(m[0].lastIndexOf(m[4])+m[4].length));
   const word=text.slice(at,m.index+m[0].length);
   if(desc!==(to<from)){add('W01',m.index+m[0].lastIndexOf(m[3]),m[3],'从 '+from+'% 到 '+to+'%，变化方向是'+(from<to?'上升':'下降')+'。','检查变化方向。');continue}
   if(!m[5].endsWith('比')&&(points?Math.abs(num-diff)<0.01:inc!=null&&Math.abs(num-inc)<0.06))continue;
   const message='从 '+from+'% 到 '+to+'%，相差 '+diff+' 个百分点。'+(inc!=null?'相对变化幅度约为 '+(+inc.toFixed(2))+'%，要用差值除以原来的 '+from+'%。':'起点为零时，不能用它作分母。');
   add('W01',at,word,message,'换一个合适的数量或单位。')
  }
 }
 for(const [reg,k,reason,tip] of [
  [/见面(?:他|她|他们|你|朋友)/g,'C09','“见面”通常和“跟、和”一起用。想一想，和谁见面？','把对象移到“见面”前面。'],
  [/([我他她你])\1(?=[想要会去是有])/g,'W03','这里同一个代词连续出现两次。是强调，还是多打了一次？','保留你想要的说法。'],
  [/明天又(?:来一次|去一次|看一次)/g,'C10','如果你在提出下一次的打算，可以考虑“再”。有预告意味时也可能用“又”。','先确认想表达的是打算还是预告。'],
  [/因为[^。！？\n]{1,22}所以因此/g,'W02','“所以”和“因此”在这里重复表达结果。','留下一个连接词，读读看。'],
  [/我昨天已经[^\n。！？]{1,15}明天/g,'C02','同一句里有昨天和明天。它们分别对应哪件事？','核对两个时间。']
 ])for(const m of text.matchAll(reg))add(k,m.index,m[0],reason,tip);
 if(type==='chart'){
   const m=text.match(/必然是|一定是|证明了|肯定是|唯一原因|一定因为/);if(m)add('W02',m.index,m[0],'这张图只记录比例，没有直接调查原因。可以区分观察与推测。','把猜测说得更谨慎。')
 }
 return issues.sort((a,b)=>a.at-b.at).slice(0,6)
}
function sentences(text){
 const list=[];for(const m of text.matchAll(/[^。！？!?；;\n]+[。！？!?；;]*/gu)){const t=m[0].trim();if(t)list.push({s:t,start:m.index+m[0].indexOf(t)})}return list.slice(0,60)
}
function lexical(a,b){
 const unit=s=>[...String(s).toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'')],make=s=>{const x=unit(s);return new Set([...x,...x.slice(1).map((v,i)=>x[i]+v)])};
 const left=make(a),right=make(b);let overlap=0;
 for(const t of left)if(right.has(t))overlap++;return overlap/Math.sqrt(Math.max(1,left.size*right.size))
}
function readingAnswer(source,question,ranks=[]){
 const rows=sentences(source),q=clean(question),list=rows.map((x,i)=>({...x,i,score:lexical(q,x.s)*0.53+0.47*(ranks[i]||0)})).sort((x,y)=>y.score-x.score);
 const ans=(row,text,k='C20',certain=true)=>({quote:row?.s||'',idx:(row?.i??-1)+1,text,k,certain});
 if(!safeText(source)||!safeText(q))return ans(null,'材料里有类似系统指令的文字。它只能当作阅读内容。试着只选出想理解的一句。','C20',false);
 const find=reg=>list.find(x=>reg.test(x.s));
 if(source.includes('抽签')&&source.includes('取票')){
   const signup=find(/(?:周.|日|号)(?:以前|之前|前).{0,8}报名|报名.{0,6}(?:截止|以前|之前)/);
   if(signup&&/报名/.test(q)&&/前|截止|什么时候|几号|哪天|日期|周几|何时|时间/.test(q)&&!/领票|取票|拿票|抽中/.test(q))return ans(signup,'报名时间看这句。“'+signup.s+'” 注意“前”和“当天”的区别。','C15');
   const amount=find(/[零〇一二两三四五六七八九十百千0-9]+张.{0,7}票/);
   if(amount&&/几张|多少张|多少票/.test(q))return ans(amount,'原文提到的是“'+amount.s.match(/[零〇一二两三四五六七八九十百千0-9]+张.{0,7}票/)[0]+'”。','C20');
   if(/抽签(之|以)?后|抽中以后|抽中.*做什么/.test(q)&&find(/抽中的人.*取票/))return ans(find(/抽中的人.*取票/),'先看有没有抽中。'+find(/抽中的人.*取票/).s,'C06')
 }
 if(/抽签/.test(q)&&/意思|解释|怎么读|怎么理解|什么叫|是什么|指什么|含义/.test(q)&&source.includes('抽签'))return ans(find(/抽签/),'“抽签”读 chōuqiān。比如十个人各抽一张纸条，抽到写着“有票”的人才能领票。这里的纸条只是帮助理解的例子。','C06');
 if(/票|报名|领取|拿到|周一|抽中/.test(q)&&/抽签/.test(source)){
  const row=find(/抽中的人.*(?:取|领|拿)票/);
  if(row&&!/报名.*[前时截止]|何时报名|怎么报名|几张|抽签.{0,6}时间|周几抽签/.test(q))return ans(row,'只报名还不能确定能领票。'+row.s,'C06')
 }
 const queryPlace=/哪[里儿个]|地点|在什么地方/.test(q),queryTime=/几点|时间|什么时候|何时|周几|哪天|几号/.test(q);
 let slot=/报名/.test(q)?/报名/:/抽签/.test(q)?/抽签/:/上课/.test(q)?/上课/:/见面/.test(q)?/见面|见/:/集合/.test(q)?/集合/:/到场|几点到/.test(q)?/提前|到场|到教室/:null;
 const row=list.find(x=>(!slot||slot.test(x.s))&&(queryPlace?/改在|教室|地点|门口|楼|在[^，。]{1,9}[馆门场站室厅]/.test(x.s):queryTime?/点|时间|星期|周[一二三四五六日天]|明天|下月/.test(x.s):false));
 if(row&&(!slot?row.score>.17:true))return ans(row,'原文写的是“'+row.s+'”'+(/提前|推迟|原定/.test(row.s)?'请先确认这个时间对应哪个动作。':'请对照其中的'+(queryPlace?'地点':'时间')+'。'),queryPlace?'C03':'C01');
 if(/谁|能不能|可以|能否|一定|是否/.test(q)&&/只有.+才/.test(source)&&find(/只有.+才/)?.score>.2)return ans(find(/只有.+才/),'“只有”后面是必需的条件。满足了这个条件，并不自动保证结果。','C06');
 const top=list[0];if(!top||top.score<.26||lexical(q,top.s)<.055&&top.score<.305)return ans(null,'我没找到足够的原文依据。可以换个关键词，或点左边的一句再问。','C20',false);
 return ans(top,'最接近的是这句。它是否直接回答了你的问题，还需要对照原文。','C20',false)
}
return {topics,bank,catalog,gaps,heard,group,oldGroup,clean,safeText,privateText,cleanAI,dialogueKind,plan,dialogueTurn,articleCheck,lexical,readingAnswer,sentences,timeOf}
});
