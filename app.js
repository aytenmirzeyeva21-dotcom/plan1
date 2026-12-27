const DAILY = [
  'Səhər: nəmləndirici, serum, günəş kremi',
  'Günorta: üz masajı',
  'Axşam: nəmləndirici və serum',
  'Sübh namazı',
  'Zöhr namazı',
  'Əsr namazı',
  'Məğrib namazı',
  'İşa namazı',
  'Səhər telefon detoksu 30 dəq',
  'Axşam telefon detoksu 30 dəq',
  'Şükür və səbir qeydi'
];

const MAIN = [
  { id: 'miq', name: 'MİQ hazırlığı', goal: 5 },
  { id: 'front', name: 'Front-end', goal: 3 },
  { id: 'eng', name: 'İngilis dili', goal: 4 },
  { id: 'teach', name: 'Dərslər və tələbə', goal: 3 }
];

const EXTRA = [
  { id: 'quran', name: 'Quran oxumaq', goal: 7 },
  { id: 'book', name: 'Kitab oxumaq', goal: 5 },
  { id: 'sport', name: 'İdman', goal: 2 },
  { id: 'hobby', name: 'Yeni hobbi', goal: 1 }
];

const ALL = MAIN.concat(EXTRA);
const KEY = 'plan2027';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
  catch (e) { return {}; }
}
function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

const state = load();
state.days = state.days || {};
state.mode = state.mode || 'break';

function today() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function dayData() {
  const t = today();
  state.days[t] = state.days[t] || { daily: [], done: [] };
  return state.days[t];
}

function toggleDaily(i) {
  const d = dayData();
  const p = d.daily.indexOf(i);
  if (p >= 0) d.daily.splice(p, 1); else d.daily.push(i);
  save(state); render();
}

function toggleDone(id) {
  const d = dayData();
  const p = d.done.indexOf(id);
  if (p >= 0) d.done.splice(p, 1); else d.done.push(id);
  save(state); render();
}

function countFor(id) {
  let n = 0;
  for (const k in state.days) if (state.days[k].done.indexOf(id) >= 0) n++;
  return n;
}

function setMode(m) { state.mode = m; save(state); render(); }

function line(item, checked, fn) {
  return '<label><input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="' + fn + '"> ' + item + '</label>';
}

function render() {
  const d = dayData();
  const names = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
  document.getElementById('date').textContent = names[new Date().getDay()] + ', ' + today();
  document.getElementById('m1').className = state.mode === 'break' ? '' : 'off';
  document.getElementById('m2').className = state.mode === 'break' ? 'off' : '';

  const dailyItems = state.mode === 'break' ? DAILY : DAILY.filter((x, i) => i !== 1 && i !== 8);
  document.getElementById('daily').innerHTML = DAILY.map((x, i) => dailyItems.indexOf(x) >= 0 ? line(x, d.daily.indexOf(i) >= 0, 'toggleDaily(' + i + ')') : '').join('');
  document.getElementById('main').innerHTML = MAIN.map(m => line(m.name, d.done.indexOf(m.id) >= 0, "toggleDone('" + m.id + "')")).join('');
  document.getElementById('extra').innerHTML = EXTRA.map(m => line(m.name, d.done.indexOf(m.id) >= 0, "toggleDone('" + m.id + "')")).join('');

  document.getElementById('progress').innerHTML = ALL.map(m => {
    const c = countFor(m.id);
    const pct = Math.min(100, Math.round(c / (m.goal * 52) * 100));
    return '<div class="card"><div class="row"><b>' + m.name + '</b><span class="small">' + c + ' gün, ' + pct + '%</span></div><div class="bar"><div style="width:' + pct + '%"></div></div></div>';
  }).join('');
}

document.getElementById('m1').onclick = () => setMode('break');
document.getElementById('m2').onclick = () => setMode('term');
render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');