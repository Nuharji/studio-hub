'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const invoke = window.__TAURI__ ? window.__TAURI__.core.invoke : null;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE = 'studio-hub.v1';

/* The family. `repo` is the GitHub repository (owner is set in the Rust backend).
   Everything is downloaded from the apps' GitHub releases (github.com/Nuharji). */
const CATALOG = {
  'Markdown Studio': {code: 'Md', g: ['#1B2F6B', '#378EF0'], gl: ['#378EF0', '#9CCBFF'], repo: 'markdown-studio',
    en: 'Markdown & LaTeX editor with live preview, diagrams and a full syntax guide.',
    de: 'Markdown- & LaTeX-Editor mit Live-Vorschau, Diagrammen und Syntax-Anleitung.'},
  'PDF Studio': {code: 'Pd', g: ['#6B1420', '#F0485C'], gl: ['#E8394F', '#FF9EAA'], repo: 'pdf-studio',
    en: 'View, search, annotate, reorder, merge and split PDF files.',
    de: 'PDFs ansehen, durchsuchen, kommentieren, sortieren, zusammenführen und teilen.'},
  'Data Studio': {code: 'Dt', g: ['#0A4535', '#1FBF8F'], gl: ['#14A97A', '#86EBC8'], repo: 'data-studio',
    en: 'CSV, JSON and Excel: filter, sort, chart, edit and convert.',
    de: 'CSV, JSON und Excel: filtern, sortieren, Diagramme, bearbeiten und umwandeln.'},
  'Slides Studio': {code: 'Sl', g: ['#5C0B45', '#E0369A'], gl: ['#D6338E', '#FFA6D6'], repo: 'slides-studio', stage: 'preAlpha',
    en: 'Presentations with layouts, designs, shapes and tables; present full screen with a presenter view, export to PowerPoint and PDF.',
    de: 'Präsentationen mit Layouts, Designs, Formen und Tabellen; Vollbild mit Referentenansicht, Export als PowerPoint und PDF.'},
  'Plan Studio': {code: 'Pl', g: ['#5A4400', '#E6B800'], gl: ['#E0A800', '#FFE27A'], repo: 'plan-studio',
    en: 'School planner: timetable, homework, exams, learning, your school files — and Pavi, the AI for school (study sheets, flashcards, quizzes). With the tab „Life“: nutrition, training and Apple Health (was Life Studio).',
    de: 'Schulplaner: Stundenplan, Hausaufgaben, Klausuren, Lernen, deine Schuldateien — und Pavi, die KI für die Schule (Lernzettel, Karteikarten, Quiz). Mit dem Tab „Leben“: Ernährung, Training und Apple Health (früher Life Studio).'},
  'Viewer Studio': {code: 'Vw', g: ['#3B1D7A', '#8B5CF6'], gl: ['#7C3AED', '#C4B5FD'], repo: 'viewer-studio', stage: 'preAlpha',
    en: 'Look at photos, videos, music and 3D models (STL, OBJ, GLB, 3MF) — with sizes and volume for 3D printing.',
    de: 'Fotos, Videos, Musik und 3D-Modelle (STL, OBJ, GLB, 3MF) ansehen — mit Maßen und Volumen für den 3D-Druck.'},
  'Video Studio': {code: 'Vd', g: ['#3D5A0A', '#7DBA1E'], gl: ['#6FA516', '#C4EB7E'], repo: 'video-studio', stage: 'preAlpha',
    en: 'Cut videos: timeline with several tracks, titles, fades and sound; export as MP4 or WebM.',
    de: 'Videos schneiden: Zeitleiste mit mehreren Spuren, Titel, Blenden und Ton; Export als MP4 oder WebM.'},
  'Mail Studio': {code: 'Ml', g: ['#24206B', '#6E6CF5'], gl: ['#4F46E5', '#B4B8FF'], repo: 'mail-studio', stage: 'preAlpha',
    en: 'E-mail for all your accounts (iCloud, Gmail, GMX, WEB.DE, Proton Bridge, any IMAP / SMTP): passwords in the keychain, offline reading.',
    de: 'E-Mail für alle deine Konten (iCloud, Gmail, GMX, WEB.DE, Proton Bridge, jedes IMAP / SMTP): Passwörter im Schlüsselbund, offline lesen.'},
  'Pass Studio': {code: 'Pw', g: ['#1C2B3F', '#5B7FA6'], gl: ['#4A6E96', '#B7CDE6'], repo: 'pass-studio', stage: 'preAlpha',
    en: 'Passwords, secure notes and two-factor codes (TOTP) in one encrypted file — offline, without an account; security check, generator, CSV import.',
    de: 'Passwörter, sichere Notizen und Zwei-Faktor-Codes (TOTP) in einer verschlüsselten Datei — offline, ohne Konto; Sicherheitscheck, Generator, CSV-Import.'},
  'Lex Studio': {code: 'Lx', g: ['#3A2A10', '#C08A2E'], gl: ['#B07A1E', '#F0D08A'], repo: 'lex-studio', stage: 'preAlpha',
    en: 'Pop-up dictionary for translating: a key combination brings it up at the mouse pointer with the copied word already looked up. Latin, Ancient Greek, English, German, French, Spanish, Russian, Italian, Swedish and Japanese, from Wiktionary; works offline for words you looked up.',
    de: 'Pop-up-Wörterbuch zum Übersetzen: eine Tastenkombination holt es an den Mauszeiger, das kopierte Wort ist schon nachgeschlagen. Latein, Altgriechisch, Englisch, Deutsch, Französisch, Spanisch, Russisch, Italienisch, Schwedisch und Japanisch, aus Wiktionary; Nachgeschlagenes auch offline.'},
  'Agent Studio': {code: 'Ag', g: ['#05505E', '#1EC8DD'], gl: ['#0FB5CB', '#9AEFF9'], repo: 'agent-studio',
    en: 'Build apps with Pavi (Claude or ChatGPT): projects with their own rights, tasks, sessions with Pavi, build / test commands and git changes. Needs a Claude or ChatGPT account.',
    de: 'Apps mit Pavi bauen (Claude oder ChatGPT): Projekte mit eigenen Rechten, Aufgaben, Sitzungen mit Pavi, Build-/Test-Befehlen und Git-Änderungen. Braucht ein Claude- oder ChatGPT-Konto.'},
  'Code Studio': {code: 'Cd', g: ['#5A2A05', '#F58A1F'], gl: ['#EE7A12', '#FFC27E'], repo: 'code-studio', stage: 'preAlpha',
    en: 'IDE in the JetBrains style: projects, Search Everywhere, find in files, terminal, local history.',
    de: 'IDE im JetBrains-Stil: Projekte, Überall suchen, In Dateien suchen, Terminal, lokaler Verlauf.'}
};
/* Apps in development (no GitHub release yet): {name, code, g: [from, to], icon?, en, de}.
   They move into CATALOG once their repository has a release. */
