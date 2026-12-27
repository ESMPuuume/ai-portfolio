// WinForms host for a private, local-only study window. No listening port, arbitrary filesystem or command bridge.
using System;
using System.Drawing;
using System.IO;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("知言 · 中文自习室")]
[assembly: AssemblyProduct("知言中文自习室")]
[assembly: AssemblyDescription("Offline practice for learners of Chinese")]
[assembly: AssemblyVersion("2.2.1.0")]
[assembly: AssemblyFileVersion("2.2.1.0")]

internal static class Program {
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool SetDllDirectory(string path);
    internal static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
    [STAThread] static int Main() {
        SetDllDirectory("");
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try {
            var release=Microsoft.Win32.Registry.GetValue(@"HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full","Release",null);
            if(release is int && (int)release<528040) {
                Warn("本机的 .NET Framework 版本较早，桌面版需要 4.8 或更新版本。可先用 Edge 或 Chrome 打开知言随行版，无需安装。");
                return 4;
            }
            if (!FilesMatch(Assets.Shell)) {
                Warn("缺少程序文件，或文件版本不一致。请重新解压完整的程序包。");
                return 2;
            }
            AppDomain.CurrentDomain.AssemblyResolve+=(o,args)=>{
                var component=new AssemblyName(args.Name).Name;
                if(component!="Microsoft.Web.WebView2.Core"&&component!="Microsoft.Web.WebView2.WinForms")return null;
                return Assembly.LoadFrom(Path.Combine(Root,"lib",component+".dll"));
            };
            Launch();
            return Environment.ExitCode;
        } catch(Exception ex) {
            Warn("没有打开桌面版。请确认程序包已完整解压，电脑有 Microsoft Edge WebView2 运行时。无需安装可改用随行版，或先打开“备用”文件夹里的基础版。\n"+ex.GetType().Name);
            return 3;
        }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Launch() {
        CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(Root,"lib"));
        if(String.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString())){
            Warn("没有找到 WebView2 运行时。可以用 Edge 或 Chrome 打开知言随行版，或先用程序包中“备用”文件夹的基础版。");
            Environment.ExitCode=5;return;
        }
        using(var window = new Desktop()) Application.Run(window);
    }
    internal static bool FilesMatch(string[,] files) {
        try {
            using(var sha = SHA256.Create()) {
                for(int i=0;i<files.GetLength(0);i++){
                    string path=Path.Combine(Root,files[i,0]);
                    using(var stream=File.OpenRead(path)){
                        string value=BitConverter.ToString(sha.ComputeHash(stream)).Replace("-","");
                        if (!String.Equals(value,files[i,1],StringComparison.OrdinalIgnoreCase)) return false;
                    }
                }
            }
            return true;
        } catch(IOException) {return false;} catch(UnauthorizedAccessException) {return false;}
    }
    internal static void Warn(string reason) {
#if LAB
        Probe.Note("ERROR "+reason);
        Environment.ExitCode=9;
#else
        MessageBox.Show(reason,"知言 · 中文自习室",MessageBoxButtons.OK,MessageBoxIcon.Information);
#endif
    }
}
internal sealed partial class Desktop : Form {
    const string Host="zhiyan-studio.example";
    const string Page="https://"+Host+"/index.html";
    readonly WebView2 view = new WebView2();
    bool closing,ready,asking;
    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr h,int attribute,ref int value,int length);
    protected override void OnHandleCreated(EventArgs e) {
        base.OnHandleCreated(e);
        if(SystemInformation.HighContrast)return;
        try {
            int caption=0x00472c19,ink=0x00e8faff;
            DwmSetWindowAttribute(Handle,35,ref caption,4);
            DwmSetWindowAttribute(Handle,36,ref ink,4);
        } catch(DllNotFoundException) {} catch(EntryPointNotFoundException) {}
    }
    readonly Arrival info=new Arrival();
    public Desktop() {
        Text="知言 · 中文自习室";
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Arrival.Pine;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        AutoScaleMode=AutoScaleMode.Dpi;
        Font=new Font("Microsoft YaHei UI",12);
        Rectangle area=Screen.PrimaryScreen.WorkingArea;
        float scale;
        using(var g=Graphics.FromHwnd(IntPtr.Zero)){scale=Math.Max(1,g.DpiX/96f);}
        Size=new Size(Math.Min(area.Width-16,(int)(1400*scale)),Math.Min(area.Height-18,(int)(886*scale)));
        FitWorkArea(area,scale);
        DpiChanged+=(s,e)=>{
            if(!IsDisposed)BeginInvoke(new Action(()=>{if(!IsDisposed)FitWorkArea(Screen.FromControl(this).WorkingArea,ActualScale());}));
        };
        ResizeEnd+=(s,e)=>FitWorkArea(Screen.FromControl(this).WorkingArea,ActualScale());
        if(area.Width<1450*scale||area.Height<855*scale)WindowState=FormWindowState.Maximized;
#if LAB
        ShowInTaskbar=false;Opacity=0;
        WindowState=FormWindowState.Normal;
        ClientSize=new Size((int)(1366*scale),(int)(768*scale));
#endif
        view.Dock=DockStyle.Fill;
        view.DefaultBackgroundColor=BackColor;
        Controls.Add(view);Controls.Add(info);info.BringToFront();
        Shown+=Start;
        FormClosed+=(o,e)=>CancelCoach();
        FormClosing+=ConfirmExit;
    }
