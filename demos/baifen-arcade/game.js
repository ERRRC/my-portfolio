'use strict';
const $=id=>document.getElementById(id);
const DATA=Training.data;
const canvas=$('world'),ctx=canvas.getContext('2d'),screen=$('screen');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch{return d;}};
const careerKey='fraction-defender-career-v1';
let career=Career.normalize(read(careerKey,{})),careerSaved=true,careerReturn='home',careerMetric='wrong',careerRoute='all',careerLimit=20;
function recordCareer(d,outcome){
 if(careerSaved)career=Career.normalize(read(careerKey,career));
 Career.record(career,Career.describe(d,direction,Training,MathFlight),outcome);
 try{localStorage.setItem(careerKey,JSON.stringify(career));careerSaved=true;}catch{careerSaved=false;}
}
function renderCareer(){
 const totals=Career.totals(career,careerRoute),answered=totals.correct+totals.wrong;
 $('careerCorrect').textContent=totals.correct;$('careerWrong').textContent=totals.wrong;$('careerMissed').textContent=totals.missed;$('careerAccuracy').textContent=answered?Math.round(totals.correct/answered*100)+'%':'—';
 for(const metric of ['wrong','correct'])$('career-'+metric).setAttribute('aria-pressed',careerMetric===metric);
 const ranked=Career.ranking(career,careerMetric,careerRoute,MathFlight),list=$('careerList');list.innerHTML='';
 const scope=careerRoute==='fraction'?'百化分排行':careerRoute==='all'?'训练排行':'知识点排行';
 $('careerRankTitle').textContent=scope+(careerMetric==='wrong'?' · 按答错次数':' · 按答对次数');
 $('careerCount').textContent=ranked.length+(careerRoute==='fraction'?' 道换算题':careerRoute==='all'?' 项':' 个知识点');
 $('careerMore').textContent=careerRoute==='fraction'?'再看 20 道题':careerRoute==='all'?'再看 20 项':'再看 20 个知识点';
 for(const [i,e] of ranked.slice(0,careerLimit).entries()){
  const card=document.createElement('li');card.className='career-row';
  const rank=document.createElement('span');rank.className='career-rank';rank.textContent=String(i+1).padStart(2,'0');
  const content=document.createElement('div');content.className='career-question';
  const tag=document.createElement('small');tag.textContent=MathFlight.routes[e.route].name+(e.kind==='question'?' / 具体换算':' / 知识点');
  const prompt=document.createElement('strong');prompt.className='knowledge-label';prompt.textContent=e.name;
  const detail=document.createElement('p');detail.textContent='答对 '+e.correct+' 次 · 答错 '+e.wrong+' 次 · 漏答 '+e.missed+' 次';
  const coverage=document.createElement('p');coverage.className='career-coverage';const total=e.correct+e.wrong;coverage.textContent=(e.kind==='question'?'':'已练 '+e.questionCount+' 道不同题 · ')+'正确率 '+(total?Math.round(e.correct/total*100)+'%':'—');
  const hint=document.createElement('details'),summary=document.createElement('summary'),answer=document.createElement('p');summary.textContent=e.kind==='question'?'查看换算':'查看知识点方法';answer.textContent=e.rule;hint.append(summary,answer);content.append(tag,prompt,detail,coverage,hint);
  const amount=document.createElement('div');amount.className='career-amount '+careerMetric;amount.textContent=e[careerMetric];const label=document.createElement('small');label.textContent=careerMetric==='wrong'?'次答错':'次答对';amount.append(label);card.append(rank,content,amount);list.append(card);
 }
 $('careerEmpty').hidden=ranked.length>0;$('careerEmpty').textContent=careerMetric==='wrong'?'还没有答错记录。出击后会自动汇总在这里。':'还没有答对记录。击碎正确的陨石，积累训练成绩。';
 $('careerMore').hidden=ranked.length<=careerLimit;
 $('careerNote').textContent=careerSaved?'百化分按具体换算题统计；其余计算题按知识点合并，包含原有记录。有效开火计对错，漏答单列，综合远征归入对应航线。仅保存在当前浏览器。':'当前浏览器未能保存记录，本次打开仍可查看，请勿关闭页面。';
}
function openCareer(){if(!['home','results'].includes(state))return;careerReturn=state;state='career';if(careerSaved)career=Career.normalize(read(careerKey,career));careerLimit=20;$('career').hidden=false;renderCareer();$('closeCareer').focus();}
function closeCareer(){if(state!=='career')return;state=careerReturn;$('career').hidden=true;(state==='home'?$('careerOpen'):$('resultCareer')).focus();}

