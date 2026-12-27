"""encode silent desktop captures; the cue bar is outside the active application."""
from pathlib import Path
import sys,os,json,math,re,subprocess,bisect,hashlib
from PIL import Image,ImageFont
folder=Path(sys.argv[1]).resolve()
kind=sys.argv[2]
ff=os.getenv('FFBIN','ffmpeg')
frames=[line.split() for line in (folder/'frames.txt').read_text(encoding='utf-8-sig').splitlines() if line]
elapsed=float((folder/'duration.txt').read_text(encoding='utf-8-sig'))
if not (10<=elapsed<=310 and len(frames)>110):raise ValueError('incomplete capture')
# CDP compresses images in parallel. Preserve chronological display even when
# the acknowledgements arrive in a slightly different order.
# CDP sends no duplicate frames when the user pauses to read the on-device hint.
# In the long take the hint may remain still from 30 to 36 s. Preserve wall time.
def legal_gap(a,b):
 start=float(a[1])-float(frames[0][1]);dt=float(b[1])-float(a[1])
 limit=6.5 if kind=='capstone' and 28<start<35 and start+dt<36.6 else 5
 return -.25<=dt<limit
assert all(legal_gap(a,b) for a,b in zip(frames,frames[1:]))
frames.sort(key=lambda f:float(f[1]))
w,h=Image.open(folder/frames[0][0]).size
assert w%2==0 and h%2==0,(w,h)
pts=[max(0,float(t)-float(frames[0][1])) for _,t in frames]
assert all(b>=a for a,b in zip(pts,pts[1:])) and max(pts)<=elapsed+.5
fps=30
if kind in ['desk','capstone']:
 cues=[
 [0,'自习室','下课后，我用知言练习怎么用中文回消息。'],
 [4,'同学的消息','阿宁明天下午要用书。她问我什么时候还。'],
 [8.75,'我的初稿','我写了“我没还书”。她能知道什么时候拿到书吗？'],
 [12.35,'词典','“我还没还书。”同一个字，这里有两种读法。'],
 [15.05,'词典','第一个读 hái，表示到现在还没有做。'],
 [18.99,'词典','第二个读 huán，书要回到原来的主人手里。'],
 [22.85,'回到草稿','读音弄清楚了，再看看她的问题。'],
 [25,'写作辅导','小安圈出了“什么时候”。我刚才漏掉了时间。'],
 [29.15,'本机 AI','我请小安根据这份初稿，选一个有用的提示。'],
 [33,'写作辅导','我想了想，上午我就能到学校。'],
 [36.45,'我的修改','我自己把能还书的时间加进去。'],
 [42,'修改对照','阿宁知道了什么时候能拿到书。右边保留了我的两次写法。'],
 [47.5,'新句辨音','换一件东西。雨停了，我来还伞。这里的“还”怎么读？'],
 [52,'独立练习','伞也要交回去。我选 huán。'],
 [55.1,'作答结果','这一次，我没看提示，独立答对了新题。'],
 [59.15,'复习','查过什么、自己答过什么，记录里分开显示。'],
 [62.25,'本机 AI','再请小安选一句提示，下次碰到“还”时就有了判断依据。'],
 [66.75,'自习室','回到自习室，下一次可以从这里继续。']
 ]
 if kind=='capstone':
  cues[0][2]='知言 · 国际中文陪练　下课后，我自己练习回消息。'
  cues[2][2]='我只说“我没还书”。她看完还是不知道何时能拿到书。'
  cues[9][2]='提示给了我一个问题。具体怎么回，由我自己想。'
  cues+=[
   [70.2,'语音','两个“还”容易混，我想再练一遍。'],
   [73,'课程目录','从生活里的事情找课，我选“借书和还书”。'],
   [75.3,'多音字','同一个字，放在句子里听和读，意思就清楚了。'],
   [80,'阅读练习','现在关着声音，我改做阅读。明天要做什么？'],
   [84,'我的选择','我选“还书”。'],
   [86.3,'反馈','这里是把书送回去。做阅读不会增加听辨成绩。'],
   [90.55,'文章精读','遇到看不懂的通知，我也可以问小安。'],
   [93,'校园通知','我已经报名了，周一就能去拿票吗？'],
   [96,'原文核对','小安在材料里找依据，我可以回到原句核对。'],
   [100.25,'关键条件','原来得先抽中。只报名，还不能确定能领票。'],
   [104.45,'学习取舍','提示能帮我找线索，最后还得自己判断。'],
   [107.2,'学习档案','在公用电脑上，我可以保留访客模式。'],
   [110.45,'自动保存','自己的电脑可以开启自动保存。记录只留在本机。'],
   [114.95,'知言','下次打开，从自习室继续学习。']
  ]
