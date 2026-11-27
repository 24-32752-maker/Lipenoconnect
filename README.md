# Lipeño HealthConnect — Interactive Map (Starter)

Web-based GIS for healthcare facility discovery in Lipa City.
UI concept borrowed from the Genshin Impact interactive map: **left sidebar of filters → big map → click a marker → detail panel**.

## Run it in Visual Studio Code

1. Open this folder in VS Code (**File → Open Folder**).
2. Install the **Live Server** extension (Ritwick Dey). VS Code will suggest it automatically.
3. Right-click `index.html` → **Open with Live Server**.

No `npm install` or build step is needed. An internet connection is required because the map tiles and the Leaflet library load from CDNs.

## Framework / tech stack

| Layer | Choice | Why |
|---|---|---|
| Markup / style / logic | HTML, CSS, vanilla JavaScript | Matches the paper; no build tooling |
| Map | **Leaflet.js** 1.9.4 | Listed in the paper |
| Base maps | OpenStreetMap, CARTO Dark, Esri Satellite | Free, no API key |
| Routing | OSRM public demo server | Free, no API key |
| Data (now) | `data/facilities.js` (empty) | Easy to edit |
| Data (later) | PostgreSQL + API, hosted on Vercel | Per the paper |
| Dev tools | VS Code, Git | Per the paper |

## Folder structure

```
lipeno-healthconnect/
├─ index.html            page layout (top bar, sidebar, map, panels)
├─ css/style.css         theme (light/dark), layout, components
├─ data/facilities.js    facility records (empty) + record template
└─ js/
   ├─ config.js          map center, facility types, services, emergency numbers
   ├─ utils.js           helpers: open/closed status, distance, saved list
   ├─ map.js             all Leaflet code: markers, location, routing
   ├─ filters.js         filter state + filtering logic
   ├─ ui.js              builds sidebar lists, cards, detail panel
   └─ app.js             connects everything + button events
```

## UI map (what each button does)

| Where | Control | Action |
|---|---|---|
| Top bar | Search box | Matches name, barangay, type, service, or medicine; shows suggestions |
| Top bar | Map style | Standard / Satellite |
| Top bar | 🚨 Emergency | Opens emergency contacts (add them in `config.js`) |
| Top bar | 🌓 | Light / dark theme (remembered) |
| Sidebar → Filters | Facility type | Checkboxes with counts, Select all / Clear |
| Sidebar → Filters | Services offered | Facility must offer **all** ticked services |
| Sidebar → Filters | Open now / 24-hour | Availability filters |
| Sidebar → Results | Cards | Sorted by distance once location is on; click to open |
| Sidebar → Saved | Cards | Facilities the user starred (stored in the browser) |
| Map | 📍 | Find my location |
| Map | ⤢ / 🏠 | Fit all results / reset to Lipa City |
| Marker click | Detail panel | Status, contact, services, hours, medicine stock, **Get route**, Google Maps, Save |
| Route bar | ✕ | Clear route |

## Development process (suggested order)

1. **Done:** layout, map, filters, search, detail panel, routing, theme, mobile drawer.
2. **Next:** collect real facility data for Lipa City (name, coordinates, hours, services). Get coordinates by right-clicking a place in Google Maps.
3. Add records to `data/facilities.js` using the template in that file and check that the filters work.
4. Build the admin dashboard (`admin.html`) with login plus add, edit, delete facility, services, hours, and medicine stock.
5. Add the backend: PostgreSQL, an API (e.g. Node/Express or Vercel serverless), and replace `window.FACILITIES` with a `fetch('/api/facilities')` call.
6. Add real-time updates (polling every N seconds, or WebSocket / Supabase realtime).
7. Test with ISO/IEC 25010 (functional suitability, usability, performance efficiency) and deploy to Vercel.

## Notes

- `Open now` is computed in Asia/Manila time from each facility's `hours`.
- The OSRM demo server is fine for demonstration only. For production, self-host OSRM or use another routing provider.
- Marker clustering (Leaflet.markercluster) is worth adding if you have more than about 100 facilities.
