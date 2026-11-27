/* ============================================================
   facilities.js  —  facility records (EMPTY for now, as requested).

   Later this file is replaced by an API call to your PostgreSQL
   backend. The record shape below is what the rest of the app expects.

   TEMPLATE (copy, paste inside the array, fill in):

   {
     id: 'fac-001',                       // unique
     name: 'Facility name',
     type: 'hospital',                    // a key from CONFIG.types
     address: 'Street, Barangay, Lipa City',
     barangay: 'Barangay name',
     lat: 13.9411, lng: 121.1631,         // decimal degrees
     phone: '+63 43 000 0000',
     email: '',
     services: ['xray', 'laboratory'],    // keys from CONFIG.services
     open24h: false,
     hours: {                             // "HH:MM-HH:MM" or null if closed that day
       mon: '08:00-17:00', tue: '08:00-17:00', wed: '08:00-17:00',
       thu: '08:00-17:00', fri: '08:00-17:00', sat: '08:00-12:00', sun: null
     },
     statusOverride: null,                // 'open' | 'closed' | 'limited' (admin can force a status)
     medicines: [                         // optional inventory
       { name: 'Paracetamol 500mg', stock: 'available' }   // available | low | out
     ],
     verifiedAt: '2026-01-01'             // last time an admin verified this record
   }
   ============================================================ */
window.FACILITIES = [
];
