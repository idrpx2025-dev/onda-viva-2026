'use strict';

(() => {
  // Public endpoint already used by the original app. No credentials in the browser.
  const ENDPOINT = 'https://onda-viva-evolution-cloud.ondaviva-evolution.workers.dev/chat';
  const $ = (id) => document.getElementById(id);
  const input = $('question');
  const history = [];
  let active = null;
  let retryAfter = 0;

  function scrollToLast() {
    const log = $('log');
    log.scrollTop = log.scrollHeight;
  }

  function add(role, value, type = '') {
    const box = document.createElement('article');
    box.className = 'message ' + (type || role);
    const label = document.createElement('b');
    label.textContent = role === 'user' ? 'Tú' : 'Evolution';
    box.append(label, document.createTextNode(value));
    $('messages').append(box);
    scrollToLast();
  }

  function sizeInput() {
    input.style.height = 'auto';
    input.style.height = Math.min(120, input.scrollHeight) + 'px';
  }

  function setBusy(busy) {
    $('loading').hidden = !busy;
    $('stop').hidden = !busy;
    $('send').hidden = busy;
    if (busy) scrollToLast();
  }

  function updateConnection() {
    $('connection').textContent = navigator.onLine ? 'Chat en la nube' : 'Sin conexión';
  }

  async function send(message) {
    if (!message || active) return;
    if (!navigator.onLine) {
      $('intro').hidden = true;
      add('assistant', 'Estás sin internet. Vuelve a conectarte para enviar tu mensaje.', 'error');
      return;
    }
    if (Date.now() < retryAfter) {
      $('intro').hidden = true;
      add('assistant', 'Hay muchas solicitudes. Espera un minuto y vuelve a intentar.', 'error');
      return;
    }

    const request = { controller: new AbortController(), timedOut: false };
    active = request;
    $('intro').hidden = true;
    add('user', message);
    input.value = '';
    sizeInput();
    setBusy(true);
    const timer = setTimeout(() => {
      request.timedOut = true;
      request.controller.abort();
    }, 25000);

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: history.slice(-6) }),
        credentials: 'omit',
        cache: 'no-store',
        signal: request.controller.signal
      });
      if (active !== request) return;
      if (response.status === 429) {
        retryAfter = Date.now() + 60000;
        throw new Error('rate-limit');
      }
      if (!response.ok) throw new Error('cloud-unavailable');
      const result = await response.json();
      if (active !== request) return;
      if (typeof result.response !== 'string' || !result.response.trim()) throw new Error('empty');
      const answer = result.response.trim().slice(0, 6000);
      history.push({ role: 'user', content: message }, { role: 'assistant', content: answer.slice(0, 2000) });
      if (history.length > 6) history.splice(0, history.length - 6);
      add('assistant', answer);
    } catch (error) {
      if (active !== request) return;
      const detail = request.timedOut ? 'La IA está tardando demasiado. Intenta de nuevo.' :
        error.message === 'rate-limit' ? 'Hay muchas solicitudes. Espera un minuto y vuelve a intentar.' :
          'No logré conectar con Evolution. Puedes reenviar el mensaje.';
      add('assistant', detail, 'error');
      if (!input.value) input.value = message;
      sizeInput();
    } finally {
      clearTimeout(timer);
      if (active === request) {
        active = null;
        setBusy(false);
      }
    }
  }

  function stop() {
    if (!active) return;
    const previous = active;
    active = null;
    previous.controller.abort();
    setBusy(false);
  }

  $('new-chat').addEventListener('click', () => {
    stop();
    history.length = 0;
    input.value = '';
    $('messages').replaceChildren();
    $('intro').hidden = false;
    $('log').scrollTop = 0;
    sizeInput();
  });
  $('stop').addEventListener('click', stop);
  $('chat-form').addEventListener('submit', (event) => {
    event.preventDefault();
    void send(input.value.trim().slice(0, 2000));
  });
  input.addEventListener('input', sizeInput);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && !matchMedia('(pointer:coarse)').matches) {
      event.preventDefault();
      void send(input.value.trim().slice(0, 2000));
    }
  });
  document.querySelectorAll('[data-example]').forEach((button) => button.addEventListener('click', () => {
    input.value = button.dataset.example;
    sizeInput();
    input.focus();
  }));
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  if (window.visualViewport) {
    const syncHeight = () => {
      if (Math.abs(window.visualViewport.scale - 1) < .01)
        document.documentElement.style.setProperty('--viewport-height', window.visualViewport.height + 'px');
    };
    window.visualViewport.addEventListener('resize', syncHeight);
    syncHeight();
  }
  updateConnection();
  sizeInput();
})();
