// 用法：node classroom.cjs http://127.0.0.1:8765 临时输出目录 30
// 浏览器使用合成音频作为虚拟麦克风。不会访问电脑的实体收音设备。
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const [url, destination, countText="30"] = process.argv.slice(2);
const count = Number(countText);
if (!/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(url) || !destination || !Number.isInteger(count) || count<1) {
  throw Error("请指定本机地址、空的输出文件夹和正整数轮次");
}
fs.mkdirSync(destination, {recursive:true});
if (fs.readdirSync(destination).length) throw Error("请使用空目录，保护之前的验收文件");
const report = {started:new Date().toISOString(),mode:"Chrome / synthetic speech", url,
  tts:{}, rounds:[], layout:[], errors:[], external:[]};
const outfile = name => path.join(destination,name);
function write() { fs.writeFileSync(outfile("browser.json"),JSON.stringify(report,null,2)+"\n"); }
const sample = path.resolve(__dirname,"../voice/idiom.wav");
const dateText = () => new Date().toISOString();
async function run(){
  const browser=await chromium.launch({channel:"chrome",headless:true,args:[
    "--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream",
    "--use-file-for-fake-audio-capture="+sample]});
  try{
    report.browser=browser.version();
    const page=await browser.newPage({viewport:{width:1366,height:930},locale:"zh-CN"});
    page.setDefaultTimeout(22000);
    page.on("pageerror",e=>report.errors.push(e.message.slice(0,90)));
    page.on("request",req=>{
      const target=new URL(req.url());
      if (/^https?:$/.test(target.protocol)&&target.hostname!=="127.0.0.1") report.external.push(target.hostname);
    });
    await page.goto(url);
    const root = new URL(url).port==="8765"?page:page.frameLocator('iframe[title*="mountain_lesson"]');
    const loc = id=>root.locator("#"+id);
    const check = async (name,locator) => {
      await locator.waitFor({state:"visible"});
      await page.screenshot({path:outfile(name+".png"),fullPage:true,animations:"disabled"});
    };
    const select = async name=>root.locator('nav button[data-go="'+name+'"]').click();
    const playing = async threshold => loc("player").evaluate((a,n)=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error("播放未开始")),5000);
      function check(){
        if(a.currentTime>n&&!a.paused){
          clearTimeout(timer);
          resolve({position:a.currentTime,duration:a.duration});
        } else requestAnimationFrame(check);
      }
      check();
    }),threshold);
    await loc("story").waitFor({state:"visible"});
    const waitClip = async target=> {
      await loc("player").evaluate((a,t)=>new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error("片段播放未停止")),6000);
        function check(){
          if(a.paused && a.currentTime>=t) {clearTimeout(timer);resolve();}
          else requestAnimationFrame(check);
        }
        check();
      }),target);
    };
    await loc("playStory").click();
    report.storyStart=await playing(.3);
    await check("01_听故事",loc("story"));
    await root.locator('[data-pick="other"]').click();
    assert.match(await loc("storyReply").innerText(),/再听/);
    await loc("replay").click();
    await waitClip(12);
    report.replayEnd=await loc("player").evaluate(a=>a.currentTime);
    await root.locator('[data-pick="target"]').click();
    await loc("nextStory").locator("button").click();
    assert.equal(await loc("blank").innerText(),"□");
    await root.locator('[data-pick="虫"]').click();
    assert.equal(await loc("nextPoem").isVisible(),false);
    await root.locator('[data-pick="重"]').click();
    const contrast = await loc("proof").innerText();
    assert.match(contrast,/万虫山/);
    assert.match(contrast,/万重山/);
    assert.equal(contrast.match(/chóng/g).length,2);
    await check("02_同音辨字", loc("proof"));
    await loc("nextPoem").locator("button").click();
    await loc("initial").fill("山");
    await loc("sentence").fill("我家附近山青水秀，河底有许多小石头。");
    await loc("sentenceForm").locator("button").click();
    assert.match(await loc("writeReply").innerText(),/三点水/);
    await loc("sentence").fill("我家附近山清水秀，河水清得能看见一群小鱼。");
    await loc("sentenceForm").locator("button").click();
    assert.match(await loc("writeReply").innerText(),/教师复核/);
    assert.match(await loc("progress").innerText(),/3 \/ 3/);
    await loc("rubric").locator("summary").click();
    await check("03_看图写话",loc("writeReply"));
    const dl = page.waitForEvent("download");
    await loc("save").click();
    const download=await dl;
    assert.match(fs.readFileSync(await download.path(),"utf8"),/一群小鱼/);
    report.download=download.suggestedFilename();
    await select("studio");
    await loc("coach").click();
    report.tts.first=await playing(1.05);
    await check("04_朗读点评",loc("state"));
    await loc("stop").click();
    report.tts.stopped=await loc("player").evaluate(a=>({paused:a.paused, position:a.currentTime}));
    assert(report.tts.stopped.paused);
    await check("05_停止朗读",loc("state"));
    await loc("autoRead").check();
    await loc("testPoem").click();
    await loc("metrics").waitFor({state:"visible"});
    report.poem=await loc("livePanel").innerText();
    report.automaticPrompt=await playing(.24);
    await loc("autoRead").uncheck();
    await loc("stop").click();
    await check("06_现场注音",loc("metrics"));
    await loc("coach").click();
    await playing(.35);
    await loc("mic").click();
    await root.locator('#livePanel[data-kind="mic"]').waitFor({state:"visible"});
    report.syntheticMicrophone=await loc("livePanel").innerText();
    assert.equal(await loc("player").evaluate(a=>a.paused),true);
    await check("07_虚拟麦克风",loc("metrics"));
    await loc("barge").click();
    await loc("stop").click();
    assert.equal(await loc("state").innerText(),"已停止");
    for (let i=1;i<=count;i++){
      const before=await loc("livePanel").getAttribute("data-round");
      await loc("coach").click();
      await playing(.27);
      await loc("barge").click();
      await loc("metrics").waitFor({state:"visible"});
      const current=await loc("livePanel").getAttribute("data-round");
      assert.notEqual(current,before);
      const row={round:i, text:await loc("heard").innerText(),
        cancelMs:parseFloat(await loc("bargeTime").innerText()),
        endpointToDisplayMs:parseFloat(await loc("roundTime").innerText()),
        asrMs:parseFloat(await loc("asrTime").innerText()),
        paused:await loc("player").evaluate(a=>a.paused)};
      assert(row.paused && Number.isFinite(row.cancelMs) && row.text.length>0);
      report.rounds.push(row);
      if (i===1) await check("08_打断并续听",loc("metrics"));
      if (i%5===0||i===1) {console.log(dateText(),i,JSON.stringify(row));write();}
    }
    for(const width of [390,320,768,1366]){
      await page.setViewportSize({width,height:900});
      for(const section of ["story","poem","write","studio"]){
        await select(section);
        const delta=await root.locator("body").evaluate(el=>el.scrollWidth-el.clientWidth);
        report.layout.push({width,section,overflow:delta});
        if(width===390&&section==="poem") await check("09_手机辨字",loc("proof"));
      }
    }
    await loc("reset").click();
    assert.equal(await loc("initial").inputValue(),"");
    assert.equal(await loc("sentence").inputValue(),"");
    assert.equal(await loc("blank").textContent(),"□");
    assert.equal(await loc("metrics").isVisible(),false);
    assert.match(await loc("progress").innerText(),/0 \/ 3/);
    report.reset=true;
    report.finished=new Date().toISOString();
    write();
    assert.equal(report.errors.length,0);
    assert.equal(report.external.length,0);
    assert(report.layout.every(x=>x.overflow<=1));
    console.log("PASS",report.browser,report.rounds.length,"rounds",report.layout.length,"layouts");
  }finally{write();await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
