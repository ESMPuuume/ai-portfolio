'use strict';
// The examples in this file are test fixtures, never loaded as study activity.
const A=require('node:assert/strict'),T=require('../studio/core/teaching'),N=require('../studio/core/notes'),L=require('../studio/core/coach'),R=require('../studio/core/reading'),read=require('../studio/core/archive'),D=require('../studio/core/diagnose'),C=require('../studio/data/curriculum.json'),B=require('../studio/core/cases'),book=require('../studio/library/lessons.cjs');
const plan=n=>console.log('PASS',n);
for(const [s,q,ans] of [['我还没还书。','第一个还怎么读','hái'],['我还没还书。','第二个还怎么读','huán'],['我还没还书。','最后一个还读几声','huán'],['我给爸爸买了茶，还给妈妈买了花。','还怎么读','hái'],['相册还给阿宁。','还怎么读','huán'],['我得跑得快一点。','第一个得怎么读','děi'],['我得跑得快一点。','第二个得怎么读','de'],['雨停了，我来还伞。','还念什么，怎么读','huán']]) A(R.pronounce(q,s)?.answer?.includes(ans),s+q+' '+JSON.stringify(R.pronounce(q,s))?.slice(0,120));
for(const q of ['还怎么读','第三个还怎么读'])A(R.pronounce(q,'我还没还书。')?.hint.includes('2 个'));
A(R.tokenize('会议提前了。').map(t=>t.w).includes('会议'));
plan('Mandarin reading, second/last occurrence, contextual 还 and 得, ambiguity and missing index.');
for(const s of ['周六我也来不了','周六我没有时间。','明天我有课。','周六晚上我得加班。','周五晚上去不了。','明天太忙了。'])A.equal(T.timeOf(s),'',s);
for(const [s,t] of [['我今天很忙，明天下午可以吗？','明天下午'],['周六不可以，星期日上午没问题。','星期日上午'],['换到周六吧，我周五不行。','周六']])A(T.timeOf(s).includes(t));
for(const s of ['今天我没空。','今天很忙。','明天还不了。','我没有还书。','今天我给你打电话。','明天上午，给你打电话。','到明天下午我才下课。','明天我没空，后天给你。','明天下午五点还。','明天有考试。','明天上午，还是来不及。','明天上午我给你买份早饭。','我今天去打球。']) A.notEqual(N.observe('book',s).kind,'noticed',s);
for(const s of ['明天上午就还给你。','今天很忙，明天上午我给你。','今天下午我拿给你。','上课前还给你。','明天上午十点。','我还没还书，明天上午就还给你。','我放在你桌上了。']) A.equal(N.observe('book',s).kind,'noticed',s);
A.equal(N.observe('book','我没还书。').kind,'revise');
A.equal(N.observe('shift','你周六可以吗？').kind,'revise');
A.equal(N.observe('shift','周日不行，要不下周一？').kind,'noticed');
A.equal(N.observe('milk','现在就去找你，你必须说清楚。').kind,'revise');
A.equal(N.observe('milk','不用回我。等你想说的时候，我在。').kind,'noticed');
A.equal(N.observe('home','你走那天，巷口的面馆还开着吗？').kind,'noticed');
A.notEqual(N.observe('home','我很想家。').kind,'noticed');
for(const [a,b]of [['未写',''],['我没还书。','我还没还书，明天上午就还给你。'],['安 🌻','小安 🌻'],['a'.repeat(500),'甲'.repeat(600)]]){let d=N.compare(a,b);A.deepEqual(d.map(row=>row.map(t=>t.value).join('')),[a,b])}
plan('Negative dates, activity versus promise, consultation, empathy, detail and lossless revision view.');
for(const s of ['从40%上升到65%，提高了25%。','从40%提高到65%，提高了25个百分比。','从40%降到20%，增长了20个百分点。','从0%增至15%，增长了15%。','从60%减少到50%，下降了10%。'])A(T.articleCheck(s,'chart').some(x=>x.k==='W01'),s);
for(const s of ['从40%增长到65%，提高了25个百分点。','从40%上升到65%，增长了62.5%。','从0%增至15%，增长了15个百分点。','从60%下降到50%，下降了10个百分点。','从50%下降到25%，下降了50%。'])A(!T.articleCheck(s,'chart').some(x=>x.k==='W01'),s);
plan('Chart direction, percentage, percentage points and undefined zero-base relative change.');
A.equal(Object.keys(B.byId).length,76);A.equal(Object.keys(B.bySkill).length,22);
A.equal(new Set(Object.values(B.byId).map(t=>t.s)).size,76);
for(const [k,items]of Object.entries(B.bySkill)){
 A(items.length>=3,k);A(new Set(items.map(t=>t.right)).size>1,k);
 for(const q of items){A(q.why&&q.ask&&q.s&&q.clue&&q.link);A(q.answers[q.right]);A.equal(q.answers.length,new Set(q.answers).size);A(q.answers.length<=3);A(L.idOK(q.id));A.equal(B.byId[q.id],q)}
}
for(const [i,group] of book.questions[3].entries()){A.equal(group.length,5);A.equal(group.map(x=>x[3]).join(''),['山伞声还灯','风借三轻还'][i])}
for(const [i,g]of book.questions[4].entries()){
 const answers=g.rows.map(x=>x[2]);A.equal(answers.join(''),['FEBCA','FDABE'][i]);A.equal(g.words.length,6);A.equal(new Set(answers.concat(g.unused[0])).size,6);
 for(const r of g.rows){A(r[4]&&r[3]);for(const w of g.words)A(D.inspect({why:r[4],word:g.words[r[2].charCodeAt(0)-65],skill:'delay'},w,false).explain)}
}
for(const [a,k] of [['身','finals'],['生','pairs']])A.equal(D.inspect({word:'声',skill:'pairs',why:'声音'},a,true).skill,k);
for(const k of C.levels)for(const section of ['vocabulary','read','gaps','listen']){
 const tasks=T.group(k,section);A(tasks.length>=3);A.equal(new Set(tasks.map(x=>x.id)).size,tasks.length);
 for(const t of tasks){A.equal(t.id,T.catalog[t.id].id);A(t.choices[t.ans]&&t.why&&t.tip)}
}
plan('76 unique transfer prompts across 22 skills, 20 original HSK-format items, 7 practice bands. Checks for answer keys and references, not official alignment or learning outcomes.');
const profile=L.fresh(),at=Date.now();
const evt=(n,ok,hint=false)=>L.answer(profile,{k:'C07',q:'book.'+n,src:'练习',text:'我还没还书。',at:at+100*n},ok,{hint}).out;
A.equal(evt(1,false),'miss');A.equal(evt(1,true),'fix');A.equal(evt(2,true,true),'guided');A.equal(evt(2,true),'repeat');A.equal(evt(3,true),'solo');
A.equal(L.profile(profile,'C07').independent,1);A.equal(evt(4,true),'solo');A.equal(L.profile(profile,'C07').stage,'later');A(L.profile(profile,'C07',at+2*86400000).rank>50);
A.equal(evt(5,false),'miss');A.equal(L.profile(profile,'C07').independent,0);
profile.name='练习甲';profile.material='不应在精简进度出现';profile.campus.talks.book={draft:'不应在档案中',base:'',sent:'',note:'',done:false,help:false,changes:[]};
const plain=L.serialize(profile),secure=L.serialize(profile,true);A(!secure.includes('不应')&&!secure.includes('练习甲')&&!secure.includes('我还没还书'));
A.deepEqual(read(plain),profile);A.equal(read(secure).events.length,profile.events.length);
const old=JSON.parse(plain);delete old.campus;A.deepEqual(read(JSON.stringify(old)).campus,L.campus());
for(const edit of [p=>p.format='v99',p=>p.campus.night='off',p=>p.campus.talks.book.help='true',p=>p.name='a'.repeat(1000),p=>p.campus.sheets.poor={},p=>p.history=[{page:'reset'}],p=>p.campus.game={ver:0},p=>p.campus.events.push({k:'bad'}),p=>p.progress={constructor:9}]){
 const z=JSON.parse(plain);edit(z);A.throws(()=>read(JSON.stringify(z)))
}
A.throws(()=>read('xx'));A.throws(()=>read('x'.repeat(3600001)));
plan('First answer, guided, correction, repeat, delayed recall and reset after a new miss. Full, reduced and v2.0-compatible profiles. Broken, oversized or invalid records rejected.');

