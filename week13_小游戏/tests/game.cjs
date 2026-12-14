// 可选回归测试。预装 Node.js、Playwright 与 Chrome 后执行 node tests/game.cjs。
// 测试在临时目录输出新截图，不覆盖已归档证据。
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const {pathToFileURL} = require('node:url');
const assert = require("node:assert/strict");
const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'chengyu-'));
const file=pathToFileURL(path.join(__dirname,'..','subject_game.html')).href;
async function main(){
 const browser=await chromium.launch({channel:process.env.TEST_BROWSER || 'chrome',headless:true});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1220,height:820}});
  const errors=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url())) network.push(r.url());});
  await page.goto(file);
  console.log('浏览器',browser.version(),'断网环境 file://');
  const read=s=>page.locator('#'+s).textContent();
  const submit=async(w,enter=true)=>{
    await page.fill('#ans',w);
    if(enter) await page.press('#ans','Enter'); else await page.click('#submit');
  };
  async function photo(s){
    await page.evaluate(async()=>{ if(!avatar.hidden) await avatar.decode(); });
    await page.screenshot({path:path.join(dest,s+'.png'),fullPage:true});
  }
  const frame=async(tag,key)=>{
    assert.equal(await read('mood'),tag);
    const src=await page.locator('#avatar').getAttribute('src');
    assert.deepEqual([...decodeURIComponent(src).matchAll(/data-expression="(\w+)"/g)].map(m=>m[1]),[key]);
  };
  await frame('讲解','explain'); await photo('03_讲解');
  await page.fill('#ans','山清水秀');
  await page.dispatchEvent('#ans','keydown',{key:'Enter',isComposing:true});
  assert.equal(await read('score'),'0');
  console.log('输入法组词期间回车未提交');
  for(const [w,msg] of [['   ','先写'],['山清水','四个汉字'],['愚公移山','已经'],['画蛇添足','上一棒'],['山清水秀美','四个汉字'],['山水山水','没有这个词'],['山aaa','四个汉字'],['<b>山</b>','四个汉字']]){
    await submit(w);
    assert((await read('tip')).includes(msg));assert.equal(await read('box'),'愚公移山');assert.equal(await read('score'),'0');
    await frame('纠错','correct'); if(w==='画蛇添足') await photo('04_纠错');
    console.log('拒绝',JSON.stringify(w),await read('tip'));
  }
  for(const t of ['想一个','□□','可以接']){
    await page.click('#hint');assert((await read('tip')).includes(t));await frame('讲解','explain');
  }
  assert.equal(await read('score'),'0');
  await submit('  山清水秀  ',false);await frame('鼓励','encourage');await photo('05_鼓励');
  await submit('山清水秀');assert((await read('tip')).includes('已经'));assert.equal(await read('score'),'10');
  page.once('dialog',d=>d.dismiss());await page.click('#restart');assert.equal(await read('score'),'10');
  page.once('dialog',d=>d.accept());await page.click('#restart');assert.equal(await read('score'),'0');
  // 同一局先分字输入，再合写重交。只允许首次有效提交得分。
  const clue=page.locator('#form label small');
  assert.equal(await clue.textContent(),'字间可留空格');
  assert(await clue.isVisible());
  const style=await clue.evaluate(el=>{
    const css=getComputedStyle(el);
    return [css.display,css.color,css.fontWeight];
  });
  assert.deepEqual(style,['block','rgb(27, 89, 78)','400']);
  console.log('字间空格提示可见，单独成行，绿色，常规字重。');
  for(const [input,expected,word,mood,count,viaEnter] of [
    ['山 清 水 秀',10,'山清水秀','鼓励',2,true],
    ['山清水秀',10,'山清水秀','纠错',2,false],
    ['秀外慧中',20,'秀外慧中','鼓励',3,true],
    ['中　流  砥　柱',30,'中流砥柱','鼓励',4,false],
    ['中 流 砥 柱',30,'中流砥柱','纠错',4,true]
  ]){
    await submit(input,viaEnter);
    assert.equal(await read('box'),word);
    assert.equal(await read('score'),String(expected));
    assert.equal(await read('target'),word.at(-1));
    assert.equal(await read('mood'),mood);
    assert.equal(await page.locator('#history li').count(),count);
    if(mood==='纠错') assert((await read('tip')).includes('已经'));
    console.log('手改复测',JSON.stringify(input),viaEnter?'回车':'按钮',await read('tip'),'总分',expected);
    if(input==='山 清 水 秀') await photo('09_字间空格');
    if(input==='山清水秀') await photo('10_合写去重');
    if(input==='秀外慧中') await photo('11_继续接龙');
  }
  page.once('dialog',d=>d.accept());await page.click('#restart');
  assert.equal(await read('score'),'0');
  assert.equal(await read('box'),'愚公移山');
  const words=await page.evaluate(()=>Object.keys(bank));
  const paths=[];
  function walk(list){
   if(list.length===6){paths.push(list.slice(1));return;}
   const options=words.filter(w=>w[0]===list.at(-1).at(-1) && !list.includes(w));
   assert(options.length>0,'提前断路 '+list);
   options.forEach(w=>walk([...list,w]));
  }
  walk(['愚公移山']);
  assert.equal(new Set(['愚公移山',...paths.flat()]).size,words.length);
  for(const [n,route] of paths.entries()){
   for(const [i,w] of route.entries()){
     await submit(w,i%2===0);
     assert.equal(await read('box'),w);assert.equal(await read('score'),String((i+1)*10));
     assert.equal(await read('target'),w.at(-1));
   }
   assert(await page.isVisible('#end'));assert.equal(await page.locator('#history li').count(),6);
   if(n===0) await photo('06_五棒与复盘');
   console.log('通关',route.join(' → '),await read('score'));
   await page.click('#again');assert.equal(await read('score'),'0');assert.equal(await read('box'),'愚公移山');
  }
  console.log('复盘、重开、词库覆盖', words.length, '条目，完整路线',paths.length);
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:830});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===390) await photo('07_手机宽度');
  }
  await page.setViewportSize({width:1220,height:820});
  const delay=await page.evaluate(async()=>{
    const start=performance.now();window.notices=0;
    new MutationObserver(()=>{if(!el('notice').hidden)window.notices++}).observe(el('notice'),{attributes:true,attributeFilter:['hidden']});
    return await new Promise(resolve=>{
      avatar.addEventListener('error',()=>resolve(performance.now()-start),{once:true});
      avatar.src='data:image/png;base64,AA==';
    });
  });
  assert(delay<3000);assert(await page.isHidden('#avatar'));assert(await page.isVisible('#notice'));
  await submit('山高水长');await photo('08_图片损坏回退');
  assert.equal(await read('score'),'10');assert.equal(await read('mood'),'鼓励');
  await page.click('#hint');assert.equal(await read('mood'),'讲解');await submit('画蛇添足');
  assert.equal(await read('mood'),'纠错');
  await page.locator('#notice').waitFor({state:'hidden',timeout:4000});
  assert.equal(await page.evaluate(()=>window.notices),1);
  console.log('损坏图片触发真实 error，回退毫秒',delay.toFixed(1),'提示一次后消失，文本三态与计分正常');
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log('320/390/768/1366 宽度无横向溢出。HTTP 请求 0，未捕获异常 0。');
  console.log('截图目录',dest);
 } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});