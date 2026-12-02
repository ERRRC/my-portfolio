/* Textbook-guided lessons. Course progress is independent of atlas visits and the random quiz. */
(() => {
  'use strict';
  const storageKey = 'human-atlas-course-v1';
  const panel = document.getElementById('coursePanel');
  if (!panel) return;
  let catalogue, current, progress, completed, selectedMarker = 0, feedback = '';
  let plateRequest, plateCache;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const blank = () => ({stage:0, identified:false, prefix:0});
  const state = () => progress[current.id];
  const number = n => String(n).padStart(2,'0');

  function restore() {
    catalogue = window.ATLAS_COURSES || [];
    if (!catalogue.length) return;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
    progress = Object.create(null);
    completed = new Set();
    for (const lesson of catalogue) {
      const old = saved.lessons?.[lesson.id];
      const item = blank();
      if (Array.isArray(saved.completed) && saved.completed.includes(lesson.id)) completed.add(lesson.id);
      if (old && Number.isInteger(old.stage)) {
        item.identified = old.identified === true;
        const max = completed.has(lesson.id) ? 3 : (item.identified ? 2 : 1);
        item.stage = Math.max(0, Math.min(max, old.stage));
        if (lesson.task.type === 'order' && Number.isInteger(old.prefix)) {
          item.prefix = Math.max(0, Math.min(lesson.task.items.length, old.prefix));
        }
      }
      progress[lesson.id] = item;
    }
    current = catalogue.find(c => c.id === saved.current) || catalogue[0];
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({current:current.id, lessons:progress, completed:[...completed]})); } catch {}
  }

  // Stable scrambled choices do not reveal the sequence or observation number.
  function shuffledIndices(size) {
    const values = Array.from({length:size}, (_, i) => i);
    let hash = 5381;
    for (const c of current.id) hash = (hash * 33 + c.charCodeAt(0)) >>> 0;
    for (let i = size - 1; i > 0; --i) {
      hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
      const j = hash % (i + 1);
      [values[i], values[j]] = [values[j], values[i]];
    }
    if (size > 1 && values.every((v, i) => v === i)) values.push(values.shift());
    return values;
  }

  function plateView() {
    const task = current.task;
    const views = window.ATLAS_DETAILS?.[task.structure]?.views || [];
    return task.view ? views.find(v => v.id === task.view) : views[0];
  }

  function navigation() {
    const done = completed.size;
    const selection = catalogue.map((c,i) => `<option value="${esc(c.id)}" ${c===current?'selected':''}>${number(i+1)} · ${esc(c.title)}${completed.has(c.id)?'（已完成）':''}</option>`).join('');
    const links = catalogue.map((c,i) => `<button type="button" data-lesson="${esc(c.id)}" ${c===current?'aria-current="step"':''}><span class="cr-number">${number(i+1)}</span><span><small>${esc(c.chapter)}</small><strong>${esc(c.title)}</strong></span><span class="cr-check" aria-label="${completed.has(c.id)?'已完成':''}">${completed.has(c.id)?'✓':''}</span></button>`).join('');
    return `<aside class="cr-index" aria-label="课程目录"><div class="cr-index-head"><h2>教材导学</h2><p>《系统解剖学》第10版</p></div><p class="cr-progress-label">学习进度 <strong>${done} / ${catalogue.length} 课</strong></p><progress value="${done}" max="${catalogue.length}" aria-label="已完成课数"></progress><nav class="cr-index-list" aria-label="选择课程">${links}</nav><label class="cr-mobile-select">课程目录<select aria-label="选择课程" data-lesson-select>${selection}</select></label></aside>`;
  }

  function steps() {
    const stage = state().stage;
    return `<ol class="cr-steps" aria-label="课内步骤">${['观察','辨认','随堂测验'].map((s,i) =>
      `<li class="${stage>i?'done':stage===i?'here':''}" ${stage===i?'aria-current="step"':''}><span>${stage>i?'✓':i+1}</span>${s}</li>`).join('')}</ol>`;
  }

  function plate(observing) {
    const view = plateView();
    if (!view) return '<p class="cr-note">此图板暂时无法读取。</p>';
    const list = view.landmarks;
    const indices = observing ? list.map((_,i)=>i) : shuffledIndices(list.length);
    const markers = indices.map((i,n) => {
      const l = list[i];
      if (!Number.isFinite(l.x) || !Number.isFinite(l.y)) return '';
      return `<button type="button" class="cr-pin" data-pin="${i}" style="left:${l.x}%;top:${l.y}%" aria-label="图中编号 ${n+1}${observing?'，'+esc(l.name):''}">${n+1}</button>`;
    }).join('');
    const choices = indices.map((i,n) => `<button type="button" data-pin="${i}" class="cr-option"><span>${n+1}</span>${observing?esc(list[i].name):'号'}</button>`).join('');
    return `<figure class="cr-figure"><div class="cr-plate"><img data-cr-image data-source="assets/detail-${esc(view.plate)}-v4.png" width="1448" height="1086" alt="${esc(view.title)}局部图，图中位置以编号表示"><div class="cr-pins">${markers}</div></div><figcaption><span>局部图板 · ${esc(view.title)}</span><span data-image-status role="status">载入中…</span></figcaption></figure>
      <div class="cr-options ${observing?'':'cr-numeric'}" aria-label="${observing?'结构名称':'用编号作答'}">${choices}</div>
      ${observing?'<p class="cr-marker-note" data-marker-note aria-live="polite"></p>':''}`;
  }

  function order(observing) {
    const items = current.task.items;
    if (observing) return `<ol class="cr-sequence" aria-label="观察顺序">${items.map((s,i)=>`<li><small>${number(i+1)}</small><strong>${esc(s)}</strong></li>`).join('')}</ol>`;
    const prefix = state().prefix;
    return `<ol class="cr-sequence" aria-label="你的排列">${items.map((s,i)=>`<li class="${i<prefix?'filled':'pending'}"><small>${number(i+1)}</small><strong>${i<prefix?esc(s):'待选择'}</strong></li>`).join('')}</ol>
      <div class="cr-options" aria-label="可选结构">${shuffledIndices(items.length).map(i=>`<button type="button" data-order="${i}" ${i<prefix?'disabled':''}>${esc(items[i])}</button>`).join('')}</div>`;
  }

  const button = (action,label,primary=false) => `<button type="button" data-cr-action="${action}" class="${primary?'cr-primary':'cr-secondary'}">${esc(label)}</button>`;
  function stageBody() {
    const s = state(), t = current.task, q = current.check;
    if (s.stage === 3) {
      const next = catalogue.indexOf(current) + 1 < catalogue.length;
      return `<div class="cr-result"><p class="cr-kicker">✓ 本课已完成</p><h3>${esc(q.options[q.answer])}</h3><p>${esc(q.explanation)}</p></div><div class="cr-actions">${button('review','重新练习本课')}${next?button('next','进入下一课 →',true):button('first','返回第一课',true)}</div>`;
    }
    if (s.stage === 2) return `<h3 class="cr-task-title">${esc(q.question)}</h3><p class="cr-instruction">选出最符合题意的一项。</p><div class="cr-answers">${q.options.map((o,i)=>`<button type="button" data-answer="${i}"><b>${String.fromCharCode(65+i)}</b>${esc(o)}</button>`).join('')}</div><p class="cr-feedback" role="status">${esc(feedback)}</p><div class="cr-actions">${button('observe','回看观察')}</div>`;
    const observing = s.stage === 0;
    const short = observing ? (t.type==='plate'?'对照图中编号，点选名称查看结构说明。':'按编号阅读，注意相邻环节的联系。') :
      (t.type==='plate'?'直接点图上编号，或用图下编号作答。':'按题目要求，依次选择下方结构。');
    const title = observing ? (t.type==='plate'?'对照局部图，认识结构':'观察结构的先后关系') : t.prompt;
    let actions = observing ? button('identify','开始辨认 →',true) : (s.identified?button('check','进入随堂测验 →',true):button('hint','看提示'));
    if (!observing && t.type==='order' && s.prefix>0 && !s.identified) actions += button('reorder','重新排列');
    if (!observing) actions += button('observe','回看观察');
    if (observing && t.structure) actions += button('explore','在图谱中查看 ↗');
    return `<h3 class="cr-task-title">${esc(title)}</h3><p class="cr-instruction">${esc(short)}</p>${observing?`<p class="cr-observe-text">${esc(current.observe)}</p>`:''}
        ${t.type==='plate'?plate(observing):order(observing)}
        <p class="cr-feedback" role="status">${esc(feedback || (!observing&&s.identified?'辨认正确，可以进入随堂测验。':''))}</p><div class="cr-actions">${actions}</div>`;
  }

  function highlight(index) {
    const value = plateView()?.landmarks[index];
    if (!value) return;
    selectedMarker = index;
    panel.querySelectorAll('[data-pin]').forEach(b => b.setAttribute('aria-pressed',String(Number(b.dataset.pin)===index)));
    const note = panel.querySelector('[data-marker-note]');
    if (note) note.textContent = value.name + ' · ' + value.note;
  }

  async function loadPlate(img) {
    const source = img.dataset.source;
    // Android's offline WebView can block direct HTTPS image loads while
    // still serving the same packaged bytes to a same-origin fetch.
    if (location.hostname !== 'appassets.androidplatform.net' || typeof AbortController === 'undefined') {
      img.src = source;
      return;
    }
    if (plateCache?.source === source) { img.src = plateCache.data; return; }
    plateCache = null;
    const controller = new AbortController();
    plateRequest = controller;
    const timer = setTimeout(()=>controller.abort(),15000);
    try {
      const response = await fetch(source,{mode:'same-origin',signal:controller.signal});
      if (!response.ok) throw new Error('Missing atlas plate');
      const blob = await response.blob();
      if (!img.isConnected || !blob.size) throw new Error('Empty atlas plate');
      const data = await new Promise((resolve,reject)=>{
        const reader = new FileReader();
        reader.onload = ()=>resolve(reader.result);
        reader.onerror = ()=>reject(reader.error);
        reader.readAsDataURL(blob.slice(0,blob.size,'image/png'));
      });
      if (img.isConnected) { plateCache = {source,data}; img.src = data; }
    } catch {
      if (img.isConnected) img.src = source;
    } finally {
      clearTimeout(timer);
      if (plateRequest===controller) plateRequest=null;
    }
  }

  function render(focusBody=false) {
    plateRequest?.abort();
    const i = catalogue.indexOf(current);
    panel.innerHTML = `<div class="cr-layout">${navigation()}<article class="cr-lesson"><header class="cr-head"><p class="cr-kicker">第 ${number(i+1)} 课 · ${esc(current.chapter)}</p><h1>${esc(current.title)}</h1><p class="cr-pages">教材印刷页 · ${esc(current.pages)}</p><p class="cr-goal"><strong>学习目标</strong>${esc(current.goal)}</p></header>${steps()}<section class="cr-stage" tabindex="-1" aria-label="本步学习任务">${stageBody()}</section></article></div>`;
    const img = panel.querySelector('[data-cr-image]');
    if (img) {
      const status = panel.querySelector('[data-image-status]');
      const updateImageState = () => {
        if (!img.isConnected) return;
        const loaded = img.complete && img.naturalWidth>0;
        const failed = img.hasAttribute('src') && img.complete && !img.naturalWidth;
        if (failed && img.src.startsWith('data:')) {plateCache=null; img.src=img.dataset.source; return;}
        status.textContent = loaded ? '' : failed ? '图板未能载入。' : '载入中…';
        if (failed) status.insertAdjacentHTML('beforeend',button('retry','重试'));
        panel.querySelectorAll('[data-pin]').forEach(b=>{b.disabled=!loaded;});
      };
      img.onload=img.onerror=updateImageState; loadPlate(img); updateImageState();
      if (state().stage===0) highlight(selectedMarker);
    }
    if (focusBody) {
      const stage = panel.querySelector('.cr-stage');
      stage.focus({preventScroll:true});
      stage.scrollIntoView({block:'nearest'});
    }
  }

  function lesson(id) {
    const target = catalogue.find(c=>c.id===id);
    if (!target) return;
    current=target; selectedMarker=0; feedback=''; save(); render();
    const title=panel.querySelector('.cr-head h1');
    title.tabIndex=-1; title.focus({preventScroll:true});
    title.scrollIntoView({block:'nearest'});
  }

  function message(txt) {
    feedback=txt;
    const area = panel.querySelector('.cr-feedback');
    if (area) area.textContent=txt;
  }

  panel.addEventListener('change',e=>{if(e.target.matches('[data-lesson-select]'))lesson(e.target.value);});
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || !current) return;
    if (b.hasAttribute('data-lesson')) {lesson(b.dataset.lesson);return;}
    const s=state(), t=current.task;
    if (b.hasAttribute('data-pin')) {
      const idx=Number(b.dataset.pin);
      if (s.stage===0) {highlight(idx);return;}
      if (s.stage!==1 || s.identified) return;
      if (plateView().landmarks[idx].id!==t.landmark) {message('再观察一下。'+t.hint);return;}
      s.identified=true; feedback='辨认正确。'+plateView().landmarks[idx].name+' 位于你选中的标记处。'; save(); render();
      panel.querySelector('[data-cr-action="check"]')?.focus({preventScroll:true});
      return;
    }
    if (b.hasAttribute('data-order') && s.stage===1 && !s.identified) {
      const idx=Number(b.dataset.order);
      if (idx!==s.prefix) {message('这个位置还不合适。'+t.hint);return;}
      s.prefix++;
      s.identified=s.prefix===t.items.length; feedback=s.identified?'顺序正确，可以进入随堂测验。':'已放好第 '+s.prefix+' 项，继续选择。';
      save(); render();
      const target=panel.querySelector(s.identified?'[data-cr-action="check"]':'[data-order]:not(:disabled)');
      target?.focus({preventScroll:true});return;
    }
    if (b.hasAttribute('data-answer') && s.stage===2) {
      if (Number(b.dataset.answer)!==current.check.answer) {message('这一项不符合题意。可以回看观察后再答。');return;}
      completed.add(current.id); s.stage=3; feedback=''; save(); render(true); return;
    }
    const action=b.dataset.crAction;
    if (action==='explore') {window.dispatchEvent(new CustomEvent('atlas-course-explore',{detail:{id:t.structure,view:t.view}}));return;}
    if (action==='hint') {message(t.hint);return;}
    if (action==='next') {lesson(catalogue[catalogue.indexOf(current)+1]?.id);return;}
    if (action==='first') {lesson(catalogue[0].id);return;}
    if (action==='reorder' && t.type==='order' && s.stage===1) {s.prefix=0; s.identified=false;}
    else if (action==='review') {progress[current.id]=blank(); selectedMarker=0;}
    else if (action==='observe') {s.stage=0;}
    else if (action==='identify' && s.stage===0) {s.stage=1;}
    else if (action==='check' && s.stage===1 && s.identified) {s.stage=2;}
    else if (action!=='retry') return;
    feedback=''; save(); render(true);
  });

  window.ATLAS_COURSE = {
    open() {
      if (!current) restore();
      panel.hidden=false;
      if (!current) {panel.textContent='课程目录暂未载入。';return;}
      feedback=''; selectedMarker=0; render();
    },
    close() {panel.hidden=true; panel.replaceChildren(); plateRequest?.abort(); plateCache=null;}
  };
})();
