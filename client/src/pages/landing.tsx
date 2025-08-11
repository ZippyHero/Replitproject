import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Play, Briefcase, BarChart3, Palette, Music, Camera, Video } from "lucide-react";

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  // Featured creators data
  const featuredCreators = [
    {
      id: 1,
      name: "Artist Name",
      specialty: "Digital Art",
      image: "digital-art",
      category: "Digital Art"
    },
    {
      id: 2,
      name: "Artist Name", 
      specialty: "Music",
      image: "music",
      category: "Music"
    },
    {
      id: 3,
      name: "Artist Name",
      specialty: "Photography", 
      image: "photography",
      category: "Photography"
    },
    {
      id: 4,
      name: "Artist Name",
      specialty: "Video",
      image: "video", 
      category: "Video"
    }
  ];

  // Artwork gallery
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
    window.location.href = `/artist-profile/${artistId}`;
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="landing-page">
      <Navigation />
      
      {/* Hero Section with Art Banner */}
      <section className="relative" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Large Art Banner */}
          <div className="relative h-80 bg-gradient-to-br from-blue-600 via-yellow-400 to-orange-500 rounded-2xl mb-8 overflow-hidden" data-testid="hero-art-banner">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-800/20 via-transparent to-orange-600/20"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDYwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0wIDIwMEM1MCAyMDAgMTAwIDE1MCAyMDAgMTUwQzMwMCAxNTAgMzUwIDI1MCA0NTAgMjUwQzU1MCAyNTAgNjAwIDIwMCA2MDAgMjAwVjQwMEgwVjIwMFoiIGZpbGw9InVybCgjZ3JhZGllbnQpIiBmaWxsLW9wYWNpdHk9IjAuMyIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJncmFkaWVudCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMEY3MkZGIi8+CjxzdG9wIG9mZnNldD0iNTAlIiBzdG9wLWNvbG9yPSIjRkZEQjAwIi8+CjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI0ZGNjUwMCIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo=')] opacity-30"></div>
          </div>

          {/* Three Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16" data-testid="action-buttons">
            <Button 
              onClick={handleExplorePortfolios}
              className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[200px]"
              data-testid="button-explore-portfolios"
            >
              Explore Portfolios
            </Button>
            <Button 
              onClick={handleSellYourArt}
              className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[200px]"
              data-testid="button-sell-your-art"
            >
              Sell Your Art
            </Button>
            <Button 
              onClick={handleHireTalent}
              className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3 rounded-2xl text-lg font-medium min-w-[200px]"
              data-testid="button-hire-talent"
            >
              Hire Talent
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="py-12" data-testid="featured-creators-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8" data-testid="featured-creators-title">
            Featured Creators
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
                  <h3 className="font-semibold text-gray-900 mb-1" data-testid={`creator-name-${index}`}>
                    {creator.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4" data-testid={`creator-specialty-${index}`}>
                    {creator.specialty}
                  </p>
                  <Button 
                    onClick={() => handleViewPortfolio(creator.id)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                    data-testid={`button-view-portfolio-${index}`}
                  >
                    View Portfolio
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Artworks */}
      <section className="py-12" data-testid="explore-artworks-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8" data-testid="explore-artworks-title">
            Explore Artworks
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

      {/* Bottom Section with Job Postings and Community Stats */}
      <section className="py-12" data-testid="bottom-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Job Postings */}
            <Card 
              className="bg-gray-900 text-white overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-300" 
              data-testid="job-postings-card"
              onClick={() => window.location.href = "/jobs"}
            >
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <Briefcase className="w-8 h-8 text-blue-400 mr-3" />
                  <div>
                    <h3 className="text-xl font-bold">Job</h3>
                    <h3 className="text-xl font-bold">Postings</h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Empty Middle Card */}
            <Card className="bg-gray-700 overflow-hidden" data-testid="middle-card">
              <CardContent className="p-8 h-full flex items-center justify-center">
                <div className="text-gray-400 text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                  <p>Coming Soon</p>
                </div>
              </CardContent>
            </Card>

            {/* Community Stats */}
            <Card className="bg-gray-900 text-white overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-300" data-testid="community-stats-card">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold mb-4">Community Stats</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Artists</span>
                    <span className="font-semibold">10K+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Projects</span>
                    <span className="font-semibold">50K+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Active Jobs</span>
                    <span className="font-semibold">2.5K+</span>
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