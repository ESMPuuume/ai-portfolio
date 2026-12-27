/* Controlled contrast. Only safe slots are transferred, never a person's name or
   the whole private sentence. Both directions must pass a semantic sanity check. */
(function(root,build){
 if(typeof module==='object'&&module.exports)module.exports=build(require('./lesson.js'),require('./compare.js'));
 else root.makeVariation=build
})(globalThis,function(Z,M){
'use strict';
const {norm,timeTokens,when,num}=Z;
const n='[零一二两三四五六七八九十〇0-9]{1,3}';
const frames=[
 ['上课','我们','上课','到教室','上课'],
 ['开课','我们','开课','到教室','开课'],
 ['开演','演出','开演','入场','开演'],
 ['开场','电影','开场','入场','开场'],
 ['放映','电影','放映','入场','放映'],
 ['开会','我们','开会','到场','开会'],
 ['开讲','讲座','开讲','签到','开讲'],
 ['发车','校车','发车','候车','发车'],
 ['出发','校车','出发','到场','出发'],
 ['开始','活动','开始','签到','开始']
];
function make(s,raw,reply){
 const source=norm(s),tag=M.infer(source),a=norm(reply);
 if(!['Y','N'].includes(raw?.state)||!reply||source.length>80||/[?]|至少.+最多|最多.+至少|不提前|约|假如|可能|暂定|原计划.+原定|原定.+不变/.test(source))return null;
 if((tag==='C01'||tag==='C02')&&/提前/.test(source)){
  const clock=timeTokens(source);
  const m=source.match(new RegExp('提前(?:了)?('+n+'分钟|半个?小时|一刻钟)'));
  const f=frames.find(t=>source.includes(t[0]));
  if(clock.length!==1||clock[0].invalid||!m||!f||!a.includes(f[2]))return null;
  const [name,attendee,action,arrive]=f;
  const dur=m[1],minutes=dur==='一刻钟'?15:dur.includes('半')?30:num(dur.slice(0,-2));
  const time=clock[0].raw;
  if(!(minutes>=1&&minutes<60)||clock[0].time<minutes||!/^(?:(?:早上|上午|中午|下午|晚上|凌晨|傍晚|清晨|早晨)?[零一二两三四五六七八九十0-9〇:分点时半刻整钟]+)$/u.test(time))return null;
  const before=when(clock[0].time)+action,early=when(clock[0].time-minutes)+action;
  const unchanged=M.check(source,before).state==='Y'&&M.check(source,early).state==='N';
  const moved=M.check(source,before).state==='N'&&M.check(source,early).state==='Y';
  if(!unchanged&&!moved)return null;
  const draft=unchanged?(attendee==='我们'?action+'时间原来是'+time:attendee+'原定'+time+action)+'，现在提前了'+dur+'。':attendee+time+action+'，请提前'+dur+arrive+'。';
  if(M.check(draft,before).state!==(moved?'Y':'N')||M.check(draft,early).state!==(moved?'N':'Y'))return null;
  return {text:draft,title:'换一句 · '+name,topic:'时间'}
 }
 if(tag==='C03'){
  const m=source.match(/(?:原定|原来)在([东西南北]门)见[,。]?(?:现在)?改(?:在|到)([东西南北]门)见/);
  if(m&&m[1]!==m[2]&&a.includes('见')){
    const draft='原来在'+m[2]+'见，改在'+m[1]+'见。';
    if(M.check(draft,a).state!=='?'&&M.check(draft,a).state!==raw.state)return {text:draft,title:'换一句 · 校门',topic:'地点'}
  }
 }
 if(tag==='C05'){
   const m=source.match(new RegExp('每组(最多|至少)('+n+')(?:个)?人'));
   if(m&&num(m[2])>0){
     const draft='每组'+(m[1]==='最多'?'至少':'最多')+m[2]+'人。';
     if(M.check(draft,a).state!=='?')return {text:draft,title:'换一句 · 分组',topic:'数量'}
   }
 }
 return null;
}
function limitExplanation(raw){
 const s=norm(raw),amount='('+n+')',m=s.match(new RegExp('^(?:一共|总共|这次|活动|现场|现场只|报名|这个班|名额|每组|限额|只|可|能|收|招|只收|只招|录取|现招|每次|团队|班级|人数|限制|组里|小组|座位|一组|一共收|本次|本次活动|报名人数|活动人数|这次活动|总共收|名额为|名额是){0,3}(?:(最多|至多|不超过|至少|最少)(?:招|收|要|来|可收|是|有|限)?|(?:限|上限|上限为|上限是|仅限|最多收))?'+amount+'(?:位|名|个)?人(封顶|为限|为上限|起步|起)?[,。]第'+amount+'(?:个|位|名)人?(?:还|也|现在|到底|就|能|可以|可|允许|不|行|去|进|了|来|参加|报名|进入|加入|吗|么|呢|算|入场|够|超|能否|有|没|名额|行不行){1,11}[?。]?$'));
 if(!m||(!m[1]&&!m[3]&&!/限/.test(s))||/至少|最少|起步|人起/.test(s))return '';
 const max=num(m[2]),index=num(m[4]);
 if(!(max>0&&index>0))return '';
 return ''+(m[3]==='封顶'?'“封顶”就是“最多”。':'')+m[2]+'人是上限，第'+m[4]+'个人'+(index>max?'超过了这个数。':'还在这个数以内。')+'其他入场条件要看原通知。'
}
return {make,limitExplanation};
});
