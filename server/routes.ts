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

  // Demo login for development (remove this in production)
  app.post('/api/demo-login', async (req, res) => {
    try {
      const { email, userType } = req.body;
      const userEmail = email || 'demo@example.com';
      
      // Try to get existing user first
      let demoUser = await storage.getUserByEmail(userEmail);
      
      if (!demoUser) {
        // Create new user if doesn't exist
        demoUser = await storage.upsertUser({
          id: `demo-${Date.now()}`,
          email: userEmail,
          firstName: 'Demo',
          lastName: 'User',
          userType: userType || 'artist',
          isVerified: true,
        });
      } else {
        // Update user type if provided
        if (userType && userType !== demoUser.userType) {
          demoUser = await storage.upsertUser({
            ...demoUser,
            userType: userType,
          });
        }
      }
      
      // Set session
      (req.session as any).user = demoUser;
      res.json({ user: demoUser });
    } catch (error) {
      console.error('Demo login error:', error);
      res.status(500).json({ message: 'Demo login failed' });
    }
  });
  
  // Simple auth check for development
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      const sessionUser = (req.session as any)?.user;
      if (sessionUser) {
        // Include artist profile if user is an artist
        if (sessionUser.userType === 'artist') {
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
        if (user.userType === 'artist') {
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

  // Demo logout for development
  app.post('/api/demo-logout', (req, res) => {
    (req.session as any).user = null;
    res.json({ message: 'Logged out' });
  });

  // Artist Profiles Routes
  app.get('/api/artist-profiles', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const profiles = await storage.getArtistProfiles(limit);
      res.json(profiles);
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
      res.json(profile);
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
      const jobs = await storage.getJobs(limit);
      res.json(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      res.status(500).json({ message: 'Failed to fetch jobs' });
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

      const systemPrompt = `You are ArtConnect's AI Career Assistant, specializing in creative careers and job market guidance. You help artists and creatives with:

1. Career exploration and guidance for creative fields
2. Job market analysis and growth statistics
3. Salary information and industry trends
4. Skill development recommendations
5. Portfolio and application advice

When users ask about specific jobs or career fields, always search for current data including:
- Current job growth rates and projections
- Average salary ranges by location and experience
- In-demand skills and requirements
- Industry trends and opportunities
- Education and training pathways

Be conversational, encouraging, and provide actionable advice. Focus on creative industries like graphic design, digital art, photography, video production, music production, animation, UI/UX design, etc.

Context about the user's current page or previous conversation: ${context || 'General career guidance inquiry'}`;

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
              content: message
            }
          ],
          temperature: 0.7,
          max_tokens: 800,
          search_recency_filter: 'month',
          return_related_questions: false
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Perplexity API error: ${response.status} - ${errorText}`);
        throw new Error(`Perplexity API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const assistantMessage = data.choices[0]?.message?.content || "I'm sorry, I couldn't process your request right now.";

      res.json({ 
        message: assistantMessage,
        citations: data.citations || []
      });
    } catch (error) {
      console.error("AI Assistant error:", error);
      res.status(500).json({ 
        error: "I'm having trouble connecting to my knowledge base right now. Please try again in a moment." 
      });
    }
  });

  // HTTP server
  const httpServer = createServer(app);
  return httpServer;
}