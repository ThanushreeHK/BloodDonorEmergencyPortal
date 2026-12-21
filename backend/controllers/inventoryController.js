const { db } = require('../config/db');
const { BLOOD_GROUPS } = require('../services/inventoryService');

exports.getAll = async (req, res) => {
  try {
    const snap = await db.collection('inventory').get();
    res.status(200).json({ success: true, data: snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getByHospital = async (req, res) => {
  try {
    const doc = await db.collection('inventory').doc(req.params.hospitalId).get();
    if (!doc.exists) {
      const empty = {};
      BLOOD_GROUPS.forEach(bg => empty[bg] = 0);
      return res.status(200).json({ success: true, data: empty });
    }
    res.status(200).json({ success: true, data: doc.data() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const payload = req.body;
    const cleaned = {};
    for (const bg of BLOOD_GROUPS) {
      if (payload[bg] !== undefined) {
        const val = Number(payload[bg]);
        if (isNaN(val) || val < 0) {
          return res.status(400).json({ success: false, message: `Invalid stock for ${bg}: must be >= 0` });
        }
        cleaned[bg] = Math.floor(val);
      }
    }
    if (payload.hospitalName) cleaned.hospitalName = payload.hospitalName;
    cleaned.updatedAt = new Date().toISOString();
    await db.collection('inventory').doc(hospitalId).set(cleaned, { merge: true });
    res.status(200).json({ success: true, message: 'Inventory updated', data: cleaned });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.adjust = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { bloodGroup, delta } = req.body;
    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ success: false, message: 'Invalid blood group' });
    }
    const deltaNum = Number(delta);
    if (isNaN(deltaNum)) return res.status(400).json({ success: false, message: 'Invalid delta' });

    const ref = db.collection('inventory').doc(hospitalId);
    const doc = await ref.get();
    const current = doc.exists ? (doc.data()[bloodGroup] || 0) : 0;
    const next = current + deltaNum;
    if (next < 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot reduce ${bloodGroup} below 0 (current: ${current}, delta: ${deltaNum})`
      });
    }
    await ref.set({ [bloodGroup]: next, updatedAt: new Date().toISOString() }, { merge: true });
    res.status(200).json({
      success: true,
      message: `Adjusted ${bloodGroup}: ${current} -> ${next}`,
      data: { bloodGroup, previous: current, current: next }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
