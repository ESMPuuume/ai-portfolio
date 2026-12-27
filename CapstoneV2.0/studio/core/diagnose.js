/* Feedback describes the student's visible answer. Written answers alone cannot
   diagnose a hearing or pronunciation disorder. No call to the language model. */
(function(root,create){if(typeof module==='object'&&module.exports)module.exports=create();else root.PaperReading=create()})(globalThis,function(){
'use strict';
const pairs={
 山:{三:['三读 sān，表示数量。这里是 shān，声母是 sh，组成“爬山”。','initial',0],杉:['“杉”在“杉树”里也读 shān。周末的活动是去爬山。']},
 三:{山:['山读 shān。这里给的是 sān，后面的“个人”需要一个数。','initial',0],伞:['伞读 sǎn，是第三声。这里需要第一声 sān，表示人数。']},
 伞:{散:['“散”在“散文”里读 sǎn。这里借的是一件挡雨的东西，要用“雨伞”。'],三:['三读 sān。题目给的是第三声 sǎn，合起来指雨天用的东西。']},
 声:{生:['两个字都读 shēng。“学生”指人，“声音”是耳朵能听见的。'],升:['“升”可以说高度往上变。这里要写能听到的“声音”。'],身:['身读 shēn，声读 shēng。这里“说话的声音”要用后鼻音。','finals',14]},
 轻:{清:['“清水”的“清”和“轻”同音。孩子在睡觉，走路要轻一点儿。'],青:['青可以表示颜色。这里说脚步轻，声音小。'],亲:['亲读 qīn。题目给的是 qīng，末尾是后鼻音 ing。','finals',4]},
 还:{环:['“环”也读 huán，如“圆环”。把借来的书交回去，要用“还给”。','return',11],孩:['“孩”也读 hái。这里的“还有”说明没到上课时间。','return',11]},
 灯:{登:['登山、登车都可以用“登”。屋里太暗，需要开的是灯。']},
 风:{封:['“一封信”用“封”。描述天气时说“刮风”。'],峰:['“峰”指高的山头。要关窗是因为外面在刮风。']},
 借:{介:['介绍的“介”也读 jiè。“从图书馆借来”说的是书到了我手里。','borrow'],界:['“世界”的“界”也读 jiè。书从图书馆到我手里，动作用“借”。','borrow']}
};
const wordUse={
 提前:'“提前”要比原定的时间早。',推迟:'“推迟”要比原定的时间晚。',取消:'“取消”表示这件事不再进行。',
 按时:'“按时”表示没有改变约定的时间。',按照:'“按照”后面可以接计划、规定或步骤。',
 提醒:'“提醒”是让别人注意一件事。',负责:'“负责”说的是事情由谁来做。'
};
function inspect(q,a,han){
 const right=q.word,base={skill:q.skill,explain:q.why,listen:null};
 if(!a||a===right)return base;
 if(han){
   const v=pairs[right]?.[a];
   if(!v||right==='还'&&((a==='环')!==(q.tag==='huán')))return base;
   return {...base,explain:v[0],skill:v[1]||base.skill,listen:v[2]??null}
 }
 const p=wordUse[a];if(!p||q.why.includes('「'+a+'」'))return base;
 return {...base,explain:p+q.why}
}
return {inspect,pairs,wordUse}
});
