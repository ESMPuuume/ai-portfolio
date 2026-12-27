// Fixed offline runner, a single prompt per request, no shell, socket or text file.
// Only user-initiated tutoring goes here. Grading never depends on generated text.
using System;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
internal sealed partial class Desktop {
    Task<bool> coachCheck;
    CancellationTokenSource coachStop;
    static readonly string CoachRoot=Path.Combine(Program.Root,"lib","coach");
    static bool HasRuntime(){
        foreach(var file in new[]{"msvcp140.dll","vcruntime140.dll","vcruntime140_1.dll"})
            if(!File.Exists(Path.Combine(Environment.SystemDirectory,file)))return false;
        return true;
    }
    static bool CoachFilesPresent(){
        if(!HasRuntime())return false;
        for(int i=0;i<Assets.Coach.GetLength(0);i++){
            if(!File.Exists(Path.Combine(Program.Root,Assets.Coach[i,0])))return false;
        }
        return true;
    }
    static bool VerifyCoach(){
        try{
            if(!CoachFilesPresent()||!DirectoryIsExact())return false;
            return Program.FilesMatch(Assets.Coach);
        }catch(Exception){return false;}
    }
    static bool DirectoryIsExact(){
        var allowed=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        for(int i=0;i<Assets.Coach.GetLength(0);i++)allowed.Add(Path.GetFileName(Assets.Coach[i,0]));
        foreach(var f in Directory.GetFileSystemEntries(CoachRoot)){
            if(!allowed.Remove(Path.GetFileName(f))||(File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)return false;
        }
        return allowed.Count==0;
    }
    void CancelCoach(){
        var old=coachStop;
        if(old!=null){coachStop=null;old.Cancel();}
    }
    async void RequestCoach(string id,string raw) {
        CancelCoach();
        var cancel=coachStop=new CancellationTokenSource();
        cancel.CancelAfter(82000);
        string answer="";
        try{
            var fields=new JavaScriptSerializer{MaxJsonLength=4200,RecursionLimit=4}.Deserialize<Dictionary<string,string>>(raw);
            var instruction=fields["system"];var data=fields["data"];
            if(instruction.Length<=800&&data.Length<=1350&&!data.Contains("<|")&&!instruction.Contains("<|")&&await coachCheck&&!cancel.IsCancellationRequested){
                string history="";
                if(fields.ContainsKey("mode")&&fields["mode"]=="role"){
                    // Only this host sets turn boundaries. No student text becomes a role or instruction.
                    for(int i=0;i<2;i++){
                        string user,reply;
                        if(!fields.TryGetValue("user"+i,out user)||!fields.TryGetValue("reply"+i,out reply))continue;
                        if(user.Length>440||reply.Length>280||user.Contains("<|")||reply.Contains("<|"))continue;
                        history+="<|im_start|>user\n"+user+"<|im_end|>\n<|im_start|>assistant\n"+reply+"<|im_end|>\n";
                    }
                }
                var bytes=utf.GetBytes("<|im_start|>system\n"+instruction+"<|im_end|>\n"+history+"<|im_start|>user\n"+data+"<|im_end|>\n<|im_start|>assistant\n");
                if(bytes.Length<7000)answer=await Task.Run(()=>LocalCompletion(bytes,cancel.Token,fields.ContainsKey("mode")&&fields["mode"]=="select"));
            }
        }catch(Exception){
            answer="";
        }finally{
            if(coachStop==cancel){coachStop=null;Respond("model",id,answer);}
            cancel.Dispose();
        }
    }
    static void StopProcess(Process child){
        try{if(!child.HasExited)child.Kill();}catch(Exception){}
    }
    static async Task<string> LocalCompletion(byte[] prompt,CancellationToken token,bool select) {
        if(token.IsCancellationRequested||!DirectoryIsExact())return "";
        string name="Zhiyan-"+Guid.NewGuid().ToString("N");
        var security=new PipeSecurity();
        security.SetAccessRuleProtection(true,false);
        security.AddAccessRule(new PipeAccessRule(WindowsIdentity.GetCurrent().User,PipeAccessRights.FullControl,AccessControlType.Allow));
        var options=new ProcessStartInfo {
            WorkingDirectory=CoachRoot,FileName=Path.Combine(CoachRoot,"llama-completion.exe"),
            Arguments=@"-m zh.gguf --offline --no-display-prompt --no-conversation --no-warmup --no-perf --simple-io --log-colors off --no-escape "+(select?@"--grammar ""root ::= [ABC]"" -n 2":"-n 154")+" -c 2048 -t "+Math.Max(1,Math.Min(5,Environment.ProcessorCount/2))+
                @" --temp 0.18 --seed 85 --no-context-shift -f \\.\pipe\"+name,
            UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,
            RedirectStandardOutput=true,RedirectStandardError=true,RedirectStandardInput=true,
            StandardOutputEncoding=new System.Text.UTF8Encoding(false,false)
        };
        // Do not forward environment keys, model-provider settings or unrelated app preferences.
        options.EnvironmentVariables.Clear();
        foreach(var key in new[]{"SystemRoot","windir","TEMP","TMP","PROCESSOR_ARCHITECTURE","NUMBER_OF_PROCESSORS"}){
            string value=Environment.GetEnvironmentVariable(key);if(!String.IsNullOrEmpty(value))options.EnvironmentVariables[key]=value;
        }
        options.EnvironmentVariables["PATH"]=CoachRoot+";"+Environment.SystemDirectory;
        using(var sink=new NamedPipeServerStream(name,PipeDirection.Out,1,PipeTransmissionMode.Byte,PipeOptions.Asynchronous,8192,8192,security))
        using(var child=new Process{StartInfo=options}){
            if(!child.Start())return "";
            try{
                child.StandardInput.Close();
                var output=child.StandardOutput.ReadToEndAsync();
                var err=child.StandardError.BaseStream.CopyToAsync(Stream.Null);
                using(token.Register(()=>StopProcess(child))){
                    var join=sink.WaitForConnectionAsync();
                    while(!join.IsCompleted){
                        if(child.HasExited||token.IsCancellationRequested)return "";
                        await Task.Delay(20,token);
                    }
                    await join;
                    await sink.WriteAsync(prompt,0,prompt.Length,token);
                    sink.WaitForPipeDrain();
                    sink.Disconnect();
                    await Task.WhenAll(output,err);
                    if(!child.WaitForExit(8000)||child.ExitCode!=0||token.IsCancellationRequested)return "";
                    var result=output.Result.Trim();
                    int eos=result.IndexOf("[end of text]",StringComparison.Ordinal);
                    if(eos>=0)result=result.Substring(0,eos).Trim();
                    return result.Length>660?"":result;
                }
            }finally{StopProcess(child);}
        }
    }
}
