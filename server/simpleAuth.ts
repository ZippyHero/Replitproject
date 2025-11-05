// Simple session-based authentication for development
import { RequestHandler } from 'express';

export interface SimpleUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userTypes: Array<'artist' | 'client' | 'employer'>;
  role: 'user' | 'admin' | 'moderator';
  isVerified: boolean;
}

// Demo users for immediate login
export const demoUsers: { [key: string]: SimpleUser } = {
  client: {
    id: 'demo-client',
    email: 'client@artconnect.com',
    firstName: 'Demo',
    lastName: 'Client',
    userTypes: ['client'],
    role: 'user',
    isVerified: true
  },
  artist: {
    id: 'demo-artist', 
    email: 'artist@artconnect.com',
    firstName: 'Demo',
    lastName: 'Artist',
    userTypes: ['artist'],
    role: 'user',
    isVerified: true
  },
  admin: {
    id: 'demo-admin',
    email: 'admin@artconnect.com', 
    firstName: 'Admin',
    lastName: 'User',
    userTypes: ['employer'],
    role: 'admin',
    isVerified: true
  },
  john: {
    id: 'd65403b1-09cf-4d03-8e1a-895417a08ceb',
    email: 'John.Doe@hotmail.com',
    firstName: 'John',
    lastName: 'Doe',
    userTypes: ['client'],
    role: 'user',
    isVerified: true
  }
};

export const simpleAuthCheck: RequestHandler = (req, res, next) => {
  const sessionUser = (req.session as any)?.user;
  if (!sessionUser) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

export const adminAuthCheck: RequestHandler = (req, res, next) => {
  const sessionUser = (req.session as any)?.user;
  if (!sessionUser || sessionUser.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};