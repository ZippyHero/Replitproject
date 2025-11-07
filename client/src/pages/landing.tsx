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
  BookOpen,
  DollarSign,
  Heart,
  Globe,
  Lightbulb,
  Compass,
  Shield
} from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  const stats = [
    { label: "Active Jobs", value: "2+", icon: Briefcase, color: "from-blue-500 to-blue-600" },
    { label: "Career Guides", value: "100+", icon: BookOpen, color: "from-purple-500 to-purple-600" },
    { label: "Creative Fields", value: "10+", icon: Compass, color: "from-pink-500 to-pink-600" },
    { label: "Artists Supported", value: "9+", icon: Users, color: "from-green-500 to-green-600" }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900" data-testid="landing-page">
      <Helmet>
        <title>ArtConnect - Help Artists Find Jobs & Learn About Creative Careers</title>
        <meta name="description" content="ArtConnect helps artists find sustainable work and educates everyone about creative careers. Browse vetted job opportunities, access free career guides, and learn about the creative industry." />
        <meta property="og:title" content="ArtConnect - Help Artists Find Jobs & Learn About Creative Careers" />
        <meta property="og:description" content="Two missions: Help artists build sustainable careers through vetted job opportunities. Educate the public about creative industry careers and opportunities." />
        <meta name="twitter:title" content="ArtConnect - Help Artists Find Jobs & Learn About Creative Careers" />
      </Helmet>
      <AIAssistant />
      <Navigation />

      {/* Hero Section - Dual Mission Statement */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-5xl mx-auto">
            <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 mb-6 backdrop-blur-sm text-base px-4 py-2" data-testid="hero-badge">
              <Heart className="w-4 h-4 mr-2" />
              Two Missions. One Platform.
            </Badge>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-8 leading-tight" data-testid="hero-title">
              Help Artists <span className="text-yellow-300">Find Jobs</span>.
              <br />
              Teach Everyone About <span className="text-yellow-300">Creative Careers</span>.
            </h1>
            
            <p className="text-xl lg:text-2xl mb-12 text-white/95 leading-relaxed max-w-4xl mx-auto" data-testid="hero-description">
              We support artists in building <strong>sustainable creative careers</strong> through vetted job opportunities, 
              while educating the public about the diverse world of creative industries.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-500 rounded-full p-3">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold mb-2">For Artists</h3>
                    <p className="text-white/90">Find legitimate creative jobs and build a sustainable career</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="flex items-start space-x-4">
                  <div className="bg-purple-500 rounded-full p-3">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold mb-2">For Everyone</h3>
                    <p className="text-white/90">Learn about creative careers and explore the industry</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-10 py-7 shadow-xl" data-testid="button-find-jobs">
                <Link href="/opportunities">
                  <Briefcase className="mr-2 h-6 w-6" />
                  Find Creative Jobs
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-10 py-7" data-testid="button-explore-careers">
                <Link href="/learn">
                  <GraduationCap className="mr-2 h-6 w-6" />
                  Explore Creative Careers
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-neutral-50 dark:bg-neutral-800 border-y border-neutral-200 dark:border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} mb-4 shadow-lg`}>
                    <IconComponent className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-2">{stat.value}</div>
                  <div className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mission 1: Helping Artists Sustain Themselves */}
      <section className="py-24 bg-white dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-blue-100 text-blue-700 mb-4">
                <DollarSign className="w-4 h-4 mr-1" />
                Mission #1: Artist Sustainability
              </Badge>
              <h2 className="text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-6">
                Help Artists Build <span className="text-blue-600">Sustainable Careers</span>
              </h2>
              <p className="text-xl text-neutral-600 dark:text-neutral-300 mb-8 leading-relaxed">
                We believe artists deserve stable, fulfilling careers. That's why we connect creative professionals 
                with <strong>legitimate job opportunities</strong> and provide the resources they need to 
                <strong> thrive financially</strong> doing what they love.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Vetted Job Opportunities</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Browse legitimate creative positions from verified employers</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Career Development Resources</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Access guides on pricing, negotiation, and professional growth</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Portfolio Building Tools</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Showcase your work and get discovered by potential employers</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Direct Client Connections</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Connect directly with employers and clients seeking creative talent</p>
                  </div>
                </div>
              </div>

              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8" data-testid="button-browse-jobs">
                <Link href="/opportunities">
                  Browse Job Opportunities
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-white">
                <CardHeader>
                  <Briefcase className="w-10 h-10 text-blue-600 mb-3" />
                  <CardTitle className="text-2xl">Find Jobs</CardTitle>
                  <CardDescription className="text-base">
                    Browse vetted creative positions
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-green-100 bg-gradient-to-br from-green-50 to-white mt-8">
                <CardHeader>
                  <DollarSign className="w-10 h-10 text-green-600 mb-3" />
                  <CardTitle className="text-2xl">Earn Income</CardTitle>
                  <CardDescription className="text-base">
                    Build a sustainable creative career
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-purple-100 bg-gradient-to-br from-purple-50 to-white">
                <CardHeader>
                  <TrendingUp className="w-10 h-10 text-purple-600 mb-3" />
                  <CardTitle className="text-2xl">Grow Skills</CardTitle>
                  <CardDescription className="text-base">
                    Access professional development
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-pink-100 bg-gradient-to-br from-pink-50 to-white mt-8">
                <CardHeader>
                  <Users className="w-10 h-10 text-pink-600 mb-3" />
                  <CardTitle className="text-2xl">Connect</CardTitle>
                  <CardDescription className="text-base">
                    Network with employers & clients
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Mission 2: Educating the Public */}
      <section className="py-24 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-neutral-800 dark:to-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 grid grid-cols-2 gap-4">
              <Card className="border-2 border-purple-200 bg-white">
                <CardHeader>
                  <BookOpen className="w-10 h-10 text-purple-600 mb-3" />
                  <CardTitle className="text-2xl">100+ Careers</CardTitle>
                  <CardDescription className="text-base">
                    Explore diverse creative paths
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-indigo-200 bg-white mt-8">
                <CardHeader>
                  <Compass className="w-10 h-10 text-indigo-600 mb-3" />
                  <CardTitle className="text-2xl">Career Guides</CardTitle>
                  <CardDescription className="text-base">
                    Learn about each field in depth
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-pink-200 bg-white">
                <CardHeader>
                  <Lightbulb className="w-10 h-10 text-pink-600 mb-3" />
                  <CardTitle className="text-2xl">Industry Insights</CardTitle>
                  <CardDescription className="text-base">
                    Understand how it really works
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="border-2 border-rose-200 bg-white mt-8">
                <CardHeader>
                  <Award className="w-10 h-10 text-rose-600 mb-3" />
                  <CardTitle className="text-2xl">Real Stories</CardTitle>
                  <CardDescription className="text-base">
                    Learn from working professionals
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            <div className="order-1 lg:order-2">
              <Badge className="bg-purple-100 text-purple-700 mb-4">
                <Globe className="w-4 h-4 mr-1" />
                Mission #2: Public Education
              </Badge>
              <h2 className="text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-6">
                Teach Everyone About <span className="text-purple-600">Creative Careers</span>
              </h2>
              <p className="text-xl text-neutral-600 dark:text-neutral-300 mb-8 leading-relaxed">
                Creative careers are often misunderstood. We're here to <strong>educate the public</strong> about 
                the amazing diversity of opportunities in creative fields—from illustration to game design, 
                music production to architectural visualization.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">100+ Creative Career Profiles</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Detailed guides on roles across 10+ creative industries</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Salary & Industry Insights</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Real data on what creative professionals earn and how the industry works</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Free Learning Resources</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Career exploration tools, skill development guides, and educational content</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">Explore Creative Fields</h4>
                    <p className="text-neutral-600 dark:text-neutral-400">Discover opportunities you never knew existed in the creative economy</p>
                  </div>
                </div>
              </div>

              <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8" data-testid="button-learning-center">
                <Link href="/learn">
                  Visit Learning Center
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-white dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
              How ArtConnect Works
            </h2>
            <p className="text-xl text-neutral-600 dark:text-neutral-300 max-w-3xl mx-auto">
              Whether you're an artist seeking work or someone curious about creative careers
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-4">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl">For Job Seekers</CardTitle>
                <CardDescription className="text-base">
                  Browse vetted creative job listings, apply directly, and build your portfolio to get discovered
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full bg-blue-600 hover:bg-blue-700" data-testid="button-find-opportunities">
                  <Link href="/opportunities">
                    Find Opportunities
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl">For Learners</CardTitle>
                <CardDescription className="text-base">
                  Explore 100+ creative career paths, understand the industry, and discover your potential
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full bg-purple-600 hover:bg-purple-700" data-testid="button-start-learning">
                  <Link href="/learn">
                    Start Learning
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl">For Employers</CardTitle>
                <CardDescription className="text-base">
                  Post creative positions and connect with talented, verified artists looking for opportunities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full bg-pink-600 hover:bg-pink-700" data-testid="button-post-job">
                  <Link href="/opportunities">
                    Post a Job
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why We Exist */}
      <section className="py-24 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-6 opacity-90" />
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Why ArtConnect Exists
          </h2>
          <p className="text-xl mb-8 text-white/95 leading-relaxed">
            <strong>Too many talented artists struggle to find stable work.</strong> At the same time, 
            most people have no idea about the incredible career opportunities in creative fields. 
            We exist to solve both problems.
          </p>
          <p className="text-lg mb-12 text-white/90 leading-relaxed">
            We believe every artist deserves the chance to build a sustainable career doing what they love. 
            We believe everyone should understand the vital role creative professionals play in our world.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-10 py-7" data-testid="button-get-started">
                  <Link href="/signup">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-10 py-7" data-testid="button-learn-more">
                  <Link href="/about">
                    Learn More
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 text-lg px-10 py-7" data-testid="button-dashboard">
                  <Link href="/home">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-10 py-7" data-testid="button-explore">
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
      <footer className="bg-neutral-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="text-2xl font-bold mb-4 flex items-center space-x-2">
                <Heart className="w-6 h-6 text-pink-500" />
                <span>ArtConnect</span>
              </h3>
              <p className="text-neutral-400 leading-relaxed">
                Helping artists find sustainable work and teaching everyone about creative careers.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-lg">For Artists</h4>
              <ul className="space-y-3 text-neutral-400">
                <li><Link href="/opportunities" className="hover:text-white transition-colors">Find Jobs</Link></li>
                <li><Link href="/learn" className="hover:text-white transition-colors">Career Resources</Link></li>
                <li><Link href="/portfolio" className="hover:text-white transition-colors">Build Portfolio</Link></li>
                <li><Link href="/forum" className="hover:text-white transition-colors">Community</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-lg">Learn & Explore</h4>
              <ul className="space-y-3 text-neutral-400">
                <li><Link href="/learn" className="hover:text-white transition-colors">Career Guides</Link></li>
                <li><Link href="/learn" className="hover:text-white transition-colors">Creative Fields</Link></li>
                <li><Link href="/learn" className="hover:text-white transition-colors">Industry Insights</Link></li>
                <li><Link href="/about" className="hover:text-white transition-colors">About Creative Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-lg">Company</h4>
              <ul className="space-y-3 text-neutral-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/opportunities" className="hover:text-white transition-colors">Post a Job</Link></li>
                <li><Link href="/forum" className="hover:text-white transition-colors">Forum</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-800 pt-8 text-center">
            <p className="text-neutral-400 mb-2">
              © 2025 ArtConnect. Supporting artists and educating the world about creative careers.
            </p>
            <p className="text-sm text-neutral-500">
              Two missions. One platform. Building sustainable creative futures.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
