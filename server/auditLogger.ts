import { storage } from './storage';
import type { Request } from 'express';

export async function logAudit(
  req: Request,
  action: string,
  targetType?: string,
  targetId?: string,
  metadata?: Record<string, any>
) {
  try {
    const sessionUser = (req.session as any)?.user;
    const userId = sessionUser?.id || (req.user as any)?.claims?.sub;
    const userEmail = sessionUser?.email;
    
    await storage.createAuditLog({
      actorId: userId || null,
      actorEmail: userEmail || null,
      action,
      targetType: targetType || null,
      targetId: targetId || null,
      metadata: metadata || null,
      ipAddress: req.ip || req.headers['x-forwarded-for']?.toString() || null,
      userAgent: req.headers['user-agent'] || null,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
