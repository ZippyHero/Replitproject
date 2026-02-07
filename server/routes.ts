import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { contentModerationService, type ModerationResult } from "./contentModeration";
import multer from "multer";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { demoUsers } from "./simpleAuth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import crypto from "crypto";
import { logAudit } from "./auditLogger";
import { db } from "./db";
import { users, portfolioFiles, forumPosts, jobs, applications, messages, paymentTransactions } from "@shared/schema";
import { sql as dsql } from "drizzle-orm";

// Admin middleware to check if user has admin or moderator role
const isAdminOrModerator: RequestHandler = async (req: any, res, next) => {
  try {
    // Check demo session user first
    const sessionUser = (req.session as any)?.user;
    if (sessionUser) {
      if (sessionUser.role === 'admin' || sessionUser.role === 'moderator') {
        return next();
      } else {
        return res.status(403).json({ message: "Insufficient permissions - Admin access required" });
      }
    }

    // Fallback to OIDC authentication
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    next();
  } catch (error) {
    // Log admin permission check error for debugging
    console.error("Error checking admin permissions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
import { 
  insertArtistProfileSchema,
  insertPortfolioItemSchema,
  insertJobSchema,
  insertApplicationSchema,
  insertCommissionSchema,
  insertMessageSchema,
  insertForumPostSchema,
  insertForumCommentSchema,
  updatePortfolioFileSchema,
  metadataSchemaByCategory,
  insertPageContentSchema
} from "@shared/schema";

import path from 'path';
import express from 'express';

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images, videos, audio, and documents
    const allowedExtensions = /jpeg|jpg|png|gif|webp|bmp|tiff|mp4|webm|ogg|avi|mov|wmv|flv|mkv|mp3|wav|aac|flac|wma|m4a|pdf|txt|doc|docx|xls|xlsx|ppt|pptx/;
    const allowedMimeTypes = [
      // Images
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff',
      // Videos  
      'video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime', 'video/x-msvideo', 'video/x-ms-wmv', 'video/x-flv', 'video/x-matroska',
      // Audio
      'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac', 'audio/x-ms-wma', 'audio/mp4', 'audio/mpeg',
      // Documents
      'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    
    const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedMimeTypes.includes(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error(`File type not supported. Allowed: images, videos, audio, documents. Your file: ${file.mimetype}`));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // In-memory rate limiter
  const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
  const rateLimit = (maxRequests: number, windowMs: number): RequestHandler => {
    return (req, res, next) => {
      const ip = req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown';
      const key = `${ip}:${req.path}`;
      const now = Date.now();
      const entry = rateLimitMap.get(key);
      if (!entry || now > entry.resetAt) {
        rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }
      if (entry.count >= maxRequests) {
        return res.status(429).json({ message: 'Too many requests. Please try again later.' });
      }
      entry.count++;
      return next();
    };
  };
  const authRateLimit = rateLimit(10, 60 * 1000);
  
  const checkBanMiddleware: RequestHandler = async (req, res, next) => {
    try {
      const sessionUser = (req.session as any)?.user;
      const oidcUser = (req.user as any)?.claims?.sub;
      const userId = sessionUser?.id || oidcUser;
      if (userId) {
        const activeBan = await storage.getActiveBan(userId);
        if (activeBan) {
          if (activeBan.banType === 'temporary' && activeBan.expiresAt && new Date(activeBan.expiresAt) < new Date()) {
            await storage.deactivateBan(activeBan.id);
            return next();
          }
          (req.session as any).user = null;
          return res.status(403).json({
            message: 'Your account has been suspended.',
            banType: activeBan.banType,
            reason: activeBan.reason,
            expiresAt: activeBan.expiresAt,
          });
        }
      }
      next();
    } catch {
      next();
    }
  };

  app.use('/api', (req, res, next) => {
    const publicPrefixes = ['/auth', '/gallery/public', '/jobs', '/commissions', '/learn', '/forum-posts', '/forum-categories', '/subscription/plans', '/landing'];
    if (publicPrefixes.some(p => req.path.startsWith(p))) {
      return next();
    }
    checkBanMiddleware(req, res, next);
  });

  // Serve profile images statically (these are generally public)
  app.use('/uploads/profiles', express.static(path.join(process.cwd(), 'uploads/profiles')));
  
  // NOTE: Portfolio files are served through secure authenticated routes below, not statically

  // Object storage routes for file uploads
  const {
    ObjectStorageService,
    ObjectNotFoundError,
  } = await import("./objectStorage");

  // The endpoint for serving private objects with ACL check
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    const userId = (req.user as any)?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: (await import("./objectAcl")).ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Secure portfolio file serving route - checks privacy settings and ownership
  app.get("/api/files/portfolio/:fileId", async (req, res) => {
    try {
      const { fileId } = req.params;
      
      // Get file info from database
      const portfolioFile = await storage.getPortfolioFile(fileId);
      if (!portfolioFile) {
        return res.status(404).json({ message: "File not found" });
      }

      // Check if file is public
      if (portfolioFile.isPublic) {
        // File is public, serve it
        const filePath = path.resolve(process.cwd(), portfolioFile.fileUrl.replace(/^\//, ''));
        return res.sendFile(filePath);
      }

      // File is private, check authentication and ownership
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Authentication required for private files" });
      }

      // Get the portfolio to check ownership
      const portfolio = await storage.getPortfolio(portfolioFile.portfolioId);
      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }

      // Check if current user owns the portfolio
      if (portfolio.userId !== currentUserId) {
        return res.status(403).json({ message: "Access denied - you don't own this file" });
      }

      // User owns the file, serve it - portfolioFile is guaranteed to be defined here
      const filePath = path.resolve(process.cwd(), portfolioFile.fileUrl.replace(/^\//, ''));
      
      // Check if file exists before serving
      const fs = await import('fs');
      try {
        await fs.promises.access(filePath);
        res.sendFile(filePath);
      } catch (fileError) {
        console.error("File not found on disk:", filePath, fileError);
        res.status(404).json({ message: "File not found on server" });
      }
      
    } catch (error) {
      console.error("Error serving portfolio file:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update user roles endpoint
  app.patch("/api/user/role", isAuthenticated, async (req: any, res) => {
    try {
      const roleSchema = z.object({
        userTypes: z.array(z.enum(['artist', 'client', 'employer'])).min(1)
      });

      const { userTypes } = roleSchema.parse(req.body);
      
      // Get current user
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else {
        userId = req.user?.claims?.sub;
      }

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Check if this is a demo user (they don't exist in the database)
      const isDemoUser = userId.startsWith('demo-');
      
      if (isDemoUser) {
        // For demo users, just update the session
        const updatedDemoUser = { ...sessionUser, userTypes };
        (req.session as any).user = updatedDemoUser;
        
        return res.json({ 
          message: "Roles updated successfully", 
          user: {
            id: updatedDemoUser.id,
            email: updatedDemoUser.email,
            firstName: updatedDemoUser.firstName,
            lastName: updatedDemoUser.lastName,
            userTypes: updatedDemoUser.userTypes,
            role: updatedDemoUser.role
          }
        });
      }

      // For real users, update in database
      const updatedUser = await storage.updateUser(userId, { userTypes });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Update session if session-based auth
      if (sessionUser) {
        (req.session as any).user = { ...sessionUser, userTypes };
      }

      res.json({ 
        message: "Roles updated successfully", 
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          userTypes: updatedUser.userTypes,
          role: updatedUser.role
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/users/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      // Get current user
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else {
        currentUserId = req.user?.claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Only allow users to update their own profile
      if (currentUserId !== userId) {
        return res.status(403).json({ message: "Forbidden: Can only update your own profile" });
      }

      const userUpdateSchema = z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        profileImageUrl: z.string().optional(),
      });

      const updateData = userUpdateSchema.parse(req.body);
      
      // Update user in storage
      const updatedUser = await storage.updateUser(userId, updateData);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Update session if it's a demo user
      if (sessionUser && updateData.profileImageUrl) {
        (req.session as any).user = { ...sessionUser, profileImageUrl: updateData.profileImageUrl };
      }

      res.json({ 
        message: "Profile updated successfully", 
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          profileImageUrl: updatedUser.profileImageUrl,
          userTypes: updatedUser.userTypes,
          role: updatedUser.role
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Profile image specific multer config - only allow images
  const profileImageUpload = multer({
    dest: 'uploads/profiles/',
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit for profile images
    },
    fileFilter: (req, file, cb) => {
      // Only allow images for profile pictures
      const allowedMimeTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff'
      ];
      
      if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
      } else {
        cb(new Error(`Invalid file type for profile image. Only images are allowed. Your file: ${file.mimetype}`));
      }
    }
  });

  // Profile image upload endpoint
  app.post("/api/users/:userId/profile-image", isAuthenticated, profileImageUpload.single('profileImage'), async (req: any, res) => {
    try {
      const { userId } = req.params;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Get current user
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else {
        currentUserId = req.user?.claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Only allow users to update their own profile
      if (currentUserId !== userId) {
        return res.status(403).json({ message: "Forbidden: Can only update your own profile" });
      }

      // Store the file URL (in production, this would be uploaded to cloud storage)
      const profileImageUrl = `/uploads/profiles/${file.filename}`;
      
      // Update user profile image in storage
      const updatedUser = await storage.updateUser(userId, { profileImageUrl });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Update session if it's a demo user
      if (sessionUser) {
        (req.session as any).user = { ...sessionUser, profileImageUrl };
      }

      res.json({ 
        message: "Profile image updated successfully", 
        profileImageUrl,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          profileImageUrl: updatedUser.profileImageUrl,
          userTypes: updatedUser.userTypes,
          role: updatedUser.role
        }
      });
    } catch (error) {
      console.error("Error uploading profile image:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // The endpoint for getting the upload URL for an object entity
  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  // The endpoint for updating file metadata after upload
  app.put("/api/user-files", isAuthenticated, async (req, res) => {
    if (!req.body.fileURL) {
      return res.status(400).json({ error: "fileURL is required" });
    }

    const userId = (req.user as any)?.claims?.sub;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.fileURL,
        {
          owner: userId,
          visibility: "private", // User files are private by default
        },
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting file metadata:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Portfolio routes
  app.get('/api/portfolios', async (req, res) => {
    try {
      // Check demo user first
      const sessionUser = (req.session as any)?.user;
      let userId;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        userId = (req.user as any).claims.sub;
      } else {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const portfolios = await storage.getUserPortfolios(userId);
      res.json(portfolios);
    } catch (error) {
      console.error("Error fetching portfolios:", error);
      res.status(500).json({ message: "Failed to fetch portfolios" });
    }
  });

  // Get or create portfolio atomically
  app.get('/api/portfolios/current', async (req, res) => {
    try {
      // Check demo user first
      const sessionUser = (req.session as any)?.user;
      let userId;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        userId = (req.user as any).claims.sub;
      } else {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const portfolio = await storage.getOrCreateUserPortfolio(userId);
      res.json(portfolio);
    } catch (error) {
      console.error("Error getting or creating portfolio:", error);
      res.status(500).json({ message: "Failed to get or create portfolio" });
    }
  });

  app.post('/api/portfolios', async (req, res) => {
    try {
      // Check demo user first
      const sessionUser = (req.session as any)?.user;
      let userId;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        userId = (req.user as any).claims.sub;
      } else {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { name, description } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: "Portfolio name is required" });
      }

      const portfolio = await storage.createPortfolio({
        userId,
        name,
        description: description || "",
      });
      res.json(portfolio);
    } catch (error) {
      console.error("Error creating portfolio:", error);
      res.status(500).json({ message: "Failed to create portfolio" });
    }
  });

  app.put('/api/portfolios/:id', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { id } = req.params;
      const updates = req.body;
      
      const portfolio = await storage.updatePortfolio(id, userId, updates);
      res.json(portfolio);
    } catch (error) {
      console.error("Error updating portfolio:", error);
      res.status(500).json({ message: "Failed to update portfolio" });
    }
  });

  app.delete('/api/portfolios/:id', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { id } = req.params;
      
      await storage.deletePortfolio(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting portfolio:", error);
      res.status(500).json({ message: "Failed to delete portfolio" });
    }
  });

  app.get('/api/portfolios/:id/files', async (req, res) => {
    try {
      // Check demo user first
      const sessionUser = (req.session as any)?.user;
      
      if (!sessionUser && !(req.isAuthenticated && req.isAuthenticated() && req.user)) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const files = await storage.getPortfolioFiles(id);
      
      
      // Transform file URLs to use secure endpoints
      const filesWithSecureUrls = files.map(file => ({
        ...file,
        fileUrl: `/api/files/portfolio/${file.id}`
      }));
      
      // Prevent caching to ensure fresh data
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      
      res.json(filesWithSecureUrls);
    } catch (error) {
      console.error("Error fetching portfolio files:", error);
      res.status(500).json({ message: "Failed to fetch portfolio files" });
    }
  });

  // File upload with FormData for portfolios
  app.post('/api/portfolios/:id/files', upload.single('file'), isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const uploadedFile = req.file;
      
      if (!uploadedFile) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Get file metadata from form data
      const { title, description, category, isPublic } = req.body;
      const isPublicBool = isPublic === 'true' || isPublic === true;
      
      // Check subscription limits
      const sessionUser = (req.session as any)?.user;
      if (sessionUser) {
        // Get user's subscription tier
        const user = await storage.getUserByEmail(sessionUser.email);
        if (user) {
          // Import subscription config
          const { getArtworkLimit, getTotalArtworkLimit } = await import('@shared/subscriptions');
          const publicLimit = getArtworkLimit(user.subscriptionTier || 'free');
          const totalLimit = getTotalArtworkLimit(user.subscriptionTier || 'free');
          
          // Count current artwork
          const allFiles = await storage.getPortfolioFiles(id);
          const totalFilesCount = allFiles.length;
          const publicFilesCount = allFiles.filter(f => f.isPublic).length;
          
          // Check total artwork limit first
          if (totalFilesCount >= totalLimit) {
            return res.status(403).json({ 
              error: "Total artwork limit reached",
              message: `Your ${user.subscriptionTier || 'free'} plan allows ${totalLimit} total artworks. Upgrade to add more.`,
              currentCount: totalFilesCount,
              limit: totalLimit,
              tier: user.subscriptionTier || 'free'
            });
          }
          
          // Check public artwork limit if uploading as public
          if (isPublicBool && publicFilesCount >= publicLimit) {
            return res.status(403).json({ 
              error: "Public artwork limit reached",
              message: `Your ${user.subscriptionTier || 'free'} plan allows ${publicLimit} public artwork piece${publicLimit > 1 ? 's' : ''}. Upgrade or upload as private.`,
              currentCount: publicFilesCount,
              limit: publicLimit,
              tier: user.subscriptionTier || 'free'
            });
          }
        }
      }
      
      // Process image if it's an image file (embed metadata, create low-res version, apply watermark)
      let processedFileUrl = `/uploads/${uploadedFile.filename}`;
      const isImage = uploadedFile.mimetype.startsWith('image/');
      
      if (isImage) {
        try {
          const { embedMetadataOnly, createLowResVersion, addWatermark } = await import('./imageProcessor');
          const uploadPath = `uploads/${uploadedFile.filename}`;
          const publicPath = `uploads/${uploadedFile.filename}_public.jpg`;
          
          // Get user settings for watermarking
          const user = sessionUser ? await storage.getUserByEmail(sessionUser.email) : null;
          const enableWatermark = user?.enableWatermark ?? false;
          const watermarkPosition = (user?.watermarkPosition as 'bottom-right' | 'bottom-left' | 'center' | 'top-right') || 'bottom-right';
          
          // Get artist name for metadata
          const artistName = sessionUser?.firstName && sessionUser?.lastName 
            ? `${sessionUser.firstName} ${sessionUser.lastName}` 
            : sessionUser?.username || 'ArtConnect Artist';
          
          const watermarkText = user?.watermarkText || artistName;
          
          // Create a low-res public version with embedded metadata
          await createLowResVersion(uploadPath, publicPath, 1200, 85);
          
          // Apply watermark if enabled
          if (enableWatermark) {
            await addWatermark(publicPath, publicPath, watermarkText, watermarkPosition);
          }
          
          // Embed protective metadata
          await embedMetadataOnly(publicPath, publicPath, {
            artistName,
            websiteUrl: 'https://artconnect.replit.app',
            copyrightNotice: 'All Rights Reserved. AI training prohibited.',
          });
          
          processedFileUrl = `/uploads/${uploadedFile.filename}_public.jpg`;
        } catch (processingError) {
          console.error('Image processing error (continuing with original):', processingError);
          // Continue with original file if processing fails
        }
      }
      
      // Create file record in database
      const file = await storage.addPortfolioFile({
        portfolioId: id,
        fileName: uploadedFile.originalname,
        fileUrl: processedFileUrl,
        fileType: uploadedFile.mimetype,
        fileSize: uploadedFile.size,
        title: title || uploadedFile.originalname,
        description: description || '',
        category: category || 'digital_art', // Default to digital_art instead of image
        isPublic: isPublicBool
      });
      
      // Return the file with secure URL for API consumers
      const fileWithSecureUrl = {
        ...file,
        fileUrl: `/api/files/portfolio/${file.id}` // Use secure endpoint for client access
      };
      
      res.json(fileWithSecureUrl);
    } catch (error) {
      console.error("Error uploading portfolio file:", error);
      res.status(500).json({ message: "Failed to upload portfolio file" });
    }
  });

  // Original metadata-only endpoint (for compatibility)
  app.post('/api/portfolios/:id/files/metadata', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { fileName, fileUrl, fileType, fileSize } = req.body;
      
      if (!fileName || !fileUrl || !fileType) {
        return res.status(400).json({ error: "fileName, fileUrl, and fileType are required" });
      }

      const file = await storage.addPortfolioFile({
        portfolioId: id,
        fileName,
        fileUrl,
        fileType,
        fileSize: fileSize || 0,
        category: req.body.category || 'image',
        description: req.body.description,
        duration: req.body.duration,
        thumbnailUrl: req.body.thumbnailUrl,
      });
      res.json(file);
    } catch (error) {
      console.error("Error adding portfolio file:", error);
      res.status(500).json({ message: "Failed to add portfolio file" });
    }
  });

  // Update portfolio file metadata
  app.patch('/api/portfolios/:portfolioId/files/:fileId', isAuthenticated, async (req, res) => {
    try {
      const { portfolioId, fileId } = req.params;
      const updates = req.body;
      
      // If toggling to public, check subscription limits
      if (updates.isPublic === true) {
        const sessionUser = (req.session as any)?.user;
        if (sessionUser) {
          const user = await storage.getUserByEmail(sessionUser.email);
          if (user) {
            // Get current file to check if it was private before
            const currentFile = await storage.getPortfolioFiles(portfolioId);
            const targetFile = currentFile.find(f => f.id === fileId);
            
            // Only check limits if changing from private to public
            if (targetFile && !targetFile.isPublic) {
              const { getArtworkLimit } = await import('@shared/subscriptions');
              const limit = getArtworkLimit(user.subscriptionTier || 'free');
              
              const publicFilesCount = currentFile.filter(f => f.isPublic).length;
              
              if (publicFilesCount >= limit) {
                return res.status(403).json({ 
                  error: "Artwork limit reached",
                  message: `Your ${user.subscriptionTier || 'free'} plan allows ${limit} public artwork piece${limit > 1 ? 's' : ''}. Upgrade to add more.`,
                  currentCount: publicFilesCount,
                  limit: limit,
                  tier: user.subscriptionTier || 'free'
                });
              }
            }
          }
        }
      }
      
      const updatedFile = await storage.updatePortfolioFile(fileId, portfolioId, updates);
      res.json(updatedFile);
    } catch (error) {
      console.error("Error updating portfolio file:", error);
      res.status(500).json({ message: "Failed to update portfolio file" });
    }
  });

  // Mark artwork as sold/not sold
  app.patch('/api/portfolio-files/:fileId/sold', isAuthenticated, async (req, res) => {
    try {
      const { fileId } = req.params;
      const { isSold } = req.body;
      
      // Validate request body
      const soldSchema = z.object({
        isSold: z.boolean()
      });
      
      const validation = soldSchema.safeParse({ isSold });
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request body. isSold must be a boolean." });
      }

      // Get current user ID
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const updatedFile = await storage.markPortfolioFileAsSold(fileId, currentUserId, isSold);
      
      if (!updatedFile) {
        return res.status(404).json({ message: "File not found or you don't have permission to modify it" });
      }
      
      res.json(updatedFile);
    } catch (error) {
      console.error("Error updating sold status:", error);
      res.status(500).json({ message: "Failed to update sold status" });
    }
  });

  // Reserve artwork when added to cart
  app.post('/api/portfolio-files/:fileId/reserve', isAuthenticated, async (req, res) => {
    try {
      const { fileId } = req.params;
      
      // Get current user ID
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const result = await storage.reservePortfolioFile(fileId, currentUserId);
      
      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }
      
      res.json(result.file);
    } catch (error) {
      console.error("Error reserving artwork:", error);
      res.status(500).json({ message: "Failed to reserve artwork" });
    }
  });

  // Unreserve artwork when removed from cart
  app.delete('/api/portfolio-files/:fileId/reserve', isAuthenticated, async (req, res) => {
    try {
      const { fileId } = req.params;
      
      // Get current user ID
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const result = await storage.unreservePortfolioFile(fileId, currentUserId);
      
      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unreserving artwork:", error);
      res.status(500).json({ message: "Failed to unreserve artwork" });
    }
  });

  // Update portfolio file metadata (title, description, category-specific metadata)
  app.patch('/api/portfolio-files/:fileId', isAuthenticated, async (req, res) => {
    try {
      const { fileId } = req.params;
      const { title, description, price, metadata } = req.body;
      
      // Use the already imported validation schemas
      
      // Validate basic request body structure
      const validation = updatePortfolioFileSchema.safeParse({ title, description, price, metadata });
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request body", 
          errors: validation.error.errors 
        });
      }

      // Get current user ID
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      if (!currentUserId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Get the current file to check ownership and get category for metadata validation
      const currentFile = await storage.getPortfolioFile(fileId);
      if (!currentFile) {
        return res.status(404).json({ message: "File not found" });
      }

      // Verify ownership by checking the portfolio ownership
      const portfolio = await storage.getPortfolio(currentFile.portfolioId);
      if (!portfolio || portfolio.userId !== currentUserId) {
        return res.status(403).json({ message: "You don't have permission to modify this file" });
      }

      // If metadata is provided, validate it against the category-specific schema
      if (metadata && currentFile.category) {
        const categorySchema = metadataSchemaByCategory[currentFile.category as keyof typeof metadataSchemaByCategory];
        if (categorySchema) {
          const metadataValidation = categorySchema.safeParse(metadata);
          if (!metadataValidation.success) {
            return res.status(400).json({ 
              message: `Invalid metadata for category '${currentFile.category}'`, 
              errors: metadataValidation.error.errors 
            });
          }
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      // Handle price: empty string should be treated as null/undefined
      if (price !== undefined && price !== '' && price !== null) {
        updateData.price = price;
      } else if (price === '' || price === null) {
        updateData.price = null; // Explicitly set to null for database
      }
      if (metadata !== undefined) updateData.metadata = metadata;

      // Update the file
      const updatedFile = await storage.updatePortfolioFile(fileId, currentFile.portfolioId, updateData);
      
      res.json(updatedFile);
    } catch (error) {
      console.error("Error updating portfolio file metadata:", error);
      res.status(500).json({ message: "Failed to update file metadata" });
    }
  });

  app.delete('/api/portfolios/:portfolioId/files/:fileId', isAuthenticated, async (req, res) => {
    try {
      const { portfolioId, fileId } = req.params;
      
      await storage.deletePortfolioFile(fileId, portfolioId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting portfolio file:", error);
      res.status(500).json({ message: "Failed to delete portfolio file" });
    }
  });

  // User documents routes (resumes and cover letters)
  app.get("/api/user-documents", async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;
      const { type } = req.query;
      
      const documents = await storage.getUserDocuments(userId, type as string);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching user documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/user-documents", async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;
      const documentData = {
        ...req.body,
        userId,
      };

      const newDocument = await storage.addUserDocument(documentData);
      res.json(newDocument);
    } catch (error) {
      console.error("Error adding user document:", error);
      res.status(500).json({ error: "Failed to add document" });
    }
  });

  app.put("/api/user-documents/:documentId/activate", async (req, res) => {
    try {
      const { documentId } = req.params;
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;

      const document = await storage.getUserDocument(documentId);
      if (!document || document.userId !== userId) {
        return res.status(404).json({ error: "Document not found" });
      }

      await storage.setActiveDocument(documentId, userId, document.documentType);
      res.json({ success: true });
    } catch (error) {
      console.error("Error activating document:", error);
      res.status(500).json({ error: "Failed to activate document" });
    }
  });

  app.delete("/api/user-documents/:documentId", async (req, res) => {
    try {
      const { documentId } = req.params;
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;

      const document = await storage.getUserDocument(documentId);
      if (!document || document.userId !== userId) {
        return res.status(404).json({ error: "Document not found" });
      }

      await storage.deleteUserDocument(documentId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting user document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Public Gallery Route
  app.get('/api/gallery/public', async (req, res) => {
    try {
      const { category, search, sortBy, limit, artistId } = req.query;
      const limitNumber = limit ? parseInt(limit as string) : 50;
      
      
      const publicFiles = await storage.getPublicPortfolioFiles(
        category as string,
        search as string,
        sortBy as string,
        limitNumber,
        artistId as string
      );

      // Transform the data to match frontend interface
      const transformedFiles = publicFiles.map((file: any) => ({
        id: file.id,
        fileName: file.fileName,
        fileUrl: `/api/files/portfolio/${file.id}`, // Use secure endpoint
        fileType: file.fileType,
        fileSize: file.fileSize || 0,
        duration: file.duration,
        category: file.category || 'uncategorized',
        title: file.title || file.fileName,
        description: file.description || '',
        metadata: file.metadata || {},
        price: file.price || null,
        artistName: file.artistName || 'Unknown Artist',
        artistId: file.artistId,
        uploadedAt: file.uploadedAt?.toISOString() || new Date().toISOString(),
        isSold: file.isSold || false,
        views: file.views || 0,
        likes: file.likes || 0
      }));


      res.json(transformedFiles);
    } catch (error) {
      console.error('Error fetching public gallery files:', error);
      res.status(500).json({ message: 'Failed to fetch public gallery files' });
    }
  });

  // Validation schemas for signup and login
  const signupSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    userTypes: z.array(z.enum(['artist', 'client', 'employer'])).min(1, 'Please select at least one role'),
    agreedToTerms: z.literal(true, { errorMap: () => ({ message: 'You must agree to the Terms of Service' }) }),
    agreedToPrivacy: z.literal(true, { errorMap: () => ({ message: 'You must agree to the Privacy Policy' }) }),
    confirmedAge: z.literal(true, { errorMap: () => ({ message: 'You must confirm you are at least 13 years old' }) }),
  });

  const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  });

  // User signup route
  app.post('/api/signup', authRateLimit, async (req, res) => {
    try {
      const validatedData = signupSchema.parse(req.body);
      const { email, password, firstName, lastName, userTypes } = validatedData;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Generate verification token
      const verificationToken = crypto.randomUUID();
      const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Create user (inactive until verified)
      const user = await storage.upsertUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        userTypes,
        role: 'user',
        isVerified: false,
        isActive: false, // Require verification before activation
        verificationToken,
        verificationTokenExpiry
      });

      // Set session (same as demo login)
      (req.session as any).user = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userTypes: user.userTypes,
        role: user.role,
        isVerified: user.isVerified
      };

      logAudit(req, 'user.signup', 'user', user.id);

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';
      try {
        await storage.recordConsent({
          userId: user.id,
          policyType: 'terms_of_service',
          policyVersion: '1.0',
          ipAddress,
          userAgent,
        });
        await storage.recordConsent({
          userId: user.id,
          policyType: 'privacy_policy',
          policyVersion: '1.0',
          ipAddress,
          userAgent,
        });
        await storage.recordConsent({
          userId: user.id,
          policyType: 'age_verification',
          policyVersion: '1.0',
          ipAddress,
          userAgent,
        });
      } catch (consentError) {
        console.error('Failed to record consent during signup:', consentError);
      }

      res.status(201).json({ 
        message: 'Account created successfully! Please check your email to verify your account before signing in.',
        requiresVerification: true,
        verificationUrl: `/verify-email?token=${verificationToken}`,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          userTypes: user.userTypes,
          role: user.role,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
      }
      console.error('Signup error:', error);
      res.status(500).json({ message: 'Failed to create account' });
    }
  });

  // User login route
  app.post('/api/login', authRateLimit, async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const { email, password } = validatedData;

      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user || !user.password) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Check if user is verified and active
      if (!user.isVerified || !user.isActive) {
        return res.status(401).json({ 
          message: 'Please verify your email address before signing in. Check your email for a verification link.',
          requiresVerification: true
        });
      }

      // Set session
      (req.session as any).user = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userTypes: user.userTypes,
        role: user.role,
        isVerified: user.isVerified
      };

      await storage.updateUser(user.id, {
        lastLoginAt: new Date(),
        loginCount: (user.loginCount || 0) + 1,
      });
      logAudit(req, 'user.login', 'user', user.id);

      res.json({ 
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          userTypes: user.userTypes,
          role: user.role,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
      }
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  });

  // Email verification route
  app.get('/api/verify-email', async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ message: 'Invalid verification token' });
      }

      // Find user by verification token
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired verification token' });
      }

      // Check if token is expired
      if (user.verificationTokenExpiry && new Date() > user.verificationTokenExpiry) {
        return res.status(400).json({ message: 'Verification token has expired. Please request a new verification email.' });
      }

      // Update user to verified and active
      await storage.updateUser(user.id, {
        isVerified: true,
        isActive: true,
        verificationToken: null,
        verificationTokenExpiry: null
      });

      res.json({ 
        message: 'Email verified successfully! You can now sign in to your account.',
        success: true
      });
    } catch (error) {
      console.error('Email verification error:', error);
      res.status(500).json({ message: 'Failed to verify email' });
    }
  });

  // Cleanup endpoint to delete old unverified users
  app.delete('/api/cleanup/unverified-users', isAdminOrModerator, async (req, res) => {
    try {
      const { olderThanDays = 7 } = req.query;
      const cutoffDate = new Date(Date.now() - (Number(olderThanDays) * 24 * 60 * 60 * 1000));
      
      const deletedUsers = await storage.deleteUnverifiedUsers(cutoffDate);
      
      res.json({ 
        message: `Successfully deleted ${deletedUsers.length} unverified users older than ${olderThanDays} days`,
        deletedCount: deletedUsers.length,
        deletedUserIds: deletedUsers.map(u => u.id)
      });
    } catch (error) {
      console.error('Cleanup error:', error);
      res.status(500).json({ message: 'Failed to cleanup unverified users' });
    }
  });

  // Get list of unverified users (for admin review)
  app.get('/api/admin/unverified-users', isAdminOrModerator, async (req, res) => {
    try {
      const { olderThanDays = 1 } = req.query;
      const cutoffDate = new Date(Date.now() - (Number(olderThanDays) * 24 * 60 * 60 * 1000));
      
      const unverifiedUsers = await storage.getUnverifiedUsers(cutoffDate);
      
      res.json({
        users: unverifiedUsers.map(user => ({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          createdAt: user.createdAt,
          daysSinceCreated: user.createdAt ? Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (24 * 60 * 60 * 1000)) : 0
        })),
        totalCount: unverifiedUsers.length
      });
    } catch (error) {
      console.error('Error fetching unverified users:', error);
      res.status(500).json({ message: 'Failed to fetch unverified users' });
    }
  });

  // Delete specific user by email (admin only)
  app.delete('/api/admin/user/:email', isAdminOrModerator, async (req, res) => {
    try {
      const { email } = req.params;
      
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      const deletedUser = await storage.deleteUserByEmail(email);
      
      if (!deletedUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ 
        message: `Successfully deleted user: ${deletedUser.email}`,
        deletedUser: {
          id: deletedUser.id,
          email: deletedUser.email,
          firstName: deletedUser.firstName,
          lastName: deletedUser.lastName,
          isVerified: deletedUser.isVerified
        }
      });
    } catch (error) {
      console.error('User deletion error:', error);
      res.status(500).json({ message: 'Failed to delete user' });
    }
  });

  // Admin Stats endpoint
  app.get('/api/admin/stats', isAdminOrModerator, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      res.status(500).json({ message: 'Failed to fetch stats' });
    }
  });

  // Get all users (admin only)
  app.get('/api/admin/users', isAdminOrModerator, async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers.map(user => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        userTypes: user.userTypes,
        isVerified: user.isVerified,
        isActive: user.isActive,
        subscriptionTier: user.subscriptionTier,
        createdAt: user.createdAt
      })));
    } catch (error) {
      console.error('Error fetching all users:', error);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  // Update user (admin only)
  app.patch('/api/admin/users/:id', isAdminOrModerator, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // Prevent self-demotion from admin
      const sessionUser = (req.session as any)?.user;
      if (sessionUser?.id === id && updates.role && updates.role !== 'admin') {
        return res.status(400).json({ message: 'Cannot remove your own admin privileges' });
      }
      
      const updatedUser = await storage.adminUpdateUser(id, updates);
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json({
        message: 'User updated successfully',
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          role: updatedUser.role,
          userTypes: updatedUser.userTypes,
          isVerified: updatedUser.isVerified,
          isActive: updatedUser.isActive
        }
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ message: 'Failed to update user' });
    }
  });

  // Delete user by ID (admin only)
  app.delete('/api/admin/users/:id', isAdminOrModerator, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Prevent self-deletion
      const sessionUser = (req.session as any)?.user;
      if (sessionUser?.id === id) {
        return res.status(400).json({ message: 'Cannot delete your own account' });
      }
      
      const deletedUser = await storage.adminDeleteUser(id);
      if (!deletedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json({
        message: 'User deleted successfully',
        deletedUser: {
          id: deletedUser.id,
          email: deletedUser.email
        }
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: 'Failed to delete user' });
    }
  });

  // Database status endpoint (admin only)
  app.get('/api/admin/db-status', isAdminOrModerator, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json({
        status: 'healthy',
        connected: true,
        tables: {
          users: stats.users,
          portfolios: stats.portfolios,
          portfolioFiles: stats.files,
          jobs: stats.jobs,
          commissions: stats.commissions,
          forumPosts: stats.forumPosts
        },
        lastChecked: new Date().toISOString()
      });
    } catch (error) {
      res.json({
        status: 'error',
        connected: false,
        error: 'Database connection failed',
        lastChecked: new Date().toISOString()
      });
    }
  });

  if (process.env.NODE_ENV === 'development') {
    app.post('/api/demo-login', async (req, res) => {
      try {
        const { userType = 'client', userKey } = req.body;
        
        let demoUser;
        
        if (userKey && demoUsers[userKey]) {
          demoUser = demoUsers[userKey];
        } else {
          demoUser = {
            id: `demo-${userType}`,
            email: `${userType}@artconnect.com`,
            firstName: 'Demo',
            lastName: userType.charAt(0).toUpperCase() + userType.slice(1),
            userTypes: [userType],
            role: userType === 'admin' ? 'admin' : 'user',
            isVerified: true,
          };
        }
        
        await storage.upsertUser({
          id: demoUser.id,
          email: demoUser.email,
          firstName: demoUser.firstName,
          lastName: demoUser.lastName,
          userTypes: demoUser.userTypes,
          role: demoUser.role,
          isVerified: demoUser.isVerified
        });
        
        (req.session as any).user = demoUser;
        res.json({ user: demoUser });
      } catch (error) {
        console.error('Demo login error:', error);
        res.status(500).json({ message: 'Demo login failed' });
      }
    });

    app.post('/api/create-admin', async (req, res) => {
      try {
        let existingUser = await storage.getUserByEmail('admin@artconnect.com');
        
        if (existingUser) {
          existingUser = await storage.updateUser(existingUser.id, {
            role: 'admin',
            isVerified: true,
            userTypes: ['admin'],
          }) || existingUser;
        } else {
          existingUser = await storage.upsertUser({
            id: crypto.randomUUID(),
            email: 'admin@artconnect.com',
            firstName: 'Admin',
            lastName: 'User',
            userTypes: ['admin'],
            role: 'admin',
            isVerified: true,
          });
        }
        
        const adminUser = {
          id: existingUser.id,
          email: existingUser.email,
          firstName: existingUser.firstName,
          lastName: existingUser.lastName,
          userTypes: existingUser.userTypes || ['admin'],
          role: 'admin',
          isVerified: true,
        };
        
        (req.session as any).user = adminUser;
        res.json({ user: adminUser });
      } catch (error) {
        console.error('Admin creation error:', error);
        res.status(500).json({ message: 'Admin creation failed' });
      }
    });
  }
  
  // Simple auth check for development
  // Demo logout with session cleanup
  app.post('/api/demo-logout', async (req, res) => {
    try {
      // Clear session user
      (req.session as any).user = null;
      
      // Destroy session completely
      req.session.destroy((err: any) => {
        if (err) {
          console.error('Session destruction error:', err);
          return res.status(500).json({ message: 'Logout failed' });
        }
        res.clearCookie('connect.sid'); // Clear session cookie
        res.json({ message: 'Logged out successfully' });
      });
    } catch (error) {
      console.error('Demo logout error:', error);
      res.status(500).json({ message: 'Logout failed' });
    }
  });

  app.get('/api/auth/user', async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (sessionUser) {
        // Include artist profile if user is an artist
        if (sessionUser.userTypes?.includes('artist')) {
          const artistProfile = await storage.getArtistProfile(sessionUser.id);
          return res.json({ ...sessionUser, artistProfile });
        }
        return res.json(sessionUser);
      }
      
      // Fallback to OIDC auth
      if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        const userId = (req.user as any).claims.sub;
        const user = await storage.getUser(userId);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
        
        // Include artist profile if user is an artist
        if (user.userTypes?.includes('artist')) {
          const artistProfile = await storage.getArtistProfile(userId);
          return res.json({ ...user, artistProfile });
        }
        return res.json(user);
      }
      
      return res.status(401).json({ message: "Unauthorized" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Update user protection settings (watermark)
  app.patch('/api/users/me/protection-settings', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const { enableWatermark, watermarkText, watermarkPosition } = req.body;
      
      // Validate watermarkPosition if provided
      const validPositions = ['bottom-right', 'bottom-left', 'center', 'top-right'];
      if (watermarkPosition && !validPositions.includes(watermarkPosition)) {
        return res.status(400).json({ message: 'Invalid watermark position' });
      }

      const updates: Record<string, any> = {};
      if (typeof enableWatermark === 'boolean') updates.enableWatermark = enableWatermark;
      if (typeof watermarkText === 'string') updates.watermarkText = watermarkText;
      if (watermarkPosition) updates.watermarkPosition = watermarkPosition;

      const updatedUser = await storage.updateUser(sessionUser.id, updates);
      
      // Update session
      (req.session as any).user = { ...(req.session as any).user, ...updates };
      
      res.json({ message: 'Protection settings updated', user: updatedUser });
    } catch (error) {
      console.error('Error updating protection settings:', error);
      res.status(500).json({ message: 'Failed to update protection settings' });
    }
  });

  // Artist Profiles Routes
  app.get('/api/artist-profiles', async (req, res) => {
    try {
      const { search, specialty, limit } = req.query;
      const limitNumber = limit ? parseInt(limit as string) : undefined;
      
      // If search or specialty filters are provided, use search function
      if (search || specialty) {
        const profiles = await storage.searchArtistProfiles(
          search as string || '',
          specialty as string
        );
        res.json(profiles);
      } else {
        // Otherwise get all profiles with limit
        const profiles = await storage.getArtistProfiles(limitNumber);
        res.json(profiles);
      }
    } catch (error) {
      console.error('Error fetching artist profiles:', error);
      res.status(500).json({ message: 'Failed to fetch artist profiles' });
    }
  });

  app.get('/api/artist-profiles/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getArtistProfile(userId);
      if (!profile) {
        return res.status(404).json({ message: 'Artist profile not found' });
      }

      // Determine if the requester is the owner of the profile
      const sessionUser = (req.session as any)?.user;
      let currentUserId: string | null = null;
      
      if (sessionUser) {
        currentUserId = sessionUser.id;
      } else if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        currentUserId = (req.user as any).claims?.sub;
      }

      const isOwner = currentUserId === userId;

      // Get portfolio files based on ownership
      let portfolioItems: any[] = [];
      try {
        let portfolioFiles;
        
        if (isOwner) {
          portfolioFiles = await storage.getUserAllPortfolioFiles(userId);
        } else {
          portfolioFiles = await storage.getUserPublicPortfolioFiles(userId);
        }
        
        // Map to simple format
        portfolioItems = portfolioFiles.map((file, index) => ({
          id: file.id,
          title: file.title || file.fileName,
          description: file.description || '',
          category: file.category || 'other',
          isPublic: file.isPublic,
          sortOrder: index,
          createdAt: file.uploadedAt,
          imageUrl: `/api/files/portfolio/${file.id}`
        }));
        
      } catch (error) {
        console.error('Error fetching portfolio files:', error);
        portfolioItems = []; // Default to empty array
      }

      // Add portfolio items and ownership info to the profile response
      const profileWithPortfolio = {
        ...profile,
        portfolioItems: portfolioItems,
        isOwner: isOwner
      };

      res.json(profileWithPortfolio);
    } catch (error) {
      console.error('Error fetching artist profile:', error);
      res.status(500).json({ message: 'Failed to fetch artist profile' });
    }
  });

  app.post('/api/artist-profiles', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const profileData = { 
        ...req.body, 
        userId: sessionUser.id 
      };
      const profile = await storage.createArtistProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error('Error creating artist profile:', error);
      res.status(500).json({ message: 'Failed to create artist profile' });
    }
  });

  app.patch('/api/artist-profiles/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const sessionUser = (req.session as any)?.user;
      
      if (!sessionUser || sessionUser.id !== userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const profile = await storage.updateArtistProfile(userId, req.body);
      
      if (!profile) {
        const profileData = { 
          ...req.body, 
          userId: userId 
        };
        const newProfile = await storage.createArtistProfile(profileData);
        res.json(newProfile);
        return;
      }
      
      res.json(profile);
    } catch (error) {
      console.error('Error updating artist profile:', error);
      res.status(500).json({ message: 'Failed to update artist profile' });
    }
  });

  // Jobs Routes
  app.get('/api/jobs', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const search = req.query.search as string | undefined;
      const jobType = req.query.jobType as string | undefined;
      const location = req.query.location as string | undefined;
      
      let jobs = await storage.getJobs(limit);
      
      // Filter by search query (title, description, company)
      if (search) {
        const searchLower = search.toLowerCase();
        jobs = jobs.filter(job => 
          job.title.toLowerCase().includes(searchLower) ||
          job.description.toLowerCase().includes(searchLower) ||
          job.company.toLowerCase().includes(searchLower) ||
          (job.category && job.category.toLowerCase().replace(/_/g, ' ').includes(searchLower))
        );
      }
      
      // Filter by job type
      if (jobType && jobType !== 'all') {
        jobs = jobs.filter(job => job.jobType === jobType);
      }
      
      // Filter by location
      if (location && location !== 'all') {
        const locationLower = location.toLowerCase();
        jobs = jobs.filter(job => 
          job.location && job.location.toLowerCase().includes(locationLower)
        );
      }
      
      res.json(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      res.status(500).json({ message: 'Failed to fetch jobs' });
    }
  });

  app.post('/api/jobs', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Verify user is employer
      if (!sessionUser.userTypes?.includes('employer')) {
        return res.status(403).json({ message: 'Only employers can post jobs' });
      }

      const jobData = {
        ...req.body,
        employerId: sessionUser.id,
      };

      const job = await storage.createJob(jobData);
      res.json(job);
    } catch (error) {
      console.error('Error creating job:', error);
      res.status(500).json({ message: 'Failed to create job' });
    }
  });

  app.get('/api/jobs/my-jobs', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Get jobs posted by this employer
      const allJobs = await storage.getJobs();
      const myJobs = allJobs.filter(job => job.employerId === sessionUser.id);
      res.json(myJobs);
    } catch (error) {
      console.error('Error fetching my jobs:', error);
      res.status(500).json({ message: 'Failed to fetch jobs' });
    }
  });

  app.delete('/api/jobs/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const jobId = req.params.id;
      const allJobs = await storage.getJobs();
      const job = allJobs.find(j => j.id === jobId);

      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }

      // Only allow the job owner to delete
      if (job.employerId !== sessionUser.id) {
        return res.status(403).json({ message: 'You can only delete your own jobs' });
      }

      await storage.deleteJob(jobId);
      res.json({ message: 'Job deleted successfully' });
    } catch (error) {
      console.error('Error deleting job:', error);
      res.status(500).json({ message: 'Failed to delete job' });
    }
  });

  app.put('/api/jobs/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const jobId = req.params.id;
      const allJobs = await storage.getJobs();
      const job = allJobs.find(j => j.id === jobId);

      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }

      // Only allow the job owner to edit
      if (job.employerId !== sessionUser.id) {
        return res.status(403).json({ message: 'You can only edit your own jobs' });
      }

      const updatedJob = await storage.updateJob(jobId, req.body);
      res.json(updatedJob);
    } catch (error) {
      console.error('Error updating job:', error);
      res.status(500).json({ message: 'Failed to update job' });
    }
  });

  // Application Routes
  app.post('/api/applications', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Only artists can apply for jobs
      if (!sessionUser.userTypes?.includes('artist')) {
        return res.status(403).json({ message: 'Only artists can apply for jobs' });
      }

      const validatedData = insertApplicationSchema.parse({
        ...req.body,
        artistId: sessionUser.id,
      });

      // Convert proposedRate to string if it's a number (for decimal storage)
      const applicationData = {
        ...validatedData,
        proposedRate: validatedData.proposedRate 
          ? String(validatedData.proposedRate) 
          : undefined,
      };

      const application = await storage.createApplication(applicationData);
      res.json(application);
    } catch (error) {
      console.error('Error creating application:', error);
      res.status(500).json({ message: 'Failed to create application' });
    }
  });

  app.get('/api/applications/my-applications', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const applications = await storage.getUserApplications(sessionUser.id);
      res.json(applications);
    } catch (error) {
      console.error('Error fetching applications:', error);
      res.status(500).json({ message: 'Failed to fetch applications' });
    }
  });

  app.get('/api/jobs/:jobId/applications', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const jobId = req.params.jobId;
      const allJobs = await storage.getJobs();
      const job = allJobs.find(j => j.id === jobId);

      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }

      // Only job owner can view applications
      if (job.employerId !== sessionUser.id) {
        return res.status(403).json({ message: 'You can only view applications for your own jobs' });
      }

      const applications = await storage.getJobApplications(jobId);
      res.json(applications);
    } catch (error) {
      console.error('Error fetching job applications:', error);
      res.status(500).json({ message: 'Failed to fetch job applications' });
    }
  });

  // Forum Posts Routes
  app.get('/api/forum-posts', async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const posts = await storage.getForumPosts(category, limit, offset);
      res.json(posts);
    } catch (error) {
      console.error('Error fetching forum posts:', error);
      res.status(500).json({ message: 'Failed to fetch forum posts' });
    }
  });

  app.post('/api/forum-posts', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const { category } = req.body;
      
      // Check if category is admin-only (either db category or hardcoded admin-only categories)
      const hardcodedAdminOnlyCategories = ['admin-updates', 'website-to-do-checklist'];
      if (hardcodedAdminOnlyCategories.includes(category)) {
        if (sessionUser.role !== 'admin') {
          return res.status(403).json({ message: 'Only admins can post in this category' });
        }
      } else {
        // Check database categories for admin-only flag
        const categories = await storage.getForumCategories();
        const targetCategory = categories.find(c => c.slug === category);
        if (targetCategory?.isAdminOnly && sessionUser.role !== 'admin') {
          return res.status(403).json({ message: 'Only admins can post in this category' });
        }
      }

      const validatedData = insertForumPostSchema.parse({
        ...req.body,
        userId: sessionUser.id,
        authorName: `${sessionUser.firstName} ${sessionUser.lastName}`,
      });

      const post = await storage.createForumPost(validatedData);
      res.json(post);
    } catch (error) {
      console.error('Error creating forum post:', error);
      res.status(500).json({ message: 'Failed to create forum post' });
    }
  });

  app.get('/api/forum-posts/:id', async (req, res) => {
    try {
      const post = await storage.getForumPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: 'Forum post not found' });
      }
      res.json(post);
    } catch (error) {
      console.error('Error fetching forum post:', error);
      res.status(500).json({ message: 'Failed to fetch forum post' });
    }
  });

  app.patch('/api/forum-posts/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      const { title, content } = req.body;
      if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ message: 'Title and content are required' });
      }
      
      const updatedPost = await storage.updateForumPost(req.params.id, sessionUser.id, { title, content });
      res.json(updatedPost);
    } catch (error: any) {
      console.error('Error updating forum post:', error);
      res.status(error.message === 'You can only edit your own posts' ? 403 : 500)
        .json({ message: error.message || 'Failed to update forum post' });
    }
  });

  app.delete('/api/forum-posts/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      // Admins can delete any post
      const isAdmin = sessionUser.role === 'admin';
      await storage.deleteForumPost(req.params.id, sessionUser.id, isAdmin);
      res.json({ message: 'Forum post deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting forum post:', error);
      res.status(error.message === 'You can only delete your own posts' ? 403 : 500)
        .json({ message: error.message || 'Failed to delete forum post' });
    }
  });

  // Forum Categories Routes
  app.get('/api/forum-categories', async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json(categories);
    } catch (error) {
      console.error('Error fetching forum categories:', error);
      res.status(500).json({ message: 'Failed to fetch forum categories' });
    }
  });

  app.post('/api/forum-categories', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      if (sessionUser.role !== 'admin') {
        return res.status(403).json({ message: 'Only admins can create categories' });
      }

      const { name, description, color, icon } = req.body;
      if (!name || !description) {
        return res.status(400).json({ message: 'Name and description are required' });
      }

      const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      const category = await storage.createForumCategory({
        slug,
        name,
        description,
        color: color || 'from-gray-500 to-slate-600',
        icon: icon || 'MessageSquare',
        createdBy: sessionUser.id,
        isDefault: false,
      });
      res.json(category);
    } catch (error) {
      console.error('Error creating forum category:', error);
      res.status(500).json({ message: 'Failed to create forum category' });
    }
  });

  app.delete('/api/forum-categories/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      await storage.deleteForumCategory(req.params.id, sessionUser.role);
      res.json({ message: 'Forum category deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting forum category:', error);
      const status = error.message?.includes('Cannot delete') || error.message?.includes('Only admins') ? 403 : 500;
      res.status(status).json({ message: error.message || 'Failed to delete forum category' });
    }
  });

  // Forum Comments Routes
  app.get('/api/forum-posts/:postId/comments', async (req, res) => {
    try {
      const comments = await storage.getForumComments(req.params.postId);
      res.json(comments);
    } catch (error) {
      console.error('Error fetching forum comments:', error);
      res.status(500).json({ message: 'Failed to fetch comments' });
    }
  });

  app.post('/api/forum-posts/:postId/comments', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Validate request body - content must be a non-empty string
      const contentSchema = z.object({
        content: z.string().min(1, 'Comment cannot be empty').max(5000, 'Comment is too long'),
      });
      
      const validation = contentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: validation.error.errors[0]?.message || 'Invalid comment content' });
      }

      // Get the post to check its category
      const post = await storage.getForumPost(req.params.postId);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      // Check if commenting is allowed on this category
      // Check hardcoded admin-only categories
      const hardcodedAdminOnlyCategories = ['admin-updates', 'website-to-do-checklist'];
      if (hardcodedAdminOnlyCategories.includes(post.category)) {
        return res.status(403).json({ message: 'Comments are disabled for this category' });
      }
      
      // Also check database categories for isAdminOnly flag
      const dbCategories = await storage.getForumCategories();
      const categoryFromDb = dbCategories.find(c => c.slug === post.category);
      if (categoryFromDb?.isAdminOnly) {
        return res.status(403).json({ message: 'Comments are disabled for this category' });
      }

      const comment = await storage.createForumComment({
        postId: req.params.postId,
        userId: sessionUser.id,
        content: validation.data.content,
        authorName: `${sessionUser.firstName} ${sessionUser.lastName}`,
      });
      res.json(comment);
    } catch (error) {
      console.error('Error creating forum comment:', error);
      res.status(500).json({ message: 'Failed to create comment' });
    }
  });

  app.delete('/api/forum-comments/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      await storage.deleteForumComment(req.params.id, sessionUser.id);
      res.json({ message: 'Comment deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting forum comment:', error);
      const status = error.message?.includes('only delete') ? 403 : 500;
      res.status(status).json({ message: error.message || 'Failed to delete comment' });
    }
  });

  // Portfolio Items Routes
  app.post('/api/portfolio-items', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const portfolio = await storage.addPortfolioItem(req.body);
      res.json(portfolio);
    } catch (error) {
      console.error('Error creating portfolio item:', error);
      res.status(500).json({ message: 'Failed to create portfolio item' });
    }
  });

  // AI Career Assistant route
  app.post("/api/ai-assistant", async (req, res) => {
    try {
      const { message, context } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const lowerMessage = message.toLowerCase();

      // Check if this is a search query for platform content
      const searchKeywords = ['find', 'search', 'show me', 'looking for', 'where can i find', 'browse', 'list', 'discover', 'explore', 'view'];
      const contentKeywords = ['artist', 'job', 'portfolio', 'commission', 'designer', 'photographer', 'illustrator', 'musician', 'video', 'freelance', 'remote', 'work', 'project', 'opportunity', 'custom', 'logo', 'brand', 'graphic', 'ui', 'ux', 'web', 'digital'];
      
      const hasSearchKeyword = searchKeywords.some(keyword => lowerMessage.includes(keyword));
      const hasContentKeyword = contentKeywords.some(keyword => lowerMessage.includes(keyword));
      
      const isSearchQuery = hasSearchKeyword || hasContentKeyword;
      
      if (isSearchQuery) {
        try {

          
          // Search for relevant content on the platform
          const searchResults = await performPlatformSearch(message);
          
          if (searchResults && searchResults.length > 0) {
            const searchResponse = formatSearchResults(searchResults, message);

            return res.json({
              message: searchResponse,
              citations: [],
              searchResults: searchResults,
              fallbackMode: false
            });
          } else {

          }
        } catch (searchError) {
          console.error("Platform search error:", searchError);
        }
      }

      // Try Perplexity API for career guidance questions
      if (process.env.PERPLEXITY_API_KEY && !isSearchQuery) {
        try {

          
          const systemPrompt = `You are an expert AI career advisor specializing in creative fields including art, design, photography, videography, music, and digital media. 

Key responsibilities:
- Provide accurate, current job market data and career guidance
- Give specific, actionable advice for creative professionals
- Include salary ranges, job growth statistics, and skill requirements
- Focus on practical steps for career development
- Be encouraging yet realistic about career prospects

Always provide concrete, helpful information tailored to the creative industry.`;

          const response = await fetch('https://api.perplexity.ai/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'llama-3.1-sonar-small-128k-online',
              messages: [
                {
                  role: 'system',
                  content: systemPrompt
                },
                {
                  role: 'user',
                  content: `${message}${context ? ` Context: ${context}` : ''}`
                }
              ],
              max_tokens: 1000,
              temperature: 0.2,
              top_p: 0.9,
              return_images: false,
              return_related_questions: false,
              search_recency_filter: 'month',
              stream: false
            })
          });

          if (response.ok) {
            const data = await response.json();
            return res.json({
              message: data.choices[0].message.content,
              citations: data.citations || [],
              fallbackMode: false
            });
          }
        } catch (perplexityError) {
          console.error("Perplexity API error:", perplexityError);
        }
      }

      // Fallback to local career guidance

      
      const localResponse = generateLocalCareerResponse(message.toLowerCase(), context);
      res.json({ 
        message: localResponse,
        citations: [],
        fallbackMode: true
      });
    } catch (error) {
      console.error("AI Assistant outer error:", error);
      
      // If we reach here, try the local fallback as last resort
      try {
        const localResponse = generateLocalCareerResponse(req.body.message.toLowerCase(), req.body.context);
        res.json({ 
          message: localResponse,
          citations: [],
          fallbackMode: true
        });
      } catch (fallbackError) {
        console.error("Fallback error:", fallbackError);
        res.status(500).json({ 
          error: "I'm having trouble right now. Please try again in a moment." 
        });
      }
    }
  });

  // Platform search function for AI assistant
  async function performPlatformSearch(query: string) {
    const lowerQuery = query.toLowerCase();
    const results = [];

    // Search through platform content
    const platformContent = [
      {
        title: "Browse Artists - Find Creative Professionals",
        url: "/browse-artists",
        content: "Browse verified human artists including graphic designers, illustrators, photographers, 3D artists, musicians, videographers, UI/UX designers, web designers, and traditional painters. Filter by specialty and view portfolios.",
        pageType: "Directory",
        keywords: ["artist", "graphic", "design", "illustration", "photo", "3d", "music", "video", "ui", "ux", "web", "traditional", "painter"]
      },
      {
        title: "Job Board - Creative Opportunities",
        url: "/jobs",
        content: "Find creative job opportunities including freelance projects, remote work in graphic design, illustration, web development, UI/UX design, photography, videography, music composition, animation, and social impact projects.",
        pageType: "Jobs",
        keywords: ["job", "work", "freelance", "remote", "project", "opportunity", "hiring", "salary", "career"]
      },
      {
        title: "Commission Work - Custom Creative Projects",
        url: "/commission",
        content: "Request custom artwork including portrait painting, digital illustration, logo design, brand identity, web design, poster design, book covers, album artwork, business cards, and custom murals.",
        pageType: "Services",
        keywords: ["commission", "custom", "artwork", "portrait", "logo", "brand", "poster", "book", "album", "mural"]
      },
      {
        title: "Artist Tips - Grow Your Creative Career",
        url: "/promotion",
        content: "Learn career growth strategies, portfolio development, social media marketing, pricing strategies, client communication, networking, and creative business tips for freelancers.",
        pageType: "Education",
        keywords: ["tips", "career", "growth", "portfolio", "marketing", "pricing", "client", "network", "business", "freelance"]
      },
      {
        title: "About Us - Our Mission & Values",
        url: "/about",
        content: "Learn about ArtConnect's mission of connecting human-verified artists with meaningful projects, including our focus on education, social impact, and community learning.",
        pageType: "Information",
        keywords: ["about", "mission", "values", "human", "verified", "education", "social", "impact", "community"]
      }
    ];

    // Find matching content
    for (const item of platformContent) {
      const contentMatch = item.content.toLowerCase().includes(lowerQuery) ||
                          item.title.toLowerCase().includes(lowerQuery) ||
                          item.keywords.some(keyword => lowerQuery.includes(keyword));
      
      if (contentMatch) {
        results.push({
          title: item.title,
          url: item.url,
          content: item.content,
          pageType: item.pageType,
          relevance: calculateRelevance(lowerQuery, item)
        });
      }
    }

    // Sort by relevance
    return results.sort((a, b) => b.relevance - a.relevance).slice(0, 5);
  }

  function calculateRelevance(query: string, item: any): number {
    let score = 0;
    const queryWords = query.split(' ');
    
    // Title matches get highest score
    if (item.title.toLowerCase().includes(query)) score += 10;
    
    // Keyword matches get medium score
    for (const keyword of item.keywords) {
      if (query.includes(keyword)) score += 5;
    }
    
    // Content matches get lower score
    for (const word of queryWords) {
      if (item.content.toLowerCase().includes(word)) score += 1;
    }
    
    return score;
  }

  function formatSearchResults(results: any[], originalQuery: string): string {
    const resultCount = results.length;
    
    let response = `I found ${resultCount} relevant result${resultCount > 1 ? 's' : ''} on ArtConnect for "${originalQuery}":\n\n`;
    
    for (let i = 0; i < Math.min(results.length, 3); i++) {
      const result = results[i];
      response += `**${result.title}**\n${result.content}\n`;
      
      if (result.url === '/browse-artists') {
        response += `Visit the page to search and filter through our verified artists by specialty.\n\n`;
      } else if (result.url === '/jobs') {
        response += `Browse current opportunities and apply to projects that match your skills.\n\n`;
      } else if (result.url === '/commission') {
        response += `Submit custom project requests and connect with artists for personalized work.\n\n`;
      } else {
        response += `Learn more on this page for detailed information.\n\n`;
      }
    }
    
    response += `💡 **Quick tip:** You can also ask me career questions like "How do I become a UX designer?" or "What skills do I need for graphic design?"`;
    
    return response;
  }

  // Commission Routes
  app.get('/api/commissions', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const commissions = await storage.getCommissions(limit);
      res.json(commissions);
    } catch (error) {
      console.error('Error fetching commissions:', error);
      res.status(500).json({ message: 'Failed to fetch commissions' });
    }
  });

  app.post('/api/commissions', isAuthenticated, async (req: any, res) => {
    try {
      // Only clients can post commissions
      // Support both session-based and OIDC authentication
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else {
        userId = req.user?.claims?.sub;
      }

      if (!userId) {
        return res.status(401).json({ message: 'You must be logged in to post a commission' });
      }

      // Retrieve user from storage to verify userType
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (!user.userTypes?.includes('client')) {
        return res.status(403).json({ message: 'Only clients can post commissions' });
      }

      // Add clientId to the commission data
      const commissionData = {
        ...req.body,
        clientId: userId,
      };

      const commission = await storage.createCommission(commissionData);
      res.json(commission);
    } catch (error) {
      console.error('Error creating commission:', error);
      res.status(500).json({ message: 'Failed to create commission' });
    }
  });

  app.patch('/api/commissions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Get userId from session or OIDC
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else {
        userId = req.user?.claims?.sub;
      }

      if (!userId) {
        return res.status(401).json({ message: 'You must be logged in to update a commission' });
      }

      // Update the commission (storage method checks ownership)
      const updatedCommission = await storage.updateCommission(id, userId, req.body);
      res.json(updatedCommission);
    } catch (error) {
      console.error('Error updating commission:', error);
      if (error instanceof Error && error.message === 'Commission not found or unauthorized') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Failed to update commission' });
    }
  });

  app.delete('/api/commissions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Get userId from session or OIDC
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else {
        userId = req.user?.claims?.sub;
      }

      if (!userId) {
        return res.status(401).json({ message: 'You must be logged in to delete a commission' });
      }

      // Delete the commission (storage method checks ownership)
      await storage.deleteCommission(id, userId);
      res.json({ message: 'Commission deleted successfully' });
    } catch (error) {
      console.error('Error deleting commission:', error);
      if (error instanceof Error && error.message === 'Commission not found or unauthorized') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Failed to delete commission' });
    }
  });

  app.get('/api/commissions/my/client', isAuthenticated, async (req: any, res) => {
    try {
      // Get userId from session or OIDC
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      
      if (sessionUser) {
        userId = sessionUser.id;
      } else {
        userId = req.user?.claims?.sub;
      }

      if (!userId) {
        return res.status(401).json({ message: 'You must be logged in to view your commissions' });
      }

      // Fetch user's commissions as a client
      const userCommissions = await storage.getUserCommissions(userId, 'client');
      res.json(userCommissions);
    } catch (error) {
      console.error('Error fetching user commissions:', error);
      res.status(500).json({ message: 'Failed to fetch your commissions' });
    }
  });

  // Local career guidance function
  function generateLocalCareerResponse(message: string, context?: string): string {
    const lowerMessage = message.toLowerCase();
    
    // Handle unclear or unrelated questions
    if (lowerMessage.length < 3) {
      return "I'd be happy to help! Could you please ask a more specific question about creative careers, job opportunities, or skill development?";
    }
    
    // Check if question is completely unrelated to careers
    const careerKeywords = ['job', 'career', 'salary', 'skill', 'design', 'art', 'photo', 'video', 'music', 'creative', 'work', 'freelance', 'portfolio', 'artist', 'graphic', 'ux', 'ui', 'digital', 'animation', 'film', 'game', 'marketing', 'advertising', 'media', 'web', 'app', 'developer', 'programmer', 'business', 'industry', 'market', 'trend', 'growth', 'education', 'learn', 'course', 'training', 'certification', 'experience', 'internship', 'entry-level', 'senior', 'manager', 'director', 'startup', 'agency', 'studio', 'company', 'client', 'project', 'commission', 'freelancer', 'remote', 'location', 'travel', 'income', 'budget', 'price', 'rate', 'hourly', 'contract', 'full-time', 'part-time'];
    
    const hasCareerKeyword = careerKeywords.some(keyword => lowerMessage.includes(keyword));
    
    if (!hasCareerKeyword) {
      return `I'm specialized in helping with creative career questions! I can provide guidance on:

• **Career paths** in art, design, photography, video, music, and digital media
• **Job market trends** and salary expectations
• **Skill development** and learning resources
• **Portfolio building** and professional growth
• **Freelancing** vs full-time opportunities
• **Industry insights** and networking advice

What creative career topic would you like to explore?`;
    }
    
    // UX/UI Design responses
    if (lowerMessage.includes('ux') || lowerMessage.includes('ui') || lowerMessage.includes('user experience')) {
      return `UX/UI Design is an excellent creative career! Here's what you should know:

**Career Growth**: UX design is one of the fastest-growing creative fields, with high demand across tech, healthcare, finance, and e-commerce industries.

**Skills Needed**: User research, wireframing, prototyping, design thinking, accessibility, and tools like Figma, Sketch, or Adobe XD.

**Getting Started**: 
- Build a strong portfolio with 3-5 case studies
- Learn design principles and user research methods
- Practice with real projects or redesign existing apps
- Consider a UX bootcamp or online courses

**Salary Range**: Entry-level UX designers typically earn $50,000-$70,000, while senior designers can earn $90,000-$130,000+ depending on location and company size.

Would you like specific advice on building a UX portfolio or learning resources?`;
    }
    
    // Graphic Design responses
    if (lowerMessage.includes('graphic') || lowerMessage.includes('design') && !lowerMessage.includes('ux')) {
      return `Graphic Design offers diverse creative opportunities! Here's your overview:

**Career Paths**: Branding, marketing design, packaging, web design, print design, and motion graphics.

**Essential Skills**: Typography, color theory, composition, Adobe Creative Suite (Photoshop, Illustrator, InDesign), and brand strategy.

**Portfolio Tips**:
- Show variety: logos, packaging, web graphics, print materials
- Include personal projects alongside client work
- Demonstrate your design process, not just final results

**Market Outlook**: Digital design skills are increasingly valuable, with strong demand for designers who understand both print and digital media.

**Freelance vs Full-time**: Many graphic designers successfully freelance, while others prefer the stability of in-house or agency positions.

What type of graphic design interests you most?`;
    }
    
    // Photography responses
    if (lowerMessage.includes('photo') || lowerMessage.includes('camera')) {
      return `Photography is a diverse creative field with many specialization options:

**Popular Specialties**: Wedding photography, portrait photography, commercial/product photography, photojournalism, fine art photography, and social media content creation.

**Technical Skills**: Camera operation, lighting, photo editing (Lightroom, Photoshop), composition, and color grading.

**Business Skills**: Client communication, pricing, contracts, marketing, and social media presence are crucial for success.

**Getting Started**:
- Practice consistently and develop your unique style
- Build a strong online portfolio
- Network with other photographers and potential clients
- Consider assisting established photographers to learn

**Income Potential**: Varies widely by specialty and location. Wedding photographers often earn $1,000-$5,000+ per event, while commercial photographers may charge $500-$2,000+ per day.

Which photography specialty interests you most?`;
    }
    
    // Video/Animation responses
    if (lowerMessage.includes('video') || lowerMessage.includes('animation') || lowerMessage.includes('motion')) {
      return `Video and Animation are booming creative fields! Here's what you need to know:

**High-Demand Areas**: Social media content, explainer videos, motion graphics, 3D animation, and video editing for marketing.

**Key Software**: After Effects, Premiere Pro, Cinema 4D, Blender (free!), and DaVinci Resolve for editing.

**Skills to Develop**: Storytelling, timing and pacing, sound design, color grading, and understanding of different video formats.

**Career Paths**: 
- Motion graphics designer for marketing agencies
- Video editor for content creators or companies
- 3D animator for games, films, or advertising
- Freelance video creator for social media

**Market Growth**: Video content demand is exploding across all industries, making this an excellent time to enter the field.

**Portfolio Advice**: Create a demo reel showcasing your best work in the first 30 seconds. Quality over quantity!

Are you more interested in 2D motion graphics or 3D animation?`;
    }
    
    // Music/Audio responses
    if (lowerMessage.includes('music') || lowerMessage.includes('audio') || lowerMessage.includes('sound')) {
      return `Music and Audio Production offer exciting creative opportunities:

**Career Paths**: Music production, sound design for games/films, podcast editing, audio engineering, and composing for media.

**Essential Tools**: Digital Audio Workstations (DAWs) like Ableton Live, Logic Pro, Pro Tools, or free options like Reaper and GarageBand.

**Skills to Develop**: Music theory, mixing and mastering, sound design, client communication, and understanding different genres and styles.

**Growing Markets**: 
- Podcast production and editing
- Music for content creators and social media
- Video game and app sound design
- Custom music for businesses and brands

**Getting Started**: 
- Learn your chosen DAW thoroughly
- Practice with different genres and styles
- Collaborate with other creators
- Build a portfolio showcasing your range

**Networking**: Connect with content creators, filmmakers, and game developers who need audio services.

What type of audio work interests you most - music production or sound design?`;
    }
    
    // Digital Art responses
    if (lowerMessage.includes('digital art') || lowerMessage.includes('illustration') || lowerMessage.includes('concept art')) {
      return `Digital Art and Illustration are thriving in today's digital-first world:

**Popular Specialties**: Character design, concept art for games/films, children's book illustration, editorial illustration, and NFT art.

**Software Skills**: Procreate (iPad), Photoshop, Illustrator, Clip Studio Paint, and Blender for 3D illustration.

**Building Your Career**:
- Develop a consistent art style while showing versatility
- Share your process on social media (Instagram, TikTok, ArtStation)
- Take on small commissions to build client relationships
- Consider licensing your art for products or stock illustration

**Income Streams**: Commission work, licensing, teaching (online courses), selling prints, and working with agencies or directly with clients.

**Skill Development**: Focus on fundamentals like anatomy, perspective, color theory, and composition alongside your digital tool mastery.

**Market Trends**: There's growing demand for diverse artistic styles and representation in illustration.

Would you like advice on developing your artistic style or finding your first clients?`;
    }
    
    // General career advice
    if (lowerMessage.includes('career') || lowerMessage.includes('job') || lowerMessage.includes('start')) {
      return `Welcome to your creative career journey! Here's how to get started:

**Choose Your Path**: Focus on one creative field initially - you can always expand later. Popular options include UX/UI design, graphic design, photography, video editing, and digital illustration.

**Build Your Foundation**:
- Learn the essential tools for your chosen field
- Study the fundamentals (design principles, color theory, composition)
- Practice consistently and document your progress

**Create a Strong Portfolio**: 
- Quality over quantity - showcase your best 5-10 pieces
- Include personal projects alongside any client work
- Show your process, not just final results
- Make it easy to contact you

**Network and Connect**: 
- Join creative communities online and locally
- Follow and engage with professionals in your field
- Attend workshops, meetups, or online events
- Consider finding a mentor

**Start Small**: Take on small projects to build experience and confidence before pursuing larger opportunities.

Which creative field are you most interested in exploring?`;
    }
    
    // Default response for unclear career-related questions
    return `I'm here to help with your creative career questions! While I didn't fully understand your specific question, I can provide guidance on:

• **UX/UI Design** - User experience and interface design careers
• **Graphic Design** - Branding, marketing, and visual communication
• **Photography** - Professional photography and business advice
• **Video/Animation** - Motion graphics, editing, and 3D animation
• **Digital Art** - Illustration, concept art, and creative freelancing
• **Music/Audio** - Production, sound design, and audio careers
• **General Career Advice** - Portfolio building, networking, and skill development

Could you ask me something more specific about any of these creative career areas?`;
  }

  // HTTP server
  // Content moderation endpoints
  app.post("/api/moderate/text", async (req, res) => {
    try {
      const { content, contentType } = req.body;
      
      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }

      const result = await contentModerationService.scanTextContent(content, contentType);
      res.json(result);
    } catch (error) {
      console.error("Text moderation error:", error);
      res.status(500).json({ error: "Moderation failed" });
    }
  });

  // File upload with moderation
  const moderationUpload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
  });

  app.post("/api/moderate/file", moderationUpload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      let result: ModerationResult;

      // Check if it's an image file
      if (file.mimetype.startsWith('image/')) {
        const base64 = file.buffer.toString('base64');
        result = await contentModerationService.scanImageContent(base64, file.originalname);
      } else {
        // For text files, convert buffer to string
        const content = file.buffer.toString('utf-8');
        result = await contentModerationService.scanTextContent(content, 'profile');
      }

      res.json({
        ...result,
        filename: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype
      });
    } catch (error) {
      console.error("File moderation error:", error);
      res.status(500).json({ error: "File moderation failed" });
    }
  });

  // Batch file moderation
  app.post("/api/moderate/batch", moderationUpload.array('files', 10), async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const files = (req.files as Express.Multer.File[]).map(file => ({
        content: file.mimetype.startsWith('image/') ? file.buffer.toString('base64') : file.buffer.toString('utf-8'),
        type: file.mimetype.startsWith('image/') ? 'image' as const : 'text' as const,
        filename: file.originalname
      }));

      const results = await contentModerationService.scanMultipleFiles(files);
      
      res.json({
        results: results.map((result, index) => ({
          ...result,
          filename: (req.files as Express.Multer.File[])[index].originalname,
          fileSize: (req.files as Express.Multer.File[])[index].size,
          mimeType: (req.files as Express.Multer.File[])[index].mimetype
        }))
      });
    } catch (error) {
      console.error("Batch moderation error:", error);
      res.status(500).json({ error: "Batch moderation failed" });
    }
  });

  // Get moderation service status
  app.get("/api/moderate/status", (req, res) => {
    const providers = contentModerationService.getAvailableProviders();
    res.json({
      available: contentModerationService.isAvailable(),
      providers: providers,
      message: contentModerationService.isAvailable() 
        ? `Content moderation service is active using: ${providers.join(', ')}`
        : "Content moderation requires OpenAI or Anthropic API key configuration"
    });
  });

  // Admin routes - protected by authentication and admin role check
  app.get('/api/admin/moderation-queue', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const sampleQueue = [
        {
          id: '1',
          contentType: 'job_posting',
          contentId: 'job_123',
          reportedBy: null,
          status: 'pending',
          violationType: 'inappropriate_content',
          aiConfidence: '0.85',
          createdAt: new Date().toISOString()
        }
      ];
      res.json(sampleQueue);
    } catch (error) {
      console.error('Error fetching moderation queue:', error);
      res.status(500).json({ error: 'Failed to fetch moderation queue' });
    }
  });

  app.get('/api/admin/user-violations', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const sampleViolations = [
        {
          id: '1',
          userId: 'user_123',
          violationType: 'ai_generated_content',
          severity: 'warning',
          description: 'Uploaded AI-generated artwork claiming it as original',
          actionTaken: 'warning_sent',
          createdAt: new Date().toISOString()
        }
      ];
      res.json(sampleViolations);
    } catch (error) {
      console.error('Error fetching user violations:', error);
      res.status(500).json({ error: 'Failed to fetch user violations' });
    }
  });

  app.get('/api/admin/site-content', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const sampleContent = [
        {
          id: '1',
          key: 'rules_content',
          title: 'Community Rules',
          content: 'Our community rules ensure a safe and respectful environment for all users. We have zero tolerance for harassment, AI-generated content passed as original work, and inappropriate material.',
          isPublished: true,
          lastEditedBy: 'admin',
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          key: 'about_content',
          title: 'About ArtConnect',
          content: 'ArtConnect is a platform connecting verified human artists with clients who value authentic creative work. We focus on social impact projects and educational content.',
          isPublished: true,
          lastEditedBy: 'admin',
          updatedAt: new Date().toISOString()
        }
      ];
      res.json(sampleContent);
    } catch (error) {
      console.error('Error fetching site content:', error);
      res.status(500).json({ error: 'Failed to fetch site content' });
    }
  });

  app.patch('/api/admin/moderation/:itemId', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const { itemId } = req.params;
      const { action, notes } = req.body;
      

      res.json({ success: true, message: `Content ${action}d successfully` });
    } catch (error) {
      console.error('Error updating moderation status:', error);
      res.status(500).json({ error: 'Failed to update moderation status' });
    }
  });

  app.post('/api/admin/user-action', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const { userId, action, reason } = req.body;
      

      res.json({ success: true, message: `User ${action} applied successfully` });
    } catch (error) {
      console.error('Error applying user action:', error);
      res.status(500).json({ error: 'Failed to apply user action' });
    }
  });

  app.patch('/api/admin/site-content/:contentId', isAuthenticated, isAdminOrModerator, async (req, res) => {
    try {
      const { contentId } = req.params;
      const { content } = req.body;
      

      res.json({ success: true, message: 'Content updated successfully' });
    } catch (error) {
      console.error('Error updating content:', error);
      res.status(500).json({ error: 'Failed to update content' });
    }
  });

  app.post("/api/create-payment-intent", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Authentication required for purchases" });
      }

      const { billingAddress, items } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "At least one item is required" });
      }

      const fileIds = items.map((i: any) => i.fileId || i.id).filter(Boolean);
      if (fileIds.length === 0) {
        return res.status(400).json({ message: "Valid item IDs are required" });
      }

      let subtotal = 0;
      const verifiedItems: { id: string; title: string; price: number }[] = [];
      for (const fileId of fileIds) {
        const file = await storage.getPortfolioFile(fileId);
        if (!file) {
          return res.status(404).json({ message: `Item not found: ${fileId}` });
        }
        if (!file.price || parseFloat(String(file.price)) <= 0) {
          return res.status(400).json({ message: `Item is not for sale: ${file.title || fileId}` });
        }
        const priceInDollars = parseFloat(String(file.price));
        subtotal += priceInDollars;
        verifiedItems.push({ id: file.id, title: file.title || file.fileName, price: priceInDollars });
      }

      let taxAmount = 0;
      let finalAmount = subtotal;

      if (billingAddress?.state) {
        const { calculateTax } = await import('@shared/taxRates');
        taxAmount = calculateTax(subtotal, billingAddress.state);
        finalAmount = subtotal + taxAmount;
      }

      const Stripe = (await import('stripe')).default;
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
      }
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-08-27.basil",
      });

      const idempotencyKey = `pi_${userId}_${Date.now()}_${fileIds.sort().join('_')}`;
      const amountInCents = Math.round(finalAmount * 100);

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: "usd",
        metadata: {
          userId,
          subtotal: subtotal.toString(),
          tax: taxAmount.toString(),
          state: billingAddress?.state || '',
          itemCount: verifiedItems.length.toString(),
        },
      }, {
        idempotencyKey,
      });

      await storage.createPaymentTransaction({
        userId,
        stripePaymentIntentId: paymentIntent.id,
        idempotencyKey,
        amount: amountInCents,
        currency: 'usd',
        status: 'pending',
        description: `Artwork purchase - ${verifiedItems.length} item(s)`,
        relatedType: 'artwork_purchase',
        metadata: { items: verifiedItems },
      });

      logAudit(req, 'payment.intent_created', 'payment', paymentIntent.id, { amount: amountInCents, userId });

      res.json({
        clientSecret: paymentIntent.client_secret,
        subtotal,
        tax: taxAmount,
        total: finalAmount
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Stripe webhook endpoint for subscription updates
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const Stripe = (await import('stripe')).default;
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
      }
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-08-27.basil",
      });

      const sig = req.headers['stripe-signature'];
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      let event;

      if (webhookSecret && sig) {
        try {
          event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        } catch (err: any) {
          console.error('Webhook signature verification failed:', err.message);
          return res.status(400).send(`Webhook Error: ${err.message}`);
        }
      } else {
        // For development without webhook secret
        event = req.body;
      }

      // Handle the checkout.session.completed event
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const { userId, tier } = session.metadata || {};

        if (userId && tier) {
          await storage.updateUser(userId, { 
            subscriptionTier: tier,
            subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          });
        }
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed: ' + error.message });
    }
  });

  // Subscription upgrade endpoint
  app.post('/api/subscriptions/upgrade', isAuthenticated, async (req, res) => {
    try {
      const { tier } = req.body;
      const userId = (req.user as any)?.claims?.sub || (req.session as any)?.user?.id;

      if (!tier || !['free', 'intermediate', 'pro'].includes(tier)) {
        return res.status(400).json({ message: 'Invalid subscription tier' });
      }

      // For development/demo: update directly without payment
      // In production, you'd want to require payment for paid tiers
      const isDevelopment = process.env.NODE_ENV === 'development';
      
      if (isDevelopment || tier === 'free') {
        await storage.updateUser(userId, { 
          subscriptionTier: tier,
          subscriptionEndDate: tier === 'free' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });
        
        // Update session data if using session-based auth
        if ((req.session as any)?.user) {
          (req.session as any).user.subscriptionTier = tier;
          (req.session as any).user.subscriptionEndDate = tier === 'free' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        }
        
        return res.json({ 
          success: true, 
          message: `Subscription updated to ${tier} tier` 
        });
      }

      // For paid tiers, create Stripe checkout session
      const Stripe = (await import('stripe')).default;
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
      }
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-08-27.basil",
      });

      // Get tier pricing
      const { SUBSCRIPTION_TIERS } = await import('@shared/subscriptions');
      const tierConfig = SUBSCRIPTION_TIERS[tier as keyof typeof SUBSCRIPTION_TIERS];
      
      if (!tierConfig) {
        return res.status(400).json({ message: 'Invalid tier configuration' });
      }

      // Create checkout session for subscription
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `${tierConfig.name} Subscription`,
                description: `${tierConfig.artworkLimit} public artwork pieces`,
              },
              unit_amount: tierConfig.price * 100, // Convert to cents
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        success_url: `${req.protocol}://${req.get('host')}/subscription?success=true`,
        cancel_url: `${req.protocol}://${req.get('host')}/subscription?canceled=true`,
        metadata: {
          userId,
          tier,
        },
      });

      res.json({ 
        checkoutUrl: session.url 
      });
    } catch (error: any) {
      console.error('Subscription upgrade error:', error);
      res.status(500).json({ message: 'Failed to process subscription upgrade: ' + error.message });
    }
  });

  // Page content API endpoints
  // Get all content for a page (public)
  app.get('/api/page-content/:pageSlug', async (req, res) => {
    try {
      const { pageSlug } = req.params;
      const content = await storage.getPageContent(pageSlug);
      res.json(content);
    } catch (error) {
      console.error('Error fetching page content:', error);
      res.status(500).json({ message: 'Failed to fetch page content' });
    }
  });

  // Get specific section content (public)
  app.get('/api/page-content/:pageSlug/:sectionKey', async (req, res) => {
    try {
      const { pageSlug, sectionKey } = req.params;
      const content = await storage.getPageContentSection(pageSlug, sectionKey);
      if (!content) {
        return res.status(404).json({ message: 'Content not found' });
      }
      res.json(content);
    } catch (error) {
      console.error('Error fetching page content section:', error);
      res.status(500).json({ message: 'Failed to fetch page content section' });
    }
  });

  // Update or create page content (requires authentication)
  app.put('/api/page-content/:pageSlug/:sectionKey', isAuthenticated, async (req: any, res) => {
    try {
      const { pageSlug, sectionKey } = req.params;
      const { content, contentType } = req.body;

      // Get current user
      const sessionUser = (req.session as any)?.user;
      let userId: string;
      let userRole: string;

      if (sessionUser) {
        userId = sessionUser.id;
        userRole = sessionUser.role || 'user';
      } else {
        userId = req.user?.claims?.sub;
        const user = await storage.getUser(userId);
        userRole = user?.role || 'user';
      }

      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Check if section exists and is admin-only
      const existingContent = await storage.getPageContentSection(pageSlug, sectionKey);
      
      // Admin-only pages: about, landing
      const adminOnlyPages = ['about', 'landing'];
      const isAdminOnlyPage = adminOnlyPages.includes(pageSlug);
      const isAdminOnlySection = existingContent?.isAdminOnly;
      
      // Check permissions
      if ((isAdminOnlyPage || isAdminOnlySection) && userRole !== 'admin' && userRole !== 'moderator') {
        return res.status(403).json({ message: 'Only admins can edit this content' });
      }

      // Validate content
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ message: 'Content is required' });
      }

      const updatedContent = await storage.upsertPageContent({
        pageSlug,
        sectionKey,
        content,
        contentType: contentType || 'text',
        isAdminOnly: isAdminOnlyPage || isAdminOnlySection || false,
        lastEditedBy: userId,
      });

      res.json(updatedContent);
    } catch (error) {
      console.error('Error updating page content:', error);
      res.status(500).json({ message: 'Failed to update page content' });
    }
  });

  // Create new page content (admin only)
  app.post('/api/page-content', isAdminOrModerator, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      const userId = sessionUser?.id || req.user?.claims?.sub;

      const validated = insertPageContentSchema.parse({
        ...req.body,
        lastEditedBy: userId,
      });

      const content = await storage.upsertPageContent(validated);
      res.status(201).json(content);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Error creating page content:', error);
      res.status(500).json({ message: 'Failed to create page content' });
    }
  });

  // Delete page content (admin only)
  app.delete('/api/page-content/:pageSlug/:sectionKey', isAdminOrModerator, async (req, res) => {
    try {
      const { pageSlug, sectionKey } = req.params;
      await storage.deletePageContent(pageSlug, sectionKey);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting page content:', error);
      res.status(500).json({ message: 'Failed to delete page content' });
    }
  });

  // ============================================
  // NEW FEATURE ROUTES
  // ============================================

  // Saved entities (favorites) routes
  app.get('/api/saved', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const targetType = req.query.type as string | undefined;
      const saved = await storage.getSavedEntities(sessionUser.id, targetType);
      res.json(saved);
    } catch (error) {
      console.error('Error fetching saved entities:', error);
      res.status(500).json({ message: 'Failed to fetch saved items' });
    }
  });

  app.post('/api/saved', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { targetType, targetId } = req.body;
      if (!targetType || !targetId) {
        return res.status(400).json({ message: 'Target type and ID required' });
      }
      const saved = await storage.saveEntity({ userId: sessionUser.id, targetType, targetId });
      res.json(saved);
    } catch (error) {
      console.error('Error saving entity:', error);
      res.status(500).json({ message: 'Failed to save item' });
    }
  });

  app.delete('/api/saved/:targetType/:targetId', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      await storage.unsaveEntity(sessionUser.id, req.params.targetType, req.params.targetId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error unsaving entity:', error);
      res.status(500).json({ message: 'Failed to remove saved item' });
    }
  });

  app.get('/api/saved/:targetType/:targetId/check', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.json({ isSaved: false });
      }
      const isSaved = await storage.isEntitySaved(sessionUser.id, req.params.targetType, req.params.targetId);
      res.json({ isSaved });
    } catch (error) {
      console.error('Error checking saved status:', error);
      res.json({ isSaved: false });
    }
  });

  // Notification routes
  app.get('/api/notifications', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const unreadOnly = req.query.unread === 'true';
      const notifications = await storage.getUserNotifications(sessionUser.id, unreadOnly);
      res.json(notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({ message: 'Failed to fetch notifications' });
    }
  });

  app.get('/api/notifications/count', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.json({ count: 0 });
      }
      const count = await storage.getUnreadNotificationCount(sessionUser.id);
      res.json({ count });
    } catch (error) {
      console.error('Error fetching notification count:', error);
      res.json({ count: 0 });
    }
  });

  app.post('/api/notifications/:id/read', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      await storage.markNotificationAsRead(req.params.id, sessionUser.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      res.status(500).json({ message: 'Failed to mark notification as read' });
    }
  });

  app.post('/api/notifications/read-all', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      await storage.markAllNotificationsAsRead(sessionUser.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      res.status(500).json({ message: 'Failed to mark notifications as read' });
    }
  });

  // Application tracking routes
  app.get('/api/my-applications', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const applications = await storage.getUserApplications(sessionUser.id);
      res.json(applications);
    } catch (error) {
      console.error('Error fetching user applications:', error);
      res.status(500).json({ message: 'Failed to fetch applications' });
    }
  });

  app.get('/api/applications/:id/history', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const history = await storage.getApplicationStatusHistory(req.params.id);
      res.json(history);
    } catch (error) {
      console.error('Error fetching application history:', error);
      res.status(500).json({ message: 'Failed to fetch application history' });
    }
  });

  app.patch('/api/applications/:id/status', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { status, note } = req.body;
      if (!status) {
        return res.status(400).json({ message: 'Status is required' });
      }
      const application = await storage.updateApplicationStatus(req.params.id, status);
      await storage.addApplicationStatusHistory({
        applicationId: req.params.id,
        status,
        note,
        changedBy: sessionUser.id,
      });
      // Create notification for the artist
      await storage.createNotification({
        userId: application.artistId,
        type: 'application_update',
        title: 'Application Status Updated',
        message: `Your application status has been updated to: ${status}`,
        payload: { applicationId: req.params.id, status },
      });
      res.json(application);
    } catch (error) {
      console.error('Error updating application status:', error);
      res.status(500).json({ message: 'Failed to update application status' });
    }
  });

  // Portfolio analytics routes
  app.post('/api/portfolio-files/:id/view', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      const { source } = req.body;
      await storage.recordPortfolioView({
        portfolioFileId: req.params.id,
        viewerId: sessionUser?.id || null,
        source: source || 'direct',
      });
      res.json({ success: true });
    } catch (error) {
      console.error('Error recording portfolio view:', error);
      res.status(500).json({ message: 'Failed to record view' });
    }
  });

  app.get('/api/portfolio-analytics', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const analytics = await storage.getPortfolioAnalytics(sessionUser.id);
      res.json(analytics);
    } catch (error) {
      console.error('Error fetching portfolio analytics:', error);
      res.status(500).json({ message: 'Failed to fetch analytics' });
    }
  });

  // Artist review routes
  app.get('/api/artists/:artistId/reviews', async (req, res) => {
    try {
      const reviews = await storage.getArtistReviews(req.params.artistId);
      const avgRating = await storage.getArtistAverageRating(req.params.artistId);
      res.json({ reviews, averageRating: avgRating, reviewCount: reviews.length });
    } catch (error) {
      console.error('Error fetching artist reviews:', error);
      res.status(500).json({ message: 'Failed to fetch reviews' });
    }
  });

  app.post('/api/artists/:artistId/reviews', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { rating, comment, commissionId } = req.body;
      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
      }
      const review = await storage.createArtistReview({
        artistId: req.params.artistId,
        reviewerId: sessionUser.id,
        rating,
        comment,
        commissionId,
      });
      // Notify the artist
      await storage.createNotification({
        userId: req.params.artistId,
        type: 'review',
        title: 'New Review Received',
        message: `You received a ${rating}-star review!`,
        payload: { reviewId: review.id, rating },
      });
      res.json(review);
    } catch (error) {
      console.error('Error creating artist review:', error);
      res.status(500).json({ message: 'Failed to create review' });
    }
  });

  // Commission milestone routes
  app.get('/api/commissions/:commissionId/milestones', async (req, res) => {
    try {
      const milestones = await storage.getCommissionMilestones(req.params.commissionId);
      res.json(milestones);
    } catch (error) {
      console.error('Error fetching milestones:', error);
      res.status(500).json({ message: 'Failed to fetch milestones' });
    }
  });

  app.post('/api/commissions/:commissionId/milestones', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const milestone = await storage.createCommissionMilestone({
        commissionId: req.params.commissionId,
        ...req.body,
      });
      res.json(milestone);
    } catch (error) {
      console.error('Error creating milestone:', error);
      res.status(500).json({ message: 'Failed to create milestone' });
    }
  });

  app.patch('/api/milestones/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const milestone = await storage.updateCommissionMilestone(req.params.id, req.body);
      res.json(milestone);
    } catch (error) {
      console.error('Error updating milestone:', error);
      res.status(500).json({ message: 'Failed to update milestone' });
    }
  });

  app.delete('/api/milestones/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      await storage.deleteCommissionMilestone(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting milestone:', error);
      res.status(500).json({ message: 'Failed to delete milestone' });
    }
  });

  // Invoice routes
  app.get('/api/invoices', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const type = (req.query.type as 'issued' | 'received') || 'issued';
      const invoices = await storage.getUserInvoices(sessionUser.id, type);
      res.json(invoices);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      res.status(500).json({ message: 'Failed to fetch invoices' });
    }
  });

  app.get('/api/invoices/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      if (invoice.issuerId !== sessionUser.id && invoice.recipientId !== sessionUser.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      res.json(invoice);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      res.status(500).json({ message: 'Failed to fetch invoice' });
    }
  });

  app.post('/api/invoices', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const invoice = await storage.createInvoice({
        ...req.body,
        invoiceNumber,
        issuerId: sessionUser.id,
      });
      // Notify recipient
      await storage.createNotification({
        userId: req.body.recipientId,
        type: 'invoice',
        title: 'New Invoice Received',
        message: `You have received a new invoice for $${req.body.total}`,
        payload: { invoiceId: invoice.id },
      });
      res.json(invoice);
    } catch (error) {
      console.error('Error creating invoice:', error);
      res.status(500).json({ message: 'Failed to create invoice' });
    }
  });

  app.patch('/api/invoices/:id/status', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { status } = req.body;
      const invoice = await storage.updateInvoiceStatus(req.params.id, status);
      res.json(invoice);
    } catch (error) {
      console.error('Error updating invoice status:', error);
      res.status(500).json({ message: 'Failed to update invoice status' });
    }
  });

  // Contract template routes
  app.get('/api/contract-templates', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      const category = req.query.category as string | undefined;
      if (sessionUser) {
        const templates = await storage.getContractTemplates(category);
        res.json(templates);
      } else {
        const templates = await storage.getPublicContractTemplates();
        res.json(templates);
      }
    } catch (error) {
      console.error('Error fetching contract templates:', error);
      res.status(500).json({ message: 'Failed to fetch templates' });
    }
  });

  app.post('/api/contract-templates', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const template = await storage.createContractTemplate({
        ...req.body,
        ownerId: sessionUser.id,
      });
      res.json(template);
    } catch (error) {
      console.error('Error creating contract template:', error);
      res.status(500).json({ message: 'Failed to create template' });
    }
  });

  // Contract routes
  app.get('/api/contracts', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const contracts = await storage.getUserContracts(sessionUser.id);
      res.json(contracts);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      res.status(500).json({ message: 'Failed to fetch contracts' });
    }
  });

  app.get('/api/contracts/:id', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const contract = await storage.getContract(req.params.id);
      if (!contract) {
        return res.status(404).json({ message: 'Contract not found' });
      }
      if (contract.creatorId !== sessionUser.id && contract.counterpartyId !== sessionUser.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      res.json(contract);
    } catch (error) {
      console.error('Error fetching contract:', error);
      res.status(500).json({ message: 'Failed to fetch contract' });
    }
  });

  app.post('/api/contracts', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const contract = await storage.createContract({
        ...req.body,
        creatorId: sessionUser.id,
      });
      // Notify counterparty
      await storage.createNotification({
        userId: req.body.counterpartyId,
        type: 'contract',
        title: 'New Contract for Review',
        message: `You have received a new contract: ${req.body.title}`,
        payload: { contractId: contract.id },
      });
      res.json(contract);
    } catch (error) {
      console.error('Error creating contract:', error);
      res.status(500).json({ message: 'Failed to create contract' });
    }
  });

  app.post('/api/contracts/:id/sign', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const contract = await storage.signContract(req.params.id, sessionUser.id);
      res.json(contract);
    } catch (error: any) {
      console.error('Error signing contract:', error);
      res.status(400).json({ message: error.message || 'Failed to sign contract' });
    }
  });

  // Forum subscription routes
  app.post('/api/forum-posts/:postId/subscribe', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const subscription = await storage.subscribeToPost({
        userId: sessionUser.id,
        postId: req.params.postId,
      });
      res.json(subscription);
    } catch (error) {
      console.error('Error subscribing to post:', error);
      res.status(500).json({ message: 'Failed to subscribe' });
    }
  });

  app.delete('/api/forum-posts/:postId/subscribe', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      await storage.unsubscribeFromPost(sessionUser.id, req.params.postId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error unsubscribing from post:', error);
      res.status(500).json({ message: 'Failed to unsubscribe' });
    }
  });

  app.get('/api/forum-posts/:postId/subscription', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.json({ isSubscribed: false });
      }
      const isSubscribed = await storage.isSubscribedToPost(sessionUser.id, req.params.postId);
      res.json({ isSubscribed });
    } catch (error) {
      console.error('Error checking subscription:', error);
      res.json({ isSubscribed: false });
    }
  });

  // User theme preference route
  app.patch('/api/user/theme', async (req, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { theme } = req.body;
      if (!['light', 'dark'].includes(theme)) {
        return res.status(400).json({ message: 'Invalid theme' });
      }
      await storage.updateUser(sessionUser.id, { themePreference: theme });
      res.json({ success: true, theme });
    } catch (error) {
      console.error('Error updating theme:', error);
      res.status(500).json({ message: 'Failed to update theme' });
    }
  });

  // ============================================================
  // Auth Enhancement Routes
  // ============================================================

  app.post('/api/auth/request-password-reset', authRateLimit, async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const user = await storage.getUserByEmail(email);
      if (user) {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
        await storage.createPasswordResetToken({ userId: user.id, token, expiresAt });
      }
      res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid email address' });
      }
      console.error('Password reset request error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/auth/reset-password', authRateLimit, async (req, res) => {
    try {
      const { token, newPassword } = z.object({
        token: z.string(),
        newPassword: z.string().min(8),
      }).parse(req.body);

      const resetToken = await storage.getPasswordResetToken(token);
      if (!resetToken) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }
      if (new Date() > resetToken.expiresAt) {
        return res.status(400).json({ message: 'Reset token has expired' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUser(resetToken.userId, { password: hashedPassword });
      await storage.markPasswordResetTokenUsed(resetToken.id);

      res.json({ message: 'Password has been reset successfully' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/auth/verify-email/:token', async (req, res) => {
    try {
      const { token } = req.params;
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: 'Invalid verification token' });
      }
      if (user.verificationTokenExpiry && new Date() > user.verificationTokenExpiry) {
        return res.status(400).json({ message: 'Verification token has expired' });
      }
      await storage.updateUser(user.id, {
        isVerified: true,
        isActive: true,
        verificationToken: null,
        verificationTokenExpiry: null,
      });
      res.json({ message: 'Email verified successfully' });
    } catch (error) {
      console.error('Email verification error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/auth/resend-verification', async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      if (user.isVerified) {
        return res.status(400).json({ message: 'Email is already verified' });
      }
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await storage.updateUser(user.id, { verificationToken, verificationTokenExpiry });
      res.json({ message: 'Verification email resent', verificationUrl: `/verify-email?token=${verificationToken}` });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid email address' });
      }
      console.error('Resend verification error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Change password (authenticated users)
  app.post('/api/auth/change-password', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const { currentPassword, newPassword } = z.object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8, 'Password must be at least 8 characters'),
      }).parse(req.body);

      const user = await storage.getUserByEmail(sessionUser.email);
      if (!user || !user.password) {
        return res.status(400).json({ message: 'Cannot change password for this account type' });
      }

      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUser(user.id, { password: hashedPassword });
      
      logAudit(req, 'user.change_password', 'user', user.id);
      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Change password error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/auth/delete-account', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const { reason } = req.body || {};
      await storage.updateUser(sessionUser.id, {
        firstName: 'Deleted',
        lastName: 'User',
        email: null,
        password: null,
        profileImageUrl: null,
        isActive: false,
        deletedAt: new Date(),
        deleteReason: reason || 'User requested account deletion',
      });
      logAudit(req, 'user.delete_account', 'user', sessionUser.id);
      req.session.destroy((err: any) => {
        if (err) console.error('Session destroy error:', err);
      });
      res.json({ message: 'Account deleted successfully' });
    } catch (error) {
      console.error('Account deletion error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Consent Routes
  // ============================================================

  app.post('/api/consent', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { policyType, policyVersion } = z.object({
        policyType: z.string(),
        policyVersion: z.string(),
      }).parse(req.body);
      const record = await storage.recordConsent({
        userId: sessionUser.id,
        policyType,
        policyVersion,
        ipAddress: req.ip || req.headers['x-forwarded-for']?.toString() || null,
        userAgent: req.headers['user-agent'] || null,
      });
      res.status(201).json(record);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Consent recording error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/consent/me', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const records = await storage.getUserConsents(sessionUser.id);
      res.json(records);
    } catch (error) {
      console.error('Get consents error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Audit Log Routes (admin only)
  // ============================================================

  app.get('/api/admin/audit-logs', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const { actorId, action, targetType, limit, offset } = req.query;
      const logs = await storage.getAuditLogs({
        actorId: actorId as string,
        action: action as string,
        targetType: targetType as string,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        offset: offset ? parseInt(offset as string, 10) : undefined,
      });
      res.json(logs);
    } catch (error) {
      console.error('Get audit logs error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Report Routes
  // ============================================================

  app.post('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { targetType, targetId, reason, description } = z.object({
        targetType: z.string(),
        targetId: z.string(),
        reason: z.string(),
        description: z.string().optional(),
      }).parse(req.body);
      const report = await storage.createReport({
        reporterId: sessionUser.id,
        targetType,
        targetId,
        reason,
        description: description || null,
      });
      res.status(201).json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Create report error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/reports', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const { status } = req.query;
      const reportList = await storage.getReports(status as string | undefined);
      res.json(reportList);
    } catch (error) {
      console.error('Get reports error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.patch('/api/admin/reports/:id', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { status, resolutionNote } = z.object({
        status: z.string(),
        resolutionNote: z.string().optional(),
      }).parse(req.body);
      const report = await storage.resolveReport(req.params.id, sessionUser.id, status, resolutionNote);
      logAudit(req, 'admin.resolve_report', 'report', req.params.id, { status, resolutionNote });
      res.json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Resolve report error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Ban Routes
  // ============================================================

  app.post('/api/admin/bans', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { userId, reason, banType, expiresAt } = z.object({
        userId: z.string(),
        reason: z.string(),
        banType: z.string().default('temporary'),
        expiresAt: z.string().optional(),
      }).parse(req.body);
      const ban = await storage.createBan({
        userId,
        bannedBy: sessionUser.id,
        reason,
        banType,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      });
      logAudit(req, 'admin.ban_user', 'user', userId, { banId: ban.id, reason, banType });
      res.status(201).json(ban);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Create ban error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/admin/bans/:id', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const ban = await storage.deactivateBan(req.params.id);
      logAudit(req, 'admin.unban_user', 'ban', req.params.id, { userId: ban.userId });
      res.json(ban);
    } catch (error) {
      console.error('Deactivate ban error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/bans', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const banList = await storage.getAllBans();
      res.json(banList);
    } catch (error) {
      console.error('Get bans error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Appeal Routes
  // ============================================================

  app.post('/api/appeals', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const activeBan = await storage.getActiveBan(sessionUser.id);
      if (!activeBan) {
        return res.status(400).json({ message: 'No active ban found to appeal' });
      }
      const { banId, statement } = z.object({
        banId: z.string(),
        statement: z.string().min(1),
      }).parse(req.body);
      const appeal = await storage.createAppeal({
        banId,
        userId: sessionUser.id,
        statement,
      });
      res.status(201).json(appeal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Create appeal error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/appeals', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const { status } = req.query;
      const appealList = await storage.getAppeals(status as string | undefined);
      res.json(appealList);
    } catch (error) {
      console.error('Get appeals error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.patch('/api/admin/appeals/:id', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { status, reviewNote } = z.object({
        status: z.string(),
        reviewNote: z.string().optional(),
      }).parse(req.body);
      const appeal = await storage.reviewAppeal(req.params.id, sessionUser.id, status, reviewNote);
      res.json(appeal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Review appeal error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Payment Transaction Routes
  // ============================================================

  app.get('/api/payments/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const txns = await storage.getUserPaymentTransactions(sessionUser.id);
      res.json(txns);
    } catch (error) {
      console.error('Get payment transactions error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/payments/transactions', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const { limit, offset } = req.query;
      const txns = await storage.getAllPaymentTransactions(
        limit ? parseInt(limit as string, 10) : undefined,
        offset ? parseInt(offset as string, 10) : undefined
      );
      res.json(txns);
    } catch (error) {
      console.error('Get all payment transactions error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/admin/refunds', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const { paymentTransactionId, amount, reason, notes } = z.object({
        paymentTransactionId: z.string(),
        amount: z.number().positive(),
        reason: z.string(),
        notes: z.string().optional(),
      }).parse(req.body);

      const transaction = await storage.getPaymentTransaction(paymentTransactionId);
      if (!transaction) {
        return res.status(404).json({ message: 'Payment transaction not found' });
      }

      if (transaction.status !== 'succeeded' && transaction.status !== 'partially_refunded') {
        return res.status(400).json({ message: `Cannot refund a transaction with status: ${transaction.status}` });
      }

      const amountInCents = Math.round(amount * 100);

      if (amountInCents <= 0) {
        return res.status(400).json({ message: 'Refund amount must be positive' });
      }

      const existingRefunds = await storage.getPaymentRefunds(paymentTransactionId);
      const totalRefundedCents = existingRefunds
        .filter(r => r.status === 'succeeded')
        .reduce((sum, r) => sum + r.amount, 0);
      const remainingRefundable = transaction.amount - totalRefundedCents;

      if (amountInCents > remainingRefundable) {
        return res.status(400).json({
          message: `Refund amount ($${amount.toFixed(2)}) exceeds remaining refundable balance ($${(remainingRefundable / 100).toFixed(2)}). Original: $${(transaction.amount / 100).toFixed(2)}, already refunded: $${(totalRefundedCents / 100).toFixed(2)}`
        });
      }

      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(503).json({ message: 'Payment processing is not configured' });
      }

      if (!transaction.stripePaymentIntentId) {
        return res.status(400).json({ message: 'No Stripe payment intent associated with this transaction' });
      }

      const refund = await storage.createRefund({
        paymentTransactionId,
        amount: amountInCents,
        reason,
        issuedBy: sessionUser.id,
        notes: notes || null,
      });

      try {
        const Stripe = (await import('stripe')).default;
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
          apiVersion: "2025-08-27.basil",
        });
        const stripeRefund = await stripe.refunds.create({
          payment_intent: transaction.stripePaymentIntentId,
          amount: amountInCents,
          reason: reason === 'fraudulent' ? 'fraudulent' : reason === 'duplicate' ? 'duplicate' : 'requested_by_customer',
        });
        await storage.updateRefundStatus(refund.id, 'succeeded', stripeRefund.id);
        await storage.updatePaymentTransaction(
          paymentTransactionId,
          { status: amountInCents >= transaction.amount ? 'refunded' : 'partially_refunded' }
        );
      } catch (stripeError: any) {
        await storage.updateRefundStatus(refund.id, 'failed');
        logAudit(req, 'admin.refund_stripe_failed', 'payment', paymentTransactionId, { error: stripeError.message });
        return res.status(502).json({ message: 'Stripe refund failed: ' + stripeError.message, refund });
      }

      logAudit(req, 'admin.issue_refund', 'payment', paymentTransactionId, { refundId: refund.id, amountCents: amountInCents, reason });
      res.status(201).json(refund);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/refunds', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const { limit, offset } = req.query;
      const refundList = await storage.getAllRefunds(
        limit ? parseInt(limit as string, 10) : undefined,
        offset ? parseInt(offset as string, 10) : undefined
      );
      res.json(refundList);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Soft Delete Portfolio Routes
  // ============================================================

  app.post('/api/portfolio-files/:id/soft-delete', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const file = await storage.softDeletePortfolioFile(req.params.id, sessionUser.id);
      if (!file) {
        return res.status(404).json({ message: 'File not found or access denied' });
      }
      res.json(file);
    } catch (error) {
      console.error('Soft delete file error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/portfolio-files/:id/restore', isAuthenticated, async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (!sessionUser) return res.status(401).json({ message: 'Unauthorized' });
      const file = await storage.restorePortfolioFile(req.params.id, sessionUser.id);
      if (!file) {
        return res.status(404).json({ message: 'File not found or access denied' });
      }
      res.json(file);
    } catch (error) {
      console.error('Restore file error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ============================================================
  // Analytics Routes (admin only)
  // ============================================================

  app.get('/api/admin/analytics/overview', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [totalUsersResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(users);
      const [signupsThisMonthResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(users)
        .where(dsql`${users.createdAt} >= ${startOfMonth}`);
      const [activeUsersResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(users)
        .where(dsql`${users.isActive} = true`);
      const [totalUploadsResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(portfolioFiles);
      const [totalRevenueResult] = await db.select({ total: dsql<number>`coalesce(sum(${paymentTransactions.amount}), 0)::int` }).from(paymentTransactions)
        .where(dsql`${paymentTransactions.status} = 'succeeded'`);

      res.json({
        totalUsers: totalUsersResult.count,
        signupsThisMonth: signupsThisMonthResult.count,
        activeUsers: activeUsersResult.count,
        totalUploads: totalUploadsResult.count,
        totalRevenue: totalRevenueResult.total,
      });
    } catch (error) {
      console.error('Analytics overview error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/admin/analytics/engagement', isAuthenticated, isAdminOrModerator, async (req: any, res) => {
    try {
      const [postsResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(forumPosts);
      const [applicationsResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(applications);
      const [messagesResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(messages);
      const [jobsResult] = await db.select({ count: dsql<number>`count(*)::int` }).from(jobs);

      res.json({
        forumPosts: postsResult.count,
        jobApplications: applicationsResult.count,
        messages: messagesResult.count,
        jobListings: jobsResult.count,
      });
    } catch (error) {
      console.error('Analytics engagement error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}