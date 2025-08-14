import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Play, Briefcase, BarChart3, Palette, Music, Camera, Video, Shield, Zap, Heart, Users, BookOpen, Lightbulb, ChevronLeft, ChevronRight, GraduationCap, ArrowRight, Star } from "lucide-react";

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Featured creators with unique ArtConnect specialties
  const featuredCreators = [
    {
      id: 1,
      name: "Maya Chen",
      specialty: "AI-Enhanced Digital Art",
      image: "digital-art",
      category: "Digital Art",
      uniqueSkill: "Traditional techniques + AI tools",
      verifiedHuman: true
    },
    {
      id: 2,
      name: "Jazz Collective", 
      specialty: "Live Performance Music",
      image: "music",
      category: "Music",
      uniqueSkill: "Real-time collaboration",
      verifiedHuman: true
    },
    {
      id: 3,
      name: "Street Stories",
      specialty: "Documentary Photography", 
      image: "photography",
      category: "Photography",
      uniqueSkill: "Social impact storytelling",
      verifiedHuman: true
    },
    {
      id: 4,
      name: "Motion Poetry",
      specialty: "Educational Video",
      image: "video", 
      category: "Video",
      uniqueSkill: "Learning-focused content",
      verifiedHuman: true
    }
  ];

  // Art gallery images for cycling
  const galleryImages = [
    {
      id: 1,
      title: "Digital Masterpiece",
      artist: "Maya Chen",
      gradient: "from-purple-600 via-pink-600 to-red-500",
      icon: Palette
    },
    {
      id: 2,
      title: "Community Mural",
      artist: "Street Stories",
      gradient: "from-blue-600 via-cyan-500 to-teal-500",
      icon: Camera
    },
    {
      id: 3,
      title: "Educational Video",
      artist: "Motion Poetry",
      gradient: "from-orange-600 via-yellow-500 to-green-500",
      icon: Video
    },
    {
      id: 4,
      title: "Live Performance",
      artist: "Jazz Collective",
      gradient: "from-indigo-600 via-purple-500 to-pink-500",
      icon: Music
    }
  ];

  // Auto-cycle through images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [galleryImages.length]);

  // Artwork gallery for bottom section
  const artworks = [
    { id: 1, type: "painting", category: "Digital Art" },
    { id: 2, type: "dark", category: "Photography" },
    { id: 3, type: "portrait", category: "Photography" },
    { id: 4, type: "music", category: "Music" }
  ];

  // Use proper navigation instead of direct window.location
  const handleExplorePortfolios = () => {
    document.location.href = "/browse-artists";
  };

  const handleSellYourArt = () => {
    document.location.href = "/create-profile";
  };

  const handleHireTalent = () => {
    document.location.href = "/post-job";
  };

  const handleViewPortfolio = (artistId: number) => {
    document.location.href = `/artist/${artistId}`;
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="landing-page">
      <Navigation />
      
      {/* Hero Section with Text First */}
      <section className="relative" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Unique Value Proposition - Now at Top */}
          <div className="text-center mb-8">
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 mx-4 shadow-2xl">
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-4">
                Where Art Meets Purpose
              </h1>
              <p className="text-xl text-gray-800 mb-4 font-medium">
                Build your creative career with verified human artists and purpose-driven projects
              </p>
              <p className="text-lg text-gray-700 mb-4">
                From portfolio building to skill development - we help artists thrive at every career stage
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-700 text-sm font-medium">
                <div className="flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span>Anti-AI Art Verified</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span>Career Development</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Heart className="w-4 h-4" />
                  <span>Purpose-Driven Work</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cycling Art Gallery */}
          <div className="relative h-80 rounded-2xl mb-8 overflow-hidden" data-testid="hero-art-gallery">
            <div className={`absolute inset-0 bg-gradient-to-br ${galleryImages[currentImageIndex].gradient} transition-all duration-1000 ease-in-out`}>
              <div className="absolute inset-0 bg-black/10"></div>
              
              {/* Art Content */}
              <div className="relative h-full flex items-center justify-center">
                <div className="text-center text-white">
                  {(() => {
                    const IconComponent = galleryImages[currentImageIndex].icon;
                    return <IconComponent className="w-20 h-20 mx-auto mb-4 text-white/90" />;
                  })()}
                  <h3 className="text-2xl font-bold mb-2">{galleryImages[currentImageIndex].title}</h3>
                  <p className="text-white/90">by {galleryImages[currentImageIndex].artist}</p>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/80 hover:text-white p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                data-testid="gallery-prev"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <button
                onClick={() => setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/80 hover:text-white p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                data-testid="gallery-next"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {galleryImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                    data-testid={`gallery-dot-${index}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Three Unique Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16" data-testid="action-buttons">
            <Button 
              onClick={handleExplorePortfolios}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[240px] shadow-lg"
              data-testid="button-explore-portfolios"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Build Your Career
            </Button>
            <Button 
              onClick={handleSellYourArt}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[240px] shadow-lg"
              data-testid="button-sell-your-art"
            >
              <Lightbulb className="w-5 h-5 mr-2" />
              Share Your Skills
            </Button>
            <Button 
              onClick={handleHireTalent}
              className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[240px] shadow-lg"
              data-testid="button-hire-talent"
            >
              <Heart className="w-5 h-5 mr-2" />
              Create Impact
            </Button>
          </div>
        </div>
      </section>

      {/* Why Choose ArtConnect Section */}
      <section className="py-16 bg-gradient-to-r from-emerald-50 via-blue-50 to-purple-50" data-testid="differentiation-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Why ArtConnect is Different
          </h2>
          <p className="text-center text-gray-600 mb-12 text-lg">
            Unlike exclusive, transactional platforms - we're building a community where art creates lasting impact
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card className="text-center p-6 border-2 border-emerald-200 bg-white hover:shadow-lg transition-all">
              <CardContent className="pt-6">
                <Users className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Open Access</h3>
                <p className="text-gray-600 text-sm">No invite codes needed. Welcome all authentic human artists to join and thrive.</p>
                <div className="mt-3 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
                  vs. Invite-Only Platforms
                </div>
              </CardContent>
            </Card>
            
            <Card className="text-center p-6 border-2 border-purple-200 bg-white hover:shadow-lg transition-all">
              <CardContent className="pt-6">
                <GraduationCap className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Career Growth</h3>
                <p className="text-gray-600 text-sm">Tutorials, mentorship, skill-building workshops - not just transactions.</p>
                <div className="mt-3 text-xs text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded-full">
                  vs. Pure Marketplaces
                </div>
              </CardContent>
            </Card>
            
            <Card className="text-center p-6 border-2 border-rose-200 bg-white hover:shadow-lg transition-all">
              <CardContent className="pt-6">
                <Heart className="w-12 h-12 text-rose-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Social Impact</h3>
                <p className="text-gray-600 text-sm">20% of projects support nonprofits, education, and community initiatives.</p>
                <div className="mt-3 text-xs text-rose-600 font-medium bg-rose-50 px-2 py-1 rounded-full">
                  vs. Profit-Only Focus
                </div>
              </CardContent>
            </Card>
            
            <Card className="text-center p-6 border-2 border-blue-200 bg-white hover:shadow-lg transition-all">
              <CardContent className="pt-6">
                <Palette className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">All Art Forms</h3>
                <p className="text-gray-600 text-sm">Traditional art, music, photography, video - not just digital/anime styles.</p>
                <div className="mt-3 text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-full">
                  vs. Niche Categories
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Career Development Focus Section */}
      <section className="py-16 bg-gradient-to-r from-purple-50 to-blue-50" data-testid="career-development-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Grow Your Creative Career
          </h2>
          <p className="text-center text-gray-600 mb-12 text-lg">
            From beginner to professional - we support artists at every stage of their journey
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card 
              className="text-center p-6 border-2 border-emerald-200 hover:border-emerald-400 transition-colors cursor-pointer"
              onClick={() => document.location.href = "/browse-artists"}
              data-testid="skill-building-card"
            >
              <CardContent className="pt-6">
                <BookOpen className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Skill Building</h3>
                <p className="text-gray-600">Learn from master artists through tutorials, workshops, and mentorship programs. Build portfolio pieces that stand out.</p>
                <div className="mt-4 text-emerald-600 font-medium">
                  500+ Masterclasses • 25K+ Students
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="text-center p-6 border-2 border-purple-200 hover:border-purple-400 transition-colors cursor-pointer"
              onClick={() => document.location.href = "/create-profile"}
              data-testid="portfolio-showcase-card"
            >
              <CardContent className="pt-6">
                <Palette className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Portfolio Showcase</h3>
                <p className="text-gray-600">Create stunning portfolios that get noticed. Share your unique style and attract the right clients and opportunities.</p>
                <div className="mt-4 text-purple-600 font-medium">
                  5K+ Verified Artists • Human-Only
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="text-center p-6 border-2 border-rose-200 hover:border-rose-400 transition-colors cursor-pointer"
              onClick={() => document.location.href = "/jobs"}
              data-testid="meaningful-work-card"
            >
              <CardContent className="pt-6">
                <Heart className="w-12 h-12 text-rose-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Meaningful Work</h3>
                <p className="text-gray-600">Find projects that matter. Build your career while making a positive impact on communities and causes you care about.</p>
                <div className="mt-4 text-rose-600 font-medium">
                  200+ Nonprofits • $2M+ Raised
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="py-12" data-testid="featured-creators-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8" data-testid="featured-creators-title">
            Master Artists & Mentors
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCreators.map((creator, index) => (
              <Card key={creator.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300" data-testid={`creator-card-${index}`}>
                <div className="aspect-square relative bg-gradient-to-br from-gray-100 to-gray-200">
                  {creator.image === "digital-art" && (
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
                      <Palette className="w-16 h-16 text-white/80" />
                    </div>
                  )}
                  {creator.image === "music" && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                      <div className="bg-green-500 rounded-lg p-4">
                        <Play className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  )}
                  {creator.image === "photography" && (
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-600 to-orange-600 flex items-center justify-center">
                      <Camera className="w-16 h-16 text-white/80" />
                    </div>
                  )}
                  {creator.image === "video" && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                      <Video className="w-16 h-16 text-white/80" />
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900" data-testid={`creator-name-${index}`}>
                      {creator.name}
                    </h3>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      <Shield className="w-3 h-3 mr-1" />
                      Human Verified
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2" data-testid={`creator-specialty-${index}`}>
                    {creator.specialty}
                  </p>
                  <p className="text-xs text-gray-500 mb-4" data-testid={`creator-skill-${index}`}>
                    {creator.uniqueSkill}
                  </p>
                  <Button 
                    onClick={() => handleViewPortfolio(creator.id)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                    data-testid={`button-view-portfolio-${index}`}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Learn & Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Projects Showcase */}
      <section className="py-12 bg-gradient-to-r from-emerald-50 to-teal-50" data-testid="impact-projects-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4" data-testid="impact-projects-title">
            Recent Impact Projects
          </h2>
          <p className="text-gray-600 mb-8">Art that makes a difference in communities worldwide</p>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card 
              className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
              onClick={() => document.location.href = "/commission"}
              data-testid="education-project-card"
            >
              <div className="aspect-square bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center">
                <BookOpen className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Children's Education</h4>
                <p className="text-xs text-gray-600">Interactive learning materials</p>
              </CardContent>
            </Card>
            
            <Card 
              className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
              onClick={() => document.location.href = "/commission"}
              data-testid="mental-health-project-card"
            >
              <div className="aspect-square bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center">
                <Heart className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Mental Health</h4>
                <p className="text-xs text-gray-600">Therapeutic art programs</p>
              </CardContent>
            </Card>
            
            <Card 
              className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
              onClick={() => document.location.href = "/commission"}
              data-testid="community-project-card"
            >
              <div className="aspect-square bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 flex items-center justify-center">
                <Users className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Community Murals</h4>
                <p className="text-xs text-gray-600">Neighborhood revitalization</p>
              </CardContent>
            </Card>
            
            <Card 
              className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
              onClick={() => document.location.href = "/commission"}
              data-testid="innovation-project-card"
            >
              <div className="aspect-square bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 flex items-center justify-center">
                <Lightbulb className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Innovation Labs</h4>
                <p className="text-xs text-gray-600">Creative problem solving</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Traditional Portfolio Gallery */}
      <section className="py-12" data-testid="explore-artworks-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8" data-testid="explore-artworks-title">
            Explore Traditional Artworks
          </h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {artworks.map((artwork, index) => (
              <div 
                key={artwork.id} 
                className="aspect-square rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer" 
                data-testid={`artwork-${index}`}
                onClick={() => document.location.href = "/browse-artists"}
              >
                {artwork.type === "painting" && (
                  <div className="w-full h-full bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 flex items-center justify-center">
                    <Palette className="w-12 h-12 text-white/80" />
                  </div>
                )}
                {artwork.type === "dark" && (
                  <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center">
                    <Camera className="w-12 h-12 text-white/80" />
                  </div>
                )}
                {artwork.type === "portrait" && (
                  <div className="w-full h-full bg-gradient-to-br from-yellow-600 to-orange-600 flex items-center justify-center">
                    <Camera className="w-12 h-12 text-white/80" />
                  </div>
                )}
                {artwork.type === "music" && (
                  <div className="w-full h-full bg-gradient-to-br from-yellow-800 to-orange-800 flex items-center justify-center">
                    <Music className="w-12 h-12 text-white/80" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Section - Our Impact */}
      <section className="py-16 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900" data-testid="bottom-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Our Growing Impact</h2>
            <p className="text-indigo-200">Together, we're changing how art connects with the world</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Learning Hub */}
            <Card 
              className="bg-gradient-to-br from-purple-800 to-indigo-800 text-white overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 border-0" 
              data-testid="learning-hub-card"
              onClick={() => document.location.href = "/browse-artists"}
            >
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <BookOpen className="w-8 h-8 text-purple-300 mr-3" />
                  <div>
                    <h3 className="text-xl font-bold">Learning</h3>
                    <h3 className="text-xl font-bold">Hub</h3>
                  </div>
                </div>
                <div className="space-y-2 text-purple-200">
                  <div className="flex justify-between">
                    <span>Master Classes</span>
                    <span className="font-semibold">500+</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Students Taught</span>
                    <span className="font-semibold">25K+</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Impact Projects */}
            <Card 
              className="bg-gradient-to-br from-emerald-800 to-teal-800 text-white overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 border-0" 
              data-testid="impact-projects-card"
              onClick={() => document.location.href = "/commission"}
            >
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <Heart className="w-8 h-8 text-emerald-300 mr-3" />
                  <div>
                    <h3 className="text-xl font-bold">Impact</h3>
                    <h3 className="text-xl font-bold">Projects</h3>
                  </div>
                </div>
                <div className="space-y-2 text-emerald-200">
                  <div className="flex justify-between">
                    <span>Nonprofits Helped</span>
                    <span className="font-semibold">200+</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Funds Raised</span>
                    <span className="font-semibold">$2M+</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Verified Community */}
            <Card 
              className="bg-gradient-to-br from-rose-800 to-pink-800 text-white overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 border-0" 
              data-testid="community-stats-card"
              onClick={() => document.location.href = "/jobs"}
            >
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <Shield className="w-8 h-8 text-rose-300 mr-3" />
                  <div>
                    <h3 className="text-xl font-bold">Verified</h3>
                    <h3 className="text-xl font-bold">Community</h3>
                  </div>
                </div>
                <div className="space-y-2 text-rose-200">
                  <div className="flex justify-between">
                    <span>Human Artists</span>
                    <span className="font-semibold">5K+</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quality Jobs</span>
                    <span className="font-semibold">1.2K+</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <AIAssistant />
    </div>
  );
}