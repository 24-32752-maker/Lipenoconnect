/* ============================================================
   config.js  —  all settings in one place. Edit freely.
   ============================================================ */
const CONFIG = {
  // Lipa City, Batangas (approximate center)
  center: [13.9411, 121.1631],
  zoom: 13,
  minZoom: 11,
  maxZoom: 19,
  // Keeps users from panning far away from Lipa City: [[south, west], [north, east]]
  maxBounds: [[13.78, 121.02], [14.08, 121.32]],

  // Base maps. "standard" auto-switches to a dark style in dark theme.
  tiles: {
    standard: {
      light: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attr: '&copy; OpenStreetMap contributors'
      },
      dark: {
        url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attr: '&copy; OpenStreetMap contributors &copy; CARTO'
      }
    },
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attr: 'Tiles &copy; Esri'
    }
  },

  // Facility types  ->  sidebar "Facility type" filters + marker colors
  types: [
    { key: 'hospital',  label: 'Hospital',                 icon: '🏥', color: '#e5484d' },
    { key: 'cho',       label: 'City Health Office',       icon: '🏛️', color: '#3e63dd' },
    { key: 'rhu',       label: 'Health Center / RHU / BHS', icon: '⛑️', color: '#30a46c' },
    { key: 'clinic',    label: 'Private Clinic',           icon: '🩺', color: '#8e4ec6' },
    { key: 'lab',       label: 'Laboratory / Diagnostic',  icon: '🧪', color: '#f76b15' },
    { key: 'pharmacy',  label: 'Pharmacy',                 icon: '💊', color: '#12a594' }
  ],

  // Services  ->  sidebar "Services offered" filters
  // (from the paper: X-ray, CT scan, lab tests, pediatrics, maternal care, emergency…)
  services: [
    { key: 'xray',       label: 'X-ray',            icon: '☢️' },
    { key: 'ctscan',     label: 'CT scan',          icon: '🧲' },
    { key: 'ultrasound', label: 'Ultrasound',       icon: '📡' },
    { key: 'laboratory', label: 'Laboratory / blood tests', icon: '🧪' },
    { key: 'pediatrics', label: 'Pediatric care',   icon: '🧒' },
    { key: 'maternal',   label: 'Maternal care',    icon: '🤰' },
    { key: 'emergency',  label: 'Emergency room',   icon: '🚑' },
    { key: 'dental',     label: 'Dental',           icon: '🦷' },
    { key: 'vaccination',label: 'Vaccination',      icon: '💉' },
    { key: 'pharmacy',   label: 'Pharmacy / medicines', icon: '💊' }
  ],

  // Emergency contacts shown in the 🚨 modal. REPLACE with verified numbers later.
  emergencyContacts: [
    // { name: 'National Emergency Hotline', number: '911' },
  ],

  routing: {
    // Free public OSRM demo server (fine for a capstone demo, not for heavy production use)
    endpoint: 'https://router.project-osrm.org/route/v1/driving'
  },

  // "Open now" is computed in this time zone
  timeZone: 'Asia/Manila'
};
