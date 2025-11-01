import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { 
  Search,
  Palette,
  Camera,
  Video,
  Music,
  Sparkles,
  User,
  MapPin,
  Briefcase
} from "lucide-react";

interface ArtistProfile {
  id: string;
  userId: string;
  displayName: string;
  specialty: string;
  bio?: string;
  location?: string;
  experience?: string;
  hourlyRate?: string;
  availability?: string;
  skills?: string[];
  socialLinks?: Record<string, string>;
  featuredUntil?: string;
  user?: {
    id: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    isVerified?: boolean;
  };
  portfolioItems?: Array<{
    id: string;
    imageUrl: string;
  }>;
}

export default function PublicGallery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  // Fetch all artist profiles
  const { data: allArtists = [], isLoading } = useQuery<ArtistProfile[]>({
    queryKey: ['/api/artist-profiles'],
    queryFn: async () => {
      const response = await fetch('/api/artist-profiles');
      if (!response.ok) {
        throw new Error('Failed to fetch artist profiles');
      }
      return response.json();
    }
  });

  // Define specialties with icons
  const specialties = [
    { value: "digital_art", label: "Digital Art", icon: Palette },
    { value: "traditional_art", label: "Traditional Art", icon: Palette },
    { value: "photography", label: "Photography", icon: Camera },
    { value: "video", label: "Video/Animation", icon: Video },
    { value: "music", label: "Music/Audio", icon: Music },
    { value: "illustration", label: "Illustration", icon: Palette },
    { value: "graphic_design", label: "Graphic Design", icon: Palette },
    { value: "concept_art", label: "Concept Art", icon: Palette },
  ];

  // Filter artists based on search and specialty
  const filteredArtists = allArtists.filter((artist) => {
    const matchesSearch = !searchQuery || 
      artist.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      artist.bio?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      artist.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSpecialty = selectedSpecialty === "all" || 
      artist.specialty === selectedSpecialty;
    
    return matchesSearch && matchesSpecialty;
  });

  // Sort artists
  const sortedArtists = [...filteredArtists].sort((a, b) => {
    if (sortBy === "recent") {
      return 0; // Keep original order (most recent)
    } else if (sortBy === "featured") {
      // Prioritize featured artists
      const aFeatured = a.featuredUntil ? new Date(a.featuredUntil) > new Date() : false;
      const bFeatured = b.featuredUntil ? new Date(b.featuredUntil) > new Date() : false;
      if (aFeatured && !bFeatured) return -1;
      if (!aFeatured && bFeatured) return 1;
      return 0;
    }
    return 0;
  });

  // Get featured artists (verified or recently featured)
  const featuredArtists = allArtists
    .filter(artist => {
      const isFeatured = artist.featuredUntil ? new Date(artist.featuredUntil) > new Date() : false;
      const isVerified = artist.user?.isVerified;
      return isFeatured || isVerified;
    })
    .slice(0, 6);

  // Count artists by specialty
  const specialtyCounts = specialties.map(specialty => ({
    ...specialty,
    count: allArtists.filter(artist => artist.specialty === specialty.value).length
  }));

  const formatSpecialty = (specialty: string) => {
    return specialty
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getArtistInitials = (artist: ArtistProfile) => {
    if (artist.displayName) {
      return artist.displayName.substring(0, 2).toUpperCase();
    }
    if (artist.user?.firstName && artist.user?.lastName) {
      return `${artist.user.firstName[0]}${artist.user.lastName[0]}`.toUpperCase();
    }
    return "A";
  };

  const getSampleImage = (artist: ArtistProfile) => {
    if (artist.portfolioItems && artist.portfolioItems.length > 0) {
      return artist.portfolioItems[0].imageUrl;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <Helmet>
        <title>Discover Artists - Gallery | ArtConnect</title>
        <meta name="description" content="Find verified artists, browse portfolios, and connect with creative professionals. Discover talent across digital art, photography, illustration, and more." />
        <meta property="og:title" content="Discover Artists - Gallery | ArtConnect" />
        <meta property="og:description" content="Find verified artists, browse portfolios, and connect with creative professionals." />
      </Helmet>

      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4" data-testid="heading-discover-talent">
            Discover Creative Talent
          </h1>
          <p className="text-xl text-gray-600 mb-8" data-testid="text-subtitle">
            Find verified artists, browse portfolios, and connect with creative professionals
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search for artists, specialties, or styles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 text-lg"
                data-testid="input-search-artists"
              />
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex justify-center gap-2">
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white shadow-sm"
              data-testid="select-sort-artists"
            >
              <option value="recent">Recently Joined</option>
              <option value="featured">Featured</option>
            </select>
          </div>
        </div>

        {/* Featured Artists Section */}
        {featuredArtists.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900" data-testid="heading-featured-artists">
                Featured Artists
              </h2>
              <Sparkles className="w-6 h-6 text-yellow-500" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArtists.map((artist) => (
                <Card key={artist.id} className="hover:shadow-xl transition-all duration-300" data-testid={`card-featured-artist-${artist.userId}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4 mb-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage 
                          src={artist.user?.profileImageUrl} 
                          alt={artist.displayName}
                        />
                        <AvatarFallback className="bg-gradient-to-br from-purple-400 to-emerald-400 text-white text-lg">
                          {getArtistInitials(artist)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900 mb-1" data-testid={`text-artist-name-${artist.userId}`}>
                          {artist.displayName}
                        </h3>
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700" data-testid={`badge-specialty-${artist.userId}`}>
                          {formatSpecialty(artist.specialty)}
                        </Badge>
                      </div>
                      {artist.user?.isVerified && (
                        <Badge className="bg-blue-500 text-white" data-testid={`badge-verified-${artist.userId}`}>
                          Verified
                        </Badge>
                      )}
                    </div>
                    
                    {artist.bio && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2" data-testid={`text-bio-${artist.userId}`}>
                        {artist.bio}
                      </p>
                    )}
                    
                    {artist.location && (
                      <div className="flex items-center text-sm text-gray-500 mb-4">
                        <MapPin className="w-4 h-4 mr-1" />
                        {artist.location}
                      </div>
                    )}

                    {getSampleImage(artist) && (
                      <div className="mb-4 rounded-lg overflow-hidden">
                        <img 
                          src={getSampleImage(artist)!} 
                          alt="Sample work"
                          className="w-full h-40 object-cover"
                        />
                      </div>
                    )}
                    
                    <Link href={`/artist/${artist.userId}`}>
                      <Button className="w-full bg-purple-600 hover:bg-purple-700" data-testid={`button-view-portfolio-${artist.userId}`}>
                        View Portfolio
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Browse by Creative Field */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6" data-testid="heading-browse-specialty">
            Browse Artists by Specialty
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* All Artists Option */}
            <div 
              className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
                selectedSpecialty === 'all' ? 'ring-4 ring-purple-500 shadow-2xl' : ''
              }`}
              onClick={() => setSelectedSpecialty('all')}
              data-testid="card-specialty-all"
            >
              <div className="bg-gradient-to-br from-gray-600 via-gray-500 to-gray-400 p-6 text-center text-white">
                <Sparkles className="w-8 h-8 mx-auto mb-3 text-white/90" />
                <p className="text-2xl font-bold">{allArtists.length}</p>
                <p className="text-sm font-medium opacity-90">All Artists</p>
              </div>
            </div>

            {specialtyCounts.filter(s => s.count > 0).map((specialty) => {
              const Icon = specialty.icon;
              return (
                <div 
                  key={specialty.value}
                  className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
                    selectedSpecialty === specialty.value ? 'ring-4 ring-purple-500 shadow-2xl' : ''
                  }`}
                  onClick={() => setSelectedSpecialty(specialty.value)}
                  data-testid={`card-specialty-${specialty.value}`}
                >
                  <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-500 p-6 text-center text-white">
                    <Icon className="w-8 h-8 mx-auto mb-3 text-white/90" />
                    <p className="text-2xl font-bold">{specialty.count}</p>
                    <p className="text-sm font-medium opacity-90">{specialty.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Artist Portfolio Grid */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6" data-testid="heading-all-artists">
            {selectedSpecialty === "all" 
              ? "All Artist Portfolios" 
              : `${formatSpecialty(selectedSpecialty)} Artists`}
          </h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sortedArtists.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedArtists.map((artist) => (
                <Card key={artist.id} className="group hover:shadow-xl transition-all duration-300" data-testid={`card-artist-${artist.userId}`}>
                  {/* Sample Image or Placeholder */}
                  <div className="relative overflow-hidden aspect-[4/3] bg-gradient-to-br from-purple-100 to-emerald-100">
                    {getSampleImage(artist) ? (
                      <img 
                        src={getSampleImage(artist)!} 
                        alt={artist.displayName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-20 h-20 text-purple-300" />
                      </div>
                    )}
                    {artist.user?.isVerified && (
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-blue-500 text-white">
                          Verified
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage 
                          src={artist.user?.profileImageUrl} 
                          alt={artist.displayName}
                        />
                        <AvatarFallback className="bg-gradient-to-br from-purple-400 to-emerald-400 text-white">
                          {getArtistInitials(artist)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate" data-testid={`text-name-${artist.userId}`}>
                          {artist.displayName}
                        </h3>
                        <p className="text-sm text-purple-600" data-testid={`text-specialty-${artist.userId}`}>
                          {formatSpecialty(artist.specialty)}
                        </p>
                      </div>
                    </div>
                    
                    {artist.bio && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2" data-testid={`text-artist-bio-${artist.userId}`}>
                        {artist.bio}
                      </p>
                    )}

                    <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
                      {artist.location && (
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          {artist.location}
                        </span>
                      )}
                      {artist.experience && (
                        <span className="flex items-center">
                          <Briefcase className="w-3 h-3 mr-1" />
                          {formatSpecialty(artist.experience)}
                        </span>
                      )}
                    </div>
                    
                    <Link href={`/artist/${artist.userId}`}>
                      <Button 
                        variant="outline" 
                        className="w-full border-purple-600 text-purple-600 hover:bg-purple-50"
                        data-testid={`button-portfolio-${artist.userId}`}
                      >
                        View Portfolio
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-no-results">
                  No artists found
                </h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search or filter criteria
                </p>
                <Button 
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedSpecialty("all");
                  }}
                  variant="outline"
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      <AIAssistant />
    </div>
  );
}
