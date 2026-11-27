/* ============================================================
   filters.js  —  filter state + logic (no DOM code here)
   ============================================================ */
const Filters = {
  state: {
    types: new Set(CONFIG.types.map(t => t.key)),   // all types ON by default
    services: new Set(),                            // none required by default
    openNow: false,
    open24: false,
    query: ''
  },

  reset() {
    this.state.types = new Set(CONFIG.types.map(t => t.key));
    this.state.services = new Set();
    this.state.openNow = false;
    this.state.open24 = false;
    this.state.query = '';
  },

  /** Returns the facilities that pass every active filter */
  apply(all) {
    const s = this.state;
    const q = s.query.trim().toLowerCase();

    return all.filter(f => {
      if (!s.types.has(f.type)) return false;

      for (const svc of s.services) {                 // AND logic
        if (!(f.services || []).includes(svc)) return false;
      }
      if (s.open24 && !f.open24h) return false;
      if (s.openNow && Utils.status(f).state !== 'open') return false;

      if (q) {
        const haystack = [
          f.name, f.address, f.barangay,
          Utils.typeMeta(f.type).label,
          ...(f.services || []).map(k => Utils.serviceMeta(k).label),
          ...(f.medicines || []).map(m => m.name)
        ].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  },

  /** How many facilities of each type / service exist (for sidebar counts) */
  counts(all) {
    const types = {}, services = {};
    all.forEach(f => {
      types[f.type] = (types[f.type] || 0) + 1;
      (f.services || []).forEach(k => { services[k] = (services[k] || 0) + 1; });
    });
    return { types, services };
  }
};
