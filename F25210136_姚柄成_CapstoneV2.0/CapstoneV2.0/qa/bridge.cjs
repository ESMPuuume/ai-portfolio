const {launch,assert}=require('./base.cjs');
(async()=>{
 const {p,click:c,open,wait,fill,shot,text,load,save,el,run,end}=await launch();
 await open();await c('doorStart');await fill('myReply','我没还书。');await c('noteWord');await c('sense:0');await c('sense:1');await c('back');await c('noteGuide');await c('noteAI');await fill('myReply','我还没还书，明天上午就还给你。');await c('noteSend');
 await c('drill:return');await c('trialPick:1');await shot('transfer');await c('checkTrial');await shot('green');
 assert.match(await text('.drillPage'),/独立答对/);await c('recheck:return');await c('trainClue');await c('trialPick:0');await c('checkTrial');assert.match(await text('.drillPage'),/提示后答对/);
 await c('go:river:return');await shot('river');await c('reviewLater:return');await c('guideHere');await shot('tutor');
 await c('go:games');const f=p.frameLocator('#qcFrame');
 const act=async line=>{for(const k of line.split(' '))await c(k,0,f)};
 await act('shopMenu counter stemTake:W stemTake:W stemTake:W stemTake:R stemTake:R stemGo');await shot('wrongFlowers');
 console.log('flower',await text('#hallPulse'));await c('go:river');await shot('flowerTrail');
 const s=await save(),g=s.campus.events.at(-1);console.log('event',g);assert.equal(g.out,'miss');assert.equal(g.k,'direction');assert.equal(s.campus.game.counter.row.length,5);
 await c('readTrail:direction');await c('drill:direction');await shot('transferFl');await c('trialPick:1');await c('checkTrial');await shot('flowerResult');
 await c('go:home');await c('forgetRecent:0');await c('undoRecent');const before=await save();
 await c('go:review:history');await c('clearRecent');await c('forgetRecent:all');const empty=await save();assert.equal(empty.last,null);assert.equal(empty.history.length,0);await c('undoRecent');
 const old=await save();assert.equal(old.history.length,before.history.length);assert.equal(old.campus.talks.book.sent,'我还没还书，明天上午就还给你。');
 const min=await save('min');assert(!JSON.stringify(min).includes('我没还书'));assert.equal(min.campus.game,null);await load(old);await c('resume');await wait(560);await shot('restoredShop');
 await end();console.log('PASS: independent & guided attempts, context transfer, counter -> points, game archive round trip, remove/clear/undo, compact privacy.')
})().catch(e=>{console.error(e.stack?.slice(0,1050));process.exit(1)});
