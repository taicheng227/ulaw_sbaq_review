(() => {
  const {results, dialog, rows, identity, read} = ulawResults;
  const review = 'https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw';
  const key = id => 'ulaw:v1:' + id;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  let busy = false, cancelled = false, message = '', lastRef;
  const bars = new Map();
  // Show the stored flag when returning to a question, including after Prev/Next.
  function showFlag(button, id) {
    if (button.dataset.question === id) return;
    button.dataset.question = id;
    button.textContent = 'Flag question';
    if (!id) return;
    const k = key(id);
    chrome.storage.local.get(k).then(data => {
      if (button.dataset.question === id && data[k]) button.textContent = 'Flagged · Update';
    }).catch(() => { /* A save attempt will surface any storage error. */ });
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const {one} of bars.values()) {
      const id = one?.dataset.question;
      const change = id && changes[key(id)];
      if (!change) continue;
      one.textContent = change.newValue ? 'Flagged · Update' : 'Flag question';
      if (!change.newValue && !busy) {
        message = 'Removed from saved questions.';
        update();
      }
    }
  });

  // Keep each question in its own slot so that simultaneous tabs don't replace a library.
  async function save(q) {
    const k = key(q.id);
    const existing = (await chrome.storage.local.get(k))[k];
    if (existing && existing.stem === q.stem && existing.correct === q.correct &&
        existing.selected === q.selected && existing.feedback === q.feedback &&
        JSON.stringify(existing.choices) === JSON.stringify(q.choices) &&
        JSON.stringify(existing.tags) === JSON.stringify(q.tags)) return 'unchanged';
    await chrome.storage.local.set({[k]: {...q, savedAt: Date.now()}});
    return existing ? 'updated' : 'new';
  }

  function makeBar(anchor, inModal) {
    const host = document.createElement('div');
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = '<style>:host{display:block;clear:both;flex:1 0 100%;font:14px/1.4 system-ui,sans-serif;color:#332342}' +
      'section{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;background:#f5f2f9;padding:8px 12px;border:1px solid #dcd4e6;border-radius:8px;margin:6px 0}' +
      'button,a{font:600 14px/1.4 system-ui,sans-serif;color:#513969;cursor:pointer}button{border-radius:6px;padding:6px 10px;background:white;border:1px solid #9889ac}' +
      'button:first-of-type{background:#55426c;color:white}button:disabled{cursor:default;opacity:.65}button:hover:enabled{box-shadow:0 0 0 2px #aa9ac1}' +
      'a{margin-left:auto}span{font-weight:500}span:empty{display:none}[hidden]{display:none}</style>' +
      '<section aria-label="SQE Revision">' +
      (inModal ? '<button type="button" id="one">Flag question</button>' : '') +
      '<button type="button" id="batch"></button><button type="button" id="stop" hidden>Stop</button>' +
      '<a target="_blank" rel="noopener noreferrer">Review saved</a><span role="status"></span></section>';
    root.querySelector('a').href = review;
    const bar = {host, one:root.getElementById('one'), batch:root.getElementById('batch'),
      stop:root.getElementById('stop'), status:root.querySelector('span')};
    bar.one?.addEventListener('click', e => { if (e.isTrusted && !busy) run(false); });
    bar.batch.addEventListener('click', e => { if (e.isTrusted && !busy) run(true); });
    bar.stop.addEventListener('click', () => {cancelled = true;});
    anchor.after(host);
    bars.set(anchor,bar);
    return bar;
  }
  function update() {
    for (const [anchor,bar] of bars) {
      if (!anchor.isConnected || !bar.host.isConnected || !results()?.contains(anchor)) {
        bar.host.remove();
        bars.delete(anchor);
      }
    }
    if (!results()) return;
    const list = rows(), d = dialog(), {id,ref} = identity(d);
    if (!busy && ref !== lastRef) message = '';
    lastRef = ref;
    for (const anchor of [list?.heading,d?.querySelector('.header')]) {
      if (!anchor) continue;
      const bar = bars.get(anchor) || makeBar(anchor,anchor !== list?.heading);
      if (bar.one) {
        bar.one.disabled = busy || !ref;
        showFlag(bar.one, id || '');
      }
      bar.batch.hidden = !list;
      bar.batch.disabled = busy || list?.expected === 0;
      bar.batch.textContent = 'Save all incorrect' + (list?.expected != null ? ' (' + list.expected + ')' : '');
      bar.stop.hidden = !busy;
      bar.status.textContent = message;
    }
  }

  async function waitFor(check, failure, limit = 5000) {
    const until = Date.now()+limit;
    do {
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
  async function openResult(ref) {
    const entry = rows()?.entries.find(e => e.ref === ref);
    if (!entry || !entry.button.isConnected || results()?.querySelector('[role="dialog"]')) {
      throw Error('The results changed. Please retry.');
    }
    entry.button.click();
    return waitFor(() => {
      const d = dialog();
      return identity(d).ref === ref && d;
    }, 'Could not open question ' + ref + '.');
  }
  async function capture(ref) {
    let lastError;
    return waitFor(() => {
      const d = dialog();
      if (identity(d).ref !== ref) throw Error('The open result changed.');
      try { return read(d); } catch (error) { lastError=error; return null; }
    }, 'Incomplete feedback.', 2200).catch(error => {throw lastError || error;});
  }
  async function batch() {
    const list = rows();
    if (!list?.complete) return 'Clear the ULaw filters and show all results before saving.';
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
          await openResult(ref);
        }
        let q;
        try {
          q = await capture(ref);
          if (q.ref !== ref || q.selected === q.correct) throw Error('Score mismatch.');
        } catch (e) {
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
          if (initial) await openResult(initial);
        } catch { error ||= 'Could not return to the previous question.'; }
      }
    }
    const total = counts.new + counts.updated + counts.unchanged;
    return (cancelled ? 'Stopped. ' : '') + total + ' of ' + refs.length + ' saved · ' +
      counts.new + ' new · ' + counts.updated + ' updated · ' + counts.unchanged + ' already saved.' +
      (skipped.length ? ' Check in ULaw: ' + skipped.join(', ') + '.' : '') + (error ? ' ' + error : '');
  }
  async function run(many) {
    busy = true;
    cancelled = false;
    message = 'Saving…';
    update();
    try {
      if (many) message = await batch();
      else {
        const q = await capture(identity(dialog()).ref);
        if (cancelled) {message = 'Stopped.';return;}
        const result = await save(q);
        message = q.ref + (result === 'unchanged' ? ' already saved.' : result === 'new' ? ' flagged for review.' : ' updated.');
      }
    } catch (error) { message = 'Could not save. ' + error.message; }
    finally {
      busy = false;
      lastRef = identity(dialog()).ref;
      update();
    }
  }

  // ULaw uses the same document for test navigation and dynamically created modals.
  let timer;
  const observer = new MutationObserver(() => {
    if (timer) return;
    timer = setTimeout(() => {timer = null; update();}, 100);
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  update();
})();