const SOON = [];
const SELF = 'Studio Hub';

/* The texts (English / German) live in src-tauri/i18n/*.json and are loaded from Rust at start. */
let I18N = {en: {}, de: {}};
let settings = {lang: 'auto', theme: 'dark'}, lang = 'en', ownVersion = '', platform = 'windows';
try { Object.assign(settings, JSON.parse(localStorage.getItem(STORE)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (e) {} };
function t(k, vars) {
  let s = I18N[lang][k] ?? I18N.en[k] ?? k;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, x) => vars[x] ?? m);
  return s;
}
const cmpVer = (a, b) => {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return Math.sign(d); }
  return 0;
};
let toastT;
function toast(msg, error = false) {
  const el = $('#toast'); el.textContent = msg; el.className = 'toast show' + (error ? ' error' : '');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), error ? 6000 : 3000);
}

/* ================= State =================
   releases: GitHub releases per app · installed: what is installed on this computer */
let releases = {}, githubErrors = {}, installed = {}, busy = {}, drag = null;   // drag: the card being dragged
const repoOf = name => (CATALOG[name] || (name === SELF ? {repo: 'studio-hub'} : {})).repo;
/* force: the refresh button (Rust still asks GitHub only "has it changed?", which doesn't use up its hourly limit). */
async function fetchReleases(force = false) {
  const names = [...Object.keys(CATALOG), SELF];
  await Promise.all(names.map(async n => {
    try { releases[n] = await invoke('github_releases', {repo: repoOf(n), force}); delete githubErrors[n]; }
    catch (e) {
      releases[n] = releases[n] || [];
      const m = String(e).match(/^rate-limit\|(\d+)/);
      if (/not found/i.test(String(e))) delete githubErrors[n];
      else githubErrors[n] = m ? t('rateLimit', {time: +m[1] ? new Date(+m[1] * 1000).toLocaleTimeString(lang, {hour: '2-digit', minute: '2-digit'}) : '–'}) : String(e);
    }
  }));
}
async function scan(force = false) {
  const btn = $('#refreshBtn'); btn.classList.add('spin');
  try {
    if (invoke) {
      const [inst] = await Promise.all([invoke('installed_apps'), fetchReleases(force)]);
      const names = new Set(Object.keys(CATALOG));
      installed = Object.fromEntries(inst.filter(i => names.has(i.product)).map(i => [i.product, i]));
    }
  } catch (e) { toast(String(e), true); }
  btn.classList.remove('spin');
  render();
}
/* The newest installable version: the latest GitHub release with an installer for this system. */
function best(name) {
  const rel = (releases[name] || []).find(r => r.setup && !r.prerelease);
  return rel ? {version: rel.version, release: rel} : null;
}
function stateOf(name) {
  const b = best(name), inst = installed[name];
  if (busy[name]) return 'busy';
  if (inst && b && cmpVer(b.version, inst.version) > 0) return 'update';
  if (inst) return 'installed';
  if (b) return 'available';
  return 'missing';
}

/* ================= Rendering ================= */
/* The icon picture: ui/icons/<code>.png — or, in a theme with a mascot (Knowunity), the app's Pavi icon, the same one the
   app itself shows in the Dock with that theme (applogo.js). */
