export function createToaster(rootEl) {
  let timer = null;

  function show(message, durationMs = 2600) {
    rootEl.innerHTML = '';
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    rootEl.appendChild(item);

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (item.parentNode === rootEl) {
        rootEl.removeChild(item);
      }
    }, durationMs);
  }

  return { show };
}
