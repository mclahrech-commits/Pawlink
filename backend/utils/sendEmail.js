const nodemailer = require("nodemailer");
const {
  getVerificationEmailTemplate,
  getPasswordResetTemplate,
} = require("./emailTemplates");

const sendEmail = async (
  email,
  token,
  type = "verification",
  userName = "there",
) => {
  console.log(`📧 Preparing to send ${type} email to: ${email}`);

  let link, subject, emailHtml;

  if (type === "verification") {
    link = `http://localhost:${process.env.PORT || 3000}/api/auth/verify/${token}`;
    subject = "🔐 Verify Your Pawlink Account";
    emailHtml = getVerificationEmailTemplate(link, userName);
  } else if (type === "reset-password") {
    link = token; // For reset, we pass the full URL as token
    subject = "🔑 Password Reset Request";
    emailHtml = getPasswordResetTemplate(link, userName);
  }

  if (process.env.NODE_ENV === "development") {
    console.log("\n" + "=".repeat(60));
    console.log(`🔗 ${type.toUpperCase()} LINK (DEV MODE)`);
    console.log(`To: ${email}`);
    console.log(`Link: ${link}`);
    console.log("=".repeat(60) + "\n");

    if (!process.env.EMAIL || !process.env.EMAIL_PASS) {
      console.log(
        "⚠️ Email credentials not configured. Using development mode only.",
      );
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
        pass: process.env.EMAIL_PASS.replace(/\s+/g, ""),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();
    console.log("✅ SMTP connection verified");

    const mailOptions = {
      from: `"Pawlink" <${process.env.EMAIL}>`,
      to: email,
      subject: subject,
      html: emailHtml,
      text: `
        ${type === "verification" ? "Welcome to Pawlink!" : "Password Reset Request"}
        
        Please ${type === "verification" ? "verify your email" : "reset your password"} by visiting:
        ${link}
        
        This link will expire in ${type === "verification" ? "24 hours" : "30 minutes"}.
        
        If you didn't request this, please ignore this email.
        
        Best regards,
        Pawlink Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ ${type} email sent to ${email}:`, info.messageId);
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
  }
};

module.exports = sendEmail;