const art={};
const assetLoader=GameAssets.create({createImage:()=>new Image(),setTimer:(fn,ms)=>setTimeout(fn,ms),clearTimer:id=>clearTimeout(id)}),artRequests=new Set();
function loadArt(key,file,priority=false){
 if(artRequests.has(key))return;artRequests.add(key);
 assetLoader.load('assets/'+file,{priority}).then(img=>{if(!img)return;art[key]=img;for(const r of rocks)applyRockArt(r);});
}
function applyRockArt(r){
 const img=imageReady(art[r.kind])?art[r.kind]:art.rock;
 r.el.classList.toggle('pending-art',!imageReady(img));
 if(imageReady(img))r.el.style.setProperty('--rock-art','url('+img.src+')');
}
const rockTypes=MeteorArt.types,meteorDeck=MeteorArt.createDeck();
let wallet=Hangar.normalize(read('fraction-defender-wallet-v1',{})),runId='',activeSkin=Hangar.skins.find(s=>s.id===wallet.equipped),shopReturn='home',storageAvailable=true,shopFilter='dream';
function walletRead(){return storageAvailable?Hangar.normalize(read('fraction-defender-wallet-v1',wallet)):wallet;}
function walletWrite(next){wallet=next;try{localStorage.setItem('fraction-defender-wallet-v1',JSON.stringify(wallet));}catch{storageAvailable=false;}syncWallet();}
function syncWallet(){$('walletBalance').textContent=wallet.balance;$('shopBalance').textContent=wallet.balance;$('walletNote').textContent=storageAvailable?'积分与皮肤保存在当前浏览器 · 仅外观，无属性加成':'当前浏览器未能保存，积分和皮肤仅本次打开有效';}
function applySkin(){activeSkin=Hangar.skins.find(s=>s.id===wallet.equipped)||Hangar.skins[0];loadArt(activeSkin.id,activeSkin.file,true);$('hangarShip').src='assets/'+activeSkin.file;$('hangarName').textContent=activeSkin.name;$('equippedName').textContent=activeSkin.name;}
function renderShop(){
 wallet=walletRead();syncWallet();$('skinCards').innerHTML='';
 $('skinCards').setAttribute('data-collection',shopFilter);for(const key of ['all','mecha','dream'])$('filter-'+key).setAttribute('aria-pressed',shopFilter===key);
 const visible=Hangar.skins.filter(skin=>shopFilter==='all'||(skin.collection||'mecha')===shopFilter);
 for(const skin of visible){const owned=wallet.owned.includes(skin.id),equipped=wallet.equipped===skin.id,card=document.createElement('article');card.className='skin-card'+(equipped?' equipped':'');card.style.setProperty('--skin-color',skin.color);
 card.innerHTML='<div class="skin-tag">'+skin.tag+'</div><div class="skin-art"><img src="assets/'+skin.file+'" alt="'+skin.name+'外观"></div><h3>'+skin.name+'</h3><p>'+skin.description+'</p><div class="skin-price">'+(owned?'已拥有':'✦ '+skin.price+' 积分')+'</div>';
 const button=document.createElement('button');button.className='skin-buy';button.textContent=equipped?'已装备':owned?'装备':wallet.balance>=skin.price?'兑换并装备':'还差 '+(skin.price-wallet.balance)+' 积分';button.disabled=equipped||(!owned&&wallet.balance<skin.price);button.setAttribute('aria-label',(equipped?'已装备 ':owned?'装备 ':'兑换并装备 ')+skin.name);button.onclick=()=>buySkin(skin.id);card.append(button);$('skinCards').append(card);}
}
function openShop(){if(!['home','results'].includes(state))return;shopReturn=state;state='shop';$('shop').hidden=false;renderShop();$('shopNotice').textContent='';$('closeShop').focus();}
function closeShop(){if(state!=='shop')return;state=shopReturn;$('shop').hidden=true;applySkin();(state==='home'?$('shopOpen'):$('resultShop')).focus();}
function buySkin(id){
 if(state!=='shop')return;const result=Hangar.purchase(walletRead(),id);if(!result.ok){renderShop();$('shopNotice').textContent='积分不足，再出击一局就离它更近了。';return;}
 walletWrite(result.state);applySkin();renderShop();$('shopNotice').textContent=(result.reason==='purchased'?'兑换成功，已装备 ':'已装备 ')+activeSkin.name;audio();soundtrack.effect('equip');$('closeShop').focus();
}
function awardRun(won){const result=Hangar.settle(walletRead(),runId,{score,kills,maxCombo,won});walletWrite(result.state);const a=result.award;$('earnedPoints').textContent='+'+a.total;$('rewardDetail').textContent='得分 '+a.base+' + 连击 '+a.combo+' + 通关 '+a.clear+' · 余额 '+wallet.balance;}
const spawnAltitude=()=>route==='fraction'?164:(W<620?210:179);
const depthOf=r=>Math.max(0,Math.min(1,(r.y-r.origin)/(H-114-r.origin)));
// Logical travel keeps the training deadline unchanged; perspective controls screen position.
const projectedDepth=r=>Math.pow(depthOf(r),1.75);
const rockY=r=>r.origin+(H-114-r.origin)*projectedDepth(r);
const rockX=r=>W*(.5+(r.lane-1)*(.18+.12*projectedDepth(r)));
const rockScale=r=>{const far=W<620?.58:.48;return (far+(1.12-far)*Math.pow(depthOf(r),1.4))*r.size;};

loadArt('ship','starfighter-v3.webp',true);loadArt('rock','asteroid-v3.webp',true);loadArt('space','nebula-v3.webp',true);
for(const type of rockTypes)loadArt(type.key,type.file);

