# Creative Freelance Platform

## Overview

ArtConnect is a unique, purpose-driven creative freelance platform that differentiates itself from competitors like VGen through its focus on verified human artists, educational content, and social impact projects. The platform connects authentic artists with clients seeking meaningful creative work, emphasizing learning, community building, and social good over purely transactional relationships.

**Latest Enhancement (October 2025):** 3-Tiered Subscription System - Artists can now choose from Free (1 public artwork), Intermediate (5 public artworks $25/mo), or Pro (20 public artworks $50/mo) subscription tiers. The system enforces upload limits at both the upload endpoint and the visibility toggle endpoint to prevent bypassing. Artists see real-time usage tracking on their dashboard with progress bars and upgrade prompts. Private artwork remains unlimited on all tiers.

**Previous Enhancement (January 2025):** Gallery System - Artists can now upload and showcase diverse creative media including videos, images, and audio files. The comprehensive gallery supports work process clips, time-lapse creations, educational tutorials, commission progress updates, portfolio images, sketches, finished artwork, original compositions, covers, and voice work. This multimedia enhancement allows for complete demonstration of artistic skills and creative workflows across all media types.

**Implementation Status:** ✅ Complete
- **Subscription System**: Backend validation enforces limits on public artwork uploads and visibility changes. Dashboard displays usage with color-coded progress bar (green <75%, yellow 75-100%, red at limit). Subscription page (/subscription) shows all tiers with pricing and features.
- **Gallery System**: Fully integrated with user profile pages. Personal gallery management moved to profile page (home.tsx) for easier access. Three-tier system: Gallery hub (/gallery) for navigation, Public Gallery (/public-gallery) for community browsing, and integrated profile galleries for personal media management. MediaUploader supports images, videos, audio, documents with full metadata and visibility controls.

**Key Differentiators from VGen & Competitors:**
- **Open Access Model**: No invite codes or exclusivity barriers - welcome all authentic human artists vs VGen's invite-only system
- **Human-Only Art Verification**: Every artist undergoes verification to ensure 100% authentic human creativity, explicitly excluding AI-generated content
- **Educational & Career Focus**: Tutorials, mentorship, skill-building workshops - not just transactional marketplace like competitors
- **Social Impact Integration**: 20% of projects support nonprofits, education, or community initiatives with dedicated impact tracking (unique to ArtConnect)
- **All Art Forms Welcome**: Traditional art, music, photography, video - not limited to digital/anime styles like VGen
- **Purpose-Driven Community**: "Where Art Meets Purpose" - connecting artists with meaningful work vs purely commercial platforms
- **Career Development Platform**: Portfolio building, skill development, and professional growth support at every career stage

## User Preferences

- Preferred communication style: Simple, everyday language.
- Landing page: The page with "Connect with Professional Artists" is called the landing page
- Profile page: The demo user page showing "Welcome back, Client" is called the client profile page or profile page
- Logo navigation: ArtConnect logo always brings users to the landing page (main page)
- Navigation: "How it works" button changed to "About us" with dedicated About page
- Landing page: Now the main entry point for all users, regardless of authentication status
- AI Assistant Widget: Must be present on ALL pages as a floating chat button (added to Landing, Home, Jobs, Commission, Browse Artists, About pages)
- Widget consistency: The AI Career Assistant should appear identically across all pages with the same floating button interface
- Top Navigation Widget: Consistent navigation bar copied from main page applied to ALL pages with ArtConnect logo (links to main page), Browse Artists, Job Board, Commission Work, About Us, Search button, clickable profile picture icon (links to profile page) for logged in users, and authentication-aware button (Sign in/Register for logged out users, Logout for logged in users)
- Development workflow: Always restart application when finishing requests and thoroughly check code/test functionality
- Code quality assurance: Run comprehensive error checks including LSP diagnostics, TypeScript compilation, and critical file validation before each restart
- Error handling: Proactively identify and resolve database connection issues, import errors, and compilation problems
- Profile page layout: Featured Artists section replaced with "Want to promote yourself?" section containing promotional tips and profile enhancement guidance
- Platform differentiation: Focus on human-verified artists, educational content, social impact projects, and community learning to distinguish from VGen and similar platforms
- Unique positioning: "Where Art Meets Purpose" - connecting verified human artists with social impact projects
- Color scheme: Emerald for learning, purple for teaching, rose for social impact, with gradient backgrounds for visual appeal
- Career development focus: Enhanced main page with career-building emphasis, skill development sections, and portfolio showcase features
- Interactive elements: All buttons, cards, and sections now have proper click handlers and navigation functionality
- Hero section: Text box positioned at top with cycling art gallery below, featuring 4 rotating artwork displays with manual controls
- Admin Profile System: Comprehensive admin dashboard with role-based access control, content moderation queue, user management, and site content editing capabilities
- Role-based navigation: Safety Demo and Admin links only visible to admin users, hidden from regular demo profiles
- Enhanced authentication: Separate Demo Login and Admin Login buttons for easy role switching during development
- Dedicated Sign-In Page: Professional sign-in page with role-based authentication options (Artist, Client, Employer, Admin) and ArtConnect branding
- Gallery Integration: User gallery functionality integrated into profile pages for seamless media management
- Three-tier Gallery System: Hub page for navigation, public gallery for community browsing, profile-integrated personal galleries
- Subscription System: 3-tiered artist subscription model (Free: 1 artwork, Intermediate: 5 artworks, Pro: 20 artworks) with real-time usage tracking on dashboard
- Upload Limit Enforcement: Backend validates subscription tier before allowing public artwork uploads or visibility changes from private to public
- Subscription Page: Professional pricing page at /subscription displaying all tiers, features, limits, and upgrade options
- Role-Based Job Access: Only employers can post jobs; only artists can apply to jobs. Frontend and backend enforce these restrictions with clear UI feedback.
- Role-Based Commission Access: Only clients can post commission requests. Frontend hides the "Post Commission" tab for non-client users and displays an informational banner. Backend validates both session-based and OIDC authentication, returning 403 for non-client users.
- Commission Categories: Commission requests include category options (Digital Art & Illustration, Traditional Art & Painting, Photography, Video & Animation, Music & Audio, Game Art & Design, Other) to help artists find relevant opportunities.
- Job Categories: Job postings now include a required category field (Illustration, Logo Design, Character Design, Concept Art, 3D Modeling, Animation, Motion Graphics, Photography, Music, Video Editing, Web Design, Other) to help classify creative opportunities. Categories are displayed as purple badges on job listings.
- Dynamic Category Filters: Career Hub quick filters dynamically show only categories that have active job postings, including "other" category. Search functionality includes category matching with underscore-to-space conversion for natural language queries.
- Job Budget System: Job postings capture min and max budget values with flexible budget type (hourly or project-based). Budget information is prominently displayed in job listings and the edit form, helping artists understand compensation ranges before applying.
- Forum System: Community forum integrated with database for real-time discussions. Users can create posts in categories (General Discussion, Showcase Your Work, Tutorials & Tips, Job Opportunities, Photography, Music & Audio). Posts display author name, category badges, reply/view counts, and timestamps. Only posts created on the website are shown (no mock data). Full authentication required to create posts. Category post counts and last post timestamps are dynamically calculated from actual database posts and update in real-time. Active members count shows the number of unique users who have created forum posts. Forum statistics (Total Posts, Active Members, Categories) are all dynamically calculated from actual data.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the client application
- **Vite** as the build tool and development server with hot module replacement
- **Wouter** for lightweight client-side routing instead of React Router
- **shadcn/ui** component library based on Radix UI primitives for consistent design
- **Tailwind CSS** for styling with custom design tokens and neutral color palette
- **TanStack Query** for server state management and API caching
- **React Hook Form** with Zod validation for form handling