// Check the actual learner's constraints, then change a single condition.
for(const [type,said,done,expect,exclude] of [
 ['cinema','周五我有课，周六也没空。',false,/哪天/,/就周六/],
 ['cinema','周五我有课，要不周六晚上去？',true,/周六晚上/,/哪天/],
 ['cinema','这周五要上课，下周五可以吗？',true,/下周五/,/哪天/],
 ['library','我明天来还《家》可以吗？',true,/明天还《家》/,/周[一二三四五六日]/],
 ['library','明天还不了。',false,/续借/,/明天还这本/],
 ['library','我明天不能还书，后天可以吗？',true,/后天还/,/明天还/],
 ['library','我现在还没看完。',false,/续借/,/您想还/],
 ['library','能续借一周吗？',true,/续借一周/,/还书时间/],
 ['library','这本书可以借几天？',true,/帮您查/,/可以借七天/],
 ['food','我要两碗牛肉面，不要放辣椒。',true,/两碗牛肉面，不要放辣椒/,/多放/],
 ['food','我要一碗凉面。凉面不要了，换一份米饭。',false,/一份米饭/,/凉面|不要了/],
 ['food','我要一碗汤，少放盐。',true,/一碗汤，少放盐/,/多放/]
]){
 const result=T.dialogueTurn({type,messages:[]},said);
 A.equal(result.done,done,said);A.match(result.reply,expect,said);A.doesNotMatch(result.reply,exclude,said);
 if(!done)A.equal(result.praise,'');
}
console.log('PASS: 12 affirmative/negative, rescheduling, returning a book, renewal and food-order checks.');
