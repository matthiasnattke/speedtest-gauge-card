/* Speedtest Gauge Card – the last speed test as two dials, with the booked speed, a week of history and a button to measure.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const SGC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in speedtest-gauge-card-lang.js (made from translations/*.json) and are loaded when needed.
const SGC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const SGC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const SGC_CARDS = new Set(), SGC_WAIT = {};
const SGC_LOAD = (l) => {
  if (SGC_WAIT[l]) return;
  SGC_WAIT[l] = import(new URL('./speedtest-gauge-card-lang.js?v=' + SGC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    SGC_FORM[l] = x.SGC_FORM; SGC_I18N[l] = x.SGC_I18N;
    SGC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { SGC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('speedtest-gauge-card: language file not loaded, texts stay in English', e));
};
const SGC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = SGC_ALIAS[w] || (SGC_CODES.includes(w) ? w : w.split('-')[0]);
  if (SGC_I18N[l]) return l;
  if (SGC_CODES.includes(l)) SGC_LOAD(l);
  return 'en';
};
const SGC_I18N = {
  en: { title: 'Speed test', down: 'Download', up: 'Upload', measure: 'Measure now', busy: 'Measuring …', server: 'Server', plan: (n) => `${n} of the booked speed`, fail: 'Failed measurements', week: 'Last 7 days', avg: 'Average', max: 'Maximum', min: 'Minimum', gone: 'not available', loading: 'Loading …' },
  de: { title: 'Speedtest', down: 'Download', up: 'Upload', measure: 'Jetzt messen', busy: 'Messung läuft …', server: 'Server', plan: (n) => `${n} der gebuchten Geschwindigkeit`, fail: 'Fehlmessungen', week: 'Letzte 7 Tage', avg: 'Durchschnitt', max: 'Maximum', min: 'Minimum', gone: 'nicht erreichbar', loading: 'Lädt …' },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const SGC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[SGC_LANG(el && el.hass)]; };
const SGC_FORM = {
  en: { download: 'Download', upload: 'Upload', ping: 'Ping', jitter: 'Jitter', server: 'Server', title: 'Title', compact: 'Compact view', plan_down: 'Booked download speed in Mbit/s', plan_up: 'Booked upload speed in Mbit/s', max: 'Dials end at (Mbit/s)', button: 'Button that starts the measurement', sensors: 'Choose entities yourself' },
  de: { download: 'Download', upload: 'Upload', ping: 'Ping', jitter: 'Jitter', server: 'Server', title: 'Titel', compact: 'Kompakte Ansicht', plan_down: 'Gebuchte Download-Geschwindigkeit in Mbit/s', plan_up: 'Gebuchte Upload-Geschwindigkeit in Mbit/s', max: 'Tachos enden bei (Mbit/s)', button: 'Taste, die die Messung startet', sensors: 'Entitäten selbst wählen' },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let SGC_F = { n: 'en', t: {} }, SGC_L = null;
const SGC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === SGC_L) return; SGC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  SGC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const SGC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; SGC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const sgcReg = (h, id) => (h && h.entities && h.entities[id]) || {};
const SGC_RATE = { 'bit/s': 1e-6, 'kbit/s': 1e-3, 'Mbit/s': 1, 'Gbit/s': 1e3, 'B/s': 8e-6, 'kB/s': 8e-3, 'KB/s': 8e-3, 'MB/s': 8, 'GB/s': 8e3, 'KiB/s': 0.008192, 'MiB/s': 8.388608, 'GiB/s': 8589.934592, Mbps: 1, Gbps: 1e3 };
// A download sensor of a speed test: Speedtest.net, Fast.com and others that name it this way.
const sgcIs = (h, id) => { const r = sgcReg(h, id), s = h && h.states && h.states[id]; return !!(id.startsWith('sensor.') && s && s.attributes.unit_of_measurement in SGC_RATE && (['speedtestdotnet', 'fastdotcom'].includes(r.platform) ? r.translation_key === 'download' : /speed_?test/.test(id) && /download/.test(id))); };
class SpeedtestGaugeCard extends HTMLElement {
  static getStubConfig(h) { return { download: Object.keys((h && h.states) || {}).find((i) => sgcIs(h, i)) || '' }; }
  static getConfigForm() {
    const T = SGC_UI(SGC_FORM), pick = (domain) => ({ entity: { filter: { domain } } }), num = { number: { mode: 'box', min: 1, max: 100000 } };
    return {
      schema: [
        { name: 'download', required: true, selector: pick('sensor') },
        { name: 'title', selector: { text: {} } },
        { name: 'compact', selector: { boolean: {} } },
        { type: 'grid', name: '', schema: [{ name: 'plan_down', selector: num }, { name: 'plan_up', selector: num }] },
        { name: 'max', selector: num },
        { name: 'button', selector: pick('button') },
        { type: 'expandable', name: '', title: T.sensors, schema: ['upload', 'ping', 'jitter', 'server'].map((name) => ({ name, selector: pick('sensor') })) },
      ],
      computeLabel: (s) => T[s.name] || s.title || '',
    };
  }
  setConfig(c) {
    if (!c || !c.download || !String(c.download).startsWith('sensor.')) throw new Error('download (sensor of the speed test) is required');
    this._c = c; this._sig = null; this._st = null; this._t = 0;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    SGC_A11Y(this, { keys: '.dials', svg: (e, t, card) => (e.classList.contains('dials') ? card._label : e.classList.contains('week') ? card._weekLabel : '') });
  }
  disconnectedCallback() { clearTimeout(this._w); }
  getCardSize() { return this._c.compact ? 3 : 6; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }

  // Upload, ping … are found through the device of the download sensor, independent of names and language.
  _ids() {
    const h = this._hass, c = this._c, dev = sgcReg(h, c.download).device_id, E = h.entities || {}, out = { download: c.download };
    ['upload', 'ping', 'jitter', 'server'].forEach((k) => {
      const same = String(c.download).replace('download', k);
      out[k] = c[k] || (dev && Object.keys(E).find((i) => i.startsWith('sensor.') && E[i].device_id === dev && E[i].translation_key === k)) || (same !== c.download && h.states[same] ? same : null);
    });
    return out;
  }

  set hass(h) {
    SGC_SYNC(h); this._hass = h;
    const ids = this._ids(), sig = SGC_LANG(h) + Object.values(ids).map((e) => (e && h.states[e] ? h.states[e].state + h.states[e].last_updated : '-')).join('|');
    if (sig !== this._sig) { const s = h.states[ids.download], n = s && s.last_updated; if (this._run && n !== this._run) this._stop(); this._sig = sig; this._render(ids); }
    if (Date.now() - this._t > 900e3) { this._t = Date.now(); this._load(ids); }
  }
  _stop() { this._run = null; this._t = 0; clearTimeout(this._w); }

  async _load(ids) {
    try {
      const E = [ids.download, ids.upload].filter(Boolean), r = await this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: new Date(Date.now() - 7 * 864e5).toISOString(), statistic_ids: E, period: 'hour', types: ['mean'] });
      const row = (id) => ((id && r[id]) || []).filter((x) => x.mean != null).map((x) => ({ t: new Date(x.start).getTime(), v: x.mean * this._rate(id) }));
      this._st = { d: row(ids.download), u: row(ids.upload) };
    } catch (e) { this._st = { d: [], u: [] }; }
    this._render(this._ids());
  }
  _rate(id) { const s = this._hass.states[id]; return SGC_RATE[s && s.attributes.unit_of_measurement] || 1; }

  _render(ids) {
    const h = this._hass, c = this._c; if (!h) return;
    const T = SGC_I18N[SGC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en';
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const S = (e) => (e ? h.states[e] : null), num = (e) => { const s = S(e), v = s ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; };
    const nf = (v, d) => (v == null ? '–' : v.toLocaleString(SGC_F.n, { maximumFractionDigits: d != null ? d : v >= 100 ? 0 : v >= 10 ? 1 : 2 }));
    const pos = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null; };
    const sp = (e) => { const v = num(e); return v == null ? null : v * this._rate(e); };
    const d = sp(ids.download), u = sp(ids.upload), ping = num(ids.ping), jit = num(ids.jitter), pd = pos(c.plan_down), pu = pos(c.plan_up), st = this._st;
    const good = (a) => a.filter((x) => x.v > 0).map((x) => x.v), gd = st ? good(st.d) : [], gu = st ? good(st.u) : [], big = (a) => (a.length ? Math.max(...a) : 0), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const steps = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 100000], mx = pos(c.max) || steps.find((x) => x >= Math.max(d || 0, u || 0, big(gd), big(gu), pd || 0, pu || 0)) || 100000;
    const share = (v, p) => (v != null && p ? nf(100 * v / p, 0) + ' %' : null);
    const dial = (v, x, cls, p) => {
      const R = 52, at = (n, r) => { const a = Math.PI * (1 - Math.min(1, Math.max(0, n / mx))); return `${(x + r * Math.cos(a)).toFixed(1)},${(66 - r * Math.sin(a)).toFixed(1)}`; };
      return `<path d="M${x - R},66A${R},${R} 0 0 1 ${x + R},66" class="tr"/>${v ? `<path d="M${x - R},66A${R},${R} 0 0 1 ${at(v, R)}" class="ar ${cls}"/>` : ''}${p ? `<path d="M${at(p, 44)}L${at(p, 60)}" class="pl"/>` : ''}<text x="${x}" y="56" class="bv">${nf(v)}</text><text x="${x}" y="69" class="cp">Mbit/s</text><text x="${x - R}" y="80" class="cp">0</text><text x="${x + R}" y="80" class="cp">${nf(mx, 0)}</text>`;
    };
    const two = !!ids.upload, W = two ? 300 : 150;
    this._label = [[T.down, d, pd], two && [T.up, u, pu]].filter(Boolean).map(([n, v, p]) => `${n}: ${v == null ? T.gone : nf(v) + ' Mbit/s'}${share(v, p) ? `, ${T.plan(share(v, p))}` : ''}`).join('. ');
    const cap = (n, v, p, cls) => `<div class="${cls}"><b>${n}</b>${share(v, p) ? `<span>${T.plan(share(v, p))}</span>` : ''}</div>`;
    const sd = S(ids.download), at = sd && d != null ? new Date(sd.last_updated) : null;
    const when = at ? (at.toDateString() === new Date().toDateString() ? '' : at.toLocaleDateString(loc, { day: 'numeric', month: 'numeric' }) + ' ') + at.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', ...SGC_F.t }) : '';
    const srv = S(ids.server) && !['unknown', 'unavailable'].includes(S(ids.server).state) ? S(ids.server).state : sd && sd.attributes.server_name ? [sd.attributes.server_name, sd.attributes.server_country].filter(Boolean).join(', ') : '';
    let week = '', nums = '';
    if (!st) week = `<div class="note">${T.loading}</div>`;
    else if (st.d.length > 3) {
      const H = 60, t0 = Date.now() - 7 * 864e5, cm = Math.max(1, big(gd), big(gu)), X = (t) => (300 * Math.min(1, Math.max(0, (t - t0) / 6048e5))).toFixed(1), Y = (v) => (H - (H - 4) * v / cm).toFixed(1);
      const line = (a) => a.map((p, i) => `${i ? 'L' : 'M'}${X(p.t)},${Y(p.v)}`).join(''), last = st.d[st.d.length - 1];
      const fails = st.d.filter((p, i) => p.v === 0 && (!i || st.d[i - 1].v !== 0)).length;
      this._weekLabel = `${T.week}: ${T.down} ${T.avg} ${gd.length ? nf(mean(gd)) : '–'} Mbit/s${gu.length ? `, ${T.up} ${T.avg} ${nf(mean(gu))} Mbit/s` : ''}`;
      const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString(loc, { day: 'numeric', month: 'numeric' }));
      week = `<svg viewBox="0 0 300 ${H}" preserveAspectRatio="none" class="week"><path d="${line(st.d)}L${X(last.t)},${H}L${X(st.d[0].t)},${H}Z" class="fi"/><path d="${line(st.d)}" class="li d"/><path d="${line(st.u)}" class="li u"/></svg><div class="ax">${days.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
      const row = (n, a, cls) => (a.length ? `<tr><th scope="row"><i class="${cls}"></i>${n}</th><td>${nf(mean(a))}</td><td>${nf(Math.max(...a))}</td><td>${nf(Math.min(...a))}</td></tr>` : '');
      nums = `<table><thead><tr><td>${T.week}</td><th scope="col">${T.avg}</th><th scope="col">${T.max}</th><th scope="col">${T.min}</th></tr></thead><tbody>${row(T.down, gd, 'd')}${row(T.up, gu, 'u')}</tbody></table>${fails ? `<div class="note">${T.fail}: ${nf(fails, 0)}</div>` : ''}`;
    }
    const fact = (k, v) => (v ? `<div><span>${k}</span><b>${esc(v)}</b></div>` : ''), title = c.title != null ? c.title : T.title;
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;padding:16px;container-type:inline-size;--d:#2f9e5b;--u:#2b86c9;--mut:var(--secondary-text-color,#666)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}.ti{font-size:19px}.wh{font-size:12px;color:var(--mut)}
svg{display:block;width:100%}.dials{height:auto;cursor:pointer;margin-top:8px;max-height:220px}.tr{fill:none;stroke:var(--divider-color,#ddd);stroke-width:9;stroke-linecap:round}.ar{fill:none;stroke-width:9;stroke-linecap:round}.ar.d,.li.d{stroke:var(--d)}.ar.u,.li.u{stroke:var(--u)}.pl{stroke:var(--primary-text-color,#222);stroke-width:2;fill:none}
text{text-anchor:middle}.bv{font-size:21px;font-weight:600;fill:var(--primary-text-color,#222)}.cp{font-size:9px;fill:var(--mut)}
.cap{display:flex;gap:12px;text-align:center;margin-top:2px}.cap>div{flex:1;min-width:0;display:flex;flex-direction:column;overflow-wrap:anywhere}.cap b{font-size:14px}.cap span{font-size:12px;color:var(--mut)}
.d b::before,.u b::before,th i{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:6px;background:var(--d)}.u b::before,th i.u{background:var(--u)}
.fa{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:12px}.fa div{display:flex;flex-direction:column;min-width:0}.fa span{font-size:12px;color:var(--mut)}.fa b{font-size:15px;font-weight:600;overflow-wrap:anywhere}
.week{height:70px;margin-top:14px}.fi{fill:var(--d);fill-opacity:.15}.li{fill:none;stroke-width:1.6;stroke-linejoin:round;vector-effect:non-scaling-stroke}.ax{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:3px;direction:ltr}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}td,th{text-align:end;padding:4px 0 4px 8px;font-weight:400;overflow-wrap:anywhere}thead{color:var(--mut);font-size:12px}th[scope=row],thead td{text-align:start;padding-inline-start:0}tbody td{font-weight:600}
.note{font-size:12px;color:var(--mut);margin-top:8px}
button{font:inherit;font-size:13px;margin-top:12px;border:0;border-radius:99px;padding:8px 16px;min-height:36px;cursor:pointer;background:color-mix(in srgb,var(--d) 20%,transparent);color:var(--primary-text-color,#212121)}button:disabled{cursor:default;background:var(--secondary-background-color,#eee)}
.compact .dials{max-height:130px}
</style><ha-card class="${c.compact ? 'compact' : ''}"><div class="hd">${title === '' ? '<span></span>' : `<div class="ti">${esc(title)}</div>`}<div class="wh">${this._run ? T.busy : d == null ? T.gone : esc(when)}</div></div>
<svg viewBox="0 0 ${W} 84" class="dials">${dial(d, 75, 'd', pd)}${two ? dial(u, 225, 'u', pu) : ''}</svg><div class="cap">${cap(T.down, d, pd, 'd')}${two ? cap(T.up, u, pu, 'u') : ''}</div>
<div class="fa">${fact('Ping', ping == null ? '' : nf(ping, 0) + ' ms')}${fact('Jitter', jit == null ? '' : nf(jit, 1) + ' ms')}${fact(T.server, srv)}</div>${c.compact ? '' : week + nums}<button${this._run ? ' disabled' : ''}>${this._run ? T.busy : T.measure}</button></ha-card>`;
    const root = this.shadowRoot;
    root.querySelector('.dials').addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: c.download }, bubbles: true, composed: true })));
    root.querySelector('button').addEventListener('click', () => {
      if (this._run) return; const s = S(ids.download); this._run = (s && s.last_updated) || '-';
      Promise.resolve(c.button ? h.callService('button', 'press', { entity_id: c.button }) : h.callService('homeassistant', 'update_entity', { entity_id: c.download })).catch(() => { this._stop(); this._render(this._ids()); });
      // A test usually takes under a minute; without a new value the button is free again after two.
      clearTimeout(this._w); this._w = setTimeout(() => { if (this._run) { this._stop(); this._render(this._ids()); } }, 120e3); this._render(ids);
    });
  }
}
if (!customElements.get('speedtest-gauge-card')) customElements.define('speedtest-gauge-card', SpeedtestGaugeCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'speedtest-gauge-card')) window.customCards.push({ type: 'speedtest-gauge-card', name: 'Speedtest Gauge Card', description: 'The last speed test as two dials with a week of history', preview: true, documentationURL: 'https://github.com/matthiasnattke/speedtest-gauge-card', getEntitySuggestion: (h, id) => (sgcIs(h, id) ? { config: { type: 'custom:speedtest-gauge-card', download: id } } : null) });
console.info(`%c SPEEDTEST-GAUGE-CARD %c ${SGC_VERSION} `, 'color:#fff;background:#2f9e5b;font-weight:700', 'color:#2f9e5b;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) SGC_LANG(el.hass); }
