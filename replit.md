# Creative Freelance Platform

## Overview

This is a full-stack creative freelance platform built with React, Express, and PostgreSQL. The application connects artists and creatives with clients seeking creative services, supporting both traditional job postings and commissioned work. The platform includes comprehensive artist profiles, portfolio management, job listings, real-time messaging, and a modern user interface built with shadcn/ui components.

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
- Profile page layout: Featured Artists section replaced with "Want to promote yourself?" section containing promotional tips and profile enhancement guidance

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
  - User management with role-based access (artist, employer, client)
  - Artist profiles with portfolios, skills, and pricing
  - Job postings with detailed requirements and budgeting
  - Commission requests for custom creative work
  - Real-time messaging system between users
  - Session storage for authentication persistence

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