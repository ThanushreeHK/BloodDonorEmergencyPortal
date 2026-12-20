const { db, admin } = require('../config/db');

const SAMPLE_HOSPITALS = [
  { email: 'hospital1@gmail.com', password: 'hospital123', name: 'City General Hospital', city: 'Bangalore', phone: '+91 98765 43210' },
  { email: 'hospital2@gmail.com', password: 'hospital123', name: 'Apollo Hospital', city: 'Mysore', phone: '+91 98765 43211' },
  { email: 'hospital3@gmail.com', password: 'hospital123', name: 'Fortis Hospital', city: 'Bangalore', phone: '+91 98765 43212' }
];

async function ensureAuthUser(email, password, displayName) {
  try {
    const existing = await admin.auth().getUserByEmail(email);
    return existing.uid;
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      const created = await admin.auth().createUser({ email, password, displayName });
      return created.uid;
    }
    throw err;
  }
}

async function seedHospitals() {
  console.log('Seeding hospitals...');
  for (const h of SAMPLE_HOSPITALS) {
    const uid = await ensureAuthUser(h.email, h.password, h.name);
    await db.collection('users').doc(uid).set({
      uid, name: h.name, email: h.email, role: 'hospital',
      city: h.city, phone: h.phone,
      isAvailable: false, consent: false,
      createdAt: new Date().toISOString()
    }, { merge: true });
    console.log(`  Hospital ready: ${h.email} (${uid})`);
  }
  console.log('Done seeding hospitals.');
}

seedHospitals()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
