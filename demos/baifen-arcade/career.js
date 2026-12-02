(function(root){
 'use strict';
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 function topicKey(key,route,name){
  const skill=key.match(/^math:([^:]+):/);if(skill)return 'math:'+skill[1];
  if(route==='fraction')return null;
  return 'legacy:'+route+':'+name;
 }
 function knowledge(d,direction,math){
  if(d.question){const q=d.question,s=math.skills[q.skill];return {key:'math:'+q.skill,name:s.name,route:s.route,rule:s.rule};}
  return null;
 }
 function normalize(raw){
  const entries=Object.create(null);
  for(const [key,e] of Object.entries(raw?.entries||{})){
   if(!e||typeof e.prompt!=='string'||typeof e.answer!=='string'||!['fraction','quick','ratio','growth','average'].includes(e.route))continue;
   entries[key]={key,topic:topicKey(key,e.route,e.name),route:e.route,name:String(e.name||''),prompt:e.prompt,answer:e.answer,hint:String(e.hint||''),correct:count(e.correct),wrong:count(e.wrong),missed:count(e.missed)};
  }
  return {version:2,entries};
 }
 function describe(d,direction,training,math){
  const topic=knowledge(d,direction,math);
  if(d.question){const q=d.question;return {key:'math:'+q.signature,topic:topic.key,route:topic.route,name:topic.name,prompt:q.prompt,answer:String(q.answer)+q.unit,hint:q.hint};}
  direction=d.direction||direction;const labels=training.labels(d,direction);
  return {key:'fraction:'+direction+':'+d.key,topic:null,route:'fraction',name:direction==='reverse'?'百分数 → 分数':'分数 → 百分数',prompt:labels.ammo+' 换算为'+(direction==='reverse'?'分数':'百分数')+'？',answer:labels.target,hint:training.fraction(d)+' '+(d.exact?'＝':'≈')+' '+d.p+'%'};
 }
 function record(state,item,outcome){
  if(!['correct','wrong','missed'].includes(outcome))return;
  const previous=state.entries[item.key];
  const entry=previous||{...item,correct:0,wrong:0,missed:0};
  entry[outcome]++;state.entries[item.key]=entry;
 }
 function rows(state,route='all'){return Object.values(state.entries).filter(e=>route==='all'||e.route===route);}
 function topics(state,route='all',math){
  const groups=new Map();
  for(const e of rows(state,route)){
   if(e.route==='fraction'){
    groups.set(e.key,{...e,kind:'question',name:e.prompt.split(' 换算为')[0]+' → '+e.answer,rule:e.hint,questionCount:1});continue;
   }
   const key=topicKey(e.key,e.route,e.name),skill=key.startsWith('math:')?math?.skills[key.slice(5)]:null;
   const info=skill||{name:e.name||'未分类知识点',route:e.route,rule:'该知识点的历史练习已保留。'};
   if(!groups.has(key))groups.set(key,{key,kind:'topic',name:info.name,route:info.route,rule:info.rule,correct:0,wrong:0,missed:0,questionCount:0});
   const group=groups.get(key);for(const metric of ['correct','wrong','missed'])group[metric]+=e[metric];group.questionCount++;
  }
  return [...groups.values()];
 }
 function ranking(state,metric,route='all',math){return topics(state,route,math).filter(e=>e[metric]>0).sort((a,b)=>b[metric]-a[metric]||a.name.localeCompare(b.name,'zh-CN')||a.key.localeCompare(b.key));}
 function totals(state,route='all'){return rows(state,route).reduce((a,e)=>({correct:a.correct+e.correct,wrong:a.wrong+e.wrong,missed:a.missed+e.missed}),{correct:0,wrong:0,missed:0});}
 const api={normalize,knowledge,describe,record,topics,ranking,totals};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Career=api;
})(typeof globalThis!=='undefined'?globalThis:this);
