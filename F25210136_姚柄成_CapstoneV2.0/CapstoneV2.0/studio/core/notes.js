/* Bounded observations for informal messages. The check describes why a phrase
   matters. It never grades a student's personality or decides HSK proficiency. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.SentenceDesk=f()})(globalThis,function(){
'use strict';
const plans={
 book:{title:'还书时间',en:'Returning a book',skill:'reply',who:'阿宁',scene:0,lines:['那本书我明天下午上课要用。','你什么时候能还给我？'],english:['I need the book for class tomorrow afternoon.','When can you return it?'],proof:'什么时候',lead:'阿宁什么时候能拿到书？',cue:'把你能做到的时间写进去。如果来不及，也可以跟阿宁商量。',vars:['哪天、几点，或者哪件事之前？','阿宁明天下午要用这本书。你什么时候能给她？','如果你明天不去学校，怎么把书送到阿宁手里？']},
 milk:{title:'安慰朋友',en:'A quiet evening',skill:'care',who:'林舟',scene:2,lines:['没过。','我今晚不太想说话。','你们不用特意来看我。'],english:['I didn’t pass.','I don’t feel like talking tonight.','Please don’t make a special trip to see me.'],proof:'不太想说话',lead:'林舟说今晚不太想说话。',cue:'他今晚不太想说话。你会给他留一句什么话？',vars:['他现在想把事情讲清楚，还是想安静一会儿？','“等你想说的时候”把决定留给了谁？','一句“我在”也可以。你还会做一件什么小事？']},
 home:{title:'故乡的小事',en:'A detail from home',skill:'detail',who:'王维',scene:3,lines:['君自故乡来，应知故乡事。','来日绮窗前，寒梅著花未？'],english:['You have come from home. You must know the news.','When you left, were the plum blossoms by the carved window out yet?'],proof:'寒梅著花未',lead:'王维只问了窗前那株梅花。',cue:'如果有人刚从你的家乡来，你最想问他哪件小事？',vars:['那件小事发生在什么地方？','把“我很想家”写成一个只有家乡人才能答的问题。','你问的是对方动身那天的事，还是今天的事？']},
 shift:{title:'商量时间',en:'Making plans',skill:'appointment',who:'阿宁',scene:1,lines:['我周五要上班，周六也走不开。','周日去花店行吗？'],english:['I work on Friday and I’m busy on Saturday too.','Can we go to the florist on Sunday?'],proof:'周日',lead:'她周五、周六都没空。',cue:'周日有空吗？如果不行，可以提另一个时间。',vars:['把没空的两天划掉，还剩哪一天？','“也走不开”的“也”在说第二个不方便的时间。','你能不能用“要不”提议一个双方都方便的时间？']}
};
function observe(key,text){
 const s=String(text).normalize('NFKC').replace(/\s+/g,''),cfg=plans[key]||plans.book;
 const base={label:'原消息',cue:cfg.cue,proof:cfg.proof,kind:'open',mark:'',reply:''};
 const out=(cue,proof=cfg.proof,mark='',reply='',kind='open')=>({...base,cue,proof,mark,reply,kind});
 if(!s)return base;
 if(!/[\u3400-\u9fff]/.test(s))return out('可以用中文写一句，拼音和英文可以在词典里查。');
 if(key==='milk'){
  const respect=s.match(/不用回|不必回|不急着回|不[用必]说|等你想|想说的?时候|不打扰|早点休息|好好休息|需要我|愿意再|不想说|不聊|陪你|在呢|我在(?:[。!，,~]|$)|没关系|明天再聊|我懂|随时找/);
  if(/(?<!不)(?:必须|一定要)|马上告诉|快点说|现在就去|现在过去|我非得|到底怎么|一定得|怎么又|赶紧振作|必须振作|没什么大不了/.test(s))return out('这句话可能让林舟觉得现在就得开口。能不能让他自己决定什么时候聊？','不太想说话','','','revise');
  if(respect){
   const word=respect[0].replace(/[。!，,~]$/,'');
   const tip=/明天再聊|不用回|不必回|不急着回/.test(word)?'他今晚就不用急着回你了。':/休息|不打扰|不聊/.test(word)?'他可以安心休息了。':/想说|愿意再/.test(word)?'什么时候开口，林舟可以自己决定。':'林舟会知道，想找人说话时可以找你。';
   return out('你说“'+word+'”，'+tip,'不太想说话',word,'','noticed')
  }
  if(/豆浆|牛奶|早饭|早餐|早上|帮你|陪你|一起走|放门口/.test(s))return out('你想到了一件可以为他做的小事。要是他今晚不想见人，你会怎么安排？','不用特意来看我');
  return out(cfg.cue)
 }
 if(key==='home'){
  const detail=s.match(/[\u3400-\u9fff]{0,5}(?:窗前|门口|巷口|楼下|树|店|路口|车站|学校|院子|桥|花|饭|菜|面馆|河|屋|猫|狗|杯子|书摊|早点|摊|操场|海边|灯|奶奶|妈妈|爸爸|外婆|屋顶|果子)/);
  if(detail&&/[?吗呢没未]|还在|还开|还会|有没有|怎么样|是否/.test(s))return out('“'+detail[0]+'”让人看见了你惦记的地方或人。把“今天”换成“你走那天”，答案可能一样吗？',cfg.proof,detail[0],'','noticed');
  if(detail)return out('“'+detail[0]+'”已经很具体了。你最想知道它现在怎么样？');
  return out(cfg.cue)
 }
 if(key==='shift'){
  const no=/不行|不能|不了|没时间|没空|有事|不方便|走不开|不可以/.test(s);
  if(/(?:改|要不|那就|换到|我们|咱们)?(?:周[五六]|星期[五六])(?:一起|去|可以|行吗|怎么样|有空|来|吧|见)/.test(s)&&!/也?没空|不行|不方便|都走不开/.test(s))return out('阿宁周五要上班，周六也走不开。还有其他时间吗？','周六也走不开','','','revise');
  if(no&&/(?:要不|换到|那就|改到|不如).{0,4}(?:周[一二三四]|星期[一二三四]|下周|下星期)/.test(s))return out('你说明了周日不方便，还给了阿宁另一个选择。','周日','','我看看那天的安排，再告诉你。','noticed');
  if(!no&&/可以|^好[。!呀啊的,~]*$|^行[。!呀啊的,~]*$|没问题|好呀|周日|星期天|星期日|有空/.test(s))return out('你们约在了周日。','周日','',/点|:\d\d|中午|早上|傍晚/.test(s)?'好，到时候见！':'好啊，周日几点见？','noticed');
  if(/周[五六]|星期[五六]/.test(s)&&!no)return out('她这两天都有事。能再换个时间吗？','周六也走不开','','','revise');
  if(no)return out('拒绝也可以。接着约一个方便的时间，或者说好什么时候再联系。');
  return base
 }
 // A time mentioned only in the quoted question or explicitly ruled out is not a promise.
 const chunks=s.split(/[。!?,;，；、\n]|可是|不过|改成|但是|要不/).filter(Boolean);
 const deadline=/(?:今天|今晚|今早|今儿|明早|明天早上|明天一早|明天上午|明天中午|午饭前|午休前|上课前|课前|上课以前|中午之前|下午上课前|明天上课前|明天第一节课前|回到?宿舍[之以]后|回家[之以]后|一会儿|待会儿?|等一下|等会儿?|马上|这就|现在|下课后|放学后|明天|后天|明晚|明天下午|星期[一二三四五六天日]|周[一二三四五六日天]|(?:早上|上午|下午|晚上)?[0-9一二三四五六七八九十两]{1,3}(?:点半?|:\d{2}))/;
 const times=chunks.flatMap(part=>{const match=part.match(deadline);if(!match)return [];
 const no=/来不及|不行|不能|没时间|还不了|给不了|不可以|去不了|没空|不方便|恐怕不|还不成|不去|不还|不可以|没办法|不在|不[能会]去|没法|带不了|不想|有事|有课|要考试|赶不及|腾不出|没带|很忙|太忙|不得空|不一定|没办法|得开会|还得开会|赶车|不太方便|太晚了/.test(part);
 const late=/后天|明晚|明天晚上|明天(?:下午)?课后|明天(?:下午)?下课后|明天(?:下午[三四五六七八九3-9]|(?:1[5-9]|2[0-3])(?:点|:))|明天.*(?:下课后|放学后|课后|上完课)/.test(part);
 const precise=/上课前|上午|中午|今天|今晚|早|现在|马上|之前|课前|午休前|这就|一会|待会|等会|点|:\d{2}|放学后|回到?宿舍[之以]后|回家[之以]后/.test(part);
 const offer=/还给|归还|还你|给你|送|拿|带|放|交|还书|还$|见|可以吗|行吗/.test(part);
 return [{part,no,late,precise,offer,time:part.match(/明天(?:上午|中午|早上|一早|上课前|下午上课前|下午|晚上)|(?:明天)?下午上课前|今天(?:早上|上午|中午|下午|晚上)|后天/)?.[0]||match[0]}]});
 const c=times.filter(t=>!t.no).at(-1),refuse=/没办法|赶不及|还不了|不方便|没时间|来不及|不行|没空|去不了|不能还|给不了|带不了|不可以|有事|没带|很忙|太忙|有课|去不了/.test(s);
 if(/已经.{0,6}(?:给|还|放|交)|刚(?:才)?还了|我还了|还给你了|放在.{1,9}了/.test(s)&&!/(没|不)还/.test(s))return out('书已经还了，阿宁不用再等了。','明天下午上课要用','','好，我去找找。','noticed');
 if(!c&&refuse)return out('你已经说明不方便。还有别的办法让阿宁上课前拿到书吗？','明天下午上课要用','','那我可以去哪儿拿？');
 if(!c)return out('阿宁明天下午要用书。你什么时候能把书给她？',cfg.proof,'','大概什么时候呢？','revise');
 const tail=s.slice(s.lastIndexOf(c.part)+c.part.length);
 if(!c.offer&&/^[,，、]\s*(?:我|我也|还是|恐怕|可能|也|那时|那个时候)*(?:来不及|不方便|不行|不能|还不了|没时间|有事|有课|没空|太忙|去不了|没法)/.test(tail))return out('你提到的时间不方便。还有别的办法让阿宁上课前拿到书吗？','明天下午上课要用');
 if(!c.offer&&/^[,，、](?:我|我会|我再|到时候)?(?:给你)?(?:打电话|发消息|回复|说一声|再说|联系)/.test(tail))return out('这是联系阿宁的时间。她什么时候能拿到书？',cfg.proof,c.time);
 if(c.late)return out('这个时间可能已经下课了。能在上课前给她，或者托同学带去吗？','明天下午上课要用',c.time,'我上课前就要用，能早一点吗？','revise');
 if(!c.precise)return out('你说“'+c.time+'”。阿宁上课前能拿到书吗？','明天下午上课要用',c.time,'上课以前可以吗？');
 if(/给你(?:打|发|买|做|说|写|找|问|回)|打电话|发消息|跟你说|给你回复|告诉你|再商量|再看看|再看吧|等通知|明天再说/.test(c.part)&&!/(还书|给你书|还给|把书|书放|交给)/.test(c.part))return out('你说的是联系阿宁的时间。她什么时候能拿到书？',cfg.proof,c.time);
 if(/还没|没有还|没还|不知|不确定|什么时候|你几时|你何时|不知道|借给我|别还给我/.test(c.part)&&!/(我|就|能|会|去)(还你|给你|归还|还给|还书)/.test(c.part))return out('你提到了“'+c.time+'”。还书的时间定下来了吗？',cfg.proof,c.time);
 if(!c.offer&&!/还给你|能还|交给你|拿给你|放在你|给你带/.test(s)&&!/^(?:我|那就|可以|行|好|就)?(?:今天|明天|今早|明早|明天一早|今晚|上午|中午|下午|晚上|早上|午饭前|[上下]课前|现在|马上|一会儿|待会儿|[一二三四五六七八九十两0-9]{1,3}(?:点半?|:\d\d))+(?:可以吗?|行吗|吧|好[么吗]?|能|见|左右)?$/.test(c.part))return out('你提到了时间。它指的是还书的时间吗？',cfg.proof,c.time);
 return out('“'+c.time+'”让阿宁知道了什么时候能拿书。',cfg.proof,c.time,'好，那就说好了，谢谢你！','noticed')
}
// A word-level edit view uses only the learner's own strings.
function compare(a,b){
 const x=Array.from(a),y=Array.from(b);
 if(x.length*y.length>140000)return [[{value:a,keep:false}],[{value:b,keep:false}]];
 const m=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
 for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)m[i][j]=x[i]===y[j]?1+m[i+1][j+1]:Math.max(m[i][j+1],m[i+1][j]);
 const a1=[],a2=[];let i=0,j=0;const put=(arr,value,keep)=>{if(arr.at(-1)?.keep===keep)arr.at(-1).value+=value;else arr.push({value,keep})};
 while(i<x.length||j<y.length){
  if(x[i]===y[j]){put(a1,x[i++],true);put(a2,y[j++],true)}
  else if(j===y.length||i<x.length&&m[i+1][j]>=m[i][j+1])put(a1,x[i++],false);
  else put(a2,y[j++],false)
 }
 return [a1,a2]
}
return {plans,observe,compare}
});
