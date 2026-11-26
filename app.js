'use strict';
const $ = (selector) => document.querySelector(selector);
const providers = {
  claude: { name: 'Claude', domain: 'claude.ai', url: 'https://claude.ai/new', symbol: '✳', greeting: 'Where should we start?', placeholder: 'How can I help you today?' },
  chatgpt: { name: 'ChatGPT', domain: 'chatgpt.com', url: 'https://chatgpt.com/', symbol: '◎', greeting: 'What can I help with?', placeholder: 'Ask anything' },
  gemini: { name: 'Gemini', domain: 'gemini.google.com', url: 'https://gemini.google.com/app', symbol: '✦', greeting: 'Hi. Where should we start?', placeholder: 'Ask Gemini' }
};
const storage = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key, value) { try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ } } };
let provider = Object.hasOwn(providers, storage.get('lmaitfy-provider')) ? storage.get('lmaitfy-provider') : 'claude';
let run = 0;
let current = null;
let toastTimer;
const mediaTheme = matchMedia('(prefers-color-scheme: dark)');
function theme(value) {
  document.documentElement.dataset.theme = value;
  $('#theme').textContent = value === 'dark' ? '☼' : '☾';
  $('#theme').setAttribute('aria-label', `Enable ${value === 'dark' ? 'light' : 'dark'} theme`);
}
theme(storage.get('lmaitfy-theme') || (mediaTheme.matches ? 'dark' : 'light'));
$('#theme').addEventListener('click', () => { const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; theme(value); storage.set('lmaitfy-theme', value); });
mediaTheme.addEventListener('change', e => { if (!storage.get('lmaitfy-theme')) theme(e.matches ? 'dark' : 'light'); });
function choose(value) {
  provider = value;
  document.querySelectorAll('[data-provider]').forEach(button => { const active = button.dataset.provider === value; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  storage.set('lmaitfy-provider', value);
  $('#result').hidden = true;
}
choose(provider);
document.querySelectorAll('[data-provider]').forEach(button => button.addEventListener('click', () => choose(button.dataset.provider)));
function updatePrompt() { $('#count').textContent = `${$('#prompt').value.length} / 500`; $('#result').hidden = true; $('#prompt').setCustomValidity(''); }
$('#prompt').addEventListener('input', updatePrompt);
document.querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => { $('#prompt').value = button.dataset.example; updatePrompt(); $('#prompt').focus(); }));
function getPrompt() {
  const text = $('#prompt').value.trim();
  $('#prompt').setCustomValidity(text ? '' : 'Write a question to create your link.');
  return $('#prompt').reportValidity() ? text : null;
}
function makeLink(text, ai) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = new URLSearchParams({ v: '1', ai, q: text }).toString();
  return url.href;
}
function notify(message) { clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').hidden = false; toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 3500); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); notify('Copied. Make good use of this little hint.'); return true; }
  catch { notify("Couldn't copy automatically. Select the text and copy it manually."); return false; }
}
$('#create-form').addEventListener('submit', event => {
  event.preventDefault(); const text = getPrompt(); if (!text) return;
  const link = makeLink(text, provider);
  $('#share-url').value = link; $('#open-link').href = link; $('#result').hidden = false;
  $('#share-url').focus(); $('#share-url').select();
});
$('#copy-link').addEventListener('click', async () => { if (!await copy($('#share-url').value)) { $('#share-url').focus(); $('#share-url').select(); } });
$('#preview').addEventListener('click', () => { const text = getPrompt(); if (text) play({ text, ai: provider }, true); });
$('#back').addEventListener('click', () => {
  if (location.hash) { history.pushState(null, '', location.pathname + location.search); }
  showCreator();
});
function showCreator() { run++; current = null; $('#creator').hidden = false; $('#player').hidden = true; document.title = 'Let me AI that for you · LMAITFY'; window.scrollTo(0, 0); }
function setStep(index, title, subtitle) {
  document.querySelectorAll('.step').forEach((step, i) => step.classList.toggle('current', i === index));
  $('#lesson-title').textContent = title; $('#lesson-subtitle').textContent = subtitle;
}
function moveCursor(target, x = .5, y = .5) {
  const parent = $('#scene').getBoundingClientRect(); const rect = target.getBoundingClientRect();
  $('#cursor').style.left = `${rect.left - parent.left + rect.width * x}px`;
  $('#cursor').style.top = `${rect.top - parent.top + rect.height * y}px`;
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function play(data, preview = false) {
  const id = ++run; current = { ...data, preview };
  const config = providers[data.ai];
  $('#creator').hidden = true; $('#player').hidden = false; $('#preview-badge').hidden = !preview; $('#ending').hidden = true;
  $('#scene').className = `scene ${data.ai}`; $('#fake-url').textContent = config.domain;
  $('#mock-name').textContent = config.name; $('#sidebar-mark').textContent = config.symbol; $('#mock-symbol').textContent = config.symbol;
  $('#mock-greeting').textContent = config.greeting; $('#mock-placeholder').textContent = config.placeholder; $('#mock-placeholder').hidden = false;
  $('#model-label').textContent = config.name; $('#typed').textContent = ''; $('#typed').classList.remove('typing');
  $('#mock-input').classList.remove('focused'); $('#mock-send').classList.remove('clicked');
  $('#cursor').removeAttribute('hidden'); $('#cursor').style.left = '12%'; $('#cursor').style.top = '70%'; $('#skip').hidden = false;
  $('#ending-provider').textContent = config.name; $('#visit').textContent = `Open ${config.name} ↗`; $('#visit').href = config.url;
  document.title = `Let me ${config.name} that for you · LMAITFY`;
  setStep(0, `First, open ${config.name}.`, "Step by step. You've got this."); window.scrollTo(0, 0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
  await wait(1100); if (id !== run) return;
  moveCursor($('#mock-input'), .22, .28);
  await wait(900); if (id !== run) return;
  setStep(1, 'Now, type your question.', 'Yes, exactly the one you asked me.');
  $('#mock-input').classList.add('focused'); $('#mock-placeholder').hidden = true; $('#typed').classList.add('typing');
  const chars = Array.from(data.text); const delay = Math.min(65, 6500 / chars.length);
  for (const char of chars) { if (id !== run) return; $('#typed').textContent += char; $('#typed').scrollTop = $('#typed').scrollHeight; await wait(delay); }
  if (id !== run) return; $('#typed').classList.remove('typing');
  await wait(600); if (id !== run) return;
  setStep(2, 'Then press the send button.', 'Careful. This is the tricky part.'); moveCursor($('#mock-send'));
  await wait(950); if (id !== run) return; $('#mock-send').classList.add('clicked');
  await wait(700); if (id !== run) return; finish();
}
function finish() {
  run++; if (!current) return;
  $('#typed').textContent = current.text; $('#typed').classList.remove('typing'); $('#mock-placeholder').hidden = true;
  $('#mock-input').classList.remove('focused'); $('#mock-send').classList.remove('clicked'); $('#cursor').setAttribute('hidden', '');
  $('#ending').hidden = false; $('#skip').hidden = true;
  setStep(2, 'One question. One click. Magic.', "Well, not magic. Artificial intelligence.");
}
$('#skip').addEventListener('click', finish);
$('#replay').addEventListener('click', () => { if (current) play(current, current.preview); });
$('#copy-prompt').addEventListener('click', async () => {
  if (current && !await copy(current.text)) { const selection = getSelection(); const range = document.createRange(); range.selectNodeContents($('#typed')); selection.removeAllRanges(); selection.addRange(range); }
});
function route() {
  if (!location.hash) { showCreator(); return; }
  const params = new URLSearchParams(location.hash.slice(1)); const text = params.get('q'); const ai = params.get('ai');
  if (params.get('v') !== '1' || !Object.hasOwn(providers, ai) || !text?.trim() || text.length > 500) { showCreator(); notify("This link isn't valid. Create a new one with a question of up to 500 characters."); return; }
  play({ text, ai });
}
window.addEventListener('hashchange', route);
window.addEventListener('popstate', () => { if (!location.hash) showCreator(); });
route();
