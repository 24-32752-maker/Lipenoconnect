/* ============================================================
   ui.js  —  builds / updates the HTML (sidebar, cards, detail panel)
   ============================================================ */
const UI = {
  $: id => document.getElementById(id),

  /* ---------- Sidebar filter lists ---------- */
  buildFilters(counts) {
    this.$('typeFilters').innerHTML = CONFIG.types.map(t => `
      <label class="check-row">
        <input type="checkbox" data-type="${t.key}" ${Filters.state.types.has(t.key) ? 'checked' : ''} />
        <span class="dot" style="background:${t.color}">${t.icon}</span>
        <span class="check-label">${Utils.escape(t.label)}</span>
        <span class="count">${counts.types[t.key] || 0}</span>
      </label>`).join('');

    this.$('serviceFilters').innerHTML = CONFIG.services.map(s => `
      <label class="check-row">
        <input type="checkbox" data-service="${s.key}" ${Filters.state.services.has(s.key) ? 'checked' : ''} />
        <span class="dot soft">${s.icon}</span>
        <span class="check-label">${Utils.escape(s.label)}</span>
        <span class="count">${counts.services[s.key] || 0}</span>
      </label>`).join('');
  },

  syncFilterInputs() {
    document.querySelectorAll('[data-type]').forEach(el => el.checked = Filters.state.types.has(el.dataset.type));
    document.querySelectorAll('[data-service]').forEach(el => el.checked = Filters.state.services.has(el.dataset.service));
    this.$('openNowToggle').checked = Filters.state.openNow;
    this.$('open24Toggle').checked = Filters.state.open24;
    this.$('searchInput').value = Filters.state.query;
  },

  /* ---------- Result / saved cards ---------- */
  cardHtml(f, userLatLng) {
    const t = Utils.typeMeta(f.type);
    const st = Utils.status(f);
    const dist = userLatLng ? ` · ${Utils.formatKm(Utils.haversineKm(userLatLng, [f.lat, f.lng]))}` : '';
    return `
      <article class="card" data-id="${Utils.escape(f.id)}" tabindex="0">
        <div class="card-icon" style="background:${t.color}">${t.icon}</div>
        <div class="card-body">
          <h4>${Utils.escape(f.name)}</h4>
          <p class="muted">${Utils.escape(t.label)}${dist}</p>
          <span class="pill ${st.state}">${Utils.escape(st.label)}</span>
        </div>
      </article>`;
  },

  renderResults(list, userLatLng) {
    this.$('resultsBadge').textContent = list.length;
    const sorted = userLatLng
      ? [...list].sort((a, b) => Utils.haversineKm(userLatLng, [a.lat, a.lng]) - Utils.haversineKm(userLatLng, [b.lat, b.lng]))
      : list;
    this.$('resultsList').innerHTML = sorted.length
      ? sorted.map(f => this.cardHtml(f, userLatLng)).join('')
      : '<p class="empty-msg">No facilities match your filters.</p>';
    this.$('emptyState').classList.toggle('hidden', sorted.length > 0);
  },

  renderSaved(all, userLatLng) {
    const ids = Utils.savedIds();
    this.$('savedBadge').textContent = ids.length;
    const list = all.filter(f => ids.includes(f.id));
    this.$('savedList').innerHTML = list.length
      ? list.map(f => this.cardHtml(f, userLatLng)).join('')
      : '<p class="empty-msg">Tap ☆ on a facility to save it here.</p>';
  },

  /* ---------- Detail panel ---------- */
  openDetail(f, userLatLng) {
    const t = Utils.typeMeta(f.type);
    const st = Utils.status(f);
    const today = Utils.nowInZone().day;
    const saved = Utils.isSaved(f.id);
    const dist = userLatLng ? Utils.formatKm(Utils.haversineKm(userLatLng, [f.lat, f.lng])) + ' away' : '';

    const hoursRows = f.open24h
      ? '<tr><td colspan="2">Open 24 hours, every day</td></tr>'
      : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(d => `
          <tr class="${d === today ? 'today' : ''}">
            <td>${Utils.DAY_LABELS[d]}</td>
            <td>${f.hours && f.hours[d] ? Utils.escape(f.hours[d].replace('-', ' – ')) : 'Closed'}</td>
          </tr>`).join('');

    const services = (f.services || []).map(k => {
      const s = Utils.serviceMeta(k);
      return `<span class="chip">${s.icon} ${Utils.escape(s.label)}</span>`;
    }).join('') || '<span class="muted">No services listed.</span>';

    const stockLabel = { available: 'Available', low: 'Low stock', out: 'Out of stock' };
    const meds = (f.medicines || []).length
      ? `<ul class="med-list">${f.medicines.map(m => `
          <li><span>${Utils.escape(m.name)}</span>
              <span class="pill stock-${Utils.escape(m.stock)}">${stockLabel[m.stock] || Utils.escape(m.stock)}</span></li>`).join('')}</ul>`
      : '<p class="muted">No medicine inventory reported yet.</p>';

    this.$('detailBody').innerHTML = `
      <div class="detail-head" style="--c:${t.color}">
        <span class="detail-icon">${t.icon}</span>
        <div>
          <h2>${Utils.escape(f.name)}</h2>
          <p>${Utils.escape(t.label)}${dist ? ' · ' + dist : ''}</p>
        </div>
      </div>

      <div class="detail-section">
        <span class="pill big ${st.state}">${Utils.escape(st.label)}</span>
      </div>

      <div class="actions">
        <button class="btn btn-primary" data-action="route" data-id="${Utils.escape(f.id)}">🧭 Get route</button>
        <a class="btn btn-ghost" target="_blank" rel="noopener" href="${Utils.googleMapsUrl(f)}">Google Maps ↗</a>
        <button class="btn btn-ghost" data-action="save" data-id="${Utils.escape(f.id)}">${saved ? '★ Saved' : '☆ Save'}</button>
      </div>

      <div class="detail-section">
        <h4>Contact</h4>
        <p>📍 ${Utils.escape(f.address || '—')}</p>
        ${f.phone ? `<p>📞 <a href="tel:${Utils.escape(f.phone.replace(/\s/g, ''))}">${Utils.escape(f.phone)}</a></p>` : ''}
        ${f.email ? `<p>✉️ <a href="mailto:${Utils.escape(f.email)}">${Utils.escape(f.email)}</a></p>` : ''}
      </div>

      <div class="detail-section"><h4>Services</h4><div class="chips">${services}</div></div>
      <div class="detail-section"><h4>Operating hours</h4><table class="hours">${hoursRows}</table></div>
      <div class="detail-section"><h4>Medicine availability</h4>${meds}</div>
      ${f.verifiedAt ? `<p class="muted small">Last verified: ${Utils.escape(f.verifiedAt)}</p>` : ''}
    `;
    this.$('detailPanel').classList.remove('hidden');
  },

  closeDetail() { this.$('detailPanel').classList.add('hidden'); },

  /* ---------- Route bar ---------- */
  showRoute(f, info) {
    this.$('routeTo').textContent = `To ${f.name}`;
    this.$('routeInfo').textContent = ` · ${Utils.formatKm(info.distanceKm)} · ${Utils.formatMinutes(info.durationSec)} by car`;
    this.$('routeBar').classList.remove('hidden');
  },
  hideRoute() { this.$('routeBar').classList.add('hidden'); },

  /* ---------- Tabs ---------- */
  switchTab(name) {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
  },

  /* ---------- Search suggestions ---------- */
  showSuggestions(list, onPick) {
    const box = this.$('searchSuggest');
    if (!list.length) return box.classList.add('hidden');
    box.innerHTML = list.slice(0, 6).map(f =>
      `<button data-id="${Utils.escape(f.id)}">${Utils.typeMeta(f.type).icon} ${Utils.escape(f.name)}</button>`).join('');
    box.classList.remove('hidden');
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      box.classList.add('hidden'); onPick(b.dataset.id);
    };
  },
  hideSuggestions() { this.$('searchSuggest').classList.add('hidden'); },

  /* ---------- Emergency modal ---------- */
  buildEmergency() {
    const list = CONFIG.emergencyContacts;
    this.$('emergencyList').innerHTML = list.length
      ? list.map(c => `<li><span>${Utils.escape(c.name)}</span>
          <a class="btn btn-danger" href="tel:${Utils.escape(c.number)}">📞 ${Utils.escape(c.number)}</a></li>`).join('')
      : '<li class="muted">No emergency contacts added yet. Add them in <code>js/config.js</code>.</li>';
  },
  openModal() { this.$('emergencyModal').classList.remove('hidden'); },
  closeModal() { this.$('emergencyModal').classList.add('hidden'); },

  /* ---------- Toast ---------- */
  toast(msg) {
    const t = this.$('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.add('hidden'), 3500);
  }
};
