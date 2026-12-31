const { db } = require('../config/db');
const { findMatches } = require('../services/donorMatchingService');
const emailService = require('../services/emailService');

const MAX_DONORS_PER_REQUEST = 20;

exports.createRequest = async (req, res) => {
  console.log("\n--- 🚨 NEW EMERGENCY REQUEST RECEIVED ---");
  try {
    const { patientId, patientName, patientPhone, bloodGroup, city, hospital, units, urgency } = req.body;
    console.log(`Data: ${patientName}, Blood: ${bloodGroup}, City: ${city}, Urgency: ${urgency || 'urgent'}`);

    // 1. Save the request
    const requestRef = db.collection('requests').doc();
    const requestId = requestRef.id;
    await requestRef.set({
      id: requestId,
      patientId,
      patientName,
      patientPhone: patientPhone || '',
      bloodGroup,
      city,
      hospital,
      units: Number(units) || 1,
      urgency: urgency || 'urgent',
      status: 'pending',
      matchedDonors: 0,
      createdAt: new Date().toISOString()
    });
    console.log(`✅ Request saved with ID: ${requestId}`);

        // 2. Fetch all donors (city filter done in JS inside findMatches, case-insensitive)
    const donorsSnapshot = await db.collection('users')
      .where('role', '==', 'donor')
      .get();

    const allDonors = [];
    donorsSnapshot.forEach(doc => allDonors.push(doc.data()));
    console.log(`Fetched ${allDonors.length} total donors across all cities.`);

    // 3. Filter compatible + available + eligible + city (case-insensitive, trimmed)
    const matchedDonors = findMatches({ bloodGroup, city }, allDonors).slice(0, MAX_DONORS_PER_REQUEST);
    console.log(`Matched ${matchedDonors.length} donors after compatibility + eligibility checks.`);

    if (matchedDonors.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Request created, but no matching eligible donors found in this city.'
      });
    }

    // 4. Create notifications + send emails
    let emailsSent = 0;
    for (const donor of matchedDonors) {
      // In-app notification
      try {
        await db.collection('notifications').add({
          userId: donor.uid,
          requestId,
          title: `Emergency: ${bloodGroup} needed in ${city}`,
          message: `${patientName} needs ${bloodGroup} blood at ${hospital}.`,
          read: false,
          createdAt: new Date().toISOString()
        });
      } catch (e) { console.error('Notification create failed:', e.message); }

      // Email
      try {
        await emailService.sendEmergencyRequestEmail(
          donor.email, donor.name, patientName, bloodGroup, hospital, requestId, donor.uid
        );
        emailsSent++;
        console.log(`✅ Email + notification sent to ${donor.email}`);
      } catch (err) {
        console.error(`❌ Failed to email ${donor.email}:`, err.message);
      }
    }

    await requestRef.update({ matchedDonors: matchedDonors.length });

    res.status(201).json({
      success: true,
      message: `Request created! Emails sent to ${emailsSent} donors.`,
      matchedDonors: matchedDonors.length
    });
  } catch (error) {
    console.error("🔥 BACKEND ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const { token, donorId } = req.body;
    if (!token || !donorId) {
      return res.status(400).json({ success: false, message: "Missing token or donorId." });
    }

    const requestRef = db.collection('requests').doc(token);
    const doc = await requestRef.get();
    if (!doc.exists) {
      return res.status(404).json({ success: false, message: "Invalid or expired request token." });
    }

    const requestData = doc.data();

    // Idempotency: if already fulfilled, just return details
    if (requestData.status === 'fulfilled') {
      return res.status(200).json({
        success: true,
        message: "This request has already been fulfilled. Thank you!",
        patientName: requestData.patientName,
        patientPhone: requestData.patientPhone || "+91 9876543210",
        alreadyAccepted: true
      });
    }

    // 1. Create donation record
    const donationRef = db.collection('donations').doc();
    await donationRef.set({
      id: donationRef.id,
      donorId,
      requestId: token,
      bloodGroup: requestData.bloodGroup,
      hospital: requestData.hospital,
      city: requestData.city,
      units: requestData.units || 1,
      date: new Date().toISOString()
    });

    // 2. Update donor's lastDonationDate
    try {
      await db.collection('users').doc(donorId).update({
        lastDonationDate: new Date().toISOString()
      });
    } catch (e) { console.error('Could not update lastDonationDate:', e.message); }

    // 3. Update request status
    await requestRef.update({
      status: 'fulfilled',
      acceptedBy: donorId,
      acceptedAt: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: "Request accepted. Thank you for donating!",
      patientName: requestData.patientName,
      patientPhone: requestData.patientPhone || "+91 9876543210"
    });
  } catch (error) {
    console.error("Accept error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};