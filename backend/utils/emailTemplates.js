// utils/emailTemplates.js

const getVerificationEmailTemplate = (verificationLink, userName = "there") => {
  return `
    <!DOCTYPE html>
    <html lang="ar" dir="ltr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #f4f7fa;
          line-height: 1.6;
        }
        
        .email-wrapper {
          max-width: 600px;
          margin: 20px auto;
          background-color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }
        
        .header {
          background: linear-gradient(135deg, #3A5A40 0%, #588157 100%);
          padding: 40px 30px;
          text-align: center;
        }
        
        .header h1 {
          color: white;
          font-size: 32px;
          margin-bottom: 10px;
          font-weight: 700;
        }
        
        .header p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 16px;
        }
        
        .content {
          padding: 40px 30px;
          background-color: #ffffff;
        }
        
        .greeting {
          font-size: 18px;
          color: #333;
          margin-bottom: 20px;
        }
        
        .greeting strong {
          color: #3A5A40;
        }
        
        .message {
          color: #555;
          margin-bottom: 30px;
          font-size: 16px;
        }
        
        .verification-box {
          background-color: #f8f9fa;
          border-left: 4px solid #3A5A40;
          padding: 20px;
          margin: 30px 0;
          border-radius: 8px;
        }
        
        .button-container {
          text-align: center;
          margin: 35px 0;
        }
        
        .verify-button {
          display: inline-block;
          background: linear-gradient(135deg, #3A5A40 0%, #588157 100%);
          color: white !important;
          text-decoration: none;
          padding: 14px 40px;
          border-radius: 50px;
          font-weight: bold;
          font-size: 16px;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 15px rgba(58, 90, 64, 0.3);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .verify-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(58, 90, 64, 0.4);
        }
        
        .alternative-link {
          text-align: center;
          margin: 25px 0;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 8px;
          word-break: break-all;
        }
        
        .alternative-link p {
          color: #666;
          font-size: 14px;
          margin-bottom: 8px;
        }
        
        .alternative-link a {
          color: #3A5A40;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
        }
        
        .alternative-link a:hover {
          text-decoration: underline;
        }
        
        .note {
          background-color: #fff3cd;
          border: 1px solid #ffeeba;
          color: #856404;
          padding: 15px;
          border-radius: 8px;
          margin: 25px 0;
          font-size: 14px;
        }
        
        .footer {
          background-color: #f8f9fa;
          padding: 30px;
          text-align: center;
          border-top: 1px solid #e9ecef;
        }
        
        .footer p {
          color: #6c757d;
          font-size: 14px;
          margin-bottom: 10px;
        }
        
        .footer-links {
          margin: 15px 0;
        }
        
        .footer-links a {
          color: #3A5A40;
          text-decoration: none;
          margin: 0 10px;
          font-size: 13px;
        }
        
        .social-icons {
          margin: 20px 0;
        }
        
        .social-icons a {
          display: inline-block;
          margin: 0 8px;
        }
        
        .copyright {
          color: #999;
          font-size: 12px;
        }
        
        @media only screen and (max-width: 600px) {
          .email-wrapper {
            margin: 10px;
            border-radius: 12px;
          }
          
          .header {
            padding: 30px 20px;
          }
          
          .content {
            padding: 30px 20px;
          }
          
          .verify-button {
            display: block;
            padding: 14px 20px;
          }
        }
      </style>
    </head>
    <body>
      <div class="email-wrapper">
        <!-- Header -->
        <div class="header">
          <h1>🐾 Pawlink</h1>
          <p>Your Trusted Pet Companion</p>
        </div>
        
        <!-- Content -->
        <div class="content">
          <div class="greeting">
            Hello <strong>${userName}</strong>,
          </div>
          
          <div class="message">
            Thank you for joining PetApp! We're excited to have you as part of our community. 
            To get started, please verify your email address by clicking the button below:
          </div>
          
          <!-- Verification Box -->
          <div class="verification-box">
            <div style="display: flex; align-items: center; margin-bottom: 10px;">
              <span style="font-size: 24px; margin-right: 10px;">🔐</span>
              <span style="font-weight: bold; color: #3A5A40;">Email Verification Required</span>
            </div>
            <p style="margin: 0; color: #555;">
              This link will expire in <strong>24 hours</strong> for security reasons.
            </p>
          </div>
          
          <!-- Button -->
          <div class="button-container">
            <a href="${verificationLink}" class="verify-button" target="_blank">
              ✅ Verify Email Address
            </a>
          </div>
          
          <!-- Alternative Link -->
          <div class="alternative-link">
            <p>If the button doesn't work, copy and paste this link:</p>
            <a href="${verificationLink}">${verificationLink}</a>
          </div>
          
          <!-- Note -->
          <div class="note">
            <strong>⚠️ Didn't request this?</strong>
            <p style="margin: 5px 0 0 0; font-size: 13px;">
              If you didn't create an account with PetApp, you can safely ignore this email.
            </p>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <div class="social-icons">
            <a href="#" style="text-decoration: none; margin: 0 5px;">📘</a>
            <a href="#" style="text-decoration: none; margin: 0 5px;">🐦</a>
            <a href="#" style="text-decoration: none; margin: 0 5px;">📷</a>
          </div>
          
          <div class="footer-links">
            <a href="#">About Us</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact</a>
          </div>
          
          <p>© ${new Date().getFullYear()} PetApp. All rights reserved.</p>
          <p style="font-size: 12px; color: #999;">
            123 Pet Street, Animal City, AC 12345
          </p>
          <p class="copyright">
            This email was sent to verify your account. Please do not reply to this email.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getSimpleVerificationEmail = (verificationLink, userName = "there") => {
  return `
    <h2>Welcome to Pawlink! 🐾</h2>
    <p>Hello ${userName},</p>
    <p>Please verify your email address by clicking the link below:</p>
    <p><a href="${verificationLink}">Verify Email</a></p>
    <p>This link will expire in 24 hours.</p>
    <p>If you didn't create an account, please ignore this email.</p>
    <br>
    <p>Best regards,<br>Pawlink Team</p>
  `;
};

const getPasswordResetTemplate = (resetUrl, userName) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hello ${userName},</h2>
      <p>You requested a password reset for your Pawlink account.</p>
      <p>Click the button below to set a new password:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
      <p>This link expires in 30 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `;
};

module.exports = {
  getVerificationEmailTemplate,
  getSimpleVerificationEmail,
  getPasswordResetTemplate,
};
