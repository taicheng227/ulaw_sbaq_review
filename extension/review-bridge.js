// The site can request a snapshot. Only a confirmed user action can remove a record.
(() => {
  const reviewing = () => window.top === window && location.origin === 'https://sqe-revision-folders.taicheng227.chatgpt.site' &&
    location.pathname === '/' && /^#\/ulaw(?:\/practice)?$/.test(location.hash);
  let request = 0;
  async function send() {
    if (!reviewing()) return;
    const current = ++request;
    let questions;
    try {
      const storage = await chrome.storage.local.get(null);
      questions = Object.entries(storage)
        .filter(([key, q]) => key === 'ulaw:v1:' + q?.id)
        .map(([, q]) => q);
    } catch {
      questions = null;
    }
    if (current === request && reviewing()) {
      document.documentElement.dataset.ulawDelete = '1';
      document.dispatchEvent(new CustomEvent('sqe-ulaw-data', {detail: JSON.stringify(questions)}));
    }
  }
  // Keep the confirmation and the exact storage key in the extension. Never
  // accept a delete command from page scripts or an arbitrary storage key.
  let confirming = false;
  function confirmRemoval(q) {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'ulaw-confirm';
      dialog.setAttribute('aria-labelledby','ulaw-confirm-title');
      dialog.setAttribute('aria-describedby','ulaw-confirm-details');
      dialog.innerHTML = '<h2 id="ulaw-confirm-title"></h2><p id="ulaw-confirm-details"></p>' +
        '<p>This removes the saved copy and retry history from this Chrome profile. Your original ULaw result stays intact.</p>' +
        '<div class="ulaw-actions"><button type="button" class="button secondary" autofocus>Cancel</button>' +
        '<button type="button" class="button ulaw-danger">Delete question</button></div>';
      dialog.querySelector('h2').textContent = 'Delete question #' + q.ref + '?';
      dialog.querySelector('p').textContent = q.stem.length > 150 ? q.stem.slice(0,150) + '…' : q.stem;
      const [cancel,remove] = dialog.querySelectorAll('button');
      let approved = false;
      cancel.onclick = () => dialog.close();
      remove.onclick = event => {
        if (!event.isTrusted || !dialog.open || !reviewing()) return;
        approved = true;
        dialog.close();
      };
      const dismiss = () => dialog.close();
      window.addEventListener('hashchange', dismiss);
      dialog.onclose = () => {
        window.removeEventListener('hashchange', dismiss);
        dialog.remove();
        resolve(approved);
      };
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  function report(message) {
    if (reviewing()) document.dispatchEvent(new CustomEvent('sqe-ulaw-notice', {detail:message}));
  }
  document.addEventListener('click', async event => {
    if (!event.isTrusted || confirming || !reviewing()) return;
    const button = event.target.closest?.('#ulaw-view button[data-ulaw-delete-id]');
    if (!button) return;
    const id = button.dataset.ulawDeleteId;
    const key = 'ulaw:v1:' + id;
    confirming = true;
    try {
      const q = (await chrome.storage.local.get(key))[key];
      if (!reviewing() || !button.isConnected) return;
      if (!q || q.id !== id || String(q.savedAt) !== button.dataset.savedAt) {
        await send();
        report('This question changed. Check the latest saved copy and try again.');
        return;
      }
      if (!await confirmRemoval(q)) return;
      const current = (await chrome.storage.local.get(key))[key];
      if (!reviewing()) return;
      if (current?.id !== id || current.savedAt !== q.savedAt) {
        await send();
        report('This question changed. Check the latest saved copy and try again.');
        return;
      }
      await chrome.storage.local.remove(key);
      await send();
      report('Deleted question #' + q.ref + ' from this Chrome profile.');
    } catch {
      report('Could not delete the question. Reload the page and try again.');
    } finally {
      confirming = false;
    }
  });
  document.addEventListener('sqe-ulaw-read', send);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && Object.keys(changes).some(key => key.startsWith('ulaw:v1:'))) send();
  });
  send();
})();
