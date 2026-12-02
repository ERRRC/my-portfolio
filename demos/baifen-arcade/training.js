(function(root){
 'use strict';
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 // Canonical rational identity: 1/3.5 and 2/7 share the same key.
 const key=(numerator,denominator)=>{const a=Math.round(numerator*1000),b=Math.round(denominator*1000),g=gcd(a,b);return a/g+'/'+(b/g);};
 const base=['50','33.3','25','20','16.7','14.3','12.5','11.1','10','9.1','8.3','7.7','7.1','6.7','6.25','5.9','5.6','5.3','5'].map((p,i)=>({n:i+2,p,exact:[2,4,5,8,10,16,20].includes(i+2),unlock:1}));
 const extra=[{n:2.5,p:'40',exact:true,unlock:2},{n:3.5,p:'28.6',exact:false,unlock:2},{n:4.5,p:'22.2',exact:false,unlock:3},{n:5.5,p:'18.2',exact:false,unlock:3},{n:6.5,p:'15.4',exact:false,unlock:4}];
 const data=[...base,...extra].map(d=>({...d,key:key(1,d.n),advanced:extra.includes(d)}));
 function pool(level,wave){return data.filter(d=>(level==='advanced'||!d.advanced)&&d.unlock<=wave&&(wave>1||d.exact&&!d.advanced));}
 function weight(record){if(!record)return 1.5;return Math.max(.65,Math.min(5,1+record.need*.9-record.streak*.12));}
 function choose(options,records,direction,random=Math.random){const weights=options.map(d=>weight(records[direction+':'+d.key]));let value=random()*weights.reduce((a,b)=>a+b,0);return options.find((d,i)=>(value-=weights[i])<0)||options.at(-1);}
 const fraction=d=>d.key.includes(':')?'1/'+d.n:d.key;
 function nextDirection(mode,history=[],random=Math.random){
  if(mode!=='mixed')return mode==='reverse'?'reverse':'forward';
  const recent=history.slice(-8),last=recent.at(-1);
  if(recent.length>=3&&recent.slice(-3).every(d=>d===last))return last==='forward'?'reverse':'forward';
  const forwards=recent.filter(d=>d==='forward').length;
  if(forwards>=5)return 'reverse';if(recent.length-forwards>=5)return 'forward';
  return random()<.5?'forward':'reverse';
 }
 // Distractors belong to a presentation, never to the memorization catalogue.
 const reverseOptions=[...data,...Array.from({length:20},(_,i)=>{const n=i+21;return {key:key(1,n),n,p:String(100/n)};}),
  ...Array.from({length:18},(_,i)=>{const b=i*2+7;return {key:key(2,b),n:b/2,p:String(200/b)};}),
  ...[[2,3],[3,4],[3,5],[4,5],[5,6],[3,8],[5,8],[7,8],[4,9],[5,9],[9,20],[11,20]].map(([a,b])=>({key:key(a,b),n:b/a,p:String(100*a/b)}))];
 function variants(ammo,direction,{level='foundation',wave=1,groups=[]}={},random=Math.random){
  const correct=Number(ammo.p),precision=Math.max(1,(ammo.p.split('.')[1]||'').length),format=p=>Number(p).toFixed(precision)+'%';
  const candidates=new Map();
  if(direction==='forward'){
   const quantum=precision===2?.05:(ammo.p.includes('.')?.1:1);
   for(let i=1;i<=12;i++)for(const sign of [-1,1]){
    const value=Number((correct+sign*i*quantum).toFixed(precision));
    if(value<=0||value>=100||value===correct)continue;
    candidates.set(value,{key:'decoy:percent:'+value,n:100/value,p:String(value),value,targetLabel:format(value)});
   }
   for(const d of data){const value=Number(Number(d.p).toFixed(precision));if(value!==correct)candidates.set(value,{...d,value,targetLabel:format(value)});}
  }else{
   for(const d of reverseOptions){
    const value=100/d.n;
    // An approximate percentage must not admit a second rounding-compatible answer.
    const tolerance=ammo.exact?1e-9:.5*Math.pow(10,-(ammo.p.split('.')[1]||'').length);
    if(d.key===ammo.key||Math.abs(value-correct)<tolerance)continue;
    candidates.set(d.key,{...d,value,targetLabel:fraction(d)});
   }
  }
  const width=level==='advanced'?4:Math.max(4,8-Math.max(1,Math.min(4,wave)));
  const ordered=[...candidates.values()].sort((a,b)=>Math.abs(a.value-correct)-Math.abs(b.value-correct));
  const near=[...ordered.filter(d=>d.value<correct).slice(0,width),...ordered.filter(d=>d.value>correct).slice(0,width)];
  if(direction==='reverse'&&!near.some(d=>d.key.split('/')[0]===ammo.key.split('/')[0])){
   const peer=ordered.find(d=>d.key.split('/')[0]===ammo.key.split('/')[0]);if(peer)near.push(peer);
  }
  const pairs=[];
  for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){
   const wrong=[near[i],near[j]],rank=wrong.filter(d=>d.value<correct).length;
   if(direction==='reverse'&&!wrong.some(d=>d.key.split('/')[0]===ammo.key.split('/')[0]))continue;
   const signature=direction+':'+ammo.key+':'+wrong.map(d=>d.key).sort().join('|');pairs.push({wrong,rank,signature});
  }
  const prefix=direction+':'+ammo.key+':',last=[...groups].reverse().find(s=>s.startsWith(prefix));
  const unseen=pairs.filter(p=>!groups.includes(p.signature)),available=unseen.length?unseen:pairs.filter(p=>p.signature!==last);
  const desiredRank=Math.floor(random()*3),ranked=available.filter(p=>p.rank===desiredRank),pool=ranked.length?ranked:available;
  const selected=pool[Math.floor(random()*pool.length)];
  return {choices:[{...ammo,targetLabel:direction==='reverse'?fraction(ammo):format(correct)},...selected.wrong],signature:selected.signature};
 }
 // Choose the question before its distractors, then randomize all three lanes.
 // Position, age and arrival order must never identify the matching target.
 function round(options,records,direction,introduced=new Set(),recent=[],random=Math.random,config={}){
  const fresh=options.filter(d=>d.advanced&&!introduced.has(d.key));
  const unseen=options.filter(d=>!recent.includes(d.key));
  const ammo={...choose(fresh.length?fresh:unseen.length?unseen:options,records,direction,random),direction};
  const {choices,signature}=variants(ammo,direction,config,random);
  for(const choice of choices)choice.direction=direction;
  for(let i=choices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
  return {ammo,choices,signature};
 }
 function record(records,d,direction,correct,seconds){direction=d.direction||direction;const k=direction+':'+d.key,prev=records[k]||{need:0,streak:0,seen:0};const slow=correct&&seconds>3;records[k]={need:Math.max(0,Math.min(5,prev.need+(correct?(slow?.8:-.7):1.8))),streak:correct&&!slow?Math.min(8,prev.streak+1):0,seen:prev.seen+1};return slow;}
 function labels(d,direction){direction=d.direction||direction;return direction==='reverse'?{ammo:d.p+'%',target:d.targetLabel||fraction(d)}:{ammo:fraction(d),target:d.targetLabel||d.p+'%'};}
 const api={data,key,pool,weight,choose,round,record,labels,fraction,nextDirection,variants};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Training=api;
})(typeof globalThis!=='undefined'?globalThis:this);
