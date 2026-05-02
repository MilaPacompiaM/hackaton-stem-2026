import nodemailer from 'nodemailer';
import { config } from '../config/env';

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: false,
  ignoreTLS: true,
});

const baseStyle = `
  font-family: Arial, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
`;

const headerStyle = `
  background: linear-gradient(135deg, #1a237e 0%, #0288d1 100%);
  padding: 32px 40px;
  text-align: center;
`;

const bodyStyle = `
  padding: 32px 40px;
  color: #333333;
  line-height: 1.6;
`;

const footerStyle = `
  background: #f5f5f5;
  padding: 20px 40px;
  text-align: center;
  color: #888888;
  font-size: 12px;
`;

export async function sendApprovalEmail(to: string, name: string): Promise<void> {
  const html = `
    <div style="${baseStyle}">
      <div style="${headerStyle}">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px;">STEM Mentorship Platform</h1>
        <p style="color: #b3e5fc; margin: 8px 0 0;">Connecting the next generation of scientists and engineers</p>
      </div>
      <div style="${bodyStyle}">
        <h2 style="color: #1a237e; margin-top: 0;">Welcome aboard, ${name}! 🎉</h2>
        <p>Great news — your account has been <strong>approved</strong> by our team.</p>
        <p>You now have full access to the STEM Mentorship Platform. Here's what you can do:</p>
        <ul>
          <li>Take the career quiz to discover your ideal STEM path</li>
          <li>Connect with an experienced mentor in your field of interest</li>
          <li>Complete learning modules and earn points</li>
          <li>Redeem points for exciting prizes</li>
          <li>Engage with the community in the posts forum</li>
        </ul>
        <p>
          <a href="${config.frontendUrl}/login"
             style="display: inline-block; background: #0288d1; color: #ffffff; padding: 14px 28px;
                    border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 8px;">
            Log In Now
          </a>
        </p>
        <p style="margin-top: 24px;">We're excited to have you join our community of future STEM leaders!</p>
        <p>Best regards,<br><strong>The STEM Mentorship Platform Team</strong></p>
      </div>
      <div style="${footerStyle}">
        <p>This email was sent to ${to}. If you did not register for an account, please ignore this email.</p>
        <p>&copy; ${new Date().getFullYear()} STEM Mentorship Platform. All rights reserved.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject: 'Your STEM Mentorship Platform account has been approved!',
    html,
  });
}

export async function sendDeclineEmail(
  to: string,
  name: string,
  reason: string
): Promise<void> {
  const html = `
    <div style="${baseStyle}">
      <div style="${headerStyle}">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px;">STEM Mentorship Platform</h1>
        <p style="color: #b3e5fc; margin: 8px 0 0;">Connecting the next generation of scientists and engineers</p>
      </div>
      <div style="${bodyStyle}">
        <h2 style="color: #1a237e; margin-top: 0;">Application Update for ${name}</h2>
        <p>Thank you for applying to the STEM Mentorship Platform.</p>
        <p>After careful review, we are unable to approve your application at this time.</p>
        ${reason ? `
        <div style="background: #fff3e0; border-left: 4px solid #ff9800; padding: 16px; border-radius: 4px; margin: 20px 0;">
          <strong>Reason provided:</strong>
          <p style="margin: 8px 0 0;">${reason}</p>
        </div>` : ''}
        <p>If you believe this decision was made in error, or if you would like to provide additional information, please don't hesitate to contact our support team.</p>
        <p>We encourage you to apply again in the future.</p>
        <p>Best regards,<br><strong>The STEM Mentorship Platform Team</strong></p>
      </div>
      <div style="${footerStyle}">
        <p>This email was sent to ${to}. If you did not register for an account, please ignore this email.</p>
        <p>&copy; ${new Date().getFullYear()} STEM Mentorship Platform. All rights reserved.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: config.smtp.from,
    to,
    subject: 'Update on your STEM Mentorship Platform application',
    html,
  });
}
