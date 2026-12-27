'use strict';
const {launch,assert,fs}=require('./base.cjs');
(async()=>{
 const {p,browser,el,run,open,click,load,save,wait,shot,end}=await launch({size:[1366,725]});
 let step='';
 try{
 await open();await click('doorStart');await click('go:games');
 const f=p.frameLocator('#qcFrame'),act=async(s)=>{for(const k of s.split(' ')){step=k;await click(k,0,f)}};
 await act('storyMenu style:1 beginS dismiss taskGuide askWhy accept goPlace:book');await el('borrowRight',f).waitFor();await shot('storyA');
 await act('borrowWrong borrowRight goPlace:mail goPlace:stop');await el('bus:2',f).waitFor();await act('bus:3 meet');await shot('storyB');
 await act('bus:2 time:5 time:5 time:5 meet albumTask');await shot('storyC');
 const frame=await p.locator('#qcFrame').elementHandle().then(t=>t.contentFrame());
 let tiles=await frame.evaluate(()=>S.story.tiles.slice());
 assert.equal(tiles.length,6);
 for(let i=0;i<6;i++){let j=tiles.indexOf(i);if(j===i)continue;await act('tile:'+i+' tile:'+j);[tiles[j],tiles[i]]=[tiles[i],tiles[j]];await wait(90)}
 await act('sealPhotos goPlace:shop packS giftBud:Y giftBud:W giftBud:Y packGift cardTask reply:2');
 const note='到了临江记得来信。下回一起拍第八张！';await f.locator('#writing').fill(note);await shot('storyLetter');
 await act('signCard goPlace:stop takeS');await shot('storyShot');
 for(let j=0;j<8;j++){if(await el('zoom:-1',f).isEnabled())await act('zoom:-1')}
 await act('shutter');await f.locator('.finished-print').waitFor();await shot('storyEnd');
 const dl=p.waitForEvent('download',{timeout:6200});await act('savePic:2');
 const pic=await dl;await pic.saveAs('checks/albumExport.png');const png=fs.readFileSync('checks/albumExport.png');
 assert.equal(png.readUInt32BE(16),1696);assert.equal(png.readUInt32BE(20),1160);await pic.delete();
 await click('go:river');const s=await save();console.log('Story results',s.campus.events.map(e=>[e.k,e.out,e.a].join(' · ')).join('\n'));
 assert.equal(s.campus.game.album.at(-1).text,note);
 assert(s.campus.events.some(e=>e.k==='borrow'&&e.out==='miss'));
 assert(s.campus.events.some(e=>e.k==='schedule'&&e.out==='miss'));
 assert(s.campus.events.every(e=>e.out!=='solo'));
 await load(s);await click('go:games');await act('memories');await shot('storyArchive');
 await click('go:river');await shot('storyTrail');
 assert.deepEqual((await save()).campus.game.album,s.campus.game.album);
 console.log('PASS actual integrated scene, loan, station, album sorting, gift, personal writing, camera, PNG download '+png.length+' bytes and restored album.');
 await end()
 }catch(e){await shot('errStory');console.log(step,await p.frameLocator('#qcFrame').locator('body').innerText({timeout:700}).then(x=>x.slice(-330)).catch(()=>'no game'));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1})
