import { encodeMapSeed, decodeMapSeed } from '../seed/seedCodec.js';

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function createSeedModal({ rootEl, store, onFitMap, toast }) {
  let isOpen = false;
  let activeTab = 'save'; // 'save' | 'load'
  let errorMsg = '';
  let pastedSeed = '';

  function open(tab = 'save') {
    isOpen = true;
    activeTab = tab;
    errorMsg = '';
    pastedSeed = '';
    render();
  }

  function close() {
    isOpen = false;
    rootEl.innerHTML = '';
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast.show(successMsg);
    } catch {
      const area = rootEl.querySelector('#seed-output-area');
      if (area) {
        area.select();
        document.execCommand('copy');
        toast.show(successMsg);
      } else {
        toast.show('Select and press Ctrl+C to copy');
      }
    }
  }

  function render() {
    if (!isOpen) {
      rootEl.innerHTML = '';
      return;
    }

    const { map } = store.getState();
    const seed = encodeMapSeed(map);
    const waypoints = map.elements.filter((e) => e.type === 'waypoint').length;
    const notes = map.elements.filter((e) => e.note && e.note.trim()).length;

    rootEl.innerHTML = `
      <div class="modal-backdrop" id="seed-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="seed-modal-title">
        <div class="modal-card">
          <div class="modal-header">
            <div>
              <h2 id="seed-modal-title" class="modal-title">Portable Map Seed Key</h2>
              <p class="modal-subtitle">
                No account needed — your entire map, style, icons, curves, waypoints, and notes live inside one self-contained seed key.
              </p>
            </div>
            <button id="btn-close-modal" class="modal-close" type="button" aria-label="Close modal">×</button>
          </div>

          <div class="seed-tabs" role="tablist">
            <button id="seed-tab-save" type="button" class="seed-tab ${activeTab === 'save' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'save'}">
              Save / Copy Seed
            </button>
            <button id="seed-tab-load" type="button" class="seed-tab ${activeTab === 'load' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'load'}">
              Paste Seed to Load
            </button>
          </div>

          ${
            activeTab === 'save'
              ? `
            <div class="field">
              <label for="seed-output-area">Your Current Map Seed Key</label>
              <textarea id="seed-output-area" class="seed-textarea" readonly>${esc(seed)}</textarea>
            </div>
            <div class="seed-meta">
              <span>${map.elements.length} elements · ${waypoints} waypoints · ${notes} notes</span>
              <span>${seed.length.toLocaleString()} characters</span>
            </div>
            <div class="modal-actions">
              <button id="btn-copy-link" type="button" class="topbar-btn">Copy Share Link</button>
              <button id="btn-copy-seed" type="button" class="topbar-btn is-primary">Copy Seed Key</button>
            </div>
          `
              : `
            <div class="field">
              <label for="seed-input-area">Paste an MNM1-… Seed Key or Share Link</label>
              <textarea
                id="seed-input-area"
                class="seed-textarea"
                placeholder="Paste your MNM1-... seed key here to recreate the exact map"
              >${esc(pastedSeed)}</textarea>
            </div>
            ${errorMsg ? `<div class="seed-error" role="alert">${esc(errorMsg)}</div>` : ''}
            <div class="modal-actions">
              <button id="btn-cancel-load" type="button" class="topbar-btn">Cancel</button>
              <button id="btn-apply-seed" type="button" class="topbar-btn is-primary">Recreate Map</button>
            </div>
          `
          }
        </div>
      </div>
    `;

    rootEl.querySelector('#seed-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'seed-modal-backdrop') close();
    });
    rootEl.querySelector('#btn-close-modal')?.addEventListener('click', close);
    rootEl.querySelector('#seed-tab-save')?.addEventListener('click', () => {
      activeTab = 'save';
      errorMsg = '';
      render();
    });
    rootEl.querySelector('#seed-tab-load')?.addEventListener('click', () => {
      activeTab = 'load';
      errorMsg = '';
      render();
      rootEl.querySelector('#seed-input-area')?.focus();
    });

    if (activeTab === 'save') {
      rootEl.querySelector('#btn-copy-seed')?.addEventListener('click', () => {
        copyText(seed, 'Seed key copied to clipboard!');
      });
      rootEl.querySelector('#btn-copy-link')?.addEventListener('click', () => {
        const base = `${window.location.origin}${window.location.pathname}`;
        const shareUrl = `${base}#seed=${seed}`;
        copyText(shareUrl, 'Shareable map link copied!');
      });
    } else {
      const inputEl = rootEl.querySelector('#seed-input-area');
      inputEl?.addEventListener('input', (e) => {
        pastedSeed = e.target.value;
      });
      rootEl.querySelector('#btn-cancel-load')?.addEventListener('click', close);
      rootEl.querySelector('#btn-apply-seed')?.addEventListener('click', () => {
        try {
          const restored = decodeMapSeed(pastedSeed);
          store.loadMap(restored, false);
          close();
          onFitMap();
          toast.show(`Recreated "${restored.title}" (${restored.elements.length} elements)`);
        } catch (err) {
          errorMsg = err?.message || 'Could not decode that seed key.';
          render();
        }
      });
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      close();
    }
  });

  return { open, close };
}
