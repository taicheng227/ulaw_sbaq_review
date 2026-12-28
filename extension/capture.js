(() => {
  const {results, dialog, rows, identity, read, instant, signature} = ulawResults;
  const review = 'https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw';
  const key = id => 'ulaw:v1:' + id;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  let busy = false, cancelled = false, message = '', lastRef, lastCoverage;
  const bars = new Map();
  // Only keep visible misses in memory for the current attempt. Nothing is
  // written to extension storage until the user presses a save button.
  const misses = new Map();
  let attempt, indexReady;
  const byText = new Map(), byId = new Map();
  function indexRecord(q, remove=false) {
    const sig = signature(q);
    const source = q.ulawId || q.id;
    if (remove) {
      if (byText.get(sig)?.id === q.id) byText.delete(sig);
      byId.delete(source);
    } else {
      const entry = {id:q.id, ref:q.ref, ulawId:q.ulawId};
      byText.set(sig, entry);
      byId.set(source, entry);
    }
  }
  function loadIndex() {
    if (!indexReady) indexReady = chrome.storage.local.get(null).then(data => {
      for (const [k,q] of Object.entries(data)) if (k===key(q?.id)) indexRecord(q);
      update();
    }).catch(error => {indexReady=null; throw error;});
    return indexReady;
  }
  function match(q) {
    if (q.id && byId.has(q.id)) return byId.get(q.id);
    if (!q.stem) return;
    const found=byText.get(signature(q));
    // Distinct native IDs remain distinct even if the wording is the same.
    if (!q.id || (found?.id.startsWith('instant:') && !found.ulawId)) return found;
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !indexReady) return;
    for (const [k,change] of Object.entries(changes)) {
      if (!k.startsWith('ulaw:v1:')) continue;
      if (change.oldValue) indexRecord(change.oldValue,true);
      if (change.newValue) indexRecord(change.newValue);
      else if (!busy && [...bars.values()].some(b=>b.one && key(b.one.dataset.question)===k))
        message = 'Removed from saved questions.';
    }
    update();
  });

  // Preserve the storage key, retry history and mastery if results later
  // supply an official reference for a question first saved mid-test.
  async function save(q) {
    await loadIndex();
    const found = match(q);
    if (found) {
      const ulawId = q.id || found.ulawId;
      q = {...q, id:found.id, ref:q.ref || found.ref};
      if (ulawId && ulawId !== found.id) q.ulawId=ulawId;
    } else if (!q.id) {
      const bytes = new TextEncoder().encode(signature(q));
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2,'0')).join('');
      q = {...q, id:'instant:'+hex, ref:'IF-'+hex.slice(0,8).toUpperCase()};
    }
    const k = key(q.id);
    const existing = (await chrome.storage.local.get(k))[k];
    if (existing && existing.ref===q.ref && existing.ulawId===q.ulawId &&
        existing.stem === q.stem && existing.correct === q.correct &&
        existing.selected === q.selected && existing.feedback === q.feedback &&
        existing.choices.every((c,i)=>c.label===q.choices[i]?.label && c.text===q.choices[i]?.text) &&
        Object.keys(existing.tags).length === Object.keys(q.tags).length &&
        Object.keys(q.tags).every(t=>q.tags[t]===existing.tags[t])) return 'unchanged';
    await chrome.storage.local.set({[k]: {...q, savedAt: Date.now()}});
    indexRecord(q);
    return existing ? 'updated' : 'new';
  }

  // ULaw positions its close icon above the centred modal. Reserve room for
  // it on both sides, including when the toolbar wraps onto another line.
  function fitPanel(header, host) {
    const panel = header.closest('[role="dialog"]');
    const content = panel?.querySelector('.active-modal__content--question-feedback-modal');
    const close = panel?.querySelector('[aria-label="Close modal"]');
    if (!content || !close) return;
    const previous = content.style.getPropertyValue('max-height');
    const priority = content.style.getPropertyPriority('max-height');
    const right = close.style.getPropertyValue('right');
    const rightPriority = close.style.getPropertyPriority('right');
    function fit() {
      if (close.offsetParent !== panel) return;
      if (close.offsetLeft + close.offsetWidth > panel.clientWidth) {
        close.style.setProperty('right','0px','important');
      }
      const gap = Math.max(0, -close.offsetTop) + 8;
      const fixed = panel.offsetHeight - content.offsetHeight + 2 * gap;
      const limit = 'min(75vh, max(0px, 100dvh - ' + fixed + 'px))';
      content.style.setProperty('max-height',limit,'important');
    }
    const observer = new ResizeObserver(fit);
    for (const node of [header,host,close]) observer.observe(node,{box:'border-box'});
    fit();
    return () => {
      observer.disconnect();
      content.style.setProperty('max-height',previous,priority);
      close.style.setProperty('right',right,rightPriority);
    };
  }

  function makeBar(anchor, single, inline) {
    const host = document.createElement('div');
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = '<style>:host{display:block;clear:both;flex:0 0 auto;font:14px/1.4 system-ui,sans-serif;color:#332342}' +
      'section{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;background:#f5f2f9;padding:8px 12px;border:1px solid #dcd4e6;border-radius:8px;margin:6px 0}' +
      'button,a{font:600 14px/1.4 system-ui,sans-serif;color:#513969;cursor:pointer}button{border-radius:6px;padding:6px 10px;background:white;border:1px solid #9889ac}' +
      'button:first-of-type{background:#55426c;color:white}button:disabled{cursor:default;opacity:.65}button:hover:enabled{box-shadow:0 0 0 2px #aa9ac1}' +
      'a{margin-left:auto}span{font-weight:500}span:empty{display:none}[hidden]{display:none}</style>' +
      '<section aria-label="SQE Revision">' +
      (single ? '<button type="button" id="one">Flag question</button>' : '') +
      '<button type="button" id="batch"></button><button type="button" id="stop" hidden>Stop</button>' +
      '<a target="_blank" rel="noopener noreferrer">Review saved</a><span role="status"></span></section>';
    root.querySelector('a').href = review;
    const bar = {host, one:root.getElementById('one'), batch:root.getElementById('batch'),
      stop:root.getElementById('stop'), status:root.querySelector('span')};
    bar.one?.addEventListener('click', e => { if (e.isTrusted && !busy) run(false,inline); });
    bar.batch.addEventListener('click', e => { if (e.isTrusted && !busy) run(true,inline); });
    bar.stop.addEventListener('click', () => {
      cancelled = true;
      message = 'Stopping…';
      update();
    });
    anchor.after(host);
    if (single && !inline) bar.restorePanel = fitPanel(anchor,host);
    bars.set(anchor,bar);
    return bar;
  }
  function update() {
    const completed=results(), live=completed ? null : instant();
    const list=completed && rows(), d=completed && dialog();
    const anchors=[list?.heading,d?.querySelector('.header'),live].filter(Boolean);
    for (const [anchor,bar] of bars) {
      if (!anchors.includes(anchor) || !bar.host.isConnected) {
        bar.restorePanel?.();
        bar.host.remove();
        bars.delete(anchor);
      }
    }
    if (location.pathname !== attempt) {
      attempt=location.pathname;
      lastRef=undefined;
      message='';
      misses.clear();
    }
    if (completed || !document.querySelector('.quiz-player')) misses.clear();
    const coverage = list ? [list.entries.length,list.missed.length,list.expected,list.complete].join('/') : '';
    if (!busy && coverage !== lastCoverage) message = '';
    lastCoverage = coverage;
    if (!anchors.length) {lastRef=undefined;return;}
    let q=identity(d), problem='';
    if (live || d) {
      try {q=read(live || d);} catch(error) {problem=error.message;}
      if (q.stem) loadIndex().catch(()=>{ /* Report storage errors on explicit save. */ });
    }
    const ref=live && q.stem ? signature(q) : q.ref;
    if (live && q.stem && q.selected!==q.correct) misses.set(ref,q);
    if (!busy && ref !== lastRef) message = '';
    lastRef = ref;
    for (const anchor of anchors) {
      const bar = bars.get(anchor) || makeBar(anchor,anchor !== list?.heading,!!live);
      if (bar.one) {
        const stored=match(q);
        bar.one.disabled = busy || !ref;
        bar.one.dataset.question = stored?.id || '';
        bar.one.textContent = stored ? 'Flagged · Update' : 'Flag question';
      }
      bar.batch.hidden = live ? !misses.size : !list;
      bar.batch.disabled = busy || (!live && (!list?.complete || list.expected === 0));
      bar.batch.textContent = live ? 'Save incorrect so far ('+misses.size+')' :
        'Save all incorrect' + (list?.expected != null ? ' (' + list.expected + ')' : '');
      if (live) bar.batch.title='Only marked misses shown since this tab loaded. Use the finished results for the full test.';
      bar.stop.hidden = !busy;
      const warning = list && !list.complete ? 'Show all missed questions in ULaw to enable bulk saving.' : '';
      const status = message || warning || (live ? problem : '');
      if (bar.status.textContent !== status) bar.status.textContent = status;
    }
  }

  async function waitFor(check, failure, {limit=5000, interruptible=false}={}) {
    const until = Date.now()+limit;
    do {
      if (interruptible && cancelled) return null;
      const value = check();
      if (value) return value;
      await pause(80);
    } while (Date.now()<until);
    throw Error(failure);
  }
  async function closeResult() {
    const d = dialog();
    if (!d) return;
    const close = d.querySelector('[role="button"][aria-label="Close modal"]');
    if (!close) throw Error('Could not close the feedback panel.');
    close.click();
    await waitFor(() => !dialog(), 'Close the feedback panel and retry.');
  }
  async function openResult(ref, restoring=false) {
    const entry = rows()?.entries.find(e => e.ref === ref);
    if (!entry || !entry.button.isConnected || results()?.querySelector('[role="dialog"]')) {
      throw Error('The results changed. Please retry.');
    }
    entry.button.click();
    return waitFor(() => {
      const d = dialog();
      return identity(d).ref === ref && d;
    }, 'Could not open question ' + ref + '.', {interruptible:!restoring});
  }
  async function capture(ref) {
    let lastError;
    return waitFor(() => {
      const d = dialog();
      if (identity(d).ref !== ref) throw Error('The open result changed.');
      try { return read(d); } catch (error) { lastError=error; return null; }
    }, 'Incomplete feedback.', {limit:2200,interruptible:true}).catch(error => {throw lastError || error;});
  }
  function summary(counts,expected) {
    const total = counts.new + counts.updated + counts.unchanged;
    return (cancelled ? 'Stopped. ' : '') + total + ' of ' + expected + ' saved · ' +
      counts.new + ' new · ' + counts.updated + ' updated · ' + counts.unchanged + ' already saved.';
  }
  async function saveSeen() {
    const pending = [...misses.values()];
    const path = location.pathname;
    const counts = {new:0,updated:0,unchanged:0};
    for (const q of pending) {
      if (cancelled || location.pathname !== path) break;
      counts[await save(q)]++;
    }
    return summary(counts,pending.length);
  }
  async function batch() {
    const list = rows();
    if (!list?.complete) return ''; // update() derives the warning from the current rows.
    const initial = identity(dialog()).ref;
    const refs = list.missed.map(e => e.ref);
    if (dialog() && !initial) return 'Wait for the open question to load.';
    const path = location.href;
    const counts = {new:0,updated:0,unchanged:0}, skipped = [];
    let error = '';
    try {
      for (const [i,ref] of refs.entries()) {
        if (cancelled || location.href !== path) break;
        message = 'Saving ' + (i+1) + ' of ' + refs.length + '…';
        update();
        if (identity(dialog()).ref !== ref) {
          await closeResult();
          if (cancelled || location.href !== path) break;
          if (!await openResult(ref)) break;
        }
        let q;
        try {
          q = await capture(ref);
          if (!q) break;
          if (q.ref !== ref || q.selected === q.correct) throw Error('Score mismatch.');
        } catch (e) {
          if (cancelled) break;
          skipped.push(ref);
          continue;
        }
        if (cancelled || location.href !== path) break;
        counts[await save(q)]++;
      }
    } catch (e) { error = e.message; }
    finally {
      if (location.href === path && results()) {
        try {
          await closeResult();
          if (initial) await openResult(initial,true);
        } catch { error ||= 'Could not return to the previous question.'; }
      }
    }
    return summary(counts,refs.length) +
      (skipped.length ? ' Check in ULaw: ' + skipped.join(', ') + '.' : '') + (error ? ' ' + error : '');
  }
  async function run(many,inline) {
    const expected=lastRef;
    const path=attempt;
    busy = true;
    cancelled = false;
    message = 'Saving…';
    update();
    try {
      if (inline && (!instant() || expected!==lastRef || path!==attempt)) throw Error('The marked question changed. Try again.');
      if (many) message = inline ? await saveSeen() : await batch();
      else {
        const q = inline ? read(instant()) : await capture(identity(dialog()).ref);
        if (cancelled) {message = 'Stopped.';return;}
        const result = await save(q);
        message = (q.ref || 'Question') + (result === 'unchanged' ? ' already saved.' : result === 'new' ? ' flagged for review.' : ' updated.');
      }
    } catch (error) { message = 'Could not save. ' + error.message; }
    finally {
      busy = false;
      if (!inline) lastRef = identity(dialog()).ref;
      else if (lastRef!==expected || path!==attempt) message='';
      update();
    }
  }

  // ULaw uses the same document for test navigation and dynamically created modals.
  let timer;
  const observer = new MutationObserver(() => {
    if (timer) return;
    timer = setTimeout(() => {timer = null; update();}, 100);
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,
    attributes:true,attributeFilter:['class','hidden','aria-checked']});
  update();
})();
