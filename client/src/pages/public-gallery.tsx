import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { EditableContent, useCanEditPage } from "@/components/EditableContent";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";
import { 
  Search,
  Palette,
  Camera,
  Video,
  Music,
  Sparkles,
  User,
  MapPin,
  Briefcase,
  Heart,
  MessageCircle,
  ShoppingCart,
  Check,
  PenTool,
  Layers,
  X,
  Pause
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

interface PublicMediaFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  duration?: number;
  category: string;
  title?: string;
  description?: string;
  price?: string;
  artistName: string;
  artistId: string;
  uploadedAt: string;
  isSold: boolean;
  views?: number;
  likes?: number;
  audioClipUrl?: string;
  videoTrailerUrl?: string;
}

// Helper functions
const getCategoryGradient = (category: string) => {
  const gradients: Record<string, string> = {
    'digital_art': 'from-purple-600 via-pink-600 to-red-500',
    'photography': 'from-blue-600 via-cyan-500 to-teal-500',
    'video': 'from-orange-600 via-yellow-500 to-green-500',
    'music': 'from-indigo-600 via-purple-500 to-pink-500',
    'traditional_art': 'from-blue-500 via-purple-400 to-pink-400',
    'sculpture': 'from-green-600 via-emerald-500 to-teal-500',
    'illustration': 'from-rose-600 via-pink-500 to-orange-500',
    'graphic_design': 'from-cyan-600 via-blue-500 to-indigo-500',
    'concept_art': 'from-red-600 via-rose-500 to-pink-500',
    'mixed_media': 'from-amber-700 via-orange-600 to-red-600'
  };
  return gradients[category] || 'from-gray-600 via-gray-500 to-gray-400';
};

const getCategoryIcon = (category: string) => {
  const icons: Record<string, any> = {
    'digital_art': Palette,
    'photography': Camera,
    'video': Video,
    'music': Music,
    'traditional_art': Palette,
    'sculpture': Layers,
    'illustration': Palette,
    'graphic_design': PenTool,
    'concept_art': Palette,
    'mixed_media': Palette
  };
  return icons[category] || Palette;
};

