/* A separate, keyboard-accessible reader for local anatomical plates. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dialog=$('anatomyDetailDialog');
  let state={id:null,view:0,landmark:0,zoom:1,x:0,y:0,width:1400,height:1000,loaded:false},opener=null,drag=null;
  const record=()=>window.ATLAS_DETAILS?.[state.id];
  const view=()=>record()?.views[state.view];
  function transform(){
    const rect=$('detailStage').getBoundingClientRect();
    const ratio=Math.min(Math.max(80,rect.width-36)/state.width,Math.max(80,rect.height-32)/state.height);
    const paper=$('detailPaper');paper.style.width=state.width*ratio+'px';paper.style.height=state.height*ratio+'px';
    paper.style.transform=`translate(-50%,-50%) translate(${state.x}px,${state.y}px) scale(${state.zoom})`;
    paper.querySelectorAll('.detail-marker').forEach(e=>e.style.transform=`translate(-50%,-50%) scale(${1/state.zoom})`);
    $('detailZoomValue').textContent=Math.round(state.zoom*100)+'%';
  }
  function zoom(next){const z=Math.min(5,Math.max(1,next)),r=z/state.zoom;state.x*=r;state.y*=r;state.zoom=z;transform();}
  function fit(){state.zoom=1;state.x=state.y=0;transform();}
  function chooseLandmark(index){
    const v=view(),l=v.landmarks[index];if(!l)return;state.landmark=index;
    dialog.querySelectorAll('[data-detail-landmark]').forEach(e=>{const active=Number(e.dataset.detailLandmark)===index;e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active));});
    const destination=l.targetView&&record().views.find(v=>v.id===l.targetView);
    $('detailLandmarkInfo').innerHTML=`<div class="detail-current-number">${String(index+1).padStart(2,'0')}</div><div><h3>${esc(l.name)}</h3><p>${esc(l.note)}</p>${destination?`<button class="detail-view-link" data-open-detail-view="${esc(destination.id)}">打开${esc(destination.title)}独立图 →</button>`:''}</div>`;
  }
  function renderView(index){
    const r=record();state.view=index;state.landmark=0;state.loaded=false;state.zoom=1;state.x=state.y=0;
    const v=view();$('detailViewTabs').innerHTML=r.views.map((v,i)=>`<button type="button" class="detail-view-tab ${i===index?'active':''}" data-detail-view="${i}" aria-pressed="${i===index}">${esc(v.title)}</button>`).join('');
    $('detailPlateTitle').textContent=v.title;$('detailViewDescription').textContent=v.description||r.intro;
    $('detailLandmarkList').innerHTML=v.landmarks.map((l,i)=>`<button type="button" class="detail-landmark-row" data-detail-landmark="${i}" aria-pressed="false"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(l.name)}</strong><i>↗</i></button>`).join('');
    $('detailMarkers').innerHTML=v.landmarks.filter(l=>Number.isFinite(l.x)&&Number.isFinite(l.y)).map(l=>{const i=v.landmarks.indexOf(l);return `<button type="button" class="detail-marker" data-detail-landmark="${i}" aria-label="${esc(l.name)}" aria-pressed="false" style="left:${l.x}%;top:${l.y}%"><span>${i+1}</span><em>${esc(l.name)}</em></button>`;}).join('');
    $('detailPaper').style.opacity='0';$('detailLoading').hidden=false;$('detailLoading').textContent='正在展开局部图谱…';
    $('detailImage').alt=window.ATLAS_DATA[state.id].name+'：'+v.title+'，'+(v.description||r.intro);
    $('detailImage').src='assets/detail-'+v.plate+'-v4.png';
    $('detailOriginal').href='assets/detail-'+v.plate+'-v4.png';$('detailOriginal').download=window.ATLAS_DATA[state.id].name+'-'+v.title+'.png';
    $('detailPlateCount').textContent=`${index+1} / ${r.views.length} 张图`;
    chooseLandmark(0);transform();$('detailSidebar').scrollTop=0;
  }
  function show(id,viewId){
    const r=window.ATLAS_DETAILS?.[id];if(!r?.views?.length)return false;
    if(!dialog.open)opener=document.activeElement;
    state.id=id;const d=window.ATLAS_DATA[id];
    $('detailReaderTitle').textContent=d.name;$('detailReaderEnglish').textContent=d.english;
    $('detailReaderIntro').textContent=r.intro;$('detailSource').href=r.source||d.source;
    $('detailStructureSelect').value=id;
    if(!dialog.open){dialog.showModal();document.body.classList.add('detail-open');}
    renderView(Math.max(0,r.views.findIndex(v=>v.id===viewId)));return true;
  }
  $('detailImage').onload=()=>{const image=$('detailImage');state.width=image.naturalWidth;state.height=image.naturalHeight;state.loaded=true;$('detailPaper').style.opacity='1';$('detailLoading').hidden=true;transform();};
  $('detailImage').onerror=()=>{$('detailLoading').textContent='图板未能载入，请关闭后重新打开。';};
  $('detailReaderClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{document.body.classList.remove('detail-open');drag=null;const fallback=document.querySelector(`[data-select="${state.id}"]`)||document.querySelector('.detail-open-button');(opener?.isConnected?opener:fallback)?.focus({preventScroll:true});});
  dialog.addEventListener('click',event=>{
    const landmark=event.target.closest('[data-detail-landmark]');if(landmark){chooseLandmark(Number(landmark.dataset.detailLandmark));return;}
    const tab=event.target.closest('[data-detail-view]');if(tab){renderView(Number(tab.dataset.detailView));$('detailStage').focus({preventScroll:true});return;}
    const target=event.target.closest('[data-open-detail-view]');if(target){const i=record().views.findIndex(v=>v.id===target.dataset.openDetailView);if(i>=0){renderView(i);$('detailStage').focus({preventScroll:true});}}
  });
  $('detailZoomIn').onclick=()=>zoom(state.zoom*1.3);$('detailZoomOut').onclick=()=>zoom(state.zoom/1.3);$('detailFit').onclick=fit;
  const stage=$('detailStage');
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom(state.zoom*(e.deltaY<0?1.12:1/1.12));},{passive:false});
  stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:state.x,y:state.y};stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');});
  stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;state.x=drag.x+e.clientX-drag.sx;state.y=drag.y+e.clientY-drag.sy;transform();});
  const release=()=>{drag=null;stage.classList.remove('dragging');};stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('dblclick',e=>{if(!e.target.closest('button'))fit();});
  dialog.addEventListener('keydown',e=>{
    if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
    if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='0')fit();else zoom(state.zoom*(e.key==='-'?1/1.3:1.3));}
    if(e.target===stage&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();state.x+=e.key==='ArrowLeft'?35:e.key==='ArrowRight'?-35:0;state.y+=e.key==='ArrowUp'?35:e.key==='ArrowDown'?-35:0;transform();}
  });
  new ResizeObserver(()=>{if(dialog.open)transform();}).observe(stage);
  $('detailStructureSelect').innerHTML=['organs','skeleton'].map(system=>`<optgroup label="${system==='organs'?'内脏器官':'骨骼系统'}">${Object.keys(window.ATLAS_DETAILS||{}).filter(id=>window.ATLAS_DATA[id]?.system===system).map(id=>`<option value="${id}">${esc(window.ATLAS_DATA[id].name)}</option>`).join('')}</optgroup>`).join('');
  $('detailStructureSelect').onchange=e=>{show(e.target.value);window.dispatchEvent(new CustomEvent('atlas-detail-structure',{detail:{id:e.target.value}}));};
  window.ATLAS_DETAIL_VIEWER={open:show,isOpen:()=>dialog.open};
})();