### Backend Architecture  
- **Express.js** server with TypeScript support
- **RESTful API** design with comprehensive route structure
- **Replit Auth** integration using OpenID Connect for authentication
- **Express sessions** with PostgreSQL storage for session management
- **Multer** for file upload handling (portfolio images)
- **Custom storage layer** abstracting database operations

### Database Design
- **PostgreSQL** with Neon serverless driver for cloud deployment
- **Drizzle ORM** for type-safe database operations and migrations
- **Schema-driven development** with shared types between client and server
- **Relational data model** supporting:
  - User management with role-based access (artist, employer, client, admin, moderator)
  - Artist profiles with portfolios, skills, and pricing
  - Job postings with detailed requirements and budgeting
  - Commission requests for custom creative work
  - Real-time messaging system between users
  - Session storage for authentication persistence
  - Admin management system with moderation queues, violation tracking, and content management

### Authentication & Authorization
- **Replit OIDC** integration for secure authentication
- **Session-based** authentication with secure HTTP-only cookies
- **Role-based access control** with user types (artist, employer, client)
- **Passport.js** strategy for OpenID Connect implementation
- **Memoized OIDC configuration** for performance optimization

### File Management & Object Storage
- **Google Cloud Storage integration** via Replit Object Storage with secure bucket management
- **Comprehensive file upload support** for 20+ file types including:
  - Documents: .txt, .doc, .docx, .pdf, .xls, .xlsx, .ppt, .pptx, .csv
  - Images: .jpg, .jpeg, .png, .gif, .bmp, .tiff
  - Media: .mp3, .wav, .aac, .wma, .mp4, .avi, .mov, .wmv, .mkv
  - Archives: .zip, .rar, .7z, .tar, .gz
  - System/Web files: .exe, .bat, .dll, .html, .htm, .xml, .json, .yml
- **ObjectUploader component** with modal interface for file selection and progress tracking
- **Secure file access control** with ACL policies for private user files
- **Configurable upload limits** (100MB per file, 10 files maximum per upload)
- **Portfolio management** with direct-to-storage uploads and metadata handling

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless** - PostgreSQL serverless driver for cloud database connections
- **drizzle-orm** and **drizzle-kit** - Type-safe ORM with migration support
- **@tanstack/react-query** - Server state management and caching library
- **express** with TypeScript support for the backend API server

### Authentication & Session Management
- **openid-client** and **passport** - OpenID Connect authentication with Replit
- **express-session** with **connect-pg-simple** - PostgreSQL-backed session storage
- **memoizee** - Function memoization for performance optimization

### UI Component Libraries  
- **@radix-ui/** components - Accessible UI primitives (dialogs, dropdowns, forms, etc.)
- **tailwindcss** - Utility-first CSS framework with custom design system
- **class-variance-authority** - Type-safe variant styling for components
- **lucide-react** - Consistent icon library

### Form Handling & Validation
- **react-hook-form** - Performant form library with minimal re-renders  
- **@hookform/resolvers** with **zod** - Schema validation integration
- **drizzle-zod** - Auto-generated Zod schemas from database schema

### Development & Build Tools
- **vite** - Fast build tool with hot module replacement
- **tsx** - TypeScript execution for development server
- **esbuild** - Fast JavaScript bundler for production builds
- **@replit/vite-plugin** suite - Replit-specific development enhancements

### Utility Libraries
- **date-fns** - Date manipulation and formatting
- **clsx** and **tailwind-merge** - Conditional CSS class management
- **multer** - File upload middleware for Express
- **ws** - WebSocket support for real-time features