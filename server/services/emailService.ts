import { Resend } from 'resend';
import { storage } from '../storage';
import type { User } from '@shared/schema';
import crypto from 'crypto';

const FROM_EMAIL = process.env.FROM_EMAIL || 'ArtConnect <noreply@buajittiassociates.com>';
const APP_NAME = 'ArtConnect';

// Secure unsubscribe token generation using HMAC
const UNSUBSCRIBE_SECRET = process.env.SESSION_SECRET || 'artconnect-fallback-secret';

export function generateUnsubscribeToken(userId: string): string {
  // Token format: userId:timestamp:signature
  const timestamp = Date.now().toString();
  const data = `${userId}:${timestamp}`;
  const signature = crypto.createHmac('sha256', UNSUBSCRIBE_SECRET).update(data).digest('hex');
  // Encode as base64 for URL-safe transport
  return Buffer.from(`${data}:${signature}`).toString('base64url');
}

export function validateUnsubscribeToken(token: string): { valid: boolean; userId?: string } {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [userId, timestampStr, signature] = decoded.split(':');
    
    if (!userId || !timestampStr || !signature) {
      return { valid: false };
    }
    
    // Verify signature
    const data = `${userId}:${timestampStr}`;
    const expectedSignature = crypto.createHmac('sha256', UNSUBSCRIBE_SECRET).update(data).digest('hex');
    
    if (signature !== expectedSignature) {
      return { valid: false };
    }
    
    // Check if token is expired (7 days)
    const timestamp = parseInt(timestampStr, 10);
    const expiryMs = 7 * 24 * 60 * 60 * 1000; // 7 days
    if (Date.now() - timestamp > expiryMs) {
      return { valid: false };
    }
    
    return { valid: true, userId };
  } catch {
    return { valid: false };
  }
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY is not configured - email sending is disabled');
    return null;
  }
  return new Resend(apiKey);
}

function getBaseUrl(): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL;
  }
  if (process.env.REPLIT_DEPLOYMENT_URL) {
    return process.env.REPLIT_DEPLOYMENT_URL;
  }
  if (process.env.REPLIT_DOMAINS) {
    const domains = process.env.REPLIT_DOMAINS.split(',');
    const primaryDomain = domains.find(d => d.endsWith('.replit.app')) || domains[0];
    if (primaryDomain) {
      return `https://${primaryDomain}`;
    }
  }
  if (process.env.REPLIT_DEV_DOMAIN) {
    return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  }
  return 'http://localhost:5000';
}

export async function sendVerificationEmail(
  to: string,
  firstName: string,
  verificationToken: string
): Promise<{ success: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return { success: false, error: 'Email service not configured' };
  }

  const baseUrl = getBaseUrl();
  const verificationUrl = `${baseUrl}/verify-email?token=${verificationToken}`;
  console.log('[Email Service] Sending verification email to:', to);
  console.log('[Email Service] Base URL:', baseUrl);
  console.log('[Email Service] Verification URL:', verificationUrl);

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `Verify your ${APP_NAME} account`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; font-size: 28px; margin: 0;">${APP_NAME}</h1>
              <p style="color: #6b7280; margin-top: 5px;">Creative Industry Jobs & Learning Hub</p>
            </div>
            
            <h2 style="color: #1f2937; font-size: 24px; margin-bottom: 16px;">Welcome, ${firstName}!</h2>
            
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
              Thanks for signing up for ${APP_NAME}. Please verify your email address to complete your registration and start exploring creative opportunities.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                <tr>
                  <td align="center" bgcolor="#2563eb" style="border-radius: 8px;">
                    <a href="${verificationUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 16px; color: #ffffff; text-decoration: none; font-weight: 600; border-radius: 8px;">Verify Email Address</a>
                  </td>
                </tr>
              </table>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              If the button doesn't work, copy and paste this link into your browser:
              <br>
              <a href="${verificationUrl}" style="color: #2563eb; word-break: break-all;">${verificationUrl}</a>
            </p>
            
            <p style="color: #9ca3af; font-size: 14px; margin-top: 24px;">
              This verification link expires in 24 hours.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
            
            <p style="color: #9ca3af; font-size: 12px; text-align: center;">
              If you didn't create an account with ${APP_NAME}, you can safely ignore this email.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send email' };
  }
}

