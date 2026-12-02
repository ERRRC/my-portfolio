(function(root){
 'use strict';
 const types=[
  {key:'rock',file:'asteroid-v3.webp',color:'#ffbc7b',name:'熔岩陨石'},
  {key:'ice',file:'asteroid-ice-v6.webp',color:'#9beaff',name:'冰晶陨石'},
  {key:'metal',file:'asteroid-metal-v6.webp',color:'#d0a5ff',name:'铁镍陨石'},
  {key:'honeycomb',file:'asteroid-honeycomb-v18.webp',color:'#e2b76f',name:'蜂窝玄武岩'},
  {key:'obsidian',file:'asteroid-obsidian-v18.webp',color:'#b39aff',name:'黑曜石'},
  {key:'sandstone',file:'asteroid-sandstone-v18.webp',color:'#e89a77',name:'红砂岩'},
  {key:'magnetite',file:'asteroid-magnetite-v18.webp',color:'#87bfff',name:'磁铁矿'},
  {key:'emerald',file:'asteroid-emerald-v18.webp',color:'#8ce3b0',name:'翠晶岩'},
  {key:'coral',file:'asteroid-coral-v18.webp',color:'#ffa7ac',name:'珊瑚矿岩'},
  {key:'sulfur',file:'asteroid-sulfur-v18.webp',color:'#f4d878',name:'硫晶陨石'},
  {key:'lunar',file:'asteroid-lunar-v18.webp',color:'#d5deec',name:'月壤岩'},
  {key:'copper',file:'asteroid-copper-v18.webp',color:'#7fd5c6',name:'铜锈矿'},
  {key:'geode',file:'asteroid-geode-v18.webp',color:'#d8a3ff',name:'紫晶空洞'}
 ];
 // Visual-only shuffled bag: every material is seen before a fresh cycle,
 // and a refill may never duplicate a material already in the current wave.
 function createDeck(random=Math.random){
  let bag=[];
  function refill(){bag=[...types];for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}}
  return {next(occupied=[]){
   if(!bag.length)refill();
   const used=new Set(occupied),index=bag.findIndex(type=>!used.has(type.key));
   if(index>=0)return bag.splice(index,1)[0];
   // This fallback only applies to custom consumers occupying most of the pool.
   const available=types.filter(type=>!used.has(type.key));
   return available[Math.floor(random()*available.length)]||types[Math.floor(random()*types.length)];
  },reset(){bag=[];}};
 }
 const api={types,createDeck};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MeteorArt=api;
})(typeof globalThis!=='undefined'?globalThis:this);
