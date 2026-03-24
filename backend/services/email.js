const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmails = async (recipients, subject, text, html) => {
  try {
    const promises = recipients.map(email => 
      transporter.sendMail({
        from: `"Coding Platform Admin" <${process.env.EMAIL_USER}>`,
        to: email,
        subject,
        text,
        html
      })
    );
    await Promise.all(promises);
    console.log(`Successfully sent ${recipients.length} emails.`);
  } catch (error) {
    console.error("Error bulk sending emails:", error);
  }
};

module.exports = { sendEmails };