function iconSrc(c) {
  if (window.AppLogo && AppLogo.hasMascot(settings.theme))
    return AppLogo.mascotUrl(c.code.charAt(0).toUpperCase() + c.code.slice(1).toLowerCase(), settings.theme);
  return `icons/${c.code.toLowerCase()}.png`;
}
/* The app's own icon (ui/icons/<code>.png, the same picture as the installed app); apps without one get a letter tile. */
function tile(name, c = CATALOG[name] || {code: name.replace(/[^A-Za-z]/g, '').slice(0, 2), g: ['#555', '#888']}) {
  if (CATALOG[name] || c.icon) return `<img class="tile icon" src="${esc(iconSrc(c))}" alt="" draggable="false">`;
  const code = c.code.charAt(0).toUpperCase() + c.code.slice(1).toLowerCase();
  // Dark themes show the dark fade, light themes the light fade (same as each app's own logo).
  const g = c.gl && ['light', 'github', 'sand', 'rose'].includes(settings.theme) ? c.gl : c.g;
  return `<div class="tile" style="background:linear-gradient(135deg,${g[0]},${g[1]})">${esc(code)}</div>`;
}
/* Apps before version 1.0 are marked Pre-Alpha (from the newest release, else the installed version);
   the catalog can set it too. */
function stageOf(name) {
  const c = CATALOG[name] || {}, b = best(name), inst = installed[name];
  const v = (b && b.version) || (inst && inst.version);
  return c.stage || (v && cmpVer(v, '1.0.0') < 0 ? 'preAlpha' : null);
}
function card(name) {
  const st = stateOf(name), b = best(name), inst = installed[name], c = CATALOG[name] || {};
  const src = '';
  const status = {
    busy: `<span class="dot busy"></span>${esc(busy[name] && busy[name].text || '')}`,
    update: `<span class="dot update"></span>${esc(t('updateAvail', {v: inst && inst.version, n: b && b.version}) + src)}`,
    installed: `<span class="dot ok"></span>${esc(t('installed', {v: inst && inst.version}))}`,
    available: `<span class="dot"></span>${esc(t('available', {v: b && b.version}) + src)}`,
    missing: `<span class="dot"></span>${esc(t(githubErrors[name] ? 'offline' : 'missing'))}`
  }[st];
  const btn = (act, label, primary = false, disabled = false) =>
    `<button class="btn${primary ? ' primary' : ''}" data-act="${act}" data-name="${esc(name)}"${disabled ? ' disabled' : ''}>${esc(t(label))}</button>`;
  const portable = b && b.release.portable;
  let actions = '';
  if (st === 'busy') actions = `<button class="btn primary" disabled>${esc(busy[name].text)}</button>`;
  else if (st === 'update') actions = btn('install', 'update', true) + `<div class="row">${btn('open', 'open', false, !inst.exe)}${btn('more', '⋯')}</div>`;
  else if (st === 'installed') actions = btn('open', 'open', true, !inst.exe) + `<div class="row">${btn('more', '⋯')}</div>`;
  else if (st === 'available') actions = btn('install', 'install', true) + `<div class="row">${btn('portable', 'portable', false, !portable)}${btn('more', '⋯')}</div>`;
  else actions = `<button class="btn primary" disabled>${esc(t('install'))}</button><div class="row">${btn('more', '⋯')}</div>`;
  const pinned = isPinned(name);
  const pin = `<button class="pin${pinned ? ' on' : ''}" data-act="${pinned ? 'unpin' : 'pin'}" data-name="${esc(name)}" title="${esc(t(pinned ? 'unpin' : 'pin'))}">${PIN_SVG}</button>`;
  return `<article class="card" data-name="${esc(name)}" draggable="true">${tile(name).replace('<img ', `<img title="${esc(t('dragTip'))}" `)}
    <div class="info"><h2>${esc(name)}${stageOf(name) ? ` <span class="tag stage">${esc(t(stageOf(name)))}</span>` : ''}${pin}</h2><p>${esc(c[lang] || c.en || '')}</p><div class="status">${status}</div>${name === 'Agent Studio' ? agentLine() : ''}</div>
    <div class="actions">${actions}</div></article>`;
}
/* Agent Studio's state (agentlink.js reads its status.json): what needs you, what runs, what it did today. */
let agentKey = '';
function agentLine() {
  const st = window.AgentLink && AgentLink.status; if (!st) return '';
  const from = new Date().setHours(0, 0, 0, 0), done = (st.done || []).filter(x => x.ended >= from).length, run = (st.running || []).length;
  const parts = [st.needsYou ? `<span class="tag warn">${esc(t('agentNeeds', {n: st.needsYou}))}</span>` : '', run ? `<span class="tag">${esc(t('agentRunning', {n: run}))}</span>` : '',
    done ? `<span class="meta-s">${esc(t('agentDone', {n: done}))}</span>` : ''].filter(Boolean);
  return parts.length ? `<div class="status agent-line" title="${esc((st.items || []).map(x => x.title).join('\n'))}">${parts.join('')}</div>` : '';
}
const PIN_SVG = '<svg viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 3h6l-1 6 4 4v2H6v-2l4-4z"/></svg>';

