// Translate legacy material colours into the same two palettes as the desk.
// Do this before embedding image data so CSS URLs and SVG code are untouched.
'use strict';
function paint(source){
 return source.replace(/(^|[;{])\s*([\w-]+)\s*:\s*([^;}]+)/g,(line,p,k,v)=>{
   if(!/(color|background|stroke|fill|shadow|border|outline|decoration)/.test(k)||v.includes('gradient')||v.includes('url('))return line;
   const ink=/^color$|stroke|fill/.test(k),stroke=/border|outline|decoration/.test(k);
   return p+k+':'+v.replace(/#[0-9a-fA-F]{3,8}\b|\bwhite\b/ig,hex=>{
      const x=hex==='white'?'ffffff':hex.slice(1);
      if(![3,6].includes(x.length))return hex;
      const [r,g,b]=(x.length===3?[...x].map(a=>a+a):x.match(/../g)).map(t=>parseInt(t,16));
      const bright=(Math.min(r,g,b)+Math.max(r,g,b))/2;
      if((r>g+10&&r>b+24)&&bright<190)return ink?(g+15<b||r-g>68?'var(--hot)':'var(--warm)'):hex;
      if(r>=239&&g>=205&&g>b+14)return ink?hex:stroke?'var(--amberline)':'var(--hint)';
      if(bright>=251)return ink?'var(--white)':'var(--card)';
      if(stroke)return bright>213?'var(--hair)':bright>153?'var(--hair2)':'var(--prime)';
      if(bright>213)return g>r+7||b>r+7?'var(--tint)':bright>234?'var(--input)':'var(--hair)';
      if(bright>170)return ink?'var(--dim)':'var(--hair2)';
      if(g>r+18||b>r+18)return ink?(bright<129?'var(--prime)':'var(--dim)'):'var(--accent)';
      if(!ink)return bright>100?'var(--muted)':'var(--deep)';
      return bright<49?'var(--ink)':bright<85?'var(--text)':'var(--dim)'
   })
 })
}
module.exports={paint};
