import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AIAssistant from "@/components/ai-assistant";
import { Star, Shield, Palette, Building, Handshake, Trophy, Play, Clock, Users, Bookmark, Search } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  // No automatic redirects - landing page is now the main page for everyone
  const [selectedUserType, setSelectedUserType] = useState<string | null>(null);

  const handleGetStarted = async () => {
    try {
      const response = await fetch("/api/demo-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "demo@example.com",
          userType: selectedUserType || "client"
        }),
      });
      
      if (response.ok) {
        // Navigate to profile page after successful login
        window.location.href = "/home";
      }
    } catch (error) {
      // Fallback to OIDC login
      if (selectedUserType) {
        window.location.href = `/api/login?userType=${selectedUserType}`;
      } else {
        window.location.href = "/api/login";
      }
    }
  };

  const handleSignIn = () => {
    window.location.href = "/api/login";
  };

  const featuredArtists = [
    {
      name: "Maya Rodriguez",
      specialty: "Digital Illustrator",
      bio: "Specialized in character design and concept art for games and animation studios.",
      rating: 4.9,
      projects: 127,
      avatar: "MR",
      verified: true
    },
    {
      name: "Alex Chen",
      specialty: "Brand Designer",
      bio: "Creating memorable brand identities and logos for startups and established businesses.",
      rating: 5.0,
      projects: 89,
      avatar: "AC",
      verified: true
    },
    {
      name: "David Kim",
      specialty: "3D Artist",
      bio: "Expert in 3D modeling, animation, and architectural visualization for various industries.",
      rating: 4.8,
      projects: 156,
      avatar: "DK",
      verified: true
    }
  ];

  const recentJobs = [
    {
      title: "Senior UI/UX Designer",
      company: "TechFlow Inc.",
      description: "We're seeking a creative UI/UX designer to join our product team and help design the next generation of our platform.",
      type: "Full-time",
      location: "Remote",
      salary: "$80K - $120K",
      posted: "2 days ago",
      applicants: 23,
      companyInitial: "T",
      companyColor: "from-blue-500 to-purple-600"
    },
    {
      title: "Freelance Illustrator",
      company: "Creative Studios",
      description: "Looking for a talented illustrator to create custom artwork for our upcoming children's book series.",
      type: "Project-based",
      location: "Remote",
      salary: "$5K - $15K",
      posted: "5 hours ago",
      applicants: 8,
      companyInitial: "C",
      companyColor: "from-green-500 to-teal-600"
    },
    {
      title: "Motion Graphics Designer",
      company: "GrowthCo Marketing",
      description: "Join our marketing team to create engaging motion graphics and animations for social media and advertising campaigns.",
      type: "Contract",
      location: "Hybrid",
      salary: "$60/hour",
      posted: "1 day ago",
      applicants: 15,
      companyInitial: "G",
      companyColor: "from-purple-500 to-pink-600"
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="landing-page">
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50" data-testid="navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a href="/" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo-link">
                <h1 className="text-2xl font-inter font-bold text-primary" data-testid="logo">ArtConnect</h1>
              </a>
            </div>

            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <a href="/browse-artists" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-browse-artists">Browse Artists</a>
                <a href="/jobs" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-find-jobs">Job Board</a>
                <a href="/commission" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-post-commission">Commission Work</a>
                <a href="/about" className="text-neutral-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-about-us">About Us</a>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.location.href = "/browse-artists"}
                  className="flex items-center space-x-2 ml-4"
                  data-testid="nav-search-button"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </Button>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-2">
                    <a href="/home" className="cursor-pointer hover:opacity-80 transition-opacity" data-testid="profile-link">
                      <img 
                        src={user?.profileImageUrl || "https://replit.com/public/images/mark.png"} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                        data-testid="profile-image"
                      />
                    </a>
                  </div>
                  <Button onClick={() => window.location.href = "/api/logout"} variant="outline" className="text-neutral-600 hover:text-neutral-800" data-testid="button-logout">
                    Logout
                  </Button>
                </>
              ) : (
                <Button onClick={handleGetStarted} className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="button-sign-in-register">
                  Sign in/Register
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20 lg:py-28" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20" data-testid="verified-badge">
                  <Shield className="w-4 h-4 mr-1" />
                  Verified Artists Only
                </Badge>
              </div>
              <h1 className="text-4xl lg:text-6xl font-inter font-bold text-neutral-800 leading-tight mb-6" data-testid="hero-title">
                Connect with 
                <span className="text-primary block">Professional</span>
                <span className="text-secondary block">Artists</span>
              </h1>
              <p className="text-xl text-neutral-600 mb-8 leading-relaxed" data-testid="hero-description">
                The premier platform connecting verified artists with employers and clients. Showcase portfolios, find opportunities, and collaborate on creative projects.
              </p>
              
              {/* User Type Selection */}
              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <Button
                  variant={selectedUserType === 'artist' ? 'default' : 'outline'}
                  className={`h-auto p-6 flex flex-col items-center space-y-2 ${
                    selectedUserType === 'artist' 
                      ? 'bg-primary text-white border-primary' 
                      : 'bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white'
                  }`}
                  onClick={() => setSelectedUserType('artist')}
                  data-testid="user-type-artist"
                >
                  <Palette className="w-6 h-6" />
                  I Create Art
                </Button>
                <Button
                  variant={selectedUserType === 'employer' ? 'default' : 'outline'}
                  className={`h-auto p-6 flex flex-col items-center space-y-2 ${
                    selectedUserType === 'employer' 
                      ? 'bg-primary text-white border-primary' 
                      : 'bg-white border-2 border-neutral-300 text-neutral-700 hover:border-primary hover:text-primary'
                  }`}
                  onClick={() => setSelectedUserType('employer')}
                  data-testid="user-type-employer"
                >
                  <Building className="w-6 h-6" />
                  I Hire Artists
                </Button>
                <Button
                  variant={selectedUserType === 'client' ? 'default' : 'outline'}
                  className={`h-auto p-6 flex flex-col items-center space-y-2 ${
                    selectedUserType === 'client' 
                      ? 'bg-secondary text-white border-secondary' 
                      : 'bg-white border-2 border-neutral-300 text-neutral-700 hover:border-secondary hover:text-secondary'
                  }`}
                  onClick={() => setSelectedUserType('client')}
                  data-testid="user-type-client"
                >
                  <Handshake className="w-6 h-6" />
                  I Buy Art
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={handleGetStarted} data-testid="button-get-started-main">
                  Get Started Today
                </Button>
                <Button size="lg" variant="outline" data-testid="button-watch-demo">
                  <Play className="w-4 h-4 mr-2" />
                  Watch Demo
                </Button>
              </div>
            </div>

            <div className="relative">
              <Card className="transform rotate-3 hover:rotate-0 transition-transform duration-300 shadow-2xl" data-testid="preview-card">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4 border-b border-neutral-200 pb-3">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12" data-testid="preview-artist-avatar">
                        <AvatarFallback>SC</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-neutral-800" data-testid="preview-artist-name">Sarah Chen</h3>
                        <p className="text-sm text-neutral-500" data-testid="preview-artist-specialty">Digital Illustrator</p>
                      </div>
                      <div className="ml-auto">
                        <Badge className="bg-accent text-white" data-testid="preview-verified-badge">
                          <Shield className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 h-16 w-full" data-testid="preview-portfolio-1"></div>
                      <div className="rounded-lg bg-gradient-to-br from-green-500 to-teal-600 h-16 w-full" data-testid="preview-portfolio-2"></div>
                      <div className="rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 h-16 w-full" data-testid="preview-portfolio-3"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artists */}
      <section id="featured" className="py-20 bg-white" data-testid="featured-artists-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-4" data-testid="featured-artists-title">
              Featured Artists
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto" data-testid="featured-artists-subtitle">
              Discover talented, verified artists ready to bring your vision to life
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredArtists.map((artist, index) => (
              <Card key={index} className="hover:shadow-xl transition-shadow duration-300 border border-neutral-100" data-testid={`artist-card-${index}`}>
                <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                  <div className="text-6xl font-bold text-primary/20" data-testid={`artist-cover-${index}`}>
                    {artist.specialty.split(' ')[0]}
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Avatar data-testid={`artist-avatar-${index}`}>
                      <AvatarFallback>{artist.avatar}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-semibold text-neutral-800" data-testid={`artist-name-${index}`}>{artist.name}</h3>
                      <p className="text-sm text-neutral-500" data-testid={`artist-specialty-${index}`}>{artist.specialty}</p>
                    </div>
                    {artist.verified && (
                      <Badge variant="secondary" className="bg-accent/10 text-accent" data-testid={`artist-verified-${index}`}>
                        <Shield className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-neutral-600 text-sm mb-4" data-testid={`artist-bio-${index}`}>{artist.bio}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-neutral-500">
                      <span data-testid={`artist-rating-${index}`}>
                        <Star className="w-4 h-4 inline text-yellow-400 mr-1" />
                        {artist.rating}
                      </span>
                      <span data-testid={`artist-projects-${index}`}>{artist.projects} projects</span>
                    </div>
                    <Button variant="ghost" size="sm" data-testid={`artist-view-profile-${index}`}>
                      View Profile →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button size="lg" data-testid="button-browse-all-artists">
              Browse All Artists
            </Button>
          </div>
        </div>
      </section>

      {/* Recent Jobs */}
      <section id="jobs" className="py-20 bg-neutral-50" data-testid="recent-jobs-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-4" data-testid="recent-jobs-title">
              Latest Opportunities
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto" data-testid="recent-jobs-subtitle">
              Fresh job postings from companies looking for creative talent
            </p>
          </div>

          <div className="space-y-6">
            {recentJobs.map((job, index) => (
              <Card key={index} className="p-6 hover:shadow-md transition-shadow border border-neutral-200" data-testid={`job-card-${index}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-12 h-12 bg-gradient-to-br ${job.companyColor} rounded-lg flex items-center justify-center`} data-testid={`job-company-logo-${index}`}>
                        <span className="text-white font-bold text-lg">{job.companyInitial}</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-neutral-800" data-testid={`job-title-${index}`}>{job.title}</h3>
                        <p className="text-neutral-600" data-testid={`job-company-${index}`}>{job.company}</p>
                      </div>
                    </div>
                    <p className="text-neutral-600 mb-4" data-testid={`job-description-${index}`}>
                      {job.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <Badge variant={job.type === 'Full-time' ? 'default' : 'secondary'} data-testid={`job-type-${index}`}>
                        {job.type}
                      </Badge>
                      <Badge variant="outline" data-testid={`job-location-${index}`}>{job.location}</Badge>
                      <Badge className="bg-accent/10 text-accent" data-testid={`job-salary-${index}`}>{job.salary}</Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-neutral-500">
                      <span data-testid={`job-posted-${index}`}>
                        <Clock className="w-4 h-4 inline mr-1" />
                        Posted {job.posted}
                      </span>
                      <span data-testid={`job-applicants-${index}`}>
                        <Users className="w-4 h-4 inline mr-1" />
                        {job.applicants} applicants
                      </span>
                    </div>
                  </div>
                  <div className="ml-6 flex flex-col space-y-3">
                    <Button data-testid={`job-apply-${index}`}>
                      Apply Now
                    </Button>
                    <Button variant="ghost" size="sm" data-testid={`job-save-${index}`}>
                      <Bookmark className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button size="lg" data-testid="button-view-all-jobs">
              View All Jobs
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white" data-testid="how-it-works-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-4" data-testid="how-it-works-title">
              How ArtConnect Works
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto" data-testid="how-it-works-subtitle">
              Our streamlined process ensures quality connections and successful collaborations
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            <div className="text-center" data-testid="step-1">
              <div className="bg-primary/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-inter font-semibold text-neutral-800 mb-4">Get Verified</h3>
              <p className="text-neutral-600 leading-relaxed">
                Submit your portfolio for verification. Our team reviews every submission to ensure only authentic, human-created art is featured on our platform.
              </p>
            </div>

            <div className="text-center" data-testid="step-2">
              <div className="bg-secondary/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Handshake className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-xl font-inter font-semibold text-neutral-800 mb-4">Connect & Apply</h3>
              <p className="text-neutral-600 leading-relaxed">
                Browse opportunities, apply to jobs, or receive commission requests. Our matching system connects you with the right collaborators for your skills.
              </p>
            </div>

            <div className="text-center" data-testid="step-3">
              <div className="bg-accent/10 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-inter font-semibold text-neutral-800 mb-4">Create & Deliver</h3>
              <p className="text-neutral-600 leading-relaxed">
                Collaborate seamlessly with built-in messaging, track project progress, and deliver exceptional results with our integrated workflow tools.
              </p>
            </div>
          </div>

          {/* Statistics */}
          <Card className="mt-20 bg-gradient-to-r from-primary/5 to-secondary/5 border-0" data-testid="statistics-card">
            <CardContent className="p-8 lg:p-12">
              <div className="grid md:grid-cols-4 gap-8 text-center">
                <div data-testid="stat-artists">
                  <div className="text-3xl lg:text-4xl font-inter font-bold text-primary mb-2">10,000+</div>
                  <div className="text-neutral-600 font-medium">Verified Artists</div>
                </div>
                <div data-testid="stat-projects">
                  <div className="text-3xl lg:text-4xl font-inter font-bold text-secondary mb-2">50,000+</div>
                  <div className="text-neutral-600 font-medium">Projects Completed</div>
                </div>
                <div data-testid="stat-satisfaction">
                  <div className="text-3xl lg:text-4xl font-inter font-bold text-accent mb-2">98%</div>
                  <div className="text-neutral-600 font-medium">Satisfaction Rate</div>
                </div>
                <div data-testid="stat-companies">
                  <div className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-2">2,500+</div>
                  <div className="text-neutral-600 font-medium">Companies Trust Us</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-br from-primary via-indigo-600 to-secondary" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-inter font-bold text-white mb-6 leading-tight" data-testid="cta-title">
            Ready to Connect with Creative Professionals?
          </h2>
          <p className="text-xl text-indigo-100 mb-12 leading-relaxed" data-testid="cta-description">
            Join thousands of artists, employers, and clients building amazing creative projects together
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-neutral-50" data-testid="button-join-artist">
              Join as Artist
            </Button>
            <Button size="lg" className="bg-secondary text-white hover:bg-pink-600" data-testid="button-post-job">
              Post a Job
            </Button>
          </div>

          <p className="text-indigo-200 mt-8 text-sm" data-testid="cta-benefits">
            No setup fees • Secure payments • 24/7 support
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-800 text-neutral-300 py-16" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div data-testid="footer-company">
              <h3 className="text-2xl font-inter font-bold text-white mb-4">ArtConnect</h3>
              <p className="text-neutral-400 mb-6 leading-relaxed">
                The premier platform connecting verified artists with opportunities and clients worldwide.
              </p>
            </div>

            <div data-testid="footer-artists">
              <h4 className="font-semibold text-white mb-4">For Artists</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Create Portfolio</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Find Jobs</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Get Verified</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Artist Resources</a></li>
              </ul>
            </div>

            <div data-testid="footer-employers">
              <h4 className="font-semibold text-white mb-4">For Employers</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Post Jobs</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Browse Artists</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Enterprise</a></li>
              </ul>
            </div>

            <div data-testid="footer-support">
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Community</a></li>
                <li><a href="#" className="text-neutral-400 hover:text-white transition-colors">Terms & Privacy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-neutral-700 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center" data-testid="footer-bottom">
            <p className="text-neutral-400 text-sm">
              © 2024 ArtConnect. All rights reserved.
            </p>
            <div className="mt-4 md:mt-0 flex items-center space-x-6 text-sm text-neutral-400">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
