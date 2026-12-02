(function(root){
 'use strict';
 const BPM=136,SIXTEENTH=60/BPM/4;
 const midi=n=>440*Math.pow(2,(n-69)/12);
 // Original 16-bar interception score. D minor rises a semitone to Eb,
 // then falls through Bb to the A dominant: tension resolves at the loop.
 // Short gates and extra rhythmic layers create pressure, not extra volume.
 const HARMONY=[
  {bass:38,notes:[50,57,62,65]}, {bass:39,notes:[51,58,63,67]},
  {bass:34,notes:[46,53,58,62]}, {bass:33,notes:[45,52,57,61]}
 ];
 const SIGNAL=[[74,74,77,76,74,72,69,73],[74,77,76,74,81,77,76,73]];
 function create(options={}){
  const factory=options.contextFactory||(()=>{const C=root.AudioContext||root.webkitAudioContext;return C?new C():null;});
  const every=options.setInterval||((fn,ms)=>root.setInterval(fn,ms));
  const cancelEvery=options.clearInterval||(id=>root.clearInterval(id));
  let ctx=null,master=null,musicBus=null,sfxBus=null,compressor=null,lowpass=null;
  let noiseBuffer=null,unlocked=false,disposed=false,resuming=null,mode='idle',timer=null,nextTime=0,step=0,intensity=1;
  let preferences={music:options.music!==false,sfx:options.sfx!==false};
  const voices=new Set(),graph=[],lastEffect=new Map();
  let noiseSeed=0x4e4f5641;
  const random=()=>{noiseSeed^=noiseSeed<<13;noiseSeed^=noiseSeed>>>17;noiseSeed^=noiseSeed<<5;return (noiseSeed>>>0)/4294967296;};
  function moveGain(node,value,seconds=.025){
   if(!node||!ctx)return;const p=node.gain,t=ctx.currentTime;
   p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(value,t+seconds);
  }
  function build(){
   if(ctx||disposed)return !!ctx;
   try{
    ctx=factory();if(!ctx)return false;
    master=ctx.createGain();musicBus=ctx.createGain();sfxBus=ctx.createGain();
    compressor=ctx.createDynamicsCompressor();lowpass=ctx.createBiquadFilter();
    compressor.threshold.value=-13;compressor.knee.value=14;compressor.ratio.value=5;
    compressor.attack.value=.004;compressor.release.value=.14;
    lowpass.type='lowpass';lowpass.frequency.value=7200;lowpass.Q.value=.55;
    musicBus.connect(compressor);sfxBus.connect(compressor);compressor.connect(lowpass);lowpass.connect(master);master.connect(ctx.destination);
    master.gain.value=.78;musicBus.gain.value=preferences.music?.21:0;sfxBus.gain.value=preferences.sfx?.64:0;
    graph.push(musicBus,sfxBus,compressor,lowpass,master);
    noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const data=noiseBuffer.getChannelData(0);let smooth=0;
    for(let i=0;i<data.length;i++){const white=random()*2-1;smooth=.88*smooth+.12*white;data[i]=white*.72+smooth*.28;}
    return true;
   }catch{
    for(const node of graph){try{node.disconnect();}catch{}}
    if(ctx&&ctx.close)try{Promise.resolve(ctx.close()).catch(()=>{});}catch{}
    ctx=null;graph.length=0;return false;
   }
  }
  function releaseVoice(voice,stop=false){
   if(!voices.delete(voice))return;
   voice.source.onended=null;
   if(stop)try{voice.source.stop();}catch{}
   for(const node of voice.nodes)try{node.disconnect();}catch{}
  }
  function silence(group){for(const voice of [...voices])if(!group||voice.group===group)releaseVoice(voice,true);}
  function reclaimEnded(){
   if(!ctx)return;
   // An ended event can be delayed while a browser is busy. The audio clock is
   // authoritative: never let those expired voices exhaust the polyphony cap.
   for(const voice of [...voices])if(ctx.currentTime>voice.endsAt+.05)releaseVoice(voice,true);
  }
  function source(group,settings){
   if(!ctx||disposed)return;reclaimEnded();if(voices.size>=150)return;
   const {at=ctx.currentTime+.006,duration=.15,peak=.2,attack=.004,pan=0}=settings;
   const isNoise=settings.noise,src=isNoise?ctx.createBufferSource():ctx.createOscillator();
   if(isNoise){src.buffer=noiseBuffer;src.loop=true;}
   else{
    src.type=settings.type||'sine';src.frequency.setValueAtTime(settings.frequency,at);
    if(settings.endFrequency)src.frequency.exponentialRampToValueAtTime(settings.endFrequency,at+duration);
    if(settings.detune)src.detune.value=settings.detune;
   }
   const envelope=ctx.createGain(),filter=ctx.createBiquadFilter(),nodes=[src,filter,envelope];
   filter.type=settings.filterType||'lowpass';filter.frequency.setValueAtTime(settings.cutoff||(isNoise?2200:3500),at);filter.Q.value=settings.q||.65;
   if(settings.endCutoff)filter.frequency.exponentialRampToValueAtTime(settings.endCutoff,at+duration);
   const a=Math.min(attack,duration*.3),sustain=settings.sustain??.42;
   envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(peak,at+a);
   envelope.gain.exponentialRampToValueAtTime(Math.max(.0001,peak*sustain),at+Math.max(a+.001,duration*.38));
   envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
   src.connect(filter);filter.connect(envelope);
   const bus=group==='music'?musicBus:sfxBus;
   if(ctx.createStereoPanner){const panner=ctx.createStereoPanner();panner.pan.value=pan;envelope.connect(panner);panner.connect(bus);nodes.push(panner);}else envelope.connect(bus);
   const voice={source:src,nodes,group,endsAt:at+duration+.025};voices.add(voice);src.onended=()=>releaseVoice(voice);
   src.start(at);src.stop(voice.endsAt);
  }
  function note(group,n,at,duration,peak,extra={}){source(group,{frequency:midi(n),at,duration,peak,...extra});}
  function noise(group,at,duration,peak,extra={}){source(group,{noise:true,at,duration,peak,...extra});}
  function kick(at,peak=.57){
   source('music',{frequency:158,endFrequency:43,at,duration:.17,peak,type:'sine',cutoff:720,sustain:.12});
   noise('music',at,.018,.035,{filterType:'bandpass',cutoff:1850,sustain:.08});
  }
  function snare(at,ghost=false){
   noise('music',at,ghost?.055:.105,ghost?.075:.21,{filterType:'bandpass',cutoff:1850,q:.7,sustain:.12});
   source('music',{frequency:194,endFrequency:110,at,duration:.075,peak:ghost?.045:.12,type:'triangle',cutoff:1350,sustain:.12});
  }
  function scheduleStep(index,at){
   const bar=Math.floor(index/16)%16,beat=index%16,chord=HARMONY[Math.floor(bar/2)%4],answer=bar>=8;
   // Off-beat, gated stabs replace the previous sustained, reassuring pad.
   if(beat===0||beat===10||(intensity>=3&&beat===6)||(intensity===4&&beat===14)){
    chord.notes.forEach((n,i)=>note('music',n,at+.002*i,SIXTEENTH*1.65,.075,{type:i%2?'triangle':'sawtooth',attack:.004,sustain:.18,cutoff:1200+intensity*110,endCutoff:430,pan:(i-1.5)*.23,detune:i%2?5:-4}));
   }
   // Repeated low ostinato remains audible on small speakers through its octave.
   if(beat%2===0||(intensity>=2&&[3,11].includes(beat))||(intensity===4&&[7,15].includes(beat))){
    const n=chord.bass+([6,14].includes(beat)?12:beat===15?-1:0);
    note('music',n,at,SIXTEENTH*1.38,.25,{type:'sawtooth',cutoff:780,endCutoff:190,sustain:.22});
    note('music',n,at,SIXTEENTH*1.3,.10,{cutoff:240,sustain:.3});
   }
   if([0,8,11].includes(beat)||(intensity>=2&&beat===6)||(intensity===4&&beat===15))kick(at,beat===15?.30:beat===11?.40:.55);
   if(beat===4||beat===12)snare(at);
   if(intensity>=3&&[10,15].includes(beat)&&bar%2===1)snare(at,true);
   if(beat%4===2||(intensity>=2&&beat%2===0)||(intensity>=3&&beat%2===1)){
    noise('music',at,beat===14?.065:.028,beat%4===2?.045:.026,{filterType:'bandpass',cutoff:4900,q:.7,sustain:.1,pan:beat%2?.32:-.32});
   }
   if([0,6,10,14].includes(beat)||(intensity>=3&&beat%2===0)){
    const n=chord.notes[(Math.floor(beat/2)+bar)%chord.notes.length]+12;
    note('music',n,at,SIXTEENTH*1.05,.080,{type:'square',cutoff:1550,endCutoff:650,pan:beat%4?.32:-.32,sustain:.14});
    note('music',n,at+SIXTEENTH*.75,SIXTEENTH*.6,.018,{cutoff:1200,pan:beat%4?-.4:.4,sustain:.1});
   }
   // The last sector adds an uninterrupted sixteenth-note radar pulse.
   if(intensity===4){
    note('music',chord.bass+24+(beat%4===3?7:0),at,SIXTEENTH*.43,.048,{type:'triangle',cutoff:1050,endCutoff:450,sustain:.15,pan:beat%2?.18:-.18});
   }
   if(bar%2===1&&[2,7,10,15].includes(beat)){
    const n=SIGNAL[answer?1:0][(Math.floor(bar/2)*2+Math.floor(beat/4))%8];
    note('music',n,at,SIXTEENTH*1.15,.058,{type:'triangle',attack:.003,cutoff:2200,endCutoff:800,sustain:.18,pan:answer?.17:-.17});
   }
  }
  function schedule(){
   if(!ctx||mode!=='playing'||!preferences.music||disposed)return;
   reclaimEnded();
   if(nextTime<ctx.currentTime-.12)nextTime=ctx.currentTime+.025;
   while(nextTime<ctx.currentTime+.12){scheduleStep(step,nextTime);step=(step+1)%256;nextTime+=SIXTEENTH;}
  }
  function stopScheduler(){if(timer!==null){cancelEvery(timer);timer=null;}}
  function runScheduler(){
   if(!ctx||!unlocked||mode!=='playing'||!preferences.music||timer!==null||disposed)return;
   nextTime=ctx.currentTime+.035;moveGain(musicBus,.21);schedule();timer=every(schedule,25);
  }
  function unlock(){
   if(disposed||!build())return Promise.resolve(false);
   unlocked=true;
   if(!resuming){
    const denied=()=>{resuming=null;unlocked=false;stopScheduler();silence();return false;};
    try{resuming=Promise.resolve(ctx.resume()).then(()=>{resuming=null;if(!disposed)runScheduler();return !disposed;},denied);}
    catch{denied();return Promise.resolve(false);}
   }
   runScheduler();return resuming;
  }
  function setPreferences(next={}){
   if(typeof next.music==='boolean')preferences.music=next.music;
   if(typeof next.sfx==='boolean')preferences.sfx=next.sfx;
   moveGain(musicBus,preferences.music?.21:0,.015);moveGain(sfxBus,preferences.sfx?.64:0,.015);
   if(!preferences.music){stopScheduler();silence('music');}else runScheduler();
   if(!preferences.sfx)silence('sfx');
  }
  function start(){
   if(disposed||mode==='playing')return;
   stopScheduler();silence();mode='playing';step=0;intensity=1;lastEffect.clear();
   runScheduler();
  }
  // Releasing every source also removes its tail, so pause needs no persistent mute
  // gate that could accidentally survive a later resume or newly enabled bus.
  function pause(){if(disposed||mode==='paused')return;mode='paused';stopScheduler();silence();}
  function resume(){if(disposed||mode!=='paused')return;mode='playing';runScheduler();}
  function stop(){if(disposed)return;mode='idle';stopScheduler();silence();step=0;lastEffect.clear();}
  function duck(amount=.5,duration=.3){
   if(!ctx||!preferences.music||mode!=='playing')return;
   const p=musicBus.gain,t=ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(.21*amount,t);p.linearRampToValueAtTime(.21,t+duration);
  }
  function effect(name,value=0){
   if(!ctx||!unlocked||!preferences.sfx||mode==='paused'||disposed)return false;
   const now=ctx.currentTime,previous=lastEffect.get(name),spacing=name==='move'?.055:.035;
   if(previous!==undefined&&now-previous<spacing)return false;
   lastEffect.set(name,now);const t=now+.006;
   const bell=(n,at,d=.16,p=.22,pan=0)=>{
    note('sfx',n,at,d,p,{type:'triangle',attack:.002,cutoff:2900,endCutoff:850,sustain:.13,pan});
    note('sfx',n+12,at,d*.48,p*.10,{cutoff:2800,sustain:.1,pan:-pan});
    note('sfx',n,at+.075,d*.48,p*.07,{cutoff:1400,sustain:.1,pan:-pan});
   };
   switch(name){
    case 'move':
     source('sfx',{frequency:350+Number(value)*60,endFrequency:490+Number(value)*60,at:t,duration:.045,peak:.065,type:'triangle',cutoff:1600,sustain:.1,pan:Math.max(-.65,Math.min(.65,(Number(value)-1)*.65))});break;
    case 'shot':
     source('sfx',{frequency:1180,endFrequency:150,at:t,duration:.09,peak:.23,type:'sawtooth',attack:.0015,cutoff:2400,endCutoff:470,sustain:.12});
     source('sfx',{frequency:170,endFrequency:70,at:t,duration:.065,peak:.12,type:'sine',cutoff:650,sustain:.16});
     noise('sfx',t,.022,.10,{filterType:'bandpass',cutoff:2600,q:.7,sustain:.08});break;
    case 'hit':{
     duck(.70,.17);
     source('sfx',{frequency:145,endFrequency:38,at:t,duration:.15,peak:.36,type:'sine',cutoff:900,sustain:.12});
     noise('sfx',t,.095,.24,{cutoff:2300,endCutoff:380,sustain:.13});
     const n=[74,77,79,81,84,86][Math.min(5,Math.floor(Math.max(0,Number(value)-1)/2))];bell(n,t+.018,.17,.21);break;
    }
    case 'combo':{
     duck(.45,.3);const phrase=Number(value)>=15?[77,81,84,86]:[74,77,81,86];
     phrase.forEach((n,i)=>bell(n,t+i*.05,.18,.20,(i-1.5)*.16));
     source('sfx',{frequency:90,endFrequency:45,at:t,duration:.14,peak:.16,type:'sine',cutoff:400,sustain:.15});break;
    }
    case 'damage':
     duck(.40,.40);noise('sfx',t,.20,.31,{cutoff:1650,endCutoff:220,sustain:.23});
     source('sfx',{frequency:430,endFrequency:82,at:t,duration:.20,peak:.22,type:'square',cutoff:1300,endCutoff:320,sustain:.28});
     source('sfx',{frequency:174,endFrequency:48,at:t+.012,duration:.22,peak:.14,type:'triangle',cutoff:850,sustain:.22});break;
    case 'sector':
     duck(.55,.28);[62,69,73,74].forEach((n,i)=>bell(n,t+i*.065,.17,.16));
     noise('sfx',t,.24,.07,{filterType:'bandpass',cutoff:450,endCutoff:1900,sustain:.4});break;
    case 'tick':{
     const urgent=Number(value)<=3;duck(urgent?.55:.80,urgent?.22:.12);
     for(let i=0;i<(urgent?2:1);i++){
      const at=t+i*.145;
      source('sfx',{frequency:urgent?740:620,endFrequency:urgent?650:560,at,duration:.055,peak:urgent?.13:.085,type:'square',cutoff:1500,endCutoff:800,sustain:.25});
      source('sfx',{frequency:urgent?110:90,endFrequency:55,at,duration:.075,peak:urgent?.17:.10,type:'sine',cutoff:450,sustain:.2});
     }break;
    }
    case 'start':
     [50,50,57,62,69,74].forEach((n,i)=>bell(n,t+i*.055,.19,.17,(i-2.5)*.12));
     noise('sfx',t,.26,.11,{filterType:'bandpass',cutoff:400,endCutoff:2400,sustain:.4});break;
    case 'win':
     [62,65,69,74,81].forEach((n,i)=>bell(n,t+i*.07,.25,.22,(i-2)*.15));
     [50,57,62].forEach(n=>note('sfx',n,t+.24,.55,.085,{type:'triangle',attack:.015,cutoff:1500,sustain:.4}));break;
    case 'lose':
     [69,65,61,50].forEach((n,i)=>bell(n,t+i*.105,.23,.15));
     noise('sfx',t,.25,.08,{cutoff:700,endCutoff:180,sustain:.16});break;
    case 'equip':[74,81,86].forEach((n,i)=>bell(n,t+i*.06,.19,.18));break;
    case 'toggle':bell(77,t,.075,.1);break;
    default:return false;
   }
   return true;
  }
  function dispose(){
   if(disposed)return;stop();disposed=true;for(const node of graph)try{node.disconnect();}catch{}graph.length=0;
   if(ctx&&ctx.close)try{Promise.resolve(ctx.close()).catch(()=>{});}catch{}
  }
  return {unlock,setPreferences,start,pause,resume,stop,effect,setIntensity:value=>{intensity=Math.max(1,Math.min(4,Math.round(Number(value)||1)));},dispose,
   status:()=>({context:ctx?ctx.state:'unavailable',mode,musicRunning:timer!==null,activeVoices:voices.size,musicVoices:[...voices].filter(v=>v.group==='music').length,sfxVoices:[...voices].filter(v=>v.group==='sfx').length,schedulers:timer===null?0:1,step,intensity,bpm:BPM,stepsPerBar:16,loopSeconds:60/BPM*64,music:preferences.music,sfx:preferences.sfx,disposed})};
 }
 const api={create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FlightAudio=api;
})(typeof globalThis!=='undefined'?globalThis:this);
