const nodemailer = require("nodemailer");
const { getVerificationEmailTemplate } = require("./emailTemplates");

const sendEmail = async (email, token, userName = 'there') => {
  console.log(`📧 Preparing to send verification email to: ${email}`);

  if (process.env.NODE_ENV === "development") {
    const verificationLink = `http://localhost:${process.env.PORT || 3000}/api/auth/verify/${token}`;
    console.log("\n" + "=".repeat(60));
    console.log("🔗 EMAIL VERIFICATION LINK (DEV MODE)");
    console.log(`To: ${email}`);
    console.log(`Link: ${verificationLink}`);
    console.log("=".repeat(60) + "\n");
    
    if (!process.env.EMAIL || !process.env.EMAIL_PASS) {
      console.log("⚠️ Email credentials not configured. Using development mode only.");
      return;
    }
  }

  if (!process.env.EMAIL || !process.env.EMAIL_PASS) {
    console.log("⚠️ Email credentials missing. Skipping actual email send.");
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS.replace(/\s+/g, ''),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();
    console.log("✅ SMTP connection verified");

    const verificationLink = `http://localhost:${process.env.PORT || 3000}/api/auth/verify/${token}`;

    const emailHtml = getVerificationEmailTemplate(verificationLink, userName);

    const mailOptions = {
      from: `"Pawlink" <${process.env.EMAIL}>`,
      to: email,
      subject: "🔐 Verify Your Pawlink Account",
      html: emailHtml,
      text: `
        Welcome to Pawlink!
        
        Please verify your email by visiting:
        ${verificationLink}
        
        This link will expire in 24 hours.
        
        If you didn't create an account, please ignore this email.
        
        Best regards,
        Pawlink Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}:`, info.messageId);
    
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
  }
};

module.exports = sendEmail;