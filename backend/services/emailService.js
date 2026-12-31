const axios = require('axios');
require('dotenv').config();

class EmailService {
  async sendEmergencyRequestEmail(to, donorName, patientName, bloodGroup, hospital, token, donorId) {
    try {
      const apiKey = process.env.BREVO_API_KEY;
      const senderEmail = process.env.EMAIL_FROM || 'blooddonorportal247@gmail.com';
      if (!apiKey) throw new Error('BREVO_API_KEY is not set');

      const acceptUrl = `${process.env.CLIENT_URL}/accept-request?token=${token}&donor=${donorId}`;
      const subject = `URGENT: Blood Request for ${bloodGroup} at ${hospital}`;

      const htmlContent = `
        <h2>Emergency Blood Request</h2>
        <p>Dear ${donorName},</p>
        <p>A patient, <strong>${patientName}</strong>, urgently needs <strong>${bloodGroup}</strong> blood at <strong>${hospital}</strong>.</p>
        <p>If you are available and eligible to donate, please click below to accept. Your contact information will only be shared after you accept.</p>
        <br/>
        <a href="${acceptUrl}" style="background-color:#dc3545;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Accept Request</a>
        <br/><br/>
        <p>Thank you for saving lives!</p>
        <p>Blood Donor Portal Team</p>
      `;

      const payload = {
        sender: { name: 'Blood Donor Portal', email: senderEmail },
        to: [{ email: to, name: donorName }],
        subject,
        htmlContent
      };

      const res = await axios.post('https://api.brevo.com/v3/smtp/email', payload, {
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000
      });

      return { success: true, messageId: res.data?.messageId || 'sent' };
    } catch (error) {
      console.error('Brevo email error:', error.response?.data || error.message);
      throw new Error('Failed to send email');
    }
  }
}

module.exports = new EmailService();