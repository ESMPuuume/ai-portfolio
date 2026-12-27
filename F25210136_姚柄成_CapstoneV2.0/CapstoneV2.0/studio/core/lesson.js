/* Zhiyan · deterministic lesson contracts. No I/O. Used by the desktop and single-file edition.
   A parse failure is a request to check meaning, never evidence of an incorrect answer. */
(function(root, make){
  if(typeof module!=='undefined'&&module.exports)module.exports=make();else root.ZY=make();
})(globalThis,function(){
'use strict';
const clean=x=>typeof x==='string'?x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu,'').trim():'';
const norm=x=>clean(x).normalize('NFKC').replace(/\s+/gu,'').replace(/點/g,'点').replace(/兩/g,'两').replace(/時/g,'时').replace(/後/g,'后').replace(/鐘/g,'钟');
const han=x=>(norm(x).match(/[\u3400-\u9fff]/gu)||[]).length;
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DIGITS='零一二三四五六七八九';
function num(s){
 if(typeof s!=='string'||s.length===0||s.length>3)return NaN;
 s=s.replace(/[〇○]/g,'零').replace(/两/g,'二');
 if(/^\d{1,3}$/.test(s))return Number(s);
 if(!/^[零一二三四五六七八九十]+$/.test(s))return NaN;
 if(s.includes('十')){
    if(!/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s))return NaN;
    const [a,b]=s.split('十');return (a?DIGITS.indexOf(a):1)*10+(b?DIGITS.indexOf(b):0);
 }
 return Number([...s].map(c=>DIGITS.indexOf(c)).join(''));
}
function zh(n){
 if(!Number.isInteger(n)||n<0||n>99)return '';
 return n<10?DIGITS[n]:(n<20?'':DIGITS[Math.floor(n/10)])+'十'+(n%10?DIGITS[n%10]:'');
}
const z2=v=>String(v).padStart(2,'0');
const plain=t=>z2(Math.floor(t/60))+':'+z2(t%60);
function when(t,period=false){
 const hour=Math.floor(t/60),r=t%60, h=hour%12||12;
 const tag=hour<5?'凌晨':hour<12?'上午':hour===12?'中午':hour<18?'下午':'晚上';
 return (period&&hour!==0?tag:'')+(hour===0?'零':h===2?'两':zh(h))+'点'+(r===0?'':r===30?'半':(r<10?'零':'')+zh(r)+'分');
}
const RE_HOUR=/(凌晨|清晨|早上|上午|中午|午后|下午|傍晚|晚上|晚间|今晚|明晚|昨晚|早晨|夜里|午夜)?([0-9零〇○一二两三四五六七八九十]{1,3})(?:[:](\d{1,2})|(?:点钟?|时(?!间|候|长|差|分|后|前))(半|一刻|三刻|整|[零〇一二两三四五六七八九十0-9]{1,3}分?)?)/gu;
// A time of day written together with a 24-hour clock is normal in messages.
// A clearly conflicting day part remains ambiguous instead of being dropped.
function fitsPeriod(tag,h){
 if(!tag)return true;
 if(/^(凌晨|午夜)$/.test(tag))return h>=0&&h<6;
 if(/^(早上|早晨|清晨|上午)$/.test(tag))return h>=4&&h<12;
 if(tag==='中午')return h>=11&&h<=14;
 if(tag==='傍晚')return h>=16&&h<=20;
 if(tag==='下午'||tag==='午后')return h>=12&&h<=18;
 return h>=18&&h<24
}
// Index map lets a timeline edit replace only the user's time, preserving punctuation and spaces.
function timeTokens(input){
 const s=norm(input),acc=[],index=[];let pos=0;
 for(const ch of String(input)){
    const size=norm(ch).length;
    for(let k=0;k<size;k++)index.push([pos,pos+ch.length]);
    pos+=ch.length;
 }
 for(const m of s.matchAll(RE_HOUR)){
   let h=num(m[2]),min=m[3]!==undefined?Number(m[3]):!m[4]||m[4]==='整'?0:m[4]==='半'?30:m[4]==='一刻'?15:m[4]==='三刻'?45:num(m[4].replace('分',''));
   const end=m.index+m[0].length,tag=m[1]||'',prev=s.slice(0,m.index),next=s.slice(end);
   // 差二十分钟八点 / 差一刻八点. Keep the full visible span for editing.
   const minus=prev.match(/(凌晨|早上|上午|中午|下午|晚上|今晚|明晚)?差(一刻(?:钟)?|[零〇一二两三四五六七八九十0-9]{1,3}分(?:钟)?)$/u);
   const back=minus?(/^一刻/.test(minus[2])?15:num(minus[2].replace(/分(?:钟)?$/,''))):0;
   const useMinus=!!minus&&!tag&&m[3]===undefined&&!m[4]&&h>=1&&h<=23&&back>0&&back<60;
   const first=useMinus?m.index-minus[0].length:m.index;
   if(/(?:一点儿?|几点)$/.test(m[0])&&/^(儿|点|辣|也|东西|意思|儿都|心|水|都|小|半径|钱|菜|凉)/.test(next))continue;
   if(/(?:小|及|随|暂|平|准|限|小半|多)$/.test(prev)&&m[0].includes('时'))continue;
   if(/^\d|^[:]|^[零〇一二三四五六七八九十\d]秒|^(左右|多|几分|多分|不到|过|多钟)/.test(next)||!useMinus&&/(?:差[零〇一二三四五六七八九十\d几]*(?:分钟?|一刻钟?|刻)?|差一刻钟?)$/.test(prev)||/(?:大概|大约|接近|快到|快|约)$/.test(prev))acc.push({invalid:true});
   let invalid=(!Number.isInteger(h)||!Number.isInteger(min)||h>23||min>59||m[0].includes(':')&&m[3].length!==2||/^\d{3}$/.test(m[2])||m[4]&&/\d{3}/.test(m[4]));
   if(/[\d一二两三四五六七八九十零〇]$/.test(prev)||/^[零〇二两三四五六七八九十]/.test(next)||/^点|^时|^来|^出头|^上下|^多一点|^那天/.test(next))invalid=true;
   if(/^点钟/.test(next)||/^分(?:钟|半)/.test(next)||/^(?:am|pm|a\.m|p\.m)/i.test(next))invalid=true;
   if(/^(?:晚上|夜里|晚间|今晚|明晚|昨晚)$/.test(tag)&&h<5)invalid=true;
   if(/^(?:下午|午后)$/.test(tag)&&h>7&&h<12)invalid=true;
   if(tag==='傍晚'&&h<12&&(h<4||h>8))invalid=true;
   if(tag&&/(?:凌晨|早上|上午|中午|下午|傍晚|晚上|今晚|明晚|昨晚)$/.test(prev))invalid=true;
   let hasPeriod=!!tag||h===0||h>12||(/^\d\d$/.test(m[2])&&m[3]!==undefined);
   if(tag){
     if((h===0||h>12)&&!fitsPeriod(tag,h))invalid=true;
     if(/^(上午|早上|早晨|清晨|凌晨)$/.test(tag)&&h===12)invalid=true;
     if(tag==='午夜'){if(h!==12)invalid=true;else h=0}
     if(/^(晚上|今晚|明晚|昨晚|夜里|晚间)$/.test(tag)&&h===12)invalid=true;
     if(tag==='中午'&&h>2&&h<11)invalid=true;
     if(/^(下午|午后|傍晚|晚上|今晚|明晚|昨晚|夜里|晚间)$/.test(tag)&&h<12||tag==='中午'&&h<=2)h+=12;
   }
   let total=h*60+min;
   if(useMinus){
     const part=minus[1];
     if(part){
       hasPeriod=true;
       if(/下午|晚上|今晚|明晚/.test(part)&&h<12)total+=720;
       if(part==='中午'&&h<=2)total+=720;
       if(!fitsPeriod(part,Math.floor((total-back)/60)))invalid=true;
     }
     total-=back;
   }
   acc.push({raw:s.slice(first,end),time:total,idx:first,end,startAt:index[first]?.[0],endAt:index[end-1]?.[1],explicit:hasPeriod,invalid:!!invalid});
 }
 return acc;
}
const SHIFT=/(往后推(?:迟)?|往前(?:提|挪)|往后挪|提前|推迟|延后|推后)(?:了|整整)?(半(?:个)?小时|一个半小时|一刻钟|(?:[零〇两一二三四五六七八九十0-9]{1,3})(?:分(?:钟)?|个?小时))/gu;
function shift(input){
 const s=norm(input),ts=timeTokens(s),ds=[...s.matchAll(SHIFT)];
 if(ts.length!==1||ts[0].invalid||ds.length!==1)return null;
 const t=ts[0],m=ds[0],w=m[2],delta=w.charAt(0)==='半'?30:w==='一个半小时'?90:w==='一刻钟'?15:num(w.replace(/(?:分钟?|个?小时)$/,''))*(w.endsWith('小时')?60:1);
 if(!Number.isInteger(delta)||delta<=0||delta>180||/不再|没有|不必|并非|并不|无需|不想|不要|没能|不能|不许|哪|能否|是否|吗|[?？]|大概|或许|也许|原本想|打算|本来想|可能|如果|要是|本来要|曾经|不用|不需要|算了|不推|不提|别|还没|差不多|取消|照旧|依然|不变|改回|不打算|未能|暂缓|每隔|不往|不到|别再/.test(s.replace(/(?:地点|地址|位置|教室|会场|集合地点|场地)不变/g,'')))return null;
 // An instruction to arrive early is not a change to the start time. Decline unclear shifts.
 const gap=s.slice(t.end,m.index),tail=s.slice(m.index+m[0].length);
 if(gap.length>26||/我|你|大家|请|要求|需要|同学们|记得|建议|最好|务必|先|可能|能不能|要不要|应该|尽量|总是|把|迟到|到场|另外|一般|到达|出发|准备|只好|取消|延误|预计|预定|刚好|照常|结束|通知我|早到|没|不|未|别|每次|传闻|可能会|猜测/.test(gap))return null;
 if(!/^(?:(?:再)?(?:开始|开场|上课|开会|举行|见面|开演|进行|见|集合))?(?:了|啦|吧)?(?:$|[，,。.!！；;、])/.test(tail))return null;
 if(/改回|计划有变|不改|尚未|没定|未定|待定|照常|不确定|暂定|另行通知|有人说|听人说|听说|据说|不一定|不如|准备提前|建议|以为|希望|取消|想让|想把|没说|决定不|不应|拒绝|未推|未提|不会|改天|改日|延期到|延迟到|改到|改成|改为|再说|考虑|才知道|[+%％≈]/.test(s))return null;
 if((s.match(/(?:往后推(?:迟)?|往前提|往前挪|往后挪|提前|推迟|延后|推后)/g)||[]).length!==1)return null;
 if(t.idx>m.index||!/(原定|原来|本来|原计划|本定|原先|原本|原订|原安排|平时|定在|原来的|安排在|从)/.test(s.slice(0,m.index)))return null;
 const negative=/提前|往前/.test(m[1]),change=delta*(negative?-1:1);
 const target=t.time+change;
 if(target<0||target>=1440||!t.explicit&&(t.time<60||t.time>=720||target>=720||target<60))return null;
 return {base:t.time,target,change,explicit:t.explicit,verb:m[1],phrase:m[0],old:t.raw,unit:negative?'早':'晚'};
}
// Keep the decision narrow. Accept a small confirmation grammar, not a time anywhere in a sentence.
const compact=s=>s.replace(/[\s。,.!，！、~～:：；;“”"'‘’()（）]/gu,'');
function confirmation(s,q,context){
 const whenDay=x=>x.includes('后天')?2:/明天|明晚|明早|明日/.test(x)?1:/今晚|今天|今日|今早/.test(x)?0:null;
 const day=whenDay(s),original=whenDay(context||'');
 if(day!==null&&original!==null&&day!==original)return '新时间还要放在原来的那一天。再对照一下日期。';
 const before=compact(s.slice(0,q.idx)),after=compact(s.slice(q.end));
 // Remove only known conversational chunks once, left to right. Unseen clauses stay open.
 const tokens=(text,match)=>{
   while(text.length){const m=text.match(match);if(!m)return false;text=text.slice(m[0].length)}
   return true;
 };
 if(!tokens(before,/^(?:收到啦|收到|好呀|好啊|好的|好嘞|好吧|行啊|可以|没问题|知道了|明白了|清楚了|谢谢你|谢谢|小林|阿晴|同学们|明天|今天|今晚|明晚|后天|那就|那是|我们|咱们|你们|大家|小组讨论|组会|讨论|放映|电影|演出|排练|比赛|会议|活动|聚会|讲座|上课|开会|开场|开始|时间|现在|新的|改到了|改到|改在|改成|改为|定在|是在|就在|图书馆|电影院|门口|学校|见面|确认|调整到|调整为|约在|应该是|准时|会在|好|行|就|那|是|在|去|为|到|的|了|我|嗯|新)/)||
    !tokens(after,/^(?:我们|咱们|大家|你们|小组讨论|组会|开会|讨论|电影|开场|开演|开课|上课|开始|举行|集合|见面|再见|见吧|准时|明天|今天|图书馆|电影院|门口|学校|出席|参加|排练|演出|会议|活动|比赛|聚会|讲座|没问题|没错|谢谢|收到|好的|知道了|可以|好|行|就|见|在|了|吧|啦|啊|哦|喽|来|我|到)/))
    return '我读到了时间，还不能确定它说的是哪件事。可以只写新的开始时间，或保留原句自己核对。';
 return '';
}
function clockReply(x,t,context=''){
 const s=norm(x),parts=timeTokens(x);
 const hold=(reason)=>({state:'open',reason});
 if(!t)return hold('这段话的时间关系不够明确。可以先留作自己的笔记。');
 if(!parts.length)return {state:'retry',reason:'再补上新的时间。可以写中文，也可以用数字。'};
 if(parts.some(k=>k.invalid))return hold('这个时间我没有读准。请写清几点几分，如“四点一刻”或“16:15”。');
 if(parts.length!==1)return hold('你提到了几个时间。能用一句话只确认新时间吗？');
 const q=parts[0];
 if(/没(?!问题|错)|未|取消|并非|或者|别|难道|不知|也许|听说|以为|只是|好像|似乎|猜|昨天|前天|上周|早了|晚了|不是|不能|不行|不会|别|不想|不对|不在|还没|不到|不确定|无法|没空|能否|还是|或者|而非|要是|如果|却|不去|不方便|没法|不可以|难道|未必|不一定|肯定不|不太|可能|换成别|以前|之前|以后|之后|差点|过后|开始不|反对|是吗|没时间|迟到|(?:不用|暂不)|不叫|未定/.test(s)||/不(?!错|迟到)/.test(s)||/[?？吗]|大概|左右|估计/.test(s))return hold('这是疑问、条件或否定说法。可以保留原句，或直接写一句确认时间的话。');
 // A confirmed time to arrive, wait or meet is not an event start.
 const afterTime=compact(s.slice(q.end));
 if(/^(?:我|我们|咱们|大家)?(?:就|先|准时)?(?:到(?:达)?(?:图书馆|学校|剧场|电影院|门口|现场|校门|大厅|门外|那里)|进场|集合|碰头|见面|在.{0,10}(?:等|碰头|集合|见))/.test(afterTime)&&!/开始|开场|开演|放映|上课|开会/.test(s))return hold('你说了到达或见面的时间。活动几点开始呢？');
 if(/先到|会到|能到|赶到|到达|之前到|出门|出发|提前到|去占|到图书馆|下课|就到|到了|我到|早到|晚到|准时到|才到|结束|离开|先去/.test(s)||/(?:点|半|分|刻|[0-9])到[。!,，吧]?$/.test(s))return hold('到达时间和活动时间可能不同。请说清活动改到了几点。');
 if(/原定|原来|本来|原计划|推迟|提前|往后推/.test(s))return hold('这里还提到了原安排或时间变化。请直接确认调整后的时间。');
 const uncertain=confirmation(s,q,context);
 if(uncertain)return hold(uncertain);
 if(!t.explicit&&q.explicit)return hold('原文没有说清上下午。可以只写几点几分。');
 let v=q.time;
 if(!q.explicit){
   v=[v%720,v%720+720].sort((a,b)=>Math.abs(a-t.target)-Math.abs(b-t.target))[0];
 }
 if(v===t.target)return {state:'matched',actual:v,token:q,reason:'这个时间和消息对上了。'};
 const label=x=>t.explicit?plain(x):when(x);
 const why=v===t.base?'这是原来的时间。':v===t.base-t.change?when(v)+'比'+when(t.base)+(t.change>0?'早':'晚')+' '+Math.abs(t.change)+' 分钟。':('你写的是 '+label(v)+'。');
 return {state:'retry',actual:v,token:q,reason:why+'“'+t.verb+'”要从 '+label(t.base)+' 往哪边走？'};
}
// Read a classroom number, preserving the distinction between 205 and 250.
function roomNumber(s){
 const str=s.replace(/两/g,'二').replace(/[〇○]/g,'零');
 const m=str.match(/^([一二三四五六七八九])百(?:零([一二三四五六七八九])|([一二三四五六七八九]?十[一二三四五六七八九]?))?$/u);
 if(m)return num(m[1])*100+(m[2]?num(m[2]):m[3]?num(m[3]):0);
 return str.length===3?num(str):NaN
}
const ROOM_PATTERN=/[0-9〇○零一二两三四五六七八九十百]+/gu;
function roomKey(text){
 return norm(text).replace(ROOM_PATTERN,x=>{const n=roomNumber(x);return n>=100&&n<=999?String(n):x});
}
function roomIntent(t,s){
 const ask=reason=>({state:'open',reason,detail:'place-open'});
 const hold=()=>ask('这句话里，哪间教室是明天要去的？把新去处说清楚就好。');
 const x=roomKey(s),target=t.room,old=Number(t.text?.match(/从(\d{3})教室/)?.[1]);
 if(/[?吗]|要不要|能不能|对吧|是不是|是否|我以为|好像|好象|印象|据说|大概|可能|应该|也许|不确定|还没|没换|没有换|如果|还是|或者|或是|二选一|取消|不再|上周|上次|今天|昨天|后天|今晚|下周|别的|别去上课|从来|不用去了/.test(x))return hold();
 if(/(?:\d{3})(?:路|元|分钟|块|分|楼|人|点|次|号车|本书|室友|号线)|(?:车次|公交|宿舍|寝室|票价|密码|编号|学号|手机|房间|航班|成绩|电话)|\d{4,}|[(+*=]/.test(x))return hold();
 // Keep the proposed destination only if a second room has a clear role in this utterance.
 const canonical=x.replace(/(?:上课)?时间(?:没有变|没变|不变)|(?:别|不要|可别|千万别)走错(?:地方|教室)?(?:了)?|没问题/g,'');
 const refs=[...canonical.matchAll(/\d{3}/g)];
 if(!refs.length)return hold();
 const choices=[];
 for(const [i,r] of refs.entries()){
   const number=Number(r[0]);
   const before=canonical.slice(i?refs[i-1].index+3:0,r.index);
   const after=canonical.slice(r.index+3,i+1<refs.length?refs[i+1].index:undefined);
   const nearby=before.split(/[,。;!]/).at(-1);
   const negative=/(?:别|没|不要|不是|不用|不能|不在|不去|莫去|不再去|不许|不必|不来|不去|请勿)/.test(nearby);
   const previous=/(?:原来|以前|原本|旧教室|原先|从)/.test(nearby)&&!/(?:到|成|为|现在)(?:了)?$/.test(nearby)||/^(?:号)?(?:教室|室)?(?:换|改|搬|调)(?:到|成|为)/.test(after);
   // “去205，别去203” is clear only if the negated destination is the old room.
   const rejectFollowing=/^(?:号)?(?:教室|室)?(?:[,，]?(?:不要|别|不用|不必|不去|取消|不开|没有|改天|不上课|不对|没课|不再))/.test(after);
   const warnsOfOld=Number(refs[i+1]?.[0])===old&&/[,，](?:别|不要|不用|不必|不)去$/.test(after);
   if(rejectFollowing&&!warnsOfOld)return hold();
   if(negative||previous){
     if(number!==old||number===target||refs.length===1)return hold();
     continue
   }
   if((/不|没|别|无|勿|可否|要是|万一/.test(nearby))||/^(?:教室|室)?(?:还是|或者|或)/.test(after))return hold();
   choices.push(number)
 }
 if(!choices.length||new Set(choices).size!==1)return hold();
 const chosen=choices[0];
 const residue=compact(canonical.replace(/\d{3}/g,'').replace(/(?:[一二两三四五六七八九十\d]+)楼|(?:这节|明天的)?(?:口语|阅读|听力|写作|汉语|中文|语法|精读|听说|综合|中国文化)课|从前|原来|旧教室|以前|现在|不去|不用去|不必去|请大家|记住啦|记住了|别去|不要去|不是|知道了|时间照旧|同学们|同学|同桌|地方|朋友|咱们|我们|大家|你们|课程|上课|改在|课在|教室|新址|换到|换成|改到|改成|改为|搬到|挪到|一起|明天|明早|明日|上午|下午|收到|别忘了|记得|谢谢|好的|可以|还是|老师|门口|另外|一下|准时|说的|新的|[到来在去吧哦啦啊哈了呀呢哟嗯是和就上室我你他已的号请见好行新老从]/gu,''));
 if(residue)return ask('我读到了 '+chosen+'。请对照来信，确认这个号码指的是新教室。');
 return chosen===target?{state:'matched',reason:'同学知道该去 '+chosen+' 教室了。',detail:'place-confirmed'}:
   {state:'retry',reason:chosen===old?'这是原来的教室。再看看“换到”后面是哪一间。':'我读到的是 '+chosen+'。对照“换到”后面的教室号，再看一次数字的顺序。',detail:'place-number'};
}
function assess(task,value){
 const s=norm(value);
 if(!s||!/[0-9\u3400-\u9fff]/.test(s))return {state:'empty',reason:'先写一句中文，或者试试下方的词语。'};
 const open=reason=>({state:'open',reason}),redo=reason=>({state:'retry',reason}),ok=reason=>({state:'matched',reason});
 switch(task.kind){
 case 'clock':return clockReply(value,task.time||shift(task.text),task.text);
 case 'room':return roomIntent(task,s);
 case 'noodles':{
   const dish=/牛肉面/.test(s);
   const review=()=>open('这句话的口味或点餐要求需要再确认。请对照大明的原话。');
   // A negative clause about the dish is different from a negative clause about chili.
   if(/(?:不要|别|不想|不吃|不点|不需要|不来|不用|不买|不喜欢|不加)(?:帮|替|给|我|他|大明|点|再|带|买|吃|拿|来|要|一碗|碗|份|一份|这个|这|那|这份|这碗|一|个|任何){0,6}牛肉|牛肉面(?:不要|不吃|不用|不来|不点)(?:了|[。!,，]|$)/.test(s))return review();
   if(/不能不|别不|不要不|不是不能|没说不|不用不|不要少|不少|别少|不是|[?吗]|不想吃|如果|还是|换成|改成|或者|别要|没说|不确定|不想要不|不怕辣|怕不辣|放不放|要不要|没关系|没有说|不要(?:牛肉|面)|不要去掉|别去掉/.test(s))return review();
   if(!dish)return redo('你还需要告诉店员，要一碗什么面？');
   // Bind the amount to the ingredient. “少放香菜” tells us nothing about chili.
   const spiceLess=/(?:辣椒?|辣子)(?:请|就|儿|啊)?(?:别|不要|不用|不要再|不可|不必|不能)(?:放|加|要)?(?:太|那么|这么|很)?多|(?:不要|别|不要放|不要加|少放|少加|不)(?:那么|太|很|这么|放太|加太|放很多|加很多)(?:多)?辣|微辣|少辣|有点辣|一点辣就|有一点辣|不要重辣|(?:辣椒?|辣子)(?:能|可以|请|就)?(?:少放|少加|少要|少来|少一点|放一点|加一点|少点)|(?:少放|少加|少来)(?:了|一丁点|一点儿?|点儿?|一些|些|少许)?辣/.test(s);
   if(spiceLess){
     return {state:'retry',detail:'amount',reason:'这样说，店员还可以放一点辣椒。大明能吃辣吗？'}
   }
   if(/不太能吃|不怎么吃|不大吃|不太吃|不常吃|别多|不要多|少许|加点辣|辣椒放少|微微辣|太多辣/.test(s))return review();
   // Count each explicit chili instruction. A second, unexplained '辣' requires review.
   const noChili=/辣椒?(?:请|就|可以|都|也|麻烦|我|能|一点儿?|一丁点儿?|可|千万|完全|直接){0,5}(?:不用|不必|不要|别|不能|请勿|不准|不许|不需要|不可以|不要再|不)(?:放|加|要|给|来|搁)?|辣椒?(?:请|就|麻烦|可以|直接)?(?:省掉|去掉|拿掉|免了|省了)|一点儿?辣(?:椒)?(?:也|都)(?:不要|别放|不能放|不放|不加)|辣椒?(?:一点)?(?:都|也)?(?:别放|不放|不要|不加)|(?:不要|不想|别|不能|不放|不吃|免|不加|无|不来|不太能吃|不可以|请勿|不|去)(?:吃|加上|放入|加|放|有|要|给|我|带|能|任何|一点){0,3}辣/g;
   const rest=s.replace(noChili,'');
   const negative=rest!==s;
   if(negative&&(/辣/.test(rest)||/辣椒(?:请|可以)?(?:多|加点|要放|放点)|(?:辣椒|辣子)[,，](?:多|要|放)/.test(s)))return open('前后说的口味可能不同。再看看，大明能吃辣吗？');
   if(/(?:少|微|一点|半份).{0,4}辣/.test(rest))return redo('“少辣”还有辣椒。消息里能吃辣吗？');
   if(negative&&/再[加放]|但是|不过|另[加放]|另外放|另给/.test(rest)&&!/再[加放](?:点|一点)?香菜/.test(rest))return review();
   if(negative)return ok('面和口味都提到了。可以读给店员听一听。');
   return redo('牛肉面说清楚了。再说一说辣椒要不要放。');
 }
 case 'water':{
   if(/清(?:澈)?[的地](?=能|可|看|连|就|好像|像)/.test(s))return redo('“清”后面要说明程度。这里可以试试“得”。');
   const frame=/清(?:澈)?得/.exec(s);
   if(!frame)return redo('试试“溪水清得……”这个句式，把细节接在后面。');
   const tail=s.slice(frame.index+frame[0].length);
   if(!tail||han(tail)<3||/(?:清楚的|清楚地|一眼|水底的|连|像)[。!]*$/.test(tail)||/^[我都能还清楚地可以很]*(?:看见|看到|看清|看得见)[。!]*$/.test(tail))return redo('“清得”后面还可以补上你看见的东西。');
   if(/照片|眼睛|相机|屏幕|拍得|写得|听得|看得清得|不清|浑[浊得]|闭眼|假的|[?吗]|不是|看不到|不见|没看到|没看见|没法|无法|不能|不出|看不|没有看|没能/.test(s))return open('你写了“得”。再想想，水很清的时候，水下的东西看得怎么样？');
   if(/打算|想去|要去|明天|计划|以后再|准备|希望|周末|下次|决定|等会儿|我想|想要|我要/.test(tail))
     return {state:'open',detail:'intention',reason:'你写了想做的事。站在溪边，现在能看见水里的什么？'};
   if(/岸上|远处|窗外|游客|鱼竿|桥上|天上|街上|山上|路上|对岸/.test(tail))return open('这一处景物能说明水有多清吗？试着把目光移到水下。');
   if(/(?:像|如同|好像|仿佛|好似|犹如)[^。!?]{0,12}(?:玻璃|水晶|镜子|明镜|透明|没有水)|(?:像|仿佛|好似|好像)[^。!?]{0,6}没(?:有)?水/.test(tail))
     return {state:'matched',detail:'image',reason:'你用“清得”接了一个比喻，读者能想象水的样子。'};
   if(/(?:望|看|瞧)[得见到能一眼就可直]{0,5}到底|一眼[^。!?]{0,6}(?:见底|望穿)|能见底|清澈见底/.test(tail))return ok('你写出了能一眼看到底的清澈。');
   const below=/水(?:下|里|中|底)|溪底|河底|湖底|池底|沉在|沉入|底下|底部/.test(tail);
   const what=/鱼(?!竿|塘|缸)|石头|石子|沙|石块|水草|石缝|卵石|河虾|小虾|螃蟹|小蟹|河蚌|田螺|贝壳|水底|河底|湖底|溪底/.test(tail);
   const see=/(?:看(?:得|到|清|见|出|透|得见|清楚)|见到|望到|瞧见|数清|数出|分辨|辨认|认出|一清二楚|数得|清晰可见)/.test(tail);
   if(see&&(below||what)&&!/看鱼|看石头|去看|钓鱼|游泳|电影|动画/.test(tail))return ok('你用水里的细节写出了水有多清。');
   if(see&&/硬币|落叶|树叶|叶脉|叶子/.test(tail)){
      const item=tail.match(/硬币|落叶|树叶|叶脉|叶子/)[0];
      return {state:'open',detail:'position',reason:'你用对了“清得”。'+item+'在哪里？加上位置，让朋友更容易想象。'}
   }
   return open('你用了“清得”。站在这里，眼睛能看到水下哪些细节？');
 }
 default:return open('这是自由表达。请对照原文，看看是否说明了你想说的意思。');
 }
}
function infer(input){
 const text=clean(input).slice(0,600),time=shift(text);
 const kind=time?'clock':'free';
 return {id:'local',kind,title:'我的中文片段',source:'我的材料',text,time,
 en:'', art:'paper',key:time?.verb||'',
 prompt:time?'给对方回一句，确认调整后的时间。':'用自己的话说说这段文字，或写一句回复。',
 hints:time?['先找原来的时间。','注意“'+time.verb+'”。是更早，还是更晚？','用“好的，那就……吧”说出新时间。']:['找出句子里最重要的一件事。','把它用你熟悉的词说一遍。','可以用“我的理解是……”开头。']};
}
function timeChoices(t){
 const out=[],seen=new Set();
 for(const x of [t.base-Math.abs(t.change),t.base,t.base+Math.abs(t.change)]){
  if(x>=0&&x<1440&&!seen.has(x)){out.push(x);seen.add(x)}
 }
 return out;
}
function diff(a,b){
 const x=Array.from(a),y=Array.from(b);
 if(x.length>500||y.length>500)return [[{s:a,delta:true}],[{s:b,delta:true}]];
 const dp=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
 for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)dp[i][j]=x[i]===y[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const left=[],right=[];
 const put=(list,s,delta)=>{if(list.length&&list[list.length-1].delta===delta)list[list.length-1].s+=s;else list.push({s,delta})};
 for(let i=0,j=0;i<x.length||j<y.length;){
   if(i<x.length&&j<y.length&&x[i]===y[j]){put(left,x[i++],false);put(right,y[j++],false)}
   else if(j===y.length||(i<x.length&&dp[i+1][j]>=dp[i][j+1]))put(left,x[i++],true);
   else put(right,y[j++],true);
 }
 return [left,right];
}
return {clean,norm,han,escape,num,zh,plain,when,timeTokens,shift,clockReply,assess,infer,timeChoices,diff,roomKey};
});
