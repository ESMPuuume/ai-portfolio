/* Span-aware word lookup. A displayed grade refers to a particular entry,
   never to a whole sentence. Offsets are UTF-16 indexes, as used in a textarea. */
(function(root,build){
 if(typeof module==='object'&&module.exports)module.exports=build(require('../vendor/pinyin-pro.min.js'),require('../data/study.json'));
 else root.makeReading=build
})(globalThis,function(lib,D){
'use strict';
const terms=new Map(),byId=new Map(),wordRefs=new Map(),joints=new Map();
for(const [id,[w,level,page,p,note]] of Object.entries(D.refs)){
 if(!wordRefs.has(w))wordRefs.set(w,[]);
 wordRefs.get(w).push(+id);
 byId.set(+id,{w,id:+id,p,level,page,note})
}
for(const [w,p,g,ex,id,at] of D.entries){
 const t={w,p,g,ex,id,at};
 if(!terms.has(w))terms.set(w,[]);
 terms.get(w).push(t);
 Object.assign(byId.get(id),t)
}
const special={
 544:['在这里，前面的条件满足了，后面说的事才有可能。','只有买了票，才能进去。'],
 145:['说有办法、有资格，或有能力做。','报名以后能参加抽签。'],
 2467:['一排文字或事物。','请读第三行。'],2083:['人的本领。','她很有口才。'],
 347:['从一边到另一边。','过了桥就到了。'],351:['有做某事的经历。','我去过南昌。'],
 67:['这件事还在继续，或再加上一件事。','我还没吃饭。'],678:['把借来的东西交回去。','明天我还你雨伞。'],
 333:['放在动作后，说做得怎么样。','她唱得真好。'],583:['得到。','他得了第一名。'],587:['有必要做，必须做。','我得走了。'],
 908:['可以，能办到。','这样做行吗？'],683:['一次聚会或会议。','下午有个会。'],
 82:['有某种能力，也能说预计会发生。','我会游泳。'],968:['长大或生长。','小树又长高了。'],
 332:['连接前面的方式和后面的动作。','请慢慢地读。'],975:['范围有限，没有更多。','我只买了一个。'],
 287:['数动物等事物的量词。','树上有一只鸟。'],314:['从一头到另一头的距离大，或时间久。','这条路很长。'],
 490:['说动作或状态在继续。','窗户开着。'],1924:['动作有了结果。','孩子睡着了。'],
 589:['地面或土地。','球掉到地上。']
};
for(const [i,[g,ex]] of Object.entries(special))Object.assign(byId.get(+i),{g,ex});
const cardFor=w=>({
 '提前':'C01','入场':'C01','到':'C01','到场':'C01','上课':'C01','开演':'C01','签到':'C01','推迟':'C02','往后推':'C02','改在':'C03','地点':'C03','必须':'C04','禁止':'C04','不必':'C04','不用':'C04','至少':'C05','最多':'C05','每组':'C05','只有':'C06','只要':'C06','才':'C06','能':'C06','还':'C07','得':'C08','见面':'C09','又':'C10','再':'C10','借':'C11','借给':'C11','拿':'C12','过':'C13','完成':'C13','把':'C14','先':'C15','商量':'C16','可能':'C16'
})[w]||'';
for(const [i,[ex,ids,hint]] of D.pairs.entries()){
 const label=ids.map(id=>byId.get(id).w).join('');
 const pair={label,ids,ex,hint,i};
 if(!joints.has(label[0]))joints.set(label[0],[]);
 joints.get(label[0]).push(pair)
}
for(const list of joints.values())list.sort((a,b)=>b.label.length-a.label.length);
const han=w=>/[\u3400-\u9fff]/u.test(w);
const autopy=s=>lib.pinyin(s,{type:'array',nonZh:'spaced'});
function compound(s,i){
 const suffix=s.slice(i),pre=s.slice(Math.max(0,i-16),i);
 const lines=joints.get(s[i])||[];
 for(const q of lines){
   const w=q.label,end=suffix.slice(w.length);
   if(!suffix.startsWith(w))continue;
   if(w==='才能'){
     const ability=/有(?:[\u4e00-\u9fa5]{0,5})$|的$|音乐$|艺术$|绘画$|写作$|发挥$|展示$|展现$|表演$|培养$/.test(pre)&&!/只有[^，。！？]*$/.test(pre);
     const separate=/只有|怎么|怎样|什么时候|得|必须|要|报名|买票|之后|以后|这样|多少|学会|等|做完|完成|准备|先|想|才能/.test(pre)||/^(?:进|去|出|报|用|参|得|说|学|够|做|写|打|见|看|买|发|听|吃|借|拿|上|下|到|把|获|找到)/.test(end);
     if(ability&&q.ids.length===1||!ability&&separate&&q.ids.length>1)return q;
     continue
   }
   if(w==='个人'){
      if(/[一二两三四五六七八九十几每多哪这那\d]$/.test(pre)===(q.ids.length>1))return q;
      continue
   }
   if(w==='说明'&&/^天/.test(end)||w==='小学'&&/习/.test(end)&&/从$/.test(pre)||w==='大学生'&&end.startsWith('活')||w==='研究生'&&/^命/.test(end)||w==='起来'&&pre.endsWith('一')||w==='好吃'&&pre.endsWith('好'))continue;
   if(w==='不过'){
      if(/^(桥|河|去|马路|街|节|这条街)/.test(end)===(q.ids.length===2))return q;
      continue
   }
   if(w==='马上'){
      if(/(?:骑|坐|趴|跨|在|上了|那匹|这匹)[^，。]{0,2}$/.test(pre)===(q.ids.length===2))return q;
      continue
   }
   if(w==='说'+'明天'&&pre.endsWith('解'))continue;
   return q
 }
 return null;
}
function resolve(w,pre,next){
 const before=pre.slice(-12),after=next.slice(0,16);
 switch(w){
 case '还':
  if(/^给(?:我|你|他|她|我们|你们|他们|她们|大家|老师|同学|妈妈|爸爸|爷爷|奶奶|外婆|外公|姐姐|哥哥|弟弟|妹妹|朋友|孩子|家人|同事|同桌|小[\u3400-\u9fff]|[\u3400-\u9fff]{1,3}老师)(?:写|买|做|看|发|寄|留|带|送|找|叫|打|准备|讲|读|介绍|倒|教|报)/.test(after))return 67;
  if(/^(给|清|钱|书|伞|雨伞|债|车|款|房贷|贷款|钥匙|手机|笔|回去|回[了来]|到图书馆|清楚借款)/.test(after)||/^了(?:一|这|那|书|钱|车|雨伞|伞|债|笔|他|我|她|你|借)/.test(after)||/^(?:我|你|他|她|同学|老师|朋友)(?:的)?(?:那|这|一|书|伞|雨衣|雨伞|借|钱|笔|手机|自行车|车|杯子|钥匙|东西)/.test(after)||/(?:归|交|送|偿|退|借了?|该|不肯|记得把.{1,5}|把.{1,7}|借.{1,7}没)$/.test(before)&&!after.startsWith('没'))return 678;
  if(/^(没|没有|未|在|是|有|要|得|想|不|能|可|不错|好|很|比较|真|会|行|来|去|挺|早|晚|小|大|少|多|需|应该|看|说|想要|剩|要不要|给了我一)/.test(after)||/比.{1,6}$/.test(before))return 67;
  break;
 case '得':
  if(/(?:我|你|他|她|我们|你们|他们|大家|这次|现在)$/.test(before)&&/^(?:跑|说|学|写|做|读|走|唱|练)得/.test(after))return 587;
  if(/^(?:了|来|走|去|回|先|跟|跟着|还|下|带|做|早起|晚点|上|开|再|把)/.test(after)&&/^(?:我|你|他|她|他们|大家|我们|今天|明天|后天)$/.test(before)&&!/^了/.test(after))return 587;
  if(/^(了?第|了?[一二两三四五六七八九十0-9]{1,3}分|分|奖|到|病|了?冠军|了?金牌|了?奖|了?一等)/.test(after)||/[获取]$/.test(before))return 583;
  if(/^(加快|早起|走|去|上课|上班|来|下|赶|还|带|回|买|先|等|写|做|准备|报名|交|借|把|帮|用|练习|快点|好好|注意|马上|起床|读书|参加|说一|看一|学|吃)/.test(after)&&!/[走跑唱听读说写看学做玩答住笑跳吃睡练起弹开画拿打带过]$/.test(before))return 587;
  if(/[跑走吃写说做学听跳打笑唱考读看睡过练开累气高兴忙变起快弹想玩到答住清画吓记懂急热冷学]$/.test(before)&&!/记|懂|觉|获得|觉得/.test(before.slice(-1)))return 333;
  break;
 case '只':return /[零一二两三四五六七八九十百几这那每多\d]$/.test(before)&&/^(?:小|大|鸟|猫|狗|鸡|鱼|猫|手|脚|眼|耳|羊|动物|熊|兔|马|鸽|老|鞋|杯|白|黑|红|蓝|鸭)/.test(after)?287:after?975:0;
 case '长':return /^(高|大|出|了|成|得|肉|胖|出来)/.test(after)||/[生校队家班增成]$/.test(before)?968:/[很太最路时多真特别]$/.test(before)||/^(短|度|时间|路|裙|裤)/.test(after)?314:0;
 case '地':return /^(上|下|面|板|铁|球|方|址|点|理|里|图)/.test(after)||/[土扫耕落场到]$/.test(before)?589:/慢慢|认真|高兴|轻轻|开心|仔细|大声|努力|静静|快乐|安静|好好|快快/.test(before)?332:0;
 case '着':return /睡|找/.test(before.slice(-1))&&/^(了|。|，|$|啦|吗)/.test(after)?1924:/[开看坐站笑说走等写放躺听带拿跟关戴穿]$/.test(before)?490:0;
 case '过':return /^(这条|那条|桥|街|河|马路|门口)/.test(after)||/^[不]$/.test(before)?347:/[去来听说写见吃坐看读做学练用借买走到试碰演]$/.test(before)?351:0;
 case '会':return /[个开晚聚年次]$/.test(before)||/^(议|上|后|前|场)/.test(after)?683:/^(游泳|来|说|去|写|做|走|画|飞|用|有|不|帮|听|下雨|发生|变|读|开车)/.test(after)?82:0;
 case '行':return /[银\d一二两三四五六七八九十这那几每]$/.test(before)||/^(业|家)/.test(after)?2467:/^(吗|不行|啊|了|吧)/.test(after)||/[可真不也都还]$/.test(before)?908:0;
 case '才':return /^(能|有|去|来|走|是|知道|可以|吃|开始|行|好)/.test(after)||/只有/.test(before)?544:0
 }
 return 0;
}
const index=new Map();
const add=t=>{if(!index.has(t[0]))index.set(t[0],new Set());index.get(t[0]).add(t)};
const extra='会议 银行 讨论 课本 还是 半小时 一点儿 一点 行李 航天员 讲台 公园 觉得 记得 获得 得到 取得 还是 但是 练习 老师 这次 让我 通知 上午 下午 晚上 现在 十分 因为 所以 原定 三点 已经 第一 明天 朋友 需要 知道 故事 后来 这里 一个 那个 这个 下周 雨衣 睡觉 觉得 你们 他们 我们 本来 时间 一下 然后 结果 怎么样 吃饭 还原 几点 我要 改成 以前 以后 上课 下课 读书 作业 同学 孩子 参加 分开 这次 起来 电影 报名 进场 表演 到达 延后 总是 不要 一定 比赛 学校 银行 不能 规定 允许 照片 提醒 讲话 学习 歌曲 作文 欢迎 讲座 体育馆 广场 一起 小时 活动 公告 有的 汉语 中文 教学 学生 周末 中国 学期 比较 通常 之前 之后 另外 自己 比如 特别 重新 帮忙 运动 比较 重要 生日 快乐 或者 第一名 开会 下雨 南昌 原地 住在 地铁 地图 可能 可以 确定 教育 生活 教室 入口 借给 听说 希望 需要 明天 前天 拍照 开始 校车 手机 位置 注意 准时 请假 每天 教材 自习 一共 每人 字典 参加考试 年级 大家 很多 早上 回家 中午 早起 音乐 明确 上班 上网 春节 公交车 车站 天气 唱歌 上课时间'.split(' ');
for(const w of [...Object.keys(D.defs),...terms.keys(),...wordRefs.keys(),...extra]){
 if(!['清得','有多清','上课时间','我还','马上','十分钟','不过','十分','才能','一会儿','我得','二十分钟','一起','这个','那个','一个','一只','这只','我有','也可以','我要','读书','参加考试'].includes(w))add(w)
}
for(const [a,val] of index)index.set(a,Array.from(val).sort((x,y)=>y.length-x.length));
const explainPairs=[
 ['人的本领。这里两个字合起来读。','用“才”说明条件，“能”表示有资格或可以做。'],
 ['把一件事讲清楚。','“说”是说话的动作，“明天”说的是时间。'],
 ['这里说一个人自己。','前面有数目，“个”用来数“人”。'],
 ['一种学校。','“从小”是从小时候开始，后面是“学习”。'],
 ['在大学读书的人。','在大学里生活。'],
 ['读研究生的学生。','“研究”是动作，“生命”是研究的对象。'],
 ['在“站起来”里说动作的方向。','“一起”指大家做同一件事。'],
 ['常引出转折。','没有做“过”这个动作。'],
 ['说味道好。','把“好好”和“吃”分开读。'],
 ['很快，不用等太久。','在马的背上。']
];
function makeToken(w,i,text,auto,forced=0,pair=null){
 const left=text.slice(Math.max(0,i-20),i),right=text.slice(i+w.length,i+w.length+20);
 const refs=wordRefs.get(w)||[],senses=terms.get(w)||[];
 const exact=senses.find(e=>text.slice(i-e.at,i-e.at+e.ex.length)===e.ex);
 const context=resolve(w,left,right);
 let id=forced||exact?.id||context||(refs.length===1?refs[0]:0);
 const ambiguous=refs.length>1&&!id;
 const v=byId.get(id),desc=D.defs[w],e=exact||v||{},valid=w==='才能'&&!pair;
 const tags=pair?D.pairs[pair.i^1]:null;
 const generic=refs.length===1&&senses[0]&&!exact&&!desc;
 const autoSound=auto.join(' ');
 let p=desc?.[0]||e.p||autoSound;
 if(w==='一'||w==='不')p=autoSound;
 if(w==='一点'&&!/钟|半|[一二三四五六七八九十0-9]|分|开始|出发/.test(right.charAt(0))&&!/中午|下午|晚上|凌晨|早上/.test(left.slice(-3)))p='yì diǎn';
 let g=desc?.[1]||v?.g||'';
 if(generic)g='例句中，'+(senses[0].g||'')+'。';
 if(exact&&!desc)g=exact.g;
 if(pair){g=explainPairs[pair.i>>1][pair.i%2];p=v.p}
 if(ambiguous){g='这几个字还不能定下来。看看哪一种解释更合适。';p=refs.map(n=>byId.get(n).p).filter((x,k,a)=>a.indexOf(x)===k).join(' / ')}
 if(valid){g='可以说一个人的本领，也可能要分成“才”和“能”。请读读前后文。';id=0;p='cái néng'}
 const tag=ambiguous||valid?'choose':pair?'split':context||exact?'context':desc?'word':generic||id?'sample':'auto';
 return {w,i,p,g,tag,id,en:desc?.[2]||'',ex:pair?pair.ex:desc?.[3]||e.ex||'',alts:refs.filter(n=>n!==id).map(n=>byId.get(n)),card:pair?.i===1?'C06':cardFor(w),pair:pair?{label:pair.ids.map(n=>byId.get(n).w).join(' / '),other:tags[0],otherLabel:tags[1].map(n=>byId.get(n).w).join(' / '),idx:pair.i}:null}
}
function tokenize(text){
 if(!text)return [];
 const auto=[],out=[],all=autopy(text);
 for(let n=0,k=0;n<text.length;){auto[n]=all[k++]||text[n];n+=text.codePointAt(n)>65535?2:1}
 const take=(w,n,id=0,q=null)=>out.push(makeToken(w,n,text,auto.slice(n,n+w.length).filter(Boolean),id,q));
 for(let i=0;i<text.length;){
   if(!han(text[i])){
     let w=String.fromCodePoint(text.codePointAt(i));
     if(/[0-9a-zA-Z]/.test(w))w=text.slice(i).match(/^[a-zA-Z0-9:]+/)[0];
     out.push({w,i,p:'',id:0,tag:'plain'});i+=w.length;continue
   }
   const q=compound(text,i);
   if(q){for(const id of q.ids){const w=byId.get(id).w;take(w,i,id,q);i+=w.length}continue}
   let w=index.get(text[i])?.find(x=>text.startsWith(x,i))||text[i];
   if(text.startsWith('才能',i))w='才能';
   if(text.startsWith('还是',i)&&!/^(不是|是|我|你|他|她)$/.test(text))w='还是';
   if(w==='一'&&text.startsWith('一起',i))w='一起';
   take(w,i);i+=w.length
 }
 return out
}
function selected(text,i,len=1){
 const end=i+len,group=tokenize(text).filter(t=>t.i<end&&i<t.i+t.w.length);
 if(group.length===1&&group[0].i===i&&group[0].w.length===len)return group[0];
 const w=text.slice(i,end);
 if(!w||!han(w))return null;
 const t=makeToken(w,i,text,autopy(text).slice([...text.slice(0,i)].length,[...text.slice(0,end)].length));
 if(group[0]?.pair&&group.length>1&&group.every(x=>x.pair?.idx===group[0].pair.idx)){
   t.g=group[0].g;t.p=group.map(x=>x.p).join(' / ');t.id=0;t.pair=group[0].pair;t.tag='split'
 }
 return t
}
const tone=p=>/[āēīōūǖ]/.test(p)?1:/[áéíóúǘń]/.test(p)?2:/[ǎěǐǒǔǚň]/.test(p)?3:/[àèìòùǜǹ]/.test(p)?4:0;
// Match an occurrence in the actual text, preserving punctuation/UTF-16 offsets.
function locate(input,text,explicit=''){
 const compact=input.replace(/\s+/g,'');
 const pos=compact.match(/第([一二两三四五六七八九十\d]+)(?:个|处|次)|最后(?:一)?(?:个|处|次)|末尾/);
 const count=s=>{
  if(/^\d+$/.test(s))return Number(s);if(s==='两')return 2;
  const digits='〇一二三四五六七八九';
  if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s)){
    const [a,b]=s.split('十');return (a?digits.indexOf(a):1)*10+(b?digits.indexOf(b):0)
  }
  return s.length===1?digits.indexOf(s):0
 };
 const wanted=pos?(!pos[1]?-1:count(pos[1])):0;
 const quoted=compact.match(/[“‘「"'《]([^”’」"'》]{1,10})[”’」"'》]/);
 const unit=compact.replace(pos?.[0]||'','').match(/([\u3400-\u9fff])(?:这个字|字)?(?:的|是|读|念)?(?:念什么|读什么|几声|声调|怎么读|怎么念|拼音|读音|第几声|什么意思)/);
 let w=explicit||quoted?.[1]||unit?.[1];
 if(!w&&!pos)return null;
 if(!w&&pos){const h=compact.slice(pos.index+pos[0].length).match(/^([\u3400-\u9fff])/);w=h?.[1]}
 if(!w)return null;
 const offsets=[];
 for(let i=text.indexOf(w); i>=0; i=text.indexOf(w,i+w.length))offsets.push(i);
 if(!offsets.length)return null;
 if(!pos&&offsets.length>1)return {w,n:offsets.length,multiple:true,hint:'原文有 '+offsets.length+' 个“'+w+'”。你问的是哪一个？可以在原文里点这个字。'};
 const ordinal=wanted===-1?offsets.length:pos?wanted:1,i=offsets[ordinal-1];
 if(i===undefined)return {w,hint:'原文有 '+offsets.length+' 个“'+w+'”。请核对位置。'};
 const term=selected(text,i,w.length);
 return {w,i,ordinal,term,n:offsets.length,multiple:false}
}
function pronounce(input,text){
 if(!/念什么|读什么|几声|声调|怎么读|怎么念|拼音|读音|第几声/.test(input))return null;
 const x=locate(input,text);
 if(!x||x.hint||!x.term)return x?.hint?x:{hint:'请在原文里点要查的字。'};
 const t=x.term;
 return {...x,answer:t.w+'　'+t.p+(t.w.length===1&&t.tag!=='choose'?' · '+(['轻声','一声','二声','三声','四声'][tone(t.p)]):'')}
}
return {tokenize,selected,pronounce,locate,byId,cardFor,tone,han}
});
