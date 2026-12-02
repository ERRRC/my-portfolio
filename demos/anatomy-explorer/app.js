(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const data = window.ATLAS_DATA;
  if (!data || !window.ATLAS_SVG) {
    $('svgMount').innerHTML='<p style="padding:40px;color:#c5dad8">图谱加载失败，请刷新页面重试。</p>';
    return;
  }
  const ids=Object.keys(data), defaults=['organs','arteries','veins'], homeLayers=['skeleton','organs'];
  const systems={organs:{name:'内脏器官',color:'#d8ac91'},arteries:{name:'动脉系统',color:'#dd8174'},veins:{name:'静脉系统',color:'#73a9d4'},skeleton:{name:'骨骼系统',color:'#c3c5ad'},nervous:{name:'神经系统',color:'#d3bc74'}};
  let saved={};try{saved=JSON.parse(localStorage.getItem('human-atlas-study-v1')||'{}')||{};}catch{}
  const state={selected:'heart',visible:new Set(homeLayers),visited:new Set((saved.visited||[]).filter(id=>data[id])),learned:new Set((saved.learned||[]).filter(id=>data[id])),zoom:1,pan:{x:0,y:0},quiz:null,flowIndex:-1,flowTimer:null,mode:'explore'};
  let svg,panGroup,labelGroup,drag=null,toastTimer,flowPrevious=null,quizPrevious=null;
  const ns='http://www.w3.org/2000/svg';
  const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
  const make=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
  function save(){try{localStorage.setItem('human-atlas-study-v1',JSON.stringify({visited:[...state.visited],learned:[...state.learned]}));}catch{}}
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2300);}
  function progress(){$('visitedCount').textContent=state.visited.size;$('totalCount').textContent='/ '+ids.length;}
  function renderLayers(){
    $('layerControls').innerHTML=Object.entries(systems).map(([id,s])=>`<label class="layer"><span class="dot" style="--dot:${s.color}"></span><span class="name">${s.name}</span><span class="count">${ids.filter(k=>data[k].system===id).length}</span><input type="checkbox" data-layer-toggle="${id}" aria-label="显示${s.name}" ${state.visible.has(id)?'checked':''}></label>`).join('');
    const currentPlateTarget=state.mode==='quiz'&&state.quiz&&!state.quiz.finished?state.quiz.pool[state.quiz.index]:state.selected;
    const renalView=['kidneys','ureters'].includes(currentPlateTarget);
    $('layerSummary').textContent=(renalView&&state.visible.has('organs')?'肾与尿路显露 · ':'')+([...state.visible].map(id=>systems[id].name.replace('系统','').replace('内脏','')).join(' + ')||'已隐藏全部图层');
    for(const layer of svg.querySelectorAll('.anatomy-layer')) layer.classList.toggle('is-hidden',!state.visible.has(layer.dataset.layer));
    const organLayer=svg.querySelector('[data-layer="organs"]');organLayer.classList.toggle('renal-view',renalView);
    renderList();renderLabels();
  }
  function renderList(){
    if(state.mode==='quiz'){$('listTitle').textContent='在人体图中作答';$('resultCount').textContent='';$('structureList').innerHTML='<p class="empty">名称标注与结构目录暂时收起。<br>在图中找到题目指定的结构。</p>';return;}
    const q=$('search').value.trim().toLowerCase();
    const matches=ids.filter(id=>{const d=data[id];return (!q?state.visible.has(d.system):[d.name,d.english,id,...(Array.isArray(d.keywords)?d.keywords:[d.keywords||''])].join(' ').toLowerCase().includes(q));});
    $('listTitle').textContent=q?'搜索结果':'结构目录';$('resultCount').textContent=matches.length+' 个结构';
    $('structureList').innerHTML=matches.length?matches.map(id=>`<button class="structure-item ${id===state.selected?'selected':''}" data-select="${id}" aria-pressed="${id===state.selected}"><span class="dot" style="--dot:${systems[data[id].system].color}"></span><span>${esc(data[id].name)}</span><span class="en">${esc(data[id].english)}</span>${state.visited.has(id)?'<span class="visited" aria-label="已探索">✓</span>':''}</button>`).join(''):'<p class="empty">没有找到对应结构。<br>试试“肝”“aorta”或“骨骼”。</p>';
  }
  function renderDetail(){
    const d=data[state.selected];
    $('structureIndex').textContent=String(ids.indexOf(state.selected)+1).padStart(2,'0')+' / '+ids.length;
    if(state.mode==='quiz'&&state.quiz&&!state.quiz.answered){const target=state.quiz.pool[state.quiz.index];$('detailContent').innerHTML=`<h2 class="detail-name">请找到<br>${esc(data[target].name)}</h2><p class="detail-en">FIND IT ON THE BODY</p><div class="detail-section"><p>可以缩放与拖动人体图。点击结构提交答案，答对后显示结构档案。</p><p id="quizSidebarFeedback" style="margin-top:16px" aria-live="polite">先观察所在区域，再判断形状。</p></div><div class="quiz-actions"><button id="quizSideHint" class="quiet-button">位置提示</button><button id="quizSideSkip" class="quiet-button">查看答案</button></div>`;$('structureIndex').textContent='第 '+(state.quiz.index+1)+' / '+state.quiz.pool.length+' 题';$('quizSideHint').onclick=()=>$('quizHint')?.click();$('quizSideSkip').onclick=()=>$('quizSkip')?.click();return;}
    $('detailContent').innerHTML=`<h2 class="detail-name">${esc(d.name)}</h2><p class="detail-en">${esc(d.english)}</p><div class="detail-tags"><span class="tag"><i class="dot" style="--dot:${systems[d.system].color}"></i>${systems[d.system].name}</span><span class="tag region">${esc(d.region)}</span></div><section class="detail-section"><h3><span>⌖</span>在哪里</h3><p>${esc(d.location)}</p></section><section class="detail-section"><h3><span>↗</span>它的作用</h3><p>${esc(d.function)}</p></section><section class="detail-section"><h3><span>⇄</span>与身体的联系</h3><p>${esc(d.connections)}</p></section><section class="fact"><h3>换个角度记住它</h3><p>${esc(d.fact)}</p></section><div class="detail-footer"><a class="source-link" href="${esc(d.source)}" target="_blank" rel="noopener noreferrer">查看教材来源 ↗</a><button class="learn-button ${state.learned.has(state.selected)?'marked':''}" id="markLearned">${state.learned.has(state.selected)?'✓ 已掌握':'＋ 标记已掌握'}</button></div>`;
    if(window.ATLAS_DETAILS?.[state.selected]){const button=document.createElement('button');button.className='detail-open-button';button.innerHTML='<span><strong>查看精细解剖</strong><small>独立图板 · 剖面与结构标注</small></span><span>↗</span>';button.onclick=()=>openFineDetail(state.selected);$('detailContent').querySelector('.detail-tags').after(button);}
    $('markLearned').onclick=()=>{if(state.learned.has(state.selected))state.learned.delete(state.selected);else{state.learned.add(state.selected);state.visited.add(state.selected);}save();progress();renderDetail();renderList();};
  }
  function select(id,{visit=true,ensure=true}={}){
    if(!data[id])return;
    state.selected=id;
    if(ensure)state.visible.add(data[id].system);
    if(visit){state.visited.add(id);save();progress();}
    svg.querySelectorAll('.structure').forEach(g=>g.classList.toggle('selected',g.dataset.id===id));
    renderLayers();renderDetail();
  }
  function anchor(id){const g=svg.querySelector(`.structure[data-id="${id}"]`);if(!g)return{x:320,y:350};if(g.dataset.anchor){const a=g.dataset.anchor.split(',').map(Number);if(a.length===2&&a.every(Number.isFinite))return{x:a[0],y:a[1]};}try{const b=g.getBBox();return{x:b.x+b.width/2,y:b.y+b.height/2};}catch{return{x:320,y:350};}}
  function renderLabels(){
    if(!labelGroup)return;labelGroup.replaceChildren();
    if(!$('labelsToggle').checked||state.mode==='quiz')return;
    const vascularOnly=state.visible.size===1&&['arteries','veins'].some(s=>state.visible.has(s));
    const vascularIds=state.visible.has('arteries')?['carotid','subclavianartery','pulmonaryartery','aorta','renalartery','iliacartery','femoralartery']:['jugular','subclavianvein','pulmonaryvein','venacava','renalvein','iliacvein','femoralvein'];
    const priority=vascularOnly?[state.selected,...vascularIds]:state.visible.has('skeleton')?[state.selected,'skull','clavicle','ribs','liver','stomach','pelvis','femur','tibia','humerus','radius']:[state.selected,'lungs','liver','stomach','kidneys','bladder','aorta','venacava','carotid','femoralartery','brain','spinalcord'];
    const isRenal=svg.querySelector('[data-layer="organs"]').classList.contains('renal-view');
    const visible=[...new Set(isRenal?[state.selected,'kidneys','ureters','bladder',...priority.filter(id=>data[id]?.system!=='organs')]:priority)].filter(id=>data[id]&&state.visible.has(data[id].system)&&(isRenal||!['kidneys','ureters'].includes(id))).slice(0,9);
    const positions=visible.map(id=>{const a=anchor(id),x=320+state.pan.x+state.zoom*(a.x-320),y=500+state.pan.y+state.zoom*(a.y-500);return{id,x,y,side:x<319?'left':'right'};}).filter(p=>p.x>10&&p.x<630&&p.y>55&&p.y<940);
    if(positions.filter(p=>p.side==='right').length>6){let count=0;for(const p of positions){if(p.side==='right'&&count++%3===0)p.side='left';}}
    const bounds=$('svgMount').getBoundingClientRect(),scale=Math.min(bounds.width/640,bounds.height/1000)||1,fontSize=Math.max(16,10.5/scale);
    for(const side of ['left','right']){
      const a=positions.filter(p=>p.side===side).sort((p,q)=>p.y-q.y);let prev=40;
      for(let i=0;i<a.length;i++){
        const v=a[i],ly=Math.max(prev+38,Math.min(v.y,930-(a.length-1-i)*38));prev=ly;
        const gx=side==='left'?70:570,lineEnd=side==='left'?181:459;
        const g=make('g',{class:'svg-label'+(v.id===state.selected?' selected':'')});
        g.append(make('line',{x1:v.x,y1:v.y,x2:lineEnd,y2:ly-5}));g.append(make('circle',{cx:v.x,cy:v.y,r:2,class:'label-node'}));
        if(v.id===state.selected&&['arteries','veins'].includes(data[v.id].system))g.append(make('circle',{cx:v.x,cy:v.y,r:7,class:'vascular-location'}));
        const t=make('text',{x:gx,y:ly,'text-anchor':side==='left'?'start':'end','font-size':fontSize});t.textContent=v.id==='venacava'?'腔静脉':data[v.id].name;g.append(t);labelGroup.append(g);
      }
    }
  }
  function transform(){panGroup.setAttribute('transform',`translate(${320+state.pan.x} ${500+state.pan.y}) scale(${state.zoom}) translate(-320 -500)`);$('zoomValue').textContent=Math.round(state.zoom*100)+'%';$('torsoView').textContent=state.zoom>1.2?'返回全身 ⟲':'胸腹放大 ⌖';renderLabels();}
  function zoom(z){const next=Math.max(.8,Math.min(3.6,z)),ratio=next/state.zoom;state.pan.x*=ratio;state.pan.y*=ratio;state.zoom=next;transform();}
  function reset(){state.zoom=1;state.pan={x:0,y:0};transform();}
  function focus(){const q=state.mode==='quiz'?state.quiz:null;const id=q?q.pool[q.index]:state.selected;if(q&&!q.answered&&!q.finished){q.mistake=true;$('quizFeedback').textContent='已聚焦目标区域，本题作为提示练习，不计首次答对分。';}const a=anchor(id);state.zoom=2.2;state.pan={x:state.zoom*(320-a.x),y:state.zoom*(500-a.y)};transform();}
  function openFineDetail(id,view){if(!window.ATLAS_DETAILS?.[id])return;pauseFlow();window.ATLAS_DETAIL_VIEWER?.open(id,view);}
  function activate(id){if(state.mode==='quiz'&&state.quiz&&!state.quiz.finished)answerQuiz(id);else{select(id);if(state.mode==='explore')openFineDetail(id);}}
  function mount(){
    $('svgMount').innerHTML=window.ATLAS_SVG;svg=$('svgMount').querySelector('svg');svg.setAttribute('role','img');svg.setAttribute('aria-label','人体前面观，可通过旁边的结构目录选择器官、血管、骨骼和神经');
    let defs=svg.querySelector('defs');if(!defs){defs=make('defs');svg.prepend(defs);}
    const glow=make('filter',{id:'selectionGlow',x:'-70%',y:'-70%',width:'240%',height:'240%'});const blur=make('feGaussianBlur',{stdDeviation:'3',result:'blur'});const merge=make('feMerge');merge.append(make('feMergeNode',{in:'blur'}),make('feMergeNode',{in:'SourceGraphic'}));glow.append(blur,merge);defs.append(glow);
    const alphaClean=make('filter',{id:'atlasAlphaClean',x:'0',y:'0',width:'100%',height:'100%', 'color-interpolation-filters':'sRGB'});const transfer=make('feComponentTransfer');transfer.append(make('feFuncA',{type:'linear',slope:'1.65',intercept:'-.34'}));alphaClean.append(transfer);defs.append(alphaClean);
    const vascularClean=make('filter',{id:'vascularAlphaClean',x:'0',y:'0',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});const vascularTransfer=make('feComponentTransfer');vascularTransfer.append(make('feFuncA',{type:'linear',slope:'6',intercept:'-4'}));vascularClean.append(vascularTransfer);defs.append(vascularClean);
    // Keep the cardiac connections explicit: pulmonary veins enter the absent left
    // atrium, while both cava enter the absent right atrium. Raster overlap here
    // can otherwise imply a false connection between these two circulations.
    const veinClip=make('clipPath',{id:'venousCardiacClip',clipPathUnits:'userSpaceOnUse'});veinClip.append(make('path',{d:'M0 0H640V1000H0Z M281 263H353Q374 263 374 280V297Q374 313 354 313H284Q263 313 263 297V280Q263 263 281 263Z','clip-rule':'evenodd','fill-rule':'evenodd'}));defs.append(veinClip);
    const plates=[
      {layer:'skeleton',src:'assets/skeleton-textbook-v2.png',x:27.99,y:-1.01,width:584.02,height:999.74},
      {layer:'nervous',src:'assets/nervous-textbook-v2.png',x:48.75,y:-2.86,width:542.52,height:1001.78},
      {layer:'organs',src:'assets/organs-textbook-v2.png',x:97.89,y:12.66,width:445.45,height:731.46},
      {layer:'organs',src:'assets/renal-textbook-v2.png',x:121.39,y:180.35,width:392.35,height:579.92,renal:true},
      {layer:'arteries',src:'assets/arteries-textbook-v3.png',x:28,y:39,width:584,height:930,vascular:true},
      {layer:'veins',src:'assets/veins-textbook-v3.png',x:28,y:20,width:584,height:951,vascular:true}
    ];
    for(const plate of plates){const layer=svg.querySelector(`.anatomy-layer[data-layer="${plate.layer}"]`);const image=make('image',{href:plate.src,x:plate.x,y:plate.y,width:plate.width,height:plate.height,preserveAspectRatio:'none',class:'atlas-illustration '+(plate.renal?'plate-renal':'plate-main'),filter:plate.vascular?'url(#vascularAlphaClean)':'url(#atlasAlphaClean)'});layer.prepend(image);if(plate.vascular)layer.classList.add('raster-vascular');layer.querySelectorAll('.structure').forEach(g=>g.classList.add('atlas-hotspot'));layer.querySelector('.terminal-bones')?.setAttribute('display','none');}
    const veinLayer=svg.querySelector('[data-layer="veins"]'),veinImage=veinLayer.querySelector('image');veinImage.setAttribute('clip-path','url(#venousCardiacClip)');
    const junction=make('g',{class:'vascular-junction','pointer-events':'none','aria-hidden':'true'});
    const venousTube=(d,width)=>{
      const group=make('g',{'fill':'none','stroke-linecap':'round','stroke-linejoin':'round'});
      for(const [color,w,offset]of [['#345b79',width+.7,0],['#527fa1',width,0],['#75a1bd',width*.72,-width*.07],['#9cbed3',width*.31,-width*.13],['#c0d7e4',width*.07,-width*.18]])group.append(make('path',{d,stroke:color,'stroke-width':w,...(offset?{transform:`translate(${offset} 0)`}:{})}));
      junction.append(group);
    };
    // The right pulmonary veins pass behind the right atrium/caval region;
    // interrupted exposure prevents a crossing from appearing to be a junction.
    const pulmonaryConnections=[
      'M271 274 C284 272 296 275 303 278 M320 280 C328 279 334 280 339 280',
      'M275 297 C286 297 296 295 303 293 M320 291 C327 290 333 290 339 290',
      'M365 275 C358 276 352 280 347 283',
      'M366 303 C358 303 352 298 347 296'
    ];
    pulmonaryConnections.forEach(d=>venousTube(d,4.2));
    venousTube('M311.4 257 C311.3 267 311.5 278 311.5 285.5',13.5);
    venousTube('M307.6 320 C307.8 313 308.1 307 310.2 302.5',13.5);
    for(const [cx,cy,rx,ry]of [[311.5,285.5,6.3,2.2],[310.2,302.5,6.3,2.2],[339,280,1.8,1],[339,290,1.8,1],[347,283,1.8,1],[347,296,1.8,1]])junction.append(make('ellipse',{cx,cy,rx,ry,fill:'#35566e',stroke:'#a4c2d3','stroke-width':'.65'}));
    veinImage.after(junction);
    panGroup=make('g',{id:'panGroup'});[...svg.children].filter(e=>!['defs','title','desc'].includes(e.tagName.toLowerCase())).forEach(e=>panGroup.append(e));svg.append(panGroup);
    for(const g of svg.querySelectorAll('.structure')){
      if(!data[g.dataset.id])continue;g.querySelectorAll('title').forEach(t=>t.remove());
      for(const path of g.querySelectorAll('path:not(.vessel-hit)')){path.style.setProperty('--paint-stroke',path.getAttribute('stroke')||'none');path.style.setProperty('--paint-width',path.getAttribute('stroke-width')||'1');}
      if(['arteries','veins'].includes(data[g.dataset.id].system)&&!g.querySelector('.vessel-hit'))for(const path of [...g.querySelectorAll('path:not(.vessel-hit)')]){const hit=path.cloneNode(false);hit.removeAttribute('id');hit.classList.add('vessel-hit');g.append(hit);}
    }
    labelGroup=make('g',{'aria-hidden':'true'});svg.append(labelGroup);transform();
    $('svgMount').addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={sx:e.clientX,sy:e.clientY,px:state.pan.x,py:state.pan.y,moved:false,id:e.target.closest('.structure')?.dataset.id};});
    $('svgMount').addEventListener('pointermove',e=>{
      if(drag){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>6){drag.moved=true;const b=$('svgMount').getBoundingClientRect();const scale=Math.min(b.width/640,b.height/1000);state.pan.x=drag.px+dx/scale;state.pan.y=drag.py+dy/scale;transform();$('organTooltip').hidden=true;}return;}
      const id=e.target.closest('.structure')?.dataset.id;if(!data[id]||state.mode==='quiz'){$('organTooltip').hidden=true;return;}const rect=$('viewer').getBoundingClientRect();$('organTooltip').textContent=data[id].name;$('organTooltip').style.left=Math.min(e.clientX-rect.left+12,rect.width-115)+'px';$('organTooltip').style.top=Math.max(45,e.clientY-rect.top-33)+'px';$('organTooltip').hidden=false;
    });
    window.addEventListener('pointerup',()=>{if(drag&&!drag.moved&&drag.id)activate(drag.id);drag=null;});
    $('svgMount').addEventListener('pointerleave',()=>$('organTooltip').hidden=true);
    $('svgMount').addEventListener('dblclick',reset);
    $('svgMount').addEventListener('wheel',e=>{e.preventDefault();zoom(state.zoom*(e.deltaY<0?1.11:1/1.11));},{passive:false});
    new ResizeObserver(renderLabels).observe($('svgMount'));
  }
  const flows=[
    {name:'右心',id:'heart',text:'来自全身的血先进入右心房，再到右心室，准备被送往肺。'},
    {name:'肺动脉',id:'pulmonaryartery',text:'右心室经肺动脉把含氧较少的血送向肺。动脉按离心方向命名。'},
    {name:'肺',id:'lungs',text:'血液流经肺泡周围毛细血管，摄取氧并释放二氧化碳。'},
    {name:'肺静脉',id:'pulmonaryvein',text:'肺静脉把含氧较多的血带回左心房，接着血液进入左心室。'},
    {name:'左心',id:'heart',text:'左心室产生推动体循环的力量，将血液送入主动脉。'},
    {name:'主动脉',id:'aorta',text:'主动脉及其分支把血送往头颈、躯干与四肢。'},
    {name:'全身组织',id:null,text:'血液在全身组织的毛细血管交换物质。本图只显示主要血管，未单独绘制毛细血管网。'},
    {name:'腔静脉',id:'venacava',text:'血液经各级静脉汇入上、下腔静脉，返回右心房，完成一圈。'}
  ];
  function renderFlow(){$('flowSteps').innerHTML=flows.map((s,i)=>`<button class="flow-step ${state.flowIndex===i?'active':''}" data-flow="${i}"><span class="num">${i+1}</span>${s.name}</button>`).join('');}
  function flowStep(i){
    if(state.mode==='quiz')setMode('explore');
    if(!flowPrevious)flowPrevious=new Set(state.visible);
    state.flowIndex=i;state.visible=new Set(defaults);svg.classList.add('flow-active');
    const step=flows[i];if(step.id)select(step.id);else{svg.querySelectorAll('.structure').forEach(g=>g.classList.remove('selected'));renderLayers();}
    renderFlow();$('flowExplanation').textContent=step.text;
  }
  function pauseFlow(){if(state.flowTimer)clearInterval(state.flowTimer);state.flowTimer=null;$('flowPlay').innerHTML='继续导览 <span>→</span>';}
  function playFlow(){
    if(state.flowTimer){pauseFlow();return;}
    if(state.flowIndex<0||state.flowIndex===flows.length-1)flowStep(0);
    $('flowPlay').innerHTML='暂停导览 <span>Ⅱ</span>';
    state.flowTimer=setInterval(()=>{if(state.flowIndex>=flows.length-1){pauseFlow();$('flowPlay').innerHTML='再走一圈 <span>↻</span>';return;}flowStep(state.flowIndex+1);},4600);
  }
  function stopFlow(){pauseFlow();state.flowIndex=-1;if(flowPrevious){state.visible=flowPrevious;flowPrevious=null;}svg.classList.remove('flow-active');$('flowPlay').innerHTML='开始导览 <span>→</span>';$('flowExplanation').textContent='';renderLayers();renderFlow();}
  const modes=['explore','course','quiz'];
  const routeMode=()=>modes.find(mode=>location.hash==='#'+mode)||'explore';
  function setMode(mode,updateHistory=true){
    if(!modes.includes(mode)||mode===state.mode)return;
    if(state.mode==='course')window.ATLAS_COURSE.close();
    if(state.mode==='quiz'){
      state.quiz=null;
      if(quizPrevious){state.visible=quizPrevious;quizPrevious=null;}
      $('quickQuizNext').hidden=true;
      $('viewerTitle').textContent='人体解剖图谱';
    }
    if(mode!=='explore')stopFlow();
    state.mode=mode;
    document.querySelector('.workspace').hidden=mode==='course';
    document.body.classList.toggle('quiz-active',mode==='quiz');
    $('search').disabled=$('labelsToggle').disabled=mode==='quiz';
    $('quizPanel').hidden=mode!=='quiz';
    if(mode==='quiz'){
      quizPrevious=new Set(state.visible);startQuiz();
    }else if(mode==='course'){
      window.ATLAS_COURSE.open();
    }else{
      reset();renderLayers();renderDetail();
    }
    for(const tab of modes){
      $(tab+'Mode').classList.toggle('active',tab===mode);
      $(tab+'Mode').setAttribute('aria-pressed',String(tab===mode));
    }
    if(updateHistory&&routeMode()!==mode)location.hash=mode;
  }
  function startQuiz(){
    const pool=ids.filter(id=>quizPrevious?.has(data[id].system)&&!['ureters','gallbladder','pulmonaryartery','pulmonaryvein','subclavianartery','subclavianvein','renalvein','renalartery'].includes(id));
    const candidates=pool.length>=8?pool:ids.filter(id=>data[id].system==='organs');
    for(let i=candidates.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
    state.quiz={pool:candidates.slice(0,8),index:0,score:0,mistake:false,answered:false,finished:false};question();
  }
  function question(){
    const q=state.quiz,id=q.pool[q.index];q.answered=false;q.mistake=false;
    state.visible=new Set([data[id].system]);svg.querySelectorAll('.structure').forEach(g=>g.classList.remove('selected'));$('viewerTitle').textContent='找到：'+data[id].name;$('quickQuizNext').hidden=true;reset();renderLayers();renderDetail();
    $('quizPanel').innerHTML=`<div class="quiz-top"><h3>请找到 <span class="quiz-target">${esc(data[id].name)}</span></h3><span>第 ${q.index+1} / ${q.pool.length} 题</span></div><p>直接点击人体图中的结构。可使用缩放与拖动，名称标注已收起。</p><p id="quizFeedback" class="quiz-feedback" aria-live="polite">先看所在区域，再判断结构形状。</p><div class="quiz-actions"><button id="quizNext" class="primary-button" disabled>下一题 <span>→</span></button><button id="quizHint" class="quiet-button">位置提示</button><button id="quizSkip" class="quiet-button">查看答案</button><span class="score">${q.score} 分</span></div>`;
    $('quizNext').onclick=nextQuiz;$('quizHint').onclick=()=>{q.mistake=true;const hint='位置提示：'+data[id].location;$('quizFeedback').textContent=hint;if($('quizSidebarFeedback'))$('quizSidebarFeedback').textContent=hint;};$('quizSkip').onclick=()=>{q.mistake=true;answerQuiz(id);};
  }
  function answerQuiz(id){
    const q=state.quiz;if(!q||q.answered||q.finished)return;const target=q.pool[q.index];
    if(id!==target){q.mistake=true;const message='你点击的是'+data[id].name+'，再观察一下目标所在的位置。';$('quizFeedback').classList.add('wrong');$('quizFeedback').textContent=message;if($('quizSidebarFeedback'))$('quizSidebarFeedback').textContent=message;toast(message);return;}
    q.answered=true;if(!q.mistake)q.score++;select(id);$('quizFeedback').classList.remove('wrong');$('quizFeedback').textContent=q.mistake?'已经找到。看看右侧的结构档案，再试下一题。':'正确！位置和形状都判断对了。';$('quizNext').disabled=false;$('quizNext').innerHTML=q.index===q.pool.length-1?'查看成绩 <span>→</span>':'下一题 <span>→</span>';$('quickQuizNext').hidden=false;$('quickQuizNext').textContent=q.index===q.pool.length-1?'查看成绩 →':'下一题 →';$('quizHint').disabled=true;$('quizSkip').disabled=true;$('quizPanel').querySelector('.score').textContent=q.score+' 分';toast(q.mistake?'已找到 '+data[id].name+'，继续下一题':'答对了：'+data[id].name);
  }
  function nextQuiz(){const q=state.quiz;if(!q?.answered)return;if(q.index<q.pool.length-1){q.index++;question();}else{q.finished=true;$('viewerTitle').textContent='练习完成 · '+q.score+' / '+q.pool.length+' 分';$('quickQuizNext').hidden=true;$('quizPanel').innerHTML=`<div class="quiz-top"><h3>完成一轮探索！</h3><span>${q.score} / ${q.pool.length} 分</span></div><p>首次独立答对得1分。使用提示或查看答案后，仍可通过重复识图加深印象。</p><div class="quiz-actions"><button id="quizAgain" class="primary-button">再练一组 <span>↻</span></button><button id="backExplore" class="quiet-button">返回图谱</button></div>`;$('quizAgain').onclick=startQuiz;$('backExplore').onclick=()=>setMode('explore');}}
  function dialog(title,content){$('dialogTitle').textContent=title;$('dialogBody').innerHTML=content;$('infoDialog').showModal();}
  mount();renderFlow();progress();select('heart',{visit:false});document.body.classList.add('app-loaded');
  $('layerControls').onchange=e=>{const id=e.target.dataset.layerToggle;if(!id)return;if(state.mode==='quiz'){e.target.checked=state.visible.has(id);toast('练习中由题目自动切换系统图层');return;}e.target.checked?state.visible.add(id):state.visible.delete(id);renderLayers();};
  $('restoreLayers').onclick=()=>{if(state.mode==='quiz')setMode('explore');stopFlow();state.visible=new Set(homeLayers);$('search').value='';reset();renderLayers();};
  $('showAll').onclick=()=>{if(state.mode==='quiz')setMode('explore');state.visible=new Set(Object.keys(systems));renderLayers();};
  $('isolate').onclick=()=>{if(state.mode==='quiz'){toast('练习已自动只显示目标系统');return;}state.visible=new Set([data[state.selected].system]);renderLayers();};
  $('structureList').onclick=e=>{const id=e.target.closest('[data-select]')?.dataset.select;if(id){select(id);if(state.mode==='explore')openFineDetail(id);}};
  $('search').oninput=renderList;
  $('labelsToggle').onchange=renderLabels;
  $('zoomIn').onclick=()=>zoom(state.zoom*1.2);$('zoomOut').onclick=()=>zoom(state.zoom/1.2);$('resetView').onclick=reset;$('focusStructure').onclick=focus;
  $('torsoView').onclick=()=>{if(state.zoom>1.2)reset();else{state.zoom=2.2;state.pan={x:0,y:330};transform();}};
  for(const mode of modes)$(mode+'Mode').onclick=()=>setMode(mode);
  window.addEventListener('hashchange',()=>setMode(routeMode(),false));
  window.addEventListener('atlas-course-explore',e=>{
    const {id,view}=e.detail||{};
    if(!data[id])return;
    setMode('explore');select(id);focus();
    if(view)openFineDetail(id,view);
    else $('viewer').scrollIntoView({block:'center'});
  });
  $('quickQuizNext').onclick=nextQuiz;
  $('flowPlay').onclick=playFlow;$('flowNext').onclick=()=>{pauseFlow();flowStep((state.flowIndex+1)%flows.length);};$('flowStop').onclick=stopFlow;
  $('flowSteps').onclick=e=>{const b=e.target.closest('[data-flow]');if(b){pauseFlow();flowStep(Number(b.dataset.flow));}};
  $('openHelp').onclick=()=>dialog('如何探索人体图谱','<p>从一个你熟悉的器官开始，例如心脏。</p><ul><li>点击人体图或左侧目录，查看结构档案。</li><li>勾选系统图层，比较器官、血管、骨骼和神经。</li><li>滚轮或 ＋ / − 缩放；拖动平移；⌖ 聚焦当前结构；双击复位。</li><li>跟随“循环导览”，理解血液如何经过肺与全身。</li><li>进入“教材导学”，按教材章序观察图板、辨认标志或排列通路，再回答随堂问题。</li><li>进入“识图练习”，在无名称标注的图中找到目标。</li></ul><p>这是前面观的教学示意：器官位置、比例和深度已简化，脊髓、肾等后方结构以透视方式呈现。动静脉按血流方向命名；红蓝是教学分类色，肺动脉和肺静脉的含氧情况与体循环相反。</p><p>学习记录保存在当前浏览器中。</p>');
  $('openProgress').onclick=()=>{dialog('你的探索足迹',`<p>已经探索 ${state.visited.size} / ${ids.length} 个结构，标记掌握 ${state.learned.size} 个。</p><div class="progress-grid">${Object.entries(systems).map(([id,s])=>`<div class="progress-row"><span>${s.name}</span><span>${ids.filter(k=>data[k].system===id&&state.visited.has(k)).length} / ${ids.filter(k=>data[k].system===id).length} 已探索</span></div>`).join('')}</div><p>记录保存在当前浏览器，可在下次学习时继续。</p><button id="clearProgress" class="quiet-button">清空图谱探索记录</button>`);$('clearProgress').onclick=()=>{state.visited.clear();state.learned.clear();save();progress();renderDetail();renderList();$('infoDialog').close();toast('图谱探索记录已清空');};};
  $('closeDialog').onclick=()=>$('infoDialog').close();$('infoDialog').onclick=e=>{if(e.target===$('infoDialog')){const r=$('infoDialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('infoDialog').close();}};
  window.addEventListener('atlas-detail-structure',e=>{if(data[e.detail.id])select(e.detail.id);});
  document.addEventListener('keydown',e=>{if(state.mode==='course'||window.ATLAS_DETAIL_VIEWER?.isOpen()||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;if(e.key==='/'&&state.mode==='explore'){e.preventDefault();$('search').focus();}if(e.key==='+'||e.key==='=')zoom(state.zoom*1.2);if(e.key==='-')zoom(state.zoom/1.2);if(e.key==='0')reset();});
  window.addEventListener('pagehide',()=>{if(state.flowTimer)clearInterval(state.flowTimer);});
  window.ATLAS_APP={select,setMode,reset,getState:()=>({selected:state.selected,visible:[...state.visible],visited:state.visited.size,zoom:state.zoom,mode:state.mode})};
  setMode(routeMode(),false);
})();