/* ================= Order & pins =================
   Kept on this computer: settings.order is the user's order of all apps, settings.pinned the pinned apps (shown on top,
   in their own order). Apps that are new in the catalog go to the end. */
const appNames = () => Object.keys(CATALOG).filter(n => n !== SELF);
function appOrder() {
  const names = appNames(), known = [...new Set(settings.order || [])].filter(n => names.includes(n));
  return [...known, ...names.filter(n => !known.includes(n))];
}
const pinnedApps = () => [...new Set(settings.pinned || [])].filter(n => CATALOG[n] && n !== SELF);
const isPinned = name => pinnedApps().includes(name);
const unpinnedApps = () => appOrder().filter(n => !isPinned(n));
function setPinned(name, on) {
  const pins = pinnedApps().filter(n => n !== name);
  settings.pinned = on ? [...pins, name] : pins;
  save(); render();
}
/* One step forwards (-1) or backwards (+1) within the app's group. */
function moveApp(name, delta) {
  const pinned = isPinned(name), list = pinned ? pinnedApps() : unpinnedApps();
  const i = list.indexOf(name), j = i + delta;
  if (i < 0 || j < 0 || j >= list.length) return;
  if (pinned) { [list[i], list[j]] = [list[j], list[i]]; settings.pinned = list; }
  else { const o = appOrder(), a = o.indexOf(name), b = o.indexOf(list[j]); [o[a], o[b]] = [o[b], o[a]]; settings.order = o; }
  save(); render();
}
/* After a drag: takes both groups as they are on screen. Pinned apps keep their place in the full order,
   so an app that is unpinned later goes back to where it was. */
function commitOrder() {
  const names = id => $$(`#${id} .card[data-name]`).map(c => c.dataset.name);
  const pins = names('pinned'), rest = names('apps'), queue = [...rest];
  settings.pinned = pins;
  settings.order = appOrder().map(n => rest.includes(n) ? queue.shift() : n);
  save();
}

function render() {
  if (drag) return;   // re-rendered when the drag ends
  document.documentElement.lang = lang;
  document.documentElement.dataset.theme = settings.theme;
  $('#tagline').textContent = t('tagline');
  $('#refreshBtn').title = t('refresh'); $('#menuBtn').title = t('menu');
  $('#pinnedTitle').textContent = t('pinned'); $('#appsTitle').textContent = t('apps'); $('#soonTitle').textContent = t('soon');
  $('#pinned').innerHTML = pinnedApps().map(card).join('') + `<div class="drop-hint">${esc(t('pinHint'))}</div>`;
  $('#apps').innerHTML = unpinnedApps().map(card).join('') + `<div class="drop-hint">${esc(t('unpinHint'))}</div>`;
  const soon = SOON.filter(s => !best(s.name));
  $('#soonTitle').hidden = !soon.length;
  $('#soon').innerHTML = soon.map(s => `<article class="card soon">${tile(s.name, s)}
    <div class="info"><h2>${esc(s.name)}</h2><p>${esc(s[lang] || s.en)}</p><div class="status"><span class="dot"></span>${esc(t('devStatus'))}</div></div><div></div></article>`).join('');
  // Newer Studio Hub on GitHub?
  const selfRel = (releases[SELF] || []).find(r => r.setup && !r.prerelease);
  const banner = $('#selfUpdate');
  banner.hidden = !(selfRel && ownVersion && cmpVer(selfRel.version, ownVersion) > 0);
  if (!banner.hidden) banner.innerHTML = `<span>${esc(t('selfUpdate', {v: selfRel.version}))}</span>
    <button class="btn small" data-act="history" data-name="${SELF}">${esc(t('selfHistory'))}</button>
    <button class="btn small primary" data-act="selfUpdate" data-name="${SELF}">${esc(t('update'))}</button>`;
}

