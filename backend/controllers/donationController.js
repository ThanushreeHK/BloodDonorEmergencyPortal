const { db } = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    let query = db.collection('donations');
    if (req.query.donorId) query = query.where('donorId', '==', req.query.donorId);
    if (req.query.requestId) query = query.where('requestId', '==', req.query.requestId);
    const snap = await query.get();
    const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    list.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const doc = await db.collection('donations').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Donation not found' });
    res.status(200).json({ success: true, data: { id: doc.id, ...doc.data() } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getByDonor = async (req, res) => {
  try {
    const snap = await db.collection('donations')
      .where('donorId', '==', req.params.donorId).get();
    const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    list.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { donorId, requestId, bloodGroup, hospital, city, units, date } = req.body;
    if (!donorId || !bloodGroup || !hospital) {
      return res.status(400).json({ success: false, message: 'donorId, bloodGroup, and hospital are required' });
    }
    const ref = db.collection('donations').doc();
    const donation = {
      id: ref.id, donorId, requestId: requestId || null,
      bloodGroup, hospital, city: city || null,
      units: Number(units) || 1,
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    await ref.set(donation);
    try {
      await db.collection('users').doc(donorId).update({ lastDonationDate: donation.date });
    } catch (e) { console.warn('Could not update lastDonationDate:', e.message); }
    res.status(201).json({ success: true, data: donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const ref = db.collection('donations').doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Donation not found' });
    await ref.delete();
    res.status(200).json({ success: true, message: 'Donation deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
