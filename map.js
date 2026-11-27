/* ============================================================
   map.js  —  everything that touches Leaflet
   ============================================================ */
const MapView = {
  map: null,
  baseLayer: null,
  markerLayer: null,
  markers: new Map(),      // facility id -> L.Marker
  userMarker: null,
  userLatLng: null,        // [lat, lng]
  routeLayer: null,
  baseKey: 'standard',
  theme: 'light',

  init(onMarkerClick) {
    this.onMarkerClick = onMarkerClick;
    this.map = L.map('map', {
      center: CONFIG.center,
      zoom: CONFIG.zoom,
      minZoom: CONFIG.minZoom,
      maxZoom: CONFIG.maxZoom,
      maxBounds: CONFIG.maxBounds,
      maxBoundsViscosity: 0.8,
      zoomControl: false
    });
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(this.map);

    this.markerLayer = L.layerGroup().addTo(this.map);
    this.setBase('standard');
  },

  /* ---------- Base map ---------- */
  setBase(key) {
    this.baseKey = key;
    this._applyBase();
  },
  setTheme(theme) {
    this.theme = theme;
    this._applyBase();
  },
  _applyBase() {
    if (!this.map) return;
    if (this.baseLayer) this.map.removeLayer(this.baseLayer);
    const cfg = this.baseKey === 'satellite'
      ? CONFIG.tiles.satellite
      : CONFIG.tiles.standard[this.theme];
    this.baseLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attr, maxZoom: CONFIG.maxZoom, subdomains: 'abc'
    }).addTo(this.map);
    this.baseLayer.bringToBack();
  },

  /* ---------- Markers ---------- */
  makeIcon(f, selected = false) {
    const t = Utils.typeMeta(f.type);
    return L.divIcon({
      className: 'hc-marker-wrap',
      html: `<div class="hc-marker ${selected ? 'selected' : ''}" style="--c:${t.color}"><span>${t.icon}</span></div>`,
      iconSize: [38, 46],
      iconAnchor: [19, 44]
    });
  },

  renderMarkers(list) {
    this.markerLayer.clearLayers();
    this.markers.clear();
    list.forEach(f => {
      const m = L.marker([f.lat, f.lng], { icon: this.makeIcon(f), title: f.name, riseOnHover: true });
      m.on('click', () => this.onMarkerClick && this.onMarkerClick(f.id));
      m.bindTooltip(Utils.escape(f.name), { direction: 'top', offset: [0, -40] });
      m.addTo(this.markerLayer);
      this.markers.set(f.id, m);
    });
  },

  highlight(id) {
    this.markers.forEach((m, mid) => {
      const el = m.getElement();
      if (el) el.firstChild.classList.toggle('selected', mid === id);
    });
  },

  flyTo(f) {
    this.map.flyTo([f.lat, f.lng], Math.max(this.map.getZoom(), 16), { duration: 0.8 });
  },

  fitTo(list) {
    if (!list.length) return this.home();
    const b = L.latLngBounds(list.map(f => [f.lat, f.lng]));
    this.map.fitBounds(b, { padding: [60, 60], maxZoom: 16 });
  },

  home() { this.map.flyTo(CONFIG.center, CONFIG.zoom, { duration: 0.8 }); },

  /* ---------- User location ---------- */
  locate() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Geolocation is not supported by this browser.'));
      navigator.geolocation.getCurrentPosition(
        pos => {
          this.userLatLng = [pos.coords.latitude, pos.coords.longitude];
          if (this.userMarker) this.map.removeLayer(this.userMarker);
          this.userMarker = L.circleMarker(this.userLatLng, {
            radius: 9, color: '#fff', weight: 3, fillColor: '#3e63dd', fillOpacity: 1
          }).addTo(this.map).bindTooltip('You are here');
          resolve(this.userLatLng);
        },
        err => reject(new Error(err.code === 1 ? 'Location permission was denied.' : 'Could not get your location.')),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  },

  /* ---------- Routing (OSRM) ---------- */
  async route(from, f) {
    const url = `${CONFIG.routing.endpoint}/${from[1]},${from[0]};${f.lng},${f.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Routing service unavailable.');
    const data = await res.json();
    if (!data.routes || !data.routes.length) throw new Error('No route found.');
    const r = data.routes[0];

    this.clearRoute();
    this.routeLayer = L.geoJSON(r.geometry, { style: { color: '#3e63dd', weight: 6, opacity: 0.85 } }).addTo(this.map);
    this.map.fitBounds(this.routeLayer.getBounds(), { padding: [80, 80] });
    return { distanceKm: r.distance / 1000, durationSec: r.duration };
  },

  clearRoute() {
    if (this.routeLayer) { this.map.removeLayer(this.routeLayer); this.routeLayer = null; }
  },

  /** Call after the map container changes size (sidebar open/close) */
  refresh() { setTimeout(() => this.map && this.map.invalidateSize(), 250); }
};
