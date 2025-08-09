import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertArtistProfileSchema,
  insertPortfolioItemSchema,
  insertJobSchema,
  insertApplicationSchema,
  insertCommissionSchema,
  insertMessageSchema 
} from "@shared/schema";
import multer from 'multer';
import path from 'path';

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Include artist profile if user is an artist
      if (user.userType === 'artist') {
        const artistProfile = await storage.getArtistProfile(userId);
        res.json({ ...user, artistProfile });
      } else {
        res.json(user);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Update user type after registration
  app.patch('/api/auth/user/type', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { userType } = req.body;
      
      if (!['artist', 'employer', 'client'].includes(userType)) {
        return res.status(400).json({ message: "Invalid user type" });
      }
      
      const user = await storage.upsertUser({
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
        userType,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user type:", error);
      res.status(500).json({ message: "Failed to update user type" });
    }
  });

  // Artist profile routes
  app.post('/api/artist-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'artist') {
        return res.status(403).json({ message: "Only artists can create profiles" });
      }
      
      const profileData = insertArtistProfileSchema.parse({
        ...req.body,
        userId,
      });
      
      const profile = await storage.createArtistProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating artist profile:", error);
      res.status(500).json({ message: "Failed to create artist profile" });
    }
  });

  app.get('/api/artist-profiles', async (req, res) => {
    try {
      const { limit = 20, offset = 0, search, specialty } = req.query;
      
      let profiles;
      if (search || specialty) {
        profiles = await storage.searchArtistProfiles(
          search as string || '', 
          specialty as string
        );
      } else {
        profiles = await storage.getArtistProfiles(
          parseInt(limit as string), 
          parseInt(offset as string)
        );
      }
      
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching artist profiles:", error);
      res.status(500).json({ message: "Failed to fetch artist profiles" });
    }
  });

  app.get('/api/artist-profiles/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getArtistProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Artist profile not found" });
      }
      
      // Get portfolio items
      const portfolioItems = await storage.getPortfolioItems(profile.id);
      
      res.json({ ...profile, portfolioItems });
    } catch (error) {
      console.error("Error fetching artist profile:", error);
      res.status(500).json({ message: "Failed to fetch artist profile" });
    }
  });

  app.patch('/api/artist-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = req.body;
      
      const profile = await storage.updateArtistProfile(userId, profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error updating artist profile:", error);
      res.status(500).json({ message: "Failed to update artist profile" });
    }
  });

  // Portfolio routes
  app.post('/api/portfolio', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const artistProfile = await storage.getArtistProfile(userId);
      
      if (!artistProfile) {
        return res.status(404).json({ message: "Artist profile not found" });
      }
      
      if (!req.file) {
        return res.status(400).json({ message: "Image file is required" });
      }
      
      // In a production app, you'd upload to a cloud storage service here
      // For now, we'll use a placeholder URL
      const imageUrl = `/uploads/${req.file.filename}`;
      
      const portfolioData = insertPortfolioItemSchema.parse({
        ...req.body,
        artistProfileId: artistProfile.id,
        imageUrl,
      });
      
      const portfolioItem = await storage.addPortfolioItem(portfolioData);
      res.status(201).json(portfolioItem);
    } catch (error) {
      console.error("Error adding portfolio item:", error);
      res.status(500).json({ message: "Failed to add portfolio item" });
    }
  });

  app.get('/api/portfolio/:artistProfileId', async (req, res) => {
    try {
      const { artistProfileId } = req.params;
      const portfolioItems = await storage.getPortfolioItems(artistProfileId);
      res.json(portfolioItems);
    } catch (error) {
      console.error("Error fetching portfolio items:", error);
      res.status(500).json({ message: "Failed to fetch portfolio items" });
    }
  });

  app.delete('/api/portfolio/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const artistProfile = await storage.getArtistProfile(userId);
      
      if (!artistProfile) {
        return res.status(404).json({ message: "Artist profile not found" });
      }
      
      await storage.deletePortfolioItem(id, artistProfile.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting portfolio item:", error);
      res.status(500).json({ message: "Failed to delete portfolio item" });
    }
  });

  // Job routes
  app.post('/api/jobs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'employer') {
        return res.status(403).json({ message: "Only employers can post jobs" });
      }
      
      const jobData = insertJobSchema.parse({
        ...req.body,
        employerId: userId,
      });
      
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      console.error("Error creating job:", error);
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  app.get('/api/jobs', async (req, res) => {
    try {
      const { limit = 20, offset = 0, search, jobType, location } = req.query;
      
      let jobs;
      if (search || jobType || location) {
        jobs = await storage.searchJobs(
          search as string, 
          jobType as string, 
          location as string
        );
      } else {
        jobs = await storage.getJobs(
          parseInt(limit as string), 
          parseInt(offset as string)
        );
      }
      
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.get('/api/jobs/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const job = await storage.getJob(id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.get('/api/my-jobs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobs = await storage.getUserJobs(userId);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching user jobs:", error);
      res.status(500).json({ message: "Failed to fetch user jobs" });
    }
  });

  // Application routes
  app.post('/api/applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'artist') {
        return res.status(403).json({ message: "Only artists can apply to jobs" });
      }
      
      const applicationData = insertApplicationSchema.parse({
        ...req.body,
        artistId: userId,
      });
      
      const application = await storage.createApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      console.error("Error creating application:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  app.get('/api/jobs/:jobId/applications', isAuthenticated, async (req: any, res) => {
    try {
      const { jobId } = req.params;
      const userId = req.user.claims.sub;
      
      // Check if user owns the job
      const job = await storage.getJob(jobId);
      if (!job || job.employerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const applications = await storage.getJobApplications(jobId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching job applications:", error);
      res.status(500).json({ message: "Failed to fetch job applications" });
    }
  });

  app.get('/api/my-applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const applications = await storage.getUserApplications(userId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching user applications:", error);
      res.status(500).json({ message: "Failed to fetch user applications" });
    }
  });

  // Commission routes
  app.post('/api/commissions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'client') {
        return res.status(403).json({ message: "Only clients can request commissions" });
      }
      
      const commissionData = insertCommissionSchema.parse({
        ...req.body,
        clientId: userId,
      });
      
      const commission = await storage.createCommission(commissionData);
      res.status(201).json(commission);
    } catch (error) {
      console.error("Error creating commission:", error);
      res.status(500).json({ message: "Failed to create commission" });
    }
  });

  app.get('/api/commissions', async (req, res) => {
    try {
      const { limit = 20, offset = 0 } = req.query;
      const commissions = await storage.getCommissions(
        parseInt(limit as string), 
        parseInt(offset as string)
      );
      res.json(commissions);
    } catch (error) {
      console.error("Error fetching commissions:", error);
      res.status(500).json({ message: "Failed to fetch commissions" });
    }
  });

  app.get('/api/my-commissions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const type = user.userType === 'client' ? 'client' : 'artist';
      const commissions = await storage.getUserCommissions(userId, type);
      res.json(commissions);
    } catch (error) {
      console.error("Error fetching user commissions:", error);
      res.status(500).json({ message: "Failed to fetch user commissions" });
    }
  });

  // Message routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId: userId,
      });
      
      const message = await storage.sendMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getUserMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/conversations/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { otherUserId } = req.params;
      const messages = await storage.getConversation(userId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.patch('/api/messages/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markMessageAsRead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
