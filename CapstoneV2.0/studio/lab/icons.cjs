const fs=require('fs'),icons=require('lucide'),out={};
for(const [name,nodes] of Object.entries(icons))if(Array.isArray(nodes))out[name]=nodes.map(([tag,p])=>'<'+tag+' '+Object.entries(p).filter(([k])=>k!=='key').map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('');
for(const [a,b]of Object.entries({Globe2:'Earth',Edit3:'PenLine',BarChart3:'ChartColumn',CheckCircle2:'CircleCheck',HelpCircle:'CircleHelp',BookOpenCheck:'BookOpen',RotateCcw:'RotateCcw',AlertCircle:'CircleAlert',MoreHorizontal:'Ellipsis',MoveRight:'ArrowRight'}))out[a]??=out[b];
const code=fs.readdirSync('src').filter(f=>f.endsWith('js')).map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
const selected=Object.fromEntries(Object.entries(out).filter(([k])=>code.includes("'"+k+"'")||k==='Circle'));
console.log(Object.keys(selected).length,'icons');
fs.writeFileSync('data/icons.json',JSON.stringify(selected));