export default function PublicGallery() {
  const { isAuthenticated, user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const canEdit = useCanEditPage("gallery", user?.role);

  // Gallery tab state
  const [gallerySearch, setGallerySearch] = useState("");
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState("all");
  const [gallerySortBy, setGallerySortBy] = useState("recent");

  // Portfolios tab state
  const [portfolioSearch, setPortfolioSearch] = useState("");
  const [selectedPortfolioSpecialty, setSelectedPortfolioSpecialty] = useState("all");

  // Artists tab state
  const [artistSearch, setArtistSearch] = useState("");
  const [selectedArtistSpecialty, setSelectedArtistSpecialty] = useState("all");
  const [artistSortBy, setArtistSortBy] = useState("recent");

  // Audio playback state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Enlarged image state
  const [selectedArtwork, setSelectedArtwork] = useState<PublicMediaFile | null>(null);

  const toggleAudio = (itemId: string) => {
    if (playingAudioId === itemId && audioRef.current) {
      // Stop playing
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingAudioId(null);
    } else {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
      }
      // Play new audio
      const audio = new Audio(`/api/files/media/${itemId}/audio`);
      audio.onended = () => {
        setPlayingAudioId(null);
        audioRef.current = null;
      };
      audio.play();
      audioRef.current = audio;
      setPlayingAudioId(itemId);
    }
  };

  // Fetch public media files for Gallery tab
  const { data: publicFiles = [], isLoading: galleryLoading } = useQuery<PublicMediaFile[]>({
    queryKey: ['/api/gallery/public'],
    queryFn: async () => {
      const response = await fetch('/api/gallery/public');
      if (!response.ok) {
        throw new Error('Failed to fetch public gallery files');
      }
      return response.json();
    }
  });

  // Fetch all artist profiles for Portfolios and Artists tabs
  const { data: allArtists = [], isLoading: artistsLoading } = useQuery<ArtistProfile[]>({
    queryKey: ['/api/artist-profiles'],
    queryFn: async () => {
      const response = await fetch('/api/artist-profiles');
      if (!response.ok) {
        throw new Error('Failed to fetch artist profiles');
      }
      return response.json();
    }
  });

  // Define categories for Gallery
  const galleryCategories = [
    { value: "all", label: "All", icon: Palette },
    { value: "digital_art", label: "Digital Art", icon: Palette },
    { value: "traditional_art", label: "Traditional Art", icon: Palette },
    { value: "photography", label: "Photography", icon: Camera },
    { value: "video", label: "Video", icon: Video },
    { value: "music", label: "Music", icon: Music },
    { value: "illustration", label: "Illustration", icon: Palette },
    { value: "graphic_design", label: "Graphic Design", icon: PenTool },
    { value: "concept_art", label: "Concept Art", icon: Palette },
  ];

  // Define specialties for Artists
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

  // Filter and sort gallery items
  const filteredGalleryItems = publicFiles.filter((file) => {
    const matchesSearch = !gallerySearch || 
      file.title?.toLowerCase().includes(gallerySearch.toLowerCase()) ||
      file.artistName.toLowerCase().includes(gallerySearch.toLowerCase()) ||
      file.description?.toLowerCase().includes(gallerySearch.toLowerCase());
    
    const matchesCategory = selectedGalleryCategory === "all" || 
      file.category === selectedGalleryCategory;
    
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (gallerySortBy === "popular") {
      return (b.views || 0) - (a.views || 0);
    } else if (gallerySortBy === "trending") {
      return (b.likes || 0) - (a.likes || 0);
    }
    return 0; // recent - keep original order
  });

  // Filter portfolios (artists with portfolio items)
  const filteredPortfolios = allArtists.filter((artist) => {
    const hasPortfolio = artist.portfolioItems && artist.portfolioItems.length > 0;
    
    const matchesSearch = !portfolioSearch || 
      artist.displayName.toLowerCase().includes(portfolioSearch.toLowerCase()) ||
      artist.specialty.toLowerCase().includes(portfolioSearch.toLowerCase());
    
    const matchesSpecialty = selectedPortfolioSpecialty === "all" || 
      artist.specialty === selectedPortfolioSpecialty;
    
    return hasPortfolio && matchesSearch && matchesSpecialty;
  });

  // Filter and sort artists
  const filteredArtists = allArtists.filter((artist) => {
    const matchesSearch = !artistSearch || 
      artist.displayName.toLowerCase().includes(artistSearch.toLowerCase()) ||
      artist.bio?.toLowerCase().includes(artistSearch.toLowerCase()) ||
      artist.specialty.toLowerCase().includes(artistSearch.toLowerCase()) ||
      artist.location?.toLowerCase().includes(artistSearch.toLowerCase());
    
    const matchesSpecialty = selectedArtistSpecialty === "all" || 
      artist.specialty === selectedArtistSpecialty;
    
    return matchesSearch && matchesSpecialty;
  });

  const sortedArtists = [...filteredArtists].sort((a, b) => {
    if (artistSortBy === "recent") {
      return 0;
    } else if (artistSortBy === "featured") {
      const aFeatured = a.featuredUntil ? new Date(a.featuredUntil) > new Date() : false;
      const bFeatured = b.featuredUntil ? new Date(b.featuredUntil) > new Date() : false;
      if (aFeatured && !bFeatured) return -1;
      if (!aFeatured && bFeatured) return 1;
      return 0;
    }
    return 0;
  });

  // Get featured artists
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
        <title>Gallery - Discover Art & Artists | ArtConnect</title>
        <meta name="description" content="Discover amazing artwork, browse artist portfolios, and connect with creative professionals. Shop art, explore portfolios, and find talented artists." />
        <meta property="og:title" content="Gallery - Discover Art & Artists | ArtConnect" />
        <meta property="og:description" content="Discover amazing artwork, browse artist portfolios, and connect with creative professionals." />
      </Helmet>

      <Navigation />
      <AIAssistant />

      {/* Enlarged Image Overlay */}
      {selectedArtwork && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center cursor-pointer"
          onClick={() => setSelectedArtwork(null)}
        >
          <div className="relative w-[95vw] h-[95vh] flex items-center justify-center">
            <img
              src={selectedArtwork.fileUrl}
              alt={selectedArtwork.title || selectedArtwork.fileName}
              className="w-full h-full object-contain max-w-none max-h-none rounded-xl shadow-2xl"
            />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center bg-black/70 px-6 py-4 rounded-lg">
              <p className="text-white font-semibold text-xl">
                {selectedArtwork.title || 'Untitled'}
              </p>
              {selectedArtwork.artistName && (
                <p className="text-white/80 text-sm mt-1">
                  by {selectedArtwork.artistName}
                </p>
              )}
              {/* Media Playback Buttons */}
              {(selectedArtwork.audioClipUrl || selectedArtwork.videoTrailerUrl) && (
                <div className="flex items-center justify-center gap-3 mt-3">
                  {selectedArtwork.audioClipUrl && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAudio(selectedArtwork.id);
                      }}
                      className={playingAudioId === selectedArtwork.id 
                        ? "bg-red-500 hover:bg-red-600 text-white" 
                        : "bg-purple-500 hover:bg-purple-600 text-white"
                      }
                    >
                      {playingAudioId === selectedArtwork.id ? (
                        <><Pause className="w-4 h-4 mr-1" /> Stop Music</>
                      ) : (
                        <><Music className="w-4 h-4 mr-1" /> Play Music</>
                      )}
                    </Button>
                  )}
                  {selectedArtwork.videoTrailerUrl && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`/api/files/media/${selectedArtwork.id}/video`, '_blank');
                      }}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      <Video className="w-4 h-4 mr-1" /> Watch Video
                    </Button>
                  )}
                </div>
              )}
              {selectedArtwork.price && !selectedArtwork.isSold && (
                <div className="mt-3 flex items-center justify-center gap-3">
                  <span className="text-emerald-400 font-bold text-lg">
                    ${parseFloat(selectedArtwork.price).toFixed(2)}
                  </span>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart({
                        id: selectedArtwork.id,
                        fileId: selectedArtwork.id,
                        title: selectedArtwork.title || 'Untitled',
                        artistName: selectedArtwork.artistName || 'Unknown Artist',
                        price: parseFloat(selectedArtwork.price!),
                        fileUrl: selectedArtwork.fileUrl,
                        fileType: selectedArtwork.fileType,
                        category: selectedArtwork.category || 'uncategorized'
                      });
                    }}
                    disabled={isInCart(selectedArtwork.id)}
                    className={isInCart(selectedArtwork.id) 
                      ? "bg-gray-500 text-white" 
                      : "bg-emerald-500 hover:bg-emerald-600 text-white"
                    }
                  >
                    <ShoppingCart className="w-4 h-4 mr-1" />
                    {isInCart(selectedArtwork.id) ? 'In Cart' : 'Buy Now'}
                  </Button>
                </div>
              )}
              {selectedArtwork.isSold && (
                <p className="text-red-400 font-semibold mt-2">SOLD</p>
              )}
              <p className="text-white/50 text-xs mt-2">
                Click anywhere to close
              </p>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <EditableContent
            pageSlug="gallery"
            sectionKey="hero_title"
            defaultContent="Gallery - Discover Art & Artists"
            as="h1"
            className="text-5xl font-bold text-gray-900 mb-4"
            canEdit={canEdit}
          />
          <EditableContent
            pageSlug="gallery"
            sectionKey="hero_description"
            defaultContent="Explore artwork, portfolios, and connect with creative talent"
            as="p"
            className="text-xl text-gray-600"
            multiline={true}
            canEdit={canEdit}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="gallery" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8" data-testid="tabs-list">
            <TabsTrigger value="gallery" data-testid="tab-gallery">Gallery</TabsTrigger>
            <TabsTrigger value="portfolios" data-testid="tab-portfolios">Portfolios</TabsTrigger>
            <TabsTrigger value="artists" data-testid="tab-artists">Artists</TabsTrigger>
          </TabsList>

          {/* Tab 1: Gallery - Artwork Grid */}
          <TabsContent value="gallery" data-testid="content-gallery">
            {/* Gallery Search and Filters */}
            <div className="mb-6">
              <div className="max-w-2xl mx-auto mb-4">
                <div className="relative">
                  <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search artwork, artists, or categories..."
                    value={gallerySearch}
                    onChange={(e) => setGallerySearch(e.target.value)}
                    className="pl-12 py-6 text-lg"
                    data-testid="input-search-gallery"
                  />
                  {gallerySearch && (
                    <button
                      onClick={() => setGallerySearch("")}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                      data-testid="button-clear-gallery-search"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filters and Sort */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {galleryCategories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <Button
                        key={category.value}
                        variant={selectedGalleryCategory === category.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedGalleryCategory(category.value)}
                        className="flex items-center gap-1"
                        data-testid={`button-category-${category.value}`}
                      >
                        <IconComponent className="w-4 h-4" />
                        {category.label}
                      </Button>
                    );
                  })}
                </div>

                <select 
                  value={gallerySortBy} 
                  onChange={(e) => setGallerySortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white shadow-sm"
                  data-testid="select-sort-gallery"
                >
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="trending">Trending</option>
                </select>
              </div>
            </div>

            {/* Gallery Grid */}
            {galleryLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[...Array(12)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredGalleryItems.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" data-testid="gallery-grid">
                {filteredGalleryItems.map((item, index) => {
                  const IconComponent = getCategoryIcon(item.category);
                  const gradient = getCategoryGradient(item.category);
                  const isImage = item.fileType?.startsWith('image/');
                  
                  return (
                    <div 
                      key={item.id}
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 group relative"
                      data-testid={`gallery-item-${index}`}
                      onClick={() => setSelectedArtwork(item)}
                    >
                      {/* Image Preview or Gradient Fallback */}
                      {isImage ? (
                        <img 
                          src={item.fileUrl}
                          alt={item.title || item.fileName}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`}></div>
                      )}
                      
                      {/* Overlay for text readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 group-hover:from-black/80 transition-colors"></div>
                      
                      <div className="h-full flex flex-col relative p-3">
                        {/* Price Badge */}
                        {item.price && !item.isSold && (
                          <div className="absolute top-2 left-2 z-20">
                            <div className="px-2 py-1 rounded-md bg-emerald-500/90 text-white text-xs font-semibold shadow-lg">
                              ${parseFloat(item.price).toFixed(2)}
                            </div>
                          </div>
                        )}

                        {/* Sold Badge */}
                        {item.isSold && (
                          <div className="absolute top-2 left-2 z-20">
                            <div className="px-2 py-1 rounded-md bg-gray-500/90 text-white text-xs font-semibold shadow-lg">
                              SOLD
                            </div>
                          </div>
                        )}

                        {/* Heart Favorite Button and Media Controls */}
                        <div className="absolute top-2 right-2 z-20 flex gap-1">
                          {/* Audio Clip Button */}
                          {item.audioClipUrl && (
                            <button 
                              className={`p-1.5 rounded-full transition-colors ${
                                playingAudioId === item.id 
                                  ? 'bg-red-500/90 hover:bg-red-600' 
                                  : 'bg-purple-500/80 hover:bg-purple-600/90'
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAudio(item.id);
                              }}
                              title={playingAudioId === item.id ? "Stop music" : "Play music clip"}
                              data-testid={`button-play-audio-${item.id}`}
                            >
                              {playingAudioId === item.id ? (
                                <Pause className="w-3.5 h-3.5 text-white" />
                              ) : (
                                <Music className="w-3.5 h-3.5 text-white" />
                              )}
                            </button>
                          )}
                          {/* Video Trailer Button */}
                          {item.videoTrailerUrl && (
                            <button 
                              className="p-1.5 rounded-full bg-blue-500/80 hover:bg-blue-600/90 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(`/api/files/media/${item.id}/video`, '_blank');
                              }}
                              title="Watch video trailer"
                              data-testid={`button-play-video-${item.id}`}
                            >
                              <Video className="w-3.5 h-3.5 text-white" />
                            </button>
                          )}
                          <button 
                            className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            data-testid={`button-favorite-${item.id}`}
                          >
                            <Heart className="w-3.5 h-3.5 text-white/90 hover:text-red-400 transition-colors" />
                          </button>
                        </div>

                        {/* Spacer to push content to bottom */}
                        <div className="flex-1"></div>
                        
                        {/* Main Content - positioned at bottom */}
                        <div className="text-white relative z-10">
                          <p className="text-sm font-medium truncate" data-testid={`text-title-${item.id}`}>
                            {item.title || item.fileName}
                          </p>
                          <p className="text-xs text-white/70 truncate mt-1" data-testid={`text-artist-${item.id}`}>
                            by {item.artistName}
                          </p>
                        </div>

                        {/* Engagement Stats and Buy Button */}
                        <div className="flex justify-between items-center relative z-10">
                          {item.price && !item.isSold ? (
                            <Button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (!isInCart(item.id)) {
                                  await addToCart({
                                    id: item.id,
                                    fileId: item.id,
                                    title: item.title || 'Untitled',
                                    artistName: item.artistName,
                                    price: parseFloat(item.price!),
                                    fileUrl: item.fileUrl,
                                    fileType: item.fileType,
                                    category: item.category,
                                  });
                                }
                              }}
                              disabled={isInCart(item.id)}
                              size="sm"
                              className={`${
                                isInCart(item.id) 
                                  ? 'bg-emerald-600/90 hover:bg-emerald-700/90' 
                                  : 'bg-purple-600/90 hover:bg-purple-700/90'
                              } text-white text-xs h-7 px-2`}
                              data-testid={`button-add-to-cart-${item.id}`}
                            >
                              {isInCart(item.id) ? (
                                <><Check className="w-3 h-3 mr-1" />In Cart</>
                              ) : (
                                <><ShoppingCart className="w-3 h-3 mr-1" />Buy</>
                              )}
                            </Button>
                          ) : null}
                          <div className="flex items-center gap-3 text-white/80 text-xs ml-auto">
                            <div className="flex items-center gap-1">
                              <Heart className="w-3 h-3 fill-white/60" />
                              <span data-testid={`text-likes-${item.id}`}>{item.likes || 0}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MessageCircle className="w-3 h-3" />
                              <span data-testid={`text-views-${item.id}`}>{item.views || 0}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-no-gallery-results">
                    No artwork found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search or filter criteria
                  </p>
                  <Button 
                    onClick={() => {
                      setGallerySearch("");
                      setSelectedGalleryCategory("all");
                    }}
                    variant="outline"
                    data-testid="button-clear-gallery-filters"
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Tab 2: Portfolios */}
          <TabsContent value="portfolios" data-testid="content-portfolios">
            {/* Portfolio Search and Filters */}
            <div className="mb-6">
              <div className="max-w-2xl mx-auto mb-4">
                <div className="relative">
                  <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search portfolios by artist or specialty..."
                    value={portfolioSearch}
                    onChange={(e) => setPortfolioSearch(e.target.value)}
                    className="pl-12 py-6 text-lg"
                    data-testid="input-search-portfolios"
                  />
                  {portfolioSearch && (
                    <button
                      onClick={() => setPortfolioSearch("")}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                      data-testid="button-clear-portfolio-search"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Specialty Filters */}
              <div className="flex flex-wrap gap-2 justify-center">
                <Button
                  variant={selectedPortfolioSpecialty === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedPortfolioSpecialty("all")}
                  data-testid="button-portfolio-specialty-all"
                >
                  All Specialties
                </Button>
                {specialties.map((specialty) => {
                  const IconComponent = specialty.icon;
                  return (
                    <Button
                      key={specialty.value}
                      variant={selectedPortfolioSpecialty === specialty.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedPortfolioSpecialty(specialty.value)}
                      className="flex items-center gap-1"
                      data-testid={`button-portfolio-specialty-${specialty.value}`}
                    >
                      <IconComponent className="w-4 h-4" />
                      {specialty.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Portfolio Grid */}
            {artistsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredPortfolios.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="portfolios-grid">
                {filteredPortfolios.map((artist) => (
                  <Card key={artist.id} className="hover:shadow-xl transition-all duration-300" data-testid={`card-portfolio-${artist.userId}`}>
                    <CardContent className="p-6">
                      {/* Artist Info */}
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
                          <Link href={`/artist/${artist.userId}`}>
                            <h3 className="font-semibold text-lg text-gray-900 mb-1 hover:text-purple-600" data-testid={`text-portfolio-artist-${artist.userId}`}>
                              {artist.displayName}
                            </h3>
                          </Link>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700" data-testid={`badge-portfolio-specialty-${artist.userId}`}>
                            {formatSpecialty(artist.specialty)}
                          </Badge>
                        </div>
                        {artist.user?.isVerified && (
                          <Badge className="bg-blue-500 text-white" data-testid={`badge-portfolio-verified-${artist.userId}`}>
                            Verified
                          </Badge>
                        )}
                      </div>

                      {/* Portfolio Preview Grid (3-4 sample images) */}
                      {artist.portfolioItems && artist.portfolioItems.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          {artist.portfolioItems.slice(0, 4).map((item, idx) => (
                            <div 
                              key={item.id} 
                              className="aspect-square rounded-lg overflow-hidden bg-gray-100"
                              data-testid={`portfolio-preview-${artist.userId}-${idx}`}
                            >
                              <img 
                                src={item.imageUrl} 
                                alt={`Portfolio item ${idx + 1}`}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <Link href={`/artist/${artist.userId}`}>
                        <Button className="w-full bg-purple-600 hover:bg-purple-700" data-testid={`button-view-full-portfolio-${artist.userId}`}>
                          View Full Portfolio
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
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-no-portfolio-results">
                    No portfolios found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search or filter criteria
                  </p>
                  <Button 
                    onClick={() => {
                      setPortfolioSearch("");
                      setSelectedPortfolioSpecialty("all");
                    }}
                    variant="outline"
                    data-testid="button-clear-portfolio-filters"
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Tab 3: Artists */}
          <TabsContent value="artists" data-testid="content-artists">
            {/* Artist Search and Filters */}
            <div className="mb-6">
              <div className="max-w-2xl mx-auto mb-4">
                <div className="relative">
                  <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search artists by name, specialty, or location..."
                    value={artistSearch}
                    onChange={(e) => setArtistSearch(e.target.value)}
                    className="pl-12 py-6 text-lg"
                    data-testid="input-search-artists"
                  />
                  {artistSearch && (
                    <button
                      onClick={() => setArtistSearch("")}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
                      data-testid="button-clear-artist-search"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Sort Options */}
              <div className="flex justify-center gap-2 mb-4">
                <select 
                  value={artistSortBy} 
                  onChange={(e) => setArtistSortBy(e.target.value)}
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

            {/* Browse by Specialty */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-6" data-testid="heading-browse-specialty">
                Browse Artists by Specialty
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* All Artists Option */}
                <div 
                  className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
                    selectedArtistSpecialty === 'all' ? 'ring-4 ring-purple-500 shadow-2xl' : ''
                  }`}
                  onClick={() => setSelectedArtistSpecialty('all')}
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
                        selectedArtistSpecialty === specialty.value ? 'ring-4 ring-purple-500 shadow-2xl' : ''
                      }`}
                      onClick={() => setSelectedArtistSpecialty(specialty.value)}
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

            {/* Artist Grid */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-6" data-testid="heading-all-artists">
                {selectedArtistSpecialty === "all" 
                  ? "All Artists" 
                  : `${formatSpecialty(selectedArtistSpecialty)} Artists`}
              </h2>
              
              {artistsLoading ? (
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
                    <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-no-artist-results">
                      No artists found
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search or filter criteria
                    </p>
                    <Button 
                      onClick={() => {
                        setArtistSearch("");
                        setSelectedArtistSpecialty("all");
                      }}
                      variant="outline"
                      data-testid="button-clear-artist-filters"
                    >
                      Clear Filters
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
