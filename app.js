fetch('pensum.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(D => {
const { FIJAS, DINAMICAS, RUTAS, OBL, ELEC, SYLLABUS, PENSUM_URL } = D;
const $ = id => document.getElementById(id);
const E = c => ELEC.find(e => e[0] == c);
let S; try { S = JSON.parse(localStorage.getItem('pensumUD')); } catch (e) {}
S = S || {route:'R1', done:{}, slots:{}, flex:[null,null,null,null]};
const save = () => { try { localStorage.setItem('pensumUD', JSON.stringify(S)); } catch (e) {} };

function usedCodes(){ return [...(S.slots[S.route]||[]), ...S.flex].filter(Boolean); }
function ensure(){
  if (!S.slots[S.route]) { // asigna por defecto 2 electivos de periodo 8 y 2 de periodo 9 de la ruta
    const pool = ELEC.filter(e => e[2] === S.route), pick = [];
    [8,8,9,9].forEach(p => { const c = pool.find(e => e[3] === p && !pick.includes(e[0])) || pool.find(e => !pick.includes(e[0])); pick.push(c ? c[0] : null); });
    S.slots[S.route] = pick;
  }
  S.flex = S.flex.map(c => c && E(c) && E(c)[2] !== S.route && !S.slots[S.route].includes(c) ? c : null);
}
function card(k, code, name, cr, td, tc, ta, comp, sel){
  const d = !!S.done[k], dis = sel && sel.disabled, on = d && !dis;
  return {k, html:`<div class="card ${comp} ${on ? 'done':''}">
  <div class="ch"><span>${code ? 'Cód. ' + code : 'Sin código'}</span><span class="cr">${cr} cr</span></div>
  <div class="cn">${sel ? sel.html : ''}<span>${name}</span></div>
  <div class="cf"><span>TD ${td} · TC ${tc} · TA ${ta}</span>
  <a href="${SYLLABUS[code]||'#'}" target="_blank" rel="noopener" title="Syllabus" aria-label="Abrir syllabus">↗</a>
  <label class="chk" title="Marcar como vista"><input type="checkbox" data-k="${k}" ${on ? 'checked':''} ${dis ? 'disabled':''} aria-label="Materia vista"><i></i></label></div></div>`, cr: cr, seen: on};
}
function slotSelect(type, i){
  const flex = type === 'fx', cur = flex ? S.flex[i] : S.slots[S.route][i], used = usedCodes();
  const opt = e => `<option value="${e[0]}" ${e[0]==cur?'selected':''} ${used.includes(e[0]) && e[0]!=cur ? 'disabled':''}>${e[0]} · ${e[1]}</option>`;
  let o = '<option value="">— elegir electivo —</option>';
  if (flex) Object.keys(RUTAS).filter(r => r !== S.route).forEach(r => o += `<optgroup label="${RUTAS[r]}">${ELEC.filter(e => e[2]===r).map(opt).join('')}</optgroup>`);
  else o += ELEC.filter(e => e[2] === S.route).map(opt).join('');
  return `<select data-slot="${flex?'f':'r'}${i}">${o}</select>`;
}
function render(){
  ensure();
  let tot = 0, seen = 0, out = '';
  for (let n = 1; n <= 9; n++){
    const cards = FIJAS[n].map(m => card(m[0]+'-'+m[1], m[0], m[1], m[2], m[3], m[4], m[5], m[6]));
    (DINAMICAS[n] || []).forEach(([t, i]) => {
      if (t === 'obl'){ const o = OBL[S.route][i]; cards.push(card(o[0], o[0], `Curso Obligatorio ${['I','II','III','IV'][i]} RF<br>${o[1]}`, 3, 2, 2, 5, 'ap')); }
      else {
        const k = t === 'fx' ? 'F'+i : S.route+':E'+i, c = t === 'fx' ? S.flex[i] : S.slots[S.route][i], e = c && E(c);
        const lbl = t === 'fx' ? `Curso Electivo Flexible ${['I','II','III','IV'][i]} RF` : `Curso Electivo ${['I','II','III','IV'][i]} RF`;
        const td = e ? (e[2]==='R3' ? 2 : e[0]==27003 ? 3 : 4) : 0;
        cards.push(card(k, e ? e[0] : '', lbl, 4, td, e ? 6-td : 0, e ? 6 : 0, 'ap', {html: slotSelect(t, i), disabled: !e}));
      }
    });
    const ct = cards.reduce((a, c) => a + c.cr, 0), cs = cards.reduce((a, c) => a + (c.seen ? c.cr : 0), 0);
    tot += ct; seen += cs;
    out += `<section class="col"><h2>Nivel ${n}<span>${cs}/${ct} cr</span></h2>${cards.map(c => c.html).join('')}</section>`;
  }
  $('board').innerHTML = out;
  const p = tot ? Math.round(seen / tot * 100) : 0;
  const col = p < 50 ? '#f4624f' : p < 80 ? '#eab308' : '#22c55e';
  $('tot').textContent = tot; $('seen').textContent = seen; $('left').textContent = tot - seen; $('pct').textContent = p + '%';
  $('fill').style.width = p + '%'; $('mfill').style.width = p + '%'; $('mtxt').textContent = seen + ' / ' + tot + ' cr';
  const r = $('ring'); r.style.setProperty('--p', p); r.style.setProperty('--c', col);
  $('route').value = S.route; $('rid').textContent = S.route; $('rname').textContent = RUTAS[S.route].split(': ')[1];
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x.dataset.r === S.route));
}
$('route').innerHTML = Object.entries(RUTAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('nav').innerHTML = Object.keys(RUTAS).map(k => `<button data-r="${k}" title="${RUTAS[k]}">${k}</button>`).join('');
const setRoute = r => { S.route = r; save(); render(); };
$('route').onchange = e => setRoute(e.target.value);
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) setRoute(b.dataset.r); };
$('board').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.k !== undefined) S.done[t.dataset.k] = t.checked;
  else if (t.dataset.slot){ const f = t.dataset.slot[0] === 'f', i = +t.dataset.slot.slice(1), v = t.value ? +t.value : null;
    if (f) S.flex[i] = v; else S.slots[S.route][i] = v; }
  save(); render();
});
document.querySelectorAll('[data-pensum]').forEach(a => a.href = PENSUM_URL);
const ICON = {light:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',dark:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'};
function applyTheme(t){ document.documentElement.dataset.theme = t; $('theme').innerHTML = ICON[t === 'dark' ? 'light' : 'dark']; try { localStorage.setItem('pensumTheme', t); } catch (e) {} }
let th = null; try { th = localStorage.getItem('pensumTheme'); } catch (e) {}
applyTheme(th || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
$('theme').onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
render();

  })
  .catch(err => {
    document.getElementById('board').innerHTML = '<div class="col" style="grid-column:1/-1"><h2>No se pudo cargar pensum.json</h2><p>Abre la carpeta con un servidor local.</p></div>';
    console.error(err);
  });
