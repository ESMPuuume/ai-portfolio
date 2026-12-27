// Editable course annotations. Each label refers to a specific use in the example.
// CC-CEDICT glosses stay separate from authored content and from pronunciation in context.
const senses21 = {
 '得':[
 [333,'de','助词','放在动词后，接着说动作做得怎么样。','跑得快 写得好 说得清楚','她唱得真好。','links a verb to its complement'],
 [583,'dé','动词','得到，获得。','得分 得奖 得第一名','这次比赛他得了第一名。','to get or win'],
 [587,'děi','能愿动词','需要，必须。','得走 得早起 得带伞','明天有早课，我得早点睡。','to have to']],
 '只':[[287,'zhī','量词','常用来数动物。','一只猫 两只鸟 三只小狗','树上有一只鸟。','a measure word for animals'],[975,'zhǐ','副词','限定范围或数量。','只想 只剩 只买一个','我今天只买了一支笔。','only']],
 '会':[[82,'huì','能愿动词','学过，知道怎么做。','会游泳 会开车 会说汉语','小林会游泳。','can · know how to','本领'],[82,'huì','能愿动词','表示说话人对将来情况的判断。','会下雨 会迟到 会好起来','天阴了，下午可能会下雨。','will · likely to','推测'],[683,'huì','名词','一次聚会或会议。','开会 散会 运动会','下午有个会。','a meeting']],
 '长':[[314,'cháng','形容词','两头之间的距离大，或经历的时间久。','长路 长假 时间长','这条路很长。','long'],[968,'zhǎng','动词','生长，变大。','长大 长高 长叶子','那棵树又长高了。','to grow']],
 '地':[[332,'de','助词','连接修饰语和后面的动作。','轻轻地走 认真地听','请慢慢地读。','marks an adverbial'],[589,'dì','名词','地面。','地上 地板 扫地','球掉到地上了。','ground']],
 '着':[[490,'zhe','助词','表示动作或状态一直持续。','开着 坐着 看着','门开着，请进。','marks an ongoing state'],[1924,'zháo','动词（作补语）','跟在动词后，表示有了结果。','睡着 找着 买着','孩子终于睡着了。','achieve the intended result']],
 '过':[[347,'guò','动词','从一边到另一边。','过桥 过河 过马路','过了桥就到了。','to cross'],[351,'guo','助词','表示曾经有这样的经历。','去过 见过 吃过','我去过南昌。','have done before']],
 '行':[[908,'xíng','动词','可以，办得到。','也行 不行 行不行','下午见面，行吗？','okay · doable'],[2467,'háng','量词','用来数成排的文字或事物。','一行字 两行树 第三行','请读第三行。','a line or row']],
 '才':[[544,'cái','副词','事情发生需要满足某个条件。','才能 才可以 才会','只有买了票，才能进去。','only then'],[2083,'cái','名词','人的本领。','才华 口才 才能','她很有口才。','talent']],
 '还':[[67,'hái','副词','情况仍然如此，也可再加一项。','还没 还在 还有','他还在教室。','still · also'],[678,'huán','动词','把借来的东西交回去。','还书 还钱 还伞','明天我还你雨伞。','give back']],
 '花':[[0,'huā','名词','玫瑰、菊花、向日葵都是花。','一枝花 一束花 花店','她买了一束玫瑰花。','flower'],[0,'huā','动词','用掉时间或钱。','花钱 花时间 花精力','我花了十块钱买这束花。','spend']],
 '给':[[61,'gěi','动词','把东西交给别人。','给你 给我 给他','把票给我。','give'],[0,'gěi','介词','引出动作的对象或受益人。','给妈妈买 给朋友写信','她给我买了一杯热豆浆。','to · for']],
 '碗':[[0,'wǎn','名词','用来盛饭、盛汤的器具。','饭碗 汤碗 洗碗','吃完饭，我去洗碗。','bowl'],[0,'wǎn','量词','用碗来表示食物的数量。','一碗饭 两碗汤 一碗面','我喝了两碗汤。','a bowl of']],
 '还是':[[0,'hái shi','连词','在问句里列出几种可能，请对方选择。','今天还是明天 茶还是水','你喝茶还是喝水？','or (in a question)'],[0,'hái shi','副词','情况没有改变。','还是一样 还是不懂','上次咱们坐在窗边，今天还是坐那儿吧。','still']]
};
const wordFacts21=Object.fromEntries(`
图书馆|名词|去图书馆 图书馆门口 学校图书馆
银行|名词|去银行 银行卡 银行账户|可以存钱、取钱、转账的机构。|今天下午我去银行取钱。|bank
会议|名词|参加会议 会议室 会议时间|人们在一起讨论或决定事情的活动。|下午的会议改到明天了。|meeting
星期|名词|上个星期 下星期 星期天|从星期一到星期日为一星期。|下星期我们去杭州。|week
时间|名词|有时间 花时间 约个时间
小时|量词|一小时 两个小时 半小时|计时单位，一小时等于六十分钟。|我每天看一个小时的书。|hour
半小时|数量短语|再等半小时 提前半小时|三十分钟。|会议推迟了半小时。|half an hour
一刻钟|数量短语|过一刻钟 等一刻钟
原定|动词|原定时间 原定计划
提前|动词|提前出发 提前半小时 提前到周一|把原来的时间往前移，或者比原定时间早。|原定九点的会议提前到八点半了。
推迟|动词|推迟出发 推迟半小时 推迟到周五
取消|动词|取消预约 取消比赛 取消订单
准时|形容词|准时到达 准时出发
迟到|动词|上课迟到 迟到十分钟
顺便|副词|顺便看看 顺便问一下
改天|副词|改天再来 改天再聊
电影|名词|看电影 电影票 拍电影
电影院|名词|去电影院 电影院门口
门口|名词|在门口 学校门口
地点|名词|集合地点 更换地点
明天|名词（时间）|明天早上 明天见
下午|名词（时间）|今天下午 下午三点
今天|名词（时间）|今天早上 今天晚上
昨天|名词（时间）|昨天中午 昨天晚上
现在|名词（时间）|从现在起 现在就去
周末|名词（时间）|这周末 周末见 周末有空|一星期的最后一两天，通常指星期六和星期日。|周末我们去公园吧。|weekend
公园|名词|逛公园 公园门口 去公园|供大家休息、散步、游玩的公共场所。|吃过饭，我们去公园走一走。|park
学生|名词|留学生 大学生 小学生
老师|名词|中文老师 问老师
朋友|名词|好朋友 交朋友 朋友之间
消息|名词|发消息 回消息 好消息
音乐|名词|听音乐 古典音乐
口语课|名词|上口语课 一节口语课
看起来|动词短语|看起来不错 看起来很忙
一碗|数词＋量词|一碗饭 一碗面 一碗汤
牛肉面|名词|一碗牛肉面 吃牛肉面
辣椒|名词|放辣椒 少放辣椒
教室|名词|进教室 教室门口
预约|动词|预约时间 预约挂号 提前预约
报名|动词|网上报名 报名参加 报名时间
参加|动词|参加活动 参加比赛 参加考试
复习|动词|复习课文 复习生词 考前复习
签到|动词|签到表 到场签到
见面|动词|见面时间 约好见面
出发|动词|准时出发 从学校出发
集合|动词|集合地点 到门口集合
开始|动词|开始上课 从头开始
书|名词|一本书 读书 书店
借|动词|向朋友借 借给朋友 借书|暂时拿别人的东西用，或把自己的东西交给别人用。|我向阿宁借了一本书。|borrow · lend
借书|动宾短语|去图书馆借书 借书证
借给|动词＋介词|借给我 借给同学
归还|动词|按时归还 归还图书
票|名词|一张票 买票 检票
买|动词|买东西 买票 买书
卖|动词|卖花 卖完 卖给|把东西交给别人，收取相应的钱。|街角的小店只卖鲜花。|sell
枝|量词|一枝花 两枝梅花|用来数带枝的花等。|这束花里有三枝红花。|a stem
束|量词|一束花 一束光|用来数捆在一起的东西，也可用于光等。|她买了一束花，里面有五枝玫瑰。|a bunch · a beam
茶|名词|一杯茶 喝茶 茶叶|用茶叶泡成的饮料。|他每天早上都喝一杯茶。|tea
水|名词|一杯水 喝水 开水|一种无色、无味的液体。|杯子里还有一点水。|water
苹果|名词|一个苹果 苹果树 苹果汁|一种常见的水果。|我想买两个苹果。|apple
雨伞|名词|一把雨伞 带雨伞
我|代词|我们 我的书 给我|说话的人指自己。|我叫小安。|I · me
你|代词|你好 你的书 给你|称对话的对方。|你今天有空吗？|you
已经|副词|已经到了 已经做完
没有|副词或动词|没有去 没有时间
不必|副词|不必等 不必担心
至少|副词|至少两个 至少一次
最多|副词|最多三人 最多五枝
必须|副词|必须参加 必须完成
只要|连词|只要…就… 只要有空
只有|连词|只有…才… 只有这样
需要|动词|需要帮助 需要时间|做一件事离不开某物或某个条件。|看完这本书需要三天。|need
允许|动词|允许进入 不允许拍照|同意别人做某件事。|图书馆里不允许大声说话。|allow
申请|动词|申请入学 申请签证|向有关的人或机构提出请求。|他申请了奖学金。|apply for
完成|动词|完成作业 完成任务|把一件事做完。|我按时完成了作业。|finish
讨论|动词|小组讨论 讨论问题|交换意见，研究一个问题。|我们讨论了下周的计划。|discuss
同意|动词|同意安排 同意参加|赞成别人的意见或做法。|他同意了我的建议。|agree
商量|动词|商量时间 和同学商量|为了解决问题，和别人交换意见。|我们商量一下周末去哪儿。|discuss
复印|动词|复印资料 复印件|用机器把文件照原样印出来。|这份表格请复印两份。|photocopy
次|量词|一次 两次 下次|数动作发生的次数。|我敲了三次门。|time · occurrence
遍|量词|一遍 读两遍 再说一遍|从头到尾算一次。|这篇文章我读了两遍。|one complete run
趟|量词|去一趟 跑两趟|用来数来往的次数。|我得去一趟医院。|a trip
份|量词|一份报纸 一份礼物|数整套的东西，也可以数饭菜等。|我要两份牛肉面。|a portion · copy
先|副词|先走 先说 先…再…|一件事情发生在另一件事前面。|我先做作业，再去吃饭。|first
再|副词|再说一遍 明天再来|这里表示将要重复一次。|这次没听清，请再说一遍。|again
又|副词|又来了 又一次|这里表示同样的事已经重复。|昨天刚下过雨，今天又下雨了。|again
`.trim().split('\n').map(s=>{const [w,pos,coll,g,ex,en]=s.split('|');return [w,{pos,coll,g,ex,en}]}));

