import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserDropdown } from "@/components/UserDropdown";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { 
  TrendingUp, 
  Star, 
  Users, 
  MessageSquare, 
  Camera, 
  Share2, 
  Heart,
  Target,
  CheckCircle,
  ArrowRight,
  Lightbulb,
  Trophy,
  Zap,
  Search,
  Palette,
  Upload
} from "lucide-react";
import { Link } from "wouter";

export default function Promotion() {
  const { isAuthenticated, user } = useAuth();

  const promotionTips = [
    {
      title: "Complete Your Profile",
      description: "A complete profile gets 5x more views than incomplete ones",
      icon: CheckCircle,
      color: "from-green-500 to-emerald-600",
      tips: [
        "Add a professional profile photo",
        "Write a compelling bio highlighting your unique style",
        "List all your skills and specialties",
        "Include your location and availability",
        "Add contact information and social links"
      ]
    },
    {
      title: "Build Your Portfolio",
      description: "Showcase your best work to attract potential clients",
      icon: Camera,
      color: "from-blue-500 to-indigo-600",
      tips: [
        "Upload high-quality images of your work",
        "Include diverse pieces that show your range",
        "Add detailed descriptions for each piece",
        "Organize work by categories or projects",
        "Update regularly with new creations"
      ]
    },
    {
      title: "Stay Active",
      description: "Regular activity keeps you visible in search results",
      icon: TrendingUp,
      color: "from-purple-500 to-pink-600",
      tips: [
        "Apply to relevant jobs weekly",
        "Respond promptly to messages",
        "Update your portfolio monthly",
        "Engage with the community",
        "Keep your availability status current"
      ]
    },
    {
      title: "Optimize for Search",
      description: "Help clients find you with the right keywords",
      icon: Search,
      color: "from-orange-500 to-red-600",
      tips: [
        "Use relevant keywords in your bio",
        "Tag your portfolio pieces accurately",
        "List specific software you use",
        "Mention your artistic techniques",
        "Include industry-specific terms"
      ]
    },
    {
      title: "Build Your Reputation",
      description: "Great reviews lead to more opportunities",
      icon: Star,
      color: "from-yellow-500 to-amber-600",
      tips: [
        "Deliver quality work on time",
        "Communicate clearly with clients",
        "Be professional in all interactions",
        "Ask satisfied clients for reviews",
        "Go above and beyond expectations"
      ]
    },
    {
      title: "Network and Share",
      description: "Connect with others to expand your reach",
      icon: Share2,
      color: "from-teal-500 to-cyan-600",
      tips: [
        "Connect with other artists",
        "Share your work on social media",
        "Participate in community discussions",
        "Collaborate on projects",
        "Attend virtual events and workshops"
      ]
    }
  ];

  const successMetrics = [
    { metric: "Profile Views", increase: "300%", tip: "Complete profile + regular updates" },
    { metric: "Job Applications", increase: "250%", tip: "Active portfolio + quick responses" },
    { metric: "Client Messages", increase: "400%", tip: "Professional presentation + reviews" },
    { metric: "Repeat Clients", increase: "180%", tip: "Quality work + great communication" }
  ];

  return (
    <div className="min-h-screen bg-neutral-50" data-testid="promotion-page">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12" data-testid="promotion-hero">
          <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 mb-4" data-testid="promotion-badge">
            <TrendingUp className="w-4 h-4 mr-1" />
            Promotion Guide
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-inter font-bold text-neutral-800 leading-tight mb-6" data-testid="promotion-title">
            Promote Yourself Like a
            <span className="text-primary block">Professional</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-3xl mx-auto" data-testid="promotion-description">
            Learn proven strategies to increase your visibility, attract quality clients, and build a successful creative career on ArtConnect.
          </p>
          {isAuthenticated ? (
            <Button asChild size="lg" data-testid="enhance-profile-button">
              <Link href="/home">Enhance Your Profile</Link>
            </Button>
          ) : (
            <Button asChild size="lg" data-testid="get-started-button">
              <Link href="/api/login">Get Started</Link>
            </Button>
          )}
        </div>

        {/* Success Metrics */}
        <section className="mb-16" data-testid="success-metrics">
          <h2 className="text-2xl font-inter font-bold text-neutral-800 text-center mb-8">
            Artists Who Follow These Tips See Real Results
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {successMetrics.map((item, index) => (
              <Card key={index} className="text-center" data-testid={`metric-card-${index}`}>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-2" data-testid={`metric-increase-${index}`}>
                    {item.increase}
                  </div>
                  <div className="font-semibold text-neutral-800 mb-2" data-testid={`metric-name-${index}`}>
                    {item.metric}
                  </div>
                  <div className="text-sm text-neutral-600" data-testid={`metric-tip-${index}`}>
                    {item.tip}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Promotion Tips */}
        <section className="mb-16" data-testid="promotion-tips">
          <h2 className="text-3xl font-inter font-bold text-neutral-800 text-center mb-12">
            Your Step-by-Step Promotion Guide
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {promotionTips.map((tip, index) => (
              <Card key={index} className="relative overflow-hidden group hover:shadow-lg transition-shadow" data-testid={`tip-card-${index}`}>
                <CardHeader className="pb-4">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tip.color} p-2.5 mb-4`} data-testid={`tip-icon-${index}`}>
                    <tip.icon className="w-full h-full text-white" />
                  </div>
                  <CardTitle className="text-xl font-inter font-bold text-neutral-800" data-testid={`tip-title-${index}`}>
                    {tip.title}
                  </CardTitle>
                  <p className="text-neutral-600" data-testid={`tip-description-${index}`}>
                    {tip.description}
                  </p>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-2">
                    {tip.tips.map((item, tipIndex) => (
                      <li key={tipIndex} className="flex items-start space-x-2 text-sm text-neutral-700" data-testid={`tip-item-${index}-${tipIndex}`}>
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Quick Action Cards */}
        <section className="mb-16" data-testid="quick-actions">
          <h2 className="text-3xl font-inter font-bold text-neutral-800 text-center mb-12">
            Take Action Today
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors" data-testid="action-profile">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Palette className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-inter font-bold">Complete Your Profile</CardTitle>
                <p className="text-neutral-600">Add all missing information to your artist profile</p>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild className="w-full" data-testid="complete-profile-button">
                  <Link href="/create-profile">Update Profile</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-secondary/20 hover:border-secondary/40 transition-colors" data-testid="action-portfolio">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-secondary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-secondary" />
                </div>
                <CardTitle className="text-xl font-inter font-bold">Upload Your Work</CardTitle>
                <p className="text-neutral-600">Showcase your best pieces in your portfolio</p>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild variant="secondary" className="w-full" data-testid="upload-work-button">
                  <Link href="/home">Manage Portfolio</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-accent/20 hover:border-accent/40 transition-colors" data-testid="action-browse">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-accent/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Target className="w-8 h-8 text-accent" />
                </div>
                <CardTitle className="text-xl font-inter font-bold">Find Opportunities</CardTitle>
                <p className="text-neutral-600">Browse and apply to jobs that match your skills</p>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild variant="outline" className="w-full" data-testid="browse-jobs-button">
                  <Link href="/jobs">Browse Jobs</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Success Stories Preview */}
        <section className="text-center" data-testid="success-preview">
          <Card className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 border-none">
            <CardContent className="p-12">
              <Trophy className="w-16 h-16 text-primary mx-auto mb-6" />
              <h2 className="text-3xl font-inter font-bold text-neutral-800 mb-4">
                Join Thousands of Successful Artists
              </h2>
              <p className="text-lg text-neutral-600 mb-8 max-w-2xl mx-auto">
                Artists on ArtConnect have earned over $2M in creative work. 
                Follow our promotion strategies and become the next success story.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <Users className="w-4 h-4 mr-1" />
                  10,000+ Active Artists
                </Badge>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary">
                  <MessageSquare className="w-4 h-4 mr-1" />
                  50,000+ Projects Completed
                </Badge>
                <Badge variant="secondary" className="bg-accent/10 text-accent">
                  <Heart className="w-4 h-4 mr-1" />
                  98% Client Satisfaction
                </Badge>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <AIAssistant />
    </div>
  );
}