else:
 cues=json.loads((folder/'cues.json').read_text('utf8'))
bar=round(w*.0625/2)*2
W,H=w,h+bar
def fmt(t):
 tick=round(t*100)
 return f'{tick//360000}:{tick//6000%60:02d}:{tick//100%60:02d}.{tick%100:02d}'
def srt(t):
 ms=round(t*1000)
 return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def timing(items):
 for i,(start,part,line) in enumerate(items):
    stop=items[i+1][0] if i+1<len(items) else elapsed
    assert stop>start
    yield start,stop,part,line
font='Microsoft YaHei'
base=round(w*0.0231)
measure=ImageFont.truetype(os.path.join(os.environ['WINDIR'],'Fonts','msyh.ttc'),base)
ass=f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Step,{font},{round(base*.82)},&H0088D8FF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,5,5,0,1
Style: Text,{font},{base},&H00FFFFFE,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,4,5,5,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
sub=''
for idx,(a,b,t,x)in enumerate(timing(cues)):
 sub+=f'{idx+1}\n{srt(a)} --> {srt(b)}\n{x}\n\n'
 sz=min(base,round(base*.833*w/max(1,measure.getlength(x))))
 assert sz>=base*.78,(x,sz)
 for label,hpos,msg,suffix in [('Step',.073,t,''),('Text',.155,x,r'\fs'+str(sz))]:
    tag=r'{\pos('+str(round(hpos*w))+','+str(h+bar//2)+')'+suffix+r'\fad(85,65)}'
    ass+=f'Dialogue: 0,{fmt(a)},{fmt(b)},{label},,0,0,0,,{tag}{msg}\n'
(folder/'captions.ass').write_text(ass,'utf-8-sig')
(folder/'captions.srt').write_text(sub,'utf-8-sig')
vf=f'scale=iw:ih:in_range=full:out_range=tv,format=yuv420p,pad={W}:{H}:0:0:color=0x122440,drawbox=x={int(.135*w)}:y={h+round(.30*bar)}:w=2:h={round(.4*bar)}:color=0x596e91:t=fill,ass=captions.ass'
target=folder/'presentation.mp4'
cmd=[ff,'-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-i','pipe:0','-an','-vf',vf,'-pix_fmt','yuv420p','-c:v','libx264','-threads','5','-preset','veryfast','-crf','15','-movflags','+faststart',target.name]
si=subprocess.STARTUPINFO()
si.dwFlags|=subprocess.STARTF_USESHOWWINDOW
si.wShowWindow=subprocess.SW_HIDE
p=subprocess.Popen(cmd,cwd=folder,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,startupinfo=si)
n=round(elapsed*fps)
last=-1
try:
 for idx in range(n):
    j=max(0,bisect.bisect_right(pts,idx/fps)-1)
    if j!=last:
        buf=(folder/frames[j][0]).read_bytes();last=j;assert buf.startswith(b'\xff\xd8') and buf.endswith(b'\xff\xd9')
    p.stdin.write(buf)
finally:
 p.stdin.close()
 err=p.stderr.read().decode('utf8','replace')
 assert p.wait()==0,err[:700]
v=subprocess.run([ff,'-hide_banner','-xerror','-i',str(target),'-map','0:v:0','-an','-f','null','-'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,startupinfo=si)
log=v.stdout.decode('utf8','replace')
assert v.returncode==0 and 'Audio:' not in log and 'Video: h264' in log,log[-400:]
assert int(re.findall(r'frame=\s*(\d+)',log)[-1])==n
report={'seconds':elapsed,'width':W,'height':H,'fps':fps,'videoFrames':n,'sourceFrames':len(pts),'lastFrame':pts[-1],'captions':len(cues),'bytes':target.stat().st_size,'hasAudio':False,'decoded':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
(folder/'verified.json').write_text(json.dumps(report,indent=2))
print(report)
