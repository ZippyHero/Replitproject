import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Helmet } from "react-helmet-async";
import { 
  Briefcase, 
  GraduationCap, 
  Users, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Target,
  Award,
  BookOpen
} from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  const stats = [
    { label: "Creative Jobs", value: "2+", icon: Briefcase },
    { label: "Learning Resources", value: "12+", icon: BookOpen },
    { label: "Career Paths", value: "5+", icon: TrendingUp },
    { label: "Verified Artists", value: "9+", icon: Award }
  ];

  const features = [
    {
      title: "Find Meaningful Work",
      description: "Browse vetted creative job opportunities from employers who value your craft.",
      icon: <Briefcase className="w-8 h-8 text-blue-600" />,
      link: "/opportunities",
      linkText: "Browse Opportunities",
      color: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
      title: "Grow Your Skills",
      description: "Access free career guides, industry insights, and professional development resources.",
      icon: <GraduationCap className="w-8 h-8 text-purple-600" />,
      link: "/learn",
      linkText: "Start Learning",
      color: "bg-purple-50 dark:bg-purple-900/20"
    },
    {
      title: "Build Your Portfolio",
      description: "Showcase your best work and get discovered by clients and employers.",
      icon: <Sparkles className="w-8 h-8 text-pink-600" />,
      link: "/portfolio",
      linkText: "View Portfolio",
      color: "bg-pink-50 dark:bg-pink-900/20"
    }
  ];

  const forArtists = [
    "Find vetted creative job opportunities",
    "Access free career development resources",
    "Learn from industry professionals",
    "Build a professional portfolio",
    "Connect with employers directly"
  ];

  const forEmployers = [
    "Post creative job opportunities",
    "Find verified, skilled artists",
    "Review portfolios and work samples",
    "Connect with passionate creatives",
    "Fill positions faster"
  ];

  const forPublic = [
    "Discover creative career paths",
    "Understand the creative industry",
    "Learn about different art forms",
    "See behind-the-scenes processes",
    "Find inspiration and resources"
  ];

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900" data-testid="landing-page">
      <Helmet>
        <title>ArtConnect - Find Jobs. Learn Skills. Build Your Creative Career.</title>
        <meta name="description" content="The platform connecting artists with meaningful work opportunities and the education to succeed in the creative industry. Browse jobs, access free learning resources, and build your portfolio." />
        <meta property="og:title" content="ArtConnect - Creative Industry Jobs & Learning Hub" />
        <meta property="og:description" content="Find creative jobs, access free career guides, and build your portfolio. The platform connecting artists with opportunities and education." />
        <meta name="twitter:title" content="ArtConnect - Find Jobs. Learn Skills. Build Your Creative Career." />
      </Helmet>
      <AIAssistant />
      <Navigation />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 mb-6 backdrop-blur-sm" data-testid="hero-badge">
              <Target className="w-4 h-4 mr-1" />
              Where Creative Careers Thrive
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight" data-testid="hero-title">
              Find Jobs. Learn Skills.
              <span className="block text-yellow-300">Build Your Creative Career.</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-10 text-white/90 leading-relaxed" data-testid="hero-description">
              The platform connecting artists with meaningful work opportunities and the education to succeed in the creative industry.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-8 py-6" data-testid="button-find-opportunities">
                <Link href="/opportunities">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Find Opportunities
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6" data-testid="button-start-learning">
                <Link href="/learn">
                  <GraduationCap className="mr-2 h-5 w-5" />
                  Start Learning
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-neutral-800 border-y border-neutral-200 dark:border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-3">
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white mb-4" data-testid="features-title">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
              Whether you're an artist, employer, or simply curious about creative careers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-xl transition-shadow border-2" data-testid={`feature-card-${index}`}>
                <CardHeader>
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${feature.color} mb-4`}>
                    {feature.icon}
                  </div>
                  <CardTitle className="text-2xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full" data-testid={`button-${feature.linkText.toLowerCase().replace(' ', '-')}`}>
                    <Link href={feature.link}>
                      {feature.linkText}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-20 bg-gradient-to-br from-neutral-50 to-blue-50 dark:from-neutral-900 dark:to-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              Built for the Creative Community
            </h2>
            <p className="text-xl text-neutral-600 dark:text-neutral-300">
              Three audiences, one platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* For Artists */}
            <Card>
              <CardHeader>
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 mb-3">
                  <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                </div>
                <CardTitle>For Artists</CardTitle>
                <CardDescription>Launch and grow your creative career</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {forArtists.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-neutral-700 dark:text-neutral-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* For Employers */}
            <Card>
              <CardHeader>
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 mb-3">
                  <Briefcase className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                </div>
                <CardTitle>For Employers</CardTitle>
                <CardDescription>Find talented creative professionals</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {forEmployers.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-neutral-700 dark:text-neutral-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* For Public */}
            <Card>
              <CardHeader>
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-pink-100 dark:bg-pink-900 mb-3">
                  <GraduationCap className="w-6 h-6 text-pink-600 dark:text-pink-300" />
                </div>
                <CardTitle>For Everyone</CardTitle>
                <CardDescription>Learn about creative industries</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {forPublic.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-neutral-700 dark:text-neutral-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Ready to Start Your Creative Journey?
          </h2>
          <p className="text-xl mb-10 text-white/90">
            Join our community of artists, employers, and creative enthusiasts today
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-8" data-testid="button-get-started">
                  <Link href="/signup">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-8" data-testid="button-browse">
                  <Link href="/browse-artists">
                    Browse Artists
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-8" data-testid="button-dashboard">
                  <Link href="/home">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-8" data-testid="button-explore-jobs">
                  <Link href="/opportunities">
                    Explore Opportunities
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">ArtConnect</h3>
              <p className="text-neutral-400">
                Connecting artists with opportunities and education since 2025
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Artists</h4>
              <ul className="space-y-2 text-neutral-400">
                <li><Link href="/opportunities" className="hover:text-white">Find Opportunities</Link></li>
                <li><Link href="/learn" className="hover:text-white">Learning Center</Link></li>
                <li><Link href="/portfolio" className="hover:text-white">Artist Portfolio</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Employers</h4>
              <ul className="space-y-2 text-neutral-400">
                <li><Link href="/portfolio" className="hover:text-white">Find Artists</Link></li>
                <li><Link href="/opportunities" className="hover:text-white">Post Opportunities</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-neutral-400">
                <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                <li><Link href="/forum" className="hover:text-white">Community Forum</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-800 mt-8 pt-8 text-center text-neutral-400">
            <p>&copy; 2025 ArtConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
