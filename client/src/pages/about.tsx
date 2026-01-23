import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserDropdown } from "@/components/UserDropdown";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { EditableContent, useCanEditPage } from "@/components/EditableContent";
import { Shield, Users, Heart, Target, Zap, Globe, Search, Play, Pencil, ExternalLink } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function About() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const canEdit = useCanEditPage("about", user?.role);
  
  const { data: ourStoryData } = useQuery<{ content: string }>({
    queryKey: ['/api/content/our-story'],
  });

  const { data: slideshowData } = useQuery<{ fileName: string; hasSlideshow: boolean }>({
    queryKey: ['/api/content/slideshow'],
  });
  
  const handleGetStarted = async () => {
    setLocation("/");
  };

  const handleSignIn = () => {
    window.location.href = "/api/login";
  };
  const teamMembers = [
    {
      name: "Dat Cotter-Buajitti",
      role: "CEO & Founder",
      bio: "Former creative director with 10+ years connecting artists with opportunities.",
      avatar: "DC",
      specialty: "Platform Strategy"
    },
    {
      name: "Ken Buajitti",
      role: "CTO",
      bio: "Tech veteran passionate about building tools that empower creative communities.",
      avatar: "KB",
      specialty: "Technology"
    },
    {
      name: "Jane Doe",
      role: "Head of Artist Relations",
      bio: "Professional artist and advocate for creative professionals worldwide.",
      avatar: "JD",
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

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="about-page">
      <Helmet>
        <title>About Us - ArtConnect Creative Jobs & Learning Platform</title>
        <meta name="description" content="Learn about ArtConnect's mission to connect artists with meaningful work opportunities and provide free career education. Meet our team and discover our values." />
        <meta property="og:title" content="About Us - ArtConnect Creative Jobs & Learning Platform" />
        <meta property="og:description" content="Connecting artists with opportunities and education since 2025. Trust, community, and support for creative professionals worldwide." />
        <meta name="twitter:title" content="About Us - ArtConnect Creative Jobs & Learning Platform" />
      </Helmet>
      {/* AI Assistant Widget */}
      <AIAssistant />
      
      <Navigation />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20 lg:py-28" data-testid="about-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 mb-6" data-testid="mission-badge">
              <Target className="w-4 h-4 mr-1" />
              Our Mission
            </Badge>
            <EditableContent
              pageSlug="about"
              sectionKey="hero_title"
              defaultContent="Empowering the Creative Economy"
              as="h1"
              className="text-4xl lg:text-6xl font-inter font-bold text-neutral-800 leading-tight mb-6"
              canEdit={canEdit}
            />
            <EditableContent
              pageSlug="about"
              sectionKey="hero_description"
              defaultContent="ArtConnect was founded with a simple belief: talented artists deserve meaningful opportunities, and great projects need skilled creatives. We're building the bridge between them."
              as="p"
              className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-3xl mx-auto"
              multiline={true}
              canEdit={canEdit}
            />
            <Button asChild size="lg" data-testid="button-get-started-about">
              <Link href="/">Sign-up to Join Our Community</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-neutral-50" data-testid="story-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-inter font-bold text-neutral-800 mb-6" data-testid="story-title">
              Our Story
            </h2>
            <div className="prose prose-lg max-w-none text-neutral-600" data-testid="story-content">
              {ourStoryData?.content ? (
                <div dangerouslySetInnerHTML={{ __html: ourStoryData.content }} />
              ) : (
                <>
                  <p>
                    Founded in 2025, ArtConnect emerged from a shared frustration: talented artists struggling to find legitimate opportunities, while businesses couldn't easily connect with skilled creatives.
                  </p>
                  <p>
                    Our founders, coming from both creative and tech backgrounds, envisioned a platform that would solve both sides of this problem. We built ArtConnect as more than just a marketplace—it's a community where creativity thrives.
                  </p>
                  <p>
                    Today, we're proud to serve thousands of verified artists and clients worldwide, facilitating millions of dollars in creative work while maintaining the highest standards of quality and trust.
                  </p>
                </>
              )}
            </div>
            
            {slideshowData?.hasSlideshow && (
              <div className="mt-8">
                <a
                  href="/api/content/slideshow/view"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
                >
                  <ExternalLink className="w-5 h-5" />
                  More information
                </a>
              </div>
            )}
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

      {/* Community Guidelines Section */}
      <section className="py-20 bg-white" data-testid="guidelines-section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-neutral-900 mb-4" data-testid="guidelines-title">
              Community Guidelines
            </h2>
            <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
              Our rules and values that make ArtConnect a safe, authentic, and inspiring place for all creative professionals
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Core Rules */}
            <Card data-testid="core-rules-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-semibold">Core Rules</h3>
                </div>
                <ul className="space-y-3 text-neutral-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Human-Only Content:</strong> All artwork must be 100% human-created. AI-generated content is strictly prohibited.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Respectful Interaction:</strong> Treat all community members with professionalism and respect.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Original Work:</strong> Submit only your own creations or properly licensed content.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Safe Content:</strong> No content depicting children inappropriately, no harmful or hateful material.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Professional Standards:</strong> Honor commitments, meet deadlines, and maintain quality work.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Community Values */}
            <Card data-testid="community-values-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Heart className="w-6 h-6 text-purple-600" />
                  <h3 className="text-xl font-semibold">Our Values</h3>
                </div>
                <ul className="space-y-3 text-neutral-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Educational Focus:</strong> We prioritize learning, skill-sharing, and mentorship opportunities.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Social Impact:</strong> 20% of our projects support nonprofits, education, and community initiatives.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Quality Community:</strong> We maintain high standards to ensure meaningful creative connections.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Authentic Creativity:</strong> We celebrate and protect genuine human artistic expression.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Link to Full Rules */}
          <div className="text-center bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8">
            <h3 className="text-xl font-semibold mb-3">Complete Community Guidelines</h3>
            <p className="text-neutral-600 mb-6 max-w-2xl mx-auto">
              For detailed information about our community standards, enforcement policies, and reporting procedures, 
              please review our comprehensive guidelines.
            </p>
            <Button 
              onClick={() => setLocation("/rules")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3"
              data-testid="view-full-rules-button"
            >
              View Full Community Rules
            </Button>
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
              <Link href="/portfolio">Browse Portfolio</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}