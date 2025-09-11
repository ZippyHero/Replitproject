import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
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
  Sparkles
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
  artistName: string;
  artistId: string;
  uploadedAt: string;
  likes: number;
  views: number;
}

export default function PublicGallery() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  // Fetch public media files
  const { data: publicFiles = [], isLoading } = useQuery({
    queryKey: ['/api/gallery/public', selectedCategory, searchQuery, sortBy],
    queryFn: async () => {
      // For now, return sample data - in production this would fetch from API
      return [
        {
          id: '1',
          fileName: 'sunset_painting.jpg',
          fileUrl: '/api/sample-media/sunset_painting.jpg',
          fileType: 'image/jpeg',
          fileSize: 2048000,
          category: 'traditional_art',
          title: 'Golden Hour Landscape',
          description: 'Oil painting capturing the magical golden hour over rolling hills',
          artistName: 'Sarah Chen',
          artistId: 'artist-1',
          uploadedAt: '2024-01-15T10:30:00Z',
          likes: 45,
          views: 234
        },
        {
          id: '2',
          fileName: 'digital_portrait.png',
          fileUrl: '/api/sample-media/digital_portrait.png',
          fileType: 'image/png',
          fileSize: 3072000,
          category: 'digital_art',
          title: 'Character Design Study',
          description: 'Digital illustration exploring cyberpunk character design',
          artistName: 'Marcus Rivera',
          artistId: 'artist-2',
          uploadedAt: '2024-01-14T15:45:00Z',
          likes: 78,
          views: 456
        },
        {
          id: '3',
          fileName: 'time_lapse_sculpture.mp4',
          fileUrl: '/api/sample-media/time_lapse_sculpture.mp4',
          fileType: 'video/mp4',
          fileSize: 15360000,
          duration: 180,
          category: 'sculpture',
          title: 'Clay Sculpture Process',
          description: 'Time-lapse of creating a ceramic vase from start to finish',
          artistName: 'Elena Rodriguez',
          artistId: 'artist-3',
          uploadedAt: '2024-01-13T12:00:00Z',
          likes: 92,
          views: 567
        },
        {
          id: '4',
          fileName: 'ambient_composition.mp3',
          fileUrl: '/api/sample-media/ambient_composition.mp3',
          fileType: 'audio/mp3',
          fileSize: 8192000,
          duration: 240,
          category: 'music',
          title: 'Forest Echoes',
          description: 'Ambient soundscape inspired by early morning forest walks',
          artistName: 'David Kim',
          artistId: 'artist-4',
          uploadedAt: '2024-01-12T09:15:00Z',
          likes: 34,
          views: 189
        }
      ];
    }
  });

  const categories = [
    { value: "all", label: "All Work", icon: Sparkles },
    { value: "digital_art", label: "Digital Art", icon: Image },
    { value: "traditional_art", label: "Traditional Art", icon: FileText },
    { value: "video", label: "Video", icon: Video },
    { value: "music", label: "Music", icon: Music },
  ];

  const sortOptions = [
    { value: "recent", label: "Most Recent" },
    { value: "popular", label: "Most Popular" },
    { value: "trending", label: "Trending" },
  ];

  const filteredFiles = publicFiles.filter((file: PublicMediaFile) => {
    const matchesCategory = selectedCategory === "all" || file.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      file.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Public Gallery
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Discover amazing creative work from our verified artist community
          </p>
          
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
            
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <Button
                      key={category.value}
                      variant={selectedCategory === category.value ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category.value)}
                      className="flex items-center space-x-2"
                      data-testid={`button-filter-${category.value}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{category.label}</span>
                    </Button>
                  );
                })}
              </div>
              
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md bg-white"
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

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {categories.slice(1).map((category) => {
            const count = publicFiles.filter((file: PublicMediaFile) => file.category === category.value).length;
            const Icon = category.icon;
            
            return (
              <Card key={category.value} className="text-center">
                <CardContent className="p-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm text-gray-600">{category.label}</p>
                </CardContent>
              </Card>
            );
          })}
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
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : file.fileType.startsWith('video/') ? (
                      <video 
                        src={file.fileUrl}
                        className="w-full h-full object-contain"
                        poster="/api/video-thumbnail"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-100 to-emerald-100 flex items-center justify-center">
                        <FileIcon className="w-20 h-20 text-purple-400" />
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
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="flex space-x-2">
                        <Button size="sm" variant="secondary" className="bg-white/90 hover:bg-white">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" className="bg-white/90 hover:bg-white">
                          <Heart className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" className="bg-white/90 hover:bg-white">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                      {file.title || file.fileName}
                    </h3>
                    <p className="text-sm text-purple-600 mb-2 font-medium">
                      by {file.artistName}
                    </p>
                    {file.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {file.description}
                      </p>
                    )}
                    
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