/* ================= Downloads & installs ================= */
let dlSeq = 0;
const progress = {};
if (invoke) window.__TAURI__.event.listen('download-progress', ev => {
  const {id, done, total} = ev.payload, name = progress[id];
  if (!name || !busy[name]) return;
  busy[name].text = t('downloading', {p: total ? Math.round(done / total * 100) : '…'});
  const s = $(`.card[data-name="${CSS.escape(name)}"] .status`), b = $(`.card[data-name="${CSS.escape(name)}"] .actions .btn`);
  if (s) s.innerHTML = `<span class="dot busy"></span>${esc(busy[name].text)}`;
  if (b) b.textContent = busy[name].text;
});
async function download(name, asset) {
  const id = String(++dlSeq); progress[id] = name;
  try { return await invoke('download_asset', {id, url: asset.url, name: asset.name, size: asset.size}); }
  finally { delete progress[id]; }
}
/* Installs the newest version, or a specific GitHub release (older versions from the history). */
async function doInstall(name, release = null) {
  const b = release ? {version: release.version, release} : best(name); if (!b) return;
  const wasInstalled = !!installed[name];
  busy[name] = {text: t(wasInstalled ? 'updating' : 'installing')}; render();
  try {
    const setup = await download(name, b.release.setup);
    busy[name].text = t(wasInstalled ? 'updating' : 'installing'); render();
    await invoke('install', {setup, product: name, version: b.version});
    toast(wasInstalled ? t('updated', {name, v: b.version}) : t('done', {name, v: b.version}));
  } catch (e) { toast(t('failed', {name, e}), true); }
  delete busy[name]; await scan();
}
async function doPortable(name) {
  const b = best(name); if (!b) return;
  try {
    busy[name] = {text: t('downloading', {p: 0})}; render();
    const path = await download(name, b.release.portable);
    delete busy[name]; render();
    await start(name, path);
  } catch (e) { delete busy[name]; render(); toast(t('failed', {name, e}), true); }
}
/* Updating the Hub itself. Windows: the installer has to replace this running program, so it runs visibly
   and the Hub closes. macOS/Linux: the new .app / AppImage is put in place; it takes effect on the next start. */
async function selfUpdate() {
  const rel = (releases[SELF] || []).find(r => r.setup && !r.prerelease); if (!rel) return;
  try {
    busy[SELF] = {text: ''}; toast(t('downloading', {p: '…'}));
    const path = await download(SELF, rel.setup);
    if (platform === 'windows') {
      await invoke('launch', {path});
      window.__TAURI__.window.getCurrentWindow().close();
    } else {
      await invoke('install', {setup: path, product: SELF, version: rel.version});
      toast(t('restartHub', {v: rel.version}));
    }
  } catch (e) { toast(t('failed', {name: SELF, e}), true); }
  delete busy[SELF];
}
async function doUninstall(name) {
  const inst = installed[name]; if (!inst) return;
  const ok = await invoke('confirm', {title: t('confirmTitle'), message: t('confirmMsg', {name}), okLabel: t('confirmOk'), cancelLabel: t('cancel')});
  if (!ok) return;
  busy[name] = {text: t('removing')}; render();
  try { await invoke('uninstall', {command: inst.uninstall, product: name}); toast(t('removed', {name})); }
  catch (e) { toast(t('failed', {name, e}), true); }
  delete busy[name]; await scan();
}
async function start(name, path) {
  try { await invoke('launch', {path}); } catch (e) { toast(t('openFail', {name, e}), true); }
}

