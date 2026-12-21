const { db } = require('../config/db');

async function createNotification(userId, title, message, requestId = null) {
  if (!userId || !title) throw new Error('userId and title are required');
  const ref = db.collection('notifications').doc();
  const notification = {
    id: ref.id, userId, requestId: requestId || null,
    title, message: message || '',
    read: false, createdAt: new Date().toISOString()
  };
  await ref.set(notification);
  return notification;
}

async function notifyDonorOfRequest(donor, request, requestId) {
  try {
    await createNotification(
      donor.uid,
      `Emergency: ${request.bloodGroup} needed in ${request.city}`,
      `${request.patientName} needs ${request.bloodGroup} blood at ${request.hospital}.`,
      requestId
    );
  } catch (e) {
    console.error('Failed to create notification for donor:', donor.uid, e.message);
  }
}

async function listForUser(userId, limit = 50) {
  const snap = await db.collection('notifications')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function markAsRead(notificationId) {
  await db.collection('notifications').doc(notificationId).update({ read: true });
}

async function countUnread(userId) {
  const snap = await db.collection('notifications')
    .where('userId', '==', userId)
    .where('read', '==', false)
    .get();
  return snap.size;
}

module.exports = { createNotification, notifyDonorOfRequest, listForUser, markAsRead, countUnread };
