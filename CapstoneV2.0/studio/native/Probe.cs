// QA-only entry. Not compiled into the published desktop app.
using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
internal static class Probe {
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    private static extern bool PrintWindow(IntPtr win,IntPtr hdc,uint flags);
    internal static void WholeWindow(string id){
       try {
          var f=System.Windows.Forms.Application.OpenForms[0];
          using(var image=new System.Drawing.Bitmap(f.Width,f.Height)){
            using(var g=System.Drawing.Graphics.FromImage(image)){
               var hdc=g.GetHdc();
               try {if(!PrintWindow(f.Handle,hdc,2))return;}finally{g.ReleaseHdc(hdc);}
            }
            image.Save(Path.Combine(Output,id+".png"),System.Drawing.Imaging.ImageFormat.Png);
          }
       }catch(Exception ex){Note("Optional window capture "+ex.GetType().Name);}
    }
    static readonly System.Diagnostics.Stopwatch birth=new System.Diagnostics.Stopwatch();
    internal static void RecordOpening(){birth.Start();}
    internal static void DeskReady(){Note("Local startup until workbook available (ms): "+birth.ElapsedMilliseconds);}
    internal static readonly string Output=AppDomain.CurrentDomain.BaseDirectory;
    internal static void Note(string s){File.AppendAllText(Path.Combine(Output,"probe.log"),s+"\r\n");}
    static async Task AssertJs(CoreWebView2 w,string label,string test){
        var result=await w.ExecuteScriptAsync("Boolean("+test+")");
        if(result!="true"){Note("FAIL "+label+" "+result);throw new InvalidOperationException();}
        Note("OK "+label);
    }
    static async Task Shot(CoreWebView2 w,string id,int ms=150) {
        await Task.Delay(ms);
        using(var s=File.Create(Path.Combine(Output,id+".png")))await w.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,s);
    }

    static async Task AssertQuiet(CoreWebView2 w,string test){
        if(await w.ExecuteScriptAsync("Boolean("+test+")")!="true")throw new InvalidDataException("Unexpected resize");
    }
    static async Task Until(CoreWebView2 w,string expr,int limit=250) {
        while(limit-->0){
          if(await w.ExecuteScriptAsync("Boolean("+expr+")")=="true")return;
          await Task.Delay(125);
        }
        Note("FAIL Wait "+expr);throw new TimeoutException();
    }
    internal static async Task Test(CoreWebView2 w){
        if(!w.IsMuted)throw new Exception("Audio must be muted for QA");
        await w.ExecuteScriptAsync(@"window.Q=(a)=>document.querySelector(a);
        window.D=(a)=>{const n=Q('[data-do=""'+a+'""]');if(!n)throw Error('Missing '+a);n.click()};
        window.F=(selector,a)=>{Q(selector).value=a;Q(selector).dispatchEvent(new Event('input',{bubbles:true}))};");
        var phase=Environment.GetEnvironmentVariable("ZHIYAN_LAB_FILE");
        if(phase=="resume"||phase=="start"){
            var form=System.Windows.Forms.Application.OpenForms[0];
            float factor=float.Parse(await w.ExecuteScriptAsync("devicePixelRatio"),System.Globalization.CultureInfo.InvariantCulture);
            form.ClientSize=new System.Drawing.Size((int)(1024*factor),(int)(692*factor));
            await Task.Delay(330);
            Note("Native size "+form.ClientSize+" state "+form.WindowState+" type "+form.GetType().Name+" dpi "+form.DeviceDpi+" web "+await w.ExecuteScriptAsync("[innerWidth,innerHeight,devicePixelRatio]"));
            await Until(w,"Math.abs(innerWidth-1024)<4&&Math.abs(innerHeight-692)<4",20);
            if(phase=="start"){
                await AssertJs(w,"Guest account on first run","Q('.openingMenu')&&document.body.dataset.save==='guest'");
                await w.ExecuteScriptAsync("D('setupProfile');F('#nickname','小禾');D('autosave');D('doorStart')");
                await Until(w,"Q('#myReply')&&document.body.dataset.save==='saved'");
                await Shot(w,"profile-1024");
                await w.ExecuteScriptAsync("F('#myReply','我还没有还书。');Q('#myReply').focus()");
                for(int i=0;i<=26;i++){
                   double s=Math.Sin(i*Math.PI/13.0);
                   form.ClientSize=new System.Drawing.Size((int)((1024+200*s)*factor),(int)((692+132*s)*factor));
                   await Task.Delay(34);
                   await AssertQuiet(w,"Q('#myReply').value==='我还没有还书。'&&document.activeElement===Q('#myReply')&&document.documentElement.scrollWidth<=innerWidth+2");
                }
                Note("OK Native 27 resize steps with editing focus and text intact, 1024 x 692 origin");
                await w.ExecuteScriptAsync("F('#myReply','我明天上午九点把书还给你。')");
                Note("TEST Immediate window close with unsaved final keystroke");
                return;
            }
            await AssertJs(w,"Reopened personal profile and muted","Q('.account').innerText.includes('小禾')&&document.body.dataset.save==='saved'&&Q('[data-do=resume]')");
            await Shot(w,"profile-reopen",390);
            await w.ExecuteScriptAsync("D('resume')");
            await AssertJs(w,"Confirmed the final unsent reply after actual process restart","Q('#myReply')?.value==='我明天上午九点把书还给你。'");
            await Shot(w,"profile-resume",350);
            await w.ExecuteScriptAsync("D('account')");
            await Shot(w,"profile-detail",420);
            await w.ExecuteScriptAsync("D('reset');D('forget:all')");
            await Until(w,"!!Q('.openingMenu')");
            if(File.Exists(Path.Combine(Output,"temporary-learner.bin")))throw new InvalidDataException("Inactive lab profile left behind");
            Note("PASS Profile restart, account removal and guest state");
            return;
        }
        await AssertJs(w,"New student profile and all local models present","!needsExitNotice() && Q('.openingMenu') && __zhiyanAssets.reader && __zhiyanAssets.translate && __zhiyanAssets.coach");
        await Shot(w,"00-welcome",510);
        await w.ExecuteScriptAsync("D('doorStart');F('#myReply','我没还书。');D('noteWord')");
        await AssertJs(w,"Two different readings","Q('.switchSense').innerText.includes('huán')&&Q('.switchSense').innerText.includes('hái')");
        await Shot(w,"01-readings",510);
        await w.ExecuteScriptAsync("D('back');D('noteGuide');D('noteAI')");
        await Until(w,"Q('.noteStrategy')",755);
        Note("Local coach: "+await w.ExecuteScriptAsync("Q('.noteStrategy').innerText"));
        await AssertJs(w,"Qwen selects contextual feedback from original message","Q('.noteStrategy').innerText.includes('本机 AI')&&Q('.originalQuote mark').innerText.includes('什么时候')");
        await Shot(w,"02-ai",520);
        await w.ExecuteScriptAsync("F('#myReply','我还没还书，明天上午就还给你。');D('noteSend')");
        await AssertJs(w,"Revision preserved","Q('.editCompare').innerText.includes('明天上午')&&Q('.outgoing').innerText.includes('还给你')");
        await Shot(w,"03-contrast",530);
        await w.ExecuteScriptAsync("D('drill:return');D('trialPick:1');D('checkTrial')");
        await AssertJs(w,"Independent new answer","Q('.drillAsk').innerText.includes('独立答对')");
        await Shot(w,"04-result",500);
        await w.ExecuteScriptAsync("D('go:river:return');D('guideHere')");
        await Until(w,"Q('.microTip b')?.innerText.includes('本机 AI')",745);
        Note("Review: "+await w.ExecuteScriptAsync("Q('.recordPanel .microTip').innerText"));
        await Shot(w,"05-river",550);
        await w.ExecuteScriptAsync("D('go:games')");
        await Until(w,"window.document.querySelector('#qcFrame') && Q('#gameHeading').textContent.includes('晴川街')",110);
        await Shot(w,"06-arcade",1500);
        await w.ExecuteScriptAsync("D('go:home');D('go:translate');F('#translateText','我还没还书。');D('translateNow')");
        await Until(w,"Q('#transOut')&&Q('#transOut').innerText.toLowerCase().includes('book')",480);
        Note("OPUS reference: "+await w.ExecuteScriptAsync("Q('#transOut').innerText"));
        await Shot(w,"02-translation",510);
        await w.ExecuteScriptAsync("D('go:practice:talk');F('#dialogueTopic','我想请房东来修热水器，明天晚上我才有空。');D('startChat');F('#chatInput','热水器坏了，明天晚上您方便来修吗？');D('chatSend')");
        await AssertJs(w,"Custom repair request","Q('.completed')&&Q('.chatbody').innerText.includes('明天晚上')");
        await Shot(w,"06-chat",470);
        await w.ExecuteScriptAsync("D('go:dict');D('go:materials');D('textId:notice');D('askExample:0')");
        await Until(w,"Q('.readingMark')");
        await AssertJs(w,"Cited text","Q('.readingMark').innerText.includes('抽中的人下周一')");
        await Shot(w,"07-article",550);
        Note("BGE: "+await w.ExecuteScriptAsync("Q('.readerThread')?.innerText.slice(-140)"));
        await w.ExecuteScriptAsync("D('go:practice:write');D('go:write');D('sampleWrite');D('proofWrite');D('startEdit');F('#revision','25 个百分点');D('applyEdit')");
        await AssertJs(w,"Independent edit and diff","Q('.changes span').innerText.includes('百分点')&&Q('#composeText').value.includes('25 个百分点')");
        await Shot(w,"09-edit",655);
        await w.ExecuteScriptAsync("D('storeDraft');D('go:practice:talk');F('#dialogueTopic','我想和同事讨论周末去爬山');D('startChat');F('#chatInput','周六想去爬山，你上午方便吗？');D('chatSend')");
        await Until(w,"Q('.chatbody')?.innerText.includes('本机 AI')",735);
        await AssertJs(w,"Local language model responded in an unscripted conversation","document.querySelectorAll('.utter.lin .bubble').length===2");
        Note("Free chat: "+await w.ExecuteScriptAsync("Q('.utter.lin:last-of-type .bubble')?.innerText"));
        await Shot(w,"10-open-chat",530);
        await AssertJs(w,"Continue typing after the two goals are met","!!Q('.chatDone')&&!!Q('#chatInput')");
        await w.ExecuteScriptAsync("F('#chatInput','八点半在公司门口见吧。');D('chatSend')");
        await Until(w,"document.querySelectorAll('.utter.lin .bubble').length===3",735);
        Note("Next turn: "+await w.ExecuteScriptAsync("Q('.utter.lin:last-of-type .bubble')?.innerText"));
        await AssertJs(w,"Second AI turn receives prior context","Q('.utter.lin:last-of-type small').innerText.includes('本机 AI')");
        await Shot(w,"11-follow-up",470);
        await w.ExecuteScriptAsync("D('account');D('autosave')");
        await Until(w,"!needsExitNotice()");
        await AssertJs(w,"Autosave pending work complete","!!Q('.switcher.isOn')");
        string saved=Path.Combine(Output,"temporary-learner.bin");
        if(!File.Exists(saved)||System.Text.Encoding.UTF8.GetString(File.ReadAllBytes(saved)).Contains("热水器"))throw new Exception("Missing encrypted data");
        Note("OK Windows protected local storage; no plaintext");
        await w.ExecuteScriptAsync("D('autosave');D('forget:keep')");
        await Until(w,"!!Q('[data-do=exportPick]')");
        await w.ExecuteScriptAsync("D('exportPick');D('export:full')");
        await Until(w,"!needsExitNotice()");
        if(File.Exists(saved))throw new Exception("Expected deletion");
        string sample=Path.GetFullPath(Path.Combine(Output,@"..\..\..\checks\albumExport.png"));
        if(File.Exists(sample)){
            string marker="晴川街_第七张合照_*.png";
            int before=Directory.GetFiles(Output,marker).Length;
            var png=File.ReadAllBytes(sample);
            string enc=Convert.ToBase64String(png);
            await w.ExecuteScriptAsync("window.chrome.webview.postMessage('photo|531|"+enc.Substring(0,44)+"')");
            await Task.Delay(170);
            if(Directory.GetFiles(Output,marker).Length!=before) throw new Exception("Unexpected photo file");
            await w.ExecuteScriptAsync("window.chrome.webview.postMessage('photo|532|"+enc+"')");
            string[] result=Directory.GetFiles(Output,marker);
            for(int loop=0;result.Length<=before&&loop<64;loop++){
                await Task.Delay(100);
                result=Directory.GetFiles(Output,marker);
            }
            Array.Sort(result,StringComparer.Ordinal);
            if(result.Length!=before+1||Convert.ToBase64String(File.ReadAllBytes(result[result.Length-1]))!=enc) throw new Exception("Photo transfer failed");
            Note("OK Native PNG delivery equals browser album, invalid file rejected.");
        }else Note("Photo transfer requires checks/albumExport.png");
        await w.ExecuteScriptAsync("D('account');D('reset');D('forget:all')");
        await Until(w,"!!Q('.openingMenu')");
        await AssertJs(w,"Cleared, mute protected by host","!needsExitNotice()&&Q('.openingMenu')");
        if(!w.IsMuted)throw new Exception("Unexpected audio state");
        Note("PASS");
    }
}