const tokenParts21=(x,text)=>{
 const rows=senses21[x.w],facts=wordFacts21[x.w],right=text.slice(x.i+x.w.length),left=text.slice(0,x.i);
 if(rows){
   let n=rows.findIndex(r=>r[0]&&r[0]===x.id);
   if(x.w==='花')n=/^(了|费|钱|掉|时间|精力|[一二两三四五六七八九十\d]+(?:分|小时|个小时|块|元|天))/.test(right)?1:0;
   if(x.w==='给'&&/^(我|你|他|她|朋友|老师|同学|妈妈|爸爸).{0,3}(?:买|打电话|做|写|带|发|讲|看病)/.test(right))n=1;
   if(x.w==='会')n=/(?:开|散|个|次|大|班|运动|晚|晨|演唱|碰头|例|聚|舞)$/.test(left)||/^议/.test(right)||x.id===683?2:/^(?:下[雨雪]|迟到|生病|到达|出现|越来越|变|好起来|知道|忘|有|[再在去来])/.test(right)||/(?:[明昨今]天|也许|可能|大概|估计|一定|肯定|觉得|将|以后).{0,4}$/.test(left)?1:0;
   if(x.w==='碗')n=/[一两二三四五六七八九十几半\d]$/.test(left)?1:0;
   if(x.w==='还是')n=/(?:[?？]|呢|吗)|^(?:你|我|她|他)?(?:要|喝|去|吃)/.test(right)&&!/(?:你|他|我)$/.test(left)?0:1;
   return {...x,variants:rows,variant:n>=0?n:0,openSense:n<0}
 }
 return facts?{...x,...Object.fromEntries(Object.entries(facts).filter(([,v])=>v))}:x
};
function activeTerm21(x){
 if(!x||!x.variants)return x;
 const [id,p,pos,g,coll,ex,en]=x.variants[x.variant];
 return {...x,id,p,pos,g,coll,ex,en,contextId:x.contextId??x.id};
}
function meaningSheet(x){
 const multi=x.variants,other=x.entries||[],cls=x.tag==='auto'&&!wordFacts21[x.w]&&!multi;
 const h=x.id&&R.byId.get(x.id),single=Array.from(x.w).length===1;
 const k=validTopic(x.card)?x.card:'';
 const keyLine=x.coll?.split(' ').filter(Boolean).map(s=>'<b>'+esc(s)+'</b>').join('');
 const variants=multi?'<div class="senseTabs">'+multi.map(([id,p,pos,g,coll,ex,en,meaning],j)=>tap('usage:'+j,esc(p)+' <span>'+esc(meaning||pos)+'</span>',j===x.variant?'active':'','aria-pressed="'+(j===x.variant)+'"')).join('')+'</div>':'';
 const field21=(key,en,val)=>val?'<section class="glossField"><em>'+tr(key,en)+'</em><div>'+val+'</div></section>':'';
 const sample=x.ex?quoteMarker(x.ex,x.w):'';
 const full=x.w==='还'||x.w==='花'?item('BookImage',tr('图解','Illustrated'),'go:lens:'+(x.w==='花'?'flower':'return'),'green',17):'';
 const press=single?Object.keys(syllables).find(id=>syllables[id][0]===x.p)||'':({茶:'phrasetea',苹果:'phraseapple',包子:'phrasebun',喝茶:'phrasedrink',吃苹果:'phraseeat'})[x.w]||'';
 const raw=other.length?'<details class="cedictBox" '+(!(x.g||x.pos)?'open':'')+'><summary>CC-CEDICT · MDBG</summary>'+other.slice(0,7).map(r=>'<div class="dictSense"><b>'+esc(r.trad)+'</b><strong>'+esc(asPy(r.py))+'</strong><span>'+esc(english(r,5))+'</span></div>').join('')+'</details>':'';
 return `<div class="lexBody">${variants}
 <div class="lexHeading row"><b>${esc(x.w)}</b><span>${esc(x.p)}</span>${press?termSpeaker(press,x.p):''}${gap}
 ${h&&h.w===x.w&&h.level?'<small>HSK '+esc(h.level)+' · p. '+esc(h.page)+'</small>':cls?'<small>'+tr('自动注音','Auto pinyin')+'</small>':''}${full}</div>
 ${x.pos||x.g||x.ex?`<div class="usageDesk">
 <div>${field21(x.pos?.includes('短语')||x.pos?.includes('＋')?'结构':'词性','Usage',esc(x.pos))}
 ${field21(single?'字义':'词义','Meaning',esc(x.g))}
 ${field21('英文','English',esc(x.en))}</div>
 <div>${field21(single?'组词':'搭配','Common phrases',keyLine?'<div class="pairs21">'+keyLine+'</div>':'')}
 ${field21('例句','Example',sample?'<span class="sample21">'+sample+'</span>':'')}
 ${item('PencilLine',tr('造句','Write a sentence'),'dictWrite','green',17)}</div></div>`:raw?item('PencilLine',tr('造句','Write a sentence'),'dictWrite','green',17):'<p class="subcopy">'+tr('暂缺释义','No entry available')+'</p>'}
 ${raw}</div>`
}
on('usage',v=>{
 const w=U.picked;if(!w?.variants?.[+v])return;
 U.picked=activeTerm21({...w,variant:+v});const e=one('.lexBody');if(!e)return;
 e.outerHTML=meaningSheet(U.picked);animatePanel(one('.usageDesk'));one('.senseTabs .active')?.focus({preventScroll:true})
});
