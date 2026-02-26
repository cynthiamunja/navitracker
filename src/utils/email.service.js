


import nodemailer from 'nodemailer';

console.log("EMAIL_HOST:", process.env.EMAIL_HOST);
console.log("EMAIL_PORT:", process.env.EMAIL_PORT);

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendTempPasswordEmail = async (email, tempPassword) => {
  try {
    const mailOptions = {
      from: `"NaviTracker Admin" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to NaviTracker - Temporary Password',
      text: `Your temporary password is: ${tempPassword}`, // Plain text version
      html: `<b>Your temporary password is: ${tempPassword}</b>`, // HTML version
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Email send error:", error);
    throw error;
  }
};

export const sendResetEmail = async (email, resetURL) => {
  const mailOptions = {
    from: '"NaviTracker Support" <support@navitracker.com>',
    to: email,
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: sans-serif;">
        <h2>Forgot your password?</h2>
        <p>Click the button below to reset your password. This link is valid for 10 minutes.</p>
        <a href="${resetURL}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `
  };
  return transporter.sendMail(mailOptions);
};