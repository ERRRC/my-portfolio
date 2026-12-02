(function(root){
 'use strict';
 const routes={
  fraction:{name:'百化分',tag:'记忆拦截',desc:'19 组基础 + 5 组进阶，分数与百分数双向换算',example:['1/8','12.5%']},
  quick:{name:'速算工厂',tag:'运算引擎',desc:'10 类 · 凑整加减 / 乘除速算 / 平方立方 / 数列求和',example:['24 × 125','3000']},
  ratio:{name:'比例星云',tag:'份数雷达',desc:'10 类 · 比重互求 / 比例分配 / 折扣利润 / 百分点',example:['240 的 12.5%','30']},
  growth:{name:'增长风暴',tag:'时空回溯',desc:'10 类 · 基现期 / 增减量 / 连续增长 / 贡献率 / 基期比重',example:['现期 240，增长 20%｜基期？','200']},
  average:{name:'效率引擎',tag:'协同作战',desc:'10 类 · 均值还原 / 加权平均 / 分段合作 / 行程均速',example:['甲 6 天、乙 12 天｜合作？','4 天']},
  mixed:{name:'综合远征',tag:'全域挑战',desc:'四条计算航线混合出击，每区解锁更复杂的目标',example:['从速算到应用','随机战况']}
 };
 const skills={
  square:{route:'quick',name:'常用平方',at:1,rule:'a² = a × a。接近整十数时，用 (a ± b)² 展开。'},
  product:{route:'quick',name:'平方差',at:2,rule:'(a + b)(a − b) = a² − b²。'},
  multiply:{route:'quick',name:'特殊乘数',at:1,rule:'乘 25 = 乘 100 ÷ 4；乘 125 = 乘 1000 ÷ 8。'},
  part:{route:'ratio',name:'求部分',at:1,rule:'部分 = 整体 × 比重；12.5% = 1/8。'},
  share:{route:'ratio',name:'求比重',at:1,rule:'比重 = 部分 ÷ 整体 × 100%。'},
  allocation:{route:'ratio',name:'比例分配',at:2,rule:'先用总量除以总份数，再乘所求份数。'},
  multiple:{route:'ratio',name:'倍数与增幅',at:2,rule:'A 是 B 的 k 倍，则 A 比 B 多 (k − 1) × 100%。'},
  base:{route:'growth',name:'增长求基期',at:1,rule:'基期 = 现期 ÷ (1 + 增长率)。'},
  delta:{route:'growth',name:'求增长量',at:1,rule:'增长量 = 现期 − 基期；已知现期时先还原基期。'},
  rate:{route:'growth',name:'求增长率',at:2,rule:'增长率 = (现期 − 基期) ÷ 基期 × 100%。'},
  fall:{route:'growth',name:'下降求基期',at:3,rule:'基期 = 现期 ÷ (1 − 降幅)。'},
  successive:{route:'growth',name:'连续增长',at:4,rule:'两期总增幅 = (1 + r₁)(1 + r₂) − 1，不能直接相加。'},
  mean:{route:'average',name:'平均数',at:1,rule:'平均数 = 总量 ÷ 数量。'},
  weighted:{route:'average',name:'加权平均',at:2,rule:'先分别求总量，再除以总人数，不能直接平均两个均值。'},
  work:{route:'average',name:'合作效率',at:2,rule:'总工作量设为 1，合作时间 = 1 ÷ (1/a + 1/b)。'},
  speed:{route:'average',name:'等距离均速',at:3,rule:'两段距离相等时，平均速度 = 2ab ÷ (a + b)。'}
 };
 const Bank=typeof module!=='undefined'&&module.exports?require('./bank.js'):root.MathBank;
 Object.assign(skills,Bank.skills);
 const fmt=n=>String(Number(n.toFixed(4)));
 const pick=(a,r)=>a[Math.floor(r()*a.length)];
 const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 // Wrong choices share the answer's numerical scale and obey obvious domain bounds.
 // Advanced play and later sectors use a shared remainder to defeat one-digit elimination.
 function distractors(answer,wrong,skill,x,advanced,stage,random){
  const hard=advanced||stage>=3;let lower=0,upper=Infinity;
  if(['share','baseShare','contribution'].includes(skill))upper=100;
  if(skill==='whole')lower=x.part;
  if(skill==='threeAllocation')upper=x.total;
  if(skill==='discount')lower=x.paid;
  if(skill==='current')lower=x.base;
  if(skill==='decrease')upper=x.base;
  if(skill==='remainingWork')upper=Math.min(x.a-x.days,x.b);
  if(skill==='efficiencyRatio')upper=x.timeA;
  if(skill==='addedMean'){lower=Math.min(x.mean,x.extra);upper=Math.max(x.mean,x.extra);}
  if(skill==='timeWeightedSpeed'){lower=Math.min(x.v1,x.v2);upper=Math.max(x.v1,x.v2);}
  if(skill==='part')upper=x.whole;
  if(skill==='allocation')upper=x.total/2;
  if(skill==='base')upper=x.current;
  if(skill==='fall')lower=x.current;
  if(skill==='delta')upper=x.current;
  if(skill==='work')upper=Math.min(x.a,x.b);
  if(skill==='speed'){lower=Math.min(x.a,x.b);upper=Math.max(x.a,x.b);}
  if(skill==='weighted'){lower=Math.min(x.x,x.y);upper=Math.max(x.x,x.y);}
  let step=Number.isInteger(answer)?(answer>=1000?100:answer>=30?10:1):(answer>=100?10:1);
  if(hard&&Number.isInteger(answer)&&['square','product','addsub','distribute','nearHundred','division','series','cube'].includes(skill))step=Math.max(10,step);
  // Preserve the divisibility implied by the special multipliers as well as the last digit.
  if(skill==='multiply'){const gcd=(a,b)=>b?gcd(b,a%b):a;step=x.b*10/gcd(x.b,10);}
  const valid=n=>Number.isFinite(n)&&n>lower&&n<upper&&n!==answer;
  let nearby=[];
  for(let attempt=0;attempt<5&&nearby.length<3;attempt++){
   const radius=Math.max(answer*(hard?.22:.4),step*3);
   nearby=[];
   for(let offset=-8;offset<=8;offset++){
    const n=Number(fmt(answer+offset*step));
    if(valid(n)&&Math.abs(n-answer)<=radius&&!nearby.includes(n))nearby.push(n);
   }
   if(nearby.length<3)step/=10;
  }
  if(nearby.length<2)throw Error('Insufficient plausible choices for '+skill);
  const radius=Math.max(answer*(hard?.22:.4),step*3);
  const mistakes=[...new Set(wrong.map(n=>Number(fmt(n))))].filter(n=>valid(n)&&Math.abs(n-answer)<=radius&&(!hard||Math.abs((n-answer)/step-Math.round((n-answer)/step))<1e-7));
  // Balance the numerical rank too, not just the screen position of the answer.
  const pool=[...new Set([...nearby,...mistakes])],below=pool.filter(n=>n<answer),above=pool.filter(n=>n>answer);
  const ranks=[];if(above.length>=2)ranks.push(0);if(below.length&&above.length)ranks.push(1);if(below.length>=2)ranks.push(2);
  const rank=pick(ranks,random);
  const select=(options,count)=>{const common=options.filter(n=>mistakes.includes(n)),preferred=common.length&&random()<.6?[pick(common,random)]:[];return [...preferred,...shuffle(options.filter(n=>!preferred.includes(n)),random)].slice(0,count);};
  return rank===0?select(above,2):rank===2?select(below,2):[...select(below,1),...select(above,1)];
 }
 function make(skill,advanced=false,random=Math.random,stage=4){
  let {answer,unit,prompt,hint,wrong,inputs}=Bank.generate(skill,advanced,random,stage);
  if(!skills[skill])throw Error('Unknown skill: '+skill);
  answer=Number(fmt(answer));const values=[answer,...distractors(answer,wrong,skill,inputs,advanced,stage,random)];
  const places=Math.max(...values.map(v=>(fmt(v).split('.')[1]||'').length));
  const choices=shuffle(values.map(v=>({value:v,key:'answer:'+fmt(v),label:v.toFixed(places)+(['个百分点','km/h'].includes(unit)?'':unit)})),random);
  return {skill,name:skills[skill].name,prompt,answer,unit,hint,choices,inputs,key:'answer:'+fmt(answer),budget:['work','speed','weighted','successive','series','remainingWork','baseShare','timeWeightedSpeed','addedMean'].includes(skill)?8:6,signature:skill+':'+JSON.stringify(inputs)};
 }
 function available(route,wave){return Object.keys(skills).filter(k=>(route==='mixed'||skills[k].route===route)&&skills[k].at<=wave);}
 function next(route,wave,advanced,mastery={},recent=[],random=Math.random){
  const pool=available(route,wave);const fresh=pool.filter(k=>!recent.slice(-3).some(s=>s.startsWith(k+':')));const candidates=fresh.length?fresh:pool;
  const weights=candidates.map(k=>1+Math.min(4,Number(mastery['math:'+k]?.need)||0));let threshold=random()*weights.reduce((a,b)=>a+b,0);const skill=candidates.find((k,i)=>(threshold-=weights[i])<0)||candidates.at(-1);
  let q;for(let i=0;i<60;i++){const candidate=i<20?skill:pick(pool,random);q=make(candidate,advanced,random,wave);if(!recent.includes(q.signature))return q;}return q;
 }
 const api={routes,skills,make,next,available};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathFlight=api;
})(typeof globalThis!=='undefined'?globalThis:this);
