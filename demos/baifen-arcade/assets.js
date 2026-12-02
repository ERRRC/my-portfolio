(function(root){
 'use strict';
 // Art is optional for play. Bound both parallel requests and their lifetime.
 function create({createImage=()=>new root.Image(),setTimer=root.setTimeout,clearTimer=root.clearTimeout,concurrency=3,timeout=8000}={}){
  const entries=new Map(),queue=[];let active=0;
  function pump(){
   while(active<concurrency&&queue.length){
    const entry=queue.shift();active++;entry.state='loading';
    let image,timer,settled=false;
    const finish=ok=>{
     if(settled)return;settled=true;clearTimer(timer);
     if(image){image.onload=image.onerror=null;if(!ok)try{image.src='';}catch{}}
     entry.state=ok?'loaded':'failed';active--;entry.resolve(ok?image:null);pump();
    };
    try{image=createImage();image.decoding='async';image.onload=()=>finish(true);image.onerror=()=>finish(false);timer=setTimer(()=>finish(false),timeout);image.src=entry.url;}catch{finish(false);}
   }
  }
  return {load(url,{priority=false}={}){
   if(entries.has(url))return entries.get(url).promise;
   const entry={url,state:'queued'};entry.promise=new Promise(resolve=>entry.resolve=resolve);entries.set(url,entry);
   if(priority)queue.unshift(entry);else queue.push(entry);pump();return entry.promise;
  }};
 }
 const api={create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameAssets=api;
})(typeof globalThis!=='undefined'?globalThis:this);
