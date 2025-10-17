import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useSearch } from "wouter";
import { 
  Image, 
  Video, 
  Music, 
  FileText, 
  Search,
  Heart,
  Eye,
  Share2,
  Filter,
  Sparkles,
  Palette,
  Camera,
  ShoppingCart,
  Check
} from "lucide-react";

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
  metadata?: Record<string, any>;
  artistName: string;
  artistId: string;
  uploadedAt: string;
  isSold: boolean;
  cartStatus?: string;
  reservedBy?: string;
  likes: number;
  views: number;
}

export default function PublicGallery() {
  const searchParams = useSearch();
  const urlParams = new URLSearchParams(searchParams);
  const artistIdFromUrl = urlParams.get('artistId');
  const artistNameFromUrl = urlParams.get('artistName');
  
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [artistId, setArtistId] = useState(artistIdFromUrl || "");
  const [artistName, setArtistName] = useState(artistNameFromUrl || "");
  
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();
  const { user } = useAuth();

  // Update artist filter when URL params change
  useEffect(() => {
    if (artistIdFromUrl) {
      setArtistId(artistIdFromUrl);
      setArtistName(artistNameFromUrl || "");
    }
  }, [artistIdFromUrl, artistNameFromUrl]);

  // Fetch ALL public media files for counts (unfiltered)
  const { data: allPublicFiles = [], isLoading: allFilesLoading } = useQuery({
    queryKey: ['/api/gallery/public-all'],
    queryFn: async () => {
      const response = await fetch('/api/gallery/public');
      
      if (!response.ok) {
        throw new Error('Failed to fetch public gallery files');
      }
      
      return response.json();
    }
  });

  // Fetch filtered public media files for display
  const { data: publicFiles = [], isLoading: filteredLoading } = useQuery({
    queryKey: ['/api/gallery/public', selectedCategory, searchQuery, sortBy, artistId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      if (sortBy) params.append('sortBy', sortBy);
      if (artistId) params.append('artistId', artistId);
      
      const url = `/api/gallery/public${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch public gallery files');
      }
      
      return response.json();
    }
  });

  const isLoading = allFilesLoading || filteredLoading;

  const categories = [
    { value: "all", label: "All Work", icon: Sparkles, gradient: "from-gray-600 via-gray-500 to-gray-400" },
    { value: "digital_art", label: "Digital Art", icon: Palette, gradient: "from-purple-600 via-pink-600 to-red-500" },
    { value: "traditional_art", label: "Traditional Art", icon: Palette, gradient: "from-blue-500 via-purple-400 to-pink-400" },
    { value: "photography", label: "Photography", icon: Camera, gradient: "from-blue-600 via-cyan-500 to-teal-500" },
    { value: "video", label: "Video/Animation", icon: Video, gradient: "from-orange-600 via-yellow-500 to-green-500" },
    { value: "music", label: "Music/Audio", icon: Music, gradient: "from-indigo-600 via-purple-500 to-pink-500" },
    { value: "sculpture", label: "Sculpture", icon: Palette, gradient: "from-amber-600 via-yellow-500 to-orange-500" },
    { value: "illustration", label: "Illustration", icon: Palette, gradient: "from-rose-600 via-pink-500 to-orange-500" },
    { value: "graphic_design", label: "Graphic Design", icon: Palette, gradient: "from-cyan-600 via-blue-500 to-indigo-500" },
    { value: "concept_art", label: "Concept Art", icon: Palette, gradient: "from-red-600 via-rose-500 to-pink-500" },
    { value: "mixed_media", label: "Mixed Media", icon: Sparkles, gradient: "from-green-600 via-emerald-500 to-teal-500" },
  ];

  const sortOptions = [
    { value: "recent", label: "Most Recent" },
    { value: "popular", label: "Most Popular" },
    { value: "trending", label: "Trending" },
  ];

  // Use the already filtered files from the backend
  const filteredFiles = publicFiles;

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return Image;
    if (fileType.startsWith('video/')) return Video;
    if (fileType.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderMetadata = (metadata: Record<string, any>, category: string) => {
    if (!metadata || Object.keys(metadata).length === 0) return null;

    const metadataItems: JSX.Element[] = [];

    switch (category) {
      case 'traditional_art':
      case 'sculpture':
      case 'mixed_media':
        if (metadata.medium) {
          metadataItems.push(<span key="medium" className="text-xs text-gray-600">Medium: {metadata.medium}</span>);
        }
        if (metadata.size && metadata.size.length && metadata.size.width) {
          metadataItems.push(
            <span key="size" className="text-xs text-gray-600">
              Size: {metadata.size.length}×{metadata.size.width} {metadata.size.unit}
            </span>
          );
        }
        if (metadata.framed !== undefined) {
          metadataItems.push(<span key="framed" className="text-xs text-gray-600">{metadata.framed ? 'Framed' : 'Unframed'}</span>);
        }
        if (metadata.creationDate) {
          metadataItems.push(<span key="date" className="text-xs text-gray-600">Created: {new Date(metadata.creationDate).getFullYear()}</span>);
        }
        break;

      case 'digital_art':
      case 'graphic_design':
      case 'illustration':
      case 'concept_art':
        if (metadata.software) {
          metadataItems.push(<span key="software" className="text-xs text-gray-600">Software: {metadata.software}</span>);
        }
        if (metadata.resolution && metadata.resolution.width && metadata.resolution.height) {
          metadataItems.push(
            <span key="resolution" className="text-xs text-gray-600">
              Resolution: {metadata.resolution.width}×{metadata.resolution.height}px
            </span>
          );
        }
        if (metadata.dpi) {
          metadataItems.push(<span key="dpi" className="text-xs text-gray-600">DPI: {metadata.dpi}</span>);
        }
        break;

      case 'photography':
        if (metadata.camera) {
          metadataItems.push(<span key="camera" className="text-xs text-gray-600">Camera: {metadata.camera}</span>);
        }
        if (metadata.lens) {
          metadataItems.push(<span key="lens" className="text-xs text-gray-600">Lens: {metadata.lens}</span>);
        }
        if (metadata.settings) {
          const settings = [];
          if (metadata.settings.aperture) settings.push(`f/${metadata.settings.aperture}`);
          if (metadata.settings.shutterSpeed) settings.push(metadata.settings.shutterSpeed);
          if (metadata.settings.iso) settings.push(`ISO ${metadata.settings.iso}`);
          if (settings.length > 0) {
            metadataItems.push(<span key="settings" className="text-xs text-gray-600">{settings.join(' • ')}</span>);
          }
        }
        if (metadata.location) {
          metadataItems.push(<span key="location" className="text-xs text-gray-600">Location: {metadata.location}</span>);
        }
        break;

      case 'music':
        if (metadata.genre) {
          metadataItems.push(<span key="genre" className="text-xs text-gray-600">Genre: {metadata.genre}</span>);
        }
        if (metadata.bpm) {
          metadataItems.push(<span key="bpm" className="text-xs text-gray-600">BPM: {metadata.bpm}</span>);
        }
        if (metadata.key) {
          metadataItems.push(<span key="key" className="text-xs text-gray-600">Key: {metadata.key}</span>);
        }
        if (metadata.instruments && metadata.instruments.length > 0) {
          metadataItems.push(<span key="instruments" className="text-xs text-gray-600">Instruments: {metadata.instruments.join(', ')}</span>);
        }
        break;

      case 'video':
        if (metadata.resolution && metadata.resolution.width && metadata.resolution.height) {
          metadataItems.push(
            <span key="resolution" className="text-xs text-gray-600">
              Resolution: {metadata.resolution.width}×{metadata.resolution.height}px
            </span>
          );
        }
        if (metadata.fps) {
          metadataItems.push(<span key="fps" className="text-xs text-gray-600">FPS: {metadata.fps}</span>);
        }
        if (metadata.software) {
          metadataItems.push(<span key="software" className="text-xs text-gray-600">Software: {metadata.software}</span>);
        }
        break;
    }

    if (metadataItems.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 mb-3">
        {metadataItems}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {artistName ? `${artistName}'s Portfolio` : 'Public Gallery'}
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            {artistName ? `Browse artwork by ${artistName}` : 'Discover amazing creative work from our verified artist community'}
          </p>
          {artistId && (
            <Badge 
              variant="secondary" 
              className="mb-4 bg-purple-100 text-purple-700 hover:bg-purple-200 cursor-pointer"
              onClick={() => {
                setArtistId("");
                setArtistName("");
                window.history.pushState({}, '', '/public-gallery');
              }}
            >
              Viewing {artistName || 'artist'}'s work • Click to view all
            </Badge>
          )}
          
          {/* Search and Filters */}
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search artwork, artists, or styles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 py-3 text-lg"
                data-testid="input-search-gallery"
              />
            </div>
            
            <div className="flex justify-center">
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white shadow-sm"
                data-testid="select-sort-by"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Statistics - Only show categories with files */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {categories.slice(1).filter((category) => {
            const count = allPublicFiles.filter((file: PublicMediaFile) => file.category === category.value).length;
            return count > 0;
          }).map((category) => {
            const count = allPublicFiles.filter((file: PublicMediaFile) => file.category === category.value).length;
            const Icon = category.icon;
            const isSelected = selectedCategory === category.value;
            
            return (
              <div key={category.value} className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
                isSelected ? 'ring-4 ring-white shadow-2xl' : ''
              }`}
                   onClick={() => setSelectedCategory(category.value)}>
                <div className={`bg-gradient-to-br ${category.gradient} p-6 text-center text-white`}>
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10">
                    <Icon className="w-8 h-8 mx-auto mb-3 text-white/90" />
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-sm font-medium opacity-90">{category.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
          {/* Show All Work button */}
          <div className={`relative overflow-hidden rounded-lg cursor-pointer hover:scale-105 transition-transform duration-300 ${
            selectedCategory === 'all' ? 'ring-4 ring-white shadow-2xl' : ''
          }`}
               onClick={() => setSelectedCategory('all')}>
            <div className={`bg-gradient-to-br from-gray-600 via-gray-500 to-gray-400 p-6 text-center text-white`}>
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative z-10">
                <Sparkles className="w-8 h-8 mx-auto mb-3 text-white/90" />
                <p className="text-2xl font-bold">{allPublicFiles.length}</p>
                <p className="text-sm font-medium opacity-90">All Work</p>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-64 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredFiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFiles.map((file: PublicMediaFile) => {
              const FileIcon = getFileIcon(file.fileType);
              
              return (
                <Card key={file.id} className="group hover:shadow-xl transition-all duration-300 cursor-pointer">
                  <div className="relative overflow-hidden aspect-[4/3] bg-gray-100">
                    {file.fileType.startsWith('image/') ? (
                      <img 
                        src={file.fileUrl} 
                        alt={file.title || file.fileName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : file.fileType.startsWith('video/') ? (
                      <video 
                        src={file.fileUrl}
                        className="w-full h-full object-cover"
                        poster="/api/video-thumbnail"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-100 to-emerald-100 flex items-center justify-center">
                        <FileIcon className="w-20 h-20 text-purple-400" />
                      </div>
                    )}
                    
                    {/* Sold Badge */}
                    {file.isSold && (
                      <div className="absolute top-2 left-2 z-10">
                        <Badge className="bg-red-500 text-white font-semibold shadow-lg">
                          SOLD
                        </Badge>
                      </div>
                    )}
                    
                    {/* Duration for media files */}
                    {file.duration && (
                      <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="bg-black/70 text-white">
                          {formatDuration(file.duration)}
                        </Badge>
                      </div>
                    )}
                    
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                      {file.title || file.fileName}
                    </h3>
                    <p className="text-sm text-purple-600 mb-2 font-medium">
                      Artist {file.artistName}
                    </p>
                    {file.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {file.description}
                      </p>
                    )}
                    
                    {/* Price Display */}
                    {file.price && (
                      <div className="mb-3">
                        <Badge variant="secondary" className="text-lg font-semibold bg-emerald-100 text-emerald-700">
                          ${parseFloat(file.price).toFixed(2)}
                        </Badge>
                      </div>
                    )}
                    
                    {/* Buy Button - Only show for signed-in clients and employers */}
                    {file.price && !file.isSold && (
                      <>
                        {/* Check if item is reserved by someone else */}
                        {file.cartStatus === 'pending' && file.reservedBy && file.reservedBy !== user?.id ? (
                          <Button
                            disabled
                            variant="outline"
                            className="w-full mb-3 border-orange-500 text-orange-500 cursor-not-allowed"
                            data-testid={`button-reserved-${file.id}`}
                          >
                            Reserved
                          </Button>
                        ) : user && user.userType !== 'artist' ? (
                          <Button
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (!isInCart(file.id)) {
                                await addToCart({
                                  id: file.id,
                                  fileId: file.id,
                                  title: file.title || file.fileName || 'Untitled',
                                  artistName: file.artistName,
                                  price: parseFloat(file.price!),
                                  fileUrl: file.fileUrl,
                                  fileType: file.fileType,
                                  category: file.category,
                                });
                              }
                            }}
                            disabled={isInCart(file.id)}
                            className={`w-full mb-3 ${
                              isInCart(file.id) 
                                ? 'bg-emerald-600 hover:bg-emerald-700' 
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                            data-testid={`button-add-to-cart-${file.id}`}
                          >
                            {isInCart(file.id) ? (
                              <>
                                <Check className="w-4 h-4 mr-2" />
                                In Cart
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-4 h-4 mr-2" />
                                Add to Cart
                              </>
                            )}
                          </Button>
                        ) : !user ? (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.href = '/signin';
                            }}
                            variant="outline"
                            className="w-full mb-3 border-blue-600 text-blue-600 hover:bg-blue-50"
                            data-testid={`button-sign-in-to-purchase-${file.id}`}
                          >
                            Sign In to Purchase
                          </Button>
                        ) : null}
                      </>
                    )}
                    
                    {/* Metadata */}
                    {file.metadata && renderMetadata(file.metadata, file.category)}
                    
                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          {file.views}
                        </span>
                        <span className="flex items-center">
                          <Heart className="w-3 h-3 mr-1" />
                          {file.likes}
                        </span>
                      </div>
                      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No results found
              </h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search or filter criteria
              </p>
              <Button 
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
      <AIAssistant />
    </div>
  );
}