const prefs=read('fraction-defender-v2',{});
let best=Number(prefs.best)||0,sound=prefs.sound!==false,music=typeof prefs.music==='boolean'?prefs.music:sound,reduced=prefs.reduced??matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundtrack=FlightAudio.create({music,sfx:sound});
let W=1000,H=600,state='home',lane=1,shipX=500,rocks=[],bullets=[],particles=[],rings=[],popups=[],id=0,score=0,kills=0,combo=0,maxCombo=0,hp=3,celebrate=0,remaining=60,elapsed=0,wave=1,ammo=null,shotWait=0,invul=0,notice=0,lastTick=0,backgroundTime=0,damageFlash=0,lastBeep=-1;
let fireQueued=false,ammoSince=0,level='foundation',direction='mixed',introduced=new Set(),fractionRecent=[],fractionDirections=[],slowPairs=new Set();
const trainingPrefs=read('fraction-defender-training-v1',{});
let mastery=trainingPrefs.mastery&&typeof trainingPrefs.mastery==='object'?trainingPrefs.mastery:{};
level=trainingPrefs.level==='advanced'?'advanced':'foundation';direction=['forward','reverse','mixed'].includes(trainingPrefs.direction)?trainingPrefs.direction:'mixed';
let fractionGroups=Array.isArray(trainingPrefs.groups)?trainingPrefs.groups.filter(s=>typeof s==='string').slice(-96):[];
const trainingSave=()=>{try{localStorage.setItem('fraction-defender-training-v1',JSON.stringify({mastery,level,direction,groups:fractionGroups}));}catch{}};
const relation=d=>d.question?d.question.prompt+' '+d.question.answer+d.question.unit:Training.fraction(d)+' '+(d.exact?'＝':'≈')+' '+d.p+'%';
const campaign=read('fraction-defender-campaign-v1',{});
let route=MathFlight.routes[campaign.route]?campaign.route:'mixed',records=campaign.records||{},recent=Array.isArray(campaign.recent)?campaign.recent.filter(s=>typeof s==='string').slice(-80):[],reviews=new Map(),roundWait=0,shotsTaken=0,correctShots=0,responseTimes=[];
const campaignSave=()=>{try{localStorage.setItem('fraction-defender-campaign-v1',JSON.stringify({route,records,recent}));}catch{}};
const recordKey=()=>(route==='fraction'?'skill-v20:':'skill-v9:')+route+':'+level+(route==='fraction'?':'+direction:'');
const selectedBest=()=>Number(records[recordKey()])||0;
function clearTargets(){rocks.forEach(r=>r.el.remove());rocks=[];bullets=[];fireQueued=false;}
function showQuestion(){const q=ammo?.question;$('mission').hidden=!q;$('missionPrompt').hidden=!q;$('missionTag').textContent=q?'知识点 · '+Career.knowledge(ammo,direction,MathFlight).name:'';$('missionPrompt').textContent=q?.prompt||'';$('ammoLabel').textContent=!q&&ammo?(ammo.direction==='reverse'?'百分数弹药 · 找分数':'分数弹药 · 找百分数'):'当前弹药';}
function nextFractionRound(){
 clearTargets();const actualDirection=Training.nextDirection(direction,fractionDirections);fractionDirections=[...fractionDirections,actualDirection].slice(-8);
 const next=Training.round(candidates(),mastery,actualDirection,introduced,fractionRecent,Math.random,{level,wave,groups:fractionGroups});
 ammo=next.ammo;introduced.add(ammo.key);fractionRecent=[...fractionRecent,ammo.key].slice(-2);ammoSince=elapsed;
 fractionGroups=[...fractionGroups,next.signature].slice(-96);trainingSave();next.choices.forEach((choice,i)=>spawn(i,spawnAltitude(),choice));
 $('ammoText').textContent=Training.labels(ammo,direction).ammo;showQuestion();
}
function nextMathRound(){
 clearTargets();const q=MathFlight.next(route,wave,level==='advanced',mastery,recent);recent.push(q.signature);recent=recent.slice(-80);campaignSave();
 ammo={key:q.key,question:q};ammoSince=elapsed;$('ammoText').textContent='锁定答案';showQuestion();
 q.choices.forEach((choice,i)=>spawn(i,spawnAltitude(),{...choice,exact:true,question:q}));
}
// Flight time decreases continuously; score, combo and skins never affect it.
function flightSeconds(at=elapsed){
 const progress=Math.max(0,Math.min(1,at/60));
 return route==='fraction'?10.2-4.2*progress:(level==='advanced'?10.4-3.6*progress:13.4-4.2*progress);
}
function openHandbook(){if(state!=='home')return;state='handbook';$('handbook').hidden=false;$('closeBook').focus();}
function closeHandbook(){if(state!=='handbook')return;state='home';$('handbook').hidden=true;$('book').focus();}
function buildHandbook(){
 $('knowledge').innerHTML=Object.entries(MathFlight.routes).filter(([k])=>!['mixed','fraction'].includes(k)).map(([k,v])=>'<section><h3>'+v.name+' · 10 类</h3>'+Object.values(MathFlight.skills).filter(x=>x.route===k).map(x=>'<p><b>'+x.name+'</b> '+x.rule+'</p>').join('')+'</section>').join('');
}
function syncLoadout(){
 $('level').value=level;$('direction').value=direction;$('route').value=route;
 $('directionGroup').hidden=route!=='fraction';$('level').options[0].textContent=route==='fraction'?'基础 · 19 组':'基础 · 渐进干扰';$('level').options[1].textContent=route==='fraction'?'进阶 · 24 组':'进阶 · 强干扰';
 const info=MathFlight.routes[route];$('brief').textContent=info.desc;$('routeTag').textContent=info.name+' · '+info.tag;
 if(route==='fraction'){
 $('lead').innerHTML=direction==='mixed'?'分数与百分数弹药随机切换。<br>看清本题方向，击碎相近选项中的答案。':direction==='reverse'?'你装填百分数，它们携带分数。<br>瞄准对应陨石，一炮击碎。':'你装填分数，它们携带百分数。<br>瞄准对应陨石，一炮击碎。';
 $('exampleAmmo').textContent=direction==='reverse'?'12.5%':'1/8';$('exampleTarget').textContent=direction==='reverse'?'1/8':'12.5%';
 }else{$('lead').innerHTML='读懂战术指令，击碎正确目标。<br>四区持续加压，挑战反应与速算。';$('exampleAmmo').textContent=info.example[0];$('exampleTarget').textContent=info.example[1];}
 $('best').textContent=String(selectedBest()).padStart(5,'0');
}
function assess(d,correct,seconds,outcome=correct?'correct':'wrong'){
 recordCareer(d,outcome);
 if(d.question){const q=d.question,key='math:'+q.skill;const previous=mastery[key]||{need:0,seen:0};const slow=correct&&seconds>q.budget;mastery[key]={need:Math.max(0,Math.min(5,previous.need+(correct?(slow?.6:-.6):1.5))),seen:previous.seen+1};if(!correct||slow)reviews.set(q.signature,{q,reason:correct?'稍慢':'错过'});}
 else if(Training.record(mastery,d,d.direction||direction,correct,seconds))slowPairs.add(d.n);
 trainingSave();
}
let errors=new Map(),stars=Array.from({length:100},()=>({x:Math.random(),y:Math.random(),s:.5+Math.random()*1.6}));
const centers=()=>[W*.2,W*.5,W*.8];
const save=()=>{try{localStorage.setItem('fraction-defender-v2',JSON.stringify({best,sound,music,reduced}));}catch{}};
function syncPrefs(){for(const [id,on,label,icon] of [['sound',sound,'音效','◖'],['music',music,'音乐','♫']]){$(id).setAttribute('aria-pressed',on);$(id).textContent=icon+' '+label+(on?'':'关');$(id).title=label+(on?'已开启，点击关闭':'已关闭，点击开启');}$('motion').setAttribute('aria-pressed',reduced);document.body.classList.toggle('reduced',reduced);}
function audio(){soundtrack.setPreferences({music,sfx:sound});soundtrack.unlock();}
function resize(){const rect=screen.getBoundingClientRect(),depths=rocks.map(depthOf);W=rect.width;H=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);rocks.forEach((r,i)=>{r.origin=spawnAltitude();r.y=r.origin+depths[i]*(H-114-r.origin);});bullets=[];shipX=centers()[lane];positionRocks();updateAmmoPosition();}
function tell(text,seconds=1.8){$('message').textContent=text;$('message').classList.add('show');notice=seconds;$('liveStatus').textContent=text;}
function updateAmmoPosition(){$('ammo').style.left=(lane===0?20:lane===1?50:80)+'%';}
function setLane(value){if(state!=='playing')return;const previous=lane;lane=Math.max(0,Math.min(2,value));updateAmmoPosition();positionRocks();if(previous!==lane)soundtrack.effect('move',lane);}
function updateHUD(){
 $('score').textContent=String(score).padStart(5,'0');$('lives').textContent='◆'.repeat(hp)+'◇'.repeat(3-hp);$('lives').setAttribute('aria-label',hp+' 格护盾');
 $('combo').hidden=combo<2;$('combo').innerHTML=combo+'<small>COMBO</small>';$('progress').style.width=(elapsed/60*100)+'%';
 $('sector').textContent='SECTOR 0'+wave;$('waveLabel').textContent=['热身识别','加速辨别','速算压力','极限拦截'][wave-1];$('clock').textContent=Math.ceil(remaining)+'s · '+MathFlight.routes[route].name;$('clock').classList.toggle('urgent',remaining<=10);
 $('pressureStatus').textContent='新目标航程 ≈ '+flightSeconds().toFixed(1)+' 秒';$('pressureStatus').hidden=!['playing','paused'].includes(state);
}
function candidates(){return Training.pool(level,wave);}
function spawn(l,y=spawnAltitude(),d){
 const label=d.question?d.label:Training.labels(d,direction).target,el=document.createElement('button');el.className='rock';
 el.innerHTML='<span class="pct">'+label+'</span><span class="equals">'+(d.question?(['个百分点','km/h'].includes(d.question.unit)?d.question.unit:d.question.skill==='speed'?'km/h':'目标信号'):'目标信号')+'</span><span class="reticle"></span>';
 el.setAttribute('aria-label','瞄准'+label+'陨石，'+['左','中','右'][l]+'路');el.onclick=()=>setLane(l);$('targets').append(el);
 const type=meteorDeck.next(rocks.map(r=>r.kind));el.style.setProperty('--rock-glow',type.color);el.setAttribute('data-kind',type.name);const rock={id:++id,lane:l,y,origin:y,data:d,el,kind:type.key,color:type.color,spin:Math.random()*150-75,turn:(Math.random()<.5?-1:1)*(16+Math.random()*22),size:.95+Math.random()*.10,speed:1};applyRockArt(rock);rocks.push(rock);positionRocks();return rock;
}
function positionRocks(){for(const r of rocks){const scale=rockScale(r);r.el.style.left=rockX(r)+'px';r.el.style.top=rockY(r)+'px';r.el.style.setProperty('--depth',scale);r.el.style.setProperty('--number-size',(W<620?18:23)/scale+'px');r.el.style.setProperty('--caption-size',(W<620?7:8)/scale+'px');r.el.style.setProperty('--rotation',(r.spin+(reduced?0:elapsed*r.turn))+'deg');r.el.classList.toggle('aim',r.lane===lane);r.el.classList.toggle('danger',depthOf(r)>.83);}}
function reload(){
 clearTargets();ammo=null;roundWait=route==='fraction'?.45:.55;$('ammoText').textContent='装填中';showQuestion();
}
function removeRock(r){r.el.remove();rocks=rocks.filter(x=>x!==r);}
function burstParticles(x,y,color,count=35){if(reduced)return;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=45+Math.random()*170;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.5+Math.random()*.5,color,angle:Math.random()*6,rock:i%5===0,size:2+Math.random()*4});}}
function explosion(x,y,color,large=false){burstParticles(x,y,color,large?70:30);rings.push({x,y,r:8,life:large?.8:.45,color});}
function floating(text,x,y){popups.push({text,x,y,life:1});}
function launch(){if(state!=='playing'||!ammo||bullets.length)return;if(shotWait>0||Math.abs(shipX-centers()[lane])>8){fireQueued=true;return;}const target=rocks.find(r=>r.lane===lane);if(!target){tell('这条航道已清空，换个方向',.9);return;}const correct=ammo.key===target.data.key;shotsTaken++;if(correct){correctShots++;responseTimes.push(Math.max(0,elapsed-ammoSince));}assess(ammo,correct,elapsed-ammoSince);bullets.push({x:centers()[lane],y:H-95,target:target.id,n:ammo.n,key:ammo.key,data:ammo,trail:[]});shotWait=.25;soundtrack.effect('shot');}
function damage(reason,d){
 if(state!=='playing')return;combo=0;celebrate=0;screen.classList.remove('celebrate');if(d&&!d.question&&ammo?.key===d.key)errors.set(d.n,(errors.get(d.n)||0)+1);
 tell(reason,d?.question?4:2.7);if(invul<=0){hp--;invul=1.1;damageFlash=.25;screen.classList.remove('hit');void screen.offsetWidth;screen.classList.add('hit');soundtrack.effect('damage');explosion(centers()[lane],H-70,'#ff718b');}updateHUD();if(hp<=0)finish(false);
}
function hit(r,b){
 if(b.key!==r.data.key){const expected=b.data;damage('击错了！'+(expected.question?expected.question.hint:relation(expected)),expected);explosion(rockX(r),rockY(r),'#ff8394');return;}
 kills++;combo++;maxCombo=Math.max(maxCombo,combo);const pts=100+Math.min(combo-1,10)*10;score+=pts;soundtrack.effect('hit',combo);explosion(rockX(r),rockY(r),r.color);floating('+'+pts,rockX(r),rockY(r));removeRock(r);
 // Every hit advances one question; every fifth only adds audiovisual celebration.
 if(combo%5===0){celebrate=1.2;screen.classList.add('celebrate');tell(combo+' 连击 · 精准拦截！',1.2);soundtrack.effect('combo',combo);}
 reload();updateHUD();
}
function start(){
 wallet=walletRead();applySkin();runId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);soundtrack.stop();audio();state='playing';clearTargets();particles=[];rings=[];popups=[];score=kills=combo=maxCombo=celebrate=elapsed=0;remaining=60;hp=3;wave=1;lane=1;shipX=centers()[lane];shotWait=invul=0;
 errors=new Map();slowPairs=new Set();introduced=new Set();fractionRecent=[];fractionDirections=[];reviews=new Map();roundWait=shotsTaken=correctShots=0;responseTimes=[];meteorDeck.reset();
 document.body.classList.add('in-flight');resize();$('loadout').hidden=true;lastBeep=-1;screen.classList.remove('celebrate');screen.classList.toggle('math-mode',route!=='fraction');
 for(const id of ['home','results','paused','handbook','mission','shop'])$(id).hidden=true;$('ammo').hidden=false;$('pause').hidden=false;
 if(route==='fraction')nextFractionRound();else nextMathRound();
 updateAmmoPosition();updateHUD();tell(route==='fraction'?(direction==='mixed'?'双向混合 · 看清方向后开火':(direction==='reverse'?'百分数 → 找分数':'分数 → 找百分数')+' · 瞄准后开火'):'读上方指令 → 瞄准答案 → 开火',3);soundtrack.setIntensity(1);soundtrack.start();soundtrack.effect('start');$('fire').focus();lastTick=performance.now();
}
function pause(){if(state!=='playing')return;state='paused';$('paused').hidden=false;$('pause').hidden=true;soundtrack.pause();$('resume').focus();}
function resume(){if(state!=='paused')return;audio();state='playing';soundtrack.resume();$('paused').hidden=true;$('pause').hidden=false;lastTick=performance.now();$('fire').focus();}
function finish(won){
 if(!['playing','paused'].includes(state))return;state='results';soundtrack.stop();awardRun(won);for(const id of ['paused','pause','mission'])$(id).hidden=true;$('message').classList.remove('show');screen.classList.remove('celebrate');
 const isRecord=score>selectedBest();if(isRecord)records[recordKey()]=score;if(score>best)best=score;save();campaignSave();$('best').textContent=String(selectedBest()).padStart(5,'0');
 $('resultTag').textContent=isRecord?'NEW RECORD / 航线新纪录':won?'MISSION COMPLETE':'MISSION REPORT';$('resultTitle').textContent=won?'成功守住星域！':hp<=0?'护盾耗尽，下次再战。':'本次出击结束';$('resultScore').textContent=score;$('kills').textContent=kills;$('maxCombo').textContent=maxCombo;$('survived').textContent=Math.round(elapsed)+'s';
 if(route==='fraction'){const missed=[...new Set([...errors.keys(),...slowPairs])].slice(0,6).map(n=>DATA.find(d=>d.n===n));$('review').innerHTML=missed.length?'下次重点拦截 · 已提高出现机会<br>'+missed.map(d=>'<span>'+relation(d)+' · '+(errors.has(d.n)?'错过':'稍慢')+'</span>').join(''):kills?'精准命中！换条航线，试试把百化分用起来。':'先看角色上方的弹药，再瞄准对应数值。';}
 else $('review').innerHTML=reviews.size?'下次重点拦截 · 同类知识会更常出现'+[...reviews.values()].slice(-4).map(({q,reason})=>'<div class="review-item"><b>'+q.name+' · '+reason+'</b><br>'+q.prompt+'<br><em>'+q.hint+'</em></div>').join(''):'本次没有错题或慢题。试试进阶数值或综合远征！';
 const accuracy=shotsTaken?Math.round(correctShots/shotsTaken*100)+'%':'—';const mean=responseTimes.length?(responseTimes.reduce((a,b)=>a+b,0)/responseTimes.length).toFixed(1)+' 秒':'—';$('resultTraining').textContent='到达第 '+wave+' 区 · 开火命中率 '+accuracy+' · 正确作答均时 '+mean;
 $('results').hidden=false;$('again').focus();soundtrack.effect(won||isRecord?'win':'lose');if(won||isRecord){explosion(W*.25,H*.3,'#7df9ca',true);explosion(W*.75,H*.3,'#ffd779',true);}
}
function home(){
 soundtrack.stop();
 document.body.classList.remove('in-flight');
 state='home';wallet=walletRead();syncWallet();applySkin();$('loadout').hidden=false;syncLoadout();clearTargets();particles=[];rings=[];popups=[];for(const id of ['results','ammo','combo','mission','handbook','shop'])$(id).hidden=true;$('home').hidden=false;$('message').classList.remove('show');screen.classList.remove('celebrate','math-mode');lane=1;shipX=centers()[lane];score=combo=0;hp=3;wave=1;remaining=60;elapsed=celebrate=0;updateHUD();$('start').focus();
 resize();
}
function update(dt){
 if(state!=='playing')return;
 remaining=Math.max(0,remaining-dt);elapsed=60-remaining;notice-=dt;if(notice<=0)$('message').classList.remove('show');shotWait=Math.max(0,shotWait-dt);invul=Math.max(0,invul-dt);celebrate=Math.max(0,celebrate-dt);if(celebrate===0)screen.classList.remove('celebrate');
 const newWave=Math.min(4,Math.floor(elapsed/15)+1);if(newWave!==wave){wave=newWave;tell('第 '+wave+' 区 · 速度提升，保持精准',1.6);soundtrack.setIntensity(wave);soundtrack.effect('sector',wave);}
 shipX+=(centers()[lane]-shipX)*Math.min(1,dt*19);if(fireQueued&&Math.abs(shipX-centers()[lane])<=8){fireQueued=false;launch();}
 if(!ammo){roundWait-=dt;if(roundWait<=0){if(route==='fraction')nextFractionRound();else nextMathRound();}}
 for(const r of [...rocks]){
  const velocity=(H-114-r.origin)/flightSeconds();
  r.y+=velocity*r.speed*dt;
  if(r.y>=H-114){
   explosion(centers()[r.lane],H-110,'#ff718b');
   const missed=ammo;assess(missed,false,elapsed-ammoSince,'missed');damage('目标逃逸！'+(missed.question?missed.question.hint:relation(missed)),missed);if(state!=='playing')return;reload();break;
  }
 }
 for(const b of [...bullets]){b.trail.push({x:b.x,y:b.y});if(b.trail.length>8)b.trail.shift();b.y-=Math.max(800,H*1.6)*dt;const target=rocks.find(r=>r.id===b.target);if(target)b.x+=(rockX(target)-b.x)*Math.min(1,dt*12);if(!target||b.y<70){bullets=bullets.filter(x=>x!==b);}else if(b.y<=rockY(target)+30*rockScale(target)){bullets=bullets.filter(x=>x!==b);hit(target,b);if(state!=='playing')return;}}
 const sec=Math.ceil(remaining);if(sec<=10&&sec>0&&sec!==lastBeep)soundtrack.effect('tick',sec);lastBeep=sec;positionRocks();updateHUD();if(remaining<=0)finish(true);
}
function imageReady(img){return img&&img.complete&&img.naturalWidth>0;}
function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function drawRock(x,y,size,angle,opacity=1,kind='rock'){const img=art[kind]||art.rock;if(!imageReady(img))return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=opacity;ctx.drawImage(img,-size/2,-size/2,size,size);ctx.restore();}
function drawMeteorTrails(){
 if(reduced||!['playing','paused'].includes(state))return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const r of rocks){
  const depth=depthOf(r),x=rockX(r),y=rockY(r),dx=W*(r.lane-1)*.12,dy=H-114-r.origin;
  const norm=Math.hypot(dx,dy),ux=dx/norm,uy=dy/norm,px=-uy,py=ux;
  const length=(45+depth*110)*(1+(wave-1)*.08),width=(W<620?8:11)+depth*10;
  const tx=x-ux*length,ty=y-uy*length;
  const gradient=ctx.createLinearGradient(tx,ty,x,y);gradient.addColorStop(0,r.color+'00');gradient.addColorStop(.5,r.color+'12');gradient.addColorStop(1,r.color+'65');
  ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(x+px*width,y+py*width);ctx.lineTo(x-px*width,y-py*width);ctx.closePath();ctx.fill();
  // Glowing slivers slide backward along each wake. They never affect hit detection.
  for(let i=0;i<7;i++){
   const t=(elapsed*(.65+depth*.6)+i/7+r.id*.137)%1,side=Math.sin(i*2.7+r.id)*width*(.5+t);
   const sx=x-ux*length*t+px*side,sy=y-uy*length*t+py*side,streak=5+depth*13;
   ctx.globalAlpha=(1-t)*(.25+depth*.35);ctx.strokeStyle=r.color;ctx.lineWidth=i%3===0?1.6:.8;
   ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-ux*streak,sy-uy*streak);ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 ctx.restore();
}
function draw(dt){
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#061020';ctx.fillRect(0,0,W,H);
 if(imageReady(art.space)){const img=art.space;const scale=Math.max(W/img.naturalWidth,H/img.naturalHeight)*1.035;const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;const shift=reduced?0:Math.sin(backgroundTime*.08)*5;ctx.drawImage(img,(W-dw)*(W<620?.72:.5)+shift,(H-dh)*.5,dw,dh);}
 const veil=ctx.createLinearGradient(0,0,0,H);veil.addColorStop(0,'#030b1829');veil.addColorStop(.45,'#030b1805');veil.addColorStop(1,'#030b183d');ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
 if(celebrate>0)glow(shipX,H-80,H*.8,'rgba(60,255,210,.16)');
 for(const s of stars){
  if(!reduced&&['playing','paused'].includes(state)){
   const t=(s.y+backgroundTime*(.025+s.s*.008))%1,d=t*t,x=W*.5+(s.x-.5)*W*(.20+d*1.3),y=90+d*(H-90);
   ctx.globalAlpha=.08+d*.32;ctx.strokeStyle='#b3dfff';ctx.lineWidth=s.s*.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-(s.x-.5)*(3+d*12),y-(2+d*(7+wave*2)));ctx.stroke();
  }else{const y=(s.y*H+backgroundTime*(reduced?0:s.s*7))%H;ctx.globalAlpha=.1+s.s*.12;ctx.fillStyle='#c9e7ff';ctx.fillRect(s.x*W,y,s.s*.7,s.s*.7);}
 }ctx.globalAlpha=1;
 drawMeteorTrails();
 const ground=H-108;
 ctx.save();ctx.shadowColor='#61e4f5';ctx.shadowBlur=10;ctx.strokeStyle=invul>0?'#ff719b88':'#78d5e83d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(12,ground);ctx.lineTo(W-12,ground);ctx.stroke();ctx.shadowBlur=0;
 for(const x of centers()){ctx.strokeStyle='#a1f2ff75';ctx.beginPath();ctx.moveTo(x-18,ground);ctx.lineTo(x-12,ground+4);ctx.lineTo(x+12,ground+4);ctx.lineTo(x+18,ground);ctx.stroke();}
 ctx.font='8px "Segoe UI"';ctx.fillStyle='#a1c4d288';ctx.fillText('ORBITAL SHIELD',14,ground-9);ctx.restore();
 if(state==='home'){const demo=[{x:.12,y:.2,s:58},{x:.86,y:.7,s:96},{x:.09,y:.82,s:44}];for(let i=0;i<demo.length;i++){const d=demo[i];drawRock(d.x*W,d.y*H+(reduced?0:Math.sin(backgroundTime*.5+i)*7),d.s,backgroundTime*(reduced?0:.04)+i,.5,rockTypes[i].key);}}
 if(state==='playing'){const beam=ctx.createLinearGradient(shipX,H-110,shipX,90);beam.addColorStop(0,'#6de6ff30');beam.addColorStop(1,'#6de6ff00');ctx.strokeStyle=beam;ctx.setLineDash([2,11]);ctx.beginPath();ctx.moveTo(shipX,H-110);ctx.lineTo(shipX,100);ctx.stroke();ctx.setLineDash([]);}
 if(state!=='home'){
  const x=shipX,y=H-95,size=W<620?91:108;
  ctx.save();ctx.translate(x,y+(activeSkin.effect&&!reduced?Math.sin(backgroundTime*3)*2:0));
  if(invul>0&&Math.floor(backgroundTime*12)%2===0)ctx.globalAlpha=.35;
  ctx.rotate(reduced?0:Math.max(-.14,Math.min(.14,(centers()[lane]-shipX)*.0016)));
  const thrust=reduced?1:1+Math.sin(backgroundTime*24)*.13;
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(activeSkin.effect){
   glow(0,size*.12,size*.38,activeSkin.color+'44');
   for(let i=0;i<5;i++){const t=reduced?i/5:(backgroundTime*.55+i/5)%1;const px=Math.sin(i*2.4+t*2)*size*.20,py=size*(.28+t*.21);ctx.globalAlpha=(1-t)*.65;ctx.fillStyle=activeSkin.color;ctx.strokeStyle=activeSkin.color;ctx.lineWidth=1;
    ctx.beginPath();if(activeSkin.effect==='moon'){const r=2.3;ctx.moveTo(px,py-r);ctx.lineTo(px+r,py);ctx.lineTo(px,py+r);ctx.lineTo(px-r,py);ctx.closePath();ctx.fill();}else if(activeSkin.effect==='petal'){ctx.ellipse(px,py,2,3.3,t*3,0,Math.PI*2);ctx.fill();}else{ctx.arc(px,py,2+t*2,0,Math.PI*2);ctx.stroke();}}
  }else{glow(-size*.13,size*.32,19*thrust,celebrate>0?'#ffb851aa':activeSkin.color+'77');glow(size*.13,size*.32,19*thrust,celebrate>0?'#ffb851aa':activeSkin.color+'77');}ctx.restore();
  const shipArt=imageReady(art[activeSkin.id])?art[activeSkin.id]:art.ship;
  if(imageReady(shipArt))ctx.drawImage(shipArt,-size/2,-size/2,size,size);
  else{ctx.fillStyle=activeSkin.color;ctx.strokeStyle='#effcff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-size*.35);ctx.lineTo(size*.30,size*.25);ctx.lineTo(0,size*.13);ctx.lineTo(-size*.30,size*.25);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.restore();
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const b of bullets){
  for(let i=0;i<b.trail.length;i++){const p=b.trail[i];ctx.globalAlpha=i/b.trail.length*.28;ctx.fillStyle=celebrate>0?'#ffd779':activeSkin.color;ctx.fillRect(p.x-2,p.y,4,14);}
  ctx.globalAlpha=1;glow(b.x,b.y,18,celebrate>0?'#ffb85e88':activeSkin.color+'88');ctx.strokeStyle=celebrate>0?'#ffcb70':activeSkin.color;ctx.shadowBlur=12;ctx.shadowColor=ctx.strokeStyle;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(b.x,b.y+20);ctx.lineTo(b.x,b.y-9);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke();
 }ctx.restore();
 const animate=state==='playing'||state==='results'||state==='home';
 for(const p of particles){
  if(animate){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=55*dt;p.life-=dt;p.angle+=dt*3;}
  ctx.globalAlpha=Math.max(0,p.life);
  if(p.rock){drawRock(p.x,p.y,p.size*3,p.angle,Math.max(0,p.life));}
  else{ctx.strokeStyle=p.color;ctx.lineWidth=p.size*.45;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);ctx.stroke();}
 }ctx.globalAlpha=1;particles=particles.filter(p=>p.life>0);
 for(const r of rings){
  if(animate){r.life-=dt;r.r+=dt*(r.life>.8?1000:240);}
  if(!reduced){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,Math.min(1,r.life));if(r.r<100){glow(r.x,r.y,r.r*.85,r.color+'bb');glow(r.x,r.y,r.r*.28,'#ffffffdd');}ctx.strokeStyle=r.color;ctx.lineWidth=r.r<50?3:1.3;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke();ctx.scale(1,.3);ctx.beginPath();ctx.arc(r.x,r.y/.3,r.r*1.35,0,Math.PI*2);ctx.stroke();ctx.restore();}
 }rings=rings.filter(r=>r.life>0);
 for(const p of popups){if(animate){p.life-=dt;if(!reduced)p.y-=dt*40;}ctx.globalAlpha=Math.max(0,p.life);ctx.font='700 24px Consolas';ctx.textAlign='center';ctx.fillStyle='#ffe5a1';ctx.shadowColor='#38291b';ctx.shadowBlur=7;ctx.fillText(p.text,p.x,p.y);}ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.textAlign='left';popups=popups.filter(p=>p.life>0);
 if(damageFlash>0){damageFlash-=dt;ctx.fillStyle='rgba(255,70,105,'+Math.max(0,damageFlash*.55)+')';ctx.fillRect(0,0,W,H);}
}
function frame(now){const dt=Math.min(.05,Math.max(0,(now-lastTick)/1000));lastTick=now;if(!['paused','handbook','shop','career'].includes(state))backgroundTime+=dt;if(state==='playing')update(dt);draw(dt);requestAnimationFrame(frame);}
$('careerOpen').onclick=openCareer;$('resultCareer').onclick=openCareer;$('closeCareer').onclick=closeCareer;
for(const metric of ['wrong','correct'])$('career-'+metric).onclick=()=>{careerMetric=metric;careerLimit=20;renderCareer();};
$('careerRoute').onchange=()=>{careerRoute=$('careerRoute').value;careerLimit=20;renderCareer();};
$('careerMore').onclick=()=>{careerLimit+=20;renderCareer();};
for(const key of ['all','mecha','dream'])$('filter-'+key).onclick=()=>{shopFilter=key;renderShop();$('shopNotice').textContent='';};
$('shopOpen').onclick=openShop;$('resultShop').onclick=openShop;$('closeShop').onclick=closeShop;syncWallet();applySkin();
$('route').onchange=()=>{route=$('route').value;syncLoadout();campaignSave();};$('book').onclick=openHandbook;$('closeBook').onclick=closeHandbook;buildHandbook();
$('level').onchange=()=>{level=$('level').value;syncLoadout();trainingSave();};$('direction').onchange=()=>{direction=$('direction').value;syncLoadout();trainingSave();};syncLoadout();
$('start').onclick=start;$('again').onclick=start;$('back').onclick=home;$('pause').onclick=pause;$('resume').onclick=resume;$('quit').onclick=()=>finish(false);$('left').onclick=()=>setLane(lane-1);$('right').onclick=()=>setLane(lane+1);$('fire').onclick=launch;
$('sound').onclick=()=>{sound=!sound;audio();syncPrefs();save();if(sound)soundtrack.effect('toggle');};$('music').onclick=()=>{music=!music;audio();syncPrefs();save();};$('motion').onclick=()=>{reduced=!reduced;syncPrefs();save();};
document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='Tab'&&(['paused','results','handbook','shop','career'].includes(state))){const container=$({paused:'paused',results:'results',handbook:'handbook',shop:'shop',career:'career'}[state]);const buttons=[...container.querySelectorAll('button:not([disabled]):not([hidden]),select,summary')];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}return;}if(e.key==='Escape'&&state==='career'){e.preventDefault();closeCareer();return;}if(e.key==='Escape'&&state==='shop'){e.preventDefault();closeShop();return;}if(e.key==='Escape'&&state==='handbook'){e.preventDefault();closeHandbook();return;}if(e.key==='Escape'||e.key.toLowerCase()==='p'){if(state==='playing'){e.preventDefault();pause();}else if(state==='paused'){e.preventDefault();resume();}return;}if(state!=='playing')return;if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();setLane(lane-1);}if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();setLane(lane+1);}if(e.code==='Space'||e.key===' '){e.preventDefault();launch();}});
window.addEventListener('storage',e=>{if(e.key==='fraction-defender-wallet-v1'){wallet=walletRead();syncWallet();if(state==='shop')renderShop();if(state==='home')applySkin();}});
// Finish wiring the game before enabling play; image requests never gate this.
$('start').disabled=false;$('start').textContent='出击！保卫星域 ↗';
function suspendAudio(){if(state==='playing')pause();else if(state!=='paused')soundtrack.stop();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendAudio();});window.addEventListener('resize',resize);window.addEventListener('pagehide',()=>{save();suspendAudio();});syncPrefs();resize();$('best').textContent=String(selectedBest()).padStart(5,'0');requestAnimationFrame(frame);
