using System;
using System.IO;
using System.Text;
using System.Security.Cryptography;
using Microsoft.Web.WebView2.Core;

internal sealed partial class Desktop {
    static void WriteSafely(string path,byte[] blob) {
        string pending=Path.Combine(Path.GetDirectoryName(path),Guid.NewGuid().ToString("N")+".tmp");
        try {
            using(var stream=new FileStream(pending,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                stream.Write(blob,0,blob.Length);
                stream.Flush(true);
            }
            if(File.Exists(path))File.Replace(pending,path,null);else File.Move(pending,path);
        }finally{if(File.Exists(pending))File.Delete(pending);}
    }
    const int MaxProfileBytes=4*1024*1024;
    static readonly UTF8Encoding utf=new UTF8Encoding(false,true);
    static string ProfilePath(){
#if LAB
        return Path.Combine(Probe.Output,"temporary-learner.bin");
#else
        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ZhiyanStudy21","Student","learning.bin");
#endif
    }
    void Respond(string op,string id,string value){
        if(IsDisposed||closing||view.IsDisposed)return;
        try{view.CoreWebView2.PostWebMessageAsString(op+"|"+id+"|"+value);}
        catch(InvalidOperationException){}catch(System.Runtime.InteropServices.COMException){}
    }
    void ShowPhoto(string stamp,string data){
        if(exportBusy||!ready||data.Length<32||!data.StartsWith("iVBORw0KGgo",StringComparison.Ordinal)){
            Respond("image",stamp,"cancel");return;
        }
        exportBusy=true;
        BeginInvoke(new Action(()=>{
            bool saved=false;
            try{
                var bytes=Convert.FromBase64String(data);
                // Only accept the fixed-sized postcard rendered by the embedded canvas.
                byte[] header={137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,6,160,0,0,4,136};
                if(bytes.Length<=header.Length||bytes.Length>8500000)throw new InvalidDataException();
                for(int i=0;i<header.Length;i++)if(bytes[i]!=header[i])throw new InvalidDataException();
                using(var mem=new MemoryStream(bytes))
                using(var img=System.Drawing.Image.FromStream(mem,false,true)){
                    if(img.Width!=1696||img.Height!=1160)throw new InvalidDataException();
                }
                string name="晴川街_第七张合照_"+DateTime.Now.ToString("yyyyMMdd_HHmmss")+".png",path=null;
#if LAB
                path=Path.Combine(Probe.Output,name);
#else
                using(var picker=new System.Windows.Forms.SaveFileDialog()){
                    picker.Filter="PNG 图片 (*.png)|*.png";picker.DefaultExt="png";
                    picker.OverwritePrompt=true;picker.CheckPathExists=true;picker.AddExtension=true;
                    picker.FileName=name;picker.RestoreDirectory=true;
                    if(picker.ShowDialog(this)==System.Windows.Forms.DialogResult.OK&&Path.GetExtension(picker.FileName).Equals(".png",StringComparison.OrdinalIgnoreCase))path=picker.FileName;
                }
#endif
                if(path!=null){WriteSafely(path,bytes);saved=true;}
            }catch(Exception){saved=false;}
            finally{exportBusy=false;Respond("image",stamp,saved?"ok":"cancel");}
        }));
    }
    // Compare the on-disk revision under a short per-profile write lock.
    // A second instance may not overwrite a newer session.
    string profileVersion=null;
    static string FileVersionHere(string path){
        var info=new FileInfo(path);
        return info.Exists?info.LastWriteTimeUtc.Ticks.ToString()+"/"+info.Length:"empty";
    }
    void UpdatePersonal(string file,string action,string id,string raw){
        var reply=action=="remember"?"saved":"forget";
        try{
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            using(var gate=new FileStream(file+".writing",FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None,128,FileOptions.DeleteOnClose)){
                if(profileVersion==null||profileVersion!=FileVersionHere(file)){Respond(reply,id,"conflict");return;}
                if(action=="forget"){
                    if(File.Exists(file))File.Delete(file);
                }else{
                    if(!raw.StartsWith("{\"format\":\"zhiyan.learning.v2\",",StringComparison.Ordinal)||utf.GetByteCount(raw)>MaxProfileBytes)throw new InvalidDataException();
                    WriteSafely(file,ProtectedData.Protect(utf.GetBytes(raw),null,DataProtectionScope.CurrentUser));
                }
                profileVersion=FileVersionHere(file);
            }
            Respond(reply,id,"ok");
        }catch(Exception){Respond(reply,id,"error");}
    }
    void ReceiveProgress(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
        if(closing||IsDisposed||e.Source!=Page)return;
        try {
            string op=e.TryGetWebMessageAsString();
            if(op==null||op.Length>11500000||op.Length>MaxProfileBytes+64&&!op.StartsWith("photo|",StringComparison.Ordinal))return;
            var message=op.Split(new char[]{'|'},3);
            if(message.Length!=3||!System.Text.RegularExpressions.Regex.IsMatch(message[1],@"\A\d{1,18}\z"))return;
            string action=message[0],id=message[1],raw=message[2];
            if(action=="photo"){ShowPhoto(id,raw);return;}
            if(action=="save"){ShowSave(id,raw);return;}
            if(action=="infer"){if(ready&&raw.Length<=4000)RequestCoach(id,raw);return;}
            if(action=="cancel"){CancelCoach();return;}
            string file=ProfilePath();
            // The page has no generic file operations and cannot supply a path.
            if(action=="load"){
                string data="";
                try{
                    profileVersion=FileVersionHere(file);
                    if(File.Exists(file)){
                        if(new FileInfo(file).Length>MaxProfileBytes+4096)throw new InvalidDataException();
                        var decoded=ProtectedData.Unprotect(File.ReadAllBytes(file),null,DataProtectionScope.CurrentUser);
                        data=utf.GetString(decoded);
                        if(!data.StartsWith("{\"format\":\"zhiyan.learning.v2\",",StringComparison.Ordinal))data="unreadable";
                    }
                }catch(Exception){data="unreadable";}
                Respond("profile",id,data);
            }else if(action=="remember"||action=="forget")UpdatePersonal(file,action,id,raw);
        }catch(ArgumentException){}catch(InvalidOperationException){}catch(System.Runtime.InteropServices.COMException){}
    }
}
