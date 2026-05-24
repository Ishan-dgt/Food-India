// utils/email.js
const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

const templates = {
  verification: (data) => ({
    subject: 'Verify Your Email - Food India',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #fff;">
        <div style="background: linear-gradient(135deg, #FF6B35, #FF4500); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🍕 Food India</h1>
        </div>
        <div style="padding: 30px;">
          <h2>Hello ${data.name}! 👋</h2>
          <p>Welcome to Food India! Please verify your email with this OTP:</p>
          <div style="background: #f5f5f5; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #FF6B35;">${data.otp}</span>
          </div>
          <p style="color: #666;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
        </div>
        <div style="background: #f9f9f9; padding: 20px; text-align: center; color: #999; font-size: 12px;">
          © 2024 Food India. All rights reserved.
        </div>
      </div>
    `,
  }),
  reset_password: (data) => ({
    subject: 'Reset Your Password - Food India',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FF6B35, #FF4500); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">🍕 Food India</h1>
        </div>
        <div style="padding: 30px;">
          <h2>Password Reset Request</h2>
          <p>Hello ${data.name}, click the link below to reset your password:</p>
          <a href="${data.resetUrl}" style="display: inline-block; background: #FF6B35; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; margin: 20px 0;">Reset Password</a>
          <p style="color: #666; font-size: 12px;">This link expires in 30 minutes. If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `,
  }),
  order_confirmation: (data) => ({
    subject: `Order Confirmed #${data.orderId} - Food India`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FF6B35, #FF4500); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">🍕 Food India</h1>
        </div>
        <div style="padding: 30px;">
          <h2>Order Confirmed! 🎉</h2>
          <p>Hello ${data.name}, your order has been placed successfully.</p>
          <p><strong>Order ID:</strong> ${data.orderId}</p>
          <p><strong>Total:</strong> ₹${data.total}</p>
          <p><strong>Estimated Delivery:</strong> ${data.deliveryTime}</p>
        </div>
      </div>
    `,
  }),
};

exports.sendEmail = async ({ email, subject, template, data, html }) => {
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
    console.log(`[EMAIL SKIPPED] To: ${email}, Subject: ${subject}`);
    return;
  }

  const transporter = createTransporter();
  const templateContent = template ? templates[template]?.(data) : null;

  await transporter.sendMail({
    from: `"${process.env.FROM_NAME || 'Food India'}" <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email,
    subject: templateContent?.subject || subject,
    html: templateContent?.html || html,
  });
};
