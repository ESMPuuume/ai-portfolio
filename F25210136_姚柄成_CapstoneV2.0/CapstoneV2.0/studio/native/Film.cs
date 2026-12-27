// Optional local capture for documenting the real desktop application. Never
// compiled into a release. No desktop, system-pointer, audio or microphone access.
using Microsoft.Web.WebView2.Core;
using System;
using System.Threading.Tasks;
using System.Diagnostics;
using System.IO;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using System.Globalization;

static class Film {
    static CoreWebView2 web;
    static readonly JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=4000000};
    static string folder;
    static readonly Stopwatch clock=new Stopwatch();
    static readonly List<string> list=new List<string>();
    static int number=0;
    static int px=760,py=521;
    static Task<string> Protocol(string name,object args){return web.CallDevToolsProtocolMethodAsync(name,json.Serialize(args));}
    static async void Receive(object sender,CoreWebView2DevToolsProtocolEventReceivedEventArgs e) {
        try{
            var input=json.Deserialize<Dictionary<string,object>>(e.ParameterObjectAsJson);
            var ack=Protocol("Page.screencastFrameAck",new{sessionId=input["sessionId"]});
            var meta=(Dictionary<string,object>)input["metadata"];
            var tick=Convert.ToDouble(meta["timestamp"],CultureInfo.InvariantCulture);
            var filename=String.Format("f{0:D5}.jpg",number++);
            list.Add(filename+" "+tick.ToString("F6",CultureInfo.InvariantCulture));
            File.WriteAllBytes(Path.Combine(folder,filename),Convert.FromBase64String((string)input["data"]));
            await ack;
        }catch(Exception x){Probe.Note("frame problem "+x.GetType().Name);}
    }
    static async Task Wait(string test,int max=150) {
        while(max-->0){if(await web.ExecuteScriptAsync("!!("+test+")")=="true")return;await Task.Delay(100);}
        throw new Exception("Missing "+test);
    }
    static Task Mouse(string kind,int x,int y) {
        return Protocol("Input.dispatchMouseEvent",new{type=kind,x=x,y=y,button=kind=="mouseMoved"?"none":"left",buttons=kind=="mousePressed"?1:0,clickCount=kind=="mouseMoved"?0:1,pointerType="mouse"});
    }
    static async Task Hit(string action,int read=920) {
        if(action.Contains("sound")||action.StartsWith("play")||action=="unmute")throw new Exception();
        string selector=action.StartsWith("#")?action:"button[data-do=\""+action+"\"]";
        string expr="Array.from(document.querySelectorAll("+json.Serialize(selector)+")).filter(e=>e.offsetWidth && e.offsetHeight).at("+(action=="noteGuide"||action=="back"||action=="guideHere"?"-1":"0")+")";
        await Wait(expr);
        var result=await web.ExecuteScriptAsync("(()=>{const e="+expr+";if(!e||e.disabled)return null;let r=e.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0){e.scrollIntoView({block:'center',behavior:'instant'});r=e.getBoundingClientRect()}return [Math.round(r.left+r.width*"+(action.StartsWith("#")?"0.26":"0.56")+"),Math.round(r.top+r.height*.53)]})()");
        if(result=="null")throw new Exception("Unavailable: "+action);
        var target=json.Deserialize<int[]>(result);
        int x=target[0],y=target[1];int count=Math.Min(14,6+(Math.Abs(x-px)+Math.Abs(y-py))/145);
        for(int i=1;i<=count;i++) {
            double phase=(double)i/count,t=.5-.5*Math.Cos(Math.PI*phase);
            await Mouse("mouseMoved",(int)Math.Round(px+(x-px)*t),(int)Math.Round(py+(y-py)*t-17*Math.Sin(Math.PI*phase)));
            await Task.Delay(22);
        }
        px=x;py=y;
        await Task.Delay(60);
        await Mouse("mousePressed",x,y);await Task.Delay(83);await Mouse("mouseReleased",x,y);
        Probe.Note(clock.ElapsedMilliseconds+" ms "+action+" "+number+" frames");
        await Task.Delay((int)(read*0.86));
    }
    static async Task Type(string key,string[] parts) {
        await Hit("#"+key,140);
        if(await web.ExecuteScriptAsync("document.activeElement.id")!=json.Serialize(key))throw new Exception("No focus: "+key);
        await Protocol("Input.dispatchKeyEvent",new{type="keyDown",key="a",code="KeyA",modifiers=2,windowsVirtualKeyCode=65});
        await Protocol("Input.dispatchKeyEvent",new{type="keyUp",key="a",code="KeyA",modifiers=2,windowsVirtualKeyCode=65});
        foreach(string s in parts){await Protocol("Input.insertText",new{text=s});await Task.Delay(265);}
    }
    static Task At(int t) {
        return Task.Delay(Math.Max(0,t-(int)clock.ElapsedMilliseconds));
    }
    static async Task Tour(){
        await At(3280);await Hit("doorStart",500);
        await At(8000);await Type("myReply",new[]{"我","没","还书","。"});
        await At(11400);await Hit("noteWord",820);
        await Wait("document.querySelector('.switchSense')");
        await At(14450);await Hit("sense:0",970);
        await At(18400);await Hit("sense:1",880);
        await At(22150);await Hit("back",970);
        await At(24200);await Hit("noteGuide",1320);
        await Wait("document.querySelector('#tutorScroll .originalQuote mark')");
        await At(28250);await Hit("noteAI",410);
        await Wait("document.querySelector('.noteStrategy')?.innerText.includes('本机 AI')",500);
        Probe.Note(clock.ElapsedMilliseconds+" selected "+await web.ExecuteScriptAsync("document.querySelector('.noteStrategy').innerText"));
        await Task.Delay(2000);
        await At(35800);await Type("myReply",new[]{"我","还没","还书，","明天","上午","就","还给你","。"});
        await At(41300);await Hit("noteSend",1400);
        await Wait("document.querySelector('.outgoing')?.innerText.includes('明天上午') && document.querySelector('.editCompare ins')");
        await At(46900);await Hit("drill:return",1020);
        await At(51350);await Hit("trialPick:1",1160);
        await At(53900);await Hit("checkTrial",1500);
        await Wait("document.querySelector('.drillAsk')?.innerText.includes('独立答对')");
        await At(58350);await Hit("go:river:return",930);
        await At(61500);await Hit("guideHere",420);
        await Wait("document.querySelector('.recordPanel .microTip b')?.innerText.includes('本机 AI')",500);
        Probe.Note(clock.ElapsedMilliseconds+" feedback "+await web.ExecuteScriptAsync("document.querySelector('.recordPanel .microTip').innerText"));
        await Task.Delay(1550);await At(66050);await Hit("go:home",1490);
        if(Environment.GetEnvironmentVariable("ZHIYAN_CAPSTONE_FILM")!="long"){await At(70000);return;}
        await At(69500);await Hit("go:voice");
        await At(72200);await Hit("phLibrary");
        await At(74500);await Hit("phL:6");
        await At(79300);await Hit("phRead:6");
        await At(83100);await Hit("phPick:1");
        await At(85500);await Hit("phGrade");
        await Wait("document.querySelector('.phDesk')?.innerText.includes('送回去')");
        await At(89900);await Hit("go:materials");
        await At(92300);await Hit("textId:notice");
        await At(95200);await Hit("askExample:0");
        await Wait("document.querySelector('.readingMark')?.innerText.includes('抽中的人下周一')",170);
        Probe.Note(clock.ElapsedMilliseconds+" quote "+await web.ExecuteScriptAsync("document.querySelector('.readingMark').innerText"));
        await At(103700);await Hit("go:home");
        await At(106700);await Hit("account");
        await At(109800);await Hit("autosave");
        await Wait("document.body.dataset.save==='saved'");
        await At(114300);await Hit("close");
        await At(118000);
    }
    internal static async Task Capture(CoreWebView2 w){
        if(!w.IsMuted)throw new Exception();
        web=w;folder=Path.Combine(Probe.Output,"tour-"+DateTime.Now.ToString("HHmmss"));
        Directory.CreateDirectory(folder);
        Probe.Note("Scene folder "+Path.GetFileName(folder));
        var feed=web.GetDevToolsProtocolEventReceiver("Page.screencastFrame");
        feed.DevToolsProtocolEventReceived+=Receive;
        // The browser compositor omits the system cursor. Mark the pointer only,
        // at the position of actual input events, within this test view.
        await w.ExecuteScriptAsync(@"(()=>{
          const cursor=document.createElement('div');
          cursor.setAttribute('aria-hidden','true');
          cursor.style.cssText='position:absolute;left:0;top:0;background:#142849;clip-path:polygon(0 0,97% 62%,53% 65%,33% 100%);width:19px;height:24px';
          const ring=document.createElement('div');
          ring.style.cssText='top:0;left:0;width:0;height:0;position:fixed;pointer-events:none;display:none;z-index:9999;filter:drop-shadow(1px 1px 0 white) drop-shadow(-1px -1px 0 white) drop-shadow(0 2px 3px #15332c44)';
          ring.append(cursor);
          document.addEventListener('pointermove',e=>{
            const target=document.querySelector('dialog[open]')||document.body;
            if(ring.parentNode!==target)target.append(ring);
            Object.assign(ring.style,{display:'block',left:e.clientX+'px',top:e.clientY+'px'})
          },true);
          document.addEventListener('pointerdown',()=>{cursor.style.transform='scale(.76)';const c=document.createElement('i');c.style.cssText='position:absolute;pointer-events:none;box-sizing:border-box;left:-18px;top:-18px;width:36px;height:36px;border:3px solid #ec9638;border-radius:50%';ring.append(c);c.animate([{transform:'scale(.63)',opacity:.95},{transform:'scale(1.55)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>c.remove()},true);
          document.addEventListener('pointerup',()=>cursor.style.transform='none',true);
        })()");
        Probe.Note("Viewport "+await w.ExecuteScriptAsync("[innerWidth,innerHeight]"));
        clock.Start();
        await Protocol("Page.startScreencast",new{format="jpeg",quality=94,maxWidth=1640,maxHeight=922,everyNthFrame=1});
        try{
          await Tour();
          if(!w.IsMuted||number<180)throw new Exception("Capture incomplete");
          Probe.Note("PASS");
        }catch(Exception x){
          Probe.Note("FAIL "+x.Message);
          Environment.ExitCode=1;
        }
        if(Environment.ExitCode!=0)using(var s=File.Create(Path.Combine(folder,"failure.png")))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,s);
        {
          await Protocol("Page.stopScreencast",new{});
          feed.DevToolsProtocolEventReceived-=Receive;
          File.WriteAllLines(Path.Combine(folder,"frames.txt"),list);
          File.WriteAllText(Path.Combine(folder,"duration.txt"),clock.Elapsed.TotalSeconds.ToString("F3",CultureInfo.InvariantCulture));
          if(Environment.GetEnvironmentVariable("ZHIYAN_CAPSTONE_FILM")=="long"&&await web.ExecuteScriptAsync("document.body.dataset.save==='saved'")=="true"){
            await web.ExecuteScriptAsync("document.querySelector('[data-do=account]').click();document.querySelector('[data-do=reset]').click();document.querySelector('[data-do=\"forget:all\"]').click()");
            await Wait("document.querySelector('.openingMenu')");
          }
        }
    }
}
