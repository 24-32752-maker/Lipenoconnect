/* ============================================================
   app.js  —  wires everything together (the "controller")
   ============================================================ */
const App = {
  all: [],          // every facility
  visible: [],      // facilities passing current filters
  selectedId: null,

  /* ---------- Startup ---------- */
  init() {
    this.all = Array.isArray(window.FACILITIES) ? window.FACILITIES : [];

    // theme (saved choice, else system preference)
    let theme = 'light';
    try { theme = localStorage.getItem('hc_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}
    this.setTheme(theme, false);

    MapView.init(id => this.select(id, false));
    UI.buildFilters(Filters.counts(this.all));
    UI.buildEmergency();
    this.bindEvents();
    this.refresh(true);
  },

  /* ---------- Recompute visible list + redraw ---------- */
  refresh(fit = false) {
    this.visible = Filters.apply(this.all);
    MapView.renderMarkers(this.visible);
    UI.renderResults(this.visible, MapView.userLatLng);
    UI.renderSaved(this.all, MapView.userLatLng);
    if (this.selectedId) MapView.highlight(this.selectedId);
    if (fit && this.visible.length) MapView.fitTo(this.visible);
  },

  /* ---------- Select a facility ---------- */
  select(id, fly = true) {
    const f = this.all.find(x => x.id === id);
    if (!f) return;
    this.selectedId = id;
    UI.openDetail(f, MapView.userLatLng);
    MapView.highlight(id);
    if (fly) MapView.flyTo(f);
    document.getElementById('sidebar').classList.remove('open'); // close drawer on mobile
  },

  setTheme(theme, save = true) {
    document.documentElement.dataset.theme = theme;
    MapView.setTheme(theme);
    if (save) { try { localStorage.setItem('hc_theme', theme); } catch {} }
  },

  /* ---------- Actions ---------- */
  async locate() {
    try {
      const pos = await MapView.locate();
      MapView.map.flyTo(pos, 15);
      this.refresh();           // re-sort results by distance
      return pos;
    } catch (e) { UI.toast(e.message); return null; }
  },

  async route(id) {
    const f = this.all.find(x => x.id === id);
    if (!f) return;
    const from = MapView.userLatLng || await this.locate();
    if (!from) return;
    try {
      UI.toast('Finding route…');
      const info = await MapView.route(from, f);
      UI.showRoute(f, info);
    } catch (e) { UI.toast(e.message); }
  },

  /* ---------- Event wiring ---------- */
  bindEvents() {
    const $ = UI.$;

    // sidebar tabs
    document.querySelectorAll('.tab').forEach(b => b.onclick = () => UI.switchTab(b.dataset.tab));

    // type + service checkboxes (event delegation)
    $('sidebar').addEventListener('change', e => {
      const el = e.target;
      if (el.dataset.type)    el.checked ? Filters.state.types.add(el.dataset.type)       : Filters.state.types.delete(el.dataset.type);
      if (el.dataset.service) el.checked ? Filters.state.services.add(el.dataset.service) : Filters.state.services.delete(el.dataset.service);
      if (el.id === 'openNowToggle') Filters.state.openNow = el.checked;
      if (el.id === 'open24Toggle')  Filters.state.open24 = el.checked;
      this.refresh();
    });

    // select all / clear buttons
    document.querySelectorAll('[data-select-all="types"]').forEach(b => b.onclick = () => {
      Filters.state.types = new Set(CONFIG.types.map(t => t.key)); UI.syncFilterInputs(); this.refresh();
    });
    document.querySelectorAll('[data-clear="types"]').forEach(b => b.onclick = () => {
      Filters.state.types.clear(); UI.syncFilterInputs(); this.refresh();
    });
    document.querySelectorAll('[data-clear="services"]').forEach(b => b.onclick = () => {
      Filters.state.services.clear(); UI.syncFilterInputs(); this.refresh();
    });
    $('btnResetFilters').onclick = () => { Filters.reset(); UI.syncFilterInputs(); this.refresh(true); };

    // search
    const onSearch = Utils.debounce(() => {
      Filters.state.query = $('searchInput').value;
      this.refresh();
      const q = Filters.state.query.trim();
      UI.showSuggestions(q ? this.visible : [], id => this.select(id));
      if (q) UI.switchTab('results');
    }, 200);
    $('searchInput').addEventListener('input', onSearch);
    document.addEventListener('click', e => { if (!e.target.closest('.search-wrap')) UI.hideSuggestions(); });

    // cards (results + saved)
    ['resultsList', 'savedList'].forEach(id => {
      $(id).addEventListener('click', e => {
        const c = e.target.closest('.card'); if (c) this.select(c.dataset.id);
      });
    });

    // detail panel buttons
    $('detailPanel').addEventListener('click', e => {
      const b = e.target.closest('[data-action]'); if (!b) return;
      if (b.dataset.action === 'route') this.route(b.dataset.id);
      if (b.dataset.action === 'save') {
        const nowSaved = Utils.toggleSaved(b.dataset.id);
        b.textContent = nowSaved ? '★ Saved' : '☆ Save';
        UI.renderSaved(this.all, MapView.userLatLng);
        UI.toast(nowSaved ? 'Saved to your list' : 'Removed from saved');
      }
    });
    $('btnCloseDetail').onclick = () => {
      UI.closeDetail(); this.selectedId = null; MapView.highlight(null);
    };

    // map buttons
    $('btnLocate').onclick = () => this.locate();
    $('btnFit').onclick = () => MapView.fitTo(this.visible);
    $('btnHome').onclick = () => MapView.home();
    $('btnClearRoute').onclick = () => { MapView.clearRoute(); UI.hideRoute(); };

    // top bar
    $('baseMapSelect').onchange = e => MapView.setBase(e.target.value);
    $('btnTheme').onclick = () =>
      this.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    $('btnEmergency').onclick = () => UI.openModal();
    $('emergencyModal').addEventListener('click', e => {
      if (e.target.id === 'emergencyModal' || e.target.closest('[data-close-modal]')) UI.closeModal();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { UI.closeModal(); UI.hideSuggestions(); } });

    // mobile sidebar drawer
    $('btnMenu').onclick = () => {
      $('sidebar').classList.toggle('open'); MapView.refresh();
    };
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