/* ================= Changelog & version history ================= */
function notesHtml(md) {
  if (!md || !md.trim()) return `<p class="dim">${esc(t('noNotes'))}</p>`;
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  let html = '', list = false;
  for (const raw of md.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    const item = /^[-*] (.*)/.exec(line);
    if (item) { if (!list) { html += '<ul>'; list = true; } html += `<li>${inline(item[1])}</li>`; continue; }
    if (list) { html += '</ul>'; list = false; }
    if (!line) continue;
    const h = /^#{1,6} (.*)/.exec(line);
    html += h ? `<h4>${inline(h[1])}</h4>` : `<p>${inline(line)}</p>`;
  }
  return html + (list ? '</ul>' : '');
}
function showHistory(name) {
  const list = releases[name] || [], inst = installed[name], err = githubErrors[name];
  const dateOf = s => s ? new Date(s).toLocaleDateString(lang, {dateStyle: 'medium'}) : '';
  const items = list.map((r, i) => {
    const isCur = inst && cmpVer(inst.version, r.version) === 0;
    const tags = (i === 0 ? `<span class="tag">${esc(t('latest'))}</span>` : '') + (isCur ? `<span class="tag ok">${esc(t('current'))}</span>` : '');
    const btn = r.setup && name !== SELF ? `<button class="btn small${isCur ? '' : ' primary'}" data-ver="${esc(r.version)}">${esc(t(isCur ? 'reinstall' : 'installThis'))}</button>` : '';
    return `<section class="ver"><div class="ver-head"><b>${esc(r.version)}</b>${tags}<span class="dim">${esc(dateOf(r.published))}</span><span class="flex"></span>${btn}</div>${notesHtml(r.notes)}</section>`;
  }).join('');
  $('#modalTitle').textContent = t('historyTitle', {name});
  $('#modalBody').innerHTML = items || `<p class="dim">${esc(err ? t('githubError', {e: err}) : t('noReleases'))}</p>`;
  $('#modalBody').onclick = e => {
    const b = e.target.closest('[data-ver]'); if (!b) return;
    const rel = list.find(r => r.version === b.dataset.ver);
    closeModal(); doInstall(name, rel);
  };
  $('#modal').hidden = false;
}
const closeModal = () => { $('#modal').hidden = true; };
$('#modalClose').onclick = closeModal;
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ================= Menus & actions ================= */
function moreMenu(name) {
  const inst = installed[name], b = best(name);
  const portable = b && b.release.portable;
  const pinned = isPinned(name), group = pinned ? pinnedApps() : unpinnedApps(), pos = group.indexOf(name);
  return [
    {id: `open|${name}`, label: t('open'), enabled: !!(inst && inst.exe)},
    {id: `install|${name}`, label: t(inst ? 'update' : 'install'), enabled: !!b && (!inst || cmpVer(b.version, inst.version) > 0)},
    {id: `portable|${name}`, label: t('portable'), enabled: !!portable}, null,
    {id: `history|${name}`, label: t('history'), enabled: !!repoOf(name)}, null,
    {id: `reveal|${name}`, label: t('reveal'), enabled: !!(inst && inst.location)}, null,
    {id: `${pinned ? 'unpin' : 'pin'}|${name}`, label: t(pinned ? 'unpin' : 'pin')},
    {id: `moveUp|${name}`, label: t('moveUp'), enabled: pos > 0},
    {id: `moveDown|${name}`, label: t('moveDown'), enabled: pos >= 0 && pos < group.length - 1},
    {id: `resetOrder|${name}`, label: t('resetOrder'), enabled: !!(settings.order && settings.order.length)},
    null,
    {id: `uninstall|${name}`, label: t('uninstall'), enabled: !!inst}
  ];
}
function settingsMenu() {
  const th = [['dark', 'themeDark'], ['light', 'themeLight'], ['github', 'themeGithub'], ['github-dark', 'themeGithubDark'], ['cli', 'themeCli'], ['cli-amber', 'themeCliAmber'], ['cli-cyan', 'themeCliCyan'], ['cli-magenta', 'themeCliMagenta'], ['cli-white', 'themeCliWhite'], ['midnight', 'themeMidnight'], ['dusk', 'themeDusk'], ['graphite', 'themeGraphite'], ['contrast', 'themeContrast'], ['sand', 'themeSand'], ['rose', 'themeRose'], ['proton', 'themeProton'], ['knowunity', 'themeKnowunity']];
  return [
    {id: 'lang|auto', label: `${t('language')}: ${t('sysLang')}`, checked: settings.lang === 'auto'},
    {id: 'lang|en', label: `${t('language')}: English`, checked: settings.lang === 'en'},
    {id: 'lang|de', label: `${t('language')}: Deutsch`, checked: settings.lang === 'de'}, null,
    ...th.map(([v, k]) => ({id: `theme|${v}`, label: `${t('theme')}: ${t(k)}`, checked: settings.theme === v})), null,
    ...(window.Shared ? Shared.layoutNames().map(l => ({id: `layout|${l.id}`, label: `${Shared.layoutLabel()}: ${l.label}`, checked: Shared.layout === l.id})) : []),
    {id: 'layoutEdit|', label: `${window.Shared ? Shared.layoutLabel() : ''}…`},
    {id: 'perApp|', label: t('perApp'), enabled: !!window.Shared}, null,
    {id: 'autoHide|', label: t('autoHide'), checked: !!settings.autoHide}, null,
    {id: 'workFolder|', label: workFolder() ? t('workFolderIs', {p: workFolder()}) : t('workFolderPick')},
    {id: 'workFolderClear|', label: t('workFolderClear'), enabled: !!workFolder()}, null,
    {id: 'syncFolder|', label: syncFolder() ? t('syncFolderIs', {p: syncFolder()}) : t('syncFolderPick')},
    {id: 'syncFolderClear|', label: t('syncFolderClear'), enabled: !!syncFolder()}, null,
    {id: 'github|', label: 'github.com/Nuharji'}, {id: `history|${SELF}`, label: t('selfHistory')}, {id: 'about|', label: t('about')}
  ];
}
async function act(action, name) {
  const inst = installed[name];
  switch (action) {
    case 'open': if (inst && inst.exe) await start(name, inst.exe); break;
    case 'install': await doInstall(name); break;
    case 'portable': await doPortable(name); break;
    case 'uninstall': await doUninstall(name); break;
    case 'history': showHistory(name); break;
    case 'selfUpdate': await selfUpdate(); break;
    case 'reveal': if (inst) invoke('reveal', {path: inst.exe || inst.location}); break;
    case 'pin': setPinned(name, true); break;
    case 'unpin': setPinned(name, false); break;
    case 'moveUp': moveApp(name, -1); break;
    case 'moveDown': moveApp(name, 1); break;
    case 'resetOrder': settings.order = []; save(); render(); break;

    case 'lang': settings.lang = name; applyLang(); save(); render(); sharePush(); break;
    case 'theme': settings.theme = name; save(); render(); sharePush(); break;
    case 'layout': Shared.setLayout(name); render(); break;
    case 'layoutEdit':
      $('#modalTitle').textContent = Shared.layoutLabel();
      $('#modalBody').onclick = null;
      $('#modalBody').innerHTML = Shared.layoutHeading();
      $('#modal').hidden = false;
      break;
    case 'perApp':
      $('#modalTitle').textContent = t('perApp').replace(/…$/, '');
      $('#modalBody').innerHTML = perAppBody();
      $('#modalBody').onclick = null;
      $('#modalBody').onchange = e => {
        const sel = e.target.closest('select[data-per]'); if (!sel) return;
        const id = sel.closest('tr').dataset.app, entry = {...(Shared.apps[id] || {})};
        if (sel.value) entry[sel.dataset.per] = sel.value; else delete entry[sel.dataset.per];
        if (sel.dataset.per === 'layout' && sel.value === 'custom' && !entry.layoutCustom && Shared.values.layoutCustom) entry.layoutCustom = Shared.values.layoutCustom;
        if (sel.dataset.per === 'layout' && sel.value !== 'custom') delete entry.layoutCustom;
        Shared.setApp(id, entry);
      };
      $('#modal').hidden = false;
      break;
    case 'workFolder': {
      const p = await invoke('pick_folder');
      if (p) { window.Shared && Shared.push({workFolder: p}); toast(t('workFolderSet', {p})); }
      break;
    }
    case 'workFolderClear': window.Shared && Shared.push({workFolder: null}); toast(t('workFolderCleared')); break;
    // The sync folder (e.g. in iCloud Drive, OneDrive, Dropbox): apps with their own data keep it there (Plan Studio's plan),
    // so two computers with the same folder share it.
    case 'syncFolder': {
      const p = await invoke('pick_folder');
      if (p) { window.Shared && Shared.push({syncFolder: p}); toast(t('syncFolderSet', {p})); }
      break;
    }
    case 'syncFolderClear': window.Shared && Shared.push({syncFolder: null}); toast(t('syncFolderCleared')); break;
    case 'autoHide': settings.autoHide = !settings.autoHide; save(); if (window.AutoHide) AutoHide.set(settings.autoHide); break;
    case 'github': invoke('open_url', {url: 'https://github.com/Nuharji'}); break;
    case 'about': toast(t('aboutText', {v: ownVersion})); break;
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  if (b.dataset.act === 'more') return showMenu(moreMenu(b.dataset.name));
  act(b.dataset.act, b.dataset.name);
});
/* Drag & drop: the card moves live between the other cards (reading order: rows top to bottom, left to right);
   dropping it into the other group pins or unpins it. Esc or dropping outside puts everything back. */
