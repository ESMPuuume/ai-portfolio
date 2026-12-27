// The small language model chooses the next instructional strategy. Facts,
// percentages, supplied answer keys and point-in-time progress never come from its prose.
function matchQuestion(q,k){
 if(!q)return null;
 const clean=q.replace(/[“”‘’"' ]/g,'');
 if(/还没还书|还没把.{0,8}还|两个还|还怎么读|还的读音|还了书|还书|还想|还给|还没/.test(clean)){
  return {k:'C07',text:/还了书|还想/.test(clean)?'“还了书”里的“还”读 huán，书已经交回去了。“还想”读 hái xiǎng，表示仍然想做一件事。想借书，不代表已经借到了。':'把“还”换成别的词试试。“还没”读 hái méi，意思是到现在都没有。“还书”读 huán shū，就是把书交回去。'}
 }
 if(/得怎么读|得的读音|得的用法|两个得|跑得|得了第|我得去/.test(clean))return {k:'C08',text:topic('C08').about+' 例子分别是“跑得快”“得了第一”“我得走了”。'};
 if(/只有.{0,10}只要|只要.{0,10}只有|有资格抽签|报名.{0,8}抽中/.test(clean))return {k:'C06',text:'“只有报名才可以抽签”说明没报名就不能抽签，报名也未必抽中。“只要报名就能参加”表示报名这一个条件就够了。'};
 if(/百分比|百分点|相对增幅|[%％].*[%％]/.test(clean)){
  const m=clean.match(/(\d+(?:\.\d+)?)[%％].{0,18}?(\d+(?:\.\d+)?)[%％]/);
  if(m&&[m[1],m[2]].every(x=>+x<=100)){
   const a=+m[1],b=+m[2],d=Math.abs(b-a),v=b>a?'增加':'减少';
   if(a===b)return {k:'W01',text:'两个比例相同，相差 0 个百分点。'};
   return {k:'W01',text:'从 '+a+'% 到 '+b+'%，'+v+'了 '+Number(d.toFixed(4))+' 个百分点。'+(a?'相对于原来的 '+a+'%，'+v+'幅度约为 '+Number((d*100/a).toFixed(3))+'%。':'原值为 0，不能据此求相对增幅。')}
  }
  return {k:'W01',text:topic('W01').about+' '+topic('W01').example}
 }
 if(/要不.{0,15}(什么|用法|提议|建议|说|怎么)/.test(clean))return {k:'C17',text:topic('C17').about+' “要不我们周六去吧？”给对方留了选择的余地。'};
 if(/提前.{0,8}推迟|推迟.{0,8}提前/.test(clean))return {k:'C02',text:'提前是比原计划早，推迟是比原计划晚。三点开始，提前半小时就是两点半，推迟半小时就是三点半。'};
 return null
}
function relevantProof(k,s){
 const record=s.anchor,question=record&&T.catalog[record.q],t=topic(k);
 if(question&&question.k===k&&['fix','solo','guided','repeat','miss'].includes(record.out)){
    const goal=question.choices[question.ans],proof=question.why;
    const firstMiss=s.recent.find(e=>e.out==='miss'&&e.q===question.id);
    const from=firstMiss&&record.out==='fix'?'你把“'+slice(firstMiss.a,30)+'”改成了“'+slice(goal,30)+'”。':'这道题的参考答案是“'+slice(goal,30)+'”。';
    return from+proof
 }
 if(k==='C07'&&record){
   const p=matchQuestion(record.text,k);
   if(p?.k==='C07')return p.text
 }
 if(record?.why&&['flag','edit'].includes(record.out))return record.why;
 return t.about
}
async function selectAdvice(k,s){
 const a=s.anchor,t=topic(k),compact=a?`任务：${a.text}。学生写了${a.a}。${outcomeText(a)}。${a.why}。`:'学生还没有做过这类题。';
 const stages=`学习水平：${levelText()}。练习点：${t.name}。${compact}目前情况：${L.shortTitles[s.stage]}，近期独立做对不同新题 ${s.independent} 道。`;
 const answer=await languageModel('你是中文教师，请选一种最适合这位学生的下一步辅导方法。A表示对照原句与答案，适合答错或改正后没做新题。B表示用简单例句找线索，适合刚接触或借助过提示的学生。C表示自己造句，适合已独立答对新题。只回答一个字母。',stages,20,'select');
 const pick=/^[ABC]$/.test(answer)?answer:'';
 const mode=pick||(s.independent?'C':s.lastWeak?'A':'B');
 const x=relevantProof(k,s),guide=({A:tr('对照原句','Compare'),B:tr('找线索','Find the clue'),C:tr('主动表达','Use it')})[mode];
 const label=(pick?tr('本机 AI 选讲','Local AI selection'):tr('学习卡','Study note'))+' · '+guide;
 const line=mode==='C'?'用自己的事写一句，再看看它和例句“'+t.example+'”有什么不同。':mode==='B'?'读一遍这个例子。“'+t.example+'” '+t.cue:
     s.stage==='recheck'?'盖住答案，换一句再试。':s.stage==='retry'?'再读原句，先别急着看选项。':t.cue;
 return {label,text:x+' '+line,mode}
}
