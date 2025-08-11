import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Play, Briefcase, BarChart3, Palette, Music, Camera, Video, Shield, Zap, Heart, Users, BookOpen, Lightbulb, ChevronLeft, ChevronRight } from "lucide-react";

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

  const handleExplorePortfolios = () => {
    window.location.href = "/browse-artists";
  };

  const handleSellYourArt = () => {
    window.location.href = "/create-profile";
  };

  const handleHireTalent = () => {
    window.location.href = "/post-job";
  };

  const handleViewPortfolio = (artistId: number) => {
    window.location.href = `/artist/${artistId}`;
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
                The only platform connecting verified human artists with social impact projects
              </p>
              <div className="flex items-center justify-center gap-2 text-gray-700 text-sm font-medium">
                <Shield className="w-4 h-4" />
                <span>Anti-AI Art Verified</span>
                <Heart className="w-4 h-4 ml-4" />
                <span>Purpose-Driven Projects</span>
                <Users className="w-4 h-4 ml-4" />
                <span>Community Learning</span>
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[220px] shadow-lg"
              data-testid="button-explore-portfolios"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Learn From Masters
            </Button>
            <Button 
              onClick={handleSellYourArt}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[220px] shadow-lg"
              data-testid="button-sell-your-art"
            >
              <Lightbulb className="w-5 h-5 mr-2" />
              Teach Your Craft
            </Button>
            <Button 
              onClick={handleHireTalent}
              className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[220px] shadow-lg"
              data-testid="button-hire-talent"
            >
              <Heart className="w-5 h-5 mr-2" />
              Fund Good Causes
            </Button>
          </div>
        </div>
      </section>

      {/* Unique Features Section */}
      <section className="py-16 bg-gradient-to-r from-purple-50 to-blue-50" data-testid="unique-features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            What Makes ArtConnect Different
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="text-center p-6 border-2 border-purple-200 hover:border-purple-400 transition-colors">
              <CardContent className="pt-6">
                <Shield className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Human-Only Art</h3>
                <p className="text-gray-600">Every artist undergoes verification to ensure 100% authentic human creativity. No AI-generated content allowed.</p>
              </CardContent>
            </Card>
            
            <Card className="text-center p-6 border-2 border-emerald-200 hover:border-emerald-400 transition-colors">
              <CardContent className="pt-6">
                <BookOpen className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Learn & Teach</h3>
                <p className="text-gray-600">Artists share techniques, offer tutorials, and mentor newcomers. Clients learn about the creative process.</p>
              </CardContent>
            </Card>
            
            <Card className="text-center p-6 border-2 border-rose-200 hover:border-rose-400 transition-colors">
              <CardContent className="pt-6">
                <Heart className="w-12 h-12 text-rose-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Purpose-Driven</h3>
                <p className="text-gray-600">Connect art with social causes. 20% of projects support nonprofits, education, or community initiatives.</p>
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
            <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer">
              <div className="aspect-square bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center">
                <BookOpen className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Children's Education</h4>
                <p className="text-xs text-gray-600">Interactive learning materials</p>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer">
              <div className="aspect-square bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center">
                <Heart className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Mental Health</h4>
                <p className="text-xs text-gray-600">Therapeutic art programs</p>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer">
              <div className="aspect-square bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 flex items-center justify-center">
                <Users className="w-12 h-12 text-white/80" />
              </div>
              <CardContent className="p-3">
                <h4 className="font-semibold text-sm">Community Murals</h4>
                <p className="text-xs text-gray-600">Neighborhood revitalization</p>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer">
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
              <div key={artwork.id} className="aspect-square rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer" data-testid={`artwork-${index}`}>
                {artwork.type === "painting" && (
                  <div className="w-full h-full bg-gradient-to-br from-orange-500 via-red-500 to-pink-500"></div>
                )}
                {artwork.type === "dark" && (
                  <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-700"></div>
                )}
                {artwork.type === "portrait" && (
                  <div className="w-full h-full bg-gradient-to-br from-yellow-600 to-orange-600"></div>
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
              onClick={() => window.location.href = "/browse-artists"}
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
              onClick={() => window.location.href = "/commission"}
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
              onClick={() => window.location.href = "/jobs"}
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