export async function sendPasswordResetEmail(
  to: string,
  firstName: string,
  resetToken: string
): Promise<{ success: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return { success: false, error: 'Email service not configured' };
  }

  const baseUrl = getBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `Reset your ${APP_NAME} password`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; font-size: 28px; margin: 0;">${APP_NAME}</h1>
            </div>
            
            <h2 style="color: #1f2937; font-size: 24px; margin-bottom: 16px;">Password Reset Request</h2>
            
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
              Hi ${firstName}, we received a request to reset your password. Click the button below to create a new password.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" 
                 style="display: inline-block; background-color: #2563eb; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Reset Password
              </a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">
              Or copy and paste this link into your browser:
            </p>
            <p style="color: #2563eb; font-size: 14px; word-break: break-all;">
              <a href="${resetUrl}" style="color: #2563eb;">${resetUrl}</a>
            </p>
            
            <p style="color: #9ca3af; font-size: 14px; margin-top: 24px;">
              This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error (password reset):', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Password reset email error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send email' };
  }
}

export async function sendEmailChangeVerification(
  to: string,
  firstName: string,
  changeToken: string,
  newEmail: string
): Promise<{ success: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return { success: false, error: 'Email service not configured' };
  }

  const baseUrl = getBaseUrl();
  const confirmUrl = `${baseUrl}/confirm-email-change?token=${changeToken}`;

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `Confirm your ${APP_NAME} email change`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; font-size: 28px; margin: 0;">${APP_NAME}</h1>
            </div>
            
            <h2 style="color: #1f2937; font-size: 24px; margin-bottom: 16px;">Email Change Request</h2>
            
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
              Hi ${firstName}, we received a request to change your email address to <strong>${newEmail}</strong>. Click the button below to confirm this change.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${confirmUrl}" 
                 style="display: inline-block; background-color: #2563eb; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Confirm Email Change
              </a>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">
              Or copy and paste this link into your browser:
            </p>
            <p style="color: #2563eb; font-size: 14px; word-break: break-all;">
              <a href="${confirmUrl}" style="color: #2563eb;">${confirmUrl}</a>
            </p>
            
            <p style="color: #9ca3af; font-size: 14px; margin-top: 24px;">
              This link expires in 1 hour. If you didn't request this change, you can safely ignore this email and your email will remain unchanged.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send email' };
  }
}

// Notification email functions

function getEmailHeader(): string {
  return `
    <div style="background-color: #10B981; padding: 20px; text-align: center;">
      <h1 style="color: white; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        ${APP_NAME}
      </h1>
      <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">
        Find Jobs. Learn Skills. Build Your Creative Career.
      </p>
    </div>
  `;
}

function getEmailFooter(userId: string): string {
  const baseUrl = getBaseUrl();
  const unsubscribeToken = generateUnsubscribeToken(userId);
  return `
    <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
      <p style="color: #64748b; font-size: 12px; margin: 0 0 10px 0;">
        You received this email because you have notifications enabled on ${APP_NAME}.
      </p>
      <p style="color: #64748b; font-size: 12px; margin: 0;">
        <a href="${baseUrl}/settings/notifications" style="color: #10B981; text-decoration: none;">
          Manage your email preferences
        </a>
        &nbsp;|&nbsp;
        <a href="${baseUrl}/api/unsubscribe?token=${unsubscribeToken}" style="color: #10B981; text-decoration: none;">
          Unsubscribe
        </a>
      </p>
    </div>
  `;
}

