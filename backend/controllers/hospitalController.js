const { db } = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const snap = await db.collection('users').where('role', '==', 'hospital').get();
    const hospitals = snap.docs.map(doc => {
      const d = doc.data();
      return { uid: doc.id, name: d.name, email: d.email, city: d.city, phone: d.phone };
    });
    res.status(200).json({ success: true, data: hospitals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const doc = await db.collection('users').doc(req.params.uid).get();
    if (!doc.exists || doc.data().role !== 'hospital') {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }
    const invDoc = await db.collection('inventory').doc(req.params.uid).get();
    res.status(200).json({
      success: true,
      data: { uid: doc.id, ...doc.data(), inventory: invDoc.exists ? invDoc.data() : null }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, city, phone } = req.body;
    const doc = await db.collection('users').doc(req.params.uid).get();
    if (!doc.exists || doc.data().role !== 'hospital') {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }
    const updates = { updatedAt: new Date().toISOString() };
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (phone !== undefined) updates.phone = phone;
    await db.collection('users').doc(req.params.uid).update(updates);
    res.status(200).json({ success: true, message: 'Hospital updated', data: updates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
