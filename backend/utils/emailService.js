const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Project Management Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to Project Management Platform!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Project Management Platform!</h2>
          <p>Hi ${name},</p>
          <p>Thank you for joining our platform! You're now ready to start managing your projects and collaborating with your team.</p>
          <p>Here's what you can do:</p>
          <ul>
            <li>Create and manage projects</li>
            <li>Assign and track tasks</li>
            <li>Collaborate with team members</li>
            <li>Get real-time updates</li>
          </ul>
          <p>If you have any questions, feel free to reach out to our support team.</p>
          <p>Best regards,<br>The Project Management Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent successfully');
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

// Send task assignment notification
const sendTaskAssignmentEmail = async (email, assigneeName, taskTitle, projectTitle, assignerName) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Project Management Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `New Task Assigned: ${taskTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Task Assigned</h2>
          <p>Hi ${assigneeName},</p>
          <p><strong>${assignerName}</strong> has assigned you a new task:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #555;">${taskTitle}</h3>
            <p style="margin: 0; color: #666;">Project: ${projectTitle}</p>
          </div>
          <p>Please log in to your dashboard to view the task details and get started.</p>
          <p>Best regards,<br>The Project Management Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Task assignment email sent successfully');
  } catch (error) {
    console.error('Error sending task assignment email:', error);
    throw error;
  }
};

// Send project invitation email
const sendProjectInviteEmail = async (email, inviteeName, projectTitle, inviterName) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Project Management Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Project Invitation: ${projectTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Project Invitation</h2>
          <p>Hi ${inviteeName},</p>
          <p><strong>${inviterName}</strong> has invited you to join a project:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #555;">${projectTitle}</h3>
          </div>
          <p>Please log in to your account to accept or decline this invitation.</p>
          <p>Best regards,<br>The Project Management Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Project invitation email sent successfully');
  } catch (error) {
    console.error('Error sending project invitation email:', error);
    throw error;
  }
};

// Send deadline reminder email
const sendDeadlineReminderEmail = async (email, assigneeName, taskTitle, deadline, projectTitle) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Project Management Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Deadline Reminder: ${taskTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ff6b6b;">Deadline Reminder</h2>
          <p>Hi ${assigneeName},</p>
          <p>This is a friendly reminder that you have a task due soon:</p>
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <h3 style="margin: 0 0 10px 0; color: #856404;">${taskTitle}</h3>
            <p style="margin: 0; color: #856404;">Project: ${projectTitle}</p>
            <p style="margin: 0; color: #856404;"><strong>Deadline: ${new Date(deadline).toLocaleDateString()}</strong></p>
          </div>
          <p>Please make sure to complete this task before the deadline.</p>
          <p>Best regards,<br>The Project Management Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Deadline reminder email sent successfully');
  } catch (error) {
    console.error('Error sending deadline reminder email:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, name, resetToken) => {
  try {
    const transporter = createTransporter();
    
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"Project Management Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hi ${name},</p>
          <p>You requested a password reset for your account. Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
          </div>
          <p>If you didn't request this, please ignore this email. The link will expire in 1 hour.</p>
          <p>Best regards,<br>The Project Management Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent successfully');
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendTaskAssignmentEmail,
  sendProjectInviteEmail,
  sendDeadlineReminderEmail,
  sendPasswordResetEmail
};
