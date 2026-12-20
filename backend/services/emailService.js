const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT === '465',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
  }

  async sendEmergencyRequestEmail(to, donorName, patientName, bloodGroup, hospital, token, donorId) {
    try {
      const acceptUrl = `${process.env.CLIENT_URL}/accept-request?token=${token}&donor=${donorId}`;
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject: `URGENT: Blood Request for ${bloodGroup} at ${hospital}`,
        html: `<h2>Emergency Blood Request</h2>
          <p>Dear ${donorName},</p>
          <p>A patient, <strong>${patientName}</strong>, urgently needs <strong>${bloodGroup}</strong> blood at <strong>${hospital}</strong>.</p>
          <p>If you are available and eligible to donate, please click the link below to accept the request. Your contact information will only be shared after you accept.</p>
          <br/>
          <a href="${acceptUrl}" style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Accept Request</a>
          <br/><br/>
          <p>Thank you for saving lives!</p>
          <p>Blood Donor Portal Team</p>`
      };
      const info = await this.transporter.sendMail(mailOptions);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending email:', error.message);
      throw new Error('Failed to send email');
    }
  }
}

module.exports = new EmailService();