function wrapNotificationContent(content: string, userId: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f1f5f9;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white;">
        ${getEmailHeader()}
        <div style="padding: 30px;">
          ${content}
        </div>
        ${getEmailFooter(userId)}
      </div>
    </body>
    </html>
  `;
}

export async function sendNewMessageNotification(
  recipientUser: User,
  senderName: string,
  messagePreview: string,
  conversationId: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.newMessages) {
    return { success: false, error: 'Notifications disabled' };
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">New Message from ${senderName}</h2>
    <div style="background-color: #f8fafc; border-left: 4px solid #10B981; padding: 15px; margin-bottom: 20px;">
      <p style="color: #475569; margin: 0; font-style: italic;">"${messagePreview.substring(0, 200)}${messagePreview.length > 200 ? '...' : ''}"</p>
    </div>
    <a href="${baseUrl}/messages/${conversationId}" 
       style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
      View Message
    </a>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `New message from ${senderName} on ${APP_NAME}`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}

export async function sendJobAlertNotification(
  recipientUser: User,
  jobTitle: string,
  companyName: string,
  jobId: string,
  category: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.jobAlerts) {
    return { success: false, error: 'Notifications disabled' };
  }

  if (prefs.jobAlertCategories && prefs.jobAlertCategories.length > 0) {
    if (!prefs.jobAlertCategories.includes(category)) {
      return { success: false, error: 'Category not in preferences' };
    }
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">New Job Opportunity</h2>
    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #1e293b; margin: 0 0 10px 0;">${jobTitle}</h3>
      <p style="color: #64748b; margin: 0 0 5px 0;">
        <strong>Company:</strong> ${companyName}
      </p>
      <p style="color: #64748b; margin: 0;">
        <strong>Category:</strong> ${category}
      </p>
    </div>
    <a href="${baseUrl}/opportunities?job=${jobId}" 
       style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
      View Job
    </a>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `New job opportunity: ${jobTitle} at ${companyName}`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}

export async function sendApplicationUpdateNotification(
  recipientUser: User,
  jobTitle: string,
  companyName: string,
  status: string,
  applicationId: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.applicationUpdates) {
    return { success: false, error: 'Notifications disabled' };
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const statusColors: Record<string, string> = {
    pending: '#f59e0b',
    reviewed: '#3b82f6',
    shortlisted: '#8b5cf6',
    accepted: '#10B981',
    rejected: '#ef4444',
  };
  const statusColor = statusColors[status.toLowerCase()] || '#64748b';

  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">Application Update</h2>
    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #1e293b; margin: 0 0 10px 0;">${jobTitle}</h3>
      <p style="color: #64748b; margin: 0 0 15px 0;">at ${companyName}</p>
      <div style="display: inline-block; background-color: ${statusColor}; color: white; padding: 6px 12px; border-radius: 4px; font-size: 14px; font-weight: 500;">
        Status: ${status}
      </div>
    </div>
    <a href="${baseUrl}/my-applications" 
       style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
      View Application
    </a>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `Application update: ${status} - ${jobTitle}`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}

export async function sendCommissionUpdateNotification(
  recipientUser: User,
  commissionTitle: string,
  updateType: string,
  commissionId: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.commissionUpdates) {
    return { success: false, error: 'Notifications disabled' };
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">Commission Update</h2>
    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #1e293b; margin: 0 0 10px 0;">${commissionTitle}</h3>
      <p style="color: #64748b; margin: 0;">
        <strong>Update:</strong> ${updateType}
      </p>
    </div>
    <a href="${baseUrl}/commission" 
       style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
      View Commission
    </a>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `Commission update: ${commissionTitle}`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}

export async function sendForumReplyNotification(
  recipientUser: User,
  threadTitle: string,
  replierName: string,
  replyPreview: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.forumReplies) {
    return { success: false, error: 'Notifications disabled' };
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">New Reply to Your Forum Post</h2>
    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <p style="color: #64748b; margin: 0 0 10px 0;">
        <strong>${replierName}</strong> replied to your post:
      </p>
      <h3 style="color: #1e293b; margin: 0 0 15px 0;">"${threadTitle}"</h3>
      <div style="border-left: 4px solid #10B981; padding-left: 15px;">
        <p style="color: #475569; margin: 0; font-style: italic;">"${replyPreview.substring(0, 200)}${replyPreview.length > 200 ? '...' : ''}"</p>
      </div>
    </div>
    <a href="${baseUrl}/forum" 
       style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
      View Thread
    </a>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `${replierName} replied to your post: "${threadTitle}"`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}

export async function sendPlatformUpdateNotification(
  recipientUser: User,
  title: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  if (!recipientUser.email) return { success: false, error: 'No email address' };

  const prefs = await storage.getNotificationPreferences(recipientUser.id);
  if (!prefs?.emailsEnabled || !prefs?.platformNews) {
    return { success: false, error: 'Notifications disabled' };
  }

  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email service not configured' };

  const baseUrl = getBaseUrl();
  const content = `
    <h2 style="color: #1e293b; margin: 0 0 20px 0;">${title}</h2>
    <div style="color: #475569; line-height: 1.6;">
      ${message}
    </div>
    <div style="margin-top: 20px;">
      <a href="${baseUrl}" 
         style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
        Visit ${APP_NAME}
      </a>
    </div>
  `;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [recipientUser.email],
      subject: `${APP_NAME}: ${title}`,
      html: wrapNotificationContent(content, recipientUser.id),
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Failed to send' };
  }
}
