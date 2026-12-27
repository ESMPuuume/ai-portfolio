/* A comparison always carries two anchors. Y means "consistent on this point"
   and ? is an abstention. No similarity score decides correctness. */
(function(root,create){
 if(typeof module==='object'&&module.exports)module.exports=create(require('./lesson.js'));
 else root.Meaning=create(root.ZY);
})(globalThis,function(Z){
'use strict';
const {norm,num,when,timeTokens}=Z;
const split=s=>s.split(/[,。!！?？;；、\n]/u).filter(Boolean);
const match=(s,r)=>s.match(r)?.[0]||'';
const nth=(s,r)=>Array.from(s.matchAll(r),m=>m[0]);
function anchor(orig,key){
 if(!key)return '';
 if(orig.includes(key))return key;
 const wanted=norm(key),at=norm(orig).indexOf(wanted);
 if(!wanted||at<0)return '';
 let n=0,out='';
 for(const ch of orig){const size=norm(ch).length;if(n>=at&&n<at+wanted.length)out+=ch;n+=size;if(n>=at+wanted.length)break}
 return out;
}
function result(state,card,cue,explain,from='',reply='',mode=''){
 return {state,card,cue,explain,from,reply,mode};
}
const open=(msg='原文里，哪几个字能支持这句话？',note='暂时无法比较。先对照两句话，再决定是否要改。',card='',a='',b='')=>result('?',card,msg,note,a,b,'open');
const subject=s=>match(s,/讲座|校车|电影|表演|演出|比赛|火车|会议|班车|活动|展览|航班|讨论|音乐会|球赛|考试|课程|课文|分享会|讲演/);
const date=s=>match(s,/(?:周|星期|礼拜)[一二三四五六日天]|明天|后天|今天|昨天|下周|明早|今晚|明晚|\d{1,2}[号日]/);
const sameDate=(a,b)=>{const k=s=>s.replace(/^(?:星期|礼拜)/,'周').replace(/^周天/,'周日').replace(/明早|明晚/,'明天').replace('今晚','今天');return k(a)===k(b)};
const persons=s=>match(s,/新生|旧生|老生|老师|教师|学生|同学|观众|嘉宾|志愿者|家长|队员|组长|小林|小王|小明|小雨|小李|小陈|小张|阿明/).replace('老生','旧生').replace('教师','老师').replace('学生','同学');
const unclearDate=(x,y)=>date(x)&&date(y)&&!sameDate(date(x),date(y));
const DURATION=/提前|提早|推迟|延后|往后推|往后挪|往前挪|往前移|推后|延迟|早到|晚到/;
function delta(s){
 const v=s.match(/(提前|提早|推迟|延后|往后推|往后挪|往前挪|往前移|推后|延迟|早到|晚到)(?:了|约|整整)?(半个?小时|一刻(?:钟)?|三刻(?:钟)?|[一二两三四五六七八九十零〇0-9]{1,3}(?:个?小时|分钟|分))/);
 if(!v)return null;
 const t=v[2],d=t.startsWith('半')?30:t.startsWith('一刻')?15:t.startsWith('三刻')?45:num(t.replace(/个?小时|分钟?|分/g,''))*(t.includes('小时')?60:1);
 if(!d||d>=720)return null;
 return {value:d*(/提前|提早|往前|早到/.test(v[1])?-1:1),text:v[0],verb:v[1]}
}
const arrive=/到教室|到学校|到达|到场|入场|进场|入座|签到|候车|集合|检票|准备好|准备|到校|报到|进教室|进门|进站|提前到|早到|晚到|到(?!了?底|时|处|点|了?几|[一二两三四五六七八九十零〇\d]{1,2}点)/;
const event=/开始上课|上课|开课|开场|开演|开讲|发车|出发|开会|放映|开幕|起飞|开始|开放|考试|参观|开门|上班|下课/;
const action=s=>match(s,event)||match(s,arrive);
const kind=v=>!v?'':/上课|开课/.test(v)?'class':/发车|出发/.test(v)?'depart':/开放|开门/.test(v)?'open':/开会/.test(v)?'meeting':/开场|开演|放映/.test(v)?'show':/起飞/.test(v)?'flight':/开讲/.test(v)?'talk':/开始/.test(v)?'start':/上班|下课|考试|参观/.test(v)?v:arrive.test(v)?'arrival':v;
function compatible(x,y){
 const a=kind(x),b=kind(y);
 return !a||!b||a===b||(a==='start'&&b!=='arrival'&&b!=='下课')||(b==='start'&&a!=='arrival'&&a!=='下课')
}
function clockeq(x,y){
 if(x.explicit&&y.explicit)return x.time===y.time;
 return x.time%720===y.time%720
}
function clocks(s,a,task){
 const clockList=text=>timeTokens(text.replace(/((?:周|星期|礼拜))[一二三四五六日天]/g,'$1·'));
 const ts=clockList(s),ta=clockList(a),d=delta(s);
 const prompt=task.question||task.prompt||'';
 const ask=(cue='你说的时间，是谁在做什么？',note='先把时间和动作写在一起，再对照原文。')=>open(cue,note,'C01');
 if(/明早|今晚|后天一早|今早|昨晚|明晚|明天下午还是/.test(s+a)||!subject(s)&&subject(a)&&date(a)&&!date(s))return ask('先把日期、时段和活动放在一起看。');
 if(!ts.length||!ta.length)return ask(!ts.length?'原来是几点？':'朋友从哪几个字能看出是几点？',!ts.length?'缺少原来的时刻，不能只靠时长换算。':'试着告诉对方一个时间和一件事。');
 if(ts.length>2||ta.length>2||[...ts,...ta].some(t=>t.invalid)||/差不多|大约|约在|左右|不晚于|之前|以前|之后|以后|最晚|最早|至迟|点前|点后|分前|分后|点多|多分|点左右|大概|不能|并非|不是|没改|不用提前|无需提前|不提前|改天|最迟/.test(s+a)||[s,a].some(t=>/点到.{0,5}点/.test(t)))return ask('这里是准确的时间，还是一个范围？','这条时间关系需要再看原句。');
 if(subject(s)&&subject(a)&&subject(s)!==subject(a))return ask('这两句话说的是同一件事吗？','先确认活动，再对照时间。');
 const dates=Array.from(new Set(nth(s,/(?:周|星期|礼拜)[一二三四五六日天]|明天|今天|后天|昨天/g)));
 if(dates.length>1||/上周|下星期|下个?周[一二三四五六日天]/.test(s+a))return ask('是哪一天的安排？');
 if(unclearDate(s,a)){
   if(/周|星期|礼拜/.test(date(s))!==/周|星期|礼拜/.test(date(a)))return ask('两种日期是同一天吗？');
   return result('N','C01','先看是哪一天。','原文和回复里的日期不同。',date(s),date(a))
 }
 const clauses=split(s),t=ts[0],u=clauses.find(k=>k.includes(t.raw))||s;
 let act=action(u),at='',extra='',rel='',toChange='',release=null,main=t;

 if(!act&&/(?:课|开讲|开场|见|发车|出发|演出|会议|电影|考试|比赛|活动|起飞|讲座|课表)/.test(s))act=match(s,event)||(/课/.test(s)?'上课':'开始');
 if(!act&&!/见|时间|定在/.test(s))return ask();
 if(ts.length===2){
   const second=ts[1],v=clauses.find(k=>k.includes(second.raw))||'';
   if(d||!v||u===v)return ask('这两个时刻分别对应什么？');
   if(/改为|改到|改成|提前到|推迟到|调整为|改在|现定/.test(v)){main=second;toChange=v}
   else if(match(v,arrive)&&!match(u,arrive)){at=match(v,arrive);extra=v;release=second}
   else if(match(u,arrive)&&match(v,event)){at=match(u,arrive);extra=u;release=main;main=second;act=match(v,event)}
   else return ask('这两件事各在几点？');
 }else if(d){
   const sc=clauses.find(k=>k.includes(d.text))||s;
   if((s.match(/提前|提早|推迟|延后|往后推|往前挪|往前移|推后|延迟/g)||[]).length>1||/不是|大概|约|最少|不变.{0,3}但|不用|不必|不许|禁止|别提前/.test(sc))return ask();
   const pos=sc.indexOf(d.text),after=sc.slice(pos+d.text.length);
   at=match(after,arrive)||match(sc.slice(0,pos),/入场|到场|集合|签到|候车|进场|入座|准备|检票/);
   if(/早到|晚到/.test(d.verb))at=d.verb;
   const newTime={...t,time:t.time+d.value};
   if(newTime.time<0||newTime.time>=1440)return ask('时间有没有跨过午夜？');
   if(at&&kind(act)!=='arrival'){
     release=newTime;extra=d.text+(after.slice(0,after.indexOf(at)+at.length)||'');
     if(!extra.includes(at))extra=sc;
   }else{
     if(/仍是|不变|照常/.test(s))return ask('通知里说不变的是什么？');
     if(match(after,event)&&!compatible(act,match(after,event)))return ask();
     main=newTime;toChange=d.text;
   }
 }else if(DURATION.test(s)&&!/(?:提前|推迟)到/.test(s))return ask('原来几点，具体改了多久？');
 const stated=delta(a),relative=stated&&split(a).find(v=>v.includes(stated.text)&&match(v,arrive)&&!match(v,event)&&!timeTokens(v).length);
 if(nth(a,/没|并非|不|别|原来|原定|应该是|好像|早到|晚到|先到再/g).length||DURATION.test(a)&&!(stated&&relative&&d&&release&&ta.length===1))return ask('你写的是原来的时间，还是现在的时间？');
 if(relative&&stated.value!==d.value)return result('N','C01','对照两句，应该提前多久？','看清时间的方向和分钟数。',d.text,stated.text);
 const answerClauses=split(a);
 if(ta.length===2&&answerClauses.length===1)return ask('请把两个时间和各自的动作分开写。');
 let sawMain=false,sawExtra=!!relative;
 for(const [n,x] of ta.entries()){
   const timeClauses=answerClauses.filter(k=>ta.some(y=>k.includes(y.raw)));
   const c=timeClauses.length===ta.length?timeClauses[n]:answerClauses.find(k=>k.includes(x.raw))||a;
   if(match(c,event)&&match(c,arrive)&&!/到.{0,3}上课/.test(c))return ask();
   let v=action(c);
   if(!v&&ta.length===1&&task.target==='start')v=act;
   if(!v)return ask('这个时间是到达，还是开始？','给时间加上动作，对方就容易分清了。');
   const secondary=kind(v)==='arrival'&&kind(act)!=='arrival';
   if(secondary&&!release)return ask('原文写了这个到达时间吗？');
   if(!secondary&&!compatible(act,v))return ask('你说的和原文是同一件事吗？');
   if(secondary&&sawExtra||!secondary&&sawMain)return ask('同一件事有两个时间，最后定在哪个？');
   if(secondary)sawExtra=true;else sawMain=true;
   const expected=secondary?release:main;
   if(!clockeq(expected,x)){
    if(release&&!secondary&&clockeq(release,x))return result('N','C01',d?'提前的是哪件事？':'这个时刻是谁要做什么？',/上课/.test(s)?x.raw+'是到教室的时间。几点上课？':'这个时间是人要到场的时间。活动几点开始？',extra,v&&c.includes(v)?v:x.raw,'contrast');
    if(secondary)return result('N','C01','再看看人要几点到。','准备几点到？从开始的时间往前推一推。',extra,x.raw);
    if(x.explicit&&expected.explicit&&x.time%720===expected.time%720)return result('N','C01','上午，还是晚上？','小时数相同，时段不同。',t.raw,x.raw);
    return result('N',toChange?'C02':'C01',toChange?'时间往前走，还是往后走？':'是几点几分？',toChange?'在原来的时间上，按标出的方向改一次。':'先看有没有半小时、一刻钟或零几分。',toChange||t.raw,x.raw)
   }
 }
 if(!sawMain&&(task.target==='start'||/几点.*[课始场]/.test(prompt)))return ask('朋友想知道的是几点开始。','你说到了到达时间，还需要写清活动时间。');
 const why=release?'“'+(at||'到场')+'”说的是人的安排。'+(act||'活动')+'的时间仍是'+when(main.time)+'。':toChange?(act||'活动')+'时间'+(main.time<t.time?'提前了':'推迟了')+'，从'+when(t.time)+'改成了'+when(main.time)+'。':'原文和你的回复里，这件事的时间对得上。';
 return result('Y',release?'C01':toChange?'C02':'C01',release?sawExtra?'两件事分清了。':'开始时间对上了。':toChange?'这次，时间确实改了。':'这个时刻对得上。',why,extra||toChange||main.raw,ta.at(-1).raw,release?(relative?'relative':'arrive'):toChange?'move':'time')
}

const placeRE=/(?:[东西南北新旧前后侧正大]门(?:口)?|门卫室|前台|大礼堂|礼堂|展厅|[一二两三四五六七八九十百\d东西南北新旧主副ABCD]{1,4}楼|[东西南北新旧]馆|图书馆|食堂|餐厅|宿舍楼|宿舍|操场|广场|车站|站台|体育馆|教学楼|咖啡馆|办公室|大厅|操场|[0-9]{2,4}(?:号)?(?:教室|房间)?|教室|校门(?:口)?|学校|楼下|楼上|公园|剧院|电影院|实验室|书店|门口)/g;
const places=s=>nth(s,placeRE);
const placeKey=w=>w.replace(/门口$/,'门').replace(/^两楼/,'二楼').replace(/(\d+)号?(?:教室|房间)$/,'$1').replace(/^(\d)楼$/,(_,n)=>Z.zh(+n)+'楼');
const actPlace=s=>match(s,/放书|还书|借书|取件|取快递|集合|上课|开会|签到|碰面|见面|见|等你|放东西|排练|考试|出发|参观|下课|吃饭|上车|下车|打球|报道|报到|讨论|聚会|学习|交作业|领书|会议/).replace('会议','开会').replace('取快递','取件').replace(/碰面|见面/,'见');
const placeActOK=(a,b)=>!a||!b||a===b||['见','集合','等你'].includes(a)&&['见','集合','等你'].includes(b);
function location(s,a){
 const ps=places(s),pa=places(a),p=persons(a),day=date(a),act=actPlace(a);
 const ask=(q='你说的是哪一天、哪件事的地点？')=>open(q,'先确定人物和事情，再找地点。','C03');
 if(!ps.length||pa.length!==1||/不是|不在|别去|不去|不用|改过|还没|除了|改去哪里|原来|当时|改成了?吗/.test(a)||/不在|不要去|不是|别到|取消|别去|请勿/.test(s))return ask();
 let rows=split(s).filter(t=>places(t).length).map(t=>({t,p:persons(t),act:actPlace(t),day:date(t),place:places(t).at(-1),changed:match(t,/(?:改(?:到|在|去|成|为)|换(?:到|成|在)|搬到|移到|挪到|调整为|定在|现在在)了?/)}));
 const restrict=(key,value,test=(a,b)=>a===b)=>{
   if(!rows.some(c=>c[key]))return true;
   if(!value)return new Set(rows.map(c=>c[key]).filter(Boolean)).size<=1;
   const same=rows.filter(c=>c[key]&&test(c[key],value));
   if(!same.length)return false;
   if(rows.some(c=>!c[key]&&c.changed)&&!same.some(c=>c.changed))return false;
   rows=same;return true
 };
 if(act&&!rows.some(x=>x.act)&&/教室/.test(s)&&act!=='上课')return ask();
 if(act)for(const row of rows)if(!row.act&&row.changed&&rows.length===2)row.act=rows.find(other=>other.act&&!other.changed)?.act||'';
 if(!restrict('day',day,sameDate)||!restrict('p',p)||!restrict('act',act,placeActOK))return ask();
 const change=rows.filter(c=>c.changed);
 if(change.length)rows=change;
 if(rows.length!==1)return ask('原文里有好几个地点，你在说哪一个？');
 const r=rows[0],name=r.place;
 if(places(r.t).length>1&&(!r.changed||r.t.lastIndexOf(name)<r.t.indexOf(r.changed))||/原来|以前|原定/.test(r.t)&&!r.changed)return ask('新的地点确定了吗？');
 if(!r.act&&act&&actPlace(s)&&!placeActOK(actPlace(s),act))return ask();
 if(!r.p&&p&&/同学|老师|小[王李张林]|新生|旧生/.test(s)&&persons(s)!==p)return ask();
 if(!act&&!p&&!day&&!/见|去|到|在|来/.test(a)&&a!==pa[0]+(a.endsWith('。')?'。':''))return ask();
 const focus=r.changed?r.t.slice(r.t.indexOf(r.changed),r.t.lastIndexOf(name)+name.length):r.t;
 const ok=placeKey(pa[0])===placeKey(name);
 return result(ok?'Y':'N','C03',ok?'地点对上了。':r.changed?'改在了哪里？':r.day?'这一天在哪儿？':r.p?'这句话说的是哪一群人？':'在哪里做这件事？',ok?'对照“'+focus+'”，你保留了这条安排。':r.changed?'找“'+r.changed+'”后面的地点。':'只看和回复对应的那一句。',focus,pa[0],r.changed?'place-change':'place')
}
function obligation(t){
 const tests=[['choice',/可(.{1,3})可不\1|([带穿去用做交拿写借去来])不\2[^,。]{0,7}都(?:行|可以)|自愿|随意|任选/],['ban',/不可以|禁止|不得|不许|不能|不准|严禁|请勿|别带|不要带/],['free',/不必|无需|不需要|不要求|不用|没必要|可以不|免(?=报名|带|交|穿)/],['must',/必须|务必|一定得|一定要|非.{1,5}不可|需要|应当|[得要](?=带|交|报名|穿|拿|打印|到场|准备|签|写)/],['may',/可以|允许|能(?=带|交|报名|穿|拿|打印|到场|准备|签|写)/]];
 for(const [name,r] of tests){const label=match(t,r);if(label)return {name,label}}
 return null
}
const actions=s=>match(s,/报名|打印|穿|携带|提交|交|带|拿|出示|填写|上传|签到|拍照|入场|进入|准备|使用|请假|打卡|买票|登记|付费/).replace('携带','带').replace('提交','交');
const obj=s=>match(s,/学生证|身份证|身份证明|证件|护照|词典|字典|手机|雨伞|伞|书包|书本|书|课本|教材|材料|照片|相片|校服|白鞋|衣服|红鞋|表格|表|纸|水|饮料|录音|作业|电脑|门票|票|帽子|口罩|名牌|报名费|笔记本|笔/).replace('书本','书').replace('雨伞','伞').replace('相片','照片').replace('表格','表');
function obligations(s,a){
 const ask=(q='这两句说的是同一个人、同一件事吗？',ex='对照要求适用的人和要做的事。')=>open(q,ex,'C04');
 if(/非得不|不得不|不能不|并非|非要|不一定|未必|没有说|不用不|可以不必|不必不|别的|其他|外校|另外|另一个|也许|不准不|不是|不得免|不用再|不必再/.test(s+a)||unclearDate(s,a))return ask();
 const rule=split(s).filter(t=>obligation(t)),replies=split(a).filter(t=>obligation(t));
 if(replies.length!==1)return ask('要做、可以做，还是不做也行？');
 const x=replies[0],b=obligation(x),person=persons(x)||persons(a),action=actions(x),o=obj(x);
 const rows=rule.filter(t=>(!persons(t)||persons(t)===person)&&actions(t)===action&&obj(t)===o);
 if(!action||!rows.length||rows.length!==1||rule.length>1&&!person&&!o||!o&&/带|交|拿|穿|打印|出示|提交|使用/.test(action))return ask();
 const t=rows[0],h=obligation(t),i=h.name,k=b.name;
 if(i==='free'&&k==='ban')return result('N','C04','“'+h.label+'”能推出“禁止”吗？','原文只说不一定要做。能不能做，还要看别的规定。',h.label,b.label,'over');
 if(i==='ban'&&k==='free'||i==='may'&&k!=='ban'&&k!=='may'||i==='free'&&k==='may')return open('这句话说明的是要求，还是许可？','原文不足以确认你写的全部意思。','C04',h.label,b.label);
 const ok=i===k||i==='choice'&&['free','may'].includes(k)||i==='must'&&k==='may';
 return result(ok?'Y':'N','C04',ok?(i==='must'&&k==='may'?'能做，但还有要求。':'这项要求说清楚了。'):'一定要做吗？',i==='must'&&k==='may'?'原文还要求每个人都做。如果在转告规定，要把这一层也说出来。':ok?'原文和回复说的是同一条规定。':'找出表示要求的词，再比较“'+h.label+'”和“'+b.label+'”。',h.label,b.label,i==='must'&&k==='may'?'weaker':'rule')
}
const bounds=/(?:不少于|不低于|至少|最少|起码|不超过|不多于|最多|至多|只收|上限|下限|至多可|不得超过|超过|少于|多于)/;
const counts=s=>Array.from(s.matchAll(/([0-9零一二三四五六七八九十两]{1,3})(个)?(人|位|名|本|页|张|篇|句|组|份|支|个|天|次|件|封|门|种|道|段|分钟|字|遍|趟|双|杯|条|套|分)/g),m=>({n:num(m[1]),u:m[3].replace(/位|名/,'人'),raw:m[0],i:m.index}));
function quantity(s,a){
 const ask=(q='两句话在数同一种东西吗？',why='先看数量后面的单位，再看是每人、每组，还是合计。')=>open(q,why,'C05');
 const r=match(s,bounds),sc=counts(s).filter(c=>!(c.u==='次'&&c.i<s.indexOf(r))),ac=counts(a);
 if(!r||sc.length!==1||!ac.length||!Number.isFinite(sc[0].n)||/不止|大约|多张|不到|左右|少写|超过|少于|至少|最多|差不多|至多|不是|不够|还差|余下|不交|不想|不写|没写|不带|不借|不用|不准备|没有|多交|少交|多借|多写/.test(a)||unclearDate(s,a))return ask();
 const limit=sc[0],byUnit=ac.filter(x=>x.u===limit.u),lower=/不少于|不低于|至少|最少|起码|下限|多于|^超过$/.test(r);
 if(/不得超过/.test(r)&&r!=='不得超过')return ask();
 if(!byUnit.length||byUnit.some(t=>!Number.isFinite(t.n)))return ask();
 if((/每人|每次|一次/.test(s)&&/总共|一共|合起来|加起来|合计|我们俩|两个人|我们一起/.test(a))||/每[天周月]/.test(s)||/每组/.test(s)&&/每人/.test(a))return ask();
 const group=ac.find(x=>x.u==='组');
 let count=byUnit[0],base=limit.n;
 if(byUnit.length>1){
   const linked=byUnit.filter(d=>/报名/.test(s)&&/报名/.test(a.slice(d.i+d.raw.length,d.i+d.raw.length+3))||/交/.test(s)&&/交了?$/.test(a.slice(0,d.i)));
   if(linked.length!==1)return ask('原文限制的是哪个人数或数量？');
   count=linked[0];
 }
 if(/每组/.test(s)&&/总共|一共|共计|合计|加起来|合起来|共|分成/.test(a)){
   if(!group||!group.n)return ask('每组各有几人？');
   base*=group.n;
   if(lower?count.n>=base:count.n<=base)return open('每组各有几人？','只知道总人数。有一组多、另一组少，也能凑出这个总数。','C05','每组',count.raw);
   return result('N','C05',lower?'各组都够人数吗？':'这些组最多能容下多少人？','按每组的人数要求，'+group.raw+(lower?'至少':'最多')+(lower?'需要 ':'能有 ')+base+' 人。',r+limit.raw,count.raw)
 }
 const sObject=match(s,/照片|画作|作业|漫画|试卷|纸|门票|车票|报名|借|书|故事|作文|文章|报名费/);
 const aObject=match(a,/照片|画作|作业|漫画|试卷|纸|门票|车票|报名|借|书|故事|作文|文章|报名费/);
 if(sObject&&aObject&&sObject!==aObject&&!(sObject==='借'&&aObject==='书'))return ask();
 if(!group&&ac.length>1&&byUnit.length===1)return ask();
 if(/俩|大家|每个人|全班|一组人/.test(a)&&/每人/.test(s))return ask();
 if(/单独|其中|一半|平均|总数|每种|每天|每次|第一|第二|第三|前后/.test(a))return ask();
 if(r==='只收'&&count.n<base)return ask('原文说只收这么多，少交也行吗？');
 const strict=/^(超过|多于|少于)$/.test(r);
 if(strict)return ask('这里包括刚好相等的情况吗？','不确定原文是在描述数量，还是提出要求。');
 const ok=lower?count.n>=base:count.n<=base;
 return result(ok?'Y':'N','C05',ok?'这个数在范围内。':lower?'最少得有多少？':'最多能有多少？',ok?'“'+r+'”包括刚好'+limit.raw+'。':'“'+r+'”划出的是'+(lower?'下限。少了就不够。':'上限。多了就超出。'),s.slice(s.indexOf(r),limit.i+limit.raw.length)||r,count.raw,lower?'minimum':'maximum')
}

function condition(s,a){
 const only=/只有/.test(s), prerequisite=/报名/.test(s)?'报名':/买.{0,2}票/.test(s)?'买票':/刷卡/.test(s)?'刷卡':'';
 const ask=()=>open('做了前一件事，结果就一定会发生吗？','看看原文是“只有……才……”还是“只要……就……”。','C06');
 if(!prerequisite||!/才|就/.test(s)||!/只有|只要/.test(s)||/不能不|并非|并不是|不是|不见得|不再/.test(a))return ask();
 const uncond=match(a,/没(?:有)?报(?:过)?名|不报名|未报名|没(?:有)?买票|没票|不买票|不刷卡|没刷卡/);
 const no=match(a,/不可以|不能|无法|不行|不让|进不去|参加不了|没法|不可以|不一定能|不可以进/);
 const yes=match(a,/可以|也能|就能|能进|能参加|能抽签|允许|进得去|有资格/);
 const success=match(a,/抽中|中奖|得奖|获奖|中签/);
 const key=only?'只有':'只要';
 if(success&&/抽签/.test(s)){
   if(/不一定|未必|不能保证|不保证|不代表|不能确定|不等于/.test(a))return result('Y','C06','资格和结果分清了。','有机会抽签，不表示一定抽中。','抽签',success);
   if(/肯定|一定|保证|必然/.test(a))return result('N','C06','能参加，还是一定能抽中？','原文没有保证抽签的结果。','抽签',success,'over');
   return ask()
 }
 if(uncond&&only&&(yes||no)&&prerequisite[0]&&uncond.includes(prerequisite.slice(-1))&&!/不一定|可能|也许|未必/.test(a)){
    if(!/参加|抽签|进|入场/.test(a))return ask();
    return result(no?'Y':'N','C06',no?'看出了必需的条件。':'少了这个条件，还行吗？','“只有”后面的条件不能少。',key,no||yes)
 }
 if(!uncond&&a.includes(prerequisite)&&/才能|必须|一定要|要先/.test(a)&&only&&!no)return result('Y','C06','这个条件不能少。','你保留了原文里的要求。',key,prerequisite);
 if(!only&&!uncond&&a.includes(prerequisite)&&yes&&!no)return result('Y','C06','看出了条件和结果。','“只要”后面的条件就够了。',key,yes);
 return ask()
}
function infer(s){
 s=norm(s);
 if(!s)return '';
 if(/只有.+才|只要.+就/.test(s))return 'C06';
 if(/要不要|行吗|好吗|改不改|怎么样|待定|还没定|尚未|暂定/.test(s))return 'C16';
 if(bounds.test(s)&&counts(s).length)return 'C05';
 if(obligation(s)&&actions(s))return 'C04';
 if(timeTokens(s).length||DURATION.test(s))return /推迟|往后推|往前挪|原定|时间.{0,18}提前/.test(s)&&!match(s,arrive)?'C02':'C01';
 if(/还没还|把书还|归还|还给/.test(s))return 'C07';
 if(places(s).length&&(actPlace(s)||/地点|改到|换到|搬到|改在|在.+见/.test(s)))return 'C03';
 if(/还[你他我书给钱伞]|还没|还在|还了/.test(s))return 'C07';
 if(/得/.test(s))return 'C08';
 if(/见面/.test(s))return 'C09';
 if(/借/.test(s))return 'C11';
 if(/拿来|带来|拿去|带去/.test(s))return 'C12';
 if(/做完|写完|做过|读过|完成/.test(s))return 'C13';
 if(/先.+再/.test(s))return 'C15';
 if(/又|再/.test(s))return 'C10';
 if(/把/.test(s))return 'C14';
 return ''
}
function compare(s,a,task){
 if(!a||!/[0-9\u3400-\u9fff]/u.test(a))return open('试着写一句中文。');
 if(task.kind==='writing'||!s){
  if(/见面(?:了)?(?:他|你|她|老师|朋友|同学)/.test(a))return open('和谁见面？试着把人放到“见面”前。','可以说“我明天跟阿明见面”。语气和内容由你决定。','C09','',match(a,/见面了?.{1,2}/));
  if(/因为.+所以$/.test(a.replace(/[。!]/g,'')))return open('读者知道这件事的结果了吗？','如果有下半句，写在“所以”后面。','','','所以');
  if(/明天.*又/.test(a))return open('你想告诉朋友安排，还是想说自己的感受？','“又”也可以说对重复安排的感受。语气合适就保留。','C10','','又');
  if(/把/.test(a))return open('读者知道东西最后去了哪里，或变成什么样吗？','检查“把”后面的动作有没有说完整。','C14','','把');
  return open('读者看得出你最想说的是什么吗？','没有可对照的原文。读一遍自己的句子，保留原意，再试一种说法。',infer(a))
 }
 if(task.story){
   const x=Z.assess(task.story,a),k=task.story.key;
   return result(x.state==='matched'?'Y':x.state==='retry'?'N':'?',task.card||'',x.state==='matched'?'这封回信说清楚了。':x.reason,x.state==='matched'?x.reason:task.story.hints[0],k,'','story')
 }
 if(/(?:以后|今后|从此|全部|所有人)都|没说|不可以不|没有说|取消|不可能|未必|并不|拒绝|不会|并未|从不|不是说|不一定要|还没决定|不得不|不能不/.test(a)||/不可以不|不能不|没说|没有说|还没决定/.test(s))return open('这两句话说的是同一个要求吗？','这里有否定、范围或状态变化，暂时无法可靠核对。',infer(s));
 if(/未确定|不确定|还没定|未定|大概|也许|或者|如果|可能|暂定|改不改|恐怕|二选一|万一|要是|的话|待定|另行|尚未|听说|取消|改期另|还是改|要不要|好吗|行吗|怎么样|吗[?。]|[?？]/.test(s)||/[?？]|[吗呢]。?$|还是|或是|或者|但是|也许|不清楚|听说|如果|好像|搞错|不确定|可能/.test(a))return open('这件事已经确定了吗？','提议、问题或条件还需要确认。先对照原话。','C16',match(s,/不确定|还没定|未定|大概|也许|如果|可能|暂定|要不要|另行|尚未|好吗|行吗/));
 if(s.length>200||a.length>140)return open('能把要核对的一件事单独选出来吗？','长文可以查词、找讲解。复杂的几件事需要逐一对照。',infer(s));
 const tag=infer(s);
 if(tag==='C06')return condition(s,a);
 if(tag==='C05')return quantity(s,a);
 if(tag==='C04')return obligations(s,a);
 if(tag==='C01'||tag==='C02')return clocks(s,a,task);
 if(tag==='C03')return location(s,a);
 if(tag==='C07')return open('哪个“还”能换成“仍然”，哪个能换成“归还”？','点原文中的字，分别看读音。写作时也可以用意思相近的词来说明。',tag);
 if(tag==='C08')return open('这里要说得到、需要，还是做得怎么样？','点原文的“得”，看前后各是什么词。',tag);
 if(tag==='C09'&&/见面[他我她你]/.test(a))return open('试把见的人挪到“见面”前。','例如“我昨天和他见面了”。',tag,'','见面');
 return open('原文里，哪几个字能支持你的说法？','这里有多种表达。对照原文，保留你觉得合适的写法。',tag)
}
function check(source,answer,task={}){
 const r=compare(norm(source),norm(answer),task);
 r.from=anchor(source,r.from);r.reply=anchor(answer,r.reply);
 return r
}
return {check,infer,anchor}
});
