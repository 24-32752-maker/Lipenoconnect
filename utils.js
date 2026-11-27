/* ============================================================
   utils.js  —  small helper functions (no DOM / map code here)
   ============================================================ */
const Utils = {
  escape(str) {
    return String(str ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },

  typeMeta(key) {
    return CONFIG.types.find(t => t.key === key) || { key, label: key, icon: '📍', color: '#687076' };
  },
  serviceMeta(key) {
    return CONFIG.services.find(s => s.key === key) || { key, label: key, icon: '•' };
  },

  /* ---------- Opening hours ---------- */
  DAYS: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  DAY_LABELS: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },

  /** Current day key + minutes since midnight in the configured time zone */
  nowInZone() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: CONFIG.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const day = get('weekday').slice(0, 3).toLowerCase();
    return { day, minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  },

  toMinutes(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; },

  /** Returns { state: 'open' | 'closed' | 'limited' | 'unknown', label } */
  status(f) {
    if (f.statusOverride) {
      const map = { open: 'Open', closed: 'Closed', limited: 'Limited services' };
      return { state: f.statusOverride, label: map[f.statusOverride] || f.statusOverride };
    }
    if (f.open24h) return { state: 'open', label: 'Open 24 hours' };
    if (!f.hours) return { state: 'unknown', label: 'Hours not available' };

    const { day, minutes } = this.nowInZone();
    const today = f.hours[day];
    if (!today) return { state: 'closed', label: 'Closed today' };
    const [a, b] = today.split('-');
    const open = minutes >= this.toMinutes(a) && minutes < this.toMinutes(b);
    return open
      ? { state: 'open', label: `Open · closes ${b}` }
      : { state: 'closed', label: `Closed · hours ${a}–${b}` };
  },

  /* ---------- Distance ---------- */
  haversineKm(a, b) {
    const R = 6371, rad = x => x * Math.PI / 180;
    const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  },
  formatKm(km) { return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`; },
  formatMinutes(sec) {
    const m = Math.round(sec / 60);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
  },

  /* ---------- Saved facilities (browser localStorage) ---------- */
  savedIds() {
    try { return JSON.parse(localStorage.getItem('hc_saved') || '[]'); } catch { return []; }
  },
  toggleSaved(id) {
    const ids = this.savedIds();
    const i = ids.indexOf(id);
    i === -1 ? ids.push(id) : ids.splice(i, 1);
    try { localStorage.setItem('hc_saved', JSON.stringify(ids)); } catch { /* storage blocked */ }
    return i === -1; // true when now saved
  },
  isSaved(id) { return this.savedIds().includes(id); },

  /* ---------- Misc ---------- */
  debounce(fn, ms = 200) {
    let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  },
  googleMapsUrl(f) {
    return `https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`;
  }
};
