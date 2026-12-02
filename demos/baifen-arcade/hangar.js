(function(root){
 'use strict';
 const skins=[
  {id:'interceptor',name:'星域拦截者',tag:'STANDARD / 初始机型',price:0,file:'starfighter-v3.webp',color:'#75e9ff',description:'银白三角翼 · 青色尾焰'},
  {id:'ember',name:'赤焰猎隼',tag:'EMBER / 突击外观',price:300,file:'ship-ember-v6.webp',color:'#ff9c64',description:'赤红前掠翼 · 琥珀尾焰'},
  {id:'orchid',name:'星云夜翼',tag:'NEBULA / 隐形外观',price:900,file:'ship-orchid-v6.webp',color:'#c197ff',description:'紫晶弯月翼 · 星云尾焰'},
  {id:'aurora',name:'鎏金极光',tag:'AURORA / 典藏外观',price:1800,file:'ship-aurora-v6.webp',color:'#81f3ba',description:'象牙金四翼 · 翡翠尾焰'},
  {id:'rabbit',name:'星月兔',tag:'MOON BUNNY / 月光旅伴',price:300,file:'avatar-moonrabbit-v8.webp',color:'#ffe2a6',description:'奶油小兔 · 弯月摇篮 · 月金星光',collection:'dream',effect:'moon'},
  {id:'petal',name:'花瓣精灵',tag:'PETAL / 花间来信',price:600,file:'avatar-petal-v8.webp',color:'#a5f0cd',description:'薄荷花心 · 珊瑚花翼 · 浮光花粉',collection:'dream',effect:'petal'},
  {id:'jelly',name:'星海水母',tag:'MOON JELLY / 深空漫游',price:900,file:'avatar-jelly-v8.webp',color:'#c3bdff',description:'琉璃伞盖 · 蓝紫飘带 · 萤光泡泡',collection:'dream',effect:'jelly'}
 ];
 const integer=n=>Number.isFinite(Number(n))?Math.max(0,Math.floor(Number(n))):0;
 function normalize(value){const v=value&&typeof value==='object'?value:{};const owned=[...new Set(['interceptor',...(Array.isArray(v.owned)?v.owned:[]).filter(id=>skins.some(s=>s.id===id))])];return {balance:integer(v.balance),earned:integer(v.earned),owned,equipped:owned.includes(v.equipped)?v.equipped:'interceptor',settled:Array.isArray(v.settled)?v.settled.filter(x=>typeof x==='string').slice(-80):[],rounds:integer(v.rounds)};}
 function reward({score=0,kills=0,maxCombo=0,won=false}){const hitCount=integer(kills);const base=Math.floor(integer(score)/10),combo=Math.min(integer(maxCombo),hitCount)*2,clear=won&&hitCount>0?50:0;return {base,combo,clear,total:base+combo+clear};}
 function settle(value,runId,stats){const state=normalize(value);if(!runId||state.settled.includes(runId))return {state,award:{base:0,combo:0,clear:0,total:0},duplicate:true};const award=reward(stats);return {state:{...state,balance:state.balance+award.total,earned:state.earned+award.total,rounds:state.rounds+1,settled:[...state.settled,runId].slice(-80)},award,duplicate:false};}
 function purchase(value,id){const state=normalize(value),skin=skins.find(s=>s.id===id);if(!skin)return {ok:false,reason:'unknown',state};if(state.owned.includes(id))return {ok:true,reason:'equipped',state:{...state,equipped:id}};if(state.balance<skin.price)return {ok:false,reason:'insufficient',state};return {ok:true,reason:'purchased',state:{...state,balance:state.balance-skin.price,owned:[...state.owned,id],equipped:id}};}
 const api={skins,normalize,reward,settle,purchase};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Hangar=api;
})(typeof globalThis!=='undefined'?globalThis:this);
