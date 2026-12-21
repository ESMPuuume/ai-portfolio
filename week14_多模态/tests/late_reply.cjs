// Streamlit 实机测试。只观察服务端回传，既不注入回复也不修改计时器。
const {chromium}=require("playwright");
const fs=require("node:fs");
const assert=require("node:assert/strict");
const destination=process.argv[2];
if (!destination||fs.existsSync(destination)) throw Error("请指定尚不存在的 JSON 文件");
async function run(){
  const browser=await chromium.launch({channel:"chrome",headless:true});
  const url="http://127.0.0.1:8514/";
  try {
    const page=await browser.newPage();
    const log={url,started:new Date().toISOString(),browser:browser.version(),errors:[]};
    page.on("pageerror",e=>log.errors.push(e.message));
    await page.goto(url);
    const root=page.frameLocator('iframe[title*="mountain_lesson"]');
    await root.locator("#story").waitFor({state:"visible"});
    await root.locator('nav button[data-go="studio"]').click();
    const frame=page.frames().find(f=>f.url().includes("/component/"));
    assert(frame);
    await frame.evaluate(()=>{
      window.audit={received:[],plays:0};
      document.querySelector("#player").addEventListener("play",()=>window.audit.plays++);
      window.addEventListener("message",({data,source})=>{
        if (source!==parent || data.type!=="streamlit:render") return;
        const result=data.args.answer;
        if (result && result.text) window.audit.received.push(
          {kind:result.kind,text:result.text,id:result.id,received:performance.now()});
      });
    });
    await frame.locator("#autoRead").check();
    await frame.locator("#testPoem").click();
    await frame.locator("#state").filter({hasText:"本地识别与注音中"}).waitFor();
    await frame.locator("#stop").click();
    const t=await frame.evaluate(()=>performance.now());
    await frame.waitForFunction(()=>window.audit.received.some(r=>r.kind==="poem"));
    const status=await frame.evaluate(()=>{
      const r=window.audit.received.find(e=>e.kind==="poem");
      return {r,plays:window.audit.plays,state:document.querySelector("#state").textContent,
        hidden:document.querySelector("#metrics").hidden,paused:document.querySelector("#player").paused};
    });
    assert(status.r.received>t && status.hidden && status.paused);
    assert.equal(status.state,"已停止");
    assert.equal(status.plays,0);
    log.canceled={returnedText:status.r.text,arrivedMsAfterStop:Math.round(status.r.received-t),
      displayHidden:status.hidden,playerPaused:status.paused,playEvents:status.plays,state:status.state};
    await frame.locator("#barge").click();
    await frame.waitForFunction(()=>document.querySelector("#heard").textContent==="山清水秀" &&
      document.querySelector("#player").currentTime>.15 && !document.querySelector("#player").paused);
    log.next=await frame.evaluate(id=>({text:document.querySelector("#heard").textContent,
      newId:document.querySelector("#livePanel").dataset.round!==id,playEvents:window.audit.plays,
      playing:!document.querySelector("#player").paused}),status.r.id);
    assert(log.next.newId && log.next.playing && log.next.playEvents===1);
    await frame.locator("#stop").click();
    assert.equal(log.errors.length,0);
    log.finished=new Date().toISOString();
    fs.writeFileSync(destination,JSON.stringify(log,null,2)+"\n",{flag:"wx"});
    console.log(log);
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
