// 真实浏览器 UI 测试。需由 run_browser.py 创建临时课堂，不在正在上课的实例中作答。
const {chromium}=require("playwright");
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const [url,out]=process.argv.slice(2);
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(url)&&out&&!fs.readdirSync(out).length);
const file=name=>path.join(out,name);
const report={
  scope:"Chrome, one computer, one teacher + three independent student contexts. Test LAN interface is loopback only.",
  started:new Date().toISOString(), errors:[], external:[], states:[], layout:[], timings:[], qrVerified:false
};
const id=(p,key)=>p.locator("#"+key);
const text=(p,key)=>id(p,key).innerText();
const snap=(p,name)=>p.screenshot({path:file(name+".png"),fullPage:true,animations:"disabled"});
const phase=(p,s)=>p.locator('#phase[data-phase="'+s+'"]').waitFor();
const waitText=(p,key,str)=>p.waitForFunction(([key,str])=>document.getElementById(key).textContent.includes(str),[key,str]);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function layout(p,role,width){
  await p.setViewportSize({width,height:width<600?844:860});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  report.layout.push({role,width,overflow:extra});
  assert(extra<=0);
}
async function run() {
  const b=await chromium.launch({channel:"chrome",headless:true});
  report.browser=b.version();
  const leaks=[], keys=new Set();
  async function session(width,number=0){
    const c=await b.newContext({viewport:{width,height:number?844:860},
      isMobile:!!number,hasTouch:!!number,ignoreHTTPSErrors:false,acceptDownloads:true});
    const p=await c.newPage();p.setDefaultTimeout(9000);
    p.on("pageerror",e=>report.errors.push(e.message.slice(0,100)));
    p.on("request",req=>{
      const u=new URL(req.url());
      if(/^https?:$/.test(u.protocol)&&!["127.0.0.1","127.0.0.2"].includes(u.hostname)) report.external.push(u.hostname);
    });
    if(number) p.on("response",async r=>{
      if(!r.url().endsWith("/api/seat")||!r.ok())return;
      let j;
      try{j=await r.json();}catch{return;}
      if(["waiting","open","locked"].includes(j.view.phase)){
        const raw=JSON.stringify(j);
        if(/"(counts|correct|why|solution|seats|seat|invite)":/.test(raw))leaks.push(j.view.phase);
      }
      if(number===3 && j.events.length>1) {
        const types=j.events.map(e=>e.type);
        if(["question_locked","answer_revealed","question_opened"].every(t=>types.includes(t)))
          report.reconnected=types;
      }
    });
    return p;
  }
  async function choose(p,n) {
    await p.locator('[data-vote="'+n+'"]').click();
    await id(p,"submit").click();
    await waitText(p,"submit","已提交");
  }
  try {
    const t=await session(1366);
    t.on("dialog",d=>d.accept());
    await t.goto(url);
    await phase(t,"waiting");
    const firstCode=await text(t,"hostCode");
    await snap(t,"01_候课");
    const localLink=await id(t,"localStudent").getAttribute("href");
    await id(t,"network").click();
    await id(t,"enable").click();
    await id(t,"qr").waitFor();
    await t.waitForFunction(()=>document.querySelector("#qr").naturalWidth>100);
    const studentLink=await id(t,"studentURL").getAttribute("href");
    assert.equal(studentLink,url.replace("127.0.0.1","127.0.0.2")+"/join#"+firstCode);
    assert.equal(localLink,url+"/join#"+firstCode);
    report.testLink=studentLink;
    await id(t,"qr").screenshot({path:file("qr-test.png")});
    await snap(t,"02_学生入口_回环测试");
    await id(t,"closeShare").click();
    const group=await Promise.all([session(390,1),session(360,2),session(412,3)]);
    const [a,m,c]=group;
    await Promise.all([a.goto(studentLink),m.goto(localLink),c.goto(studentLink.split("#")[0])]);
    await id(c,"code").fill(firstCode);
    await c.locator("#joinForm button").click();
    await Promise.all(group.map(p=>phase(p,"waiting")));
    await waitText(t,"joined","3");
    for(const p of group){
      keys.add(await p.evaluate(code=>sessionStorage.getItem("seat-"+code),firstCode));
      assert(!(await id(p,"host").isVisible()));
      assert(!(await id(p,"ballot").isVisible()));
    }
    assert.equal(keys.size,3);
    report.independentSeats=keys.size;
    async function advance(next,students=group) {
      const started=performance.now();
      await id(t,"advance").click();
      await phase(t,next);
      await Promise.all(students.map(p=>phase(p,next)));
      report.timings.push({target:next,connectedStudents:students.length,clickToAllObservedMs:Math.round(performance.now()-started)});
    }
    async function checkCounts(q,left,right){
      await t.waitForFunction(arr=>{
        const values=[...document.querySelectorAll(".barHead b")].map(el=>Number(el.textContent));
        return values.length===2&&values.every((v,i)=>arr[i]===v);
      },[left,right]);
      assert.equal(await text(t,"submitted"),String(left+right));
      assert.equal(await text(t,"left"),String(3-left-right));
      report.states.push({question:q,counts:[left,right],unanswered:3-left-right});
    }
    await advance("open");
    await id(t,"listen").click();
    await t.waitForFunction(()=>document.getElementById("audio").currentTime>.20);
    report.poemDurationSeconds=await id(t,"audio").evaluate(x=>x.duration);
    await id(t,"cover").click();
    assert(!await id(t,"bars").isVisible());
    await Promise.all([choose(a,0),choose(m,0),choose(c,1)]);
    await waitText(t,"submitted","3");
    await id(t,"cover").click();
    await checkCounts(1,2,1);
    await snap(a,"03_学生独立作答");
    await a.reload();
    await waitText(a,"receipt","已记录「虫」");
    await choose(m,1);
    await checkCounts(1,1,2);
    assert.equal(await text(t,"joined"),"3");
    report.refreshAndRevision=true;
    await delay(320);
    await snap(t,"04_改选后分布");
    await c.context().setOffline(true);
    await waitText(c,"connection","重新连接");
    await advance("locked",[a,m]);
    assert(!await id(a,"submit").isVisible());
    assert(await a.locator('[data-vote="1"]').isDisabled());
    await advance("revealed",[a,m]);
    await waitText(a,"myResult","虫");
    await waitText(m,"myResult","重");
    await waitText(a,"correct","重");
    await snap(t,"05_教师讲解");
    await snap(a,"06_学生看反馈");
    await advance("open",[a,m]);
    await c.context().setOffline(false);
    await phase(c,"open");
    await waitText(c,"line","这箱书");
    await waitText(c,"connection","已同步");
    assert(await id(c,"submit").isDisabled());
    await checkCounts(2,0,0);
    await snap(c,"07_重连后换题");
    await Promise.all([choose(a,0),choose(m,1)]);
    await checkCounts(2,1,1);
    await advance("locked");
    await delay(300);await snap(t,"08_未答单列");
    await advance("revealed");
    await waitText(c,"myResult","未作答");
    await advance("open");
    await Promise.all(group.map(p=>choose(p,1)));
    await checkCounts(3,0,3);
    for(const width of [320,390,768,1024,1366]) {
      await layout(t,"teacher",width);
      await layout(a,"student",width);
    }
    await advance("locked");
    await advance("revealed");
    await id(t,"advance").click();
    await Promise.all([t,a,m,c].map(p=>id(p,"finish").waitFor()));
    assert.equal(await t.locator("#rows article").count(),3);
    await snap(t,"09_课堂回顾");
    const [dl]=await Promise.all([t.waitForEvent("download"),id(t,"export").click()]);
    const csv=fs.readFileSync(await dl.path(),"utf8");
    assert(csv.includes('"虫","1","重","2"'));
    assert(csv.includes('"zhòng","1","chóng","1"'));
    assert(csv.includes('"青","0","清","3"'));
    assert(!csv.includes(firstCode));
    for(const k of keys)assert(!csv.includes(k));
    await dl.saveAs(file("匿名统计_测试席位.csv"));
    report.aggregatesOnly=true;
    await id(t,"invite").click();
    await id(t,"disable").click();
    await id(t,"lanSetup").waitFor();
    await id(t,"closeShare").click();
    await id(t,"restart").click();
    await phase(t,"waiting");
    await id(m,"enter").waitFor();
    assert.notEqual(firstCode,await text(t,"hostCode"));
    assert.equal(await text(t,"joined"),"0");
    report.newRoomResets=true;
    report.leaksBeforeReveal=leaks.length;
    assert(report.reconnected);
    assert.equal(leaks.length,0);
    assert.equal(report.external.length,0);
    assert.equal(report.errors.length,0);
    report.finished=new Date().toISOString();
    fs.writeFileSync(file("browser.json"),JSON.stringify(report,null,2)+"\n");
    console.log(JSON.stringify({phases:report.timings.length,states:report.states,reconnected:report.reconnected,
      layout:report.layout.length,errors:report.errors.length,preRevealLeaks:leaks.length}));
  } finally {await b.close();}
}
run().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1;});