#if LAB
    protected override bool ShowWithoutActivation {get{return true;}}
#endif
    // A minimum in logical pixels, clamped to the working area of the current display.
    // This includes borders and the title bar, and never covers the taskbar on small screens.
    [DllImport("user32.dll")]
    private static extern uint GetDpiForWindow(IntPtr window);
    float ActualScale(){
        try{
            uint dpi=GetDpiForWindow(Handle);
            if(dpi>0)return dpi/96f;
        }catch(EntryPointNotFoundException){}
        using(var graphics=CreateGraphics()){return Math.Max(1,graphics.DpiX/96f);}
    }
    void FitWorkArea(Rectangle area,float scale){
        var floor=new Size(Math.Min(area.Width,(int)Math.Round(816*scale)),Math.Min(area.Height,(int)Math.Round(560*scale)));
        if(MinimumSize!=floor)MinimumSize=floor;
    }
    async void Start(object sender,EventArgs args){
        try {

            info.Begin();
#if LAB
            Probe.RecordOpening();Probe.WholeWindow("window-launch");
#endif
            coachCheck=Task.Run(()=>VerifyCoach());
            var check=Task.Run(()=>{
                bool page=Program.FilesMatch(Assets.Page);
                bool common=page&&Program.FilesMatch(Assets.Runtime);
                return new[]{page,common&&Program.FilesMatch(Assets.Reader),common&&Program.FilesMatch(Assets.Translator)};
            });
            var local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            if(String.IsNullOrEmpty(local))throw new IOException();
            var home=Path.Combine(local,"ZhiyanStudy21","Runtime");
#if LAB
            home=Path.Combine(Probe.Output,"privateprofile");
#endif

            var opts=new CoreWebView2EnvironmentOptions();
#if LAB
            opts.AdditionalBrowserArguments="--mute-audio --disable-audio-input --disable-audio-output --disable-background-networking";
#else
            opts.AdditionalBrowserArguments="--disable-background-networking";
#endif
            var env=await CoreWebView2Environment.CreateAsync(null,home,opts);
            if(IsDisposed||closing)return;
            var options=env.CreateCoreWebView2ControllerOptions();
            options.IsInPrivateModeEnabled=true;
            await view.EnsureCoreWebView2Async(env,options);
            if(IsDisposed||closing)return;
            view.AllowExternalDrop=false;
            var w=view.CoreWebView2;
#if LAB
            w.IsMuted=true;
#endif
            if(!w.Profile.IsInPrivateModeEnabled)throw new InvalidOperationException();
            w.Profile.IsGeneralAutofillEnabled=false;
            w.Profile.IsPasswordAutosaveEnabled=false;
            var s=w.Settings;
            s.AreHostObjectsAllowed=false;s.IsWebMessageEnabled=true;
            s.AreDevToolsEnabled=false;s.AreBrowserAcceleratorKeysEnabled=false;
            s.IsStatusBarEnabled=false;s.AreDefaultContextMenusEnabled=false;
            s.IsBuiltInErrorPageEnabled=false;s.AreDefaultScriptDialogsEnabled=false;
            w.NewWindowRequested+=(o,e)=>{e.Handled=true;};
            w.NavigationStarting+=(o,e)=>{
                if(e.Uri!=Page)e.Cancel=true;
            };
            w.PermissionRequested+=(o,e)=>{
                e.SavesInProfile=false;
                e.State=CoreWebView2PermissionState.Deny;
            };
            w.DocumentTitleChanged+=(o,e)=>{
                if(!IsDisposed&&!closing&&w.DocumentTitle.Contains("知言")&&w.DocumentTitle.Length<64)Text=w.DocumentTitle;
            };
            w.DownloadStarting+=(o,e)=>{e.Cancel=true;e.Handled=true;};
            w.ProcessFailed+=(o,e)=>{
                if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||
                   e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)
                    Failed("练习窗口意外中断。请重新打开程序，已导出的档案可再次打开。");
            };
            var intact=await check;
            if(IsDisposed||closing)return;
            if(!intact[0]){Failed("自习室主页面缺失或版本不符，已停止加载。请重新解压程序包，也可以直接打开随行版。");return;}
            var state="Object.defineProperty(window,'__zhiyanAssets',{value:Object.freeze({reader:"+
                (intact[1]?"true":"false")+",translate:"+(intact[2]?"true":"false")+",coach:"+(CoachFilesPresent()?"true":"false")+",vc:"+(HasRuntime()?"true":"false")+"})});";
            await w.AddScriptToExecuteOnDocumentCreatedAsync(state);
            if(IsDisposed||closing)return;
            w.SetVirtualHostNameToFolderMapping(Host,Path.Combine(Program.Root,"lib","school"),CoreWebView2HostResourceAccessKind.DenyCors);
            w.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            w.WebResourceRequested+=(o,e)=>{
                var uri=e.Request.Uri;
                bool own=uri.StartsWith("https://"+Host+"/",StringComparison.Ordinal);
                bool http=uri.StartsWith("http:",StringComparison.OrdinalIgnoreCase)||uri.StartsWith("https:",StringComparison.OrdinalIgnoreCase);
                bool disabled=own&&((!intact[1]&&(uri.Contains("/bge-small-")||uri.EndsWith("/cards.json",StringComparison.Ordinal)))||
                    (!intact[2]&&uri.Contains("/opus-mt-"))||(!intact[1]&&!intact[2]&&uri!=Page));
                if((http&&!own)||disabled)
                    e.Response=env.CreateWebResourceResponse(new MemoryStream(),403,"Offline","Content-Length: 0");
            };
            w.WebMessageReceived+=ReceiveProgress;
            w.NavigationCompleted+=Loaded;
            w.Navigate(Page);
        } catch(Exception ex) {
            Failed("暂时无法打开学习窗口。请确认当前账户可以写入本机数据目录，WebView2 运行时可用。也可直接打开知言随行版，或使用“备用”文件夹里的基础版。\n"+ex.GetType().Name);
        }
    }
    async void Loaded(object sender,CoreWebView2NavigationCompletedEventArgs e) {
        if(IsDisposed||closing)return;
        if(ready){if(e.IsSuccess)await view.CoreWebView2.ExecuteScriptAsync("if(window.showStudy)window.showStudy()");return;}
        if(!e.IsSuccess){if(!ready)Failed("无法加载自习室，请重新解压完整程序。"+e.WebErrorStatus);return;}
        try{
            for(int step=0;step<110&&!closing&&!IsDisposed;step++){
                if(await view.CoreWebView2.ExecuteScriptAsync("document.documentElement.dataset.loaded")== "\"yes\"")break;
                await Task.Delay(40);
            }
            if(await view.CoreWebView2.ExecuteScriptAsync("document.documentElement.dataset.loaded==='yes'&&!!document.querySelector('#app')")!="true") {
                Failed("自习室未能载入，请检查程序包或试用备用文件。");return;
            }
            string art="";
            for(int n=0;n<180&&!closing&&!IsDisposed;n++){
                art=await view.CoreWebView2.ExecuteScriptAsync("document.documentElement.dataset.artready");
                if(art=="\"yes\""||art=="\"error\"")break;
                await Task.Delay(48);
            }
            if(IsDisposed||closing)return;
            if(art!="\"yes\""){Failed("无法展开书桌，请重新解压完整程序。");return;}
            while(info.Rest>0&&!IsDisposed&&!closing)await Task.Delay(Math.Min(42,Math.Max(1,info.Rest)));
            if(IsDisposed||closing)return;
            info.Finish();view.BringToFront();ready=true;
            await view.CoreWebView2.ExecuteScriptAsync("window.showStudy()");
#if LAB
            Probe.DeskReady();
#if FILM
            await Film.Capture(view.CoreWebView2);
#else
            await Probe.Test(view.CoreWebView2);
            if(Environment.GetEnvironmentVariable("ZHIYAN_LAB_FILE")=="start"){
                BeginInvoke(new Action(Close));return;
            }
#endif
            closing=true;Close();
#else
            view.Focus();
#endif
        }catch(Exception ex){Failed("练习未能正常打开。"+ex.GetType().Name);}
    }
    void Failed(string message) {
        if(closing||IsDisposed)return;
        closing=true;ready=false;
        Program.Warn(message);Close();
    }
    async void SendResult(string stamp,bool saved) {
        if(IsDisposed||closing||!ready)return;
        try {
            await view.CoreWebView2.ExecuteScriptAsync("window.savedReceipt('"+stamp+"',"+(saved?"true":"false")+")");
        }catch(InvalidOperationException){}catch(COMException){}
    }
    bool exportBusy;
    void ShowSave(string stamp,string data) {
        if(!Regex.IsMatch(stamp,@"\A[0-9]{17}\z"))return;
        if(exportBusy||!ready||data.Length>MaxProfileBytes||!data.StartsWith("{\"format\":\"zhiyan.learning.v2\",",StringComparison.Ordinal)){SendResult(stamp,false);return;}
        exportBusy=true;
        BeginInvoke(new Action(()=>{
            var name="知言_学习档案_"+stamp+".json";
            bool ok=false;
            try {
                string path=null;
#if LAB
                path=Path.Combine(Probe.Output,name);
#else
                using(var picker=new SaveFileDialog()) {
                    picker.Filter="知言学习档案 (*.json)|*.json";
                    picker.OverwritePrompt=true;picker.CheckPathExists=true;picker.AddExtension=true;
                    picker.DefaultExt="json";picker.FileName=name;picker.RestoreDirectory=true;
                    if(picker.ShowDialog(this)==DialogResult.OK&&Path.GetExtension(picker.FileName).Equals(".json",StringComparison.OrdinalIgnoreCase))path=picker.FileName;
                }
#endif
                if(path!=null){
                    var bytes=new System.Text.UTF8Encoding(false,true).GetBytes(data);
                    if(bytes.Length>MaxProfileBytes)throw new InvalidDataException();
                    WriteSafely(path,bytes);ok=true;
#if LAB
                    Probe.Note("Local export verified "+(File.ReadAllText(path)==data)+" ("+bytes.Length+" bytes)");
#endif
                }
            }catch(Exception){ok=false;}finally{exportBusy=false;SendResult(stamp,ok);}
        }));
    }
    async void ConfirmExit(object sender, FormClosingEventArgs e) {
        if(closing||!ready||e.CloseReason!=CloseReason.UserClosing){closing=true;return;}
        e.Cancel=true;
        if(asking)return;
        asking=true;
        bool unsaved=true;
        try{
            await view.CoreWebView2.ExecuteScriptAsync("if(window.saveOnExit)window.saveOnExit()");
            // Let the page acknowledge the actual write. Never hide a failed save.
            for(int i=0;i<32;i++){
                if(IsDisposed||closing)return;
                if(await view.CoreWebView2.ExecuteScriptAsync("Boolean(window.savePending && window.savePending())")!="true")break;
                await Task.Delay(55);
            }
            unsaved=await view.CoreWebView2.ExecuteScriptAsync("Boolean(window.needsExitNotice && window.needsExitNotice())")!="false";
        }catch{ }
        if(IsDisposed)return;
        asking=false;
#if LAB
        if(unsaved){
            Probe.Note("FAIL Missing autosave receipt before close");
            Environment.ExitCode=12;closing=true;BeginInvoke(new Action(Close));return;
        }
#endif
        if(unsaved && MessageBox.Show(this,"练习还有未保存的修改。现在退出会丢失这些修改。\n\n确定退出吗？选“取消”可返回保存。",
            "知言 · 离开自习室",MessageBoxButtons.OKCancel,MessageBoxIcon.Information,MessageBoxDefaultButton.Button2)!=DialogResult.OK)return;
        closing=true;BeginInvoke(new Action(Close));
    }
}
