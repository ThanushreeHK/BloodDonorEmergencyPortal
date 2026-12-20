const { db } = require('../config/db');

const SAMPLE_STOCK = {
  'A+': 12, 'A-': 5, 'B+': 8, 'B-': 3,
  'AB+': 4, 'AB-': 2, 'O+': 15, 'O-': 6
};

async function seedInventory() {
  console.log('Seeding hospital inventory...');
  const snap = await db.collection('users').where('role', '==', 'hospital').get();

  if (snap.empty) {
    console.warn('No hospitals found. Run seedHospitals.js first.');
    return;
  }

  for (const doc of snap.docs) {
    const h = doc.data();
    await db.collection('inventory').doc(doc.id).set({
      ...SAMPLE_STOCK,
      hospitalName: h.name || 'Hospital'
    }, { merge: true });
    console.log(`  Inventory seeded for ${h.name} (${doc.id})`);
  }
  console.log('Done seeding inventory.');
}

seedInventory()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
