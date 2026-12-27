using System;
using System.Drawing;
using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

// The window paints the brand before a web runtime has been created.
internal sealed class Arrival : Control {
    internal static readonly Color Pine=Color.FromArgb(24,43,75);
    readonly Image emblem;
    readonly Timer clock=new Timer{Interval=155};
    readonly Stopwatch shown=new Stopwatch();
    public bool SkipBrand{get;private set;}
    public int Rest {
        get{return !SystemInformation.UIEffectsEnabled||SkipBrand?0:Math.Max(0,420-(int)shown.ElapsedMilliseconds);}
    }
    public Arrival() {
        Dock=DockStyle.Fill;BackColor=Pine;TabStop=false;
        SetStyle(ControlStyles.ResizeRedraw|ControlStyles.AllPaintingInWmPaint|ControlStyles.UserPaint|ControlStyles.OptimizedDoubleBuffer,true);
        using(Stream data=Assembly.GetExecutingAssembly().GetManifestResourceStream("studio.emblem"))
        using(Image src=Image.FromStream(data))emblem=new Bitmap(src);
        MouseDown+=(o,e)=>{SkipBrand=true;};
        clock.Tick+=(o,e)=>{if(shown.ElapsedMilliseconds>1600)Invalidate();};
    }
    public void Begin(){shown.Start();clock.Start();Refresh();}
    public void Finish(){clock.Stop();Hide();}
    protected override void Dispose(bool disposing){
        if(disposing){clock.Dispose();if(emblem!=null)emblem.Dispose();}
        base.Dispose(disposing);
    }
    protected override void OnPaint(PaintEventArgs e){
        Graphics g=e.Graphics;
        g.Clear(Pine);
        g.InterpolationMode=InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode=PixelOffsetMode.HighQuality;
        float w=Math.Min(ClientSize.Width*.38f,ClientSize.Height*.355f),h=w*284/256;
        float left=(ClientSize.Width-w)/2f,top=ClientSize.Height*.493f-h*.5f;
        g.DrawImage(emblem,left,top,w,h);
        if(shown.ElapsedMilliseconds>1600){
            var bottom=(int)(top+h+ClientSize.Height*.049f);
            string msg=shown.ElapsedMilliseconds>8500?"仍在准备学习资料，请稍候":"正在打开自习室";
            if(SystemInformation.UIEffectsEnabled)msg+=new String('·',(int)(shown.ElapsedMilliseconds/465)%4);
            TextRenderer.DrawText(g,msg,Font,new Rectangle(0,bottom,Width,Math.Max(Font.Height*2,32)),Color.FromArgb(231,224,200),TextFormatFlags.HorizontalCenter|TextFormatFlags.Top);
        }
    }
}