document.addEventListener('dragstart', e => {
  const c = e.target.closest && e.target.closest('.group .card[data-name]');
  if (!c || busy[c.dataset.name]) return;
  drag = {name: c.dataset.name, el: c};
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', drag.name);
  requestAnimationFrame(() => { if (drag) { c.classList.add('dragged'); document.body.classList.add('dragging'); } });
});
document.addEventListener('dragover', e => {
  if (!drag) return;
  const group = e.target.closest && e.target.closest('.group[data-group]');
  if (!group) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  const grid = group.querySelector('.grid');
  const before = [...grid.querySelectorAll('.card[data-name]')].filter(c => c !== drag.el).find(c => {
    const r = c.getBoundingClientRect();
    return e.clientY < r.top || (e.clientY <= r.bottom && e.clientX < r.left + r.width / 2);
  }) || grid.querySelector('.drop-hint');
  if (drag.el.parentNode !== grid || drag.el.nextElementSibling !== before) grid.insertBefore(drag.el, before);
});
document.addEventListener('drop', e => {
  if (!drag || !(e.target.closest && e.target.closest('.group[data-group]'))) return;
  e.preventDefault(); commitOrder();
});
document.addEventListener('dragend', () => {
  if (!drag) return;
  drag = null; document.body.classList.remove('dragging');
  render();
});
$('#lib').onclick = () => act('github');
$('#refreshBtn').onclick = () => scan(true);
$('#menuBtn').onclick = () => showMenu(settingsMenu());
function showMenu(items) {
  if (!invoke) return;
  invoke('context_menu', {items: items.map(i => i ? {id: i.id, label: i.label, enabled: i.enabled !== false, checked: i.checked, accel: null} : {})});
}
if (window.Native) {
  Native.setProvider(e => { const c = e.target.closest('.card[data-name]'); return c ? moreMenu(c.dataset.name) : null; });
  Native.setHandler(id => { const [a, n] = id.split('|'); act(a, n); });
}
/* Theme, language and work folder are shared by all Studio apps (shared.js / shared.rs). */
const workFolder = () => (window.Shared && Shared.values.workFolder) || '';
const syncFolder = () => (window.Shared && Shared.values.syncFolder) || '';
/* Studio Hub → Design pro App: every app (with shared settings) either like the hub or with its own theme / layout. */
const PER_APP_THEMES = [['dark', 'themeDark'], ['light', 'themeLight'], ['github', 'themeGithub'], ['github-dark', 'themeGithubDark'], ['cli', 'themeCli'], ['cli-amber', 'themeCliAmber'], ['cli-cyan', 'themeCliCyan'], ['cli-magenta', 'themeCliMagenta'], ['cli-white', 'themeCliWhite'], ['midnight', 'themeMidnight'], ['dusk', 'themeDusk'], ['graphite', 'themeGraphite'], ['contrast', 'themeContrast'], ['sand', 'themeSand'], ['rose', 'themeRose'], ['proton', 'themeProton'], ['knowunity', 'themeKnowunity']];
// The apps that already have a 3D view (layout „3D (Beta)“, room3d.js); the others look like Adobe with it.
const ROOM_APPS = ['md', 'ag'];
function perAppBody() {
  const apps = Shared.apps, opt = (v, label, cur) => `<option value="${v}"${v === (cur || '') ? ' selected' : ''}>${esc(label)}</option>`;
  const rows = Object.keys(CATALOG).filter(n => n !== 'Code Studio').map(n => {
    const id = CATALOG[n].code.toLowerCase(), e = apps[id] || {};
    return `<tr data-app="${id}"><td>${tile(n)} ${esc(n)}</td>
      <td><select data-per="theme">${opt('', t('likeHub'), e.theme)}${PER_APP_THEMES.map(([v, k]) => opt(v, t(k), e.theme)).join('')}</select></td>
      <td><select data-per="layout">${opt('', t('likeHub'), e.layout)}${Shared.layoutNames().filter(l => l.id !== 'room' || ROOM_APPS.includes(id) || e.layout === 'room').map(l => opt(l.id, l.label, e.layout)).join('')}</select></td></tr>`;
  }).join('');
  return `<p class="dim">${esc(t('perAppHint'))}</p><table class="per-app"><thead><tr><th>${esc(t('perAppName'))}</th><th>${esc(t('perAppTheme'))}</th><th>${esc(t('perAppLayout'))}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
const sharePush = () => { if (window.Shared) Shared.push({theme: settings.theme, lang: settings.lang}); };
function applyLang() {
  lang = settings.lang === 'auto' ? ((navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en') : settings.lang;
}
// Re-check when the window comes back to the front (an app may have been installed or removed meanwhile).
let lastFocusScan = 0;
window.addEventListener('focus', () => {
  if (Object.keys(busy).length || Date.now() - lastFocusScan < 60000) return;
  lastFocusScan = Date.now(); scan();
});

// Auto-hide: the header slides in at the top edge (autohide.js).
if (window.AutoHide) { AutoHide.init({top: ['header']}); AutoHide.set(settings.autoHide); }

(async () => {
  if (invoke) I18N = await invoke('texts');
  if (window.Shared) await Shared.init({app: 'hub', apply: sh => {
    if (sh.theme) settings.theme = sh.theme;
    if (sh.lang) settings.lang = sh.lang;
    applyLang(); save(); render();
  }});
  applyLang(); render(); sharePush();
  if (window.AgentLink) AgentLink.init({app: 'Studio Hub', lang: () => lang, onStatus: st => {
    const k = st ? [st.needsYou, (st.running || []).length, (st.done || []).length].join('|') : '';
    if (k !== agentKey) { agentKey = k; render(); }
  }});
  if (invoke) {
    ownVersion = await window.__TAURI__.app.getVersion().catch(() => '');
    platform = await invoke('platform').catch(() => 'windows');
  }
  lastFocusScan = Date.now(); scan();
})();
window.__hub = {scan, act, doInstall, state: () => ({releases, githubErrors, installed, busy})};

/* ================= 3D (Beta): the device shelf ================= */
/* Layout „3D (Beta)“ (room3d.js): every Studio app is a device on the shelf — pinned apps on the top board. Green LED:
   installed, amber: an update is waiting, blinking blue: busy, dark: not installed. A click starts an installed app (the
   room stays); any other app is shown as its card in the normal window, where it can be installed. */
const R3 = {
  en: {title: 'Device shelf', pinned: 'Pinned', apps: 'Apps', off: 'not installed'},
  de: {title: 'Geräte-Regal', pinned: 'Angepinnt', apps: 'Apps', off: 'nicht installiert'}
};
function shelfScene() {
  const L = R3[lang] || R3.en;
  const dev = name => {
    const st = stateOf(name), inst = installed[name], c = CATALOG[name] || {};
    return {id: name, label: name.replace(/ Studio$/, ''), icon: c.code ? iconSrc(c) : '',
      sub: st === 'busy' ? (busy[name] && busy[name].text) || '' : inst ? 'v' + inst.version + (st === 'update' ? ' → ' + best(name).version : '') : L.off,
      state: {busy: 'running', update: 'attention', installed: 'on'}[st] || 'off'};
  };
  const pins = pinnedApps(), rest = unpinnedApps();
  return {kind: 'shelf', item: 'device', groups: [{label: L.pinned, items: pins.map(dev)}, {label: L.apps, items: rest.map(dev)}]};
}
function shelfOpen(name) {
  const inst = installed[name];
  if (inst && inst.exe) { act('open', name); return 'stay'; }
  const card = document.querySelector(`.card[data-name="${CSS.escape(name)}"]`);
  if (card) requestAnimationFrame(() => { card.scrollIntoView({block: 'center', behavior: 'smooth'}); card.classList.add('r3-flash'); setTimeout(() => card.classList.remove('r3-flash'), 1600); });
}
if (window.Room3D) Room3D.register({data: shelfScene, open: shelfOpen, title: () => (R3[lang] || R3.en).title});
