const emailService = require('../services/emailService');
const { db } = require('../config/db');

/**
 * POST /api/notifications/emergency-email
 * Directly send an emergency request email to a donor.
 */
exports.sendEmergencyEmail = async (req, res) => {
  try {
    const { donorEmail, donorName, patientName, bloodGroup, hospital, token, donorId } = req.body;
    if (!donorEmail || !token) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const result = await emailService.sendEmergencyRequestEmail(
      donorEmail, donorName, patientName, bloodGroup, hospital, token, donorId || 'unknown'
    );
    res.status(200).json({ success: true, data: result, message: 'Email sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/notifications/user/:userId
 * Fetch all notifications for a user.
 * Note: .orderBy() removed from Firestore query to avoid needing a
 * composite index (userId + createdAt). Sorting is done in JS instead.
 */
exports.getNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const snap = await db.collection('notifications')
      .where('userId', '==', userId)
      .get();

    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, data: list.slice(0, 50) });
  } catch (e) {
    console.error('getNotifications error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark a single notification as read (does NOT delete it).
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('notifications').doc(id).update({ read: true });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};