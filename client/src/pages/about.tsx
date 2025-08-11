import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import AIAssistant from "@/components/ai-assistant";
import { Shield, Users, Heart, Target, Zap, Globe, Search, Play } from "lucide-react";
import { Link } from "wouter";

export default function About() {
  const { isAuthenticated, user } = useAuth();
  
  const handleGetStarted = async () => {
    window.location.href = "/";
  };

  const handleSignIn = () => {
    window.location.href = "/api/login";
  };
  const teamMembers = [
    {
      name: "Sarah Johnson",
      role: "CEO & Founder",
      bio: "Former creative director with 10+ years connecting artists with opportunities.",
      avatar: "SJ",
      specialty: "Platform Strategy"
    },
    {
      name: "Michael Chen",
      role: "CTO",
      bio: "Tech veteran passionate about building tools that empower creative communities.",
      avatar: "MC",
      specialty: "Technology"
    },
    {
      name: "Elena Rodriguez",
      role: "Head of Artist Relations",
      bio: "Professional artist and advocate for creative professionals worldwide.",
      avatar: "ER",
      specialty: "Community"
    }
  ];

  const values = [
    {
      icon: <Shield className="w-8 h-8 text-primary" />,
      title: "Trust & Verification",
      description: "Every artist is verified to ensure quality and authenticity for our community."
    },
    {
      icon: <Heart className="w-8 h-8 text-secondary" />,
      title: "Supporting Creatives",
      description: "We believe creative work deserves fair compensation and recognition."
    },
    {
      icon: <Globe className="w-8 h-8 text-accent" />,
      title: "Global Community",
      description: "Connecting artists and clients across borders to create amazing work together."
    }
  ];

  const stats = [
    { number: "50K+", label: "Verified Artists" },
    { number: "200K+", label: "Projects Completed" },
    { number: "98%", label: "Client Satisfaction" },
    { number: "190+", label: "Countries Served" }
  ];

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="about-page">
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
                <a href="/about" className="text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-about-us">About Us</a>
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
                <Button onClick={() => window.location.href = "/api/login"} className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="button-sign-in-register">
                  Sign in/Register
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20 lg:py-28" data-testid="about-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 mb-6" data-testid="mission-badge">
              <Target className="w-4 h-4 mr-1" />
              Our Mission
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-inter font-bold text-neutral-800 leading-tight mb-6" data-testid="about-title">
              Empowering the 
              <span className="text-primary block">Creative</span>
              <span className="text-secondary block">Economy</span>
            </h1>
            <p className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-3xl mx-auto" data-testid="about-description">
              ArtConnect was founded with a simple belief: talented artists deserve meaningful opportunities, and great projects need skilled creatives. We're building the bridge between them.
            </p>
            <Button asChild size="lg" data-testid="button-get-started-about">
              <Link href="/">Join Our Community</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white" data-testid="stats-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center" data-testid={`stat-${index}`}>
                <div className="text-3xl lg:text-4xl font-bold text-primary mb-2" data-testid={`stat-number-${index}`}>
                  {stat.number}
                </div>
                <div className="text-neutral-600 font-medium" data-testid={`stat-label-${index}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-neutral-50" data-testid="story-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-6" data-testid="story-title">
                Our Story
              </h2>
              <div className="space-y-4 text-lg text-neutral-600" data-testid="story-content">
                <p>
                  Founded in 2020, ArtConnect emerged from a shared frustration: talented artists struggling to find legitimate opportunities, while businesses couldn't easily connect with skilled creatives.
                </p>
                <p>
                  Our founders, coming from both creative and tech backgrounds, envisioned a platform that would solve both sides of this problem. We built ArtConnect as more than just a marketplace—it's a community where creativity thrives.
                </p>
                <p>
                  Today, we're proud to serve thousands of verified artists and clients worldwide, facilitating millions of dollars in creative work while maintaining the highest standards of quality and trust.
                </p>
              </div>
            </div>
            <div className="relative">
              <Card className="transform -rotate-2 hover:rotate-0 transition-transform duration-300 shadow-xl" data-testid="story-preview">
                <CardContent className="p-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full mx-auto mb-4 flex items-center justify-center">
                      <Zap className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-neutral-800 mb-2" data-testid="story-stat-title">
                      Platform Growth
                    </h3>
                    <p className="text-neutral-600" data-testid="story-stat-description">
                      From 100 artists in year one to 50,000+ verified creatives today
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white" data-testid="values-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-4" data-testid="values-title">
              What We Stand For
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto" data-testid="values-subtitle">
              Our core values guide everything we do, from product decisions to community interactions
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-shadow" data-testid={`value-card-${index}`}>
                <CardContent className="p-8 text-center">
                  <div className="mb-4" data-testid={`value-icon-${index}`}>
                    {value.icon}
                  </div>
                  <h3 className="text-xl font-bold text-neutral-800 mb-3" data-testid={`value-title-${index}`}>
                    {value.title}
                  </h3>
                  <p className="text-neutral-600" data-testid={`value-description-${index}`}>
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-neutral-50" data-testid="team-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-4" data-testid="team-title">
              Meet Our Team
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto" data-testid="team-subtitle">
              Passionate individuals working to make creativity more accessible and rewarding
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <Card key={index} className="hover:shadow-xl transition-shadow duration-300" data-testid={`team-card-${index}`}>
                <CardContent className="p-8 text-center">
                  <Avatar className="w-20 h-20 mx-auto mb-4" data-testid={`team-avatar-${index}`}>
                    <AvatarFallback className="text-lg font-bold">{member.avatar}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold text-neutral-800 mb-1" data-testid={`team-name-${index}`}>
                    {member.name}
                  </h3>
                  <p className="text-primary font-medium mb-3" data-testid={`team-role-${index}`}>
                    {member.role}
                  </p>
                  <p className="text-neutral-600 text-sm mb-4" data-testid={`team-bio-${index}`}>
                    {member.bio}
                  </p>
                  <Badge variant="outline" data-testid={`team-specialty-${index}`}>
                    {member.specialty}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary" data-testid="cta-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-inter font-bold text-white mb-6" data-testid="cta-title">
            Ready to Join ArtConnect?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto" data-testid="cta-description">
            Whether you're an artist looking for opportunities or a client seeking creative talent, we're here to help you succeed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" variant="secondary" data-testid="button-get-started-cta">
              <Link href="/">Get Started Today</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary" data-testid="button-browse-artists-cta">
              <Link href="/browse-artists">Browse Artists</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}