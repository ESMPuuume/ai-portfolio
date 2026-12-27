const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,open,click,shot,wait,run,text,save,load,fill,value,el,end}=await launch();
 await open();await click('doorStart');await shot('book');
 await fill('myReply','我没还书。'); await click('noteWord');await shot('lens'); await click('sense:0');await shot('lens0');await click('sense:1');await click('back');
 assert.equal(await value('#myReply'),'我没还书。');
 await click('noteGuide');await shot('hint');
 await fill('myReply','我还没还书，明天上午就还给你。');await shot('revise');await click('noteSend');await shot('sent');
 await run('go:lens:book');await shot('picture');await run('go:lens:jade');await shot('jade');await run('go:noteRoom:milk');await fill('myReply','好，今晚不聊。明天我给你带杯热豆浆。你不用回，早点睡。');await click('noteGuide');await shot('milk');
 await click('theme');await run('go:noteRoom:home');await fill('myReply','我很想家。');await click('noteSave');await fill('myReply','楼下那家花店还在吗？\n你去那天，柜台上那只缺了口的蓝杯子里插着什么花？');await click('noteGuide');await shot('poem');await click('go:home');await shot('personal');
 const prof=await save();assert.equal(prof.campus.talks.book.sent,'我还没还书，明天上午就还给你。');await load(prof);await click('resume');await shot('restored');
 await end();console.log('Own text retained, two senses, revision, role play, essay and archive roundtrip passed.')
})().catch(err=>{console.error(err.stack?.slice(0,900));process.exit(1)});
